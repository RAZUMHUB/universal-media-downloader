'use client';

// ─────────────────────────────────────────────
// src/components/home/HeroSection.tsx
// ─────────────────────────────────────────────

import { motion } from 'framer-motion';
import { DownloaderCard } from '@/components/downloader/DownloaderCard';

const PLATFORMS = [
  '▶ YouTube', '📸 Instagram', '🎵 TikTok', '🐦 Twitter/X',
  '📘 Facebook', '🎬 Vimeo', '🎙 Reddit', '📌 Pinterest',
  '🎞 Dailymotion', '+ 40 More',
];

export function HeroSection() {
  return (
    <section className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-16 text-center">
      {/* Badge */}
      <motion.div
        className="badge badge-accent mb-8"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-glow" />
        Free · Fast · No Limits · 50+ Platforms
      </motion.div>

      {/* Headline */}
      <motion.h1
        className="font-display font-extrabold text-[clamp(40px,8vw,88px)] leading-[1.0] tracking-[-3px] mb-6"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        Download Any<br />
        <span className="gradient-text">Media Instantly</span>
      </motion.h1>

      {/* Subhead */}
      <motion.p
        className="text-[18px] font-light text-[--text-secondary] max-w-[520px] leading-relaxed mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        One tool for all platforms. MP4, MP3, WEBM, M4A — any quality up to 4K.
        No signup, no limits.
      </motion.p>

      {/* Platform pills */}
      <motion.div
        className="flex flex-wrap gap-2 justify-center mb-10 max-w-2xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        {PLATFORMS.map((p) => (
          <span
            key={p}
            className="px-3 py-1.5 text-[12px] text-[--text-secondary] border border-[--border] rounded-full hover:border-[--border-hover] hover:text-[--text-primary] transition-all cursor-default"
          >
            {p}
          </span>
        ))}
      </motion.div>

      {/* Downloader */}
      <motion.div
        className="w-full max-w-[720px]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
      >
        <DownloaderCard />
      </motion.div>
    </section>
  );
}


// ─────────────────────────────────────────────
// src/components/home/StatsSection.tsx
// ─────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { useTotalDownloads } from '@/store/useStore';

function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const start = Date.now();
          const duration = 1200;
          const tick = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{value.toLocaleString()}{suffix}</span>;
}

