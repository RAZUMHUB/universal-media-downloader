import fs from 'fs';
import path from 'path';
import cron from 'node-cron';
import { logger } from './logger.js';

const TEMP_DIR = process.env.TEMP_DIR || path.join(process.cwd(), 'temp/downloads');
const MAX_AGE_MS = parseInt(process.env.MAX_FILE_AGE_MINUTES || '30') * 60 * 1000;

function cleanupTempFiles() {
  if (!fs.existsSync(TEMP_DIR)) return;
  const now = Date.now();
  let cleaned = 0;
  try {
    const files = fs.readdirSync(TEMP_DIR);
    for (const file of files) {
      if (file === '.gitkeep') continue;
      const fp = path.join(TEMP_DIR, file);
      try {
        const stat = fs.statSync(fp);
        if (now - stat.mtimeMs > MAX_AGE_MS) { fs.unlinkSync(fp); cleaned++; }
      } catch { /* already deleted or locked */ }
    }
    if (cleaned > 0) logger.info(`Cleanup: removed ${cleaned} expired temp files`);
  } catch (e) {
    logger.error('Cleanup error:', e.message);
  }
}

export const cleanupScheduler = {
  start() {
    cron.schedule('*/15 * * * *', cleanupTempFiles);
    cleanupTempFiles();
    logger.info('Cleanup scheduler started (runs every 15 min)');
  }
};
