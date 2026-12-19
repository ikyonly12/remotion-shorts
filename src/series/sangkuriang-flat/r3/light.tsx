/**
 * light.tsx — Sistem cahaya + atmosfer + fisika ronde 3 (PROMPT-RONDE3 §3).
 *
 * Pola frame: SEMUA komponen menerima prop `frame?` eksplisit; bila tidak
 * diberikan, memakai useCurrentFrame(). Fungsi murni (flickerAt, parabolaAt,
 * windSwayAt, ...) menerima frame sebagai argumen. Semua deterministik:
 * noise ber-seed tetap, NOL Math.random.
 *
 * Konvensi arah key: `angleDeg` = arah DATANGNYA cahaya di bidang layar,
 * 0 = sumber di kanan, 90 = sumber di atas, 180 = sumber di kiri,
 * 270 = sumber di bawah. Bayangan jatuh ke arah berlawanan.
 * `elevation` 0..1: 0 = sumber di horizon (bayangan sangat panjang),
 * 1 = sumber tepat di atas (bayangan pendek di bawah objek).
 */
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import {palette} from '../design/palette';
import {seededRand} from '../design/util';

/* ------------------------------------------------------------------ tipe */

export type Wind = {dir: -1 | 1; strength: number}; // strength 0..1

export type PracticalKind = 'obor' | 'api' | 'lampu' | 'bulan' | 'matahari' | 'jendela';

export type Practical = {
  x: number;
  y: number;
  kind: PracticalKind;
  color: string;
  intensity: number; // 0..1 (boleh >1 untuk sumber sangat terang)
  radius: number; // jangkauan glow/tint dalam px
  seed?: number;
};

export type ShotLight = {
  key: {angleDeg: number; elevation: number; color: string; intensity: number};
  fill: {color: string; intensity: number};
  rim: {color: string; intensity: number};
  practicals: Practical[];
  wind: Wind;
  skyColor: string; // warna langit acuan atmospheric perspective
  ambient: number; // 0..1 terang lingkungan dasar
  grade?: {color: string; opacity: number}; // grading per adegan
};

export type Rect = {x: number; y: number; w: number; h: number};

/* ------------------------------------------------------- warna + noise */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const rgbToHex = (r: number, g: number, b: number): string =>
  '#' + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');

export const mixColor = (a: string, b: string, t: number): string => {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const k = clamp01(t);
  return rgbToHex(lerp(ca[0], cb[0], k), lerp(ca[1], cb[1], k), lerp(ca[2], cb[2], k));
};

/**
 * Atmospheric perspective (§3.4): warna layer dicampur ke warna langit.
 * factor: layer terjauh 0.6–0.7, tengah 0.3–0.45, subjek 0–0.1.
 */
export const mixAtmosphere = (color: string, skyColor: string, factor: number): string =>
  mixColor(color, skyColor, clamp01(factor));

