/**
 * SCENE-B RONDE 4 — shot 4A–6B komposisi portrait 1080×1920 (Bagian A,C,D,E,F,G,I).
 * Hukum: shared/PROMPT-RONDE4.md + shared/produksi/r4-shotlist.md (shot 4A–6B)
 * + keputusan koordinator gelombang 2. Naskah/narasi/timing tidak berubah:
 *   pertemuan 267f: 4A 0-114, 4B 115-176, 4C 177-266
 *   syarat    234f: 5A 0-63,  5B 64-160, 5C 161-233
 *   pembangunan 208f: 6A 0-94, 6B 95-207
 * Sistem gelombang 1 dipakai apa adanya: karakter r4 (skeleton Drillis &
 * Contini), grounding registry z + place() (urutan gambar dari z nyata,
 * rumput sebidang tidak menutupi badan), pipeline tekstur/normal-light/
 * atmosfer/PostStack (subtitle DI LUAR PostStack), safe zone universal
 * x90–990 y260–1660 (bbox didaftarkan di SAFE_BBOXES_B → JSON gate).
 * Kontras ≥45 tiap shot termasuk malam 6A/6B lewat desain adegan (area
 * terang diperbesar: genangan obor + bulan + glint air), tanpa pengecualian.
 * ≤6 tokoh penuh/frame. Nol camera shake. LOKAL SAJA.
 */
import React, {useId} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {seededRand} from '../design/util';
import {beatById, cuesFor} from '../timing';
import {Jin} from '../r3/character/creatures';
import type {JinVariant} from '../r3/character/types';
import {PerahuRaksasa} from '../r3/env/boat';
import {PetaJabarRelief} from '../r3/env/map';
import type {ShotLight as EnvLight} from '../r3/env/types';
import {
  CharacterR4, characterBox, blinkAt, lerpExpression, lerpPose, presetPose, withIdle,
  type Expression, type ExpressionName, type Kind, type Pose, type PoseName,
} from './character';
import {
  CANVAS, castShadow, contactShadow, makeShot, place, sortByDepth, validateScene,
  type Placement, type ShotCamera,
} from './ground';
import {DepthStage, type DepthObject} from './ground/DepthStage';
import {GrassTuftM, RockM, ShrubM} from './ground/shapes';
import {
  BrushField, ContactAO, ControlledBloom, DepthLayer, GodRaysVol, LightPool,
  MeshGradient, Painterly, PostStack, VolumetricFog,
  type Grade, type GradePreset,
} from './pipeline';
import {chooseSubtitleTop, type BBox, type SafeElement} from './safezones';

if (CANVAS.width >= CANVAS.height) {
  throw new Error('FORMAT RONDE 4: kanvas wajib portrait 1080x1920');
}
const W = CANVAS.width;
const H = CANVAS.height;
const FPS = 30;

/* ---------------- helper angka ---------------- */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** Ramp halus frame a→b. */
const ramp = (frame: number, a: number, b: number) => easeInOut((frame - a) / (b - a));

