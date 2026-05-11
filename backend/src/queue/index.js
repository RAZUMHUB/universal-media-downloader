/**
 * MediaVault Backend
 * FULLY FIXED VERSION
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

// ─────────────────────────────────────────────

dotenv.config();

const __dirname =
  path.dirname(
    fileURLToPath(
      import.meta.url
    )
  );

const app =
  express();

const httpServer =
  createServer(app);

// ─────────────────────────────────────────────
// SECURITY
// ─────────────────────────────────────────────

app.use(

  helmet({

    crossOriginResourcePolicy: {
      policy:
        'cross-origin',
    },

    contentSecurityPolicy:
      false,
  })
);

app.use(

  cors({

    origin: '*',

    methods: [
      'GET',
      'POST',
      'PUT',
      'DELETE',
      'OPTIONS',
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-API-Key',
      'x-session-id',
    ],
  })
);

// ─────────────────────────────────────────────
// LIMITERS
// ─────────────────────────────────────────────

const generalLimiter =
  rateLimit({

    windowMs:
      60 *
      60 *
      1000,

    max: 100,

    standardHeaders:
      true,

    legacyHeaders:
      false,

    message: {
      error:
        'Too many requests',
    },

    skip: (req) =>
      req.ip ===
      '127.0.0.1',
  });

const downloadLimiter =
  rateLimit({

    windowMs: 1000,

    max: 999999,

    standardHeaders:
      true,

    legacyHeaders:
      false,

    message: {
      error:
        'Too many downloads',
    },
  });

const analyzeLimiter =
  rateLimit({

    windowMs:
      60 * 1000,

    max: 30,

    message: {
      error:
        'Too many analyze requests',
    },
  });

// ─────────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────────

app.use(compression());

app.use(

  morgan(
    'combined',
    {
      stream: {
        write: (msg) =>
          logger.info(
            msg.trim()
          ),
      },
    }
  )
);

app.use(

  express.json({
    limit: '10mb',
  })
);

app.use(

  express.urlencoded({

    extended: true,

    limit: '10mb',
  })
);

// ─────────────────────────────────────────────
// DOWNLOADS STATIC
// ─────────────────────────────────────────────

app.use(

  '/downloads',

  express.static(

    path.join(
      process.cwd(),
      'temp',
      'downloads'
    ),

    {
      setHeaders: (
        res,
        filePath
      ) => {

        // CORS

        res.setHeader(
          'Access-Control-Allow-Origin',
          '*'
        );

        res.setHeader(
          'Access-Control-Allow-Methods',
          'GET'
        );

        res.setHeader(
          'Access-Control-Allow-Headers',
          '*'
        );

        // FORCE DOWNLOAD

        const fileName =
          path.basename(
            filePath
          );

        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${fileName}"`
        );

        // CACHE

        res.setHeader(
          'Cache-Control',
          'no-cache'
        );
      },
    }
  )
);

// ─────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────

app.use(
  '/api/v1/analyze',
  analyzeLimiter,
  analyzeRouter
);

app.use(
  '/api/v1/download',
  downloadLimiter,
  downloadRouter
);

app.use(
  '/api/v1/formats',
  generalLimiter,
  formatsRouter
);

app.use(
  '/api/v1/history',
  generalLimiter,
  historyRouter
);

app.use(
  '/api/v1/favorites',
  generalLimiter,
  favoritesRouter
);

app.use(
  '/api/v1/status',
  generalLimiter,
  statusRouter
);

app.use(
  '/api/v1/admin',
  adminRouter
);

// ─────────────────────────────────────────────
// HEALTH
// ─────────────────────────────────────────────

app.get(
  '/health',
  (
    req,
    res
  ) => {

    res.json({

      status: 'ok',

      timestamp:
        new Date().toISOString(),

      uptime:
        process.uptime(),

      version:
        '1.0.0',
    });
  }
);

// ─────────────────────────────────────────────
// 404
// ─────────────────────────────────────────────

app.use(
  (
    req,
    res
  ) => {

    res.status(404).json({

      error:
        'Route not found',

      path:
        req.path,
    });
  }
);

// ─────────────────────────────────────────────
// ERROR HANDLER
// ─────────────────────────────────────────────

app.use(
  errorHandler
);

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────

const PORT =
  process.env.PORT ||
  5000;

async function start() {

  try {

    await connectDB();

    logger.info(
      'Database connected'
    );

    cleanupScheduler.start();

    logger.info(
      'Cleanup scheduler started'
    );

    httpServer.listen(
      PORT,
      () => {

        logger.info(
          `MediaVault API running on port ${PORT}`
        );

        logger.info(
          `Environment: ${
            process.env.NODE_ENV ||
            'development'
          }`
        );
      }
    );

  } catch (err) {

    logger.error(
      'Failed to start server:',
      err
    );

    process.exit(1);
  }
}

// ─────────────────────────────────────────────
// SHUTDOWN
// ─────────────────────────────────────────────

process.on(
  'SIGTERM',
  async () => {

    logger.info(
      'SIGTERM received'
    );

    httpServer.close(
      () => {

        logger.info(
          'Server closed'
        );

        process.exit(0);
      }
    );
  }
);

process.on(
  'unhandledRejection',
  (reason) => {

    logger.error(
      'Unhandled Rejection:',
      reason
    );
  }
);

// ─────────────────────────────────────────────

start();

export default app;