export const withAlpha = (hex: string, alpha: number): string => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp01(alpha)})`;
};

/** Gelapkan/terangkan warna: amount -1..1. */
export const shade = (hex: string, amount: number): string =>
  amount >= 0 ? mixColor(hex, '#FFFFFF', amount) : mixColor(hex, '#000000', -amount);

/** Hash integer deterministik -> 0..1. */
export const hash01 = (seed: number, i: number): number => {
  let h = (seed * 374761393 + i * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Value-noise 1D halus, deterministik. x dalam satuan bebas. */
export const noise1 = (seed: number, x: number): number => {
  const xi = Math.floor(x);
  const xf = x - xi;
  const u = xf * xf * (3 - 2 * xf);
  return lerp(hash01(seed, xi), hash01(seed, xi + 1), u);
};

/** Noise 2 oktaf, hasil -1..1. */
export const noiseSigned = (seed: number, x: number): number =>
  (noise1(seed, x) * 0.7 + noise1(seed + 101, x * 2.7) * 0.3) * 2 - 1;

/* ------------------------------------------------------------- flicker */

/**
 * Flicker api/obor (§3.3): noise intensitas ±8–15% pada 6–12 Hz.
 * Mengembalikan pengali intensitas ~0.85..1.15 dan goyangan posisi glow.
 */
export const flickerAt = (
  frame: number,
  seed = 7,
  fps = 30,
): {intensity: number; dx: number; dy: number} => {
  const t = frame / fps;
  const n = noiseSigned(seed, t * 8.5); // komponen utama ~8,5 Hz
  const n2 = noiseSigned(seed + 55, t * 11.3);
  const amp = 0.08 + 0.07 * (0.5 + 0.5 * noiseSigned(seed + 9, t * 0.9)); // 8..15%
  return {
    intensity: 1 + (n * 0.75 + n2 * 0.25) * amp,
    dx: noiseSigned(seed + 21, t * 6.2) * 5,
    dy: noiseSigned(seed + 33, t * 7.1) * 4 - Math.abs(n) * 3,
  };
};

/* --------------------------------------------------------------- angin */

/**
 * Angin global per shot (§3.6): satu arah+keuatan dipakai rumput, daun,
 * kain, rambut, asap, kabut, partikel. `windSwayAt` murni & deterministik;
 * semua pemakai dengan seed sama bergerak sinkron (gust yang sama).
 */
export const windGustAt = (frame: number, wind: Wind, fps = 30): number => {
  const t = frame / fps;
  // gust lambat 0,15..1 — angin tidak pernah benar-benar mati bila strength>0
  return wind.strength * (0.35 + 0.65 * noise1(4242, t * 0.45));
};

export const windSwayAt = (
  frame: number,
  seed: number,
  wind: Wind,
  amplitudePx = 10,
  fps = 30,
): {dx: number; dy: number; gust: number; bend: number} => {
  const t = frame / fps;
  const gust = windGustAt(frame, wind, fps);
  const local = noiseSigned(seed, t * 1.6);
  const dx = wind.dir * amplitudePx * gust * (0.75 + 0.45 * local);
  return {
    dx,
    dy: -Math.abs(local) * amplitudePx * 0.18 * gust,
    gust,
    bend: wind.dir * gust * (0.6 + 0.4 * local), // -1..1 untuk rotasi/skew kain & daun
  };
};

/** Hook angin: fase konsisten antar komponen dalam satu shot. */
export const useWindPhase = (
  seed: number,
  wind: Wind,
  frameProp?: number,
  amplitudePx = 10,
): {frame: number; dx: number; dy: number; gust: number; bend: number; phase: number} => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const s = windSwayAt(frame, seed, wind, amplitudePx);
  return {frame, ...s, phase: (frame / 30) * (0.6 + wind.strength)};
};

/* -------------------------------------------------------------- preset */

export type LightPresetName =
  | 'malamBulanObor'
  | 'siangHutan'
  | 'pagiEmas'
  | 'senja'
  | 'soreEmas'
  | 'fajarBuatanMerah'
  | 'pagiAerial';

type PresetBase = Omit<ShotLight, 'practicals'> & {defaultPracticals: Practical[]};

/**
 * Preset per waktu. Malam (§3.5): key biru bulan + practical hangat + rim,
 * rentang nilai lebar (hitam pekat bayangan s.d. highlight sumber) supaya
 * kontras std luma ≥45 tetap tercapai — bukan sekadar menurunkan brightness.
 */
export const LIGHT_PRESETS: Record<LightPresetName, PresetBase> = {
  malamBulanObor: {
    key: {angleDeg: 128, elevation: 0.55, color: '#A9C6E8', intensity: 0.85},
    fill: {color: '#33406B', intensity: 0.32},
    rim: {color: '#CFE2F5', intensity: 0.9},
    wind: {dir: 1, strength: 0.35},
    skyColor: palette.skyNightMid,
    ambient: 0.22,
    grade: {color: '#1E2A52', opacity: 0.16},
    defaultPracticals: [
      {x: 300, y: 980, kind: 'obor', color: '#FFB35C', intensity: 1, radius: 430, seed: 11},
      {x: 820, y: 300, kind: 'bulan', color: palette.moonDisc, intensity: 0.9, radius: 380, seed: 3},
    ],
  },
  siangHutan: {
    key: {angleDeg: 105, elevation: 0.8, color: '#FFF3D0', intensity: 1},
    fill: {color: '#7FA8AE', intensity: 0.5},
    rim: {color: '#FFF8DC', intensity: 0.7},
    wind: {dir: 1, strength: 0.4},
    skyColor: palette.skyDayMid,
    ambient: 0.72,
    grade: {color: '#2F7A8B', opacity: 0.08},
    defaultPracticals: [
      {x: 240, y: 180, kind: 'matahari', color: palette.sunDisc, intensity: 0.9, radius: 520, seed: 5},
    ],
  },
  pagiEmas: {
    key: {angleDeg: 55, elevation: 0.28, color: '#FFD98A', intensity: 1},
    fill: {color: '#8FA8B8', intensity: 0.42},
    rim: {color: '#FFE9B0', intensity: 0.95},
    wind: {dir: -1, strength: 0.3},
    skyColor: '#C9C4A8',
    ambient: 0.55,
    grade: {color: '#E8A33D', opacity: 0.1},
    defaultPracticals: [
      {x: 880, y: 520, kind: 'matahari', color: '#FFE9A8', intensity: 1, radius: 560, seed: 6},
    ],
  },
  senja: {
    key: {angleDeg: 168, elevation: 0.16, color: '#FF9A5C', intensity: 0.95},
    fill: {color: '#55647A', intensity: 0.38},
    rim: {color: '#FFB37C', intensity: 1},
    wind: {dir: 1, strength: 0.45},
    skyColor: palette.skyDuskMid,
    ambient: 0.4,
    grade: {color: '#A85A63', opacity: 0.14},
    defaultPracticals: [
      {x: 150, y: 760, kind: 'matahari', color: palette.sunDusk, intensity: 1, radius: 600, seed: 8},
    ],
  },
  soreEmas: {
    key: {angleDeg: 150, elevation: 0.34, color: '#FFC978', intensity: 1},
    fill: {color: '#7A8CA0', intensity: 0.45},
    rim: {color: '#FFDF9E', intensity: 0.9},
    wind: {dir: 1, strength: 0.38},
    skyColor: '#B8B49A',
    ambient: 0.58,
    grade: {color: '#D98A3D', opacity: 0.1},
    defaultPracticals: [
      {x: 170, y: 560, kind: 'matahari', color: '#FFE2A0', intensity: 0.95, radius: 540, seed: 9},
    ],
  },
  fajarBuatanMerah: {
    key: {angleDeg: 88, elevation: 0.1, color: '#FF5A2E', intensity: 1.15},
    fill: {color: '#443964', intensity: 0.3},
    rim: {color: '#FF8A4D', intensity: 1.1},
    wind: {dir: -1, strength: 0.55},
    skyColor: palette.skyDawnMid,
    ambient: 0.34,
    grade: {color: '#C1342E', opacity: 0.18},
    defaultPracticals: [
      {x: 540, y: 1080, kind: 'matahari', color: '#FF7A33', intensity: 1.2, radius: 760, seed: 13},
    ],
  },
  pagiAerial: {
    key: {angleDeg: 70, elevation: 0.62, color: '#FFEFC4', intensity: 0.95},
    fill: {color: '#9AB4BC', intensity: 0.55},
    rim: {color: '#FFF6D8', intensity: 0.5},
    wind: {dir: 1, strength: 0.5},
    skyColor: '#B9C4B4',
    ambient: 0.68,
    grade: {color: '#7FA8AE', opacity: 0.07},
    defaultPracticals: [],
  },
};

/** Ambil preset; practicals & override per shot menggantikan default. */
export const lightPreset = (
  name: LightPresetName,
  overrides: Partial<ShotLight> = {},
): ShotLight => {
  const base = LIGHT_PRESETS[name];
  const {defaultPracticals, ...rest} = base;
  return {
    ...rest,
    key: {...rest.key, ...(overrides.key ?? {})},
    fill: {...rest.fill, ...(overrides.fill ?? {})},
    rim: {...rest.rim, ...(overrides.rim ?? {})},
    wind: {...rest.wind, ...(overrides.wind ?? {})},
    practicals: overrides.practicals ?? defaultPracticals,
    skyColor: overrides.skyColor ?? rest.skyColor,
    ambient: overrides.ambient ?? rest.ambient,
    grade: overrides.grade ?? rest.grade,
  };
};

/* ------------------------------------------------------------ bayangan */

/**
 * Vektor bayangan jatuh dari ShotLight untuk objek setinggi `height` px.
 * Panjang ∝ 1/tan(elevasi): elevasi rendah = bayangan panjang.
 * dy dikompres (bidang tanah miring ke kamera) agar terbaca di 2D.
 */
export const shadowVector = (
  light: ShotLight,
  height: number,
): {dx: number; dy: number; length: number; angleDeg: number; softness: number} => {
  const rad = (light.key.angleDeg * Math.PI) / 180;
  const elev = clamp01(light.key.elevation);
  const length = height * lerp(2.4, 0.32, Math.pow(elev, 0.8));
  // arah menjauhi sumber: sumber di (cos, -sin) layar -> bayangan (-cos, +sin*kompres)
  const dx = -Math.cos(rad) * length;
  const dy = Math.max(0.06, Math.sin(rad)) * length * 0.3;
  return {
    dx,
    dy,
    length,
    angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
    softness: lerp(14, 4, elev), // tepi makin lembut bila cahaya rendah/jauh
  };
};

const useSvgId = (prefix: string): string => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return `${prefix}${id}`;
};

/**
 * Bayangan kontak (§3.2): elips gelap blur multiply di bawah kaki / objek
 * yang menyentuh tanah. WAJIB untuk semua objek yang menapak.
 * Koordinat dalam ruang SVG induk (komponen ini elemen <svg> anak).
 */
export const ContactShadow: React.FC<{
  x: number;
  y: number;
  rx: number;
  ry?: number;
  opacity?: number;
  color?: string;
  blur?: number;
}> = ({x, y, rx, ry, opacity = 0.55, color = '#140D22', blur = 10}) => {
  const fid = useSvgId('cs');
  const rY = ry ?? rx * 0.24;
  return (
    <g style={{mixBlendMode: 'multiply'}}>
      <defs>
        <filter id={fid} x="-60%" y="-160%" width="220%" height="420%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <radialGradient id={`${fid}g`}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="62%" stopColor={color} stopOpacity={opacity * 0.72} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={rx} ry={rY} fill={`url(#${fid}g)`} filter={`url(#${fid})`} />
    </g>
  );
};

