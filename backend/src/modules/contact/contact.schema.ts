import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address').toLowerCase(),
  subject: z.string().min(1, 'Subject is required').max(150),
  message: z.string().min(20, 'Message must be at least 20 characters long').max(2000)
});
