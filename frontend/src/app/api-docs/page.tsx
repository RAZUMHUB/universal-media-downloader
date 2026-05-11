'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Copy, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const BASE_URL = 'https://api.mediavault.app/v1';

const ENDPOINTS = [
  { method:'POST', path:'/analyze', description:'Analyze a media URL and return metadata, thumbnail, and all available download formats. Results are cached in Redis for 30 minutes.',
    request:{ url:'https://youtube.com/watch?v=dQw4w9WgXcQ' },
    response:{ success:true, cached:false, data:{ id:'dQw4w9WgXcQ', platform:'youtube', title:'Never Gonna Give You Up', durationFormatted:'3:33', channel:'Rick Astley', views:1500000000, thumbnail:'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg' } } },
  { method:'POST', path:'/download', description:'Queue a download job. Returns a jobId to track progress. Use /status/:jobId to poll, or /status/:jobId/sse for real-time events.',
    request:{ url:'https://youtube.com/watch?v=dQw4w9WgXcQ', format:'mp4', quality:'1080p', audioBitrate:320 },
    response:{ success:true, jobId:'a1b2c3d4-e5f6-4789-abcd-ef1234567890', statusUrl:'/api/v1/status/a1b2c3d4-e5f6-4789-abcd-ef1234567890' } },
  { method:'GET', path:'/status/:jobId', description:'Poll download job progress. Returns status, progress percentage, and download URL once complete.',
    response:{ success:true, data:{ jobId:'a1b2...', status:'completed', progress:100, format:'mp4', downloadUrl:'/api/v1/download/stream/a1b2...' } } },
  { method:'GET', path:'/status/:jobId/sse', description:'Server-Sent Events stream. Connect with EventSource for real-time progress without polling.',
    response:{ status:'processing', progress:67 } },
  { method:'GET', path:'/download/stream/:jobId', description:'Stream the completed file. Supports HTTP Range for resumable downloads. Returns binary with Content-Disposition: attachment.',
    response:{ _note:'Binary file stream — not JSON' } },
  { method:'GET', path:'/formats', description:'Returns all supported platforms, formats, quality levels, and audio bitrates.',
    response:{ success:true, data:{ platforms:['youtube','instagram','tiktok','twitter','facebook','vimeo'], formats:['mp4','mp3','webm','m4a'], qualities:['144p','240p','360p','480p','720p','1080p','2k','4k','best'], audioBitrates:[64,128,192,320] } } },
  { method:'GET', path:'/history', description:'Download history for the current session (identified by x-session-id header). Supports pagination.', auth:true,
    response:{ success:true, data:{ items:[], total:42, page:1, pages:3 } } },
  { method:'POST', path:'/favorites/:id', description:'Add a download to favorites.', auth:true, response:{ success:true } },
  { method:'DELETE', path:'/favorites/:id', description:'Remove a download from favorites.', auth:true, response:{ success:true } },
  { method:'GET', path:'/admin/stats', description:'System-wide statistics. Requires admin JWT.', auth:true,
    response:{ success:true, data:{ totalDownloads:28470, activeJobs:14, uptime:1209600 } } },
];

const METHOD_COLOR: Record<string,string> = {
  GET:'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  POST:'text-blue-400 bg-blue-500/10 border-blue-500/20',
  DELETE:'text-red-400 bg-red-500/10 border-red-500/20',
};

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group mt-3">
      <pre className="bg-black/40 border border-white/6 rounded-xl p-4 text-[12px] text-slate-300 font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap">{code}</pre>
      <button onClick={handleCopy} className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all text-[--text-muted]" aria-label="Copy">
        {copied ? <CheckCheck size={13} className="text-accent-3"/> : <Copy size={13}/>}
      </button>
    </div>
  );
}

function EndpointCard({ ep }: { ep: typeof ENDPOINTS[0] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-card overflow-hidden">
      <button className="w-full flex items-center gap-4 px-6 py-4 text-left hover:bg-white/2 transition-colors" onClick={() => setOpen(v => !v)}>
        <span className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-md border flex-shrink-0 ${METHOD_COLOR[ep.method]}`}>{ep.method}</span>
        <code className="text-[14px] text-[--text-primary] flex-1 font-mono">{ep.path}</code>
        {(ep as any).auth && <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Auth</span>}
        <ChevronDown size={16} className={`text-[--text-muted] flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}/>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.3 }} className="overflow-hidden">
            <div className="px-6 pb-6 border-t border-[--border] pt-5 space-y-4">
              <p className="text-[14px] text-[--text-secondary] leading-relaxed">{ep.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(ep as any).request && <div><p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[--text-muted] mb-1">Request body</p><CodeBlock code={JSON.stringify((ep as any).request, null, 2)}/></div>}
                {(ep as any).response && <div><p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[--text-muted] mb-1">Response</p><CodeBlock code={JSON.stringify((ep as any).response, null, 2)}/></div>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ApiDocsPage() {
  return (
    <div className="section-container py-16">
      <div className="mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">REST API</p>
        <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight mb-4">API Documentation</h1>
        <p className="text-[--text-secondary] text-[16px] max-w-xl leading-relaxed mb-5">Integrate MediaVault. All endpoints return JSON. Rate limits: 100 req/hr general, 20 downloads/hr.</p>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[--bg-card] border border-[--border]">
            <span className="text-[12px] text-[--text-muted]">Base URL</span>
            <code className="text-[13px] text-accent font-mono">{BASE_URL}</code>
          </div>
          <button onClick={() => { navigator.clipboard.writeText(BASE_URL); toast.success('Copied!'); }} className="btn-ghost p-2.5" aria-label="Copy"><Copy size={14}/></button>
        </div>
      </div>
      <div className="space-y-3">
        {ENDPOINTS.map((ep, i) => <EndpointCard key={i} ep={ep}/>)}
      </div>
    </div>
  );
}
