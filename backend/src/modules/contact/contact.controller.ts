import { Request, Response, NextFunction } from 'express';
import { ContactMessageModel } from './contact.model.js';
import { sendContactNotification } from '../../services/email.service.js';

export class ContactController {
  static async createMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, subject, message } = req.body;

      // Persist submission record in DB
      const entry = new ContactMessageModel({ name, email, subject, message });
      await entry.save();

      // Trigger admin email notification async
      sendContactNotification(name, email, subject, message).catch((err) =>
        console.error('Failed to dispatch contact message email notification:', err)
      );

      res.status(200).json({
        success: true,
        data: { message: "Message received. We'll be in touch soon." }
      });
    } catch (error) {
      next(error);
    }
  }
}
