/**
 * SCENE-B RONDE 3 — shot 4A–6B komposisi vertikal 1080x1920.
 * Beat: pertemuan (4A/4B/4C), syarat (5A/5B/5C), pembangunan (6A/6B).
 * Timing persis 05-beat-shot.md / timing.ts (tidak diubah):
 *   pertemuan 267f: 4A 0-114, 4B 115-176, 4C 177-266
 *   syarat    234f: 5A 0-63,  5B 64-160,  5C 161-233
 *   pembangunan 208f: 6A 0-94, 6B 95-207
 * Cahaya kanonik ShotLight dari light.tsx; adapter kecil ke tipe lokal
 * env (azimuth/ambient) + karakter (keyDir/rim/shadow) di titik pakai.
 * Isi Sunda bible (P-SORE/P-SENJA-SYARAT/P-PETA/P-MALAM), nol isi Kongo.
 */
import React, {useId} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLoadFonts} from '../fonts';
import {beatById, cuesFor} from '../timing';
import {cam, cameraAt, EASE, mergeKeyframes} from './camera';
import {DepthScene} from './DepthScene';
import {assertR3Canvas, R3_CANVAS} from './format';
import {SubtitleR3} from './SubtitleR3';
import {ShotTransition, transitionProgress, type TransitionType} from './transitions';
import {
  Bloom, CastShadow, CelestialHalo, ContactShadow, flickerAt, FogLayer,
  GodRays, GrainR3, lightPreset, PracticalsLayer, SceneGrade, VignetteR3,
  WaterRipple, type ShotLight,
} from './light';
import {Particles} from './fx';
import {DayangSumbi, Jin, Sangkuriang} from './character';
import type {CharacterLight, JinVariant} from './character';
import {
  BambooClump, Bendungan, Gelondongan, GrassTuft, GroundBand, PapanStack, PandanLeaf,
  PerahuRaksasa, PetaJabarRelief, Puddle, RidgeLayer, Rock, RockCluster,
  Scaffold, ShoreEdge, Shrub, Tree, TreeFern, WaterSurface,
} from './env';
import type {ShotLight as EnvLight} from './env';

/* ---------------- adapter cahaya kanonik -> lokal ---------------- */
const envLight = (l: ShotLight): EnvLight => ({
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
  ambient: Math.min(1, Math.max(0, 1 - l.ambient)),
});
const charLight = (l: ShotLight, shadowStrength = 0.42): CharacterLight => {
  const c = Math.cos((l.key.angleDeg * Math.PI) / 180);
  return {
    keyDir: c < -0.25 ? -1 : c > 0.25 ? 1 : 0,
    keyColor: l.key.color,
    rimColor: l.rim.color,
    shadowColor: l.fill.color,
    shadowStrength,
    wind: l.wind,
  };
};

/* ---------------- helper umum ---------------- */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const LayerSvg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox={`0 0 ${R3_CANVAS.width} ${R3_CANVAS.height}`} width="100%" height="100%"
    style={{display: 'block', overflow: 'visible', position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

/** Langit gradien + awan bergerak ikut angin (layer sky DepthScene). */
const Sky: React.FC<{stops: Array<[string, string]>; frame: number; windDir: number; cloud?: string}> =
  ({stops, frame, windDir, cloud = 'rgba(255,244,214,0.5)'}) => {
    const id = useId().replace(/[^a-zA-Z0-9]/g, '');
    const dx = ((frame * 0.55 * windDir) % 1400 + 1400) % 1400;
    const clouds: Array<[number, number, number, number]> = [
      [-260, 430, 340, 42], [180, 560, 430, 50], [700, 470, 380, 44], [1050, 640, 460, 54], [420, 760, 520, 46],
    ];
    return (
      <LayerSvg>
        <defs>
          <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
            {stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
          </linearGradient>
        </defs>
        <rect x={-520} y={-520} width={2120} height={2960} fill={`url(#sky${id})`} />
        {clouds.map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x + dx - 700} cy={y} rx={rx} ry={ry} fill={cloud} opacity={0.5 - i * 0.06} />
        ))}
      </LayerSvg>
    );
  };

const Stars: React.FC<{frame: number; count?: number; maxY?: number; opacity?: number}> =
  ({frame, count = 90, maxY = 760, opacity = 1}) => (
    <LayerSvg>
      {Array.from({length: count}, (_, i) => {
        const x = (i * 173 + 41) % 1120 - 20;
        const y = 40 + ((i * 97) % maxY);
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame / 17 + i * 1.7));
        return <circle key={i} cx={x} cy={y} r={1.3 + (i % 3) * 0.9} fill="#EAF2EE" opacity={opacity * tw * (0.35 + (i % 5) * 0.13)} />;
      })}
    </LayerSvg>
  );

const SunDisc: React.FC<{x: number; y: number; r?: number; color?: string}> =
  ({x, y, r = 58, color = '#FFE9B0'}) => (
    <LayerSvg>
      <CelestialHalo x={x} y={y} radius={r * 6.2} color="#F7C46A" intensity={0.95} />
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x} cy={y} r={r * 0.82} fill="#FFF6D8" />
    </LayerSvg>
  );

const MoonDisc: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 62}) => (
  <LayerSvg>
    <CelestialHalo x={x} y={y} radius={r * 6.4} color="#BFD4DE" intensity={0.9} />
    <circle cx={x} cy={y} r={r} fill="#EDF2E6" />
    <circle cx={x - r * 0.34} cy={y - r * 0.28} r={r * 0.18} fill="#C9D4C6" opacity={0.85} />
    <circle cx={x + r * 0.36} cy={y + r * 0.34} r={r * 0.13} fill="#C9D4C6" opacity={0.8} />
    <circle cx={x + r * 0.12} cy={y - r * 0.5} r={r * 0.1} fill="#D5DECF" opacity={0.8} />
  </LayerSvg>
);

/** Obor tanah: tiang + api flicker sinkron glow practical. Origin = kaki. */
const Torch: React.FC<{x: number; y: number; frame: number; seed: number; scale?: number}> =
  ({x, y, frame, seed, scale = 1}) => {
    const fl = flickerAt(frame, seed);
    const lean = fl.dx * 0.6;
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <ContactShadow x={0} y={2} rx={44} opacity={0.65} />
        <path d="M-8,0 L-4,-118 L5,-118 L9,0 Z" fill="#33241A" />
        <path d="M-4,-118 L5,-118 L4,-96 L-3,-96 Z" fill="#1E140E" />
        <g transform={`translate(${lean} 0) scale(${0.92 + fl.intensity * 0.14})`}>
          <path d="M0,-196 Q24,-152 14,-120 Q0,-104 -14,-120 Q-23,-154 0,-196 Z" fill="#E8912D" opacity={0.96} />
          <path d="M0,-168 Q13,-140 7,-120 Q0,-110 -7,-120 Q-12,-142 0,-168 Z" fill="#FFD98A" />
          <path d="M0,-140 Q6,-128 3,-118 Q0,-113 -3,-118 Q-5,-129 0,-140 Z" fill="#FFF6D8" />
        </g>
      </g>
    );
  };

/** Penempatan figur manusia: cx tengah, groundY garis tanah, height px. */
const Fig: React.FC<{cx: number; groundY: number; height: number; totalH: number; children: React.ReactNode}> =
  ({cx, groundY, height, totalH, children}) => {
    const s = height / totalH;
    return (
      <div style={{position: 'absolute', left: cx - 350 * s, top: groundY - 790 * s, pointerEvents: 'none'}}>
        {children}
      </div>
    );
  };
