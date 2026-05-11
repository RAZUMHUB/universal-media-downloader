'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTotalDownloads } from '@/store/useStore';

function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = Date.now();
      const duration = 1200;
      const tick = () => {
        const progress = Math.min((Date.now() - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{value.toLocaleString()}{suffix}</span>;
}

export function StatsSection() {
  const total = useTotalDownloads();

  const stats = [
    { value: Math.max(total, 50000), suffix: '+', label: 'Downloads Served' },
    { value: 50, suffix: '+', label: 'Supported Platforms' },
    { value: 4, suffix: 'K', label: 'Max Video Quality' },
    { value: 99.8, suffix: '%', label: 'Uptime SLA' },
  ];

  return (
    <div className="section-container py-6 mb-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className="bg-[--bg-card] border border-[--border] rounded-2xl p-6 text-center hover:border-[--border-hover] transition-all group"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="font-display font-extrabold text-[38px] md:text-[44px] tracking-[-2px] text-[--text-primary] group-hover:text-accent transition-colors duration-300">
              <AnimatedNumber target={s.value} suffix={s.suffix} />
            </div>
            <div className="text-[13px] text-[--text-muted] mt-1.5">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
