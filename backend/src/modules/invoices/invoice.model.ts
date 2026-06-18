import { Schema, model, Document, Types } from 'mongoose';

export interface ILineItem {
  _id?: Types.ObjectId;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number; // computed: quantity * unitPrice
}

export interface ISignature {
  type: 'typed' | 'drawn';
  value: string; // typed name or PNG data URL (max 50KB)
}

export interface IInvoice extends Document {
  userId: Types.ObjectId;
  invoiceNumber: string;
  invoiceSequence: number;
  status: 'draft' | 'published' | 'archived';
  isDeleted: boolean;
  deletedAt?: Date | null;
  template: 'classic' | 'modern' | 'minimal';
  font: string;
  colorScheme: string;
  
  // Sender
  businessName?: string;
  businessEmail?: string;
  businessAddress?: string;
  businessPhone?: string;
  businessLogo?: string;
  businessWebsite?: string;
  
  // Client
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  
  // Meta
  invoiceTitle: string;
  issueDate: Date;
  dueDate?: Date | null;
  currency: string;
  notes?: string;
  
  // Line items
  lineItems: ILineItem[];
  
  // Totals
  subtotal: number;
  discountType?: 'fixed' | 'percentage' | null;
  discountValue?: number | null;
  discountAmount?: number | null;
  taxEnabled: boolean;
  taxLabel: string;
  taxRate: number;
  taxAmount: number;
  total: number; // grand total
  
  // Signature
  signature?: ISignature | null;
  
  createdAt: Date;
  updatedAt: Date;
}

const LineItemSchema = new Schema<ILineItem>({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0.01 },
  unitPrice: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true }
});

const SignatureSchema = new Schema<ISignature>({
  type: { type: String, enum: ['typed', 'drawn'], required: true },
  value: { type: String, required: true }
});

const InvoiceSchema = new Schema<IInvoice>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    invoiceNumber: { type: String, required: true },
    invoiceSequence: { type: Number, required: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    template: { type: String, enum: ['classic', 'modern', 'minimal'], default: 'classic' },
    font: { type: String, default: 'Inter' },
    colorScheme: { type: String, default: '#1B6FEB' },
    
    // Sender info
    businessName: { type: String },
    businessEmail: { type: String },
    businessAddress: { type: String },
    businessPhone: { type: String },
    businessLogo: { type: String },
    businessWebsite: { type: String },
    
    // Client info
    clientName: { type: String, required: true },
    clientEmail: { type: String },
    clientAddress: { type: String },
    
    // Meta
    invoiceTitle: { type: String, default: 'Invoice' },
    issueDate: { type: Date, required: true, default: Date.now },
    dueDate: { type: Date, default: null },
    currency: { type: String, default: 'USD' },
    notes: { type: String },
    
    // Line Items
    lineItems: { type: [LineItemSchema], required: true, validate: [(val: any) => val.length >= 1, 'Minimum 1 line item is required'] },
    
    // Totals
    subtotal: { type: Number, required: true },
    discountType: { type: String, enum: ['fixed', 'percentage', null], default: null },
    discountValue: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    taxEnabled: { type: Boolean, default: false },
    taxLabel: { type: String, default: 'Tax' },
    taxRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    
    // Signature
    signature: { type: SignatureSchema, default: null }
  },
  { timestamps: true }
);

// Indexes
// Core query index: list invoices per user (active or trashed)
InvoiceSchema.index({ userId: 1, isDeleted: 1 });
// Status filter index: list active invoices per status
InvoiceSchema.index({ userId: 1, status: 1, isDeleted: 1 });
// Sequence index: sort sequence or ordering
InvoiceSchema.index({ userId: 1, invoiceSequence: -1 });
// Soft-delete TTL index: auto-purge soft deleted invoices after 30 days (2592000 seconds)
InvoiceSchema.index({ deletedAt: 1 }, { expireAfterSeconds: 2592000 });
// Text search index
InvoiceSchema.index({ userId: 1, clientName: 'text', invoiceNumber: 'text' });

export const InvoiceModel = model<IInvoice>('Invoice', InvoiceSchema);
