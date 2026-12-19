export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${mins}:${pad(secs)}`;
}

/**
 * Maps a full-size /artwork/<file>.jpg URL to its lightweight 480x270 thumbnail
 * generated in /artwork/thumbs/<file>.jpg for fast carousels and grids.
 */
export function toThumbUrl(url: string): string {
  if (!url || !url.startsWith('/artwork/') || url.startsWith('/artwork/thumbs/')) {
    return url;
  }
  return url.replace('/artwork/', '/artwork/thumbs/');
}
