import type { Metadata } from 'next';
import { DownloaderCard } from '@/components/downloader/DownloaderCard';

export const metadata: Metadata = {
  title: 'Video Downloader — MediaVault',
  description: 'Download videos in MP4, MP3, WEBM, M4A from YouTube, Instagram, TikTok and 50+ platforms. Up to 4K, no signup required.',
};

export default function DownloaderPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-16">
      <div className="text-center mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">
          Universal Downloader
        </p>
        <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight mb-3">
          Download Any <span className="gradient-text">Media</span>
        </h1>
        <p className="text-[--text-secondary] text-[16px] max-w-md mx-auto">
          Paste any URL from a supported platform to get started instantly
        </p>
      </div>
      <div className="w-full max-w-[720px] px-4">
        <DownloaderCard />
      </div>
    </div>
  );
}