/**
 * Bayangan jatuh (§3.2): proyeksi berlawanan key, panjang dari elevasi,
 * tepi makin lembut & pudar menjauhi objek (3 lapis blur bertingkat).
 * `height` = tinggi objek px, `width` = lebar pangkal bayangan.
 */
export const CastShadow: React.FC<{
  x: number;
  y: number;
  height: number;
  width: number;
  light: ShotLight;
  opacity?: number;
  color?: string;
}> = ({x, y, height, width, light, opacity = 0.42, color = '#17102A'}) => {
  const fid = useSvgId('sh');
  const v = shadowVector(light, height);
  const tipX = x + v.dx;
  const tipY = y + v.dy;
  const half = width / 2;
  const tipHalf = half * 0.55;
  // sumbu tegak lurus arah bayangan untuk lebar pangkal/ujung
  const len = Math.max(1, Math.hypot(v.dx, v.dy));
  const px = (-v.dy / len) * half;
  const py = (v.dx / len) * half * 0.4;
  const tx = (-v.dy / len) * tipHalf;
  const ty = (v.dx / len) * tipHalf * 0.4;
  const poly = (grow: number) =>
    [
      `${x - px * grow},${y - py * grow}`,
      `${x + px * grow},${y + py * grow}`,
      `${tipX + tx * grow},${tipY + ty * grow}`,
      `${tipX - tx * grow},${tipY - ty * grow}`,
    ].join(' ');
  return (
    <g style={{mixBlendMode: 'multiply'}}>
      <defs>
        <linearGradient
          id={`${fid}g`}
          gradientUnits="userSpaceOnUse"
          x1={x}
          y1={y}
          x2={tipX}
          y2={tipY}
        >
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="70%" stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        {[0, 1, 2].map((i) => (
          <filter key={i} id={`${fid}b${i}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={v.softness * (0.35 + i * 0.55)} />
          </filter>
        ))}
      </defs>
      {[2, 1, 0].map((i) => (
        <polygon
          key={i}
          points={poly(1 + i * 0.22)}
          fill={`url(#${fid}g)`}
          opacity={i === 0 ? 1 : 0.4}
          filter={`url(#${fid}b${i})`}
        />
      ))}
    </g>
  );
};

/* ------------------------------------------- practical memengaruhi dunia */

const FLAME_KINDS: PracticalKind[] = ['obor', 'api', 'lampu'];

/**
 * Glow radial practical (§3.3) dengan falloff + flicker + goyang posisi
 * untuk api/obor/lampu; halo berlapis untuk bulan/matahari; tumpahan
 * persegi membulat untuk jendela. Render sebagai overlay layar penuh —
 * letakkan DI ATAS layer yang harus diterangi.
 */
export const PracticalGlow: React.FC<{
  practical: Practical;
  frame?: number;
  width?: number;
  height?: number;
}> = ({practical: p, frame: frameProp, width = 1080, height = 1920}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('pg');
  const isFlame = FLAME_KINDS.includes(p.kind);
  const fl = isFlame ? flickerAt(frame, p.seed ?? 7) : {intensity: 1, dx: 0, dy: 0};
  const cx = p.x + fl.dx;
  const cy = p.y + fl.dy;
  const inten = p.intensity * fl.intensity;
  const r = p.radius * (0.96 + 0.08 * (fl.intensity - 1) * 4);
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
    >
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor="#FFF6DE" stopOpacity={Math.min(0.95, 0.85 * inten)} />
          <stop offset="14%" stopColor={p.color} stopOpacity={0.62 * inten} />
          <stop offset="42%" stopColor={p.color} stopOpacity={0.26 * inten} />
          <stop offset="74%" stopColor={p.color} stopOpacity={0.08 * inten} />
          <stop offset="100%" stopColor={p.color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {p.kind === 'jendela' ? (
        <>
          <rect
            x={cx - r * 0.42}
            y={cy - r * 0.3}
            width={r * 0.84}
            height={r * 0.6}
            rx={r * 0.18}
            fill={`url(#${gid})`}
            opacity={0.9}
          />
          <ellipse cx={cx} cy={cy + r * 0.34} rx={r * 0.75} ry={r * 0.3} fill={`url(#${gid})`} opacity={0.55} />
        </>
      ) : (
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} />
      )}
      {(p.kind === 'bulan' || p.kind === 'matahari') && (
        <g filter={`url(#${gid}ring)`}>
          <defs>
            <filter id={`${gid}ring`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={r * 0.045} />
            </filter>
          </defs>
          <circle cx={cx} cy={cy} r={r * 0.34} fill="none" stroke={withAlpha(p.color, 0.2 * inten)} strokeWidth={r * 0.06} />
          <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke={withAlpha(p.color, 0.08 * inten)} strokeWidth={r * 0.13} />
        </g>
      )}
    </svg>
  );
};

/**
 * Pewarnaan permukaan sekitar practical: inti screen hangat (permukaan
 * menghadap sumber jadi berwarna cahaya) + cincin multiply dingin di tepi
 * jangkauan (kontras nilai melebar). Letakkan di atas set, di bawah glow.
 */
export const PracticalSurfaceTint: React.FC<{
  practical: Practical;
  frame?: number;
  width?: number;
  height?: number;
}> = ({practical: p, frame: frameProp, width = 1080, height = 1920}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('pt');
  const fl = FLAME_KINDS.includes(p.kind) ? flickerAt(frame, p.seed ?? 7) : {intensity: 1, dx: 0, dy: 0};
  const inten = p.intensity * fl.intensity;
  return (
    <>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
      >
        <defs>
          <radialGradient id={`${gid}s`}>
            <stop offset="0%" stopColor={p.color} stopOpacity={0.5 * inten} />
            <stop offset="55%" stopColor={p.color} stopOpacity={0.2 * inten} />
            <stop offset="100%" stopColor={p.color} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={p.x + fl.dx} cy={p.y + fl.dy} r={p.radius * 0.92} fill={`url(#${gid}s)`} />
      </svg>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'multiply'}}
      >
        <defs>
          <radialGradient id={`${gid}m`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="58%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="86%" stopColor="#2A3358" stopOpacity={0.34 * Math.min(1, inten)} />
            <stop offset="100%" stopColor="#2A3358" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={p.x} cy={p.y} r={p.radius * 1.45} fill={`url(#${gid}m)`} />
      </svg>
    </>
  );
};

/** Bara + asap naik dari practical api/obor, miring ikut angin global. */
export const PracticalEmbers: React.FC<{
  practical: Practical;
  wind: Wind;
  frame?: number;
  count?: number;
  width?: number;
  height?: number;
}> = ({practical: p, wind, frame: frameProp, count = 26, width = 1080, height = 1920}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const seed = (p.seed ?? 7) * 131;
  const rand = seededRand(seed);
  const parts = Array.from({length: count}, (_, i) => ({
    phase: rand(),
    speed: 0.5 + rand() * 0.9,
    swaySeed: seed + i * 17,
    size: 1.6 + rand() * 3.4,
    smoke: i % 3 === 0,
  }));
  const t = frame / 30;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      {parts.map((pt, i) => {
        const life = (t * 0.14 * pt.speed + pt.phase) % 1;
        const rise = life * (pt.smoke ? 420 : 300);
        const gust = windGustAt(frame, wind);
        const x =
          p.x +
          wind.dir * gust * rise * 0.55 +
          noiseSigned(pt.swaySeed, t * 1.4 + life * 3) * (10 + life * 34);
        const y = p.y - rise;
        if (pt.smoke) {
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={10 + life * 46}
              fill="#8E93A8"
              opacity={0.16 * (1 - life) * Math.min(1, life * 6)}
              style={{mixBlendMode: 'screen'}}
            />
          );
        }
        const tw = 0.55 + 0.45 * noiseSigned(pt.swaySeed + 3, t * 9);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={pt.size * (1 - life * 0.55)}
            fill={life < 0.4 ? '#FFD98A' : '#FF8A3D'}
            opacity={(1 - life) * tw * Math.min(1, p.intensity)}
            style={{mixBlendMode: 'screen'}}
          />
        );
      })}
    </svg>
  );
};

