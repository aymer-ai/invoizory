import { Schema, model, Document, Types } from 'mongoose';

export interface IRefreshToken {
  token: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface IBusinessDefaults {
  businessName?: string;
  businessEmail?: string;
  businessAddress?: string;
  businessPhone?: string;
  businessLogo?: string;
  businessWebsite?: string;
  currency: string;
  invoicePrefix: string;
  taxLabel: string;
  taxRate: number;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  password?: string;
  profilePhoto?: string;
  isEmailVerified: boolean;
  emailVerifyToken?: string | null;
  emailVerifyTokenExpiry?: Date | null;
  passwordResetToken?: string | null;
  passwordResetExpiry?: Date | null;
  refreshTokens: IRefreshToken[];
  loginAttempts: number;
  lockUntil?: Date | null;
  plan: 'free' | 'pro';
  invoiceSequence: number;
  defaults: IBusinessDefaults;
  monthlyInvoiceCount: number;
  monthlyDownloadCount: number;
  currentPeriodStart: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String },
    profilePhoto: { type: String },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, default: null },
    emailVerifyTokenExpiry: { type: Date, default: null },
    passwordResetToken: { type: String, default: null },
    passwordResetExpiry: { type: Date, default: null },
    refreshTokens: [
      {
        token: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        expiresAt: { type: Date, required: true }
      }
    ],
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    plan: { type: String, enum: ['free', 'pro'], default: 'free' },
    invoiceSequence: { type: Number, default: 0 },
    defaults: {
      businessName: { type: String },
      businessEmail: { type: String },
      businessAddress: { type: String },
      businessPhone: { type: String },
      businessLogo: { type: String },
      businessWebsite: { type: String },
      currency: { type: String, default: 'USD' },
      invoicePrefix: { type: String, default: 'INV' },
      taxLabel: { type: String, default: 'Tax' },
      taxRate: { type: Number, default: 0 }
    },
    monthlyInvoiceCount: { type: Number, default: 0 },
    monthlyDownloadCount: { type: Number, default: 0 },
    currentPeriodStart: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const UserModel = model<IUser>('User', UserSchema);