const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}
    style={{position: 'absolute', inset: 0, display: 'block', overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/* ---------------- subtitle (di luar PostStack, zona aman) ---------------- */
/**
 * Panel subtitle serif maks 2 baris di zona x90–984 y1200–1600.
 * Posisi dipilih chooseSubtitleTop terhadap bbox wajah shot; lebar panel
 * diestimasi dari panjang teks (EB Garamond 50px ≈ 21,5px/karakter).
 */
export const subtitleBoxFor = (text: string, faces: BBox[], preferredTop: number): BBox => {
  const width = Math.min(860, Math.max(360, text.length * 21.5 + 84));
  const lines = width >= 855 && text.length > 36 ? 2 : 1;
  const height = lines === 2 ? 148 : 96;
  const {top, bbox} = chooseSubtitleTop({height, width, faces, preferredTop});
  void top;
  return bbox;
};

const SubtitleB: React.FC<{beatId: string; beatFrame: number; faces: BBox[]; preferredTop: number}> =
  ({beatId, beatFrame, faces, preferredTop}) => {
    const cues = cuesFor(beatById(beatId));
    const cand = cues.filter((c) => beatFrame >= c.startFrame - 6 && beatFrame <= c.endFrame + 6);
    const cue = cand[cand.length - 1];
    if (!cue) return null;
    const fade = Math.min(
      clamp01((beatFrame - (cue.startFrame - 6)) / 8),
      clamp01((cue.endFrame + 6 - beatFrame) / 8),
    );
    if (fade <= 0.01) return null;
    const box = subtitleBoxFor(cue.text, faces, preferredTop);
    return (
      <div style={{
        position: 'absolute', left: box.x, top: box.y, width: box.width, height: box.height,
        display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
        opacity: fade, zIndex: 90,
      }}>
        <div style={{
          maxWidth: '100%', textAlign: 'center',
          fontFamily: "'EB Garamond', Georgia, serif", fontWeight: 700, fontSize: 50,
          lineHeight: 1.18, letterSpacing: '0.005em', color: '#FFF6E3',
          background: 'rgba(14,10,22,0.60)', borderRadius: 20, padding: '12px 34px 16px',
          boxShadow: '0 6px 28px rgba(8,6,16,0.5)',
          textShadow: '0 2px 0 rgba(8,6,16,0.95), 0 3px 12px rgba(8,6,16,0.9)',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {cue.text}
        </div>
      </div>
    );
  };

/* ---------------- tokoh di atas registry z ---------------- */
export type FigureSpec = {
  id: string;
  kind: Kind;
  /** koordinat dunia registry (meter) */
  x: number;
  z: number;
  heightM: number;
  pose: Pose | PoseName;
  poseT?: number;
  viewYaw: number;
  expression?: ExpressionName | Expression;
  eyeline?: {x: number; y: number};
  blink?: number;
  handL?: 'open' | 'grip' | 'point' | 'fist';
  handR?: 'open' | 'grip' | 'point' | 'fist';
  sleeveRolled?: boolean;
  sarung?: boolean;
  light?: {fromX: number; fromY: number; rim: string; intensity: number};
  blurPx?: number;
  /** geser vertikal px sesudah grounding (mis. berdiri di atas lambung) */
  liftPx?: number;
  shadow?: boolean;
  /** bayangan siluet memanjang (foreshadowing 5C) */
  longShadow?: {throwX: number; flatten: number; opacity: number};
};

/** Bbox wajah dari placement (kepala 0,15H di puncak tokoh). */
export const faceBox = (p: Placement, yawShift = 0): BBox => {
  const hPx = p.heightPx;
  const w = hPx * 0.17;
  return {
    x: p.xPx + yawShift * hPx * 0.05 - w / 2,
    y: p.yTopPx + hPx * 0.012,
    width: w,
    height: hPx * 0.155,
  };
};

const FigureOverlay: React.FC<{shot: ShotCamera; fig: FigureSpec; frame: number}> =
  ({shot, fig, frame}) => {
    const p = place(shot, {x: fig.x, z: fig.z, heightM: fig.heightM, widthM: fig.heightM * 0.34});
    const heightPx = p.heightPx;
    const box = characterBox(heightPx);
    const lift = fig.liftPx ?? 0;
    const contact = contactShadow(shot, {x: fig.x, z: fig.z, widthM: fig.heightM * 0.3});
    const cast = castShadow(shot, {x: fig.x, z: fig.z, heightM: fig.heightM, widthM: fig.heightM * 0.26});
    const pose: Pose = typeof fig.pose === 'string'
      ? presetPose(fig.pose, fig.kind, fig.poseT ?? 0)
      : fig.pose;
    const idlePose = withIdle(pose, frame / FPS, fig.id.length * 7 + 3);
    const charNode = (
      <CharacterR4
        kind={fig.kind} pose={idlePose} viewYaw={fig.viewYaw} heightPx={heightPx}
        expression={fig.expression ?? 'netral'} eyeline={fig.eyeline ?? {x: 0, y: 0}}
        blink={fig.blink ?? blinkAt(frame / FPS, fig.id.length * 13 + 5)}
        handL={fig.handL} handR={fig.handR}
        sleeveRolled={fig.sleeveRolled} sarung={fig.sarung}
        light={fig.light}
      />
    );
    return (
      <>
        {(fig.shadow ?? true) && (
          <Svg>
            <polygon points={cast.points.map(([x, y]) => `${x},${y - lift}`).join(' ')}
              fill="#101c14" opacity={cast.opacity} />
            <ellipse cx={contact.cxPx} cy={contact.cyPx - lift} rx={contact.rxPx}
              ry={contact.ryPx} fill="#0c1610" opacity={contact.opacity + 0.14} />
          </Svg>
        )}
        {fig.longShadow && (
          <Svg>
            <defs>
              <clipPath id={`ls-${fig.id}`}>
                <rect x={p.xPx - 12} y={0} width={W} height={H} />
              </clipPath>
            </defs>
            <g opacity={fig.longShadow.opacity} style={{mixBlendMode: 'multiply'}}
              clipPath={`url(#ls-${fig.id})`}>
              <g transform={`translate(${p.xPx} ${p.yFootPx - lift}) scale(${fig.longShadow.throwX} ${fig.longShadow.flatten})`}>
                <g transform={`translate(${-box.centerX} ${-box.groundFromTop})`}>
                  <CharacterR4 kind={fig.kind} pose={idlePose} viewYaw={fig.viewYaw}
                    heightPx={heightPx} silhouette />
                </g>
              </g>
            </g>
          </Svg>
        )}
        <div style={{
          position: 'absolute',
          left: p.xPx - box.centerX,
          top: p.yFootPx - lift - box.groundFromTop,
          filter: fig.blurPx ? `blur(${fig.blurPx}px)` : undefined,
          pointerEvents: 'none',
        }}>
          {charNode}
        </div>
      </>
    );
  };

/**
 * Render registry campuran: objek lingkungan lewat DepthStage (z-sort per
 * frame), tokoh sebagai overlay HTML pada posisi z-nya dalam urutan yang
 * sama. validateScene dijalankan — pelanggaran = throw (fail closed).
 */
const RegistryStage: React.FC<{
  shot: ShotCamera;
  env: DepthObject[];
  figures: FigureSpec[];
  frame: number;
  allowSamePlane?: boolean;
}> = ({shot, env, figures, frame, allowSamePlane = false}) => {
  const figObjects: DepthObject[] = figures.map((f) => ({
    id: f.id, kind: 'figure', z: f.z, x: f.x, heightM: f.heightM,
    widthM: f.heightM * 0.34, shadow: false, render: () => null,
  }));
  const all = [...env, ...figObjects];
  const violations = validateScene(all, {allowSamePlaneFigures: allowSamePlane});
  if (violations.length > 0) {
    throw new Error(`[R4 SCENE-B] validateScene: ${violations.join(' | ')}`);
  }
  const ordered = sortByDepth(all);
  const nodes: React.ReactNode[] = [];
  let bucket: DepthObject[] = [];
  const flush = (key: string) => {
    if (bucket.length === 0) return;
    nodes.push(<DepthStage key={key} shot={shot} objects={bucket} frame={frame} />);
    bucket = [];
  };
  ordered.forEach((o, i) => {
    const fig = figures.find((f) => f.id === o.id);
    if (fig) {
      flush(`env-${i}`);
      nodes.push(<FigureOverlay key={fig.id} shot={shot} fig={fig} frame={frame} />);
    } else {
      bucket.push(o);
    }
  });
  flush('env-last');
  return <>{nodes}</>;
};

/** Bungkus shot: PostStack (grade color script) + subtitle di luar. */
const NIGHT_GRADE: Grade = {
  saturation: 1.14,
  r: [0, 0.03, 0.11, 0.28, 0.52, 0.72, 0.87, 0.96, 1],
  g: [0.004, 0.045, 0.14, 0.31, 0.53, 0.71, 0.85, 0.94, 1],
  b: [0.02, 0.07, 0.17, 0.33, 0.53, 0.7, 0.84, 0.93, 0.99],
};

const ShotShell: React.FC<{
  frame: number;
  grade: GradePreset | Grade;
  beatId: string;
  beatFrame: number;
  faces: BBox[];
  subtitleTop: number;
  children: React.ReactNode;
}> = ({frame, grade, beatId, beatFrame, faces, subtitleTop, children}) => (
  <AbsoluteFill style={{background: '#0d141c', overflow: 'hidden'}}>
    <PostStack grade={grade} frame={frame} bloomThreshold={0.7} bloomStrength={0.52}
      bloomRadius={15} ca={0.7} vignette={0.4} grain={0.32} blotch={0.18}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </PostStack>
    <SubtitleB beatId={beatId} beatFrame={beatFrame} faces={faces} preferredTop={subtitleTop} />
  </AbsoluteFill>
);

/* ---------------- primitif lingkungan painterly ---------------- */

/** Langit MeshGradient + sapuan kuas + awan tipis bergerak ikut angin. */
const SkyPaint: React.FC<{
  stops: Array<{offset: number; color: string}>;
  blobs?: Array<{cx: number; cy: number; r: number; color: string; opacity: number; blend?: 'screen' | 'multiply' | 'overlay'}>;
  brushColors: string[];
  frame: number;
  seed?: number;
  cloudColor?: string;
  windDir?: 1 | -1;
}> = ({stops, blobs, brushColors, frame, seed = 11, cloudColor, windDir = 1}) => {
  const rand = seededRand(seed * 31);
  const clouds = Array.from({length: 7}, () => ({
    x: rand() * 1500 - 300, y: 120 + rand() * 620, rx: 190 + rand() * 300,
    ry: 20 + rand() * 30, o: 0.1 + rand() * 0.22, sp: 4 + rand() * 7,
  }));
  return (
    <Svg>
      <MeshGradient stops={stops} blobs={blobs} seed={seed} />
      <BrushField x={-80} y={-60} w={1240} h={1180} colors={brushColors} count={260}
        angleDeg={4} flow={22} lenMin={110} lenMax={280} widthMin={11} widthMax={28}
        opacity={0.2} seed={seed} clump />
      {cloudColor && clouds.map((c, i) => {
        const dx = ((frame / FPS) * c.sp * windDir) % 1600;
        const cx = ((c.x + dx + 400) % 1600) - 260;
        return <ellipse key={i} cx={cx} cy={c.y} rx={c.rx} ry={c.ry} fill={cloudColor} opacity={c.o} />;
      })}
    </Svg>
  );
};

/** Punggungan gunung berprofil riset (bukan kubah): siluet bergerigi + arsir. */
const Ridge: React.FC<{
  baseY: number; amp: number; seed: number; color: string; brush: string[];
  opacity?: number; peakX?: number;
}> = ({baseY, amp, seed, color, brush, opacity = 1, peakX}) => {
  const rand = seededRand(seed * 47);
  const pts: Array<[number, number]> = [[-220, H + 60]];
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const x = -220 + ((W + 440) / n) * i;
    let prof = 0.34 + 0.3 * Math.abs(Math.sin(i * 0.62 + seed)) + 0.2 * Math.sin(i * 1.7 + seed * 2);
    if (peakX !== undefined) {
      const d = Math.abs(x - peakX) / 520;
      prof += Math.max(0, 0.62 * (1 - d * d));
    }
    pts.push([x, baseY - Math.max(0.06, prof) * amp - rand() * amp * 0.05]);
  }
  pts.push([W + 220, H + 60]);
  const d = `M${pts.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join(' L')} Z`;
  const clipId = 'ridge' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g opacity={opacity}>
      <defs><clipPath id={clipId}><path d={d} /></clipPath></defs>
      <Painterly displacement={6} texture={0.18} seed={seed}
        region={{x: -240, y: baseY - amp - 80, w: W + 480, h: amp + 900}}>
        <path d={d} fill={color} />
      </Painterly>
      <g clipPath={`url(#${clipId})`}>
        <BrushField x={-160} y={baseY - amp} w={1400} h={amp + 700} colors={brush}
          count={200} angleDeg={64} flow={34} lenMin={40} lenMax={130}
          widthMin={6} widthMax={16} opacity={0.3} seed={seed + 3} clump />
      </g>
    </g>
  );
};

/** Pohon hutan hujan: batang bercabang + rumpun daun sapuan (anti lolipop). */
const RainTree: React.FC<{
  x: number; groundY: number; h: number; trunk: string; leaf: string[];
  seed: number; sway?: number; opacity?: number;
}> = ({x, groundY, h, trunk, leaf, seed, sway = 0, opacity = 1}) => {
  const clipId = 'tree' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const rand = seededRand(seed * 61);
  const clusters = Array.from({length: 12}, () => ({
    cx: x + (rand() - 0.5) * h * 0.86,
    cy: groundY - h * (0.6 + rand() * 0.46),
    rx: h * (0.09 + rand() * 0.11),
    ry: h * (0.07 + rand() * 0.08),
    rot: (rand() - 0.5) * 56,
  }));
  const lean = (rand() - 0.5) * h * 0.07;
  const branches = Array.from({length: 6}, (_, i) => {
    const c = clusters[i * 2];
    return `M${x + lean * 0.4} ${groundY - h * 0.52} Q${(x + c.cx) / 2} ${(groundY - h * 0.52 + c.cy) / 2 - 14} ${c.cx} ${c.cy + c.ry * 0.4}`;
  });
  return (
    <g opacity={opacity} transform={`rotate(${sway} ${x} ${groundY})`}>
      <defs>
        <clipPath id={clipId}>
          {clusters.map((c, i) => (
            <ellipse key={i} cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry}
              transform={`rotate(${c.rot} ${c.cx} ${c.cy})`} />
          ))}
        </clipPath>
      </defs>
      <path d={`M${x - h * 0.028} ${groundY} Q${x + lean * 0.5 - h * 0.012} ${groundY - h * 0.4} ${x + lean} ${groundY - h * 0.66}
        L${x + lean + h * 0.02} ${groundY - h * 0.66} Q${x + lean * 0.6 + h * 0.016} ${groundY - h * 0.36} ${x + h * 0.034} ${groundY} Z`}
        fill={trunk} />
      {branches.map((d, i) => (
        <path key={i} d={d} stroke={trunk} strokeWidth={Math.max(3, h * 0.014)} fill="none" strokeLinecap="round" />
      ))}
      <g clipPath={`url(#${clipId})`}>
        <rect x={x - h * 0.62} y={groundY - h * 1.14} width={h * 1.24} height={h * 0.66} fill={leaf[0]} />
        <BrushField x={x - h * 0.62} y={groundY - h * 1.14} w={h * 1.24} h={h * 0.66}
          colors={leaf} count={150} angleDeg={38} flow={52} lenMin={22} lenMax={74}
          widthMin={5} widthMax={13} opacity={0.5} seed={seed} clump />
      </g>
    </g>
  );
};

/** Bidang tanah painterly dari horizon ke bawah frame. */
const GroundPaint: React.FC<{
  horizonY: number; stops: Array<{offset: number; color: string}>;
  brush: string[]; seed?: number; frame?: number; driftX?: number;
}> = ({horizonY, stops, brush, seed = 21, frame, driftX}) => (
  <Svg>
    <MeshGradient x={-160} y={horizonY - 30} w={1400} h={H - horizonY + 220}
      stops={stops} seed={seed} />
    <BrushField x={-140} y={horizonY - 10} w={1360} h={H - horizonY + 160}
      colors={brush} count={360} angleDeg={2} flow={30} lenMin={50} lenMax={170}
      widthMin={6} widthMax={18} opacity={0.36} seed={seed + 1} clump
      frame={frame} driftX={driftX} />
  </Svg>
);

/** Mata air / kolam kecil: permukaan glint + riak konsentris + batu tepi. */
const SpringPool: React.FC<{
  cx: number; cy: number; rx: number; ry: number; frame: number;
  deep: string; glint: string; seed?: number;
}> = ({cx, cy, rx, ry, frame, deep, glint, seed = 5}) => {
  const clipId = 'pool' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const rand = seededRand(seed * 71);
  const sparkles = Array.from({length: 46}, () => ({
    x: cx + (rand() - 0.5) * rx * 1.8, y: cy + (rand() - 0.5) * ry * 1.5,
    len: 12 + rand() * 44, ph: rand() * 6.28,
  }));
  const ripples = [0, 1, 2].map((i) => {
    const t = ((frame / FPS) * 0.32 + i / 3) % 1;
    return {rx: rx * (0.16 + t * 0.6), ry: ry * (0.16 + t * 0.6), o: 0.5 * (1 - t)};
  });
  return (
    <g>
      <defs><clipPath id={clipId}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath></defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={deep} />
      <g clipPath={`url(#${clipId})`}>
        <BrushField x={cx - rx} y={cy - ry} w={rx * 2} h={ry * 2}
          colors={[deep, glint, '#7fa393']} count={130} angleDeg={0} flow={16}
          lenMin={36} lenMax={120} widthMin={4} widthMax={10} opacity={0.4}
          seed={seed} frame={frame} driftX={26} />
        {sparkles.map((s, i) => (
          <line key={i} x1={s.x - s.len / 2} y1={s.y} x2={s.x + s.len / 2} y2={s.y}
            stroke={glint} strokeWidth={2.6} strokeLinecap="round"
            opacity={0.25 + 0.55 * Math.abs(Math.sin(frame / 9 + s.ph))} />
        ))}
      </g>
      {ripples.map((r, i) => (
        <ellipse key={i} cx={cx - rx * 0.3} cy={cy} rx={r.rx} ry={r.ry}
          fill="none" stroke={glint} strokeWidth={2} opacity={r.o} />
      ))}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={glint} strokeWidth={2.4} opacity={0.35} />
    </g>
  );
};

const Stars: React.FC<{frame: number; seed?: number; count?: number; maxY?: number; opacity?: number}> =
  ({frame, seed = 9, count = 170, maxY = 900, opacity = 1}) => {
    const rand = seededRand(seed * 83);
    const stars = Array.from({length: count}, () => ({
      x: rand() * W, y: Math.pow(rand(), 1.3) * maxY, r: 0.8 + rand() * 2,
      o: 0.25 + rand() * 0.75, ph: rand() * 6.28,
    }));
    return (
      <g opacity={opacity}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#EAF0F4"
            opacity={s.o * (0.66 + 0.34 * Math.sin(frame / 8 + s.ph))} />
        ))}
      </g>
    );
  };

/** Bulan pucat + tekstur kawah; cakram konsisten 5C→6A→6B (r≈54). */
const Moon: React.FC<{x: number; y: number; r?: number; opacity?: number}> =
  ({x, y, r = 54, opacity = 1}) => {
    const clipId = 'moon' + useId().replace(/[^a-zA-Z0-9]/g, '');
    return (
      <g opacity={opacity}>
        <defs><clipPath id={clipId}><circle cx={x} cy={y} r={r} /></clipPath></defs>
        <circle cx={x} cy={y} r={r} fill="#E9EFE4" />
        <g clipPath={`url(#${clipId})`}>
          <BrushField x={x - r} y={y - r} w={r * 2} h={r * 2}
            colors={['#D8E4E2', '#C4D2C8', '#F2F4E8']} count={90} angleDeg={24}
            flow={40} lenMin={16} lenMax={52} widthMin={4} widthMax={10}
            opacity={0.55} seed={41} clump />
          <circle cx={x - r * 0.34} cy={y - r * 0.26} r={r * 0.17} fill="#B9C8BC" opacity={0.8} />
          <circle cx={x + r * 0.36} cy={y + r * 0.34} r={r * 0.12} fill="#B9C8BC" opacity={0.75} />
          <circle cx={x + r * 0.14} cy={y - r * 0.48} r={r * 0.09} fill="#C6D4C6" opacity={0.8} />
        </g>
        <circle cx={x} cy={y} r={r} fill="none" stroke="#F4F6EA" strokeWidth={2} opacity={0.7} />
      </g>
    );
  };

/** Obor tanah: tiang bambu + api flicker (origin kaki). Glow = ControlledBloom terpisah. */
const Torch: React.FC<{x: number; y: number; frame: number; seed: number; scale?: number}> =
  ({x, y, frame, seed, scale = 1}) => {
    const t = frame / FPS;
    const fl = 1 + 0.13 * Math.sin(t * 11 + seed) + 0.07 * Math.sin(t * 23 + seed * 2);
    const lean = Math.sin(t * 7 + seed) * 5;
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <ellipse cx={0} cy={4} rx={46} ry={10} fill="#0a0f0c" opacity={0.55} />
        <path d="M-7,0 L-3,-128 L5,-128 L8,0 Z" fill="#2e2015" />
        <path d="M-3,-128 L5,-128 L4,-104 L-2,-104 Z" fill="#191007" />
        <path d="M-16,-96 L18,-96 L14,-80 L-12,-80 Z" fill="#241708" />
        <g transform={`translate(${lean} 0) scale(${fl})`}>
          <path d="M0,-212 Q26,-164 15,-128 Q0,-110 -15,-128 Q-25,-166 0,-212 Z" fill="#E8912D" opacity={0.97} />
          <path d="M0,-182 Q14,-150 8,-128 Q0,-116 -8,-128 Q-13,-152 0,-182 Z" fill="#FFD98A" />
          <path d="M0,-156 Q7,-138 4,-126 Q0,-120 -4,-126 Q-6,-140 0,-156 Z" fill="#FFF3D0" />
        </g>
        {Array.from({length: 9}, (_, i) => {
          const ph = ((t * 0.55 + i / 9 + seed * 0.13) % 1);
          return (
            <circle key={i} cx={Math.sin(ph * 9 + i) * 16 + ph * 22} cy={-196 - ph * 130}
              r={2.6 * (1 - ph) + 0.7} fill="#FFB35C" opacity={0.85 * (1 - ph)} />
          );
        })}
      </g>
    );
  };

