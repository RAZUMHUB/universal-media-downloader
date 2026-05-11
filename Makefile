.PHONY: dev prod build stop logs clean update

# ── Development ──────────────────────────────────
dev:
	docker-compose -f docker-compose.dev.yml up --build

dev-bg:
	docker-compose -f docker-compose.dev.yml up -d --build

# ── Production ───────────────────────────────────
prod:
	docker-compose up -d --build

stop:
	docker-compose down

# ── Logs ─────────────────────────────────────────
logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-worker:
	docker-compose logs -f worker

# ── Cleanup ──────────────────────────────────────
clean:
	docker-compose down -v
	docker image prune -f
	rm -rf backend/temp/downloads/*

# ── Update ───────────────────────────────────────
update:
	git pull origin main
	docker-compose down
	docker-compose up -d --build
	docker image prune -f

# ── yt-dlp update ─────────────────────────────────
update-ytdlp:
	docker-compose exec backend pip3 install -U yt-dlp
	@echo "yt-dlp updated inside container"

# ── DB shell ─────────────────────────────────────
mongo-shell:
	docker-compose exec mongo mongosh mediavault

redis-cli:
	docker-compose exec redis redis-cli

# ── Backend shell ─────────────────────────────────
shell:
	docker-compose exec backend sh
