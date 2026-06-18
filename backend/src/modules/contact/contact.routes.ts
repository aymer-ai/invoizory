import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { ContactController } from './contact.controller.js';
import { validate } from '../../middleware/validate.js';
import { contactSchema } from './contact.schema.js';

const router = Router();

// Strict rate limiter for contact form: max 5 requests per 15 minutes
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many contact messages sent. Please try again in 15 minutes.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

router.post('/', contactLimiter, validate({ body: contactSchema }), ContactController.createMessage);

export const contactRoutes = router;
