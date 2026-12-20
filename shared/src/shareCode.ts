const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * Deterministic 8-character Base62 short code derived from a track ID.
 * Stateless and permanent across deploys — no database required.
 */
export function getTrackShareCode(trackId: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (let i = 0; i < trackId.length; i++) {
    const ch = trackId.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (ch + i * 31), 0x85ebca6b) >>> 0;
  }

  // Final avalanche mix
  h1 = Math.imul(h1 ^ (h1 >>> 16), 0x7feb352d) >>> 0;
  h2 = Math.imul(h2 ^ (h2 >>> 15), 0x846ca68b) >>> 0;

  let out = '';
  let a = h1;
  let b = h2;
  for (let i = 0; i < 4; i++) {
    out += BASE62[a % 62];
    a = Math.floor(a / 62);
    out += BASE62[b % 62];
    b = Math.floor(b / 62);
  }
  return out;
}