/** Kunang-kunang: titik kuning-hijau kecil (beda dari mata jin #CFE4DC). */
const Fireflies: React.FC<{frame: number; seed?: number; count?: number; yMin?: number; yMax?: number}> =
  ({frame, seed = 7, count = 34, yMin = 700, yMax = 1500}) => {
    const rand = seededRand(seed * 97);
    const flies = Array.from({length: count}, () => ({
      x: rand() * W, y: yMin + rand() * (yMax - yMin), ph: rand() * 6.28,
      sp: 0.4 + rand() * 0.8, r: 2 + rand() * 2.6,
    }));
    const t = frame / FPS;
    return (
      <g>
        {flies.map((f, i) => {
          const glow = Math.pow(Math.max(0, Math.sin(t * f.sp * 2.2 + f.ph)), 3);
          return (
            <circle key={i}
              cx={f.x + Math.sin(t * f.sp + f.ph) * 34}
              cy={f.y + Math.cos(t * f.sp * 0.8 + f.ph) * 22}
              r={f.r} fill="#D8E88A" opacity={0.12 + glow * 0.8} />
          );
        })}
      </g>
    );
  };

/** Partikel debu/polen sore di berkas cahaya. */
const DustMotes: React.FC<{frame: number; seed?: number; count?: number; color?: string}> =
  ({frame, seed = 13, count = 60, color = '#FFE9B0'}) => {
    const rand = seededRand(seed * 101);
    const motes = Array.from({length: count}, () => ({
      x: rand() * W, y: 300 + rand() * 1150, r: 1.4 + rand() * 2.8,
      ph: rand() * 6.28, sp: 0.25 + rand() * 0.5,
    }));
    const t = frame / FPS;
    return (
      <g>
        {motes.map((m, i) => (
          <circle key={i} cx={m.x + Math.sin(t * m.sp + m.ph) * 26 + t * 6 % 40}
            cy={m.y + Math.cos(t * m.sp * 0.7 + m.ph) * 18} r={m.r} fill={color}
            opacity={0.16 + 0.3 * Math.abs(Math.sin(t * 0.9 + m.ph))} />
        ))}
      </g>
    );
  };

/** Bunga liar kecil (prop lamaran 4B / fg clearing). Origin = genggaman/kaki tangkai. */
const WildFlower: React.FC<{x: number; y: number; scale?: number; sway?: number; petal?: string}> =
  ({x, y, scale = 1, sway = 0, petal = '#F2D98C'}) => (
    <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${scale})`}>
      <path d="M0,0 Q-4,-52 2,-104" stroke="#4a6b3a" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M-2,-44 Q-26,-58 -34,-40 Q-18,-28 -2,-36 Z" fill="#5d8a4a" />
      <path d="M0,-66 Q24,-80 32,-62 Q16,-50 0,-58 Z" fill="#4a7a42" />
      {Array.from({length: 7}, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return (
          <ellipse key={i} cx={2 + Math.cos(a) * 17} cy={-112 + Math.sin(a) * 17}
            rx={15} ry={9} fill={petal} opacity={0.95}
            transform={`rotate(${(a * 180) / Math.PI} ${2 + Math.cos(a) * 17} ${-112 + Math.sin(a) * 17})`} />
        );
      })}
      <circle cx={2} cy={-112} r={10} fill="#C97A2E" />
      <circle cx={2} cy={-112} r={5} fill="#8A4E1A" />
    </g>
  );

/** Daun pakis foreground besar blur (penutup frame nyata lebih dekat). */
const FernForeground: React.FC<{x: number; y: number; scale?: number; flip?: boolean; color?: string; sway?: number}> =
  ({x, y, scale = 1, flip = false, color = '#16281e', sway = 0}) => {
    const fronds = [-52, -30, -10, 12, 34, 56];
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) rotate(${sway})`}>
        {fronds.map((deg, i) => {
          const len = 430 - Math.abs(deg) * 2.6;
          const rad = ((deg - 90) * Math.PI) / 180;
          const tipX = Math.cos(rad) * len;
          const tipY = Math.sin(rad) * len;
          const leaflets = Array.from({length: 13}, (_, j) => {
            const t = 0.18 + (j / 13) * 0.8;
            const bx = tipX * t;
            const by = tipY * t + t * t * 60;
            const ll = 92 * (1 - t * 0.72);
            const a1 = rad - 0.72;
            const a2 = rad + 0.72;
            return (
              <g key={j} stroke={color} strokeWidth={7 - t * 3.4} strokeLinecap="round">
                <line x1={bx} y1={by} x2={bx + Math.cos(a1) * ll} y2={by + Math.sin(a1) * ll + 16} />
                <line x1={bx} y1={by} x2={bx + Math.cos(a2) * ll} y2={by + Math.sin(a2) * ll + 16} />
              </g>
            );
          });
          return (
            <g key={i}>
              <path d={`M0,0 Q${tipX * 0.5} ${tipY * 0.55} ${tipX} ${tipY + 60}`}
                stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
              {leaflets}
            </g>
          );
        })}
      </g>
    );
  };

/** Balok/papan kayu bertekstur serat (prop angkut 6A/6B). Origin tengah. */
const Timber: React.FC<{
  x: number; y: number; len: number; thick: number; angle?: number;
  base?: string; lit?: string; seed?: number;
}> = ({x, y, len, thick, angle = 0, base = '#5A4632', lit = '#8A6F4A', seed = 3}) => {
  const rand = seededRand(seed * 103);
  const grains = Array.from({length: 7}, () => ({
    yy: (rand() - 0.5) * thick * 0.8, o: 0.25 + rand() * 0.4,
  }));
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x={-len / 2} y={-thick / 2} width={len} height={thick} rx={thick * 0.32} fill={base} />
      <rect x={-len / 2} y={-thick / 2} width={len} height={thick * 0.34} rx={thick * 0.16} fill={lit} opacity={0.55} />
      {grains.map((g, i) => (
        <path key={i} d={`M${-len / 2 + 8} ${g.yy} Q0 ${g.yy + (rand() - 0.5) * 8} ${len / 2 - 8} ${g.yy}`}
          stroke="#33241A" strokeWidth={2.4} fill="none" opacity={g.o} />
      ))}
      <ellipse cx={len / 2 - 4} cy={0} rx={thick * 0.3} ry={thick * 0.46} fill={lit} />
      <ellipse cx={len / 2 - 4} cy={0} rx={thick * 0.16} ry={thick * 0.28} fill="none" stroke={base} strokeWidth={2.4} />
    </g>
  );
};

/** Batu kali angular berfaset (anti bola). Origin kaki. */
const RiverRock: React.FC<{x: number; y: number; w: number; h: number; base?: string; lit?: string; seed?: number}> =
  ({x, y, w, h, base = '#4a4a44', lit = '#7a7a6e', seed = 4}) => {
    const rand = seededRand(seed * 107);
    const j = () => (rand() - 0.5) * 0.14;
    const pts: Array<[number, number]> = [
      [-0.5, 0], [-0.46 + j(), -0.42], [-0.2 + j(), -0.86], [0.08 + j(), -1],
      [0.38 + j(), -0.72], [0.5, -0.3], [0.46, 0],
    ];
    const d = `M${pts.map(([px, py]) => `${(x + px * w).toFixed(0)} ${(y + py * h).toFixed(0)}`).join(' L')} Z`;
    return (
      <g>
        <ellipse cx={x} cy={y + 4} rx={w * 0.52} ry={h * 0.12} fill="#0c1410" opacity={0.5} />
        <path d={d} fill={base} />
        <path d={`M${x - w * 0.2} ${y - h * 0.86} L${x + w * 0.08} ${y - h} L${x + w * 0.38} ${y - h * 0.72} L${x} ${y - h * 0.4} Z`}
          fill={lit} opacity={0.8} />
        <path d={`M${x - w * 0.46} ${y - h * 0.42} L${x} ${y - h * 0.4} L${x + w * 0.1} ${y} L${x - w * 0.3} ${y} Z`}
          fill={base} opacity={0.65} />
      </g>
    );
  };

/* ==================================================================== */
/* SHOT 4A — pulang, bertemu Dayang yang masih muda (WS→MS + POV)       */
/* ==================================================================== */
const SHOT_4A = makeShot({
  hc: 1.55, yh: 680, f: 2100, focusZ: 6.8,
  keyLight: {azimuthDeg: -58, elevationDeg: 24}, // matahari sore barat (kiri)
});

const ClearingBackdrop: React.FC<{frame: number; dusk?: number}> = ({frame, dusk = 0}) => (
  <>
    <SkyPaint frame={frame} seed={101} windDir={1}
      stops={[
        {offset: 0, color: dusk > 0.5 ? '#7d94a4' : '#A8C4BC'},
        {offset: 0.42, color: '#E8C88F'},
        {offset: 0.68, color: '#F2C078'},
        {offset: 1, color: '#D98A4E'},
      ]}
      blobs={[
        {cx: 150, cy: 560, r: 430, color: '#FFE9B0', opacity: 0.75, blend: 'screen'},
        {cx: 900, cy: 300, r: 380, color: '#8FB4AC', opacity: 0.4, blend: 'screen'},
      ]}
      brushColors={['#A8C4BC', '#F2C078', '#E8B878', '#C9D8C2']}
      cloudColor="rgba(255,238,200,0.55)" />
    <Svg>
      <Ridge baseY={900} amp={300} seed={7} color="#5E7D66" opacity={0.72}
        brush={['#7d9a72', '#5E7D5A', '#93ac84']} peakX={860} />
      <Ridge baseY={960} amp={230} seed={13} color="#3E5A42" opacity={0.92}
        brush={['#55755a', '#3A5A42', '#6b8a66']} peakX={180} />
    </Svg>
    <VolumetricFog y={800} height={240} color="#F2D8A8" opacity={0.16} frame={frame}
      seed={23} scatter={{x: 150, color: '#FFE9B0', radius: 380, intensity: 0.5}} />
    <GroundPaint horizonY={860} seed={31}
      stops={[
        {offset: 0, color: '#6E8B5A'}, {offset: 0.35, color: '#4a6b42'},
        {offset: 0.75, color: '#33503a'}, {offset: 1, color: '#22382c'},
      ]}
      brush={['#7d9a5e', '#55755a', '#3A5A42', '#93ac6e', '#2c4634']} />
    <Svg>
      <RainTree x={86} groundY={1010} h={780} trunk="#2c2118" seed={51}
        leaf={['#2F4F3A', '#46624a', '#6E8B5A', '#93ac6e']} sway={Math.sin(frame / 34) * 0.5} />
      <RainTree x={1006} groundY={1140} h={820} trunk="#2c2118" seed={57}
        leaf={['#2F4F3A', '#3E5F43', '#5E7D5A', '#7d9a72']} sway={Math.sin(frame / 38 + 2) * 0.5} />
      <RainTree x={880} groundY={930} h={470} trunk="#33261a" seed={59} opacity={0.92}
        leaf={['#3E5F43', '#55755a', '#7d9a72']} />
      <circle cx={196} cy={512} r={50} fill="#FFD98A" />
      <circle cx={196} cy={512} r={38} fill="#FFEFC4" />
    </Svg>
    <GodRaysVol originX={90} originY={300} angleDeg={56} length={1500} spreadDeg={34}
      count={6} color="#FFE9B0" opacity={0.13} frame={frame} seed={17} dustCount={90} />
  </>
);

