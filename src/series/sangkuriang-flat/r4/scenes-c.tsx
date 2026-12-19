import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {beatById, cuesFor} from '../timing';
import {CharacterR4, buildBody, characterBox, lerpExpression, lerpPose, presetPose, withIdle, blinkAt} from './character';
import type {Pose} from './character';
import {makeShot, place, validateScene} from './ground';
import type {SceneObject} from './ground';
import {
  BrushField, ContactAO, ControlledBloom, GodRaysVol, LightPool, MeshGradient,
  NormalLit, Painterly, PostStack, VolumetricFog,
} from './pipeline';
import type {GradePreset} from './pipeline';
import {
  DEFAULT_KICK_TIMING, KICK_MYTH, kickBoatWorldAtFrame, kickPoseAt, splashDropletAt,
} from './physics';

/**
 * SCENE-C RONDE 4 — shot 7A–9A portrait 1080×1920 (PROMPT-RONDE4 A,C,D,E,F,G,I
 * + r4-shotlist.md + keputusan koordinator gelombang 2).
 *
 * Timing (frame lokal shot; narasi/timing tidak berubah):
 *   7A 86f · 7B 48f · 7C 52f (beat kain-merah 186f)
 *   8A 110f · 8B 57f (beat tendangan 167f) — MATCH CUT di benturan f109
 *     relatif beat (perahu terbalik penuh −180°), sesuai keputusan
 *     koordinator yang menyelesaikan selisih fisika/shotlist.
 *   9A 151f (beat cta); title card masuk f115 ≈ 58,8 dtk absolut.
 *
 * Fisika 8A (physics.ts apa adanya): kontak f48–49, lepas f49, benturan
 * f109, parabola g=9,81, rotasi konstan −90°/dtk, perahu kaku.
 * PAN mengikuti perahu; ppm bidang perahu KONSTAN 48 selama di udara
 * (fisika layar = fisika dunia); pull back hanya sebelum kontak
 * (CU→WS f22–46) dan sesudah mendarat (8B). Sangkuriang keluar frame
 * kiri sesudah follow-through. Hentakan kamera maks 3px × 2f di kontak —
 * satu-satunya pengecualian nol-shake, tercatat di sini.
 *
 * Kedalaman 8–10 layer tiap shot: langit → punggungan jauh → kabut
 * antar-layer → punggungan/lembah tengah → air/tanah → subjek →
 * foreground blur → partikel 3 kedalaman → PostStack (grade color
 * script, bloom bright-pass, grain). Subtitle + title card DI LUAR
 * PostStack. Safe zone universal x90–990 y260–1660; kritis kanan/bawah
 * ≤984/≤1600. Bbox terdaftar di SAFE_ELEMENTS_C (gate JSON).
 * Grounding: registry z + place() per shot (validateScene harus kosong),
 * kaki tumpu IK-ish lewat pose kickPoseAt (lutut tumpu menekuk, recoil).
 * Maks 2 tokoh penuh/frame (jin 7B = siluet buyar, bukan tokoh penuh).
 */

export const W = 1080;
export const H = 1920;
if (W >= H) throw new Error('FORMAT RONDE 4: kanvas wajib portrait 1080x1920');

export const SHOT_DURATIONS_C = {
  '7A': 86, '7B': 48, '7C': 52, '8A': 110, '8B': 57, '9A': 151,
} as const;

/* ------------------------------------------------------------ util */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const seg = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};
const SERIF = "'EB Garamond', Georgia, serif";
const DISPLAY = "'Playfair Display', Georgia, serif";

/** Registry grounding: validasi fail-closed saat still dirender. */
const registry = (objects: SceneObject[]): SceneObject[] => {
  const v = validateScene(objects);
  if (v.length) throw new Error(`[R4 SCENE-C registry] ${v.join('; ')}`);
  return [...objects].sort((a, b) => b.z - a.z);
};

const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}
    style={{position: 'absolute', inset: 0, display: 'block', overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** Dunia shot di dalam PostStack; subtitle/title di luar. */
const ShotShell: React.FC<{
  grade: GradePreset; frame: number; children: React.ReactNode;
  bloomThreshold?: number;
}> = ({grade, frame, children, bloomThreshold = 0.72}) => (
  <AbsoluteFill style={{background: '#0d1622', overflow: 'hidden'}}>
    <PostStack grade={grade} frame={frame} bloomThreshold={bloomThreshold}
      bloomStrength={0.5} bloomRadius={8} ca={0.5} vignette={0.38}
      grain={0.34} blotch={0.12} sharpen={1.1}>
      <div style={{position: 'absolute', inset: 0}}>{children}</div>
    </PostStack>
  </AbsoluteFill>
);

/* ------------------------------------------------------------ langit & lanskap */

/** Langit mesh-gradient + sapuan kuas horizontal + bintang opsional. */
const Sky: React.FC<{
  stops: {offset: number; color: string}[];
  brush: string[]; seed: number; frame: number;
  blobs?: {cx: number; cy: number; r: number; color: string; opacity: number}[];
  stars?: number; starFade?: number;
}> = ({stops, brush, seed, frame, blobs = [], stars = 0, starFade = 1}) => {
  const rand = rng(seed * 31 + 7);
  const starPts = Array.from({length: stars}, () => ({
    x: rand() * 1180 - 50, y: Math.pow(rand(), 1.4) * 900,
    r: 0.8 + rand() * 2.0, ph: rand() * 6.28,
  }));
  return (
    <Svg>
      <MeshGradient x={-320} y={-240} w={1720} h={2400} stops={stops} blobs={blobs} seed={seed} />
      <BrushField x={-320} y={-200} w={1720} h={1500} colors={brush} count={175}
        angleDeg={2} flow={16} lenMin={70} lenMax={230} widthMin={9} widthMax={34}
        opacity={0.52} seed={seed} frame={frame} driftX={3} />
      {starPts.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#E8EEF4"
          opacity={starFade * (0.35 + 0.4 * (0.5 + 0.5 * Math.sin(frame / 9 + s.ph)))} />
      ))}
    </Svg>
  );
};

/** Profil punggungan angular (bukan kubah): titik-titik patah + sapuan ter-clip. */
const ridgePath = (baseY: number, amp: number, seed: number, x0 = -700, x1 = 1900): string => {
  const rand = rng(seed * 17 + 3);
  const n = 42;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) / n) * i;
    const prof = 0.58 + 0.2 * Math.sin(i * 0.55 + seed * 1.7) + 0.12 * Math.sin(i * 1.35 + seed * 0.6);
    const y = baseY - Math.max(0.18, prof) * amp - rand() * amp * 0.045;
    pts.push(`${x.toFixed(0)},${y.toFixed(0)}`);
  }
  return `M${x0},${H + 300} L${pts.join(' L')} L${x1},${H + 300} Z`;
};

const ShapeBrush: React.FC<{
  d: string; fill: string; brush: string[]; seed: number;
  bbox: {x: number; y: number; w: number; h: number};
  angleDeg?: number; count?: number; opacity?: number; frame?: number; driftX?: number;
  displacement?: number;
}> = ({d, fill, brush, seed, bbox, angleDeg = 24, count = 220, opacity = 0.4, frame, driftX}) => {
  const clipId = 'sb' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <defs><clipPath id={clipId}><path d={d} /></clipPath></defs>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${clipId})`}>
        <BrushField x={bbox.x} y={bbox.y} w={bbox.w} h={bbox.h} colors={brush}
          count={Math.round(count * 0.34)} angleDeg={angleDeg} flow={30} lenMin={36} lenMax={130}
          widthMin={6} widthMax={18} opacity={opacity} seed={seed + 5}
          frame={frame} driftX={driftX} />
      </g>
    </g>
  );
};

/** Pohon bercabang rumpun daun sapuan (anti-lolipop), goyang angin global. */
const Tree: React.FC<{
  x: number; groundY: number; h: number; trunk: string; leaves: string[];
  seed: number; frame: number; wind?: number; dark?: boolean;
}> = ({x, groundY, h, trunk, leaves, seed, frame, wind = 1, dark}) => {
  const clipId = 'tr' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const rand = rng(seed * 13 + 1);
  const sway = Math.sin(frame / 26 + seed) * 0.7 * wind;
  const clusters = Array.from({length: 17}, () => ({
    cx: x + (rand() - 0.5) * h * 0.9, cy: groundY - h * (0.58 + rand() * 0.46),
    rx: h * (0.065 + rand() * 0.075), ry: h * (0.055 + rand() * 0.065), rot: (rand() - 0.5) * 70,
  }));
  const lean = (rand() - 0.5) * h * 0.1;
  return (
    <g transform={`rotate(${sway} ${x} ${groundY})`} opacity={dark ? 0.92 : 1}>
      <defs>
        <clipPath id={clipId}>
          {clusters.map((c, i) => (
            <ellipse key={i} cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry}
              transform={`rotate(${c.rot} ${c.cx} ${c.cy})`} />
          ))}
        </clipPath>
      </defs>
      <path d={`M${x - h * 0.035},${groundY} Q${x + lean * 0.4},${groundY - h * 0.4} ${x + lean},${groundY - h * 0.76}
        L${x + lean + h * 0.022},${groundY - h * 0.76} Q${x + lean * 0.5 + h * 0.032},${groundY - h * 0.38} ${x + h * 0.045},${groundY} Z`}
        fill={trunk} />
      {clusters.slice(0, 5).map((c, i) => (
        <path key={i} d={`M${x + lean * 0.7},${groundY - h * 0.6} Q${(x + c.cx) / 2},${(groundY - h * 0.6 + c.cy) / 2 - 10} ${c.cx},${c.cy}`}
          stroke={trunk} strokeWidth={Math.max(2, h * 0.014)} fill="none" strokeLinecap="round" />
      ))}
      <g clipPath={`url(#${clipId})`}>
        <rect x={x - h * 0.6} y={groundY - h * 1.15} width={h * 1.2} height={h * 0.75} fill={leaves[0]} />
        <BrushField x={x - h * 0.6} y={groundY - h * 1.15} w={h * 1.2} h={h * 0.75}
          colors={leaves} count={105} angleDeg={-32} flow={42} lenMin={22} lenMax={74}
          widthMin={5} widthMax={14} opacity={0.55} seed={seed + 9} />
      </g>
    </g>
  );
};

/** Rumpun rumput/semak cantigi: helai melengkung searah angin. */
const Grass: React.FC<{
  x: number; groundY: number; w: number; h: number; colors: string[];
  seed: number; frame: number; wind?: number; n?: number;
}> = ({x, groundY, w, h, colors, seed, frame, wind = 1, n = 42}) => {
  const rand = rng(seed * 7 + 2);
  const blades = Array.from({length: n}, () => ({
    bx: x + (rand() - 0.5) * w, bh: h * (0.55 + rand() * 0.6),
    lean: (rand() - 0.2) * h * 0.35, c: colors[Math.floor(rand() * colors.length)],
    ph: rand() * 6.28, wd: 2.2 + rand() * 2.6,
  }));
  return (
    <g strokeLinecap="round" fill="none">
      {blades.map((b, i) => {
        const sway = Math.sin(frame / 17 + b.ph) * h * 0.05 * wind;
        return (
          <path key={i} stroke={b.c} strokeWidth={b.wd} opacity={0.92}
            d={`M${b.bx},${groundY} Q${b.bx + b.lean * 0.3 + sway * 0.4},${groundY - b.bh * 0.6} ${b.bx + b.lean + sway},${groundY - b.bh}`} />
        );
      })}
    </g>
  );
};

/** Partikel 3 kedalaman dari naskah (debu cahaya / kunang / abu), angin global. */
const Particles: React.FC<{
  frame: number; seed: number; color: string; count?: number;
  yMax?: number; windX?: number; glow?: boolean;
}> = ({frame, seed, color, count = 70, yMax = 1500, windX = 14, glow}) => {
  const rand = rng(seed * 19 + 4);
  const pts = Array.from({length: count}, (_, i) => {
    const depth = i % 3; // 0 jauh, 1 tengah, 2 dekat
    return {
      x0: rand() * 1240 - 80, y0: 180 + rand() * yMax, depth,
      r: [1.1, 2.0, 3.4][depth] * (0.7 + rand() * 0.7),
      sp: [0.45, 0.8, 1.35][depth], ph: rand() * 6.28,
    };
  });
  const t = frame / 30;
  return (
    <Svg style={glow ? {mixBlendMode: 'screen'} : undefined}>
      {pts.map((p, i) => {
        const x = ((p.x0 + windX * p.sp * t + Math.sin(t * 0.9 + p.ph) * 16) % 1240 + 1240) % 1240 - 80;
        const y = p.y0 + Math.sin(t * 0.6 + p.ph * 2) * 22 - t * 4 * p.sp % 60;
        return <circle key={i} cx={x} cy={y} r={p.r} fill={color}
          opacity={[0.28, 0.45, 0.65][p.depth]} />;
      })}
    </Svg>
  );
};

