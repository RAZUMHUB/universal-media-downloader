// ─────────────────────────────────────────────
// models/Job.js — MongoDB Job Status Schema
// ─────────────────────────────────────────────
import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  jobId: { type: String, required: true, unique: true, index: true },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  },
  progress: { type: Number, default: 0 },
  url: { type: String, required: true },
  format: { type: String },
  quality: { type: String },
  audioBitrate: { type: Number },
  title: { type: String },
  outputPath: { type: String },
  filesize: { type: Number },
  error: { type: String },
  ip: { type: String },
  createdAt: { type: Date, default: Date.now },
  startedAt: { type: Date },
  completedAt: { type: Date },
  failedAt: { type: Date },
  expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  updatedAt: { type: Date },
});

export const JobStatus = mongoose.model('JobStatus', jobSchema);


// ─────────────────────────────────────────────
// models/Download.js — Download History Schema
// ─────────────────────────────────────────────
const downloadSchema = new mongoose.Schema({
  sessionId: { type: String, index: true },
  url: { type: String, required: true },
  platform: { type: String },
  title: { type: String },
  thumbnail: { type: String },
  format: { type: String },
  quality: { type: String },
  filesize: { type: Number },
  isFavorite: { type: Boolean, default: false },
  ip: { type: String },
  userAgent: { type: String },
  createdAt: { type: Date, default: Date.now },
});

downloadSchema.index({ sessionId: 1, createdAt: -1 });

export const Download = mongoose.model('Download', downloadSchema);


// ─────────────────────────────────────────────
// db/index.js — Database Connection
// ─────────────────────────────────────────────
import { logger } from '../utils/logger.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected) return;

  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediavault';

  try {
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    logger.info(`MongoDB connected: ${MONGODB_URI}`);

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
      isConnected = false;
    });
  } catch (err) {
    logger.error('MongoDB connection failed:', err.message);
    // Don't throw — allow app to run without DB (degraded mode)
  }
}


// ─────────────────────────────────────────────
// routes/history.js
// ─────────────────────────────────────────────
import express from 'express';
const historyRouter = express.Router();

historyRouter.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  const page = Math.max(1, parseInt(req.query.page) || 1);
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
      data: { items, total, page, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch history' });
  }
});

historyRouter.delete('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    await Download.findOneAndDelete({ _id: req.params.id, sessionId });
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Delete failed' });
  }
});

export { historyRouter };


// ─────────────────────────────────────────────
// routes/favorites.js
// ─────────────────────────────────────────────
const favoritesRouter = express.Router();

favoritesRouter.post('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    await Download.findOneAndUpdate(
      { _id: req.params.id, sessionId },
      { isFavorite: true }
    );
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to add favorite' });
  }
});

favoritesRouter.delete('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.ip;
  try {
    await Download.findOneAndUpdate(
      { _id: req.params.id, sessionId },
      { isFavorite: false }
    );
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to remove favorite' });
  }
});

export { favoritesRouter };


// ─────────────────────────────────────────────
// routes/formats.js
// ─────────────────────────────────────────────
const formatsRouter = express.Router();

formatsRouter.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      platforms: [
        'youtube', 'instagram', 'tiktok', 'twitter', 'facebook',
        'vimeo', 'reddit', 'dailymotion', 'pinterest', 'twitch',
        'soundcloud', 'bandcamp', 'bilibili', 'niconico', 'rumble',
      ],
      formats: ['mp4', 'mp3', 'webm', 'm4a'],
      qualities: ['144p', '240p', '360p', '480p', '720p', '1080p', '2k', '4k', 'best'],
      audioBitrates: [64, 128, 192, 320],
    }
  });
});

export { formatsRouter };


// ─────────────────────────────────────────────
// routes/admin.js
// ─────────────────────────────────────────────
import jwt from 'jsonwebtoken';

const adminRouter = express.Router();

function adminAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Admin token required' });
  try {
    jwt.verify(token, process.env.ADMIN_SECRET || 'change-this-secret');
    next();
  } catch {
    res.status(401).json({ error: 'Invalid admin token' });
  }
}

adminRouter.get('/stats', adminAuth, async (req, res) => {
  try {
    const [totalDownloads, activeJobs, completedToday] = await Promise.all([
      Download.countDocuments(),
      JobStatus.countDocuments({ status: { $in: ['pending', 'processing'] } }),
      Download.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 86400000) }
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalDownloads,
        activeJobs,
        completedToday,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version,
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Stats fetch failed' });
  }
});

adminRouter.get('/jobs', adminAuth, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  try {
    const jobs = await JobStatus.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * 20)
      .limit(20)
      .lean();
    res.json({ success: true, data: jobs });
  } catch {
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

export { adminRouter };