const JIN_H: Record<JinVariant, number> = {1: 700, 2: 520, 3: 640, 4: 620, 5: 600};
const JinFig: React.FC<{cx: number; groundY: number; height: number; variant: JinVariant; children: React.ReactNode}> =
  ({cx, groundY, height, variant, children}) => {
    const s = height / JIN_H[variant];
    return (
      <div style={{position: 'absolute', left: cx - 310 * s, top: groundY - 790 * s, pointerEvents: 'none'}}>
        {children}
      </div>
    );
  };

/** FX overlay standar: practical -> kabut -> partikel -> grade/vignette/grain. */
const FxStack: React.FC<{
  light: ShotLight; frame: number; children?: React.ReactNode;
  fog?: {y: number; color: string; opacity: number};
}> = ({light, frame, children, fog}) => (
  <>
    <PracticalsLayer light={{...light, practicals: light.practicals.filter((p) => p.kind === 'obor' || p.kind === 'api' || p.kind === 'jendela')}} frame={frame} />
    {fog ? <FogLayer y={fog.y} height={170} color={fog.color} opacity={fog.opacity * 0.55} wind={light.wind} frame={frame} seed={17} /> : null}
    {children}
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs>
        <linearGradient id="fxshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#060D14" stopOpacity={0.34} />
          <stop offset="22%" stopColor="#060D14" stopOpacity={0} />
          <stop offset="78%" stopColor="#060D14" stopOpacity={0} />
          <stop offset="100%" stopColor="#060D14" stopOpacity={0.42} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#fxshade)" />
    </svg>
    {light.grade ? <SceneGrade color={light.grade.color} opacity={light.grade.opacity * 0.55} /> : null}
    <VignetteR3 strength={0.62} />
    <GrainR3 frame={frame} opacity={0.07} />
  </>
);

/** Hutan jauh siluet berlapis (layer farForest) dari pohon env kecil. */
const FarForest: React.FC<{frame: number; light: EnvLight; y: number; seed: number; dark?: string}> =
  ({frame, light, y, seed}) => (
    <LayerSvg>
      <path d={`M-260,${y + 260} L-260,${y + 60} Q-120,${y - 30} 40,${y + 40} Q220,${y - 50} 420,${y + 30} Q640,${y - 40} 840,${y + 40} Q1040,${y - 30} 1340,${y + 70} L1340,${y + 260} Z`} fill="#33503C" />
      {([[-60, 'puspa'], [150, 'saninten'], [360, 'jamuju'], [580, 'puspa'], [800, 'saninten'], [1010, 'jamuju'], [1180, 'puspa']] as const).map(([x, sp], i) => (
        <Tree key={i} species={sp} x={x} y={y + 90} scale={0.72 + (i % 3) * 0.12} seed={seed + i * 7} frame={frame} light={light} contactShadow={false} />
      ))}
    </LayerSvg>
  );

/** Foreground ekstrem: daun pandan sudut + ranting, blur dari preset. */
const ExtremeFg: React.FC<{frame: number; light: EnvLight; seed: number}> = ({frame, light, seed}) => (
  <LayerSvg>
    <PandanLeaf x={-30} y={1980} scale={1.9} len={430} seed={seed} frame={frame} light={light} opacity={0.97} />
    <PandanLeaf x={1110} y={2010} scale={1.7} len={400} seed={seed + 3} frame={frame} light={light} flip opacity={0.97} />
    <path d="M-160,120 C80,70 240,120 420,70" fill="none" stroke="#1C2E22" strokeWidth={15} strokeLinecap="round" opacity={0.55} />
    <path d="M1240,210 C1060,160 960,220 820,170" fill="none" stroke="#1C2E22" strokeWidth={12} strokeLinecap="round" opacity={0.5} />
    <ellipse cx={-60} cy={-40} rx={360} ry={190} fill="#16281E" opacity={0.88} />
    <ellipse cx={180} cy={-90} rx={300} ry={160} fill="#1C3326" opacity={0.8} />
    <ellipse cx={1140} cy={-50} rx={340} ry={180} fill="#16281E" opacity={0.88} />
    <ellipse cx={920} cy={-100} rx={280} ry={150} fill="#1C3326" opacity={0.78} />
  </LayerSvg>
);

/* ================= 4A — pertemuan mata air sore emas ================= */
/* Cahaya: key matahari sore barat-kiri 155deg #FFC978; fill langit
   #7A8CA0; rim emas #FFDF9E; practical matahari rendah kiri. Angin ke
   kanan 0,38 (kelopak/selendang/rumput searah). */
const LIGHT_4A = lightPreset('soreEmas', {
  key: {angleDeg: 155, elevation: 0.3, color: '#FFC978', intensity: 1},
  practicals: [{x: 150, y: 640, kind: 'matahari', color: '#FFE2A0', intensity: 0.95, radius: 560, seed: 9}],
  wind: {dir: 1, strength: 0.38},
  skyColor: '#F2C078',
});
export const Shot4A: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_4A; const env = envLight(light); const cl = charLight(light);
  const t = easeOut(frame / 78);
  const sangCx = lerp(800, 692, t); const sangGround = lerp(1006, 1052, t);
  const sangH = lerp(492, 548, t);
  const camera = cameraAt(frame, mergeKeyframes(
    cam.orbit(0, 114, 1.4),
    cam.pushIn(0, 114, 1.0, 1.07),
    cam.tilt(0, 114, 64, -26),
  ), {drift: {seed: 41}});
  return (
    <DepthScene camera={camera} skyColor="#F2C078"
      sky={<Sky frame={frame} windDir={1} stops={[['0%', '#4E7A72'], ['42%', '#D9B87E'], ['72%', '#FFD98A'], ['100%', '#E8A860']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: <SunDisc x={150} y={640} r={56} />},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={920} width={1700} height={430} atmosphere={0.65} skyColor="#F2C078" seed={43} light={env} base="#6E8B6A" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={420} y={1040} width={1600} height={380} atmosphere={0.4} skyColor="#F2C078" seed={47} light={env} base="#4E7050" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={880} seed={51} />},
        {preset: 'midSet', children: (
          <LayerSvg>
            <GroundBand x={540} y={1000} width={1500} depth={980} seed={53} frame={frame} light={env} base="#4A5C3E" />
            <Tree species="beringin" x={96} y={1120} scale={1.25} seed={57} frame={frame} light={env} />
            <Tree species="aren" x={952} y={1080} scale={1.1} seed={59} frame={frame} light={env} />
            <BambooClump x={820} y={1140} scale={0.95} seed={61} frame={frame} light={env} />
            <RockCluster x={640} y={1160} count={4} spread={420} seed={63} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <>
            <LayerSvg>
              <GroundBand x={540} y={1064} width={1500} depth={920} seed={67} frame={frame} light={env} base="#38452E" />
              <CastShadow x={300} y={1152} height={760} width={230} light={light} opacity={0.5} />
              <CastShadow x={sangCx} y={sangGround} height={sangH} width={160} light={light} opacity={0.45} />
              <Puddle x={560} y={1210} w={430} seed={71} frame={frame} light={env} skyColor="#F7E3B0" />
              <WaterRipple x={470} y={1206} frame={frame} startFrame={8} maxRadius={90} durationFrames={52} color="#FFF3CF" repeat />
              <WaterRipple x={650} y={1222} frame={frame} startFrame={34} maxRadius={70} durationFrames={48} color="#FFF3CF" repeat />
            </LayerSvg>
            {/* diagonal depan-belakang: Dayang dekat besar kiri, Sangkuriang jauh kecil kanan */}
            <Fig cx={sangCx} groundY={sangGround} height={sangH} totalH={685}>
              <Sangkuriang pose={frame < 76 ? 'jalan' : 'berdiri'} expression={frame < 60 ? 'netral' : 'terkejut'}
                angle="tiga-perempat" flip height={sangH} frame={frame} light={cl} wind={light.wind} seed={5} sarung />
            </Fig>
            <Fig cx={300} groundY={1152} height={768} totalH={670}>
              <DayangSumbi pose="berdiri" expression={frame < 52 ? 'senang' : 'terkejut'}
                angle={frame < 46 ? 'samping' : 'tiga-perempat'} height={768} frame={frame}
                light={cl} wind={light.wind} seed={3} selendang />
            </Fig>
          </>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <Puddle x={640} y={1720} w={520} seed={73} frame={frame} light={env} skyColor="#E8C184" />
            <Rock x={150} y={1560} w={300} h={210} seed={79} light={env} moss={0.5} />
            <Shrub kind="talas" x={880} y={1520} scale={1.5} seed={83} frame={frame} light={env} />
            <GrassTuft x={420} y={1640} scale={1.8} width={240} blades={40} seed={89} frame={frame} light={env} />
            <TreeFern x={90} y={1740} scale={1.4} seed={97} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={101} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame} fog={{y: 930, color: '#F2D8A8', opacity: 0.11}}>
          <Bloom x={150} y={640} radius={380} color="#FFD98A" intensity={0.9} frame={frame} />
          <GodRays originX={110} originY={430} angleDeg={58} length={1250} spreadDeg={34} count={6} color="#FFE2A0" opacity={0.15} frame={frame} seed={7} />
          <Particles kind="kelopak" count={34} frame={frame} wind={light.wind} seed={11}
            area={{x: 30, y: 420, w: 880, h: 700}} avoidRects={[{x: 190, y: 360, w: 240, h: 300}, {x: 600, y: 480, w: 190, h: 260}]} />
          <Particles kind="serbukSari" count={42} frame={frame} wind={light.wind} seed={13}
            area={{x: 60, y: 520, w: 820, h: 620}} avoidRects={[{x: 190, y: 360, w: 240, h: 300}]} />
        </FxStack>
      )} />
  );
};

