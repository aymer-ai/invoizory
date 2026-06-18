import bcrypt from 'bcryptjs';
import { UserModel, IUser } from './user.model.js';
import { InvoiceModel } from '../invoices/invoice.model.js';

export class UserService {
  static async getUserProfile(userId: string): Promise<IUser> {
    const user = await UserModel.findById(userId).select('-password -refreshTokens -emailVerifyToken -emailVerifyTokenExpiry -passwordResetToken -passwordResetExpiry');
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    return user;
  }

  static async updateUserProfile(userId: string, updateData: any): Promise<IUser> {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    if (updateData.fullName !== undefined) user.fullName = updateData.fullName;
    if (updateData.profilePhoto !== undefined) user.profilePhoto = updateData.profilePhoto;

    // Safely merge defaults if provided
    if (updateData.defaults) {
      user.defaults = {
        ...user.defaults,
        ...updateData.defaults
      };
    }

    await user.save();

    // Return profile without sensitive credentials
    return this.getUserProfile(userId);
  }

  static async changePassword(userId: string, passwordData: any): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    if (!user.password) {
      const err = new Error('Social accounts cannot change password directly') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    // Verify current password
    const isMatch = await bcrypt.compare(passwordData.currentPassword, user.password);
    if (!isMatch) {
      const err = new Error('Incorrect current password') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    // Hash and update new password
    user.password = await bcrypt.hash(passwordData.newPassword, 10);
    // Revoke all existing sessions/refresh tokens to secure the account
    user.refreshTokens = [];
    await user.save();
  }

  static async deleteAccount(userId: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    // Soft delete all user invoices (sets isDeleted to true and deletedAt to now)
    await InvoiceModel.updateMany(
      { userId: user._id },
      { $set: { isDeleted: true, deletedAt: new Date() } }
    );

    // Hard-delete the user record
    await UserModel.findByIdAndDelete(userId);
  }
}
