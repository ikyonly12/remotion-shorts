import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeShot, place, validateScene, type Placement, type ShotCamera} from './ground';
import {DepthStage, type DepthObject} from './ground/DepthStage';
import {GrassTuftM, ShrubM} from './ground/shapes';
import {
  CharacterR4, characterBox, presetPose, withIdle, blinkAt, lerpExpression,
  type CharacterProps,
} from './character';
import {
  BrushField, ControlledBloom, DepthLayer, GodRaysVol, LightPool, MeshGradient,
  NormalLit, Painterly, PostStack, ShadowPass, VolumetricFog, cameraAt,
  type GradePreset,
} from './pipeline';
import {Jin, Tumang} from '../r3/character';
import {
  Tree, BambooClump, TreeFern, Shrub, GrassTuft, PandanLeaf, RidgeLayer, Rock,
  RockCluster, GroundBand, DirtPath, PondokJolopong, GedoganLoom, Jemuran,
  WadahSet, FirewoodStack, PagarBambu, PerahuRaksasa, Scaffold, Bendungan,
  Gelondongan, PapanStack, WaterSurface, PetaJabarRelief,
  type ShotLight as EnvLight,
} from '../r3/env';
import {Fireflies, FallingLeaves, Pollen, Embers, BackgroundBirds} from '../r3/fx';
import {beatById, cuesFor} from '../timing';
import {useLoadFonts} from '../fonts';

/**
 * SCENE-A RONDE 4 — shot 1A–3C portrait 1080×1920 (PROMPT-RONDE4 A,C,D,E,F,G,I).
 * Sistem: karakter r4 (siluet SDF menyatu), grounding registry z DepthStage +
 * place() (h_c/y_h/ppm shotlist), pipeline (BrushField/MeshGradient tekstur,
 * NormalLit, kabut antar-layer, PostStack grade per adegan; subtitle DI LUAR
 * PostStack), safe zone universal x90–990 y260–1660 (bbox di
 * shared/produksi/r4-safezone-scene-a.json). Env r3 yang masih bagus dipakai
 * ulang (perahu, peta, pondok, pohon); jin/Tumang dari creatures r3 (r4
 * character hanya dayang/sangkuriang/anak). ≤3 tokoh penuh/frame.
 * Beat ekspor: BeatHookR4 (169f), BeatDayangR4 (177f), BeatMerantauR4 (241f).
 */

const W = 1080;
const H = 1920;
if (W >= H) throw new Error('FORMAT RONDE 4: kanvas wajib portrait 1080x1920');
const SERIF = "'EB Garamond', Georgia, serif";
const DISPLAY = "'Playfair Display', Georgia, serif";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const seg = (f: number, a: number, b: number) => ease(clamp01((f - a) / (b - a)));

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
    style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

const envLight = (
  azimuth: number, elevation: number, color: string, ambient: number,
  rim = '#F7E3B0', windDir: -1 | 1 = 1, wind = 0.35,
): EnvLight => ({
  key: {azimuth, elevation, color, intensity: 1},
  fill: {color: '#33473E', intensity: 0.42},
  rim: {color: rim, intensity: 0.85},
  practicals: [],
  wind: {dir: windDir, strength: wind},
  ambient,
});

const Stars: React.FC<{seed?: number; count?: number; maxY?: number; frame: number}> = ({
  seed = 7, count = 150, maxY = 860, frame,
}) => (
  <g>
    {Array.from({length: count}, (_, i) => {
      const x = ((i * 173 + seed * 61) % 1240) - 80;
      const y = ((i * 97 + seed * 37) % maxY) - 30;
      const tw = 0.65 + 0.35 * Math.sin(frame / 7 + i * 1.7);
      return (
        <circle key={i} cx={x} cy={y} r={1.2 + (i % 3) * 1.0} fill="#EEF2E4"
          opacity={(0.3 + (i % 5) * 0.15) * tw} />
      );
    })}
  </g>
);

/** Bulan besar terang (area terang malam = kontras ≥45 tanpa bloom keruh). */
const Moon: React.FC<{x: number; y: number; r?: number; frame: number}> = ({x, y, r = 92, frame}) => (
  <>
    <Svg>
      <circle cx={x} cy={y} r={r * 1.9} fill="#B9CFC9" opacity={0.16} />
      <circle cx={x} cy={y} r={r * 1.35} fill="#D8E4DC" opacity={0.2} />
      <circle cx={x} cy={y} r={r} fill="#F4F2DF" />
      <circle cx={x - r * 0.34} cy={y - r * 0.26} r={r * 0.2} fill="#D9DCC4" opacity={0.85} />
      <circle cx={x + r * 0.36} cy={y + r * 0.34} r={r * 0.15} fill="#D9DCC4" opacity={0.75} />
      <circle cx={x + r * 0.12} cy={y - r * 0.52} r={r * 0.11} fill="#D9DCC4" opacity={0.6} />
      <circle cx={x - r * 0.1} cy={y + r * 0.55} r={r * 0.13} fill="#D9DCC4" opacity={0.55} />
    </Svg>
    <ControlledBloom x={x} y={y} radius={185} color="#E4EBD8" intensity={0.5} frame={frame} />
  </>
);

const SunDisc: React.FC<{x: number; y: number; r?: number; frame: number; color?: string}> = ({
  x, y, r = 48, frame, color = '#FFF0C0',
}) => (
  <>
    <Svg>
      <circle cx={x} cy={y} r={r * 2.6} fill="#F2C078" opacity={0.22} />
      <circle cx={x} cy={y} r={r * 1.6} fill="#F7D9A0" opacity={0.3} />
      <circle cx={x} cy={y} r={r} fill={color} />
    </Svg>
    <ControlledBloom x={x} y={y} radius={180} color="#F2C078" intensity={0.55} frame={frame} />
  </>
);

/** Obor tanah: tiang bambu + api flicker (inti terang kecil, glow terkendali). */
const Torch: React.FC<{x: number; groundY: number; h?: number; frame: number; seed?: number}> = ({
  x, groundY, h = 230, frame, seed = 11,
}) => {
  const fl = Math.sin(frame / 3.1 + seed) * 0.5 + Math.sin(frame / 1.7 + seed * 2) * 0.5;
  const topY = groundY - h;
  return (
    <g>
      <ellipse cx={x} cy={groundY + 5} rx={36} ry={9} fill="#0A0E12" opacity={0.7} />
      <path d={`M${x - 9},${groundY} L${x - 4},${topY + 30} L${x + 6},${topY + 30} L${x + 10},${groundY} Z`} fill="#33241A" />
      <path d={`M${x - 15},${topY + 34} L${x + 16},${topY + 34} L${x + 10},${topY + 8} L${x - 10},${topY + 8} Z`} fill="#241812" />
      <g transform={`translate(${fl * 3} 0) scale(1 ${0.95 + fl * 0.06})`}
        style={{transformOrigin: `${x}px ${topY + 12}px`}}>
        <path d={`M${x},${topY - 74} Q${x + 27},${topY - 20} ${x + 15},${topY + 12} Q${x},${topY + 26} ${x - 15},${topY + 12} Q${x - 25},${topY - 22} ${x},${topY - 74} Z`}
          fill="#E8912D" />
        <path d={`M${x},${topY - 44} Q${x + 15},${topY - 12} ${x + 8},${topY + 12} Q${x},${topY + 19} ${x - 8},${topY + 12} Q${x - 14},${topY - 14} ${x},${topY - 44} Z`}
          fill="#FFD98A" />
        <ellipse cx={x} cy={topY + 4} rx={6} ry={11} fill="#FFF6DC" />
      </g>
    </g>
  );
};

/* ---------- penempatan tokoh lewat place() ---------- */

type CharAtProps = Omit<CharacterProps, 'heightPx' | 'style'> & {p: Placement};

/** Karakter r4: garis tanah persis di p.yFootPx, pusat di p.xPx. */
const CharAt: React.FC<CharAtProps> = ({p, ...rest}) => {
  const box = characterBox(p.heightPx);
  return (
    <g transform={`translate(${p.xPx - box.centerX} ${p.yFootPx - box.groundFromTop})`}>
      <CharacterR4 {...rest} heightPx={p.heightPx} />
    </g>
  );
};

const JIN_H: Record<number, number> = {1: 700, 2: 520, 3: 640, 4: 620, 5: 600};
const JinAt: React.FC<{
  p: Placement; variant: 1 | 2 | 3 | 4 | 5; frame: number; flip?: boolean;
  pose?: 'angkut' | 'jalan' | 'berdiri' | 'buyat'; seed?: number;
}> = ({p, variant, frame, flip, pose = 'angkut', seed = 31}) => {
  const s = p.heightPx / JIN_H[variant];
  return (
    <g transform={`translate(${p.xPx - 310 * s} ${p.yFootPx - 790 * s})`}>
      <Jin variant={variant} pose={pose} flip={flip} height={p.heightPx} frame={frame}
        seed={seed} groundShadow={false}
        light={{keyDir: -1, keyColor: '#E8912D', rimColor: '#F0A24A', shadowColor: '#1E3A4A', shadowStrength: 0.5, wind: {dir: 1, strength: 0.3}}} />
    </g>
  );
};

