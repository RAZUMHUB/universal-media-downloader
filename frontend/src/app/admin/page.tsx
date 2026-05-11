'use client';

// ─────────────────────────────────────────────
// src/app/admin/page.tsx
// Admin Panel with live stats, download table
// ─────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Download, Users, Settings,
  HardDrive, AlertCircle, FileText, BarChart2,
  TrendingUp, Zap, RefreshCw, Shield
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';

// ── Mock data for UI (replace with real API) ──
const MOCK_STATS = {
  totalDownloads: 2847,
  activeJobs: 14,
  storageUsed: '18.3 GB',
  apiRequests: '48.2K',
  successRate: '98.4%',
  avgSpeed: '12.4 MB/s',
  queueDepth: 7,
  uptime: '14d 6h 22m',
};

const MOCK_JOBS = [
  { title: 'Lofi Hip Hop Mix 2024', platform: 'YouTube', format: 'MP3', status: 'completed', time: '2m ago', size: '12.3 MB' },
  { title: 'Morning Workout Reel', platform: 'Instagram', format: 'MP4', status: 'completed', time: '5m ago', size: '34.1 MB' },
  { title: 'Dance Challenge #viral', platform: 'TikTok', format: 'MP4', status: 'processing', time: 'just now', size: '—' },
  { title: 'Breaking News Clip', platform: 'Twitter', format: 'MP4', status: 'pending', time: 'just now', size: '—' },
  { title: 'Tech Talk Podcast Ep.52', platform: 'YouTube', format: 'M4A', status: 'completed', time: '8m ago', size: '28.7 MB' },
];

const SIDEBAR_ITEMS = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Downloads', icon: Download },
  { label: 'Users', icon: Users },
  { label: 'Queue', icon: Zap },
  { label: 'Storage', icon: HardDrive },
  { label: 'Rate Limits', icon: AlertCircle },
  { label: 'Logs', icon: FileText },
  { label: 'Analytics', icon: BarChart2 },
  { label: 'Security', icon: Shield },
  { label: 'Settings', icon: Settings },
];

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState('Overview');
  const [liveJobs, setLiveJobs] = useState(MOCK_STATS.activeJobs);

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveJobs(Math.floor(Math.random() * 20 + 5));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-56 flex-col bg-[--bg-secondary] border-r border-[--border] p-4 gap-1 flex-shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[--text-muted] px-3 py-2 mb-2">
          Admin Panel
        </p>
        {SIDEBAR_ITEMS.map(({ label, icon: Icon }) => (
          <button
            key={label}
            onClick={() => setActiveSection(label)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-all text-left ${
              activeSection === label
                ? 'bg-accent/15 text-accent'
                : 'text-[--text-secondary] hover:bg-white/5 hover:text-[--text-primary]'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight">
            {activeSection}
          </h1>
          <button className="btn-ghost text-[13px] gap-2">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Downloads', value: MOCK_STATS.totalDownloads.toLocaleString(), change: '+12%', color: 'text-accent' },
            { label: 'Active Jobs', value: liveJobs.toString(), change: 'Real-time', color: 'text-accent-3' },
            { label: 'Storage Used', value: MOCK_STATS.storageUsed, change: 'of 100 GB', color: 'text-warning' },
            { label: 'API Requests', value: MOCK_STATS.apiRequests, change: '+8% today', color: 'text-accent-2' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="glass-card p-5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[--text-muted] mb-2">
                {stat.label}
              </p>
              <p className={`font-display font-bold text-3xl tracking-tight ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-[12px] text-[--text-muted] mt-1.5">{stat.change}</p>
            </motion.div>
          ))}
        </div>

        {/* Secondary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Success Rate', value: MOCK_STATS.successRate },
            { label: 'Avg Speed', value: MOCK_STATS.avgSpeed },
            { label: 'Queue Depth', value: MOCK_STATS.queueDepth.toString() },
            { label: 'Uptime', value: MOCK_STATS.uptime },
          ].map((s) => (
            <div key={s.label} className="bg-[--bg-card] border border-[--border] rounded-xl p-4 text-center">
              <p className="font-display font-semibold text-xl text-[--text-primary]">{s.value}</p>
              <p className="text-[12px] text-[--text-muted] mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Recent downloads table */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-[--border]">
            <h3 className="font-display font-semibold text-[16px] tracking-tight">Recent Downloads</h3>
            <span className="badge badge-accent text-[11px]">Live</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[--border]">
                  {['Title', 'Platform', 'Format', 'Size', 'Status', 'Time'].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.8px] text-[--text-muted]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_JOBS.map((job, i) => (
                  <motion.tr
                    key={i}
                    className="border-b border-[rgba(255,255,255,0.03)] hover:bg-white/2 transition-colors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <td className="px-5 py-3.5 font-medium text-[--text-primary] max-w-[200px] truncate">
                      {job.title}
                    </td>
                    <td className="px-5 py-3.5 text-[--text-secondary]">{job.platform}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[11px] font-bold px-2 py-1 rounded tag-${job.format.toLowerCase()}`}>
                        {job.format}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[--text-muted]">{job.size}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[12px] font-medium ${
                        job.status === 'completed' ? 'text-accent-3' :
                        job.status === 'processing' ? 'text-warning' :
                        'text-[--text-muted]'
                      }`}>
                        {job.status === 'completed' ? '✓ Done' :
                         job.status === 'processing' ? '⏳ Processing' : '⏸ Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[--text-muted]">{job.time}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-[15px] mb-4">System Health</h3>
            {[
              { label: 'API Server', status: 'Healthy', pct: 100 },
              { label: 'Worker Process', status: 'Running', pct: 100 },
              { label: 'Redis Cache', status: 'Connected', pct: 100 },
              { label: 'MongoDB', status: 'Connected', pct: 100 },
              { label: 'Disk Space', status: '18%', pct: 18 },
              { label: 'Memory Usage', status: '42%', pct: 42 },
            ].map(({ label, status, pct }) => (
              <div key={label} className="flex items-center justify-between mb-3">
                <span className="text-[13px] text-[--text-secondary]">{label}</span>
                <div className="flex items-center gap-3">
                  <div className="w-20 h-1 rounded-full bg-white/7 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-3"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[12px] text-accent-3 w-20 text-right">{status}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-[15px] mb-4">Top Platforms</h3>
            {[
              { name: 'YouTube', pct: 62, downloads: 1765 },
              { name: 'Instagram', pct: 18, downloads: 512 },
              { name: 'TikTok', pct: 11, downloads: 313 },
              { name: 'Twitter/X', pct: 5, downloads: 142 },
              { name: 'Others', pct: 4, downloads: 115 },
            ].map(({ name, pct, downloads }) => (
              <div key={name} className="mb-3">
                <div className="flex justify-between mb-1">
                  <span className="text-[13px] text-[--text-secondary]">{name}</span>
                  <span className="text-[12px] text-[--text-muted]">{downloads.toLocaleString()}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/7 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
