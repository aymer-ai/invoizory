import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserModel, IUser } from '../users/user.model.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../../services/email.service.js';

const SALT_WORK_FACTOR = 10;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export class AuthService {
  static async register(userData: any): Promise<IUser> {
    const existingUser = await UserModel.findOne({ email: userData.email });
    if (existingUser) {
      const err = new Error('Email is already registered') as any;
      err.statusCode = 409;
      err.code = 'CONFLICT';
      throw err;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, SALT_WORK_FACTOR);

    // Generate verify email token
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const verifyTokenHash = hashToken(verifyToken);
    const verifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = new UserModel({
      fullName: userData.fullName,
      email: userData.email,
      password: hashedPassword,
      isEmailVerified: false,
      emailVerifyToken: verifyTokenHash,
      emailVerifyTokenExpiry: verifyExpiry,
      currentPeriodStart: new Date(),
      monthlyInvoiceCount: 0,
      monthlyDownloadCount: 0
    });

    await user.save();

    // Send email async
    sendVerificationEmail(user.email, verifyToken).catch((err) =>
      console.error('Failed to send verification email during register:', err)
    );

    return user;
  }

  static async login(loginData: any): Promise<{ accessToken: string; refreshToken: string; user: any }> {
    const user = await UserModel.findOne({ email: loginData.email });

    // Handle generic error for email enumeration protection
    const genericAuthError = () => {
      const err = new Error('Invalid email or password') as any;
      err.statusCode = 401;
      err.code = 'UNAUTHORIZED';
      throw err;
    };

    if (!user) {
      throw genericAuthError();
    }

    // Check if account is locked
    if (user.lockUntil && user.lockUntil > new Date()) {
      const err = new Error('Account is temporarily locked. Try again in 15 minutes.') as any;
      err.statusCode = 401;
      err.code = 'ACCOUNT_LOCKED';
      throw err;
    }

    // Verify password
    const isMatch = user.password ? await bcrypt.compare(loginData.password, user.password) : false;

    if (!isMatch) {
      // Increment login attempts
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      }
      await user.save();
      throw genericAuthError();
    }

    // Success - reset lockouts
    user.loginAttempts = 0;
    user.lockUntil = null;

    // Generate tokens
    const accessToken = signAccessToken(user._id.toString(), user.email);
    const rawRefreshToken = signRefreshToken(user._id.toString());
    const hashedRefreshToken = await bcrypt.hash(rawRefreshToken, SALT_WORK_FACTOR);

    // Save refresh token record
    const expiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    user.refreshTokens.push({
      token: hashedRefreshToken,
      createdAt: new Date(),
      expiresAt: expiry
    });

    await user.save();

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        plan: user.plan
      }
    };
  }

  static async refresh(rawRefreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    let decoded: any;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch (err) {
      const error = new Error('Invalid refresh token') as any;
      error.statusCode = 401;
      error.code = 'REFRESH_TOKEN_INVALID';
      throw error;
    }

    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      const error = new Error('User not found') as any;
      error.statusCode = 401;
      error.code = 'REFRESH_TOKEN_INVALID';
      throw error;
    }

    // Find token in user's refresh token array
    let matchedTokenIndex = -1;
    for (let i = 0; i < user.refreshTokens.length; i++) {
      const isMatch = await bcrypt.compare(rawRefreshToken, user.refreshTokens[i].token);
      if (isMatch) {
        matchedTokenIndex = i;
        break;
      }
    }

    // If token not found in DB but is signed by us -> REUSE DETECTED (breach signal)
    if (matchedTokenIndex === -1) {
      user.refreshTokens = []; // Revoke all sessions
      await user.save();
      const error = new Error('Token reuse detected. All sessions revoked.') as any;
      error.statusCode = 401;
      error.code = 'REFRESH_TOKEN_INVALID';
      throw error;
    }

    const tokenRecord = user.refreshTokens[matchedTokenIndex];

    // Check expiration
    if (tokenRecord.expiresAt < new Date()) {
      user.refreshTokens.splice(matchedTokenIndex, 1);
      await user.save();
      const error = new Error('Refresh token has expired') as any;
      error.statusCode = 401;
      error.code = 'REFRESH_TOKEN_INVALID';
      throw error;
    }

    // Rotate token: Remove current token
    user.refreshTokens.splice(matchedTokenIndex, 1);

    // Generate new pair
    const newAccessToken = signAccessToken(user._id.toString(), user.email);
    const newRawRefreshToken = signRefreshToken(user._id.toString());
    const newHashedRefreshToken = await bcrypt.hash(newRawRefreshToken, SALT_WORK_FACTOR);

    // Save rotated refresh token
    const expiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    user.refreshTokens.push({
      token: newHashedRefreshToken,
      createdAt: new Date(),
      expiresAt: expiry
    });

    await user.save();

    return {
      accessToken: newAccessToken,
      refreshToken: newRawRefreshToken
    };
  }

  static async logout(userId: string, rawRefreshToken: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) return;

    // Remove the specific refresh token from array
    let matchIndex = -1;
    for (let i = 0; i < user.refreshTokens.length; i++) {
      const isMatch = await bcrypt.compare(rawRefreshToken, user.refreshTokens[i].token);
      if (isMatch) {
        matchIndex = i;
        break;
      }
    }

    if (matchIndex !== -1) {
      user.refreshTokens.splice(matchIndex, 1);
      await user.save();
    }
  }

  static async forgotPassword(email: string): Promise<void> {
    const user = await UserModel.findOne({ email });
    // Always return success to protect against email enumeration
    if (!user) return;

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedResetToken = hashToken(resetToken);
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.passwordResetToken = hashedResetToken;
    user.passwordResetExpiry = expiry;
    await user.save();

    sendPasswordResetEmail(user.email, resetToken).catch((err) =>
      console.error('Failed to send password reset email:', err)
    );
  }

  static async resetPassword(resetData: any): Promise<void> {
    const hashedToken = hashToken(resetData.token);
    const user = await UserModel.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpiry: { $gt: new Date() }
    });

    if (!user) {
      const err = new Error('Reset link is invalid or has expired') as any;
      err.statusCode = 400;
      err.code = 'TOKEN_INVALID';
      throw err;
    }

    // Set new password
    user.password = await bcrypt.hash(resetData.password, SALT_WORK_FACTOR);
    user.passwordResetToken = null;
    user.passwordResetExpiry = null;
    
    // Revoke all refresh tokens on password change
    user.refreshTokens = [];
    
    await user.save();
  }

  static async verifyEmail(token: string): Promise<void> {
    const hashedToken = hashToken(token);
    const user = await UserModel.findOne({
      emailVerifyToken: hashedToken,
      emailVerifyTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      const err = new Error('Verification link is invalid or has expired') as any;
      err.statusCode = 400;
      err.code = 'TOKEN_EXPIRED';
      throw err;
    }

    user.isEmailVerified = true;
    user.emailVerifyToken = null;
    user.emailVerifyTokenExpiry = null;
    await user.save();
  }

  static async resendVerification(userId: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    if (user.isEmailVerified) {
      const err = new Error('Email is already verified') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    // Generate verify email token
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const verifyTokenHash = hashToken(verifyToken);
    const verifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    user.emailVerifyToken = verifyTokenHash;
    user.emailVerifyTokenExpiry = verifyExpiry;
    await user.save();

    await sendVerificationEmail(user.email, verifyToken);
  }
}
