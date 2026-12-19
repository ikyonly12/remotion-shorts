import type {CSSProperties} from 'react';
import {palette, skyStops, type SkyVariant} from './palette';
import {Patterns, fillPattern} from './patterns';
import {seededRand, range} from './util';

/**
 * Lapisan latar untuk parallax. Tiap komponen satu lapisan penuh
 * 1920x1080 (preserveAspectRatio slice) — scene menumpuknya dalam
 * AbsoluteFill dan menggeser tiap lapisan dengan kecepatan berbeda.
 */

export type LayerProps = {
  style?: CSSProperties;
  className?: string;
  opacity?: number;
};

const layerStyle = (style?: CSSProperties): CSSProperties => ({
  // Absolute: lapisan penuh harus menumpuk, bukan berbagi tinggi flex parent.
  position: 'absolute',
  left: 0,
  top: 0,
  width: '100%',
  height: '100%',
  display: 'block',
  ...style,
});

/** Langit gradasi lembut: day | dusk | night | dawn (fajar buatan). */
export const SkyGradient: React.FC<LayerProps & {variant?: SkyVariant}> = ({
  variant = 'dusk',
  style,
  className,
  opacity,
}) => (
  <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
    <defs>
      <linearGradient id={`sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
        {skyStops[variant].map(([offset, color]) => (
          <stop key={offset} offset={offset} stopColor={color} />
        ))}
      </linearGradient>
    </defs>
    <rect width="1920" height="1080" fill={`url(#sky-${variant})`} />
  </svg>
);

/** Pita awan horizontal pipih khas referensi (band-band panjang lembut). */
export const CloudBands: React.FC<
  LayerProps & {variant?: 'light' | 'dusk' | 'night'; seed?: number; count?: number}
> = ({variant = 'dusk', seed = 7, count = 9, style, className, opacity}) => {
  const rand = seededRand(seed);
  const color =
    variant === 'light' ? palette.cloudLight : variant === 'night' ? palette.cloudShadow : '#EFC3A0';
  const bands = range(count).map((i) => {
    const y = 60 + i * (560 / count) + rand() * 36;
    const w = 420 + rand() * 980;
    const x = rand() * (1920 - w * 0.4) - w * 0.25;
    const h = 9 + rand() * 15;
    return {x, y, w, h, o: 0.1 + rand() * 0.22};
  });
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <filter id="cloud-soft" x="-5%" y="-60%" width="110%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {bands.map((b, i) => (
        <g key={i} opacity={b.o} filter="url(#cloud-soft)">
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.h / 2} fill={color} />
          <rect x={b.x + b.w * 0.18} y={b.y - b.h * 0.55} width={b.w * 0.55} height={b.h * 0.8} rx={b.h * 0.4} fill={color} />
        </g>
      ))}
    </svg>
  );
};

/** Cakram matahari/bulan pucat besar + halo lembut. */
export const SunMoonDisc: React.FC<
  LayerProps & {cx?: number; cy?: number; r?: number; variant?: 'sun' | 'moon'; glow?: number}
> = ({cx = 1320, cy = 330, r = 105, variant = 'sun', glow = 0.26, style, className, opacity}) => {
  const disc = variant === 'sun' ? palette.sunDusk : palette.moonDisc;
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <radialGradient id={`disc-glow-${variant}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={disc} stopOpacity={glow} />
          <stop offset="0.45" stopColor="#F58C59" stopOpacity={glow * 0.35} />
          <stop offset="1" stopColor="#F58C59" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 2.3} fill={`url(#disc-glow-${variant})`} />
      <circle cx={cx} cy={cy} r={r} fill={disc} />
      {variant === 'moon' && (
        <g fill="#E4D3AC" opacity={0.55}>
          <circle cx={cx - r * 0.32} cy={cy - r * 0.2} r={r * 0.16} />
          <circle cx={cx + r * 0.28} cy={cy + r * 0.3} r={r * 0.12} />
          <circle cx={cx + r * 0.42} cy={cy - r * 0.38} r={r * 0.09} />
        </g>
      )}
    </svg>
  );
};

/** Bintang kecil-kecil untuk langit malam. */
export const Stars: React.FC<LayerProps & {seed?: number; count?: number}> = ({
  seed = 21,
  count = 52,
  style,
  className,
  opacity,
}) => {
  const rand = seededRand(seed);
  const stars = range(count).map(() => ({
    x: rand() * 1920,
    y: rand() * 620,
    r: 1 + rand() * 1.8,
    o: 0.3 + rand() * 0.7,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={palette.cream} opacity={s.o} />
      ))}
    </svg>
  );
};