const TumangAt: React.FC<{p: Placement; frame: number; flip?: boolean}> = ({p, frame, flip}) => {
  const s = p.heightPx / 340;
  return (
    <g transform={`translate(${p.xPx - 280 * s} ${p.yFootPx - 380 * s})`}>
      <Tumang pose="duduk" flip={flip} height={p.heightPx} frame={frame} seed={13}
        groundShadow={false}
        light={{keyDir: -1, keyColor: '#F2D98C', rimColor: '#F7E3B0', shadowColor: '#2F4F3A', shadowStrength: 0.34, wind: {dir: 1, strength: 0.4}}} />
    </g>
  );
};

const figObj = (
  id: string, z: number, x: number, heightM: number, widthM: number,
  render: (p: Placement) => React.ReactNode, shadow = true,
): DepthObject => ({id, kind: 'figure', z, x, heightM, widthM, shadow, render: (p) => render(p)});

const vegObj = (
  id: string, z: number, x: number, heightM: number, widthM: number, seed: number,
  color = '#3E5A3A', dark = '#24382A',
): DepthObject => ({
  id, kind: 'vegetation', z, x, heightM, widthM,
  render: (p, ctx) => <GrassTuftM p={p} ctx={ctx} seed={seed} color={color} dark={dark} />,
});

const checkScene = (label: string, objects: DepthObject[]) => {
  const v = validateScene(objects);
  if (v.length) console.warn(`[R4 SCENE-A ${label}] validateScene:`, v);
};

/** Pembungkus shot: PostStack (grade/bloom/grain) — subtitle di luar. */
const ShotPost: React.FC<{
  grade: GradePreset; frame: number; children: React.ReactNode;
  bloomThreshold?: number; vignette?: number;
}> = ({grade, frame, children, bloomThreshold = 0.74, vignette = 0.4}) => (
  <PostStack grade={grade} bloomThreshold={bloomThreshold} bloomStrength={0.55}
    bloomRadius={16} ca={0.8} vignette={vignette} grain={0.34} blotch={0.2} frame={frame}>
    {children}
  </PostStack>
);

/* ---------- subtitle ronde 4 (di luar PostStack, zona x90–984 y1200–1600) ---------- */

export type Cue = {text: string; startFrame: number; endFrame: number};
export const SUB_PANEL = {width: 820, height: 150, x: 127} as const; // right=947 ≤984

export const SubtitleR4: React.FC<{cues: Cue[]; frame: number; top: number}> = ({cues, frame, top}) => {
  const cue = [...cues].reverse().find((c) => frame >= c.startFrame - 2 && frame <= c.endFrame + 6);
  if (!cue) return null;
  const fade = Math.min(
    clamp01((frame - (cue.startFrame - 6)) / 10),
    clamp01(((cue.endFrame + 6) - frame) / 10),
  );
  if (fade <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute', left: SUB_PANEL.x, top, width: SUB_PANEL.width,
      height: SUB_PANEL.height, display: 'flex', alignItems: 'center',
      justifyContent: 'center', pointerEvents: 'none', zIndex: 90,
    }}>
      <div style={{
        opacity: fade, maxWidth: SUB_PANEL.width, textAlign: 'center',
        fontFamily: SERIF, fontWeight: 700, fontSize: 52, lineHeight: 1.22,
        color: '#FFF6E3', background: 'rgba(14,11,20,0.62)', borderRadius: 20,
        padding: '14px 36px 18px', boxShadow: '0 6px 28px rgba(8,6,16,0.55)',
        textShadow: '0 2px 0 rgba(8,6,16,0.95), 0 3px 12px rgba(8,6,16,0.9)',
        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {cue.text}
      </div>
    </div>
  );
};

/* =====================================================================
 * 1A — HOOK low angle: lambung raksasa berkuasa kanan-atas, Sangkuriang
 * kecil kiri-bawah, bayangan lambung menelan separuh tubuhnya.
 * h_c 0,8 · y_h 980 · f 1700 · Sangkuriang z5 ppm340 (578px, kaki 1252).
 * Key obor tanah kiri-depan; fill bulan lemah kanan-atas. Dolly-out.
 * ===================================================================== */
export const SHOT_1A_FRAMES = 91;
export const SUB_TOP_1A = 1380;

