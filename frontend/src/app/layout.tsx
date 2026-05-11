// ─────────────────────────────────────────────
// src/app/layout.tsx
// Root layout with providers, SEO, PWA meta
// ─────────────────────────────────────────────

import type { Metadata, Viewport } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { MobileNav } from '@/components/layout/MobileNav';
import { DownloadQueue } from '@/components/download/DownloadQueue';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://mediavault.app'),
  title: {
    default: 'MediaVault — Universal Media Downloader',
    template: '%s | MediaVault',
  },
  description:
    'Download videos from YouTube, Instagram, TikTok, Twitter, Facebook, Vimeo and 50+ platforms. Free, fast, no limits. MP4, MP3, WEBM, M4A in any quality up to 4K.',
  keywords: [
    'video downloader', 'youtube downloader', 'instagram downloader',
    'tiktok downloader', 'mp4 downloader', 'mp3 converter',
    'twitter video downloader', 'facebook video downloader',
    'free video downloader', '4k downloader', 'online video downloader',
  ],
  authors: [{ name: 'MediaVault Team' }],
  creator: 'MediaVault',
  publisher: 'MediaVault',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://mediavault.app',
    siteName: 'MediaVault',
    title: 'MediaVault — Universal Media Downloader',
    description: 'Download from YouTube, Instagram, TikTok and 50+ platforms in any quality.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'MediaVault' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MediaVault — Universal Media Downloader',
    description: 'Download from 50+ platforms. Free, fast, no limits.',
    images: ['/og-image.png'],
    creator: '@mediavaultapp',
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0f' },
    { media: '(prefers-color-scheme: light)', color: '#f5f5f8' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://api.mediavault.app" />
      </head>
      <body className="font-body bg-bg-primary text-white antialiased overflow-x-hidden">
        <Providers>
          {/* Background effects */}
          <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
            <div className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] bg-accent/8 rounded-full blur-[80px]" />
            <div className="absolute bottom-[200px] left-[-50px] w-[300px] h-[300px] bg-accent-3/5 rounded-full blur-[80px]" />
            <div className="absolute top-1/2 right-[100px] w-[250px] h-[250px] bg-accent-2/5 rounded-full blur-[80px]" />
            {/* Grid */}
            <div
              className="absolute inset-0 opacity-100"
              style={{
                backgroundImage: `linear-gradient(rgba(108,99,255,0.03) 1px, transparent 1px),
                                   linear-gradient(90deg, rgba(108,99,255,0.03) 1px, transparent 1px)`,
                backgroundSize: '60px 60px',
              }}
            />
          </div>

          <Navbar />

          <main className="relative z-10 pt-16 pb-20 md:pb-0 min-h-screen">
            {children}
          </main>

          <MobileNav />
          <DownloadQueue />

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#16161f',
                color: '#f0f0f8',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '12px',
                fontSize: '13px',
                fontFamily: 'DM Sans, sans-serif',
              },
              success: {
                iconTheme: { primary: '#00d4aa', secondary: '#16161f' },
              },
              error: {
                iconTheme: { primary: '#ff4d6d', secondary: '#16161f' },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