export const Shot4A: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const approach = easeOut(frame / 80); // jarak menutup diagonal, berhenti f80
  const sX = lerp(-1.98, -1.05, approach);
  const sZ = lerp(8.6, 6.4, approach);
  const walking = frame < 74;
  const sPose: Pose = walking
    ? presetPose('jalan', 'sangkuriang', (t * 0.85) % 1)
    : lerpPose(presetPose('jalan', 'sangkuriang', 0.5), presetPose('berdiri', 'sangkuriang'),
        ramp(frame, 74, 92));
  const dayangYaw = lerp(148, -42, ramp(frame, 18, 58)); // berbalik menatap
  const dayangExpr = lerpExpression('netral', 'terkejut', ramp(frame, 44, 66));
  const push = 1 + 0.07 * easeInOut(frame / 114);
  const povIn = ramp(frame, 40, 47) * (1 - ramp(frame, 60, 67)); // sisipan POV ±0,7dtk
  const env: DepthObject[] = [
    {id: 'rumput-sebidang-s', kind: 'vegetation', z: 6.4, x: -1.35, heightM: 0.42, widthM: 0.9,
      render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={21} color="#6E8B5A" dark="#3E5F43" />},
    {id: 'rumput-sebidang-d', kind: 'vegetation', z: 7.6, x: 1.5, heightM: 0.38, widthM: 0.8,
      render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={23} color="#7d9a5e" dark="#46624a" />},
    {id: 'rumput-depan', kind: 'vegetation', z: 4.6, x: -0.4, heightM: 0.5, widthM: 1.5,
      render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={25} color="#55755a" dark="#2F4F3A" />},
    {id: 'rumput-depan-r', kind: 'vegetation', z: 4.9, x: 1.15, heightM: 0.46, widthM: 1.3,
      render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={27} color="#5E7D5A" dark="#33503a" />},
    {id: 'semak-kiri', kind: 'vegetation', z: 9.1, x: -2.9, heightM: 0.95, widthM: 1.2,
      render: (p, ctx) => <ShrubM p={p} ctx={ctx} seed={29} />},
    {id: 'batu-mata-air', kind: 'rock', z: 7.3, x: 2.15, heightM: 0.55, widthM: 0.9,
      render: (p, ctx) => <RockM p={p} ctx={ctx} seed={31} />},
    {id: 'batu-kiri', kind: 'rock', z: 5.6, x: -1.95, heightM: 0.4, widthM: 0.7,
      render: (p, ctx) => <RockM p={p} ctx={ctx} seed={33} />},
  ];
  const figures: FigureSpec[] = [
    {
      id: 'sangkuriang-4a', kind: 'sangkuriang', x: sX, z: sZ, heightM: 1.7,
      pose: sPose, viewYaw: lerp(58, 40, approach), expression: 'senang',
      eyeline: {x: 0.72, y: -0.04}, sarung: true,
      light: {fromX: -0.85, fromY: -0.35, rim: '#FFD9A0', intensity: 0.85},
    },
    {
      id: 'dayang-4a', kind: 'dayang', x: 1.15, z: 7.6, heightM: 1.58,
      pose: 'berdiri', viewYaw: dayangYaw, expression: dayangExpr,
      eyeline: {x: -0.7, y: 0},
      light: {fromX: -0.9, fromY: -0.4, rim: '#FFE2B0', intensity: 0.95},
    },
  ];
  const sPlace = place(SHOT_4A, {x: -1.05, z: 6.4, heightM: 1.7});
  const dPlace = place(SHOT_4A, {x: 1.15, z: 7.6, heightM: 1.58});
  const faces = [faceBox(sPlace, 1), faceBox(dPlace, -1)];
  return (
    <ShotShell frame={frame} grade="pagiEmas" beatId="pertemuan" beatFrame={frame}
      faces={faces} subtitleTop={1360}>
      <div style={{
        position: 'absolute', inset: 0,
        transform: `scale(${push})`, transformOrigin: '50% 44%',
      }}>
        <ClearingBackdrop frame={frame} />
        <Svg>
          <path d="M-60,1500 Q340,1240 700,1180 Q980,1140 1140,1160 L1140,1300 Q760,1300 420,1400 Q120,1490 -60,1660 Z"
            fill="#7a6a4a" opacity={0.5} />
          <path d="M-60,1500 Q340,1240 700,1180" stroke="#9A7B52" strokeWidth={26}
            fill="none" opacity={0.45} strokeLinecap="round" />
          <ellipse cx={180} cy={1420} rx={420} ry={190} fill="#1c3026" opacity={0.34} />
          <ellipse cx={960} cy={1520} rx={380} ry={210} fill="#16281e" opacity={0.36} />
          <SpringPool cx={916} cy={1206} rx={272} ry={68} frame={frame}
            deep="#2E5A52" glint="#F7E3B0" seed={5} />
          <LightPool x={540} y={1260} rx={470} ry={150} color="#F2C078" intensity={0.34} />
        </Svg>
        {/* allowSamePlane: Sangkuriang berjalan diagonal z 8,6→6,4 melintasi
            bidang Dayang (z 7,6) sesaat di ±frame 14 shot ini — lintasan
            gerak yang disengaja, bukan staging sejajar; staging akhir tetap
            diagonal (6,4 vs 7,6). Tanpa ini validateScene melempar di
            tengah langkah (run 50438066433 shard 13, frame 601). */}
        <RegistryStage shot={SHOT_4A} env={env} figures={figures} frame={frame} allowSamePlane />
        <DepthLayer z={-5} camera={{x: 0, y: 0, zoom: 1}} blurOverride={5}>
          <Svg>
            <FernForeground x={-30} y={1960} scale={1.15} color="#14241a" sway={Math.sin(frame / 30) * 0.8} />
            <FernForeground x={1120} y={1980} scale={1.05} flip color="#182b1e" sway={Math.sin(frame / 33 + 1) * 0.8} />
            <WildFlower x={210} y={1900} scale={1.5} sway={Math.sin(frame / 22) * 3} />
            <WildFlower x={880} y={1930} scale={1.3} sway={Math.sin(frame / 25 + 2) * 3} petal="#E8B8C8" />
          </Svg>
        </DepthLayer>
        <DustMotes frame={frame} seed={13} />
        <ControlledBloom x={196} y={512} radius={185} color="#FFD98A" intensity={0.62} frame={frame} />
      </div>
      {povIn > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: povIn}}>
          <ClearingBackdrop frame={frame} />
          <Svg>
            <SpringPool cx={760} cy={1240} rx={360} ry={92} frame={frame}
              deep="#2E5A52" glint="#F7E3B0" seed={6} />
            <LightPool x={640} y={1180} rx={420} ry={170} color="#F2C078" intensity={0.4} />
          </Svg>
          {(() => {
            const hPx = 800;
            const box = characterBox(hPx);
            return (
              <div style={{position: 'absolute', left: 648 - box.centerX, top: 1360 - box.groundFromTop}}>
                <CharacterR4 kind="dayang" pose={withIdle(presetPose('berdiri', 'dayang'), t, 9)}
                  viewYaw={-34} heightPx={hPx} expression="terkejut"
                  eyeline={{x: -0.72, y: -0.02}} blink={blinkAt(t, 21)}
                  light={{fromX: -0.9, fromY: -0.4, rim: '#FFE2B0', intensity: 0.95}} />
              </div>
            );
          })()}
          {(() => {
            const hPx = 1560;
            const box = characterBox(hPx);
            return (
              <div style={{
                position: 'absolute', left: 30 - box.centerX, top: 1830 - box.groundFromTop,
                filter: 'blur(7px)',
              }}>
                <CharacterR4 kind="sangkuriang" pose={presetPose('berdiri', 'sangkuriang')}
                  viewYaw={158} heightPx={hPx} expression="netral" sarung
                  light={{fromX: -0.8, fromY: -0.3, rim: '#FFD9A0', intensity: 0.6}} />
              </div>
            );
          })()}
          <DustMotes frame={frame} seed={14} />
        </div>
      )}
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 4B — lamaran: OTS terbalik, pelamar fg rendah, Dayang berkuasa  */
/* ==================================================================== */
const SHOT_4B = makeShot({
  hc: 1.45, yh: 640, f: 1850, focusZ: 4.3,
  keyLight: {azimuthDeg: -55, elevationDeg: 22},
});