/** Burung jauh: lengkung kecil-kecil. */
export const Birds: React.FC<LayerProps & {seed?: number; count?: number; color?: string}> = ({
  seed = 5,
  count = 5,
  color = palette.inkPlum,
  style,
  className,
  opacity = 0.75,
}) => {
  const rand = seededRand(seed);
  const birds = range(count).map(() => ({
    x: 140 + rand() * 1640,
    y: 110 + rand() * 300,
    s: 9 + rand() * 13,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      {birds.map((b, i) => (
        <path
          key={i}
          d={`M ${b.x - b.s} ${b.y} Q ${b.x - b.s * 0.4} ${b.y - b.s * 0.55} ${b.x} ${b.y}
              Q ${b.x + b.s * 0.4} ${b.y - b.s * 0.55} ${b.x + b.s} ${b.y}`}
          stroke={color}
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

/** Punggungan gunung siluet (3 varian ridge tanah Sunda). */
export const MountainSilhouette: React.FC<
  LayerProps & {variant?: 1 | 2 | 3; color?: string; baseY?: number; rimColor?: string}
> = ({variant = 1, color = palette.mountainMid, baseY = 760, rimColor, style, className, opacity}) => {
  const ridges: Record<number, string> = {
    1: 'M0 540 C160 470 300 420 430 478 C560 420 620 356 740 392 C860 428 940 500 1060 452 C1180 404 1260 368 1380 420 C1500 472 1600 430 1720 462 C1800 482 1870 462 1920 446',
    2: 'M0 500 C200 540 340 500 480 430 C620 362 720 420 850 500 C980 576 1100 520 1230 452 C1360 386 1460 440 1590 512 C1720 580 1830 540 1920 512',
    3: 'M0 580 C220 520 380 560 540 500 C700 442 830 520 990 566 C1150 610 1290 520 1440 496 C1590 472 1760 548 1920 570',
  };
  const d = `${ridges[variant]} L1920 ${baseY} L0 ${baseY} Z`;
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <linearGradient id="mountain-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FDE0B4" stopOpacity="0.12" />
          <stop offset="0.55" stopColor="#2B1B38" stopOpacity="0" />
          <stop offset="1" stopColor="#2B1B38" stopOpacity="0.42" />
        </linearGradient>
      </defs>
      <path d={d} fill={color} />
      <path d={d} fill="url(#mountain-shade)" />
      {rimColor && <path d={ridges[variant]} stroke={rimColor} strokeWidth={3.5} fill="none" opacity={0.55} strokeLinejoin="round" />}
    </svg>
  );
};

/** Satu pohon pinus siluet (dipakai PineForest + props). */
export const pinePath = (x: number, baseY: number, h: number) => {
  const w = h * 0.24;
  const tiers = [0.24, 0.42, 0.6, 0.78, 0.93].map((t, i) => {
    const ty = baseY - h * t;
    const tw = w * (1.3 - t * 0.78);
    const droop = h * (0.05 + i * 0.012);
    const sway = Math.sin(x * 0.37 + i * 1.9) * tw * 0.1;
    return `M ${x + sway} ${ty - h * 0.13}
            C ${x + tw * 0.6} ${ty - h * 0.05} ${x + tw * 1.04} ${ty + droop * 0.4} ${x + tw * 0.92} ${ty + droop}
            C ${x + tw * 0.52} ${ty + droop * 0.34} ${x + tw * 0.22} ${ty + droop * 0.92} ${x} ${ty + droop * 0.72}
            C ${x - tw * 0.22} ${ty + droop * 0.92} ${x - tw * 0.52} ${ty + droop * 0.34} ${x - tw * 0.92} ${ty + droop}
            C ${x - tw * 1.04} ${ty + droop * 0.4} ${x - tw * 0.6} ${ty - h * 0.05} ${x + sway} ${ty - h * 0.13} Z`;
  });
  return {tiers, trunk: `M ${x - h * 0.022} ${baseY} L ${x - h * 0.014} ${baseY - h * 0.3} L ${x + h * 0.014} ${baseY - h * 0.3} L ${x + h * 0.022} ${baseY} Z`};
};

/** Hutan pinus siluet berderet (lapisan parallax). */
export const PineForest: React.FC<
  LayerProps & {color?: string; baseY?: number; seed?: number; density?: number; minH?: number; maxH?: number}
> = ({
  color = palette.forestNear,
  baseY = 820,
  seed = 11,
  density = 46,
  minH = 130,
  maxH = 300,
  style,
  className,
  opacity,
}) => {
  const rand = seededRand(seed);
  const trees = range(density).map((i) => ({
    x: (i / density) * 2040 - 60 + rand() * 44,
    h: minH + rand() * (maxH - minH),
    y: baseY + rand() * 26,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <rect x={0} y={baseY - 8} width={1920} height={1080 - baseY + 8} fill={color} />
      {trees.map((t, i) => {
        const p = pinePath(t.x, t.y, t.h);
        return (
          <g key={i} fill={color}>
            <path d={p.trunk} />
            {p.tiers.map((d, j) => (
              <path key={j} d={d} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Sungai/danau painterly: gradasi dalam + garis-garis kilau horizontal
 * + kolom pantulan di bawah matahari/bulan (sunX).
 */
export const RiverLake: React.FC<
  LayerProps & {topY?: number; sunX?: number; seed?: number; variant?: 'dusk' | 'night' | 'day'}
> = ({topY = 740, sunX = 1320, seed = 31, variant = 'dusk', style, className, opacity}) => {
  const rand = seededRand(seed);
  const shimmerColors =
    variant === 'night'
      ? ['#29476B', '#AEC2C3', palette.waterShimmerGold]
      : variant === 'day'
        ? ['#FFFFFF', '#AEC2C3', palette.waterShimmerGold]
        : [palette.waterShimmerWarm, palette.waterShimmerGold, '#FEE2BB'];
  const rows = range(120).map((i) => {
    const t = i / 120;
    const y = topY + 14 + t * (1080 - topY - 30) + rand() * 6;
    const nearSun = Math.max(0, 1 - Math.abs(rand() * 1920 - sunX) / 900);
    return {
      x: rand() * 1920,
      y,
      w: 16 + rand() * 72 * (0.4 + t),
      c: shimmerColors[Math.floor(rand() * shimmerColors.length)],
      o: (0.16 + rand() * 0.46 + nearSun * 0.25) * (variant === 'night' ? 0.55 : 1),
      h: 1.8 + t * 2.2,
    };
  });
  const reflection = range(30).map((i) => {
    const t = i / 30;
    const y = topY + 12 + t * (1080 - topY - 40);
    const spread = 30 + t * 190;
    return {
      x: sunX + (rand() - 0.5) * spread * 2,
      y,
      w: 30 + rand() * 80 * (0.5 + t),
      o: 0.5 - t * 0.32,
      h: 3 + t * 4,
    };
  });
  const top = variant === 'night' ? '#1C2C50' : variant === 'day' ? '#427185' : palette.waterDusk;
  // Blotch painterly: bidang lembut terang/gelap supaya air tidak rata digital.
  const blotches = range(26).map((i) => ({
    x: rand() * 1920,
    y: topY + 30 + rand() * (1080 - topY - 60),
    rx: 120 + rand() * 300,
    ry: 14 + rand() * 34,
    light: i % 2 === 0,
    o: 0.05 + rand() * 0.08,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <linearGradient id={`water-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.4" stopColor={variant === 'night' ? palette.waterNight : variant === 'day' ? palette.waterMid : '#42263A'} />
          <stop offset="1" stopColor={variant === 'night' ? '#10162E' : variant === 'day' ? palette.waterDeep : palette.waterDuskDeep} />
        </linearGradient>
        <filter id="water-blotch" x="-20%" y="-80%" width="140%" height="260%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <rect x={0} y={topY} width={1920} height={1080 - topY} fill={`url(#water-${variant})`} />
      <g filter="url(#water-blotch)">
        {blotches.map((b, i) => (
          <ellipse
            key={`b${i}`}
            cx={b.x}
            cy={b.y}
            rx={b.rx}
            ry={b.ry}
            fill={b.light ? '#FEE2BB' : '#10162E'}
            opacity={b.o}
          />
        ))}
      </g>
      <rect x={0} y={topY} width={1920} height={3.5} fill={palette.cream} opacity={0.35} />
      {rows.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={r.c} opacity={r.o} />
      ))}
      {reflection.map((r, i) => (
        <rect key={`r${i}`} x={r.x - r.w / 2} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={variant === 'night' ? '#AEC2C3' : palette.waterShimmerWarm} opacity={r.o} />
      ))}
    </svg>
  );
};

/** Rumah panggung Sunda dengan cahaya jendela hangat. */
export const VillageHuts: React.FC<
  LayerProps & {
    baseY?: number;
    seed?: number;
    count?: number;
    litWindows?: boolean;
    silhouette?: string;
    /** Skala rumah (latar: 0,5–0,65 supaya tidak mendominasi frame). */
    scale?: number;
  }
> = ({baseY = 800, seed = 17, count = 5, litWindows = true, silhouette, scale = 1, style, className, opacity}) => {
  const rand = seededRand(seed);
  const huts = range(count).map((i) => {
    const w = (210 + rand() * 130) * scale;
    return {
      x: 30 + i * (1860 / count) + rand() * 60,
      w,
      h: w * (0.52 + rand() * 0.14),
      roof: (74 + rand() * 40) * scale,
      stilt: (52 + rand() * 40) * scale,
      windows: 1 + Math.floor(rand() * 2),
      flip: rand() > 0.5,
    };
  });
  const wall = silhouette ?? palette.hutWall;
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <Patterns />
      <defs>
        <linearGradient id="hut-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2B1B38" stopOpacity="0.42" />
          <stop offset="0.5" stopColor="#2B1B38" stopOpacity="0" />
          <stop offset="1" stopColor="#FDE0B4" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      {huts.map((hut, i) => {
        const top = baseY - hut.stilt - hut.h;
        return (
          <g key={i}>
            {/* tiang panggung */}
            {[0.12, 0.5, 0.88].map((t, j) => (
              <rect key={j} x={hut.x + hut.w * t - 6} y={baseY - hut.stilt} width={12} height={hut.stilt + 14} fill={silhouette ?? palette.woodDark} />
            ))}
            {/* dinding */}
            <rect x={hut.x} y={top} width={hut.w} height={hut.h} fill={wall} />
            {!silhouette && <rect x={hut.x} y={top} width={hut.w} height={hut.h} fill="url(#hut-shade)" />}
            {/* atap ijuk menjulang */}
            <path
              d={`M ${hut.x - 38} ${top + 14} Q ${hut.x + hut.w * 0.22} ${top - hut.roof * 0.62} ${hut.x + hut.w * 0.5} ${top - hut.roof}
                  Q ${hut.x + hut.w * 0.78} ${top - hut.roof * 0.62} ${hut.x + hut.w + 38} ${top + 14}
                  L ${hut.x + hut.w + 14} ${top + 30} L ${hut.x - 14} ${top + 30} Z`}
              fill={silhouette ?? fillPattern('thatch-lines')}
            />
            <path
              d={`M ${hut.x - 38} ${top + 14} Q ${hut.x + hut.w * 0.22} ${top - hut.roof * 0.62} ${hut.x + hut.w * 0.5} ${top - hut.roof}
                  Q ${hut.x + hut.w * 0.78} ${top - hut.roof * 0.62} ${hut.x + hut.w + 38} ${top + 14}`}
              stroke={palette.rim}
              strokeWidth={3}
              fill="none"
              opacity={silhouette ? 0.35 : 0.6}
              strokeLinejoin="round"
            />
            {/* pintu + jendela menyala */}
            <rect x={hut.x + hut.w * (hut.flip ? 0.62 : 0.14)} y={top + hut.h * 0.34} width={hut.w * 0.2} height={hut.h * 0.66} fill={silhouette ?? palette.woodDark} />
            {range(hut.windows).map((j) => {
              const wx = hut.x + hut.w * (hut.flip ? 0.16 + j * 0.3 : 0.52 + j * 0.3);
              const wy = top + hut.h * 0.3;
              return (
                <g key={j}>
                  {litWindows && <rect x={wx - 12} y={wy - 12} width={hut.w * 0.16 + 24} height={hut.h * 0.34 + 24} fill={palette.lampGlow} opacity={0.22} rx={14} />}
                  <rect x={wx} y={wy} width={hut.w * 0.16} height={hut.h * 0.34} fill={litWindows ? palette.lampGlow : palette.woodDark} />
                  <path d={`M ${wx + hut.w * 0.08} ${wy} V ${wy + hut.h * 0.34} M ${wx} ${wy + hut.h * 0.17} H ${wx + hut.w * 0.16}`} stroke={palette.woodDark} strokeWidth={3} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

/** Lampu string gantung kecil-kecil di antara titik-titik. */
export const StringLights: React.FC<
  LayerProps & {points?: [number, number][]; sag?: number; bulbEvery?: number; seed?: number}
> = ({
  points = [
    [60, 300],
    [520, 240],
    [980, 310],
    [1440, 250],
    [1880, 320],
  ],
  sag = 90,
  bulbEvery = 64,
  seed = 3,
  style,
  className,
  opacity,
}) => {
  const rand = seededRand(seed);
  const bulbColors = [palette.bulb, palette.bulb, palette.lampGlow, palette.pink, palette.tealLight];
  const spans = points.slice(0, -1).map((p, i) => {
    const q = points[i + 1];
    const mid: [number, number] = [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) + sag];
    const dist = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = Math.max(3, Math.floor(dist / bulbEvery));
    const bulbs = range(n).map((j) => {
      const t = (j + 0.5) / n;
      const x = (1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * mid[0] + t * t * q[0];
      const y = (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * mid[1] + t * t * q[1];
      return {x, y, c: bulbColors[Math.floor(rand() * bulbColors.length)], r: 5 + rand() * 3.5};
    });
    return {p, q, mid, bulbs};
  });
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      {spans.map((s, i) => (
        <g key={i}>
          <path d={`M ${s.p[0]} ${s.p[1]} Q ${s.mid[0]} ${s.mid[1]} ${s.q[0]} ${s.q[1]}`} stroke={palette.silhouetteForeground} strokeWidth={3} fill="none" opacity={0.8} />
          {s.bulbs.map((b, j) => (
            <g key={j}>
              <circle cx={b.x} cy={b.y + 9} r={b.r * 2.6} fill={b.c} opacity={0.22} />
              <path d={`M ${b.x} ${b.y} V ${b.y + 6}`} stroke={palette.silhouetteForeground} strokeWidth={2.4} />
              <circle cx={b.x} cy={b.y + 11} r={b.r} fill={b.c} />
              <circle cx={b.x - b.r * 0.3} cy={b.y + 11 - b.r * 0.3} r={b.r * 0.32} fill="#FFFEE6" opacity={0.9} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
};

/** Tepian tanah foreground gelap (siluet bawah untuk pijakan karakter). */
export const GroundShore: React.FC<LayerProps & {topY?: number; color?: string; variant?: 1 | 2}> = ({
  topY = 900,
  color = palette.silhouetteForeground,
  variant = 1,
  style,
  className,
  opacity,
}) => {
  const d =
    variant === 1
      ? `M0 ${topY + 40} C 360 ${topY - 30} 760 ${topY + 26} 1180 ${topY - 12} C 1500 ${topY - 38} 1760 ${topY + 10} 1920 ${topY - 6} L1920 1080 L0 1080 Z`
      : `M0 ${topY - 10} C 420 ${topY + 44} 900 ${topY - 34} 1340 ${topY + 18} C 1620 ${topY + 44} 1820 ${topY - 16} 1920 ${topY + 6} L1920 1080 L0 1080 Z`;
  const rand = seededRand(67);
  const grass = range(90).map(() => {
    const x = rand() * 1920;
    const y = topY + 6 + rand() * 90;
    const h = 16 + rand() * 30;
    const lean = (rand() - 0.5) * 22;
    return {x, y, h, lean};
  });
  const stones = range(16).map(() => ({
    x: rand() * 1920,
    y: topY + 40 + rand() * 110,
    rx: 14 + rand() * 34,
    ry: 6 + rand() * 9,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <path d={d} fill={color} />
      <path d={d.split('L1920')[0]} stroke={palette.rim} strokeWidth={3.4} fill="none" opacity={0.5} />
      {stones.map((s, i) => (
        <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill="#1E233D" />
      ))}
      {grass.map((g, i) => (
        <path
          key={i}
          d={`M ${g.x} ${g.y} Q ${g.x + g.lean * 0.4} ${g.y - g.h * 0.6} ${g.x + g.lean} ${g.y - g.h}
              M ${g.x + 7} ${g.y} Q ${g.x + 7 - g.lean * 0.3} ${g.y - g.h * 0.5} ${g.x + 7 - g.lean * 0.7} ${g.y - g.h * 0.78}`}
          stroke="#1E233D"
          strokeWidth={2.6}
          opacity={0.65}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

/** Grain painterly di atas segalanya (tekstur kertas referensi). */
export const GrainOverlay: React.FC<LayerProps & {opacity?: number}> = ({style, className, opacity = 0.07}) => (
  <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={{...layerStyle(style), mixBlendMode: 'overlay'}} className={className}>
    <defs>
      <filter id="grain-noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect width="1920" height="1080" filter="url(#grain-noise)" opacity={opacity} />
  </svg>
);

/** Vignette lembut tepi frame. */
export const Vignette: React.FC<LayerProps & {strength?: number}> = ({style, className, strength = 0.52}) => (
  <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className}>
    <defs>
      <radialGradient id="vignette-grad" cx="0.5" cy="0.46" r="0.78">
        <stop offset="0.58" stopColor="#140C20" stopOpacity="0" />
        <stop offset="1" stopColor="#140C20" stopOpacity={strength} />
      </radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#vignette-grad)" />
  </svg>
);

/* ================================================================== */
/* RONDE 2 — lapisan hutan rapat, framing foreground, atmosfer         */
/* ================================================================== */

/** Satu punggungan kanopi: tepi atas bergumpal seperti tajuk pohon rapat. */
const canopyPath = (
  rand: () => number,
  ridgeY: number,
  crown: number,
  bottomY: number,
  wobble: number,
) => {
  const pts: Array<[number, number]> = [];
  let x = -90;
  while (x < 2010) {
    const y = ridgeY + Math.sin(x / 340 + ridgeY) * wobble + (rand() - 0.5) * crown * 0.5;
    pts.push([x, y]);
    x += crown * (1.05 + rand() * 0.7);
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const mx = (px + cx) / 2;
    const my = Math.min(py, cy) - crown * (0.42 + rand() * 0.3);
    d += ` Q ${mx} ${my} ${cx} ${cy}`;
  }
  d += ` L 2010 ${bottomY} L -90 ${bottomY} Z`;
  return d;
};

/**
 * Hutan pegunungan berlapis rapat (3 lapis kanopi bergumpal + kabut di
 * sela lapis + pucuk pinus di lapis dekat). Pengganti latar generik:
 * pakai untuk pondok hutan, clearing, lembah — ganti seed/variant/baseY
 * per lokasi supaya tidak terasa template yang sama.
 * baseY = garis dasar lapis terdekat (tanah mulai di sini).
 */
export const ForestLayers: React.FC<
  LayerProps & {
    variant?: 'day' | 'dusk' | 'night';
    baseY?: number;
    seed?: number;
    mistOpacity?: number;
  }
> = ({variant = 'day', baseY = 860, seed = 23, mistOpacity = 0.16, style, className, opacity}) => {
  const rand = seededRand(seed);
  const colors =
    variant === 'night'
      ? {far: '#443964', mid: '#352B4E', near: palette.forestNight, mist: '#816D90'}
      : variant === 'dusk'
        ? {far: '#8A6A7C', mid: palette.forestDusk, near: '#3E3249', mist: '#EFC3A0'}
        : {far: palette.forestFar, mid: '#6E8577', near: palette.forestNear, mist: '#E5D4BA'};
  const far = canopyPath(rand, baseY - 330, 120, 1080, 42);
  const mid = canopyPath(rand, baseY - 205, 96, 1080, 34);
  const near = canopyPath(rand, baseY - 84, 76, 1080, 24);
  // Pucuk pinus menonjol di lapis dekat.
  const spikes = range(26).map(() => {
    const x = rand() * 1920;
    const h = 60 + rand() * 110;
    const y = baseY - 40 + rand() * 40;
    return {x, y, h, w: 13 + rand() * 12};
  });
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <filter id="forest-mist" x="-5%" y="-120%" width="110%" height="340%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <linearGradient id="forest-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FDE0B4" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#2B1B38" stopOpacity="0" />
          <stop offset="1" stopColor="#2B1B38" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <path d={far} fill={colors.far} />
      <g filter="url(#forest-mist)" opacity={mistOpacity}>
        <ellipse cx={480} cy={baseY - 252} rx={760} ry={34} fill={colors.mist} />
        <ellipse cx={1480} cy={baseY - 222} rx={680} ry={28} fill={colors.mist} />
      </g>
      <path d={mid} fill={colors.mid} />
      <g filter="url(#forest-mist)" opacity={mistOpacity * 0.8}>
        <ellipse cx={900} cy={baseY - 128} rx={900} ry={30} fill={colors.mist} />
      </g>
      <path d={near} fill={colors.near} />
      {spikes.map((s, i) => (
        <path
          key={i}
          d={`M ${s.x - s.w} ${s.y} L ${s.x} ${s.y - s.h} L ${s.x + s.w} ${s.y} Z`}
          fill={colors.near}
        />
      ))}
      <rect x={0} y={baseY - 420} width={1920} height={1080 - baseY + 420} fill="url(#forest-shade)" />
    </svg>
  );
};

/**
 * Framing foreground: ranting + daun siluet menjorok dari sudut frame
 * untuk kedalaman (ciri referensi: bingkai atas/bawah selalu ada).
 * corners: sudut mana yang diisi. soft: blur tipis ala out-of-focus.
 */
export const ForegroundBranches: React.FC<
  LayerProps & {
    corners?: Array<'tl' | 'tr' | 'bl' | 'br'>;
    color?: string;
    leafColor?: string;
    seed?: number;
    soft?: boolean;
  }
> = ({
  corners = ['tl', 'tr'],
  color = palette.silhouetteForeground,
  leafColor,
  seed = 41,
  soft = true,
  style,
  className,
  opacity,
}) => {
  const rand = seededRand(seed);
  const leaf = leafColor ?? color;
  const branch = (flipX: boolean, flipY: boolean, key: string) => {
    const twigs = range(5).map((i) => {
      const t = 0.18 + i * 0.17;
      const bx = 40 + t * 560;
      const by = 26 + Math.sin(t * 2.4) * 46 + t * 130;
      const len = 150 - i * 18 + rand() * 50;
      const ang = -0.5 - rand() * 0.7;
      const ex = bx + Math.cos(ang) * len * 0.55;
      const ey = by + Math.sin(ang) * len + 60;
      const leaves = range(9).map(() => {
        const lt = rand();
        return {
          x: bx + (ex - bx) * lt + (rand() - 0.5) * 90,
          y: by + (ey - by) * lt + (rand() - 0.5) * 70,
          rx: 20 + rand() * 30,
          ry: 9 + rand() * 13,
          r: rand() * 180,
        };
      });
      return {bx, by, ex, ey, leaves};
    });
    const mainLeaves = range(16).map(() => {
      const t = rand();
      return {
        x: 20 + t * 620,
        y: 6 + Math.sin(t * 2.4) * 40 + t * 150 + (rand() - 0.5) * 60,
        rx: 24 + rand() * 36,
        ry: 10 + rand() * 15,
        r: rand() * 180,
      };
    });
    return (
      <g
        key={key}
        transform={`translate(${flipX ? 1920 : 0} ${flipY ? 1080 : 0}) scale(${flipX ? -1 : 1} ${flipY ? -1 : 1})`}
      >
        <path
          d="M-30 8 C160 6 380 44 560 150 C600 174 632 202 652 232 L632 244 C520 150 330 84 140 58 C70 48 10 46 -30 50 Z"
          fill={color}
        />
        {twigs.map((tw, i) => (
          <g key={i}>
            <path
              d={`M ${tw.bx} ${tw.by} Q ${(tw.bx + tw.ex) / 2} ${(tw.by + tw.ey) / 2 - 18} ${tw.ex} ${tw.ey}`}
              stroke={color}
              strokeWidth={7 - i * 0.8}
              fill="none"
              strokeLinecap="round"
            />
            {tw.leaves.map((l, j) => (
              <ellipse key={j} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} fill={leaf} transform={`rotate(${l.r} ${l.x} ${l.y})`} />
            ))}
          </g>
        ))}
        {mainLeaves.map((l, i) => (
          <ellipse key={`m${i}`} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} fill={leaf} transform={`rotate(${l.r} ${l.x} ${l.y})`} />
        ))}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <filter id="fg-soft" x="-4%" y="-4%" width="108%" height="108%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <g filter={soft ? 'url(#fg-soft)' : undefined}>
        {corners.includes('tl') && branch(false, false, 'tl')}
        {corners.includes('tr') && branch(true, false, 'tr')}
        {corners.includes('bl') && branch(false, true, 'bl')}
        {corners.includes('br') && branch(true, true, 'br')}
      </g>
    </svg>
  );
};

/**
 * Kabut tipis berlapis: pita elips blur horizontal. y = pusat pita
 * utama; count pita menyebar di sekitarnya. Untuk pondok hutan pagi,
 * kawah, tepi danau malam.
 */
export const FogBands: React.FC<
  LayerProps & {y?: number; count?: number; color?: string; seed?: number; spread?: number}
> = ({y = 700, count = 5, color = '#E5D4BA', seed = 13, spread = 150, style, className, opacity = 0.2}) => {
  const rand = seededRand(seed);
  const bands = range(count).map((i) => ({
    cx: 240 + rand() * 1440,
    cy: y + (i / Math.max(1, count - 1) - 0.5) * spread + (rand() - 0.5) * 40,
    rx: 420 + rand() * 620,
    ry: 20 + rand() * 30,
    o: 0.5 + rand() * 0.5,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      <defs>
        <filter id="fog-soft" x="-10%" y="-160%" width="120%" height="420%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      <g filter="url(#fog-soft)" fill={color}>
        {bands.map((b, i) => (
          <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} opacity={b.o} />
        ))}
      </g>
    </svg>
  );
};

/**
 * Berkas cahaya menembus kanopi (god rays): baji lembut miring dari
 * atas frame. x = pusat sumber di tepi atas, angle = kemiringan derajat
 * (positif miring ke kanan bawah). Nol shake — gerak diatur scene
 * (geser x/opacity sangat lambat bila perlu).
 */
export const CanopyLightRays: React.FC<
  LayerProps & {x?: number; angle?: number; count?: number; color?: string; seed?: number; length?: number}
> = ({
  x = 1250,
  angle = 14,
  count = 5,
  color = '#FEE2BB',
  seed = 7,
  length = 980,
  style,
  className,
  opacity = 0.16,
}) => {
  const rand = seededRand(seed);
  const lean = Math.tan((angle * Math.PI) / 180) * length;
  const rays = range(count).map((i) => {
    const topX = x + (i - (count - 1) / 2) * 190 + (rand() - 0.5) * 90;
    const topW = 26 + rand() * 60;
    const botW = topW * (2.1 + rand() * 1.2);
    return {
      d: `M ${topX - topW / 2} -40 L ${topX + topW / 2} -40 L ${topX + lean + botW / 2} ${length} L ${topX + lean - botW / 2} ${length} Z`,
      o: 0.45 + rand() * 0.55,
    };
  });
  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{...layerStyle(style), mixBlendMode: 'screen'}}
      className={className}
      opacity={opacity}
    >
      <defs>
        <filter id="ray-soft" x="-30%" y="-5%" width="160%" height="110%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <linearGradient id="ray-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.9" />
          <stop offset="0.75" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <g filter="url(#ray-soft)" fill="url(#ray-fade)">
        {rays.map((r, i) => (
          <path key={i} d={r.d} opacity={r.o} />
        ))}
      </g>
    </svg>
  );
};

/**
 * Kunang-kunang: titik cahaya berpendar. phase 0..1 digerakkan scene
 * (mis. frame/durasi) untuk kelap-kelip + melayang sangat lambat.
 * area membatasi sebaran (default: 2/3 bawah frame).
 */
export const Fireflies: React.FC<
  LayerProps & {
    seed?: number;
    count?: number;
    phase?: number;
    color?: string;
    area?: {x: number; y: number; w: number; h: number};
  }
> = ({
  seed = 29,
  count = 42,
  phase = 0,
  color = palette.bulb,
  area = {x: 60, y: 380, w: 1800, h: 620},
  style,
  className,
  opacity,
}) => {
  const rand = seededRand(seed);
  const flies = range(count).map(() => ({
    x: area.x + rand() * area.w,
    y: area.y + rand() * area.h,
    r: 2.2 + rand() * 3.2,
    ph: rand() * Math.PI * 2,
    drift: 10 + rand() * 26,
  }));
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={layerStyle(style)} className={className} opacity={opacity}>
      {flies.map((f, i) => {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2 + f.ph));
        const dx = Math.sin(phase * Math.PI * 2 * 0.7 + f.ph) * f.drift;
        const dy = Math.cos(phase * Math.PI * 2 * 0.5 + f.ph * 1.3) * f.drift * 0.45;
        return (
          <g key={i} opacity={tw}>
            <circle cx={f.x + dx} cy={f.y + dy} r={f.r * 3.4} fill={color} opacity={0.16} />
            <circle cx={f.x + dx} cy={f.y + dy} r={f.r} fill={color} />
            <circle cx={f.x + dx} cy={f.y + dy} r={f.r * 0.45} fill="#FFFEE6" />
          </g>
        );
      })}
    </svg>
  );
};
