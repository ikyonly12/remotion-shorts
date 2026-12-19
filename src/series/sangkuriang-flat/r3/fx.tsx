/**
 * fx.tsx — Partikel ronde 3 (PROMPT-RONDE3 §5), diturunkan dari naskah +
 * riset lokasi Sangkuriang (hutan/hulu Citarum, kampung, bendungan):
 * kunang-kunang, debu berkas, serbuk sari, daun gugur, kelopak, bara,
 * asap, kabut tanah, percikan/buih, serangga, burung latar, magis jin.
 *
 * Aturan: 3 kedalaman (depan besar blur sedikit & sedikit, tengah sedang,
 * belakang kecil & banyak) ikut parallax; gerak angin global + gravitasi;
 * seed tetap deterministik (NOL Math.random); zona hindar subtitle
 * y1180–1450 + avoidRects wajah — partikel didorong keluar / dipudarkan.
 * Pola frame sama dengan light.tsx: prop `frame?` atau useCurrentFrame().
 */
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import {seededRand} from '../design/util';
import {
  clamp01,
  hash01,
  lerp,
  noiseSigned,
  windGustAt,
  type Rect,
  type Wind,
} from './light';

export type ParticleKind =
  | 'kunang'
  | 'debuBerkas'
  | 'serbukSari'
  | 'daunGugur'
  | 'kelopak'
  | 'bara'
  | 'asap'
  | 'kabutTanah'
  | 'percikan'
  | 'serangga'
  | 'burung'
  | 'magis';

export type ParticleDepth = 'depan' | 'tengah' | 'belakang' | 'semua';

export const SUBTITLE_RECT: Rect = {x: 90, y: 1180, w: 900, h: 270};

const KIND_SEED: Record<ParticleKind, number> = {
  kunang: 101,
  debuBerkas: 211,
  serbukSari: 307,
  daunGugur: 401,
  kelopak: 503,
  bara: 601,
  asap: 701,
  kabutTanah: 809,
  percikan: 907,
  serangga: 1009,
  burung: 1103,
  magis: 1201,
};

const KIND_COLOR: Record<ParticleKind, string> = {
  kunang: '#D8F79A',
  debuBerkas: '#FFF3CF',
  serbukSari: '#F5E3A0',
  daunGugur: '#7A8A4A',
  kelopak: '#F2C4C8',
  bara: '#FF9A3D',
  asap: '#9AA0B4',
  kabutTanah: '#C9CFDD',
  percikan: '#EAF6F6',
  serangga: '#2B2440',
  burung: '#2E2A44',
  magis: '#BFE8D8',
};

/** Skala/blur/jumlah relatif per kedalaman (§5). */
export const DEPTH_PROFILE = {
  belakang: {scale: 0.45, blur: 0, countShare: 0.55, opacity: 0.65, parallax: 0.45},
  tengah: {scale: 1, blur: 0.6, countShare: 0.3, opacity: 0.9, parallax: 1},
  depan: {scale: 2.1, blur: 2.6, countShare: 0.15, opacity: 0.8, parallax: 1.7},
} as const;

type DepthKey = keyof typeof DEPTH_PROFILE;

export type ParticlesProps = {
  kind: ParticleKind;
  count?: number;
  frame?: number;
  wind?: Wind;
  seed?: number;
  /** Area sebaran (default seluruh kanvas). Untuk bara/asap/percikan:
   *  area = kotak asal di sekitar sumber (x,y = titik sumber). */
  area?: Rect;
  depth?: ParticleDepth;
  color?: string;
  opacity?: number;
  /** Geseran parallax kamera (px) — dikali faktor kedalaman tiap lapis. */
  parallaxX?: number;
  parallaxY?: number;
  /** Rect wajah/objek penting yang harus dihindari. */
  avoidRects?: Rect[];
  respectSubtitleZone?: boolean;
  width?: number;
  height?: number;
};

const pushOutOfRects = (
  x: number,
  y: number,
  rects: Rect[],
): {x: number; y: number; faded: number} => {
  let faded = 1;
  for (const r of rects) {
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) {
      const dTop = y - r.y;
      const dBottom = r.y + r.h - y;
      const dLeft = x - r.x;
      const dRight = r.x + r.w - x;
      const m = Math.min(dTop, dBottom, dLeft, dRight);
      if (m === dTop) y = r.y - 14;
      else if (m === dBottom) y = r.y + r.h + 14;
      else if (m === dLeft) x = r.x - 14;
      else x = r.x + r.w + 14;
      faded = Math.min(faded, 0.35); // tetap dipudarkan agar tidak mencuri perhatian
    }
  }
  return {x, y, faded};
};

