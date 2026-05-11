# MediaVault — Universal Media Downloader

<div align="center">
  <h3>⚡ Download any media from 50+ platforms. Free, fast, no limits.</h3>
  <p>YouTube · Instagram · TikTok · Twitter/X · Facebook · Vimeo · Reddit · Pinterest · Dailymotion + more</p>
</div>

---

## Features

- **50+ Platforms** — yt-dlp powered, supports every major platform
- **4 Formats** — MP4, MP3, WEBM, M4A
- **Quality up to 4K** — 144p to 4K UHD selection
- **Background Queue** — BullMQ + Redis for concurrent downloads
- **Real-time Progress** — Server-Sent Events streaming
- **Auto Cleanup** — temp files deleted after 30 minutes
- **Rate Limiting** — abuse prevention built-in
- **PWA Ready** — installable on mobile and desktop
- **Dark/Light Mode** — system preference aware
- **Admin Panel** — live stats, job queue, system health

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 App Router, TypeScript, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js, ESModules |
| Download Engine | yt-dlp, FFmpeg |
| Queue | BullMQ on Redis |
| Database | MongoDB |
| Proxy | Nginx (SSL, rate limiting, reverse proxy) |
| Process Manager | PM2 (cluster mode) |
| Containerisation | Docker + Docker Compose |

## Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- (Optional for manual) MongoDB, Redis, FFmpeg, yt-dlp

### Docker (Recommended)

```bash
git clone https://github.com/youruser/mediavault.git
cd mediavault

# Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env — set strong passwords and secrets

# Build and launch
docker-compose up -d --build

# Watch logs
docker-compose logs -f

# App is live at http://localhost
```

### Manual Development

```bash
# Terminal 1 — Backend
cd backend
cp .env.example .env   # fill in values
npm install
npm run dev            # runs on :5000

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev            # runs on :3000

# Terminal 3 — Worker (optional, for queue downloads)
cd backend
node src/worker.js
```

## Project Structure

```
mediavault/
├── frontend/                    # Next.js App
│   ├── src/
│   │   ├── app/                 # App Router pages
│   │   │   ├── page.tsx         # Home
│   │   │   ├── downloader/      # Main downloader
│   │   │   ├── history/         # Download history
│   │   │   ├── favorites/       # Saved items
│   │   │   ├── api-docs/        # API documentation
│   │   │   ├── admin/           # Admin panel
│   │   │   ├── contact/
│   │   │   ├── privacy/
│   │   │   └── terms/
│   │   ├── components/
│   │   │   ├── downloader/      # URL input, result, progress
│   │   │   ├── home/            # Hero, stats, features
│   │   │   └── layout/          # Navbar, footer, mobile nav
│   │   ├── store/               # Zustand global state
│   │   └── lib/                 # API client, utilities
│   ├── public/                  # Static assets + PWA manifest
│   └── Dockerfile
│
├── backend/                     # Express API
│   ├── src/
│   │   ├── server.js            # Entry point
│   │   ├── worker.js            # BullMQ worker
│   │   ├── routes/
│   │   │   ├── analyze.js       # POST /analyze
│   │   │   ├── download.js      # POST /download, GET /download/stream/:id
│   │   │   ├── status.js        # GET /status/:jobId + SSE
│   │   │   ├── formats.js       # GET /formats
│   │   │   ├── history.js       # GET /history
│   │   │   ├── favorites.js     # POST/DELETE /favorites/:id
│   │   │   └── admin.js         # GET /admin/stats
│   │   ├── queue/index.js       # BullMQ setup
│   │   ├── models/              # MongoDB schemas
│   │   ├── middleware/          # Error handler, auth
│   │   ├── utils/               # Logger, sanitize, cleanup
│   │   └── db/index.js          # MongoDB connection
│   ├── ecosystem.config.js      # PM2 config
│   ├── .env.example
│   └── Dockerfile
│
├── infra/
│   ├── nginx/nginx.conf         # Production Nginx config
│   └── mongo-init.js            # DB init script + indexes
│
├── docker-compose.yml
├── DEPLOYMENT.md
└── README.md
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/analyze` | Analyze URL, return metadata + formats |
| POST | `/api/v1/download` | Queue download job |
| GET | `/api/v1/status/:jobId` | Poll job progress |
| GET | `/api/v1/status/:jobId/sse` | SSE real-time progress |
| GET | `/api/v1/download/stream/:jobId` | Stream completed file |
| GET | `/api/v1/formats` | Supported platforms/formats |
| GET | `/api/v1/history` | Download history |
| POST | `/api/v1/favorites/:id` | Add to favorites |
| DELETE | `/api/v1/favorites/:id` | Remove from favorites |
| GET | `/api/v1/admin/stats` | Admin statistics |

Full documentation: `/api-docs` or [API Docs page](https://mediavault.app/api-docs)

## Environment Variables

See `backend/.env.example` for all variables with descriptions.

Key variables:
```bash
MONGODB_URI=mongodb://...
REDIS_HOST=localhost
REDIS_PASSWORD=yourpassword
JWT_SECRET=64-char-random-string
YTDLP_PATH=/usr/local/bin/yt-dlp
FFMPEG_PATH=/usr/bin/ffmpeg
WORKER_CONCURRENCY=3
```

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the complete guide:
- Ubuntu VPS setup
- SSL certificate (Let's Encrypt)
- Docker Compose production launch
- PM2 manual deployment
- Nginx configuration
- Security hardening
- Monitoring & log rotation
- Update procedures

## Security

- Input sanitization on all URL inputs (no shell injection possible)
- Rate limiting: 100 req/hr general, 20 downloads/hr
- Helmet.js security headers
- Non-root Docker containers
- MongoDB & Redis never exposed publicly
- JWT for admin endpoints
- Temp files isolated and auto-deleted

## License

MIT License — free for personal and commercial use.

---

*Built with ❤️ by the MediaVault team. Star the repo if it helped you!*
