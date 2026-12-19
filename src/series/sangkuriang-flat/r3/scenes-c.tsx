import React, {useId} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {beatById, cuesFor} from '../timing';
import {cam, cameraAt, mergeKeyframes} from './camera';
import type {CameraState} from './camera';
import {DayangSumbi, Jin, Sangkuriang} from './character';
import type {CharacterLight} from './character';
import {DepthScene} from './DepthScene';
import {
  AerialTangkuban,
  GrassTuft,
  GrassyHill,
  GroundBand,
  PagarBambu,
  PandanLeaf,
  PerahuRaksasa,
  PondokJolopong,
  RidgeLayer,
  Rock,
  Shrub,
  TangkubanParahu,
  Tree,
  WaterSurface,
} from './env';
import type {ShotLight as EnvShotLight} from './env';
import {assertR3Canvas, R3_CANVAS} from './format';
import {MagicParticles, Particles} from './fx';
import {
  Bloom,
  CastShadow,
  CelestialHalo,
  ContactShadow,
  FogLayer,
  GodRays,
  GrainR3,
  LightFlash,
  PracticalsLayer,
  SceneGrade,
  Splash,
  VignetteR3,
  WaterRipple,
  lightPreset,
  mixColor,
  parabolaAt,
  windGustAt,
  windSwayAt,
} from './light';
import type {ShotLight} from './light';
import {SubtitleR3} from './SubtitleR3';

/**
 * SCENE-C RONDE 3 — shot 7A–9A komposisi vertikal 1080x1920.
 * Beat kain-merah (186f): 7A f0–85, 7B f86–133, 7C f134–185.
 * Beat tendangan (167f): 8A f0–93, 8B f94–166. Beat cta (151f): 9A.
 * Timing persis 05-beat-shot.md / timing.ts (tidak diubah).
 * Transisi: 6B→7A cut panik (mulai di tengah kibasan), 7A→7B light
 * flash dari timur (tidak mencuci wajah), 7B→7C cut on action kokok,
 * 7C→8A whip-in kamera (energi marah), 8A→8B match cut perahu
 * terbalik→gunung, 8B→9A pull-out crane aerial.
 * Cahaya kanonik ShotLight dari light.tsx; adapter kecil di titik
 * pakai untuk env (azimuth) dan karakter (keyDir).
 */

const W = R3_CANVAS.width;
const H = R3_CANVAS.height;
const SERIF = "'EB Garamond', Georgia, serif";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/* ---------------- adapter cahaya ---------------- */

const envLight = (light: ShotLight, ambient: number): EnvShotLight => ({
  key: {
    azimuth: Math.cos((light.key.angleDeg * Math.PI) / 180),
    elevation: light.key.elevation,
    color: light.key.color,
    intensity: light.key.intensity,
  },
  fill: light.fill,
  rim: light.rim,
  practicals: light.practicals.map((p) => ({
    x: p.x,
    y: p.y,
    color: p.color,
    intensity: p.intensity,
  })),
  wind: light.wind,
  ambient,
});

const charLight = (light: ShotLight): CharacterLight => ({
  keyDir: Math.cos((light.key.angleDeg * Math.PI) / 180) >= 0 ? 1 : -1,
  keyColor: light.key.color,
  rimColor: light.rim.color,
  shadowColor: light.fill.color,
  shadowStrength: 0.42,
  wind: light.wind,
});

/* ---------------- helper gambar ---------------- */

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    width="100%"
    height="100%"
    style={{display: 'block', overflow: 'visible'}}
  >
    {children}
  </svg>
);

/** Penempatan figur: kaki di (cx, groundY). totalH Dayang 670, Sangkuriang 685. */
const figPos = (cx: number, groundY: number, heightPx: number, totalH: number) => {
  const s = heightPx / totalH;
  return {position: 'absolute' as const, left: cx - 350 * s, top: groundY - 790 * s};
};

const jinPos = (cx: number, groundY: number, heightPx: number, variantH: number) => {
  const s = heightPx / variantH;
  return {position: 'absolute' as const, left: cx - 310 * s, top: groundY - 790 * s};
};
const JIN_H = [0, 700, 520, 640, 620, 600];

const Stars: React.FC<{opacity: number; seed?: number; maxX?: number}> = ({
  opacity,
  seed = 7,
  maxX = W,
}) => (
  <g fill="#E8F0EE">
    {Array.from({length: 46}, (_, i) => {
      const x = ((i * 173 + seed * 61) % 1000) * (maxX / 1000);
      const y = 240 + ((i * 97 + seed * 31) % 520);
      return (
        <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 3 : 1.8} opacity={opacity * (0.35 + (i % 4) * 0.16)} />
      );
    })}
  </g>
);

const TreeRow: React.FC<{
  y: number;
  scale: number;
  light: EnvShotLight;
  frame: number;
  seed?: number;
  species?: Array<'puspa' | 'pasang' | 'saninten' | 'jamuju' | 'aren'>;
  xs?: number[];
}> = ({y, scale, light, frame, seed = 3, species, xs}) => {
  const list = xs ?? [-60, 90, 250, 420, 590, 760, 920, 1080, 1210];
  const sp = species ?? ['puspa', 'pasang', 'saninten', 'jamuju', 'puspa', 'pasang', 'saninten', 'puspa', 'jamuju'];
  return (
    <g>
      {list.map((x, i) => (
        <Tree
          key={i}
          x={x}
          y={y + (i % 3) * 14}
          scale={scale * (0.85 + ((i * 37) % 40) / 100)}
          species={sp[i % sp.length]}
          seed={seed * 17 + i * 5}
          frame={frame}
          light={light}
          contactShadow={false}
        />
      ))}
    </g>
  );
};

const ForegroundGrass: React.FC<{
  y: number;
  light: EnvShotLight;
  frame: number;
  seed?: number;
  dark?: string;
}> = ({y, light, frame, seed = 5}) => (
  <g>
    <GrassTuft x={60} y={y} scale={2.6} width={420} blades={26} seed={seed} frame={frame} light={light} />
    <GrassTuft x={520} y={y + 60} scale={3} width={520} blades={30} seed={seed + 2} frame={frame} light={light} />
    <GrassTuft x={980} y={y + 20} scale={2.4} width={380} blades={22} seed={seed + 4} frame={frame} light={light} />
    <Shrub kind="pakis" x={150} y={y + 90} scale={2.2} seed={seed + 6} frame={frame} light={light} />
    <Shrub kind="pakis" x={900} y={y + 110} scale={2} seed={seed + 8} frame={frame} light={light} />
  </g>
);

const ExtremeLeaves: React.FC<{light: EnvShotLight; frame: number; seed?: number}> = ({
  light,
  frame,
  seed = 9,
}) => (
  <g opacity={0.5}>
    <PandanLeaf x={-60} y={1680} scale={1.9} len={400} seed={seed} frame={frame} light={light} />
    <PandanLeaf x={1140} y={1620} scale={1.8} len={380} flip seed={seed + 3} frame={frame} light={light} />
  </g>
);

const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  opacity?: number;
  italic?: boolean;
  spacing?: number;
}> = ({x, y, text, size = 40, anchor = 'middle', opacity = 1, italic, spacing = 1.5}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fontFamily={SERIF}
    fontSize={size}
    fontWeight={700}
    fontStyle={italic ? 'italic' : 'normal'}
    letterSpacing={spacing}
    fill="#F2E8D0"
    opacity={opacity}
    stroke="rgba(10,18,14,0.92)"
    strokeWidth={7}
    paintOrder="stroke"
  >
    {text}
  </text>
);

const GradeFx: React.FC<{light: ShotLight; frame: number; vignette?: number}> = ({
  light,
  frame,
  vignette = 0.42,
}) => (
  <>
    {light.grade ? <SceneGrade color={light.grade.color} opacity={light.grade.opacity} /> : null}
    <VignetteR3 strength={vignette} />
    <GrainR3 frame={frame} opacity={0.06} />
  </>
);

/* ================================================================== */
/* 7A — Dayang mengibaskan kain merah ke timur (86 frame)              */
/* Cahaya: key fajar buatan dari timur-kanan rendah #F07A2E, fill      */
/* malam #1E3A4A, rim merah-jingga, practical glow timur + bulan barat */
/* ================================================================== */

