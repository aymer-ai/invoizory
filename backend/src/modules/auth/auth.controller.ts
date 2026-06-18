import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.js';
import { env } from '../../config/env.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.register(req.body);
      res.status(201).json({
        success: true,
        data: { message: 'Account created. Please verify your email.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { accessToken, refreshToken, user } = await AuthService.login(req.body);
      
      // Set HttpOnly refresh token cookie
      res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          user
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.cookies?.refreshToken;
      if (!token) {
        res.status(401).json({
          success: false,
          error: {
            code: 'REFRESH_TOKEN_INVALID',
            message: 'Refresh token is missing'
          }
        });
        return;
      }

      const { accessToken, refreshToken: newRefreshToken } = await AuthService.refresh(token);

      // Set new rotated refresh token in cookie
      res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);

      res.status(200).json({
        success: true,
        data: {
          accessToken
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.cookies?.refreshToken;
      const userId = req.user?._id;

      if (token && userId) {
        await AuthService.logout(userId.toString(), token);
      }

      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'strict'
      });

      res.status(200).json({
        success: true,
        data: { message: 'Logged out successfully.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.forgotPassword(req.body.email);
      res.status(200).json({
        success: true,
        data: { message: 'If this email exists in our system, a password reset link has been sent.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.resetPassword(req.body);
      res.status(200).json({
        success: true,
        data: { message: 'Password has been reset successfully. Please log in.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.query.token as string;
      if (!token) {
        res.status(400).json({
          success: false,
          error: { code: 'TOKEN_INVALID', message: 'Verification token is required' }
        });
        return;
      }

      await AuthService.verifyEmail(token);
      res.status(200).json({
        success: true,
        data: { message: 'Email has been verified successfully.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async resendVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      await AuthService.resendVerification(userId.toString());
      res.status(200).json({
        success: true,
        data: { message: 'Verification email sent.' }
      });
    } catch (error) {
      next(error);
    }
  }
}
