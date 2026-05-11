/**
 * /api/v1/history
 * Download history per session
 */
import express from 'express';
import { Download } from '../models/Download.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/** GET /api/v1/history */
router.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);

  try {
    const [items, total] = await Promise.all([
      Download.find({ sessionId })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Download.countDocuments({ sessionId }),
    ]);

    res.json({
      success: true,
      data: { items, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    logger.error('History fetch error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch history' });
  }
});

/** DELETE /api/v1/history/:id */
router.delete('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    await Download.findOneAndDelete({ _id: req.params.id, sessionId });
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Delete failed' });
  }
});

/** DELETE /api/v1/history (clear all) */
router.delete('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    const result = await Download.deleteMany({ sessionId });
    res.json({ success: true, deleted: result.deletedCount });
  } catch {
    res.status(500).json({ success: false, error: 'Clear failed' });
  }
});

export default router;
