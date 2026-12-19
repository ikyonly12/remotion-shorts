/**
 * post.tsx — Post-processing ronde 4 (Bagian I).
 *
 * Inti perbaikan anti-keruh: bloom BRIGHT-PASS sungguhan. Hanya piksel
 * di atas threshold (inti api, cakram bulan/matahari, kilau air) yang
 * menyebar cahaya; subjek gelap tidak disentuh sama sekali. Ini kebalikan
 * Bloom ronde 3 yang menempel gradien screen besar di atas apa pun.
 *
 * Rantai (satu filter SVG di pembungkus scene):
 *   grade LUT per adegan (kurva per kanal + saturasi)
 *   -> bright-pass threshold -> blur -> tambah (add) terkendali
 *   -> chromatic aberration sangat halus (geser kanal R/B <= 1,2px)
 * Di luar filter: vignette multiply + grain kertas beranimasi (overlay).
 *
 * PENTING: subtitle/teks JANGAN di dalam <PostStack> — teks harus tetap
 * tajam dan tidak ikut bloom/CA. Taruh subtitle sebagai sibling sesudahnya.
 *
 * Biaya: filter sekujur frame 1080x1920. Untuk render video penuh,
 * bloomRadius 14–20 & ca <= 1 adalah titik aman; ukur waktu/frame di
 * mesin render sebelum menaikkan.
 */
import React from 'react';
import {clamp01, withAlpha} from '../../r3/light';
import {PaperOverlay, useSvgId} from './texture';

/* ------------------------------------------------------------- LUT grade */

export type GradePreset = 'netral' | 'malamObor' | 'pagiEmas' | 'fajarMerah' | 'tealOrange';

export type Grade = {
  saturation: number;
  r: number[]; // kurva 9 titik 0..1
  g: number[];
  b: number[];
};

const S = [0, 0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9, 1];

export const GRADES: Record<GradePreset, Grade> = {
  netral: {saturation: 1.04, r: S, g: S, b: S},
  // malam: bayangan terangkat biru (tidak hitam pekat), highlight hangat obor
  malamObor: {
    saturation: 1.1,
    r: [0, 0.035, 0.115, 0.255, 0.43, 0.62, 0.81, 0.94, 1],
    g: [0.008, 0.065, 0.165, 0.315, 0.47, 0.62, 0.77, 0.9, 1],
    b: [0.045, 0.115, 0.22, 0.36, 0.5, 0.63, 0.77, 0.89, 0.99],
  },
  // pagi emas: highlight kuning hangat, bayangan hijau sejuk
  pagiEmas: {
    saturation: 1.14,
    r: [0.01, 0.1, 0.23, 0.38, 0.53, 0.68, 0.82, 0.93, 1],
    g: [0.02, 0.11, 0.23, 0.37, 0.51, 0.65, 0.79, 0.9, 0.99],
    b: [0.03, 0.09, 0.18, 0.3, 0.43, 0.56, 0.7, 0.84, 0.96],
  },
  // fajar buatan merah: merah didorong, biru bayangan ditekan (kontras naik)
  fajarMerah: {
    saturation: 1.18,
    r: [0.02, 0.12, 0.26, 0.42, 0.57, 0.71, 0.84, 0.94, 1],
    g: [0.005, 0.07, 0.17, 0.3, 0.44, 0.58, 0.72, 0.86, 0.98],
    b: [0.04, 0.1, 0.18, 0.29, 0.41, 0.53, 0.66, 0.8, 0.93],
  },
  tealOrange: {
    saturation: 1.12,
    r: [0.01, 0.09, 0.21, 0.36, 0.52, 0.67, 0.81, 0.92, 1],
    g: [0.03, 0.12, 0.23, 0.37, 0.5, 0.63, 0.76, 0.88, 0.98],
    b: [0.07, 0.15, 0.25, 0.37, 0.49, 0.6, 0.72, 0.85, 0.96],
  },
};

const table = (pts: number[]): string => pts.map((v) => v.toFixed(3)).join(' ');

/** Kurva bright-pass: di bawah threshold -> 0, di atasnya ramp pangkat. */
const brightPassTable = (threshold: number): string => {
  const pts: number[] = [];
  for (let i = 0; i <= 16; i++) {
    const v = i / 16;
    const out = v <= threshold ? 0 : Math.pow((v - threshold) / (1 - threshold), 1.4);
    pts.push(out);
  }
  return table(pts);
};

/* ---------------------------------------------------------------- vignette */

export const Vignette: React.FC<{strength?: number; color?: string}> = ({
  strength = 0.42,
  color = '#0D0819',
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      mixBlendMode: 'multiply',
      background: `radial-gradient(ellipse 94% 76% at 50% 45%, rgba(255,255,255,0) 54%, ${withAlpha(
        color,
        strength * 0.5,
      )} 84%, ${withAlpha(color, strength)} 100%)`,
    }}
  />
);

/* --------------------------------------------------------------- PostStack */

