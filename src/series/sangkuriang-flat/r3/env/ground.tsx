import React, {useId} from 'react';
import {blobPath, DAY_LIGHT, EnvProps, seededRand, smoothOpen, tone, useEnvFrame} from './types';
import {GrassTuft} from './trees';

/**
 * Tanah bertekstur (prompt §4.2): hamparan clearing/lantai hutan dengan
 * bintik tanah, kerikil, rumput variasi tinggi, jalan setapak tanah
 * merah vulkanik (riset 03 §3 tepi berlumpur tanah merah), genangan
 * memantulkan langit, tepi sungai/danau berlumpur + garis buih.
 * GroundBand: origin = tengah tepi atas hamparan, mengisi ke bawah.
 */

export const GroundBand: React.FC<EnvProps & {
  width?: number; depth?: number; base?: string; grass?: number; curve?: number;
}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1,
  width = 1200, depth = 420, base = '#5C7048', grass = 1, curve = 26,
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 149);
  const top: Array<[number, number]> = [
    [-width / 2, curve * 0.4], [-width * 0.3, -curve * 0.5], [-width * 0.08, curve * 0.25],
    [width * 0.16, -curve * 0.6], [width * 0.36, curve * 0.3], [width / 2, -curve * 0.2],
  ];
  const body = smoothOpen(top) + ` L${width / 2},${depth} L${-width / 2},${depth} Z`;
  const blotches = Array.from({length: 26}, () => ({
    cx: (rnd() - 0.5) * width * 0.96, cy: rnd() * depth * 0.94,
    rx: 40 + rnd() * 130, ry: 10 + rnd() * 30, sd: Math.floor(rnd() * 999), lit: rnd(),
  }));
  const pebbles = Array.from({length: 70}, () => ({
    cx: (rnd() - 0.5) * width * 0.97, cy: 8 + rnd() * depth * 0.92,
    rx: 2.5 + rnd() * 6.5, ry: 1.6 + rnd() * 3.4, lit: rnd(),
  }));
  const tufts = Array.from({length: Math.round(14 * grass)}, (_, i) => ({
    dx: (rnd() - 0.5) * width * 0.94, dy: 16 + rnd() * depth * 0.8,
    sc: 0.55 + rnd() * 0.9, sd: seed * 20 + i,
  })).sort((a, b) => a.dy - b.dy);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={`gb${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={tone(base, light, 0.45)} />
          <stop offset="38%" stopColor={tone(base, light, -0.05)} />
          <stop offset="100%" stopColor={tone(base, light, -0.85)} />
        </linearGradient>
        <clipPath id={`gbc${id}`}><path d={body} /></clipPath>
      </defs>
      <path d={body} fill={`url(#gb${id})`} />
      <g clipPath={`url(#gbc${id})`}>
        {blotches.map((b, i) => (
          <path key={i} d={blobPath(b.cx, b.cy, b.rx, b.ry, b.sd, 0.45, 9)} fill={b.lit > 0.5 ? tone('#8A6F4A', light, 0.25) : tone('#33503C', light, -0.35)} opacity={0.4} />
        ))}
        {pebbles.map((p, i) => (
          <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill={p.lit > 0.5 ? tone('#9A9484', light, 0.7) : tone('#4A463C', light, -0.4)} opacity={0.75} />
        ))}
        {/* Cahaya belang menembus kanopi (siang hutan) */}
        {light.ambient < 0.4 && Array.from({length: 7}, (_, i) => {
          const cx = -width * 0.42 + i * width * 0.14 + Math.sin(f / 30 * 0.4 + i * 2) * 9;
          return <path key={i} d={blobPath(cx, depth * (0.16 + (i % 3) * 0.2), 66, 17, seed * 7 + i, 0.5, 8)} fill={light.key.color} opacity={0.16 * light.key.intensity} />;
        })}
      </g>
      <path d={smoothOpen(top)} fill="none" stroke={tone(base, light, 1.1)} strokeWidth={3} opacity={0.55} />
      {tufts.map((t, i) => (
        <GrassTuft key={i} x={t.dx} y={t.dy} scale={t.sc} seed={t.sd} frame={f} light={light} width={80} blades={20} />
      ))}
    </g>
  );
};

