/**
 * atmosphere.tsx — Atmosfer volumetrik ronde 4 (Bagian I) + aturan anti-keruh.
 *
 * KENAPA 1A/1B RONDE 3 KERUH: Bloom radial radius ~470px screen di atas
 * subjek + FogLayer di atas subjek + halo bulan besar bertumpuk; subjek
 * kehilangan kontras karena cahaya tambahan menutupi bidang subjek.
 *
 * ATURAN RONDE 4 (ditegakkan di kode, bukan sekadar anjuran):
 *  1. Kabut HANYA di antara layer kedalaman (di belakang subjek), tidak
 *     pernah sebagai overlay sekujur frame di atas subjek. Opacity kabut
 *     di-clamp <= 0.42.
 *  2. Glow sumber terang radius di-clamp <= 190px dengan falloff curam
 *     (threshold-like): di 45% radius intensitas tinggal ~6%. Bloom
 *     sungguhan (bright-pass) ada di post.tsx — itu yang menyebar cahaya
 *     hanya dari piksel yang memang terang.
 *  3. Hamburan cahaya di kabut (scatter) hanya di dalam pita kabut dan
 *     dekat sumbernya, bukan sekujur frame.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {seededRand} from '../../design/util';
import {clamp01, flickerAt, lerp, noiseSigned, withAlpha} from '../../r3/light';
import {useSvgId} from './texture';

export const FOG_MAX_OPACITY = 0.42;
export const GLOW_MAX_RADIUS = 190;

/**
 * Kabut volumetrik: alpha dari fbm turbulence (bukan gumpalan elips),
 * dua lapis bergerak berlawanan arah angin, tepi vertikal memudar.
 * Tempatkan DI ANTARA layer (mis. di depan punggungan jauh, di belakang
 * subjek). scatter: sumber cahaya yang menghambur di dalam kabut ini.
 */