/* ================= 4B — lamaran bunga OTS/diagonal ================= */
/* Cahaya sama 4A (kontinuitas sore), practical matahari lebih rendah. */
const LIGHT_4B = lightPreset('soreEmas', {
  key: {angleDeg: 158, elevation: 0.26, color: '#FFBE6A', intensity: 1},
  practicals: [{x: 130, y: 700, kind: 'matahari', color: '#FFE2A0', intensity: 0.9, radius: 540, seed: 9}],
  wind: {dir: 1, strength: 0.34},
  skyColor: '#F2C078',
});
export const Shot4B: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_4B; const env = envLight(light); const cl = charLight(light);
  const camera = cameraAt(frame, mergeKeyframes(
    cam.orbit(0, 61, 1.1),
    cam.tilt(0, 61, 36, -14),
    cam.pushIn(0, 61, 1.02, 1.13),
  ), {drift: {seed: 43}});
  return (
    <DepthScene camera={camera} skyColor="#F2C078"
      sky={<Sky frame={frame + 120} windDir={1} stops={[['0%', '#5E8A80'], ['45%', '#E8C184'], ['78%', '#FFD98A'], ['100%', '#E8A860']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: <SunDisc x={130} y={700} r={54} />},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={940} width={1700} height={430} atmosphere={0.65} skyColor="#F2C078" seed={43} light={env} base="#6E8B6A" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={460} y={1060} width={1600} height={380} atmosphere={0.4} skyColor="#F2C078" seed={47} light={env} base="#4A6A4C" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={900} seed={103} />},
        {preset: 'midSet', children: (
          <LayerSvg>
            <GroundBand x={540} y={1020} width={1500} depth={960} seed={107} frame={frame} light={env} base="#4A5C3E" />
            <Tree species="puspa" x={110} y={1140} scale={1.3} seed={109} frame={frame} light={env} />
            <Tree species="saninten" x={940} y={1100} scale={1.15} seed={113} frame={frame} light={env} />
            <BambooClump x={760} y={1160} scale={0.9} seed={127} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <>
            <LayerSvg>
              <GroundBand x={540} y={1080} width={1500} depth={900} seed={131} frame={frame} light={env} base="#42503A" />
              <CastShadow x={350} y={1164} height={700} width={260} light={light} opacity={0.52} />
              <CastShadow x={716} y={1016} height={630} width={190} light={light} opacity={0.46} />
              <Puddle x={620} y={1230} w={360} seed={137} frame={frame} light={env} skyColor="#F7E3B0" />
              <WaterRipple x={600} y={1226} frame={frame} startFrame={10} maxRadius={76} durationFrames={46} color="#FFF3CF" repeat />
            </LayerSvg>
            {/* Dayang jauh kecil kanan-atas; Sangkuriang berlutut dekat besar kiri-bawah (bunga di tangan terbaca) */}
            <Fig cx={716} groundY={1016} height={630} totalH={670}>
              <DayangSumbi pose="berdiri" expression="terkejut" angle="tiga-perempat" flip
                height={630} frame={frame} light={cl} wind={light.wind} seed={3} selendang />
            </Fig>
            <Fig cx={350} groundY={1164} height={840} totalH={685}>
              <Sangkuriang pose="melamar" expression="cinta" angle="tiga-perempat"
                height={840} frame={frame} light={cl} wind={light.wind} seed={5} sarung />
            </Fig>
          </>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <Shrub kind="pakis" x={120} y={1560} scale={1.6} seed={139} frame={frame} light={env} />
            <GrassTuft x={700} y={1620} scale={1.9} width={260} blades={42} seed={149} frame={frame} light={env} />
            <Rock x={920} y={1580} w={260} h={190} seed={151} light={env} moss={0.45} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={157} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame} fog={{y: 950, color: '#F2D8A8', opacity: 0.1}}>
          <GodRays originX={100} originY={480} angleDeg={56} length={1180} spreadDeg={30} count={5} color="#FFE2A0" opacity={0.14} frame={frame} seed={8} />
          <Particles kind="kelopak" count={40} frame={frame} wind={light.wind} seed={17}
            area={{x: 40, y: 380, w: 860, h: 720}} avoidRects={[{x: 250, y: 420, w: 300, h: 340}, {x: 620, y: 360, w: 200, h: 280}]} />
          <Particles kind="serbukSari" count={36} frame={frame} wind={light.wind} seed={19}
            area={{x: 80, y: 560, w: 780, h: 560}} avoidRects={[{x: 250, y: 420, w: 300, h: 340}]} />
        </FxStack>
      )} />
  );
};

/* ================= 4C — CU Dayang sedih ================= */
/* Key sore barat rim emas kuat; fill dingin; wajah ~37% tinggi frame
   (figur 4600px, kepala ~687px). Rack focus OTS Sangkuriang -> Dayang. */
