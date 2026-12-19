/** Util matematika, warna, gerak sekunder (spring analitik deterministik per frame). */

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const TAU = Math.PI * 2;

/** RNG deterministik dari seed (mulberry32). */
export const rng = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** hash 0..1 dari dua bilangan bulat — untuk jadwal kedip acak tapi deterministik. */
export const hash01 = (a: number, b: number) => {
  let h = (a * 374761393 + b * 668265263) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const hexRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Campur dua warna hex, t=0 → a, t=1 → b. */
export const mix = (a: string, b: string, t: number): string => {
  const [r1, g1, b1] = hexRgb(a);
  const [r2, g2, b2] = hexRgb(b);
  const c = (x: number, y: number) => Math.round(lerp(x, y, clamp(t, 0, 1)));
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
};

/** Gelapkan/terangkan: amt>0 menuju putih hangat, amt<0 menuju cokelat gelap (bukan abu). */
export const shade = (hex: string, amt: number): string =>
  amt >= 0 ? mix(hex, '#FFF3E0', amt) : mix(hex, '#2A1608', -amt);

/**
 * Gerak sekunder spring+damping bentuk analitik: osilasi teredam yang
 * tertinggal fase dari penggerak sinus — deterministik per frame (syarat
 * render Remotion), berperilaku seperti pegas dengan rasio redaman zeta.
 * Mengembalikan nilai -1..1.
 */
export const springLag = (tSec: number, freqHz: number, zeta = 0.35, phase = 0): number => {
  const w = TAU * freqHz;
  const lag = Math.atan2(2 * zeta, 1); // keterlambatan fase pegas teredam
  return Math.sin(w * tSec + phase - lag) * (1 - zeta * 0.4);
};

/** Kedip: 0 mata terbuka, 1 tertutup. Interval acak 2–6 dtk, durasi 3–4 frame @30fps. */
export const blinkAmount = (frame: number, fps: number, seed: number): number => {
  // jadwal: blok 7 detik, satu kedip di posisi acak dalam blok (min jarak aman)
  const block = Math.floor(frame / (fps * 7));
  const inBlock = frame - block * fps * 7;
  const at = (2 + hash01(seed, block) * 4) * fps; // 2..6 dtk
  const d = Math.abs(inBlock - at);
  const half = fps * 0.06; // ~3,6 frame total
  if (d >= half) return 0;
  return Math.cos((d / half) * (Math.PI / 2)) ** 1.5;
};

/** Napas: siklus 3–4 dtk (seed), nilai -1..1. */
export const breath = (frame: number, fps: number, seed: number): number => {
  const period = 3 + hash01(seed, 99) * 1;
  return Math.sin((frame / fps / period) * TAU + hash01(seed, 7) * TAU);
};

export interface Pt {
  x: number;
  y: number;
}
export const pt = (x: number, y: number): Pt => ({x, y});
export const add = (a: Pt, b: Pt): Pt => pt(a.x + b.x, a.y + b.y);
export const sub = (a: Pt, b: Pt): Pt => pt(a.x - b.x, a.y - b.y);
export const mul = (a: Pt, s: number): Pt => pt(a.x * s, a.y * s);
export const len = (a: Pt) => Math.hypot(a.x, a.y);
export const norm = (a: Pt): Pt => {
  const l = len(a) || 1;
  return pt(a.x / l, a.y / l);
};
export const perp = (a: Pt): Pt => pt(-a.y, a.x);
export const lerpPt = (a: Pt, b: Pt, t: number): Pt => pt(lerp(a.x, b.x, t), lerp(a.y, b.y, t));
export const f = (n: number) => Math.round(n * 10) / 10;
