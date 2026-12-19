/**
 * Konstruksi bentuk Bézier organik (§2.2): nol sudut 90° di tubuh,
 * taper + kurva otot, joint cap bulat, tangan 4 jari + jempol,
 * kaki tumit + punggung + jari menapak.
 */
import React from 'react';
import {f, lerp, norm, perp, sub, type Pt} from './util';
import type {HandPose} from './types';

/**
 * Path anggota tubuh meruncing dari a (tebal w0) ke b (w1), dengan
 * tonjolan otot di sisi luar dekat pangkal. Ujung b membulat (joint cap).
 */
export const limbPath = (
  a: Pt, b: Pt, w0: number, w1: number, bulge = 0.16,
): string => {
  const d = norm(sub(b, a));
  const n = perp(d);
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const p = (t: number, side: number, extra = 0): Pt => {
    const w = lerp(w0, w1, t) / 2 + extra;
    return {
      x: a.x + d.x * L * t + n.x * side * w,
      y: a.y + d.y * L * t + n.y * side * w,
    };
  };
  const aL = p(0, 1), aR = p(0, -1);
  const bL = p(1, 1), bR = p(1, -1);
  const mL1 = p(0.32, 1, w0 * bulge), mL2 = p(0.72, 1, w0 * bulge * 0.35);
  const mR1 = p(0.72, -1, w0 * bulge * 0.3), mR2 = p(0.3, -1, w0 * bulge * 0.8);
  const cap = {x: b.x + d.x * w1 * 0.52, y: b.y + d.y * w1 * 0.52};
  return [
    `M ${f(aL.x)} ${f(aL.y)}`,
    `C ${f(mL1.x)} ${f(mL1.y)}, ${f(mL2.x)} ${f(mL2.y)}, ${f(bL.x)} ${f(bL.y)}`,
    `Q ${f(cap.x)} ${f(cap.y)}, ${f(bR.x)} ${f(bR.y)}`,
    `C ${f(mR1.x)} ${f(mR1.y)}, ${f(mR2.x)} ${f(mR2.y)}, ${f(aR.x)} ${f(aR.y)}`,
    `Q ${f(a.x - d.x * w0 * 0.4)} ${f(a.y - d.y * w0 * 0.4)}, ${f(aL.x)} ${f(aL.y)} Z`,
  ].join(' ');
};

/** Garis rim di sepanjang sisi anggota tubuh yang menghadap key light. */
export const limbRimPath = (a: Pt, b: Pt, w0: number, w1: number, side: 1 | -1): string => {
  const d = norm(sub(b, a));
  const n = perp(d);
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const p = (t: number): Pt => {
    const w = lerp(w0, w1, t) / 2 - 2.5;
    return {x: a.x + d.x * L * t + n.x * side * w, y: a.y + d.y * L * t + n.y * side * w};
  };
  const p0 = p(0.06), p1 = p(0.45), p2 = p(0.92);
  return `M ${f(p0.x)} ${f(p0.y)} Q ${f(p1.x)} ${f(p1.y)}, ${f(p2.x)} ${f(p2.y)}`;
};

/** Pita bayangan melengkung di sisi gelap anggota tubuh (terminator ikut bentuk). */
export const limbShadowPath = (a: Pt, b: Pt, w0: number, w1: number, side: 1 | -1): string => {
  const d = norm(sub(b, a));
  const n = perp(d);
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const edge = (t: number, inset: number): Pt => {
    const w = lerp(w0, w1, t) / 2 - inset;
    return {x: a.x + d.x * L * t + n.x * side * w, y: a.y + d.y * L * t + n.y * side * w};
  };
  const e0 = edge(0.02, 0), e1 = edge(0.5, 0), e2 = edge(0.98, 0);
  const i2 = edge(0.98, w1 * 0.36), i1 = edge(0.5, w0 * 0.3), i0 = edge(0.02, w0 * 0.34);
  return [
    `M ${f(e0.x)} ${f(e0.y)} Q ${f(e1.x)} ${f(e1.y)}, ${f(e2.x)} ${f(e2.y)}`,
    `Q ${f(i2.x)} ${f(i2.y)}, ${f(i1.x)} ${f(i1.y)}`,
    `Q ${f(i0.x)} ${f(i0.y)}, ${f(e0.x)} ${f(e0.y)} Z`,
  ].join(' ');
};

