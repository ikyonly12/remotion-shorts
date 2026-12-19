/**
 * texture.tsx — Tekstur prosedural ronde 4 (PROMPT-RONDE4 Bagian I).
 *
 * Masalah ronde 3 (A7): vektor polos — bidang satu warna besar, tepi bersih
 * geometris. Modul ini memberi "permukaan lukisan" dari kode saja:
 *  1. fbm value-noise 2D (JS, deterministik) untuk medan arah sapuan.
 *  2. <Painterly> — filter SVG: displacement fbm (tepi bergetar seperti
 *     sapuan kuas) + tekstur fbm multiply/overlay yang ter-clip persis
 *     mengikuti alpha bentuk (bukan overlay sekujur frame).
 *  3. <BrushField> — ratusan sapuan kuas runcing prosedural mengikuti
 *     medan arah fbm, warna bervariasi per sapuan. Ini sumber detail
 *     Laplacian skala lukisan (bukan noise piksel untuk mengejar angka).
 *  4. <MeshGradient> — gradien radial berlapis (pengganti bidang flat).
 *  5. <PaperOverlay> — grain kertas/kanvas + blotch fbm skala besar
 *     (cat tidak rata), overlay sekujur frame, seed beranimasi opsional.
 *
 * Semua deterministik: seed tetap, NOL Math.random.
 */
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import {seededRand} from '../../design/util';
import {clamp01, hash01, lerp, mixColor, shade, withAlpha} from '../../r3/light';

export const useSvgId = (prefix: string): string =>
  prefix + useId().replace(/[^a-zA-Z0-9]/g, '');

/* ---------------------------------------------------------- fbm 2D (JS) */

/** Value-noise 2D halus deterministik, hasil 0..1. */
export const noise2 = (seed: number, x: number, y: number): number => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash01(seed, xi * 73856093 + yi * 19349663);
  const b = hash01(seed, (xi + 1) * 73856093 + yi * 19349663);
  const c = hash01(seed, xi * 73856093 + (yi + 1) * 19349663);
  const d = hash01(seed, (xi + 1) * 73856093 + (yi + 1) * 19349663);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
};

