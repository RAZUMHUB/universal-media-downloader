'use client';

// ─────────────────────────────────────────────
// src/components/downloader/DownloadProgressModal.tsx
// Real-time download progress with SSE + progress ring
// ─────────────────────────────────────────────

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { useJobStatus } from '@/lib/api';
import { useStore } from '@/store/useStore';
import toast from 'react-hot-toast';

interface Props {
  jobId: string;
  title: string;
  onClose: () => void;
}

export function DownloadProgressModal({ jobId, title, onClose }: Props) {
  const { data: job, isLoading } = useJobStatus(jobId);
  const updateJob = useStore((s) => s.updateJob);

  useEffect(() => {
    if (job) {
      updateJob(jobId, {
        status: job.status,
        progress: job.progress,
        downloadUrl: job.downloadUrl,
        error: job.error ?? undefined,
      });

      if (job.status === 'completed') {
        toast.success('Download ready!');
        // Auto-trigger download
        if (job.downloadUrl) {
          const a = document.createElement('a');
          a.href = job.downloadUrl;
          a.download = '';
          a.click();
        }
      }
    }
  }, [job, jobId, updateJob]);

  const progress = job?.progress ?? 0;
  const status = job?.status ?? 'pending';
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative z-10 w-full max-w-sm glass-card p-8 flex flex-col items-center gap-6"
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 400 }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[--text-muted] hover:text-[--text-primary] hover:bg-white/10 transition-all"
          >
            <X size={16} />
          </button>

          {/* Progress Ring */}
          <div className="relative w-28 h-28">
            <svg className="progress-ring w-full h-full" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6" />
              {/* Progress circle */}
              <circle
                cx="50" cy="50" r="40"
                fill="none"
                stroke={status === 'completed' ? 'var(--accent-3)' : status === 'failed' ? 'var(--error)' : 'var(--accent)'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="progress-ring__circle transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              {status === 'completed' ? (
                <CheckCircle size={28} className="text-accent-3" />
              ) : status === 'failed' ? (
                <AlertCircle size={28} className="text-[--error]" />
              ) : (
                <>
                  <span className="font-display font-bold text-xl text-[--text-primary]">
                    {progress}%
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Status text */}
          <div className="text-center">
            <p className="font-display font-semibold text-[17px] mb-1.5">
              {status === 'pending' && 'Queued...'}
              {status === 'processing' && 'Downloading...'}
              {status === 'completed' && 'Download Ready!'}
              {status === 'failed' && 'Download Failed'}
            </p>
            <p className="text-[13px] text-[--text-secondary] line-clamp-2">{title}</p>
          </div>

          {/* Format badge */}
          {job?.format && (
            <div className={`badge tag-${job.format}`}>
              {job.format.toUpperCase()}
            </div>
          )}

          {/* Action button */}
          {status === 'completed' && job?.downloadUrl ? (
            <a
              href={job.downloadUrl}
              download
              className="btn-primary w-full justify-center"
              onClick={onClose}
            >
              <Download size={16} /> Download File
            </a>
          ) : status === 'failed' ? (
            <button onClick={onClose} className="btn-ghost w-full justify-center text-[--error]">
              <AlertCircle size={16} /> Close &amp; Retry
            </button>
          ) : (
            <div className="w-full h-1.5 rounded-full bg-white/7 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-accent to-accent-3"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}


// ─────────────────────────────────────────────
// src/components/downloader/SkeletonResult.tsx
// ─────────────────────────────────────────────

export function SkeletonResult() {
  return (
    <div className="glass-card p-6">
      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-6">
        <div className="skeleton rounded-xl aspect-video md:h-24" />
        <div className="flex flex-col gap-3">
          <div className="skeleton h-3 w-20 rounded-full" />
          <div className="skeleton h-5 w-[90%] rounded-lg" />
          <div className="skeleton h-4 w-[65%] rounded-lg" />
          <div className="flex gap-2 mt-2">
            <div className="skeleton h-8 w-8 rounded-lg" />
            <div className="skeleton h-8 w-8 rounded-lg" />
            <div className="skeleton h-8 flex-1 rounded-lg" />
          </div>
        </div>
      </div>
      <div className="mt-5 pt-5 border-t border-[--border]">
        <div className="skeleton h-3 w-28 rounded mb-3" />
        <div className="grid grid-cols-2 gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton h-12 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────
// src/components/download/DownloadQueue.tsx
// Floating download queue (bottom-right)
// ─────────────────────────────────────────────

import { X as XIcon, CheckCircle as Check, AlertCircle as Alert } from 'lucide-react';
import { useQueue } from '@/store/useStore';

export function DownloadQueue() {
  const queue = useQueue();
  const removeFromQueue = useStore((s) => s.removeFromQueue);

  const visible = queue.filter((j) =>
    j.status === 'pending' || j.status === 'processing' ||
    (j.status === 'completed' && Date.now() - (j.completedAt || 0) < 10000)
  ).slice(0, 5);

  if (!visible.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[150] flex flex-col gap-2.5 w-[320px] md:w-[340px]">
      <AnimatePresence>
        {visible.map((job) => (
          <motion.div
            key={job.jobId}
            className="glass-card p-4"
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[--text-primary] truncate">
                  {job.title}
                </p>
                <p className="text-[11px] text-[--text-muted] mt-0.5">
                  {job.format?.toUpperCase()} · {job.quality}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {job.status === 'completed' && <Check size={16} className="text-accent-3" />}
                {job.status === 'failed' && <Alert size={16} className="text-[--error]" />}
                <button
                  onClick={() => removeFromQueue(job.jobId)}
                  className="p-1 rounded-md text-[--text-muted] hover:text-[--text-primary] hover:bg-white/10 transition-all"
                >
                  <XIcon size={13} />
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-1 rounded-full bg-white/7 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  job.status === 'completed' ? 'bg-accent-3' :
                  job.status === 'failed' ? 'bg-[--error]' :
                  'bg-gradient-to-r from-accent to-purple-500'
                }`}
                animate={{ width: `${job.status === 'completed' ? 100 : job.progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            <div className="flex justify-between mt-1.5">
              <span className="text-[11px] text-[--text-muted] capitalize">
                {job.status === 'pending' ? 'Queued' : job.status}
              </span>
              <span className="text-[11px] text-[--text-muted]">
                {job.status === 'completed' ? '✓ Done' :
                 job.status === 'failed' ? '✕ Failed' :
                 `${job.progress}%`}
              </span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}


// ─────────────────────────────────────────────
// src/components/layout/Navbar.tsx
// ─────────────────────────────────────────────

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Sun, Moon, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, useTheme } from '@/store/useStore';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/downloader', label: 'Downloader' },
  { href: '/history', label: 'History' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/api-docs', label: 'API' },
  { href: '/admin', label: 'Admin' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const setTheme = useStore((s) => s.setTheme);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-6 bg-[rgba(10,10,15,0.85)] backdrop-blur-[20px] border-b border-[--border]">
        <div className="max-w-[1280px] mx-auto w-full flex items-center justify-between gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-xl text-[--text-primary] tracking-[-0.5px] no-underline">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            MediaVault
          </Link>

          {/* Desktop nav */}
          <ul className="hidden md:flex items-center gap-1 list-none">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`block px-3.5 py-1.5 rounded-lg text-[14px] transition-all duration-200 no-underline ${
                    pathname === link.href
                      ? 'text-[--text-primary] bg-white/7'
                      : 'text-[--text-secondary] hover:text-[--text-primary] hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn-ghost p-2 rounded-lg"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link href="/downloader" className="hidden md:inline-flex btn-primary px-4 py-2 text-[13px] h-9">
              Download Now
            </Link>
            <button
              className="md:hidden btn-ghost p-2"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed top-16 left-0 right-0 z-40 bg-[--bg-secondary] border-b border-[--border] p-3 md:hidden"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-4 py-3 rounded-lg text-[14px] text-[--text-secondary] hover:text-[--text-primary] hover:bg-white/5 transition-all no-underline"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}


// ─────────────────────────────────────────────
// src/components/layout/MobileNav.tsx
// Bottom navigation for mobile
// ─────────────────────────────────────────────

import { Home, Download, Clock, Heart, LayoutDashboard } from 'lucide-react';

const MOBILE_NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/downloader', label: 'Download', icon: Download },
  { href: '/history', label: 'History', icon: Clock },
  { href: '/favorites', label: 'Favorites', icon: Heart },
  { href: '/admin', label: 'Admin', icon: LayoutDashboard },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[rgba(10,10,15,0.9)] backdrop-blur-[20px] border-t border-[--border] mobile-nav-bottom">
      <div className="flex justify-around py-2.5">
        {MOBILE_NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all no-underline ${
              pathname === href
                ? 'text-accent'
                : 'text-[--text-muted] hover:text-[--text-secondary]'
            }`}
          >
            <Icon size={22} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}


// ─────────────────────────────────────────────
// src/components/Providers.tsx
// React Query + Theme providers
// ─────────────────────────────────────────────

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useMemo } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 2,
            refetchOnWindowFocus: false,
          },
        },
      }),
    []
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
