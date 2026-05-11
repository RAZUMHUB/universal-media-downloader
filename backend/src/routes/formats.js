/**
 * /api/v1/formats
 * Returns all supported platforms, formats, qualities, bitrates
 */
import express from 'express';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      platforms: [
        'youtube', 'instagram', 'tiktok', 'twitter', 'facebook',
        'vimeo', 'reddit', 'dailymotion', 'pinterest', 'twitch',
        'soundcloud', 'bandcamp', 'bilibili', 'niconico', 'rumble',
        'odysee', 'bitchute', 'lbry', 'peertube', 'brightcove',
        'dailymotion', 'metacafe', 'veoh', 'break', 'liveleak',
      ],
      formats: ['mp4', 'mp3', 'webm', 'm4a'],
      qualities: ['144p', '240p', '360p', '480p', '720p', '1080p', '2k', '4k', 'best'],
      audioBitrates: [64, 128, 192, 320],
      videoCodecs: ['h264', 'vp9', 'av1'],
      audioCodecs: ['aac', 'mp3', 'opus', 'vorbis'],
    },
  });
});

export default router;