type P = {
  u: number;
  v: number;
  phase: number;
  speed: number;
  size: number;
  seed: number;
  hueJitter: number;
};

const makeParticles = (count: number, seed: number): P[] => {
  const rand = seededRand(seed);
  return Array.from({length: count}, (_, i) => ({
    u: rand(),
    v: rand(),
    phase: rand(),
    speed: 0.6 + rand() * 0.9,
    size: 0.7 + rand() * 0.7,
    seed: seed + i * 37,
    hueJitter: rand(),
  }));
};

/** Posisi+rotasi+opacity satu partikel pada waktu t (detik), murni. */
const particleState = (
  kind: ParticleKind,
  p: P,
  t: number,
  area: Rect,
  wind: Wind,
  gust: number,
): {x: number; y: number; rot: number; alpha: number; sizeMul: number} => {
  const W = area.w;
  const H = area.h;
  const driftX = wind.dir * gust * 46;
  const wrapX = (x: number) => area.x + ((((x - area.x) % W) + W) % W);
  switch (kind) {
    case 'kunang': {
      const x = area.x + p.u * W + noiseSigned(p.seed, t * 0.32 * p.speed) * 90 + driftX * 0.25 * Math.sin(t * 0.4 + p.phase * 6.28);
      const y = area.y + p.v * H + noiseSigned(p.seed + 7, t * 0.27 * p.speed) * 64;
      const blink = Math.pow(0.5 + 0.5 * Math.sin(t * (1.4 + p.speed) + p.phase * 40), 3);
      return {x, y, rot: 0, alpha: 0.12 + 0.88 * blink, sizeMul: 1};
    }
    case 'debuBerkas':
    case 'serbukSari': {
      const fall = kind === 'debuBerkas' ? 7 : 13;
      const x = wrapX(area.x + p.u * W + t * driftX * p.speed + noiseSigned(p.seed, t * 0.5) * 22);
      const y = area.y + (((p.v * H + t * fall * p.speed) % H) + H) % H + Math.sin(t * 0.9 + p.phase * 6.28) * 12;
      const tw = 0.5 + 0.5 * noiseSigned(p.seed + 3, t * 1.6);
      return {x, y, rot: 0, alpha: 0.35 + 0.65 * tw, sizeMul: 1};
    }
    case 'daunGugur':
    case 'kelopak': {
      const fallSpeed = (kind === 'daunGugur' ? 52 : 38) * p.speed;
      const cycle = H + 160;
      const yy = (((p.v * cycle + t * fallSpeed) % cycle) + cycle) % cycle - 80;
      const swayAmp = kind === 'daunGugur' ? 58 : 74;
      const x =
        area.x + p.u * W +
        Math.sin(t * (1.1 + p.speed * 0.5) + p.phase * 6.28) * swayAmp +
        wind.dir * gust * yy * 0.16;
      const rot = Math.sin(t * 1.7 * p.speed + p.phase * 6.28) * 68 + wind.dir * gust * 24;
      return {x, y: area.y + yy, rot, alpha: 0.95, sizeMul: 1};
    }
    case 'bara': {
      const life = (t * 0.16 * p.speed + p.phase) % 1;
      const rise = life * 340;
      const x = area.x + (p.u - 0.5) * Math.min(W, 120) + wind.dir * gust * rise * 0.6 +
        noiseSigned(p.seed, t * 1.5 + life * 3) * (8 + life * 30);
      const y = area.y - rise;
      const tw = 0.55 + 0.45 * noiseSigned(p.seed + 5, t * 9);
      return {x, y, rot: 0, alpha: (1 - life) * tw, sizeMul: 1 - life * 0.5};
    }
    case 'asap': {
      const life = (t * 0.075 * p.speed + p.phase) % 1;
      const rise = life * 560;
      const x = area.x + (p.u - 0.5) * Math.min(W, 90) + wind.dir * gust * rise * 0.72 +
        noiseSigned(p.seed, t * 0.4 + life * 2.4) * (12 + life * 58);
      const y = area.y - rise;
      return {
        x,
        y,
        rot: wind.dir * life * 40,
        alpha: 0.34 * (1 - life) * Math.min(1, life * 5),
        sizeMul: 0.5 + life * 2.6,
      };
    }
    case 'kabutTanah': {
      const x = wrapX(area.x + p.u * W + t * wind.dir * (10 + gust * 34) * p.speed);
      const y = area.y + p.v * H + noiseSigned(p.seed, t * 0.18) * 16;
      return {x, y, rot: 0, alpha: 0.5, sizeMul: 1};
    }
    case 'percikan': {
      const life = (t * 0.55 * p.speed + p.phase) % 1;
      const vx = (p.u - 0.5) * 520 + wind.dir * gust * 70;
      const vy0 = -(240 + p.v * 520);
      const tt = life * 0.85;
      const x = area.x + vx * tt;
      const y = area.y + vy0 * tt + 0.5 * 2400 * tt * tt;
      return {x, y, rot: 0, alpha: y > area.y + 16 ? 0 : 0.9 * (1 - life * 0.4), sizeMul: 1};
    }
    case 'serangga': {
      const cx = area.x + p.u * W;
      const cy = area.y + p.v * H;
      const x = cx + Math.sin(t * (2.2 + p.speed) + p.phase * 6.28) * 44 + noiseSigned(p.seed, t * 3.1) * 16;
      const y = cy + Math.cos(t * (2.9 + p.speed * 0.7) + p.phase * 9.4) * 30 + noiseSigned(p.seed + 9, t * 3.7) * 12;
      return {x, y, rot: Math.sin(t * 6 + p.phase * 20) * 24, alpha: 0.85, sizeMul: 1};
    }
    case 'burung': {
      const span = W + 420;
      const dir = p.u > 0.5 ? 1 : -1;
      const travel = (((p.phase * span + t * 95 * p.speed) % span) + span) % span;
      const x = dir > 0 ? area.x - 210 + travel : area.x + W + 210 - travel;
      const y = area.y + p.v * H + Math.sin(t * 1.3 + p.phase * 6.28) * 26;
      return {x, y, rot: dir > 0 ? 0 : 180, alpha: 0.8, sizeMul: 1};
    }
    case 'magis': {
      const ang = t * (0.5 + p.speed * 0.45) * (p.u > 0.5 ? 1 : -1) + p.phase * 6.28;
      const rad = 60 + p.v * Math.min(W, H) * 0.42;
      const cx = area.x + W / 2;
      const cy = area.y + H / 2;
      const x = cx + Math.cos(ang) * rad + noiseSigned(p.seed, t * 0.8) * 18;
      const y = cy + Math.sin(ang) * rad * 0.72 - ((t * 14 * p.speed + p.phase * 120) % 120) + 60;
      const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 2.6 + p.phase * 30), 2);
      return {x, y, rot: t * 40 * p.speed, alpha: 0.25 + 0.75 * tw, sizeMul: 0.8 + 0.5 * tw};
    }
  }
};

