import React, {useId} from 'react';
import {blobPath, DAY_LIGHT, EnvProps, litSide, mix, seededRand, ShotLight, smoothOpen, tone, useEnvFrame} from './types';

/**
 * Gunung dari profil nyata (riset 03 §3): Tangkuban Parahu = stratovulkano
 * berpunggung lebar datar memanjang barat–timur seperti lambung perahu
 * terbalik, BUKAN kerucut/kubah. Kawah Ratu (mangkuk lebar abu pucat,
 * uap belerang) + Kawah Upas lebih kecil di punggung. Lereng hutan
 * pegunungan dengan alur lembah (gully) menurun, vegetasi menipis dekat
 * kawah (cantigi, tanah abu kekuningan).
 * Satuan desain: lebar ±1000, tinggi ±300 lokal. Origin = tengah kaki.
 */

const PROFILE: Array<[number, number]> = [
  [-560, 0], [-512, -30], [-452, -74], [-396, -116], [-344, -152], [-296, -184],
  [-252, -208], [-214, -226], [-178, -238], [-146, -244],
  [-112, -238], [-78, -248], [-38, -252], [8, -250], [52, -254],
  [96, -250], [140, -244], [184, -250], [228, -246], [270, -236],
  [316, -216], [364, -188], [412, -152], [458, -110], [502, -64], [540, -22], [560, 0],
];