/** Jalan setapak tanah berkelok menuju horizon (perantauan 3C): menyempit perspektif, tepi rumput + kerikil. */
export const DirtPath: React.FC<EnvProps & {length?: number; widthNear?: number; bend?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1,
  length = 520, widthNear = 190, bend = 130,
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 151);
  const center = (t: number): [number, number] => [Math.sin(t * 2.1) * bend * t + bend * t * t * 0.7, -length * t];
  const half = (t: number) => (widthNear / 2) * Math.pow(1 - t, 1.35) + 7;
  const left: Array<[number, number]> = [];
  const right: Array<[number, number]> = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const [cx, cy] = center(t);
    left.push([cx - half(t), cy]);
    right.push([cx + half(t), cy]);
  }
  const body = smoothOpen(left) + ' ' + smoothOpen([...right].reverse()).replace(/^M/, 'L') + ' Z';
  const stones = Array.from({length: 34}, () => {
    const t = Math.pow(rnd(), 1.4);
    const [cx, cy] = center(t);
    return {cx: cx + (rnd() - 0.5) * half(t) * 1.7, cy: cy + (rnd() - 0.5) * 12, r: (2 + rnd() * 5) * (1 - t * 0.7), lit: rnd()};
  });
  const ruts = [-0.42, 0.42].map((off) =>
    smoothOpen(Array.from({length: 9}, (_, i) => {
      const t = i / 8;
      const [cx, cy] = center(t);
      return [cx + off * half(t), cy] as [number, number];
    })),
  );
  const edgeGrass = Array.from({length: 12}, (_, i) => {
    const t = 0.06 + (i / 12) * 0.8;
    const [cx, cy] = center(t);
    const side = i % 2 === 0 ? -1 : 1;
    return {dx: cx + side * (half(t) + 16), dy: cy + 6, sc: 0.5 + (1 - t) * 0.7, sd: seed * 30 + i};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <path d={body} fill={tone('#9A7B52', light, 0.1)} />
      <path d={body} fill="none" stroke={tone('#6E5636', light, -0.35)} strokeWidth={4} opacity={0.55} />
      <g fill="none" stroke={tone('#77592F', light, -0.3)} strokeWidth={7} opacity={0.5} strokeLinecap="round">
        {ruts.map((d, i) => <path key={i} d={d} />)}
      </g>
      {stones.map((st, i) => (
        <ellipse key={i} cx={st.cx} cy={st.cy} rx={st.r * 1.5} ry={st.r} fill={st.lit > 0.5 ? tone('#B09A72', light, 0.7) : tone('#6E5636', light, -0.3)} opacity={0.85} />
      ))}
      {edgeGrass.map((g, i) => (
        <GrassTuft key={i} x={g.dx} y={g.dy} scale={g.sc} seed={g.sd} frame={f} light={light} width={64} blades={16} />
      ))}
    </g>
  );
};

/** Genangan: cermin langit kecil bertepi lumpur, riak halus. */
export const Puddle: React.FC<EnvProps & {w?: number; skyColor?: string}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1, w = 190, skyColor = '#BFD9D2',
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const shape = blobPath(0, 0, w / 2, w * 0.17, seed * 157, 0.3, 12);
  const glints = Array.from({length: 9}, (_, i) => {
    const t = i / 9;
    return {y: -w * 0.1 + t * w * 0.2, len: w * (0.12 + 0.3 * Math.sin(t * Math.PI)), off: Math.sin(f / 30 * 2.2 + i * 1.7) * 7};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <defs>
        <clipPath id={`pd${id}`}><path d={shape} /></clipPath>
        <linearGradient id={`pdg${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={tone(skyColor, light, 0.5)} />
          <stop offset="100%" stopColor={tone('#4E7E8C', light, -0.2)} />
        </linearGradient>
      </defs>
      <path d={blobPath(0, 3, w * 0.56, w * 0.2, seed * 157 + 4, 0.34, 12)} fill={tone('#5E4630', light, -0.45)} opacity={0.85} />
      <path d={shape} fill={`url(#pdg${id})`} />
      <g clipPath={`url(#pd${id})`} stroke="#FFFFFF" strokeLinecap="round">
        {glints.map((g, i) => (
          <line key={i} x1={-g.len / 2 + g.off} y1={g.y} x2={g.len / 2 + g.off} y2={g.y} strokeWidth={2.4} opacity={0.35} />
        ))}
      </g>
      <path d={shape} fill="none" stroke={tone('#D8E4E2', light, 0.7)} strokeWidth={2.2} opacity={0.5} />
    </g>
  );
};

/** Tepi air: pita lumpur tanah merah + garis buih beranimasi + kerikil basah. Origin tengah tepi air. */
export const ShoreEdge: React.FC<EnvProps & {width?: number; depth?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1, width = 1200, depth = 110,
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 163);
  const wave = (amp: number, ph: number): Array<[number, number]> =>
    Array.from({length: 13}, (_, i) => [
      -width / 2 + (i / 12) * width,
      Math.sin(i * 1.35 + ph) * amp + Math.sin(f / 30 * 1.6 + i * 0.8) * 2.4,
    ]);
  const mud = smoothOpen(wave(13, seed)) + ` L${width / 2},${depth} L${-width / 2},${depth} Z`;
  const wet = smoothOpen(wave(9, seed + 2).map(([px, py]) => [px, py + depth * 0.34] as [number, number])) +
    ` L${width / 2},${depth} L${-width / 2},${depth} Z`;
  const pebbles = Array.from({length: 46}, () => ({
    cx: (rnd() - 0.5) * width * 0.97, cy: 10 + rnd() * depth * 0.85, r: 2.4 + rnd() * 5.5, lit: rnd(),
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <path d={mud} fill={tone('#7A5638', light, -0.15)} />
      <path d={wet} fill={tone('#4E3826', light, -0.45)} opacity={0.85} />
      {pebbles.map((p, i) => (
        <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.r * 1.5} ry={p.r} fill={p.lit > 0.5 ? tone('#9A9484', light, 0.6) : tone('#3E3428', light, -0.3)} opacity={0.8} />
      ))}
      <path d={smoothOpen(wave(13, seed))} fill="none" stroke={tone('#E8EFEA', light, 0.8)} strokeWidth={4.4} opacity={0.75} strokeLinecap="round" />
      <path d={smoothOpen(wave(10, seed + 5).map(([px, py]) => [px, py - 13] as [number, number]))} fill="none" stroke={tone('#E8EFEA', light, 0.6)} strokeWidth={2.6} opacity={0.4} strokeLinecap="round" />
    </g>
  );
};