/** Tokoh ter-grounding: kaki di (cx, groundY) persis. */
const Figure: React.FC<{
  cx: number; groundY: number; heightPx: number;
  children: (h: number) => React.ReactNode; blur?: number; opacity?: number;
}> = ({cx, groundY, heightPx, children, blur, opacity}) => {
  const box = characterBox(heightPx);
  return (
    <div style={{
      position: 'absolute', left: cx - box.centerX, top: groundY - box.groundFromTop,
      filter: blur ? `blur(${blur}px)` : undefined, opacity, pointerEvents: 'none',
    }}>
      {children(heightPx)}
    </div>
  );
};

/* ------------------------------------------------------------ perahu & gunung */

/** Siluet lambung lokal (pusat 0,0): panjang L, kedalaman D. Dipakai 7B/8A
 *  dan sebagai bentuk match-cut gunung 8B (terbalik). */
const hullPath = (L: number, D: number): string =>
  `M${-L / 2},${-D * 0.16}
   Q${-L * 0.18},${-D * 0.3} ${L * 0.16},${-D * 0.3}
   Q${L * 0.4},${-D * 0.34} ${L / 2},${-D * 0.44}
   Q${L * 0.47},${D * 0.08} ${L * 0.3},${D * 0.34}
   Q${L * 0.05},${D * 0.52} ${-L * 0.24},${D * 0.4}
   Q${-L * 0.44},${D * 0.26} ${-L / 2},${-D * 0.16} Z`;

