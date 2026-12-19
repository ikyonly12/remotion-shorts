import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {assertPortrait, R3_CANVAS, SAFE} from './format';
import {cam, cameraAt, mergeKeyframes, EASE} from './camera';
import {DepthScene} from './DepthScene';
import {SubtitleR3} from './SubtitleR3';
import {ShotTransition, transitionProgress} from './transitions';
import {
  lightPreset, flickerAt, PracticalsLayer, CelestialHalo, FogLayer, GodRays,
  VignetteR3, SceneGrade, GrainR3, ContactShadow, CastShadow,
  type ShotLight,
} from './light';
import {Fireflies, FallingLeaves, Pollen, Embers, BackgroundBirds, Particles} from './fx';
import {
  DayangSumbi, Sangkuriang, SangkuriangAnak, Tumang, Jin, walkGroundSpeed,
  type CharacterLight,
} from './character';
import {
  Tree, BambooClump, TreeFern, Shrub, GrassTuft, PandanLeaf,
  RidgeLayer, Rock, RockCluster, GroundBand, DirtPath, Puddle, ShoreEdge,
  PondokJolopong, GedoganLoom, Jemuran, WadahSet, FirewoodStack, PagarBambu,
  PerahuRaksasa, Scaffold, Bendungan, Gelondongan, PapanStack,
  WaterSurface, PetaJabarRelief,
  type ShotLight as EnvShotLight,
} from './env';
import {beatById, cuesFor} from '../timing';
import {useLoadFonts} from '../fonts';

/**
 * SCENE-A RONDE 3 — shot 1A–3C komposisi vertikal 1080×1920.
 * Beat ekspor untuk integrasi: BeatHookR3 (169f), BeatDayangR3 (177f),
 * BeatMerantauR3 (241f) — durasi persis timing.ts, subtitle di dalam beat.
 * Shot menerima frame lokal shot eksplisit (0 = awal shot).
 * Shotlist + cahaya + transisi: shared/produksi/r3-shotlist-a.md.
 */

assertPortrait(R3_CANVAS.width, R3_CANVAS.height);
const W = R3_CANVAS.width;
const H = R3_CANVAS.height;
const SERIF = "'EB Garamond', Georgia, serif";
const DISPLAY = "'Playfair Display', Georgia, serif";

/* ---------- adapter tipe cahaya (penyelarasan di titik pakai) ----------
 * Kanonik: ShotLight dari light.tsx (key.angleDeg). env/types.ts memakai
 * ShotLight lokal (key.azimuth -1..1), karakter memakai CharacterLight
 * lokal (keyDir/keyColor/rimColor/shadowColor). Adapter kecil di sini;
 * light.tsx/character/env tidak diubah. ambientEnv: semantik env
 * (0 siang, 1 malam pekat) ditentukan eksplisit per shot. */
const toEnvLight = (l: ShotLight, ambientEnv: number): EnvShotLight => ({
  key: {
    azimuth: Math.cos((l.key.angleDeg * Math.PI) / 180),
    elevation: l.key.elevation,
    color: l.key.color,
    intensity: l.key.intensity,
  },
  fill: l.fill,
  rim: l.rim,
  practicals: l.practicals.map((p) => ({x: p.x, y: p.y, color: p.color, intensity: p.intensity})),
  wind: l.wind,
  ambient: ambientEnv,
});

const toCharLight = (
  l: ShotLight,
  over: Partial<CharacterLight> = {},
): CharacterLight => {
  const az = Math.cos((l.key.angleDeg * Math.PI) / 180);
  return {
    keyDir: az > 0.25 ? 1 : az < -0.25 ? -1 : 0,
    keyColor: l.key.color,
    rimColor: l.rim.color,
    shadowColor: l.fill.color,
    shadowStrength: 0.42,
    wind: l.wind,
    ...over,
  };
};

/* ---------- helper penempatan ---------- */
const SvgLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{position: 'absolute', inset: 0, overflow: 'visible'}}
  >
    {children}
  </svg>
);

const SkyGrad: React.FC<{id: string; stops: Array<[string, string]>}> = ({id, stops}) => (
  <SvgLayer>
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
        {stops.map(([off, col], i) => (
          <stop key={i} offset={off} stopColor={col} />
        ))}
      </linearGradient>
    </defs>
    <rect x={-360} y={-360} width={W + 720} height={H + 720} fill={`url(#${id})`} />
  </SvgLayer>
);

const Stars: React.FC<{count?: number; seed?: number; maxY?: number; opacity?: number}> = ({
  count = 90, seed = 7, maxY = 780, opacity = 1,
}) => (
  <SvgLayer>
    {Array.from({length: count}, (_, i) => {
      const x = ((i * 173 + seed * 61) % 1240) - 80;
      const y = ((i * 97 + seed * 37) % maxY) - 40;
      return (
        <circle key={i} cx={x} cy={y} r={1.3 + (i % 3) * 0.9} fill="#E8EFEA"
          opacity={(0.3 + (i % 5) * 0.13) * opacity} />
      );
    })}
  </SvgLayer>
);

/** Bulan konsisten Ø (r 56) + halo; posisi per shot dicatat di shotlist. */
const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 56}) => (
  <SvgLayer>
    <CelestialHalo x={x} y={y} radius={r * 2.9} color="#D8E4E2" intensity={0.5} />
    <circle cx={x} cy={y} r={r} fill="#EAF0E4" />
    <circle cx={x - r * 0.34} cy={y - r * 0.28} r={r * 0.18} fill="#C8D2C4" opacity={0.8} />
    <circle cx={x + r * 0.36} cy={y + r * 0.34} r={r * 0.13} fill="#C8D2C4" opacity={0.7} />
    <circle cx={x + r * 0.1} cy={y - r * 0.52} r={r * 0.1} fill="#C8D2C4" opacity={0.55} />
  </SvgLayer>
);

const SunDisc: React.FC<{x: number; y: number; r?: number; color?: string}> = ({
  x, y, r = 46, color = '#FFEDBE',
}) => (
  <SvgLayer>
    <CelestialHalo x={x} y={y} radius={r * 4.2} color="#F2C078" intensity={0.9} />
    <circle cx={x} cy={y} r={r} fill={color} />
  </SvgLayer>
);