const LIGHT_4C = lightPreset('soreEmas', {
  key: {angleDeg: 160, elevation: 0.24, color: '#FFB35C', intensity: 1.05},
  rim: {color: '#FFDF9E', intensity: 1},
  practicals: [{x: 110, y: 760, kind: 'matahari', color: '#FFD98A', intensity: 0.9, radius: 620, seed: 9}],
  wind: {dir: 1, strength: 0.3},
  skyColor: '#E8B878',
});
export const Shot4C: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_4C; const env = envLight(light); const cl = charLight(light, 0.5);
  const expr = frame < 30 ? 'terkejut' : frame < 62 ? 'ragu' : 'sedih';
  const camera = cameraAt(frame, mergeKeyframes(
    cam.pushIn(0, 89, 1.0, 1.06),
    cam.tilt(0, 89, 30, -18),
    cam.rackFocus(6, 34, 1.45, 1.0),
  ), {drift: {seed: 47}});
  return (
    <DepthScene camera={camera} skyColor="#E8B878"
      sky={<Sky frame={frame + 200} windDir={1} stops={[['0%', '#527A74'], ['48%', '#E0B57E'], ['100%', '#D98A4E']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: <SunDisc x={110} y={760} r={52} />},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={980} width={1700} height={420} atmosphere={0.65} skyColor="#E8B878" seed={43} light={env} base="#647F60" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={480} y={1100} width={1600} height={380} atmosphere={0.4} skyColor="#E8B878" seed={47} light={env} base="#425E44" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={940} seed={163} />},
        {preset: 'midSet', children: (
          <LayerSvg>
            <Tree species="beringin" x={90} y={1180} scale={1.35} seed={167} frame={frame} light={env} />
            <Tree species="aren" x={960} y={1140} scale={1.2} seed={173} frame={frame} light={env} />
            <BambooClump x={820} y={1200} scale={1} seed={179} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <Fig cx={190} groundY={4660} height={4600} totalH={670}>
            <DayangSumbi pose="sedih" expression={expr} angle="tiga-perempat"
              height={4600} frame={frame} light={cl} wind={light.wind} seed={3} selendang groundShadow={false} />
          </Fig>
        )},
        {preset: 'nearForeground', children: (
          /* OTS: bahu/belakang kepala Sangkuriang blur kanan-bawah */
          <Fig cx={1180} groundY={5200} height={4400} totalH={685}>
            <Sangkuriang pose="berdiri" expression="cinta" angle="belakang" flip
              height={4400} frame={frame} light={cl} wind={light.wind} seed={5} groundShadow={false} />
          </Fig>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={181} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame}>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
            <defs>
              <linearGradient id="subshade4c" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#140E0A" stopOpacity={0} />
                <stop offset="18%" stopColor="#140E0A" stopOpacity={0.62} />
                <stop offset="82%" stopColor="#140E0A" stopOpacity={0.62} />
                <stop offset="100%" stopColor="#140E0A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <rect x={0} y={1120} width={1080} height={420} fill="url(#subshade4c)" />
          </svg>
          <Particles kind="kelopak" count={26} frame={frame} wind={light.wind} seed={23}
            area={{x: 30, y: 300, w: 860, h: 760}} avoidRects={[{x: 40, y: 220, w: 520, h: 760}]} />
          <Particles kind="serbukSari" count={30} frame={frame} wind={light.wind} seed={29}
            area={{x: 60, y: 420, w: 800, h: 640}} avoidRects={[{x: 40, y: 220, w: 520, h: 760}]} />
        </FxStack>
      )} />
  );
};

/* ================= 5A — insert eyeline luka ================= */
/* Senja syarat: key sisa barat #FF9A5C, fill #55647A, rim #FFB37C.
   Rack focus mata Dayang (depth 0,7) -> luka dahi Sangkuriang (1,0). */
const LIGHT_5A = lightPreset('senja', {
  key: {angleDeg: 166, elevation: 0.16, color: '#FF9A5C', intensity: 0.98},
  practicals: [{x: 90, y: 820, kind: 'matahari', color: '#FFB37C', intensity: 0.85, radius: 580, seed: 8}],
  wind: {dir: 1, strength: 0.42},
  skyColor: '#D98A4E',
});
export const Shot5A: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_5A; const env = envLight(light); const cl = charLight(light, 0.52);
  const camera = cameraAt(frame, mergeKeyframes(
    cam.track(0, 63, -34, 44),
    cam.pushIn(0, 63, 1.0, 1.08),
    cam.rackFocus(14, 30, 0.7, 1.0),
  ), {drift: {seed: 53}});
  return (
    <DepthScene camera={camera} skyColor="#D98A4E"
      sky={<Sky frame={frame + 300} windDir={1} cloud="rgba(255,214,170,0.4)"
        stops={[['0%', '#38505F'], ['45%', '#96684C'], ['78%', '#D98A4E'], ['100%', '#B96A3E']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: <SunDisc x={90} y={820} r={48} color="#FFC490" />},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={1020} width={1700} height={420} atmosphere={0.62} skyColor="#D98A4E" seed={191} light={env} base="#4A6058" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={500} y={1140} width={1600} height={380} atmosphere={0.38} skyColor="#D98A4E" seed={193} light={env} base="#334C40" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={980} seed={197} />},
        {preset: 'midSet', children: (
          /* Dayang CU kiri-atas, mata mengarah ke luka (eyeline diagonal turun-kanan) */
          <Fig cx={300} groundY={4040} height={3800} totalH={670}>
            <DayangSumbi pose="menunjuk" expression="tegas" angle="tiga-perempat"
              height={3800} frame={frame} light={cl} wind={light.wind} seed={3} selendang groundShadow={false} />
          </Fig>
        )},
        {preset: 'subject', children: (
          /* Sangkuriang CU kanan-bawah, dahi+luka bidang tajam akhir rack */
          <Fig cx={752} groundY={4780} height={4200} totalH={685}>
            <Sangkuriang pose="berdiri" expression="ragu" angle="tiga-perempat" flip
              height={4200} frame={frame} light={cl} wind={light.wind} seed={5} groundShadow={false} />
          </Fig>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <Shrub kind="pakis" x={110} y={1620} scale={1.7} seed={199} frame={frame} light={env} />
            <GrassTuft x={860} y={1680} scale={2} width={280} blades={44} seed={211} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={223} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame} fog={{y: 1010, color: '#C98A5E', opacity: 0.16}}>
          <Particles kind="daunGugur" count={24} frame={frame} wind={light.wind} seed={31}
            area={{x: 30, y: 320, w: 860, h: 760}} avoidRects={[{x: 60, y: 220, w: 480, h: 620}, {x: 500, y: 520, w: 460, h: 640}]} />
          <Particles kind="serangga" count={18} frame={frame} wind={light.wind} seed={37}
            area={{x: 80, y: 480, w: 780, h: 560}} avoidRects={[{x: 60, y: 220, w: 480, h: 620}, {x: 500, y: 520, w: 460, h: 640}]} />
        </FxStack>
      )} />
  );
};

/* ================= 5B — peta relief syarat bendung ================= */
/* Grafis P-PETA: latar hijau hutan gelap, rute gading tergambar,
   highlight bendungan + danau purba beranimasi, label terbaca vertikal. */
