# Security Guide — MediaVault

## Architecture Security

### Command Injection Prevention
All URLs passed to yt-dlp use **spawn with array arguments**, never string interpolation:
```js
// SAFE — array args
spawn('yt-dlp', ['--dump-json', '--no-playlist', url], ...)

// NEVER DO THIS — shell string (injection risk)
exec(`yt-dlp "${url}"`)
```
The `sanitizeUrl()` utility strips shell metacharacters (`;`, `&`, `|`, `` ` ``, `$`, `<`, `>`, `\`) and validates the URL protocol before any processing.

### Input Validation
- All routes use `express-validator` with strict schemas
- URLs validated for `http:` / `https:` protocol only
- Filenames sanitized via `sanitizeFilename()` — only `[a-z0-9\-_. ]` allowed
- Job IDs validated against UUID v4 regex before DB queries
- Request body size limited to 10 MB

### Rate Limiting (per IP)
| Endpoint | Limit | Window |
|---|---|---|
| General API | 100 req | 1 hour |
| `/analyze` | 30 req | 1 minute |
| `/download` | 20 req | 1 hour |
| `/download/stream` | 5 req | 1 minute |

### Security Headers (Helmet.js)
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Strict-Transport-Security: max-age=63072000`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-XSS-Protection: 1; mode=block`

### File System Security
- Temp files stored in isolated `/app/temp/downloads/` directory
- All files named with UUID prefixes — no user-controlled names on disk
- Auto-cleanup every 15 minutes (cron) + TTL MongoDB indexes
- Docker containers run as non-root user (`uid=1001`)

### Authentication
- Admin routes protected by separate `ADMIN_SECRET` JWT
- Tokens expire after 24 hours
- No plaintext passwords stored — bcrypt hashing

### CORS
- Allowlist-based — only `ALLOWED_ORIGINS` env var domains accepted
- Credentials only sent to same-origin

### MongoDB Security
- Authentication enabled (`MONGO_INITDB_ROOT_USERNAME/PASSWORD`)
- Not exposed on public ports (internal Docker network only)
- TTL indexes prevent unbounded data growth

### Redis Security
- Password-protected via `requirepass`
- Bound to Docker internal network only
- `maxmemory-policy: allkeys-lru` prevents OOM

## Nginx Security Layer
```nginx
# Rate limiting zones
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=download_limit:10m rate=1r/s;
limit_conn_zone $binary_remote_addr zone=conn_limit:10m;

# Connection limits per IP
limit_conn conn_limit 20;

# Block direct access to internal services
# Only Nginx exposes ports 80/443
```

## Reporting Vulnerabilities
Email security@mediavault.app with details. We respond within 48 hours.  
Do not publicly disclose vulnerabilities before they are fixed.
