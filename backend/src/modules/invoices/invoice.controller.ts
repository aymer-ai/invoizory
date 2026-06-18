import { Request, Response, NextFunction } from 'express';
import { InvoiceService } from './invoice.service.js';

export class InvoiceController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const invoice = await InvoiceService.createInvoice(userId.toString(), req.body);
      res.status(201).json({
        success: true,
        data: invoice
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const invoice = await InvoiceService.getInvoice(userId.toString(), invoiceId);
      res.status(200).json({
        success: true,
        data: invoice
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMany(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const { status, search, page, limit, sort, order } = req.query as any;
      const result = await InvoiceService.getInvoices(userId.toString(), {
        status,
        search,
        page,
        limit,
        sort,
        order
      });

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const updated = await InvoiceService.updateInvoice(userId.toString(), invoiceId, req.body);
      res.status(200).json({
        success: true,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      const { status } = req.body;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const updated = await InvoiceService.updateStatus(userId.toString(), invoiceId, status);
      res.status(200).json({
        success: true,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      await InvoiceService.deleteInvoice(userId.toString(), invoiceId);
      res.status(200).json({
        success: true,
        data: { message: 'Invoice moved to trash.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTrashList(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const trash = await InvoiceService.getTrash(userId.toString());
      res.status(200).json({
        success: true,
        data: trash
      });
    } catch (error) {
      next(error);
    }
  }

  static async restore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const restored = await InvoiceService.restoreInvoice(userId.toString(), invoiceId);
      res.status(200).json({
        success: true,
        data: restored
      });
    } catch (error) {
      next(error);
    }
  }

  static async permanentDelete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      await InvoiceService.permanentDelete(userId.toString(), invoiceId);
      res.status(200).json({
        success: true,
        data: { message: 'Invoice deleted permanently.' }
      });
    } catch (error) {
      next(error);
    }
  }

  static async duplicate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const copied = await InvoiceService.duplicateInvoice(userId.toString(), invoiceId);
      res.status(201).json({
        success: true,
        data: copied
      });
    } catch (error) {
      next(error);
    }
  }

  static async download(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const invoiceId = req.params.id as string;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' }
        });
        return;
      }

      const { buffer, filename } = await InvoiceService.downloadPDF(userId.toString(), invoiceId);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.status(200).send(buffer);
    } catch (error) {
      next(error);
    }
  }
}
