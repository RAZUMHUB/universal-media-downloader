'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Sun, Moon, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, useTheme } from '@/store/useStore';

const NAV_LINKS = [
  { href: '/',           label: 'Home' },
  { href: '/downloader', label: 'Downloader' },
  { href: '/history',    label: 'History' },
  { href: '/favorites',  label: 'Favorites' },
  { href: '/api-docs',   label: 'API' },
  { href: '/admin',      label: 'Admin' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const setTheme = useStore(s => s.setTheme);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-6"
        style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-[1280px] mx-auto w-full flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-xl text-[--text-primary] tracking-[-0.5px] no-underline">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}>
              <Zap size={16} className="text-white" />
            </div>
            MediaVault
          </Link>

          <ul className="hidden md:flex items-center gap-1 list-none m-0 p-0">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}
                  className={`block px-3.5 py-1.5 rounded-lg text-[14px] transition-all duration-200 no-underline ${
                    pathname === link.href
                      ? 'text-[--text-primary] bg-white/7'
                      : 'text-[--text-secondary] hover:text-[--text-primary] hover:bg-white/5'
                  }`}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn-ghost p-2 rounded-lg" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link href="/downloader"
              className="hidden md:inline-flex btn-primary px-4 py-2 text-[13px] h-9 no-underline">
              Download Now
            </Link>
            <button className="md:hidden btn-ghost p-2"
              onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed top-16 left-0 right-0 z-40 p-3 md:hidden"
            style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href}
                className="block px-4 py-3 rounded-lg text-[14px] text-[--text-secondary] hover:text-[--text-primary] hover:bg-white/5 transition-all no-underline"
                onClick={() => setMobileOpen(false)}>
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
