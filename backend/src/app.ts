import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { userRoutes } from './modules/users/user.routes.js';
import { invoiceRoutes } from './modules/invoices/invoice.routes.js';
import { contactRoutes } from './modules/contact/contact.routes.js';

const app = express();

// ── Health & Readiness Endpoints (outside global limits/middleware) ─────
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, data: { status: 'OK', message: 'Service is healthy' } });
});

app.get('/ready', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  if (dbStatus === 1) {
    res.status(200).json({ success: true, data: { status: 'READY', database: 'connected' } });
  } else {
    res.status(503).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Database connection is not ready' }
    });
  }
});

// ── Security & Utility Middlewares ──────────────────────────────────────
app.use(helmet());

// CORS explicit origins check
const allowedOrigins = env.CORS_ORIGINS.split(',');
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']
  })
);

app.use(cookieParser());

// Limit body payloads to prevent DOS attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Patch req.query to be writable for express-mongo-sanitize compatibility in Express 5
app.use((req, res, next) => {
  Object.defineProperty(req, 'query', {
    value: req.query,
    writable: true,
    configurable: true,
    enumerable: true
  });
  next();
});

// Strip MongoDB operators ($ and .) to prevent NoSQL injections
app.use(mongoSanitize());

// ── Rate Limiters ────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please slow down.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api', apiLimiter);

// ── API Routes Mount ─────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/invoices', invoiceRoutes);
app.use('/api/v1/contact', contactRoutes);

// Catch-all for unhandled routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Endpoint not found' }
  });
});

// ── Central Error Handling Middleware (must be last) ────────────────────
app.use(errorHandler);

export default app;
export { app };
