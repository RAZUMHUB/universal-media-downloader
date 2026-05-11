import type { Metadata } from 'next';
import { HeroSection } from '@/components/home/HeroSection';
import { StatsSection } from '@/components/home/StatsSection';
import { FeaturesSection } from '@/components/home/FeaturesSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'MediaVault — Free Universal Video Downloader',
  description: 'Download videos from YouTube, Instagram, TikTok, Twitter and 50+ platforms. MP4, MP3, WEBM, M4A up to 4K. Free and unlimited.',
  alternates: { canonical: 'https://mediavault.app' },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <Footer />
    </>
  );
}
