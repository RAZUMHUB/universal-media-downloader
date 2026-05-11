/**
 * /api/v1/favorites
 * Toggle favorite status on download history items
 */
import express from 'express';
import { Download } from '../models/Download.js';

const router = express.Router();

/** GET /api/v1/favorites — list favorites */
router.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    const items = await Download.find({ sessionId, isFavorite: true })
      .sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: { items, total: items.length } });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch favorites' });
  }
});

/** POST /api/v1/favorites/:id — add favorite */
router.post('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    await Download.findOneAndUpdate({ _id: req.params.id, sessionId }, { isFavorite: true });
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to add favorite' });
  }
});

/** DELETE /api/v1/favorites/:id — remove favorite */
router.delete('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    await Download.findOneAndUpdate({ _id: req.params.id, sessionId }, { isFavorite: false });
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to remove favorite' });
  }
});

export default router;
