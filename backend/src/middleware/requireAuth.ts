import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { UserModel } from '../modules/users/user.model.js';

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Access token is required',
        },
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    let decoded: any;
    try {
      decoded = verifyAccessToken(token);
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        res.status(401).json({
          success: false,
          error: {
            code: 'TOKEN_EXPIRED',
            message: 'Access token expired',
          },
        });
        return;
      }
      res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_INVALID',
          message: 'Invalid access token',
        },
      });
      return;
    }

    const user = await UserModel.findById(decoded.userId).select(
      '_id email fullName plan monthlyInvoiceCount monthlyDownloadCount'
    );

    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_INVALID',
          message: 'User matching this token no longer exists',
        },
      });
      return;
    }

    req.user = {
      _id: user._id,
      email: user.email,
      fullName: user.fullName,
      plan: user.plan,
      monthlyInvoiceCount: user.monthlyInvoiceCount,
      monthlyDownloadCount: user.monthlyDownloadCount,
    };

    next();
  } catch (error) {
    next(error);
  }
}