const LIGHT_5B = lightPreset('senja', {
  key: {angleDeg: 120, elevation: 0.5, color: '#E8DCC2', intensity: 0.7},
  practicals: [],
  wind: {dir: 1, strength: 0.25},
  skyColor: '#16281E',
  grade: {color: '#16281E', opacity: 0.08},
});
export const Shot5B: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_5B; const env = envLight(light);
  const route = interpolate(frame, [4, 78], [0.04, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const damOn = clamp01((frame - 52) / 22);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 6);
  const camera = cameraAt(frame, mergeKeyframes(
    cam.track(0, 96, 34, -30),
    cam.pushIn(0, 96, 1.0, 1.06),
    cam.tilt(0, 96, 52, -38),
  ), {drift: {seed: 59}});
  /* posisi bendungan/danau pada kotak peta x50 y430 w880 h700 (relatif proof-env) */
  const damX = 415; const damY = 768;
  return (
    <DepthScene camera={camera} skyColor="#16281E" background="#16281E"
      sky={(
        <LayerSvg>
          <rect x={-520} y={-520} width={2120} height={2960} fill="#060F0A" />
          <ellipse cx={480} cy={760} rx={760} ry={900} fill="#1D3527" opacity={0.85} />
          <ellipse cx={480} cy={760} rx={520} ry={640} fill="#2A4A34" opacity={0.6} />
        </LayerSvg>
      )}
      layers={[
        {preset: 'celestial', noDof: true, children: <Stars frame={frame} count={46} maxY={1500} opacity={0.5} />},
        {preset: 'farMountain', atmosphere: 0.35, children: (
          <LayerSvg>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={480} cy={790} rx={560 - i * 110} ry={430 - i * 84} fill="none"
                stroke="#3E5A44" strokeWidth={2.4} opacity={0.5 - i * 0.08} strokeDasharray="10 14" />
            ))}
          </LayerSvg>
        )},
        {preset: 'midHill', atmosphere: 0.2, children: (
          <LayerSvg><RidgeLayer x={480} y={1520} width={1700} height={420} atmosphere={0.3} skyColor="#16281E" seed={227} light={env} base="#243E2C" /></LayerSvg>
        )},
        {preset: 'farForest', atmosphere: 0.12, children: (
          <LayerSvg>
            <Tree species="puspa" x={70} y={1560} scale={1.1} seed={229} frame={frame} light={env} />
            <Tree species="jamuju" x={920} y={1540} scale={1.05} seed={233} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'midSet', children: (
          <LayerSvg>
            <rect x={34} y={414} width={912} height={732} rx={26} fill="#E8DCC2" opacity={0.62} />
            <rect x={34} y={414} width={912} height={732} rx={26} fill="none" stroke="#C9A86A" strokeWidth={3} opacity={0.85} />
            <rect x={46} y={426} width={888} height={708} rx={20} fill="none" stroke="#C9A86A" strokeWidth={1.4} opacity={0.45} />
            <text x={480} y={336} textAnchor="middle" fontFamily="'EB Garamond', Georgia, serif" fontSize={40}
              letterSpacing={12} fill="#C9A86A">SYARAT MUSTAHIL</text>
            <line x1={300} y1={366} x2={660} y2={366} stroke="#C9A86A" strokeWidth={2.2} opacity={0.8} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <LayerSvg>
            <PetaJabarRelief x={50} y={430} width={880} height={700} routeProgress={route}
              showLabels highlightDam={damOn > 0.05} frame={frame} seed={2} />
            {/* highlight bendungan berdenyut + danau purba terisi */}
            <g opacity={damOn}>
              <circle cx={damX} cy={damY} r={26 + pulse * 22} fill="none" stroke="#FFD98A" strokeWidth={4} opacity={0.85 - pulse * 0.35} />
              <circle cx={damX} cy={damY} r={13} fill="#FFF3CF" stroke="#C9A86A" strokeWidth={3} />
              <ellipse cx={545} cy={800} rx={118 * damOn} ry={52 * damOn} fill="#4E7E8C" opacity={0.55} transform="rotate(18 545 800)" />
              <path d={`M${damX - 14},${damY - 10} L${damX - 120},${damY - 96} L${damX - 132},${damY - 96}`} fill="none" stroke="#F2E8D0" strokeWidth={2.6} />
              <text x={damX - 142} y={damY - 88} textAnchor="end" fontFamily="'EB Garamond', Georgia, serif" fontSize={38} fontWeight={700} fill="#F2E8D0">Bendungan</text>
              <text x={660} y={972} textAnchor="middle" fontFamily="'EB Garamond', Georgia, serif" fontSize={36} fontStyle="italic" fill="#DCE8DC">danau purba</text>
            </g>
          </LayerSvg>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <Shrub kind="pakis" x={100} y={1700} scale={1.6} seed={239} frame={frame} light={env} />
            <GrassTuft x={800} y={1760} scale={1.9} width={260} blades={40} seed={241} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={251} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame}>
          <Bloom x={damX} y={damY} radius={150} color="#FFD98A" intensity={0.55 * damOn} frame={frame} />
          <Particles kind="magis" count={30} frame={frame} wind={light.wind} seed={41}
            area={{x: 90, y: 460, w: 780, h: 620}} />
          <Particles kind="debuBerkas" count={34} frame={frame} wind={light.wind} seed={43}
            area={{x: 60, y: 300, w: 840, h: 900}} />
        </FxStack>
      )} />
  );
};

/* ================= 5C — Dayang menunjuk lembah ================= */
/* Senja->malam: key sisa barat, bulan terbit timur (kanan), bintang
   pertama. Lembah+sungai bertumpuk di bawah gestur menunjuk. */
