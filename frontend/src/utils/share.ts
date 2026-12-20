import { getTrackShareCode } from '@wowradio/shared';

export function buildShortShareUrl(trackId: string, startSeconds?: number): string {
  const code = getTrackShareCode(trackId);
  const url = new URL(`/share/${code}`, window.location.origin);
  if (typeof startSeconds === 'number' && Number.isFinite(startSeconds) && startSeconds > 15) {
    url.searchParams.set('t', String(Math.floor(startSeconds)));
  }
  return url.toString();
}

export function parseShareTimestamp(raw: unknown): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') return 0;
  const trimmed = value.trim();
  if (!trimmed) return 0;

  // Support plain seconds (e.g. "125")
  if (/^\d+$/.test(trimmed)) {
    return Math.max(0, Number.parseInt(trimmed, 10));
  }

  // Support mm:ss or hh:mm:ss (e.g. "2:05", "1:02:05")
  if (/^\d+(:\d{1,2}){1,2}$/.test(trimmed)) {
    const parts = trimmed.split(':').map((p) => Number.parseInt(p, 10));
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  return 0;
}

export async function copyShareUrl(url: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
