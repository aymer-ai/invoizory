import { Types } from 'mongoose';

declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: Types.ObjectId;
        email: string;
        fullName: string;
        plan: 'free' | 'pro';
        monthlyInvoiceCount: number;
        monthlyDownloadCount: number;
      };
    }
  }
}
