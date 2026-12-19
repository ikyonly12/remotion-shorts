import React, {useId} from 'react';
import {fonts} from '../../style';
import {blobPath, DAY_LIGHT, mix, seededRand, smoothClosed, smoothOpen, tone, useEnvFrame} from './types';

/**
 * Peta + aerial relief (prompt §4.2, bible §7): dari data geografis nyata
 * ronde 2 (koordinat lon/lat outline Jawa Barat + alur Citarum, dibaca
 * sebagai data dasar) digambar ULANG dengan relief: bayangan bukit
 * (hillshade sisi terang/gelap), sabuk pegunungan bertekstur, kontur
 * halus. Aerial Tangkuban Parahu: relief miring nyata — kawah Ratu
 * bertepi tidak beraturan berdinding dalam, Upas, Domas, lereng hutan
 * berfaset, Lembah Bandung + Citarum berkelok. Bukan oval.
 * Tanpa waduk modern, tanpa label kota modern.
 */

type LonLat = readonly [number, number];

const JABAR: LonLat[] = [
  [106.98, -6.09], [107.0, -6.05], [107.05, -6.0], [107.13, -5.98], [107.23, -5.99], [107.33, -6.03],
  [107.42, -6.05], [107.58, -6.12], [107.72, -6.2], [107.85, -6.23],
  [108.0, -6.27], [108.16, -6.31], [108.32, -6.33], [108.42, -6.38],
  [108.47, -6.52], [108.53, -6.67], [108.63, -6.75], [108.77, -6.81], [108.83, -6.86],
  [108.73, -6.94], [108.6, -6.98], [108.63, -7.08], [108.52, -7.16],
  [108.56, -7.27], [108.63, -7.36], [108.6, -7.46], [108.68, -7.55], [108.79, -7.63],
  [108.7, -7.7], [108.56, -7.72], [108.42, -7.77], [108.28, -7.79],
  [108.14, -7.77], [108.02, -7.74], [107.88, -7.7], [107.7, -7.65],
  [107.58, -7.61], [107.49, -7.55], [107.35, -7.47], [107.15, -7.42],
  [106.93, -7.37], [106.72, -7.35],
  [106.54, -7.33], [106.42, -7.37], [106.4, -7.26], [106.46, -7.14], [106.53, -7.07],
  [106.55, -7.0], [106.47, -6.94], [106.39, -6.96],
  [106.42, -6.82], [106.5, -6.7], [106.6, -6.6], [106.56, -6.48], [106.63, -6.39],
  [106.76, -6.38], [106.87, -6.36], [106.95, -6.3], [106.97, -6.18],
];

const CITARUM: LonLat[] = [
  [107.65, -7.21], [107.7, -7.13], [107.75, -7.05], [107.69, -7.0],
  [107.62, -6.98], [107.58, -6.95], [107.52, -6.9], [107.45, -6.88],
  [107.37, -6.91], [107.33, -6.82], [107.34, -6.7], [107.38, -6.61],
  [107.39, -6.53], [107.36, -6.44], [107.31, -6.34], [107.24, -6.22],
  [107.15, -6.09], [107.05, -5.97],
];

const LAKE_BASIN: LonLat[] = [
  [107.42, -6.9], [107.48, -6.85], [107.58, -6.86], [107.68, -6.9],
  [107.75, -6.97], [107.74, -7.04], [107.66, -7.07], [107.56, -7.04],
  [107.48, -7.01], [107.43, -6.96],
];

/** Sabuk pegunungan nyata (garis punggungan): Halimun–Salak, utara Bandung, selatan, timur. */
const BELTS: LonLat[][] = [
  [[106.48, -6.72], [106.68, -6.66], [106.88, -6.72], [107.05, -6.68]],
  [[107.28, -6.78], [107.45, -6.72], [107.6, -6.76], [107.78, -6.7], [107.95, -6.76]],
  [[107.15, -7.08], [107.38, -7.16], [107.62, -7.24], [107.88, -7.3], [108.1, -7.34]],
  [[106.66, -7.16], [106.92, -7.2], [107.16, -7.28]],
  [[107.95, -7.02], [108.16, -7.12], [108.34, -7.24], [108.48, -7.38]],
  [[107.72, -6.92], [107.92, -6.98], [108.1, -7.06]],
];