export const Shot1A: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_1A_FRAMES - 1));
  const cam = cameraAt(f, {panXPerSec: -14, panYPerSec: -9, pushPerSec: -0.021, startZoom: 1.07, focal: 12});
  const env = envLight(-0.85, 0.3, '#E8912D', 0.74, '#F0A24A', 1, 0.32);
  const shot: ShotCamera = makeShot({
    hc: 0.8, yh: 980, f: 1700, focusZ: 5,
    keyLight: {azimuthDeg: -72, elevationDeg: 24},
  });
  // Jin mengangkut papan melintas di belakang Sangkuriang (cut on action ke 1B).
  const jinX = (phase: number, from: number, to: number) => {
    const cyc = ((f / 30) * 0.15 + phase) % 2;
    const k = cyc < 1 ? cyc : 2 - cyc;
    return {x: lerp(from, to, ease(k)), flip: cyc >= 1};
  };
  const j1 = jinX(0.1, -0.4, 1.5);
  const j2 = jinX(0.62, 1.9, 0.3);
  const objects: DepthObject[] = [
    figObj('jin-jauh', 9.2, j2.x, 1.9, 0.62, (p) => (
      <JinAt p={p} variant={3} frame={f} flip={!j2.flip} seed={37} />
    )),
    figObj('jin-angkut', 7.6, j1.x, 2.0, 0.66, (p) => (
      <JinAt p={p} variant={1} frame={f} flip={j1.flip} seed={31} />
    )),
    figObj('sangkuriang', 5, -0.84, 1.7, 0.52, (p) => (
      <CharAt p={p} kind="sangkuriang"
        pose={withIdle({...presetPose('memimpin', 'sangkuriang'), armR: {pitch: 118, abd: 38, elbow: 24}, headYaw: 18}, f / 30, 5)}
        viewYaw={52} expression={lerpExpression('netral', 'marah', seg(f, 55, 85) * 0.55)}
        eyeline={{x: 0.75, y: -0.15}} blink={blinkAt(f / 30, 5)}
        handR="point" sleeveRolled
        light={{fromX: -0.8, fromY: -0.35, rim: '#F0A24A', intensity: 0.95}} />
    )),
    vegObj('rumput-kaki', 4.55, -1.35, 0.34, 0.8, 61, '#2E4A34', '#16241C'),
    vegObj('rumput-kanan', 4.3, 1.15, 0.4, 0.95, 63, '#2E4A34', '#16241C'),
  ];
  checkScene('1A', objects);
  return (
    <AbsoluteFill style={{background: '#08121E'}}>
      <ShotPost grade="malamObor" frame={f} bloomThreshold={0.75}>
        <DepthLayer z={42} camera={cam} blurOverride={1.2}>
          <Svg>
            <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
              stops={[
                {offset: 0, color: '#040A16'}, {offset: 0.3, color: '#10263E'},
                {offset: 0.48, color: '#35606E'}, {offset: 0.58, color: '#8FB8C4'},
                {offset: 0.68, color: '#2E505E'}, {offset: 1, color: '#050B14'},
              ]}
              blobs={[{cx: 300, cy: 430, r: 430, color: '#9FC2CC', opacity: 0.5}]} />
            <BrushField x={-200} y={-60} w={W + 400} h={1050}
              colors={['#0A1A30', '#1D3E5C', '#35606E', '#5E8A9C']} count={420}
              angleDeg={-5} flow={30} lenMin={30} lenMax={110} widthMin={4} widthMax={11}
              opacity={0.5} seed={43} />
            <Stars seed={3} frame={f} />
          </Svg>
          <Moon x={302} y={424} r={108} frame={f} />
        </DepthLayer>
        <DepthLayer z={24} camera={cam} dofStrength={0.1}>
          <Svg>
            <RidgeLayer x={540} y={1060} width={1750} height={500} atmosphere={0.42}
              skyColor="#35606E" seed={51} light={env} base="#14262F" />
            <Tree species="jamuju" x={52} y={1100} scale={1.2} seed={52} frame={f} light={env} />
            <Tree species="puspa" x={1030} y={1090} scale={1.25} seed={54} frame={f} light={env} />
          </Svg>
        </DepthLayer>
        <VolumetricFog y={1010} height={210} color="#5E8A9C" opacity={0.3} frame={f} seed={71}
          scatter={{x: 302, color: '#CFE0D8', radius: 380, intensity: 0.5}} />
        <DepthLayer z={10} camera={cam} dofStrength={0.07}>
          <Svg>
            <RidgeLayer x={280} y={1130} width={1550} height={400} atmosphere={0.2}
              skyColor="#35606E" seed={53} light={env} base="#0E1C22" />
            <BambooClump x={930} y={1120} scale={0.95} seed={55} frame={f} light={env} />
          </Svg>
        </DepthLayer>
        <DepthLayer z={0} camera={cam}>
          <Svg>
            <GroundBand x={540} y={1150} width={1550} depth={820} seed={5} frame={f}
              light={env} base="#4A3A28" grass={0} />
            <BrushField x={-160} y={1160} w={W + 320} h={760}
              colors={['#2A2016', '#57452C', '#7A5E38', '#1A140E']} count={520}
              angleDeg={3} flow={26} lenMin={30} lenMax={120} widthMin={5} widthMax={14}
              opacity={0.55} seed={23} />
            {/* kolam cahaya obor besar = area terang malam */}
            <LightPool x={250} y={1310} rx={580} ry={220} color="#FF9A3D" intensity={0.7}
              frame={f} flickerSeed={11} />
            <LightPool x={890} y={1280} rx={420} ry={170} color="#FFB35C" intensity={0.62}
              frame={f} flickerSeed={23} />
            {/* lambung raksasa diagonal: buritan kiri-atas → haluan kanan terpotong */}
            <g transform="rotate(-3.5 700 1080)">
              <PerahuRaksasa x={730} y={1162} scale={1.88} seed={3} frame={f} light={env}
                progress={0.8 + t * 0.07} />
            </g>
            <g opacity={0.78}><Scaffold x={918} y={1196} width={238} levels={3} seed={9} light={env} /></g>
            <Gelondongan x={205} y={1246} scale={0.9} seed={5} light={env} />
            <PapanStack x={96} y={1286} scale={0.95} seed={6} light={env} />
            <RockCluster x={640} y={1266} count={3} spread={340} seed={57} frame={f} light={env} />
            <Torch x={138} groundY={1226} h={238} frame={f} seed={11} />
            <Torch x={918} groundY={1212} h={222} frame={f} seed={23} />
          </Svg>
          <DepthStage shot={shot} objects={objects} frame={f} />
          <Svg>
            {/* bayangan lambung menelan separuh tubuh Sangkuriang (foreshadowing) */}
            <ShadowPass groundY={1252} throwX={0.34} flatten={0.3} blur={14} opacity={0.4}>
              <path d="M330,760 Q760,660 1180,760 L1180,1010 Q760,920 330,1010 Z" fill="#000" />
            </ShadowPass>
            {/* air danau bawah + glint obor/bulan */}
            <WaterSurface x={540} y={1588} width={1550} depth={430} seed={12} frame={f}
              light={env} skyColor="#9FC2CC" deepColor="#050B14" moonGlitterX={-238}
              reflections={[
                {x: -402, color: '#E8912D', width: 36, strength: 0.9},
                {x: 378, color: '#E8912D', width: 32, strength: 0.85},
              ]} />
            <BrushField x={-120} y={1600} w={W + 240} h={380}
              colors={['#FFB35C', '#FFD98A', '#9FC2CC']} count={150} angleDeg={0} flow={6}
              lenMin={26} lenMax={96} widthMin={4} widthMax={9} opacity={0.7} seed={82}
              frame={f} driftX={70} blend="screen" />
          </Svg>
          <ControlledBloom x={138} y={972} radius={170} color="#FF9A3D" intensity={0.72}
            frame={f} flickerSeed={11} />
          <ControlledBloom x={918} y={974} radius={155} color="#FF9A3D" intensity={0.62}
            frame={f} flickerSeed={23} />
          <Fireflies frame={f} wind={{dir: 1, strength: 0.32}}
            area={{x: 60, y: 700, w: 880, h: 420}} avoidRects={[{x: 150, y: 650, w: 260, h: 300}]} />
          <Embers frame={f} wind={{dir: 1, strength: 0.32}} area={{x: 138, y: 960, w: 10, h: 10}} />
        </DepthLayer>
        <DepthLayer z={-5} camera={cam} blurOverride={2.6}>
          <Svg>
            {/* haluan foreground kanan terpotong frame + balok gelap bawah */}
            <NormalLit region={{x: 700, y: 880, w: 480, h: 1040}} ambient={0.3}
              ambientColor="#3A5A6E" bumpBlur={34} surfaceScale={2.2} specular={0.45}
              lights={[{kind: 'point', x: 760, y: 1080, z: 260, color: '#FFB35C', intensity: 0.55}]}>
              <path d="M812,1920 L796,1300 Q880,1080 1180,972 L1180,1920 Z" fill="#2E2116" />
            </NormalLit>
            <path d="M796,1300 Q880,1080 1180,972" fill="none" stroke="#F0A24A" strokeWidth={7} opacity={0.8} />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${812 + i * 8},${1420 + i * 130} Q980,${1300 + i * 130} 1180,${1240 + i * 130}`}
                fill="none" stroke="#1E140C" strokeWidth={9} opacity={0.65} />
            ))}
            <path d="M-120,1920 L-120,1660 L520,1580 L700,1920 Z" fill="#0C0F0C" opacity={0.95} />
            <GrassTuft x={170} y={1640} scale={1.8} width={240} blades={38} seed={61} frame={f} light={env} />
            <Shrub kind="pakis" x={80} y={1780} scale={1.6} seed={63} frame={f} light={env} />
            <PandanLeaf x={-40} y={2060} scale={1.7} len={390} seed={64} frame={f} light={env} opacity={0.96} />
          </Svg>
        </DepthLayer>
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 1B — EWS bendungan + danau, timur (kanan) memucat tipis = deadline.
 * h_c 6,0 · y_h 520 · f 1650 · tokoh z30 ppm55 (94px, kaki 850).
 * Bulan rendah barat (kiri). Dolly-out + pan kanan, diam di jeda "…".
 * ===================================================================== */
export const SHOT_1B_FRAMES = 78;
export const SUB_TOP_1B = 1320;

export const Shot1B: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_1B_FRAMES - 1));
  const hold = seg(f, 44, 52) * (1 - seg(f, 62, 70)); // diam disengaja di jeda
  const cam = cameraAt(f, {
    panXPerSec: 16 * (1 - hold * 0.85), panYPerSec: -6, pushPerSec: -0.016,
    startZoom: 1.055, focal: 16,
  });
  const env = envLight(-0.7, 0.55, '#D8E4E2', 0.7, '#F0A24A', 1, 0.28);
  const shot: ShotCamera = makeShot({
    hc: 6, yh: 520, f: 1650, focusZ: 30,
    keyLight: {azimuthDeg: -55, elevationDeg: 38},
  });
  const waterY = lerp(1064, 1026, ease(t));
  const objects: DepthObject[] = [
    figObj('jin-batu', 28, 1.35, 2.0, 0.7, (p) => (
      <JinAt p={p} variant={5} frame={f} pose="angkut" seed={43} />
    )),
    figObj('jin-jalan', 31, 3.9, 1.95, 0.62, (p) => (
      <JinAt p={p} variant={3} frame={f} pose="jalan" flip seed={47} />
    )),
    figObj('sangkuriang', 24, -3.3, 1.7, 0.52, (p) => (
      <CharAt p={p} kind="sangkuriang" pose="menunjuk" viewYaw={72}
        expression="netral" eyeline={{x: 0.9, y: -0.1}} handR="point" sleeveRolled
        light={{fromX: -0.7, fromY: -0.6, rim: '#F0A24A', intensity: 0.9}} />
    )),
  ];
  checkScene('1B', objects);
  return (
    <AbsoluteFill style={{background: '#08121E'}}>
      <ShotPost grade="malamObor" frame={f} bloomThreshold={0.75}>
        <DepthLayer z={42} camera={cam} dofStrength={0.09}>
          <Svg>
            <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
              stops={[
                {offset: 0, color: '#040A16'}, {offset: 0.28, color: '#122A42'},
                {offset: 0.44, color: '#35606E'}, {offset: 0.54, color: '#6E9EAC'},
                {offset: 0.64, color: '#2E505E'}, {offset: 1, color: '#081826'},
              ]}
              blobs={[
                {cx: 285, cy: 430, r: 400, color: '#9FC2CC', opacity: 0.48},
                {cx: 1010, cy: 800, r: 460, color: '#C8B490', opacity: 0.16 + t * 0.08},
              ]} />
            <BrushField x={-200} y={-60} w={W + 400} h={1000}
              colors={['#0A1A30', '#1D3E5C', '#3E6A7A', '#6E9EAC']} count={400}
              angleDeg={-4} flow={30} lenMin={30} lenMax={110} widthMin={4} widthMax={11}
              opacity={0.5} seed={45} />
            <Stars seed={9} frame={f} maxY={760} />
            {/* timur memucat sangat tipis — cahaya ketiga terpenting */}
            <ellipse cx={1005} cy={815} rx={430} ry={295} fill="#C8B490"
              opacity={0.16 + t * 0.1} style={{mixBlendMode: 'screen'}} />
            <ellipse cx={1030} cy={830} rx={240} ry={170} fill="#E4D4AC"
              opacity={0.13 + t * 0.09} style={{mixBlendMode: 'screen'}} />
          </Svg>
          <Moon x={285} y={428} r={102} frame={f} />
        </DepthLayer>
        <DepthLayer z={26} camera={cam} dofStrength={0.09}>
          <Svg>
            <RidgeLayer x={540} y={1010} width={1800} height={520} atmosphere={0.4}
              skyColor="#3E6A7A" seed={81} light={env} base="#14262F" />
          </Svg>
        </DepthLayer>
        <VolumetricFog y={950} height={200} color="#6E9EAC" opacity={0.28} frame={f} seed={73}
          scatter={{x: 285, color: '#CFE0D8', radius: 360, intensity: 0.45}} />
        <DepthLayer z={12} camera={cam} dofStrength={0.06}>
          <Svg>
            <RidgeLayer x={150} y={1090} width={1250} height={440} atmosphere={0.18}
              skyColor="#3E6A7A" seed={83} light={env} base="#0E1C22" />
            <RidgeLayer x={960} y={1080} width={1150} height={420} atmosphere={0.18}
              skyColor="#3E6A7A" seed={85} light={env} base="#101E24" />
            <Tree species="jamuju" x={48} y={1100} scale={1.15} seed={86} frame={f} light={env} />
            <Tree species="puspa" x={1036} y={1090} scale={1.2} seed={87} frame={f} light={env} />
            {/* bendungan diagonal kiri-bawah → kanan-tengah */}
            <g transform="rotate(-4 560 980)" opacity={0.88}>
              <Bendungan x={560} y={1006} width={920} height={300} seed={7} frame={f}
                light={env} seep={0.9} />
            </g>
            <Gelondongan x={272} y={1026} scale={0.95} seed={89} light={env} />
            <RockCluster x={905} y={1030} count={4} spread={380} seed={90} frame={f} light={env} />
            <Torch x={820} groundY={1012} h={178} frame={f} seed={29} />
          </Svg>
        </DepthLayer>
        <DepthLayer z={0} camera={cam}>
          <Svg>
            <LightPool x={820} y={1040} rx={400} ry={130} color="#FF9A3D" intensity={0.72}
              frame={f} flickerSeed={29} />
            {/* danau fg terang glint bulan = area terang + zona subtitle gelap-tepi */}
            <WaterSurface x={540} y={waterY} width={1550} depth={920} seed={8} frame={f}
              light={env} skyColor="#A8CCD6" deepColor="#081826" moonGlitterX={-255}
              reflections={[{x: 280, color: '#F0A24A', width: 40, strength: 0.9}]}
              ripples={[{x: -180, y: 320, t0: f - 30}, {x: 240, y: 520, t0: f - 52}]} />
            <BrushField x={-140} y={1120} w={W + 280} h={760}
              colors={['#CFE4E8', '#8FBCC9', '#FFD98A']} count={190} angleDeg={0} flow={6}
              lenMin={22} lenMax={78} widthMin={3} widthMax={7} opacity={0.5} seed={84}
              frame={f} driftX={56} blend="screen" />
            <Rock x={140} y={1230} w={250} h={170} seed={91} light={env} />
          </Svg>
          <DepthStage shot={shot} objects={objects} frame={f} />
          <ControlledBloom x={820} y={822} radius={150} color="#FF9A3D" intensity={0.66}
            frame={f} flickerSeed={29} />
          <Fireflies frame={f} wind={{dir: 1, strength: 0.28}} area={{x: 60, y: 760, w: 860, h: 320}} />
        </DepthLayer>
        <DepthLayer z={-5} camera={cam} blurOverride={2.4}>
          <Svg>
            <RockCluster x={290} y={1740} count={4} spread={560} seed={92} frame={f} light={env} submerge={0.55} />
            <Shrub kind="pakis" x={970} y={1800} scale={1.5} seed={93} frame={f} light={env} />
            <GrassTuft x={130} y={1880} scale={1.7} width={210} blades={36} seed={94} frame={f} light={env} />
            <PandanLeaf x={-50} y={2100} scale={1.6} len={370} seed={95} frame={f} light={env} opacity={0.96} />
          </Svg>
        </DepthLayer>
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 2A — Kartu peta Tanah Sunda (grafis frontal). Match dissolve bulan 1B
 * (285,428) → titik emas peta; push-in lambat ke titik pondok; judul +
 * label di safe zone; ornamen rereng di tepi kartu.
 * ===================================================================== */
export const SHOT_2A_FRAMES = 59;
export const SUB_TOP_2A = 1340;

export const Shot2A: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_2A_FRAMES - 1));
  const cam = cameraAt(f, {panXPerSec: 5, panYPerSec: -7, pushPerSec: 0.011, startZoom: 1.0, focal: 18});
  const route = clamp01(0.1 + ease(t) * 0.9);
  const moonFade = clamp01(1 - f / 15);
  const titleIn = seg(f, 2, 18);
  const labelIn = seg(f, 22, 40);
  return (
    <AbsoluteFill style={{background: '#0C1C12'}}>
      <ShotPost grade="netral" frame={f} bloomThreshold={0.76} vignette={0.44}>
        <DepthLayer z={30} camera={cam} blurOverride={0}>
          <Svg>
            <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
              stops={[
                {offset: 0, color: '#08160E'}, {offset: 0.42, color: '#1E4028'},
                {offset: 0.62, color: '#2E5238'}, {offset: 1, color: '#050D08'},
              ]}
              blobs={[{cx: 470, cy: 820, r: 560, color: '#4A7A52', opacity: 0.4}]} />
            <BrushField x={-180} y={-60} w={W + 360} h={H + 120}
              colors={['#122A1A', '#24452E', '#38603E', '#0A1C10']} count={560}
              angleDeg={-8} flow={34} lenMin={34} lenMax={130} widthMin={5} widthMax={14}
              opacity={0.52} seed={97} />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} fill="none" stroke="#4A7A52" strokeWidth={2.2}
                opacity={0.5 - i * 0.09}
                d={`M-120,${1520 + i * 92} C260,${1400 + i * 92} 520,${1620 + i * 82} 820,${1480 + i * 92} C980,${1410 + i * 92} 1120,${1500 + i * 92} 1220,${1460 + i * 92}`} />
            ))}
          </Svg>
        </DepthLayer>
        <DepthLayer z={0} camera={cam}>
          <Svg>
            {/* judul legenda (bbox x150–790 y292–580, di safe zone) */}
            <g opacity={titleIn} transform={`translate(0 ${(1 - titleIn) * 26})`}>
              <text x={470} y={338} fontFamily={SERIF} fontSize={38} letterSpacing={14}
                fill="#C9A86A" textAnchor="middle">TANAH SUNDA</text>
              <text x={470} y={446} fontFamily={DISPLAY} fontSize={92} fontWeight={700}
                fill="#F2E8D0" textAnchor="middle">Legenda</text>
              <text x={470} y={548} fontFamily={DISPLAY} fontSize={92} fontWeight={700}
                fill="#F2E8D0" textAnchor="middle">Sangkuriang</text>
              <line x1={245} y1={584} x2={695} y2={584} stroke="#C9A86A" strokeWidth={2.6} opacity={0.9} />
              <circle cx={470} cy={584} r={5.5} fill="#C9A86A" />
            </g>
            {/* kartu peta perkamen + ornamen rereng */}
            <Painterly displacement={4} texture={0.22} seed={99}
              region={{x: 60, y: 590, w: 900, h: 780}}>
              <rect x={104} y={612} width={812} height={716} rx={26} fill="#DCC9A4" />
              <rect x={104} y={612} width={812} height={716} rx={26} fill="none"
                stroke="#8A6F4A" strokeWidth={5} />
              <rect x={122} y={630} width={776} height={680} rx={18} fill="none"
                stroke="#B3231B" strokeWidth={2.4} strokeDasharray="14 9" opacity={0.75} />
            </Painterly>
            <defs>
              <clipPath id="mapClip2a">
                <rect x={110} y={618} width={800} height={704} rx={22} />
              </clipPath>
            </defs>
            <g clipPath="url(#mapClip2a)">
              <PetaJabarRelief x={132} y={640} width={756} height={640}
                routeProgress={route} showLabels={labelIn > 0.25} frame={f} seed={2} />
            </g>
            {/* match dissolve: bulan 1B menyusut jadi titik emas di peta */}
            {moonFade > 0 ? (
              <g>
                <circle cx={285} cy={428} r={88 * (0.35 + moonFade * 0.65)}
                  fill="#F4F2DF" opacity={moonFade * 0.92} />
                <circle cx={285} cy={428} r={190 * (0.5 + moonFade * 0.5)}
                  fill="#D8E4DC" opacity={moonFade * 0.07} />
              </g>
            ) : null}
            <circle cx={585} cy={905} r={10 + Math.sin(f / 5) * 2.5} fill="#C9A86A"
              opacity={0.35 + labelIn * 0.6} />
            <circle cx={585} cy={905} r={26 + Math.sin(f / 5) * 5} fill="none"
              stroke="#C9A86A" strokeWidth={2.6} opacity={labelIn * 0.8} />
          </Svg>
          <Pollen frame={f} wind={{dir: 1, strength: 0.2}} area={{x: 90, y: 640, w: 780, h: 540}} />
        </DepthLayer>
        <DepthLayer z={-5} camera={cam} blurOverride={2.4}>
          <Svg>
            <PandanLeaf x={-60} y={2080} scale={1.5} len={340} seed={96} frame={f}
              light={envLight(0.3, 0.6, '#F2E8D0', 0.3)} opacity={0.92} />
            <PandanLeaf x={1140} y={2100} scale={1.35} len={320} seed={98} frame={f}
              light={envLight(0.3, 0.6, '#F2E8D0', 0.3)} flip opacity={0.92} />
          </Svg>
        </DepthLayer>
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 2B — Insert ECU toropong (±0,6dtk) → tilt up ke wajah Dayang menenun
 * gedogan di tepas pondok jolopong; Tumang fg menatapnya. Siang belang
 * kanopi + god ray dari celah daun nyata.
 * h_c 1,35 · y_h 560 (tilt turun ke penenun duduk; ppm330 shotlist
 * dipertahankan, wajah masuk bbox target) · f 1650 · Dayang z5.
 * ===================================================================== */
export const SHOT_2B_FRAMES = 118;
export const SUB_TOP_2B = 1340;

export const Shot2B: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const cam = cameraAt(f, {panXPerSec: 11, panYPerSec: -4, pushPerSec: 0.006, startZoom: 1.0, focal: 14});
  const env = envLight(-0.55, 0.78, '#F2D98C', 0.06, '#F7E3B0', 1, 0.45);
  const shot: ShotCamera = makeShot({
    hc: 1.35, yh: 560, f: 1650, focusZ: 5,
    keyLight: {azimuthDeg: -48, elevationDeg: 52},
  });
  const insert = 1 - seg(f, 16, 30); // ECU toropong → tilt up
  const glance = seg(f, 92, 104); // melirik Tumang di kata "Tumang"
  const weaveT = (f / 30) * 0.55 % 1;
  const objects: DepthObject[] = [
    figObj('dayang', 5, -0.55, 1.58, 0.5, (p) => (
      <CharAt p={p} kind="dayang"
        pose={{
          pelvis: {y: 0.155}, lean: 15, tilt: 2, headPitch: 14, headYaw: 8,
          armL: {pitch: 54 + Math.sin(weaveT * Math.PI * 2) * 7, abd: 12, elbow: 34},
          armR: {pitch: 54 - Math.sin(weaveT * Math.PI * 2) * 7, abd: 16, elbow: 44},
          legL: {pitch: 60, abd: 15, knee: 134},
          legR: {pitch: 56, abd: 11, knee: 140},
        }}
        viewYaw={40}
        expression={lerpExpression('netral', 'senang', 0.35 + glance * 0.6)}
        eyeline={{x: lerp(0.25, 0.85, glance), y: lerp(0.55, 0.3, glance)}}
        blink={blinkAt(f / 30, 7)} handR="grip" handL="open"
        light={{fromX: -0.55, fromY: -0.75, rim: '#F7E3B0', intensity: 0.8}} />
    )),
    figObj('tumang', 4.34, 0.66, 0.62, 0.85, (p) => (
      <TumangAt p={p} frame={f} flip />
    )),
    vegObj('rumput-tepas', 4.5, -1.25, 0.3, 0.75, 126, '#5E7D46', '#38502C'),
    vegObj('rumput-kanan', 4.1, 1.3, 0.36, 0.85, 127, '#5E7D46', '#38502C'),
    {
      id: 'semak-fg', kind: 'vegetation', z: 3.2, x: -1.15, heightM: 0.7, widthM: 1.1, blurPx: 2.4,
      render: (p, ctx) => <ShrubM p={p} ctx={ctx} seed={128} color="#33573C" dark="#1E3527" />,
    },
  ];
  checkScene('2B', objects);
  return (
    <AbsoluteFill style={{background: '#BFD9D2'}}>
      <ShotPost grade="pagiEmas" frame={f} bloomThreshold={0.74}>
        <g transform={`translate(0 ${(1 - insert) * 0 + insert * 300})`}>
          <DepthLayer z={42} camera={cam} blurOverride={1.2}>
            <Svg>
              <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
                stops={[
                  {offset: 0, color: '#7FA8A0'}, {offset: 0.4, color: '#B9CC9E'},
                  {offset: 0.62, color: '#E4D49E'}, {offset: 1, color: '#4A6E4E'},
                ]}
                blobs={[{cx: 320, cy: 330, r: 420, color: '#FFF3D0', opacity: 0.55}]} />
              <BrushField x={-200} y={-60} w={W + 400} h={950}
                colors={['#B9CC96', '#DCE4C4', '#F2E6B8', '#8FB08A']} count={420}
                angleDeg={-8} flow={30} lenMin={34} lenMax={140} widthMin={5} widthMax={15}
                opacity={0.46} seed={101} />
            </Svg>
            <SunDisc x={322} y={332} r={30} frame={f} color="#FFF6DC" />
          </DepthLayer>
          <DepthLayer z={24} camera={cam} dofStrength={0.09}>
            <Svg>
              <RidgeLayer x={540} y={830} width={1750} height={470} atmosphere={0.58}
                skyColor="#BFD9D2" seed={111} light={env} />
              <RidgeLayer x={540} y={940} width={1650} height={410} atmosphere={0.36}
                skyColor="#BFD9D2" seed={113} light={env} />
            </Svg>
          </DepthLayer>
          <VolumetricFog y={880} height={190} color="#E6EAC6" opacity={0.26} frame={f} seed={47}
            scatter={{x: 322, color: '#FFE9A8', radius: 380, intensity: 0.5}} />
          <DepthLayer z={11} camera={cam} dofStrength={0.06}>
            <Svg>
              <Tree species="puspa" x={66} y={980} scale={1.3} seed={114} frame={f} light={env} />
              <Tree species="saninten" x={1010} y={970} scale={1.25} seed={115} frame={f} light={env} />
              <Tree species="jamuju" x={850} y={945} scale={1.0} seed={116} frame={f} light={env} />
              <BambooClump x={190} y={1000} scale={0.95} seed={117} frame={f} light={env} />
              <GroundBand x={540} y={920} width={1550} depth={1060} seed={118} frame={f}
                light={env} base="#5C7048" />
              <BrushField x={-160} y={960} w={W + 320} h={960}
                colors={['#3A5A3E', '#5E7D46', '#7A9A52', '#223A28']} count={520}
                angleDeg={4} flow={30} lenMin={30} lenMax={130} widthMin={5} widthMax={15}
                opacity={0.52} seed={121} />
              {/* pondok jolopong kanan-belakang, kolong gelap = kontras */}
              <PondokJolopong x={716} y={1036} scale={1.08} seed={2} frame={f} light={env}
                lit={false} smoke doorOpen={0.7} />
              <NormalLit region={{x: 120, y: 980, w: 760, h: 190}} ambient={0.55}
                ambientColor="#7E9A72" bumpBlur={24} surfaceScale={2.0} specular={0.32}
                lights={[{kind: 'distant', azimuthDeg: 122, elevationDeg: 52, color: '#F2D98C', intensity: 0.95}]}>
                <path d="M150,1096 L850,1052 L900,1146 L110,1166 Z" fill="#8A6F4A" />
              </NormalLit>
              <Tree species="beringin" x={84} y={1060} scale={1.3} seed={119} frame={f} light={env} />
              <Jemuran x={138} y={1136} scale={0.85} seed={120} frame={f} light={env}
                clothColors={['#E8DCC2', '#7D8B5F', '#8A5A33']} />
              <FirewoodStack x={928} y={1118} scale={0.95} seed={121} light={env} />
            </Svg>
          </DepthLayer>
          <DepthLayer z={0} camera={cam}>
            <Svg>
              <LightPool x={420} y={1086} rx={460} ry={150} color="#FFEFC0" intensity={0.46} frame={f} />
              {/* gedogan membentang diagonal ke kanan-bawah dari Dayang */}
              <g transform="rotate(-5 560 1080)">
                <GedoganLoom x={626} y={1132} scale={1.34} seed={133} frame={f} light={env}
                  clothColor="#2E4057" />
              </g>
              <path d="M150,1036 L640,1006 L700,1086 L120,1116 Z" fill="#C9A86A" opacity={0.9} />
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M${140 + i * 8},${1052 + i * 14} L${660 - i * 4},${1022 + i * 14}`}
                  stroke="#8A6F4A" strokeWidth={4} opacity={0.7} />
              ))}
              <DirtPath x={430} y={1900} length={760} widthNear={205} bend={260} seed={134}
                frame={f} light={env} />
              <Shrub kind="talas" x={150} y={1330} scale={1.35} seed={135} frame={f} light={env} />
              <Shrub kind="pakis" x={940} y={1360} scale={1.4} seed={136} frame={f} light={env} />
              <PagarBambu x={862} y={1210} width={310} seed={123} light={env} />
              <WadahSet x={884} y={1108} scale={0.95} seed={124} light={env} />
            </Svg>
            <DepthStage shot={shot} objects={objects} frame={f} />
            <GodRaysVol originX={322} originY={300} angleDeg={72} length={1250} spreadDeg={32}
              count={6} color="#F2D98C" opacity={0.17} frame={f} seed={141} dustCount={80} />
            <Pollen frame={f} wind={{dir: 1, strength: 0.45}} area={{x: 80, y: 520, w: 840, h: 600}}
              avoidRects={[{x: 260, y: 600, w: 260, h: 300}]} />
            <BackgroundBirds frame={f} wind={{dir: 1, strength: 0.45}} area={{x: 60, y: 300, w: 820, h: 220}} />
          </DepthLayer>
          <DepthLayer z={-5} camera={cam} blurOverride={2.8}>
            <Svg>
              <PandanLeaf x={-100} y={190} scale={2.1} len={470} seed={130} frame={f} light={env} opacity={0.96} />
              <TreeFern x={1070} y={400} scale={1.9} seed={132} frame={f} light={env} opacity={0.92} />
              <GrassTuft x={210} y={1620} scale={1.8} width={240} blades={40} seed={126} frame={f} light={env} />
              <Shrub kind="talas" x={900} y={1660} scale={1.5} seed={127} frame={f} light={env} />
              <PandanLeaf x={1180} y={2160} scale={1.9} len={430} seed={131} frame={f} light={env} flip opacity={0.96} />
            </Svg>
          </DepthLayer>
        </g>
        {/* INSERT ECU toropong menyelip di benang lungsi (benda dulu, orang kemudian) */}
        {insert > 0.01 ? (
          <g opacity={insert} transform={`translate(0 ${-(1 - insert) * 340})`}>
            <Svg>
              <rect x={-80} y={-80} width={W + 160} height={H + 160} fill="#22344A" />
              <BrushField x={-80} y={-40} w={W + 160} h={H + 80}
                colors={['#2E4057', '#3E5878', '#1A2A3E', '#54749C']} count={520}
                angleDeg={84} flow={16} lenMin={60} lenMax={220} widthMin={6} widthMax={16}
                opacity={0.55} seed={143} />
              {/* benang lungsi diagonal besar */}
              {Array.from({length: 34}, (_, i) => (
                <line key={i} x1={-120 + i * 38} y1={-60} x2={-260 + i * 38} y2={1980}
                  stroke={i % 3 ? '#E8DCC2' : '#C9B490'} strokeWidth={5.5} opacity={0.9} />
              ))}
              {/* kain teranyam rereng bawah */}
              <path d="M-80,1240 L1160,1080 L1160,2000 L-80,2000 Z" fill="#2E4057" />
              {Array.from({length: 16}, (_, i) => (
                <path key={i} d={`M${-60 + i * 78},1260 L${30 + i * 78},2000`}
                  stroke="#E8C87A" strokeWidth={9} opacity={0.65} />
              ))}
              {Array.from({length: 7}, (_, i) => (
                <path key={i} d={`M-80,${1330 + i * 96} L1160,${1170 + i * 96}`}
                  stroke="#16222F" strokeWidth={7} opacity={0.55} fill="none" />
              ))}
              <LightPool x={540} y={880} rx={560} ry={330} color="#FFEFC0" intensity={0.5} frame={f} />
              {/* toropong besar meluncur menyelip + tangan menggenggam */}
              <g transform={`translate(${lerp(300, 620, seg(f, 0, 16))} 880) rotate(-13)`}>
                <path d="M-330,0 L210,-52 L370,0 L210,52 L-330,44 Q-410,0 -330,0 Z" fill="#8A6F4A" />
                <path d="M-330,0 L210,-52 L370,0 L210,52 L-330,44 Q-410,0 -330,0 Z" fill="none"
                  stroke="#5A4632" strokeWidth={8} />
                <ellipse cx={-20} cy={0} rx={150} ry={42} fill="#B3231B" />
                <ellipse cx={-20} cy={0} rx={96} ry={26} fill="#D93A22" />
                {Array.from({length: 9}, (_, i) => (
                  <path key={i} d={`M${-140 + i * 30},-34 Q${-120 + i * 30},0 ${-140 + i * 30},34`}
                    stroke="#7E140F" strokeWidth={6} fill="none" opacity={0.7} />
                ))}
              </g>
              <g transform={`translate(${lerp(120, 440, seg(f, 0, 16))} 960) rotate(-18)`}>
                <path d="M-260,190 Q-90,60 60,34 L150,60 Q60,150 -40,230 Q-170,300 -260,190 Z" fill="#B87A52" />
                {[0, 1, 2, 3].map((i) => (
                  <path key={i}
                    d={`M${-30 + i * 52},${44 - i * 4} q64,-34 96,6 q-8,52 -66,58 q-52,-16 -30,-64 Z`}
                    fill={i % 2 ? '#A96B44' : '#B87A52'} stroke="#8A5636" strokeWidth={4} />
                ))}
                <path d="M-300,300 L-120,120 L-40,190 L-190,390 Z" fill="#E8DCC2" />
              </g>
            </Svg>
            <GodRaysVol originX={300} originY={160} angleDeg={74} length={1300} spreadDeg={30}
              count={5} color="#F2D98C" opacity={0.15} frame={f} seed={145} dustCount={70} />
          </g>
        ) : null}
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 3A — Anak berburu (gondewa) membesar jadi pemuda beriket dalam shot,
 * kaki tetap di garis tanah sama (pertumbuhan murni dari H).
 * h_c 1,5 · y_h 700 · f 1800 · z5 ppm360 (anak 450 → pemuda 612, kaki 1240).
 * Pagi emas timur kanan; track, batang fg melintas.
 * ===================================================================== */
