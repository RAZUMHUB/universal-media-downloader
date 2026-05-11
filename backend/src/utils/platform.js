/**
 * utils/platform.js — Platform detection and URL utilities
 */

const PLATFORMS = {
  youtube:     /youtube\.com|youtu\.be/i,
  instagram:   /instagram\.com/i,
  tiktok:      /tiktok\.com/i,
  twitter:     /twitter\.com|x\.com/i,
  facebook:    /facebook\.com|fb\.watch/i,
  vimeo:       /vimeo\.com/i,
  reddit:      /reddit\.com/i,
  dailymotion: /dailymotion\.com/i,
  pinterest:   /pinterest\./i,
  twitch:      /twitch\.tv/i,
  soundcloud:  /soundcloud\.com/i,
  bilibili:    /bilibili\.com/i,
  rumble:      /rumble\.com/i,
  odysee:      /odysee\.com/i,
};

/**
 * Detect platform from URL
 * @param {string} url
 * @returns {string}
 */
export function detectPlatform(url) {
  if (!url) return 'web';
  for (const [name, regex] of Object.entries(PLATFORMS)) {
    if (regex.test(url)) return name;
  }
  return 'web';
}

/**
 * Check if URL is from a supported platform
 * @param {string} url
 * @returns {boolean}
 */
export function isSupportedPlatform(url) {
  return detectPlatform(url) !== 'web' || url.match(/\.(mp4|webm|mov|avi|mkv|m4v)(\?.*)?$/i);
}

/**
 * Get yt-dlp format selector based on requested format and quality
 * @param {string} format — mp4|mp3|webm|m4a
 * @param {string} quality — 144p|480p|720p|1080p|2k|4k|best
 * @returns {string}
 */
export function getFormatSelector(format, quality) {
  if (format === 'mp3' || format === 'm4a') {
    return 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio';
  }

  const heightMap = {
    '144p': 144, '240p': 240, '360p': 360, '480p': 480,
    '720p': 720, '1080p': 1080, '2k': 1440, '4k': 2160,
  };

  const height = heightMap[quality];
  if (!height || quality === 'best') {
    return format === 'webm'
      ? 'bestvideo[ext=webm]+bestaudio[ext=webm]/bestvideo+bestaudio/best'
      : 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best[ext=mp4]/best';
  }

  return format === 'webm'
    ? `bestvideo[height<=${height}][ext=webm]+bestaudio[ext=webm]/bestvideo[height<=${height}]+bestaudio/best[height<=${height}]`
    : `bestvideo[height<=${height}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=${height}]+bestaudio/best[height<=${height}][ext=mp4]/best[height<=${height}]`;
}

export const PLATFORM_NAMES = Object.keys(PLATFORMS);
