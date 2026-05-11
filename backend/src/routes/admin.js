/**
 * /api/v1/admin
 * Admin-only routes (require admin JWT)
 */
import express from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { JobStatus } from '../models/Job.js';
import { Download } from '../models/Download.js';
import { logger } from '../utils/logger.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();
const TEMP_DIR = process.env.TEMP_DIR || path.join(process.cwd(), 'temp/downloads');

/** GET /api/v1/admin/stats */
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [totalDownloads, activeJobs, completedToday, failedToday] = await Promise.all([
      Download.countDocuments(),
      JobStatus.countDocuments({ status: { $in: ['pending', 'processing'] } }),
      Download.countDocuments({ createdAt: { $gte: new Date(Date.now() - 86400000) } }),
      JobStatus.countDocuments({ status: 'failed', failedAt: { $gte: new Date(Date.now() - 86400000) } }),
    ]);

    // Disk usage
    let tempDirSize = 0;
    let tempFileCount = 0;
    try {
      const files = fs.readdirSync(TEMP_DIR);
      tempFileCount = files.length;
      for (const f of files) {
        try { tempDirSize += fs.statSync(path.join(TEMP_DIR, f)).size; } catch {}
      }
    } catch {}

    res.json({
      success: true,
      data: {
        totalDownloads,
        activeJobs,
        completedToday,
        failedToday,
        storage: { tempFileCount, tempDirSizeBytes: tempDirSize },
        process: {
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          nodeVersion: process.version,
          pid: process.pid,
        },
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    logger.error('Admin stats error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

/** GET /api/v1/admin/jobs */
router.get('/jobs', requireAdmin, async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)   || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const status = req.query.status;

  try {
    const filter = status ? { status } : {};
    const [jobs, total] = await Promise.all([
      JobStatus.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      JobStatus.countDocuments(filter),
    ]);
    res.json({ success: true, data: { jobs, total, page, pages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch jobs' });
  }
});

/** POST /api/v1/admin/cleanup — manually trigger temp file cleanup */
router.post('/cleanup', requireAdmin, async (req, res) => {
  try {
    const files = fs.readdirSync(TEMP_DIR);
    let cleaned = 0;
    const maxAge = 30 * 60 * 1000;
    for (const f of files) {
      if (f === '.gitkeep') continue;
      const fp = path.join(TEMP_DIR, f);
      try {
        if (Date.now() - fs.statSync(fp).mtimeMs > maxAge) { fs.unlinkSync(fp); cleaned++; }
      } catch {}
    }
    logger.info(`[Admin] Manual cleanup: removed ${cleaned} files`);
    res.json({ success: true, cleaned });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Cleanup failed' });
  }
});

/** DELETE /api/v1/admin/jobs/:jobId — cancel / delete a job */
router.delete('/jobs/:jobId', requireAdmin, async (req, res) => {
  try {
    const job = await JobStatus.findOneAndDelete({ jobId: req.params.jobId });
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

    // Delete output file if exists
    if (job.outputPath && fs.existsSync(job.outputPath)) {
      fs.unlinkSync(job.outputPath);
    }
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Delete failed' });
  }
});

export default router;
