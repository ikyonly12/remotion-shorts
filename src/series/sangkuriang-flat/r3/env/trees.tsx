import React, {useId} from 'react';
import {
  blobPath, DAY_LIGHT, EnvProps, litSide, mix, seededRand, ShotLight, smoothOpen, sway, tone, useEnvFrame,
} from './types';

/**
 * Flora hutan pegunungan campuran Sunda (riset 03 §8): puspa, pasang,
 * saninten, jamuju, aren, beringin, bambu tepi sungai, pakis pohon,
 * pandan hutan, semak cantigi, rumput. BUKAN pinus barisan, BUKAN
 * lolipop: batang bersiluet organik + cabang meruncing, kanopi = rumpun
 * daun berlapis (gelap → tengah → sisi terang ke arah key) bertepi
 * tidak rata, bintik daun, lumut batang, goyang angin global.
 * Satuan desain: pohon dewasa ±300–420 tinggi lokal sebelum scale.
 */

export const ContactShadow: React.FC<{w: number; light: ShotLight; opacity?: number}> = ({w, light, opacity = 0.34}) => {
  const id = useId().replace(/:/g, '');
  const shift = -light.key.azimuth * w * 0.55 * (1.15 - light.key.elevation);
  return (
    <>
      <defs>
        <radialGradient id={`cs${id}`}>
          <stop offset="0%" stopColor="#060D0A" stopOpacity={opacity} />
          <stop offset="70%" stopColor="#060D0A" stopOpacity={opacity * 0.55} />
          <stop offset="100%" stopColor="#060D0A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={shift} cy={2} rx={w} ry={w * 0.16} fill={`url(#cs${id})`} />
    </>
  );
};

