import {useCurrentFrame} from 'remotion';
import {seededRand} from '../../design/util';

/**
 * Tipe cahaya LOKAL minimal (worker cahaya belum menulis src/r3/light.tsx
 * saat pustaka ini dibuat). Bentuk mengikuti R3-BRIEF: key/fill/rim/
 * practical + angin global. Koordinator menyelaraskan: bila light.tsx
 * sudah ada, ShotLight resmi dari sana harus kompatibel struktural
 * dengan tipe ini (field tambahan boleh, field ini jangan dihapus).
 */
export type Wind = {dir: -1 | 1; strength: number}; // strength 0..1

export type ShotLight = {
  /** azimuth -1 (key dari kiri) .. +1 (key dari kanan); elevation 0 (rendah/sore) .. 1 (siang tinggi) */
  key: {azimuth: number; elevation: number; color: string; intensity: number};
  fill: {color: string; intensity: number};
  rim: {color: string; intensity: number};
  practicals?: Array<{x: number; y: number; color: string; intensity: number}>;
  wind: Wind;
  /** 0 = siang penuh, 1 = malam pekat. Menggelapkan + mendinginkan nada dasar. */
  ambient: number;
};

export const DAY_LIGHT: ShotLight = {
  key: {azimuth: 0.55, elevation: 0.75, color: '#F2D98C', intensity: 0.9},
  fill: {color: '#5E7D5A', intensity: 0.35},
  rim: {color: '#F7E3B0', intensity: 0.5},
  wind: {dir: 1, strength: 0.35},
  ambient: 0,
};

export const NIGHT_LIGHT: ShotLight = {
  key: {azimuth: -0.6, elevation: 0.55, color: '#D8E4E2', intensity: 0.55},
  fill: {color: '#1E3A4A', intensity: 0.4},
  rim: {color: '#F0A24A', intensity: 0.8},
  wind: {dir: 1, strength: 0.25},
  ambient: 0.82,
};

/** Pola frame pustaka ini: prop `frame` eksplisit; bila kosong pakai useCurrentFrame. */
export const useEnvFrame = (frame?: number): number => {
  const current = useCurrentFrame();
  return frame ?? current;
};

/* ---------------- warna ---------------- */

const hexRgb = (hex: string): [number, number, number] => {
  const rgb = hex.match(/rgb\((\d+),(\d+),(\d+)\)/);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  const h = hex.replace('#', '');
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

export const mix = (a: string, b: string, t: number): string => {
  const [r1, g1, b1] = hexRgb(a);
  const [r2, g2, b2] = hexRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const c = (u: number, v: number) => Math.round(u + (v - u) * k);
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
};

/** Nada dasar digeser oleh cahaya adegan: ambient menggelapkan ke fill, key menghangatkan sisi terang. */
export const tone = (base: string, light: ShotLight, lit = 0): string => {
  let col = mix(base, light.fill.color, light.ambient * 0.55);
  col = mix(col, '#0B141C', light.ambient * 0.35);
  if (lit > 0) col = mix(col, light.key.color, lit * 0.28 * light.key.intensity);
  if (lit < 0) col = mix(col, '#0B141C', -lit * 0.3);
  return col;
};

/** Sisi terang: +1 bila key dari kanan, -1 bila dari kiri. */
export const litSide = (light: ShotLight): 1 | -1 => (light.key.azimuth >= 0 ? 1 : -1);

/* ---------------- geometri organik ---------------- */

export {seededRand};

/** Path rumpun organik: poligon radius ber-jitter dengan tepi bergelombang (bukan lingkaran/elips). */
export const blobPath = (
  cx: number, cy: number, rx: number, ry: number, seed: number, irr = 0.32, lobes = 11,
): string => {
  const rnd = seededRand(seed);
  const pts: Array<[number, number]> = [];
  const phase = rnd() * Math.PI * 2;
  for (let i = 0; i < lobes; i++) {
    const a = phase + (i / lobes) * Math.PI * 2;
    const r = 1 - irr / 2 + rnd() * irr;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return smoothClosed(pts);
};

/** Catmull-Rom tertutup → kurva halus. */
export const smoothClosed = (pts: Array<[number, number]>): string => {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
};

/** Catmull-Rom terbuka. */
export const smoothOpen = (pts: Array<[number, number]>): string => {
  if (pts.length < 3) return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

/** Goyangan angin: sudut derajat kecil, fase dari seed, amplitudo ikut kekuatan angin. */
export const sway = (frame: number, seed: number, wind: Wind, amp = 1.6): number =>
  Math.sin(frame / 30 * 1.7 + seed * 1.37) * amp * (0.25 + wind.strength) * wind.dir +
  Math.sin(frame / 30 * 4.3 + seed * 2.9) * amp * 0.3 * wind.strength * wind.dir;

/** Props bersama semua komponen lingkungan.
 *  KONVENSI: origin (0,0) = titik kontak tanah di tengah objek, y negatif ke atas.
 *  Komponen digambar di koordinat lokal ±satuan desain, diskala lewat `scale`.
 *  Bayangan kontak digambar internal di origin (elips lembut bergeser
 *  berlawanan azimuth key); matikan dengan contactShadow={false} bila
 *  worker cahaya menggambar bayangan sendiri dari anchor origin ini. */
export type EnvProps = {
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  seed?: number;
  frame?: number;
  light?: ShotLight;
  contactShadow?: boolean;
  opacity?: number;
};
