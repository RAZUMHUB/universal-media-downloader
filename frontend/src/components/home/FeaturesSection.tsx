'use client';
import { motion } from 'framer-motion';

const FEATURES = [
  { icon: '⚡', title: 'Lightning Fast', desc: 'Direct-stream downloads from source servers at max speed. Chunked transfer and HTTP Range support for large files.' },
  { icon: '🎬', title: 'Multi-Format', desc: 'MP4, MP3, WEBM, M4A. FFmpeg merges audio + video streams and handles all codec conversion automatically.' },
  { icon: '📡', title: '50+ Platforms', desc: 'YouTube, Instagram, TikTok, Twitter/X, Facebook, Vimeo, Reddit, Pinterest, Dailymotion, and dozens more.' },
  { icon: '🔄', title: 'Download Queue', desc: 'Add multiple URLs and download them all simultaneously in the background with live progress tracking.' },
  { icon: '📱', title: 'Mobile First', desc: 'Pixel-perfect on every screen size. Installable as a PWA on iOS and Android for offline access.' },
  { icon: '🔒', title: 'Secure & Private', desc: 'No account required. Files auto-delete in 30 min. Rate limiting and injection prevention built in.' },
  { icon: '💾', title: 'Any Quality', desc: '144p to 4K Ultra HD. Choose exact resolution or let the system pick the best available format automatically.' },
  { icon: '🎵', title: 'Audio Extraction', desc: 'Extract audio as MP3 or M4A at up to 320 kbps — perfect for podcasts, music videos, and lectures.' },
  { icon: '📊', title: 'Rich Metadata', desc: 'Title, duration, channel, upload date, view count, and all available formats shown before you download.' },
];

export function FeaturesSection() {
  return (
    <section className="section-container py-20">
      <div className="text-center mb-14">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">Features</p>
        <h2 className="font-display font-bold text-[clamp(28px,4vw,44px)] tracking-tight mb-3">
          Everything You Need
        </h2>
        <p className="text-[--text-secondary] text-[16px] max-w-md mx-auto leading-relaxed">
          Professional-grade tools for every download scenario.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            className="bg-[--bg-card] border border-[--border] rounded-[18px] p-7 hover:border-[--border-hover] hover:-translate-y-1 transition-all duration-300 group cursor-default"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: (i % 3) * 0.08, duration: 0.5 }}
          >
            <div className="w-11 h-11 rounded-xl bg-accent/10 group-hover:bg-accent/18 flex items-center justify-center text-xl mb-4 transition-colors">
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