export type PostProps = {
  children: React.ReactNode;
  grade?: GradePreset | Grade;
  /** threshold bright-pass 0.6–0.85; makin tinggi makin hanya inti terang */
  bloomThreshold?: number;
  bloomStrength?: number; // 0..1 pengali tambah bloom
  bloomRadius?: number; // px blur bloom
  /** chromatic aberration px (<=1,2; 0 = mati) */
  ca?: number;
  vignette?: number; // 0 = mati
  grain?: number; // opacity grain kertas; 0 = mati
  blotch?: number;
  grainAnimated?: boolean;
  /** unsharp mask 0..1 (detail tepi sapuan; 0 = mati) */
  sharpen?: number;
  frame?: number;
};

export const PostStack: React.FC<PostProps> = ({
  children,
  grade = 'netral',
  bloomThreshold = 0.72,
  bloomStrength = 0.55,
  bloomRadius = 17,
  ca = 0.9,
  vignette = 0.42,
  grain = 0.34,
  blotch = 0.2,
  grainAnimated = true,
  sharpen = 1.15,
  frame,
}) => {
  const fid = useSvgId('post');
  const g: Grade = typeof grade === 'string' ? GRADES[grade] : grade;
  const thr = Math.min(0.9, Math.max(0.45, bloomThreshold));
  const caPx = Math.min(1.2, Math.max(0, ca));
  const bp = brightPassTable(thr);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter
            id={fid}
            x="-4%"
            y="-3%"
            width="108%"
            height="106%"
            colorInterpolationFilters="sRGB"
          >
            {/* 1) grading LUT per adegan */}
            <feColorMatrix in="SourceGraphic" type="saturate" values={String(g.saturation)} result="sat" />
            <feComponentTransfer in="sat" result="graded">
              <feFuncR type="table" tableValues={table(g.r)} />
              <feFuncG type="table" tableValues={table(g.g)} />
              <feFuncB type="table" tableValues={table(g.b)} />
            </feComponentTransfer>
            {/* 2) bloom bright-pass: hanya piksel terang yang menyebar */}
            <feComponentTransfer in="graded" result="bright">
              <feFuncR type="table" tableValues={bp} />
              <feFuncG type="table" tableValues={bp} />
              <feFuncB type="table" tableValues={bp} />
              <feFuncA type="linear" slope={0} intercept={1} />
            </feComponentTransfer>
            <feGaussianBlur in="bright" stdDeviation={bloomRadius} result="bloomBlur" />
            <feComposite
              in="graded"
              in2="bloomBlur"
              operator="arithmetic"
              k1={0}
              k2={1}
              k3={clamp01(bloomStrength)}
              k4={0}
              result="bloomed"
            />
            {/* 2b) unsharp: tepi sapuan kuas tegas seperti lukisan */}
            {sharpen > 0 ? (
              <feConvolveMatrix
                in="bloomed"
                order="3"
                kernelMatrix={`0 ${-sharpen} 0 ${-sharpen} ${1 + 4 * sharpen} ${-sharpen} 0 ${-sharpen} 0`}
                preserveAlpha="true"
                result="sharp"
              />
            ) : (
              <feMerge result="sharp">
                <feMergeNode in="bloomed" />
              </feMerge>
            )}
            {/* 3) chromatic aberration sangat halus */}
            {caPx > 0 ? (
              <>
                <feColorMatrix
                  in="sharp"
                  type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1"
                  result="chanR"
                />
                <feOffset in="chanR" dx={caPx} dy={0} result="chanRs" />
                <feColorMatrix
                  in="sharp"
                  type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1"
                  result="chanG"
                />
                <feColorMatrix
                  in="sharp"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 1"
                  result="chanB"
                />
                <feOffset in="chanB" dx={-caPx} dy={0} result="chanBs" />
                <feComposite
                  in="chanRs"
                  in2="chanG"
                  operator="arithmetic"
                  k1={0}
                  k2={1}
                  k3={1}
                  k4={0}
                  result="rg"
                />
                <feComposite in="rg" in2="chanBs" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} />
              </>
            ) : (
              <feMerge>
                <feMergeNode in="sharp" />
              </feMerge>
            )}
          </filter>
        </defs>
      </svg>
      <div style={{position: 'absolute', inset: 0, filter: `url(#${fid})`}}>{children}</div>
      {vignette > 0 && <Vignette strength={vignette} />}
      {(grain > 0 || blotch > 0) && (
        <PaperOverlay
          frame={frame}
          grainOpacity={grain}
          blotchOpacity={blotch}
          animated={grainAnimated}
        />
      )}
    </div>
  );
};

/** Urutan pass yang dianjurkan (dokumentasi hidup untuk worker scene). */
export const PASS_ORDER = [
  'albedo jauh (MeshGradient + BrushField + Painterly)',
  'kabut volumetrik antar-layer (VolumetricFog) — TIDAK di atas subjek',
  'albedo tengah + god ray (screen) + genangan cahaya (LightPool)',
  'shadow pass (multiply) + AO kontak di tanah',
  'subjek: NormalLit(albedo) -> RimPass (screen)',
  'foreground dekat (DepthLayer blur) + partikel',
  'PostStack: grade LUT -> bloom bright-pass -> CA -> vignette -> grain',
  'subtitle/teks DI LUAR PostStack',
] as const;
