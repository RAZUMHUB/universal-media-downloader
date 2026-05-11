/**
 * utils/ffmpeg.js — FFmpeg helper utilities
 * Probes media, validates installation, builds arg arrays
 */

import { spawn, execFile } from 'child_process';
import { promisify } from 'util';
import { logger } from './logger.js';

const execFileAsync = promisify(execFile);
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';

/**
 * Verify FFmpeg is installed and return version
 */
export async function checkFFmpeg() {
  try {
    const { stdout } = await execFileAsync(FFMPEG, ['-version'], { timeout: 10000 });
    const match = stdout.match(/ffmpeg version ([^\s]+)/);
    return { ok: true, version: match?.[1] || 'unknown' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Probe a local media file for duration, codec info
 */
export async function probeFile(filePath) {
  return new Promise((resolve, reject) => {
    const args = [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_format',
      '-show_streams',
      filePath,
    ];

    const proc = spawn(FFPROBE, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';

    proc.stdout.on('data', (chunk) => { stdout += chunk; });
    proc.on('close', (code) => {
      if (code !== 0) return reject(new Error('ffprobe failed'));
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error('ffprobe output parse error'));
      }
    });
    proc.on('error', reject);
  });
}

/**
 * Build FFmpeg args for audio extraction
 */
export function buildAudioArgs({ inputPath, outputPath, format, bitrate = 192 }) {
  const acodec = format === 'm4a' ? 'aac' : 'libmp3lame';
  const aformat = format === 'm4a' ? 'mp4' : 'mp3';
  return [
    '-y',
    '-i', inputPath,
    '-vn',
    '-acodec', acodec,
    '-ab', `${bitrate}k`,
    '-ar', '44100',
    '-ac', '2',
    '-f', aformat,
    outputPath,
  ];
}

/**
 * Build FFmpeg args for video+audio merging (DASH/HLS sources)
 */
export function buildMergeArgs({ videoPath, audioPath, outputPath }) {
  return [
    '-y',
    '-i', videoPath,
    '-i', audioPath,
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-movflags', '+faststart',
    outputPath,
  ];
}

/**
 * Run FFmpeg with progress callback
 * @param {string[]} args
 * @param {Function} onProgress — called with 0-100
 * @param {number} totalDurationSec
 */
export function runFFmpeg(args, onProgress, totalDurationSec) {
  return new Promise((resolve, reject) => {
    const proc = spawn(FFMPEG, args, { stdio: ['ignore', 'pipe', 'pipe'] });

    proc.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      if (totalDurationSec && onProgress) {
        const timeMatch = text.match(/time=(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/);
        if (timeMatch) {
          const elapsed =
            parseInt(timeMatch[1]) * 3600 +
            parseInt(timeMatch[2]) * 60 +
            parseFloat(timeMatch[3]);
          const pct = Math.min(Math.round((elapsed / totalDurationSec) * 100), 99);
          onProgress(pct);
        }
      }
    });

    proc.on('close', (code) => {
      if (code === 0) { onProgress?.(100); resolve(); }
      else reject(new Error(`FFmpeg exited with code ${code}`));
    });

    proc.on('error', (err) => {
      reject(new Error(`FFmpeg spawn error: ${err.message}`));
    });
  });
}