/** Obor tanah: tiang + api flicker sinkron glow PracticalsLayer. */
const Torch: React.FC<{x: number; groundY: number; h?: number; frame: number; seed?: number}> = ({
  x, groundY, h = 210, frame, seed = 11,
}) => {
  const fl = flickerAt(frame, seed);
  const topY = groundY - h;
  const sway = fl.dx * 0.6;
  return (
    <g>
      <ContactShadow x={x} y={groundY + 4} rx={34} opacity={0.65} />
      <path d={`M${x - 8},${groundY} L${x - 4},${topY + 26} L${x + 5},${topY + 26} L${x + 9},${groundY} Z`} fill="#3A2A1E" />
      <path d={`M${x - 13},${topY + 30} L${x + 14},${topY + 30} L${x + 9},${topY + 8} L${x - 9},${topY + 8} Z`} fill="#2A1E14" />
      <g transform={`translate(${sway} 0) scale(1 ${0.94 + fl.intensity * 0.1})`} style={{transformOrigin: `${x}px ${topY + 12}px`}}>
        <path d={`M${x},${topY - 62} Q${x + 24},${topY - 18} ${x + 13},${topY + 10} Q${x},${topY + 22} ${x - 13},${topY + 10} Q${x - 22},${topY - 20} ${x},${topY - 62} Z`} fill="#E8912D" opacity={0.96} />
        <path d={`M${x},${topY - 36} Q${x + 13},${topY - 10} ${x + 7},${topY + 10} Q${x},${topY + 16} ${x - 7},${topY + 10} Q${x - 12},${topY - 12} ${x},${topY - 36} Z`} fill="#FFD98A" />
      </g>
    </g>
  );
};

