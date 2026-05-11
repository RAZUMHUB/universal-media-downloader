# MediaVault — Project Summary

## What's Included

### Frontend (Next.js 14 App Router)
- `src/app/layout.tsx` — Root layout, metadata, PWA, providers
- `src/app/globals.css` — All design tokens, utility classes, animations
- `src/app/page.tsx` — Home page (hero + stats + features + how-it-works)
- `src/app/downloader/page.tsx` — Main downloader page
- `src/app/history/page.tsx` — Download history with search + favorites
- `src/app/favorites/page.tsx` — Favorited items grid
- `src/app/admin/page.tsx` — Full admin dashboard with live stats
- `src/app/api-docs/page.tsx` — Interactive API documentation
- `src/app/contact/page.tsx` — Contact form
- `src/app/privacy/page.tsx` — Privacy policy
- `src/app/terms/page.tsx` — Terms of service
- `src/store/useStore.ts` — Zustand global state with localStorage persistence
- `src/lib/api.ts` — Axios client + React Query hooks for all endpoints
- `src/components/downloader/DownloaderCard.tsx` — URL input, options, analyze
- `src/components/downloader/MediaResult.tsx` — Metadata + format buttons
- `src/components/downloader/DownloadProgressModal.tsx` — Real-time progress ring
- `src/components/download/DownloadQueue.tsx` — Floating queue overlay
- `src/components/home/sections.tsx` — Hero, Stats, Features, HowItWorks, Footer
- `src/components/layout/Navbar.tsx` — Responsive navbar + mobile menu
- `src/components/layout/MobileNav.tsx` — Bottom navigation bar
- `src/components/Providers.tsx` — React Query + ThemeProvider
- `public/manifest.json` — PWA manifest with shortcuts + screenshots

### Backend (Express.js)
- `src/server.js` — Express app with all middleware and routes
- `src/worker.js` — Standalone BullMQ worker process
- `src/routes/analyze.js` — yt-dlp metadata fetching + Redis cache
- `src/routes/download.js` — Job queue + direct streaming + Range support
- `src/routes/status.js` — Job polling + SSE real-time events
- `src/routes/formats.js` — Supported formats list
- `src/routes/history.js` — Download history CRUD
- `src/routes/favorites.js` — Favorites toggle
- `src/routes/admin.js` — Admin stats + jobs table
- `src/queue/index.js` — BullMQ queue + worker lifecycle
- `src/models/Job.js` — MongoDB job status schema
- `src/models/Download.js` — MongoDB download history schema
- `src/db/index.js` — MongoDB connection with reconnect
- `src/middleware/auth.js` — JWT auth + admin guard
- `src/middleware/errorHandler.js` — Global error handler
- `src/utils/sanitize.js` — URL + filename sanitisation (injection prevention)
- `src/utils/logger.js` — Winston logger (console + file rotation)
- `src/utils/cleanup.js` — Cron-based temp file deletion
- `ecosystem.config.js` — PM2 cluster + worker config
- `.env.example` — All environment variables documented

### Infrastructure
- `docker-compose.yml` — All 5 services (frontend, backend, mongo, redis, nginx)
- `frontend/Dockerfile` — Multi-stage Next.js build
- `backend/Dockerfile` — Node + yt-dlp + FFmpeg image
- `infra/nginx/nginx.conf` — SSL, gzip, rate limiting, SSE streaming, range requests
- `infra/mongo-init.js` — DB init, collections, TTL indexes, admin user
- `DEPLOYMENT.md` — Full VPS setup + deployment guide
- `README.md` — Project overview + quick start
- `.gitignore` — Comprehensive ignore rules

## Key Architectural Decisions

1. **No shell injection** — All yt-dlp calls use spawn() with array args, never string concatenation
2. **Streaming downloads** — Files never fully buffered in memory; piped directly from yt-dlp → FFmpeg → client
3. **Resume support** — HTTP Range requests handled in /download/stream/:jobId
4. **SSE vs polling** — Both available; SSE preferred for real-time UI, polling for simple clients
5. **Worker separation** — BullMQ worker runs as a separate PM2 process for CPU isolation
6. **30-min TTL** — Temp files auto-deleted by cron and MongoDB TTL index
7. **Redis caching** — Metadata cached 30 min; avoids re-fetching yt-dlp for the same URL
8. **localStorage state** — History/favorites stored client-side; no auth needed for basic use
9. **Rate limiting** — Tiered: 30/min analyze, 1/sec download, 100/hr general

## Environment Setup Checklist

- [ ] `backend/.env` — Copy from .env.example, fill secrets
- [ ] `JWT_SECRET` — Minimum 64 random chars
- [ ] `ADMIN_SECRET` — Minimum 32 random chars  
- [ ] `MONGO_PASS` + `REDIS_PASSWORD` — Strong random passwords
- [ ] `ALLOWED_ORIGINS` — Your production domain(s)
- [ ] `YTDLP_PATH` — Full path to yt-dlp binary
- [ ] `FFMPEG_PATH` — Full path to ffmpeg binary
- [ ] SSL certs in `infra/ssl/` (Let's Encrypt recommended)
- [ ] Change admin password in MongoDB after first run