/**
 * Tangan dengan 4 jari + jempol terbaca. Lokal: pergelangan di (0,0),
 * jari mengarah +y, jempol di sisi `thumbSide`. Ukuran acuan panjang 72.
 */
export const Hand: React.FC<{
  x: number; y: number; angleDeg: number; scale: number;
  pose: HandPose; skin: string; shadow: string; thumbSide?: 1 | -1;
}> = ({x, y, angleDeg, scale, pose, skin, shadow, thumbSide = 1}) => {
  const ts = thumbSide;
  // jari: [x pangkal, panjang, lebar, lengkung ujung x]
  const finger = (fx: number, lenF: number, w: number, bend: number, key: string) => (
    <path
      key={key}
      d={`M ${fx - w / 2} 26 Q ${fx - w / 2 + bend * 0.4} ${26 + lenF * 0.6}, ${fx + bend} ${26 + lenF}
          Q ${fx + bend + w * 0.42} ${26 + lenF + 2}, ${fx + w / 2 + bend * 0.5} ${26 + lenF * 0.55}
          Q ${fx + w / 2} 30, ${fx + w / 2} 24 Z`}
      fill={skin}
    />
  );
  const palm = (
    <path
      d={`M -15 -4 C -17 10, -16 22, -13 30 C -6 36, 7 36, 13 30
          C 16 20, 16 8, 14 -4 C 6 -9, -7 -9, -15 -4 Z`}
      fill={skin}
    />
  );
  const palmShadow = (
    <path
      d={`M ${ts * 13} -2 C ${ts * 15} 12, ${ts * 13} 24, ${ts * 8} 31
          C ${ts * 4} 24, ${ts * 5} 8, ${ts * 7} -4 Z`}
      fill={shadow} opacity={0.55}
    />
  );
  let content: React.ReactNode = null;
  if (pose === 'santai') {
    content = (<>
      {finger(-10.5, 30, 7.5, 2.5, 'a')}{finger(-3.6, 35, 7.8, 1, 'b')}
      {finger(3.4, 33, 7.6, -0.5, 'c')}{finger(10.2, 25, 7, -2.5, 'd')}
      {palm}{palmShadow}
      <path d={`M ${ts * 12} 8 Q ${ts * 22} 16, ${ts * 21} 30 Q ${ts * 20} 36, ${ts * 15} 34 Q ${ts * 11} 24, ${ts * 10} 14 Z`} fill={skin} />
    </>);
  } else if (pose === 'terbuka') {
    content = (<>
      {finger(-13, 30, 7.5, -6, 'a')}{finger(-4.5, 36, 7.8, -2, 'b')}
      {finger(4, 34, 7.6, 2.5, 'c')}{finger(11.5, 27, 7, 6.5, 'd')}
      {palm}{palmShadow}
      <path d={`M ${ts * 12} 6 Q ${ts * 26} 10, ${ts * 29} 22 Q ${ts * 29} 29, ${ts * 23} 28 Q ${ts * 15} 22, ${ts * 10} 14 Z`} fill={skin} />
    </>);
  } else if (pose === 'genggam' || pose === 'pegang-benda') {
    content = (<>
      <path d={`M -16 -4 C -19 12, -17 28, -9 36 C 0 42, 12 40, 16 32
                C 19 20, 18 6, 14 -4 C 5 -10, -8 -10, -16 -4 Z`} fill={skin} />
      {[-10, -3.4, 3.2, 9.6].map((fx, i) => (
        <path key={i} d={`M ${fx - 3.4} 30 Q ${fx} ${38 + (i === 1 || i === 2 ? 3 : 0)}, ${fx + 3.4} 30`}
          fill="none" stroke={shadow} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
      ))}
      <path d={`M ${ts * 14} 4 Q ${ts * 20} 16, ${ts * 12} 26 Q ${ts * 6} 30, ${ts * 4} 24 Q ${ts * 9} 14, ${ts * 9} 6 Z`} fill={skin} />
      {palmShadow}
    </>);
  } else if (pose === 'tunjuk') {
    content = (<>
      {finger(ts * -3, 44, 8, ts * -1, 'idx')}
      <path d={`M -16 -4 C -19 12, -17 28, -9 36 C 0 42, 12 40, 16 32
                C 19 20, 18 6, 14 -4 C 5 -10, -8 -10, -16 -4 Z`} fill={skin} />
      {[2, 8.5].map((fx, i) => (
        <path key={i} d={`M ${ts * fx - 3.2} 30 Q ${ts * fx} 37, ${ts * fx + 3.2} 30`}
          fill="none" stroke={shadow} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
      ))}
      <path d={`M ${ts * 13} 2 Q ${ts * 21} 12, ${ts * 15} 24 Q ${ts * 9} 28, ${ts * 7} 20 Q ${ts * 10} 10, ${ts * 9} 4 Z`} fill={skin} />
    </>);
  } else {
    // pegang-kain: jari melengkung melewati tepi kain, jempol menekan
    content = (<>
      {finger(-10.5, 24, 7.5, 5, 'a')}{finger(-3.6, 28, 7.8, 4, 'b')}
      {finger(3.4, 27, 7.6, 3, 'c')}{finger(10.2, 20, 7, 1, 'd')}
      {palm}{palmShadow}
      <path d={`M ${ts * 12} 6 Q ${ts * 24} 12, ${ts * 25} 24 Q ${ts * 24} 31, ${ts * 18} 30 Q ${ts * 12} 22, ${ts * 10} 12 Z`} fill={skin} />
    </>);
  }
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(angleDeg)}) scale(${scale})`}>
      {content}
    </g>
  );
};

/**
 * Kaki menapak: tumit, lengkung telapak, punggung kaki, jari.
 * Lokal: pergelangan di (0,0), jari ke +x (arah hadap terproyeksi),
 * tanah di y=ankleH. foreshorten 0 (depan) .. 1 (samping).
 */
export const footPath = (lenF: number, ankleH: number, foreshorten: number): string => {
  const L = lenF * (0.27 + 0.73 * foreshorten);
  const heel = -lenF * 0.17 * (0.4 + 0.6 * foreshorten);
  ankleH = ankleH * 0.78;
  const w = 15 + (1 - foreshorten) * 13; // lebar tampak dari depan
  void w;
  return [
    `M ${f(heel)} ${f(ankleH - 4)}`,
    `C ${f(heel - 2)} ${f(ankleH * 0.3)}, ${f(heel + 3)} ${f(-ankleH * 0.85)}, ${f(3)} ${f(-ankleH * 1.05)}`,
    `C ${f(L * 0.36)} ${f(-ankleH * 0.72)}, ${f(L * 0.64)} ${f(-ankleH * 0.22)}, ${f(L * 0.82)} ${f(ankleH * 0.3)}`,
    // jari kaki: tiga tonjolan membulat
    `Q ${f(L * 0.94)} ${f(ankleH * 0.3)}, ${f(L * 0.97)} ${f(ankleH * 0.62)}`,
    `Q ${f(L * 1.0)} ${f(ankleH * 0.92)}, ${f(L * 0.9)} ${f(ankleH)}`,
    `Q ${f(L * 0.82)} ${f(ankleH * 0.86)}, ${f(L * 0.74)} ${f(ankleH)}`,
    `L ${f(L * 0.3)} ${f(ankleH)}`,
    `Q ${f(L * 0.12)} ${f(ankleH * 0.82)}, ${f(heel + 4)} ${f(ankleH)} Z`,
  ].join(' ');
};

/** Lipatan kain: garis lengkung dari titik tegangan menyebar ke hem. */
export const foldLines = (
  origin: Pt, hemY: number, spread: number, count: number, sway: number,
): string[] => {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const hx = origin.x + (t - 0.5) * 2 * spread + sway;
    const midX = origin.x + (t - 0.5) * spread * 1.15 + sway * 0.45;
    const midY = (origin.y + hemY) / 2;
    out.push(
      `M ${f(origin.x + (t - 0.5) * 26)} ${f(origin.y)} Q ${f(midX)} ${f(midY)}, ${f(hx)} ${f(hemY)}`,
    );
  }
  return out;
};
