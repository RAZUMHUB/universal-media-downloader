import Link from 'next/link';
import { Zap } from 'lucide-react';

const LINKS = [
  { href: '/',           label: 'Home' },
  { href: '/downloader', label: 'Downloader' },
  { href: '/history',    label: 'History' },
  { href: '/api-docs',   label: 'API Docs' },
  { href: '/contact',    label: 'Contact' },
  { href: '/privacy',    label: 'Privacy' },
  { href: '/terms',      label: 'Terms' },
];

export function Footer() {
  return (
    <footer className="border-t border-[--border] py-12 px-6 mt-10">
      <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-6">
        <div className="flex items-center gap-2.5 font-display font-bold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          MediaVault
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}
              className="text-[13px] text-[--text-muted] hover:text-[--text-primary] transition-colors no-underline">
              {l.label}
            </Link>
          ))}
        </div>
        <p className="text-[12px] text-[--text-muted] text-center">
          © 2025 MediaVault. Free forever. Use responsibly and respect copyright.
        </p>
      </div>
    </footer>
  );
}