/** Perahu papan raksasa kaku: papan + rusuk + dek terbuka + sisi belum rampung. */
const Boat: React.FC<{
  L: number; D: number; tone: string; dark: string; rim: string;
  unfinished?: number; seed?: number;
}> = ({L, D, tone, dark, rim, unfinished = 0.5, seed = 41}) => {
  const clipId = 'boat' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const planks = [0.06, 0.2, 0.34, 0.47];
  const ribs = [-0.4, -0.28, -0.15, -0.02, 0.11, 0.24, 0.36];
  return (
    <g>
      <defs><clipPath id={clipId}><path d={hullPath(L, D)} /></clipPath></defs>
      <Painterly displacement={4} texture={0.32} texFreq={0.035} seed={seed}
        region={{x: -L / 2 - 24, y: -D * 0.62, w: L + 48, h: D * 1.3}}>
        <path d={hullPath(L, D)} fill={tone} />
        <g clipPath={`url(#${clipId})`}>
          <BrushField x={-L / 2} y={-D / 2} w={L} h={D}
            colors={[tone, dark, '#8A5A33', '#5E3D22']} count={110}
            angleDeg={4} flow={14} lenMin={44} lenMax={150} widthMin={6} widthMax={16}
            opacity={0.5} seed={seed + 3} />
          {/* bayangan bawah lambung (terminator melengkung) */}
          <path d={`M${-L / 2},${D * 0.12} Q0,${D * 0.62} ${L / 2},${D * 0.02} L${L / 2},${D * 0.6} L${-L / 2},${D * 0.6} Z`}
            fill={dark} opacity={0.55} />
          {planks.map((p, i) => (
            <path key={i} d={`M${-L / 2},${-D * 0.16 + p * D} Q0,${-D * 0.05 + p * D * 1.25} ${L / 2},${-D * 0.3 + p * D}`}
              stroke={dark} strokeWidth={3.2} fill="none" opacity={0.75} />
          ))}
          {ribs.map((r, i) => (
            <path key={i} d={`M${r * L},${-D * 0.34} Q${r * L + L * 0.03},0 ${r * L - L * 0.015},${D * 0.44}`}
              stroke={dark} strokeWidth={4.5} fill="none" opacity={0.5} />
          ))}
          {/* sisi belum rampung: celah papan dekat haluan */}
          {unfinished > 0 && (
            <g opacity={unfinished}>
              <path d={`M${L * 0.3},${-D * 0.3} L${L * 0.44},${-D * 0.36} L${L * 0.42},${D * 0.05} L${L * 0.31},${D * 0.1} Z`}
                fill="#241610" />
              <path d={`M${L * 0.33},${-D * 0.28} L${L * 0.5},${-D * 0.52}`} stroke="#7A4E2C"
                strokeWidth={9} strokeLinecap="round" />
            </g>
          )}
        </g>
      </Painterly>
      {/* dek terbuka + bibir lambung kena rim */}
      <ellipse cx={-L * 0.02} cy={-D * 0.29} rx={L * 0.33} ry={D * 0.052} fill="#1E1209" />
      <ellipse cx={-L * 0.02} cy={-D * 0.3} rx={L * 0.33} ry={D * 0.052} fill="none"
        stroke={rim} strokeWidth={2.6} opacity={0.45} />
      <path d={`M${-L / 2},${-D * 0.16} Q${-L * 0.18},${-D * 0.3} ${L * 0.16},${-D * 0.3} Q${L * 0.4},${-D * 0.34} ${L / 2},${-D * 0.44}`}
        stroke={rim} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* tiang buritan/haluan pendek */}
      <path d={`M${-L / 2 + 6},${-D * 0.16} L${-L / 2 - 4},${-D * 0.52}`} stroke={dark} strokeWidth={8} strokeLinecap="round" />
      <path d={`M${L / 2 - 8},${-D * 0.42} L${L / 2 + 4},${-D * 0.66}`} stroke={dark} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Profil Tangkuban Parahu: punggung datar memanjang (lambung terbalik),
 *  Kawah Ratu/Upas, lereng berhutan beralur. Lokal: pusat alas (0,0),
 *  lebar Wm, tinggi Hm ke atas (y negatif). */
const mountainPath = (Wm: number, Hm: number): string =>
  `M${-Wm / 2},0 L${-Wm * 0.42},${-Hm * 0.34} L${-Wm * 0.33},${-Hm * 0.62}
   L${-Wm * 0.24},${-Hm * 0.86} L${-Wm * 0.13},${-Hm * 0.97} L${Wm * 0.02},${-Hm}
   L${Wm * 0.1},${-Hm * 0.93} L${Wm * 0.17},${-Hm * 0.96} L${Wm * 0.27},${-Hm * 0.88}
   L${Wm * 0.36},${-Hm * 0.66} L${Wm * 0.44},${-Hm * 0.38} L${Wm / 2},0 Z`;

const Mountain: React.FC<{
  Wm: number; Hm: number; seed: number; frame: number;
  forest: string[]; base: string; rim: string; craterSteam?: number;
  pines?: number; lit?: boolean;
}> = ({Wm, Hm, seed, frame, forest, base, rim, craterSteam = 1, pines = 0, lit}) => {
  const clipId = 'mtn' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const d = mountainPath(Wm, Hm);
  const rand = rng(seed * 23 + 5);
  const gullies = Array.from({length: 14}, (_, i) => {
    const gx = -Wm * 0.36 + (i / 13) * Wm * 0.72 + (rand() - 0.5) * 26;
    const topY = -Hm * (0.72 + rand() * 0.24);
    return `M${gx},${topY} Q${gx + (rand() - 0.5) * 60},${topY / 2} ${gx + (gx > 0 ? 34 : -34)},-6`;
  });
  const pinePts = Array.from({length: pines}, () => {
    const px = (rand() - 0.5) * Wm * 0.86;
    const slope = 1 - Math.abs(px) / (Wm * 0.55);
    const py = -Hm * Math.max(0.04, slope * (0.25 + rand() * 0.62));
    return {px, py, s: 9 + rand() * 15};
  });
  const steam = Array.from({length: 16}, (_, i) => {
    const ph = (frame / 90 + i / 16) % 1;
    return {
      x: Wm * 0.1 + Math.sin(ph * 5 + i) * 26 + ph * 90,
      y: -Hm * 0.95 - ph * 190, r: 16 + ph * 54, o: (1 - ph) * 0.34 * craterSteam,
    };
  });
  const body = (
    <g>
      <defs><clipPath id={clipId}><path d={d} /></clipPath></defs>
      <Painterly displacement={10} texture={0.3} texFreq={0.028} seed={seed}
        region={{x: -Wm / 2 - 30, y: -Hm - 40, w: Wm + 60, h: Hm + 80}}>
        <path d={d} fill={base} />
        <g clipPath={`url(#${clipId})`}>
          <BrushField x={-Wm / 2} y={-Hm} w={Wm} h={Hm} colors={forest} count={200}
            angleDeg={38} flow={46} lenMin={30} lenMax={110} widthMin={6} widthMax={17}
            opacity={0.55} seed={seed + 7} />
          {/* lereng timur kena cahaya pagi */}
          <path d={`M${Wm * 0.05},${-Hm} L${Wm * 0.36},${-Hm * 0.66} L${Wm / 2},0 L${Wm * 0.12},0 Z`}
            fill={rim} opacity={0.34} style={{mixBlendMode: 'screen'}} />
          {gullies.map((g, i) => (
            <path key={i} d={g} stroke="#16281E" strokeWidth={5} fill="none" opacity={0.4} />
          ))}
          {pinePts.map((p, i) => (
            <path key={i} fill="#1E3A2A" opacity={0.85}
              d={`M${p.px},${p.py - p.s * 2.1} L${p.px + p.s * 0.55},${p.py} L${p.px + p.s * 0.18},${p.py} L${p.px + p.s * 0.18},${p.py + p.s * 0.4} L${p.px - p.s * 0.18},${p.py + p.s * 0.4} L${p.px - p.s * 0.18},${p.py} L${p.px - p.s * 0.55},${p.py} Z`} />
          ))}
        </g>
      </Painterly>
      {/* kawah: bibir + lantai belerang pucat */}
      <ellipse cx={Wm * 0.1} cy={-Hm * 0.95} rx={Wm * 0.068} ry={Hm * 0.034} fill="#A89878" />
      <ellipse cx={Wm * 0.1} cy={-Hm * 0.955} rx={Wm * 0.046} ry={Hm * 0.022} fill="#5E6658" />
      <path d={`M${-Wm * 0.24},${-Hm * 0.86} L${-Wm * 0.13},${-Hm * 0.97} L${Wm * 0.02},${-Hm} L${Wm * 0.27},${-Hm * 0.88}`}
        stroke={rim} strokeWidth={5} fill="none" opacity={0.85} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      {lit ? (
        <NormalLit region={{x: -Wm / 2 - 40, y: -Hm - 60, w: Wm + 80, h: Hm + 120}}
          lights={[{kind: 'distant', azimuthDeg: 18, elevationDeg: 34, color: '#FFE9BE', intensity: 0.72}]}
          ambient={0.58} ambientColor="#9DB8C4" bumpBlur={34} surfaceScale={1.7} specular={0.18}>
          {body}
        </NormalLit>
      ) : body}
      {steam.map((s, i) => (
        <ellipse key={i} cx={s.x} cy={s.y} rx={s.r * 1.5} ry={s.r * 0.62}
          fill="#F4F2EA" opacity={s.o} />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------ subtitle & kartu */

/** Panel subtitle safe-zone: x120–954, maks 2 baris, di luar PostStack. */
export const SUB_PANEL = {x: 120, width: 834, height: 170} as const;
const SubtitleC: React.FC<{beatId: string; offset: number; frame: number; top: number}> =
({beatId, offset, frame, top}) => {
  const cues = cuesFor(beatById(beatId));
  const f = offset + frame;
  const cue = cues.find((c) => f >= c.startFrame - 6 && f <= c.endFrame + 6);
  if (!cue) return null;
  const fade = Math.min(seg(f, cue.startFrame - 6, cue.startFrame + 4),
    1 - seg(f, cue.endFrame - 4, cue.endFrame + 6));
  if (fade <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute', left: SUB_PANEL.x, top, width: SUB_PANEL.width,
      minHeight: 96, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(8,13,18,0.58)', borderRadius: 20, padding: '14px 34px',
      boxSizing: 'border-box', opacity: fade, pointerEvents: 'none',
    }}>
      <div style={{
        fontFamily: SERIF, fontSize: 54, lineHeight: 1.22, fontWeight: 600,
        color: '#FFF8EA', textAlign: 'center', letterSpacing: 0.2,
        textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)',
      }}>{cue.text}</div>
    </div>
  );
};

/** Ornamen rereng: garis-garis miring sinjang di tepi kartu. */
const RerengBorder: React.FC<{x: number; y: number; w: number; h: number; color: string}> =
({x, y, w, h, color}) => {
  const stripes: React.ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const sx = x + 14 + i * ((w - 28) / 45);
    stripes.push(<path key={`t${i}`} d={`M${sx},${y + 16} l10,-9`} stroke={color} strokeWidth={2.4} opacity={0.8} />);
    stripes.push(<path key={`b${i}`} d={`M${sx},${y + h - 16} l10,9`} stroke={color} strokeWidth={2.4} opacity={0.8} />);
  }
  for (let i = 0; i < 22; i++) {
    const sy = y + 14 + i * ((h - 28) / 21);
    stripes.push(<path key={`l${i}`} d={`M${x + 16},${sy} l-9,10`} stroke={color} strokeWidth={2.4} opacity={0.8} />);
    stripes.push(<path key={`r${i}`} d={`M${x + w - 16},${sy} l9,10`} stroke={color} strokeWidth={2.4} opacity={0.8} />);
  }
  return <g>{stripes}</g>;
};

/** Motif capit gunting sederhana (dua segitiga bersilang) di sudut kartu. */
const CapitGunting: React.FC<{x: number; y: number; s: number; color: string; flip?: boolean}> =
({x, y, s, color, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="none"
    stroke={color} strokeWidth={3.2} strokeLinejoin="round">
    <path d="M0,34 L30,0 L38,10 L12,38 Z" />
    <path d="M34,34 L4,0 L-4,10 L22,38 Z" opacity={0.75} />
    <circle cx={17} cy={24} r={3.4} fill={color} stroke="none" />
  </g>
);

/* ------------------------------------------------------------ 7A kain merah */

/**
 * Kain merah spring/angin: mesh u (tepi genggaman→tepi bebas timur) × v.
 * Gelombang berjalan + lag pegas dari impuls kibasan (osilasi teredam),
 * shading dari turunan gelombang; tepi bebas berornamen rereng + rumbai.
 * Bukan kain kaku: amplitudo tumbuh ke tepi bebas, fase tertinggal.
 */
const RedCloth: React.FC<{
  handA: {x: number; y: number}; handB: {x: number; y: number};
  frame: number; spread: number; // 0 tergenggam rapat → 1 terbentang penuh
  cover: number; // 0 normal → 1 memenuhi frame (light flash)
}> = ({handA, handB, frame, spread, cover}) => {
  const t = frame / 30;
  const NU = 34, NV = 16;
  // impuls kibasan tiap ~1 dtk: lag pegas teredam
  const impulse = Math.exp(-((frame % 30) / 30) * 2.6) * Math.sin(((frame % 30) / 30) * Math.PI * 3.2);
  const dirBase = -0.2 + Math.sin(t * 2.1) * 0.16 + impulse * 0.1; // arah bentang ke timur-atas
  const len = lerp(240, 522, spread) * lerp(1, 2.6, cover);
  const wid = lerp(150, 385, spread) * lerp(1, 2.2, cover);
  const cx = (handA.x + handB.x) / 2;
  const pt = (u: number, v: number) => {
    // tepi u=0 menempel garis genggaman dua tangan
    const gx = lerp(handA.x, handB.x, v), gy = lerp(handA.y, handB.y, v);
    const wave = Math.sin(u * 7.5 - t * 9.5 + v * 2.4) * 62 * u * spread
      + impulse * 60 * u * u + Math.sin(t * 3.1 + v * 4) * 14 * u;
    const lift = Math.sin(u * Math.PI * 0.82) * 120 * spread;
    const ang = dirBase + wave / 900;
    const along = u * len;
    const across = (v - 0.5) * wid * (0.25 + 0.75 * u);
    const px = Math.cos(ang), py = Math.sin(ang);
    const nx = -py, ny = px;
    return {
      x: gx + px * along + nx * (across + wave * 0.55) + (cover > 0 ? (cx - 540) * -cover * 0.4 : 0),
      y: gy + py * along + ny * (across + wave * 0.55) - lift * u,
      shade: Math.cos(u * 7.5 - t * 9.5 + v * 2.4),
    };
  };
  const cells: React.ReactNode[] = [];
  const reds = ['#6E100C','#84160F','#9A1B12','#B3231B','#C92C1B','#D93A22','#E84A28','#F26030'];
  for (let i = 0; i < NU - 1; i++) {
    for (let j = 0; j < NV - 1; j++) {
      const u0 = i / (NU - 1), u1 = (i + 1) / (NU - 1);
      const v0 = j / (NV - 1), v1 = (j + 1) / (NV - 1);
      const a = pt(u0, v0), b = pt(u1, v0), c = pt(u1, v1), d = pt(u0, v1);
      const sh = clamp01(0.5 + (a.shade + c.shade) * 0.34 + u0 * 0.18);
      const ci = sh * (reds.length - 1), c0 = Math.floor(ci), ct = ci - c0;
      const hex = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
      const ca = hex(reds[c0]), cb = hex(reds[Math.min(reds.length - 1, c0 + 1)]);
      const fill = `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * ct)).join(',')})`;
      cells.push(
        <path key={`${i}-${j}`} fill={fill} stroke="none"
          d={`M${a.x},${a.y} L${b.x},${b.y} L${c.x},${c.y} L${d.x},${d.y} Z`} />,
      );
    }
  }
  // ornamen rereng di tepi bebas + rumbai
  const edge: React.ReactNode[] = [];
  for (let j = 0; j < NV - 1; j++) {
    const a = pt(0.94, j / (NV - 1)), b = pt(1, (j + 0.5) / (NV - 1));
    edge.push(<path key={j} d={`M${a.x},${a.y} L${b.x},${b.y}`} stroke="#F2C46A" strokeWidth={4} opacity={0.9} />);
    const f = pt(1, j / (NV - 1));
    edge.push(<path key={`f${j}`} d={`M${f.x},${f.y} q26,10 40,30`} stroke="#B3231B" strokeWidth={5} fill="none" strokeLinecap="round" />);
  }
  return <g style={{filter: 'blur(1.3px)'}}>{cells}{edge}</g>;
};

export const Shot7A: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  // grounding: bukit timur, h_c 0,9 yh 900 ppm 360 (shotlist)
  const shot = makeShot({hc: 0.9, yh: 900, f: 2304, focusZ: 6.4,
    keyLight: {azimuthDeg: 115, elevationDeg: 30}});
  const objects = registry([
    {id: 'langit', kind: 'backdrop', z: 60, x: 0, heightM: 30, widthM: 40},
    {id: 'punggungan-barat', kind: 'backdrop', z: 34, x: -6, heightM: 9, widthM: 30},
    {id: 'lembah', kind: 'ground', z: 18, x: -3, heightM: 2, widthM: 22},
    {id: 'bukit-timur', kind: 'ground', z: 8.5, x: 0.4, heightM: 1.6, widthM: 7},
    {id: 'dayang', kind: 'figure', z: 6.4, x: -0.22, heightM: 1.58, widthM: 0.46},
    {id: 'cantigi-fg', kind: 'foreground', z: 3.4, x: 0.9, heightM: 0.8, widthM: 1.6},
    {id: 'semak-fg-kiri', kind: 'foreground', z: 3.9, x: -1.15, heightM: 0.7, widthM: 1.2},
  ]);
  void objects;
  const dayang = place(shot, {x: -0.22, z: 6.4, heightM: 1.58, widthM: 0.46});
  const kib = Math.sin((f / 30) * Math.PI * 2);
  const pose: Pose = {
    pelvis: {y: 0.525 + Math.abs(kib) * 0.012}, lean: -5 + kib * 4, tilt: kib * 5, twist: kib * 8,
    headYaw: 24, headPitch: -14,
    armL: {pitch: 136 + kib * 12, abd: 30, elbow: 24 - kib * 8},
    armR: {pitch: 124 - kib * 12, abd: 18, elbow: 28 + kib * 8},
    legL: {pitch: 9, abd: 9, knee: 13}, legR: {pitch: -9, abd: 9, knee: 9},
  };
  const poseIdle = withIdle(pose, f / 30, 7);
  const body = buildBody('dayang', poseIdle, 36, {handL: 'grip', handR: 'grip'});
  const handPx = (s: 'L' | 'R') => ({
    x: dayang.xPx + body.wrist[s].x * dayang.heightPx,
    y: dayang.yFootPx + body.wrist[s].y * dayang.heightPx,
  });
  const spread = seg(f, 10, 34);
  const cover = seg(f, 74, 84);
  const flash = seg(f, 82, 85);
  // kamera: insert ECU kain → pull back; pan tipis timur mengikuti kibasan
  const camScale = lerp(1.72, 1, seg(f, 12, 36)) * lerp(1, 1.15, seg(f, 36, 85));
  const focusX = lerp(620, 540, seg(f, 12, 36)) + Math.sin(f / 30 * 2.1) * 14 * spread;
  const focusY = lerp(520, 945, seg(f, 12, 36));
  const tx = 540 - camScale * focusX, ty = lerp(740, 900, seg(f, 12, 36)) - camScale * focusY;
  const glowEast = 0.25 + spread * 0.75;
  return (
    <>
      <ShotShell grade="malamObor" frame={f} bloomThreshold={0.8}>
        <div style={{position: 'absolute', inset: 0,
          transform: `translate(${tx}px, ${ty}px) scale(${camScale})`, transformOrigin: '0 0'}}>
          <Sky seed={71} frame={f} stars={130} starFade={1 - spread * 0.55}
            stops={[{offset: 0, color: '#040B16'}, {offset: 0.45, color: '#0E1E30'},
              {offset: 0.72, color: '#4A2E33'}, {offset: 1, color: '#24383E'}]}
            brush={['#16283C', '#33506E', '#2A2A3E', '#6E3226', '#5E7E96']}
            blobs={[{cx: 1040, cy: 740, r: 880, color: '#F26030', opacity: 0.46 + glowEast * 0.4},
              {cx: 180, cy: 300, r: 380, color: '#33506E', opacity: 0.35}]} />
          <Svg>
            {/* bulan barat pucat */}
            <circle cx={196} cy={330} r={44} fill="#D8E4E2" opacity={0.92} />
            <circle cx={182} cy={318} r={9} fill="#B9CBD2" opacity={0.55} /><circle cx={212} cy={348} r={6} fill="#B9CBD2" opacity={0.45} />
            <ShapeBrush d={ridgePath(980, 430, 72)} fill="#1B3040" seed={72}
              brush={['#24404F', '#16283C', '#2E4A52']} bbox={{x: -500, y: 520, w: 2100, h: 900}} count={240} />
          </Svg>
          <Svg>
            {/* lembah gelap kiri-bawah + danau glint + titik obor jauh */}
            <ShapeBrush d={`M-500,1920 L-500,1180 Q120,1060 430,1160 Q700,1240 1080,1180 L1580,1260 L1580,1920 Z`}
              fill="#16262B" seed={74} brush={['#1E3338', '#12262B', '#27403C', '#3A2E26']}
              bbox={{x: -500, y: 1040, w: 2100, h: 900}} count={330} angleDeg={10} />
            <path d="M-80,1330 Q260,1270 560,1330 Q820,1380 1160,1340 L1160,1460 Q560,1520 -80,1450 Z"
              fill="#1C3A44" opacity={0.9} />
            <BrushField x={-60} y={1290} w={1240} h={170} colors={['#E8A860', '#C94A2E', '#7FA3B4', '#F2C46A']}
              count={150} angleDeg={1} flow={8} lenMin={40} lenMax={150} widthMin={4} widthMax={10}
              opacity={0.5} seed={75} frame={f} driftX={16} />
            {[[210, 1218], [330, 1246], [452, 1228]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={5} fill="#F0A24A" opacity={0.85} />
            ))}
            {/* bukit timur tempat Dayang berdiri */}
            <ShapeBrush d={`M120,1920 Q260,1330 460,1246 Q760,1140 1080,1240 L1580,1360 L1580,1920 Z`}
              fill="#1E2E26" seed={76} brush={['#2A4034', '#16241E', '#3A4A30', '#5E2A22']}
              bbox={{x: 100, y: 1120, w: 1500, h: 820}} count={340} angleDeg={18} />
            <LightPool x={560} y={1260} rx={430} ry={120} color="#D93A22"
              intensity={0.18 + glowEast * 0.4} frame={f} />
            <ContactAO x={dayang.xPx} y={dayang.yFootPx + 8} rx={150} ry={26} opacity={0.62} />
            <Grass x={300} groundY={1300} w={420} h={110} colors={['#2E4A38', '#1E3628', '#4A3A2E']} seed={77} frame={f} wind={1.4} />
            <Grass x={820} groundY={1280} w={460} h={120} colors={['#2E4A38', '#243E30', '#54402E']} seed={78} frame={f} wind={1.4} />
          </Svg>
          {/* kain di belakang tangan sebagian + Dayang + kain depan */}
          <Svg>
            <RedCloth handA={handPx('L')} handB={handPx('R')} frame={f} spread={spread} cover={cover} />
          </Svg>
          <Figure cx={dayang.xPx} groundY={dayang.yFootPx} heightPx={dayang.heightPx}>
            {(h) => (
              <CharacterR4 kind="dayang" pose={poseIdle} viewYaw={36} heightPx={h}
                expression={lerpExpression('takut', 'terkejut', 0.4 + 0.6 * Math.abs(Math.sin(f / 15)))}
                eyeline={{x: 0.85, y: 0.18}} blink={blinkAt(f / 30, 3)}
                handL="grip" handR="grip"
                light={{fromX: 0.9, fromY: -0.25, rim: '#FF7A4A', intensity: 0.5}} />
            )}
          </Figure>
          <ControlledBloom x={760} y={470} radius={190} color="#E8481F"
            intensity={0.3 + glowEast * 0.5} frame={f} />
          <Svg>
            <Grass x={620} groundY={1620} w={760} h={190} colors={['#243E30', '#1A2E22', '#3E4A34']} seed={86} frame={f} n={58} />
            <Grass x={420} groundY={1780} w={900} h={220} colors={['#1E3628', '#16281E', '#33402E']} seed={87} frame={f} n={64} />
          </Svg>
          <Svg>
            {/* foreground cantigi blur menutup bawah frame */}
            <g opacity={0.97}>
              <Grass x={140} groundY={1960} w={620} h={330} colors={['#101E16', '#16281E', '#24382A']} seed={79} frame={f} wind={1.2} n={64} />
              <Grass x={980} groundY={1960} w={560} h={360} colors={['#0E1A12', '#1A2E20', '#2E2018']} seed={80} frame={f} wind={1.2} n={64} />
            </g>
          </Svg>
          <Particles frame={f} seed={81} color="#F2A56A" count={64} yMax={1250} windX={34} glow />
        </div>
        {/* kontras malam: glow timur screen + gelap bawah multiply */}
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen',
          background: `radial-gradient(circle at 88% 38%, rgba(255,110,50,${0.34 + glowEast * 0.3}) 0%, rgba(217,58,34,0.16) 42%, rgba(0,0,0,0) 72%)`}} />
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'multiply',
          background: 'linear-gradient(180deg, rgba(10,16,28,0.55) 0%, rgba(10,16,28,0) 34%, rgba(6,10,16,0) 62%, rgba(4,8,12,0.62) 100%)'}} />
        {/* light flash: kain memenuhi frame → langit menyala (7B) */}
        <div style={{position: 'absolute', inset: 0, background: '#E8481F', opacity: flash * 0.92, pointerEvents: 'none'}} />
      </ShotShell>
      <SubtitleC beatId="kain-merah" offset={0} frame={f} top={1390} />
    </>
  );
};

