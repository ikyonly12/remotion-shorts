/**
 * Kepala berstruktur (§2.2): tempurung, tulang pipi, rahang, dagu,
 * batang hidung. Wajah Dayang (rahang halus, dagu kecil) ≠ Sangkuriang
 * (rahang tegas). ¾ benar: mata jauh lebih kecil dekat kontur, hidung
 * memotong kontur pipi, mulut bergeser. Terminator MELENGKUNG mengikuti
 * bentuk — dilarang garis lurus vertikal membelah wajah (§2.5).
 */
import React from 'react';
import {clamp, f, mix, rad, shade} from './util';
import type {CharPalette} from './palette';
import type {Expression} from './types';

export type HairKind = 'sanggul' | 'iket' | 'anak';

interface ExprParam {
  browInner: number; // + alis dalam naik (sedih), - turun (marah)
  browY: number;
  eyeOpen: number;
  mouth: 'netral' | 'senyum' | 'sedih' | 'o' | 'takut' | 'marah' | 'lembut' | 'ragu' | 'tegas';
  blush: number;
}

const EXPR: Record<Expression, ExprParam> = {
  netral: {browInner: 0, browY: 0, eyeOpen: 1, mouth: 'netral', blush: 0},
  senang: {browInner: 1.5, browY: -1.5, eyeOpen: 0.82, mouth: 'senyum', blush: 0.5},
  sedih: {browInner: 5, browY: 1, eyeOpen: 0.62, mouth: 'sedih', blush: 0},
  terkejut: {browInner: 2, browY: -5, eyeOpen: 1.25, mouth: 'o', blush: 0},
  takut: {browInner: 6, browY: -3.5, eyeOpen: 1.2, mouth: 'takut', blush: 0},
  marah: {browInner: -6, browY: 2.5, eyeOpen: 0.78, mouth: 'marah', blush: 0},
  cinta: {browInner: 2.5, browY: -1, eyeOpen: 0.85, mouth: 'lembut', blush: 0.8},
  ragu: {browInner: 3.5, browY: -0.5, eyeOpen: 0.9, mouth: 'ragu', blush: 0.15},
  tegas: {browInner: -3, browY: 1.2, eyeOpen: 0.92, mouth: 'tegas', blush: 0},
};

