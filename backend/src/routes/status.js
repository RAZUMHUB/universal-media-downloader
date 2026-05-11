// ─────────────────────────────────────────────
// routes/status.js
// ─────────────────────────────────────────────
import express from 'express';
import { JobStatus } from '../models/Job.js';

const router = express.Router();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * GET /api/v1/status/:jobId
 * Returns job progress, status, and download URL when ready
 */
router.get('/:jobId', async (req, res) => {
  const { jobId } = req.params;

  if (!UUID_REGEX.test(jobId)) {
    return res.status(400).json({ error: 'Invalid job ID format' });
  }

  try {
    const job = await JobStatus.findOne({ jobId }).lean();

    if (!job) {
      return res.status(404).json({ error: 'Job not found or expired' });
    }

    const response = {
      jobId: job.jobId,
      status: job.status, // pending | processing | completed | failed
      progress: job.progress || 0,
      format: job.format,
      filesize: job.filesize,
      error: job.error || null,
      createdAt: job.createdAt,
    };

    if (job.status === 'completed') {
      response.downloadUrl = `/api/v1/download/stream/${jobId}`;
      response.expiresAt = job.expiresAt;
    }

    res.json({ success: true, data: response });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch job status' });
  }
});

/**
 * GET /api/v1/status/:jobId/sse
 * Server-Sent Events for real-time progress
 */
router.get('/:jobId/sse', async (req, res) => {
  const { jobId } = req.params;
  if (!UUID_REGEX.test(jobId)) return res.status(400).end();

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Nginx: disable buffering
  res.flushHeaders();

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  const interval = setInterval(async () => {
    try {
      const job = await JobStatus.findOne({ jobId }).lean();
      if (!job) { send({ error: 'Not found' }); clearInterval(interval); res.end(); return; }

      send({ status: job.status, progress: job.progress || 0 });

      if (job.status === 'completed' || job.status === 'failed') {
        if (job.status === 'completed') {
          send({ status: 'completed', downloadUrl: `/api/v1/download/stream/${jobId}` });
        }
        clearInterval(interval);
        res.end();
      }
    } catch (e) {
      clearInterval(interval);
      res.end();
    }
  }, 1000);

  req.on('close', () => clearInterval(interval));
});

export default router;