export const Shot4B: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const dayangBase = presetPose('berdiri', 'dayang');
  const dayangPose: Pose = {
    ...dayangBase, lean: -2, headPitch: 6 + 4 * ramp(frame, 30, 55),
    armR: {pitch: 44, abd: 16, elbow: 58}, // tangan terangkat ragu setinggi dada
    armL: {pitch: 10, abd: 14, elbow: 34},
  };
  const dayangExpr = lerpExpression('terkejut', 'ragu', ramp(frame, 6, 40));
  const eyeY = lerp(0.55, 0.08, ramp(frame, 34, 58)); // bunga → wajahnya
  const push = 1 + 0.03 * ramp(frame, 38, 61); // push-in kecil ke bunga di "melamarnya"
  const env: DepthObject[] = [
    {id: 'rumput-sebidang-d4b', kind: 'vegetation', z: 4.3, x: 0.85, heightM: 0.4, widthM: 0.9,
      render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={37} color="#7d9a5e" dark="#46624a" />},
    {id: 'rumput-depan-4b', kind: 'vegetation', z: 3.1, x: 0.9, heightM: 0.48, widthM: 1.4,
      render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={39} color="#55755a" dark="#2F4F3A" />},
    {id: 'batu-4b', kind: 'rock', z: 4.8, x: 1.55, heightM: 0.5, widthM: 0.85,
      render: (p, ctx) => <RockM p={p} ctx={ctx} seed={43} />},
  ];
  const figures: FigureSpec[] = [
    {
      id: 'dayang-4b', kind: 'dayang', x: 0.45, z: 4.3, heightM: 1.58,
      pose: dayangPose, viewYaw: -38, expression: dayangExpr,
      eyeline: {x: -0.55, y: eyeY}, handR: 'open',
      light: {fromX: -0.92, fromY: -0.38, rim: '#FFE2B0', intensity: 1.0},
    },
    {
      // OTS terbalik: pelamar foreground rendah, ¾ membelakangi kamera,
      // separuh bayang — kuasa visual milik Dayang yang berdiri terang.
      id: 'sangkuriang-4b', kind: 'sangkuriang', x: -0.72, z: 3.55, heightM: 1.7,
      pose: 'melamar', viewYaw: 126, expression: 'cinta',
      eyeline: {x: 0.6, y: -0.5}, handL: 'grip', handR: 'grip', sarung: true, blurPx: 1.1,
      light: {fromX: -0.7, fromY: -0.3, rim: '#E8C88F', intensity: 0.42},
    },
  ];
  const dPlace = place(SHOT_4B, {x: 0.45, z: 4.3, heightM: 1.58});
  const faces = [faceBox(dPlace, -1)];
  return (
    <ShotShell frame={frame} grade="pagiEmas" beatId="pertemuan" beatFrame={115 + frame}
      faces={faces} subtitleTop={1420}>
      <div style={{
        position: 'absolute', inset: 0,
        transform: `scale(${push})`, transformOrigin: '48% 47%',
      }}>
        <ClearingBackdrop frame={frame + 115} />
        <Svg>
          <SpringPool cx={972} cy={1272} rx={308} ry={78} frame={frame + 115}
            deep="#2E5A52" glint="#F7E3B0" seed={7} />
          <LightPool x={730} y={1180} rx={430} ry={170} color="#F2C078" intensity={0.42} />
          {/* separuh bayang di sisi pelamar (gradien, tanpa tepi keras) */}
          <defs>
            <linearGradient id="shadow4b" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1c2c34" stopOpacity={0.42} />
              <stop offset="72%" stopColor="#1c2c34" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#1c2c34" stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={-80} y={380} width={700} height={1640} fill="url(#shadow4b)"
            style={{mixBlendMode: 'multiply'}} />
        </Svg>
        <RegistryStage shot={SHOT_4B} env={env} figures={figures} frame={frame} />
        <Svg>
          {/* bunga liar kecil di antara keduanya — benda yang memikul adegan */}
          <WildFlower x={478} y={1016} scale={1.06} sway={Math.sin(t * 2.1) * 2.4} />
          <ContactAO x={478} y={1024} rx={44} ry={12} opacity={0.4} />
        </Svg>
        <DepthLayer z={-5} camera={{x: 0, y: 0, zoom: 1}} blurOverride={6}>
          <Svg>
            <FernForeground x={-60} y={1980} scale={1.25} color="#122118" sway={Math.sin(frame / 31) * 0.7} />
            <WildFlower x={960} y={1940} scale={1.6} sway={Math.sin(frame / 24 + 1) * 3} petal="#E8B8C8" />
          </Svg>
        </DepthLayer>
        <DustMotes frame={frame + 115} seed={15} />
        <ControlledBloom x={196} y={512} radius={170} color="#FFD98A" intensity={0.55} frame={frame} />
      </div>
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 4C — CU dua wajah: ironi dingin, micro-expression, tahan        */
/* ==================================================================== */
export const Shot4C: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  // Micro-expression Dayang: terkejut → ragu → sadar (≥2 perubahan).
  const dayangExpr = frame < 38
    ? lerpExpression('terkejut', 'ragu', ramp(frame, 4, 38))
    : lerpExpression('ragu', 'takut', ramp(frame, 40, 82) * 0.72);
  const eyeY = lerp(0.18, -0.38, ramp(frame, 52, 84)); // eyeline naik ke dahi → 5A
  const push = 1 + 0.045 * easeInOut(Math.min(frame, 55) / 55); // lalu TAHAN
  const hPx = 2400;
  const box = characterBox(hPx);
  const faces: BBox[] = [
    {x: 592, y: 452, width: 216, height: 338}, // Dayang kanan-atas, lebih tinggi+terang
    {x: 212, y: 592, width: 216, height: 338}, // Sangkuriang kiri-bawah, separuh bayang
  ];
  return (
    <ShotShell frame={frame} grade="tealOrange" beatId="pertemuan" beatFrame={177 + frame}
      faces={faces} subtitleTop={1470}>
      <div style={{
        position: 'absolute', inset: 0,
        transform: `scale(${push})`, transformOrigin: '50% 40%',
      }}>
        {/* bg clearing sore blur total: hangat mendingin jadi ironi */}
        <SkyPaint frame={frame + 177} seed={103}
          stops={[
            {offset: 0, color: '#5E7484'}, {offset: 0.4, color: '#C98A5E'},
            {offset: 0.66, color: '#D98A4E'}, {offset: 1, color: '#243E42'},
          ]}
          blobs={[
            {cx: 170, cy: 640, r: 460, color: '#F2C078', opacity: 0.65, blend: 'screen'},
            {cx: 950, cy: 420, r: 520, color: '#5E7484', opacity: 0.55, blend: 'screen'},
          ]}
          brushColors={['#D98A4E', '#5E7484', '#8a6a52', '#3E5A63']}
          cloudColor="rgba(242,200,160,0.4)" />
        <Svg>
          {Array.from({length: 26}, (_, i) => {
            const rand = seededRand(i * 131 + 7);
            return (
              <circle key={i} cx={rand() * W} cy={260 + rand() * 980}
                r={26 + rand() * 74} fill={i % 2 ? '#F2C078' : '#7fa393'}
                opacity={0.05 + rand() * 0.09} />
            );
          })}
        </Svg>
        <VolumetricFog y={1040} height={580} color="#8a7a72" opacity={0.1} frame={frame}
          seed={29} scatter={{x: 170, color: '#F2C078', radius: 420, intensity: 0.4}} />
        {/* Sangkuriang kiri-bawah (digambar dulu, sedikit lebih rendah+gelap) */}
        <div style={{position: 'absolute', left: 320 - box.centerX, top: 2992 - box.groundFromTop}}>
          <CharacterR4 kind="sangkuriang"
            pose={withIdle({
              ...presetPose('berdiri', 'sangkuriang'), lean: 5, headPitch: -8,
              armR: {pitch: 52, abd: 10, elbow: 42},
              armL: {pitch: 18, abd: 16, elbow: 36},
            }, t, 17)}
            viewYaw={36} heightPx={hPx} expression="cinta"
            eyeline={{x: 0.62, y: -0.12}} blink={blinkAt(t, 31)} sarung
            light={{fromX: -0.85, fromY: -0.3, rim: '#E8C88F', intensity: 0.5}} />
        </div>
        <Svg>
          <defs>
            <linearGradient id="shadow4c" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#243E42" stopOpacity={0.4} />
              <stop offset="75%" stopColor="#243E42" stopOpacity={0.26} />
              <stop offset="100%" stopColor="#243E42" stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={-60} y={-220} width={760} height={2240} fill="url(#shadow4c)"
            style={{mixBlendMode: 'multiply'}} />
        </Svg>
        {/* Dayang kanan-atas, lebih terang, rim emas di sanggul */}
        <div style={{position: 'absolute', left: 700 - box.centerX, top: 2852 - box.groundFromTop}}>
          <CharacterR4 kind="dayang"
            pose={withIdle({
              ...presetPose('berdiri', 'dayang'), lean: -2,
              headPitch: lerp(8, -2, ramp(frame, 52, 84)),
              armR: {pitch: -6, abd: 22, elbow: 48},
              armL: {pitch: 10, abd: 14, elbow: 34},
            }, t, 19)}
            viewYaw={-36} heightPx={hPx} expression={dayangExpr}
            eyeline={{x: -0.58, y: eyeY}} blink={blinkAt(t, 37)} handR="open"
            light={{fromX: -0.92, fromY: -0.36, rim: '#FFE2B0', intensity: 0.78}} />
        </div>
        {/* dingin senja masuk dari kanan */}
        <Svg>
          <defs>
            <linearGradient id="dusk4c" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5E7484" stopOpacity={0} />
              <stop offset="100%" stopColor="#5E7484" stopOpacity={0.3} />
            </linearGradient>
          </defs>
          <rect x={520} y={-40} width={640} height={2000} fill="url(#dusk4c)"
            style={{mixBlendMode: 'screen'}} />
        </Svg>
        <DustMotes frame={frame + 177} seed={16} count={44} />
        <ControlledBloom x={170} y={640} radius={180} color="#FFD98A" intensity={0.5} frame={frame} />
      </div>
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 5A — ECU mata Dayang → ECU luka dahi (mengikuti eyeline)        */
/* ==================================================================== */
export const Shot5A: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const rack = ramp(frame, 16, 38); // fokus mata → luka
  const panX = lerp(46, -46, rack);
  const sibak = ramp(frame, 22, 42); // jari menyibak tepi iket
  const pointUp = ramp(frame, 50, 63); // tangan terangkat menunjuk timur → match cut 5B
  const hPx = 2300;
  const box = characterBox(hPx);
  const faces: BBox[] = [
    {x: 196, y: 516, width: 308, height: 316}, // dahi/wajah Sangkuriang (objek diperiksa)
    {x: 706, y: 552, width: 248, height: 128}, // mata Dayang
  ];
  return (
    <ShotShell frame={frame} grade="tealOrange" beatId="syarat" beatFrame={frame}
      faces={faces} subtitleTop={1470}>
      <SkyPaint frame={frame + 300} seed={107}
        stops={[
          {offset: 0, color: '#46606e'}, {offset: 0.45, color: '#5E7484'},
          {offset: 0.72, color: '#8a6a52'}, {offset: 1, color: '#243E42'},
        ]}
        blobs={[
          {cx: 120, cy: 620, r: 480, color: '#E8A860', opacity: 0.6, blend: 'screen'},
          {cx: 960, cy: 380, r: 460, color: '#3E5A63', opacity: 0.55, blend: 'screen'},
        ]}
        brushColors={['#5E7484', '#3E5A63', '#8a6a52', '#2c4a52']}
        cloudColor="rgba(216,190,160,0.35)" />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${panX}px)`}}>
        {/* Sangkuriang fg kiri: objek yang diperiksa, fokus datang belakangan */}
        <div style={{
          position: 'absolute', left: 310 - box.centerX, top: 2816 - box.groundFromTop,
          filter: `blur(${lerp(5, 0, rack).toFixed(2)}px)`,
        }}>
          <CharacterR4 kind="sangkuriang"
            pose={withIdle(presetPose('berdiri', 'sangkuriang'), t, 23)}
            viewYaw={38} heightPx={hPx} expression="ragu"
            eyeline={{x: 0.72, y: -0.08}} blink={blinkAt(t, 41)} sarung
            light={{fromX: -0.95, fromY: -0.22, rim: '#FFD9A0', intensity: 0.85}} />
        </div>
        {/* iket tersibak + bekas luka identik 3B (raking light dari kiri) */}
        <Svg>
          <g transform={`translate(0 ${-30 * sibak}) rotate(${-4 * sibak} 350 540)`}>
            <path d="M188,548 Q350,478 520,538 L514,592 Q350,536 194,598 Z" fill="#7A4E2C" />
            <path d="M188,548 Q350,478 520,538 L518,560 Q350,502 190,570 Z" fill="#96683C" />
            {Array.from({length: 9}, (_, i) => (
              <path key={i} d={`M${216 + i * 36},${540 - Math.sin(i / 8 * Math.PI) * 24} l6,40`}
                stroke="#5A3A20" strokeWidth={5} opacity={0.7} />
            ))}
          </g>
          <g opacity={0.25 + 0.75 * sibak} transform="rotate(-16 352 618)">
            <path d="M316,618 Q352,606 390,620" stroke="#6F4028" strokeWidth={11}
              fill="none" strokeLinecap="round" />
            <path d="M318,616 Q352,605 388,618" stroke="#D9A583" strokeWidth={6.5}
              fill="none" strokeLinecap="round" />
            <path d="M330,610 l7,13 M352,606 l6,14 M374,610 l6,12" stroke="#B87A52"
              strokeWidth={3.4} strokeLinecap="round" />
          </g>
          <LightPool x={350} y={612} rx={230} ry={110} color="#F2C078" intensity={0.3} />
        </Svg>
        {/* Dayang kanan: ECU mata, catchlight, fokus pergi ke luka */}
        <div style={{
          position: 'absolute', left: 838 - box.centerX, top: 2760 - box.groundFromTop,
          filter: `blur(${lerp(0, 4.5, rack).toFixed(2)}px)`,
        }}>
          <CharacterR4 kind="dayang"
            pose={withIdle({
              ...presetPose('berdiri', 'dayang'), lean: 4, headPitch: -4,
              armR: {pitch: lerp(46, 88, pointUp), abd: lerp(18, 34, pointUp), elbow: lerp(40, 6, pointUp)},
              armL: {pitch: 12, abd: 14, elbow: 30},
            }, t, 29)}
            viewYaw={-44} heightPx={hPx}
            expression={lerpExpression('ragu', 'marah', ramp(frame, 30, 58) * 0.55)}
            eyeline={{x: -0.82, y: -0.16}} blink={blinkAt(t, 43)} handR={pointUp > 0.5 ? 'point' : 'open'}
            light={{fromX: -0.9, fromY: -0.3, rim: '#FFE2B0', intensity: 0.8}} />
        </div>
      </div>
      <GodRaysVol originX={40} originY={420} angleDeg={34} length={1150} spreadDeg={22}
        count={4} color="#FFE9B0" opacity={0.1} frame={frame} seed={19} dustCount={60} />
      <DustMotes frame={frame + 300} seed={18} count={40} />
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 5B — peta beranimasi: syarat sebesar geografi Citarum           */
/* ==================================================================== */
export const Shot5B: React.FC<{frame: number}> = ({frame}) => {
  const route = ramp(frame, 6, 50);
  const damGlow = ramp(frame, 42, 58);
  const fill = ramp(frame, 40, 63); // genangan danau terisi di cekungan
  const push = 1 + 0.055 * easeInOut(frame / 96);
  return (
    <ShotShell frame={frame} grade="netral" beatId="syarat" beatFrame={64 + frame}
      faces={[]} subtitleTop={1380}>
      <SkyPaint frame={frame + 400} seed={109}
        stops={[
          {offset: 0, color: '#101f16'}, {offset: 0.5, color: '#16281E'},
          {offset: 1, color: '#0c1710'},
        ]}
        blobs={[
          {cx: 540, cy: 780, r: 640, color: '#2C4634', opacity: 0.65, blend: 'screen'},
          {cx: 140, cy: 240, r: 360, color: '#C9A86A', opacity: 0.22, blend: 'screen'},
        ]}
        brushColors={['#16281E', '#1e3626', '#2C4634', '#12241a']} />
      <div style={{
        position: 'absolute', inset: 0,
        transform: `scale(${push})`, transformOrigin: '45% 52%',
      }}>
        {/* frame-dalam-frame kartu P-PETA */}
        <Svg>
          <rect x={74} y={292} width={932} height={1010} rx={26} fill="#1a2e20" />
          <rect x={74} y={292} width={932} height={1010} rx={26} fill="none"
            stroke="#C9A86A" strokeWidth={5} opacity={0.9} />
          <rect x={94} y={312} width={892} height={970} rx={18} fill="none"
            stroke="#C9A86A" strokeWidth={2} opacity={0.5} />
          {[[74, 292], [1006, 292], [74, 1302], [1006, 1302]].map(([cx, cy], i) => (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              <circle r={17} fill="#16281E" stroke="#C9A86A" strokeWidth={4} />
              <circle r={6} fill="#C9A86A" />
            </g>
          ))}
        </Svg>
        <Svg>
          <PetaJabarRelief x={110} y={330} width={860} height={920}
            routeProgress={route} showLabels highlightDam={damGlow > 0.4}
            frame={frame} seed={3} />
          {/* genangan danau mulai terisi warna biru-hijau di cekungan */}
          <ellipse cx={467} cy={800} rx={52 + fill * 108} ry={30 + fill * 58}
            fill="#4E7E8C" opacity={0.16 + fill * 0.42} />
          <ellipse cx={467} cy={800} rx={52 + fill * 108} ry={30 + fill * 58}
            fill="none" stroke="#9fc4cc" strokeWidth={3} opacity={fill * 0.75} />
          <BrushField x={330} y={716} w={300} h={180}
            colors={['#4E7E8C', '#6E9EAC', '#3E6E7E']} count={130} angleDeg={4}
            flow={18} lenMin={30} lenMax={92} widthMin={4} widthMax={9}
            opacity={fill * 0.5} seed={53} frame={frame} driftX={18} />
          {/* titik bendungan menyala emas */}
          <circle cx={467} cy={796} r={13 + damGlow * 9} fill="#F2C078" opacity={0.25 + damGlow * 0.75} />
          <circle cx={467} cy={796} r={6.5} fill="#FFF3D0" opacity={0.4 + damGlow * 0.6} />
        </Svg>
        <ControlledBloom x={467} y={796} radius={120} color="#F2C078"
          intensity={0.25 + damGlow * 0.55} frame={frame} />
      </div>
      <Svg>
        <BrushField x={-60} y={1330} w={1200} h={640}
          colors={['#16281E', '#1e3626', '#0c1710']} count={300} angleDeg={6}
          flow={26} lenMin={50} lenMax={150} widthMin={7} widthMax={18}
          opacity={0.4} seed={59} clump />
      </Svg>
      <DustMotes frame={frame + 400} seed={20} count={36} color="#E8DCC2" />
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 5C — lembah nyata, Dayang menunjuk timur, bayangan foreshadow   */
/* ==================================================================== */
const SHOT_5C = makeShot({
  hc: 2.2, yh: 560, f: 2050, focusZ: 7.9,
  keyLight: {azimuthDeg: -72, elevationDeg: 13}, // cahaya terakhir barat, bayangan panjang ke timur
});

export const Shot5C: React.FC<{frame: number}> = ({frame}) => {
  const pan = -72 * easeInOut(frame / 72); // pan mengikuti arah tunjuk ke timur
  const starsIn = ramp(frame, 34, 72);
  const nod = Math.sin(ramp(frame, 44, 66) * Math.PI) * 7; // anggukan menerima syarat
  const env: DepthObject[] = [
    {id: 'rumput-tebing-d', kind: 'vegetation', z: 7.9, x: 1.55, heightM: 0.4, widthM: 0.9,
      render: (p) => <NightGrass p={p} seed={61} />},
    {id: 'rumput-tebing-s', kind: 'vegetation', z: 10, x: -1.9, heightM: 0.38, widthM: 0.9,
      render: (p) => <NightGrass p={p} seed={63} />},
    {id: 'rumput-depan-5c', kind: 'vegetation', z: 5.4, x: -0.7, heightM: 0.5, widthM: 1.5,
      render: (p) => <NightGrass p={p} seed={65} />},
    {id: 'batu-tebing', kind: 'rock', z: 8.4, x: 2.2, heightM: 0.6, widthM: 1.0,
      render: (p) => <RiverRock x={p.xPx} y={p.yFootPx} w={p.widthPx} h={p.heightPx}
        base="#3d4a4a" lit="#6E7D7A" seed={67} />},
  ];
  const figures: FigureSpec[] = [
    {
      id: 'sangkuriang-5c', kind: 'sangkuriang', x: -1.5, z: 10, heightM: 1.7,
      pose: {...presetPose('berdiri', 'sangkuriang'), headPitch: 2 + nod, lean: 3},
      viewYaw: 40, expression: 'netral', eyeline: {x: 0.78, y: -0.06}, sarung: true,
      light: {fromX: -0.9, fromY: -0.25, rim: '#E8A860', intensity: 0.7},
    },
    {
      id: 'dayang-5c', kind: 'dayang', x: 1.05, z: 7.9, heightM: 1.58,
      pose: {
        ...presetPose('menunjuk', 'dayang'),
        armL: {pitch: 88, abd: 26, elbow: 4},
        armR: {pitch: -8, abd: 14, elbow: 16},
      }, viewYaw: 72,
      expression: lerpExpression('ragu', 'marah', 0.62),
      eyeline: {x: 0.85, y: -0.08}, handL: 'point',
      light: {fromX: -0.95, fromY: -0.22, rim: '#FFD9A0', intensity: 0.95},
      // bayangan memanjang searah tunjuk (timur) — foreshadowing
      longShadow: {throwX: 2.7, flatten: 0.15, opacity: 0.58},
    },
  ];
  const dPlace = place(SHOT_5C, {x: 1.05, z: 7.9, heightM: 1.58});
  const dFace = faceBox(dPlace, 1);
  const faces = [{...dFace, x: dFace.x - 72}]; // sesudah pan penuh
  return (
    <ShotShell frame={frame} grade="tealOrange" beatId="syarat" beatFrame={161 + frame}
      faces={faces} subtitleTop={1380}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${pan * 0.35}px)`}}>
        <SkyPaint frame={frame + 500} seed={111}
          stops={[
            {offset: 0, color: '#4E6E7E'}, {offset: 0.36, color: '#7d94a4'},
            {offset: 0.58, color: '#E0A05E'}, {offset: 0.78, color: '#E8912D'},
            {offset: 1, color: '#3E5F6E'},
          ]}
          blobs={[
            {cx: 90, cy: 760, r: 580, color: '#FFC078', opacity: 0.92, blend: 'screen'},
            {cx: 980, cy: 460, r: 480, color: '#6E8B96', opacity: 0.6, blend: 'screen'},
            {cx: 480, cy: 700, r: 560, color: '#E8A860', opacity: 0.4, blend: 'screen'},
          ]}
          brushColors={['#5E7484', '#D98A4E', '#8a7a72', '#3E5A63']}
          cloudColor="rgba(232,190,160,0.42)" />
        <Svg>
          <Stars frame={frame} seed={71} count={90} maxY={620} opacity={starsIn * 0.85} />
          <Moon x={892} y={468} r={54} opacity={0.55 + starsIn * 0.45} />
          <Ridge baseY={900} amp={430} seed={17} color="#46606e" opacity={0.8}
            brush={['#55707e', '#3E5A63', '#6E8B96']} peakX={940} />
          <Ridge baseY={1010} amp={340} seed={19} color="#2c4a4a" opacity={0.95}
            brush={['#3E5F55', '#243E42', '#55755f']} peakX={120} />
        </Svg>
        <VolumetricFog y={1010} height={300} color="#7d94a4" opacity={0.2} frame={frame}
          seed={37} scatter={{x: 120, color: '#E8A860', radius: 420, intensity: 0.5}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${pan}px)`}}>
        {/* lembah + sungai berkelok glint senja */}
        <Svg>
          <path d="M-160,1100 L1240,1040 L1240,1980 L-160,1980 Z" fill="#22382c" />
          <BrushField x={-120} y={1060} w={1340} h={920}
            colors={['#2c4634', '#33503a', '#1c3026', '#46624a']} count={340}
            angleDeg={8} flow={34} lenMin={50} lenMax={160} widthMin={7} widthMax={18}
            opacity={0.38} seed={73} clump />
          {/* sungai Citarum berkelok di dasar lembah, glint senja terakhir */}
          <path d="M700,1240 C620,1360 800,1440 680,1580 C580,1690 720,1800 640,1920 L610,1980
              L820,1980 C880,1840 740,1720 860,1580 C960,1460 840,1360 930,1270 L940,1240 Z"
            fill="#33505A" />
          <path d="M720,1256 C650,1366 812,1446 704,1572 C616,1678 736,1792 668,1920"
            stroke="#E8A860" strokeWidth={15} fill="none" opacity={0.85} strokeLinecap="round" />
          <path d="M780,1270 C730,1370 860,1450 770,1560" stroke="#F7E3B0" strokeWidth={7}
            fill="none" opacity={0.9} strokeLinecap="round" />
          {/* dataran tebing tempat tokoh berdiri + wajah tebing gelap */}
          <path d="M-160,1040 Q300,970 720,1000 Q1040,1022 1240,990 L1240,1220
              Q760,1150 240,1210 Q-60,1240 -160,1200 Z" fill="#46624a" />
          <path d="M-160,1200 Q240,1210 760,1150 Q1040,1120 1240,1220 L1240,1380
              Q700,1300 200,1360 Q-80,1390 -160,1360 Z" fill="#1e3026" />
          <BrushField x={-120} y={970} w={1340} h={280}
            colors={['#55755a', '#46624a', '#6E8B5A', '#33503a']} count={270}
            angleDeg={3} flow={28} lenMin={44} lenMax={140} widthMin={6} widthMax={16}
            opacity={0.42} seed={79} clump />
          <LightPool x={360} y={1090} rx={580} ry={150} color="#E8A860" intensity={0.46} />
        </Svg>
        <RegistryStage shot={SHOT_5C} env={env} figures={figures} frame={frame} />
        <DepthLayer z={-5} camera={{x: 0, y: 0, zoom: 1}} blurOverride={5}>
          <Svg>
            <FernForeground x={-40} y={1990} scale={1.3} color="#101f16" sway={Math.sin(frame / 32) * 0.7} />
            <FernForeground x={1140} y={2000} scale={1.2} flip color="#14241a" sway={Math.sin(frame / 35 + 2) * 0.7} />
          </Svg>
        </DepthLayer>
      </div>
      <ControlledBloom x={90} y={760} radius={185} color="#E8A860" intensity={0.6} frame={frame} />
      <ControlledBloom x={892 + pan * 0.35} y={468} radius={130} color="#D8E4E2"
        intensity={0.34 + starsIn * 0.2} frame={frame} />
      <DustMotes frame={frame + 500} seed={22} count={36} color="#F2C078" />
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 6A — malam kerja gaib: jin fg melintas menutup frame            */
/* ==================================================================== */
const SHOT_6A = makeShot({
  hc: 1.4, yh: 720, f: 2050, focusZ: 6.4,
  keyLight: {azimuthDeg: 48, elevationDeg: 26}, // obor kanan-depan
});
/** Bilah rumput gelap malam (ruang meter dari Placement). */
const NightGrass: React.FC<{p: Placement; seed?: number}> = ({p, seed = 1}) => {
  const rand = seededRand(seed * 167);
  const w = p.widthPx;
  const h = p.heightPx;
  const blades = Array.from({length: 44}, () => ({
    bx: (rand() - 0.5) * w, bh: h * (0.45 + rand() * 0.55),
    lean: (rand() - 0.5) * w * 0.16, bw: 3 + rand() * 4,
    c: ['#1E3A2A', '#2A4A34', '#16281e'][Math.floor(rand() * 3)],
  }));
  return (
    <g>
      <ellipse cx={p.xPx} cy={p.yFootPx + 3} rx={w * 0.52} ry={h * 0.09} fill="#0a1410" opacity={0.6} />
      {blades.map((b, i) => (
        <path key={i}
          d={`M${p.xPx + b.bx - b.bw} ${p.yFootPx} Q${p.xPx + b.bx + b.lean * 0.4} ${p.yFootPx - b.bh * 0.6} ${p.xPx + b.bx + b.lean} ${p.yFootPx - b.bh} Q${p.xPx + b.bx + b.bw} ${p.yFootPx - b.bh * 0.55} ${p.xPx + b.bx + b.bw} ${p.yFootPx} Z`}
          fill={b.c} opacity={0.95} />
      ))}
    </g>
  );
};

const NIGHT_ENV: EnvLight = {
  key: {azimuth: -0.6, elevation: 0.55, color: '#D8E4E2', intensity: 0.55},
  fill: {color: '#1E3A4A', intensity: 0.4},
  rim: {color: '#F0A24A', intensity: 0.8},
  wind: {dir: 1, strength: 0.25},
  ambient: 0.82,
};
const JIN_SHAPE_H: Record<JinVariant, number> = {1: 700, 2: 520, 3: 640, 4: 620, 5: 600};

/** Jin r3 sebagai objek registry ber-z (nested svg di titik kontak tanah). */
const jinObject = (
  id: string, variant: JinVariant, x: number, z: number, heightM: number,
  frame: number, opts: {flip?: boolean; blurPx?: number; seed?: number} = {},
): DepthObject => ({
  id, kind: 'figure', z, x, heightM, widthM: heightM * 0.42, blurPx: opts.blurPx,
  render: (p) => {
    const scale = p.heightPx / JIN_SHAPE_H[variant];
    return (
      <g transform={`translate(${p.xPx - 280 * scale} ${p.yFootPx - 380 * scale})`}>
        <Jin variant={variant} pose="angkut" height={p.heightPx} frame={frame} dissolve={0.14}
          flip={opts.flip} seed={opts.seed ?? 53}
          light={{keyDir: 1, rimColor: '#F0A24A', shadowColor: '#1E3A4A', wind: {dir: 1, strength: 0.3}}} />
      </g>
    );
  },
});

const NightSky: React.FC<{frame: number; moonX: number; moonY: number; seed?: number}> =
  ({frame, moonX, moonY, seed = 113}) => (
    <>
      <SkyPaint frame={frame} seed={seed}
        stops={[
          {offset: 0, color: '#10233a'}, {offset: 0.4, color: '#1a3a52'},
          {offset: 0.66, color: '#2A5064'}, {offset: 0.85, color: '#3E6E7E'},
          {offset: 1, color: '#2A4A52'},
        ]}
        blobs={[
          {cx: moonX, cy: moonY, r: 520, color: '#b8d4dc', opacity: 0.55, blend: 'screen'},
          {cx: 880, cy: 900, r: 580, color: '#E8912D', opacity: 0.44, blend: 'screen'},
          {cx: 180, cy: 980, r: 520, color: '#E8912D', opacity: 0.4, blend: 'screen'},
          {cx: 540, cy: 860, r: 700, color: '#6E9EAC', opacity: 0.44, blend: 'screen'},
        ]}
        brushColors={['#1a3a52', '#2A5064', '#3E6E7E', '#12283c', '#4E7E8C']} />
      <Svg>
        <Stars frame={frame} seed={83} count={210} maxY={860} />
        <Moon x={moonX} y={moonY} r={54} />
        <Ridge baseY={960} amp={420} seed={23} color="#16283C" opacity={0.9}
          brush={['#1E3A4A', '#12283c', '#2A4A52']} peakX={920} />
        <Ridge baseY={1030} amp={300} seed={29} color="#101f26" opacity={0.96}
          brush={['#1a3038', '#0d1a20', '#243E42']} peakX={140} />
      </Svg>
    </>
  );

export const Shot6A: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const track = 26 * easeInOut(frame / 94); // track tipis mengikuti pengangkut fg
  const leadBlend = 0.5 + 0.5 * Math.sin(t * 2.4); // lengan mengomando bergantian
  const leadBase = presetPose('memimpin', 'sangkuriang');
  const leadA: Pose = {
    ...leadBase,
    legL: {pitch: 6, abd: 4, knee: 7}, legR: {pitch: -6, abd: 4, knee: 5},
  };
  const leadB: Pose = {
    ...leadA, twist: -10, headYaw: -14,
    armL: {pitch: 152, abd: 26, elbow: 18},
    armR: {pitch: -12, abd: 24, elbow: 28},
  };
  const fgJinX = lerp(-2.7, 2.9, easeInOut(frame / 94)); // melintas menutup frame
  const env: DepthObject[] = [
    jinObject('jin-fg-6a', 1, fgJinX, 5.4, 2.05, frame, {blurPx: 2.6, seed: 53}),
    jinObject('jin-bg-6a', 3, lerp(1.6, 0.35, frame / 94), 8.6, 1.95, frame, {flip: true, seed: 59}),
    jinObject('jin-kiri-6a', 5, lerp(-2.1, -0.95, frame / 94), 7.8, 1.85, frame, {seed: 61}),
    jinObject('jin-jauh-6a', 2, lerp(2.7, 1.8, frame / 94), 9.4, 1.6, frame, {flip: true, seed: 67}),
    jinObject('jin-kanan-6a', 4, lerp(2.25, 3.3, frame / 94), 7.1, 1.9, frame, {seed: 71}),
    {id: 'rumput-6a', kind: 'vegetation', z: 6.4, x: -1.25, heightM: 0.42, widthM: 0.9,
      render: (p) => <NightGrass p={p} seed={83} />},
    {id: 'rumput-depan-6a', kind: 'vegetation', z: 4.7, x: 0.75, heightM: 0.5, widthM: 1.5,
      render: (p) => <NightGrass p={p} seed={89} />},
    {id: 'batu-6a', kind: 'rock', z: 7.4, x: -2.4, heightM: 0.62, widthM: 1.0,
      render: (p, ctx) => <RockM p={p} ctx={ctx} seed={97} />},
    {id: 'tumpuk-papan-6a', kind: 'prop', z: 8.1, x: -2.35, heightM: 0.55, widthM: 1.5,
      render: (p) => (
        <g>
          <Timber x={p.xPx} y={p.yFootPx - p.heightPx * 0.24} len={p.widthPx} thick={p.heightPx * 0.4} angle={-2} seed={5} />
          <Timber x={p.xPx + 8} y={p.yFootPx - p.heightPx * 0.66} len={p.widthPx * 0.92} thick={p.heightPx * 0.38} angle={1.6} seed={7} />
        </g>
      )},
  ];
  const figures: FigureSpec[] = [
    {
      id: 'sangkuriang-6a', kind: 'sangkuriang', x: -0.62, z: 6.4, heightM: 1.7,
      pose: lerpPose(leadA, leadB, leadBlend), viewYaw: 34,
      expression: lerpExpression('netral', 'marah', 0.42),
      eyeline: {x: Math.sin(t * 1.7) * 0.75, y: -0.04},
      handL: 'open', handR: 'open', sleeveRolled: true, liftPx: -18,
      light: {fromX: 0.88, fromY: -0.3, rim: '#F0A24A', intensity: 0.95},
    },
  ];
  const sPlace = place(SHOT_6A, {x: -0.62, z: 6.4, heightM: 1.7});
  const sFace = faceBox(sPlace, 1);
  const faces = [{...sFace, x: sFace.x + 26}];
  return (
    <ShotShell frame={frame} grade={NIGHT_GRADE} beatId="pembangunan" beatFrame={frame}
      faces={faces} subtitleTop={1400}>
      <NightSky frame={frame + 600} moonX={252} moonY={332} />
      <VolumetricFog y={990} height={280} color="#5E7D8A" opacity={0.17} frame={frame}
        seed={43} scatter={{x: 900, color: '#E8912D', radius: 460, intensity: 0.55}} />
      <GroundPaint horizonY={940} seed={101}
        stops={[
          {offset: 0, color: '#3E5240'}, {offset: 0.4, color: '#2c4034'},
          {offset: 0.78, color: '#1c2c26'}, {offset: 1, color: '#101c1a'},
        ]}
        brush={['#55755a', '#3A5240', '#6E5638', '#24382c', '#8A6F4A']} />
      <div style={{
        position: 'absolute', inset: 0,
        transform: `translate(${track}px, ${-12 * easeInOut(frame / 94)}px)`,
      }}>
        <Svg>
          {/* lambung setengah jadi di belakang + perancah */}
          <PerahuRaksasa x={612} y={1052} scale={1.08} progress={0.48} frame={frame}
            seed={11} light={NIGHT_ENV} contactShadow={false} />
          {[300, 470, 640, 810].map((x, i) => (
            <g key={i} stroke="#33241A" strokeWidth={13} strokeLinecap="round">
              <line x1={x} y1={1130} x2={x + (i % 2 ? 26 : -20)} y2={820} />
              <line x1={x - 70} y1={960} x2={x + 84} y2={940} strokeWidth={9} />
            </g>
          ))}
          {/* genangan cahaya obor BESAR: area terang = kontras malam ≥45 */}
          <LightPool x={540} y={1270} rx={700} ry={260} color="#E8912D" intensity={0.76} flickerSeed={7} frame={frame} />
          <LightPool x={190} y={1210} rx={400} ry={180} color="#F0A24A" intensity={0.66} flickerSeed={11} frame={frame} />
          <LightPool x={925} y={1170} rx={420} ry={185} color="#F0A24A" intensity={0.66} flickerSeed={13} frame={frame} />
          <Torch x={190} y={1264} frame={frame} seed={7} scale={1.12} />
          <Torch x={925} y={1216} frame={frame} seed={13} scale={0.98} />
        </Svg>
        <RegistryStage shot={SHOT_6A} env={env} figures={figures} frame={frame} />
        <DepthLayer z={-5} camera={{x: 0, y: 0, zoom: 1}} blurOverride={6}>
          <Svg>
            <FernForeground x={-70} y={2000} scale={1.35} color="#060d0a" sway={Math.sin(frame / 33) * 0.6} />
            <FernForeground x={1160} y={2010} scale={1.25} flip color="#08120d" sway={Math.sin(frame / 36 + 1) * 0.6} />
          </Svg>
        </DepthLayer>
      </div>
      {/* air danau fg bawah + glint bulan/obor (zona subtitle tetap gelap terbaca) */}
      <Svg>
        <rect x={-80} y={1580} width={1240} height={420} fill="#16303E" />
        <BrushField x={-60} y={1570} w={1200} h={380}
          colors={['#1E4256', '#2A5064', '#3E6E7E', '#16303E']} count={330} angleDeg={0}
          flow={14} lenMin={44} lenMax={140} widthMin={4} widthMax={10}
          opacity={0.5} seed={103} frame={frame} driftX={30} />
        {Array.from({length: 30}, (_, i) => {
          const rand = seededRand(i * 149 + 3);
          const gx = 150 + rand() * 220;
          const gy = 1610 + rand() * 280;
          return (
            <line key={i} x1={gx - 26 - rand() * 40} y1={gy} x2={gx + 26 + rand() * 40} y2={gy}
              stroke="#D8E4E2" strokeWidth={3} strokeLinecap="round"
              opacity={0.18 + 0.4 * Math.abs(Math.sin(frame / 10 + i))} />
          );
        })}
        {Array.from({length: 22}, (_, i) => {
          const rand = seededRand(i * 151 + 9);
          const gx = 760 + rand() * 300;
          const gy = 1600 + rand() * 260;
          return (
            <line key={i} x1={gx - 20 - rand() * 34} y1={gy} x2={gx + 20 + rand() * 34} y2={gy}
              stroke="#F0A24A" strokeWidth={3} strokeLinecap="round"
              opacity={0.16 + 0.38 * Math.abs(Math.sin(frame / 9 + i * 1.7))} />
          );
        })}
      </Svg>
      <Fireflies frame={frame} seed={7} count={36} yMin={760} yMax={1460} />
      <ControlledBloom x={190 + track} y={1028} radius={185} color="#FFB35C" intensity={0.78} frame={frame} flickerSeed={7} />
      <ControlledBloom x={925 + track} y={1008} radius={175} color="#FFB35C" intensity={0.78} frame={frame} flickerSeed={13} />
      <ControlledBloom x={252} y={332} radius={140} color="#D8E4E2" intensity={0.32} frame={frame} />
    </ShotShell>
  );
};

/* ==================================================================== */
/* SHOT 6B — perahu hampir selesai: dolly-out reveal + tahan 0,5 dtk    */
/* ==================================================================== */
const SHOT_6B = makeShot({
  hc: 4.5, yh: 500, f: 1210, focusZ: 11,
  keyLight: {azimuthDeg: -38, elevationDeg: 34}, // bulan perak kiri-atas
});

export const Shot6B: React.FC<{frame: number}> = ({frame}) => {
  const dolly = 1.09 - 0.09 * easeInOut(Math.min(frame, 97) / 97); // berhenti f97, tahan 0,5dtk
  const moonT = easeInOut(frame / 112);
  const moonX = lerp(768, 428, moonT); // bulan berlari ke barat (waktu dipercepat)
  const moonY = lerp(352, 438, moonT);
  const waterTop = lerp(1214, 1180, easeInOut(frame / 112)); // garis air naik ±2% lambung
  const lookEast = ramp(frame, 68, 94); // menoleh memeriksa ufuk timur — masih gelap
  const env: DepthObject[] = [
    jinObject('jin-lambung-6b', 3, 0.72, 11.6, 1.95, frame, {flip: true, seed: 73}),
    jinObject('jin-papan-6b', 5, -2.25, 12.4, 1.85, frame, {seed: 79}),
    jinObject('jin-bendungan-6b', 2, 2.65, 14, 1.6, frame, {flip: true, seed: 83}),
    {id: 'gelondongan-6b', kind: 'prop', z: 9.5, x: 2.6, heightM: 0.7, widthM: 2.4,
      render: (p) => (
        <g>
          <Timber x={p.xPx} y={p.yFootPx - p.heightPx * 0.3} len={p.widthPx} thick={p.heightPx * 0.52} angle={3} seed={11} />
          <Timber x={p.xPx - 10} y={p.yFootPx - p.heightPx * 0.78} len={p.widthPx * 0.9} thick={p.heightPx * 0.48} angle={-2} seed={13} />
        </g>
      )},
  ];
  const figures: FigureSpec[] = [
    {
      id: 'sangkuriang-6b', kind: 'sangkuriang', x: -0.9, z: 11, heightM: 1.7,
      pose: {
        ...presetPose('memimpin', 'sangkuriang'),
        headYaw: lerp(10, 34, lookEast),
        armR: {pitch: lerp(150, 84, lookEast), abd: 30, elbow: 10},
      },
      viewYaw: lerp(34, 76, lookEast),
      expression: lerpExpression('marah', 'senang', lookEast * 0.55), // lega sesaat
      eyeline: {x: lerp(0.5, 0.92, lookEast), y: -0.1},
      handR: 'point', sleeveRolled: true, liftPx: 6, shadow: false,
      light: {fromX: -0.7, fromY: -0.55, rim: '#D8E4E2', intensity: 0.85},
    },
  ];
  const faces: BBox[] = [{x: 408, y: 648, width: 58, height: 52}];
  return (
    <ShotShell frame={frame} grade={NIGHT_GRADE} beatId="pembangunan" beatFrame={95 + frame}
      faces={faces} subtitleTop={1390}>
      <div style={{
        position: 'absolute', inset: 0,
        transform: `scale(${dolly})`, transformOrigin: '50% 46%',
      }}>
        <NightSky frame={frame + 700} moonX={moonX} moonY={moonY} seed={127} />
        <VolumetricFog y={1020} height={300} color="#5E7D8A" opacity={0.18} frame={frame}
          seed={47} scatter={{x: moonX, color: '#D8E4E2', radius: 480, intensity: 0.45}} />
        <Svg>
          {/* tepi danau + bendungan kanan-belakang */}
          <path d="M-160,1120 Q400,1040 1240,1090 L1240,1260 L-160,1260 Z" fill="#16241e" />
          <BrushField x={-120} y={1050} w={1340} h={240}
            colors={['#24382c', '#1c2c26', '#33503a']} count={300} angleDeg={4}
            flow={26} lenMin={44} lenMax={140} widthMin={6} widthMax={15}
            opacity={0.4} seed={107} clump />
          {/* lambung diagonal hampir jadi, satu sisi belum rampung */}
          <g transform="rotate(-4 520 1000)">
            <PerahuRaksasa x={520} y={1146} scale={1.16} progress={0.86} frame={frame}
              seed={17} light={NIGHT_ENV} contactShadow={false} />
          </g>
          {[250, 430, 610, 790].map((x, i) => (
            <line key={i} x1={x} y1={1160} x2={x + (i % 2 ? 22 : -16)} y2={880}
              stroke="#2c2015" strokeWidth={12} strokeLinecap="round" />
          ))}
          <Torch x={306} y={952} frame={frame} seed={17} scale={0.82} />
          <Torch x={762} y={986} frame={frame} seed={19} scale={0.74} />
          <LightPool x={520} y={1090} rx={660} ry={240} color="#E8912D" intensity={0.7} flickerSeed={17} frame={frame} />
        </Svg>
        <RegistryStage shot={SHOT_6B} env={env} figures={figures} frame={frame} />
        {/* air danau fg: permukaan naik + glint bulan/obor + riak garis air */}
        <Svg>
          <rect x={-160} y={waterTop} width={1400} height={H - waterTop + 120} fill="#16303E" />
          <MeshGradient x={-160} y={waterTop} w={1400} h={H - waterTop + 120}
            stops={[
              {offset: 0, color: '#2A5064'}, {offset: 0.35, color: '#1E4256'},
              {offset: 1, color: '#122834'},
            ]} seed={109} />
          <BrushField x={-120} y={waterTop - 6} w={1320} h={H - waterTop + 80}
            colors={['#2A5064', '#3E6E7E', '#1E4256', '#4E7E8C']} count={460}
            angleDeg={0} flow={14} lenMin={50} lenMax={170} widthMin={4} widthMax={11}
            opacity={0.52} seed={113} frame={frame} driftX={34} />
          {/* kolom glint bulan mengikuti posisi bulan */}
          {Array.from({length: 42}, (_, i) => {
            const rand = seededRand(i * 157 + 5);
            const gy = waterTop + 26 + rand() * (H - waterTop - 60);
            const spread = 60 + (gy - waterTop) * 0.34;
            const gx = moonX + (rand() - 0.5) * spread * 2;
            return (
              <line key={i} x1={gx - 24 - rand() * 52} y1={gy} x2={gx + 24 + rand() * 52} y2={gy}
                stroke="#E4EEEA" strokeWidth={3.4} strokeLinecap="round"
                opacity={0.2 + 0.46 * Math.abs(Math.sin(frame / 9 + i * 1.3))} />
            );
          })}
          {Array.from({length: 26}, (_, i) => {
            const rand = seededRand(i * 163 + 11);
            const gx = 240 + rand() * 620;
            const gy = waterTop + 20 + rand() * 420;
            return (
              <line key={i} x1={gx - 18 - rand() * 36} y1={gy} x2={gx + 18 + rand() * 36} y2={gy}
                stroke="#F0A24A" strokeWidth={3} strokeLinecap="round"
                opacity={0.16 + 0.4 * Math.abs(Math.sin(frame / 8 + i * 1.9))} />
            );
          })}
          {/* riak di garis air lambung (grounding air E3) */}
          {[0, 1, 2].map((i) => {
            const tt = ((frame / FPS) * 0.3 + i / 3) % 1;
            return (
              <ellipse key={i} cx={520} cy={waterTop + 14} rx={330 + tt * 190} ry={20 + tt * 26}
                fill="none" stroke="#9fc4cc" strokeWidth={2.6} opacity={0.5 * (1 - tt)} />
            );
          })}
          <LightPool x={520} y={waterTop + 90} rx={620} ry={180} color="#E8912D"
            intensity={0.52} flickerSeed={17} frame={frame} />
          {/* kolom pantulan bulan di air (area terang besar = kontras) */}
          <LightPool x={moonX} y={waterTop + 330} rx={230} ry={330} color="#B8D4DC"
            intensity={0.4} />
        </Svg>
        <Fireflies frame={frame} seed={11} count={28} yMin={820} yMax={1180} />
        <ControlledBloom x={moonX} y={moonY} radius={160} color="#D8E4E2" intensity={0.55} frame={frame} />
        <ControlledBloom x={306} y={792} radius={140} color="#FFB35C" intensity={0.7} frame={frame} flickerSeed={17} />
        <ControlledBloom x={762} y={842} radius={128} color="#FFB35C" intensity={0.68} frame={frame} flickerSeed={19} />
      </div>
    </ShotShell>
  );
};

/* ==================================================================== */
/* Wrapper beat (timing ronde 3 tidak berubah) + bbox gate safe zone    */
/* ==================================================================== */
export const SHOT_RANGES_B = {
  pertemuan: {duration: 267, shots: [['4A', 0, 114], ['4B', 115, 176], ['4C', 177, 266]]},
  syarat: {duration: 234, shots: [['5A', 0, 63], ['5B', 64, 160], ['5C', 161, 233]]},
  pembangunan: {duration: 208, shots: [['6A', 0, 94], ['6B', 95, 207]]},
} as const;

export const BeatPertemuanR4: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 115) return <Shot4A frame={frame} />;
  if (frame < 177) return <Shot4B frame={frame - 115} />;
  return <Shot4C frame={frame - 177} />;
};

export const BeatSyaratR4: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 64) return <Shot5A frame={frame} />;
  if (frame < 161) return <Shot5B frame={frame - 64} />;
  return <Shot5C frame={frame - 161} />;
};

export const BeatPembangunanR4: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 95) return <Shot6A frame={frame} />;
  return <Shot6B frame={frame - 95} />;
};

/**
 * Bbox elemen kritis per shot untuk gate safezone
 * (shared/produksi/r4-gate-safezone.py). Subtitle = frasa terpanjang shot;
 * wajah/mata/label dari komposisi final (sesudah pan/push penuh).
 */
export const SAFE_BBOXES_B: Array<{shot: string; elements: SafeElement[]}> = (() => {
  const sub = (text: string, faces: BBox[], top: number): SafeElement => ({
    kind: 'subtitle', label: text, lines: text.length > 36 ? 2 : 1,
    bbox: subtitleBoxFor(text, faces, top),
  });
  const face = (label: string, bbox: BBox): SafeElement => ({kind: 'face', label, bbox});
  const f4a = [
    faceBox(place(SHOT_4A, {x: -1.05, z: 6.4, heightM: 1.7}), 1),
    faceBox(place(SHOT_4A, {x: 1.15, z: 7.6, heightM: 1.58}), -1),
  ];
  const f4b = [faceBox(place(SHOT_4B, {x: 0.45, z: 4.3, heightM: 1.58}), -1)];
  const f4c: BBox[] = [
    {x: 592, y: 452, width: 216, height: 338},
    {x: 212, y: 592, width: 216, height: 338},
  ];
  const f5a: BBox[] = [
    {x: 196, y: 516, width: 308, height: 316},
    {x: 706, y: 552, width: 248, height: 128},
  ];
  const d5c = faceBox(place(SHOT_5C, {x: 1.05, z: 7.9, heightM: 1.58}), 1);
  const f5c = [{...d5c, x: d5c.x - 72}];
  const s6a = faceBox(place(SHOT_6A, {x: -0.62, z: 6.4, heightM: 1.7}), 1);
  const f6a = [{...s6a, x: s6a.x + 26}];
  const f6b: BBox[] = [{x: 408, y: 648, width: 58, height: 52}];
  return [
    {shot: '4A', elements: [
      face('Sangkuriang', f4a[0]), face('Dayang Sumbi', f4a[1]),
      sub('bertemu Dayang Sumbi yang masih muda,', f4a, 1360),
    ]},
    {shot: '4B', elements: [
      face('Dayang Sumbi', f4b[0]),
      sub('lalu jatuh cinta dan melamarnya.', f4b, 1420),
    ]},
    {shot: '4C', elements: [
      face('Dayang Sumbi', f4c[0]), face('Sangkuriang', f4c[1]),
      {kind: 'eyes', label: 'Dayang Sumbi', bbox: {x: 620, y: 560, width: 160, height: 64}},
      sub('itu ibunya sendiri.', f4c, 1470),
    ]},
    {shot: '5A', elements: [
      face('Sangkuriang (dahi/luka)', f5a[0]),
      {kind: 'eyes', label: 'Dayang Sumbi', bbox: f5a[1]},
      sub('Dayang Sumbi mengenali bekas luka itu.', f5a, 1470),
    ]},
    {shot: '5B', elements: [
      {kind: 'map_label', label: 'Sungai Citarum', bbox: {x: 320, y: 920, width: 300, height: 56}},
      {kind: 'map_label', label: 'Gunung Tangkuban Parahu', bbox: {x: 575, y: 735, width: 270, height: 80}},
      sub('bendung Sungai Citarum jadi danau,', [], 1380),
    ]},
    {shot: '5C', elements: [
      face('Dayang Sumbi', f5c[0]),
      sub('dan buat perahu raksasa, sebelum fajar.', f5c, 1380),
    ]},
    {shot: '6A', elements: [
      face('Sangkuriang', f6a[0]),
      sub('Malam itu, Sangkuriang dibantu makhluk-makhluk halus.', f6a, 1400),
    ]},
    {shot: '6B', elements: [
      face('Sangkuriang', f6b[0]),
      sub('danau pun mulai terisi.', f6b, 1390),
    ]},
  ];
})();
