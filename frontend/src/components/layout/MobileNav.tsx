'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Download, Clock, Heart, LayoutDashboard } from 'lucide-react';

const MOBILE_NAV = [
  { href: '/',           label: 'Home',     icon: Home },
  { href: '/downloader', label: 'Download', icon: Download },
  { href: '/history',    label: 'History',  icon: Clock },
  { href: '/favorites',  label: 'Saved',    icon: Heart },
  { href: '/admin',      label: 'Admin',    icon: LayoutDashboard },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{ background: 'rgba(10,10,15,0.92)', backdropFilter: 'blur(20px)', borderTop: '1px solid var(--border)', paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
      <div className="flex justify-around py-2">
        {MOBILE_NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all no-underline ${
              pathname === href ? 'text-accent' : 'text-[--text-muted] hover:text-[--text-secondary]'
            }`}>
            <Icon size={22} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
