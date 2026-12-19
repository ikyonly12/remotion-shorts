import React from 'react';
import {AbsoluteFill} from 'remotion';
import {cubicBezier, EASE} from './camera';

/**
 * TRANSISI TERMOTIVASI RONDE 3 — §7 PROMPT-RONDE3.
 *
 * Hard cut tetap default terkuat. Variasikan hanya dengan alasan
 * cerita, dan catat alasannya di shot list. Jangan satu jenis
 * berulang-ulang tanpa motivasi.
 *
 * | type       | kapan dipakai                                        |
 * |------------|------------------------------------------------------|
 * | cut        | cut on action — potong di tengah gerakan, terasa mulus |
 * | match-cut  | bentuk/gerak serupa antar-shot (bulan→wajah, perahu terbalik→gunung) |
 * | dissolve   | lompatan waktu 0,5–1dtk ("bertahun-tahun kemudian")  |
 * | whip       | pindah tempat cepat energik + motion blur            |
 * | wipe-fg    | daun/batang/tubuh foreground melintas menutupi frame |
 * | flash      | kejadian magis / fajar buatan (light flash/bloom)    |
 * | fade-black | akhir babak / tragedi                                |
 *
 * J/L-CUT AUDIO: hanya dicatat di sini — audio final tidak diubah
 * ronde ini. Bila kelak dipakai: J-cut = suara shot berikut masuk
 * ±6–12 frame sebelum gambarnya; L-cut = suara shot lama berlanjut
 * ±6–12 frame ke gambar berikut. Tipe AudioCut di bawah untuk
 * pencatatan di shot list saja.
 *
 * Pola pakai: render kedua shot bertumpuk selama jendela transisi.
 *
 *   const p = transitionProgress(frame, cutFrame, 18); // dissolve 0,6dtk
 *   <ShotTransition type="dissolve" progress={p}
 *     from={<ShotA/>} to={<ShotB/>} />
 *
 * Di luar jendela (p=0 / p=1) hanya satu shot yang dirender.
 * Untuk cut/match-cut pakai durationFrames=0 → p melompat 0→1 tepat
 * di cutFrame (potong di tengah gerakan = cut on action).
 */

export type TransitionType =
  | 'cut'
  | 'match-cut'
  | 'dissolve'
  | 'whip'
  | 'wipe-fg'
  | 'flash'
  | 'fade-black';

export type AudioCut = {kind: 'J' | 'L'; offsetFrames: number};

export const TRANSITION_DEFAULTS: Record<
  TransitionType,
  {durationFrames: number; motivation: string}
> = {
  cut: {durationFrames: 0, motivation: 'Cut on action: potong di tengah gerakan.'},
  'match-cut': {durationFrames: 0, motivation: 'Bentuk/gerak serupa antar-shot.'},
  dissolve: {durationFrames: 21, motivation: 'Lompatan waktu (0,5–1 dtk).'},
  whip: {durationFrames: 10, motivation: 'Pindah tempat cepat dan energik.'},
  'wipe-fg': {durationFrames: 16, motivation: 'Objek foreground melintas menutupi frame.'},
  flash: {durationFrames: 14, motivation: 'Kejadian magis / fajar buatan.'},
  'fade-black': {durationFrames: 24, motivation: 'Akhir babak / tragedi.'},
};

/**
 * Progress 0..1 transisi yang berpusat di cutFrame:
 * jendela [cutFrame − dur/2, cutFrame + dur/2]. dur=0 → lompat di cut.
 */