/** fbm berlapis (default 4 oktaf), hasil ~0..1. */
export const fbm2 = (seed: number, x: number, y: number, octaves = 4): number => {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise2(seed + i * 131, x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
};

/* ------------------------------------------------------------- Painterly */

/**
 * Bungkus bentuk/layer SVG agar terlihat dilukis:
 * - tepi didisplace oleh fbm (scale px) → tidak ada garis vektor sempurna;
 * - permukaan diberi tekstur fbm (overlay) ter-clip alpha bentuk.
 *
 * displacement: 3–7 untuk subjek, 8–14 untuk siluet jauh/pepohonan.
 * texture: 0..1 kekuatan tekstur permukaan (0.35 default).
 * texFreq: frekuensi tekstur (0.012 = blotch besar, 0.09 = serat halus).
 * region: kotak filter userSpace; wajib diisi bila bentuk dekat tepi frame
 *         atau bbox-nya kecil (margin % bbox tidak cukup untuk displacement).
 */
export const Painterly: React.FC<{
  children: React.ReactNode;
  displacement?: number;
  texture?: number;
  texFreq?: number;
  seed?: number;
  region?: {x: number; y: number; w: number; h: number};
}> = ({children, displacement = 5, texture = 0.35, texFreq = 0.035, seed = 7, region}) => {
  const fid = useSvgId('paint');
  const slope = 0.55 + texture * 1.5; // kontras tekstur di sekitar abu 0.5
  const intercept = 0.5 - slope * 0.5;
  const regionProps = region
    ? {
        filterUnits: 'userSpaceOnUse' as const,
        x: region.x,
        y: region.y,
        width: region.w,
        height: region.h,
      }
    : {x: '-12%', y: '-12%', width: '124%', height: '124%'};
  return (
    <>
      <defs>
        <filter id={fid} {...regionProps} colorInterpolationFilters="sRGB">
          {/* medan displacement fbm */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.011 0.017"
            numOctaves={3}
            seed={seed}
            result="warpField"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="warpField"
            scale={displacement}
            xChannelSelector="R"
            yChannelSelector="G"
            result="warped"
          />
          {/* tekstur permukaan fbm -> abu di sekitar 0.5 */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency={texFreq}
            numOctaves={4}
            seed={seed + 41}
            result="texRaw"
          />
          <feColorMatrix in="texRaw" type="saturate" values="0" result="texGray" />
          <feComponentTransfer in="texGray" result="tex">
            <feFuncR type="linear" slope={slope} intercept={intercept} />
            <feFuncG type="linear" slope={slope} intercept={intercept} />
            <feFuncB type="linear" slope={slope} intercept={intercept} />
            <feFuncA type="linear" slope={0} intercept={1} />
          </feComponentTransfer>
          {/* tekstur hanya di dalam alpha bentuk (warped) */}
          <feComposite in="tex" in2="warped" operator="in" result="texClipped" />
          <feBlend in="texClipped" in2="warped" mode="overlay" />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </>
  );
};

/* ------------------------------------------------------------ BrushField */

export type BrushFieldProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** palet sapuan; tiap sapuan memilih + menggeser terang/gelap acak seed */
  colors: string[];
  count?: number;
  /** arah dasar sapuan (derajat layar: 0 = ke kanan, 90 = ke bawah) */
  angleDeg?: number;
  /** seberapa kuat medan fbm membelokkan arah (derajat) */
  flow?: number;
  lenMin?: number;
  lenMax?: number;
  widthMin?: number;
  widthMax?: number;
  opacity?: number;
  seed?: number;
  blend?: 'normal' | 'screen' | 'multiply' | 'overlay' | 'soft-light';
  /** kepadatan mengikuti fbm (gumpalan cat, bukan taburan rata) */
  clump?: boolean;
  /** frame untuk sapuan hidup (air/daun bergeser halus); abaikan = statis */
  frame?: number;
  driftX?: number; // px/detik geser pola (air mengalir)
  driftY?: number;
};

/** Satu sapuan runcing: spine melengkung, lebar profil sin (runcing 2 ujung). */
const strokePath = (
  cx: number,
  cy: number,
  angleRad: number,
  len: number,
  wid: number,
  bend: number,
): string => {
  const dx = Math.cos(angleRad);
  const dy = Math.sin(angleRad);
  const px = -dy;
  const py = dx;
  const segs = 5;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const along = (t - 0.5) * len;
    const curve = Math.sin(t * Math.PI) * bend;
    const halfW = Math.sin(Math.min(1, t * 1.06) * Math.PI) * wid * 0.5 + 0.4;
    const sx = cx + dx * along + px * curve;
    const sy = cy + dy * along + py * curve;
    left.push(`${(sx + px * halfW).toFixed(1)},${(sy + py * halfW).toFixed(1)}`);
    right.unshift(`${(sx - px * halfW).toFixed(1)},${(sy - py * halfW).toFixed(1)}`);
  }
  return `M${left.join(' L')} L${right.join(' L')} Z`;
};

export const BrushField: React.FC<BrushFieldProps> = ({
  x,
  y,
  w,
  h,
  colors,
  count = 420,
  angleDeg = 0,
  flow = 26,
  lenMin = 42,
  lenMax = 150,
  widthMin = 7,
  widthMax = 20,
  opacity = 0.5,
  seed = 3,
  blend = 'normal',
  clump = true,
  frame,
  driftX = 0,
  driftY = 0,
}) => {
  const rand = seededRand(seed * 7919 + 13);
  const t = (frame ?? 0) / 30;
  const strokes: React.ReactNode[] = [];
  let placed = 0;
  let guard = 0;
  while (placed < count && guard < count * 6) {
    guard++;
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    // gumpalan: terima titik lebih sering di area fbm tinggi
    if (clump && rand() > 0.25 + fbm2(seed + 5, sx / 260, sy / 260, 3) * 0.95) continue;
    const flowAngle =
      ((angleDeg + (fbm2(seed + 9, sx / 340, sy / 340, 3) - 0.5) * 2 * flow) * Math.PI) / 180;
    const len = lenMin + rand() * (lenMax - lenMin);
    const wid = widthMin + rand() * (widthMax - widthMin);
    const base = colors[Math.floor(rand() * colors.length)];
    const tone = (rand() - 0.5) * 0.52;
    const fill = shade(base, tone);
    const bend = (rand() - 0.5) * len * 0.16;
    const op = opacity * (0.45 + rand() * 0.75);
    // drift pola: posisi digeser lalu di-wrap di dalam kotak (air mengalir)
    let px2 = sx + driftX * t;
    let py2 = sy + driftY * t;
    px2 = x + (((px2 - x) % w) + w) % w;
    py2 = y + (((py2 - y) % h) + h) % h;
    strokes.push(
      <path
        key={placed}
        d={strokePath(px2, py2, flowAngle, len, wid, bend)}
        fill={fill}
        opacity={clamp01(op)}
      />,
    );
    placed++;
  }
  return <g style={blend === 'normal' ? undefined : {mixBlendMode: blend}}>{strokes}</g>;
};

/* ----------------------------------------------------------- MeshGradient */

/**
 * Gradien mesh prosedural: alas linear + blob radial berlapis (screen/
 * multiply) sehingga tidak ada bidang satu warna besar.
 */
export const MeshGradient: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  stops: {offset: number; color: string}[]; // alas vertikal 0..1
  blobs?: {cx: number; cy: number; r: number; color: string; opacity: number; blend?: 'screen' | 'multiply' | 'overlay'}[];
  seed?: number;
}> = ({x = 0, y = 0, w = 1080, h = 1920, stops, blobs = [], seed = 1}) => {
  const gid = useSvgId('mesh');
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.25" y2="1">
          {stops.map((s, i) => (
            <stop key={i} offset={`${s.offset * 100}%`} stopColor={s.color} />
          ))}
        </linearGradient>
        {blobs.map((b, i) => (
          <radialGradient key={i} id={`${gid}b${i}`}>
            <stop offset="0%" stopColor={b.color} stopOpacity={b.opacity} />
            <stop offset="55%" stopColor={b.color} stopOpacity={b.opacity * 0.42} />
            <stop offset="100%" stopColor={b.color} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${gid})`} />
      {blobs.map((b, i) => (
        <ellipse
          key={i}
          cx={b.cx}
          cy={b.cy}
          rx={b.r * (1 + (hash01(seed, i) - 0.5) * 0.5)}
          ry={b.r * 0.72}
          fill={`url(#${gid}b${i})`}
          style={{mixBlendMode: b.blend ?? 'screen'}}
        />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------ PaperOverlay */

/**
 * Grain kertas/kanvas + blotch cat sekujur frame.
 * Dua skala: blotch fbm besar (overlay, cat tidak rata — membunuh area
 * rata skala besar) + grain halus (overlay, serat kertas).
 * animated: seed grain berganti tiap frame (grain film hidup).
 * CATATAN KEJUJURAN METRIK: grain menaikkan Laplacian & menurunkan area
 * rata secara mekanis; kekuatan default dijaga di level yang terlihat
 * sebagai tekstur lukisan, bukan noise untuk mengejar angka. Laporkan
 * metrik dengan grain menyala (seperti penonton melihatnya) DAN matikan
 * grain saat menguji apakah detail lukisannya sendiri cukup.
 */
export const PaperOverlay: React.FC<{
  frame?: number;
  grainOpacity?: number;
  blotchOpacity?: number;
  animated?: boolean;
  seed?: number;
}> = ({frame: frameProp, grainOpacity = 0.1, blotchOpacity = 0.16, animated = true, seed = 5}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('paper');
  const grainSeed = animated ? (seed * 101 + frame) % 9973 : seed;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      <defs>
        <filter id={`${gid}blotch`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.0038 0.0052"
            numOctaves={4}
            seed={seed + 77}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={2.2} intercept={-0.6} />
            <feFuncG type="linear" slope={2.2} intercept={-0.6} />
            <feFuncB type="linear" slope={2.2} intercept={-0.6} />
            <feFuncA type="linear" slope={0} intercept={1} />
          </feComponentTransfer>
        </filter>
        <filter id={`${gid}grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.62"
            numOctaves={2}
            seed={grainSeed}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={2.8} intercept={-0.9} />
            <feFuncG type="linear" slope={2.8} intercept={-0.9} />
            <feFuncB type="linear" slope={2.8} intercept={-0.9} />
            <feFuncA type="linear" slope={0} intercept={1} />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect
        width={1080}
        height={1920}
        filter={`url(#${gid}blotch)`}
        opacity={blotchOpacity}
        style={{mixBlendMode: 'overlay'}}
      />
      <rect
        width={1080}
        height={1920}
        filter={`url(#${gid}grain)`}
        opacity={grainOpacity}
        style={{mixBlendMode: 'overlay'}}
      />
    </svg>
  );
};

/** Campur warna ke langit (atmospheric perspective) — re-export praktis. */
export const atmo = (color: string, sky: string, factor: number): string =>
  mixColor(color, sky, clamp01(factor));

export {withAlpha};