const BASE_SIZE: Record<ParticleKind, number> = {
  kunang: 5.2,
  debuBerkas: 3.1,
  serbukSari: 3.6,
  daunGugur: 17,
  kelopak: 13,
  bara: 4.4,
  asap: 34,
  kabutTanah: 150,
  percikan: 4.6,
  serangga: 5.5,
  burung: 26,
  magis: 6.4,
};

const renderParticle = (
  kind: ParticleKind,
  x: number,
  y: number,
  rot: number,
  size: number,
  color: string,
  alpha: number,
  t: number,
  phase: number,
  key: number,
): React.ReactNode => {
  const screenKinds: ParticleKind[] = ['kunang', 'debuBerkas', 'bara', 'percikan', 'magis'];
  const blend = screenKinds.includes(kind) ? ('screen' as const) : undefined;
  switch (kind) {
    case 'kunang':
      return (
        <g key={key} style={{mixBlendMode: blend}}>
          <circle cx={x} cy={y} r={size * 2.6} fill={color} opacity={alpha * 0.22} />
          <circle cx={x} cy={y} r={size * 0.62} fill="#FFFBD8" opacity={alpha} />
        </g>
      );
    case 'daunGugur':
    case 'kelopak': {
      const s = size;
      const d =
        kind === 'daunGugur'
          ? `M0 ${-s} C ${s * 0.72} ${-s * 0.4}, ${s * 0.62} ${s * 0.55}, 0 ${s} C ${-s * 0.62} ${s * 0.55}, ${-s * 0.72} ${-s * 0.4}, 0 ${-s} Z`
          : `M0 ${-s * 0.8} C ${s * 0.85} ${-s * 0.25}, ${s * 0.55} ${s * 0.8}, 0 ${s * 0.72} C ${-s * 0.55} ${s * 0.8}, ${-s * 0.85} ${-s * 0.25}, 0 ${-s * 0.8} Z`;
      return (
        <g key={key} transform={`translate(${x} ${y}) rotate(${rot}) scale(${1} ${0.55 + 0.45 * Math.abs(Math.sin(t * 2.1 + phase * 6.28))})`} opacity={alpha}>
          <path d={d} fill={color} />
          <path d={`M0 ${-s * 0.92} L0 ${s * 0.92}`} stroke="rgba(20,16,32,0.35)" strokeWidth={1.4} />
        </g>
      );
    }
    case 'asap':
    case 'kabutTanah':
      return (
        <ellipse
          key={key}
          cx={x}
          cy={y}
          rx={size * (kind === 'kabutTanah' ? 1.9 : 1)}
          ry={size * (kind === 'kabutTanah' ? 0.32 : 0.82)}
          fill={color}
          opacity={alpha}
          transform={`rotate(${rot} ${x} ${y})`}
        />
      );
    case 'serangga': {
      const flap = Math.sin(t * 34 + phase * 40) * 0.7;
      return (
        <g key={key} transform={`translate(${x} ${y}) rotate(${rot})`} opacity={alpha}>
          <ellipse cx={0} cy={0} rx={size * 0.42} ry={size * 0.72} fill={color} />
          <ellipse cx={-size * 0.72} cy={-size * 0.2} rx={size * 0.78} ry={size * 0.3} fill="#E8ECF2" opacity={0.5} transform={`rotate(${-24 + flap * 30})`} />
          <ellipse cx={size * 0.72} cy={-size * 0.2} rx={size * 0.78} ry={size * 0.3} fill="#E8ECF2" opacity={0.5} transform={`rotate(${24 - flap * 30})`} />
        </g>
      );
    }
    case 'burung': {
      const flap = Math.sin(t * 7.5 + phase * 30);
      const s = size;
      const wingY = -s * 0.34 - flap * s * 0.42;
      return (
        <path
          key={key}
          d={`M ${-s} ${wingY} Q ${-s * 0.42} ${-s * 0.06}, 0 0 Q ${s * 0.42} ${-s * 0.06}, ${s} ${wingY}`}
          fill="none"
          stroke={color}
          strokeWidth={Math.max(2, s * 0.13)}
          strokeLinecap="round"
          opacity={alpha}
          transform={`translate(${x} ${y}) scale(${rot === 180 ? -1 : 1} 1)`}
        />
      );
    }
    case 'magis': {
      const s = size;
      return (
        <g key={key} style={{mixBlendMode: blend}} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <circle r={s * 1.9} fill={color} opacity={alpha * 0.2} />
          <path
            d={`M0 ${-s} L ${s * 0.24} ${-s * 0.24} L ${s} 0 L ${s * 0.24} ${s * 0.24} L0 ${s} L ${-s * 0.24} ${s * 0.24} L ${-s} 0 L ${-s * 0.24} ${-s * 0.24} Z`}
            fill="#F4FFF6"
            opacity={alpha}
          />
        </g>
      );
    }
    case 'bara':
      return (
        <g key={key} style={{mixBlendMode: blend}}>
          <circle cx={x} cy={y} r={size * 1.7} fill={color} opacity={alpha * 0.3} />
          <circle cx={x} cy={y} r={size * 0.6} fill="#FFE2A0" opacity={alpha} />
        </g>
      );
    default:
      return (
        <circle
          key={key}
          cx={x}
          cy={y}
          r={size * 0.55}
          fill={color}
          opacity={alpha}
          style={blend ? {mixBlendMode: blend} : undefined}
        />
      );
  }
};