export function transitionProgress(
  frame: number,
  cutFrame: number,
  durationFrames: number,
): number {
  if (durationFrames <= 0) return frame >= cutFrame ? 1 : 0;
  const start = cutFrame - durationFrames / 2;
  return Math.min(1, Math.max(0, (frame - start) / durationFrames));
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Siluet foreground bawaan untuk wipe (daun/ranting gelap blur). */
const DefaultWipeForeground: React.FC = () => (
  <svg
    viewBox="0 0 460 1920"
    width="100%"
    height="100%"
    preserveAspectRatio="none"
    style={{display: 'block'}}
  >
    <path
      d="M120,-40 C60,320 190,620 110,960 C40,1260 180,1560 120,1960 L460,1960 L460,-40 Z"
      fill="#17102A"
    />
    <ellipse cx="150" cy="420" rx="150" ry="260" fill="#1E1436" transform="rotate(-18 150 420)" />
    <ellipse cx="170" cy="1180" rx="170" ry="300" fill="#140D26" transform="rotate(14 170 1180)" />
    <ellipse cx="140" cy="1700" rx="140" ry="230" fill="#1E1436" transform="rotate(-10 140 1700)" />
  </svg>
);

export const ShotTransition: React.FC<{
  type: TransitionType;
  /** 0 = shot lama penuh, 1 = shot baru penuh (transitionProgress). */
  progress: number;
  from: React.ReactNode;
  to: React.ReactNode;
  /** Arah gerak whip/wipe: 1 = ke kanan, −1 = ke kiri. */
  direction?: 1 | -1;
  /** Warna flash (default krem hangat fajar). */
  flashColor?: string;
  /** Node foreground khusus untuk wipe-fg (daun/batang/tubuh scene itu). */
  wipeNode?: React.ReactNode;
}> = ({type, progress, from, to, direction = 1, flashColor = '#FFF3D6', wipeNode}) => {
  const p = clamp01(progress);
  if (p <= 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  if (p >= 1) return <AbsoluteFill>{to}</AbsoluteFill>;

  switch (type) {
    case 'cut':
    case 'match-cut': {
      // Potong tepat di tengah jendela; match-cut diberi punch skala
      // sangat kecil pada shot baru supaya bentuk terasa "mendarat".
      if (p < 0.5) return <AbsoluteFill>{from}</AbsoluteFill>;
      const punch = type === 'match-cut' ? 1 + 0.02 * (1 - (p - 0.5) * 2) : 1;
      return (
        <AbsoluteFill style={{transform: `scale(${punch.toFixed(4)})`}}>{to}</AbsoluteFill>
      );
    }
    case 'dissolve': {
      const e = cubicBezier(EASE.smooth, p);
      return (
        <AbsoluteFill>
          <AbsoluteFill>{from}</AbsoluteFill>
          <AbsoluteFill style={{opacity: e}}>{to}</AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case 'whip': {
      const e = cubicBezier(EASE.whip, p);
      const blur = Math.sin(p * Math.PI) * 16;
      const smear = 1 + Math.sin(p * Math.PI) * 0.22;
      return (
        <AbsoluteFill style={{overflow: 'hidden', background: '#17102A'}}>
          <AbsoluteFill
            style={{
              transform: `translateX(${(-direction * e * 112).toFixed(2)}%) scaleX(${smear.toFixed(3)})`,
              filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined,
            }}
          >
            {from}
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              transform: `translateX(${(direction * (1 - e) * 112).toFixed(2)}%) scaleX(${smear.toFixed(3)})`,
              filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined,
            }}
          >
            {to}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case 'wipe-fg': {
      const e = cubicBezier(EASE.smooth, p);
      // Shot baru terungkap mengikuti tepi foreground yang melintas.
      const reveal = direction === 1 ? e * 100 : (1 - e) * 100;
      const clip =
        direction === 1
          ? `inset(0 ${(100 - reveal).toFixed(2)}% 0 0)`
          : `inset(0 0 0 ${reveal.toFixed(2)}%)`;
      const edgeX = direction === 1 ? e * 1080 : (1 - e) * 1080;
      return (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <AbsoluteFill>{from}</AbsoluteFill>
          <AbsoluteFill style={{clipPath: clip}}>{to}</AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              top: -60,
              bottom: -60,
              left: edgeX - 230,
              width: 460,
              filter: 'blur(14px)',
              transform: direction === 1 ? undefined : 'scaleX(-1)',
              pointerEvents: 'none',
            }}
          >
            {wipeNode ?? <DefaultWipeForeground />}
          </div>
        </AbsoluteFill>
      );
    }
    case 'flash': {
      const glow = Math.pow(Math.sin(p * Math.PI), 1.4);
      return (
        <AbsoluteFill>
          <AbsoluteFill>{p < 0.5 ? from : to}</AbsoluteFill>
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at 50% 42%, ${flashColor} 0%, ${flashColor} 55%, rgba(255,214,150,0.85) 100%)`,
              opacity: glow,
              pointerEvents: 'none',
            }}
          />
        </AbsoluteFill>
      );
    }
    case 'fade-black': {
      const black = p < 0.5 ? p * 2 : (1 - p) * 2;
      return (
        <AbsoluteFill style={{background: '#000'}}>
          <AbsoluteFill style={{opacity: 1 - clamp01(black)}}>
            {p < 0.5 ? from : to}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    default:
      return <AbsoluteFill>{to}</AbsoluteFill>;
  }
};