/** Rumpun daun berlapis: alas gelap, massa tengah, sisi terang bergeser ke key, bintik daun. */
const LeafCluster: React.FC<{
  cx: number; cy: number; rx: number; ry: number; seed: number;
  base: string; light: ShotLight; detail?: number;
}> = ({cx, cy, rx, ry, seed, base, light, detail = 1}) => {
  const rnd = seededRand(seed * 7 + 3);
  const s = litSide(light);
  const speckles = Array.from({length: Math.round(44 * detail)}, () => {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 0.82;
    return {x: cx + Math.cos(a) * rx * r, y: cy + Math.sin(a) * ry * r, l: 6 + rnd() * 10, rot: rnd() * 180, lit: rnd()};
  });
  return (
    <g>
      <path d={blobPath(cx, cy + ry * 0.1, rx, ry, seed, 0.52, 15)} fill={tone(base, light, -0.75)} />
      <path d={blobPath(cx - s * rx * 0.08, cy, rx * 0.92, ry * 0.9, seed + 11, 0.5, 14)} fill={tone(base, light, -0.15)} />
      <path d={blobPath(cx + s * rx * 0.3, cy - ry * 0.34, rx * 0.58, ry * 0.52, seed + 23, 0.4, 10)} fill={tone(base, light, 0.62)} />
      <path d={blobPath(cx + s * rx * 0.46, cy - ry * 0.5, rx * 0.3, ry * 0.26, seed + 37, 0.42, 9)} fill={tone(base, light, 1.05)} opacity={0.85} />
      {Array.from({length: 7}, (_, i) => {
        const a = Math.PI * (0.12 + (i / 6) * 0.76);
        return (
          <path key={`e${i}`} d={blobPath(cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.82, rx * 0.24, ry * 0.26, seed + 51 + i * 7, 0.55, 9)} fill={tone(base, light, -0.62)} opacity={0.9} />
        );
      })}
      {speckles.map((p, i) => (
        <path
          key={i}
          d={`M${-p.l / 2},0 Q0,${-p.l * 0.32} ${p.l / 2},0 Q0,${p.l * 0.32} ${-p.l / 2},0 Z`}
          transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)})`}
          fill={p.lit > 0.55 ? tone(base, light, 1.25) : tone(base, light, -0.5)}
          opacity={0.55}
        />
      ))}
    </g>
  );
};

/** Batang organik meruncing + akar banir kecil + garis kulit + lumut sisi teduh. */
const Trunk: React.FC<{
  h: number; w: number; lean: number; seed: number; light: ShotLight; buttress?: number;
}> = ({h, w, lean, seed, light, buttress = 0}) => {
  const rnd = seededRand(seed * 13 + 5);
  const topX = lean * h * 0.16;
  const bark = Array.from({length: 7}, (_, i) => {
    const fx = -0.7 + i * 0.23 + rnd() * 0.1;
    return smoothOpen([
      [fx * w * 0.5, -4],
      [fx * w * 0.34 + topX * 0.4, -h * 0.45],
      [fx * w * 0.16 + topX * 0.85, -h * 0.85],
    ]);
  });
  const moss = Array.from({length: 6}, () => ({
    x: -litSide(light) * w * (0.12 + rnd() * 0.25), y: -h * (0.08 + rnd() * 0.5),
    rx: w * (0.14 + rnd() * 0.2), ry: h * (0.03 + rnd() * 0.05), s: seed + Math.floor(rnd() * 99),
  }));
  return (
    <g>
      {buttress > 0 && [-1, -0.45, 0.45, 1].map((d, i) => (
        <path
          key={i}
          d={`M${d * w * 0.3},${-h * 0.22} Q${d * w * (0.9 + buttress)},${-h * 0.05} ${d * w * (1.5 + buttress * 1.6)},0 L${d * w * 0.42},0 Q${d * w * 0.5},${-h * 0.1} ${d * w * 0.3},${-h * 0.22} Z`}
          fill={tone('#4A3826', light, -0.35)}
        />
      ))}
      <path
        d={`M${-w * 0.62},0 Q${-w * 0.42},${-h * 0.4} ${topX - w * 0.14},${-h} L${topX + w * 0.14},${-h} Q${w * 0.4},${-h * 0.42} ${w * 0.66},0 Q0,${w * 0.22} ${-w * 0.62},0 Z`}
        fill={tone('#5A4430', light, -0.1)}
      />
      <path
        d={`M${litSide(light) * w * 0.1},0 Q${litSide(light) * w * 0.3},${-h * 0.45} ${topX + litSide(light) * w * 0.1},${-h} L${topX + litSide(light) * w * 0.2},${-h} Q${litSide(light) * w * 0.48},${-h * 0.4} ${litSide(light) * w * 0.6},0 Z`}
        fill={tone('#7A5C3E', light, 0.7)}
        opacity={0.75}
      />
      <g fill="none" stroke={tone('#33251A', light, -0.4)} strokeWidth={1.6} opacity={0.55}>
        {bark.map((d, i) => <path key={i} d={d} />)}
      </g>
      {moss.map((m, i) => (
        <path key={i} d={blobPath(m.x, m.y, m.rx, m.ry, m.s, 0.5, 8)} fill={tone('#4E6B3A', light, -0.2)} opacity={0.8} />
      ))}
    </g>
  );
};

/** Cabang meruncing melengkung dari titik batang ke rumpun daun. */
const Branch: React.FC<{x1: number; y1: number; x2: number; y2: number; w: number; light: ShotLight}> = ({x1, y1, x2, y2, w, light}) => {
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.12;
  return (
    <path
      d={`M${x1 - w / 2},${y1} Q${mx},${my} ${x2},${y2} Q${mx},${my + w * 0.8} ${x1 + w / 2},${y1} Z`}
      fill={tone('#4A3826', light, -0.25)}
    />
  );
};

export type TreeSpecies = 'puspa' | 'pasang' | 'saninten' | 'jamuju' | 'aren' | 'beringin';

const SPECIES: Record<TreeSpecies, {h: number; trunkW: number; leaf: string; clusters: Array<[number, number, number, number]>; lean: number; buttress?: number}> = {
  // puspa: batang lurus tinggi, kanopi bertingkat tidak simetris
  puspa: {h: 250, trunkW: 26, leaf: '#3E5F43', lean: 0.25, clusters: [[-58, -292, 74, 52], [52, -318, 82, 56], [-6, -372, 88, 60], [66, -262, 54, 40]]},
  // pasang (ek): menyebar lebar, cabang rendah besar
  pasang: {h: 185, trunkW: 40, leaf: '#46684A', lean: -0.2, clusters: [[-118, -238, 96, 58], [8, -288, 112, 66], [122, -228, 92, 54], [-40, -198, 70, 42]]},
  // saninten: kanopi lebih rapat membulat-kerucut, daun lebih gelap
  saninten: {h: 215, trunkW: 30, leaf: '#33503C', lean: 0.12, clusters: [[-52, -252, 68, 62], [48, -268, 70, 64], [0, -336, 76, 70], [0, -208, 60, 48]]},
  // jamuju (Podocarpus): tingkat-tingkat datar menjuntai, bukan pinus
  jamuju: {h: 265, trunkW: 24, leaf: '#3A5C46', lean: -0.1, clusters: [[-72, -236, 84, 30], [66, -272, 88, 32], [-40, -312, 76, 28], [30, -352, 70, 27], [0, -392, 52, 24]]},
  // beringin: banir besar, kanopi sangat lebar, akar gantung
  beringin: {h: 175, trunkW: 52, leaf: '#3C5C3E', lean: 0.06, buttress: 0.55, clusters: [[-150, -252, 118, 62], [0, -308, 138, 72], [152, -246, 114, 60], [-70, -206, 84, 44], [84, -200, 80, 42]]},
  aren: {h: 240, trunkW: 22, leaf: '#4A6E42', lean: 0.3, clusters: []},
};

export const Tree: React.FC<EnvProps & {species?: TreeSpecies; detail?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT,
  contactShadow = true, opacity = 1, species = 'puspa', detail = 1,
}) => {
  const f = useEnvFrame(frame);
  const sp = SPECIES[species];
  const rnd = seededRand(seed * 31 + 7);
  const lean = sp.lean * (0.7 + rnd() * 0.7);
  const topX = lean * sp.h * 0.16;
  const rot = sway(f, seed, light.wind, 1.1);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={species === 'beringin' ? 170 : 105} light={light} />}
      <Trunk h={sp.h} w={sp.trunkW} lean={lean} seed={seed} light={light} buttress={sp.buttress ?? 0} />
      {species === 'aren' ? (
        <ArenCrown topX={topX} topY={-sp.h} seed={seed} light={light} frame={f} />
      ) : (
        <g transform={`rotate(${rot.toFixed(2)} ${topX} ${-sp.h})`}>
          {sp.clusters.map((c, i) => (
            <Branch key={`b${i}`} x1={topX} y1={-sp.h + 14} x2={c[0]} y2={c[1] + c[3] * 0.4} w={13 - i * 1.6} light={light} />
          ))}
          {species === 'beringin' && [-120, -64, 58, 124].map((hx, i) => (
            <path
              key={`v${i}`}
              d={smoothOpen([[hx, -232], [hx + Math.sin(f / 30 + i) * 4 * light.wind.strength, -150], [hx + 3, -78 - (i % 2) * 26]])}
              fill="none" stroke={tone('#4A5A38', light, -0.3)} strokeWidth={3.2} opacity={0.8}
            />
          ))}
          {sp.clusters.map((c, i) => (
            <LeafCluster key={i} cx={c[0]} cy={c[1]} rx={c[2]} ry={c[3]} seed={seed * 100 + i * 17} base={sp.leaf} light={light} detail={detail} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Mahkota aren: pelepah melengkung menjuntai + tandan buah, bukan kelapa pantai. */
const ArenCrown: React.FC<{topX: number; topY: number; seed: number; light: ShotLight; frame: number}> = ({topX, topY, seed, light, frame}) => {
  const rnd = seededRand(seed * 41);
  const fronds = Array.from({length: 11}, (_, i) => {
    const a = (-168 + i * 16.5 + rnd() * 7) * (Math.PI / 180);
    const len = 128 + rnd() * 52;
    const ex = topX + Math.cos(a) * len;
    const ey = topY + Math.sin(a) * len * 0.62 + len * 0.34;
    const mx = topX + Math.cos(a) * len * 0.55;
    const my = topY + Math.sin(a) * len * 0.55 - 16;
    const leaflets = Array.from({length: 9}, (_, j) => {
      const t = 0.3 + j * 0.08;
      const px = (1 - t) * (1 - t) * topX + 2 * (1 - t) * t * mx + t * t * ex;
      const py = (1 - t) * (1 - t) * topY + 2 * (1 - t) * t * my + t * t * ey;
      return {px, py, drop: 15 + t * 26};
    });
    return {ex, ey, mx, my, leaflets, lit: Math.cos(a) * litSide(light) > 0};
  });
  const rot = sway(frame, seed, light.wind, 1.8);
  return (
    <g transform={`rotate(${rot.toFixed(2)} ${topX} ${topY})`}>
      {fronds.map((fr, i) => (
        <g key={i} stroke={tone('#4A6E42', light, fr.lit ? 0.7 : -0.45)} fill="none" strokeLinecap="round">
          <path d={`M${topX},${topY} Q${fr.mx},${fr.my} ${fr.ex},${fr.ey}`} strokeWidth={4} />
          {fr.leaflets.map((lf, j) => (
            <path key={j} d={`M${lf.px},${lf.py} q${(fr.ex - topX) * 0.06},${lf.drop * 0.5} ${(fr.ex - topX) * 0.1},${lf.drop}`} strokeWidth={2.4} opacity={0.85} />
          ))}
        </g>
      ))}
      {[-16, 14].map((dx, i) => (
        <g key={i}>
          <path d={`M${topX},${topY + 4} q${dx},22 ${dx * 1.2},44`} stroke={tone('#6B5230', light, -0.2)} strokeWidth={4} fill="none" />
          {Array.from({length: 9}, (_, j) => (
            <circle key={j} cx={topX + dx * 1.2 + (j % 3 - 1) * 9} cy={topY + 50 + Math.floor(j / 3) * 11} r={6.5} fill={tone('#7A6A34', light, j % 2 ? 0.5 : -0.2)} />
          ))}
        </g>
      ))}
    </g>
  );
};

/** Rumpun bambu tepi sungai: batang beruas melengkung + daun sempit menjuntai. */
export const BambooClump: React.FC<EnvProps & {stalks?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1, stalks = 9,
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 53);
  const items = Array.from({length: stalks}, (_, i) => {
    const bx = (i - (stalks - 1) / 2) * 17 + (rnd() - 0.5) * 12;
    const h = 235 + rnd() * 130;
    const bend = (rnd() - 0.5) * 66 + light.wind.dir * light.wind.strength * 14;
    return {bx, h, bend, w: 6.5 + rnd() * 3.5, phase: rnd() * 6};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={86} light={light} />}
      {items.map((s, i) => {
        const swayX = Math.sin(f / 30 * 1.4 + s.phase) * 7 * (0.3 + light.wind.strength) * light.wind.dir;
        const tipX = s.bx + s.bend + swayX;
        const nodes = Array.from({length: 6}, (_, j) => {
          const t = (j + 1) / 7;
          return {x: s.bx + (tipX - s.bx) * t * t, y: -s.h * t};
        });
        const leaves = Array.from({length: 8}, (_, j) => {
          const t = 0.45 + j * 0.07;
          const px = s.bx + (tipX - s.bx) * t * t;
          const py = -s.h * t;
          const dir = j % 2 === 0 ? 1 : -1;
          return {px, py, dir, len: 34 + (j % 3) * 12};
        });
        return (
          <g key={i}>
            <path
              d={`M${s.bx - s.w / 2},0 Q${s.bx + (tipX - s.bx) * 0.3 - s.w / 2},${-s.h * 0.55} ${tipX},${-s.h} Q${s.bx + (tipX - s.bx) * 0.3 + s.w / 2},${-s.h * 0.55} ${s.bx + s.w / 2},0 Z`}
              fill={tone(i % 2 ? '#6E8B4E' : '#7E9A56', light, litSide(light) > 0 ? 0.25 : -0.15)}
            />
            {nodes.map((n, j) => (
              <path key={j} d={`M${n.x - s.w / 2},${n.y} Q${n.x},${n.y + 3} ${n.x + s.w / 2},${n.y}`} stroke={tone('#4E6B38', light, -0.3)} strokeWidth={2.4} fill="none" />
            ))}
            {leaves.map((lf, j) => (
              <path
                key={j}
                d={`M${lf.px},${lf.py} q${lf.dir * lf.len * 0.6},${-6} ${lf.dir * lf.len},${13 + j * 2} q${-lf.dir * lf.len * 0.55},${-2} ${-lf.dir * lf.len},${-13 - j * 2} Z`}
                fill={tone('#55763F', light, lf.dir === litSide(light) ? 0.6 : -0.35)}
                opacity={0.92}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Pakis pohon (ental): batang ramping berserat + payung pelepah. */
export const TreeFern: React.FC<EnvProps> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1,
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 61);
  const h = 150;
  const fronds = Array.from({length: 9}, (_, i) => {
    const a = (-165 + i * 19 + rnd() * 8) * (Math.PI / 180);
    const len = 105 + rnd() * 40;
    return {a, len, ex: Math.cos(a) * len, ey: -h + Math.sin(a) * len * 0.55 + len * 0.3, mx: Math.cos(a) * len * 0.55, my: -h + Math.sin(a) * len * 0.6 - 12};
  });
  const rot = sway(f, seed, light.wind, 1.5);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={52} light={light} />}
      <path d={`M-9,0 Q-6,${-h * 0.55} -4,${-h} L5,${-h} Q7,${-h * 0.5} 10,0 Z`} fill={tone('#4A3A28', light, -0.2)} />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M-7,${-14 - i * 17} q8,5 15,0`} stroke={tone('#2E2118', light, -0.3)} strokeWidth={2.2} fill="none" opacity={0.7} />
      ))}
      <g transform={`rotate(${rot.toFixed(2)} 0 ${-h})`}>
        {fronds.map((fr, i) => (
          <g key={i} stroke={tone('#4E7A44', light, Math.cos(fr.a) * litSide(light) > 0 ? 0.75 : -0.4)} fill="none" strokeLinecap="round">
            <path d={`M0,${-h} Q${fr.mx},${fr.my} ${fr.ex},${fr.ey}`} strokeWidth={3.4} />
            {Array.from({length: 7}, (_, j) => {
              const t = 0.28 + j * 0.11;
              const px = 2 * (1 - t) * t * fr.mx + t * t * fr.ex;
              const py = (1 - t) * (1 - t) * -h + 2 * (1 - t) * t * fr.my + t * t * fr.ey;
              return <path key={j} d={`M${px},${py} q${Math.sign(fr.ex || 1) * 13},7 ${Math.sign(fr.ex || 1) * 21},${19 - j}`} strokeWidth={2} opacity={0.85} />;
            })}
          </g>
        ))}
      </g>
    </g>
  );
};