/**
 * Komponen partikel generik. depth 'semua' (default) membagi count ke
 * belakang/tengah/depan sesuai DEPTH_PROFILE dan menggeser parallax.
 */
export const Particles: React.FC<ParticlesProps> = ({
  kind,
  count = 60,
  frame: frameProp,
  wind = {dir: 1, strength: 0.4},
  seed,
  area = {x: 0, y: 240, w: 1080, h: 1400},
  depth = 'semua',
  color,
  opacity = 1,
  parallaxX = 0,
  parallaxY = 0,
  avoidRects = [],
  respectSubtitleZone = true,
  width = 1080,
  height = 1920,
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const fid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const t = frame / 30;
  const gust = windGustAt(frame, wind);
  const baseSeed = (seed ?? KIND_SEED[kind]) * 1000 + KIND_SEED[kind];
  const col = color ?? KIND_COLOR[kind];
  const rects = respectSubtitleZone ? [SUBTITLE_RECT, ...avoidRects] : avoidRects;

  const layers: {key: DepthKey; n: number}[] =
    depth === 'semua'
      ? (Object.keys(DEPTH_PROFILE) as DepthKey[]).map((k) => ({
          key: k,
          n: Math.max(1, Math.round(count * DEPTH_PROFILE[k].countShare)),
        }))
      : [{key: depth as DepthKey, n: count}];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      <defs>
        {(Object.keys(DEPTH_PROFILE) as DepthKey[]).map((k) => (
          <filter key={k} id={`pf${fid}${k}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={DEPTH_PROFILE[k].blur} />
          </filter>
        ))}
      </defs>
      {layers.map((layer) => {
        const prof = DEPTH_PROFILE[layer.key];
        const parts = makeParticles(layer.n, baseSeed + layer.key.length * 7919 + layer.n);
        return (
          <g
            key={layer.key}
            filter={prof.blur > 0 ? `url(#pf${fid}${layer.key})` : undefined}
            transform={`translate(${parallaxX * prof.parallax} ${parallaxY * prof.parallax})`}
          >
            {parts.map((p, i) => {
              const st = particleState(kind, p, t, area, wind, gust);
              const safe = pushOutOfRects(st.x, st.y, rects);
              const alpha = clamp01(st.alpha) * prof.opacity * opacity * safe.faded;
              if (alpha <= 0.01) return null;
              const size = BASE_SIZE[kind] * p.size * prof.scale * st.sizeMul;
              return renderParticle(kind, safe.x, safe.y, st.rot, size, col, alpha, t, p.phase, i);
            })}
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------- pembungkus per jenis (§5) */

type WrapProps = Omit<ParticlesProps, 'kind'>;

export const Fireflies: React.FC<WrapProps> = (p) => (
  <Particles kind="kunang" count={p.count ?? 46} {...p} />
);
export const BeamDust: React.FC<WrapProps> = (p) => (
  <Particles kind="debuBerkas" count={p.count ?? 80} {...p} />
);
export const Pollen: React.FC<WrapProps> = (p) => (
  <Particles kind="serbukSari" count={p.count ?? 70} {...p} />
);
export const FallingLeaves: React.FC<WrapProps> = (p) => (
  <Particles kind="daunGugur" count={p.count ?? 34} {...p} />
);
export const Petals: React.FC<WrapProps> = (p) => (
  <Particles kind="kelopak" count={p.count ?? 40} {...p} />
);
/** Bara dari titik sumber: area.x/y = posisi api. */
export const Embers: React.FC<WrapProps> = (p) => (
  <Particles kind="bara" count={p.count ?? 40} respectSubtitleZone={p.respectSubtitleZone ?? false} {...p} />
);
/** Asap dari titik sumber (obor/dapur): area.x/y = posisi sumber. */
export const SmokePlume: React.FC<WrapProps> = (p) => (
  <Particles kind="asap" count={p.count ?? 22} depth={p.depth ?? 'tengah'} {...p} />
);
export const GroundFogParticles: React.FC<WrapProps> = (p) => (
  <Particles kind="kabutTanah" count={p.count ?? 16} {...p} />
);
/** Percikan/buih dari titik benturan air: area.x/y = titik sentuh. */
export const WaterSplashParticles: React.FC<WrapProps> = (p) => (
  <Particles kind="percikan" count={p.count ?? 46} depth={p.depth ?? 'tengah'} respectSubtitleZone={p.respectSubtitleZone ?? false} {...p} />
);
export const Insects: React.FC<WrapProps> = (p) => (
  <Particles kind="serangga" count={p.count ?? 14} {...p} />
);
export const BackgroundBirds: React.FC<WrapProps> = (p) => (
  <Particles
    kind="burung"
    count={p.count ?? 9}
    depth={p.depth ?? 'belakang'}
    area={p.area ?? {x: 0, y: 260, w: 1080, h: 420}}
    {...p}
  />
);
export const MagicParticles: React.FC<WrapProps> = (p) => (
  <Particles kind="magis" count={p.count ?? 42} {...p} />
);

/** Beberapa lapis partikel sekaligus dari konfigurasi shot. */
export const ParticleField: React.FC<{
  layers: ParticlesProps[];
  frame?: number;
  wind?: Wind;
}> = ({layers, frame, wind}) => (
  <>
    {layers.map((l, i) => (
      <Particles key={i} frame={frame} wind={wind} {...l} />
    ))}
  </>
);

/** Warna partikel bervariasi deterministik (untuk daun/kelopak campuran). */
export const particleColorVariant = (base: string, seed: number, i: number): string => {
  const j = hash01(seed, i);
  return j < 0.33 ? base : j < 0.66 ? lerpColorSafe(base, '#E8C86A', 0.35) : lerpColorSafe(base, '#4A6B3A', 0.4);
};
const lerpColorSafe = (a: string, b: string, t: number): string => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return (
    '#' +
    pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, '0')).join('')
  );
};