/* ------------------------------------------------------------ 7B langit menyala */

/** Jin buyar: siluet ramping berasap + titik cahaya tercerai ke hutan. */
const JinDissolve: React.FC<{x: number; y: number; h: number; dissolve: number; seed: number; frame: number}> =
({x, y, h, dissolve, seed, frame}) => {
  const rand = rng(seed * 29 + 6);
  const drift = dissolve * 190;
  const pts = Array.from({length: 26}, () => ({
    ox: (rand() - 0.5) * h * 0.34, oy: -rand() * h,
    vx: -(40 + rand() * 190), vy: -(20 + rand() * 90), r: 1.6 + rand() * 3.2,
  }));
  const sway = Math.sin(frame / 14 + seed) * 5;
  return (
    <g transform={`translate(${x - drift + sway} ${y})`} opacity={1 - dissolve * 0.82}>
      <path fill="#16323A" opacity={0.92}
        d={`M${-h * 0.11},0 Q${-h * 0.16},${-h * 0.52} ${-h * 0.07},${-h * 0.8}
            Q0,${-h * 0.98} ${h * 0.07},${-h * 0.8} Q${h * 0.16},${-h * 0.5} ${h * 0.11},0
            Q0,${-h * 0.07} ${-h * 0.11},0 Z`} />
      <circle cx={-h * 0.035} cy={-h * 0.86} r={h * 0.016} fill="#CFE4DC" />
      <circle cx={h * 0.035} cy={-h * 0.86} r={h * 0.016} fill="#CFE4DC" />
      <path d={`M${h * 0.1},${-h * 0.62} Q${h * 0.3},${-h * 0.5} ${h * 0.34},${-h * 0.3}`}
        stroke="#16323A" strokeWidth={h * 0.045} fill="none" strokeLinecap="round" opacity={0.8} />
      {pts.map((p, i) => (
        <circle key={i} cx={p.ox + p.vx * dissolve} cy={p.oy + p.vy * dissolve}
          r={p.r} fill="#CFE4DC" opacity={dissolve * 0.85} />
      ))}
    </g>
  );
};

