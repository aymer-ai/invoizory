import { z } from 'zod';

const lineItemSchema = z.object({
  description: z.string().min(1, 'Line item description is required'),
  quantity: z.number().min(0.01, 'Quantity must be at least 0.01'),
  unitPrice: z.number().min(0, 'Unit price must be at least 0')
});

const signatureSchema = z.object({
  type: z.enum(['typed', 'drawn']),
  value: z.string().min(1, 'Signature value is required')
}).refine((data) => {
  if (data.type === 'drawn') {
    // Check if valid data URI and fits under 50KB (approx length 68000)
    return data.value.startsWith('data:image/png;base64,') && data.value.length <= 70000;
  }
  return true;
}, {
  message: 'Invalid signature value or signature image exceeds size limit',
  path: ['value']
});

export const createInvoiceSchema = z.object({
  clientName: z.string().min(1, 'Client name is required'),
  clientEmail: z.string().email('Invalid client email').or(z.literal('')).optional(),
  clientAddress: z.string().optional(),
  template: z.enum(['classic', 'modern', 'minimal']).default('classic'),
  font: z.string().default('Inter'),
  colorScheme: z.string().default('#1B6FEB'),
  businessName: z.string().optional(),
  businessEmail: z.string().email('Invalid business email').or(z.literal('')).optional(),
  businessAddress: z.string().optional(),
  businessPhone: z.string().optional(),
  businessLogo: z.string().optional(),
  businessWebsite: z.string().url('Invalid website URL').or(z.literal('')).optional(),
  invoiceTitle: z.string().default('Invoice'),
  invoiceNumber: z.string().optional(), // Server auto-generates if omitted
  issueDate: z.string().datetime().or(z.string().date()).optional(),
  dueDate: z.string().datetime().or(z.string().date()).or(z.literal('')).optional(),
  currency: z.string().length(3, 'Currency must be a 3-letter ISO code').default('USD'),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1, 'Minimum 1 line item is required'),
  discountType: z.enum(['fixed', 'percentage']).nullable().optional(),
  discountValue: z.number().min(0).optional(),
  taxEnabled: z.boolean().default(false),
  taxLabel: z.string().default('Tax'),
  taxRate: z.number().min(0).max(100).default(0),
  signature: signatureSchema.nullable().optional()
});

export const updateInvoiceSchema = createInvoiceSchema.partial().omit({
  invoiceNumber: true // Cannot update invoice number directly through standard partial updates
});

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(['draft', 'published', 'archived'])
});
