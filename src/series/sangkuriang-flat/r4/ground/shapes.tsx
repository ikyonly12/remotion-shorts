/**
 * Bentuk lingkungan sederhana berskala meter untuk sistem grounding:
 * digambar dalam ruang meter (asal = titik kontak tanah, y ke atas)
 * lalu diskalakan ppm dari Placement — jadi ukurannya selalu benar
 * secara perspektif di z berapa pun. Mode 'id' = siluet solid warna ID.
 */
import React from 'react';
import {Placement} from '../ground';
import {RenderCtx} from './DepthStage';

const rng = (seed: number) => {
  let s = seed * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

/** Transform meter→layar: asal di titik kontak, y meter ke atas. */
const meterTransform = (p: Placement) =>
  `translate(${p.xPx} ${p.yFootPx}) scale(${p.ppm} ${-p.ppm})`;

export const GrassTuftM: React.FC<{
  p: Placement;
  ctx: RenderCtx;
  seed?: number;
  color?: string;
  dark?: string;
}> = ({p, ctx, seed = 1, color = '#5d8a4a', dark = '#3e6334'}) => {
  const w = p.widthPx / p.ppm;
  const h = p.heightM;
  if (ctx.mode === 'id') {
    return (
      <g transform={meterTransform(p)}>
        <polygon
          points={`${-w / 2},0 ${-w / 2},${h * 0.72} ${-w / 4},${h} 0,${h * 0.8} ${w / 4},${h} ${w / 2},${h * 0.72} ${w / 2},0`}
          fill={ctx.idColor}
        />
      </g>
    );
  }
  const rand = rng(seed);
  const sway = Math.sin(ctx.frame / ctx.fps * 1.7 + seed) * 0.02;
  const blades = Array.from({length: 56}, (_, i) => {
    const bx = (rand() - 0.5) * w;
    const bh = h * (0.45 + rand() * 0.55);
    const lean = (rand() - 0.5) * 0.22 + sway;
    const bw = 0.005 + rand() * 0.007;
    return (
      <path
        key={i}
        d={`M ${bx - bw} 0 Q ${bx + lean * 0.4} ${bh * 0.6} ${bx + lean} ${bh} Q ${bx + bw} ${bh * 0.55} ${bx + bw} 0 Z`}
        fill={i % 3 === 0 ? dark : i % 3 === 1 ? color : '#74a35c'}
        opacity={0.92}
      />
    );
  });
  return (
    <g transform={meterTransform(p)}>
      <ellipse cx={0} cy={0.005} rx={w * 0.52} ry={h * 0.09} fill={dark} opacity={0.55} />
      {blades}
    </g>
  );
};

export const ShrubM: React.FC<{
  p: Placement;
  ctx: RenderCtx;
  seed?: number;
  color?: string;
  dark?: string;
}> = ({p, ctx, seed = 2, color = '#4a7a52', dark = '#33573c'}) => {
  const w = p.widthPx / p.ppm;
  const h = p.heightM;
  if (ctx.mode === 'id') {
    return (
      <g transform={meterTransform(p)}>
        <ellipse cx={0} cy={h * 0.45} rx={w / 2} ry={h * 0.5} fill={ctx.idColor} />
      </g>
    );
  }
  const rand = rng(seed);
  const blobs = Array.from({length: 9}, (_, i) => {
    const bx = (rand() - 0.5) * w * 0.8;
    const by = h * (0.3 + rand() * 0.45);
    const r = h * (0.24 + rand() * 0.2);
    return <circle key={i} cx={bx} cy={by} r={r} fill={i % 2 ? dark : color} opacity={0.95} />;
  });
  return <g transform={meterTransform(p)}>{blobs}</g>;
};

export const RockM: React.FC<{
  p: Placement;
  ctx: RenderCtx;
  seed?: number;
}> = ({p, ctx, seed = 3}) => {
  const w = p.widthPx / p.ppm;
  const h = p.heightM;
  const rand = rng(seed);
  const pts: Array<[number, number]> = [
    [-w / 2, 0],
    [-w * 0.42, h * (0.45 + rand() * 0.2)],
    [-w * 0.15, h * (0.85 + rand() * 0.15)],
    [w * 0.18, h],
    [w * 0.44, h * (0.5 + rand() * 0.2)],
    [w / 2, 0],
  ];
  const poly = pts.map(([x, y]) => `${x},${y}`).join(' ');
  if (ctx.mode === 'id') {
    return (
      <g transform={meterTransform(p)}>
        <polygon points={poly} fill={ctx.idColor} />
      </g>
    );
  }
  return (
    <g transform={meterTransform(p)}>
      <polygon points={poly} fill="#7a7f72" />
      <polygon
        points={`${-w * 0.15},${h * 0.9} ${w * 0.18},${h} ${w * 0.1},${h * 0.35} ${-w * 0.2},${h * 0.4}`}
        fill="#969b8a"
      />
      <polygon
        points={`${w * 0.18},${h} ${w * 0.44},${h * 0.55} ${w / 2},0 ${w * 0.1},${h * 0.35}`}
        fill="#5d6257"
      />
      <path
        d={`M ${-w * 0.3} ${h * 0.55} q ${w * 0.12} ${h * 0.08} ${w * 0.2} ${-h * 0.05}`}
        stroke="#4c5147"
        strokeWidth={0.02}
        fill="none"
        opacity={0.6}
      />
    </g>
  );
};

export const TreeM: React.FC<{
  p: Placement;
  ctx: RenderCtx;
  seed?: number;
  color?: string;
  dark?: string;
}> = ({p, ctx, seed = 4, color = '#3f6b4a', dark = '#2c4f38'}) => {
  const w = p.widthPx / p.ppm;
  const h = p.heightM;
  if (ctx.mode === 'id') {
    return (
      <g transform={meterTransform(p)}>
        <rect x={-0.09} y={0} width={0.18} height={h * 0.55} fill={ctx.idColor} />
        <ellipse cx={0} cy={h * 0.72} rx={w / 2} ry={h * 0.3} fill={ctx.idColor} />
      </g>
    );
  }
  const rand = rng(seed);
  const sway = Math.sin(ctx.frame / ctx.fps * 0.9 + seed * 2) * 0.03;
  const blobs = Array.from({length: 17}, (_, i) => {
    const bx = (rand() - 0.5) * w * 0.85 + sway;
    const by = h * (0.58 + rand() * 0.34);
    const r = w * (0.11 + rand() * 0.12);
    return <circle key={i} cx={bx} cy={by} r={r} fill={i % 2 ? dark : color} opacity={0.96} />;
  });
  return (
    <g transform={meterTransform(p)}>
      <path
        d={`M -0.14 0 L -0.05 ${h * 0.62} L 0.05 ${h * 0.62} L 0.16 0 Z`}
        fill="#5a4232"
      />
      <path
        d={`M 0 ${h * 0.45} Q ${-w * 0.22} ${h * 0.62} ${-w * 0.3} ${h * 0.74}`}
        stroke="#5a4232"
        strokeWidth={0.07}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M 0 ${h * 0.5} Q ${w * 0.2} ${h * 0.66} ${w * 0.28} ${h * 0.78}`}
        stroke="#5a4232"
        strokeWidth={0.06}
        fill="none"
        strokeLinecap="round"
      />
      {blobs}
    </g>
  );
};
