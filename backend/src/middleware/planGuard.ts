import { Request, Response, NextFunction } from 'express';

export function checkInvoiceLimit(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const user = req.user;
  if (!user) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
    });
    return;
  }

  if (user.plan === 'free' && user.monthlyInvoiceCount >= 5) {
    res.status(409).json({
      success: false,
      error: {
        code: 'PLAN_LIMIT_REACHED',
        message: 'Monthly limit of 5 invoices reached on the Free plan. Please upgrade to Pro for unlimited invoices.',
        fields: { upgradePrompt: true }
      }
    });
    return;
  }

  next();
}

export function checkDownloadLimit(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const user = req.user;
  if (!user) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
    });
    return;
  }

  if (user.plan === 'free' && user.monthlyDownloadCount >= 5) {
    res.status(429).json({
      success: false,
      error: {
        code: 'DOWNLOAD_LIMIT_REACHED',
        message: 'Monthly limit of 5 PDF downloads reached on the Free plan. Please upgrade to Pro for unlimited downloads.',
        fields: { upgradePrompt: true }
      }
    });
    return;
  }

  next();
}