const LIGHT_5C = lightPreset('senja', {
  key: {angleDeg: 168, elevation: 0.14, color: '#FF9A5C', intensity: 0.9},
  rim: {color: '#D8E4E2', intensity: 0.75},
  practicals: [
    {x: 90, y: 860, kind: 'matahari', color: '#FFB37C', intensity: 0.75, radius: 520, seed: 8},
    {x: 862, y: 414, kind: 'bulan', color: '#D8E4E2', intensity: 0.8, radius: 380, seed: 3},
  ],
  wind: {dir: 1, strength: 0.55},
  skyColor: '#5E7484',
});
export const Shot5C: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_5C; const env = envLight(light); const cl = charLight(light, 0.5);
  const moonY = lerp(486, 424, easeOut(frame / 72));
  const camera = cameraAt(frame, mergeKeyframes(
    cam.track(0, 72, -44, 52),
    cam.pushIn(0, 72, 1.0, 1.05),
    cam.tilt(0, 72, -34, 58),
  ), {drift: {seed: 61}});
  return (
    <DepthScene camera={camera} skyColor="#5E7484"
      sky={<Sky frame={frame + 400} windDir={1} cloud="rgba(255,200,160,0.32)"
        stops={[['0%', '#162A38'], ['42%', '#4E5A52'], ['74%', '#FFD98A'], ['100%', '#7A4E38']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: (
          <>
            <Stars frame={frame} count={54} maxY={620} opacity={0.85} />
            <MoonDisc x={862} y={moonY} r={54} />
            <SunDisc x={90} y={860} r={44} color="#FFC490" />
          </>
        )},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={980} width={1700} height={460} atmosphere={0.62} skyColor="#5E7484" seed={257} light={env} base="#3E5A63" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={420} y={1120} width={1600} height={420} atmosphere={0.4} skyColor="#5E7484" seed={263} light={env} base="#2E4A4A" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={1000} seed={269} />},
        {preset: 'midSet', children: (
          <LayerSvg>
            {/* lereng lembah kiri-kanan konvergen ke sungai di dasar */}
            <path d="M-260,1980 L-260,1040 L1340,1040 L1340,1980 Z" fill="#1A2E2A" />
            <path d="M-260,1980 L-260,1080 C60,1180 240,1420 380,1980 Z" fill="#0C1A20" />
            <path d="M1340,1980 L1340,1060 C1020,1170 840,1420 700,1980 Z" fill="#08141A" />
            <path d="M-260,1980 L-260,1080 C60,1180 240,1420 380,1980" fill="none" stroke="#E8A860" strokeWidth={5} opacity={0.5} />
            <Tree species="puspa" x={120} y={1180} scale={1.15} seed={271} frame={frame} light={env} />
            <Tree species="jamuju" x={940} y={1160} scale={1.1} seed={277} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <>
            <LayerSvg>
              {/* sungai Citarum berkelok di dasar lembah, glint mengalir */}
              <path d="M540,1080 C470,1240 640,1360 560,1520 C500,1640 600,1780 540,1980 L700,1980 C760,1760 660,1620 720,1480 C790,1320 640,1210 700,1080 Z" fill="#33505A" />
              <path d="M540,1080 C470,1240 640,1360 560,1520 C500,1640 600,1780 540,1980" fill="none" stroke="#EAF6F6" strokeWidth={7} opacity={0.8} />
              <path d="M700,1080 C640,1210 790,1320 720,1480 C660,1620 760,1760 700,1980" fill="none" stroke="#EAF6F6" strokeWidth={7} opacity={0.8} />
              <line x1={560} y1={1140} x2={640} y2={1140} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={627} y1={1202} x2={707} y2={1202} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={604} y1={1264} x2={684} y2={1264} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={581} y1={1326} x2={661} y2={1326} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={648} y1={1388} x2={728} y2={1388} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={625} y1={1450} x2={705} y2={1450} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={602} y1={1512} x2={682} y2={1512} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={579} y1={1574} x2={659} y2={1574} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={646} y1={1636} x2={726} y2={1636} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={623} y1={1698} x2={703} y2={1698} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={600} y1={1760} x2={680} y2={1760} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={577} y1={1822} x2={657} y2={1822} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <line x1={644} y1={1884} x2={724} y2={1884} stroke="#FFF3CF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
              <GroundBand x={300} y={1086} width={760} depth={300} seed={281} frame={frame} light={env} base="#33503E" />
              <CastShadow x={300} y={1146} height={760} width={230} light={light} opacity={0.5} />
              <CastShadow x={742} y={1024} height={540} width={160} light={light} opacity={0.44} />
            </LayerSvg>
            <Fig cx={742} groundY={1024} height={540} totalH={685}>
              <Sangkuriang pose="berdiri" expression="ragu" angle="tiga-perempat" flip
                height={540} frame={frame} light={cl} wind={light.wind} seed={5} />
            </Fig>
            {/* Dayang dekat besar menunjuk lembah/timur, kain+rambut ikut angin */}
            <Fig cx={300} groundY={1146} height={760} totalH={670}>
              <DayangSumbi pose="menunjuk" expression="tegas" angle="tiga-perempat"
                height={760} frame={frame} light={cl} wind={light.wind} seed={3} selendang />
            </Fig>
          </>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <Rock x={140} y={1600} w={320} h={230} seed={283} light={env} moss={0.4} />
            <Shrub kind="cantigi" x={920} y={1580} scale={1.6} seed={293} frame={frame} light={env} />
            <GrassTuft x={430} y={1700} scale={1.9} width={260} blades={42} seed={307} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={311} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame} fog={{y: 1180, color: '#8AA0AC', opacity: 0.22}}>
          <Bloom x={862} y={moonY} radius={380} color="#D8E4E2" intensity={1} frame={frame} />
          <Bloom x={90} y={860} radius={400} color="#FFB37C" intensity={1.05} frame={frame} />
          <Particles kind="kunang" count={26} frame={frame} wind={light.wind} seed={47}
            area={{x: 60, y: 700, w: 840, h: 460}} avoidRects={[{x: 180, y: 360, w: 260, h: 320}]} />
          <Particles kind="daunGugur" count={28} frame={frame} wind={light.wind} seed={53}
            area={{x: 30, y: 420, w: 880, h: 700}} avoidRects={[{x: 180, y: 360, w: 260, h: 320}]} />
        </FxStack>
      )} />
  );
};

/* ================= 6A — malam jin membangun perahu ================= */
/* P-MALAM: key biru bulan 62deg (timur-kanan atas) #A9C6E8, practical
   obor hangat x2, rim perak+ jingga. Kontras malam dijaga nilai lebar. */
const LIGHT_6A = lightPreset('malamBulanObor', {
  key: {angleDeg: 62, elevation: 0.55, color: '#A9C6E8', intensity: 0.9},
  rim: {color: '#F0A24A', intensity: 0.95},
  practicals: [
    {x: 170, y: 952, kind: 'obor', color: '#FFB35C', intensity: 0.9, radius: 430, seed: 11},
    {x: 856, y: 884, kind: 'obor', color: '#FFB35C', intensity: 0.95, radius: 400, seed: 12},
    {x: 748, y: 392, kind: 'bulan', color: '#D8E4E2', intensity: 0.9, radius: 400, seed: 3},
  ],
  wind: {dir: 1, strength: 0.36},
  skyColor: '#1E3A4A',
});
export const Shot6A: React.FC<{frame: number}> = ({frame}) => {
  const light = LIGHT_6A; const env = envLight(light); const cl = charLight(light, 0.55);
  const camera = cameraAt(frame, mergeKeyframes(
    cam.pedestal(0, 94, 26, -22),
    cam.pushIn(0, 94, 1.0, 1.05),
    cam.track(0, 94, -52, 56),
  ), {drift: {seed: 67}});
  /* jin pengangkut berirama: dua arah, wrap halus di tepi set */
  const carriers: Array<{v: JinVariant; base: number; ground: number; h: number; dir: 1 | -1; speed: number; seed: number}> = [
    {v: 1, base: 60, ground: 1096, h: 540, dir: 1, speed: 3.4, seed: 21},
    {v: 2, base: 960, ground: 1030, h: 440, dir: -1, speed: 2.9, seed: 23},
    {v: 3, base: 520, ground: 1006, h: 480, dir: 1, speed: 2.6, seed: 27},
    {v: 4, base: 820, ground: 1124, h: 500, dir: -1, speed: 3.8, seed: 29},
    {v: 5, base: 300, ground: 982, h: 440, dir: 1, speed: 2.2, seed: 31},
  ];
  const wrapX = (base: number, dir: number, speed: number) => {
    const span = 1080;
    const raw = base + dir * frame * speed;
    return ((raw % span) + span) % span;
  };
  return (
    <DepthScene camera={camera} skyColor="#1E3A4A"
      sky={<Sky frame={frame} windDir={1} cloud="rgba(70,100,130,0.35)"
        stops={[['0%', '#060F1E'], ['52%', '#142C3C'], ['100%', '#1E3A44']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: (
          <><Stars frame={frame} count={110} maxY={820} /><MoonDisc x={748} y={392} r={62} /></>
        )},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={940} width={1700} height={460} atmosphere={0.55} skyColor="#1E3A4A" seed={313} light={env} base="#1C3342" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={460} y={1060} width={1600} height={420} atmosphere={0.36} skyColor="#1E3A4A" seed={317} light={env} base="#162A30" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={920} seed={331} />},
        {preset: 'midSet', children: (
          <LayerSvg>
            <GroundBand x={540} y={1006} width={1500} depth={500} seed={337} frame={frame} light={env} base="#2A2A26" />
            <PerahuRaksasa x={560} y={1064} scale={1.0} seed={3} frame={frame} light={env} progress={0.55} />
            <Scaffold x={210} y={1120} width={320} levels={3} seed={4} light={env} />
            <Tree species="puspa" x={84} y={1080} scale={1.2} seed={347} frame={frame} light={env} />
            <Tree species="jamuju" x={986} y={1050} scale={1.1} seed={349} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <>
            <LayerSvg>
              <GroundBand x={540} y={1060} width={1500} depth={420} seed={353} frame={frame} light={env} base="#33302A" />
              <CastShadow x={292} y={1160} height={780} width={240} light={light} opacity={0.55} />
              <PapanStack x={150} y={1146} scale={0.9} seed={6} light={env} />
              <Gelondongan x={830} y={1152} scale={0.82} seed={5} light={env} />
              <Torch x={170} y={1150} frame={frame} seed={11} />
              <Torch x={856} y={1082} frame={frame} seed={12} scale={0.92} />
            </LayerSvg>
            {carriers.map((c, i) => {
              const cx = wrapX(c.base, c.dir, c.speed);
              const bob = Math.abs(Math.sin(frame / 5 + i * 1.9)) * 7;
              return (
                <JinFig key={i} cx={cx} groundY={c.ground - bob} height={c.h} variant={c.v}>
                  <Jin variant={c.v} pose="angkut" flip={c.dir < 0} height={c.h} frame={frame}
                    light={cl} wind={light.wind} seed={c.seed} />
                </JinFig>
              );
            })}
            {/* Sangkuriang memimpin dekat besar kiri */}
            <Fig cx={292} groundY={1160} height={780} totalH={685}>
              <Sangkuriang pose="memimpin" expression="tegas" angle="tiga-perempat"
                height={780} frame={frame} light={cl} wind={light.wind} seed={5} sleevesRolled />
            </Fig>
          </>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <WaterSurface x={540} y={1270} width={1500} depth={700} seed={8} frame={frame} light={env}
              skyColor="#6E9AA8" deepColor="#060F1A" moonGlitterX={208}
              reflections={[{x: -370, color: '#F0A24A', width: 42, strength: 0.95}, {x: 316, color: '#E8912D', width: 36, strength: 0.9}]}
              ripples={[{x: -160, y: 300, t0: frame - 30}, {x: 240, y: 430, t0: frame - 52}]} />
            <ShoreEdge x={540} y={1274} width={1500} depth={80} seed={9} frame={frame} light={env} />
            <RockCluster x={240} y={1640} count={4} spread={520} seed={359} frame={frame} light={env} submerge={0.55} />
            <Shrub kind="pakis" x={950} y={1580} scale={1.5} seed={367} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={373} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame} fog={{y: 1120, color: '#5E7A8C', opacity: 0.2}}>
          <Bloom x={170} y={952} radius={300} color="#FFB35C" intensity={0.85} frame={frame} />
          <Bloom x={856} y={884} radius={280} color="#FFB35C" intensity={0.8} frame={frame} />
          <Bloom x={748} y={392} radius={340} color="#D8E4E2" intensity={0.7} frame={frame} />
          <Particles kind="kunang" count={44} frame={frame} wind={light.wind} seed={59}
            area={{x: 40, y: 620, w: 900, h: 520}} avoidRects={[{x: 180, y: 360, w: 240, h: 320}]} />
          <Particles kind="bara" count={30} frame={frame} wind={light.wind} seed={61}
            area={{x: 170, y: 950, w: 60, h: 60}} respectSubtitleZone={false} />
          <Particles kind="asap" count={20} frame={frame} wind={light.wind} seed={67}
            area={{x: 856, y: 880, w: 60, h: 60}} respectSubtitleZone={false} />
          <Particles kind="magis" count={16} frame={frame} wind={light.wind} seed={71}
            area={{x: 120, y: 560, w: 760, h: 560}} avoidRects={[{x: 180, y: 360, w: 240, h: 320}]} />
        </FxStack>
      )} />
  );
};