/** Outline kepala: tempurung → pipi → rahang → dagu. jaw 0 halus .. 1 tegas. */
export const headOutline = (headW: number, jaw: number): string => {
  const hw = headW / 2;
  const jawX = hw * (0.7 + jaw * 0.22);
  const chinX = hw * (0.3 + jaw * 0.28);
  const right: [number, number][] = [
    [0, -50], [hw * 0.52, -47], [hw * 0.88, -36], [hw * 0.99, -16],
    [hw, 4], [hw * 0.94, 20], [jawX, 34], [chinX, 46], [0, 50],
  ];
  const pts: [number, number][] = [
    ...right,
    ...right.slice(1, -1).reverse().map(([x, y]): [number, number] => [-x, y]),
  ];
  const n = pts.length;
  const mid = (a: [number, number], b: [number, number]) =>
    `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  let d = `M ${mid(pts[n - 1], pts[0])}`;
  for (let i = 0; i < n; i++) {
    d += ` Q ${f(pts[i][0])} ${f(pts[i][1])}, ${mid(pts[i], pts[(i + 1) % n])}`;
  }
  return d + ' Z';
};

export interface HeadProps {
  x: number; y: number;
  headW: number; jaw: number; female: boolean;
  hair: HairKind;
  /** yaw kepala terhadap kamera derajat: 0 depan, ~42 ¾, ~87 samping, 180 belakang */
  yawDeg: number;
  tiltDeg: number;
  pitchDeg: number;
  expression: Expression;
  blink: number; // 0..1
  talking: number; // 0..1
  talkPhase: number;
  palette: CharPalette;
  keyDir: -1 | 0 | 1;
  keyColor: string;
  rimColor: string;
  shadowColor: string;
  shadowStrength: number;
  /** kibasan ekor iket / tusuk konde (gerak sekunder, -1..1) */
  flutter: number;
  windDir: -1 | 1;
  uid: string;
  silhouette: boolean;
}

export const Head: React.FC<HeadProps> = (p) => {
  const hw = p.headW / 2;
  const pal = p.palette;
  const yaw = rad(clamp(p.yawDeg, 0, 180));
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const back = p.yawDeg > 130;
  const profile = p.yawDeg > 62 && !back;
  const ex = EXPR[p.expression];
  const outline = headOutline(p.headW, p.jaw);
  const clipId = `head-${p.uid}`;

  // Pergeseran fitur mengikuti putaran kepala (¾ benar)
  const shiftX = sinY * hw * 0.36;
  const pitchShift = clamp(p.pitchDeg, -25, 35) * 0.32;
  const eyeY = -2 + pitchShift; // garis mata di tengah kepala
  const eyeSep = hw * 0.4 * Math.pow(Math.max(cosY, 0), 0.75);
  const farEyeScale = profile ? 0 : 0.62 + 0.38 * Math.max(cosY, 0);
  const nearEyeX = shiftX + eyeSep;
  const farEyeX = shiftX - eyeSep;
  const mouthX = shiftX * 0.94;
  const mouthY = 27 + pitchShift * 1.15;
  const noseTipX = shiftX + sinY * hw * (profile ? 0.78 : 0.3);
  const earX = -hw * (0.6 + 0.38 * Math.max(cosY, 0)) + shiftX * 0.22;

  const shadowSide = p.keyDir === 0 ? -1 : -p.keyDir; // sisi gelap lawan key
  const termX = (t: number) => shadowSide * hw * t;
  const terminator = [
    `M ${f(termX(-0.02))} -52`,
    `C ${f(termX(0.44))} -36, ${f(termX(0.32))} -10, ${f(termX(0.4))} 12`,
    `C ${f(termX(0.58))} 30, ${f(termX(0.44))} 44, ${f(termX(0.14))} 52`,
    `L ${f(shadowSide * hw * 1.15)} 52 L ${f(shadowSide * hw * 1.15)} -52 Z`,
  ].join(' ');

  const eye = (cx: number, scale: number, key: string) => {
    if (scale <= 0.05) return null;
    const open = clamp(ex.eyeOpen * (1 - p.blink * 0.96), 0.04, 1.3);
    const w = 8.0 * scale * (p.female ? 1.08 : 1);
    const h = 5.6 * open * (p.female ? 1.1 : 1);
    const irisR = 2.7 * Math.min(scale + 0.25, 1);
    return (
      <g key={key}>
        <path
          d={`M ${f(cx - w)} ${f(eyeY)} Q ${f(cx)} ${f(eyeY - h * 1.7)}, ${f(cx + w)} ${f(eyeY)}
              Q ${f(cx)} ${f(eyeY + h * 1.15)}, ${f(cx - w)} ${f(eyeY)} Z`}
          fill={p.silhouette ? pal.skin : '#F7EFE3'}
        />
        {open > 0.18 && (
          <>
            <circle cx={cx + sinY * 2.6} cy={eyeY - h * 0.12} r={irisR} fill={p.silhouette ? pal.skin : '#2E1B10'} />
            <circle cx={cx + sinY * 2.6 + 1.1} cy={eyeY - h * 0.12 - 1.2} r={irisR * 0.34} fill="#FFF6E8" opacity={p.silhouette ? 0 : 0.95} />
          </>
        )}
        <path
          d={`M ${f(cx - w - 1)} ${f(eyeY + 0.5)} Q ${f(cx)} ${f(eyeY - h * 1.95)}, ${f(cx + w + 1)} ${f(eyeY + 0.5)}`}
          fill="none" stroke={shade(pal.hair, 0.05)} strokeWidth={p.female ? 2.3 : 2.1} strokeLinecap="round"
        />
        {p.female && open > 0.3 && (
          <path d={`M ${f(cx + w)} ${f(eyeY)} q 3.4 -1.6 4.6 -4.2`} fill="none"
            stroke={shade(pal.hair, 0.05)} strokeWidth={2.2} strokeLinecap="round" />
        )}
      </g>
    );
  };

  const brow = (cx: number, scale: number, innerSide: 1 | -1, key: string) => {
    if (scale <= 0.05) return null;
    const w = 8.8 * scale;
    const yBase = eyeY - 15 + ex.browY;
    const yInner = yBase - ex.browInner;
    const yOuter = yBase + 2.2 + ex.browInner * 0.25;
    const xIn = cx + innerSide * w * 0.82;
    const xOut = cx - innerSide * w;
    return (
      <path key={key}
        d={`M ${f(xIn)} ${f(yInner)} Q ${f(cx)} ${f(Math.min(yInner, yOuter) - 2)}, ${f(xOut)} ${f(yOuter)}`}
        fill="none" stroke={pal.hair} strokeWidth={p.female ? 2.4 : 3.4} strokeLinecap="round" />
    );
  };

  const talkOpen = p.talking > 0.02
    ? p.talking * (0.45 + 0.55 * Math.abs(Math.sin(p.talkPhase))) : 0;
  const mouthW = (p.female ? 11 : 12) * (0.45 + 0.55 * Math.max(cosY, 0.12));
  const lip = p.silhouette ? pal.skin : mix(pal.skinShadow, '#9C4A3C', 0.55);
  const mouth = () => {
    if (talkOpen > 0.08) {
      const oh = 3 + talkOpen * 9;
      return (
        <g>
          <ellipse cx={mouthX} cy={mouthY + oh * 0.3} rx={mouthW * 0.72} ry={oh}
            fill={p.silhouette ? pal.skin : '#5E2A22'} />
          <path d={`M ${f(mouthX - mouthW)} ${f(mouthY - 1)} Q ${f(mouthX)} ${f(mouthY - 4.5)}, ${f(mouthX + mouthW)} ${f(mouthY - 1)}`}
            fill="none" stroke={lip} strokeWidth={2.8} strokeLinecap="round" />
        </g>
      );
    }
    switch (ex.mouth) {
      case 'senyum':
        return <path d={`M ${f(mouthX - mouthW)} ${f(mouthY - 2)} Q ${f(mouthX)} ${f(mouthY + 9)}, ${f(mouthX + mouthW)} ${f(mouthY - 2)}`}
          fill="none" stroke={lip} strokeWidth={3.4} strokeLinecap="round" />;
      case 'lembut':
        return <path d={`M ${f(mouthX - mouthW * 0.85)} ${f(mouthY)} Q ${f(mouthX)} ${f(mouthY + 6.5)}, ${f(mouthX + mouthW * 0.85)} ${f(mouthY)}`}
          fill="none" stroke={lip} strokeWidth={3.2} strokeLinecap="round" />;
      case 'sedih':
        return <path d={`M ${f(mouthX - mouthW * 0.8)} ${f(mouthY + 4)} Q ${f(mouthX)} ${f(mouthY - 3.5)}, ${f(mouthX + mouthW * 0.8)} ${f(mouthY + 4)}`}
          fill="none" stroke={lip} strokeWidth={3.2} strokeLinecap="round" />;
      case 'o':
        return <ellipse cx={mouthX} cy={mouthY + 2} rx={mouthW * 0.42} ry={6.5}
          fill={p.silhouette ? pal.skin : '#5E2A22'} stroke={lip} strokeWidth={2} />;
      case 'takut':
        return (
          <g>
            <path d={`M ${f(mouthX - mouthW)} ${f(mouthY + 1)} Q ${f(mouthX - mouthW * 0.4)} ${f(mouthY - 4)}, ${f(mouthX)} ${f(mouthY + 1)}
                     Q ${f(mouthX + mouthW * 0.4)} ${f(mouthY + 6)}, ${f(mouthX + mouthW)} ${f(mouthY + 1)}
                     Q ${f(mouthX)} ${f(mouthY + 11)}, ${f(mouthX - mouthW)} ${f(mouthY + 1)} Z`}
              fill={p.silhouette ? pal.skin : '#5E2A22'} stroke={lip} strokeWidth={2.2} />
          </g>
        );
      case 'marah':
        return <path d={`M ${f(mouthX - mouthW)} ${f(mouthY + 3)} Q ${f(mouthX)} ${f(mouthY - 2)}, ${f(mouthX + mouthW)} ${f(mouthY + 3)}`}
          fill="none" stroke={lip} strokeWidth={3.8} strokeLinecap="round" />;
      case 'ragu':
        return <path d={`M ${f(mouthX - mouthW * 0.85)} ${f(mouthY + 1.5)} Q ${f(mouthX + mouthW * 0.2)} ${f(mouthY - 1.5)}, ${f(mouthX + mouthW * 0.85)} ${f(mouthY + 3.5)}`}
          fill="none" stroke={lip} strokeWidth={3} strokeLinecap="round" />;
      case 'tegas':
        return <path d={`M ${f(mouthX - mouthW * 0.9)} ${f(mouthY + 1)} Q ${f(mouthX)} ${f(mouthY - 0.5)}, ${f(mouthX + mouthW * 0.9)} ${f(mouthY + 1)}`}
          fill="none" stroke={lip} strokeWidth={3.4} strokeLinecap="round" />;
      default:
        return <path d={`M ${f(mouthX - mouthW * 0.85)} ${f(mouthY)} Q ${f(mouthX)} ${f(mouthY + 3.6)}, ${f(mouthX + mouthW * 0.85)} ${f(mouthY)}`}
          fill="none" stroke={lip} strokeWidth={3} strokeLinecap="round" />;
    }
  };

  const nose = profile ? (
    <path
      d={`M ${f(shiftX + hw * 0.34)} ${f(eyeY - 9)}
          C ${f(noseTipX - 3)} ${f(eyeY + 4)}, ${f(noseTipX + 2)} ${f(eyeY + 10)}, ${f(noseTipX - 4)} ${f(eyeY + 15)}
          Q ${f(shiftX + hw * 0.3)} ${f(eyeY + 18)}, ${f(shiftX + hw * 0.22)} ${f(eyeY + 15)}`}
      fill="none" stroke={pal.skinShadow} strokeWidth={2.8} strokeLinecap="round" opacity={0.85}
    />
  ) : (
    <g opacity={0.8}>
      <path d={`M ${f(shiftX + hw * 0.1)} ${f(eyeY + 2)} Q ${f(noseTipX + 3)} ${f(eyeY + 12)}, ${f(shiftX + hw * 0.06)} ${f(eyeY + 16)}`}
        fill="none" stroke={pal.skinShadow} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );

  // Luka dahi Sangkuriang (clue plot, posisi terkunci): kiri-atas dari penonton.
  const scar = p.hair === 'iket' && !back ? (
    <g transform={`translate(${f(shiftX - hw * 0.36 * Math.max(cosY, 0.15) + sinY * hw * 0.16)} ${f(-21 + pitchShift * 0.5)}) rotate(-24)`}>
      <path d="M -5.5 0 Q 0 -2 6 0.6" fill="none"
        stroke={p.silhouette ? pal.skin : '#E4B98F'} strokeWidth={3} strokeLinecap="round" />
      <path d="M -5.5 1.8 Q 0 -0.4 6 2.2" fill="none"
        stroke={p.silhouette ? pal.skin : shade(pal.skinShadow, -0.1)} strokeWidth={1.8} strokeLinecap="round" opacity={0.85} />
    </g>
  ) : null;

  const bunX = back ? 0 : -sinY * hw * 0.92;
  const bunY = back ? -6 : -13;
  const hairBack = p.hair === 'sanggul' ? (
    <g>
      <circle cx={bunX} cy={bunY} r={back ? 26 : 24} fill={pal.hair} />
      <path d={`M ${f(bunX - 15)} ${f(bunY - 8)} Q ${f(bunX)} ${f(bunY - 20)}, ${f(bunX + 15)} ${f(bunY - 7)}`}
        fill="none" stroke={pal.hairSheen} strokeWidth={3.4} strokeLinecap="round" opacity={0.8} />
      <path d={`M ${f(bunX - 13)} ${f(bunY + 9)} Q ${f(bunX + 2)} ${f(bunY + 17)}, ${f(bunX + 14)} ${f(bunY + 6)}`}
        fill="none" stroke={pal.hairSheen} strokeWidth={2.6} strokeLinecap="round" opacity={0.55} />
      {/* tusuk konde kayu/emas kecil, gerak sekunder tertinggal */}
      <g transform={`rotate(${f(p.flutter * 4)} ${f(bunX)} ${f(bunY)})`}>
        <path d={`M ${f(bunX - 24)} ${f(bunY - 13)} L ${f(bunX + 22)} ${f(bunY + 9)}`}
          stroke={p.silhouette ? pal.hair : '#8A5A33'} strokeWidth={3.6} strokeLinecap="round" />
        <circle cx={bunX + 24} cy={bunY + 10} r={4.4} fill={pal.gold} />
      </g>
    </g>
  ) : p.hair === 'anak' ? (
    <g>
      <circle cx={back ? 0 : -sinY * hw * 0.55} cy={-44} r={11} fill={pal.hair} />
      <path d={`M ${f((back ? 0 : -sinY * hw * 0.55) - 8)} -50 Q ${f(back ? 0 : -sinY * hw * 0.55)} -58, ${f((back ? 0 : -sinY * hw * 0.55) + 8)} -50`}
        fill="none" stroke={pal.hairSheen} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  ) : null;

  const hairCap = back ? (
    <g>
      <path d={outline} fill={pal.hair} />
      <path d={`M ${f(-hw * 0.62)} 34 Q 0 66, ${f(hw * 0.62)} 34 Q ${f(hw * 0.4)} 58, 0 62 Q ${f(-hw * 0.4)} 58, ${f(-hw * 0.62)} 34 Z`}
        fill={pal.hair} />
      {p.hair === 'iket' && (
        <path d={`M ${f(-hw * 1.0)} -12 C ${f(-hw * 1.04)} -40, ${f(-hw * 0.55)} -56, 0 -56
                  C ${f(hw * 0.62)} -55, ${f(hw * 1.04)} -38, ${f(hw * 1.0)} -10
                  C ${f(hw * 0.6)} -22, ${f(-hw * 0.6)} -22, ${f(-hw * 1.0)} -12 Z`}
          fill={p.silhouette ? pal.hair : '#5E3B20'} />
      )}
      <path d={`M ${f(-hw * 0.6)} -38 Q 0 -52, ${f(hw * 0.62)} -36`} fill="none"
        stroke={pal.hairSheen} strokeWidth={3.4} strokeLinecap="round" opacity={0.7} />
    </g>
  ) : p.hair === 'sanggul' ? (
    <path
      d={`M ${f(-hw * 1.0)} 18 C ${f(-hw * 1.04)} -28, ${f(-hw * 0.62)} -53, 0 -54
          C ${f(hw * 0.64)} -53, ${f(hw * 1.04)} -28, ${f(hw * 1.0)} 16
          C ${f(hw * 0.94)} -10, ${f(hw * 0.7)} -24, ${f(shiftX + hw * 0.34)} -28
          C ${f(shiftX - hw * 0.3)} -31, ${f(-hw * 0.72)} -22, ${f(-hw * 1.0)} 18 Z`}
      fill={pal.hair}
    />
  ) : p.hair === 'anak' ? (
    <path
      d={`M ${f(-hw * 0.99)} 2 C ${f(-hw * 1.02)} -32, ${f(-hw * 0.55)} -53, 2 -53
          C ${f(hw * 0.66)} -52, ${f(hw * 1.02)} -28, ${f(hw * 0.98)} 0
          C ${f(hw * 0.7)} -20, ${f(hw * 0.4)} -27, ${f(shiftX + 6)} -30
          C ${f(shiftX - hw * 0.4)} -31, ${f(-hw * 0.72)} -20, ${f(-hw * 0.99)} 2 Z`}
      fill={pal.hair}
    />
  ) : (
    // iket totopong: rambut pendek di sisi, band sogan di atas dahi terbuka
    <g>
      <path
        d={`M ${f(-hw * 0.99)} 10 C ${f(-hw * 1.03)} -34, ${f(-hw * 0.5)} -54, 0 -54
            C ${f(hw * 0.6)} -53, ${f(hw * 1.03)} -32, ${f(hw * 0.99)} 8
            C ${f(hw * 0.94)} -14, ${f(hw * 0.8)} -24, ${f(hw * 0.6)} -28
            L ${f(-hw * 0.62)} -28 C ${f(-hw * 0.84)} -22, ${f(-hw * 0.95)} -8, ${f(-hw * 0.99)} 10 Z`}
        fill={pal.hair}
      />
      <path
        d={`M ${f(-hw * 1.0)} -14 C ${f(-hw * 1.04)} -40, ${f(-hw * 0.55)} -56, 0 -56
            C ${f(hw * 0.62)} -55, ${f(hw * 1.04)} -38, ${f(hw * 1.0)} -12
            C ${f(hw * 0.72)} -24, ${f(hw * 0.4)} -29, ${f(shiftX + 4)} -31
            C ${f(shiftX - hw * 0.42)} -30, ${f(-hw * 0.78)} -24, ${f(-hw * 1.0)} -14 Z`}
        fill={p.silhouette ? pal.hair : '#5E3B20'}
      />
      {/* motif rereng kecil pada iket, mengikuti lengkung band */}
      {!p.silhouette && [-0.72, -0.42, -0.12, 0.18, 0.48, 0.76].map((t, i) => (
        <path key={i}
          d={`M ${f(t * hw + shiftX * 0.4)} ${f(-52 + Math.abs(t) * 13)} q 5 8 3 17`}
          fill="none" stroke="#A98A5F" strokeWidth={1.8} opacity={0.55} strokeLinecap="round" />
      ))}
      {/* simpul depan-samping + ekor kain berkibar (spring + angin) */}
      <g transform={`translate(${f(shiftX + hw * (0.52 + 0.3 * sinY))} -34)`}>
        <ellipse cx={0} cy={0} rx={10} ry={7.5} fill={p.silhouette ? pal.hair : '#4E3018'}
          transform="rotate(-18)" />
        <path
          d={`M 4 4 Q ${f(14 + p.windDir * (6 + p.flutter * 7))} ${f(16 + p.flutter * 5)},
              ${f(10 + p.windDir * (12 + p.flutter * 11))} ${f(34 + p.flutter * 6)}
              L ${f(2 + p.windDir * (9 + p.flutter * 9))} ${f(36 + p.flutter * 5)}
              Q ${f(4 + p.windDir * 4)} 18, -2 6 Z`}
          fill={p.silhouette ? pal.hair : '#5E3B20'}
        />
      </g>
    </g>
  );

  const rimSide = p.keyDir === 0 ? 1 : p.keyDir;
  const rim = !p.silhouette ? (
    <path
      d={`M ${f(rimSide * hw * 0.8)} -40 C ${f(rimSide * hw * 1.0)} -24, ${f(rimSide * hw * 1.01)} -4, ${f(rimSide * hw * 0.94)} 14`}
      fill="none" stroke={p.rimColor} strokeWidth={2.2} strokeLinecap="round" opacity={0.55}
    />
  ) : null;

  return (
    <g transform={`translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.tiltDeg)})`}>
      <defs>
        <clipPath id={clipId}><path d={outline} /></clipPath>
      </defs>
      {!back && hairBack}
      <path d={outline} fill={pal.skin} />
      <g clipPath={`url(#${clipId})`}>
        {/* highlight sisi key + terminator melengkung + AO */}
        {!p.silhouette && (
          <>
            <ellipse cx={-shadowSide * hw * 0.42} cy={-18} rx={hw * 0.52} ry={30}
              fill={mix(pal.skinLight, p.keyColor, 0.3)} opacity={0.34} />
            <path d={terminator} fill={mix(pal.skinShadow, p.shadowColor, p.shadowStrength * 0.6)}
              opacity={0.62} />
            <ellipse cx={shiftX * 0.6} cy={52} rx={hw * 0.5} ry={8}
              fill={pal.skinShadow} opacity={0.3} />
            {ex.blush > 0 && !back && (
              <ellipse cx={shiftX + hw * 0.34} cy={16 + pitchShift} rx={10} ry={6}
                fill="#C46A4E" opacity={0.28 * ex.blush} />
            )}
          </>
        )}
      </g>
      {hairCap}
      {back && hairBack}
      {!back && (
        <>
          {/* telinga + giwang emas kecil menempel (Dayang) */}
          <ellipse cx={earX} cy={6 + pitchShift * 0.6} rx={4.1} ry={6.2}
            fill={pal.skinShadow} opacity={0.9} />
          <ellipse cx={earX} cy={6 + pitchShift * 0.6} rx={3} ry={4.8} fill={pal.skin} />
          {p.hair === 'sanggul' && (
            <circle cx={earX} cy={13.5 + pitchShift * 0.6} r={2.6} fill={pal.gold} />
          )}
          {brow(farEyeX, farEyeScale, 1, 'bf')}
          {brow(nearEyeX, 1, -1, 'bn')}
          {eye(farEyeX, farEyeScale, 'ef')}
          {eye(nearEyeX, 1, 'en')}
          {nose}
          {mouth()}
          {scar}
        </>
      )}
      {rim}
    </g>
  );
};