/** Semua practical shot: tint permukaan + bara/asap (api) + glow. */
export const PracticalsLayer: React.FC<{
  light: ShotLight;
  frame?: number;
  width?: number;
  height?: number;
  embers?: boolean;
}> = ({light, frame, width = 1080, height = 1920, embers = true}) => (
  <>
    {light.practicals.map((p, i) => (
      <PracticalSurfaceTint key={`t${i}`} practical={p} frame={frame} width={width} height={height} />
    ))}
    {embers &&
      light.practicals
        .filter((p) => p.kind === 'obor' || p.kind === 'api')
        .map((p, i) => (
          <PracticalEmbers key={`e${i}`} practical={p} wind={light.wind} frame={frame} width={width} height={height} />
        ))}
    {light.practicals.map((p, i) => (
      <PracticalGlow key={`g${i}`} practical={p} frame={frame} width={width} height={height} />
    ))}
  </>
);

/** Halo bulan/matahari mandiri (bila tidak lewat practical). */
export const CelestialHalo: React.FC<{
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity?: number;
  frame?: number;
}> = ({x, y, radius, color, intensity = 1}) => {
  const gid = useSvgId('halo');
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor="#FFFBEF" stopOpacity={0.9 * intensity} />
          <stop offset="30%" stopColor={color} stopOpacity={0.42 * intensity} />
          <stop offset="70%" stopColor={color} stopOpacity={0.12 * intensity} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={radius} fill={`url(#${gid})`} />
    </g>
  );
};

