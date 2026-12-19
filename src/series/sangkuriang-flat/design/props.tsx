import type {CSSProperties} from 'react';
import {palette} from './palette';
import {Patterns, fillPattern} from './patterns';
import {pinePath} from './background';
import {seededRand, range} from './util';

/** Properti cerita: perahu raksasa, gunung, kain merah, bendungan, dll. */

export type PropProps = {
  width?: number;
  height?: number;
  flip?: boolean;
  style?: CSSProperties;
  className?: string;
};

const PropDefs: React.FC = () => (
  <>
    <Patterns />
    <defs>
      <linearGradient id="prop-shade" x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor="#FFF3D6" stopOpacity="0.12" />
        <stop offset="0.4" stopColor="#2B1B38" stopOpacity="0" />
        <stop offset="1" stopColor="#2B1B38" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="cloth-grad" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0" stopColor="#9F2944" />
        <stop offset="0.5" stopColor={palette.redCloth} />
        <stop offset="1" stopColor={palette.redClothLight} />
      </linearGradient>
      <radialGradient id="flame-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={palette.lampGlow} stopOpacity="0.65" />
        <stop offset="0.5" stopColor={palette.amber} stopOpacity="0.25" />
        <stop offset="1" stopColor={palette.amber} stopOpacity="0" />
      </radialGradient>
    </defs>
  </>
);

/**
 * Perahu raksasa kayu tampak samping. variant 'capsized' = terbalik
 * (lambung di atas, menyerupai gunung — sebelum jadi Tangkuban Parahu).
 * progress 0..1: kelengkapan papan lambung (adegan pembangunan malam).
 */
export const GiantBoat: React.FC<
  PropProps & {variant?: 'upright' | 'capsized'; progress?: number; lanterns?: boolean}
> = ({width = 900, height = 380, flip, style, className, variant = 'upright', progress = 1, lanterns = true}) => {
  const hull =
    'M60 150 C90 250 190 322 330 342 L600 342 C730 322 818 248 848 138 ' +
    'C800 176 720 196 600 202 L320 202 C210 196 118 180 60 150 Z';
  const planks = range(9).map((i) => 218 + i * 15);
  return (
    <svg viewBox="0 0 900 380" width={width} height={height} style={style} className={className} role="img" aria-label="Perahu raksasa">
      <PropDefs />
      <g transform={`${flip ? 'translate(900 0) scale(-1 1) ' : ''}${variant === 'capsized' ? 'translate(0 380) scale(1 -1)' : ''}`}>
        {/* tiang + layar kain terlipat */}
        {variant === 'upright' && (
          <g>
            <rect x={446} y={26} width={13} height={196} fill={palette.woodDark} />
            <path d="M452 34 C520 60 560 104 566 156 L452 156 Z" fill={fillPattern('batik-orange-teal')} opacity={0.92} />
            <path d="M452 34 C520 60 560 104 566 156 L452 156 Z" fill="url(#prop-shade)" />
            <path d="M452 26 L452 8 L492 16 L452 26" fill={palette.redCloth} />
            <path d="M452 40 L120 168 M452 40 L800 150" stroke={palette.woodDark} strokeWidth={3.4} opacity={0.8} />
          </g>
        )}
        {/* haluan + buritan menjulang */}
        <path d="M60 150 C44 108 48 70 74 40 C88 78 96 116 104 152 Z" fill={palette.wood} />
        <path d="M848 138 C868 96 866 58 842 30 C826 70 818 108 812 144 Z" fill={palette.wood} />
        <circle cx={74} cy={38} r={11} fill={palette.gold} />
        <circle cx={842} cy={28} r={11} fill={palette.gold} />
        {/* lambung */}
        <path d={hull} fill={fillPattern('wood-planks')} />
        <path d={hull} fill="url(#prop-shade)" />
        {/* papan belum terpasang (progress < 1): gelap di sisi kanan */}
        {progress < 1 && (
          <path
            d={`M ${180 + progress * 560} 196 L600 202 C720 196 800 176 848 138 C818 248 730 322 600 342 L${260 + progress * 480} 342 C${220 + progress * 520} 300 ${190 + progress * 540} 248 ${180 + progress * 560} 196 Z`}
            fill={palette.inkPlum}
            opacity={0.72}
          />
        )}
        {/* garis papan + rusuk */}
        {planks.map((y, i) => (
          <path key={i} d={`M ${96 + i * 7} ${y} Q 450 ${y + 34} ${812 - i * 7} ${y - 16}`} stroke={palette.woodDark} strokeWidth={3} fill="none" opacity={0.55} />
        ))}
        {[210, 330, 450, 570, 690].map((x, i) => (
          <path key={i} d={`M ${x} 204 C ${x - 8} 258 ${x - 4} 306 ${x + 14} 340`} stroke={palette.woodDark} strokeWidth={5} fill="none" opacity={0.5} />
        ))}
        {/* lis pola di bibir lambung */}
        <path d="M60 150 C118 180 210 196 320 202 L600 202 C720 196 800 176 848 138 L840 168 C786 204 706 224 596 230 L322 230 C214 224 126 206 68 176 Z" fill={fillPattern('diamond-band')} />
        {/* rim light bibir atas */}
        <path d="M60 150 C118 180 210 196 320 202 L600 202 C720 196 800 176 848 138" stroke={palette.rim} strokeWidth={4} fill="none" opacity={0.8} strokeLinecap="round" />
        {/* lentera gantung */}
        {lanterns &&
          [180, 450, 720].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={176} r={30} fill="url(#flame-glow)" />
              <rect x={x - 9} y={162} width={18} height={26} rx={5} fill={palette.lampGlow} />
              <rect x={x - 11} y={158} width={22} height={6} rx={3} fill={palette.woodDark} />
            </g>
          ))}
      </g>
    </svg>
  );
};