export const VolumetricFog: React.FC<{
  y: number; // pusat pita kabut
  height?: number;
  color?: string;
  opacity?: number; // di-clamp <= FOG_MAX_OPACITY
  frame?: number;
  seed?: number;
  windDir?: -1 | 1;
  speed?: number; // px/detik lapis depan
  scatter?: {x: number; color: string; radius: number; intensity?: number};
}> = ({
  y,
  height = 260,
  color = '#A8B6D8',
  opacity = 0.3,
  frame: frameProp,
  seed = 31,
  windDir = 1,
  speed = 22,
  scatter,
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const fid = useSvgId('vfog');
  const t = frame / 30;
  const op = Math.min(FOG_MAX_OPACITY, opacity);
  const driftA = ((windDir * speed * t) % 720 + 720) % 720;
  const driftB = ((-windDir * speed * 0.55 * t) % 720 + 720) % 720;
  const layer = (idSuffix: string, baseFreq: string, octaves: number, layerSeed: number) => (
    <filter
      id={`${fid}${idSuffix}`}
      filterUnits="userSpaceOnUse"
      x={-760}
      y={y - height}
      width={2600}
      height={height * 2}
      colorInterpolationFilters="sRGB"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency={baseFreq}
        numOctaves={octaves}
        seed={layerSeed}
        stitchTiles="stitch"
        result="n"
      />
      {/* alpha = kurva dari kanal R noise; rgb = warna kabut */}
      <feColorMatrix
        in="n"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -0.62"
        result="a"
      />
      <feFlood floodColor={color} result="c" />
      <feComposite in="c" in2="a" operator="in" />
    </filter>
  );
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      <defs>
        {layer('a', '0.0016 0.0045', 4, seed)}
        {layer('b', '0.0028 0.0075', 4, seed + 19)}
        <linearGradient id={`${fid}fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="30%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
        <mask
          id={`${fid}mask`}
          maskUnits="userSpaceOnUse"
          x={0}
          y={y - height / 2}
          width={1080}
          height={height}
        >
          <rect x={0} y={y - height / 2} width={1080} height={height} fill={`url(#${fid}fade)`} />
        </mask>
        {scatter && (
          <radialGradient id={`${fid}sc`}>
            <stop offset="0%" stopColor={scatter.color} stopOpacity={0.5 * (scatter.intensity ?? 1)} />
            <stop offset="42%" stopColor={scatter.color} stopOpacity={0.16 * (scatter.intensity ?? 1)} />
            <stop offset="100%" stopColor={scatter.color} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <g mask={`url(#${fid}mask)`}>
        <g transform={`translate(${-720 + driftA} 0)`} opacity={op}>
          <rect x={-40} y={y - height / 2} width={2520} height={height} filter={`url(#${fid}a)`} />
        </g>
        <g transform={`translate(${-720 + driftB} 0)`} opacity={op * 0.72}>
          <rect x={-40} y={y - height / 2} width={2520} height={height} filter={`url(#${fid}b)`} />
        </g>
        {scatter && (
          <ellipse
            cx={scatter.x}
            cy={y}
            rx={Math.min(scatter.radius, 420)}
            ry={height * 0.52}
            fill={`url(#${fid}sc)`}
            style={{mixBlendMode: 'screen'}}
          />
        )}
      </g>
    </svg>
  );
};

/**
 * God ray volumetrik: berkas dengan densitas noise (alpha fbm di dalam
 * berkas, bukan poligon gradien polos), screen, opacity per berkas
 * di-clamp <= 0.2, debu hanya di dalam berkas.
 */
export const GodRaysVol: React.FC<{
  originX: number;
  originY: number;
  angleDeg?: number; // arah berkas menuruni layar (vektor cos,sin)
  length?: number;
  spreadDeg?: number;
  count?: number;
  color?: string;
  opacity?: number;
  frame?: number;
  seed?: number;
  dustCount?: number;
}> = ({
  originX,
  originY,
  angleDeg = 70,
  length = 1600,
  spreadDeg = 36,
  count = 6,
  color = '#FFE9B0',
  opacity = 0.16,
  frame: frameProp,
  seed = 17,
  dustCount = 110,
}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const fid = useSvgId('rays');
  const t = frame / 30;
  const rand = seededRand(seed * 31 + 7);
  const beams = Array.from({length: count}, (_, i) => ({
    off: count === 1 ? 0 : (i / (count - 1) - 0.5) * spreadDeg,
    wTop: 20 + rand() * 46,
    wBot: 110 + rand() * 210,
    op: 0.5 + rand() * 0.7,
    swaySeed: seed + i * 29,
  }));
  const geom = (b: (typeof beams)[number]) => {
    const sway = noiseSigned(b.swaySeed, t * 0.14) * 2.2;
    const rad = ((angleDeg + b.off + sway) * Math.PI) / 180;
    return {
      dx: Math.cos(rad),
      dy: Math.sin(rad),
      breathe: 0.78 + 0.22 * noiseSigned(b.swaySeed + 5, t * 0.26),
    };
  };
  const dustRand = seededRand(seed * 7 + 1);
  const motes = Array.from({length: dustCount}, () => ({
    beam: Math.floor(dustRand() * count),
    along: dustRand(),
    lateral: dustRand() * 2 - 1,
    size: 1.1 + dustRand() * 2.6,
    driftSeed: Math.floor(dustRand() * 10000),
    fall: 0.006 + dustRand() * 0.016,
  }));
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
    >
      <defs>
        <linearGradient id={`${fid}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={1} />
          <stop offset="52%" stopColor={color} stopOpacity={0.42} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        {/* densitas berkas = fbm: berkas tidak rata seperti cahaya di kabut */}
        <filter id={`${fid}den`} x="-20%" y="-6%" width="140%" height="112%" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.004 0.0016"
            numOctaves={3}
            seed={seed + 3}
            result="n"
          />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.15 0 0 0 -0.28"
            result="density"
          />
          <feComposite in="SourceGraphic" in2="density" operator="in" result="dense" />
          <feGaussianBlur in="dense" stdDeviation={13} />
        </filter>
      </defs>
      <g filter={`url(#${fid}den)`}>
        {beams.map((b, i) => {
          const g = geom(b);
          const px = -g.dy;
          const py = g.dx;
          const tipX = originX + g.dx * length;
          const tipY = originY + g.dy * length;
          const pts = [
            `${originX - px * b.wTop},${originY - py * b.wTop}`,
            `${originX + px * b.wTop},${originY + py * b.wTop}`,
            `${tipX + px * b.wBot},${tipY + py * b.wBot}`,
            `${tipX - px * b.wBot},${tipY - py * b.wBot}`,
          ].join(' ');
          return (
            <polygon
              key={i}
              points={pts}
              fill={`url(#${fid}g)`}
              opacity={Math.min(0.2, opacity) * b.op * g.breathe}
            />
          );
        })}
      </g>
      {motes.map((m, i) => {
        const b = beams[m.beam];
        const g = geom(b);
        const along = (m.along + t * m.fall) % 1;
        const halfW = lerp(b.wTop, b.wBot, along) * 0.9;
        const cx =
          originX + g.dx * length * along - g.dy * m.lateral * halfW +
          noiseSigned(m.driftSeed, t * 0.5) * 8;
        const cy =
          originY + g.dy * length * along + g.dx * m.lateral * halfW +
          noiseSigned(m.driftSeed + 4, t * 0.42) * 6;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * noiseSigned(m.driftSeed + 8, t * 1.7));
        return (
          <circle
            key={`d${i}`}
            cx={cx}
            cy={cy}
            r={m.size}
            fill="#FFF3CF"
            opacity={0.8 * tw * (1 - along * 0.5)}
          />
        );
      })}
    </svg>
  );
};

/**
 * Glow sumber terang TERKENDALI: radius di-clamp <= 190px, falloff curam.
 * Ini pengganti Bloom ronde 3 (radius 430–820, falloff landai = keruh).
 * Untuk sebaran cahaya dari piksel terang sungguhan pakai bloom
 * bright-pass di <PostStack>.
 */
export const ControlledBloom: React.FC<{
  x: number;
  y: number;
  radius?: number;
  color?: string;
  intensity?: number; // di-clamp <= 0.85
  frame?: number;
  flickerSeed?: number;
}> = ({x, y, radius = 130, color = '#FFB35C', intensity = 0.7, frame: frameProp, flickerSeed}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('cbloom');
  const r = Math.min(GLOW_MAX_RADIUS, radius);
  const inten = Math.min(0.85, intensity);
  const fl = flickerSeed !== undefined ? flickerAt(frame, flickerSeed).intensity : 1;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}
    >
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.92 * inten * fl} />
          <stop offset="16%" stopColor={color} stopOpacity={0.52 * inten * fl} />
          <stop offset="42%" stopColor={color} stopOpacity={0.13 * inten * fl} />
          <stop offset="72%" stopColor={color} stopOpacity={0.03 * inten * fl} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${gid})`} />
    </svg>
  );
};

/** Genangan cahaya praktikal di permukaan (tanah/air): elips screen
 *  ter-clamp, flicker mengikuti sumbernya. Gambar di atas permukaan,
 *  di bawah subjek. */
export const LightPool: React.FC<{
  x: number;
  y: number;
  rx: number;
  ry?: number;
  color?: string;
  intensity?: number;
  frame?: number;
  flickerSeed?: number;
}> = ({x, y, rx, ry, color = '#FFB35C', intensity = 0.55, frame: frameProp, flickerSeed}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const gid = useSvgId('pool');
  const fl = flickerSeed !== undefined ? flickerAt(frame, flickerSeed).intensity : 1;
  const inten = Math.min(0.8, intensity) * fl;
  return (
    <>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor={color} stopOpacity={inten} />
          <stop offset="55%" stopColor={color} stopOpacity={inten * 0.38} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse
        cx={x}
        cy={y}
        rx={rx}
        ry={ry ?? rx * 0.34}
        fill={`url(#${gid})`}
        style={{mixBlendMode: 'screen'}}
      />
    </>
  );
};

/** Hujan berlapis kedalaman: 3 lapis (jauh tipis/blur, dekat tebal),
 *  miring mengikuti angin, kecepatan jatuh terhitung dari frame. */
export const RainLayers: React.FC<{
  frame?: number;
  windDir?: -1 | 1;
  intensity?: number; // 0..1 kerapatan
  color?: string;
  seed?: number;
}> = ({frame: frameProp, windDir = 1, intensity = 0.6, color = '#CFE0F2', seed = 23}) => {
  const current = useCurrentFrame();
  const frame = frameProp ?? current;
  const t = frame / 30;
  const layers = [
    {n: 130, len: 26, wdt: 1.1, speed: 620, op: 0.16, blur: 1.6},
    {n: 95, len: 44, wdt: 1.7, speed: 880, op: 0.26, blur: 0.7},
    {n: 55, len: 72, wdt: 2.6, speed: 1250, op: 0.4, blur: 0},
  ];
  const slant = windDir * 0.16;
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      {layers.map((L, li) => {
        const rand = seededRand(seed * 101 + li * 17);
        const drops = Array.from({length: Math.round(L.n * intensity)}, () => ({
          x0: rand() * 1300 - 110,
          y0: rand() * 2100,
          sp: 0.85 + rand() * 0.3,
        }));
        return (
          <g
            key={li}
            stroke={color}
            strokeWidth={L.wdt}
            strokeLinecap="round"
            opacity={L.op}
            style={L.blur > 0 ? {filter: `blur(${L.blur}px)`} : undefined}
          >
            {drops.map((d, i) => {
              const y = ((d.y0 + L.speed * d.sp * t) % 2100) - 90;
              const x = d.x0 + slant * (y + 90);
              return (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={x - slant * L.len}
                  y2={y - L.len}
                  opacity={0.5 + hashFade(i)}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

const hashFade = (i: number): number => ((i * 2654435761) % 1000) / 2000;

export {clamp01, withAlpha};