export const SHOT_3A_FRAMES = 91;
export const SUB_TOP_3A = 1340;

export const Shot3A: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const cam = cameraAt(f, {panXPerSec: -20, panYPerSec: -5, pushPerSec: 0.009, startZoom: 1.0, focal: 11});
  const env = envLight(0.8, 0.32, '#EFC978', 0.14, '#FFE9B0', -1, 0.34);
  const shot: ShotCamera = makeShot({
    hc: 1.5, yh: 700, f: 1800, focusZ: 5,
    keyLight: {azimuthDeg: 64, elevationDeg: 30},
  });
  const grow = seg(f, 36, 62);
  const heightM = lerp(1.25, 1.7, grow);
  const isYouth = grow > 0.5;
  const walkT = (f / 30) * 0.62 % 1;
  const objects: DepthObject[] = [
    figObj('sangkuriang', 5, lerp(-0.32, -0.08, grow), heightM, 0.52, (p) => (
      <CharAt p={p} kind={isYouth ? 'sangkuriang' : 'anak'}
        pose={isYouth ? 'jalan' : 'busur'} poseT={walkT} viewYaw={66}
        expression={lerpExpression('netral', 'senang', grow * 0.8)}
        eyeline={{x: 0.85, y: -0.12}} blink={blinkAt(f / 30, 17)}
        handR="grip" handL="grip"
        light={{fromX: 0.85, fromY: -0.45, rim: '#FFE9B0', intensity: 0.9}} />
    )),
    vegObj('pakis-kiri', 4.5, -1.3, 0.42, 0.9, 164, '#4A6E42', '#2A4228'),
    vegObj('pakis-kanan', 4.2, 1.25, 0.46, 0.95, 165, '#4A6E42', '#2A4228'),
  ];
  checkScene('3A', objects);
  const figP = place(shot, {x: lerp(-0.32, -0.08, grow), z: 5, heightM, widthM: 0.52});
  const bowDrop = seg(f, 58, 84); // busur diturunkan saat dewasa
  return (
    <AbsoluteFill style={{background: '#CFE0D8'}}>
      <ShotPost grade="pagiEmas" frame={f} bloomThreshold={0.74}>
        <DepthLayer z={42} camera={cam} blurOverride={1.2}>
          <Svg>
            <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
              stops={[
                {offset: 0, color: '#7FA8A0'}, {offset: 0.42, color: '#C9DCAE'},
                {offset: 0.6, color: '#F7E3B0'}, {offset: 1, color: '#4A5A3A'},
              ]}
              blobs={[{cx: 856, cy: 372, r: 460, color: '#FFE9B0', opacity: 0.6}]} />
            <BrushField x={-200} y={-60} w={W + 400} h={980}
              colors={['#B9CC96', '#E8E4C0', '#F7E3B0', '#8FB08A']} count={400}
              angleDeg={-7} flow={30} lenMin={34} lenMax={140} widthMin={5} widthMax={15}
              opacity={0.46} seed={149} />
          </Svg>
          <SunDisc x={856} y={372} r={50} frame={f} />
        </DepthLayer>
        <DepthLayer z={24} camera={cam} dofStrength={0.09}>
          <Svg>
            <RidgeLayer x={540} y={900} width={1750} height={460} atmosphere={0.6}
              skyColor="#CFE0D8" seed={151} light={env} />
            <RidgeLayer x={540} y={1010} width={1650} height={400} atmosphere={0.36}
              skyColor="#CFE0D8" seed={153} light={env} />
          </Svg>
        </DepthLayer>
        <VolumetricFog y={930} height={180} color="#EDE8C8" opacity={0.24} frame={f} seed={75}
          scatter={{x: 856, color: '#FFE9B0', radius: 400, intensity: 0.5}} />
        <DepthLayer z={11} camera={cam} dofStrength={0.06}>
          <Svg>
            <Tree species="puspa" x={78} y={1050} scale={1.3} seed={154} frame={f} light={env} />
            <Tree species="saninten" x={706} y={1030} scale={1.1} seed={155} frame={f} light={env} />
            <Tree species="jamuju" x={1000} y={1040} scale={1.15} seed={156} frame={f} light={env} />
            <BambooClump x={248} y={1070} scale={0.95} seed={157} frame={f} light={env} />
            <GroundBand x={540} y={1000} width={1550} depth={1000} seed={158} frame={f}
              light={env} base="#46563A" />
            <BrushField x={-160} y={1040} w={W + 320} h={900}
              colors={['#2E4428', '#4A6E42', '#6E8A4E', '#1E301C']} count={520}
              angleDeg={4} flow={30} lenMin={30} lenMax={130} widthMin={5} widthMax={15}
              opacity={0.52} seed={159} />
            <Tree species="pasang" x={122} y={1130} scale={1.4} seed={160} frame={f} light={env} />
            <Tree species="aren" x={968} y={1110} scale={1.25} seed={161} frame={f} light={env} />
          </Svg>
        </DepthLayer>
        <DepthLayer z={0} camera={cam}>
          <Svg>
            <LightPool x={520} y={1256} rx={500} ry={160} color="#FFEFC0" intensity={0.44} frame={f} />
            <DirtPath x={440} y={1820} length={640} widthNear={220} bend={200} seed={163}
              frame={f} light={env} />
            <Shrub kind="pakis" x={182} y={1216} scale={1.3} seed={164} frame={f} light={env} />
            <Shrub kind="pakis" x={892} y={1236} scale={1.35} seed={165} frame={f} light={env} />
          </Svg>
          <DepthStage shot={shot} objects={objects} frame={f} />
          <Svg>
            {/* gondewa di tangan: terangkat membidik → diturunkan saat dewasa */}
            <g transform={`translate(${figP.xPx + figP.heightPx * 0.3} ${figP.yFootPx - figP.heightPx * lerp(0.72, 0.42, bowDrop)}) rotate(${lerp(-6, 38, bowDrop)})`}
              opacity={1 - bowDrop * 0.25}>
              <path d={`M0,${-figP.heightPx * 0.34} Q${figP.heightPx * 0.16},0 0,${figP.heightPx * 0.34}`}
                fill="none" stroke="#4A3826" strokeWidth={figP.heightPx * 0.016} strokeLinecap="round" />
              <path d={`M0,${-figP.heightPx * 0.34} L${-figP.heightPx * 0.05},0 L0,${figP.heightPx * 0.34}`}
                fill="none" stroke="#E8DCC2" strokeWidth={3} opacity={0.9} />
              {bowDrop < 0.4 ? (
                <g opacity={1 - bowDrop * 2.2}>
                  <line x1={-figP.heightPx * 0.05} y1={0} x2={figP.heightPx * 0.3} y2={-figP.heightPx * 0.02}
                    stroke="#6B5236" strokeWidth={5} />
                  <path d={`M${figP.heightPx * 0.3},${-figP.heightPx * 0.02} l-22,-9 l6,9 l-6,9 Z`} fill="#8A8F94" />
                </g>
              ) : null}
            </g>
          </Svg>
          <GodRaysVol originX={856} originY={340} angleDeg={118} length={1350} spreadDeg={30}
            count={5} color="#EFC978" opacity={0.15} frame={f} seed={171} dustCount={70} />
          <Pollen frame={f} wind={{dir: -1, strength: 0.34}} area={{x: 80, y: 560, w: 820, h: 560}}
            avoidRects={[{x: 320, y: 600, w: 300, h: 320}]} />
          <FallingLeaves frame={f} wind={{dir: -1, strength: 0.34}} area={{x: 60, y: 420, w: 860, h: 700}} />
          <BackgroundBirds frame={f} wind={{dir: -1, strength: 0.34}} area={{x: 60, y: 300, w: 800, h: 200}} />
        </DepthLayer>
        <DepthLayer z={-5} camera={cam} blurOverride={2.8}>
          <Svg>
            {/* batang pohon fg melintas cepat = kedalaman track */}
            {[0, 1, 2].map((i) => {
              const bx = ((i * 640 - f * 10) % 1920 + 1920) % 1920 - 300;
              return (
                <path key={i} d={`M${bx},-60 L${bx + 34},-60 L${bx + 52},1980 L${bx - 18},1980 Z`}
                  fill="#14211A" opacity={0.9} />
              );
            })}
            <GrassTuft x={196} y={1600} scale={1.8} width={240} blades={40} seed={166} frame={f} light={env} />
            <TreeFern x={940} y={1660} scale={1.4} seed={167} frame={f} light={env} />
            <PandanLeaf x={-76} y={2100} scale={1.8} len={410} seed={169} frame={f} light={env} opacity={0.96} />
          </Svg>
        </DepthLayer>
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 3B — CU insert bekas luka: wajah ¾ ±45% tinggi frame, raking light
 * pagi dari timur (kanan) menyapu dahi, luka terbaca; push-in lambat,
 * tangan menyibak tepi iket sekilas. ppm bidang wajah 2000 (kepala 510).
 * ===================================================================== */
export const SHOT_3B_FRAMES = 65;
export const SUB_TOP_3B = 1448;

export const Shot3B: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const cam = cameraAt(f, {panXPerSec: 6, panYPerSec: -6, pushPerSec: 0.024, startZoom: 1.0, focal: 20});
  const env = envLight(0.85, 0.34, '#EFC978', 0.14, '#FFE9B0', -1, 0.3);
  const handT = seg(f, 18, 34) * (1 - seg(f, 46, 60)); // tangan menyibak iket lalu turun
  const HFIG = 3400;
  const cx = 566;
  const foot = 3820;
  const box = characterBox(HFIG);
  return (
    <AbsoluteFill style={{background: '#CFE0D8'}}>
      <ShotPost grade="pagiEmas" frame={f} bloomThreshold={0.74}>
        <DepthLayer z={36} camera={cam} blurOverride={3.2}>
          <Svg>
            <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
              stops={[
                {offset: 0, color: '#6E9A8E'}, {offset: 0.45, color: '#C9DCAE'},
                {offset: 0.66, color: '#F7E3B0'}, {offset: 1, color: '#33503A'},
              ]}
              blobs={[{cx: 880, cy: 340, r: 500, color: '#FFE9B0', opacity: 0.62}]} />
            <BrushField x={-200} y={-60} w={W + 400} h={1150}
              colors={['#9FC2A8', '#E8E4C0', '#F7E3B0', '#6E9A72']} count={460}
              angleDeg={-7} flow={32} lenMin={40} lenMax={170} widthMin={6} widthMax={18}
              opacity={0.5} seed={181} />
            <RidgeLayer x={540} y={1020} width={1750} height={500} atmosphere={0.55}
              skyColor="#CFE0D8" seed={183} light={env} />
          </Svg>
          <SunDisc x={884} y={344} r={54} frame={f} />
        </DepthLayer>
        <VolumetricFog y={980} height={200} color="#EDE8C8" opacity={0.22} frame={f} seed={77}
          scatter={{x: 884, color: '#FFE9B0', radius: 420, intensity: 0.5}} />
        <DepthLayer z={14} camera={cam} blurOverride={7}>
          <Svg>
            <Tree species="puspa" x={52} y={1200} scale={1.6} seed={184} frame={f} light={env} />
            <Tree species="saninten" x={1024} y={1180} scale={1.55} seed={185} frame={f} light={env} />
            <BambooClump x={214} y={1220} scale={1.15} seed={186} frame={f} light={env} />
            <GroundBand x={540} y={1160} width={1550} depth={820} seed={187} frame={f}
              light={env} base="#3E5234" />
            <BrushField x={-160} y={1200} w={W + 320} h={760}
              colors={['#243A22', '#3E5E38', '#5E7D46']} count={420}
              angleDeg={4} flow={30} lenMin={36} lenMax={150} widthMin={6} widthMax={16}
              opacity={0.52} seed={188} />
          </Svg>
        </DepthLayer>
        <DepthLayer z={0} camera={cam}>
          <Svg>
            {/* bust CU: tanah imajiner jauh di bawah frame */}
            <g transform={`translate(${cx - box.centerX} ${foot - box.groundFromTop})`}>
              <CharacterR4 kind="sangkuriang"
                pose={withIdle(presetPose('berdiri', 'sangkuriang'), f / 30, 5)}
                viewYaw={42} heightPx={HFIG}
                expression={lerpExpression('senang', 'netral', seg(f, 40, 62))}
                eyeline={{x: 0.8, y: -0.18}} blink={blinkAt(f / 30, 23)}
                light={{fromX: 0.9, fromY: -0.4, rim: '#FFE9B0', intensity: 0.72}} />
            </g>
            {/* bekas luka miring dahi kiri-atas, kena raking light (posisi terkunci 5A) */}
            <path d="M520,578 Q570,556 626,568" fill="none" stroke="#8A5636"
              strokeWidth={17} strokeLinecap="round" opacity={0.85} />
            <path d="M524,574 Q572,554 622,565" fill="none" stroke="#F0D0A8"
              strokeWidth={9} strokeLinecap="round" />
            {/* tangan masuk dari bawah menyibak tepi iket sekilas */}
            <g transform={`translate(${lerp(880, 700, handT)} ${lerp(1560, 640, handT)}) rotate(${lerp(-24, -38, handT)})`}
              opacity={handT > 0.02 ? 1 : 0}>
              <path d="M-46,420 Q-30,180 6,60 L74,44 Q96,190 84,420 Z" fill="#9C5F3B" />
              <path d="M-46,420 Q-30,180 6,60 L34,52 Q20,220 26,420 Z" fill="#7A4A2C" opacity={0.7} />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M${-8 + i * 26},${58 - i * 6} q10,-86 40,-104 q26,16 8,72 q-14,44 -48,32 Z`}
                  fill={i % 2 ? '#8A5636' : '#9C5F3B'} stroke="#6F4028" strokeWidth={3.4} />
              ))}
              <path d="M-70,470 L96,440 L110,560 L-84,600 Z" fill="#2B2E33" />
            </g>
          </Svg>
          <GodRaysVol originX={884} originY={320} angleDeg={122} length={1300} spreadDeg={26}
            count={4} color="#EFC978" opacity={0.14} frame={f} seed={189} dustCount={60} />
          <Pollen frame={f} wind={{dir: -1, strength: 0.3}} area={{x: 60, y: 800, w: 860, h: 420}}
            avoidRects={[{x: 200, y: 300, w: 640, h: 760}]} />
        </DepthLayer>
        <DepthLayer z={-5} camera={cam} blurOverride={3}>
          <Svg>
            <GrassTuft x={176} y={1740} scale={1.9} width={250} blades={40} seed={190} frame={f} light={env} />
            <Shrub kind="pakis" x={932} y={1760} scale={1.6} seed={191} frame={f} light={env} />
            <PandanLeaf x={-84} y={2140} scale={1.9} len={430} seed={192} frame={f} light={env} opacity={0.96} />
            <PandanLeaf x={1164} y={250} scale={1.6} len={370} seed={193} frame={f} light={env} flip opacity={0.9} />
          </Svg>
        </DepthLayer>
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 3C — Merantau high angle ringan: tokoh mengecil diagonal ke punggungan,
 * Dayang kecil di pintu pondok kiri-belakang, senja barat kiri, bayangan
 * panjang ke kamera. h_c 3,2 · y_h 340 · f 1680 · awal z8 ppm210.
 * Kamera nyaris statis (drift tipis) — dunia tidak ikut menolong.
 * ===================================================================== */
export const SHOT_3C_FRAMES = 85;
export const SUB_TOP_3C = 1340;

export const Shot3C: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_3C_FRAMES - 1));
  const cam = cameraAt(f, {panXPerSec: 4, panYPerSec: -2, pushPerSec: 0.0022, startZoom: 1.0, focal: 14});
  const env = envLight(-0.92, 0.16, '#E0A05E', 0.36, '#F2C078', 1, 0.5);
  const shot: ShotCamera = makeShot({
    hc: 3.2, yh: 340, f: 1680, focusZ: 9,
    keyLight: {azimuthDeg: -82, elevationDeg: 13},
  });
  const away = ease(t);
  const figZ = lerp(8, 15.3, away);
  const figX = lerp(-0.7, 1.25, away);
  const glance = seg(f, 52, 62) * (1 - seg(f, 70, 80)); // sekali menoleh ke pondok
  const objects: DepthObject[] = [
    figObj('dayang-pondok', 18.7, -3.35, 1.58, 0.5, (p) => (
      <CharAt p={p} kind="dayang" pose="sedih" viewYaw={58} expression="sedih"
        eyeline={{x: 0.8, y: 0.1}} blink={blinkAt(f / 30, 7)}
        light={{fromX: -0.85, fromY: -0.3, rim: '#F2C078', intensity: 0.85}} />
    )),
    figObj('sangkuriang', figZ, figX, 1.7, 0.52, (p) => (
      <CharAt p={p} kind="sangkuriang" pose="merantau" poseT={(f / 30) * 0.66 % 1}
        viewYaw={lerp(132, 74, glance)} expression="sedih" sarung
        eyeline={{x: -0.7, y: 0.25}} blink={blinkAt(f / 30, 5)}
        light={{fromX: -0.9, fromY: -0.25, rim: '#F2C078', intensity: 0.9}} />
    )),
    vegObj('rumput-jalan', 6.4, -1.5, 0.4, 1.0, 214, '#3E5234', '#22301E'),
    vegObj('rumput-kanan', 5.8, 1.45, 0.44, 1.05, 215, '#3E5234', '#22301E'),
  ];
  checkScene('3C', objects);
  return (
    <AbsoluteFill style={{background: '#8FA3B0'}}>
      <ShotPost grade="tealOrange" frame={f} bloomThreshold={0.74}>
        <DepthLayer z={42} camera={cam} dofStrength={0.09}>
          <Svg>
            <MeshGradient x={-220} y={-220} w={W + 440} h={H + 440}
              stops={[
                {offset: 0, color: '#7E97A8'}, {offset: 0.34, color: '#D9C9A8'},
                {offset: 0.52, color: '#F2C078'}, {offset: 0.66, color: '#C97E46'},
                {offset: 1, color: '#2A2016'},
              ]}
              blobs={[
                {cx: 150, cy: 520, r: 560, color: '#E08A3E', opacity: 0.78},
                {cx: 1020, cy: 520, r: 460, color: '#7E94A4', opacity: 0.22},
              ]} />
            <BrushField x={-200} y={-60} w={W + 400} h={1020}
              colors={['#A8BCC4', '#D9C9A8', '#F2C078', '#8FA3B0']} count={420}
              angleDeg={-6} flow={30} lenMin={36} lenMax={150} widthMin={5} widthMax={16}
              opacity={0.48} seed={201} />
            <ellipse cx={1020} cy={560} rx={430} ry={320} fill="#8FA3B0" opacity={0.34}
              style={{mixBlendMode: 'screen'}} />
          </Svg>
          <SunDisc x={152} y={468} r={50} frame={f} color="#F7C078" />
        </DepthLayer>
        <DepthLayer z={26} camera={cam} dofStrength={0.09}>
          <Svg>
            <RidgeLayer x={540} y={800} width={1750} height={500} atmosphere={0.52}
              skyColor="#A8BCC4" seed={203} light={env} base="#4E5E63" jagged={0.45} />
            <RidgeLayer x={540} y={920} width={1650} height={440} atmosphere={0.32}
              skyColor="#A8BCC4" seed={205} light={env} base="#33463E" jagged={0.55} />
          </Svg>
        </DepthLayer>
        <VolumetricFog y={850} height={190} color="#D9C9A8" opacity={0.26} frame={f} seed={79}
          scatter={{x: 168, color: '#F2C078', radius: 400, intensity: 0.55}} />
        <DepthLayer z={12} camera={cam} dofStrength={0.06}>
          <Svg>
            <Tree species="jamuju" x={70} y={960} scale={1.2} seed={206} frame={f} light={env} />
            <Tree species="puspa" x={1006} y={950} scale={1.25} seed={207} frame={f} light={env} />
            <BambooClump x={892} y={980} scale={0.95} seed={208} frame={f} light={env} />
            <GroundBand x={540} y={880} width={1550} depth={1120} seed={209} frame={f}
              light={env} base="#2C4038" />
            <BrushField x={-160} y={940} w={W + 320} h={980}
              colors={['#1E2A1E', '#33463E', '#4E5E46', '#141E16']} count={520}
              angleDeg={4} flow={30} lenMin={30} lenMax={130} widthMin={5} widthMax={15}
              opacity={0.52} seed={210} />
            {/* pondok + lampu pintu kiri-belakang */}
            <PondokJolopong x={244} y={656} scale={0.56} seed={2} frame={f} light={env}
              lit smoke doorOpen={1} />
            <Tree species="beringin" x={88} y={1010} scale={1.15} seed={211} frame={f} light={env} />
            <PagarBambu x={296} y={1006} width={300} seed={212} light={env} />
          </Svg>
          <ControlledBloom x={244} y={596} radius={130} color="#FFB35C" intensity={0.6}
            frame={f} flickerSeed={17} />
        </DepthLayer>
        <DepthLayer z={0} camera={cam}>
          <Svg>
            <LightPool x={330} y={1180} rx={520} ry={190} color="#E0A05E" intensity={0.42} frame={f} />
            <DirtPath x={460} y={1920} length={980} widthNear={215} bend={240} seed={213}
              frame={f} light={env} />
            <Shrub kind="cantigi" x={162} y={1126} scale={1.25} seed={215} frame={f} light={env} />
          </Svg>
          <DepthStage shot={shot} objects={objects} frame={f} />
          <FallingLeaves frame={f} wind={{dir: 1, strength: 0.5}} area={{x: 60, y: 480, w: 860, h: 720}}
            avoidRects={[{x: 330, y: 560, w: 300, h: 460}]} />
          <BackgroundBirds frame={f} wind={{dir: 1, strength: 0.5}} area={{x: 80, y: 320, w: 760, h: 200}} />
        </DepthLayer>
        <DepthLayer z={-5} camera={cam} blurOverride={2.8}>
          <Svg>
            <path d="M-120,1920 L-120,1640 L620,1540 L820,1920 Z" fill="#10160F" opacity={0.94} />
            <GrassTuft x={206} y={1660} scale={1.9} width={250} blades={42} seed={217} frame={f} light={env} />
            <Shrub kind="talas" x={912} y={1720} scale={1.55} seed={218} frame={f} light={env} />
            <PandanLeaf x={-76} y={2120} scale={1.9} len={430} seed={219} frame={f} light={env} opacity={0.96} />
            <TreeFern x={1090} y={370} scale={1.8} seed={220} frame={f} light={env} opacity={0.9} />
          </Svg>
        </DepthLayer>
      </ShotPost>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * BEAT EKSPOR — durasi persis timing.ts; transisi tercatat shotlist:
 *  1A→1B cut on action (jin angkut berlanjut) · 1B→2A match dissolve
 *  bulan→titik peta (bulan menyusut di awal 2A) · 2A→2B match cut titik
 *  pondok→insert toropong→tilt wajah · 3A→3B cut tengah langkah ·
 *  3B→3C hard cut pagi→senja.
 * ===================================================================== */

const beatCues = (beatId: string): Cue[] => cuesFor(beatById(beatId));

export const BeatHookR4: React.FC = () => {
  useLoadFonts();
  const frame = useCurrentFrame();
  const cut = SHOT_1A_FRAMES;
  return (
    <AbsoluteFill>
      {frame < cut ? <Shot1A frame={frame} /> : <Shot1B frame={frame - cut} />}
      <SubtitleR4 cues={beatCues('hook')} frame={frame}
        top={frame < cut ? SUB_TOP_1A : SUB_TOP_1B} />
    </AbsoluteFill>
  );
};

export const BeatDayangR4: React.FC = () => {
  useLoadFonts();
  const frame = useCurrentFrame();
  const cut = SHOT_2A_FRAMES;
  return (
    <AbsoluteFill>
      {frame < cut ? <Shot2A frame={frame} /> : <Shot2B frame={frame - cut} />}
      <SubtitleR4 cues={beatCues('dayang')} frame={frame}
        top={frame < cut ? SUB_TOP_2A : SUB_TOP_2B} />
    </AbsoluteFill>
  );
};

export const BeatMerantauR4: React.FC = () => {
  useLoadFonts();
  const frame = useCurrentFrame();
  const cutB = SHOT_3A_FRAMES;
  const cutC = SHOT_3A_FRAMES + SHOT_3B_FRAMES;
  const top = frame < cutB ? SUB_TOP_3A : frame < cutC ? SUB_TOP_3B : SUB_TOP_3C;
  return (
    <AbsoluteFill>
      {frame < cutB ? (
        <Shot3A frame={frame} />
      ) : frame < cutC ? (
        <Shot3B frame={frame - cutB} />
      ) : (
        <Shot3C frame={frame - cutC} />
      )}
      <SubtitleR4 cues={beatCues('merantau')} frame={frame} top={top} />
    </AbsoluteFill>
  );
};
