'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Heart, Link2, Clock, Search } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useStore, useHistory } from '@/store/useStore';
import { getPlatformLabel } from '@/lib/api';

export default function HistoryPage() {
  const history = useHistory();
  const clearHistory = useStore(s => s.clearHistory);
  const toggleFavorite = useStore(s => s.toggleFavorite);
  const favorites = useStore(s => s.favorites);
  const [search, setSearch] = useState('');

  const filtered = search ? history.filter(h => h.title.toLowerCase().includes(search.toLowerCase())) : history;

  return (
    <div className="section-container py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-4xl tracking-tight mb-1">History</h1>
          <p className="text-[--text-secondary] text-[15px]">{history.length} downloads</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[--text-muted]"/>
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
              className="input-base pl-9 py-2 text-[14px] w-44"/>
          </div>
          {history.length > 0 && (
            <button onClick={() => { clearHistory(); toast.success('History cleared'); }}
              className="btn-ghost text-red-400 border-red-500/20 hover:bg-red-500/8">
              <Trash2 size={14}/> Clear
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24">
          <Clock size={48} className="mx-auto text-[--text-muted] mb-4 opacity-40"/>
          <p className="text-[--text-muted] text-[15px]">{search ? 'No results found' : 'No download history yet'}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <AnimatePresence>
            {filtered.map((item, i) => (
              <motion.div key={item.id} className="glass-card p-4 flex items-center gap-4 group hover:border-[--border-hover] transition-all"
                initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, x:-20 }} transition={{ delay: i * 0.03 }}>
                <div className="relative w-16 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-[--bg-secondary]">
                  <Image src={item.thumbnail} alt="" fill className="object-cover" sizes="64px" onError={() => {}}/>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-[--text-primary] truncate">{item.title}</p>
                  <div className="flex gap-3 mt-0.5">
                    <span className="text-[12px] text-[--text-muted]">{getPlatformLabel(item.platform)}</span>
                    <span className="text-[12px] text-[--text-muted]">⏱ {item.duration}</span>
                    <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded tag-${item.format}`}>{item.format.toUpperCase()}</span>
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { toggleFavorite(item.id); toast.success(favorites.has(item.id) ? 'Removed' : 'Favorited ♥'); }}
                    className={`p-2 rounded-lg border transition-all ${favorites.has(item.id) ? 'text-pink-400 border-pink-500/30 bg-pink-500/10' : 'border-[--border] text-[--text-muted] hover:text-pink-400'}`}>
                    <Heart size={14} fill={favorites.has(item.id) ? 'currentColor' : 'none'}/>
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(item.url); toast.success('Copied!'); }}
                    className="p-2 rounded-lg border border-[--border] text-[--text-muted] hover:text-[--text-primary] transition-all">
                    <Link2 size={14}/>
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
