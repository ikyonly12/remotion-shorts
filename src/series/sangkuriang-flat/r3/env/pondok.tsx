import React, {useId} from 'react';
import {blobPath, DAY_LIGHT, EnvProps, litSide, seededRand, smoothOpen, tone, useEnvFrame} from './types';
import {ContactShadow} from './trees';

/**
 * Pondok Dayang Sumbi (riset 03 §4, bible §3): imah panggung kecil atap
 * JOLOPONG ijuk + capit gunting, dinding bilik anyaman bambu terbaca,
 * kolong gelap, tiang di atas batu tatapakan, tangga golodog, tepas
 * depan. Bukan julang ngapak, bukan genteng. Origin = tanah tengah pondok.
 * Satuan desain: lebar ±560 (termasuk tepas), tinggi ±470.
 */

export const PondokJolopong: React.FC<EnvProps & {
  lit?: boolean; smoke?: boolean; doorOpen?: number;
}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1,
  lit = false, smoke = true, doorOpen = 0.35,
}) => {
  const f = useEnvFrame(frame);
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 167);
  const s = litSide(light);
  const floorY = -96;
  const wallTop = -282;
  const ridgeY = -452;
  const flicker = 0.86 + Math.sin(f / 30 * 9.3) * 0.07 + Math.sin(f / 30 * 23.7) * 0.05;
  const smokePuffs = Array.from({length: 8}, (_, i) => {
    const t = ((f / 30) * 0.11 + i / 8) % 1;
    return {
      cx: 168 + Math.sin(t * 6 + i * 1.4) * 13 + light.wind.dir * t * 120 * (0.35 + light.wind.strength),
      cy: ridgeY - 6 - t * 170, r: 13 + t * 46, o: 0.3 * (1 - t) * (0.35 + t),
    };
  });
  const ijukStrands = Array.from({length: 72}, (_, i) => {
    const t = i / 71;
    const ex = -296 + t * 592;
    return {
      x1: ex * 0.64, y1: ridgeY + 10,
      x2: ex + (rnd() - 0.5) * 7, y2: wallTop - 12 + rnd() * 9, lit: rnd(),
    };
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <defs>
        <pattern id={`bilik${id}`} width="17" height="17" patternUnits="userSpaceOnUse">
          <rect width="17" height="17" fill={tone('#A98A5E', light, -0.05)} />
          <path d="M0,17 L17,0 M-4,4 L4,-4 M13,21 L21,13" stroke={tone('#7A5F3A', light, -0.35)} strokeWidth={3.4} />
          <path d="M0,0 L17,17 M-4,13 L4,21 M13,-4 L21,4" stroke={tone('#C4A878', light, 0.45)} strokeWidth={2.6} />
        </pattern>
        <pattern id={`bilikD${id}`} width="17" height="17" patternUnits="userSpaceOnUse">
          <rect width="17" height="17" fill={tone('#6E5636', light, -0.3)} />
          <path d="M0,17 L17,0 M0,0 L17,17" stroke={tone('#4A3826', light, -0.45)} strokeWidth={3} />
        </pattern>
        <radialGradient id={`win${id}`}>
          <stop offset="0%" stopColor="#FFE9B0" />
          <stop offset="55%" stopColor="#F0A24A" />
          <stop offset="100%" stopColor="#B86A28" />
        </radialGradient>
        <radialGradient id={`glow${id}`}>
          <stop offset="0%" stopColor="#F0A24A" stopOpacity={0.5 * flicker} />
          <stop offset="100%" stopColor="#F0A24A" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`roof${id}`}>
          <path d={`M-302,${wallTop - 18} L302,${wallTop - 18} L196,${ridgeY} L-196,${ridgeY} Z`} />
        </clipPath>
      </defs>

      {contactShadow && <ContactShadow w={300} light={light} opacity={0.4} />}

      {/* Kolong gelap + tiang + batu tatapakan */}
      <rect x={-238} y={floorY} width={476} height={-floorY - 6} fill={tone('#1C150E', light, -0.6)} opacity={0.92} />
      {[-222, -148, -74, 0, 74, 148, 222].map((px, i) => (
        <g key={i}>
          <path d={`M${px - 9},0 L${px - 7},${floorY} L${px + 7},${floorY} L${px + 9},0 Z`} fill={tone('#5A4430', light, px * s > 0 ? 0.35 : -0.35)} />
          <path d={`M${px - 20},2 L${px - 13},-13 L${px + 4},-17 L${px + 19},-8 L${px + 16},2 Z`} fill={tone('#6E6A5E', light, -0.2)} />
        </g>
      ))}
      {/* Kayu bakar + lesung di kolong (set dressing bermakna) */}
      <FirewoodStack x={-168} y={-8} scale={0.62} seed={seed + 2} light={light} contactShadow={false} />
      <LesungAlu x={172} y={-6} scale={0.7} seed={seed + 3} light={light} contactShadow={false} />

      {/* Badan: dinding bilik + rangka kayu */}
      <rect x={-238} y={wallTop} width={476} height={floorY - wallTop} fill={`url(#bilik${id})`} />
      <rect x={s > 0 ? -238 : 62} y={wallTop} width={176} height={floorY - wallTop} fill={`url(#bilikD${id})`} opacity={0.55} />
      {[-238, -120, 0, 120, 228].map((px, i) => (
        <rect key={i} x={px} y={wallTop} width={11} height={floorY - wallTop} fill={tone('#5A4430', light, -0.25)} />
      ))}
      <rect x={-244} y={wallTop - 4} width={488} height={13} fill={tone('#4A3826', light, -0.3)} />
      <rect x={-248} y={floorY - 9} width={496} height={14} fill={tone('#6B5236', light, 0.1)} />
      {Array.from({length: 15}, (_, i) => (
        <line key={i} x1={-240 + i * 34} y1={floorY - 8} x2={-240 + i * 34} y2={floorY + 4} stroke={tone('#3E2E1E', light, -0.4)} strokeWidth={2.4} opacity={0.7} />
      ))}

      {/* Pintu + cahaya hangat dari dalam */}
      <g>
        <rect x={-44} y={wallTop + 34} width={88} height={floorY - wallTop - 34} fill={tone('#2A1E12', light, -0.5)} />
        {lit && <rect x={-44} y={wallTop + 34} width={88 * doorOpen + 14} height={floorY - wallTop - 34} fill={`url(#win${id})`} opacity={0.92 * flicker} />}
        <rect x={-44 + 88 * doorOpen} y={wallTop + 34} width={88 * (1 - doorOpen)} height={floorY - wallTop - 34} fill={tone('#6B5236', light, -0.15)} />
        {Array.from({length: 4}, (_, i) => (
          <line key={i} x1={-36 + 88 * doorOpen + i * 20} y1={wallTop + 40} x2={-36 + 88 * doorOpen + i * 20} y2={floorY - 6} stroke={tone('#3E2E1E', light, -0.4)} strokeWidth={2.4} opacity={0.65} />
        ))}
        <rect x={-50} y={wallTop + 28} width={100} height={9} fill={tone('#4A3826', light, -0.2)} />
      </g>
      {/* Jendela berpalang kayu */}
      {[-176, 128].map((wx, i) => (
        <g key={i}>
          <rect x={wx} y={wallTop + 52} width={72} height={82} fill={lit ? `url(#win${id})` : tone('#24303A', light, -0.3)} opacity={lit ? 0.95 * flicker : 1} />
          <rect x={wx} y={wallTop + 52} width={72} height={82} fill="none" stroke={tone('#4A3826', light, -0.25)} strokeWidth={7} />
          <line x1={wx + 36} y1={wallTop + 52} x2={wx + 36} y2={wallTop + 134} stroke={tone('#4A3826', light, -0.25)} strokeWidth={5} />
          <line x1={wx} y1={wallTop + 93} x2={wx + 72} y2={wallTop + 93} stroke={tone('#4A3826', light, -0.25)} strokeWidth={5} />
          {lit && <ellipse cx={wx + 36} cy={wallTop + 93} rx={96} ry={82} fill={`url(#glow${id})`} />}
        </g>
      ))}
      {lit && <ellipse cx={0} cy={floorY - 60} rx={150} ry={110} fill={`url(#glow${id})`} />}

      {/* Tepas depan: lantai papan menjorok + tiang penyangga atap */}
      <path d={`M-268,${floorY + 4} L268,${floorY + 4} L292,${floorY + 26} L-292,${floorY + 26} Z`} fill={tone('#7A5F3A', light, 0.25)} />
      {Array.from({length: 13}, (_, i) => (
        <line key={i} x1={-262 + i * 44} y1={floorY + 5} x2={-278 + i * 46} y2={floorY + 25} stroke={tone('#4A3826', light, -0.35)} strokeWidth={2.6} opacity={0.7} />
      ))}
      {[-252, 252].map((px, i) => (
        <rect key={i} x={px - 6} y={wallTop + 6} width={12} height={floorY - wallTop + 16} fill={tone('#5A4430', light, -0.2)} />
      ))}

      {/* Tangga golodog */}
      <g>
        <path d={`M-30,${floorY + 22} L-96,0 L-66,0 L-8,${floorY + 22} Z`} fill={tone('#6B5236', light, -0.1)} />
        {Array.from({length: 4}, (_, i) => {
          const t = (i + 1) / 5;
          const gx = -30 + (-82 + 30) * t;
          const gy = floorY + 22 + (-floorY - 22) * t;
          return <rect key={i} x={gx - 24} y={gy - 5} width={52} height={8} rx={3} fill={tone('#8A6F4A', light, 0.45)} transform={`rotate(24 ${gx} ${gy})`} />;
        })}
      </g>

      {/* Bayangan bawah atap di dinding */}
      <rect x={-244} y={wallTop} width={488} height={44} fill="#0E0A06" opacity={0.42} />

      {/* Atap jolopong ijuk: bidang miring depan (bubungan horizontal) + segitiga gable ujung */}
      <path d={`M-302,${wallTop - 18} L-196,${ridgeY} L-238,${wallTop + 2} Z`} fill={tone('#3E2E1E', light, s > 0 ? -0.55 : 0.4)} />
      <path d={`M302,${wallTop - 18} L196,${ridgeY} L238,${wallTop + 2} Z`} fill={tone('#4E3A28', light, s > 0 ? 0.45 : -0.55)} />
      <path d={`M-302,${wallTop - 18} L302,${wallTop - 18} L196,${ridgeY} L-196,${ridgeY} Z`} fill={tone('#5E4630', light, 0.1)} />
      <g clipPath={`url(#roof${id})`}>
        <rect x={s > 0 ? 40 : -302} y={ridgeY} width={262} height={wallTop - ridgeY} fill={tone('#8A6F4A', light, 0.75)} opacity={0.4} />
        <rect x={s > 0 ? -302 : 40} y={ridgeY} width={262} height={wallTop - ridgeY} fill="#140E08" opacity={0.34} />
        {[0.22, 0.44, 0.66, 0.86].map((t, i) => {
          const ly = ridgeY + (wallTop - 18 - ridgeY) * t;
          const lx = 196 + (302 - 196) * t;
          return (
            <path key={i} d={`M${-lx},${ly} Q0,${ly + 7} ${lx},${ly}`} fill="none" stroke={tone('#2A1E12', light, -0.4)} strokeWidth={5.5} opacity={0.5} />
          );
        })}
        <g strokeLinecap="round">
          {ijukStrands.map((st, i) => (
            <line key={i} x1={st.x1} y1={st.y1} x2={st.x2} y2={st.y2} stroke={st.lit > 0.55 ? tone('#9A7B52', light, 0.75) : tone('#33251A', light, -0.3)} strokeWidth={2.6} opacity={0.75} />
          ))}
        </g>
      </g>
      <path d={`M-302,${wallTop - 18} L302,${wallTop - 18}`} stroke={tone('#2A1E12', light, -0.4)} strokeWidth={7} strokeLinecap="round" />
      {/* Bubungan + capit gunting kedua ujung bubungan */}
      <rect x={-204} y={ridgeY - 13} width={408} height={15} rx={7} fill={tone('#6B5236', light, 0.45)} />
      {[-1, 1].map((d) => (
        <g key={d} stroke={tone('#5A4430', light, 0.35)} strokeWidth={7.5} strokeLinecap="round">
          <line x1={d * 182} y1={ridgeY + 4} x2={d * 216} y2={ridgeY - 54} />
          <line x1={d * 216} y1={ridgeY + 4} x2={d * 182} y2={ridgeY - 54} />
        </g>
      ))}
      {/* Ujung serat ijuk menjuntai di tepi atap */}
      {Array.from({length: 26}, (_, i) => {
        const fx = -292 + i * 23.4;
        const fy = wallTop - 14;
        return <path key={i} d={`M${fx},${fy} q${(rnd() - 0.5) * 6},14 ${(rnd() - 0.5) * 9},${22 + rnd() * 10}`} stroke={tone('#4E3A28', light, -0.3)} strokeWidth={3} fill="none" opacity={0.85} />;
      })}

      {smoke && smokePuffs.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={tone('#D8D4C8', light, 0.2)} opacity={p.o} />
      ))}
    </g>
  );
};

