import React from 'react';
import {blobPath, DAY_LIGHT, EnvProps, litSide, seededRand, smoothOpen, tone} from './types';
import {ContactShadow} from './trees';

/**
 * Batu bersudut (prompt §4.2): bidang terang/gelap tegas, retakan,
 * lumut sisi teduh, tepi tidak membulat — BUKAN bola. Termasuk batu
 * bendungan dan batu tatapakan. Origin = tengah alas kontak tanah.
 */

export const Rock: React.FC<EnvProps & {w?: number; h?: number; base?: string; moss?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1,
  w = 130, h = 92, base = '#6E6A5E', moss = 0.6,
}) => {
  const rnd = seededRand(seed * 131);
  const s = litSide(light);
  // Siluet bersudut: titik-titik dengan jitter, puncak tidak di tengah
  const peakX = (rnd() - 0.5) * w * 0.34;
  const outline: Array<[number, number]> = [
    [-w / 2, 0], [-w * (0.42 + rnd() * 0.08), -h * (0.34 + rnd() * 0.14)],
    [-w * (0.24 + rnd() * 0.1), -h * (0.68 + rnd() * 0.14)], [peakX, -h],
    [w * (0.2 + rnd() * 0.12), -h * (0.74 + rnd() * 0.12)],
    [w * (0.4 + rnd() * 0.08), -h * (0.4 + rnd() * 0.16)], [w / 2, -h * 0.08], [w * 0.44, 0],
  ];
  const poly = outline.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';
  // Bidang facet: dari puncak ke titik-titik alas, terang ke arah key
  const facetPts: Array<[number, number]> = [
    [-w * 0.3, 0], [-w * 0.06, -h * (0.3 + rnd() * 0.2)], [w * 0.18, 0], [w * 0.38, -h * 0.34],
  ];
  const cracks = Array.from({length: 4}, () => {
    let cx = (rnd() - 0.5) * w * 0.7;
    let cy = -h * (0.45 + rnd() * 0.45);
    const pts: Array<[number, number]> = [[cx, cy]];
    for (let i = 0; i < 3; i++) {
      cx += (rnd() - 0.5) * w * 0.16;
      cy += h * (0.12 + rnd() * 0.14);
      pts.push([cx, Math.min(cy, -4)]);
    }
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  });
  const mossPatches = Array.from({length: Math.round(6 * moss)}, () => ({
    cx: -s * w * (0.08 + rnd() * 0.3), cy: -h * (0.12 + rnd() * 0.55),
    rx: w * (0.08 + rnd() * 0.13), ry: h * (0.05 + rnd() * 0.09), sd: Math.floor(rnd() * 999),
  }));
  const speckles = Array.from({length: 22}, () => ({
    cx: (rnd() - 0.5) * w * 0.85, cy: -rnd() * h * 0.82, r: 1.4 + rnd() * 2.6, lit: rnd(),
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={w * 0.62} light={light} />}
      <path d={poly} fill={tone(base, light, -0.3)} />
      {/* Facet terang sisi key */}
      <path
        d={`M${peakX},${-h} L${s * w * 0.44},${-h * 0.3} L${s * w * 0.4},0 L${facetPts[2][0] * s},0 L${facetPts[1][0]},${facetPts[1][1]} Z`}
        fill={tone(base, light, 0.62)}
        opacity={0.92}
      />
      {/* Facet gelap sisi lawan */}
      <path
        d={`M${peakX},${-h} L${-s * w * 0.46},${-h * 0.38} L${-s * w * 0.44},0 L${facetPts[0][0] * -s},0 L${facetPts[1][0]},${facetPts[1][1]} Z`}
        fill={tone(base, light, -0.85)}
        opacity={0.9}
      />
      {/* Bidang atas menangkap langit */}
      <path
        d={`M${outline[2][0]},${outline[2][1]} L${peakX},${-h} L${outline[4][0]},${outline[4][1]} L${facetPts[1][0] + w * 0.1},${facetPts[1][1] - h * 0.16} L${facetPts[1][0] - w * 0.14},${facetPts[1][1] - h * 0.1} Z`}
        fill={tone(base, light, 0.95)}
        opacity={0.85}
      />
      <g fill="none" stroke={tone('#38342C', light, -0.5)} strokeWidth={2} opacity={0.65} strokeLinejoin="round">
        {cracks.map((d, i) => <path key={i} d={d} />)}
      </g>
      {mossPatches.map((m, i) => (
        <path key={i} d={blobPath(m.cx, m.cy, m.rx, m.ry, m.sd, 0.55, 8)} fill={tone('#4E6B3A', light, -0.1)} opacity={0.85} />
      ))}
      {speckles.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.lit > 0.5 ? tone(base, light, 1.4) : tone(base, light, -0.9)} opacity={0.6} />
      ))}
      <path d={`M${outline[2][0]},${outline[2][1]} L${peakX},${-h} L${outline[4][0]},${outline[4][1]}`} fill="none" stroke={tone(base, light, 1.8)} strokeWidth={2.6} opacity={0.7} strokeLinejoin="round" />
    </g>
  );
};

/** Kelompok batu sungai/tepi danau: ukuran menurun, sebagian terendam (submerge 0..1). */
export const RockCluster: React.FC<EnvProps & {count?: number; spread?: number; submerge?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, opacity = 1,
  count = 5, spread = 300, submerge = 0,
}) => {
  const rnd = seededRand(seed * 139);
  const rocks = Array.from({length: count}, (_, i) => ({
    dx: (i / Math.max(1, count - 1) - 0.5) * spread + (rnd() - 0.5) * 40,
    dy: (rnd() - 0.5) * 22,
    w: 62 + rnd() * 96, h: 42 + rnd() * 66, sd: seed * 10 + i * 3 + 1, fl: rnd() > 0.5,
  })).sort((a, b) => a.dy - b.dy);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {rocks.map((r, i) => (
        <Rock key={i} x={r.dx} y={r.dy + r.h * submerge * 0.55} w={r.w} h={r.h} seed={r.sd} flip={r.fl} light={light} frame={frame} contactShadow={submerge < 0.4} />
      ))}
      {submerge > 0.1 && (
        <g fill="none" stroke={tone('#D8E4E2', light, 0.6)} strokeWidth={2.4} opacity={0.55}>
          {rocks.map((r, i) => (
            <path key={i} d={smoothOpen([[r.dx - r.w * 0.62, r.dy + 4], [r.dx - r.w * 0.2, r.dy + 9], [r.dx + r.w * 0.3, r.dy + 5], [r.dx + r.w * 0.66, r.dy + 10]])} />
          ))}
        </g>
      )}
    </g>
  );
};
