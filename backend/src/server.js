/**
 * MediaVault - Universal Media Downloader Backend
 * Production-ready Express.js server with yt-dlp + FFmpeg
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import analyzeRouter from './routes/analyze.js';
import downloadRouter from './routes/download.js';
import formatsRouter from './routes/formats.js';
import historyRouter from './routes/history.js';
import favoritesRouter from './routes/favorites.js';
import statusRouter from './routes/status.js';
import adminRouter from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';
import { connectDB } from './db/index.js';
import { cleanupScheduler } from './utils/cleanup.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const httpServer = createServer(app);

// ═══════════════════════════════════════
// SECURITY MIDDLEWARE
// ═══════════════════════════════════════
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // Configured separately for API
}));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
  'Content-Type',
  'Authorization',
  'X-API-Key',
  'x-session-id'
],
}));

// ═══════════════════════════════════════
// RATE LIMITING
// ═══════════════════════════════════════
const generalLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
  skip: (req) => req.ip === '127.0.0.1', // Skip localhost
});

const downloadLimiter = rateLimit({
  windowMs: 1 * 1000,
  max: 999999,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests',
  },
});

const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 min
  max: 30,
  message: { error: 'Too many analyze requests. Slow down.' },
});

// ═══════════════════════════════════════
// GENERAL MIDDLEWARE
// ═══════════════════════════════════════
app.use(compression());
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// STATIC DOWNLOADS

// STATIC DOWNLOAD FILES

app.use(

  '/downloads',

  express.static(

    path.join(
      process.cwd(),
      'temp',
      'downloads'
    ),

    {

      index: false,

      setHeaders: (
        res
      ) => {

        res.setHeader(
          'Access-Control-Allow-Origin',
          '*'
        );

        res.setHeader(
          'Content-Disposition',
          'attachment'
        );

        res.setHeader(
          'Cache-Control',
          'no-store'
        );

        res.setHeader(
          'Content-Type',
          'application/octet-stream'
        );
      },
    }
  )
);

// ═══════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════
app.use('/api/v1/analyze', analyzeLimiter, analyzeRouter);
app.use('/api/v1/download', downloadLimiter, downloadRouter);
app.use('/api/v1/formats', generalLimiter, formatsRouter);
app.use('/api/v1/history', generalLimiter, historyRouter);
app.use('/api/v1/favorites', generalLimiter, favoritesRouter);
app.use('/api/v1/status', generalLimiter, statusRouter);
app.use('/api/v1/admin', adminRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.path });
});

// Global error handler
app.use(errorHandler);

// ═══════════════════════════════════════
// START SERVER
// ═══════════════════════════════════════
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    logger.info('✅ Database connected');

    cleanupScheduler.start();
    logger.info('✅ Cleanup scheduler started');

    httpServer.listen(PORT, () => {
      logger.info(`🚀 MediaVault API running on port ${PORT}`);
      logger.info(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});

start();

export default app;