/** Jangkar figur manusia: cx tengah, groundY garis tanah, heightPx tinggi figur. */
const figPos = (cx: number, groundY: number, heightPx: number, totalH = 670): React.CSSProperties => {
  const s = heightPx / totalH;
  return {position: 'absolute', left: cx - 350 * s, top: groundY - 790 * s};
};
const jinPos = (cx: number, groundY: number, heightPx: number, variantH: number): React.CSSProperties => {
  const s = heightPx / variantH;
  return {position: 'absolute', left: cx - 310 * s, top: groundY - 790 * s};
};
const tumangPos = (cx: number, groundY: number, heightPx: number): React.CSSProperties => {
  const s = heightPx / 340;
  return {position: 'absolute', left: cx - 280 * s, top: groundY - 380 * s};
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Grading + vignette + grain penutup shot (di fx, di bawah subtitle). */
const FinishFx: React.FC<{light: ShotLight; frame: number; grain?: number; vignette?: number}> = ({light, frame, grain = 0.05, vignette = 0.32}) => (
  <>
    {light.grade ? <SceneGrade color={light.grade.color} opacity={light.grade.opacity} /> : null}
    <VignetteR3 strength={vignette} />
    <GrainR3 frame={frame} opacity={grain} />
  </>
);

/* =====================================================================
 * 1A — HOOK MALAM: lambung raksasa mendominasi, jin bekerja, obor.
 * 91 frame. Tilt/pedestal mengungkap tinggi lambung + pull-out reveal.
 * ===================================================================== */
export const SHOT_1A_FRAMES = 91;
const light1A: ShotLight = lightPreset('malamBulanObor', {
  key: {angleDeg: 128, elevation: 0.55, color: '#EAF4F2', intensity: 1.15},
  fill: {color: '#1E3A4A', intensity: 0.42},
  rim: {color: '#F0A24A', intensity: 0.95},
  wind: {dir: 1, strength: 0.32},
  skyColor: '#1E3A4A',
  ambient: 0.2,
  grade: {color: '#12262B', opacity: 0.14},
  practicals: [
    {x: 196, y: 952, kind: 'obor', color: '#E8912D', intensity: 1.4, radius: 620, seed: 11},
    {x: 872, y: 972, kind: 'obor', color: '#E8912D', intensity: 1.35, radius: 600, seed: 23},
    {x: 318, y: 356, kind: 'bulan', color: '#D8E4E2', intensity: 0.75, radius: 460, seed: 3},
  ],
});

export const Shot1A: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_1A_FRAMES - 1));
  const camera = cameraAt(f, mergeKeyframes(
    cam.pullOut(0, SHOT_1A_FRAMES, 1.07, 0.99),
    cam.tilt(0, SHOT_1A_FRAMES, 96, -46, EASE.smooth),
  ), {drift: {seed: 101}});
  const env = toEnvLight(light1A, 0.42);
  const char = toCharLight(light1A, {
    keyDir: 1, keyColor: '#E8912D', rimColor: '#F0A24A', shadowColor: '#1E3A4A', shadowStrength: 0.5,
  });
  // Jin pengangkut berjalan bolak-balik depan lambung (cut on action ke 1B).
  const jinWalk = (phase: number, from: number, to: number) => {
    const cyc = ((f / 30) * 0.16 + phase) % 2;
    const k = cyc < 1 ? cyc : 2 - cyc;
    return {x: lerp(from, to, easeInOut(k)), flip: cyc >= 1};
  };
  const j1 = jinWalk(0, 660, 880);
  const j2 = jinWalk(0.55, 420, 210);
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#1E3A4A"
        sky={<SkyGrad id="sky1a" stops={[['0%', '#050B14'], ['34%', '#0E1B2E'], ['52%', '#35606E'], ['68%', '#7FB2C2'], ['82%', '#35606E'], ['100%', '#050B14']]} />}
        layers={[
          {preset: 'celestial', noDof: true, children: (<><Stars seed={3} /><Moon x={318} y={356} /></>)},
          {preset: 'farMountain', children: (
            <SvgLayer><RidgeLayer x={540} y={1020} width={1700} height={460} atmosphere={0.5} skyColor="#1E3A4A" seed={51} light={env} base="#1C3342" /></SvgLayer>
          )},
          {preset: 'midHill', children: (
            <SvgLayer><RidgeLayer x={300} y={1100} width={1500} height={380} atmosphere={0.28} skyColor="#1E3A4A" seed={53} light={env} base="#16262B" /></SvgLayer>
          )},
          {preset: 'farForest', children: (
            <SvgLayer>
              <Tree species="jamuju" x={70} y={1090} scale={1.15} seed={52} frame={f} light={env} />
              <Tree species="puspa" x={1010} y={1080} scale={1.2} seed={54} frame={f} light={env} />
              <BambooClump x={905} y={1110} scale={0.9} seed={55} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'midSet', children: (
            <SvgLayer>
              <Tree species="saninten" x={120} y={1140} scale={1.1} seed={58} frame={f} light={env} />
              <Tree species="beringin" x={990} y={1150} scale={1.05} seed={56} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              <SvgLayer>
                <GroundBand x={540} y={1108} width={1500} depth={880} seed={5} frame={f} light={env} base="#4A4234" grass={0} />
                <CastShadow x={540} y={1146} height={360} width={980} light={light1A} opacity={0.5} />
                <PerahuRaksasa x={545} y={1252} scale={2.35} seed={3} frame={f} light={env} progress={0.82 + t * 0.06} />
                <path d="M-160,930 Q545,1130 1250,880" fill="none" stroke="#EAF4F2" strokeWidth={9} opacity={0.8} />
                <path d="M-100,1010 Q545,1206 1190,958" fill="none" stroke="#FFB35C" strokeWidth={6} opacity={0.65} />
                <ellipse cx={210} cy={1246} rx={380} ry={110} fill="#FFB35C" opacity={0.24} />
                <ellipse cx={860} cy={1256} rx={360} ry={104} fill="#FFB35C" opacity={0.22} />
                <path d="M-180,860 Q-60,1080 240,1186 Q545,1276 850,1186 Q1150,1080 1260,830 Q1120,1010 850,1096 Q545,1180 240,1096 Q-40,1010 -180,860 Z" fill="#101C26" />
                <path d="M-180,860 Q-40,1010 240,1096 Q545,1180 850,1096 Q1120,1010 1260,830" fill="none" stroke="#EAF4F2" strokeWidth={8} opacity={0.75} />
                <path d="M-90,960 Q240,1130 545,1196 Q850,1130 1170,940" fill="none" stroke="#E8912D" strokeWidth={5} opacity={0.55} />
                <path d="M0,1046 Q280,1196 545,1246 Q810,1196 1080,1030" fill="none" stroke="#2A4A54" strokeWidth={6} opacity={0.8} />
                <Scaffold x={856} y={1168} width={258} levels={3} seed={9} light={env} />
                <WaterSurface x={540} y={1472} width={1500} depth={540} seed={12} frame={f} light={env} skyColor="#A8CCD6" deepColor="#050B14" moonGlitterX={-222} reflections={[{x: -344, color: '#E8912D', width: 34, strength: 0.85}, {x: 332, color: '#E8912D', width: 30, strength: 0.8}]} />
                <Gelondongan x={250} y={1206} scale={0.85} seed={5} light={env} />
                <PapanStack x={120} y={1240} scale={0.9} seed={6} light={env} />
                <RockCluster x={700} y={1230} count={3} spread={360} seed={57} frame={f} light={env} />
                <Torch x={196} groundY={1168} h={216} frame={f} seed={11} />
                <Torch x={872} groundY={1184} h={212} frame={f} seed={23} />
              </SvgLayer>
              <div style={jinPos(j1.x, 1172, 312, 700)}>
                <Jin variant={1} pose="angkut" flip={j1.flip} height={312} frame={f} light={char} seed={31} />
              </div>
              <div style={jinPos(j2.x, 1196, 288, 640)}>
                <Jin variant={3} pose="angkut" flip={!j2.flip} height={288} frame={f} light={char} seed={37} />
              </div>
              <div style={jinPos(560, 1152, 250, 520)}>
                <Jin variant={2} pose="berdiri" height={250} frame={f} light={char} seed={41} />
              </div>
              {/* Sangkuriang kecil kontras skala, memimpin di depan lambung */}
              <div style={figPos(330, 1206, 262, 685)}>
                <Sangkuriang pose="memimpin" expression="tegas" height={262} frame={f} light={char} seed={5} sleevesRolled />
              </div>
              <PracticalsLayer light={light1A} frame={f} />
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <GrassTuft x={180} y={1560} scale={1.7} width={220} blades={36} seed={61} frame={f} light={env} />
              <Rock x={920} y={1600} w={300} h={190} seed={62} light={env} />
              <Shrub kind="pakis" x={90} y={1700} scale={1.5} seed={63} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'extremeForeground', children: (
            <SvgLayer>
              <PandanLeaf x={-30} y={2020} scale={1.7} len={380} seed={64} frame={f} light={env} opacity={0.95} />
              <PandanLeaf x={1110} y={2060} scale={1.5} len={340} seed={65} frame={f} light={env} flip opacity={0.95} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <FogLayer y={1040} height={180} color="#2A4A54" opacity={0.16} wind={light1A.wind} frame={f} seed={71} />
            <Fireflies frame={f} wind={light1A.wind} area={{x: 60, y: 700, w: 880, h: 420}} avoidRects={[{x: 250, y: 840, w: 200, h: 200}]} />
            <Embers frame={f} wind={light1A.wind} area={{x: 196, y: 940, w: 10, h: 10}} />
            <FinishFx light={light1A} frame={f} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 1B — REVEAL BENDUNGAN + DANAU + BULAN. 78 frame.
 * Pull-out + tilt air→bulan; timur memucat sangat tipis (deadline).
 * ===================================================================== */
export const SHOT_1B_FRAMES = 78;
const light1B: ShotLight = lightPreset('malamBulanObor', {
  key: {angleDeg: 122, elevation: 0.6, color: '#EAF4F2', intensity: 1.15},
  fill: {color: '#1E3A4A', intensity: 0.45},
  rim: {color: '#F0A24A', intensity: 0.9},
  wind: {dir: 1, strength: 0.28},
  skyColor: '#1E3A4A',
  ambient: 0.2,
  grade: {color: '#12262B', opacity: 0.12},
  practicals: [
    {x: 700, y: 430, kind: 'bulan', color: '#D8E4E2', intensity: 0.85, radius: 500, seed: 3},
    {x: 806, y: 1010, kind: 'obor', color: '#E8912D', intensity: 1.6, radius: 680, seed: 29},
  ],
});

export const Shot1B: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_1B_FRAMES - 1));
  const camera = cameraAt(f, mergeKeyframes(
    cam.pullOut(0, SHOT_1B_FRAMES, 1.06, 0.95),
    cam.tilt(0, SHOT_1B_FRAMES, 64, -72, EASE.smooth),
  ), {drift: {seed: 103}});
  const env = toEnvLight(light1B, 0.4);
  const char = toCharLight(light1B, {
    keyDir: 1, keyColor: '#D8E4E2', rimColor: '#F0A24A', shadowColor: '#1E3A4A', shadowStrength: 0.5,
  });
  const waterY = lerp(1112, 1072, easeInOut(t)); // air naik perlahan
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#1E3A4A"
        sky={(
          <AbsoluteFill>
            <SkyGrad id="sky1b" stops={[['0%', '#050B14'], ['34%', '#0E1B2E'], ['52%', '#35606E'], ['68%', '#6E9EAC'], ['82%', '#35606E'], ['100%', '#0A1E30']]} />
            {/* timur (kanan) memucat sangat tipis — deadline fajar */}
            <div style={{
              position: 'absolute', inset: 0, opacity: 0.8 + t * 0.2,
              background: 'radial-gradient(ellipse 62% 34% at 94% 50%, rgba(200,180,144,0.55) 0%, rgba(126,143,160,0.28) 45%, rgba(126,143,160,0) 72%)',
            }} />
          </AbsoluteFill>
        )}
        layers={[
          {preset: 'celestial', noDof: true, children: (<><Stars seed={9} opacity={0.85} /><Moon x={700} y={430} /></>)},
          {preset: 'farMountain', children: (
            <SvgLayer><RidgeLayer x={540} y={1000} width={1800} height={500} atmosphere={0.48} skyColor="#1E3A4A" seed={81} light={env} base="#1C3342" /></SvgLayer>
          )},
          {preset: 'midHill', children: (
            <SvgLayer>
              <RidgeLayer x={180} y={1080} width={1200} height={420} atmosphere={0.26} skyColor="#1E3A4A" seed={83} light={env} base="#16262B" />
              <RidgeLayer x={940} y={1070} width={1100} height={400} atmosphere={0.26} skyColor="#1E3A4A" seed={85} light={env} base="#182A30" />
            </SvgLayer>
          )},
          {preset: 'farForest', children: (
            <SvgLayer>
              <Tree species="jamuju" x={60} y={1090} scale={1.1} seed={86} frame={f} light={env} />
              <Tree species="puspa" x={1024} y={1080} scale={1.15} seed={87} frame={f} light={env} />
              <BambooClump x={150} y={1110} scale={0.85} seed={88} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'midSet', children: (
            <SvgLayer>
              <Bendungan x={560} y={1116} width={820} height={270} seed={7} frame={f} light={env} seep={0.9} />
              <Gelondongan x={300} y={1128} scale={0.9} seed={89} light={env} />
              <RockCluster x={880} y={1130} count={4} spread={380} seed={90} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              <SvgLayer>
                <WaterSurface
                  x={540} y={waterY} width={1500} depth={900} seed={8} frame={f} light={env}
                  skyColor="#8FBCC9" deepColor="#0A1E30" moonGlitterX={160}
                  reflections={[{x: 266, color: '#F0A24A', width: 38, strength: 0.9}]}
                  ripples={[{x: -180, y: 300, t0: f - 30}, {x: 240, y: 480, t0: f - 52}]}
                />
                <ShoreEdge x={540} y={1860} width={1500} depth={110} seed={9} frame={f} light={env} />
                <Torch x={806} groundY={1124} h={196} frame={f} seed={29} />
                <Rock x={150} y={1210} w={240} h={160} seed={91} light={env} />
              </SvgLayer>
              {/* jin mendorong batu di bendungan */}
              <div style={jinPos(486, 1046, 196, 600)}>
                <Jin variant={5} pose="angkut" height={196} frame={f} light={char} seed={43} />
              </div>
              <div style={jinPos(640, 1058, 182, 640)}>
                <Jin variant={3} pose="jalan" flip height={182} frame={f} light={char} seed={47} />
              </div>
              {/* Sangkuriang kecil menunjuk timur (deadline) */}
              <div style={figPos(268, 1136, 252, 685)}>
                <Sangkuriang pose="memimpin" expression="tegas" height={252} frame={f} light={char} seed={5} sleevesRolled />
              </div>
              <PracticalsLayer light={light1B} frame={f} />
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <RockCluster x={300} y={1680} count={4} spread={560} seed={92} frame={f} light={env} submerge={0.55} />
              <Shrub kind="pakis" x={960} y={1740} scale={1.4} seed={93} frame={f} light={env} />
              <GrassTuft x={140} y={1820} scale={1.6} width={200} blades={34} seed={94} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'extremeForeground', children: (
            <SvgLayer>
              <PandanLeaf x={-40} y={2040} scale={1.6} len={360} seed={95} frame={f} light={env} opacity={0.95} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <FogLayer y={980} height={160} color="#2A4A54" opacity={0.18} wind={light1B.wind} frame={f} seed={73} />
            <Fireflies frame={f} wind={light1B.wind} area={{x: 60, y: 760, w: 860, h: 340}} />
            <FinishFx light={light1B} frame={f} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 2A — PETA JAWA BARAT RELIEF + KARTU JUDUL. 59 frame.
 * Match cut bulan 1B (700,430) → cakram pucat memudar di atas peta.
 * Rute Citarum tergambar beranimasi. Bukan luar ruang: layer grafis.
 * ===================================================================== */
export const SHOT_2A_FRAMES = 59;
const light2A: ShotLight = lightPreset('siangHutan', {
  key: {angleDeg: 80, elevation: 0.7, color: '#F2E8D0', intensity: 0.7},
  fill: {color: '#16281E', intensity: 0.4},
  rim: {color: '#C9A86A', intensity: 0.6},
  wind: {dir: 1, strength: 0.15},
  skyColor: '#16281E',
  ambient: 0.35,
  grade: {color: '#101F16', opacity: 0.1},
  practicals: [],
});

export const Shot2A: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_2A_FRAMES - 1));
  const camera = cameraAt(f, mergeKeyframes(
    cam.pushIn(0, SHOT_2A_FRAMES, 1.0, 1.045),
    cam.tilt(0, SHOT_2A_FRAMES, 18, -14, EASE.smooth),
  ), {drift: {seed: 107}});
  const route = clamp01(0.12 + easeInOut(t) * 0.88);
  const moonFade = clamp01(1 - f / 14);
  const titleIn = easeInOut(clamp01(f / 16));
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#16281E"
        background="#101F16"
        sky={(
          <div style={{
            position: 'absolute', inset: -360,
            background: 'radial-gradient(ellipse 72% 48% at 50% 40%, #2E5238 0%, #16281E 55%, #050D08 100%)',
          }} />
        )}
        layers={[
          {preset: 'farForest', atmosphere: 0.12, children: (
            <SvgLayer>
              {/* kontur dekoratif samar di latar kartu */}
              {[0, 1, 2, 3].map((i) => (
                <path key={i} fill="none" stroke="#2E4A38" strokeWidth={2} opacity={0.75 - i * 0.12}
                  d={`M${-120},${1500 + i * 90} C260,${1380 + i * 90} 520,${1600 + i * 80} 820,${1460 + i * 90} C980,${1390 + i * 90} 1120,${1480 + i * 90} 1220,${1440 + i * 90}`} />
              ))}
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              <SvgLayer>
                <g opacity={titleIn} transform={`translate(0 ${(1 - titleIn) * 26})`}>
                  <text x={470} y={318} fontFamily={SERIF} fontSize={37} letterSpacing={13} fill="#C9A86A" textAnchor="middle">TANAH SUNDA</text>
                  <text x={470} y={428} fontFamily={DISPLAY} fontSize={88} fontWeight={700} fill="#F2E8D0" textAnchor="middle">Legenda</text>
                  <text x={470} y={528} fontFamily={DISPLAY} fontSize={88} fontWeight={700} fill="#F2E8D0" textAnchor="middle">Sangkuriang</text>
                  <line x1={250} y1={566} x2={690} y2={566} stroke="#C9A86A" strokeWidth={2.4} opacity={0.85} />
                  <circle cx={470} cy={566} r={5} fill="#C9A86A" />
                </g>
                <rect x={52} y={566} width={836} height={800} rx={28} fill="#E8DCC2" opacity={0.94} />
                <PetaJabarRelief x={30} y={586} width={880} height={690} routeProgress={route} showLabels frame={f} seed={2} />
                <text x={470} y={1408} fontFamily={SERIF} fontSize={34} fontStyle="italic" fill="#E8DCC2" textAnchor="middle" opacity={0.92}>
                  Gunung yang lahir dari perahu yang ditendang
                </text>
              </SvgLayer>
              {/* match cut: bulan 1B menyusut memudar jadi titik di peta */}
              {moonFade > 0 ? (
                <SvgLayer>
                  <circle cx={700} cy={430} r={56 * (0.55 + moonFade * 0.45)} fill="#EAF0E4" opacity={moonFade * 0.9} />
                  <circle cx={700} cy={430} r={150 * (0.6 + moonFade * 0.4)} fill="#D8E4E2" opacity={moonFade * 0.14} />
                </SvgLayer>
              ) : null}
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <PandanLeaf x={-60} y={2060} scale={1.5} len={330} seed={96} frame={f} light={toEnvLight(light2A, 0.25)} opacity={0.9} />
              <PandanLeaf x={1140} y={2080} scale={1.35} len={310} seed={97} frame={f} light={toEnvLight(light2A, 0.25)} flip opacity={0.9} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <Particles kind="debuBerkas" count={26} frame={f} wind={light2A.wind}
              area={{x: 90, y: 620, w: 780, h: 520}} color="#E8DCC2" opacity={0.5} />
            <FinishFx light={light2A} frame={f} grain={0.04} vignette={0.42} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 2B — DAYANG MENENUN GEDOGAN DI PONDOK JOLOPONG, SIANG. 118 frame.
 * Two-shot diagonal: Dayang besar kiri-depan, pondok kanan-belakang,
 * Tumang kanan-depan. God ray + debu, daun foreground ekstrem blur.
 * ===================================================================== */
export const SHOT_2B_FRAMES = 118;
const light2B: ShotLight = lightPreset('siangHutan', {
  key: {angleDeg: 102, elevation: 0.78, color: '#F2D98C', intensity: 1},
  fill: {color: '#5E7D5A', intensity: 0.45},
  rim: {color: '#F7E3B0', intensity: 0.75},
  wind: {dir: 1, strength: 0.45},
  skyColor: '#BFD9D2',
  ambient: 0.72,
  grade: {color: '#2F4F3A', opacity: 0.07},
  practicals: [],
});

export const Shot2B: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const camera = cameraAt(f, mergeKeyframes(
    cam.pushIn(0, SHOT_2B_FRAMES, 1.0, 1.055),
    cam.track(0, SHOT_2B_FRAMES, -42, 42),
  ), {drift: {seed: 109}});
  const env = toEnvLight(light2B, 0);
  const char = toCharLight(light2B, {shadowColor: '#2F4F3A', shadowStrength: 0.32});
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#BFD9D2"
        sky={<SkyGrad id="sky2b" stops={[['0%', '#BFD9D2'], ['55%', '#DCE4C4'], ['100%', '#E9E4C4']]} />}
        layers={[
          {preset: 'celestial', noDof: true, children: <SunDisc x={300} y={330} r={24} color="#FFF3D0" />},
          {preset: 'farMountain', children: (
            <SvgLayer><RidgeLayer x={540} y={940} width={1700} height={440} atmosphere={0.62} skyColor="#BFD9D2" seed={111} light={env} /></SvgLayer>
          )},
          {preset: 'midHill', children: (
            <SvgLayer><RidgeLayer x={540} y={1040} width={1600} height={380} atmosphere={0.4} skyColor="#BFD9D2" seed={113} light={env} /></SvgLayer>
          )},
          {preset: 'farForest', children: (
            <SvgLayer>
              <Tree species="puspa" x={80} y={1080} scale={1.2} seed={114} frame={f} light={env} />
              <Tree species="saninten" x={990} y={1070} scale={1.15} seed={115} frame={f} light={env} />
              <Tree species="jamuju" x={830} y={1040} scale={0.95} seed={116} frame={f} light={env} />
              <BambooClump x={200} y={1100} scale={0.9} seed={117} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'midSet', children: (
            <SvgLayer>
              <GroundBand x={540} y={1010} width={1500} depth={980} seed={118} frame={f} light={env} base="#5C7048" />
              <CastShadow x={620} y={1118} height={520} width={640} light={light2B} opacity={0.42} />
              <PondokJolopong x={628} y={1120} scale={1.12} seed={2} frame={f} light={env} lit={false} smoke doorOpen={0.7} />
              <Tree species="beringin" x={96} y={1160} scale={1.25} seed={119} frame={f} light={env} />
              <Jemuran x={150} y={1230} scale={0.85} seed={120} frame={f} light={env} clothColors={['#E8DCC2', '#7D8B5F', '#8A5A33']} />
              <FirewoodStack x={900} y={1210} scale={0.95} seed={121} light={env} />
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              <SvgLayer>
                <GroundBand x={540} y={1120} width={1500} depth={860} seed={122} frame={f} light={env} base="#6E7A4C" />
                <PagarBambu x={836} y={1316} width={300} seed={123} light={env} />
                <GedoganLoom x={252} y={1214} scale={0.92} seed={133} frame={f} light={env} clothColor="#2E4057" />
                <WadahSet x={852} y={1206} scale={0.95} seed={124} light={env} />
                <Puddle x={250} y={1330} w={260} seed={125} frame={f} light={env} skyColor="#BFD9D2" />
              </SvgLayer>
              {/* Dayang menenun gedogan — tangan pegang toropong (pose karakter) */}
              <div style={figPos(408, 1168, 600, 670)}>
                <DayangSumbi pose="menenun" expression="senang" height={600} frame={f} light={char} seed={7} />
              </div>
              <div style={tumangPos(742, 1176, 232)}>
                <Tumang pose="duduk" flip height={232} frame={f} light={char} seed={13} />
              </div>
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <GrassTuft x={220} y={1580} scale={1.7} width={230} blades={38} seed={126} frame={f} light={env} />
              <Shrub kind="talas" x={880} y={1620} scale={1.45} seed={127} frame={f} light={env} />
              <Rock x={120} y={1720} w={260} h={170} seed={128} light={env} />
              <TreeFern x={960} y={1760} scale={1.3} seed={129} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'extremeForeground', children: (
            <SvgLayer>
              {/* daun ekstrem blur membingkai atas-kiri + bawah-kanan */}
              <PandanLeaf x={-90} y={210} scale={2.1} len={460} seed={130} frame={f} light={env} opacity={0.96} />
              <PandanLeaf x={1170} y={2140} scale={1.9} len={420} seed={131} frame={f} light={env} flip opacity={0.96} />
              <TreeFern x={1060} y={420} scale={1.9} seed={132} frame={f} light={env} opacity={0.92} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <GodRays originX={330} originY={240} angleDeg={70} length={1250} spreadDeg={34} count={6}
              color="#F2D98C" opacity={0.22} frame={f} seed={141} dust dustCount={70} />
            <Pollen frame={f} wind={light2B.wind} area={{x: 80, y: 520, w: 840, h: 600}}
              avoidRects={[{x: 300, y: 560, w: 240, h: 260}]} />
            <BackgroundBirds frame={f} wind={light2B.wind} area={{x: 60, y: 300, w: 820, h: 220}} />
            <FinishFx light={light2B} frame={f} grain={0.04} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 3A — ANAK BERBURU → TUMBUH PEMUDA (dissolve waktu dalam shot). 91f.
 * Pagi emas timur kanan. Track mengikuti; akhir push-in ke pemuda
 * (persiapan cut push-in ke CU 3B).
 * ===================================================================== */
export const SHOT_3A_FRAMES = 91;
const light3A: ShotLight = lightPreset('pagiEmas', {
  key: {angleDeg: 52, elevation: 0.3, color: '#EFC978', intensity: 1},
  fill: {color: '#7E97A3', intensity: 0.42},
  rim: {color: '#FFE9B0', intensity: 0.95},
  wind: {dir: -1, strength: 0.34},
  skyColor: '#CFE0D8',
  ambient: 0.62,
  grade: {color: '#EFC978', opacity: 0.06},
  practicals: [{x: 856, y: 372, kind: 'matahari', color: '#F0DCA8', intensity: 0.8, radius: 460, seed: 5}],
});

export const Shot3A: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const camera = cameraAt(f, mergeKeyframes(
    cam.track(0, SHOT_3A_FRAMES, 46, -52),
    cam.pushIn(58, 33, 1.0, 1.16),
    cam.tilt(0, SHOT_3A_FRAMES, 26, -20, EASE.smooth),
  ), {drift: {seed: 149}});
  const env = toEnvLight(light3A, 0.08);
  const char = toCharLight(light3A, {shadowColor: '#3E5F43', shadowStrength: 0.34});
  // Dissolve waktu f38–60: anak membesar jadi pemuda.
  const grow = easeInOut(clamp01((f - 38) / 22));
  const childH = lerp(448, 600, grow);
  const youthH = lerp(520, 648, grow);
  const youthX = 470 + walkGroundSpeed(648, 1.9) * Math.max(0, f - 60) / 30 * 0.55;
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#CFE0D8"
        sky={<SkyGrad id="sky3a" stops={[['0%', '#CFE0D8'], ['58%', '#E8E4C0'], ['100%', '#F0DCA8']]} />}
        layers={[
          {preset: 'celestial', noDof: true, children: <SunDisc x={856} y={372} r={44} color="#FFF3D0" />},
          {preset: 'farMountain', children: (
            <SvgLayer><RidgeLayer x={540} y={920} width={1700} height={430} atmosphere={0.64} skyColor="#CFE0D8" seed={151} light={env} /></SvgLayer>
          )},
          {preset: 'midHill', children: (
            <SvgLayer><RidgeLayer x={540} y={1020} width={1600} height={380} atmosphere={0.4} skyColor="#CFE0D8" seed={153} light={env} /></SvgLayer>
          )},
          {preset: 'farForest', children: (
            <SvgLayer>
              <Tree species="puspa" x={90} y={1060} scale={1.25} seed={154} frame={f} light={env} />
              <Tree species="saninten" x={700} y={1040} scale={1.05} seed={155} frame={f} light={env} />
              <Tree species="jamuju" x={990} y={1050} scale={1.1} seed={156} frame={f} light={env} />
              <BambooClump x={250} y={1080} scale={0.9} seed={157} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'midSet', children: (
            <SvgLayer>
              <GroundBand x={540} y={1000} width={1500} depth={980} seed={158} frame={f} light={env} base="#4A5A3A" />
              <Tree species="pasang" x={130} y={1140} scale={1.35} seed={159} frame={f} light={env} />
              <Tree species="aren" x={960} y={1120} scale={1.2} seed={160} frame={f} light={env} />
              <Rock x={820} y={1170} w={250} h={170} seed={161} light={env} />
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              <SvgLayer>
                <GroundBand x={540} y={1116} width={1500} depth={860} seed={162} frame={f} light={env} base="#4A5A3A" />
                <DirtPath x={430} y={1760} length={620} widthNear={200} bend={195} seed={163} frame={f} light={env} />
                <Shrub kind="pakis" x={190} y={1206} scale={1.25} seed={164} frame={f} light={env} />
                <Shrub kind="pakis" x={880} y={1226} scale={1.3} seed={165} frame={f} light={env} />
              </SvgLayer>
              {grow < 1 ? (
                <div style={{...figPos(408, 1164, childH, 462), opacity: 1 - grow}}>
                  <SangkuriangAnak pose="berburu" expression="tegas" height={childH} frame={f} light={char} seed={17} />
                </div>
              ) : null}
              {grow > 0 ? (
                <div style={{...figPos(youthX, 1164, youthH, 685), opacity: grow}}>
                  <Sangkuriang pose="jalan" expression="senang" height={youthH} frame={f} light={char} seed={5} />
                </div>
              ) : null}
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <GrassTuft x={200} y={1560} scale={1.7} width={230} blades={38} seed={166} frame={f} light={env} />
              <TreeFern x={930} y={1620} scale={1.35} seed={167} frame={f} light={env} />
              <Rock x={110} y={1740} w={280} h={180} seed={168} light={env} />
            </SvgLayer>
          )},
          {preset: 'extremeForeground', children: (
            <SvgLayer>
              <PandanLeaf x={-70} y={2080} scale={1.8} len={400} seed={169} frame={f} light={env} opacity={0.95} />
              <PandanLeaf x={1150} y={320} scale={1.7} len={380} seed={170} frame={f} light={env} flip opacity={0.92} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <GodRays originX={850} originY={330} angleDeg={118} length={1300} spreadDeg={30} count={5}
              color="#EFC978" opacity={0.13} frame={f} seed={171} dust dustCount={56} />
            <Pollen frame={f} wind={light3A.wind} area={{x: 80, y: 560, w: 820, h: 560}}
              avoidRects={[{x: 320, y: 600, w: 300, h: 300}]} />
            <FallingLeaves frame={f} wind={light3A.wind} area={{x: 60, y: 420, w: 860, h: 700}} />
            <BackgroundBirds frame={f} wind={light3A.wind} area={{x: 60, y: 300, w: 800, h: 200}} />
            <FinishFx light={light3A} frame={f} grain={0.04} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 3B — CU DAHI BEKAS LUKA. 65 frame. Wajah ±42% tinggi frame,
 * terminator melengkung (sistem karakter), push-in pelan.
 * ===================================================================== */
export const SHOT_3B_FRAMES = 65;
const light3B: ShotLight = lightPreset('pagiEmas', {
  key: {angleDeg: 48, elevation: 0.34, color: '#EFC978', intensity: 1},
  fill: {color: '#7E97A3', intensity: 0.4},
  rim: {color: '#FFE9B0', intensity: 1},
  wind: {dir: -1, strength: 0.3},
  skyColor: '#CFE0D8',
  ambient: 0.62,
  grade: {color: '#EFC978', opacity: 0.05},
  practicals: [{x: 880, y: 340, kind: 'matahari', color: '#F0DCA8', intensity: 0.7, radius: 520, seed: 5}],
});

export const Shot3B: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const camera = cameraAt(f, mergeKeyframes(
    cam.pushIn(0, SHOT_3B_FRAMES, 1.0, 1.11),
    cam.tilt(0, SHOT_3B_FRAMES, 12, -16, EASE.smooth),
  ), {drift: {seed: 173}});
  const env = toEnvLight(light3B, 0.08);
  const char = toCharLight(light3B, {shadowColor: '#3E5F43', shadowStrength: 0.36});
  // Wajah 35–55% tinggi frame: kepala 100/685 figur → height 5400 ⇒ wajah ≈788px (41%).
  const HFIG = 5400;
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#CFE0D8"
        sky={<SkyGrad id="sky3b" stops={[['0%', '#CFE0D8'], ['60%', '#E8E4C0'], ['100%', '#F0DCA8']]} />}
        layers={[
          {preset: 'celestial', noDof: true, children: <SunDisc x={880} y={340} r={42} color="#FFF3D0" />},
          {preset: 'farMountain', blur: 5, children: (
            <SvgLayer><RidgeLayer x={540} y={980} width={1700} height={460} atmosphere={0.6} skyColor="#CFE0D8" seed={181} light={env} /></SvgLayer>
          )},
          {preset: 'midHill', blur: 7, children: (
            <SvgLayer><RidgeLayer x={540} y={1100} width={1600} height={420} atmosphere={0.38} skyColor="#CFE0D8" seed={183} light={env} /></SvgLayer>
          )},
          {preset: 'farForest', blur: 9, children: (
            <SvgLayer>
              <Tree species="puspa" x={60} y={1160} scale={1.5} seed={184} frame={f} light={env} />
              <Tree species="saninten" x={1010} y={1140} scale={1.45} seed={185} frame={f} light={env} />
              <BambooClump x={220} y={1180} scale={1.1} seed={186} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'midSet', blur: 6, children: (
            <SvgLayer>
              <GroundBand x={540} y={1120} width={1500} depth={860} seed={187} frame={f} light={env} base="#4A5A3A" />
              <Tree species="pasang" x={90} y={1240} scale={1.5} seed={188} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              {/* bust CU: ground jauh di bawah frame, wajah tengah-atas */}
              <div style={figPos(452, 5770, HFIG, 685)}>
                <Sangkuriang pose="berdiri" expression="netral" angle="tiga-perempat"
                  height={HFIG} frame={f} light={char} seed={5} groundShadow={false} />
              </div>
              {/* bekas luka dahi ditegaskan: garis pucat tepi coklat, posisi sama 5A */}
              <SvgLayer>
                <path d="M500,556 Q552,528 612,540" fill="none" stroke="#F0D0A8" strokeWidth={15} strokeLinecap="round" />
              </SvgLayer>
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <GrassTuft x={180} y={1700} scale={1.8} width={240} blades={38} seed={189} frame={f} light={env} />
              <Shrub kind="pakis" x={920} y={1720} scale={1.5} seed={190} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'extremeForeground', children: (
            <SvgLayer>
              <PandanLeaf x={-80} y={2120} scale={1.9} len={420} seed={191} frame={f} light={env} opacity={0.95} />
              <PandanLeaf x={1160} y={260} scale={1.6} len={360} seed={192} frame={f} light={env} flip opacity={0.9} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <Pollen frame={f} wind={light3B.wind} area={{x: 60, y: 760, w: 860, h: 420}}
              avoidRects={[{x: 180, y: 240, w: 560, h: 820}]} />
            <FinishFx light={light3B} frame={f} grain={0.04} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * 3C — MERANTAU: jalan siklus penuh menjauh, pondok mengecil. 85f.
 * Senja barat kiri, daun gugur ikut angin, track kamera.
 * ===================================================================== */
export const SHOT_3C_FRAMES = 85;
const light3C: ShotLight = lightPreset('senja', {
  key: {angleDeg: 168, elevation: 0.16, color: '#E0A05E', intensity: 0.95},
  fill: {color: '#4E5E63', intensity: 0.42},
  rim: {color: '#F2C078', intensity: 0.9},
  wind: {dir: 1, strength: 0.5},
  skyColor: '#8FA3B0',
  ambient: 0.42,
  grade: {color: '#8FA3B0', opacity: 0.08},
  practicals: [{x: 176, y: 540, kind: 'matahari', color: '#E0A05E', intensity: 1.3, radius: 640, seed: 5}],
});

export const Shot3C: React.FC<{frame: number}> = ({frame}) => {
  const f = Math.max(0, frame);
  const t = clamp01(f / (SHOT_3C_FRAMES - 1));
  const camera = cameraAt(f, mergeKeyframes(
    cam.track(0, SHOT_3C_FRAMES, -34, 38),
    cam.tilt(0, SHOT_3C_FRAMES, 30, -34, EASE.smooth),
    cam.pullOut(0, SHOT_3C_FRAMES, 1.04, 0.97),
  ), {drift: {seed: 193}});
  const env = toEnvLight(light3C, 0.34);
  const char = toCharLight(light3C, {
    keyDir: -1, keyColor: '#E0A05E', rimColor: '#F2C078', shadowColor: '#2C4038', shadowStrength: 0.42,
  });
  // Menjauh di jalan setapak: mengecil + naik ke punggungan, siklus jalan penuh.
  const walkT = easeInOut(t);
  const figH = lerp(584, 404, walkT);
  const figX = lerp(438, 548, walkT);
  const figGround = lerp(1196, 1024, walkT);
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#8FA3B0"
        sky={(
          <AbsoluteFill>
            <SkyGrad id="sky3c" stops={[['0%', '#A8BCC4'], ['36%', '#D9C9A8'], ['60%', '#F2C078'], ['78%', '#E0A05E'], ['100%', '#3A2E20']]} />
            <div style={{
              position: 'absolute', inset: 0,
              background: 'radial-gradient(ellipse 60% 36% at 8% 34%, rgba(224,160,94,0.5) 0%, rgba(224,160,94,0) 70%)',
            }} />
          </AbsoluteFill>
        )}
        layers={[
          {preset: 'celestial', noDof: true, children: <SunDisc x={176} y={540} r={44} color="#F7D9A0" />},
          {preset: 'farMountain', children: (
            <SvgLayer><RidgeLayer x={540} y={940} width={1700} height={440} atmosphere={0.58} skyColor="#8FA3B0" seed={201} light={env} base="#4E5E63" jagged={0.45} /></SvgLayer>
          )},
          {preset: 'midHill', children: (
            <SvgLayer><RidgeLayer x={540} y={1030} width={1600} height={380} atmosphere={0.36} skyColor="#8FA3B0" seed={203} light={env} base="#3A4E48" jagged={0.55} /></SvgLayer>
          )},
          {preset: 'farForest', children: (
            <SvgLayer>
              <Tree species="jamuju" x={80} y={1060} scale={1.15} seed={204} frame={f} light={env} />
              <Tree species="puspa" x={990} y={1050} scale={1.2} seed={205} frame={f} light={env} />
              <BambooClump x={880} y={1080} scale={0.9} seed={206} frame={f} light={env} />
            </SvgLayer>
          )},
          {preset: 'midSet', children: (
            <SvgLayer>
              <GroundBand x={540} y={1006} width={1500} depth={980} seed={207} frame={f} light={env} base="#2C4038" />
              {/* pondok mengecil di latar + Dayang di pintu menatap */}
              <PondokJolopong x={252} y={1046} scale={0.58} seed={2} frame={f} light={env} lit smoke doorOpen={1} />
              <Tree species="beringin" x={96} y={1100} scale={1.1} seed={208} frame={f} light={env} />
              <PagarBambu x={300} y={1106} width={300} seed={209} light={env} />
            </SvgLayer>
          )},
          {preset: 'subject', children: (
            <AbsoluteFill>
              <SvgLayer>
                <GroundBand x={540} y={1086} width={1500} depth={900} seed={210} frame={f} light={env} base="#1E2A1E" />
                <DirtPath x={470} y={1880} length={900} widthNear={310} bend={175} seed={211} frame={f} light={env} />
                <Rock x={830} y={1180} w={240} h={160} seed={212} light={env} />
                <Shrub kind="cantigi" x={170} y={1220} scale={1.2} seed={213} frame={f} light={env} />
              </SvgLayer>
              <div style={figPos(252, 1032, 168, 670)}>
                <DayangSumbi pose="sedih" expression="sedih" height={168} frame={f} light={char} seed={7} />
              </div>
              <div style={figPos(figX, figGround, figH, 685)}>
                <Sangkuriang pose="merantau" expression="sedih" sarung height={figH}
                  frame={f} light={char} seed={5} walkSpeed={lerp(2.0, 1.55, walkT)} />
              </div>
            </AbsoluteFill>
          )},
          {preset: 'nearForeground', children: (
            <SvgLayer>
              <GrassTuft x={210} y={1600} scale={1.8} width={240} blades={40} seed={214} frame={f} light={env} />
              <Shrub kind="talas" x={900} y={1660} scale={1.5} seed={215} frame={f} light={env} />
              <Rock x={120} y={1780} w={300} h={190} seed={216} light={env} />
            </SvgLayer>
          )},
          {preset: 'extremeForeground', children: (
            <SvgLayer>
              <PandanLeaf x={-70} y={2100} scale={1.9} len={420} seed={217} frame={f} light={env} opacity={0.95} />
              <TreeFern x={1080} y={380} scale={1.8} seed={218} frame={f} light={env} opacity={0.9} />
            </SvgLayer>
          )},
        ]}
        fx={(
          <>
            <FogLayer y={960} height={150} color="#C8B490" opacity={0.14} wind={light3C.wind} frame={f} seed={75} />
            <FallingLeaves frame={f} wind={light3C.wind} area={{x: 60, y: 480, w: 860, h: 720}}
              avoidRects={[{x: 360, y: 560, w: 280, h: 420}]} />
            <BackgroundBirds frame={f} wind={light3C.wind} area={{x: 80, y: 320, w: 760, h: 200}} />
            <FinishFx light={light3C} frame={f} grain={0.045} />
          </>
        )}
      />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * BEAT EKSPOR — durasi persis timing.ts, subtitle termasuk di dalam.
 * Transisi di dalam batas beat (durasi beat tetap):
 *  1A→1B cut on action (jin angkut berlanjut geraknya)
 *  2A→2B wipe daun foreground (peta → hutan pondok)
 *  3A→3B cut push-in (3A push ke pemuda, 3B CU lanjut push)
 *  3B→3C cut (wajah → jalan pergi; lompatan emosi)
 * ===================================================================== */
const WipeLeaves: React.FC = () => (
  <svg viewBox="0 0 520 1920" width="100%" height="100%" preserveAspectRatio="none" style={{display: 'block'}}>
    <path d="M90,-40 C30,420 170,760 90,1120 C30,1400 150,1680 110,1960 L520,1960 L520,-40 Z" fill="#1E3527" />
    {Array.from({length: 9}, (_, i) => (
      <path key={i} fill={i % 2 ? '#2F4F3A' : '#243E2C'} opacity={0.95}
        d={`M${60 + (i % 3) * 130},${140 + i * 205} q90,-70 190,-30 q-40,110 -150,120 q-70,-10 -40,-90 Z`} />
    ))}
  </svg>
);

export const BeatHookR3: React.FC = () => {
  useLoadFonts();
  const frame = useCurrentFrame();
  const cut = SHOT_1A_FRAMES; // 91
  return (
    <AbsoluteFill>
      <ShotTransition type="cut" progress={transitionProgress(frame, cut, 0)}
        from={<Shot1A frame={frame} />} to={<Shot1B frame={frame - cut} />} />
      <SubtitleR3 cues={cuesFor(beatById('hook'))} />
    </AbsoluteFill>
  );
};

export const BeatDayangR3: React.FC = () => {
  useLoadFonts();
  const frame = useCurrentFrame();
  const cut = SHOT_2A_FRAMES; // 59
  return (
    <AbsoluteFill>
      <ShotTransition type="wipe-fg" direction={1} wipeNode={<WipeLeaves />}
        progress={transitionProgress(frame, cut, 16)}
        from={<Shot2A frame={Math.min(frame, SHOT_2A_FRAMES - 1)} />}
        to={<Shot2B frame={Math.max(0, frame - cut)} />} />
      <SubtitleR3 cues={cuesFor(beatById('dayang'))} />
    </AbsoluteFill>
  );
};

export const BeatMerantauR3: React.FC = () => {
  useLoadFonts();
  const frame = useCurrentFrame();
  const cutB = SHOT_3A_FRAMES; // 91
  const cutC = SHOT_3A_FRAMES + SHOT_3B_FRAMES; // 156
  return (
    <AbsoluteFill>
      {frame < cutC ? (
        <ShotTransition type="cut" progress={transitionProgress(frame, cutB, 0)}
          from={<Shot3A frame={frame} />} to={<Shot3B frame={frame - cutB} />} />
      ) : (
        <Shot3C frame={frame - cutC} />
      )}
      <SubtitleR3 cues={cuesFor(beatById('merantau'))} />
    </AbsoluteFill>
  );
};

export const SCENE_A_SAFE = SAFE;