export const Shot7B: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  const shot = makeShot({hc: 7, yh: 480, f: 2304, focusZ: 30,
    keyLight: {azimuthDeg: 80, elevationDeg: 18}});
  registry([
    {id: 'langit', kind: 'backdrop', z: 80, x: 0, heightM: 40, widthM: 60},
    {id: 'punggungan-jauh', kind: 'backdrop', z: 55, x: 0, heightM: 14, widthM: 44},
    {id: 'lembah', kind: 'ground', z: 30, x: 0, heightM: 3, widthM: 34},
    {id: 'perahu', kind: 'prop', z: 26, x: -1.6, heightM: 5.4, widthM: 11},
    {id: 'dayang-bukit', kind: 'figure', z: 21, x: 3.7, heightM: 1.58, widthM: 0.46},
    {id: 'hutan-fg', kind: 'foreground', z: 9, x: -3.4, heightM: 4.5, widthM: 7},
  ]);
  const dayang = place(shot, {x: 3.15, z: 21, heightM: 1.58, widthM: 0.46});
  const flood = seg(f, 0, 30); // cahaya membanjiri lembah kanan→kiri
  const flashIn = 1 - seg(f, 0, 7);
  const dissolve = seg(f, 8, 44);
  const drift = f * 0.55; // drift minimum kamera (subjek = cahaya bergerak)
  const clothLower = seg(f, 18, 46);
  return (
    <>
      <ShotShell grade="fajarMerah" frame={f} bloomThreshold={0.62}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${-drift}px, ${-f * 0.18}px) scale(1.04)`, transformOrigin: '50% 46%'}}>
          {/* langit: barat malam kiri → fajar buatan merah timur kanan */}
          <Svg>
            <defs>
              <linearGradient id="sky7b" x1="0" y1="0" x2="1" y2="0.55">
                <stop offset="0%" stopColor="#0A1626" />
                <stop offset="34%" stopColor="#241A30" />
                <stop offset="58%" stopColor="#C94A2E" />
                <stop offset="80%" stopColor="#F7C46A" />
                <stop offset="100%" stopColor="#F7C46A" />
              </linearGradient>
              <linearGradient id="sky7bv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2A1630" stopOpacity="0.55" />
                <stop offset="46%" stopColor="#D93A22" stopOpacity="0" />
                <stop offset="78%" stopColor="#F7C46A" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#7E140F" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <rect x={-400} y={-300} width={1900} height={1600} fill="url(#sky7b)" />
            <rect x={-400} y={-300} width={1900} height={1600} fill="url(#sky7bv)" />
            <BrushField x={-60} y={-260} w={1560} h={1250}
              colors={['#F07A2E', '#D93A22', '#8E2418', '#F7C46A', '#4A2438']}
              count={320} angleDeg={3} flow={18} lenMin={80} lenMax={280}
              widthMin={9} widthMax={30} opacity={0.36} seed={82} frame={f} driftX={5} />
            {/* bintang barat memudar */}
            {Array.from({length: 46}, (_, i) => {
              const rand = rng(830 + i);
              return <circle key={i} cx={rand() * 430 - 60} cy={rand() * 620}
                r={1 + rand() * 1.8} fill="#DCE8F2" opacity={0.5 * (1 - flood)} />;
            })}
            {/* pita awan menyala */}
            {[300, 470, 640].map((y, i) => (
              <path key={i} d={`M-200,${y} Q420,${y - 56 - i * 14} 1280,${y - 20}`}
                stroke={i === 2 ? '#F7C46A' : '#C94A2E'} strokeWidth={10 - i * 2} strokeDasharray="260 130 420 180"
                fill="none" opacity={0.32} strokeLinecap="round" />
            ))}
          </Svg>
          <Svg>
            <ShapeBrush d={ridgePath(1020, 470, 84)} fill="#241A26" seed={84}
              brush={['#4A2A30', '#2A1E2E', '#6E3226']} bbox={{x: -500, y: 500, w: 2100, h: 900}} count={260} />
          </Svg>
          <VolumetricFog y={1050} height={240} color="#E88A5A" opacity={0.34} frame={f} seed={85}
            scatter={{x: 950, color: '#F07A2E', radius: 520, intensity: 0.8}} />
          <Svg>
            {/* lembah kemerahan + danau memantulkan merah */}
            <ShapeBrush d={`M-500,1920 L-500,1120 Q300,1020 760,1100 Q1160,1160 1580,1100 L1580,1920 Z`}
              fill="#241E26" seed={86} brush={['#33262A', '#1C1A24', '#4A2A26', '#5E3222']}
              bbox={{x: -500, y: 1000, w: 2100, h: 940}} count={360} angleDeg={12} />
            <path d="M-120,1300 Q380,1210 900,1280 Q1180,1320 1300,1300 L1300,1520 Q520,1600 -120,1500 Z"
              fill="#4A1E1E" />
            <BrushField x={-100} y={1240} w={1400} h={300}
              colors={['#F07A2E', '#F7C46A', '#D93A22', '#8E3A2E']}
              count={300} angleDeg={1} flow={7} lenMin={50} lenMax={190} widthMin={5} widthMax={13}
              opacity={0.62} seed={87} frame={f} driftX={20} />
            {/* perahu nyaris jadi: rim merah, subjek terbaca besar */}
            <ellipse cx={430} cy={1246} rx={300} ry={34} fill="#120E14" opacity={0.65} />
            <g transform={`translate(430 1086)`}>
              <Boat L={520} D={230} tone="#4A2E1E" dark="#2A1A10" rim="#FF8A4A" unfinished={0.85} seed={88} />
            </g>
            {[-120, -40, 60, 150].map((dx, i) => (
              <path key={i} d={`M${430 + dx},1218 L${430 + dx - 16},1288`} stroke="#2A1A10" strokeWidth={13} strokeLinecap="round" />
            ))}
            {/* jin buyar ke hutan kiri */}
            <JinDissolve x={716} y={1226} h={215} dissolve={dissolve} seed={91} frame={f} />
            <JinDissolve x={842} y={1186} h={172} dissolve={clamp01(dissolve * 1.15)} seed={92} frame={f} />
            <JinDissolve x={196} y={1246} h={188} dissolve={clamp01(dissolve * 0.9)} seed={93} frame={f} />
            <JinDissolve x={586} y={1166} h={142} dissolve={clamp01(dissolve * 1.3)} seed={94} frame={f} />
            {/* bukit timur + Dayang kecil menurunkan kain (sumber cahaya terlihat) */}
            <ShapeBrush d={`M760,1920 Q880,1240 1040,1160 L1580,1240 L1580,1920 Z`}
              fill="#1E1A20" seed={89} brush={['#2E2226', '#16141C', '#4A2A22']}
              bbox={{x: 740, y: 1120, w: 860, h: 820}} count={220} angleDeg={20} />
          </Svg>
          <Figure cx={dayang.xPx} groundY={dayang.yFootPx} heightPx={208}>
            {(h) => (
              <CharacterR4 kind="dayang" heightPx={h} viewYaw={-38}
                pose={lerpPose(presetPose('kibas', 'dayang', 0.25), presetPose('berdiri', 'dayang'), clothLower)}
                expression="ragu" eyeline={{x: -0.7, y: 0.3}} handL="grip" handR="grip"
                light={{fromX: 0.8, fromY: -0.3, rim: '#FF8A4A', intensity: 1}} />
            )}
          </Figure>
          <Svg>
            {/* kain merah kecil tetap berkibar di bukit */}
            <path fill="#D93A22" stroke="#F2C46A" strokeWidth={2.6} opacity={0.97}
              d={`M${dayang.xPx + 16},${dayang.yFootPx - 186 + clothLower * 48}
                  Q${dayang.xPx - 52},${dayang.yFootPx - 252 + Math.sin(f / 6) * 16 + clothLower * 40}
                    ${dayang.xPx - 118},${dayang.yFootPx - 224 + Math.sin(f / 5 + 1) * 12 + clothLower * 48}
                  Q${dayang.xPx - 158},${dayang.yFootPx - 206 + clothLower * 50}
                    ${dayang.xPx - 196},${dayang.yFootPx - 176 + Math.sin(f / 4.4) * 10 + clothLower * 54}
                  Q${dayang.xPx - 140},${dayang.yFootPx - 164 + clothLower * 50}
                    ${dayang.xPx - 96},${dayang.yFootPx - 178 + Math.sin(f / 5.4 + 2) * 10 + clothLower * 46}
                  Q${dayang.xPx - 44},${dayang.yFootPx - 192 + clothLower * 44}
                    ${dayang.xPx + 12},${dayang.yFootPx - 142 + clothLower * 40} Z`} />
            {/* hutan foreground kiri bawah */}
            <g>
              <Tree x={36} groundY={1580} h={440} trunk="#1A1214" leaves={['#2A1E26', '#3E2622', '#5E3226']} seed={95} frame={f} dark />
              <Tree x={196} groundY={1640} h={360} trunk="#1A1214" leaves={['#2A1E26', '#3E2622', '#5E3226']} seed={96} frame={f} dark />
              <Grass x={540} groundY={1960} w={1300} h={300} colors={['#14101A', '#1E1620', '#2E1E1E']} seed={97} frame={f} n={70} />
            </g>
          </Svg>
          <Particles frame={f} seed={98} color="#FFB37A" count={56} yMax={1300} windX={22} glow />
          {/* banjir cahaya kanan→kiri */}
          <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
            background: `linear-gradient(90deg, rgba(240,122,46,0) ${lerp(78, 6, flood)}%, rgba(240,122,46,0.34) 100%)`,
            mixBlendMode: 'screen'}} />
          <div style={{position: 'absolute', inset: 0, background: '#F07A2E', opacity: flashIn * 0.55, pointerEvents: 'none'}} />
        </div>
      </ShotShell>
      <SubtitleC beatId="kain-merah" offset={86} frame={f} top={1380} />
    </>
  );
};

/* ------------------------------------------------------------ 7C ayam berkokok */

/** Ayam jago kampung CU: jengger, hackle emas, ekor sabit hijau, paruh kokok. */
const Rooster: React.FC<{frame: number}> = ({frame: f}) => {
  // kokok f6–30 (kata "berkokok"), waspada menoleh kiri f38–52, diam ditahan
  const crow = Math.sin(clamp01((f - 5) / 25) * Math.PI);
  const alert = seg(f, 38, 48);
  const headTilt = -26 * crow + 12 * alert;
  const beakOpen = crow * (0.75 + 0.25 * Math.sin(f * 1.7));
  const neckPuff = 1 + crow * 0.16;
  const bob = Math.sin(f / 11) * 3;
  return (
    <g transform={`translate(530 ${1010 + bob})`}>
      {/* ekor sabit melengkung */}
      {[
        {d: 'M-120,-60 Q-320,-240 -330,-460 Q-210,-300 -96,-120 Z', c: '#10201A'},
        {d: 'M-104,-84 Q-250,-330 -220,-530 Q-130,-340 -72,-130 Z', c: '#16302A'},
        {d: 'M-88,-100 Q-170,-370 -110,-545 Q-60,-360 -48,-140 Z', c: '#1E4634'},
        {d: 'M-130,-40 Q-350,-180 -356,-360 Q-220,-230 -110,-90 Z', c: '#0E1E24'},
      ].map((t, i) => (
        <path key={i} d={t.d} fill={t.c} stroke="#3E7A52" strokeWidth={3} strokeOpacity={0.5} />
      ))}
      {/* badan */}
      <Painterly displacement={5} texture={0.34} texFreq={0.04} seed={101}
        region={{x: -300, y: -560, w: 640, h: 820}}>
        <path fill="#2A2018"
          d="M-196,-20 Q-216,-190 -84,-292 Q70,-384 196,-296 Q282,-222 244,-76 Q206,72 30,118 Q-146,146 -196,-20 Z" />
        <BrushField x={-210} y={-380} w={470} h={520}
          colors={['#3E2A1A', '#5E3A20', '#1E2E26', '#7A4E26']} count={210}
          angleDeg={52} flow={38} lenMin={30} lenMax={96} widthMin={6} widthMax={15}
          opacity={0.55} seed={102} />
      </Painterly>
      {/* sayap berlapis */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} fill={['#4A3220', '#5E4026', '#6E4A2A', '#7E5630'][i]} opacity={0.95}
          d={`M${-96 + i * 16},${-210 + i * 30} Q${60 + i * 10},${-250 + i * 26} ${150 - i * 8},${-120 + i * 34}
              Q${40},${-40 + i * 30} ${-70 + i * 14},${-70 + i * 28} Z`} />
      ))}
      {/* leher + hackle emas mengembang saat kokok */}
      <g transform={`translate(168 -268) rotate(${headTilt} 0 60) scale(${neckPuff} 1)`}>
        <path fill="#8A5A26" d="M-58,120 Q-70,-40 -18,-150 L58,-140 Q84,-20 66,130 Q0,168 -58,120 Z" />
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M${-44 + i * 9},${118 - (i % 3) * 16} Q${-30 + i * 9},${-30} ${-14 + i * 7},${-138 + (i % 4) * 12}`}
            stroke={i % 2 ? '#B87A30' : '#D9A04A'} strokeWidth={4.6} fill="none" strokeLinecap="round" opacity={0.9} />
        ))}
        {/* kepala */}
        <g transform="translate(16 -168)">
          <ellipse cx={0} cy={0} rx={62} ry={56} fill="#6E4423" />
          <BrushField x={-62} y={-56} w={124} h={112} colors={['#8A5A2E', '#5E3A1E', '#A8733C']}
            count={46} angleDeg={60} lenMin={16} lenMax={44} widthMin={4} widthMax={9} opacity={0.5} seed={103} />
          {/* jengger rim merah */}
          <path fill="#C1271B" stroke="#FF8A5A" strokeWidth={3.4}
            d="M-46,-34 Q-58,-86 -30,-92 Q-26,-122 2,-110 Q10,-140 34,-118 Q58,-128 58,-96 Q80,-92 66,-58 Q40,-38 0,-40 Q-30,-40 -46,-34 Z" />
          {/* pial */}
          <path fill="#B3231B" d="M30,34 Q52,74 34,104 Q12,76 16,40 Z" />
          {/* paruh membuka saat kokok */}
          <path fill="#E8C98A" d={`M52,-16 L126,-2 L54,12 Z`} />
          <path fill="#D9A85E" transform={`rotate(${beakOpen * 26} 54 14)`} d="M54,14 L118,26 L52,34 Z" />
          <path fill="#5E2A1A" opacity={beakOpen} d="M56,10 L112,14 L58,28 Z" />
          {/* mata waspada */}
          <circle cx={22} cy={-14} r={13} fill="#F2E8D0" />
          <circle cx={22 - alert * 5} cy={-14} r={7} fill="#1A1008" />
          <circle cx={25 - alert * 5} cy={-17} r={2.4} fill="#FFF6E0" />
          <path d="M4,-34 Q24,-44 42,-32" stroke="#2A1A10" strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* rim cahaya timur di sisi kanan kepala/leher */}
          <path d="M58,-40 Q76,10 58,60" stroke="#FF9A5A" strokeWidth={6} fill="none" opacity={0.9} strokeLinecap="round" />
        </g>
      </g>
      {/* kaki di pagar */}
      {[-46, 66].map((lx, i) => (
        <g key={i} stroke="#C98A3A" strokeLinecap="round" fill="none">
          <path d={`M${lx},96 L${lx + (i ? 10 : -8)},238`} strokeWidth={15} />
          <path d={`M${lx + (i ? 10 : -8)},238 l-44,22 M${lx + (i ? 10 : -8)},238 l4,30 M${lx + (i ? 10 : -8)},238 l48,16`}
            strokeWidth={10} />
        </g>
      ))}
      {/* rim badan sisi timur */}
      <path d="M196,-268 Q268,-190 232,-70" stroke="#FF8A4A" strokeWidth={7} fill="none" opacity={0.85} strokeLinecap="round" />
    </g>
  );
};