const KainMerahBesar: React.FC<{frame: number; light: ShotLight; grow: number}> = ({
  frame,
  light,
  grow,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gust = windGustAt(frame, light.wind);
  const sway = windSwayAt(frame, 71, light.wind, 26);
  // Kibasan: sapuan besar ~1,1 dtk + gelombang berjalan ke timur (spring lag).
  const sweep = Math.sin((frame / 30) * Math.PI * 2 * 0.9 - 0.6);
  const lift = (0.55 + 0.45 * sweep) * grow;
  const cols = 14;
  const rows = 5;
  const pt = (u: number, v: number): [number, number] => {
    // u 0..1 barat→timur, v 0..1 atas→bawah. Jangkar tangan di u=0.
    const x0 = lerp(505, 625, v);
    const y0 = lerp(415, 555, v);
    const x1 = lerp(945, 885, v) + sway.dx * u;
    const y1 = lerp(230, 690, v) - lift * 130 * Math.sin(u * Math.PI * 0.85);
    const wave =
      Math.sin(u * 7.5 - frame * 0.42 + v * 1.7) * (20 + 78 * u) * (0.5 + gust) +
      Math.sin(u * 3.2 - frame * 0.23) * 30 * u;
    const x = lerp(x0, x1, Math.pow(u, 0.92)) + wave * 0.35;
    const y = lerp(y0, y1, u) + wave - Math.sin(u * Math.PI) * lift * 90;
    return [x, y];
  };
  const grid: Array<Array<[number, number]>> = Array.from({length: rows + 1}, (_, r) =>
    Array.from({length: cols + 1}, (_, c) => pt(c / cols, r / rows)),
  );
  const rim: Array<[number, number]> = [
    ...grid[0],
    ...grid.slice(1).map((row) => row[cols]),
    ...[...grid[rows]].reverse(),
    ...[...grid].reverse().slice(1).map((row) => row[0]),
  ];
  const outline = rim
    .map((p, i) => {
      const p0 = rim[(i - 1 + rim.length) % rim.length];
      const p2 = rim[(i + 1) % rim.length];
      const c1x = p[0] + (p2[0] - p0[0]) / 6;
      const c1y = p[1] + (p2[1] - p0[1]) / 6;
      const q = rim[(i + 2) % rim.length];
      const c2x = p2[0] - (q[0] - p[0]) / 6;
      const c2y = p2[1] - (q[1] - p[1]) / 6;
      return `${i === 0 ? `M${p[0].toFixed(1)},${p[1].toFixed(1)} ` : ''}C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    })
    .join(' ') + ' Z';
  const foldPath = (c: number) =>
    grid.map((row, r) => `${r === 0 ? 'M' : 'L'}${row[c][0].toFixed(1)},${row[c][1].toFixed(1)}`).join(' ');
  const rowPath = (r: number) =>
    grid[r].map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <g>
      <defs>
        <linearGradient id={`kain${uid}`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#7E140F" />
          <stop offset="42%" stopColor="#B3231B" />
          <stop offset="78%" stopColor="#D93A22" />
          <stop offset="100%" stopColor="#F07A2E" />
        </linearGradient>
        <clipPath id={`kainc${uid}`}>
          <path d={outline} />
        </clipPath>
      </defs>
      {/* bayangan kain ke tanah bukit */}
      <path d={outline} fill="rgba(6,10,14,0.18)" transform="translate(-50 600) scale(1 0.26)" />
      <path d={outline} fill={`url(#kain${uid})`} />
      <g clipPath={`url(#kainc${uid})`}>
        {/* lipatan dari titik genggaman, terminator melengkung */}
        {[2, 4, 6, 8, 10, 12].map((c) => (
          <path
            key={c}
            d={foldPath(c)}
            fill="none"
            stroke={c % 2 ? 'rgba(80,8,6,0.55)' : 'rgba(255,150,90,0.4)'}
            strokeWidth={c % 2 ? 16 : 9}
            strokeLinecap="round"
          />
        ))}
        {/* garis rereng mengikuti gelombang kain */}
        {[1, 2, 3, 4].map((r) => (
          <path
            key={r}
            d={rowPath(r)}
            fill="none"
            stroke="rgba(247,196,106,0.35)"
            strokeWidth={4}
            strokeDasharray="26 18"
          />
        ))}
        <path d={rowPath(0)} fill="none" stroke="#F7C46A" strokeWidth={7} opacity={0.8} />
      </g>
      {/* rim timur menyala */}
      <path d={foldPath(cols)} fill="none" stroke="#FFB37C" strokeWidth={6} strokeLinecap="round" opacity={0.95} />
      <path d={outline} fill="none" stroke="rgba(60,6,4,0.6)" strokeWidth={3} />
    </g>
  );
};

export const Shot7A: React.FC<{frame: number}> = ({frame: f}) => {
  const grow = smooth(f / 26);
  const light = lightPreset('fajarBuatanMerah', {
    key: {angleDeg: 24, elevation: 0.12, color: '#F07A2E', intensity: 0.7 + grow * 0.55},
    fill: {color: '#1E3A4A', intensity: 0.34},
    rim: {color: '#FF8A4D', intensity: 1.05},
    wind: {dir: 1, strength: 0.82},
    skyColor: '#4A3438',
    ambient: 0.3,
    practicals: [
      {x: 960, y: 600, kind: 'matahari', color: '#FF7A33', intensity: 0.3 + grow * 0.45, radius: 520, seed: 13},
      {x: 175, y: 335, kind: 'bulan', color: '#D8E4E2', intensity: 0.4, radius: 260, seed: 3},
    ],
  });
  const el = envLight(light, 0.9);
  const camera: CameraState = cameraAt(
    f,
    mergeKeyframes(cam.track(0, 86, -34, 44), cam.tilt(0, 86, 46, -34), cam.pushIn(0, 86, 1.0, 1.07)),
    {drift: {seed: 71}},
  );
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill style={{filter: 'contrast(1.32) saturate(1.15)'}}>
      <DepthScene
        camera={camera}
        skyColor="#4A3438"
        sky={
          <Svg>
            <defs>
              <linearGradient id={`s7a${uid}`} x1="0" y1="0" x2="1" y2="0.55">
                <stop offset="0%" stopColor="#050B16" />
                <stop offset="45%" stopColor="#0E2233" />
                <stop offset="74%" stopColor={mixColor('#3A2A34', '#8E2A1E', grow)} />
                <stop offset="100%" stopColor={mixColor('#4A2C26', '#B3231B', grow)} />
              </linearGradient>
              <radialGradient id={`g7a${uid}`}>
                <stop offset="0%" stopColor="#F7C46A" stopOpacity={0.75 * grow} />
                <stop offset="55%" stopColor="#F07A2E" stopOpacity={0.4 * grow} />
                <stop offset="100%" stopColor="#F07A2E" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#s7a${uid})`} />
            <circle cx={950} cy={620} r={620} fill={`url(#g7a${uid})`} />
          </Svg>
        }
        layers={[
          {
            preset: 'celestial',
            noDof: true,
            children: (
              <Svg>
                <Stars opacity={1 - grow * 0.75} seed={7} maxX={720} />
                <CelestialHalo x={175} y={335} radius={130} color="#D8E4E2" intensity={0.42} />
                <circle cx={175} cy={335} r={34} fill="#E6EEEA" />
                <circle cx={163} cy={325} r={7} fill="#C4D2CE" opacity={0.8} />
                <circle cx={187} cy={346} r={5} fill="#C4D2CE" opacity={0.7} />
              </Svg>
            ),
          },
          {
            preset: 'farMountain',
            skyColor: '#5A3A3E',
            children: (
              <Svg>
                <RidgeLayer x={540} y={980} width={1900} height={430} atmosphere={0.65} skyColor="#5A3A3E" base="#24343E" seed={71} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'midHill',
            skyColor: '#4A3438',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1120} width={1900} height={380} atmosphere={0.42} skyColor="#4A3438" base="#1C2E33" seed={73} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'farForest',
            children: (
              <Svg>
                <path d="M-300,1240 C100,1060 420,1080 700,1140 C950,1190 1150,1140 1400,1240 L1400,1500 L-300,1500 Z" fill="#16262B" />
                <TreeRow y={1170} scale={0.95} light={el} frame={f} seed={71} />
              </Svg>
            ),
          },
          {
            preset: 'midSet',
            children: (
              <Svg>
                <GrassyHill x={700} y={1330} width={1500} height={420} base="#2A4034" seed={75} frame={f} light={el} />
                <Tree x={120} y={1240} scale={1.35} species="beringin" seed={77} frame={f} light={el} />
                <Tree x={965} y={1210} scale={1.15} species="saninten" seed={79} frame={f} light={el} />
                <Rock x={180} y={1300} w={150} h={86} moss={0.5} seed={81} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'subject',
            children: (
              <AbsoluteFill>
                <Svg>
                  <GroundBand x={540} y={1146} width={1700} depth={820} base="#16281E" grass={1.1} curve={30} seed={83} frame={f} light={el} />
                  <CastShadow x={395} y={1152} height={760} width={210} light={light} opacity={0.5} />
                  <ContactShadow x={395} y={1154} rx={150} opacity={0.72} />
                </Svg>
                <div style={figPos(395, 1152, 760, 670)}>
                  <DayangSumbi
                    pose="panik"
                    expression="takut"
                    angle="tiga-perempat"
                    height={760}
                    frame={f}
                    light={charLight(light)}
                    wind={light.wind}
                    seed={71}
                    groundShadow={false}
                  />
                </div>
                <AbsoluteFill>
                  <Svg>
                    <KainMerahBesar frame={f} light={light} grow={grow} />
                  </Svg>
                </AbsoluteFill>
              </AbsoluteFill>
            ),
          },
          {
            preset: 'nearForeground',
            children: (
              <Svg>
                <ForegroundGrass y={1470} light={el} frame={f} seed={85} />
              </Svg>
            ),
          },
          {
            preset: 'extremeForeground',
            children: (
              <Svg>
                <ExtremeLeaves light={el} frame={f} seed={87} />
              </Svg>
            ),
          },
        ]}
        fx={
          <>
            <PracticalsLayer light={light} frame={f} />
            <FogLayer y={1040} height={190} color="#8E4A3E" opacity={0.22} wind={light.wind} frame={f} seed={71} />
            <MagicParticles
              frame={f}
              wind={light.wind}
              count={44}
              area={{x: 330, y: 300, w: 600, h: 620}}
              avoidRects={[{x: 275, y: 350, w: 250, h: 260}]}
            />
            <Particles kind="kunang" frame={f} wind={light.wind} count={22} area={{x: 40, y: 760, w: 420, h: 380}} />
            <Particles kind="daunGugur" frame={f} wind={light.wind} count={16} area={{x: 60, y: 500, w: 760, h: 640}} avoidRects={[{x: 260, y: 340, w: 280, h: 280}]} />
            <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,12,0.62) 0%, rgba(0,0,12,0.12) 42%, rgba(255,110,40,0.16) 100%)', pointerEvents: 'none'}} />
            <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(0,0,8,0.55) 0%, rgba(0,0,8,0) 42%)', pointerEvents: 'none'}} />
            <GradeFx light={light} frame={f} vignette={0.55} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 7B — Langit menyala fajar buatan, jin buyar (48 frame)             */
/* Cahaya: key timur sangat rendah merah, barat tetap malam, flash     */
/* termotivasi dari timur (x=880, tidak mencuci wajah/tengah).         */
/* ================================================================== */

export const Shot7B: React.FC<{frame: number}> = ({frame: f}) => {
  const ignite = smooth(f / 20);
  const dissolve = smooth((f - 6) / 34);
  const light = lightPreset('fajarBuatanMerah', {
    key: {angleDeg: 14, elevation: 0.08, color: '#FF5A2E', intensity: 1.2},
    fill: {color: '#14273A', intensity: 0.32},
    rim: {color: '#FF8A4D', intensity: 1.1},
    wind: {dir: 1, strength: 0.6},
    skyColor: '#7A3A30',
    ambient: 0.3,
    practicals: [
      {x: 930, y: 690, kind: 'matahari', color: '#FF7A33', intensity: 0.5, radius: 430, seed: 13},
      {x: 300, y: 1060, kind: 'obor', color: '#FFB35C', intensity: 0.55 * (1 - dissolve), radius: 300, seed: 11},
    ],
  });
  const el = envLight(light, 0.86);
  const camera = cameraAt(
    f,
    mergeKeyframes(cam.pullOut(0, 48, 1.09, 1.0), cam.tilt(0, 48, -26, 44)),
    {drift: {seed: 72}},
  );
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const jinData: Array<{v: 1 | 2 | 3 | 4 | 5; cx: number; gy: number; h: number; seed: number}> = [
    {v: 1, cx: 185, gy: 1146, h: 310, seed: 91},
    {v: 2, cx: 330, gy: 1150, h: 165, seed: 93},
    {v: 3, cx: 680, gy: 1150, h: 290, seed: 95},
    {v: 5, cx: 745, gy: 1156, h: 185, seed: 97},
  ];
  return (
    <AbsoluteFill style={{filter: 'contrast(1.3) saturate(1.15) brightness(1.1)'}}>
      <DepthScene
        camera={camera}
        skyColor="#7A3A30"
        sky={
          <Svg>
            <defs>
              <linearGradient id={`s7b${uid}`} x1="0" y1="0.25" x2="1" y2="0.62">
                <stop offset="0%" stopColor="#040A14" />
                <stop offset="34%" stopColor="#0A1A2A" />
                <stop offset="58%" stopColor={mixColor('#3A2A34', '#8E2A1E', ignite)} />
                <stop offset="80%" stopColor={mixColor('#6E3226', '#F07A2E', ignite)} />
                <stop offset="100%" stopColor={mixColor('#8E4A2E', '#FFE3A8', ignite)} />
              </linearGradient>
              <radialGradient id={`g7b${uid}`}>
                <stop offset="0%" stopColor="#F7C46A" stopOpacity={0.55 * ignite} />
                <stop offset="45%" stopColor="#F07A2E" stopOpacity={0.55 * ignite} />
                <stop offset="100%" stopColor="#F07A2E" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#s7b${uid})`} />
            <circle cx={980} cy={720} r={430} fill={`url(#g7b${uid})`} />
            {/* pita fajar berlapis di ufuk timur */}
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M${430 + i * 90},${760 - i * 62} C700,${700 - i * 58} 920,${716 - i * 60} 1300,${668 - i * 56} L1300,${760 - i * 62} C920,${800 - i * 60} 640,${812 - i * 58} ${430 + i * 90},${830 - i * 60} Z`}
                fill={['#F7C46A', '#F07A2E', '#D93A22', '#8E2A1E'][i]}
                opacity={0.2 * ignite}
              />
            ))}
          </Svg>
        }
        layers={[
          {
            preset: 'celestial',
            noDof: true,
            children: (
              <Svg>
                <Stars opacity={0.85 * (1 - ignite * 0.55)} seed={11} maxX={520} />
                <CelestialHalo x={930} y={700} radius={300} color="#FFB37C" intensity={ignite} />
              </Svg>
            ),
          },
          {
            preset: 'farMountain',
            skyColor: '#7A3A30',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1010} width={2000} height={470} atmosphere={0.62} skyColor="#7A3A30" base="#2A3038" seed={101} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'midHill',
            skyColor: '#5A3230',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1120} width={2000} height={390} atmosphere={0.4} skyColor="#5A3230" base="#1E2E33" seed={103} light={el} />
                {/* bukit timur + kain merah kecil tetap berkibar */}
                <path d="M640,1120 C760,950 880,905 990,940 C1080,968 1160,1040 1240,1120 L1240,1220 L640,1220 Z" fill="#1A2A2E" />
                <g transform={`translate(838 918) rotate(${Math.sin(f * 0.32) * 7})`}>
                  <path
                    d={`M0,0 C34,${-26 + Math.sin(f * 0.42) * 8} 74,${-34 + Math.cos(f * 0.37) * 9} 112,-16 C78,2 40,8 2,16 Z`}
                    fill="#D93A22"
                  />
                  <path d="M2,2 C36,-14 72,-18 108,-12" fill="none" stroke="#FFB37C" strokeWidth={3.5} />
                </g>
                <circle cx={832} cy={934} r={9} fill="#10181E" />
                <path d="M824,942 L840,942 L846,986 L818,986 Z" fill="#10181E" />
              </Svg>
            ),
          },
          {
            preset: 'farForest',
            children: (
              <Svg>
                <path d="M-300,1180 C120,1040 460,1060 760,1110 C1000,1150 1180,1110 1400,1180 L1400,1400 L-300,1400 Z" fill="#14242A" />
                <TreeRow y={1120} scale={0.8} light={el} frame={f} seed={105} />
              </Svg>
            ),
          },
          {
            preset: 'midSet',
            children: (
              <Svg>
                <WaterSurface
                  x={540}
                  y={1138}
                  width={1800}
                  depth={520}
                  skyColor="#8E3A26"
                  deepColor="#12242C"
                  moonGlitterX={null}
                  reflections={[
                    {x: 330, color: '#FFE3A8', width: 380, strength: 0.95 * ignite},
                    {x: -240, color: '#FFB35C', width: 90, strength: 0.5 * (1 - dissolve)},
                  ]}
                  seed={107}
                  frame={f}
                  light={el}
                />
                <ContactShadow x={470} y={1148} rx={330} opacity={0.55} />
                <PerahuRaksasa x={470} y={1152} scale={0.98} progress={0.93} seed={109} frame={f} light={el} contactShadow={false} />
                <Tree x={95} y={1160} scale={1.05} species="aren" seed={111} frame={f} light={el} />
                <Tree x={985} y={1150} scale={0.95} species="puspa" seed={113} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'subject',
            children: (
              <AbsoluteFill>
                <Svg>
                  <GroundBand x={540} y={1460} width={1700} depth={560} base="#0E1E18" grass={0.9} curve={36} seed={115} frame={f} light={el} />
                </Svg>
                {jinData.map((j) => (
                  <div key={j.v} style={jinPos(j.cx, j.gy, j.h, JIN_H[j.v])}>
                    <Jin
                      variant={j.v}
                      pose="buyat"
                      height={j.h}
                      frame={f}
                      light={charLight(light)}
                      wind={light.wind}
                      seed={j.seed}
                      dissolve={dissolve}
                      groundShadow={false}
                    />
                  </div>
                ))}
                <div style={figPos(478, 1002, 235, 685)}>
                  <Sangkuriang pose="memimpin" expression="terkejut" height={235} frame={f} light={charLight(light)} wind={light.wind} seed={117} groundShadow={false} />
                </div>
              </AbsoluteFill>
            ),
          },
          {
            preset: 'nearForeground',
            children: (
              <Svg>
                <ForegroundGrass y={1600} light={el} frame={f} seed={119} />
              </Svg>
            ),
          },
          {
            preset: 'extremeForeground',
            children: (
              <Svg>
                <ExtremeLeaves light={el} frame={f} seed={121} />
              </Svg>
            ),
          },
        ]}
        fx={
          <>
            <PracticalsLayer light={light} frame={f} />
            <Bloom x={920} y={690} radius={340} color="#FF9A4D" intensity={0.38 * ignite} frame={f} />
            <LightFlash progress={clamp01(f / 15)} x={900} y={680} color="#FFD9A0" maxOpacity={0.34} />
            <FogLayer y={1010} height={150} color="#B85A3E" opacity={0.13} wind={light.wind} frame={f} seed={123} />
            <MagicParticles frame={f} wind={light.wind} count={52} area={{x: 140, y: 620, w: 780, h: 520}} />
            <Particles kind="bara" frame={f} wind={light.wind} count={20} area={{x: 300, y: 1070, w: 10, h: 10}} />
            <AbsoluteFill style={{background: 'linear-gradient(95deg, rgba(0,0,14,0.72) 0%, rgba(0,0,14,0.18) 40%, rgba(255,227,168,0.34) 100%)', pointerEvents: 'none'}} />
            <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(0,0,10,0.62) 0%, rgba(0,0,10,0) 45%)', pointerEvents: 'none'}} />
            <GradeFx light={light} frame={f} vignette={0.58} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 7C — CU ayam jago berkokok di pagar bambu (52 frame)                */
/* Cahaya: key fajar buatan timur, rim merah di bulu, fill malam.      */
/* ================================================================== */

const AyamJago: React.FC<{frame: number; crow: number}> = ({frame: f, crow}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const breathe = Math.sin((f / 30) * Math.PI * 2 * 0.9) * 4;
  const neckRot = -20 * crow;
  const beakOpen = 24 * crow;
  const tailDip = 7 * crow + Math.sin(f * 0.18) * 2;
  // Skala lokal: badan ~560 lebar, kaki di y=0 (rel pagar), kepala ~-560.
  const scallops = (cx: number, cy: number, rows: number, cols: number, w: number, colors: string[]) =>
    Array.from({length: rows}, (_, r) =>
      Array.from({length: cols}, (_, c) => {
        const x = cx + c * w + (r % 2) * w * 0.5;
        const y = cy + r * w * 0.62;
        return (
          <path
            key={`${r}-${c}`}
            d={`M${x},${y} Q${x + w * 0.5},${y + w * 0.95} ${x + w},${y} Q${x + w * 0.5},${y + w * 0.3} ${x},${y} Z`}
            fill={colors[(r + c) % colors.length]}
            opacity={0.92}
          />
        );
      }),
    );
  return (
    <g>
      <defs>
        <linearGradient id={`ayam${uid}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#3A2418" />
          <stop offset="55%" stopColor="#6E3A1E" />
          <stop offset="100%" stopColor="#9A5A26" />
        </linearGradient>
        <linearGradient id={`leher${uid}`} x1="0" y1="1" x2="0.6" y2="0">
          <stop offset="0%" stopColor="#B85A1E" />
          <stop offset="60%" stopColor="#E8912D" />
          <stop offset="100%" stopColor="#F7C46A" />
        </linearGradient>
      </defs>

      {/* ekor sabit melengkung gelap kehijauan */}
      <g transform={`rotate(${tailDip} -190 -300)`}>
        {[
          'M-190,-300 C-360,-470 -470,-640 -440,-800 C-360,-660 -260,-520 -150,-400 Z',
          'M-200,-290 C-390,-420 -520,-560 -520,-720 C-420,-590 -300,-470 -170,-380 Z',
          'M-180,-310 C-320,-510 -380,-680 -330,-830 C-280,-680 -210,-540 -130,-410 Z',
          'M-210,-280 C-400,-380 -540,-480 -570,-620 C-460,-510 -330,-420 -190,-360 Z',
          'M-165,-320 C-280,-530 -310,-700 -240,-840 C-220,-690 -170,-550 -110,-420 Z',
        ].map((d, i) => (
          <path key={i} d={d} fill={['#14261E', '#1C3328', '#10201A', '#22402E', '#183028'][i]} />
        ))}
        {[
          'M-205,-330 C-350,-480 -440,-630 -432,-780',
          'M-215,-320 C-390,-440 -505,-565 -512,-700',
          'M-195,-340 C-315,-515 -368,-675 -325,-812',
        ].map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#3E7A5E" strokeWidth={7} opacity={0.75} strokeLinecap="round" />
        ))}
        <path d="M-190,-300 C-360,-470 -470,-640 -440,-800" fill="none" stroke="#FF8A4D" strokeWidth={5} opacity={0.55} strokeLinecap="round" />
      </g>

      {/* kaki bersisik mencengkeram pagar */}
      {[-60, 90].map((lx, i) => (
        <g key={i}>
          <path d={`M${lx - 26},-190 C${lx - 20},-120 ${lx - 12},-70 ${lx - 8},-26 L${lx + 22},-26 C${lx + 16},-80 ${lx + 14},-140 ${lx + 24},-196 Z`} fill="#8A5A2A" />
          <path d={`M${lx - 12},-96 L${lx + 18},-96 L${lx + 14},-8 L${lx - 8},-8 Z`} fill="#C9A24A" />
          {[0, 1, 2, 3, 4].map((r) => (
            <path key={r} d={`M${lx - 11},${-84 + r * 17} Q${lx + 3},${-76 + r * 17} ${lx + 17},${-84 + r * 17}`} fill="none" stroke="#8A6A2A" strokeWidth={3.4} />
          ))}
          {/* taji */}
          <path d={`M${lx - 10},-42 L${lx - 44},-26 L${lx - 8},-24 Z`} fill="#E8DCC2" />
          {/* jari mencengkeram rel */}
          {[-52, -16, 22, 58].map((dx, ti) => (
            <g key={ti}>
              <path
                d={`M${lx + 2},-10 C${lx + dx * 0.6},${2 + Math.abs(dx) * 0.12} ${lx + dx},${10} ${lx + dx * 1.12},${30 + (ti % 2) * 8}`}
                fill="none"
                stroke="#C9A24A"
                strokeWidth={15}
                strokeLinecap="round"
              />
              <path
                d={`M${lx + dx * 1.12},${30 + (ti % 2) * 8} l${dx > 0 ? 20 : -20},16 l${dx > 0 ? -24 : 24},-2 Z`}
                fill="#5A4632"
              />
            </g>
          ))}
        </g>
      ))}

      {/* badan tetes air, dada ke timur */}
      <g transform={`translate(0 ${breathe * 0.4}) scale(${1 + crow * 0.035} 1)`}>
        <path
          d="M-270,-330 C-300,-470 -160,-560 10,-545 C190,-530 300,-440 305,-320 C308,-215 205,-140 55,-128 C-110,-115 -245,-195 -270,-330 Z"
          fill={`url(#ayam${uid})`}
        />
        {/* pelana emas-merah berlapis sisik bulu */}
        {scallops(-235, -505, 4, 7, 62, ['#C97A26', '#A85A1E', '#E8912D', '#8E4A1C'])}
        {/* sayap berlapis */}
        <path
          d="M-215,-430 C-90,-490 110,-470 185,-385 C150,-270 20,-205 -105,-222 C-195,-235 -245,-330 -215,-430 Z"
          fill="#4A2C18"
        />
        {scallops(-195, -445, 4, 6, 58, ['#6E3A1E', '#54301A', '#7E4A22', '#3E2614'])}
        <path d="M-205,-405 C-70,-455 95,-440 172,-372" fill="none" stroke="#E8912D" strokeWidth={6} opacity={0.65} strokeLinecap="round" />
        {/* dada */}
        <path d="M185,-500 C275,-455 310,-370 292,-285 C270,-205 195,-158 118,-148 C175,-245 190,-380 185,-500 Z" fill="#7E3A1A" />
        {scallops(150, -470, 5, 3, 52, ['#9A4A1E', '#7E3A1A', '#B85A26'])}
        {/* rim fajar sisi timur badan */}
        <path d="M190,-525 C285,-470 312,-390 300,-300" fill="none" stroke="#FF9A4D" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
      </g>

      {/* leher + kepala: terangkat saat kokok */}
      <g transform={`rotate(${neckRot} 215 -470)`}>
        {/* hackle keemasan runcing berlapis */}
        <path
          d="M105,-520 C130,-660 180,-760 240,-815 L345,-780 C335,-660 315,-555 300,-465 C240,-415 150,-445 105,-520 Z"
          fill={`url(#leher${uid})`}
        />
        {Array.from({length: 6}, (_, r) =>
          Array.from({length: 3}, (_, c) => {
            const x = 150 + c * 52 + r * 7;
            const y = -545 - r * 42;
            return (
              <path
                key={`${r}-${c}`}
                d={`M${x},${y} L${x + 26},${y + 58} L${x + 52},${y} Q${x + 26},${y + 18} ${x},${y} Z`}
                fill={['#E8912D', '#C97A26', '#F2B45C'][(r + c) % 3]}
                opacity={0.95}
              />
            );
          }),
        )}
        <path d="M300,-760 C318,-660 308,-555 294,-478" fill="none" stroke="#FFB37C" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
        {/* kepala */}
        <g transform={`translate(292 -812) rotate(${-10 * crow}) scale(1.22)`}>
          <path d="M-52,18 C-58,-30 -28,-62 18,-64 C62,-66 88,-38 86,2 C84,38 55,62 12,64 C-28,66 -48,52 -52,18 Z" fill="#C97A26" />
          {scallops(-44, -38, 3, 3, 34, ['#E8912D', '#B85A1E', '#F2B45C'])}
          {/* jengger berlekuk */}
          <path
            d="M-46,-44 C-62,-86 -34,-104 -16,-84 C-14,-118 22,-124 30,-94 C48,-116 76,-98 64,-70 C84,-74 88,-44 62,-36 C30,-50 -18,-52 -46,-44 Z"
            fill="#C22A1E"
          />
          <path d="M-40,-52 C-10,-64 34,-62 58,-46" fill="none" stroke="#E85A3E" strokeWidth={6} strokeLinecap="round" />
          {/* pial */}
          <path d="M28,52 C20,92 34,122 56,118 C76,114 78,78 62,50 C50,40 34,40 28,52 Z" fill="#C22A1E" />
          <path d="M-6,58 C-12,88 -2,108 14,104 C28,100 28,72 16,56 C6,48 -2,48 -6,58 Z" fill="#A81E16" />
          {/* paruh terbuka saat kokok */}
          <g transform={`rotate(${-beakOpen * 0.45} 78 -6)`}>
            <path d="M72,-22 C112,-26 148,-14 168,4 C140,14 104,14 76,6 Z" fill="#E8C98A" />
            <path d="M76,-18 C112,-20 142,-12 160,2" fill="none" stroke="#B89A5E" strokeWidth={4} />
          </g>
          <g transform={`rotate(${beakOpen * 0.75} 74 14)`}>
            <path d="M70,8 C104,6 134,14 150,28 C124,40 92,38 72,26 Z" fill="#C9A86A" />
          </g>
          <path d="M76,4 C104,0 132,6 152,18 C128,30 98,28 78,18 Z" fill="#7E2A1E" opacity={crow} />
          {/* mata + cincin */}
          <circle cx={30} cy={-14} r={17} fill="#F2E2B4" />
          <circle cx={32} cy={-14} r={11} fill="#8E3A1E" />
          <circle cx={33} cy={-14} r={6} fill="#14100C" />
          <circle cx={36} cy={-18} r={2.6} fill="#FFF6E3" />
          <path d="M8,-34 Q30,-44 52,-32" fill="none" stroke="#7E3A1A" strokeWidth={6} strokeLinecap="round" />
          {/* cuping telinga putih */}
          <path d="M-30,6 C-44,22 -40,44 -24,48 C-8,52 2,36 -2,18 C-6,4 -20,-4 -30,6 Z" fill="#EDE4CE" />
        </g>
      </g>

      {/* gelombang suara kokok ke timur */}
      {crow > 0.15 &&
        [0, 1, 2].map((i) => {
          const rr = 90 + i * 78 + ((f * 7) % 40);
          return (
            <path
              key={i}
              d={`M${430 + rr * 0.55},${-880 + rr * 0.28} Q${470 + rr},-820 ${430 + rr * 0.55},${-760 - rr * 0.28}`}
              fill="none"
              stroke="#F7C46A"
              strokeWidth={7 - i * 1.6}
              strokeLinecap="round"
              opacity={crow * (0.75 - i * 0.2)}
            />
          );
        })}
    </g>
  );
};

export const Shot7C: React.FC<{frame: number}> = ({frame: f}) => {
  // Kokok tepat di kata "berkokok": naik f8–20, tahan, reda f40–50.
  const crow = smooth((f - 8) / 12) * (1 - smooth((f - 40) / 10));
  const light = lightPreset('fajarBuatanMerah', {
    key: {angleDeg: 28, elevation: 0.16, color: '#F07A2E', intensity: 1.15},
    fill: {color: '#2A3040', intensity: 0.36},
    rim: {color: '#FF8A4D', intensity: 1.15},
    wind: {dir: 1, strength: 0.5},
    skyColor: '#8E4A34',
    ambient: 0.34,
    practicals: [{x: 940, y: 640, kind: 'matahari', color: '#FF7A33', intensity: 1.1, radius: 760, seed: 13}],
  });
  const el = envLight(light, 0.62);
  const camera = cameraAt(
    f,
    mergeKeyframes(cam.pushIn(0, 52, 1.0, 1.1), cam.tilt(0, 52, 34, -16)),
    {drift: {seed: 73}},
  );
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#8E4A34"
        sky={
          <Svg>
            <defs>
              <linearGradient id={`s7c${uid}`} x1="0" y1="0.2" x2="1" y2="0.7">
                <stop offset="0%" stopColor="#2A3448" />
                <stop offset="38%" stopColor="#5A3A3E" />
                <stop offset="68%" stopColor="#C94A2E" />
                <stop offset="100%" stopColor="#F07A2E" />
              </linearGradient>
              <radialGradient id={`g7c${uid}`}>
                <stop offset="0%" stopColor="#F7C46A" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#F07A2E" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#s7c${uid})`} />
            <circle cx={950} cy={660} r={640} fill={`url(#g7c${uid})`} />
          </Svg>
        }
        layers={[
          {
            preset: 'celestial',
            noDof: true,
            children: (
              <Svg>
                <Stars opacity={0.35} seed={13} maxX={420} />
                <CelestialHalo x={940} y={660} radius={270} color="#FFB37C" intensity={0.9} />
              </Svg>
            ),
          },
          {
            preset: 'farMountain',
            skyColor: '#8E4A34',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1060} width={2000} height={460} atmosphere={0.6} skyColor="#8E4A34" base="#332E38" seed={131} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'midHill',
            skyColor: '#6E3E34',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1160} width={2000} height={380} atmosphere={0.38} skyColor="#6E3E34" base="#26343A" seed={133} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'farForest',
            children: (
              <Svg>
                <path d="M-300,1220 C140,1090 480,1100 780,1150 C1020,1190 1200,1150 1400,1220 L1400,1440 L-300,1440 Z" fill="#1C2E2E" />
                <TreeRow y={1150} scale={0.85} light={el} frame={f} seed={135} />
              </Svg>
            ),
          },
          {
            preset: 'midSet',
            children: (
              <Svg>
                <PondokJolopong x={255} y={1185} scale={0.92} lit smoke doorOpen={0.25} seed={137} frame={f} light={el} />
                <Tree x={905} y={1170} scale={1.2} species="aren" seed={139} frame={f} light={el} />
                <GroundBand x={540} y={1175} width={1700} depth={760} base="#33452F" grass={1} curve={24} seed={141} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'subject',
            children: (
              <Svg>
                {/* pagar bambu tempat bertengger */}
                <PagarBambu x={470} y={1148} width={1250} scale={1.55} seed={143} light={el} contactShadow={false} />
                <rect x={-260} y={1052} width={1560} height={26} rx={12} fill="#8A6F42" />
                <rect x={-260} y={1052} width={1560} height={9} rx={4} fill="#C9A86A" />
                <CastShadow x={470} y={1150} height={560} width={430} light={light} opacity={0.42} />
                <ContactShadow x={455} y={1078} rx={240} opacity={0.5} />
                <g transform="translate(440 1062) scale(0.82)">
                  <AyamJago frame={f} crow={crow} />
                </g>
                <Shrub kind="cantigi" x={120} y={1180} scale={1.5} seed={145} frame={f} light={el} />
                <Rock x={880} y={1175} w={170} h={92} moss={0.4} seed={147} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'nearForeground',
            children: (
              <Svg>
                {/* pagar foreground blur */}
                <g opacity={0.96}>
                  {[-40, 180, 420, 680, 920, 1140].map((x, i) => (
                    <g key={i} transform={`translate(${x} 1620) rotate(${(i % 3) - 1})`}>
                      <rect x={-34} y={-260} width={68} height={560} rx={26} fill="#4A3A26" />
                      <rect x={-34} y={-120} width={68} height={16} fill="#33281A" />
                      <rect x={-34} y={60} width={68} height={16} fill="#33281A" />
                      <rect x={-22} y={-260} width={14} height={560} fill="#6E5636" opacity={0.8} />
                    </g>
                  ))}
                  <rect x={-300} y={1470} width={1700} height={44} rx={20} fill="#3E3020" />
                </g>
                <ForegroundGrass y={1700} light={el} frame={f} seed={149} />
              </Svg>
            ),
          },
          {
            preset: 'extremeForeground',
            children: (
              <Svg>
                <ExtremeLeaves light={el} frame={f} seed={151} />
              </Svg>
            ),
          },
        ]}
        fx={
          <>
            <PracticalsLayer light={light} frame={f} />
            <FogLayer y={1080} height={150} color="#C97A52" opacity={0.2} wind={light.wind} frame={f} seed={153} />
            <Particles kind="serbukSari" frame={f} wind={light.wind} count={30} area={{x: 80, y: 480, w: 820, h: 620}} avoidRects={[{x: 300, y: 380, w: 420, h: 420}]} />
            <MagicParticles frame={f} wind={light.wind} count={18} area={{x: 560, y: 420, w: 380, h: 480}} />
            <GradeFx light={light} frame={f} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 8A — Sangkuriang menendang perahu, parabola terbalik (94 frame)     */
/* Fisika: parabolaAt angkat/puncak/jatuh/benturan, rotasi -180,       */
/* percikan+gelombang, shake 2Hz hanya jendela benturan (termotivasi). */
/* Cahaya: fajar asli pucat timur, sisa merah memudar, obor mati.      */
/* ================================================================== */

const KICK_F = 16;
const FLIGHT_F = 62;
const IMPACT_F = KICK_F + FLIGHT_F; // 78

export const Shot8A: React.FC<{frame: number}> = ({frame: f}) => {
  const redFade = 1 - clamp01(f / 80);
  const light = lightPreset('pagiEmas', {
    key: {angleDeg: 32, elevation: 0.18, color: '#E8C98A', intensity: 0.95},
    fill: {color: '#5A6E7E', intensity: 0.42},
    rim: {color: '#F2D9A8', intensity: 0.9},
    wind: {dir: 1, strength: 0.45},
    skyColor: '#C9BFA8',
    ambient: 0.48,
    grade: {color: '#C97A52', opacity: 0.1 * redFade + 0.03},
    practicals: [
      {x: 930, y: 620, kind: 'matahari', color: '#F2D9A8', intensity: 0.8, radius: 640, seed: 6},
      {x: 180, y: 1080, kind: 'obor', color: '#FFB35C', intensity: 0.4 * redFade, radius: 280, seed: 11},
    ],
  });
  const el = envLight(light, 0.42);
  const boat = parabolaAt({
    frame: f,
    startFrame: KICK_F,
    durationFrames: FLIGHT_F,
    from: {x: 655, y: 1115},
    to: {x: 485, y: 1045},
    apexHeight: 450,
    spinDeg: -180,
    impactFrames: 12,
  });
  const flying = boat.phase === 'angkat' || boat.phase === 'puncak' || boat.phase === 'jatuh';
  const impactP = clamp01((f - IMPACT_F) / 14);
  // Shake termotivasi: hentakan benturan 2 Hz meluruh + sentakan kecil tendangan.
  const shakeAmp =
    (f >= IMPACT_F ? 11 * Math.exp(-(f - IMPACT_F) / 7) : 0) +
    (f >= KICK_F && f < KICK_F + 8 ? 4 * Math.exp(-(f - KICK_F) / 3) : 0);
  const shakeX = Math.sin(((f / 30) * Math.PI * 2 * 2)) * shakeAmp;
  const shakeY = Math.cos(((f / 30) * Math.PI * 2 * 2.6)) * shakeAmp * 0.6;
  const baseCam = cameraAt(
    f,
    mergeKeyframes(
      cam.whip(0, -1, 8, 520),
      cam.pullOut(6, 88, 1.14, 0.99),
      [
        {frame: 6, y: 30, easing: [0.33, 0, 0.2, 1] as const},
        {frame: 46, y: -64, easing: [0.33, 0, 0.2, 1] as const},
        {frame: 94, y: 6},
      ],
    ),
    {drift: {seed: 74}},
  );
  const camera: CameraState = {...baseCam, x: baseCam.x + shakeX, y: baseCam.y + shakeY};
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const boatGhost = (df: number, opacity: number) => {
    const g = parabolaAt({
      frame: f - df,
      startFrame: KICK_F,
      durationFrames: FLIGHT_F,
      from: {x: 655, y: 1115},
      to: {x: 485, y: 1045},
      apexHeight: 450,
      spinDeg: -180,
      impactFrames: 12,
    });
    return (
      <g key={df} transform={`translate(${g.x} ${g.y}) rotate(${g.rotation})`} opacity={opacity}>
        <PerahuRaksasa x={0} y={0} scale={1.02} progress={0.96} seed={161} frame={f} light={el} contactShadow={false} />
      </g>
    );
  };
  const kickMix = smooth((f - 11) / 5) * (1 - smooth((f - 34) / 7));
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#C9BFA8"
        sky={
          <Svg>
            <defs>
              <linearGradient id={`s8a${uid}`} x1="0" y1="0.15" x2="1" y2="0.65">
                <stop offset="0%" stopColor="#46606E" />
                <stop offset="42%" stopColor="#7E97A3" />
                <stop offset="74%" stopColor={mixColor('#D9C9A8', '#C97A52', redFade * 0.55)} />
                <stop offset="100%" stopColor={mixColor('#F2E2B4', '#D93A22', redFade * 0.5)} />
              </linearGradient>
              <radialGradient id={`g8a${uid}`}>
                <stop offset="0%" stopColor="#F7E3B0" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#F2D9A8" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#s8a${uid})`} />
            <circle cx={940} cy={630} r={580} fill={`url(#g8a${uid})`} />
          </Svg>
        }
        layers={[
          {
            preset: 'celestial',
            noDof: true,
            children: (
              <Svg>
                <Stars opacity={0.22 * redFade} seed={17} maxX={460} />
                <CelestialHalo x={930} y={620} radius={240} color="#F7E3B0" intensity={0.75} />
              </Svg>
            ),
          },
          {
            preset: 'farMountain',
            skyColor: '#C9BFA8',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1020} width={2000} height={460} atmosphere={0.62} skyColor="#C9BFA8" base="#4A5E63" seed={163} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'midHill',
            skyColor: '#B8AE96',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1120} width={2000} height={390} atmosphere={0.4} skyColor="#B8AE96" base="#3E5648" seed={165} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'farForest',
            children: (
              <Svg>
                <path d="M-300,1190 C140,1060 480,1070 780,1120 C1020,1160 1200,1120 1400,1190 L1400,1400 L-300,1400 Z" fill="#2E4A3E" />
                <TreeRow y={1130} scale={0.85} light={el} frame={f} seed={167} />
              </Svg>
            ),
          },
          {
            preset: 'midSet',
            children: (
              <Svg>
                <WaterSurface
                  x={540}
                  y={1130}
                  width={2300}
                  depth={560}
                  skyColor="#B8AE96"
                  deepColor="#2A4448"
                  moonGlitterX={null}
                  reflections={[
                    {x: 300, color: '#F2D9A8', width: 260, strength: 0.7},
                    {x: 330, color: '#D93A22', width: 200, strength: 0.45 * redFade},
                  ]}
                  ripples={f >= IMPACT_F ? [{x: -135, y: 30, t0: IMPACT_F}] : []}
                  seed={169}
                  frame={f}
                  light={el}
                />
                <Tree x={1005} y={1150} scale={1.1} species="pasang" seed={171} frame={f} light={el} />
                <Rock x={920} y={1180} w={190} h={100} moss={0.45} seed={173} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'subject',
            children: (
              <AbsoluteFill>
                <Svg>
                  <GroundBand x={540} y={1440} width={2300} depth={640} base="#3E4E34" grass={1} curve={30} seed={176} frame={f} light={el} />
                  <GroundBand x={60} y={1150} width={1450} depth={820} base="#46543A" grass={1} curve={30} seed={175} frame={f} light={el} />
                  {/* bayangan perahu di air mengikuti ketinggian parabola */}
                  <ellipse
                    cx={boat.x - 30}
                    cy={1162}
                    rx={400 - clamp01((1115 - boat.y) / 540) * 150}
                    ry={30}
                    fill="rgba(10,18,20,0.42)"
                    opacity={flying ? 0.65 : 0.9}
                  />
                  {flying && Math.abs(boat.vy) > 6 ? boatGhost(3, 0.16) : null}
                  {flying && Math.abs(boat.vy) > 10 ? boatGhost(6, 0.09) : null}
                  <g
                    transform={`translate(${boat.x} ${boat.y + (boat.squash ? boat.squash * 14 : 0)}) rotate(${boat.rotation}) scale(1 ${1 - (boat.squash ?? 0) * 0.1})`}
                  >
                    <PerahuRaksasa x={0} y={0} scale={1.02} progress={0.96} seed={161} frame={f} light={el} contactShadow={false} />
                  </g>
                  {/* percikan + gelombang benturan */}
                  {f >= IMPACT_F && impactP < 1 ? (
                    <>
                      <Splash x={485} y={1148} frame={f} startFrame={IMPACT_F} count={110} power={1.7} seed={179} wind={light.wind} />
                      <WaterRipple x={485} y={1160} frame={f} startFrame={IMPACT_F} maxRadius={430} durationFrames={30} rings={4} color="#E8E2CE" />
                    </>
                  ) : null}
                  {f >= IMPACT_F ? (
                    <WaterRipple x={485} y={1164} frame={f} startFrame={IMPACT_F + 10} maxRadius={520} durationFrames={40} rings={3} color="#D9D2BC" repeat />
                  ) : null}
                  <CastShadow x={295} y={1246} height={830} width={230} light={light} opacity={0.48} />
                  <ContactShadow x={295} y={1248} rx={155} opacity={0.72} />
                </Svg>
                {/* marah → menendang → marah, crossfade pendek anti-pop */}
                <div style={{...figPos(295, 1246, 830, 685), opacity: 1 - kickMix}}>
                  <Sangkuriang pose="marah" expression="marah" angle="tiga-perempat" height={830} frame={f} light={charLight(light)} wind={light.wind} seed={181} sleevesRolled groundShadow={false} />
                </div>
                <div style={{...figPos(320, 1246, 830, 685), opacity: kickMix}}>
                  <Sangkuriang pose="menendang" expression="marah" angle="tiga-perempat" height={830} frame={f} light={charLight(light)} wind={light.wind} seed={181} sleevesRolled groundShadow={false} />
                </div>
              </AbsoluteFill>
            ),
          },
          {
            preset: 'nearForeground',
            children: (
              <Svg>
                <ForegroundGrass y={1620} light={el} frame={f} seed={183} />
                <Rock x={130} y={1660} w={240} h={130} moss={0.5} seed={185} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'extremeForeground',
            children: (
              <Svg>
                <ExtremeLeaves light={el} frame={f} seed={187} />
              </Svg>
            ),
          },
        ]}
        fx={
          <>
            <PracticalsLayer light={light} frame={f} />
            <FogLayer y={1060} height={150} color="#D9D2BC" opacity={0.2} wind={light.wind} frame={f} seed={189} />
            <Particles kind="daunGugur" frame={f} wind={light.wind} count={20} area={{x: 60, y: 520, w: 800, h: 600}} avoidRects={[{x: 180, y: 400, w: 260, h: 280}]} />
            {f >= KICK_F && f < KICK_F + 22 ? (
              <Particles kind="percikan" frame={f} wind={light.wind} count={36} area={{x: 560, y: 1080, w: 10, h: 10}} respectSubtitleZone={false} />
            ) : null}
            {f >= IMPACT_F ? (
              <Particles kind="debuBerkas" frame={f} wind={light.wind} count={26} area={{x: 140, y: 980, w: 700, h: 180}} />
            ) : null}
            <GradeFx light={light} frame={f} vignette={0.36} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 8B — Jadilah Gunung Tangkuban Parahu, match cut (73 frame)          */
/* Cahaya: pagi emas bersih timur, kabut lembah, god ray tipis.       */
/* ================================================================== */

export const Shot8B: React.FC<{frame: number}> = ({frame: f}) => {
  const morph = smooth(f / 22);
  const settle = smooth((f - 10) / 48);
  const labelIn = smooth((f - 26) / 16);
  const light = lightPreset('pagiEmas', {
    key: {angleDeg: 48, elevation: 0.3, color: '#FFD98A', intensity: 1},
    fill: {color: '#8FA8B8', intensity: 0.44},
    rim: {color: '#FFE9B0', intensity: 0.9},
    wind: {dir: 1, strength: 0.42},
    skyColor: '#D9D2BC',
    ambient: 0.56,
    practicals: [{x: 920, y: 520, kind: 'matahari', color: '#FFE9A8', intensity: 0.55, radius: 520, seed: 6}],
  });
  const el = envLight(light, 0.18);
  const camera = cameraAt(
    f,
    mergeKeyframes(cam.tilt(0, 73, 92, -68), cam.pullOut(0, 73, 1.07, 1.0)),
    {drift: {seed: 75}},
  );
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const walkOut = smooth((f - 30) / 40);
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#D9D2BC"
        sky={
          <Svg>
            <defs>
              <linearGradient id={`s8b${uid}`} x1="0" y1="0" x2="0.7" y2="1">
                <stop offset="0%" stopColor="#6E97A8" />
                <stop offset="55%" stopColor="#CBD2B2" />
                <stop offset="100%" stopColor="#F2E2B4" />
              </linearGradient>
              <radialGradient id={`g8b${uid}`}>
                <stop offset="0%" stopColor="#FFF3D0" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#FFE9A8" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#s8b${uid})`} />
            <circle cx={930} cy={530} r={560} fill={`url(#g8b${uid})`} />
          </Svg>
        }
        layers={[
          {
            preset: 'celestial',
            noDof: true,
            children: (
              <Svg>
                <CelestialHalo x={920} y={520} radius={250} color="#FFE9A8" intensity={0.85} />
                <circle cx={920} cy={520} r={40} fill="#FFF6DC" opacity={0.95} />
              </Svg>
            ),
          },
          {
            preset: 'farMountain',
            skyColor: '#D9D2BC',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1040} width={2000} height={470} atmosphere={0.62} skyColor="#D9D2BC" base="#6E8B7E" seed={191} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'midHill',
            skyColor: '#CFC8AE',
            children: (
              <Svg>
                <RidgeLayer x={540} y={1140} width={2000} height={390} atmosphere={0.38} skyColor="#CFC8AE" base="#4E6E52" seed={193} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'farForest',
            children: (
              <Svg>
                <path d="M-300,1210 C140,1080 480,1090 780,1140 C1020,1180 1200,1140 1400,1210 L1400,1420 L-300,1420 Z" fill="#3E5F43" />
                <TreeRow y={1150} scale={0.85} light={el} frame={f} seed={195} />
              </Svg>
            ),
          },
          {
            preset: 'midSet',
            children: (
              <Svg>
                {/* danau surut: permukaan turun + menyempit, tepi lumpur terekspos */}
                <g transform={`translate(0 ${settle * 66})`} opacity={1 - settle * 0.45}>
                  <WaterSurface
                    x={540}
                    y={1142}
                    width={1700}
                    depth={480}
                    skyColor="#D9D2BC"
                    deepColor="#2E4E55"
                    moonGlitterX={null}
                    reflections={[{x: 330, color: '#FFE9A8', width: 260, strength: 0.75}]}
                    seed={197}
                    frame={f}
                    light={el}
                  />
                </g>
                <GroundBand x={540} y={1152 + settle * 40} width={1700} depth={300} base="#7A6A4E" grass={0.35 * settle} curve={22} seed={199} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'subject',
            children: (
              <AbsoluteFill>
                <Svg>
                  <GroundBand x={540} y={1240} width={1700} depth={760} base="#4E6E44" grass={1.1} curve={30} seed={201} frame={f} light={el} />
                  <ContactShadow x={485} y={1072} rx={430} opacity={0.4} />
                  {/* gunung profil nyata muncul dari bentuk perahu terbalik */}
                  <g opacity={0.25 + morph * 0.75} transform="translate(485 1130) scale(1.28 1.42)">
                    <TangkubanParahu x={0} y={0} scale={1} steam={morph > 0.5} forestDetail={0.4 + morph * 0.6} seed={203} frame={f} light={el} />
                  </g>
                  {/* sisa lambung terbalik memudar ke lereng (match cut) */}
                  {morph < 1 ? (
                    <g transform="translate(485 1045) rotate(-180)" opacity={1 - morph}>
                      <PerahuRaksasa x={0} y={0} scale={1.02} progress={0.96} seed={161} frame={f} light={el} contactShadow={false} />
                    </g>
                  ) : null}
                  <rect x={118} y={378} width={674} height={72} rx={16} fill="rgba(10,22,18,0.55)" opacity={labelIn} />
                  <Label x={455} y={430} text="Gunung Tangkuban Parahu" size={54} opacity={labelIn} spacing={2} />
                  <line x1={520} y1={450} x2={590} y2={545} stroke="#F2E8D0" strokeWidth={2.6} opacity={labelIn * 0.85} />
                  <circle cx={594} cy={552} r={6} fill="#F2E8D0" opacity={labelIn} />
                  <Tree x={110} y={1250} scale={1.25} species="puspa" seed={205} frame={f} light={el} />
                  <Tree x={960} y={1240} scale={1.1} species="saninten" seed={207} frame={f} light={el} />
                  <Rock x={855} y={1280} w={180} h={96} moss={0.5} seed={209} frame={f} light={el} />
                </Svg>
                {/* Sangkuriang kecil skala kontras, pergi membelakangi */}
                <div style={{...figPos(250 - walkOut * 190, 1252, 305, 685), opacity: 1 - smooth((f - 62) / 10)}}>
                  <Sangkuriang
                    pose={f > 30 ? 'jalan' : 'sedih'}
                    expression="sedih"
                    angle="belakang"
                    flip
                    height={305}
                    frame={f}
                    light={charLight(light)}
                    wind={light.wind}
                    seed={211}
                    groundShadow={false}
                  />
                </div>
                <Svg>
                  <ContactShadow x={250 - walkOut * 190} y={1256} rx={62} opacity={0.6 * (1 - smooth((f - 62) / 10))} />
                </Svg>
              </AbsoluteFill>
            ),
          },
          {
            preset: 'nearForeground',
            children: (
              <Svg>
                <ForegroundGrass y={1630} light={el} frame={f} seed={213} />
              </Svg>
            ),
          },
          {
            preset: 'extremeForeground',
            children: (
              <Svg>
                <ExtremeLeaves light={el} frame={f} seed={215} />
              </Svg>
            ),
          },
        ]}
        fx={
          <>
            <PracticalsLayer light={light} frame={f} />
            <GodRays originX={920} originY={500} angleDeg={118} length={1250} spreadDeg={34} count={6} color="#FFE9A8" opacity={0.1} frame={f} seed={217} />
            <Particles kind="debuBerkas" frame={f} wind={light.wind} count={22} area={{x: 120, y: 1020, w: 760, h: 150}} />
            <Particles kind="serbukSari" frame={f} wind={light.wind} count={26} area={{x: 80, y: 560, w: 820, h: 620}} />
            <Particles kind="burung" frame={f} wind={light.wind} count={7} area={{x: 60, y: 380, w: 820, h: 240}} />
            <GradeFx light={light} frame={f} vignette={0.3} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 9A — Aerial relief Tangkuban Parahu + CTA (151 frame)               */
/* Cahaya: pagi emas aerial, matahari timur, kabut lembah.             */
/* Label sendiri di zona aman (env showLabels=false).                  */
/* ================================================================== */

export const Shot9A: React.FC<{frame: number}> = ({frame: f}) => {
  const labelIn = smooth((f - 18) / 24);
  const light = lightPreset('pagiAerial', {
    key: {angleDeg: 58, elevation: 0.55, color: '#FFEFC4', intensity: 0.98},
    fill: {color: '#9AB4BC', intensity: 0.52},
    rim: {color: '#FFF6D8', intensity: 0.5},
    wind: {dir: 1, strength: 0.5},
    skyColor: '#D9E2D2',
    ambient: 0.66,
    practicals: [{x: 940, y: 430, kind: 'matahari', color: '#FFEFC4', intensity: 0.5, radius: 520, seed: 6}],
  });
  const el = envLight(light, 0.05);
  const camera = cameraAt(
    f,
    mergeKeyframes(cam.crane(0, 151, {y: 78, scale: 1.19}, {y: -46, scale: 1.0}), cam.track(0, 151, 26, -22)),
    {drift: {seed: 76}},
  );
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill>
      <DepthScene
        camera={camera}
        skyColor="#D9E2D2"
        sky={
          <Svg>
            <defs>
              <linearGradient id={`s9a${uid}`} x1="0" y1="0" x2="0.6" y2="1">
                <stop offset="0%" stopColor="#5E8A9E" />
                <stop offset="52%" stopColor="#C4D2B2" />
                <stop offset="100%" stopColor="#F2E2B4" />
              </linearGradient>
              <radialGradient id={`g9a${uid}`}>
                <stop offset="0%" stopColor="#FFF6DC" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#FFEFC4" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#s9a${uid})`} />
            <circle cx={950} cy={440} r={560} fill={`url(#g9a${uid})`} />
          </Svg>
        }
        layers={[
          {
            preset: 'celestial',
            noDof: true,
            children: (
              <Svg>
                <CelestialHalo x={940} y={430} radius={260} color="#FFEFC4" intensity={0.85} />
                <circle cx={940} cy={430} r={38} fill="#FFF9E6" />
              </Svg>
            ),
          },
          {
            preset: 'farMountain',
            skyColor: '#D9E2D2',
            children: (
              <Svg>
                <RidgeLayer x={540} y={760} width={2100} height={430} atmosphere={0.64} skyColor="#D9E2D2" base="#7E97A3" seed={231} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'midHill',
            skyColor: '#CBD8C2',
            children: (
              <Svg>
                <RidgeLayer x={540} y={900} width={2100} height={400} atmosphere={0.4} skyColor="#CBD8C2" base="#5E7D5A" seed={233} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'farForest',
            children: (
              <Svg>
                <path d="M-300,1010 C160,890 520,900 820,950 C1060,990 1220,950 1400,1010 L1400,1240 L-300,1240 Z" fill="#46684C" />
                <TreeRow y={975} scale={0.7} light={el} frame={f} seed={235} />
              </Svg>
            ),
          },
          {
            preset: 'subject',
            children: (
              <Svg>
                {/* relief nyata: Kawah Ratu/Upas/Domas + Lembah Bandung + Citarum */}
                <g style={{filter: 'saturate(1.35) contrast(1.12)'}}><AerialTangkuban x={-30} y={205} width={1140} height={1390} showLabels={false} frame={f} seed={237} /></g>
                {/* label zona aman: x<960, di luar pita subtitle 1180–1450 */}
                <g opacity={labelIn}>
                  <rect x={108} y={333} width={644} height={70} rx={16} fill="rgba(10,22,18,0.55)" />
                  <Label x={430} y={385} text="Gunung Tangkuban Parahu" size={50} spacing={1.6} />
                  <line x1={560} y1={405} x2={598} y2={545} stroke="#F2E8D0" strokeWidth={2.6} opacity={0.9} />
                  <circle cx={601} cy={553} r={6} fill="#F2E8D0" />
                  <Label x={603} y={700} text="Kawah Ratu" size={33} italic spacing={1} />
                  <Label x={325} y={672} text="Kawah Upas" size={30} italic spacing={1} />
                  <Label x={240} y={985} text="Kawah Domas" size={30} italic spacing={1} />
                  <rect x={548} y={1462} width={334} height={58} rx={14} fill="rgba(10,22,18,0.5)" />
                  <Label x={715} y={1506} text="Sungai Citarum" size={42} italic spacing={1.2} />
                  <rect x={108} y={1468} width={384} height={58} rx={14} fill="rgba(10,22,18,0.5)" />
                  <Label x={300} y={1512} text="Lembah Bandung" size={44} spacing={2.2} />
                </g>
              </Svg>
            ),
          },
          {
            preset: 'midSet',
            depth: 1.18,
            atmosphere: 0,
            children: (
              <Svg>
                <Tree x={70} y={1560} scale={1.5} species="jamuju" seed={239} frame={f} light={el} />
                <Tree x={1010} y={1580} scale={1.35} species="puspa" seed={241} frame={f} light={el} />
              </Svg>
            ),
          },
          {
            preset: 'nearForeground',
            children: (
              <Svg>
                <ForegroundGrass y={1720} light={el} frame={f} seed={243} />
              </Svg>
            ),
          },
          {
            preset: 'extremeForeground',
            children: (
              <Svg>
                <ExtremeLeaves light={el} frame={f} seed={245} />
              </Svg>
            ),
          },
        ]}
        fx={
          <>
            <PracticalsLayer light={light} frame={f} />
            <GodRays originX={940} originY={430} angleDeg={122} length={1400} spreadDeg={36} count={6} color="#FFEFC4" opacity={0.05} frame={f} seed={247} />
            <FogLayer y={1120} height={140} color="#EEF0E8" opacity={0.16} wind={light.wind} frame={f} seed={249} />
            <FogLayer y={620} height={110} color="#F2EFE6" opacity={0.1} wind={light.wind} frame={f} seed={251} />
            <Particles kind="burung" frame={f} wind={light.wind} count={9} area={{x: 60, y: 460, w: 820, h: 300}} />
            <Particles kind="serbukSari" frame={f} wind={light.wind} count={30} area={{x: 80, y: 620, w: 820, h: 560}} />
            <GradeFx light={light} frame={f} vignette={0.48} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* Beat exports — durasi timing.ts, subtitle di dalam                  */
/* ================================================================== */

export const BeatKainMerahR3: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  assertR3Canvas(width, height);
  const beat = beatById('kain-merah');
  return (
    <AbsoluteFill>
      {frame < 86 ? (
        <Shot7A frame={frame} />
      ) : frame < 134 ? (
        <Shot7B frame={frame - 86} />
      ) : (
        <Shot7C frame={frame - 134} />
      )}
      <SubtitleR3 cues={cuesFor(beat)} frame={frame} />
    </AbsoluteFill>
  );
};

export const BeatTendanganR3: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  assertR3Canvas(width, height);
  const beat = beatById('tendangan');
  return (
    <AbsoluteFill>
      {frame < 94 ? <Shot8A frame={frame} /> : <Shot8B frame={frame - 94} />}
      <SubtitleR3 cues={cuesFor(beat)} frame={frame} />
    </AbsoluteFill>
  );
};

export const BeatCtaR3: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  assertR3Canvas(width, height);
  const beat = beatById('cta');
  return (
    <AbsoluteFill>
      <Shot9A frame={frame} />
      <SubtitleR3 cues={cuesFor(beat)} frame={frame} />
    </AbsoluteFill>
  );
};