/** Alat tenun gedogan: rangka kayu, benang lungsi, kain merah sebagian teranyam, torak. */
export const GedoganLoom: React.FC<EnvProps & {clothColor?: string}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1, clothColor = '#B3231B',
}) => {
  const f = useEnvFrame(frame);
  const swayCloth = Math.sin(f / 30 * 1.8 + seed) * 2.4 * (0.3 + light.wind.strength);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={104} light={light} />}
      {[-92, 92].map((px, i) => (
        <g key={i}>
          <path d={`M${px - 8},0 L${px - 5},-148 L${px + 7},-148 L${px + 9},0 Z`} fill={tone('#5A4430', light, -0.15)} />
          <path d={`M${px},-148 L${px + (px < 0 ? -34 : 34)},0`} stroke={tone('#4A3826', light, -0.3)} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      <rect x={-102} y={-156} width={204} height={11} rx={5} fill={tone('#6B5236', light, 0.3)} />
      <rect x={-102} y={-58} width={204} height={10} rx={5} fill={tone('#6B5236', light, 0.1)} />
      {/* Benang lungsi */}
      {Array.from({length: 27}, (_, i) => (
        <line key={i} x1={-88 + i * 6.8} y1={-146} x2={-88 + i * 6.8 + swayCloth * 0.4} y2={-86} stroke={tone('#E8DCC2', light, 0.55)} strokeWidth={1.7} opacity={0.85} />
      ))}
      {/* Kain teranyam: lipatan + motif rereng diagonal */}
      <g transform={`translate(${swayCloth} 0)`}>
        <path d="M-90,-88 L90,-88 L86,-30 Q44,-20 0,-27 Q-46,-34 -86,-26 Z" fill={tone(clothColor, light, 0.15)} />
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M${-84 + i * 21},-88 L${-70 + i * 21},-28`} stroke={tone('#E8C87A', light, 0.7)} strokeWidth={3} opacity={0.75} />
        ))}
        {Array.from({length: 4}, (_, i) => (
          <path key={i} d={`M-88,${-76 + i * 14} Q0,${-70 + i * 14} 88,${-76 + i * 14}`} stroke={tone('#7E140F', light, -0.3)} strokeWidth={2.6} fill="none" opacity={0.6} />
        ))}
        <path d="M-90,-88 L90,-88 L89,-78 L-89,-78 Z" fill={tone(clothColor, light, 0.95)} opacity={0.85} />
      </g>
      {/* Torak/teropong + gulungan benang */}
      <g transform={`translate(58 -70) rotate(-14)`}>
        <path d="M-34,0 L22,-6 L38,0 L22,6 L-34,5 Q-42,0 -34,0 Z" fill={tone('#8A6F4A', light, 0.5)} />
        <ellipse cx={-2} cy={0} rx={15} ry={4.4} fill={tone('#D93A22', light, 0.7)} />
      </g>
      <circle cx={-118} cy={-16} r={17} fill={tone('#E8DCC2', light, 0.4)} />
      {Array.from({length: 5}, (_, i) => (
        <path key={i} d={`M${-133 + i * 7},-28 q4,13 0,25`} stroke={tone('#B8A888', light, -0.2)} strokeWidth={2} fill="none" opacity={0.8} />
      ))}
    </g>
  );
};

/** Tumpukan kayu bakar: gelondongan berujung lingkaran tahun. */
export const FirewoodStack: React.FC<EnvProps> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1,
}) => {
  const rnd = seededRand(seed * 173);
  const logs: Array<{cx: number; cy: number; r: number}> = [];
  [5, 4, 3].forEach((n, row) => {
    for (let i = 0; i < n; i++) logs.push({cx: (i - (n - 1) / 2) * 34 + (rnd() - 0.5) * 6, cy: -16 - row * 27, r: 15 + rnd() * 3.5});
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={96} light={light} />}
      {logs.map((l, i) => (
        <g key={i}>
          <circle cx={l.cx} cy={l.cy} r={l.r} fill={tone('#8A6F4A', light, 0.25)} stroke={tone('#4A3826', light, -0.4)} strokeWidth={3.4} />
          <circle cx={l.cx} cy={l.cy} r={l.r * 0.62} fill="none" stroke={tone('#6B5236', light, -0.15)} strokeWidth={2.2} opacity={0.8} />
          <circle cx={l.cx} cy={l.cy} r={l.r * 0.3} fill="none" stroke={tone('#6B5236', light, -0.15)} strokeWidth={1.8} opacity={0.8} />
          <path d={`M${l.cx - l.r * 0.7},${l.cy - l.r * 0.55} a${l.r},${l.r} 0 0 1 ${l.r * 1.1},${-l.r * 0.3}`} stroke={tone('#C4A878', light, 0.8)} strokeWidth={2.6} fill="none" opacity={0.8} />
        </g>
      ))}
    </g>
  );
};

/** Lesung + alu penumbuk padi. */
export const LesungAlu: React.FC<EnvProps> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
    {contactShadow && <ContactShadow w={82} light={light} />}
    <path d="M-78,-34 L78,-34 L64,0 L-64,0 Z" fill={tone('#5A4430', light, -0.1)} />
    <ellipse cx={0} cy={-34} rx={78} ry={15} fill={tone('#7A5F3A', light, 0.45)} />
    <ellipse cx={-8} cy={-35} rx={52} ry={10} fill={tone('#2E2118', light, -0.4)} />
    <ellipse cx={-8} cy={-36} rx={42} ry={7.5} fill={tone('#E4D8B0', light, 0.65)} opacity={0.9} />
    {Array.from({length: 18}, (_, i) => (
      <line key={i} x1={-70 + i * 8.4} y1={-26} x2={-64 + i * 8} y2={-4} stroke={tone('#3E2E1E', light, -0.4)} strokeWidth={2.2} opacity={0.6} />
    ))}
    <g transform="rotate(38 66 -30)">
      <rect x={60} y={-128} width={13} height={104} rx={6} fill={tone('#8A6F4A', light, 0.4)} />
      <ellipse cx={66} cy={-24} rx={13} ry={10} fill={tone('#6B5236', light, 0.1)} />
    </g>
  </g>
);

/** Wadah: bakul anyaman, kendi tanah, ikatan padi huma. */
export const WadahSet: React.FC<EnvProps> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
    {contactShadow && <ContactShadow w={92} light={light} />}
    {/* Bakul anyaman bambu */}
    <g transform="translate(-52 0)">
      <path d="M-34,-52 L34,-52 L26,0 L-26,0 Z" fill={tone('#B89A68', light, 0.25)} />
      {Array.from({length: 4}, (_, i) => (
        <path key={i} d={`M${-33 + i * 2},${-42 + i * 12} L${33 - i * 2},${-42 + i * 12}`} stroke={tone('#7A5F3A', light, -0.3)} strokeWidth={3} opacity={0.75} />
      ))}
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M${-28 + i * 9.4},-52 L${-22 + i * 7.4},0`} stroke={tone('#8A6F4A', light, -0.15)} strokeWidth={2.4} opacity={0.7} />
      ))}
      <ellipse cx={0} cy={-52} rx={34} ry={8} fill={tone('#8A6F4A', light, 0.5)} />
      <ellipse cx={0} cy={-53} rx={26} ry={5.6} fill={tone('#E4D8B0', light, 0.7)} />
    </g>
    {/* Kendi tanah liat */}
    <g transform="translate(16 0)">
      <path d="M-7,-74 L7,-74 L9,-60 Q30,-48 28,-24 Q26,-2 0,0 Q-26,-2 -28,-24 Q-30,-48 -9,-60 Z" fill={tone('#9A5F3E', light, 0.2)} />
      <path d="M-16,-44 Q-22,-24 -14,-8" stroke={tone('#C4885E', light, 0.85)} strokeWidth={5} fill="none" opacity={0.75} strokeLinecap="round" />
      <ellipse cx={0} cy={-74} rx={10} ry={3.6} fill={tone('#6E4230', light, -0.3)} />
      <path d="M-24,-34 Q0,-26 24,-34" stroke={tone('#6E4230', light, -0.3)} strokeWidth={3} fill="none" opacity={0.7} />
    </g>
    {/* Ikatan padi huma */}
    <g transform="translate(66 0)">
      {Array.from({length: 9}, (_, i) => {
        const a = (-34 + i * 8.5) * (Math.PI / 180);
        const ex = Math.sin(a) * 74;
        const ey = -Math.cos(a) * 74;
        return (
          <g key={i}>
            <path d={`M0,-8 Q${ex * 0.4},${ey * 0.55} ${ex},${ey}`} stroke={tone('#C9A85E', light, 0.4)} strokeWidth={2.6} fill="none" />
            <ellipse cx={ex} cy={ey - 5} rx={4.6} ry={10} fill={tone('#E4C87A', light, 0.75)} transform={`rotate(${a * 57} ${ex} ${ey})`} />
          </g>
        );
      })}
      <rect x={-11} y={-22} width={22} height={9} rx={4} fill={tone('#7A5F3A', light, -0.2)} />
      <path d="M-9,-13 L9,-13 L13,0 L-13,0 Z" fill={tone('#A98A5E', light, 0.1)} />
    </g>
  </g>
);

