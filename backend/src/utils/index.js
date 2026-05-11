// ─────────────────────────────────────────────
// utils/sanitize.js
// ─────────────────────────────────────────────

/**
 * Sanitize URL to prevent command injection
 * Only allow http/https protocols
 */
export function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';

  // Strip any shell metacharacters
  const cleaned = url.trim().replace(/[;&|`$<>\\]/g, '');

  // Only allow http/https
  try {
    const parsed = new URL(cleaned);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Sanitize filename for safe file system use
 */
export function sanitizeFilename(name) {
  if (!name || typeof name !== 'string') return 'download';
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9\-_. ]/gi, '_')
    .replace(/\s+/g, '_')
    .replace(/__+/g, '_')
    .replace(/^[._-]+/, '')
    .slice(0, 100) || 'download';
}

// ─────────────────────────────────────────────
// utils/logger.js
// ─────────────────────────────────────────────

import winston from 'winston';
import path from 'path';
import fs from 'fs';

const LOG_DIR = process.env.LOG_DIR || path.join(process.cwd(), 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${stack || message}`;
});

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), logFormat),
      silent: process.env.NODE_ENV === 'test',
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'combined.log'),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 10,
    }),
  ],
});

// ─────────────────────────────────────────────
// utils/cleanup.js
// ─────────────────────────────────────────────

import fs2 from 'fs';
import path2 from 'path';
import cron from 'node-cron';

const TEMP_DIR = process.env.TEMP_DIR || path2.join(process.cwd(), 'temp/downloads');
const MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

function cleanupTempFiles() {
  if (!fs2.existsSync(TEMP_DIR)) return;

  const now = Date.now();
  let cleaned = 0;

  try {
    const files = fs2.readdirSync(TEMP_DIR);
    for (const file of files) {
      const filePath = path2.join(TEMP_DIR, file);
      try {
        const stat = fs2.statSync(filePath);
        if (now - stat.mtimeMs > MAX_AGE_MS) {
          fs2.unlinkSync(filePath);
          cleaned++;
        }
      } catch (e) {
        // File already deleted or permission issue
      }
    }
    if (cleaned > 0) logger.info(`Cleanup: removed ${cleaned} expired temp files`);
  } catch (e) {
    logger.error('Cleanup error:', e.message);
  }
}

export const cleanupScheduler = {
  start() {
    // Run every 15 minutes
    cron.schedule('*/15 * * * *', cleanupTempFiles);
    // Also run on startup
    cleanupTempFiles();
  }
};

// ─────────────────────────────────────────────
// middleware/errorHandler.js
// ─────────────────────────────────────────────

export function errorHandler(err, req, res, next) {
  logger.error(`Error in ${req.method} ${req.path}:`, err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, error: err.message });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message;

  res.status(statusCode).json({ success: false, error: message });
}