/** Gunung Tangkuban Parahu: punggungan lebar datar seperti perahu terbalik. */
export const TangkubanParahu: React.FC<PropProps & {mist?: boolean; rimColor?: string}> = ({
  width = 1200,
  height = 440,
  flip,
  style,
  className,
  mist = true,
  rimColor = palette.rim,
}) => {
  const rand = seededRand(41);
  const pines = range(70).map(() => {
    const x = 90 + rand() * 1020;
    const t = Math.abs(x - 600) / 600;
    const y = 150 + t * t * 210 + rand() * 60;
    return {x, y, h: 26 + rand() * 40};
  });
  return (
    <svg viewBox="0 0 1200 440" width={width} height={height} style={style} className={className} role="img" aria-label="Gunung Tangkuban Parahu">
      <PropDefs />
      <g transform={flip ? 'translate(1200 0) scale(-1 1)' : undefined}>
        {/* badan gunung: datar di puncak (kawah), lereng landai */}
        <path
          d="M20 440 C120 330 240 220 360 168 C430 138 500 126 600 126 C700 126 770 138 840 168
             C960 220 1080 330 1180 440 Z"
          fill={palette.forestNear}
        />
        <path
          d="M20 440 C120 330 240 220 360 168 C430 138 500 126 600 126 C700 126 770 138 840 168
             C960 220 1080 330 1180 440 Z"
          fill="url(#prop-shade)"
        />
        {/* kawah cekung di puncak */}
        <ellipse cx={600} cy={134} rx={195} ry={19} fill={palette.inkPlum} opacity={0.85} />
        <ellipse cx={600} cy={130} rx={168} ry={15} fill="#244153" opacity={0.8} />
        <ellipse cx={600} cy={129} rx={100} ry={8} fill={palette.teal} opacity={0.3} />
        {/* garis lereng / strata */}
        {[196, 252, 312].map((y, i) => (
          <path
            key={i}
            d={`M ${90 + i * 60} ${y + 120} C 320 ${y + 30} 470 ${y} 600 ${y} C 730 ${y} 880 ${y + 30} ${1110 - i * 60} ${y + 120}`}
            stroke={palette.inkPlum}
            strokeOpacity={0.28}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {/* pinus kecil di lereng */}
        {pines.map((p, i) => {
          const path = pinePath(p.x, p.y + p.h, p.h);
          return (
            <g key={i} fill={palette.forestNight} opacity={0.85}>
              {path.tiers.map((d, j) => (
                <path key={j} d={d} />
              ))}
            </g>
          );
        })}
        {/* rim cahaya di punggungan */}
        <path
          d="M360 168 C430 138 500 126 600 126 C700 126 770 138 840 168"
          stroke={rimColor}
          strokeWidth={4}
          fill="none"
          opacity={0.75}
          strokeLinecap="round"
        />
        {mist && (
          <g fill={palette.cloudLight}>
            <rect x={180} y={238} width={520} height={22} rx={11} opacity={0.13} />
            <rect x={560} y={292} width={620} height={24} rx={12} opacity={0.1} />
            <rect x={90} y={348} width={460} height={22} rx={11} opacity={0.09} />
          </g>
        )}
      </g>
    </svg>
  );
};

/**
 * Kain merah dikibaskan tangan: pita kain berlipat gelombang (bukan layar
 * perahu) — tepi atas/bawah bergelombang, shading lipatan vertikal yang
 * bergerak mengikuti fase, ujung bebas berkibar berlekuk, lis emas di ujung.
 * Grip di kanan (x~398), ujung bebas di kiri; scene mem-flip ke timur.
 */
export const RedCloth: React.FC<PropProps & {phase?: number}> = ({
  width = 420,
  height = 260,
  flip,
  style,
  className,
  phase = 0,
}) => {
  const ph = phase * Math.PI * 2;
  // Amplitudo gelombang membesar menjauhi tangan (ke ujung bebas).
  const amp = (x: number) => 3 + (398 - x) / 16;
  const topY = (x: number) =>
    74 - (398 - x) * 0.045 + Math.sin(ph + x / 52) * amp(x);
  const botY = (x: number) =>
    152 + (398 - x) * 0.1 + Math.sin(ph + 1.15 + x / 46) * amp(x) * 1.15;
  const xs: number[] = [];
  for (let x = 398; x >= 44; x -= 22) xs.push(x);
  if (xs[xs.length - 1] !== 44) xs.push(44);
  // Ujung bebas berkibar: lekuk/fork dengan kibasan fase besar.
  const tipSwing = Math.sin(ph + 0.8) * 26;
  const tipTop: [number, number] = [30, topY(44) + 16 + tipSwing];
  const tipNotch: [number, number] = [58, (topY(44) + botY(44)) / 2 + tipSwing * 0.7];
  const tipBot: [number, number] = [34, botY(44) - 10 + tipSwing * 1.15];
  const smooth = (pts: Array<[number, number]>) => {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    return d;
  };
  const topPts: Array<[number, number]> = xs.map((x) => [x, topY(x)]);
  const botPts: Array<[number, number]> = [...xs].reverse().map((x) => [x, botY(x)]);
  const outline: Array<[number, number]> = [
    ...topPts,
    tipTop,
    tipNotch,
    tipBot,
    ...botPts,
  ];
  const d = `${smooth(outline)} Q404 ${((topY(398) + botY(398)) / 2).toFixed(1)} ${topPts[0][0]} ${topPts[0][1].toFixed(1)} Z`;
  // Lipatan: pita shading vertikal bergelombang, bergeser dengan fase.
  const folds = [338, 282, 226, 170, 116, 70].map((fx, i) => {
    const shift = Math.sin(ph + i * 1.25) * 13;
    const x = fx + shift;
    return {
      dark: `M${x} ${topY(fx) - 6} C${x - 16} ${(topY(fx) + botY(fx)) / 2 - 26} ${x + 14} ${(topY(fx) + botY(fx)) / 2 + 26} ${x - 6} ${botY(fx) + 8}`,
      light: `M${x + 17} ${topY(fx) - 4} C${x + 2} ${(topY(fx) + botY(fx)) / 2 - 24} ${x + 30} ${(topY(fx) + botY(fx)) / 2 + 24} ${x + 11} ${botY(fx) + 6}`,
    };
  });
  // Garis lipatan memanjang mengikuti gelombang kain.
  const crease = (f: number) =>
    smooth(xs.map((x) => [x, topY(x) + (botY(x) - topY(x)) * f] as [number, number]));
  return (
    <svg viewBox="0 0 420 260" width={width} height={height} style={style} className={className} role="img" aria-label="Kain merah">
      <PropDefs />
      <defs>
        <clipPath id="redcloth-clip">
          <path d={d} />
        </clipPath>
      </defs>
      <g transform={flip ? 'translate(420 0) scale(-1 1)' : undefined}>
        <path d={d} fill="url(#cloth-grad)" />
        <g clipPath="url(#redcloth-clip)">
          {folds.map((f, i) => (
            <g key={i}>
              <path d={f.dark} stroke="#7d0e1a" strokeWidth={17} fill="none" strokeLinecap="round" opacity={0.25} />
              <path d={f.light} stroke="#F58C59" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.2} />
            </g>
          ))}
          <path d={crease(0.34)} stroke={palette.redClothLight} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d={crease(0.68)} stroke="#7d0e1a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
          <path d={d} fill="url(#prop-shade)" />
        </g>
        {/* lis emas ujung berkibar + kelim bawah */}
        <path
          d={`M${topPts[topPts.length - 1][0]} ${topPts[topPts.length - 1][1]} L${tipTop[0]} ${tipTop[1]} L${tipNotch[0]} ${tipNotch[1]} L${tipBot[0]} ${tipBot[1]} L${botPts[0][0]} ${botPts[0][1]}`}
          stroke={palette.gold}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d={smooth(botPts)} stroke={palette.gold} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75} />
        <path d={smooth(topPts)} stroke="#F6C79A" strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.65} />
      </g>
    </svg>
  );
};

