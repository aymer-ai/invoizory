import { z } from 'zod';

export const updateUserSchema = z.object({
  fullName: z.string().min(1, 'Full name cannot be empty').max(100).optional(),
  profilePhoto: z.string().optional(),
  defaults: z
    .object({
      businessName: z.string().optional(),
      businessEmail: z.string().email('Invalid email address').or(z.literal('')).optional(),
      businessAddress: z.string().optional(),
      businessPhone: z.string().optional(),
      businessLogo: z.string().optional(),
      businessWebsite: z.string().url('Invalid website URL').or(z.literal('')).optional(),
      currency: z.string().length(3, 'Currency code must be 3 characters').toUpperCase().optional(),
      invoicePrefix: z.string().max(10, 'Prefix is too long').optional(),
      taxLabel: z.string().optional(),
      taxRate: z.number().min(0).max(100).optional()
    })
    .optional()
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .refine((val) => /[A-Z]/.test(val), {
        message: 'Password must contain at least one uppercase letter'
      })
      .refine((val) => /[0-9]/.test(val), {
        message: 'Password must contain at least one number'
      }),
    confirmPassword: z.string()
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

export const deleteAccountSchema = z.object({
  confirmText: z.string().refine((val) => val === 'DELETE', {
    message: 'Please type DELETE to confirm account deletion'
  })
});
