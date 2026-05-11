/**
 * src/worker.js
 * Standalone BullMQ worker process
 * Run separately from the API server for better CPU isolation
 */

import { Worker, QueueEvents } from 'bullmq';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { logger } from './utils/logger.js';
import { connectDB } from './db/index.js';
import { JobStatus } from './models/Job.js';
import { buildQualitySelector } from './routes/download.js';
import { cleanupScheduler } from './utils/cleanup.js';

dotenv.config();

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
};

const TEMP_DIR = process.env.TEMP_DIR || path.join(process.cwd(), 'temp/downloads');
fs.mkdirSync(TEMP_DIR, { recursive: true });

// ─────────────────────────────────────────────
// Job Processor
// ─────────────────────────────────────────────
async function processDownloadJob(job) {
  const { jobId, url, format, quality, audioBitrate, title } = job.data;
  const ytdlpPath = process.env.YTDLP_PATH || 'yt-dlp';
  const ffmpegPath = process.env.FFMPEG_PATH || 'ffmpeg';

  const safeTitle = sanitize(title || 'download');
  const outputFilename = `${safeTitle}-${jobId.slice(0, 8)}.${format}`;
  const outputPath = path.join(TEMP_DIR, outputFilename);
  const qualitySelector = buildQualitySelector(format, quality);

  logger.info(`[Worker] Processing job ${jobId}: ${format} ${quality} from ${url}`);
  await job.updateProgress(5);

  return new Promise((resolve, reject) => {
    const isAudioOnly = ['mp3', 'm4a'].includes(format);

    if (isAudioOnly) {
      processAudioJob({ url, format, outputPath, audioBitrate, ytdlpPath, ffmpegPath, job })
        .then(result => resolve(result))
        .catch(reject);
    } else {
      processVideoJob({ url, format, quality, qualitySelector, outputPath, ytdlpPath, ffmpegPath, job })
        .then(result => resolve(result))
        .catch(reject);
    }
  });
}

// ─── Video Download Handler ───────────────────
function processVideoJob({ url, qualitySelector, outputPath, ytdlpPath, job }) {
  return new Promise((resolve, reject) => {
    // For best quality: download video+audio separately then merge with FFmpeg
    const args = [
      '-f', qualitySelector,
      '--no-playlist',
      '--no-warnings',
      '--no-part',
      '--socket-timeout', '30',
      '--retries', '3',
      '--newline',
      '-o', outputPath,
      url,
    ];

    const proc = spawn(ytdlpPath, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    proc.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      // Parse download percentage
      const match = text.match(/\[download\]\s+([\d.]+)%/);
      if (match) {
        const pct = Math.min(Math.round(parseFloat(match[1])), 95);
        job.updateProgress(pct).catch(() => {});
      }
    });

    proc.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      logger.debug(`[yt-dlp stderr] ${text.trim()}`);
    });

    proc.on('close', async (code) => {
      if (code !== 0) {
        return reject(new Error(`yt-dlp exited with code ${code}`));
      }
      await job.updateProgress(100).catch(() => {});
      const stat = fs.existsSync(outputPath) ? fs.statSync(outputPath) : null;
      resolve({
        outputPath,
        format: 'mp4',
        filesize: stat?.size || 0,
        filename: path.basename(outputPath),
      });
    });

    proc.on('error', (err) => {
      reject(new Error(`yt-dlp spawn error: ${err.message}`));
    });
  });
}