/** Bendungan kayu + batu membendung sungai (air lebih tinggi di kiri). */
export const Dam: React.FC<PropProps & {waterSide?: 'left' | 'right'}> = ({
  width = 760,
  height = 340,
  flip,
  style,
  className,
}) => {
  const rand = seededRand(53);
  const rocks = range(26).map((i) => ({
    x: 250 + rand() * 260,
    y: 120 + rand() * 190,
    r: 24 + rand() * 34,
    c: ['#5D5665', '#4E4445', '#66586E', '#443964'][i % 4],
  }));
  return (
    <svg viewBox="0 0 760 340" width={width} height={height} style={style} className={className} role="img" aria-label="Bendungan">
      <PropDefs />
      <g transform={flip ? 'translate(760 0) scale(-1 1)' : undefined}>
        {/* air tertahan (kiri, tinggi) */}
        <path d="M0 116 C70 104 150 122 300 110 L300 340 L0 340 Z" fill={palette.waterDusk} opacity={0.95} />
        <path d="M0 116 C70 104 150 122 300 110" stroke={palette.cream} strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
        {[130, 168, 210, 258].map((y, i) => (
          <rect key={i} x={18 + i * 34} y={y} width={120 - i * 14} height={5} rx={2.5} fill={palette.waterShimmerTeal} opacity={0.55} />
        ))}
        {/* air hilir (kanan, rendah) */}
        <path d="M470 260 C560 248 660 266 760 254 L760 340 L470 340 Z" fill={palette.waterDuskDeep} opacity={0.97} />
        <path d="M470 260 C560 248 660 266 760 254" stroke={palette.cream} strokeWidth={4} fill="none" opacity={0.4} strokeLinecap="round" />
        {[278, 306].map((y, i) => (
          <rect key={i} x={540 + i * 60} y={y} width={130} height={5} rx={2.5} fill={palette.waterShimmerWarm} opacity={0.5} />
        ))}
        {/* tumpukan batu */}
        {rocks.map((r, i) => (
          <circle key={i} cx={r.x} cy={r.y} r={r.r} fill={r.c} />
        ))}
        {rocks.slice(0, 12).map((r, i) => (
          <path key={i} d={`M ${r.x - r.r * 0.6} ${r.y - r.r * 0.45} Q ${r.x} ${r.y - r.r * 0.85} ${r.x + r.r * 0.6} ${r.y - r.r * 0.45}`} stroke={palette.rim} strokeWidth={3} fill="none" opacity={0.45} strokeLinecap="round" />
        ))}
        {/* balok kayu melintang + pancang */}
        {[150, 205, 260].map((y, i) => (
          <rect key={i} x={238} y={y} width={300} height={26} rx={12} fill={fillPattern('wood-planks')} transform={`rotate(${i % 2 ? 2.4 : -2} 388 ${y + 13})`} />
        ))}
        {[286, 388, 490].map((x, i) => (
          <rect key={i} x={x} y={86} width={20} height={238} rx={8} fill={palette.woodDark} transform={`rotate(${i === 1 ? 0 : i === 0 ? -4 : 4} ${x + 10} 200)`} />
        ))}
        {/* rembesan air jatuh */}
        {[330, 420, 500].map((x, i) => (
          <path key={i} d={`M ${x} 196 C ${x + 16} 232 ${x + 10} 262 ${x + 26} 288`} stroke={palette.cream} strokeWidth={6} fill="none" opacity={0.65} strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
};

/** Pohon pinus tunggal foreground. */
export const PineTree: React.FC<PropProps & {color?: string; rimColor?: string}> = ({
  width = 220,
  height = 460,
  flip,
  style,
  className,
  color = palette.forestNight,
  rimColor = palette.rim,
}) => {
  const p = pinePath(110, 452, 430);
  return (
    <svg viewBox="0 0 220 460" width={width} height={height} style={style} className={className} role="img" aria-label="Pohon pinus">
      <g transform={flip ? 'translate(220 0) scale(-1 1)' : undefined}>
        <path d={p.trunk} fill={palette.woodDark} />
        {p.tiers.map((d, i) => (
          <path key={i} d={d} fill={color} />
        ))}
        {p.tiers.map((d, i) => (
          <path key={`r${i}`} d={d} fill="none" stroke={rimColor} strokeWidth={2.2} opacity={0.18} />
        ))}
      </g>
    </svg>
  );
};

/** Obor api + percikan bara naik (flamePhase digerakkan scene). */
export const Torch: React.FC<PropProps & {flamePhase?: number}> = ({
  width = 90,
  height = 240,
  flip,
  style,
  className,
  flamePhase = 0,
}) => {
  const sway = Math.sin(flamePhase * Math.PI * 2) * 7;
  const sparks = range(7).map((i) => {
    const t = (flamePhase + i / 7) % 1;
    return {
      x: 45 + Math.sin(i * 2.7 + flamePhase * 6) * (6 + t * 16),
      y: 44 - t * 52,
      r: 2.4 - t * 1.4,
      o: (1 - t) * 0.9,
    };
  });
  return (
    <svg viewBox="0 0 90 240" width={width} height={height} style={style} className={className} role="img" aria-label="Obor">
      <PropDefs />
      <g transform={flip ? 'translate(90 0) scale(-1 1)' : undefined}>
        <circle cx={45} cy={52} r={44} fill="url(#flame-glow)" />
        <circle cx={45} cy={52} r={66} fill="url(#flame-glow)" opacity={0.5} />
        {sparks.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={Math.max(0.6, s.r)} fill={palette.goldLight} opacity={s.o} />
        ))}
        <rect x={39} y={96} width={12} height={140} rx={5} fill={palette.woodDark} />
        <path d="M32 96 L58 96 L52 66 L38 66 Z" fill={fillPattern('woven')} />
        <path d={`M45 8 C ${58 + sway} 30 60 50 45 70 C 30 50 ${32 + sway} 30 45 8 Z`} fill="#E56037" />
        <path d={`M45 28 C ${54 + sway} 42 54 56 45 68 C 36 56 ${36 + sway} 42 45 28 Z`} fill="#F58C59" />
        <path d={`M45 46 C 50 54 50 62 45 68 C 40 62 40 54 45 46 Z`} fill={palette.goldLight} />
      </g>
    </svg>
  );
};

/** Lentera gantung / lampu minyak. */
export const Lantern: React.FC<PropProps> = ({width = 80, height = 130, flip, style, className}) => (
  <svg viewBox="0 0 80 130" width={width} height={height} style={style} className={className} role="img" aria-label="Lentera">
    <PropDefs />
    <g transform={flip ? 'translate(80 0) scale(-1 1)' : undefined}>
      <circle cx={40} cy={72} r={40} fill="url(#flame-glow)" />
      <path d="M40 4 V26" stroke={palette.woodDark} strokeWidth={4} strokeLinecap="round" />
      <path d="M18 40 L62 40 L52 24 L28 24 Z" fill={palette.woodDark} />
      <rect x={22} y={40} width={36} height={58} rx={8} fill={palette.lampGlow} />
      <path d="M40 52 C48 64 48 80 40 90 C32 80 32 64 40 52 Z" fill={palette.orange} />
      <path d="M22 40 V98 M58 40 V98 M40 40 V98" stroke={palette.woodDark} strokeWidth={3.4} />
      <rect x={18} y={98} width={44} height={9} rx={4} fill={palette.woodDark} />
    </g>
  </svg>
);

/** Ayam jago profil samping (kokok fajar). */
export const Chicken: React.FC<PropProps & {crowing?: boolean}> = ({
  width = 190,
  height = 190,
  flip,
  style,
  className,
  crowing = true,
}) => (
  <svg viewBox="0 0 190 190" width={width} height={height} style={style} className={className} role="img" aria-label="Ayam">
    <PropDefs />
    <g transform={flip ? 'translate(190 0) scale(-1 1)' : undefined}>
      {/* ekor melengkung */}
      <path d="M58 96 C30 84 14 56 20 26 C38 40 52 62 62 84 Z" fill={palette.tealDeep} />
      <path d="M64 90 C42 70 34 42 44 16 C56 36 64 58 70 80 Z" fill={palette.teal} />
      <path d="M70 86 C56 62 54 38 64 18 C72 40 76 62 78 80 Z" fill={palette.orange} />
      {/* badan */}
      <path d="M52 104 C58 76 92 60 122 68 C146 74 156 94 148 114 C140 134 112 142 88 136 C64 130 48 122 52 104 Z" fill={palette.motifCream} />
      <path d="M52 104 C58 76 92 60 122 68 C146 74 156 94 148 114 C140 134 112 142 88 136 C64 130 48 122 52 104 Z" fill="url(#prop-shade)" />
      {/* sayap */}
      <path d="M74 92 C96 82 120 88 128 104 C116 122 90 124 76 112 Z" fill="#E27F3A" />
      <path d="M82 100 Q102 94 118 102 M84 110 Q100 105 114 110" stroke={palette.ember} strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* leher + kepala terangkat saat berkokok */}
      <g transform={crowing ? 'rotate(-14 138 78)' : undefined}>
        <path d="M124 84 C128 62 140 48 154 46 L162 66 C154 78 144 86 134 90 Z" fill={palette.motifCream} />
        <circle cx={158} cy={48} r={17} fill={palette.motifCream} />
        {/* jengger */}
        <path d="M144 38 C140 24 152 16 158 26 C160 14 174 16 172 28 C182 24 186 36 176 42 C166 48 150 48 144 38 Z" fill={palette.redCloth} />
        {/* paruh terbuka */}
        <path d="M172 44 L192 50 L172 56 Z" fill={palette.amber} />
        {crowing && <path d="M172 58 L188 66 L170 66 Z" fill={palette.orange} />}
        {/* pial */}
        <path d="M164 62 C170 72 168 82 160 84 C154 78 156 66 164 62 Z" fill={palette.redCloth} />
        <circle cx={160} cy={47} r={3.4} fill="#120806" />
      </g>
      {/* kaki */}
      <path d="M92 136 L90 166 M118 134 L120 166" stroke={palette.amber} strokeWidth={5} strokeLinecap="round" />
      <path d="M78 170 L90 166 L102 170 M108 170 L120 166 L132 170" stroke={palette.amber} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  </svg>
);

/** Keranjang anyaman. */
export const Basket: React.FC<PropProps & {filled?: 'fruit' | 'cloth' | 'empty'}> = ({
  width = 200,
  height = 170,
  flip,
  style,
  className,
  filled = 'fruit',
}) => (
  <svg viewBox="0 0 200 170" width={width} height={height} style={style} className={className} role="img" aria-label="Keranjang">
    <PropDefs />
    <g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
      {filled === 'fruit' && (
        <g>
          <circle cx={62} cy={44} r={22} fill={palette.orange} />
          <circle cx={102} cy={34} r={24} fill={palette.amber} />
          <circle cx={140} cy={44} r={22} fill={palette.redClothLight} />
          <path d="M102 12 Q112 0 124 4 Q116 16 102 12 Z" fill={palette.greenLeaf} />
        </g>
      )}
      {filled === 'cloth' && (
        <path d="M40 56 C66 30 134 30 160 56 L150 72 L50 72 Z" fill={fillPattern('batik-magenta-purple')} />
      )}
      <path d="M24 62 L176 62 L158 156 L42 156 Z" fill={fillPattern('woven')} />
      <path d="M24 62 L176 62 L158 156 L42 156 Z" fill="url(#prop-shade)" />
      <rect x={16} y={50} width={168} height={20} rx={9} fill={palette.wood} />
      <rect x={16} y={50} width={168} height={20} rx={9} fill="url(#prop-shade)" />
      <path d="M30 100 L170 100 L166 122 L34 122 Z" fill={fillPattern('diamond-band')} opacity={0.85} />
    </g>
  </svg>
);

/** Alat tenun sederhana dengan kain berpola (Dayang Sumbi menenun). */
export const Loom: React.FC<PropProps> = ({width = 340, height = 300, flip, style, className}) => (
  <svg viewBox="0 0 340 300" width={width} height={height} style={style} className={className} role="img" aria-label="Alat tenun">
    <PropDefs />
    <g transform={flip ? 'translate(340 0) scale(-1 1)' : undefined}>
      <rect x={34} y={40} width={16} height={248} rx={6} fill={palette.woodDark} />
      <rect x={290} y={40} width={16} height={248} rx={6} fill={palette.woodDark} />
      <rect x={22} y={34} width={296} height={18} rx={8} fill={palette.wood} />
      <rect x={22} y={238} width={296} height={18} rx={8} fill={palette.wood} />
      {/* benang lungsin */}
      {range(15).map((i) => (
        <path key={i} d={`M ${66 + i * 15} 52 V 238`} stroke={palette.cream} strokeWidth={2.2} opacity={0.55} />
      ))}
      {/* sisir tenun (beater) di tengah */}
      <rect x={52} y={108} width={236} height={13} rx={6} fill={palette.wood} />
      {range(19).map((i) => (
        <path key={`t${i}`} d={`M ${62 + i * 12} 121 V 138`} stroke={palette.woodDark} strokeWidth={2.4} opacity={0.8} />
      ))}
      {/* kain hasil tenun: rereng diagonal indigo-sogan (bible), bukan mega mendung */}
      <defs><clipPath id="loom-cloth"><rect x={58} y={150} width={224} height={90} /></clipPath></defs>
      <g clipPath="url(#loom-cloth)">
        <rect x={58} y={150} width={224} height={90} fill="#2E4057" />
        {range(9).map((i) => (
          <path key={i} d={`M${20 + i * 36} 248 L${110 + i * 36} 142 L${128 + i * 36} 142 L${38 + i * 36} 248 Z`} fill="#8A5A33" opacity={0.92} />
        ))}
        {range(9).map((i) => (
          <path key={`g${i}`} d={`M${44 + i * 36} 248 L${134 + i * 36} 142`} stroke="#D8C49A" strokeWidth={2} opacity={0.85} />
        ))}
      </g>
      <path d="M58 150 L282 150 L282 240 L58 240 Z" fill="url(#prop-shade)" />
      <path d="M58 150 L282 150" stroke="#C9A86A" strokeWidth={5} />
      <path d="M58 222 L282 222 L282 240 L58 240 Z" fill="#24344A" opacity={0.72} />
      <path d="M58 222 L282 222" stroke="#D8C49A" strokeWidth={2.2} />
      {range(23).map((i) => (
        <path key={`f${i}`} d={`M ${64 + i * 9.6} 240 v ${10 + (i % 3) * 4}`} stroke={palette.motifCream} strokeWidth={2.2} opacity={0.8} strokeLinecap="round" />
      ))}
      {/* gulungan kain jadi di balok bawah */}
      <rect x={70} y={252} width={200} height={26} rx={13} fill="#2E4057" />
      {range(6).map((i) => (
        <path key={i} d={`M${92 + i * 34} 278 L${112 + i * 34} 252 L${124 + i * 34} 252 L${104 + i * 34} 278 Z`} fill="#8A5A33" opacity={0.9} />
      ))}
      <rect x={70} y={252} width={200} height={26} rx={13} fill="url(#prop-shade)" />
      <ellipse cx={270} cy={265} rx={9} ry={13} fill={palette.motifCream} opacity={0.85} />
      {/* torak / sekoci */}
      <ellipse cx={238} cy={140} rx={34} ry={11} fill={palette.wood} />
      <path d="M204 140 Q238 126 272 140" stroke={palette.redCloth} strokeWidth={4} fill="none" />
      <circle cx={238} cy={138} r={5} fill={palette.redCloth} />
    </g>
  </svg>
);

/** Lesung kayu + alu. */
export const Mortar: React.FC<PropProps> = ({width = 240, height = 170, flip, style, className}) => (
  <svg viewBox="0 0 240 170" width={width} height={height} style={style} className={className} role="img" aria-label="Lesung">
    <PropDefs />
    <g transform={flip ? 'translate(240 0) scale(-1 1)' : undefined}>
      <rect x={158} y={6} width={15} height={104} rx={7} fill={palette.wood} transform="rotate(18 165 58)" />
      <path d="M28 76 L212 76 L196 150 L44 150 Z" fill={fillPattern('wood-planks')} />
      <path d="M28 76 L212 76 L196 150 L44 150 Z" fill="url(#prop-shade)" />
      <ellipse cx={120} cy={76} rx={92} ry={17} fill={palette.woodDark} />
      <ellipse cx={120} cy={74} rx={72} ry={12} fill="#E8D9B0" />
      <path d="M36 112 L204 112 L200 132 L40 132 Z" fill={fillPattern('diamond-band')} opacity={0.8} />
    </g>
  </svg>
);

/* ================================================================== */
/* RONDE 2 — set piece cerita: pondok hutan, air terjun, material      */
/* ================================================================== */

/**
 * Pondok Dayang Sumbi di tengah hutan (SATU-SATUNYA bangunan ronde 2):
 * rumah panggung kecil, dinding bilik bambu, atap ijuk menjulang,
 * jendela + pintu bercahaya hangat, serambi + tangga kayu.
 * Anchor tanah di y=432 (dasar viewBox 560x440). lit=false untuk siang.
 */
export const PondokHut: React.FC<PropProps & {lit?: boolean; rimColor?: string}> = ({
  width = 560,
  height = 440,
  flip,
  style,
  className,
  lit = true,
  rimColor = palette.rim,
}) => (
  <svg viewBox="0 0 560 440" width={width} height={height} style={style} className={className} role="img" aria-label="Pondok Dayang Sumbi">
    <PropDefs />
    <g transform={flip ? 'translate(560 0) scale(-1 1)' : undefined}>
      {/* bayangan tanah */}
      <ellipse cx={280} cy={428} rx={238} ry={16} fill={palette.inkPlum} opacity={0.35} />
      {/* tiang panggung */}
      {[118, 218, 348, 448].map((x, i) => (
        <rect key={i} x={x} y={330} width={17} height={102} rx={5} fill={palette.woodDark} />
      ))}
      <path d="M126 392 L440 356 M440 392 L126 356" stroke={palette.woodDark} strokeWidth={9} opacity={0.75} strokeLinecap="round" />
      {/* lantai panggung + serambi */}
      <rect x={76} y={316} width={408} height={20} rx={6} fill={fillPattern('wood-planks')} />
      <rect x={76} y={316} width={408} height={20} rx={6} fill="url(#prop-shade)" />
      {/* dinding bilik bambu */}
      <rect x={118} y={196} width={324} height={122} fill={fillPattern('bamboo-weave')} />
      <rect x={118} y={196} width={324} height={122} fill="url(#prop-shade)" />
      {/* balok sudut + lis atas dinding */}
      {[118, 425].map((x, i) => (
        <rect key={i} x={x} y={190} width={17} height={128} fill={palette.woodDark} />
      ))}
      <rect x={110} y={186} width={340} height={16} rx={5} fill={palette.wood} />
      {/* pintu terbuka bercahaya (Dayang menatap dari sini, beat 3) */}
      <rect x={316} y={222} width={72} height={96} fill={lit ? palette.lampGlow : palette.woodDark} />
      {lit && <rect x={300} y={206} width={104} height={126} rx={18} fill={palette.lampGlow} opacity={0.2} />}
      <path d="M316 222 L388 222 L388 318 L316 318 Z" fill="none" stroke={palette.woodDark} strokeWidth={6} />
      <path d="M388 228 L420 240 L420 318 L388 318 Z" fill={palette.wood} opacity={0.95} />
      {/* jendela menyala + kisi */}
      {lit && <rect x={140} y={218} width={112} height={84} rx={16} fill={palette.lampGlow} opacity={0.22} />}
      <rect x={156} y={232} width={80} height={58} fill={lit ? palette.lampGlow : '#2E3C56'} />
      <path d="M196 232 V290 M156 261 H236" stroke={palette.woodDark} strokeWidth={5} />
      <rect x={156} y={232} width={80} height={58} fill="none" stroke={palette.woodDark} strokeWidth={6} />
      {/* kain gorden kecil berpola di jendela */}
      <path d="M156 232 L196 232 L188 262 L156 256 Z" fill={fillPattern('batik-bunga')} opacity={0.95} />
      {/* atap ijuk menjulang + bubungan */}
      <path
        d="M52 210 C130 148 196 92 280 58 C364 92 430 148 508 210 L478 232
           C410 182 348 150 280 150 C212 150 150 182 82 232 Z"
        fill={fillPattern('thatch-lines')}
      />
      <path
        d="M52 210 C130 148 196 92 280 58 C364 92 430 148 508 210 L478 232
           C410 182 348 150 280 150 C212 150 150 182 82 232 Z"
        fill="url(#prop-shade)"
      />
      <path
        d="M52 210 C130 148 196 92 280 58 C364 92 430 148 508 210"
        stroke={rimColor}
        strokeWidth={4}
        fill="none"
        opacity={0.65}
        strokeLinecap="round"
      />
      {/* rumbai ijuk tepi atap */}
      {range(17).map((i) => {
        const x = 76 + i * 25.5;
        const y = 226 - Math.abs(i - 8) * -2.2;
        return (
          <path
            key={i}
            d={`M ${x} ${y} v ${14 + (i % 3) * 5}`}
            stroke={palette.thatchDark}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.85}
          />
        );
      })}
      <path d="M244 66 Q280 44 316 66 L306 80 Q280 64 254 80 Z" fill={palette.woodDark} />
      <circle cx={280} cy={52} r={8} fill={palette.gold} />
      {/* tangga kayu ke serambi */}
      <path d="M452 336 L516 428 M486 336 L540 428" stroke={palette.woodDark} strokeWidth={10} strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M ${462 + i * 15} ${358 + i * 21} L ${498 + i * 15} ${358 + i * 21}`}
          stroke={palette.wood}
          strokeWidth={9}
          strokeLinecap="round"
        />
      ))}
      {/* lentera gantung di serambi */}
      <path d="M96 252 V282" stroke={palette.woodDark} strokeWidth={4} />
      <circle cx={96} cy={300} r={30} fill="url(#flame-glow)" opacity={lit ? 1 : 0.25} />
      <rect x={84} y={282} width={24} height={34} rx={7} fill={lit ? palette.lampGlow : palette.woodDark} />
      <rect x={80} y={276} width={32} height={8} rx={4} fill={palette.woodDark} />
    </g>
  </svg>
);

/**
 * Air terjun mata air hutan (clearing pertemuan): tebing batu berlumut,
 * tirai air berstreak, kolam busa + kabut percik di kaki.
 * phase 0..1 menggeser streak air (aliran). Anchor kolam y~500.
 */
export const Waterfall: React.FC<PropProps & {phase?: number; rimColor?: string}> = ({
  width = 320,
  height = 520,
  flip,
  style,
  className,
  phase = 0,
  rimColor = palette.rim,
}) => {
  const rand = seededRand(61);
  const streaks = range(26).map(() => ({
    x: 108 + rand() * 104,
    w: 2.4 + rand() * 4.4,
    o: 0.35 + rand() * 0.55,
    sway: (rand() - 0.5) * 14,
  }));
  const foam = range(20).map(() => ({
    x: 62 + rand() * 196,
    y: 472 + rand() * 34,
    rx: 12 + rand() * 30,
    o: 0.25 + rand() * 0.5,
  }));
  return (
    <svg viewBox="0 0 320 520" width={width} height={height} style={style} className={className} role="img" aria-label="Air terjun">
      <PropDefs />
      <defs>
        <linearGradient id="falls-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DCEFEA" />
          <stop offset="0.45" stopColor="#9FC6C4" />
          <stop offset="1" stopColor="#EAF6F0" />
        </linearGradient>
        <filter id="falls-mist" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <g transform={flip ? 'translate(320 0) scale(-1 1)' : undefined}>
        {/* tebing batu kiri-kanan */}
        <path d="M8 520 L26 210 C34 130 58 70 104 40 L126 52 C104 150 98 320 104 520 Z" fill="#4E4445" />
        <path d="M312 520 L296 200 C288 124 264 68 220 38 L196 52 C218 150 224 320 218 520 Z" fill="#44394A" />
        <path d="M26 210 C34 130 58 70 104 40 M296 200 C288 124 264 68 220 38" stroke={rimColor} strokeWidth={3.4} fill="none" opacity={0.5} strokeLinecap="round" />
        {/* lumut + pakis di tebing */}
        {range(14).map((i) => {
          const left = i % 2 === 0;
          const x = left ? 34 + rand() * 56 : 230 + rand() * 56;
          const y = 90 + rand() * 330;
          return <ellipse key={i} cx={x} cy={y} rx={16 + rand() * 20} ry={8 + rand() * 10} fill={palette.greenLeaf} opacity={0.5} />;
        })}
        {/* bibir atas + tirai air */}
        <path d="M100 44 C140 30 182 30 222 44 L216 66 C180 54 142 54 106 66 Z" fill="#5D5665" />
        <path d="M106 58 C142 46 180 46 216 58 C220 200 222 350 226 478 L96 478 C100 350 102 200 106 58 Z" fill="url(#falls-grad)" opacity={0.92} />
        {streaks.map((s, i) => (
          <path
            key={i}
            d={`M ${s.x} 62 C ${s.x + s.sway} 200 ${s.x - s.sway} 340 ${s.x + s.sway * 0.6} 474`}
            stroke="#FFFFFF"
            strokeWidth={s.w}
            fill="none"
            opacity={s.o}
            strokeLinecap="round"
            strokeDasharray="46 30"
            strokeDashoffset={-phase * 76}
          />
        ))}
        {/* kolam + busa */}
        <ellipse cx={160} cy={492} rx={148} ry={26} fill={palette.waterMid} />
        <ellipse cx={160} cy={486} rx={118} ry={19} fill="#BFE0DA" opacity={0.75} />
        {foam.map((f, i) => (
          <ellipse key={i} cx={f.x} cy={f.y} rx={f.rx} ry={f.rx * 0.32} fill="#FFFFFF" opacity={f.o} />
        ))}
        <g filter="url(#falls-mist)" fill="#EAF6F0">
          <ellipse cx={160} cy={452} rx={96} ry={26} opacity={0.4} />
          <ellipse cx={112} cy={428} rx={56} ry={18} opacity={0.3} />
          <ellipse cx={212} cy={432} rx={52} ry={17} opacity={0.3} />
        </g>
      </g>
    </svg>
  );
};

/** Tumpukan balok kayu bahan pembangunan (jin mengangkut dari sini). */
export const LogPile: React.FC<PropProps & {rimColor?: string}> = ({
  width = 440,
  height = 260,
  flip,
  style,
  className,
  rimColor = palette.rim,
}) => {
  const rows: Array<Array<[number, number]>> = [
    [
      [76, 206],
      [148, 212],
      [220, 206],
      [292, 212],
      [364, 206],
    ],
    [
      [112, 152],
      [184, 158],
      [256, 152],
      [328, 158],
    ],
    [
      [148, 100],
      [220, 106],
      [292, 100],
    ],
    [[220, 50]],
  ];
  return (
    <svg viewBox="0 0 440 260" width={width} height={height} style={style} className={className} role="img" aria-label="Tumpukan balok kayu">
      <PropDefs />
      <g transform={flip ? 'translate(440 0) scale(-1 1)' : undefined}>
        <ellipse cx={220} cy={246} rx={204} ry={14} fill={palette.inkPlum} opacity={0.35} />
        {rows.flatMap((row, ri) =>
          row.map(([x, y], i) => (
            <g key={`${ri}-${i}`}>
              <circle cx={x} cy={y} r={34} fill={palette.wood} />
              <circle cx={x} cy={y} r={34} fill="url(#prop-shade)" />
              <circle cx={x} cy={y} r={25} fill={palette.woodLight} />
              <circle cx={x} cy={y} r={16} fill="none" stroke={palette.woodDark} strokeWidth={2.6} opacity={0.7} />
              <circle cx={x} cy={y} r={8} fill="none" stroke={palette.woodDark} strokeWidth={2.2} opacity={0.7} />
              <circle cx={x} cy={y} r={2.6} fill={palette.woodDark} />
              <path
                d={`M ${x - 24} ${y - 22} Q ${x} ${y - 36} ${x + 24} ${y - 22}`}
                stroke={rimColor}
                strokeWidth={3}
                fill="none"
                opacity={0.55}
                strokeLinecap="round"
              />
            </g>
          )),
        )}
        {/* satu balok miring bersandar */}
        <g transform="rotate(-24 392 220)">
          <rect x={330} y={204} width={128} height={30} rx={14} fill={fillPattern('wood-planks')} />
          <ellipse cx={456} cy={219} rx={9} ry={15} fill={palette.woodLight} />
        </g>
      </g>
    </svg>
  );
};

/** Gugusan batu tepi danau / bahan bendungan. */
export const RockCluster: React.FC<PropProps & {seed?: number; rimColor?: string}> = ({
  width = 440,
  height = 250,
  flip,
  style,
  className,
  seed = 37,
  rimColor = palette.rim,
}) => {
  const rand = seededRand(seed);
  const rocks = range(9).map((i) => ({
    x: 52 + i * 42 + (rand() - 0.5) * 26,
    y: 196 - Math.sin((i / 8) * Math.PI) * 78 + (rand() - 0.5) * 22,
    rx: 42 + rand() * 38,
    ry: 30 + rand() * 30,
    c: ['#5D5665', '#66586E', '#4E4445', '#443964'][i % 4],
  }));
  return (
    <svg viewBox="0 0 440 250" width={width} height={height} style={style} className={className} role="img" aria-label="Gugusan batu">
      <PropDefs />
      <g transform={flip ? 'translate(440 0) scale(-1 1)' : undefined}>
        <ellipse cx={220} cy={236} rx={208} ry={13} fill={palette.inkPlum} opacity={0.35} />
        {rocks.map((r, i) => (
          <g key={i}>
            <ellipse cx={r.x} cy={r.y} rx={r.rx} ry={r.ry} fill={r.c} />
            <ellipse cx={r.x} cy={r.y} rx={r.rx} ry={r.ry} fill="url(#prop-shade)" />
            <path
              d={`M ${r.x - r.rx * 0.66} ${r.y - r.ry * 0.42} Q ${r.x} ${r.y - r.ry * 1.02} ${r.x + r.rx * 0.66} ${r.y - r.ry * 0.42}`}
              stroke={rimColor}
              strokeWidth={3.2}
              fill="none"
              opacity={0.5}
              strokeLinecap="round"
            />
            <ellipse cx={r.x - r.rx * 0.3} cy={r.y - r.ry * 0.55} rx={r.rx * 0.34} ry={r.ry * 0.2} fill={palette.greenLeaf} opacity={0.45} />
          </g>
        ))}
      </g>
    </svg>
  );
};

/** Rumpun pakis foreground hutan (framing bawah / tepi clearing). */
export const FernCluster: React.FC<PropProps & {color?: string; seed?: number}> = ({
  width = 380,
  height = 270,
  flip,
  style,
  className,
  color = palette.forestNight,
  seed = 43,
}) => {
  const rand = seededRand(seed);
  const fronds = range(11).map((i) => {
    const ang = -78 + i * 15.5 + (rand() - 0.5) * 8;
    const len = 150 + rand() * 96 - Math.abs(i - 5) * 9;
    const rad = (ang * Math.PI) / 180;
    const ex = 190 + Math.sin(rad) * len;
    const ey = 262 - Math.cos(rad) * len;
    const mx = 190 + Math.sin(rad) * len * 0.5;
    const my = 262 - Math.cos(rad) * len * 0.62;
    const leaflets = range(9).map((j) => {
      const t = 0.24 + j * 0.085;
      const px = (1 - t) * (1 - t) * 190 + 2 * (1 - t) * t * mx + t * t * ex;
      const py = (1 - t) * (1 - t) * 262 + 2 * (1 - t) * t * my + t * t * ey;
      const s = (1 - t) * 30 + 7;
      return {px, py, s, dir: Math.sin(rad) >= 0 ? 1 : -1};
    });
    return {ex, ey, mx, my, leaflets};
  });
  return (
    <svg viewBox="0 0 380 270" width={width} height={height} style={style} className={className} role="img" aria-label="Rumpun pakis">
      <g transform={flip ? 'translate(380 0) scale(-1 1)' : undefined}>
        {fronds.map((f, i) => (
          <g key={i} stroke={color} fill="none" strokeLinecap="round">
            <path d={`M190 262 Q ${f.mx} ${f.my} ${f.ex} ${f.ey}`} strokeWidth={4.4} />
            {f.leaflets.map((l, j) => (
              <path
                key={j}
                d={`M ${l.px} ${l.py} q ${l.s * 0.7} ${-l.s * 0.34} ${l.s} ${-l.s * 0.1}
                    M ${l.px} ${l.py} q ${-l.s * 0.7} ${-l.s * 0.34} ${-l.s} ${-l.s * 0.1}`}
                strokeWidth={3}
                opacity={0.92}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
};

/** Bunga liar + rumput foreground (clearing pertemuan, tepi jalan). */
export const Wildflowers: React.FC<PropProps & {seed?: number; count?: number}> = ({
  width = 520,
  height = 210,
  flip,
  style,
  className,
  seed = 47,
  count = 26,
}) => {
  const rand = seededRand(seed);
  const colors = [palette.pink, palette.amber, palette.cream, palette.redClothLight, '#B390DB'];
  const flowers = range(count).map((i) => ({
    x: 18 + rand() * 484,
    h: 62 + rand() * 118,
    c: colors[i % colors.length],
    r: 7 + rand() * 7,
    lean: (rand() - 0.5) * 36,
  }));
  const grass = range(46).map(() => ({
    x: rand() * 520,
    h: 34 + rand() * 74,
    lean: (rand() - 0.5) * 44,
  }));
  return (
    <svg viewBox="0 0 520 210" width={width} height={height} style={style} className={className} role="img" aria-label="Bunga liar">
      <g transform={flip ? 'translate(520 0) scale(-1 1)' : undefined}>
        {grass.map((g, i) => (
          <path
            key={`g${i}`}
            d={`M ${g.x} 208 Q ${g.x + g.lean * 0.4} ${208 - g.h * 0.6} ${g.x + g.lean} ${208 - g.h}`}
            stroke="#2F4638"
            strokeWidth={3.4}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {flowers.map((f, i) => {
          const tx = f.x + f.lean;
          const ty = 208 - f.h;
          return (
            <g key={i}>
              <path
                d={`M ${f.x} 208 Q ${f.x + f.lean * 0.3} ${208 - f.h * 0.55} ${tx} ${ty}`}
                stroke="#3E5C4B"
                strokeWidth={3.6}
                fill="none"
                strokeLinecap="round"
              />
              <path
                d={`M ${f.x + f.lean * 0.4} ${208 - f.h * 0.42} q 20 -8 30 4 q -18 10 -30 -4 Z`}
                fill={palette.greenLeaf}
                opacity={0.9}
              />
              {[0, 72, 144, 216, 288].map((a) => (
                <circle
                  key={a}
                  cx={tx + Math.cos((a * Math.PI) / 180) * f.r * 0.82}
                  cy={ty + Math.sin((a * Math.PI) / 180) * f.r * 0.82}
                  r={f.r * 0.62}
                  fill={f.c}
                />
              ))}
              <circle cx={tx} cy={ty} r={f.r * 0.44} fill={palette.goldLight} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