/* ------------------------------------------------------------------ rim */

/** Info rim untuk worker karakter/lingkungan: warna, sisi, ketebalan. */
export const rimInfo = (
  light: ShotLight,
): {color: string; opacity: number; side: 'left' | 'right'; width: number; dx: number} => {
  const rad = (light.key.angleDeg * Math.PI) / 180;
  const fromRight = Math.cos(rad) >= 0;
  return {
    color: light.rim.color,
    opacity: clamp01(light.rim.intensity),
    side: fromRight ? 'right' : 'left',
    width: 2 + light.rim.intensity * 3.2,
    dx: (fromRight ? 1 : -1) * 2.5,
  };
};

/**
 * Garis rim di sepanjang path siluet (sisi menghadap key): stroke screen
 * ber-blur tipis. Path sama dengan kontur karakter/objek; clip oleh bentuk
 * bila perlu di pemanggil.
 */
export const RimEdge: React.FC<{
  d: string;
  light: ShotLight;
  widthScale?: number;
  opacityScale?: number;
}> = ({d, light, widthScale = 1, opacityScale = 1}) => {
  const fid = useSvgId('rim');
  const rim = rimInfo(light);
  return (
    <g style={{mixBlendMode: 'screen'}} transform={`translate(${rim.dx} 0)`}>
      <defs>
        <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
      </defs>
      <path
        d={d}
        fill="none"
        stroke={rim.color}
        strokeWidth={rim.width * widthScale}
        strokeLinecap="round"
        opacity={rim.opacity * opacityScale}
        filter={`url(#${fid})`}
      />
      <path
        d={d}
        fill="none"
        stroke="#FFF8E8"
        strokeWidth={rim.width * 0.34 * widthScale}
        strokeLinecap="round"
        opacity={rim.opacity * 0.5 * opacityScale}
      />
    </g>
  );
};

