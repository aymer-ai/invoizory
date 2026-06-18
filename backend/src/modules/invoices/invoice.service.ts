import { Types } from 'mongoose';
import { InvoiceModel, IInvoice } from './invoice.model.js';
import { UserModel } from '../users/user.model.js';
import { assertOwnership } from '../../utils/ownershipCheck.js';
import { generateInvoicePDF } from '../../services/pdf.service.js';

// Status transition rule mapping
const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['published', 'archived'],
  published: ['archived'],
  archived: ['draft']
};

export class InvoiceService {
  private static calculateTotals(data: any): {
    lineItems: any[];
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    total: number;
  } {
    const lineItems = (data.lineItems || []).map((item: any) => ({
      ...item,
      total: Number((item.quantity * item.unitPrice).toFixed(2))
    }));

    const subtotal = Number(lineItems.reduce((sum: number, item: any) => sum + item.total, 0).toFixed(2));

    // Compute Discount
    let discountAmount = 0;
    if (data.discountType && data.discountValue && data.discountValue > 0) {
      if (data.discountType === 'percentage') {
        discountAmount = Number((subtotal * (data.discountValue / 100)).toFixed(2));
      } else if (data.discountType === 'fixed') {
        discountAmount = Number(data.discountValue.toFixed(2));
      }
      // Cap discount to subtotal to prevent negative invoice totals
      discountAmount = Math.min(discountAmount, subtotal);
    }

    // Compute Tax
    let taxAmount = 0;
    if (data.taxEnabled && data.taxRate && data.taxRate > 0) {
      taxAmount = Number(((subtotal - discountAmount) * (data.taxRate / 100)).toFixed(2));
    }

    const total = Number((subtotal - discountAmount + taxAmount).toFixed(2));

    return {
      lineItems,
      subtotal,
      discountAmount,
      taxAmount,
      total
    };
  }

  static async createInvoice(userId: string, data: any): Promise<IInvoice> {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    // Enforce monthly limit on Free plan
    if (user.plan === 'free' && user.monthlyInvoiceCount >= 5) {
      const err = new Error('Monthly invoice limit reached on Free plan.') as any;
      err.statusCode = 409;
      err.code = 'PLAN_LIMIT_REACHED';
      throw err;
    }

    // Compute totals server-side
    const totals = this.calculateTotals(data);

    // Auto-increment sequence logic
    let invoiceNumber = data.invoiceNumber;
    let sequence = user.invoiceSequence;

    if (!invoiceNumber) {
      // Increment sequence on User
      const updatedUser = await UserModel.findByIdAndUpdate(
        userId,
        { $inc: { invoiceSequence: 1 } },
        { new: true }
      );
      if (!updatedUser) throw new Error('Failed to increment sequence');
      
      sequence = updatedUser.invoiceSequence;
      const prefix = data.invoicePrefix || user.defaults.invoicePrefix || 'INV';
      invoiceNumber = `${prefix}-${String(sequence).padStart(3, '0')}`;
    } else {
      // Check for manual duplicate invoiceNumber for this user
      const duplicate = await InvoiceModel.findOne({
        userId: user._id,
        invoiceNumber,
        isDeleted: false
      });
      if (duplicate) {
        const err = new Error(`Invoice number ${invoiceNumber} already exists`) as any;
        err.statusCode = 409;
        err.code = 'CONFLICT';
        throw err;
      }
    }

    const invoice = new InvoiceModel({
      ...data,
      userId: user._id,
      invoiceNumber,
      invoiceSequence: sequence,
      lineItems: totals.lineItems,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      total: totals.total,
      status: 'draft',
      isDeleted: false,
      deletedAt: null
    });

    await invoice.save();

    // Increment user invoice count
    user.monthlyInvoiceCount += 1;
    await user.save();

    return invoice;
  }

