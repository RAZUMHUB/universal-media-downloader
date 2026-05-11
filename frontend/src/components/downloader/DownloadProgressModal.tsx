'use client';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useJobStatus } from '@/lib/api';
import { useStore } from '@/store/useStore';

interface Props {
  jobId: string;
  title: string;
  onClose: () => void;
}

export function DownloadProgressModal({ jobId, title, onClose }: Props) {
  const { data: job } = useJobStatus(jobId);
  const updateJob = useStore(s => s.updateJob);

  useEffect(() => {
    if (!job) return;
    updateJob(jobId, {
      status: job.status,
      progress: job.progress,
      downloadUrl: job.downloadUrl,
      error: job.error ?? undefined,
      ...(job.status === 'completed' ? { completedAt: Date.now() } : {}),
    });
    if (job.status === 'completed') {
      toast.success('Download ready!');
      if (job.downloadUrl) {
        const a = document.createElement('a');
        a.href = job.downloadUrl;
        a.download = '';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    }
  }, [job, jobId, updateJob]);

  const progress = job?.progress ?? 0;
  const status   = job?.status  ?? 'pending';
  const C = 2 * Math.PI * 40; // circumference

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

        <motion.div
          className="relative z-10 w-full max-w-sm glass-card p-8 flex flex-col items-center gap-5"
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 400 }}
        >
          <button onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[--text-muted] hover:text-[--text-primary] hover:bg-white/10 transition-all">
            <X size={16} />
          </button>

          {/* SVG Progress Ring */}
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6" />
              <circle cx="50" cy="50" r="40" fill="none"
                stroke={status === 'completed' ? 'var(--accent-3)' : status === 'failed' ? 'var(--error)' : 'var(--accent)'}
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C - (progress / 100) * C}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              {status === 'completed' ? <CheckCircle size={28} className="text-accent-3" />
               : status === 'failed'  ? <AlertCircle size={28} className="text-[--error]" />
               : <span className="font-display font-bold text-xl text-[--text-primary]">{progress}%</span>}
            </div>
          </div>

          <div className="text-center">
            <p className="font-display font-semibold text-[17px] mb-1">
              {status === 'pending'    && 'Queued...'}
              {status === 'processing' && 'Downloading...'}
              {status === 'completed'  && 'Download Ready!'}
              {status === 'failed'     && 'Download Failed'}
            </p>
            <p className="text-[13px] text-[--text-secondary] line-clamp-2">{title}</p>
          </div>

          {job?.format && (
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md tag-${job.format}`}>
              {job.format.toUpperCase()}
            </span>
          )}

          {status === 'completed' && job?.downloadUrl ? (
            <a href={job.downloadUrl} download onClick={onClose}
              className="btn-primary w-full justify-center">
              <Download size={16} /> Download File
            </a>
          ) : status === 'failed' ? (
            <button onClick={onClose} className="btn-ghost w-full justify-center text-[--error]">
              Close &amp; Retry
            </button>
          ) : (
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <motion.div className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-3))' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