/** Jemuran: tali bambu + kain berlipat bergoyang angin (bukan lampu string). */
export const Jemuran: React.FC<EnvProps & {clothColors?: string[]}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1,
  clothColors = ['#E8DCC2', '#4E6E7A', '#B3231B'],
}) => {
  const f = useEnvFrame(frame);
  const sag = (t: number) => -148 + Math.sin(t * Math.PI) * 17;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={150} light={light} />}
      {[-158, 158].map((px, i) => (
        <g key={i}>
          <path d={`M${px - 6},0 L${px - 4},-156 L${px + 5},-156 L${px + 7},0 Z`} fill={tone('#7E9A56', light, -0.05)} />
          {[-118, -80, -42].map((ny, j) => (
            <path key={j} d={`M${px - 6},${ny} Q${px},${ny + 3} ${px + 6},${ny}`} stroke={tone('#4E6B38', light, -0.3)} strokeWidth={2.6} fill="none" />
          ))}
        </g>
      ))}
      <path d={smoothOpen([[-158, -150], [-60, sag(0.3)], [50, sag(0.68)], [158, -150]])} fill="none" stroke={tone('#8A7A5E', light, 0.2)} strokeWidth={2.8} />
      {clothColors.map((col, i) => {
        const cx = -102 + i * 102;
        const topY = sag((cx + 158) / 316) + 2;
        const w = 82;
        const h = 96 + (i % 2) * 22;
        const swayX = Math.sin(f / 30 * 1.9 + i * 2.1 + seed) * 7 * (0.3 + light.wind.strength) * light.wind.dir;
        return (
          <g key={i}>
            <path
              d={`M${cx - w / 2},${topY} L${cx + w / 2},${topY} L${cx + w / 2 + swayX},${topY + h} Q${cx + swayX * 0.7},${topY + h + 11} ${cx - w / 2 + swayX},${topY + h} Z`}
              fill={tone(col, light, 0.15)}
            />
            {[-0.28, 0, 0.28].map((off, j) => (
              <path
                key={j}
                d={`M${cx + off * w},${topY + 3} Q${cx + off * w + swayX * 0.5},${topY + h * 0.55} ${cx + off * w + swayX},${topY + h - 2}`}
                stroke={tone(col, light, j === 1 ? 0.95 : -0.55)} strokeWidth={6} fill="none" opacity={0.55}
              />
            ))}
            <path d={`M${cx - w / 2},${topY + h - 12} Q${cx + swayX * 0.8},${topY + h - 2} ${cx + w / 2 + swayX},${topY + h - 12}`} stroke={tone('#C9A86A', light, 0.6)} strokeWidth={3.4} fill="none" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

/** Pagar bambu rendah tidak mengelilingi penuh (bukan pekarangan desa). */
export const PagarBambu: React.FC<EnvProps & {width?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1, width = 420,
}) => {
  const rnd = seededRand(seed * 179);
  const posts = Array.from({length: Math.floor(width / 52) + 1}, (_, i) => ({
    px: -width / 2 + i * 52, h: 86 + rnd() * 22, lean: (rnd() - 0.5) * 5,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={width * 0.52} light={light} opacity={0.26} />}
      {[-66, -34].map((ry, i) => (
        <path key={i} d={smoothOpen(posts.map((p) => [p.px, ry + Math.sin(p.px * 0.02) * 3] as [number, number]))} fill="none" stroke={tone('#6E8B4E', light, -0.15)} strokeWidth={6.5} strokeLinecap="round" />
      ))}
      {posts.map((p, i) => (
        <g key={i} transform={`rotate(${p.lean} ${p.px} 0)`}>
          <path d={`M${p.px - 6},0 L${p.px - 4.6},${-p.h} L${p.px},${-p.h - 9} L${p.px + 4.6},${-p.h} L${p.px + 6},0 Z`} fill={tone(i % 2 ? '#7E9A56' : '#6E8B4E', light, 0.15)} />
          {[-0.66, -0.36].map((t, j) => (
            <path key={j} d={`M${p.px - 6},${p.h * t} Q${p.px},${p.h * t + 3} ${p.px + 6},${p.h * t}`} stroke={tone('#4E6B38', light, -0.3)} strokeWidth={2.4} fill="none" />
          ))}
        </g>
      ))}
      <path d={blobPath(-width * 0.3, -6, 52, 15, seed * 3, 0.5, 8)} fill={tone('#4E6B3A', light, -0.25)} opacity={0.8} />
      <path d={blobPath(width * 0.34, -5, 44, 13, seed * 5, 0.5, 8)} fill={tone('#55763F', light, -0.1)} opacity={0.8} />
    </g>
  );
};