export function StatsSection() {
  const totalDownloads = useTotalDownloads();

  const stats = [
    { value: totalDownloads || 50000, suffix: '+', label: 'Downloads Served' },
    { value: 50, suffix: '+', label: 'Supported Platforms' },
    { value: 4, suffix: 'K', label: 'Max Quality' },
    { value: 99, suffix: '%', label: 'Uptime' },
  ];

  return (
    <div className="section-container py-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className="bg-[--bg-card] border border-[--border] rounded-2xl p-6 text-center hover:border-[--border-hover] transition-all"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="font-display font-extrabold text-[36px] md:text-[44px] tracking-tight text-[--text-primary]">
              <AnimatedNumber target={s.value} suffix={s.suffix} />
            </div>
            <div className="text-[13px] text-[--text-muted] mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────
// src/components/home/FeaturesSection.tsx
// ─────────────────────────────────────────────

const FEATURES = [
  { icon: '⚡', title: 'Lightning Fast', desc: 'Stream downloads directly from source servers at maximum speed with chunked transfer and resume support.' },
  { icon: '🎬', title: 'Multi-Format', desc: 'Download as MP4, MP3, WEBM, or M4A. FFmpeg handles all audio/video merging and conversion automatically.' },
  { icon: '📡', title: '50+ Platforms', desc: 'YouTube, Instagram, TikTok, Twitter, Facebook, Vimeo, Reddit, Pinterest, Dailymotion and many more.' },
  { icon: '🔄', title: 'Queue System', desc: 'Add multiple URLs and download them all simultaneously in the background with real-time progress tracking.' },
  { icon: '📱', title: 'Mobile First', desc: 'Fully optimized for every screen — tiny phones to ultra-wide monitors. PWA support for offline access.' },
  { icon: '🔒', title: 'Secure & Private', desc: 'No account needed. Files auto-delete after 30 minutes. Rate limiting and injection prevention built-in.' },
  { icon: '💾', title: 'Any Quality', desc: 'From 144p to 4K Ultra HD. Select exact quality or let the system pick the best available format.' },
  { icon: '🎵', title: 'Audio Extraction', desc: 'Extract audio in MP3 or M4A at up to 320kbps. Perfect for podcasts, music, and lectures.' },
  { icon: '📊', title: 'Rich Metadata', desc: 'See title, duration, channel, upload date, views, and all available formats before downloading.' },
];

export function FeaturesSection() {
  return (
    <section className="section-container py-20">
      <div className="text-center mb-14">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">Features</p>
        <h2 className="font-display font-bold text-[clamp(28px,4vw,44px)] tracking-tight mb-3">
          Everything You Need
        </h2>
        <p className="text-[--text-secondary] text-[16px] max-w-md mx-auto">
          Professional-grade features for every download scenario.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            className="bg-[--bg-card] border border-[--border] rounded-[18px] p-7 hover:border-[--border-hover] hover:-translate-y-1 transition-all duration-300"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: (i % 3) * 0.1, duration: 0.5 }}
          >
            <div className="w-11 h-11 rounded-xl bg-accent/12 flex items-center justify-center text-xl mb-4">
              {f.icon}
            </div>
            <h3 className="font-display font-semibold text-[17px] tracking-tight mb-2">{f.title}</h3>
            <p className="text-[14px] text-[--text-secondary] leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}


// ─────────────────────────────────────────────
// src/components/home/HowItWorks.tsx
// ─────────────────────────────────────────────

const STEPS = [
  { num: '01', title: 'Paste URL', desc: 'Copy the video URL from any supported platform and paste it into the input field. Drag & drop also works.' },
  { num: '02', title: 'Choose Options', desc: 'Select your preferred format (MP4, MP3, WEBM, M4A), quality (up to 4K), and audio bitrate.' },
  { num: '03', title: 'Download', desc: 'Click download. Your file is processed and streamed directly to you — no waiting, no ads, no limits.' },
];

export function HowItWorks() {
  return (
    <section className="section-container py-20">
      <div className="text-center mb-14">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">How It Works</p>
        <h2 className="font-display font-bold text-[clamp(28px,4vw,44px)] tracking-tight">
          3 Simple Steps
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {/* Connecting line (desktop) */}
        <div className="hidden md:block absolute top-10 left-[17%] right-[17%] h-px bg-gradient-to-r from-accent/30 via-accent/60 to-accent/30" />
        {STEPS.map((step, i) => (
          <motion.div
            key={step.num}
            className="flex flex-col items-center text-center relative"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center mb-6 shadow-glow-accent relative z-10">
              <span className="font-display font-extrabold text-[22px] text-white">{step.num}</span>
            </div>
            <h3 className="font-display font-semibold text-[19px] tracking-tight mb-3">{step.title}</h3>
            <p className="text-[14px] text-[--text-secondary] leading-relaxed max-w-xs">{step.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}


// ─────────────────────────────────────────────
// src/components/layout/Footer.tsx
// ─────────────────────────────────────────────

import Link from 'next/link';
import { Zap } from 'lucide-react';

export function Footer() {
  const links = [
    { href: '/', label: 'Home' },
    { href: '/downloader', label: 'Downloader' },
    { href: '/api-docs', label: 'API Docs' },
    { href: '/contact', label: 'Contact' },
    { href: '/privacy', label: 'Privacy' },
    { href: '/terms', label: 'Terms' },
  ];

  return (
    <footer className="border-t border-[--border] py-12 px-6">
      <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-6">
        <div className="flex items-center gap-2.5 font-display font-bold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          MediaVault
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[13px] text-[--text-muted] hover:text-[--text-primary] transition-colors no-underline">
              {l.label}
            </Link>
          ))}
        </div>
        <p className="text-[12px] text-[--text-muted]">
          © 2025 MediaVault. Built with ❤️ for creators. Use responsibly.
        </p>
      </div>
    </footer>
  );
}
