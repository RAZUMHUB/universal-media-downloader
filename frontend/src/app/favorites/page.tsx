'use client';
import { motion } from 'framer-motion';
import { Heart, Link2 } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useFavorites, useStore } from '@/store/useStore';
import { getPlatformLabel } from '@/lib/api';

export default function FavoritesPage() {
  const favorites = useFavorites();
  const toggleFavorite = useStore(s => s.toggleFavorite);

  return (
    <div className="section-container py-16">
      <div className="mb-8">
        <h1 className="font-display font-bold text-4xl tracking-tight mb-1">Favorites</h1>
        <p className="text-[--text-secondary] text-[15px]">{favorites.length} saved items</p>
      </div>
      {favorites.length === 0 ? (
        <div className="text-center py-24">
          <Heart size={48} className="mx-auto text-[--text-muted] mb-4 opacity-40"/>
          <p className="text-[--text-muted] text-[15px]">No favorites yet. Heart any download to save it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((item, i) => (
            <motion.div key={item.id} className="glass-card overflow-hidden group"
              initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.06 }}>
              <div className="relative aspect-video">
                <Image src={item.thumbnail} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="400px"/>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"/>
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white text-[13px] font-semibold line-clamp-2">{item.title}</p>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex gap-2 items-center">
                  <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded tag-${item.format}`}>{item.format.toUpperCase()}</span>
                  <span className="text-[12px] text-[--text-muted]">{getPlatformLabel(item.platform)}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { toggleFavorite(item.id); toast.success('Removed from favorites'); }}
                    className="p-1.5 rounded-lg text-pink-400 hover:bg-pink-500/10 transition-all">
                    <Heart size={14} fill="currentColor"/>
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(item.url); toast.success('Copied!'); }}
                    className="p-1.5 rounded-lg text-[--text-muted] hover:text-[--text-primary] transition-all">
                    <Link2 size={14}/>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
