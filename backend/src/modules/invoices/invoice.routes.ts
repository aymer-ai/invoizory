import { Router } from 'express';
import { InvoiceController } from './invoice.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { checkInvoiceLimit, checkDownloadLimit } from '../../middleware/planGuard.js';
import { validate } from '../../middleware/validate.js';
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema
} from './invoice.schema.js';

const router = Router();

// Apply requireAuth middleware to all invoice routes
router.use(requireAuth);

// Collection routes
router.get('/', InvoiceController.getMany);
router.post('/', checkInvoiceLimit, validate({ body: createInvoiceSchema }), InvoiceController.create);

// Trash list (Must be defined BEFORE /:id parameter matching)
router.get('/trash', InvoiceController.getTrashList);

// Element routes
router.get('/:id', InvoiceController.getOne);
router.patch('/:id', validate({ body: updateInvoiceSchema }), InvoiceController.update);
router.patch('/:id/status', validate({ body: updateInvoiceStatusSchema }), InvoiceController.updateStatus);
router.delete('/:id', InvoiceController.delete);

// Operations routes
router.post('/:id/restore', InvoiceController.restore);
router.delete('/:id/permanent', InvoiceController.permanentDelete);
router.post('/:id/duplicate', InvoiceController.duplicate);
router.get('/:id/download', checkDownloadLimit, InvoiceController.download);

export const invoiceRoutes = router;