/* ------------------------------------------------------------- atmosfer */

/**
 * Kabut berlapis (§3.4): pita-pita elips blur bergerak pelan ikut angin,
 * diletakkan ANTAR layer kedalaman (panggil beberapa kali di kedalaman
 * berbeda) — bukan filter rata satu frame.
 */
export const FogLayer: React.FC<{
  y: number;
  height?: number;
  color?: string;
  opacity?: number;
  wind: Wind;
  frame?: number;
  seed?: number;
  speed?: number;
  width?: number;
}> = ({y, height = 150, color = '#C9CFDD', opacity = 0.32, wind, frame: frameProp, seed = 31, speed = 1, width = 1080}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const fid = useSvgId('fog');
  const rand = seededRand(seed);
  const puffs = Array.from({length: 9}, () => ({
    x0: rand() * (width + 700),
    w: 260 + rand() * 460,
    dy: (rand() - 0.5) * height * 0.7,
    sp: 0.5 + rand(),
    op: 0.5 + rand() * 0.6,
  }));
  const t = frame / 30;
  const drift = wind.dir * (6 + wind.strength * 26) * speed;
  return (
    <svg
      width={width}
      height={1920}
      viewBox={`0 0 ${width} 1920`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      <defs>
        <filter id={fid} x="-40%" y="-120%" width="180%" height="340%">
          <feGaussianBlur stdDeviation={height * 0.22} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>
        {puffs.map((pf, i) => {
          const span = width + 700;
          const x = (((pf.x0 + drift * pf.sp * t) % span) + span) % span - 350;
          const bob = noiseSigned(seed + i * 13, t * 0.22) * height * 0.12;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y + pf.dy + bob}
              rx={pf.w}
              ry={height * 0.34}
              fill={color}
              opacity={opacity * pf.op}
            />
          );
        })}
      </g>
    </svg>
  );
};

/**
 * God ray (§3.4): baji gradien additive opasitas 5–20%, bergoyang perlahan;
 * debu HANYA di dalam berkas. angleDeg = arah berkas menuruni layar
 * (90 = lurus ke bawah, <90 miring ke kanan-bawah... konvensi: vektor
 * (cos, sin) layar). Origin di celah kanopi/awan.
 */
export const GodRays: React.FC<{
  originX: number;
  originY: number;
  angleDeg?: number;
  length?: number;
  spreadDeg?: number;
  count?: number;
  color?: string;
  opacity?: number; // 0.05..0.2
  frame?: number;
  seed?: number;
  dust?: boolean;
  dustCount?: number;
  width?: number;
  height?: number;
}> = ({
  originX,
  originY,
  angleDeg = 72,
  length = 1500,
  spreadDeg = 34,
  count = 5,
  color = '#FFE9B0',
  opacity = 0.14,
  frame: frameProp,
  seed = 17,
  dust = true,
  dustCount = 70,
  width = 1080,
  height = 1920,
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('ray');
  const t = frame / 30;
  const rand = seededRand(seed);
  const beams = Array.from({length: count}, (_, i) => ({
    off: count === 1 ? 0 : (i / (count - 1) - 0.5) * spreadDeg,
    wTop: 26 + rand() * 60,
    wBot: 130 + rand() * 240,
    op: 0.55 + rand() * 0.65,
    swaySeed: seed + i * 29,
  }));
  const dustRand = seededRand(seed * 7 + 1);
  const motes = Array.from({length: dustCount}, () => ({
    beam: Math.floor(dustRand() * count),
    along: dustRand(),
    lateral: dustRand() * 2 - 1,
    size: 1.2 + dustRand() * 2.8,
    driftSeed: Math.floor(dustRand() * 10000),
    fall: 0.008 + dustRand() * 0.02,
  }));
  const beamGeom = (b: (typeof beams)[number]) => {
    const sway = noiseSigned(b.swaySeed, t * 0.16) * 2.4;
    const rad = ((angleDeg + b.off + sway) * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const px = -dy;
    const py = dx;
    return {dx, dy, px, py, breathe: 0.8 + 0.2 * noiseSigned(b.swaySeed + 5, t * 0.3)};
  };
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={1} />
          <stop offset="55%" stopColor={color} stopOpacity={0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <filter id={`${gid}b`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
      </defs>
      {beams.map((b, i) => {
        const g = beamGeom(b);
        const tipX = originX + g.dx * length;
        const tipY = originY + g.dy * length;
        const pts = [
          `${originX - g.px * b.wTop},${originY - g.py * b.wTop}`,
          `${originX + g.px * b.wTop},${originY + g.py * b.wTop}`,
          `${tipX + g.px * b.wBot},${tipY + g.py * b.wBot}`,
          `${tipX - g.px * b.wBot},${tipY - g.py * b.wBot}`,
        ].join(' ');
        return (
          <polygon
            key={i}
            points={pts}
            fill={`url(#${gid})`}
            opacity={Math.min(0.2, opacity) * b.op * g.breathe}
            filter={`url(#${gid}b)`}
          />
        );
      })}
      {dust &&
        motes.map((m, i) => {
          const b = beams[m.beam];
          const g = beamGeom(b);
          const along = (m.along + t * m.fall) % 1;
          const halfW = lerp(b.wTop, b.wBot, along) * 0.92;
          const cx =
            originX + g.dx * length * along + g.px * m.lateral * halfW +
            noiseSigned(m.driftSeed, t * 0.5) * 9;
          const cy =
            originY + g.dy * length * along + g.py * m.lateral * halfW +
            noiseSigned(m.driftSeed + 4, t * 0.42) * 7;
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * noiseSigned(m.driftSeed + 8, t * 1.8));
          return (
            <circle
              key={`d${i}`}
              cx={cx}
              cy={cy}
              r={m.size}
              fill="#FFF3CF"
              opacity={0.75 * tw * (1 - along * 0.55)}
            />
          );
        })}
    </svg>
  );
};

/** Bloom sumber terang: inti putih + halo screen berdenyut sangat halus. */
export const Bloom: React.FC<{
  x: number;
  y: number;
  radius: number;
  color?: string;
  intensity?: number;
  frame?: number;
}> = ({x, y, radius, color = '#FFE9B0', intensity = 1, frame: frameProp}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('bloom');
  const pulse = 1 + noiseSigned(99, (frame / 30) * 1.1) * 0.05;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
    >
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95 * intensity} />
          <stop offset="22%" stopColor={color} stopOpacity={0.55 * intensity} />
          <stop offset="60%" stopColor={color} stopOpacity={0.16 * intensity} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={radius * pulse} fill={`url(#${gid})`} />
    </svg>
  );
};

