/**
 * /api/v1/analyze
 * Universal media analyzer
 * Supports:
 * - YouTube
 * - Instagram
 * - Facebook
 * - Pinterest
 * - TikTok
 * - Direct images/videos
 * - Fallback HTML scraping
 */

import express from 'express';
import { spawn } from 'child_process';
import { body, validationResult } from 'express-validator';
import { createClient } from 'redis';
import axios from 'axios';
import * as cheerio from 'cheerio';

import { logger } from '../utils/logger.js';
import { sanitizeUrl } from '../utils/sanitize.js';

const router = express.Router();

// ─────────────────────────────────────────────
// REDIS
// ─────────────────────────────────────────────

let redis = null;

(async () => {

  try {

    redis = createClient({
      url:
        process.env.REDIS_URL ||
        'redis://127.0.0.1:6379',
    });

    await redis.connect();

    console.log('REDIS CONNECTED');

  } catch (err) {

    console.log('REDIS DISABLED');
    console.log(err.message);

    redis = null;
  }

})();

const CACHE_TTL = 60 * 30;

// ─────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────

const analyzeValidation = [

  body('url')
    .trim()
    .notEmpty()
    .withMessage('URL is required')
    .isURL({ require_protocol: true })
    .withMessage('Invalid URL')
    .customSanitizer((val) =>
      sanitizeUrl(val)
    ),

];

// ─────────────────────────────────────────────
// ROUTE
// ─────────────────────────────────────────────