// ─── Audio Extraction Handler ─────────────────
function processAudioJob({ url, format, outputPath, audioBitrate, ytdlpPath, ffmpegPath, job }) {
  return new Promise((resolve, reject) => {
    const ytArgs = [
      '-f', 'bestaudio',
      '--no-playlist',
      '--no-warnings',
      '--socket-timeout', '30',
      '-o', '-', // Pipe to stdout
      url,
    ];

    const acodec = format === 'm4a' ? 'aac' : 'libmp3lame';
    const aformat = format === 'm4a' ? 'mp4' : 'mp3';
    const ffArgs = [
      '-y',
      '-i', 'pipe:0',
      '-vn',
      '-acodec', acodec,
      '-ab', `${audioBitrate || 192}k`,
      '-ar', '44100',
      '-ac', '2',
      '-f', aformat,
      outputPath,
    ];

    const ytProc = spawn(ytdlpPath, ytArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
    const ffProc = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'pipe', 'pipe'] });

    ytProc.stdout.pipe(ffProc.stdin);

    let ffProgress = 10;
    ffProc.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      // FFmpeg time progress
      if (text.includes('time=') && ffProgress < 90) {
        ffProgress += 8;
        job.updateProgress(Math.min(ffProgress, 90)).catch(() => {});
      }
    });

    ytProc.stderr.on('data', (chunk) => {
      logger.debug(`[yt-dlp audio] ${chunk.toString().trim()}`);
    });

    ffProc.on('close', async (code) => {
      if (code !== 0) return reject(new Error('FFmpeg audio conversion failed'));
      await job.updateProgress(100).catch(() => {});
      const stat = fs.existsSync(outputPath) ? fs.statSync(outputPath) : null;
      resolve({
        outputPath,
        format,
        filesize: stat?.size || 0,
        filename: path.basename(outputPath),
      });
    });

    ytProc.on('error', reject);
    ffProc.on('error', reject);

    // If yt-dlp closes stdin, signal FFmpeg
    ytProc.on('close', (code) => {
      if (code !== 0) {
        ffProc.stdin.destroy();
        reject(new Error(`yt-dlp audio fetch failed (code ${code})`));
      }
    });
  });
}

// ─────────────────────────────────────────────
// Worker Lifecycle
// ─────────────────────────────────────────────
async function startWorker() {
  try {
    await connectDB();
    logger.info('[Worker] DB connected');

    cleanupScheduler.start();

    const worker = new Worker('downloads', processDownloadJob, {
      connection,
      concurrency: parseInt(process.env.WORKER_CONCURRENCY || '3'),
      lockDuration: 300_000, // 5 min lock per job
      stalledInterval: 60_000,
    });

    worker.on('active', async (job) => {
      logger.info(`[Worker] Job active: ${job.id}`);
      await JobStatus.findOneAndUpdate(
        { jobId: job.id },
        { status: 'processing', startedAt: new Date() },
        { upsert: true, new: true }
      );
    });

    worker.on('completed', async (job, result) => {
      logger.info(`[Worker] Job completed: ${job.id} → ${result.filename}`);
      await JobStatus.findOneAndUpdate(
        { jobId: job.id },
        {
          status: 'completed',
          progress: 100,
          outputPath: result.outputPath,
          format: result.format,
          filesize: result.filesize,
          completedAt: new Date(),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        }
      );
    });

    worker.on('failed', async (job, err) => {
      logger.error(`[Worker] Job failed: ${job?.id} — ${err.message}`);
      await JobStatus.findOneAndUpdate(
        { jobId: job?.id },
        {
          status: 'failed',
          error: err.message,
          failedAt: new Date(),
        },
        { upsert: true }
      );
    });

    worker.on('progress', async (job, progress) => {
      await JobStatus.findOneAndUpdate(
        { jobId: job.id },
        { progress, updatedAt: new Date() }
      );
    });

    worker.on('error', (err) => {
      logger.error('[Worker] Worker error:', err);
    });

    logger.info(`[Worker] 🚀 Started with concurrency=${process.env.WORKER_CONCURRENCY || 3}`);

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('[Worker] SIGTERM — closing gracefully...');
      await worker.close();
      process.exit(0);
    });
  } catch (err) {
    logger.error('[Worker] Failed to start:', err);
    process.exit(1);
  }
}

function sanitize(name) {
  return (name || 'download')
    .replace(/[^a-z0-9\-_. ]/gi, '_')
    .replace(/\s+/g, '_')
    .slice(0, 80);
}

startWorker();