/** Vignette halus (multiply tepi). */
export const VignetteR3: React.FC<{strength?: number; color?: string}> = ({
  strength = 0.42,
  color = '#120C20',
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      mixBlendMode: 'multiply',
      background: `radial-gradient(ellipse 92% 74% at 50% 46%, rgba(255,255,255,0) 52%, ${withAlpha(
        shade(color, 0.55),
        strength * 0.55,
      )} 82%, ${withAlpha(color, strength)} 100%)`,
    }}
  />
);

/** Grading warna per adegan (overlay warna lembut). */
export const SceneGrade: React.FC<{
  color: string;
  opacity?: number;
  blend?: 'overlay' | 'soft-light' | 'multiply' | 'screen';
}> = ({color, opacity = 0.14, blend = 'overlay'}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: color,
      opacity,
      mixBlendMode: blend,
    }}
  />
);

/**
 * Grain/tekstur kertas beranimasi: feTurbulence dengan seed berganti tiap
 * 2 frame (deterministik dari frame), opacity sangat rendah.
 */
export const GrainR3: React.FC<{frame?: number; opacity?: number; scale?: number}> = ({
  frame: frameProp,
  opacity = 0.07,
  scale = 0.9,
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const seed = Math.floor(frame / 2) % 997;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}
    >
      <filter id="grainR3">
        <feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#grainR3)" />
    </svg>
  );
};

/**
 * Light flash (transisi fajar buatan / magis, §7): progress 0..1,
 * kurva naik cepat turun lambat, inti putih -> warna tepi.
 */
export const LightFlash: React.FC<{
  progress: number;
  x?: number;
  y?: number;
  color?: string;
  maxOpacity?: number;
}> = ({progress, x = 540, y = 1000, color = '#FF7A33', maxOpacity = 0.92}) => {
  const p = clamp01(progress);
  const env = p < 0.28 ? p / 0.28 : 1 - (p - 0.28) / 0.72;
  const gid = useSvgId('flash');
  if (env <= 0.001) return null;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
    >
      <defs>
        <radialGradient id={gid} cx={x / 1080} cy={y / 1920} r={0.85}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={maxOpacity * env} />
          <stop offset="38%" stopColor={mixColor('#FFFFFF', color, 0.55)} stopOpacity={0.75 * maxOpacity * env} />
          <stop offset="72%" stopColor={color} stopOpacity={0.42 * maxOpacity * env} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#${gid})`} />
    </svg>
  );
};

/* --------------------------------------------------------------- fisika */

export type ParabolaPhase = 'angkat' | 'puncak' | 'jatuh' | 'benturan' | 'diam';

/**
 * Lintasan parabola benda terlempar/ditendang (§3.6): posisi + rotasi +
 * fase (angkat/puncak/jatuh/benturan) + squash saat benturan.
 * `apexHeight` px di atas garis lurus from->to.
 */