export const Shot7C: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  const shot = makeShot({hc: 0.55, yh: 820, f: 2700, focusZ: 3,
    keyLight: {azimuthDeg: 85, elevationDeg: 16}});
  registry([
    {id: 'langit', kind: 'backdrop', z: 50, x: 0, heightM: 24, widthM: 36},
    {id: 'pondok', kind: 'prop', z: 11, x: -1.7, heightM: 4.6, widthM: 5.4},
    {id: 'ayam', kind: 'figure', z: 3, x: -0.01, heightM: 0.78, widthM: 0.9},
    {id: 'pagar', kind: 'prop', z: 2.9, x: 0, heightM: 0.62, widthM: 3.4},
    {id: 'daun-fg', kind: 'foreground', z: 1.7, x: 0.72, heightM: 1.1, widthM: 0.9},
  ]);
  void shot;
  const drift = f * 0.32; // diam disengaja, drift minimum
  return (
    <>
      <ShotShell grade="fajarMerah" frame={f} bloomThreshold={0.64}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${-drift}px, 0) scale(1.03)`, transformOrigin: '50% 46%'}}>
          <Svg>
            <defs>
              <linearGradient id="sky7c" x1="0" y1="0" x2="1" y2="0.6">
                <stop offset="0%" stopColor="#2A2030" />
                <stop offset="42%" stopColor="#7E2418" />
                <stop offset="74%" stopColor="#E85A24" />
                <stop offset="100%" stopColor="#F7A84A" />
              </linearGradient>
            </defs>
            <rect x={-300} y={-300} width={1750} height={1500} fill="url(#sky7c)" />
            <BrushField x={-300} y={-260} w={1750} h={1180}
              colors={['#F07A2E', '#D93A22', '#F7C46A', '#8E3A2E']} count={380}
              angleDeg={2} flow={16} lenMin={80} lenMax={260} widthMin={9} widthMax={28}
              opacity={0.36} seed={104} frame={f} driftX={4} />
            <circle cx={1040} cy={860} r={120} fill="#F7C46A" opacity={0.28} />
            <ShapeBrush d={ridgePath(1080, 360, 105)} fill="#3A2626" seed={105}
              brush={['#4E2E28', '#2E1E26', '#6E3A2A']} bbox={{x: -500, y: 640, w: 2100, h: 800}} count={230} />
          </Svg>
          <VolumetricFog y={1120} height={210} color="#E89A6A" opacity={0.3} frame={f} seed={106}
            scatter={{x: 980, color: '#F07A2E', radius: 460, intensity: 0.75}} />
          <Svg>
            {/* pondok jolopong siluet kiri: tiang, dinding bambu, atap ijuk berlapis */}
            <g>
              <ShapeBrush d="M-90,1420 L-90,980 L420,980 L420,1420 Z" fill="#241A14" seed={107}
                brush={['#33241A', '#1C130E', '#4A3222']} bbox={{x: -90, y: 960, w: 520, h: 470}}
                count={170} angleDeg={84} />
              {[30, 130, 230, 330].map((x, i) => (
                <path key={i} d={`M${x},1420 L${x - 8},1560`} stroke="#160F0A" strokeWidth={20} strokeLinecap="round" />
              ))}
              <rect x={96} y={1080} width={120} height={150} fill="#F0A24A" opacity={0.88} />
              <path d="M96,1155 L216,1155 M156,1080 L156,1230" stroke="#3A2412" strokeWidth={7} />
              <defs><clipPath id="thatch7c"><path d="M-190,1010 L165,724 L540,1010 L470,1046 L165,812 L-120,1046 Z" /></clipPath></defs>
              <path d="M-190,1010 L165,724 L540,1010 L470,1046 L165,812 L-120,1046 Z" fill="#2E2016" />
              <g clipPath="url(#thatch7c)">
                <BrushField x={-190} y={720} w={740} h={330} colors={['#4A3420', '#2A1C10', '#6E4A26', '#8E5A2E']}
                  count={190} angleDeg={72} flow={30} lenMin={34} lenMax={104} widthMin={5} widthMax={13}
                  opacity={0.6} seed={109} />
              </g>
              <path d="M165,724 L540,1010" stroke="#FF9A5A" strokeWidth={6} opacity={0.8} strokeLinecap="round" />
            </g>
            {/* tanah halaman gelap */}
            <ShapeBrush d="M-400,1920 L-400,1400 Q420,1310 900,1390 L1500,1460 L1500,1920 Z"
              fill="#1A1418" seed={110} brush={['#261C20', '#120E14', '#3A2622']}
              bbox={{x: -400, y: 1300, w: 1900, h: 640}} count={300} angleDeg={8} />
          </Svg>
          {/* ayam subjek CU */}
          <Svg>
            <ellipse cx={530} cy={1286} rx={250} ry={30} fill="#0E0A0E" opacity={0.6} />
            <Rooster frame={f} />
          </Svg>
          <ControlledBloom x={980} y={820} radius={190} color="#F7A84A" intensity={0.62} frame={f} />
          <Svg>
            {/* pagar bambu diagonal foreground */}
            <g strokeLinecap="round">
              {[0, 1].map((r) => (
                <path key={r} d={`M-80,${1330 + r * 150} Q540,${1246 + r * 150} 1180,${1306 + r * 150}`}
                  stroke={r ? '#4A3620' : '#6E4E2A'} strokeWidth={30 - r * 4} fill="none" />
              ))}
              {Array.from({length: 11}, (_, i) => {
                const x = -30 + i * 112;
                const topY = 1246 + Math.sin(i / 10 * Math.PI) * -34 + ((i * 37) % 5 - 2) * 17;
                return (
                  <g key={i}>
                    <path d={`M${x},${topY} L${x + 14},${topY + 430}`} stroke={i % 2 ? '#4E3620' : '#644628'}
                      strokeWidth={29 + (i % 3) * 4} />
                    <path d={`M${x - 14},${topY + 120} L${x + 24},${topY + 124}`} stroke="#3A2814" strokeWidth={7} />
                    <path d={`M${x - 8},${topY + 300} L${x + 30},${topY + 304}`} stroke="#3A2814" strokeWidth={7} />
                  </g>
                );
              })}
              <path d="M-80,1322 Q540,1238 1180,1298" stroke="#FF9A5A" strokeWidth={5} fill="none" opacity={0.75} />
            </g>
            <g opacity={0.96}>
              <Grass x={1040} groundY={1980} w={520} h={420} colors={['#120E12', '#1E1620', '#2E1E1A']} seed={111} frame={f} n={54} />
              <Grass x={60} groundY={1980} w={420} h={340} colors={['#100C10', '#1A141C']} seed={112} frame={f} n={44} />
            </g>
          </Svg>
          <Particles frame={f} seed={113} color="#FFC98A" count={52} yMax={1250} windX={16} glow />
        </div>
      </ShotShell>
      <SubtitleC beatId="kain-merah" offset={134} frame={f} top={1420} />
    </>
  );
};

/* ------------------------------------------------------------ 8A tendangan */

const PPM_BOAT = 48; // konstan selama perahu di udara (keputusan koordinator)
const BOAT_L = 24 * Math.cos((KICK_MYTH.yawDeg * Math.PI) / 180) * PPM_BOAT; // ±540
const BOAT_D = 5 * PPM_BOAT; // kedalaman tampak 240
const BOAT_ORIGIN = {x: 640, y: 1108};

export const Shot8A: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  const shot = makeShot({hc: 0.85, yh: 920, f: 2304, focusZ: 6.2,
    keyLight: {azimuthDeg: 78, elevationDeg: 22}});
  registry([
    {id: 'langit', kind: 'backdrop', z: 70, x: 0, heightM: 34, widthM: 50},
    {id: 'punggungan', kind: 'backdrop', z: 42, x: 0, heightM: 12, widthM: 40},
    {id: 'danau', kind: 'water', z: 20, x: 2, heightM: 1, widthM: 30},
    {id: 'perahu', kind: 'prop', z: 11.3, x: 0.49, heightM: 5, widthM: 11.3},
    {id: 'sangkuriang', kind: 'figure', z: 6.2, x: -0.92, heightM: 1.7, widthM: 0.52},
    {id: 'tanah-fg', kind: 'foreground', z: 3.6, x: -0.4, heightM: 0.7, widthM: 4},
  ]);
  const hero = place(shot, {x: -0.92, z: 6.2, heightM: 1.7, widthM: 0.52});
  // hero: cx≈198, groundY≈1236, heightPx≈632 — diskala ke bidang tanah fg
  const heroCx = 234, heroGround = 1352, heroH = 584;
  void hero;

  const world = kickBoatWorldAtFrame(f);
  const dispX = world.xM * Math.cos((KICK_MYTH.yawDeg * Math.PI) / 180) * PPM_BOAT;
  // PAN mengikuti perahu (lag pegas kecil), tokoh keluar kiri sesudah follow-through
  const panLead = 96 * (1 - Math.exp(-Math.max(0, f - KICK_MYTH.releaseFrame) / 9));
  const pan = f < KICK_MYTH.releaseFrame ? 0 : dispX - panLead;
  const boatX = BOAT_ORIGIN.x + dispX - pan;
  const boatY = BOAT_ORIGIN.y - world.heightM * PPM_BOAT;
  const heroScreenX = heroCx - pan - (f > 50 ? Math.min(46, (f - 50) * 1.6) : 0); // recoil mundur
  const redFade = 1 - seg(f, 0, 95);
  const shake = f >= 48 && f <= 49 ? 3 : 0; // hentakan kontak tercatat maks 3px×2f

  // kamera: CU wajah marah → pull back sebelum kontak; sesudah itu pan saja
  const camScale = lerp(1.92, 1, seg(f, 20, 46));
  const focusX = lerp(heroCx + 16, 540, seg(f, 20, 46));
  const focusY = lerp(heroGround - heroH + 74, 930, seg(f, 20, 46));
  const tx = 540 - camScale * focusX + shake;
  const ty = 900 - camScale * focusY + shake * 0.6;

  // pose tendangan dari kickPoseAt: anticipation→swing→kontak→follow→recoil
  const kp = kickPoseAt(f, {contactFrame: KICK_MYTH.contactFrame, ...DEFAULT_KICK_TIMING});
  const kickPose: Pose = {
    pelvis: {y: 0.545 - kp.crouch * 0.035, x: kp.hipShiftPx / 620 * 0.55 - kp.recoil * 0.03},
    lean: -2 - kp.legSwing * 9 + kp.recoil * 7, tilt: kp.legSwing * 7,
    twist: -kp.legSwing * 18, headYaw: 16, headPitch: -3,
    armL: {pitch: -8 - kp.legSwing * 30, abd: 52, elbow: 34},
    armR: {pitch: 44 + kp.legSwing * 42, abd: 34, elbow: 52},
    legL: {pitch: 5, abd: 5, knee: 6 + kp.supportKneeBend * 42},
    legR: {pitch: -22 + kp.legSwing * 102, abd: 9, knee: Math.max(3, 92 - kp.legSwing * 89)},
  };
  const angry = presetPose('marah', 'sangkuriang');
  const pose = withIdle(lerpPose(angry, kickPose, seg(f, 24, 38)), f / 30, 5);
  const contactDust = f >= 48 ? Math.exp(-(f - 48) / 13) : 0;
  const impactSplash = f >= 106 ? clamp01((f - 106) / 3) : 0;

  return (
    <>
      <ShotShell grade="pagiEmas" frame={f} bloomThreshold={0.7}>
        <div style={{position: 'absolute', inset: 0,
          transform: `translate(${tx}px, ${ty}px) scale(${camScale})`, transformOrigin: '0 0'}}>
          <Sky seed={121} frame={f}
            stops={[{offset: 0, color: '#42586A'}, {offset: 0.42, color: '#7E97A6'},
              {offset: 0.68, color: '#D9C9A8'}, {offset: 1, color: '#C9B490'}]}
            brush={['#5E7484', '#A8BCC4', '#D9C9A8', '#42586A', '#E8DCC2']}
            blobs={[{cx: 1060, cy: 860, r: 520, color: '#F2E2B4', opacity: 0.55},
              {cx: 60, cy: 700, r: 460, color: '#C94A2E', opacity: 0.52 * redFade}]} />
          <Svg>
            {/* sisa merah buatan barat memudar + matahari pucat timur */}
            <circle cx={1046} cy={884} r={66} fill="#F7ECC8" opacity={0.95} />
            <ShapeBrush d={ridgePath(1010, 440, 122)} fill="#4E6068" seed={122}
              brush={['#5E7484', '#3E525C', '#7E94A0']} bbox={{x: -900, y: 520, w: 3000, h: 900}} count={260} />
          </Svg>
          <Svg>
            <g transform={`translate(${-pan * 0.32} 0)`}>
              <ShapeBrush d={ridgePath(1140, 330, 124, -1400, 2600)} fill="#33463E" seed={124}
                brush={['#40584A', '#283C34', '#5E7260']} bbox={{x: -1300, y: 760, w: 3800, h: 800}} count={300} />
              {[[-420, 1130, 300], [60, 1160, 360], [1180, 1140, 330], [1620, 1170, 380]].map(([x, y, h], i) => (
                <Tree key={i} x={x} groundY={y} h={h} trunk="#1E2A22"
                  leaves={['#2E4A3A', '#3E5F43', '#243E30']} seed={125 + i} frame={f} />
              ))}
            </g>
            {/* danau kanan/bawah + pantulan fajar asli */}
            <path d={`M${-900 - pan * 0.55},1920 L${-900 - pan * 0.55},1246 Q300,1180 900,1240 L2100,1200 L2100,1920 Z`}
              fill="#5E7E8C" />
            <BrushField x={-500} y={1210} w={3400} h={520}
              colors={['#93A8B4', '#D9C9A8', '#4E6E7E', '#F2E2B4']} count={340}
              angleDeg={1} flow={8} lenMin={50} lenMax={190} widthMin={5} widthMax={13}
              opacity={0.55} seed={129} frame={f} driftX={18} />
            {/* tepi danau/tanah tempat perahu + tokoh berpijak */}
            <g transform={`translate(${-pan} 0)`}>
              <ShapeBrush d="M-700,1920 L-700,1306 Q120,1246 620,1296 Q1100,1340 1500,1300 L3400,1360 L3400,1920 Z"
                fill="#2C2A26" seed={130} brush={['#3A362E', '#22201C', '#4E4636', '#5E5240']}
                bbox={{x: -700, y: 1230, w: 4100, h: 700}} count={360} angleDeg={9} />
              {/* bayangan lambung berbentuk profil gunung (foreshadowing match cut) */}
              <path fill="#14161A" opacity={0.5}
                d={`M${BOAT_ORIGIN.x + dispX - 330},1338 L${BOAT_ORIGIN.x + dispX - 190},1272
                    L${BOAT_ORIGIN.x + dispX - 60},1252 L${BOAT_ORIGIN.x + dispX + 90},1258
                    L${BOAT_ORIGIN.x + dispX + 230},1286 L${BOAT_ORIGIN.x + dispX + 340},1346
                    Q${BOAT_ORIGIN.x + dispX},1386 ${BOAT_ORIGIN.x + dispX - 330},1338 Z`} />
              {/* balok penyangga + papan sisa */}
              {f < 52 && [-170, -60, 60, 170].map((dx, i) => (
                <path key={i} d={`M${BOAT_ORIGIN.x + dx},1146 L${BOAT_ORIGIN.x + dx - 12},1300`}
                  stroke="#3A2818" strokeWidth={17} strokeLinecap="round" />
              ))}
              <path d="M120,1330 L330,1306 L338,1332 L128,1358 Z" fill="#5E4026" />
              <path d="M860,1346 L1080,1322 L1086,1348 L866,1372 Z" fill="#4E3620" />
              <Grass x={80} groundY={1380} w={520} h={120} colors={['#2E4034', '#1E2E26', '#4E5A3A']} seed={131} frame={f} />
              <Grass x={980} groundY={1390} w={620} h={130} colors={['#2E4034', '#24382C', '#5E6242']} seed={132} frame={f} />
              <Grass x={520} groundY={1560} w={1100} h={180} colors={['#24382C', '#1A2A20', '#3E4A34']} seed={137} frame={f} n={64} />
              {[[180, 1470, 90], [430, 1520, 64], [760, 1460, 110], [1120, 1530, 76]].map(([x, y, w], i) => (
                <path key={i} d={`M${x - w / 2},${y} L${x - w * 0.28},${y - w * 0.34} L${x + w * 0.3},${y - w * 0.28} L${x + w / 2},${y} Z`}
                  fill="#3A3E3A" stroke="#5E6258" strokeWidth={3} />
              ))}
            </g>
          </Svg>
          {/* perahu kaku: translasi+rotasi pusat massa saja */}
          <Svg>
            <ellipse cx={boatX} cy={1318} rx={300 - world.heightM * 26} ry={30}
              fill="#101418" opacity={0.42 - world.heightM * 0.045} />
            <g transform={`translate(${boatX} ${boatY}) rotate(${world.angleDeg})`}>
              <Boat L={BOAT_L} D={BOAT_D} tone="#6E4526" dark="#402812" rim="#F2D9A8"
                unfinished={0.7} seed={133} />
            </g>
            {/* debu kontak + cipratan benturan (parabola splashDropletAt) */}
            {contactDust > 0.03 && Array.from({length: 22}, (_, i) => {
              const d = splashDropletAt(i, {x: 492 - pan, y: 1240}, PPM_BOAT,
                Math.max(0, (f - 48) / 30), 4.2, 1330);
              return d ? <circle key={i} cx={d.x} cy={d.y} r={3.4} fill="#C9B490" opacity={contactDust * 0.8} /> : null;
            })}
            {impactSplash > 0 && Array.from({length: 34}, (_, i) => {
              const d = splashDropletAt(i + 40, {x: boatX, y: 1306}, PPM_BOAT,
                Math.max(0, (f - KICK_MYTH.impactFrame) / 30), 9.8, 1360);
              return d ? <circle key={i} cx={d.x} cy={d.y} r={4} fill="#EAF2F2" opacity={0.9} /> : null;
            })}
            {f >= KICK_MYTH.impactFrame && [0, 1, 2].map((i) => (
              <ellipse key={i} cx={boatX} cy={1336 + i * 16} rx={180 + i * 90} ry={20 + i * 9}
                fill="none" stroke="#EAF2F2" strokeWidth={3.4} opacity={0.55 - i * 0.15} />
            ))}
          </Svg>
          {/* Sangkuriang: recoil + lutut tumpu; keluar kiri sesudah follow-through */}
          {heroScreenX > -260 && (
            <>
              <Svg><ContactAO x={heroScreenX} y={heroGround + 6} rx={132} ry={23} opacity={0.6} /></Svg>
              <Figure cx={heroScreenX} groundY={heroGround} heightPx={heroH}>
                {(h) => (
                  <CharacterR4 kind="sangkuriang" pose={pose} viewYaw={62} heightPx={h}
                    expression="marah" eyeline={{x: 0.9, y: -0.05}} blink={blinkAt(f / 30, 9)}
                    handL="fist" handR="fist" sleeveRolled sarung
                    light={{fromX: 0.85, fromY: -0.35, rim: '#FFE2B0', intensity: 0.95}} />
                )}
              </Figure>
            </>
          )}
          <Svg>
            <g opacity={0.97}>
              <Grass x={120 - pan * 1.25} groundY={1970} w={680} h={330}
                colors={['#161A16', '#20261E', '#2E3426']} seed={134} frame={f} n={60} />
              <Grass x={1020 - pan * 1.25} groundY={1970} w={620} h={300}
                colors={['#14181A', '#1E2622']} seed={135} frame={f} n={56} />
            </g>
          </Svg>
          <Particles frame={f} seed={136} color="#E8D9B0" count={58} yMax={1300} windX={20} glow />
        </div>
      </ShotShell>
      <SubtitleC beatId="tendangan" offset={0} frame={f} top={1420} />
    </>
  );
};

/* ------------------------------------------------------------ 8B gunung jadilah */

export const Shot8B: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  const shot = makeShot({hc: 5, yh: 520, f: 2304, focusZ: 33,
    keyLight: {azimuthDeg: 72, elevationDeg: 30}});
  registry([
    {id: 'langit', kind: 'backdrop', z: 80, x: 0, heightM: 44, widthM: 60},
    {id: 'punggungan-jauh', kind: 'backdrop', z: 58, x: 0, heightM: 15, widthM: 46},
    {id: 'gunung', kind: 'prop', z: 33, x: 0, heightM: 16, widthM: 42},
    {id: 'danau-surut', kind: 'water', z: 24, x: 1, heightM: 1, widthM: 30},
    {id: 'sangkuriang-siluet', kind: 'figure', z: 16, x: -2.6, heightM: 1.7, widthM: 0.5},
    {id: 'punggungan-fg', kind: 'foreground', z: 8, x: 2.8, heightM: 3.4, widthM: 8},
  ]);
  void shot;
  // match cut: gunung mulai persis siluet lambung terbalik 8A f109
  // (pusat 640,1050 lebar 540), lalu tumbuh jadi lanskap + kamera mundur
  const grow = seg(f, 2, 40);
  const mScale = lerp(0.56, 1, grow);
  const mCx = lerp(640, 540, grow);
  const mBaseY = lerp(1224, 1252, grow);
  const hullFade = 1 - seg(f, 4, 26);
  const labelIn = seg(f, 22, 34);
  const waterDrop = seg(f, 6, 52) * 46;
  const heroX = lerp(306, 96, seg(f, 14, 56));
  const heroWalk = f > 14 ? (f - 14) / 16 : 0;
  return (
    <>
      <ShotShell grade="pagiEmas" frame={f} bloomThreshold={0.7}>
        <div style={{position: 'absolute', inset: 0,
          transform: `translate(${-f * 0.4}px, ${f * 0.22}px) scale(${lerp(1.05, 1, grow)})`,
          transformOrigin: '50% 52%'}}>
          <Sky seed={141} frame={f}
            stops={[{offset: 0, color: '#5E8B9E'}, {offset: 0.4, color: '#93B8BC'},
              {offset: 0.7, color: '#F2E2B4'}, {offset: 1, color: '#E8D9AE'}]}
            brush={['#BCD6DC', '#F2E2B4', '#9DC2CC', '#FFF3D0']}
            blobs={[{cx: 1040, cy: 820, r: 540, color: '#FFF0BC', opacity: 0.6}]} />
          <Svg>
            <circle cx={1022} cy={836} r={62} fill="#FFF6D8" />
            <ShapeBrush d={ridgePath(1040, 420, 142)} fill="#6E8B94" seed={142}
              brush={['#84A4AC', '#5E7E88', '#A8C2C4']} bbox={{x: -500, y: 560, w: 2100, h: 860}} count={250} />
          </Svg>
          <GodRaysVol originX={1030} originY={800} angleDeg={128} length={1250} spreadDeg={34}
            count={6} color="#FFEFC0" opacity={0.15} frame={f} seed={143} dustCount={80} />
          <VolumetricFog y={1090} height={230} color="#EEF0E8" opacity={0.36} frame={f} seed={144}
            scatter={{x: 980, color: '#F2E2B4', radius: 500, intensity: 0.7}} />
          <Svg>
            {/* lembah + danau surut */}
            <ShapeBrush d="M-500,1920 L-500,1220 Q360,1140 820,1210 Q1200,1260 1580,1200 L1580,1920 Z"
              fill="#3E5F43" seed={145} brush={['#4E7250', '#2E4A34', '#6E8B5A', '#8A9A62']}
              bbox={{x: -500, y: 1120, w: 2100, h: 820}} count={380} angleDeg={14} />
            <path d={`M-160,${1360 + waterDrop} Q480,${1290 + waterDrop} 1240,${1350 + waterDrop} L1240,1560 Q480,1630 -160,1540 Z`}
              fill="#7FA3B4" />
            <BrushField x={-140} y={1300 + waterDrop} w={1400} h={260}
              colors={['#BCD6DC', '#F2E2B4', '#5E8696']} count={260} angleDeg={1} flow={8}
              lenMin={50} lenMax={180} widthMin={5} widthMax={12} opacity={0.55} seed={146}
              frame={f} driftX={14} />
            {/* cipratan + riak sisa benturan di kaki gunung */}
            {Array.from({length: 30}, (_, i) => {
              const d = splashDropletAt(i + 40, {x: 640, y: 1306}, PPM_BOAT, f / 30, 9.8, 1380);
              return d && f < 34 ? <circle key={i} cx={d.x} cy={d.y} r={4} fill="#F2F8F8" opacity={0.9 - f / 40} /> : null;
            })}
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={580} cy={1352 + i * 22 + waterDrop * 0.4}
                rx={210 + i * 110 + f * 2.2} ry={22 + i * 10} fill="none"
                stroke="#F2F8F8" strokeWidth={3.2} opacity={Math.max(0, 0.5 - i * 0.11 - f * 0.006)} />
            ))}
          </Svg>
          {/* gunung: hull terbalik larut jadi lereng berhutan */}
          <Svg>
            <g transform={`translate(${mCx} ${mBaseY}) scale(${mScale})`}>
              <Mountain Wm={980} Hm={392} seed={147} frame={f} lit
                forest={['#3E5F43', '#2E4A34', '#5E7D5A', '#7A9A62', '#243E2C']}
                base="#33503A" rim="#FFE9BE" craterSteam={seg(f, 10, 34)} pines={90} />
              {hullFade > 0.02 && (
                <g transform={`translate(0 ${-196}) rotate(180)`} opacity={hullFade}>
                  <Boat L={980} D={392} tone="#6E4526" dark="#402812" rim="#F2D9A8"
                    unfinished={0.4} seed={148} />
                </g>
              )}
            </g>
            {/* pohon kaki gunung */}
            {[120, 250, 820, 940].map((x, i) => (
              <Tree key={i} x={x} groundY={1330 + (i % 2) * 40} h={230 + (i % 3) * 50}
                trunk="#24382A" leaves={['#2E4A34', '#3E5F43', '#5E7D5A']} seed={149 + i} frame={f} />
            ))}
          </Svg>
          {/* Sangkuriang siluet kecil menatap lalu keluar kiri (barat) */}
          <Figure cx={heroX} groundY={1592} heightPx={158}>
            {(h) => (
              <CharacterR4 kind="sangkuriang" heightPx={h} viewYaw={-72} silhouette
                pose={f > 14 ? 'jalan' : 'sedih'} poseT={heroWalk % 1} expression="sedih" />
            )}
          </Figure>
          <Svg>
            <g opacity={0.97}>
              <ShapeBrush d="M-400,1920 L-400,1620 Q300,1500 760,1600 Q1200,1690 1500,1610 L1500,1920 Z"
                fill="#22382A" seed={153} brush={['#2E4A34', '#182A20', '#40584A']}
                bbox={{x: -400, y: 1480, w: 1900, h: 460}} count={300} angleDeg={12} />
              <Grass x={900} groundY={1970} w={800} h={300} colors={['#182A20', '#243E2C']} seed={154} frame={f} n={56} />
            </g>
            {/* burung pagi melintas */}
            {Array.from({length: 5}, (_, i) => {
              const bx = 160 + f * 9 + i * 54, by = 520 - i * 26 + Math.sin(f / 7 + i) * 8;
              const flap = Math.sin(f / 3.4 + i * 1.7) * 9;
              return <path key={i} d={`M${bx - 17},${by + flap} Q${bx},${by - 8} ${bx + 17},${by + flap}`}
                stroke="#33424A" strokeWidth={3.6} fill="none" strokeLinecap="round" opacity={0.8} />;
            })}
          </Svg>
          <Particles frame={f} seed={155} color="#FFF0BC" count={50} yMax={1250} windX={15} glow />
        </div>
      </ShotShell>
      {/* label gunung di luar PostStack, safe zone */}
      <div style={{
        position: 'absolute', left: 190, top: 600, width: 700, textAlign: 'center',
        fontFamily: DISPLAY, fontSize: 42, whiteSpace: 'nowrap', fontWeight: 700, letterSpacing: 1.2,
        color: '#2E463E', opacity: labelIn, pointerEvents: 'none',
        textShadow: '0 1px 10px rgba(255,248,234,0.9), 0 0 4px rgba(255,248,234,0.95)',
      }}>Gunung Tangkuban Parahu</div>
      <SubtitleC beatId="tendangan" offset={110} frame={f} top={1400} />
    </>
  );
};

/* ------------------------------------------------------------ 9A aerial + title card */

export const Shot9A: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  registry([
    {id: 'langit', kind: 'backdrop', z: 90, x: 0, heightM: 60, widthM: 80},
    {id: 'lembah-bandung', kind: 'ground', z: 62, x: 0, heightM: 8, widthM: 70},
    {id: 'gunung', kind: 'prop', z: 40, x: 0, heightM: 18, widthM: 46},
    {id: 'punggungan-tengah', kind: 'ground', z: 26, x: -2, heightM: 6, widthM: 40},
    {id: 'punggungan-fg', kind: 'foreground', z: 11, x: 3, heightM: 5, widthM: 24},
  ]);
  const cardIn = seg(f, 115, 127); // ±58,8 dtk absolut
  const driftX = f * 0.85, driftY = f * 0.34;
  const rand = rng(161);
  // petak sawah organik angular (bukan oval berulang)
  const sawah = Array.from({length: 34}, (_, i) => {
    const px = -160 + rand() * 1400, py = 1270 + rand() * 270;
    const pw = 90 + rand() * 190, ph = 34 + rand() * 62, skew = (rand() - 0.5) * 70;
    const colors = ['#7C9A52', '#9AB86A', '#5E8448', '#B8C478', '#8AA85E', '#6E9A72'];
    return {d: `M${px},${py} L${px + pw},${py + skew * 0.3} L${px + pw - skew},${py + ph} L${px - skew * 0.5},${py + ph * 0.92} Z`,
      c: colors[i % colors.length]};
  });
  return (
    <>
      <ShotShell grade="pagiEmas" frame={f} bloomThreshold={0.72}>
        <div style={{position: 'absolute', inset: 0, transform: 'scale(1.06)', transformOrigin: '50% 46%'}}>
          <Sky seed={161} frame={f}
            stops={[{offset: 0, color: '#6E9CAE'}, {offset: 0.42, color: '#A8C8CC'},
              {offset: 0.72, color: '#F2E2B4'}, {offset: 1, color: '#EAD9AC'}]}
            brush={['#BCD6DC', '#F2E2B4', '#A8C8CC', '#FFF3D0']}
            blobs={[{cx: 1050, cy: 760, r: 520, color: '#FFF0BC', opacity: 0.55}]} />
          <Svg>
            <g transform={`translate(${-driftX * 0.24} ${-driftY * 0.24})`}>
              <ShapeBrush d={ridgePath(1000, 400, 162, -900, 2100)} fill="#7E9AA0" seed={162}
                brush={['#93AEB2', '#6E8B94', '#B4C8C4']} bbox={{x: -800, y: 560, w: 2800, h: 800}} count={250} />
            </g>
          </Svg>
          <VolumetricFog y={1020} height={240} color="#F2F2E8" opacity={0.38} frame={f} seed={163}
            scatter={{x: 1000, color: '#F2E2B4', radius: 520, intensity: 0.7}} />
          <Svg>
            <g transform={`translate(${-driftX * 0.45} ${-driftY * 0.45})`}>
              {/* lembah Bandung berkabut + sawah + sungai berkelok */}
              <ShapeBrush d="M-700,1920 L-700,1240 Q300,1150 900,1230 Q1400,1290 1900,1220 L1900,1920 Z"
                fill="#5E7D5A" seed={164} brush={['#6E8B62', '#4A6A48', '#8AA86E']}
                bbox={{x: -700, y: 1140, w: 2600, h: 800}} count={340} angleDeg={12} />
              {sawah.map((s, i) => (
                <path key={i} d={s.d} fill={s.c} stroke="#3E5A3A" strokeWidth={3} opacity={0.92} />
              ))}
              <path d="M-200,1560 Q320,1460 620,1540 Q920,1620 1340,1500" stroke="#A8C8CC"
                strokeWidth={17} fill="none" opacity={0.85} strokeLinecap="round" />
              <path d="M-200,1560 Q320,1460 620,1540 Q920,1620 1340,1500" stroke="#EAF4F2"
                strokeWidth={5} fill="none" opacity={0.8} strokeLinecap="round" />
            </g>
          </Svg>
          <GodRaysVol originX={1040} originY={740} angleDeg={126} length={1300} spreadDeg={32}
            count={6} color="#FFEFC0" opacity={0.14} frame={f} seed={165} dustCount={76} />
          <Svg>
            <g transform={`translate(${540 - driftX * 0.62} ${1268 - driftY * 0.62})`}>
              <Mountain Wm={1020} Hm={430} seed={166} frame={f} lit
                forest={['#3E5F43', '#2E4A34', '#5E7D5A', '#7A9A62', '#243E2C']}
                base="#33503A" rim="#FFF0BC" craterSteam={1} pines={150} />
            </g>
            <g transform={`translate(${-driftX * 0.8} ${-driftY * 0.8})`}>
              <ShapeBrush d="M-700,1920 L-700,1560 Q180,1430 700,1540 Q1220,1640 1900,1520 L1900,1920 Z"
                fill="#2A4634" seed={167} brush={['#36563E', '#1E3628', '#4A6A48']}
                bbox={{x: -700, y: 1420, w: 2600, h: 520}} count={330} angleDeg={14} />
              {[40, 210, 880, 1040].map((x, i) => (
                <Tree key={i} x={x} groundY={1620 + (i % 2) * 70} h={300 + (i % 3) * 70}
                  trunk="#1C2E22" leaves={['#2A4A34', '#3A5F40', '#4E7250']} seed={168 + i} frame={f} />
              ))}
            </g>
            <g style={{filter: 'blur(5px)'}} opacity={0.97}>
              <Grass x={140 - driftX * 1.2} groundY={1980} w={720} h={340}
                colors={['#16281E', '#20382A', '#2C4A34']} seed={172} frame={f} n={60} />
              <Grass x={980 - driftX * 1.2} groundY={1980} w={680} h={310}
                colors={['#14241C', '#1E3428']} seed={173} frame={f} n={56} />
            </g>
            {Array.from({length: 4}, (_, i) => {
              const bx = 80 + f * 6.4 + i * 62, by = 640 - i * 30 + Math.sin(f / 8 + i) * 9;
              const flap = Math.sin(f / 3.2 + i * 1.9) * 9;
              return <path key={i} d={`M${bx - 18},${by + flap} Q${bx},${by - 9} ${bx + 18},${by + flap}`}
                stroke="#3A4E56" strokeWidth={3.8} fill="none" strokeLinecap="round" opacity={0.85} />;
            })}
          </Svg>
          <Particles frame={f} seed={174} color="#FFF3D0" count={54} yMax={1300} windX={17} glow />
        </div>
      </ShotShell>
      {/* title card penutup di luar PostStack: x140–940 y340–760 safe zone */}
      {cardIn > 0.01 && (
        <div style={{
          position: 'absolute', left: 140, top: 340, width: 800, height: 420,
          opacity: cardIn, transform: `translateY(${(1 - cardIn) * 26}px)`,
          pointerEvents: 'none',
        }}>
          <svg viewBox="0 0 800 420" width={800} height={420} style={{position: 'absolute', inset: 0}}>
            <rect x={2} y={2} width={796} height={416} rx={26} fill="rgba(14,26,24,0.72)" />
            <rect x={2} y={2} width={796} height={416} rx={26} fill="none"
              stroke="#C9A86A" strokeWidth={3} opacity={0.9} />
            <RerengBorder x={10} y={10} w={780} h={400} color="#C9A86A" />
            <CapitGunting x={34} y={30} s={1} color="#E8C98A" />
            <CapitGunting x={766} y={30} s={1} color="#E8C98A" flip />
            <CapitGunting x={34} y={352} s={1} color="#E8C98A" />
            <CapitGunting x={766} y={352} s={1} color="#E8C98A" flip />
          </svg>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 70px',
          }}>
            <div style={{fontFamily: SERIF, fontSize: 30, letterSpacing: 6, color: '#C9A86A', fontWeight: 600}}>
              LEGENDA TANAH SUNDA
            </div>
            <div style={{fontFamily: DISPLAY, fontSize: 76, fontWeight: 800, color: '#FFF8EA',
              lineHeight: 1.12, marginTop: 14, textShadow: '0 3px 16px rgba(0,0,0,0.6)'}}>
              Legenda Sangkuriang
            </div>
            <div style={{width: 190, height: 3, background: '#C9A86A', margin: '22px 0 18px', opacity: 0.9}} />
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 37, color: '#F2E8D0', lineHeight: 1.3}}>
              Gunung yang lahir dari perahu yang ditendang
            </div>
          </div>
        </div>
      )}
      <SubtitleC beatId="cta" offset={0} frame={f} top={1380} />
    </>
  );
};

/* ------------------------------------------------------------ bbox safe zone */

/** Bbox terdaftar untuk gate r4-gate-safezone.py (JSON diturunkan dari ini).
 *  Wajah = bbox target komposisi; subtitle = panel persis; judul/label persis. */
export const SAFE_ELEMENTS_C = {
  canvas: {width: 1080, height: 1920},
  shots: [
    {shot: '7A', elements: [
      {kind: 'face', label: 'Dayang Sumbi', bbox: {x: 392, y: 648, width: 150, height: 170}},
      {kind: 'subtitle', label: 'kain-merah 7A', lines: 2, bbox: {x: 120, y: 1390, width: 834, height: 170}},
    ]},
    {shot: '7B', elements: [
      {kind: 'subtitle', label: 'kain-merah 7B', lines: 2, bbox: {x: 120, y: 1380, width: 834, height: 170}},
    ]},
    {shot: '7C', elements: [
      {kind: 'face', label: 'ayam jago (kepala)', bbox: {x: 620, y: 430, width: 210, height: 240}},
      {kind: 'subtitle', label: 'kain-merah 7C', lines: 2, bbox: {x: 120, y: 1420, width: 834, height: 170}},
    ]},
    {shot: '8A', elements: [
      {kind: 'face', label: 'Sangkuriang CU marah', bbox: {x: 350, y: 470, width: 380, height: 430}},
      {kind: 'subtitle', label: 'tendangan 8A', lines: 2, bbox: {x: 120, y: 1420, width: 834, height: 170}},
    ]},
    {shot: '8B', elements: [
      {kind: 'title', label: 'Gunung Tangkuban Parahu', bbox: {x: 190, y: 600, width: 700, height: 64}},
      {kind: 'subtitle', label: 'tendangan 8B', lines: 2, bbox: {x: 120, y: 1400, width: 834, height: 170}},
    ]},
    {shot: '9A', elements: [
      {kind: 'title', label: 'Legenda Sangkuriang (title card)', bbox: {x: 140, y: 340, width: 800, height: 420}},
      {kind: 'subtitle', label: 'cta 9A', lines: 2, bbox: {x: 120, y: 1380, width: 834, height: 170}},
    ]},
  ],
} as const;