  static async getInvoice(userId: string, invoiceId: string): Promise<IInvoice> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (invoice.isDeleted) {
      const err = new Error('Resource not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    return invoice;
  }

  static async getInvoices(
    userId: string,
    query: {
      status?: string;
      search?: string;
      page?: number;
      limit?: number;
      sort?: string;
      order?: 'asc' | 'desc';
    }
  ): Promise<{ data: IInvoice[]; pagination: any }> {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 12;
    const skip = (page - 1) * limit;

    const filter: any = { userId: new Types.ObjectId(userId), isDeleted: false };
    if (query.status) {
      filter.status = query.status;
    }

    // Text search or prefix regex search
    if (query.search) {
      filter.$or = [
        { invoiceNumber: { $regex: query.search, $options: 'i' } },
        { clientName: { $regex: query.search, $options: 'i' } }
      ];
    }

    // Sorting parameters
    const sortField = query.sort || 'createdAt';
    const sortOrder = query.order === 'asc' ? 1 : -1;
    const sortObj: any = { [sortField]: sortOrder };

    const total = await InvoiceModel.countDocuments(filter);
    const data = await InvoiceModel.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages
      }
    };
  }

  static async updateInvoice(userId: string, invoiceId: string, updateData: any): Promise<IInvoice> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (invoice.isDeleted) {
      const err = new Error('Cannot edit a deleted invoice') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    // Enforce schema recalculations
    const mergedData = {
      ...invoice.toObject(),
      ...updateData
    };

    const totals = this.calculateTotals(mergedData);

    // Apply updates
    Object.assign(invoice, {
      ...updateData,
      lineItems: totals.lineItems,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      total: totals.total
    });

    await invoice.save();
    return invoice;
  }

  static async updateStatus(userId: string, invoiceId: string, newStatus: string): Promise<IInvoice> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (invoice.isDeleted) {
      const err = new Error('Cannot update status of a deleted invoice') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    const currentStatus = invoice.status;
    const allowed = VALID_TRANSITIONS[currentStatus] || [];

    if (!allowed.includes(newStatus)) {
      const err = new Error(`Cannot transition status from ${currentStatus} to ${newStatus}`) as any;
      err.statusCode = 400;
      err.code = 'INVALID_STATUS_TRANSITION';
      throw err;
    }

    invoice.status = newStatus as 'draft' | 'published' | 'archived';
    await invoice.save();
    return invoice;
  }

  static async deleteInvoice(userId: string, invoiceId: string): Promise<void> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (invoice.isDeleted) return;

    invoice.isDeleted = true;
    invoice.deletedAt = new Date();
    await invoice.save();
  }

  static async getTrash(userId: string): Promise<any[]> {
    const trashed = await InvoiceModel.find({
      userId: new Types.ObjectId(userId),
      isDeleted: true
    }).sort({ deletedAt: -1 });

    const now = Date.now();
    return trashed.map((inv) => {
      const deletedTime = inv.deletedAt ? new Date(inv.deletedAt).getTime() : now;
      const msDiff = now - deletedTime;
      const daysUsed = Math.floor(msDiff / (1000 * 60 * 60 * 24));
      const daysUntilPurge = Math.max(0, 30 - daysUsed);
      return {
        ...inv.toObject(),
        daysUntilPurge
      };
    });
  }

  static async restoreInvoice(userId: string, invoiceId: string): Promise<IInvoice> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (!invoice.isDeleted) {
      const err = new Error('Invoice is not deleted') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    // Free plan limits check on restore
    if (user.plan === 'free' && user.monthlyInvoiceCount >= 5) {
      const err = new Error('Cannot restore invoice. Monthly limit of 5 reached on the Free plan.') as any;
      err.statusCode = 409;
      err.code = 'PLAN_LIMIT_REACHED';
      throw err;
    }

    invoice.isDeleted = false;
    invoice.deletedAt = null;
    invoice.status = 'draft';
    await invoice.save();

    user.monthlyInvoiceCount += 1;
    await user.save();

    return invoice;
  }

  static async permanentDelete(userId: string, invoiceId: string): Promise<void> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (!invoice.isDeleted) {
      const err = new Error('Invoice must be in trash to delete permanently') as any;
      err.statusCode = 400;
      err.code = 'INVALID_REQUEST';
      throw err;
    }

    await InvoiceModel.findByIdAndDelete(invoiceId);
  }

  static async duplicateInvoice(userId: string, invoiceId: string): Promise<IInvoice> {
    const source = await assertOwnership(InvoiceModel, invoiceId, userId);
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    if (user.plan === 'free' && user.monthlyInvoiceCount >= 5) {
      const err = new Error('Monthly invoice limit reached on Free plan.') as any;
      err.statusCode = 409;
      err.code = 'PLAN_LIMIT_REACHED';
      throw err;
    }

    // Generate new sequence number
    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { $inc: { invoiceSequence: 1 } },
      { new: true }
    );
    if (!updatedUser) throw new Error('Failed to increment sequence');

    const prefix = source.invoiceNumber.split('-')[0] || user.defaults.invoicePrefix || 'INV';
    const invoiceNumber = `${prefix}-${String(updatedUser.invoiceSequence).padStart(3, '0')}`;

    const sourceObj = source.toObject();
    delete sourceObj._id;
    delete sourceObj.createdAt;
    delete sourceObj.updatedAt;

    const invoice = new InvoiceModel({
      ...sourceObj,
      invoiceNumber,
      invoiceSequence: updatedUser.invoiceSequence,
      status: 'draft',
      isDeleted: false,
      deletedAt: null
    });

    await invoice.save();

    updatedUser.monthlyInvoiceCount += 1;
    await updatedUser.save();

    return invoice;
  }

  static async downloadPDF(userId: string, invoiceId: string): Promise<{ buffer: Buffer; filename: string }> {
    const invoice = await assertOwnership(InvoiceModel, invoiceId, userId);
    if (invoice.isDeleted) {
      const err = new Error('Invoice not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found') as any;
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    if (user.plan === 'free' && user.monthlyDownloadCount >= 5) {
      const err = new Error('Monthly download limit reached.') as any;
      err.statusCode = 429;
      err.code = 'DOWNLOAD_LIMIT_REACHED';
      throw err;
    }

    // Generate PDF buffer
    const buffer = await generateInvoicePDF(invoice);

    // Increment user download count
    user.monthlyDownloadCount += 1;
    await user.save();

    const filename = `Invoizory_${invoice.invoiceNumber}_${invoice.clientName.replace(/\s+/g, '_')}.pdf`;

    return {
      buffer,
      filename
    };
  }
}