/** Semak cantigi/manarasa + pakis tanah + talas liar lantai hutan. */
export const Shrub: React.FC<EnvProps & {kind?: 'cantigi' | 'pakis' | 'talas'}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1, kind = 'cantigi',
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 71);
  const rot = sway(f, seed, light.wind, 2.2);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={kind === 'cantigi' ? 62 : 48} light={light} />}
      <g transform={`rotate(${rot.toFixed(2)} 0 0)`}>
        {kind === 'cantigi' && (
          <>
            {[-38, -8, 30].map((dx, i) => (
              <path key={i} d={smoothOpen([[dx * 0.4, 0], [dx * 0.8, -34], [dx, -58 - i * 7]])} stroke={tone('#4A3826', light, -0.3)} strokeWidth={4.5 - i} fill="none" />
            ))}
            <LeafCluster cx={-40} cy={-66} rx={46} ry={34} seed={seed * 10 + 1} base="#4E6E44" light={light} detail={0.7} />
            <LeafCluster cx={34} cy={-78} rx={50} ry={38} seed={seed * 10 + 2} base="#55764A" light={light} detail={0.7} />
            <LeafCluster cx={-2} cy={-104} rx={44} ry={34} seed={seed * 10 + 3} base="#5E7D4E" light={light} detail={0.7} />
            {Array.from({length: 10}, (_, i) => (
              <circle key={i} cx={-52 + rnd() * 104} cy={-58 - rnd() * 62} r={3.4} fill={tone('#B8574A', light, 0.6)} opacity={0.9} />
            ))}
          </>
        )}
        {kind === 'pakis' && Array.from({length: 8}, (_, i) => {
          const a = (-160 + i * 21 + rnd() * 9) * (Math.PI / 180);
          const len = 66 + rnd() * 34;
          const ex = Math.cos(a) * len;
          const ey = Math.sin(a) * len * 0.6 + 14;
          return (
            <g key={i} stroke={tone('#4E7A44', light, Math.cos(a) * litSide(light) > 0 ? 0.8 : -0.35)} fill="none" strokeLinecap="round">
              <path d={`M0,0 Q${ex * 0.5},${ey - 26} ${ex},${ey}`} strokeWidth={3} />
              {Array.from({length: 5}, (_, j) => {
                const t = 0.35 + j * 0.15;
                return <path key={j} d={`M${ex * t},${ey * t - 12 * (1 - t)} q${Math.sign(ex || 1) * 9},5 ${Math.sign(ex || 1) * 15},13`} strokeWidth={1.8} opacity={0.85} />;
              })}
            </g>
          );
        })}
        {kind === 'talas' && Array.from({length: 6}, (_, i) => {
          const a = (-150 + i * 27 + rnd() * 10) * (Math.PI / 180);
          const len = 52 + rnd() * 30;
          const ex = Math.cos(a) * len;
          const ey = Math.sin(a) * len * 0.72 - 12;
          const wdt = 17 + rnd() * 9;
          return (
            <g key={i}>
              <path d={`M0,0 Q${ex * 0.5},${ey * 0.6} ${ex},${ey}`} stroke={tone('#5E7D4A', light, -0.1)} strokeWidth={3.4} fill="none" />
              <path
                d={`M${ex},${ey} q${-wdt},${-wdt * 0.5} ${-wdt * 0.4},${-wdt * 1.25} q${wdt * 0.9},${-wdt * 0.7} ${wdt * 1.5},${-wdt * 0.2} q${wdt * 0.3},${wdt * 0.9} ${-wdt * 0.1},${wdt * 1.35} q${-wdt * 0.7},${wdt * 0.5} ${-wdt},${wdt * 0.1} Z`}
                fill={tone('#5E8A4E', light, Math.cos(a) * litSide(light) > 0 ? 0.7 : -0.3)}
              />
              <path d={`M${ex},${ey} q${wdt * 0.25},${-wdt * 0.7} ${wdt * 0.45},${-wdt * 1.15}`} stroke={tone('#3E5F38', light, -0.2)} strokeWidth={1.8} fill="none" opacity={0.7} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Rumpun rumput variasi tinggi, membungkuk ikut angin. width = lebar hamparan lokal. */
export const GrassTuft: React.FC<EnvProps & {width?: number; blades?: number; base?: string}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1, width = 90, blades = 26, base = '#5E7D4A',
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 83);
  const items = Array.from({length: blades}, () => ({
    bx: (rnd() - 0.5) * width, h: 22 + rnd() * 46, lean: (rnd() - 0.5) * 16, phase: rnd() * 6.3, lit: rnd(),
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity} fill="none" strokeLinecap="round">
      {items.map((b, i) => {
        const bend = b.lean + Math.sin(f / 30 * 2.1 + b.phase) * 6 * (0.3 + light.wind.strength) * light.wind.dir + light.wind.dir * light.wind.strength * 9;
        return (
          <path
            key={i}
            d={`M${b.bx},0 Q${b.bx + bend * 0.35},${-b.h * 0.6} ${b.bx + bend},${-b.h}`}
            stroke={tone(base, light, b.lit > 0.6 ? 0.85 : -0.35)}
            strokeWidth={2.6}
          />
        );
      })}
    </g>
  );
};

/** Daun pandan foreground: bilah panjang bergerigi menjuntai (framing dekat). */
export const PandanLeaf: React.FC<EnvProps & {len?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1, len = 300,
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 97);
  const rot = sway(f, seed, light.wind, 2.6);
  const blades = Array.from({length: 5}, (_, i) => ({
    a: (-38 + i * 17 + rnd() * 8) * (Math.PI / 180), l: len * (0.72 + rnd() * 0.4), w: 15 + rnd() * 8,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) rotate(${rot.toFixed(2)})`} opacity={opacity}>
      {blades.map((b, i) => {
        const ex = Math.sin(b.a) * b.l;
        const ey = -Math.cos(b.a) * b.l;
        const mx = Math.sin(b.a) * b.l * 0.5 + Math.sign(b.a || 1) * 26;
        const my = -Math.cos(b.a) * b.l * 0.55;
        return (
          <g key={i}>
            <path
              d={`M${-b.w / 2},0 Q${mx - b.w * 0.4},${my} ${ex},${ey} Q${mx + b.w * 0.55},${my + 14} ${b.w / 2},0 Z`}
              fill={tone('#3E5F43', light, i % 2 ? 0.35 : -0.5)}
            />
            <path d={`M0,-4 Q${mx},${my} ${ex},${ey}`} stroke={tone('#6E8B5A', light, 0.5)} strokeWidth={2.2} fill="none" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

export {mix};