/* ================= 6B — perahu hampir selesai, danau terisi ================= */
/* Bulan bergerak cepat ke barat (tekanan waktu), air naik, tilt air->bulan. */
const LIGHT_6B = lightPreset('malamBulanObor', {
  key: {angleDeg: 96, elevation: 0.62, color: '#A9C6E8', intensity: 0.92},
  rim: {color: '#F0A24A', intensity: 0.95},
  practicals: [
    {x: 150, y: 980, kind: 'obor', color: '#FFB35C', intensity: 0.9, radius: 430, seed: 11},
    {x: 880, y: 920, kind: 'obor', color: '#FFB35C', intensity: 0.95, radius: 400, seed: 12},
  ],
  wind: {dir: 1, strength: 0.4},
  skyColor: '#1E3A4A',
});
export const Shot6B: React.FC<{frame: number}> = ({frame}) => {
  const t = clamp01(frame / 112);
  const moonX = lerp(748, 428, t); const moonY = lerp(392, 302, t);
  const waterY = lerp(1306, 1196, easeOut(t));
  const light: ShotLight = {
    ...LIGHT_6B,
    practicals: [
      ...LIGHT_6B.practicals,
      {x: moonX, y: moonY, kind: 'bulan', color: '#D8E4E2', intensity: 0.9, radius: 400, seed: 3},
    ],
  };
  const env = envLight(light); const cl = charLight(light, 0.55);
  const camera = cameraAt(frame, mergeKeyframes(
    cam.pullOut(0, 112, 1.08, 1.0),
    cam.tilt(0, 112, 92, -92),
  ), {drift: {seed: 73}});
  return (
    <DepthScene camera={camera} skyColor="#1E3A4A"
      sky={<Sky frame={frame + 120} windDir={1} cloud="rgba(70,100,130,0.35)"
        stops={[['0%', '#060F1E'], ['52%', '#142C3C'], ['100%', '#1E3A44']]} />}
      layers={[
        {preset: 'celestial', noDof: true, children: (
          <><Stars frame={frame} count={110} maxY={820} /><MoonDisc x={moonX} y={moonY} r={62} /></>
        )},
        {preset: 'farMountain', children: <LayerSvg><RidgeLayer x={540} y={940} width={1700} height={460} atmosphere={0.55} skyColor="#1E3A4A" seed={313} light={env} base="#1C3342" /></LayerSvg>},
        {preset: 'midHill', children: <LayerSvg><RidgeLayer x={460} y={1060} width={1600} height={420} atmosphere={0.36} skyColor="#1E3A4A" seed={317} light={env} base="#162A30" /></LayerSvg>},
        {preset: 'farForest', children: <FarForest frame={frame} light={env} y={920} seed={379} />},
        {preset: 'midSet', children: (
          <LayerSvg>
            <Bendungan x={880} y={1120} width={520} height={260} seed={7} frame={frame} light={env} seep={0.9} />
            <Tree species="puspa" x={80} y={1080} scale={1.2} seed={383} frame={frame} light={env} />
            <Scaffold x={180} y={1130} width={330} levels={3} seed={4} light={env} />
          </LayerSvg>
        )},
        {preset: 'subject', children: (
          <>
            <LayerSvg>
              <GroundBand x={540} y={1060} width={1500} depth={360} seed={389} frame={frame} light={env} base="#33302A" />
              <PerahuRaksasa x={500} y={1080} scale={1.08} seed={3} frame={frame} light={env} progress={lerp(0.78, 0.94, t)} />
              <CastShadow x={500} y={1140} height={300} width={760} light={light} opacity={0.5} />
              <Torch x={150} y={1178} frame={frame} seed={11} />
              <Torch x={880} y={1118} frame={frame} seed={12} scale={0.92} />
              <Gelondongan x={760} y={1168} scale={0.85} seed={5} light={env} />
            </LayerSvg>
            {/* jin pasang papan + dorong gelondongan */}
            <JinFig cx={268} groundY={1010} height={540} variant={3}>
              <Jin variant={3} pose="angkut" height={540} frame={frame} light={cl} wind={light.wind} seed={41} />
            </JinFig>
            <JinFig cx={806} groundY={1146} height={580} variant={1}>
              <Jin variant={1} pose="angkut" flip height={580} frame={frame} light={cl} wind={light.wind} seed={43} />
            </JinFig>
            <JinFig cx={640} groundY={1064} height={500} variant={5}>
              <Jin variant={5} pose="jalan" flip height={500} frame={frame} light={cl} wind={light.wind} seed={47} />
            </JinFig>
            {/* Sangkuriang di atas lambung menunjuk papan terakhir */}
            <Fig cx={500} groundY={916} height={440} totalH={685}>
              <Sangkuriang pose="menunjuk" expression="tegas" angle="tiga-perempat"
                height={440} frame={frame} light={cl} wind={light.wind} seed={5} sleevesRolled groundShadow={false} />
            </Fig>
          </>
        )},
        {preset: 'nearForeground', children: (
          <LayerSvg>
            <WaterSurface x={540} y={waterY} width={1500} depth={760} seed={8} frame={frame} light={env}
              skyColor="#6E9AA8" deepColor="#060F1A" moonGlitterX={moonX - 540}
              reflections={[{x: -390, color: '#F0A24A', width: 44, strength: 0.98}, {x: 340, color: '#E8912D', width: 38, strength: 0.92}]}
              ripples={[{x: -200, y: 260, t0: frame - 26}, {x: 180, y: 380, t0: frame - 48}, {x: 40, y: 520, t0: frame - 70}]} />
            <ShoreEdge x={540} y={waterY + 4} width={1500} depth={80} seed={9} frame={frame} light={env} />
            <RockCluster x={220} y={1700} count={4} spread={520} seed={397} frame={frame} light={env} submerge={0.62} />
            <Shrub kind="pakis" x={950} y={1620} scale={1.5} seed={401} frame={frame} light={env} />
          </LayerSvg>
        )},
        {preset: 'extremeForeground', children: <ExtremeFg frame={frame} light={env} seed={409} />},
      ]}
      fx={(
        <FxStack light={light} frame={frame} fog={{y: 1150, color: '#5E7A8C', opacity: 0.22}}>
          <Bloom x={150} y={980} radius={300} color="#FFB35C" intensity={0.85} frame={frame} />
          <Bloom x={880} y={920} radius={280} color="#FFB35C" intensity={0.8} frame={frame} />
          <Bloom x={moonX} y={moonY} radius={340} color="#D8E4E2" intensity={0.7} frame={frame} />
          <Particles kind="kunang" count={40} frame={frame} wind={light.wind} seed={79}
            area={{x: 40, y: 640, w: 900, h: 500}} avoidRects={[{x: 410, y: 500, w: 190, h: 280}]} />
          <Particles kind="bara" count={28} frame={frame} wind={light.wind} seed={83}
            area={{x: 150, y: 980, w: 60, h: 60}} respectSubtitleZone={false} />
          <Particles kind="percikan" count={26} frame={frame} wind={light.wind} seed={89}
            area={{x: 880, y: 1140, w: 80, h: 60}} respectSubtitleZone={false} />
          <Particles kind="magis" count={15} frame={frame} wind={light.wind} seed={97}
            area={{x: 120, y: 560, w: 760, h: 540}} avoidRects={[{x: 410, y: 500, w: 190, h: 280}]} />
        </FxStack>
      )} />
  );
};

