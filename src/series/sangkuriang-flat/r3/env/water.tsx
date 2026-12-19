import React, {useId} from 'react';
import {DAY_LIGHT, EnvProps, seededRand, smoothOpen, tone, useEnvFrame} from './types';

/**
 * Air hidup (prompt §3.6): pantulan langit terdistorsi riak, jalur kilau
 * bulan (garis horizontal pendek terputus melebar ke penonton, teknik
 * T13 bible), kolom pantulan obor bergelombang, riak melingkar sentuhan,
 * buih tepi, gelombang + percikan parabola benturan perahu.
 * WaterSurface origin = tengah tepi jauh permukaan, mengisi ke bawah.
 */

export type WaterReflection = {x: number; color: string; width?: number; strength?: number};
export type Ripple = {x: number; y: number; t0: number}; // t0 = frame mulai sentuhan

export const WaterSurface: React.FC<EnvProps & {
  width?: number; depth?: number;
  skyColor?: string; deepColor?: string;
  /** x lokal jalur kilau bulan; null = tanpa */
  moonGlitterX?: number | null;
  reflections?: WaterReflection[];
  ripples?: Ripple[];
  foamEdge?: boolean;
}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1,
  width = 1240, depth = 460, skyColor = '#7FA8A0', deepColor = '#14303E',
  moonGlitterX = null, reflections = [], ripples = [], foamEdge = true,
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 223);
  // Riak latar: garis pendek tersebar, bergeser halus
  const ripplesBg = Array.from({length: 90}, () => ({
    rx: (rnd() - 0.5) * width * 0.97, ry: Math.pow(rnd(), 1.25) * depth * 0.96,
    len: 14 + rnd() * 54, ph: rnd() * 6.3, lit: rnd(),
  }));
  const glitter = moonGlitterX === null ? [] : Array.from({length: 46}, (_, i) => {
    const t = i / 45;
    const gy = 8 + Math.pow(t, 1.35) * depth * 0.94;
    const spread = 16 + t * 150;
    const wob = Math.sin(f / 30 * 3.1 + i * 1.93) * (4 + t * 15);
    return {
      gx: moonGlitterX + wob + (rnd() - 0.5) * spread * 0.7, gy,
      len: (12 + t * 64) * (0.55 + rnd() * 0.8), o: (0.28 + t * 0.62) * (0.6 + 0.4 * Math.sin(f / 30 * 5.3 + i * 2.7)),
    };
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={`ws${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={tone(skyColor, light, 0.35)} />
          <stop offset="34%" stopColor={tone(deepColor, light, 0.25)} />
          <stop offset="100%" stopColor={tone(deepColor, light, -0.55)} />
        </linearGradient>
        <clipPath id={`wsc${id}`}><rect x={-width / 2} y={0} width={width} height={depth} /></clipPath>
      </defs>
      <rect x={-width / 2} y={0} width={width} height={depth} fill={`url(#ws${id})`} />
      <g clipPath={`url(#wsc${id})`}>
        {/* Pantulan massa gelap hutan/gunung di tepi jauh, terdistorsi */}
        <path
          d={smoothOpen(Array.from({length: 13}, (_, i) => [
            -width / 2 + (i / 12) * width,
            depth * 0.13 + Math.sin(i * 1.7 + f / 30 * 1.3) * 7,
          ] as [number, number])) + ` L${width / 2},0 L${-width / 2},0 Z`}
          fill={tone('#12262B', light, -0.3)} opacity={0.5}
        />
        <g strokeLinecap="round">
          {ripplesBg.map((r, i) => {
            const drift = Math.sin(f / 30 * 1.8 + r.ph) * 8;
            return (
              <line
                key={i} x1={r.rx - r.len / 2 + drift} y1={r.ry} x2={r.rx + r.len / 2 + drift} y2={r.ry}
                stroke={r.lit > 0.55 ? tone(skyColor, light, 1.1) : tone(deepColor, light, -0.7)}
                strokeWidth={2.2 + (r.ry / depth) * 2.6} opacity={0.34}
              />
            );
          })}
        </g>
        {/* Kolom pantulan obor/practical: garis jingga bergelombang melebar */}
        {reflections.map((refl, ri) => (
          <g key={ri} strokeLinecap="round">
            {Array.from({length: 30}, (_, i) => {
              const t = i / 29;
              const gy = 6 + Math.pow(t, 1.3) * depth * 0.8;
              const wob = Math.sin(f / 30 * 6.4 + i * 2.2 + ri * 3) * (3 + t * 17);
              const len = ((refl.width ?? 34) * (0.5 + t * 1.5)) * (0.6 + 0.4 * Math.sin(i * 3.7 + f / 30 * 4));
              return (
                <line
                  key={i} x1={refl.x + wob - len / 2} y1={gy} x2={refl.x + wob + len / 2} y2={gy}
                  stroke={refl.color} strokeWidth={2.6 + t * 3.4}
                  opacity={(refl.strength ?? 0.8) * (0.75 - t * 0.42) * (0.7 + 0.3 * Math.sin(f / 30 * 9 + i * 1.9))}
                />
              );
            })}
          </g>
        ))}
        {/* Jalur kilau bulan */}
        <g stroke="#EAF2EE" strokeLinecap="round">
          {glitter.map((g, i) => (
            <line key={i} x1={g.gx - g.len / 2} y1={g.gy} x2={g.gx + g.len / 2} y2={g.gy} strokeWidth={2.4 + (g.gy / depth) * 3.2} opacity={Math.max(0.05, g.o)} />
          ))}
        </g>
        {/* Riak melingkar sentuhan */}
        {ripples.map((rp, ri) => {
          const age = (f - rp.t0) / 30;
          if (age < 0 || age > 2.6) return null;
          return (
            <g key={ri} fill="none" stroke={tone('#D8E4E2', light, 0.9)}>
              {[0, 0.45, 0.9].map((off, j) => {
                const a = age - off;
                if (a <= 0) return null;
                const rx = 12 + a * 74;
                return <ellipse key={j} cx={rp.x} cy={rp.y} rx={rx} ry={rx * 0.3} strokeWidth={2.8} opacity={Math.max(0, 0.75 - a * 0.32)} />;
              })}
            </g>
          );
        })}
      </g>
      {foamEdge && (
        <path
          d={smoothOpen(Array.from({length: 15}, (_, i) => [
            -width / 2 + (i / 14) * width,
            3 + Math.sin(i * 1.5 + f / 30 * 2) * 3.2,
          ] as [number, number]))}
          fill="none" stroke={tone('#E8EFEA', light, 0.85)} strokeWidth={4} opacity={0.65} strokeLinecap="round"
        />
      )}
    </g>
  );
};

/**
 * Percikan + gelombang benturan perahu: progress 0..1 fase benturan.
 * Tetes mengikuti parabola gravitasi, gelombang cincin melebar, busa.
 */
export const SplashImpact: React.FC<EnvProps & {progress?: number; width?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, opacity = 1, progress = 0.5, width = 520,
}) => {
  const rnd = seededRand(seed * 227);
  const p = Math.max(0, Math.min(1, progress));
  const drops = Array.from({length: 110}, () => {
    const vx = (rnd() - 0.5) * width * 1.15;
    const vy = 150 + rnd() * 330;
    const t = p * (0.55 + rnd() * 0.5);
    return {
      dx: vx * t, dy: -vy * t + 560 * t * t,
      r: 2.4 + rnd() * 5.6 * (1 - p * 0.4), o: Math.max(0, 1 - p * 0.85) * (0.55 + rnd() * 0.45),
    };
  }).filter((d) => d.dy < 26);
  const arcs = Array.from({length: 9}, (_, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const reach = width * (0.24 + (i % 5) * 0.09) * (0.35 + p * 0.85);
    const height = (74 + (i % 4) * 40) * Math.sin(Math.min(1, p * 1.5) * Math.PI * 0.62);
    return smoothOpen([[dir * 18, 0], [dir * reach * 0.45, -height], [dir * reach, 8]]);
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <g fill="none" strokeLinecap="round">
        {[0.35, 0.62, 0.92].map((t, i) => (
          <ellipse
            key={i} cx={0} cy={6 + i * 9} rx={width * 0.5 * t * (0.3 + p * 0.95)} ry={width * 0.085 * t * (0.3 + p * 0.95)}
            stroke={tone('#E8EFEA', light, 0.9)} strokeWidth={5 - i} opacity={0.8 - i * 0.22 - p * 0.25}
          />
        ))}
        {arcs.map((d, i) => (
          <path key={i} d={d} stroke={tone('#BFD9D2', light, 0.95)} strokeWidth={11 - (i % 3) * 2.4} opacity={0.5 - p * 0.22} />
        ))}
      </g>
      {drops.map((d, i) => (
        <circle key={i} cx={d.dx} cy={d.dy} r={d.r} fill={tone('#EAF4F0', light, 1)} opacity={d.o} />
      ))}
      {/* Busa pecah di titik benturan */}
      {Array.from({length: 26}, (_, i) => {
        const bx = (rnd() - 0.5) * width * (0.3 + p * 0.8);
        return <circle key={i} cx={bx} cy={2 + rnd() * 17} r={3.4 + rnd() * 7.5} fill="#FFFFFF" opacity={0.5 + rnd() * 0.4} />;
      })}
    </g>
  );
};

/** Aliran mata air kecil berbatu (clearing pertemuan): pita air berkelok + glint. */
export const StreamRibbon: React.FC<EnvProps & {length?: number; width?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1, length = 460, width = 64,
}) => {
  const f = useEnvFrame(frame);
  const center = (t: number): [number, number] => [Math.sin(t * 3.4 + seed) * 52 * t, -length * t];
  const half = (t: number) => (width / 2) * (1 - t * 0.55);
  const left: Array<[number, number]> = [];
  const right: Array<[number, number]> = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const [cx, cy] = center(t);
    left.push([cx - half(t), cy]);
    right.push([cx + half(t), cy]);
  }
  const body = smoothOpen(left) + ' ' + smoothOpen([...right].reverse()).replace(/^M/, 'L') + ' Z';
  const glints = Array.from({length: 22}, (_, i) => {
    const t = ((i / 22) + (f / 30) * 0.09) % 1;
    const [cx, cy] = center(t);
    return {cx: cx + Math.sin(i * 4.1) * half(t) * 0.5, cy, len: half(t) * (0.7 + (i % 3) * 0.3), o: 0.3 + 0.5 * Math.sin(t * Math.PI)};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <path d={body} fill={tone('#4E7E8C', light, 0.1)} />
      <path d={body} fill="none" stroke={tone('#E8EFEA', light, 0.8)} strokeWidth={3} opacity={0.5} />
      <g stroke={tone('#F7E3B0', light, 1)} strokeLinecap="round">
        {glints.map((g, i) => (
          <line key={i} x1={g.cx - g.len / 2} y1={g.cy} x2={g.cx + g.len / 2} y2={g.cy} strokeWidth={2.8} opacity={g.o * 0.8} />
        ))}
      </g>
    </g>
  );
};
