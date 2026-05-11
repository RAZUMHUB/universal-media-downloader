'use client';
import { motion } from 'framer-motion';

const STEPS = [
  { num: '01', title: 'Paste URL', desc: 'Copy a video URL from any supported platform and paste it — or drag & drop. Clipboard auto-detection on refocus.' },
  { num: '02', title: 'Choose Options', desc: 'Select format (MP4, MP3, WEBM, M4A), quality (up to 4K), and audio bitrate. All combinations supported.' },
  { num: '03', title: 'Download', desc: 'One click starts the process. Your file streams directly — no intermediate page, no waiting, no ads.' },
];

export function HowItWorksSection() {
  return (
    <section className="section-container py-20">
      <div className="text-center mb-14">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">How It Works</p>
        <h2 className="font-display font-bold text-[clamp(28px,4vw,44px)] tracking-tight">
          3 Simple Steps
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        <div className="hidden md:block absolute top-10 left-[17%] right-[17%] h-px bg-gradient-to-r from-accent/20 via-accent/60 to-accent/20" />

        {STEPS.map((step, i) => (
          <motion.div
            key={step.num}
            className="flex flex-col items-center text-center relative"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center mb-6 shadow-glow-accent relative z-10">
              <span className="font-display font-extrabold text-[22px] text-white">{step.num}</span>
            </div>
            <h3 className="font-display font-semibold text-[20px] tracking-tight mb-3">{step.title}</h3>
            <p className="text-[14px] text-[--text-secondary] leading-relaxed max-w-xs">{step.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
