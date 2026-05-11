// ─────────────────────────────────────────────
// ecosystem.config.js  (backend/)
// PM2 Process Manager Configuration
// ─────────────────────────────────────────────

module.exports = {
  apps: [
    // ── API Server ──────────────────────────
    {
      name: 'mediavault-api',
      script: 'src/server.js',
      instances: 'max',           // Use all CPU cores (cluster mode)
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '1G',
      env_file: '.env',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      error_file: 'logs/pm2-error.log',
      out_file: 'logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,

      // Auto-restart on crashes
      autorestart: true,
      restart_delay: 3000,
      max_restarts: 10,
      min_uptime: '5s',

      // Graceful shutdown
      kill_timeout: 10000,
      listen_timeout: 8000,

      // Node.js flags
      node_args: '--experimental-vm-modules --max-old-space-size=1024',
    },

    // ── BullMQ Worker (separate process) ───
    {
      name: 'mediavault-worker',
      script: 'src/worker.js',
      instances: 1,              // Single worker process for queue
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '2G', // Workers may use more memory for FFmpeg
      env_file: '.env',
      env: {
        NODE_ENV: 'production',
        WORKER_CONCURRENCY: 3,
      },
      error_file: 'logs/worker-error.log',
      out_file: 'logs/worker-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
      autorestart: true,
      restart_delay: 5000,
      kill_timeout: 30000, // Give workers time to finish current jobs
      node_args: '--experimental-vm-modules --max-old-space-size=2048',
    },
  ],
};
