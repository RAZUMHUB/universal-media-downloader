export function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const cleaned = url.trim().replace(/[;&|`$<>\\]/g, '');
  try {
    const parsed = new URL(cleaned);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function sanitizeFilename(name) {
  if (!name || typeof name !== 'string') return 'download';
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\-_. ]/gi, '_')
    .replace(/\s+/g, '_')
    .replace(/__+/g, '_')
    .replace(/^[._-]+/, '')
    .slice(0, 100) || 'download';
}