export const parabolaAt = (opts: {
  frame: number;
  startFrame: number;
  durationFrames: number;
  from: {x: number; y: number};
  to: {x: number; y: number};
  apexHeight: number;
  spinDeg?: number;
  impactFrames?: number;
}): {
  x: number;
  y: number;
  rotation: number;
  phase: ParabolaPhase;
  t: number;
  vy: number;
  squash: number;
} => {
  const {frame, startFrame, durationFrames, from, to, apexHeight} = opts;
  const spin = opts.spinDeg ?? 0;
  const impact = opts.impactFrames ?? 7;
  const raw = (frame - startFrame) / Math.max(1, durationFrames);
  if (raw <= 0)
    return {x: from.x, y: from.y, rotation: 0, phase: 'diam', t: 0, vy: 0, squash: 1};
  if (raw >= 1) {
    const since = frame - (startFrame + durationFrames);
    const k = clamp01(since / impact);
    const squash = since < impact ? 1 - 0.28 * Math.sin(k * Math.PI) * (1 - k) : 1;
    return {
      x: to.x,
      y: to.y,
      rotation: spin,
      phase: since < impact ? 'benturan' : 'diam',
      t: 1,
      vy: 0,
      squash,
    };
  }
  const t = raw;
  const x = lerp(from.x, to.x, t);
  const y = lerp(from.y, to.y, t) - 4 * apexHeight * t * (1 - t);
  const vy = (to.y - from.y) / durationFrames - (4 * apexHeight * (1 - 2 * t)) / durationFrames;
  const phase: ParabolaPhase = t < 0.38 ? 'angkat' : t <= 0.62 ? 'puncak' : 'jatuh';
  return {x, y, rotation: spin * t, phase, t, vy, squash: 1};
};

/** Proyektil fisik: kecepatan awal px/dtk + gravitasi px/dtk². */
export const projectileAt = (opts: {
  frame: number;
  startFrame: number;
  origin: {x: number; y: number};
  velocity: {x: number; y: number};
  gravity?: number;
  fps?: number;
}): {x: number; y: number; vx: number; vy: number; t: number} => {
  const fps = opts.fps ?? 30;
  const g = opts.gravity ?? 2400;
  const t = Math.max(0, (opts.frame - opts.startFrame) / fps);
  return {
    x: opts.origin.x + opts.velocity.x * t,
    y: opts.origin.y + opts.velocity.y * t + 0.5 * g * t * t,
    vx: opts.velocity.x,
    vy: opts.velocity.y + g * t,
    t,
  };
};

/** Riak air melingkar (elips perspektif) + gelombang benturan. */
export const WaterRipple: React.FC<{
  x: number;
  y: number;
  frame?: number;
  startFrame?: number;
  maxRadius?: number;
  durationFrames?: number;
  color?: string;
  rings?: number;
  repeat?: boolean;
}> = ({
  x,
  y,
  frame: frameProp,
  startFrame = 0,
  maxRadius = 190,
  durationFrames = 70,
  color = '#DFF2F2',
  rings = 3,
  repeat = true,
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const local = frame - startFrame;
  if (local < 0) return null;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      {Array.from({length: rings}, (_, i) => {
        const raw = local / durationFrames - i * 0.16;
        const t = repeat ? ((raw % 1) + 1) % 1 : raw;
        if (t < 0 || t > 1) return null;
        const ease = 1 - Math.pow(1 - t, 2);
        const r = 8 + ease * maxRadius;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={r}
            ry={r * 0.3}
            fill="none"
            stroke={color}
            strokeWidth={3.2 * (1 - t) + 0.8}
            opacity={0.65 * (1 - t)}
          />
        );
      })}
    </g>
  );
};

/** Percikan air saat benturan: tetes parabola + buih di titik jatuh. */
export const Splash: React.FC<{
  x: number;
  y: number;
  frame?: number;
  startFrame?: number;
  count?: number;
  power?: number;
  seed?: number;
  wind?: Wind;
  color?: string;
}> = ({
  x,
  y,
  frame: frameProp,
  startFrame = 0,
  count = 42,
  power = 1,
  seed = 23,
  wind = {dir: 1, strength: 0.3},
  color = '#EAF6F6',
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const rand = seededRand(seed);
  const drops = Array.from({length: count}, () => ({
    vx: (rand() * 2 - 1) * 340 * power,
    vy: -(260 + rand() * 560) * power,
    size: 2 + rand() * 5.5,
    delay: rand() * 5,
  }));
  return (
    <g style={{mixBlendMode: 'screen'}}>
      {drops.map((d, i) => {
        const pos = projectileAt({
          frame,
          startFrame: startFrame + d.delay,
          origin: {x, y},
          velocity: {x: d.vx + wind.dir * wind.strength * 90, y: d.vy},
          gravity: 2600,
        });
        if (pos.t <= 0 || pos.y > y + 14) return null;
        const stretch = 1 + Math.min(1.6, Math.abs(pos.vy) / 700);
        return (
          <ellipse
            key={i}
            cx={pos.x}
            cy={pos.y}
            rx={d.size * 0.62}
            ry={d.size * stretch}
            fill={color}
            opacity={0.88}
          />
        );
      })}
      <WaterRipple
        x={x}
        y={y + 4}
        frame={frame}
        startFrame={startFrame}
        maxRadius={230 * power}
        durationFrames={64}
        repeat={false}
        color={color}
      />
    </g>
  );
};
