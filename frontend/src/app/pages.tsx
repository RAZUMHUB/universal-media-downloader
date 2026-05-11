// ─────────────────────────────────────────────
// src/app/page.tsx  (Home Page)
// ─────────────────────────────────────────────

import type { Metadata } from 'next';
import { HeroSection } from '@/components/home/HeroSection';
import { StatsSection } from '@/components/home/StatsSection';
import { FeaturesSection } from '@/components/home/FeaturesSection';
import { HowItWorks } from '@/components/home/HowItWorks';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'MediaVault — Free Universal Video Downloader',
  description: 'Download videos from YouTube, Instagram, TikTok and 50+ platforms. Free, fast, unlimited.',
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <HowItWorks />
      <Footer />
    </>
  );
}


// ─────────────────────────────────────────────
// src/app/downloader/page.tsx
// ─────────────────────────────────────────────

import type { Metadata } from 'next';
import { DownloaderCard } from '@/components/downloader/DownloaderCard';

export const metadata: Metadata = {
  title: 'Video Downloader — MediaVault',
  description: 'Download videos in MP4, MP3, WEBM, M4A from any platform.',
};

export default function DownloaderPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-16">
      <div className="text-center mb-10 animate-fade-in-up">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">
          Universal Downloader
        </p>
        <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight mb-3">
          Download Any <span className="gradient-text">Media</span>
        </h1>
        <p className="text-[--text-secondary] text-[16px] max-w-md mx-auto">
          Paste a URL from any supported platform to get started
        </p>
      </div>
      <div className="w-full max-w-[720px] px-4">
        <DownloaderCard />
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────
// src/app/history/page.tsx
// ─────────────────────────────────────────────

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Download, Heart, Link2, Clock } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useStore, useHistory } from '@/store/useStore';
import { getPlatformLabel } from '@/lib/api';

export default function HistoryPage() {
  const history = useHistory();
  const clearHistory = useStore((s) => s.clearHistory);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const favorites = useStore((s) => s.favorites);

  const [search, setSearch] = useState('');

  const filtered = search
    ? history.filter((h) => h.title.toLowerCase().includes(search.toLowerCase()))
    : history;

  return (
    <div className="section-container py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-4xl tracking-tight mb-1">History</h1>
          <p className="text-[--text-secondary] text-[15px]">{history.length} downloads</p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search history..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base py-2 text-[14px] w-48"
          />
          {history.length > 0 && (
            <button
              onClick={() => { clearHistory(); toast.success('History cleared'); }}
              className="btn-ghost text-[--error] border-[--error]/30 hover:bg-[--error]/10"
            >
              <Trash2 size={15} /> Clear All
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24">
          <Clock size={48} className="mx-auto text-[--text-muted] mb-4" />
          <p className="text-[--text-muted] text-[15px]">
            {search ? 'No results found' : 'No download history yet'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                className="glass-card p-4 flex items-center gap-4 group hover:border-[--border-hover] transition-all"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.04 }}
              >
                {/* Thumb */}
                <div className="relative w-16 h-10 rounded-lg overflow-hidden flex-shrink-0">
                  <Image src={item.thumbnail} alt="" fill className="object-cover" sizes="64px" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-[--text-primary] truncate">{item.title}</p>
                  <div className="flex gap-3 mt-0.5">
                    <span className="text-[12px] text-[--text-muted]">{getPlatformLabel(item.platform)}</span>
                    <span className="text-[12px] text-[--text-muted]">⏱ {item.duration}</span>
                    <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded tag-${item.format}`}>
                      {item.format.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { toggleFavorite(item.id); toast.success(favorites.has(item.id) ? 'Removed' : 'Favorited ♥'); }}
                    className={`p-2 rounded-lg border transition-all ${favorites.has(item.id) ? 'text-accent-2 border-accent-2/30 bg-accent-2/10' : 'border-[--border] text-[--text-muted] hover:text-accent-2'}`}
                  >
                    <Heart size={14} fill={favorites.has(item.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => { navigator.clipboard.writeText(item.url); toast.success('Copied!'); }}
                    className="p-2 rounded-lg border border-[--border] text-[--text-muted] hover:text-[--text-primary] transition-all"
                  >
                    <Link2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────
// src/app/favorites/page.tsx
// ─────────────────────────────────────────────

'use client';

import { motion } from 'framer-motion';
import { Heart, Link2, Download } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useFavorites, useStore } from '@/store/useStore';
import { getPlatformLabel } from '@/lib/api';

export default function FavoritesPage() {
  const favorites = useFavorites();
  const toggleFavorite = useStore((s) => s.toggleFavorite);

  return (
    <div className="section-container py-16">
      <div className="mb-8">
        <h1 className="font-display font-bold text-4xl tracking-tight mb-1">Favorites</h1>
        <p className="text-[--text-secondary] text-[15px]">{favorites.length} saved items</p>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-24">
          <Heart size={48} className="mx-auto text-[--text-muted] mb-4" />
          <p className="text-[--text-muted] text-[15px]">No favorites yet. Heart any download to save it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((item, i) => (
            <motion.div
              key={item.id}
              className="glass-card overflow-hidden group"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="relative aspect-video">
                <Image src={item.thumbnail} alt={item.title} fill className="object-cover" sizes="400px" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white text-[13px] font-semibold line-clamp-2">{item.title}</p>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2 items-center">
                    <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded tag-${item.format}`}>
                      {item.format.toUpperCase()}
                    </span>
                    <span className="text-[12px] text-[--text-muted]">{getPlatformLabel(item.platform)}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { toggleFavorite(item.id); toast.success('Removed from favorites'); }}
                      className="p-1.5 rounded-lg text-accent-2 hover:bg-accent-2/10 transition-all"
                    >
                      <Heart size={14} fill="currentColor" />
                    </button>
                    <button
                      onClick={() => { navigator.clipboard.writeText(item.url); toast.success('Copied!'); }}
                      className="p-1.5 rounded-lg text-[--text-muted] hover:text-[--text-primary] transition-all"
                    >
                      <Link2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