export const TangkubanParahu: React.FC<EnvProps & {steam?: boolean; forestDetail?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1,
  steam = true, forestDetail = 1,
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 101);
  const s = litSide(light);
  const body = PROFILE.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`).join(' ') + ' Z';
  // Alur lembah menurun dari punggung: garis gelap berkelok + sisi terang tipis
  const gullies = Array.from({length: 15}, (_, i) => {
    const gx = -440 + i * 62 + rnd() * 26;
    const gy = -40 - Math.max(0, 190 - Math.abs(gx) * 0.42) * (0.55 + rnd() * 0.4);
    const pts: Array<[number, number]> = [[gx, gy]];
    let cx = gx;
    let cy = gy;
    while (cy < -14) {
      cx += (rnd() - 0.5) * 34 + Math.sign(gx) * 9;
      cy += 30 + rnd() * 26;
      pts.push([cx, Math.min(cy, -6)]);
    }
    return smoothOpen(pts);
  });
  // Tekstur kanopi lereng: bintik rumpun kecil, rapat di bawah, menipis ke kawah
  const canopy = Array.from({length: Math.round(240 * forestDetail)}, () => {
    const cx = -500 + rnd() * 1000;
    const topY = -Math.max(8, 252 - Math.pow(Math.abs(cx) / 520, 1.7) * 252);
    const cy = topY + Math.pow(rnd(), 0.6) * (-topY - 8);
    return {cx, cy, r: 3 + rnd() * 6.5, lit: rnd(), nearCrater: cy < -205};
  }).filter((c) => !(c.nearCrater && c.lit > 0.45));
  const steamPuffs = Array.from({length: 7}, (_, i) => {
    const t = ((f / 30) * 0.14 + i / 7) % 1;
    return {
      cx: 128 + Math.sin(t * 5 + i) * 16 + light.wind.dir * t * 74 * (0.4 + light.wind.strength),
      cy: -262 - t * 118, r: 15 + t * 44, o: 0.34 * (1 - t) * (0.4 + t),
    };
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={`tp${id}`} x1={s > 0 ? '0%' : '100%'} y1="0%" x2={s > 0 ? '100%' : '0%'} y2="100%">
          <stop offset="0%" stopColor={tone('#46684A', light, -0.55)} />
          <stop offset="52%" stopColor={tone('#3E5F43', light, 0.05)} />
          <stop offset="100%" stopColor={tone('#5E7D5A', light, 0.75)} />
        </linearGradient>
        <clipPath id={`tpc${id}`}><path d={body} /></clipPath>
      </defs>
      <path d={body} fill={`url(#tp${id})`} />
      <g clipPath={`url(#tpc${id})`}>
        {/* Punggungan sekunder + lembah bayangan besar */}
        <path d={smoothOpen([[-430, 0], [-300, -128], [-190, -196], [-96, -236], [-30, -150], [-90, -40], [-150, 0]]) + ' Z'} fill={tone('#243E2E', light, -0.4)} opacity={0.5} />
        <path d={smoothOpen([[330, 0], [300, -110], [356, -196], [430, -120], [470, -30], [452, 0]]) + ' Z'} fill={tone('#6E8B5A', light, 0.55)} opacity={0.4} />
        {canopy.map((c, i) => (
          <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={c.lit > 0.6 ? tone('#5E7D5A', light, 0.7) : tone('#2F4F3A', light, -0.3)} opacity={0.34} />
        ))}
        <g fill="none" strokeLinecap="round">
          {gullies.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={tone('#1E3328', light, -0.4)} strokeWidth={5} opacity={0.4} />
              <path d={d} transform={`translate(${s * 5} 0)`} stroke={tone('#7E9A68', light, 0.8)} strokeWidth={2} opacity={0.35} />
            </g>
          ))}
        </g>
        {/* Zona abu dekat kawah: tanah pucat kekuningan, vegetasi menipis */}
      </g>
      {/* Kawah Ratu: mangkuk lebar, dinding abu, dasar pucat */}
      <g>
        <path d="M48,-246 Q128,-222 210,-244 Q202,-210 152,-200 Q94,-192 58,-214 Q44,-230 48,-246 Z" fill={tone('#8E887A', light, -0.1)} />
        <path d="M72,-234 Q128,-218 186,-232 Q176,-212 140,-206 Q100,-202 80,-216 Q70,-226 72,-234 Z" fill={tone('#98917E', light, 0.15)} />
        <path d="M98,-224 Q130,-215 160,-222 Q150,-211 128,-209 Q106,-209 98,-224 Z" fill={tone('#D9D2BC', light, 0.8)} />
        <path d="M48,-246 Q128,-222 210,-244" fill="none" stroke={tone('#E4DFCE', light, 1)} strokeWidth={3.4} opacity={0.85} />
      </g>
      {/* Kawah Upas: lekuk lebih kecil & gelap di barat Ratu */}
      <g>
        <path d="M-64,-240 Q-26,-228 16,-248 Q8,-230 -22,-224 Q-54,-226 -64,-240 Z" fill={tone('#7E7868', light, -0.25)} />
        <path d="M-46,-236 Q-24,-229 0,-240 Q-6,-230 -26,-228 Q-42,-229 -46,-236 Z" fill={tone('#A39B88', light, 0.3)} />
      </g>
      {/* Rim cahaya di punggung menghadap key */}
      <path d={smoothOpen(PROFILE.slice(6, 20))} fill="none" stroke={mix(light.rim.color, '#FFFFFF', 0.15)} strokeWidth={3} opacity={0.4 * light.rim.intensity + 0.12} strokeLinecap="round" />
      {steam && (
        <g opacity={0.75}>
          {steamPuffs.map((p, i) => (
            <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.r * 1.5} ry={p.r * 0.62} fill={tone('#F2EFE6', light, 0.4)} opacity={p.o * 0.8} />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Lapisan punggungan jauh/tengah untuk atmospheric perspective.
 * atmosphere 0..1: campuran ke warna langit (jauh 0,6–0,7, tengah 0,35–0,45).
 * Profil bergerigi organik dengan lembah; bukan kubah halus.
 */
export const RidgeLayer: React.FC<EnvProps & {
  width?: number; height?: number; atmosphere?: number; skyColor?: string; base?: string; jagged?: number;
}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, opacity = 1,
  width = 1400, height = 260, atmosphere = 0.4, skyColor = '#BFD9D2', base = '#3E5F43', jagged = 1,
}) => {
  const rnd = seededRand(seed * 113);
  const peaks = 11 + Math.floor(rnd() * 5);
  const pts: Array<[number, number]> = [[-width / 2, 0]];
  let cursor = -width / 2;
  for (let i = 0; i < peaks; i++) {
    const seg = (width / peaks) * (0.55 + rnd() * 1.05);
    const envelope = Math.sin(((cursor + width / 2) / width) * Math.PI) * 0.5 + 0.5;
    const py = -height * envelope * (0.55 + rnd() * 0.42);
    pts.push([cursor + seg * 0.34, py + height * 0.05 * jagged]);
    pts.push([cursor + seg * (0.52 + rnd() * 0.2), py]);
    pts.push([cursor + seg * 0.82, py + height * (0.1 + rnd() * 0.13) * jagged]);
    cursor += seg;
    if (cursor > width / 2) break;
  }
  pts.push([width / 2, 0]);
  const fill = mix(tone(base, light, -0.1), skyColor, atmosphere);
  const fillDark = mix(tone(base, light, -0.65), skyColor, atmosphere * 0.92);
  const s = litSide(light);
  const facets = pts.slice(1, -1).filter((_, i) => i % 3 === 0).map((p, i) => (
    <path
      key={i}
      d={`M${p[0]},${p[1]} L${p[0] + s * width * 0.03},${p[1] + height * 0.4} L${p[0] + s * width * 0.008},0 L${p[0] - s * width * 0.014},0 Z`}
      fill={fillDark}
      opacity={0.28}
    />
  ));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <path d={smoothOpen(pts) + ' Z'} fill={fill} />
      {facets}
      <path d={smoothOpen(pts.slice(1, -1))} fill="none" stroke={mix(fill, '#FFFFFF', 0.35)} strokeWidth={2.4} opacity={0.35} />
    </g>
  );
};

/** Bukit dekat berumput/semak cantigi (bukit timur 7A): lereng bertekstur, bukan kubah polos. */
export const GrassyHill: React.FC<EnvProps & {width?: number; height?: number; base?: string}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1,
  width = 1100, height = 300, base = '#4E6E44',
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 127);
  const s = litSide(light);
  const profile: Array<[number, number]> = [
    [-width / 2, 0], [-width * 0.36, -height * 0.42], [-width * 0.2, -height * 0.74],
    [-width * 0.04, -height * 0.94], [width * 0.1, -height], [width * 0.26, -height * 0.86],
    [width * 0.4, -height * 0.55], [width / 2, -height * 0.12], [width / 2, 0],
  ];
  const body = smoothOpen(profile) + ' Z';
  const tufts = Array.from({length: 130}, () => {
    const cx = (rnd() - 0.5) * width * 0.94;
    const topY = -height * Math.max(0.04, 1 - Math.pow(Math.abs(cx) / (width / 2), 1.6));
    return {cx, cy: topY + rnd() * (-topY) * 0.92, l: 7 + rnd() * 13, lit: rnd(), ph: rnd() * 6};
  });
  const shrubs = Array.from({length: 16}, () => {
    const cx = (rnd() - 0.5) * width * 0.85;
    const topY = -height * Math.max(0.05, 1 - Math.pow(Math.abs(cx) / (width / 2), 1.6));
    return {cx, cy: topY + rnd() * (-topY) * 0.7, r: 13 + rnd() * 20, seed: Math.floor(rnd() * 999)};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={`gh${id}`} x1={s > 0 ? '0%' : '100%'} y1="0%" x2={s > 0 ? '100%' : '0%'} y2="100%">
          <stop offset="0%" stopColor={tone(base, light, -0.6)} />
          <stop offset="60%" stopColor={tone(base, light, 0)} />
          <stop offset="100%" stopColor={tone(base, light, 0.8)} />
        </linearGradient>
        <clipPath id={`ghc${id}`}><path d={body} /></clipPath>
      </defs>
      <path d={body} fill={`url(#gh${id})`} />
      <g clipPath={`url(#ghc${id})`}>
        {shrubs.map((sh, i) => (
          <g key={i}>
            <path d={blobPath(sh.cx, sh.cy, sh.r, sh.r * 0.72, sh.seed, 0.5, 10)} fill={tone('#3C5C3E', light, -0.35)} opacity={0.75} />
            <path d={blobPath(sh.cx + s * sh.r * 0.35, sh.cy - sh.r * 0.35, sh.r * 0.55, sh.r * 0.4, sh.seed + 3, 0.5, 9)} fill={tone('#5E7D4E', light, 0.7)} opacity={0.8} />
          </g>
        ))}
        <g strokeLinecap="round" fill="none">
          {tufts.map((t, i) => {
            const bend = Math.sin(f / 30 * 2 + t.ph) * 3 * (0.3 + light.wind.strength) * light.wind.dir;
            return (
              <path key={i} d={`M${t.cx},${t.cy} q${bend},${-t.l * 0.6} ${bend * 1.7},${-t.l}`} stroke={t.lit > 0.55 ? tone('#7E9A56', light, 0.8) : tone('#33503C', light, -0.3)} strokeWidth={2.2} opacity={0.8} />
            );
          })}
        </g>
        <path d={smoothOpen([[-width * 0.3, 0], [-width * 0.16, -height * 0.4], [-width * 0.02, -height * 0.8], [width * 0.06, -height * 0.97]])} fill="none" stroke={tone('#8A6F4A', light, 0.2)} strokeWidth={13} opacity={0.5} strokeLinecap="round" />
      </g>
      <path d={smoothOpen(profile.slice(1, -1))} fill="none" stroke={mix(light.rim.color, '#FFFFFF', 0.1)} strokeWidth={2.6} opacity={0.3 * light.rim.intensity + 0.1} />
    </g>
  );
};

export type {ShotLight};
