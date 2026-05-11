# MediaVault REST API Reference

Base URL: `https://api.mediavault.app/v1`

## Authentication
Most endpoints are public. Admin endpoints require:
```
Authorization: Bearer <admin-jwt-token>
```

## Endpoints

### POST /analyze
Fetch video metadata and available formats.

**Request:**
```json
{ "url": "https://youtube.com/watch?v=dQw4w9WgXcQ" }
```

**Response:**
```json
{
  "success": true,
  "cached": false,
  "data": {
    "id": "dQw4w9WgXcQ",
    "platform": "youtube",
    "title": "Never Gonna Give You Up",
    "duration": 213,
    "durationFormatted": "3:33",
    "channel": "Rick Astley",
    "views": 1500000000,
    "uploadDate": "2009-10-25",
    "thumbnail": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    "formats": [
      {
        "formatId": "137",
        "ext": "mp4",
        "quality": "1080p",
        "resolution": "1920x1080",
        "fps": 30,
        "filesizeHuman": "245 MB",
        "hasVideo": true,
        "hasAudio": false
      }
    ],
    "bestFormats": {
      "best": { ... },
      "hd": { ... },
      "audio": { ... }
    }
  }
}
```

---

### POST /download
Queue a background download job.

**Request:**
```json
{
  "url": "https://youtube.com/watch?v=...",
  "format": "mp4",
  "quality": "1080p",
  "audioBitrate": 320,
  "title": "My Video Title"
}
```

**Response:**
```json
{
  "success": true,
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Download job created",
  "statusUrl": "/api/v1/status/550e8400-..."
}
```

---

### GET /status/:jobId
Poll job progress.

**Response (processing):**
```json
{
  "success": true,
  "data": {
    "jobId": "550e8400-...",
    "status": "processing",
    "progress": 67,
    "format": "mp4"
  }
}
```

**Response (completed):**
```json
{
  "success": true,
  "data": {
    "jobId": "550e8400-...",
    "status": "completed",
    "progress": 100,
    "format": "mp4",
    "filesize": 256901120,
    "downloadUrl": "/api/v1/download/stream/550e8400-...",
    "expiresAt": "2025-01-15T15:30:00Z"
  }
}
```

---

### GET /status/:jobId/sse
Server-Sent Events real-time stream.

```
event: message
data: {"status":"processing","progress":45}

event: message
data: {"status":"completed","downloadUrl":"/api/v1/download/stream/..."}
```

---

### GET /download/stream/:jobId
Stream the completed file. Supports HTTP Range headers for resumable downloads.

**Response Headers:**
```
Content-Type: video/mp4
Content-Length: 256901120
Content-Disposition: attachment; filename="video.mp4"
Accept-Ranges: bytes
```

---

### GET /formats
Get all supported platforms, formats, and quality options.

**Response:**
```json
{
  "success": true,
  "data": {
    "platforms": ["youtube","instagram","tiktok",...],
    "formats": ["mp4","mp3","webm","m4a"],
    "qualities": ["144p","240p","360p","480p","720p","1080p","2k","4k","best"],
    "audioBitrates": [64,128,192,320]
  }
}
```

---

### GET /history?page=1&limit=20
Session-based download history.

**Headers:** `x-session-id: <uuid>`

---

### POST /favorites/:id
Add to favorites. **DELETE** /favorites/:id to remove.

---

### GET /admin/stats *(JWT admin required)*
System statistics.

### GET /admin/jobs?page=1 *(JWT admin required)*
All download jobs (paginated).

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "error": "Human-readable error message",
  "errors": [{ "field": "url", "message": "Invalid URL format" }]
}
```

| Status | Meaning |
|---|---|
| 400 | Validation error |
| 401 | Authentication required |
| 403 | Forbidden |
| 404 | Not found / expired |
| 422 | URL unsupported or inaccessible |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

## Rate Limits

| Endpoint | Limit | Window |
|---|---|---|
| General | 100 requests | 1 hour |
| /analyze | 30 requests | 1 minute |
| /download | 20 requests | 1 hour |
