import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

export const errorHandler: ErrorRequestHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log critical errors (not validation errors)
  if (!(err instanceof ZodError) && (!err.statusCode || err.statusCode >= 500)) {
    console.error('💥 Unhandled Error:', err);
  }

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const fields: Record<string, string[]> = {};
    err.issues.forEach((issue) => {
      const fieldPath = issue.path.join('.');
      if (!fields[fieldPath]) {
        fields[fieldPath] = [];
      }
      fields[fieldPath].push(issue.message);
    });

    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        fields,
      },
    });
    return;
  }

  // Handle Mongoose CastError (invalid ObjectId format)
  if (err.name === 'CastError') {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: `Invalid format for field '${err.path}'`
      }
    });
    return;
  }

  // Handle MongoDB duplicate key error (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    res.status(409).json({
      success: false,
      error: {
        code: 'CONFLICT',
        message: `Resource with this '${field}' already exists`
      }
    });
    return;
  }

  // Handle standard Custom Errors
  const statusCode = err.statusCode || 500;
  const errorCode = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'An unexpected error occurred';

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: message,
      ...(err.fields ? { fields: err.fields } : {}),
    },
  });
};