const PETA = {
  bg: '#16281E', landA: '#7C8B57', landB: '#A9B078', mountain: '#5E7048',
  sea: '#2E4A4E', river: '#4E7E8C', route: '#E8DCC2', label: '#F2E8D0', gold: '#C9A86A',
} as const;

export type PetaReliefProps = {
  /** kotak peta di kanvas scene (portrait-friendly, bukan full-frame landscape) */
  x?: number; y?: number; width?: number; height?: number;
  routeProgress?: number;
  showLabels?: boolean;
  highlightDam?: boolean;
  frame?: number;
  seed?: number;
};

export const PetaJabarRelief: React.FC<PetaReliefProps> = ({
  x = 60, y = 300, width = 960, height = 760,
  routeProgress = 1, showLabels = true, highlightDam = false, frame, seed = 1,
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const BBOX = {lonMin: 106.32, lonMax: 108.92, latTop: -5.8, latBot: -7.9};
  const COS = Math.cos((6.8 * Math.PI) / 180);
  const scale = Math.min(width / ((BBOX.lonMax - BBOX.lonMin) * COS), height / (BBOX.latTop - BBOX.latBot));
  const ox = x + (width - (BBOX.lonMax - BBOX.lonMin) * COS * scale) / 2;
  const oy = y + (height - (BBOX.latTop - BBOX.latBot) * scale) / 2;
  const px = ([lon, lat]: LonLat): [number, number] => [
    ox + (lon - BBOX.lonMin) * COS * scale,
    oy + (BBOX.latTop - lat) * scale,
  ];
  const poly = (coords: LonLat[], close = true) => {
    const pts = coords.map(px);
    return close ? smoothClosed(pts) : smoothOpen(pts);
  };
  const rnd = seededRand(seed * 229);
  const pulse = 0.5 + 0.5 * Math.sin((f / 30) * Math.PI * 2 * 0.9);
  const tangkuban = px([107.6, -6.76]);
  const dam = px([107.4, -6.9]);
  const cisanti = px(CITARUM[0]);
  const riverLabel = px([107.52, -7.06]);

  // Hillshade: arsir pendek tegak lurus punggungan, terang di barat-laut, gelap di tenggara
  const hatches: Array<{x1: number; y1: number; x2: number; y2: number; lit: boolean; o: number}> = [];
  BELTS.forEach((belt) => {
    for (let i = 0; i < belt.length - 1; i++) {
      const a = px(belt[i]);
      const b = px(belt[i + 1]);
      const steps = 44;
      for (let j = 0; j < steps; j++) {
        const t = j / steps;
        const cx = a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * 14;
        const cy = a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * 12;
        const len = 7 + rnd() * 11;
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 + (rnd() - 0.5) * 0.7;
        hatches.push({x1: cx, y1: cy, x2: cx + Math.cos(ang) * len, y2: cy + Math.sin(ang) * len, lit: Math.cos(ang) < 0.2, o: 0.25 + rnd() * 0.4});
        hatches.push({x1: cx, y1: cy, x2: cx - Math.cos(ang) * len * 0.85, y2: cy - Math.sin(ang) * len * 0.85, lit: Math.cos(ang) >= 0.2, o: 0.25 + rnd() * 0.4});
      }
    }
  });
  // Puncak-puncak berfaset di sepanjang sabuk
  const peaks: Array<{cx: number; cy: number; w: number; h: number}> = [];
  BELTS.forEach((belt) => {
    belt.forEach((pt) => {
      const [cx, cy] = px(pt);
      peaks.push({cx: cx + (rnd() - 0.5) * 30, cy: cy + (rnd() - 0.5) * 18, w: 44 + rnd() * 34, h: 28 + rnd() * 22});
    });
  });
  const grainDots = Array.from({length: 260}, () => ({
    cx: x + rnd() * width, cy: y + rnd() * height, r: 1.2 + rnd() * 2.6, lit: rnd(),
  }));

  return (
    <g>
      <defs>
        <linearGradient id={`land${id}`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={PETA.landB} />
          <stop offset="55%" stopColor={PETA.landA} />
          <stop offset="100%" stopColor="#66784A" />
        </linearGradient>
        <radialGradient id={`glow${id}`}>
          <stop offset="0%" stopColor="#FFF6DE" stopOpacity={0.95} />
          <stop offset="45%" stopColor={PETA.gold} stopOpacity={0.55} />
          <stop offset="100%" stopColor={PETA.gold} stopOpacity={0} />
        </radialGradient>
        <filter id={`soft${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id={`landc${id}`}><path d={poly(JABAR)} /></clipPath>
        <linearGradient id={`seaN${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={PETA.sea} stopOpacity={0.42} />
          <stop offset="100%" stopColor={PETA.sea} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`seaS${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={PETA.sea} stopOpacity={0} />
          <stop offset="100%" stopColor={PETA.sea} stopOpacity={0.42} />
        </linearGradient>
      </defs>

      {/* Laut utara + selatan: pita gradien, bukan oval */}
      <rect x={x - width * 0.2} y={y - height * 0.55} width={width * 1.4} height={height * 0.72} fill={`url(#seaN${id})`} />
      <rect x={x - width * 0.2} y={y + height * 0.86} width={width * 1.4} height={height * 0.72} fill={`url(#seaS${id})`} />

      {/* Bayangan jatuh daratan + daratan */}
      <path d={poly(JABAR)} fill="rgba(5,12,8,0.55)" transform="translate(13 17)" filter={`url(#soft${id})`} />
      <path d={poly(JABAR)} fill={`url(#land${id})`} />

      <g clipPath={`url(#landc${id})`}>
        {/* Dataran rendah utara lebih pucat, selatan lebih gelap berpegunungan */}
        <rect x={x} y={y} width={width} height={height * 0.3} fill="#C2C48E" opacity={0.32} filter={`url(#soft${id})`} />
        <path d={blobPath(x + width * 0.5, y + height * 0.86, width * 0.62, height * 0.3, seed * 7, 0.3, 11)} fill={PETA.mountain} opacity={0.42} />
        {BELTS.map((belt, i) => (
          <path key={`t${i}`} d={poly(belt, false)} fill="none" stroke={PETA.mountain} strokeWidth={height * 0.075} strokeLinecap="round" opacity={0.34} filter={`url(#soft${id})`} />
        ))}
        {/* Kontur halus mengelilingi sabuk */}
        {BELTS.map((belt, i) => (
          <g key={i} fill="none" stroke="#46543A" strokeLinecap="round">
            {[16, 34, 54].map((off, j) => (
              <path key={j} d={poly(belt.map(([lon, lat]) => [lon, lat - off / scale] as LonLat), false)} strokeWidth={1.8} opacity={0.34 - j * 0.09} />
            ))}
          </g>
        ))}
        {/* Hillshade arsir */}
        <g strokeLinecap="round">
          {hatches.map((h, i) => (
            <line key={i} x1={h.x1} y1={h.y1} x2={h.x2} y2={h.y2} stroke={h.lit ? '#D8DEB4' : '#3E4E34'} strokeWidth={1.7} opacity={h.o * 0.72} />
          ))}
        </g>
        {/* Puncak berfaset terang/gelap */}
        {peaks.map((p, i) => (
          <g key={i}>
            <path d={`M${p.cx - p.w / 2},${p.cy + p.h * 0.4} L${p.cx},${p.cy - p.h * 0.6} L${p.cx},${p.cy + p.h * 0.4} Z`} fill="#8A9A68" opacity={0.9} />
            <path d={`M${p.cx},${p.cy - p.h * 0.6} L${p.cx + p.w / 2},${p.cy + p.h * 0.4} L${p.cx},${p.cy + p.h * 0.4} Z`} fill="#46543A" opacity={0.9} />
          </g>
        ))}
        {grainDots.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.lit > 0.5 ? '#C2C48E' : '#55663F'} opacity={0.4} />
        ))}
        {highlightDam && <path d={poly(LAKE_BASIN)} fill={PETA.river} opacity={0.45 + pulse * 0.12} />}
      </g>
      <path d={poly(JABAR)} fill="none" stroke={PETA.label} strokeWidth={2.4} opacity={0.75} />

      {/* Sungai + rute hulu→hilir */}
      <path d={poly(CITARUM, false)} fill="none" stroke={PETA.river} strokeWidth={5.5} strokeLinecap="round" />
      {routeProgress > 0 && (
        <>
          <path d={poly(CITARUM, false)} fill="none" stroke={PETA.gold} strokeWidth={11} strokeLinecap="round" opacity={0.3} pathLength={100} strokeDasharray={`${routeProgress * 100} 100`} />
          <path d={poly(CITARUM, false)} fill="none" stroke={PETA.route} strokeWidth={4.4} strokeLinecap="round" pathLength={100} strokeDasharray={`${routeProgress * 100} 100`} />
        </>
      )}
      <circle cx={cisanti[0]} cy={cisanti[1]} r={6} fill={PETA.gold} stroke={PETA.bg} strokeWidth={2} />
      {highlightDam && <circle cx={dam[0]} cy={dam[1]} r={24 + pulse * 16} fill={`url(#glow${id})`} />}
      <circle cx={dam[0]} cy={dam[1]} r={highlightDam ? 9 : 7} fill={highlightDam ? '#FFF6DE' : PETA.gold} stroke={PETA.bg} strokeWidth={2.4} />

      {/* Tangkuban Parahu: profil datar memanjang + kawah */}
      <g>
        <path
          d={`M${tangkuban[0] - 52},${tangkuban[1] + 18} L${tangkuban[0] - 30},${tangkuban[1] - 13} L${tangkuban[0] - 12},${tangkuban[1] - 18} L${tangkuban[0] + 16},${tangkuban[1] - 17} L${tangkuban[0] + 34},${tangkuban[1] - 11} L${tangkuban[0] + 54},${tangkuban[1] + 18} Z`}
          fill={PETA.mountain} stroke={PETA.label} strokeWidth={2.2} strokeLinejoin="round"
        />
        <path d={blobPath(tangkuban[0] + 3, tangkuban[1] - 15, 13, 4.4, seed * 11, 0.4, 9)} fill={PETA.bg} opacity={0.85} />
        <path d={`M${tangkuban[0] + 10},${tangkuban[1] - 22} q6,-14 16,-18`} stroke="#F2EFE6" strokeWidth={3.4} fill="none" opacity={0.75} strokeLinecap="round" />
      </g>

      {showLabels && (
        <g fontFamily={fonts.serif} fill={PETA.label} style={{textShadow: '0 2px 8px rgba(8,18,12,0.85)'}}>
          <text x={tangkuban[0] + 66} y={tangkuban[1] - 8} fontSize={31} fontWeight={600} letterSpacing={1.1}>Gunung Tangkuban</text>
          <text x={tangkuban[0] + 66} y={tangkuban[1] + 28} fontSize={31} fontWeight={600} letterSpacing={1.1}>Parahu</text>
          <text x={riverLabel[0]} y={riverLabel[1] + 52} fontSize={33} fontStyle="italic" fontWeight={600} letterSpacing={1.4} textAnchor="middle" transform={`rotate(-4 ${riverLabel[0]} ${riverLabel[1] + 52})`}>
            Sungai Citarum
          </text>
          <text x={x + width * 0.5} y={y + height * 0.1} fontSize={27} letterSpacing={6} textAnchor="middle" opacity={0.75}>LAUT JAWA</text>
          <text x={x + width * 0.5} y={y + height * 0.99} fontSize={27} letterSpacing={6} textAnchor="middle" opacity={0.75}>SAMUDRA HINDIA</text>
        </g>
      )}
    </g>
  );
};

/**
 * Aerial relief Tangkuban Parahu masa kini (9A): pandangan miring dari
 * selatan — Lembah Bandung di bawah (petak sawah organik tidak membulat
 * berulang, Citarum berkelok), lereng hutan berfaset naik ke punggung
 * datar, Kawah Ratu mangkuk bertepi tak beraturan + Upas + Domas,
 * uap belerang, kabut lembah. Kotak gambar = x,y,width,height.
 */
export const AerialTangkuban: React.FC<{
  x?: number; y?: number; width?: number; height?: number;
  showLabels?: boolean; frame?: number; seed?: number;
}> = ({x = 0, y = 0, width = 1080, height = 1400, showLabels = true, frame, seed = 1}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 233);
  const light = DAY_LIGHT;
  const W = width;
  const H = height;
  // Garis punggung datar + lereng
  const ridgeY = y + H * 0.3;
  const footY = y + H * 0.72;
  const slope = [
    [x - 60, footY + 10], [x - 60, y + H * 0.46], [x + W * 0.08, y + H * 0.4],
    [x + W * 0.22, ridgeY + 22], [x + W * 0.38, ridgeY + 2], [x + W * 0.54, ridgeY - 10],
    [x + W * 0.7, ridgeY], [x + W * 0.86, ridgeY + 26], [x + W + 60, y + H * 0.48],
    [x + W + 60, footY + 10],
  ].map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`).join(' ') + ' Z';
  // Faset lereng: poligon radial dari kawah, terang/gelap bergantian
  const crater = {cx: x + W * 0.54, cy: ridgeY + H * 0.045, rx: W * 0.2, ry: H * 0.04};
  const facets = Array.from({length: 17}, (_, i) => {
    const a1 = Math.PI * (0.06 + (i / 17) * 0.88);
    const a2 = Math.PI * (0.06 + ((i + 1) / 17) * 0.88);
    const rOut = H * (0.34 + rnd() * 0.13);
    const p = (a: number, r: number): [number, number] => [
      crater.cx + Math.cos(a) * r * 1.55,
      crater.cy + Math.sin(a) * r,
    ];
    const [x1, y1] = p(a1, crater.ry * 2.2);
    const [x2, y2] = p(a2, crater.ry * 2.2);
    const [x3, y3] = p(a2, rOut);
    const [x4, y4] = p(a1, rOut);
    return {d: `M${x1},${y1} L${x2},${y2} L${x3},${y3} L${x4},${y4} Z`, lit: i % 2 === 0, o: 0.04 + rnd() * 0.06};
  });
  const forestDots = Array.from({length: 420}, () => {
    const cx = x + rnd() * W;
    const topAt = ridgeY + Math.pow(Math.abs(cx - crater.cx) / (W * 0.62), 1.7) * H * 0.3;
    const cy = topAt + Math.pow(rnd(), 0.7) * (footY - topAt);
    return {cx, cy, r: 2.4 + rnd() * 5, lit: rnd(), nearCrater: cy < ridgeY + H * 0.09};
  }).filter((d) => !(d.nearCrater && d.lit > 0.4));
  const gullies = Array.from({length: 13}, (_, i) => {
    const gx = x + W * (0.08 + i * 0.07) + rnd() * 26;
    const gy = ridgeY + Math.pow(Math.abs(gx - crater.cx) / (W * 0.62), 1.7) * H * 0.28 + 26;
    const pts: Array<[number, number]> = [[gx, gy]];
    let cx = gx;
    let cy = gy;
    while (cy < footY - 8) {
      cx += (rnd() - 0.5) * 40 + Math.sign(gx - crater.cx) * 12;
      cy += 44 + rnd() * 40;
      pts.push([cx, Math.min(cy, footY)]);
    }
    return smoothOpen(pts);
  });
  // Petak sawah lembah: poligon organik bervariasi (bukan oval berulang)
  const sawah: Array<{d: string; col: string}> = [];
  for (let row = 0; row < 4; row++) {
    let sx = x - 30;
    while (sx < x + W + 20) {
      const wdt = 90 + rnd() * 170;
      const sy = footY + 20 + row * H * 0.074 + (row % 2) * 16 + sx * 0.012;
      const hgt = H * (0.058 + rnd() * 0.032);
      const j = () => (rnd() - 0.5) * 26;
      sawah.push({
        d: `M${sx + j()},${sy + j() * 0.5} Q${sx + wdt / 2},${sy - 9 + j() * 0.5} ${sx + wdt + j()},${sy + j() * 0.5} Q${sx + wdt * 0.98},${sy + hgt / 2} ${sx + wdt * 0.92 + j()},${sy + hgt + j() * 0.5} Q${sx + wdt / 2},${sy + hgt + 8} ${sx + wdt * 0.06 + j()},${sy + hgt + j() * 0.5} Q${sx - 6},${sy + hgt / 2} ${sx + j()},${sy + j() * 0.5} Z`,
        col: ['#8FA85E', '#5E7D4A', '#A9B078', '#6E8B5A', '#7C9A66'][Math.floor(rnd() * 5)],
      });
      sx += wdt + 7;
    }
  }
  const citarumPts: Array<[number, number]> = [
    [x + W * 1.02, footY + H * 0.05], [x + W * 0.82, footY + H * 0.1], [x + W * 0.66, footY + H * 0.07],
    [x + W * 0.52, footY + H * 0.15], [x + W * 0.36, footY + H * 0.13], [x + W * 0.2, footY + H * 0.2],
    [x + W * 0.04, footY + H * 0.18], [x - W * 0.03, footY + H * 0.26],
  ];
  const steam = Array.from({length: 6}, (_, i) => {
    const t = ((f / 30) * 0.12 + i / 6) % 1;
    return {
      cx: crater.cx + Math.sin(t * 5 + i) * 18 + t * 90,
      cy: crater.cy - 14 - t * H * 0.13, r: 16 + t * 52, o: 0.32 * (1 - t) * (0.4 + t),
    };
  });
  const rimPts = (cx: number, cy: number, rx: number, ry: number, sd: number, n = 15): Array<[number, number]> => {
    const r = seededRand(sd);
    return Array.from({length: n}, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = 0.82 + r() * 0.36;
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as [number, number];
    });
  };
  return (
    <g>
      <defs>
        <linearGradient id={`aer${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={tone('#5E7D5A', light, 0.55)} />
          <stop offset="55%" stopColor={tone('#3E5F43', light, 0)} />
          <stop offset="100%" stopColor={tone('#2F4F3A', light, -0.45)} />
        </linearGradient>
        <clipPath id={`aerc${id}`}><path d={slope} /></clipPath>
        <filter id={`aerb${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>

      {/* Lereng gunung */}
      <path d={slope} fill={`url(#aer${id})`} />
      <g clipPath={`url(#aerc${id})`}>
        {facets.map((fc, i) => (
          <path key={i} d={fc.d} fill={fc.lit ? tone('#7E9A68', light, 0.8) : tone('#243E2E', light, -0.4)} opacity={fc.o} />
        ))}
        {forestDots.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.lit > 0.58 ? tone('#6E8B5A', light, 0.75) : tone('#2F4F3A', light, -0.35)} opacity={0.36} />
        ))}
        <g fill="none" strokeLinecap="round">
          {gullies.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={tone('#1E3328', light, -0.4)} strokeWidth={6} opacity={0.38} />
              <path d={d} transform="translate(6 0)" stroke={tone('#8FA85E', light, 0.85)} strokeWidth={2.4} opacity={0.32} />
            </g>
          ))}
        </g>
        {/* Zona abu dekat kawah */}
        <path d={blobPath(crater.cx, crater.cy + H * 0.03, crater.rx * 1.35, H * 0.05, seed * 13, 0.52, 13)} fill={tone('#A79B7E', light, 0.3)} opacity={0.2} />
      </g>

      {/* Kawah Upas (barat, lebih kecil & gelap) */}
      <g>
        <path d={smoothClosed(rimPts(crater.cx - crater.rx * 1.72, crater.cy + H * 0.012, crater.rx * 0.52, crater.ry * 0.62, seed * 17))} fill={tone('#7E7868', light, -0.2)} />
        <path d={smoothClosed(rimPts(crater.cx - crater.rx * 1.72, crater.cy + H * 0.016, crater.rx * 0.36, crater.ry * 0.42, seed * 19))} fill={tone('#57503F', light, -0.45)} />
      </g>
      {/* Kawah Domas di lereng: kolam panas kecil */}
      <g>
        <path d={blobPath(x + W * 0.24, y + H * 0.52, 44, 17, seed * 23, 0.42, 10)} fill={tone('#8E887A', light, 0.1)} />
        <path d={blobPath(x + W * 0.24, y + H * 0.52, 28, 10, seed * 29, 0.42, 9)} fill={tone('#BFD9CE', light, 0.85)} opacity={0.9} />
      </g>
      {/* Kawah Ratu: bibir tak beraturan, dinding dalam berfaset, dasar pucat */}
      <g>
        <path d={smoothClosed(rimPts(crater.cx, crater.cy, crater.rx, crater.ry, seed * 31))} fill={tone('#8E887A', light, 0.05)} />
        <path d={smoothClosed(rimPts(crater.cx, crater.cy + crater.ry * 0.16, crater.rx * 0.82, crater.ry * 0.78, seed * 37))} fill={tone('#6E6858', light, -0.3)} />
        <path d={`M${crater.cx - crater.rx * 0.8},${crater.cy} Q${crater.cx},${crater.cy + crater.ry * 0.9} ${crater.cx + crater.rx * 0.8},${crater.cy} Q${crater.cx},${crater.cy + crater.ry * 0.34} ${crater.cx - crater.rx * 0.8},${crater.cy} Z`} fill={tone('#57503F', light, -0.5)} opacity={0.85} />
        <path d={smoothClosed(rimPts(crater.cx + crater.rx * 0.06, crater.cy + crater.ry * 0.3, crater.rx * 0.5, crater.ry * 0.42, seed * 41))} fill={tone('#C4BBA2', light, 0.4)} />
        <path d={blobPath(crater.cx - crater.rx * 0.2, crater.cy + crater.ry * 0.34, crater.rx * 0.2, crater.ry * 0.2, seed * 43, 0.45, 9)} fill={tone('#C9BFA4', light, 0.4)} opacity={0.9} />
        <path d={smoothOpen(rimPts(crater.cx, crater.cy, crater.rx, crater.ry, seed * 31).slice(8, 15))} fill="none" stroke={tone('#EDE8D8', light, 1.1)} strokeWidth={4} opacity={0.85} strokeLinecap="round" />
      </g>
      {steam.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="#F2EFE6" opacity={p.o} filter={`url(#aerb${id})`} />
      ))}

      {/* Kabut lembah di kaki */}
      {[0.02, 0.09].map((off, i) => (
        <path
          key={i}
          d={blobPath(x + W * (0.36 + i * 0.3) + Math.sin(f / 30 * 0.35 + i * 2) * 16, footY + H * off, W * 0.42, H * 0.035, seed * 47 + i, 0.36, 11)}
          fill="#EEF0E8" opacity={0.5 - i * 0.14} filter={`url(#aerb${id})`}
        />
      ))}

      {/* Lembah Bandung: sawah organik + Citarum */}
      <rect x={x - 40} y={footY + 18} width={W + 80} height={H} fill={tone('#6E8B5A', light, 0.1)} />
      {sawah.map((s, i) => (
        <path key={i} d={s.d} fill={tone(s.col, light, 0.15)} stroke={tone('#46543A', light, -0.25)} strokeWidth={2.4} opacity={0.95} />
      ))}
      <path d={smoothOpen(citarumPts)} fill="none" stroke={tone('#3E6E7E', light, -0.15)} strokeWidth={17} strokeLinecap="round" opacity={0.9} />
      <path d={smoothOpen(citarumPts)} fill="none" stroke={tone('#7FA8B4', light, 0.85)} strokeWidth={5} strokeLinecap="round" opacity={0.85} strokeDasharray="26 34" strokeDashoffset={-f * 1.6} />
      {/* Rumpun pohon kampung lembah (tekstur, tanpa label kota) */}
      {Array.from({length: 30}, (_, i) => {
        const cx = x + rnd() * W;
        const cy = footY + H * (0.05 + rnd() * 0.24);
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={9 + rnd() * 13} fill={tone('#3E5F43', light, -0.25)} opacity={0.85} />
            <circle cx={cx + 6} cy={cy - 6} r={6 + rnd() * 8} fill={tone('#5E7D5A', light, 0.6)} opacity={0.85} />
          </g>
        );
      })}

      {showLabels && (
        <g fontFamily={fonts.serif} fill="#F2E8D0" style={{textShadow: '0 2px 9px rgba(10,22,14,0.9)'}}>
          <line x1={crater.cx + crater.rx * 0.7} y1={crater.cy - 8} x2={crater.cx + crater.rx * 1.25} y2={crater.cy - H * 0.075} stroke="#F2E8D0" strokeWidth={2.4} opacity={0.85} />
          <circle cx={crater.cx + crater.rx * 0.7} cy={crater.cy - 8} r={5} fill="#F2E8D0" />
          <text x={Math.min(crater.cx + crater.rx * 1.3, x + W - 430)} y={crater.cy - H * 0.085} fontSize={38} fontWeight={600} letterSpacing={1}>Gunung Tangkuban</text>
          <text x={Math.min(crater.cx + crater.rx * 1.3, x + W - 430)} y={crater.cy - H * 0.085 + 44} fontSize={38} fontWeight={600} letterSpacing={1}>Parahu</text>
          <text x={x + W * 0.6} y={footY + H * 0.185} fontSize={36} fontStyle="italic" fontWeight={600} letterSpacing={1.2} transform={`rotate(-5 ${x + W * 0.6} ${footY + H * 0.185})`}>Sungai Citarum</text>
          <text x={x + W * 0.08} y={footY + H * 0.27} fontSize={36} fontWeight={600} letterSpacing={2.4}>Lembah Bandung</text>
        </g>
      )}
      <rect x={x} y={y} width={W} height={H} fill="none" stroke={mix('#C9A86A', '#000000', 0.1)} strokeWidth={0} />
    </g>
  );
};
