# ─────────────────────────────────────────────
# backend/Dockerfile
# Node.js + yt-dlp + FFmpeg production image
# ─────────────────────────────────────────────

FROM node:20-bookworm-slim AS base

# Install system dependencies: FFmpeg + Python (for yt-dlp)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    python3-pip \
    python3-venv \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install yt-dlp (latest stable)
RUN python3 -m pip install --no-cache-dir --break-system-packages yt-dlp

# Create app user (never run as root)
RUN groupadd -r mediavault && useradd -r -g mediavault -m mediavault

# ─── Dependencies Stage ───────────────────────
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# ─── Production Stage ────────────────────────
FROM base AS production
WORKDIR /app

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source
COPY --chown=mediavault:mediavault . .

# Create necessary directories
RUN mkdir -p temp/downloads logs && \
    chown -R mediavault:mediavault temp logs

# Switch to non-root user
USER mediavault

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

EXPOSE 5000

# Use PM2 for process management in container
CMD ["node", "--experimental-vm-modules", "src/server.js"]