router.post(
  '/',
  analyzeValidation,
  async (req, res) => {

    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {

      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { url } = req.body;

    const cacheKey =
      `analyze:${Buffer
        .from(url)
        .toString('base64')}`;

    // CACHE
    if (redis) {

      try {

        const cached =
          await redis.get(cacheKey);

        if (cached) {

          console.log('CACHE HIT');

          return res.json({
            success: true,
            cached: true,
            data: JSON.parse(cached),
          });
        }

      } catch (err) {

        console.log(
          'CACHE READ ERROR'
        );

        console.log(err.message);
      }
    }

    try {

      let metadata;

      try {

        // PRIMARY
        metadata =
          await fetchMetadata(url);

      } catch (err) {

        console.log(
          'YT-DLP FAILED'
        );

        console.log(err.message);

        // FALLBACK
        metadata =
          await fallbackExtract(url);
      }

      // SAVE CACHE
      if (redis) {

        try {

          await redis.setEx(
            cacheKey,
            CACHE_TTL,
            JSON.stringify(metadata)
          );

        } catch (err) {

          console.log(
            'CACHE SAVE ERROR'
          );

          console.log(err.message);
        }
      }

      return res.json({
        success: true,
        data: metadata,
      });

    } catch (err) {

      console.log(
        'ANALYZE FAILED'
      );

      console.log(err);

      logger.error(err);

      return res.status(500).json({
        success: false,
        error:
          err.message ||
          'Analyze failed',
      });
    }
  }
);

// ─────────────────────────────────────────────
// YT-DLP FETCH
// ─────────────────────────────────────────────

function fetchMetadata(url) {

  return new Promise(
    (resolve, reject) => {

      const ytdlpPath =
        'C:\\Users\\ritik\\AppData\\Local\\Programs\\Python\\Python310\\Scripts\\yt-dlp.exe';

      const args = [

        '--dump-single-json',

        '--skip-download',

        '--no-playlist',

        '--force-ipv4',

        '--socket-timeout',
        '15',

        '--no-warnings',

        '--geo-bypass',

        '--extractor-args',
        'youtube:player_client=android',

        url,
      ];

      console.log(
        'STARTING YT-DLP'
      );

      console.log(url);

      let stdout = '';
      let stderr = '';

      const proc = spawn(
        ytdlpPath,
        args,
        {
          windowsHide: true,
        }
      );

      proc.stdout.on(
        'data',
        (data) => {

          stdout +=
            data.toString();
        }
      );

      proc.stderr.on(
        'data',
        (data) => {

          stderr +=
            data.toString();
        }
      );

      proc.on(
        'close',
        (code) => {

          clearTimeout(timeout);

          console.log(
            'YT-DLP EXIT CODE:',
            code
          );

          if (code !== 0) {

            console.log(stderr);

            return reject(
              new Error(
                stderr ||
                'yt-dlp failed'
              )
            );
          }

          try {

            const raw =
              JSON.parse(stdout);

            console.log(
              'YT-DLP SUCCESS'
            );

            resolve(
              normalizeMetadata(raw)
            );

          } catch (err) {

            console.log(
              'JSON PARSE ERROR'
            );

            reject(
              new Error(
                'Failed to parse yt-dlp output'
              )
            );
          }
        }
      );

      proc.on(
        'error',
        (err) => {

          clearTimeout(timeout);

          reject(
            new Error(
              `yt-dlp process failed: ${err.message}`
            )
          );
        }
      );

      const timeout =
        setTimeout(() => {

          try {

            proc.kill(
              'SIGKILL'
            );

          } catch {}

          reject(
            new Error(
              'yt-dlp timeout'
            )
          );

        }, 20000);
    }
  );
}

// ─────────────────────────────────────────────
// FALLBACK SCRAPER
// ─────────────────────────────────────────────

async function fallbackExtract(url) {

  console.log(
    'FALLBACK SCRAPER STARTED'
  );

  const response =
    await axios.get(url, {

      headers: {
        'User-Agent':
          'Mozilla/5.0',
      },

      timeout: 15000,
    });

  const html = response.data;

  const $ = cheerio.load(html);

  let mediaUrl = '';

  // VIDEO
  mediaUrl =

    $('meta[property="og:video"]')
      .attr('content') ||

    $('meta[property="og:video:url"]')
      .attr('content') ||

    $('video source')
      .attr('src') ||

    $('video')
      .attr('src') ||

    '';

  // IMAGE
  if (!mediaUrl) {

    mediaUrl =

      $('meta[property="og:image"]')
        .attr('content') ||

      $('img')
        .first()
        .attr('src') ||

      '';
  }

  if (!mediaUrl) {

    throw new Error(
      'No downloadable media found'
    );
  }

  return {

    id:
      Date.now().toString(),

    title:
      $('title').text() ||
      'Media',

    description: '',

    duration: 0,

    uploader: '',

    channel: '',

    thumbnail: mediaUrl,

    thumbnails: [mediaUrl],

    originalUrl: url,

    webpageUrl: url,

    viewCount: 0,

    likeCount: 0,

    uploadDate: '',

    formats: [

      {
        formatId: 'direct',

        ext:
          mediaUrl.includes('.mp4')
            ? 'mp4'
            : 'jpg',

        quality: 'best',

        resolution: null,

        filesize: null,

        filesizeHuman:
          'Unknown',

        fps: null,

        vcodec: 'unknown',

        acodec: 'unknown',

        hasVideo:
          mediaUrl.includes('.mp4'),

        hasAudio:
          mediaUrl.includes('.mp4'),

        url: mediaUrl,
      },
    ],

    bestFormats: {
      best: {
        url: mediaUrl,
      },
    },
  };
}

// ─────────────────────────────────────────────
// NORMALIZE
// ─────────────────────────────────────────────

function normalizeMetadata(raw) {

  const formats =
    (raw.formats || [])

      .filter((f) => {

        return (
          f &&
          (
            f.vcodec !== 'none' ||
            f.acodec !== 'none'
          ) &&
          f.url
        );
      })

      .map((f) => ({

        formatId:
          f.format_id,

        ext:
          f.ext,

        quality:
          f.height
            ? `${f.height}p`
            : 'audio',

        resolution:
          f.width &&
          f.height
            ? `${f.width}x${f.height}`
            : null,

        filesize:
          f.filesize ||
          f.filesize_approx ||
          null,

        filesizeHuman:
          formatBytes(
            f.filesize ||
            f.filesize_approx
          ),

        fps:
          f.fps || null,

        vcodec:
          f.vcodec === 'none'
            ? null
            : f.vcodec,

        acodec:
          f.acodec === 'none'
            ? null
            : f.acodec,

        hasVideo:
          f.vcodec !== 'none',

        hasAudio:
          f.acodec !== 'none',

        url:
          f.url,
      }))

      .slice(0, 50);

  return {

    id:
      raw.id,

    title:
      raw.title,

    description:
      raw.description?.slice(
        0,
        500
      ),

    duration:
      raw.duration,

    uploader:
      raw.uploader,

    channel:
      raw.channel,

    thumbnail:
      raw.thumbnail,

    thumbnails:
      raw.thumbnails || [],

    originalUrl:
      raw.webpage_url ||
      raw.original_url ||
      raw.url,

    webpageUrl:
      raw.webpage_url ||
      raw.original_url ||
      raw.url,

    viewCount:
      raw.view_count,

    likeCount:
      raw.like_count,

    uploadDate:
      raw.upload_date,

    formats,

    bestFormats:
      getBestFormats(formats),
  };
}

// ─────────────────────────────────────────────
// BEST FORMATS
// ─────────────────────────────────────────────

function getBestFormats(formats) {

  const videoFormats =
    formats

      .filter(
        (f) =>
          f.hasVideo &&
          f.hasAudio
      )

      .sort(
        (a, b) =>
          parseInt(b.quality) -
          parseInt(a.quality)
      );

  const audioFormats =
    formats.filter(
      (f) =>
        !f.hasVideo &&
        f.hasAudio
    );

  return {

    best:
      videoFormats[0] ||
      null,

    hd:
      videoFormats.find(
        (f) =>
          f.quality.includes(
            '1080'
          )
      ) || null,

    audio:
      audioFormats[0] ||
      null,
  };
}

// ─────────────────────────────────────────────
// FORMAT BYTES
// ─────────────────────────────────────────────

function formatBytes(bytes) {

  if (!bytes)
    return 'Unknown';

  const units = [
    'B',
    'KB',
    'MB',
    'GB',
  ];

  let i = 0;

  let value = bytes;

  while (
    value >= 1024 &&
    i < units.length - 1
  ) {

    value /= 1024;

    i++;
  }

  return `${value.toFixed(1)} ${units[i]}`;
}

export default router;