/* ---------------- perakitan beat + transisi termotivasi ---------------- */
export const TRANSITIONS_B: Array<{from: string; to: string; type: TransitionType; durationFrames: number; reason: string}> = [
  {from: '3C', to: '4A', type: 'dissolve', durationFrames: 21, reason: 'Lompatan waktu "bertahun-tahun kemudian" (antar-beat, dirakit koordinator).'},
  {from: '4A', to: '4B', type: 'cut', durationFrames: 0, reason: 'Cut on action: langkah mendekat 4A dipotong ke berlutut melamar.'},
  {from: '4B', to: '4C', type: 'cut', durationFrames: 0, reason: 'Cut on push: push-in lamaran lanjut ke CU kesadaran Dayang.'},
  {from: '4C', to: '5A', type: 'cut', durationFrames: 0, reason: 'Kontinuitas rack focus: wajah sedih -> mata/luka (antar-beat).'},
  {from: '5A', to: '5B', type: 'wipe-fg', durationFrames: 16, reason: 'Daun foreground melintas: dari wajah ke peta syarat.'},
  {from: '5B', to: '5C', type: 'dissolve', durationFrames: 18, reason: 'Peta larut jadi lembah nyata yang sama (match geografi).'},
  {from: '5C', to: '6A', type: 'whip', durationFrames: 10, reason: 'Whip pan + light change senja->malam obor: syarat langsung dikerjakan.'},
  {from: '6A', to: '6B', type: 'cut', durationFrames: 0, reason: 'Cut on action: jin mengangkut dipotong ke papan terakhir terpasang.'},
];

type ShotDef = {start: number; duration: number; render: (localFrame: number) => React.ReactNode};
type TransDef = {cut: number; type: TransitionType; durationFrames: number; direction?: 1 | -1};

const BeatTimeline: React.FC<{shots: ShotDef[]; transitions: TransDef[]; beatId: string}> =
  ({shots, transitions, beatId}) => {
    const frame = useCurrentFrame();
    const {width, height} = useVideoConfig();
    assertR3Canvas(width, height);
    let node: React.ReactNode = null;
    let handled = false;
    for (let i = 0; i < transitions.length; i++) {
      const tr = transitions[i];
      const p = transitionProgress(frame, tr.cut, tr.durationFrames);
      if (p > 0 && p < 1) {
        node = (
          <ShotTransition type={tr.type} progress={p} direction={tr.direction ?? 1}
            from={shots[i].render(Math.max(0, frame - shots[i].start))}
            to={shots[i + 1].render(Math.max(0, frame - shots[i + 1].start))} />
        );
        handled = true;
        break;
      }
    }
    if (!handled) {
      const idx = shots.findIndex((s, i) =>
        frame >= s.start && (i === shots.length - 1 || frame < shots[i + 1].start));
      const s = shots[Math.max(0, idx)];
      node = s.render(Math.max(0, Math.min(s.duration - 1, frame - s.start)));
    }
    return (
      <AbsoluteFill>
        {node}
        <SubtitleR3 cues={cuesFor(beatById(beatId))} />
      </AbsoluteFill>
    );
  };

export const BeatPertemuanR3: React.FC = () => {
  useLoadFonts();
  return (
    <BeatTimeline beatId="pertemuan"
      shots={[
        {start: 0, duration: 115, render: (f) => <Shot4A frame={f} />},
        {start: 115, duration: 62, render: (f) => <Shot4B frame={f} />},
        {start: 177, duration: 90, render: (f) => <Shot4C frame={f} />},
      ]}
      transitions={[
        {cut: 115, type: 'cut', durationFrames: 0},
        {cut: 177, type: 'cut', durationFrames: 0},
      ]} />
  );
};

export const BeatSyaratR3: React.FC = () => {
  useLoadFonts();
  return (
    <BeatTimeline beatId="syarat"
      shots={[
        {start: 0, duration: 64, render: (f) => <Shot5A frame={f} />},
        {start: 64, duration: 97, render: (f) => <Shot5B frame={f} />},
        {start: 161, duration: 73, render: (f) => <Shot5C frame={f} />},
      ]}
      transitions={[
        {cut: 64, type: 'wipe-fg', durationFrames: 16, direction: 1},
        {cut: 161, type: 'dissolve', durationFrames: 18},
      ]} />
  );
};

export const BeatPembangunanR3: React.FC = () => {
  useLoadFonts();
  return (
    <BeatTimeline beatId="pembangunan"
      shots={[
        {start: 0, duration: 95, render: (f) => <Shot6A frame={f} />},
        {start: 95, duration: 113, render: (f) => <Shot6B frame={f} />},
      ]}
      transitions={[
        {cut: 95, type: 'cut', durationFrames: 0},
      ]} />
  );
};

export {EASE};
