import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format seconds into mm:ss or h:mm:ss */
export function formatDuration(seconds: number): string {
  if (!seconds || seconds < 0) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Format bytes into human-readable string */
export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let i = 0;
  while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
  return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Format large numbers (1200 → 1.2K, 5000000 → 5M) */
export function formatNumber(n: number): string {
  if (!n || n < 0) return '0';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000)     return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)         return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

/** Truncate string with ellipsis */
export function truncate(str: string, maxLen: number): string {
  if (!str) return '';
  return str.length <= maxLen ? str : `${str.slice(0, maxLen - 3)}...`;
}

/** Generate a random UUID v4 */
export function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** Debounce a function */
export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

/** Sleep for N milliseconds */
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Get platform emoji */
export function getPlatformEmoji(platform: string): string {
  const map: Record<string, string> = {
    youtube: '▶', instagram: '📸', tiktok: '🎵',
    twitter: '🐦', facebook: '📘', vimeo: '🎬',
    reddit: '🎙', dailymotion: '🎞', pinterest: '📌', web: '🌐',
  };
  return map[platform] ?? '🌐';
}

/** Detect platform from URL string */
export function detectPlatform(url: string): string {
  const u = url.toLowerCase();
  if (u.includes('youtube') || u.includes('youtu.be')) return 'youtube';
  if (u.includes('instagram')) return 'instagram';
  if (u.includes('tiktok')) return 'tiktok';
  if (u.includes('twitter') || u.includes('x.com')) return 'twitter';
  if (u.includes('facebook') || u.includes('fb.watch')) return 'facebook';
  if (u.includes('vimeo')) return 'vimeo';
  if (u.includes('reddit')) return 'reddit';
  if (u.includes('dailymotion')) return 'dailymotion';
  if (u.includes('pinterest')) return 'pinterest';
  return 'web';
}

/** Validate URL is http/https */
export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

/** Get MIME type for a format */
export function getMimeType(format: string): string {
  const types: Record<string, string> = {
    mp4: 'video/mp4', mp3: 'audio/mpeg',
    webm: 'video/webm', m4a: 'audio/mp4',
  };
  return types[format] ?? 'application/octet-stream';
}
