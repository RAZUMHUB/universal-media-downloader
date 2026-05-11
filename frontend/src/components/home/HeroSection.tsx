'use client';
import { motion } from 'framer-motion';
import { DownloaderCard } from '@/components/downloader/DownloaderCard';

const PLATFORMS = [
  '▶ YouTube','📸 Instagram','🎵 TikTok','🐦 Twitter/X',
  '📘 Facebook','🎬 Vimeo','🎙 Reddit','📌 Pinterest',
  '🎞 Dailymotion','🔴 Twitch','☁️ SoundCloud','+ 40 More',
];

export function HeroSection() {
  return (
    <section className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-16 text-center">
      <motion.div
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/12 border border-accent/30 text-[13px] text-accent/80 mb-8"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
        Free · Fast · No Limits · 50+ Platforms
      </motion.div>

      <motion.h1
        className="font-display font-extrabold text-[clamp(40px,8vw,88px)] leading-[1.0] tracking-[-3px] mb-6"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        Download Any<br />
        <span className="gradient-text">Media Instantly</span>
      </motion.h1>

      <motion.p
        className="text-[18px] font-light text-[--text-secondary] max-w-[540px] leading-relaxed mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        One tool for all platforms. MP4, MP3, WEBM, M4A in any quality up to 4K. No signup, no ads, no limits.
      </motion.p>

      <motion.div
        className="flex flex-wrap gap-2 justify-center mb-12 max-w-2xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        {PLATFORMS.map((p) => (
          <span key={p} className="px-3 py-1.5 text-[12px] text-[--text-muted] border border-[--border] rounded-full hover:border-[--border-hover] hover:text-[--text-secondary] transition-all cursor-default select-none">
            {p}
          </span>
        ))}
      </motion.div>

      <motion.div
        className="w-full max-w-[720px] px-4"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
      >
        <DownloaderCard />
      </motion.div>
    </section>
  );
}
