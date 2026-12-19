/**
 * RONDE 5 — STAGING 21 SHOT Sangkuriang (arah B: dunia 3D + kartu 2D).
 * Satu fungsi per shot: LocationSet + rig cahaya shot + TerrainPatch
 * kontrak grounding + CharacterCard staging (posisi dunia dari jangkar
 * kamera shots.ts, y kontak dari terrain world / DECK.topYM) +
 * properti aksi + dunia bergerak (angin global per lokasi, air, api,
 * asap, burung/serangga). Aksi mengikuti r5-shotlist.md: idle + aksi
 * bermakna anticipation-aksi-follow-through + sekunder.
 *
 * Pengecualian tercatat: 8A tidak memakai LocationSet utuh karena set
 * danau-perahu menanam GiantBoat statis tanpa prop sembunyi/animasi —
 * perahu tendangan animasi akan dobel. Set 8A dirakit dari ekspor
 * world yang sama (SkyDome/RigLights/TerrainMesh/dst) + patch.
 * Kebutuhan world: LocationSet prop segments/patch + hideBoat.
 * 8B/9A: LocationSet diskala (profil gunung 50 m / aerial 16x tidak
 * muat jangkar kamera portrait) — skala+offset dicatat per shot.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Shot} from './shots';
import {
  adaptRig,
  Birds,
  BowProp,
  BundleProp,
  Chicken,
  clamp01,
  contactY,
  DustBurst,
  FadingGroup,
  FenceSegment,
  Fireflies,
  FlowerProp,
  ForegroundLeaves,
  GlowSprite,
  GodRayShaft,
  GrassField,
  gy,
  JinFigure,
  LeafDrift,
  lerp,
  LogProp,
  LoomProp,
  MapRelief,
  MistBand,
  PlankProp,
  pulse,
  RedCloth,
  RippleRings,
  seg,
  shotPose,
  SmokeColumn,
  StageCanvas,
  StoneProp,
  SubtitleR5,
  TerrainPatch,
  Tumang,
  CloudPuffs,
  HullPlanking,
  type V3,
} from './Stage';
import {
  CelestialDisc,
  GiantBoat,
  LocationSet,
  Mountain,
  PondokJolopong,
  rigForShot,
  RigLights,
  SkyDome,
  TerrainMesh,
  TreeCluster,
  WaterSurface,
  type LocationId,
  type ShotLightRig,
} from './world';
import {
  blendHandPose,
  CharacterCard,
  clothSwayAt,
  EXPRESSIONS,
  HAND_POSES,
  lerpExpression,
  lerpPose,
  presetPose,
  recognitionAt,
  recognitionPose,
  walkPose,
  withIdle,
  blinkAt,
  type Expression,
  type ExpressionName,
  type HandPoseDef,
  type HandShape,
  type Kind,
  type Pose,
} from './character';
import {boatStateAt, clothPoseAt, kickPoseAt, KICK_GROUND_Y} from './contact';
import {DECK} from './grounding';

/* ------------------------------------------------------------------ */
/* Helper aktor                                                        */
/* ------------------------------------------------------------------ */

type ActorProps = {
  shot: Shot;
  frame: number;
  kind: Kind;
  position: V3;
  yawDeg: number;
  pose: Pose;
  expression: ExpressionName | Expression;
  eyeline?: {x: number; y: number};
  blink?: number;
  handL?: HandShape | HandPoseDef;
  handR?: HandShape | HandPoseDef;
  iketShift?: number;
  heightM?: number;
  silhouette?: boolean;
  seed?: number;
  idle?: boolean;
  windRad?: number;
  lightResponse?: number;
};

const Actor: React.FC<ActorProps> = ({
  shot,
  frame,
  kind,
  position,
  yawDeg,
  pose,
  expression,
  eyeline = {x: 0, y: 0},
  blink,
  handL = 'santai',
  handR = 'santai',
  iketShift,
  heightM,
  silhouette,
  seed = 1,
  idle = true,
  windRad = 0.06,
  lightResponse,
}) => {
  const rig = rigForShot(shot.id);
  const poseCam = shotPose(shot, frame);
  const tAbs = (shot.start + frame) / 30;
  const finalPose = idle ? withIdle(pose, tAbs, seed) : pose;
  return (
    <CharacterCard
      kind={kind}
      position={position}
      yawDeg={yawDeg}
      heightM={heightM}
      pose={finalPose}
      expression={
        typeof expression === 'string' ? EXPRESSIONS[expression] : expression
      }
      eyeline={eyeline}
      blink={blink ?? blinkAt(tAbs, seed)}
      handL={handL}
      handR={handR}
      iketShift={iketShift}
      clothSway={clothSwayAt(tAbs, windRad, 0, seed)}
      lightRig={adaptRig(rig)}
      silhouette={silhouette}
      cameraPosition={[
        poseCam.position[0],
        poseCam.position[1],
        poseCam.position[2],
      ]}
      lightResponse={lightResponse}
    />
  );
};

const withHead = (pose: Pose, yawAdd: number, pitchAdd = 0): Pose => ({
  ...pose,
  headYaw: (pose.headYaw ?? 0) + yawAdd,
  headPitch: (pose.headPitch ?? 0) + pitchAdd,
});

const locOf = (rig: ShotLightRig): LocationId => rig.locationId as LocationId;

/** Angin global per lokasi: vektor arah tiup (x timur, z selatan). */
const WIND: Record<string, readonly [number, number]> = {
  'danau-perahu': [0.15, 1],
  'bendungan-danau': [1, 0.15],
  'pondok-dayang': [-0.7, 0.7],
  'hutan-merantau': [-1, 0.2],
  'pertemuan-mata-air': [1, 0.2],
  'sungai-citarum': [1, -0.2],
  'pembangunan-malam': [0.1, 1],
  'bukit-kain-merah': [1, -0.1],
  gunung: [1, 0],
  'aerial-gunung': [1, 0],
  peta: [0, 0],
};

/* ------------------------------------------------------------------ */
/* 1A — hook: perahu raksasa + Sangkuriang memimpin jin                */
/* ------------------------------------------------------------------ */

const Shot1A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const command = seg(f, 10, 28);
  const pose = withHead(
    lerpPose(presetPose('berdiri', 'sangkuriang'), presetPose('memimpin', 'sangkuriang'), command),
    Math.sin(f * 0.045) * 14 * seg(f, 30, 50),
  );
  // jin pengangkut papan melintas di belakang (barat -> timur)
  const jinX = lerp(-4.4, 2.6, clamp01(f / 91));
  const jin2X = lerp(3.2, -1.8, clamp01(f / 91));
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={30} />
      <TerrainPatch
        location="tepi-danau"
        paletteLocation={loc}
        bounds={{minX: -5, maxX: 4, minZ: -6, maxZ: 3}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[-0.55, contactY(loc, -0.55, -0.55), -0.55]}
        yawDeg={52}
        pose={pose}
        expression={lerpExpression('netral', 'marah', seg(f, 58, 80) * 0.55)}
        eyeline={{x: 0.45, y: -0.05}}
        handR="menunjuk"
        seed={2}
      />
      <JinFigure
        position={[jinX, contactY(loc, jinX, -2.7), -2.7]}
        yawDeg={88}
        frame={f}
        mode="angkut"
        seed={1}
        heightM={2.15}
      />
      <PlankProp
        position={[jinX, contactY(loc, jinX, -2.7) + 2.02, -2.7]}
        rotation={[0, 0.12, 0.03]}
        length={3.8}
      />
      <JinFigure
        position={[jin2X, contactY(loc, jin2X, -4.1), -4.1]}
        yawDeg={-84}
        frame={f}
        mode="angkut"
        seed={4}
        heightM={1.95}
      />
      <StoneProp
        position={[jin2X, contactY(loc, jin2X, -4.1) + 1.86, -4.1]}
        radius={0.42}
        rotation={[0, f * 0.01, 0]}
      />
      <JinFigure
        position={[1.9, contactY(loc, 1.9, -2.2), -2.2]}
        yawDeg={-38}
        frame={f}
        mode="palu"
        seed={7}
        heightM={2.25}
      />
      <SmokeColumn position={[-3.2, 1.85, 1.8]} frame={f} wind={[0.12, 0.55]} />
      <Fireflies center={[0, 0.6, -3]} frame={f} count={20} />
      <RippleRings position={[1.8, -0.33, -6.4]} frame={f} maxRadius={2.2} />
      <RippleRings position={[-3.4, -0.33, -7.6]} frame={f} maxRadius={1.7} seed={5} />
      <GrassField
        center={[-1, 0, 1.6]}
        radius={4.6}
        frame={f}
        seed={12}
        ground={(x, z) => gy(loc, x, z)}
        colors={['#2E3A30', '#4A5A48']}
      />
      <ForegroundLeaves shot={shot} frame={f} tint="#1E2E28" sides={['left']} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 1B — bendungan + danau, timur memucat                               */
/* ------------------------------------------------------------------ */

const Shot1B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const crestY = (x: number) => contactY(loc, x, -8);
  const point = seg(f, 22, 40) * (1 - seg(f, 62, 78) * 0.55);
  const pose = withHead(
    lerpPose(
      presetPose('berdiri', 'sangkuriang'),
      presetPose('menunjuk', 'sangkuriang'),
      point,
    ),
    // tunjuk timur -> menoleh bulan barat -> tahan napas
    lerp(0, -52, seg(f, 48, 60)) + lerp(0, 30, seg(f, 64, 78)),
    seg(f, 64, 78) * 7,
  );
  const jinX = lerp(-3.0, -0.4, clamp01(f / 78));
  const eastGlow = 0.1 + seg(f, 0, 78) * 0.3;
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={46} />
      <TerrainPatch
        location={loc}
        paletteLocation={loc}
        bounds={{minX: -9, maxX: 9, minZ: -11, maxZ: -5}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[0.7, crestY(0.7), -8]}
        yawDeg={64}
        pose={pose}
        expression={lerpExpression('ragu', 'takut', seg(f, 50, 76) * 0.6)}
        eyeline={{x: 0.55, y: -0.1}}
        handR="menunjuk"
        seed={2}
      />
      <JinFigure
        position={[jinX, crestY(jinX), -8.35]}
        yawDeg={90}
        frame={f}
        mode="dorong"
        seed={3}
        heightM={2.1}
      />
      <StoneProp
        position={[jinX + 0.95, crestY(jinX + 0.95) + 0.42, -8.35]}
        radius={0.58}
        rotation={[0, 0, -f * 0.045]}
      />
      <JinFigure
        position={[3.4, crestY(3.4), -8.2]}
        yawDeg={-70}
        frame={f}
        mode="palu"
        seed={6}
        heightM={2.0}
      />
      <LogProp position={[-6.8, crestY(-6.8) + 0.3, -7.2]} rotation={[0, 0.24, Math.PI / 2]} />
      {/* pucat timur: satu-satunya aksen hangat tipis */}
      <GlowSprite position={[34, 5.5, -26]} scale={30} color="#C8B490" opacity={eastGlow} />
      <SmokeColumn position={[-4, 2.4, -2]} frame={f} wind={[0.5, 0.2]} height={3.4} />
      <RippleRings position={[-2, 1.12, -15]} frame={f} maxRadius={2.6} />
      <RippleRings position={[4.5, 1.12, -18]} frame={f} maxRadius={2} seed={8} />
      <MistBand center={[0, 1.7, -16]} frame={f} width={30} opacity={0.12} color="#9DB8C4" />
      <Fireflies center={[0, 2.6, -8]} frame={f} count={16} spread={15} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 2A / 5B — peta relief                                              */
/* ------------------------------------------------------------------ */

const ShotMap: React.FC<{shot: Shot; f: number; variant: '2A' | '5B'}> = ({
  shot,
  f,
  variant,
}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={9} />
      <MapRelief variant={variant} frame={f} duration={shot.duration} />
      <LeafDrift
        center={[0, 1.2, 1.6]}
        frame={f}
        wind={[1, 0.2]}
        count={18}
        color="#C9B490"
        size={0.045}
        opacity={0.5}
        spread={5}
      />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 2B — Dayang menenun + Tumang                                        */
/* ------------------------------------------------------------------ */

const Shot2B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const weavePhase = f / 34;
  const glance = seg(f, 92, 108);
  const pose = withHead(
    presetPose('menenun', 'dayang', weavePhase),
    lerp(0, 26, glance),
    lerp(0, -7, glance),
  );
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={20} />
      <TerrainPatch location="pondok" paletteLocation={loc} />
      {/* Fix still: dulu Dayang [0,05,-1,7] yaw48 + gedogan di depannya
          dari kamera selatan az8/el3-7 -> hanya kepala di atas gedogan
          (top gedogan deck+0,88 = setinggi pusat kepala duduk).
          Sekarang Dayang digeser barat, yaw52, gedogan 0,7 m di depan-
          timurnya, kamera barat-daya el12-16 (shots.ts): badan+tangan
          Dayang di kiri gedogan, wajah y~650, Tumang duduk di baratnya.
          y = top box tepas DECK.topYM persis, semua di rect dek. */}
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[-0.52, DECK.topYM, -1.68]}
        yawDeg={52}
        pose={pose}
        expression={lerpExpression('netral', 'senang', glance)}
        eyeline={{x: lerp(0, 0.55, glance), y: lerp(0.45, 0.25, glance)}}
        handL="menggenggam"
        handR="menggenggam"
        seed={5}
        windRad={0.045}
      />
      <LoomProp
        position={[0.03, DECK.topYM, -1.25]}
        yawDeg={52}
        frame={f}
        shuttlePhase={weavePhase}
      />
      <Tumang
        position={[-0.95, contactY(loc, -0.95, -1.35), -1.35]}
        yawDeg={72}
        frame={f}
        headYawDeg={lerp(-8, 14, glance)}
        earTwitch={pulse(f, 60, 72)}
      />
      <GodRayShaft position={[1.7, 2.5, -1.4]} frame={f} length={5.2} opacity={0.15} />
      <LeafDrift
        center={[0.4, 1.6, -0.6]}
        frame={f}
        wind={WIND[loc]}
        count={30}
        color="#E8D9A8"
        size={0.04}
        opacity={0.55}
        spread={4.4}
      />
      <GrassField
        center={[0.6, 0, 1.8]}
        radius={4.4}
        frame={f}
        seed={15}
        ground={(x, z) => gy(loc, x, z)}
      />
      <Birds frame={f} from={[-9, 7.5, -16]} to={[10, 8.6, -19]} startFrame={18} endFrame={105} />
      <ForegroundLeaves shot={shot} frame={f} tint="#2F4F3A" sides={['left']} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3A — anak tumbuh jadi pemuda sambil melangkah                       */
/* ------------------------------------------------------------------ */

const Shot3A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const u = clamp01(f / (shot.duration - 1));
  const x = lerp(-1.65, 1.65, u);
  const z = -0.35 * x;
  const grow = seg(f, 6, 80);
  const heightM = lerp(1.18, 1.72, grow);
  const kind: Kind = f < 42 ? 'anak' : 'sangkuriang';
  const aim = seg(f, 2, 18) * (1 - seg(f, 68, 88));
  const pose = withHead(
    lerpPose(
      walkPose(f / 27, 0.92, kind),
      presetPose('busur', kind),
      aim * 0.82,
    ),
    lerp(0, -10, seg(f, 70, 88)),
    lerp(0, -8, seg(f, 70, 88)),
  );
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={24} />
      <TerrainPatch location="hutan" paletteLocation={loc} />
      <Actor
        shot={shot}
        frame={f}
        kind={kind}
        position={[x, contactY(loc, x, z), z]}
        yawDeg={82}
        pose={pose}
        expression={lerpExpression('senang', 'netral', seg(f, 62, 88))}
        eyeline={{x: 0.55, y: -0.08}}
        handL="memegang-busur"
        handR="menggenggam"
        heightM={heightM}
        seed={3}
        iketShift={0.05}
      />
      <BowProp
        position={[x + 0.42 * (heightM / 1.72), contactY(loc, x, z) + heightM * 0.66, z + 0.1]}
        yawDeg={82}
        frame={f}
        scale={heightM / 1.72}
        draw={aim}
      />
      <GrassField
        center={[0, 0, 1.4]}
        radius={5.4}
        frame={f}
        seed={18}
        ground={(gx, gz) => gy(loc, gx, gz)}
      />
      <LeafDrift center={[0, 1.7, -1]} frame={f} wind={WIND[loc]} count={36} spread={8} />
      <Birds frame={f} from={[9, 6.8, -15]} to={[-10, 7.6, -18]} startFrame={30} endFrame={92} count={2} />
      <GodRayShaft position={[2.6, 3.1, -3.4]} frame={f} length={6.4} opacity={0.12} />
      <ForegroundLeaves shot={shot} frame={f} tint="#2A4634" />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3B — CU luka dahi ditanam                                           */
/* ------------------------------------------------------------------ */

const Shot3B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const swipe = seg(f, 4, 18) * (1 - seg(f, 36, 54));
  const base = presetPose('berdiri', 'sangkuriang');
  const pose: Pose = {
    ...base,
    armR: {
      pitch: lerp(base.armR.pitch, 134, swipe),
      abd: lerp(base.armR.abd, 16, swipe),
      elbow: lerp(base.armR.elbow, 122, swipe),
      wrist: -10 * swipe,
    },
    headYaw: 14,
    headPitch: lerp(-3, 2, seg(f, 40, 62)),
  };
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={9} />
      <TerrainPatch
        location="hutan"
        paletteLocation={loc}
        bounds={{minX: -2, maxX: 2, minZ: -2, maxZ: 2}}
        stepM={0.1}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[0, contactY(loc, 0, 0), 0]}
        yawDeg={40}
        pose={pose}
        expression={lerpExpression('senang', 'ragu', seg(f, 30, 60))}
        eyeline={{x: 0.62, y: -0.12}}
        handR={swipe > 0.25 ? 'menyentuh-wajah' : 'santai'}
        iketShift={0.06 + swipe * 0.3}
        seed={3}
      />
      <LeafDrift
        center={[0, 1.55, -1.6]}
        frame={f}
        wind={WIND[loc]}
        count={24}
        color="#D8C98F"
        size={0.05}
        opacity={0.6}
        spread={4.6}
      />
      <GodRayShaft position={[1.15, 2.1, -1.7]} frame={f} length={3.6} width={0.9} opacity={0.13} />
      <ForegroundLeaves shot={shot} frame={f} tint="#2A4634" sides={['left']} opacity={0.66} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3C — merantau menjauh senja                                         */
/* ------------------------------------------------------------------ */

const Shot3C: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const u = clamp01(f / (shot.duration - 1));
  const walkU = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  const x = lerp(-0.6, 2.35, walkU);
  const z = lerp(0.6, -4.7, walkU);
  const lookBack = seg(f, 48, 60) * (1 - seg(f, 62, 76));
  const pose = withHead(
    presetPose('merantau', 'sangkuriang', f / 27),
    lookBack * 74,
    lookBack * 4,
  );
  const pondokY = gy(loc, -2.7, -3.9);
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={36} />
      <TerrainPatch
        location="hutan"
        paletteLocation={loc}
        bounds={{minX: -4, maxX: 4, minZ: -6, maxZ: 2}}
        stepM={0.1}
      />
      {/* pondok kecil di barat + Dayang diam di pintu */}
      <group position={[-2.7, pondokY, -3.9]} scale={0.82}>
        <PondokJolopong position={[0, 0, 0]} rotationY={0.5} />
      </group>
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[-1.7, contactY(loc, -1.7, -2.2), -2.2]}
        yawDeg={58}
        pose={presetPose('sedih', 'dayang')}
        expression="sedih"
        eyeline={{x: 0.4, y: 0.05}}
        seed={5}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[x, contactY(loc, x, z), z]}
        yawDeg={152}
        pose={pose}
        expression={lerpExpression('sedih', 'netral', seg(f, 66, 84))}
        eyeline={{x: -0.5 * lookBack, y: 0.02}}
        handR="menggenggam"
        seed={3}
        silhouette={u > 0.72}
      />
      <BundleProp
        position={[x - 0.24, contactY(loc, x, z) + 1.52, z + 0.16]}
        rotation={[0.2, 0.4, 0.72]}
        frame={f}
      />
      <GrassField
        center={[0.4, 0, 1.2]}
        radius={6}
        frame={f}
        seed={21}
        windAmp={1.25}
        ground={(gx, gz) => gy(loc, gx, gz)}
        colors={['#3A4A34', '#8B8B57']}
      />
      <LeafDrift center={[0, 1.5, -2]} frame={f} wind={[-1, 0.35]} count={34} color="#C98F5E" spread={9} />
      <Birds frame={f} from={[-11, 8, -18]} to={[12, 9, -22]} startFrame={8} endFrame={84} />
      <MistBand center={[0, 0.7, -9]} frame={f} width={24} opacity={0.1} color="#D8B490" />
      <ForegroundLeaves shot={shot} frame={f} tint="#33402E" sides={['right']} opacity={0.7} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 4A — pertemuan di mata air                                          */
/* ------------------------------------------------------------------ */

const Shot4A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const approach = seg(f, 0, 78);
  const sx = lerp(-2.7, -0.88, approach);
  const sz = lerp(1.0, 0.55, approach);
  const walking = 1 - seg(f, 70, 90);
  const sPose = lerpPose(
    presetPose('berdiri', 'sangkuriang'),
    walkPose(f / 27, 0.9, 'sangkuriang'),
    walking,
  );
  const dayangTurn = seg(f, 28, 70);
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={24} />
      <TerrainPatch
        location="dataran"
        paletteLocation={loc}
        bounds={{minX: -4, maxX: 2.6, minZ: -2.4, maxZ: 2.4}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[sx, contactY(loc, sx, sz), sz]}
        yawDeg={74}
        pose={withHead(sPose, lerp(0, -8, seg(f, 84, 108)))}
        expression={lerpExpression('netral', 'cinta', seg(f, 86, 112))}
        eyeline={{x: 0.42, y: -0.04}}
        seed={2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[1.08, contactY(loc, 1.08, -0.38), -0.38]}
        yawDeg={lerp(-128, -64, dayangTurn)}
        pose={withHead(presetPose('berdiri', 'dayang'), lerp(0, 10, seg(f, 88, 108)), lerp(4, -3, seg(f, 88, 108)))}
        expression={lerpExpression('netral', 'terkejut', seg(f, 88, 104) * 0.55)}
        eyeline={{x: -0.42, y: -0.02}}
        seed={5}
        windRad={0.075}
      />
      <RippleRings position={[3.6, -0.23, -1.3]} frame={f} maxRadius={1.5} color="#D8E4D8" />
      <GlowSprite position={[3.6, -0.05, -1.3]} scale={0.85} color="#F2D98C" opacity={0.22} />
      <GrassField
        center={[-0.4, 0, 1.7]}
        radius={5}
        frame={f}
        seed={24}
        ground={(x, z) => gy(loc, x, z)}
      />
      {/* bunga liar foreground bawah + serangga */}
      {[-1.7, -0.7, 0.5, 1.6].map((x, i) => (
        <FlowerProp
          key={x}
          position={[x, contactY(loc, x, 2.15 - i * 0.12), 2.15 - i * 0.12]}
          frame={f + i * 7}
          scale={0.85}
        />
      ))}
      <LeafDrift
        center={[0, 1.1, 0.6]}
        frame={f}
        wind={WIND[loc]}
        count={20}
        color="#F2E8C8"
        size={0.045}
        opacity={0.65}
        spread={5.5}
      />
      <Birds frame={f} from={[-10, 7, -17]} to={[11, 8, -20]} startFrame={40} endFrame={114} count={2} />
      <ForegroundLeaves shot={shot} frame={f} tint="#33503C" sides={['left']} opacity={0.7} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 4B — lamaran OTS, bunga di antara keduanya                          */
/* ------------------------------------------------------------------ */

const Shot4B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const kneel = seg(f, 0, 26);
  const sPose = lerpPose(
    presetPose('berdiri', 'sangkuriang'),
    presetPose('melamar', 'sangkuriang'),
    kneel,
  );
  const hesitate = seg(f, 40, 58);
  const dayangBase = presetPose('berdiri', 'dayang');
  const dayangPose: Pose = {
    ...dayangBase,
    armR: {
      pitch: lerp(dayangBase.armR.pitch, 66, hesitate),
      abd: lerp(dayangBase.armR.abd, 14, hesitate),
      elbow: lerp(dayangBase.armR.elbow, 38, hesitate),
      wrist: -8 * hesitate,
    },
    headPitch: lerp(9, -2, seg(f, 46, 62)),
    headYaw: 8,
  };
  const tremble = Math.sin(f * 0.85) * 0.008;
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={16} />
      <TerrainPatch
        location="dataran"
        paletteLocation={loc}
        bounds={{minX: -3, maxX: 2.6, minZ: -2.2, maxZ: 2.4}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[-0.05, contactY(loc, -0.05, 0.45), 0.45]}
        yawDeg={70}
        pose={sPose}
        expression={lerpExpression('cinta', 'ragu', seg(f, 38, 60))}
        eyeline={{x: 0.38, y: -0.28}}
        handL="menggenggam"
        handR="menggenggam"
        seed={2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[0.42, contactY(loc, 0.42, -0.28), -0.28]}
        yawDeg={-62}
        pose={dayangPose}
        expression={lerpExpression('terkejut', 'ragu', seg(f, 20, 52))}
        eyeline={{x: -0.34, y: lerp(0.42, -0.18, seg(f, 46, 62))}}
        handR={hesitate > 0.3 ? 'membuka' : 'santai'}
        seed={5}
        windRad={0.075}
      />
      <FlowerProp
        position={[0.16 + tremble, contactY(loc, 0.16, 0.18) + 0.72, 0.18]}
        frame={f}
        scale={1.15}
      />
      <RippleRings position={[3.6, -0.23, -1.3]} frame={f} maxRadius={1.3} color="#D8E4D8" />
      <GrassField
        center={[0, 0, 1.6]}
        radius={4}
        frame={f}
        seed={27}
        ground={(x, z) => gy(loc, x, z)}
      />
      <LeafDrift center={[0, 1.3, -0.8]} frame={f} wind={WIND[loc]} count={18} color="#F2E8C8" size={0.04} opacity={0.6} spread={4.6} />
      <ForegroundLeaves shot={shot} frame={f} tint="#33503C" opacity={0.62} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 4C — CU dua wajah, pengenalan mulai (recognitionAt)                 */
/* ------------------------------------------------------------------ */

const Shot4C: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const t = (f / 30) * 0.95;
  const rec = recognitionAt(t, {x: -0.48, y: -0.34});
  const dayangPose = recognitionPose(presetPose('berdiri', 'dayang'), t, 5);
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={10} />
      <TerrainPatch
        location="dataran"
        paletteLocation={loc}
        bounds={{minX: -2.4, maxX: 2.4, minZ: -2, maxZ: 2}}
        stepM={0.2}
      />
      {/* Sangkuriang bidang depan kiri-bawah, masih berlutut */}
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[0.02, contactY(loc, 0.02, 0.18), 0.18]}
        yawDeg={64}
        pose={lerpPose(
          presetPose('melamar', 'sangkuriang'),
          presetPose('berdiri', 'sangkuriang'),
          seg(f, 2, 34),
        )}
        expression="cinta"
        eyeline={{x: 0.4, y: -0.3}}
        handL="menggenggam"
        handR="menggenggam"
        iketShift={0.05 + rec.iketShift}
        seed={2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[0.38, contactY(loc, 0.38, -0.62), -0.62]}
        yawDeg={-58}
        pose={dayangPose}
        expression={rec.expression}
        eyeline={rec.eyeline}
        blink={rec.blink}
        handR={rec.handR}
        seed={5}
        idle={false}
        windRad={0.07}
      />
      <LeafDrift
        center={[0, 1.5, -1.9]}
        frame={f}
        wind={WIND[loc]}
        count={22}
        color="#E8C98F"
        size={0.055}
        opacity={0.55}
        spread={4.2}
      />
      <GrassField
        center={[0, 0, 1.3]}
        radius={3.2}
        frame={f}
        seed={30}
        ground={(x, z) => gy(loc, x, z)}
      />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 5A — ECU mata -> luka, jari menyibak iket lima fase                 */
/* ------------------------------------------------------------------ */

const Shot5A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const reach = seg(f, 28, 40) * (1 - seg(f, 52, 60));
  const pointEast = seg(f, 56, 64);
  const base = presetPose('berdiri', 'dayang');
  const reachPose: Pose = {
    ...base,
    armR: {pitch: 94, abd: 10, elbow: 16, wrist: -8},
    headYaw: 12,
    headPitch: -4,
    lean: 6,
  };
  const dayangPose = lerpPose(
    lerpPose(base, reachPose, reach),
    presetPose('menunjuk', 'dayang'),
    pointEast,
  );
  const handR =
    pointEast > 0.4
      ? 'menunjuk'
      : reach > 0.2
        ? blendHandPose(HAND_POSES.santai, HAND_POSES['menyentuh-wajah'], reach)
        : 'santai';
  const iketShift = 0.08 + seg(f, 30, 44) * 0.3 - seg(f, 52, 62) * 0.16;
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={10} />
      <TerrainPatch
        location="dataran"
        paletteLocation={loc}
        bounds={{minX: -2.4, maxX: 2.4, minZ: -2, maxZ: 2}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[-0.12, contactY(loc, -0.12, -0.52), -0.52]}
        yawDeg={66}
        pose={presetPose('berdiri', 'sangkuriang')}
        expression={lerpExpression('cinta', 'ragu', seg(f, 44, 64))}
        eyeline={{x: 0.4, y: -0.3}}
        iketShift={iketShift}
        seed={2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[0.2, contactY(loc, 0.2, -0.72), -0.72]}
        yawDeg={-60}
        pose={dayangPose}
        expression={lerpExpression(
          lerpExpression('takut', 'ragu', seg(f, 36, 54)),
          'marah',
          pointEast * 0.35,
        )}
        eyeline={{
          x: lerp(-0.5, 0.55, pointEast),
          y: lerp(-0.32, -0.1, pointEast),
        }}
        blink={f > 14 && f < 56 ? 0 : undefined}
        handR={handR}
        seed={5}
      />
      <Fireflies center={[0, 1.1, -2.2]} frame={f} count={10} spread={4} />
      <LeafDrift
        center={[0, 1.5, -1.8]}
        frame={f}
        wind={WIND[loc]}
        count={16}
        color="#E8B87E"
        size={0.05}
        opacity={0.5}
        spread={3.8}
      />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 5C — syarat di lembah senja, menunjuk timur                         */
/* ------------------------------------------------------------------ */

const Shot5C: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const point = seg(f, 12, 32);
  const nod = pulse(f, 56, 70);
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={34} />
      <TerrainPatch
        location={loc}
        paletteLocation={loc}
        bounds={{minX: -4.5, maxX: 4.5, minZ: -3.5, maxZ: 3.5}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[1.55, contactY(loc, 1.55, -0.65), -0.65]}
        yawDeg={58}
        pose={lerpPose(
          presetPose('berdiri', 'dayang'),
          presetPose('menunjuk', 'dayang'),
          point,
        )}
        expression={lerpExpression('ragu', 'marah', point * 0.4)}
        eyeline={{x: 0.58, y: -0.12}}
        handR="menunjuk"
        seed={5}
        windRad={0.09}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[-0.9, contactY(loc, -0.9, 0.85), 0.85]}
        yawDeg={76}
        pose={withHead(presetPose('berdiri', 'sangkuriang'), -6, nod * 13)}
        expression={lerpExpression('ragu', 'netral', seg(f, 52, 72))}
        eyeline={{x: 0.55, y: -0.06}}
        seed={2}
      />
      {/* pita sungai berkilau di dasar lembah barat laut */}
      <mesh position={[-7.5, -3.1, -15]} rotation={[-Math.PI / 2, 0, 0.42]} receiveShadow>
        <planeGeometry args={[7, 30]} />
        <meshStandardMaterial
          color="#4E6E7E"
          roughness={0.14}
          metalness={0.08}
          transparent
          opacity={0.92}
        />
      </mesh>
      <RippleRings position={[-6.4, -2.95, -11]} frame={f} maxRadius={2.4} color="#E8C98F" />
      <GrassField
        center={[0, 0, 1.8]}
        radius={5}
        frame={f}
        seed={33}
        windAmp={1.3}
        ground={(x, z) => gy(loc, x, z)}
        colors={['#3E5A4A', '#7C8B57']}
      />
      <LeafDrift center={[0, 1.7, -1]} frame={f} wind={WIND[loc]} count={30} color="#E8B87E" spread={8} />
      <Fireflies center={[0, 1.2, -3]} frame={f} count={12} spread={8} />
      <MistBand center={[-4, -1.4, -16]} frame={f} width={26} opacity={0.13} color="#C9D4D8" />
      <ForegroundLeaves shot={shot} frame={f} tint="#2E4438" sides={['left']} opacity={0.68} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6A — galangan malam, jin mengangkut                                 */
/* ------------------------------------------------------------------ */

const Shot6A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const sx = lerp(-0.75, 0.05, seg(f, 0, 95));
  const commandSwap = seg(f, 50, 74);
  const memimpin = presetPose('memimpin', 'sangkuriang');
  const pose: Pose = {
    ...memimpin,
    armR: {
      pitch: lerp(memimpin.armR.pitch, -20, commandSwap),
      abd: lerp(memimpin.armR.abd, 30, commandSwap),
      elbow: lerp(memimpin.armR.elbow, 30, commandSwap),
      wrist: 0,
    },
    armL: {
      pitch: lerp(memimpin.armL.pitch, 148, commandSwap),
      abd: lerp(memimpin.armL.abd, 26, commandSwap),
      elbow: lerp(memimpin.armL.elbow, 16, commandSwap),
      wrist: 0,
    },
    headYaw: lerp(18, -22, seg(f, 44, 78)),
  };
  const fgX = lerp(-1.55, -1.3, clamp01(f / 95));
  const midX = lerp(-3.4, 1.9, clamp01(f / 95));
  const stoneX = lerp(2.8, -1.6, clamp01(f / 95));
  const torchPos = rig.practicals.filter((p) => p.kind === 'torch');
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={30} />
      <TerrainPatch
        location={loc}
        paletteLocation={loc}
        bounds={{minX: -5.5, maxX: 5.5, minZ: -5.5, maxZ: 3.5}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[sx, contactY(loc, sx, 0.72), 0.72]}
        yawDeg={48}
        pose={pose}
        expression={lerpExpression('netral', 'marah', 0.35)}
        eyeline={{x: Math.sin(f * 0.05) * 0.4, y: -0.05}}
        handR="menunjuk"
        handL="menunjuk"
        seed={2}
      />
      {/* jin foreground melintas memikul balok */}
      <JinFigure
        position={[fgX, contactY(loc, fgX, 1.5), 1.5]}
        yawDeg={90}
        frame={f}
        mode="angkut"
        seed={8}
        heightM={2.3}
      />
      <LogProp
        position={[fgX, contactY(loc, fgX, 1.5) + 2.18, 1.5]}
        rotation={[0, 0.06, Math.PI / 2]}
        length={4.6}
        radius={0.24}
      />
      {/* dua jin memikul papan ke lambung */}
      {[0, 1].map((i) => {
        const jx = midX + i * 2.1;
        const jz = -1.85 - i * 0.25;
        return (
          <JinFigure
            key={i}
            position={[jx, contactY(loc, jx, jz), jz]}
            yawDeg={86}
            frame={f + i * 4}
            mode="angkut"
            seed={9 + i}
            heightM={2.05 - i * 0.12}
          />
        );
      })}
      <PlankProp
        position={[midX + 1.05, contactY(loc, midX, -2) + 1.98, -1.98]}
        rotation={[0, -0.1, 0.02]}
        length={4.4}
      />
      <JinFigure
        position={[stoneX, contactY(loc, stoneX, -3.3), -3.3]}
        yawDeg={-90}
        frame={f}
        mode="dorong"
        seed={12}
        heightM={2.18}
      />
      <StoneProp
        position={[stoneX - 0.95, contactY(loc, stoneX - 0.95, -3.3) + 0.44, -3.3]}
        radius={0.6}
        rotation={[0, 0, f * 0.05]}
      />
      <JinFigure
        position={[2.35, contactY(loc, 2.35, -2.4), -2.4]}
        yawDeg={-24}
        frame={f}
        mode="palu"
        seed={13}
        heightM={2.0}
      />
      {torchPos.map((p, i) => (
        <SmokeColumn
          key={i}
          position={[p.pos[0], p.pos[1] + 0.15, p.pos[2]]}
          frame={f + i * 13}
          wind={[0.1, 0.6]}
          height={3.1}
        />
      ))}
      <Fireflies center={[0, 0.8, -2]} frame={f} count={24} spread={11} />
      <RippleRings position={[-2.6, -0.33, -7.2]} frame={f} maxRadius={2} />
      <GrassField
        center={[-0.6, 0, 2]}
        radius={4.6}
        frame={f}
        seed={36}
        ground={(x, z) => gy(loc, x, z)}
        colors={['#26302A', '#42504A']}
      />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6B — perahu hampir selesai, danau terisi                            */
/* ------------------------------------------------------------------ */

const Shot6B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const crestY = (x: number) => contactY(loc, x, -8);
  const lookEast = seg(f, 80, 100);
  const pose = withHead(
    lerpPose(
      presetPose('menunjuk', 'sangkuriang'),
      presetPose('berdiri', 'sangkuriang'),
      seg(f, 30, 62),
    ),
    lerp(-14, 34, lookEast),
    lerp(0, 6, seg(f, 96, 112)),
  );
  const plankLift = seg(f, 6, 52);
  const waterY = lerp(0.92, 1.13, seg(f, 0, 113));
  const logX = lerp(-5.2, -2.6, clamp01(f / 113));
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={52} />
      <TerrainPatch
        location={loc}
        paletteLocation={loc}
        bounds={{minX: -9, maxX: 9, minZ: -11, maxZ: -5}}
        stepM={0.2}
      />
      {/* perahu hampir jadi di danau utara bendungan */}
      <group position={[-2.4, 0.28, -17.5]} rotation={[0, 0.46, 0]}><GiantBoat position={[0, 0, 0]} rotationY={0} completeness={0.9} /><HullPlanking completeness={0.9} /></group>
      <JinFigure
        position={[1.8, 1.15, -13.6]}
        yawDeg={-32}
        frame={f}
        mode="palu"
        seed={14}
        heightM={2.1}
      />
      <PlankProp
        position={[
          lerp(2.6, 1.2, plankLift),
          lerp(1.5, 3.6, plankLift),
          lerp(-13.2, -14.6, plankLift),
        ]}
        rotation={[0.1, 0.46, lerp(0.24, 0.05, plankLift)]}
        length={4.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[1.35, crestY(1.35), -8]}
        yawDeg={58}
        pose={pose}
        expression={lerpExpression('senang', 'ragu', lookEast * 0.7)}
        eyeline={{x: lerp(0.2, 0.6, lookEast), y: -0.08}}
        handR="menunjuk"
        seed={2}
      />
      <JinFigure
        position={[logX, crestY(logX), -8.3]}
        yawDeg={90}
        frame={f}
        mode="dorong"
        seed={15}
        heightM={2.12}
      />
      <LogProp
        position={[logX + 1.5, crestY(logX + 1.5) + 0.34, -8.3]}
        rotation={[Math.PI / 2, 0, f * 0.035]}
        length={3.6}
        radius={0.34}
      />
      <JinFigure
        position={[-3.6, crestY(-3.6), -7.7]}
        yawDeg={72}
        frame={f}
        mode="angkut"
        seed={16}
        heightM={1.95}
      />
      {/* garis air naik */}
      <mesh position={[0, waterY, -25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 32]} />
        <meshStandardMaterial
          color="#24404E"
          roughness={0.14}
          metalness={0.06}
          transparent
          opacity={0.94}
        />
      </mesh>
      <RippleRings position={[2.2, waterY + 0.02, -13.8]} frame={f} maxRadius={2.6} />
      <RippleRings position={[-5, waterY + 0.02, -16]} frame={f} maxRadius={2} seed={9} />
      <MistBand center={[0, 2.1, -17]} frame={f} width={34} opacity={0.12} color="#9DB8C4" />
      <Fireflies center={[0, 3, -9]} frame={f} count={18} spread={16} />
      {rig.practicals
        .filter((p) => p.kind === 'torch')
        .map((p, i) => (
          <SmokeColumn
            key={i}
            position={[p.pos[0], p.pos[1] + 0.15, p.pos[2]]}
            frame={f + i * 17}
            wind={[0.45, 0.25]}
            height={3.6}
          />
        ))}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7A — Dayang mengibaskan kain merah ke timur                         */
/* ------------------------------------------------------------------ */

const Shot7A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const wave1 = pulse(f, 34, 56);
  const wave2 = pulse(f, 63, 87);
  const waveAmp = Math.max(wave1, wave2, seg(f, 20, 34) * 0.35);
  const kibasPhase = f < 58 ? seg(f, 34, 56) : seg(f, 63, 87);
  const pose = lerpPose(
    presetPose('panik', 'dayang'),
    presetPose('kibas', 'dayang', kibasPhase),
    seg(f, 18, 38),
  );
  // defleksi kontak tangan-kain dari contact.clothPoseAt, dua kibasan
  const deflection = Math.max(
    clothPoseAt(f, {touchFrame: 36, holdFrames: 16}).deflectionM,
    clothPoseAt(f - 29, {touchFrame: 36, holdFrames: 16}).deflectionM,
  );
  const clothScale = lerp(1, 1.5, seg(f, 79, 86));
  const gripY = 1.58 + Math.sin(kibasPhase * Math.PI * 2) * 0.14 * waveAmp;
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={24} />
      <TerrainPatch
        location={loc}
        paletteLocation={loc}
        bounds={{minX: -4.5, maxX: 5, minZ: -4, maxZ: 4}}
        stepM={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[0.15, contactY(loc, 0.15, -0.7), -0.7]}
        yawDeg={lerp(18, 80, seg(f, 8, 26))}
        pose={pose}
        expression={lerpExpression('takut', 'marah', seg(f, 40, 80) * 0.45)}
        eyeline={{x: 0.55, y: -0.14}}
        handL="mencubit-kain"
        handR="mencubit-kain"
        seed={5}
        windRad={0.13}
      />
      <RedCloth
        position={[0.5, gripY, -0.62]}
        yawDeg={-6}
        frame={f}
        waveAmp={waveAmp}
        lift={0.35 + waveAmp * 0.65}
        deflectionM={deflection}
        scale={clothScale}
        glow={0.35 + waveAmp * 0.65}
      />
      {/* cahaya kain berdenyut mengikuti kibasan (practical rig = puncak) */}
      <pointLight
        position={[2.0, 2.1, -0.1]}
        color="#D93A22"
        intensity={6 + waveAmp * 26}
        distance={15}
        decay={2}
      />
      <GlowSprite
        position={[2.4, 1.9, -0.5]}
        scale={3.4 + waveAmp * 2.2}
        color="#D93A22"
        opacity={0.14 + waveAmp * 0.22}
      />
      <GrassField
        center={[0.4, 0, 1.6]}
        radius={5}
        frame={f}
        seed={39}
        windAmp={1.7}
        ground={(x, z) => gy(loc, x, z)}
        colors={['#2E3A34', '#5A6A4A']}
      />
      <LeafDrift
        center={[0.6, 1.5, 0]}
        frame={f}
        wind={[1, -0.1]}
        count={40}
        color="#C98A6B"
        spread={8}
      />
      <MistBand center={[-9, -1.6, -8]} frame={f} width={22} opacity={0.12} color="#8AA4B4" />
      <ForegroundLeaves shot={shot} frame={f} tint="#26342C" sides={['left']} opacity={0.72} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7B — fajar buatan membanjiri lembah, jin buyar                      */
/* ------------------------------------------------------------------ */

const Shot7B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const flood = seg(f, 0, 22);
  const flee = seg(f, 28, 48);
  const jinSpots: {x: number; z: number; seed: number; h: number}[] = [
    {x: -2.4, z: -2.5, seed: 21, h: 2.15},
    {x: -3.3, z: 0.8, seed: 22, h: 2.0},
    {x: -1.9, z: 1.8, seed: 23, h: 2.25},
    {x: -4.0, z: -4.5, seed: 24, h: 1.95},
  ];
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={54} />
      <TerrainPatch
        location={loc}
        paletteLocation={loc}
        bounds={{minX: -13, maxX: 5, minZ: -9, maxZ: 5}}
        stepM={0.25}
      />
      {/* Dayang kecil di bukit timur, kain sumber cahaya */}
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[1.35, contactY(loc, 1.35, 0.4), 0.4]}
        yawDeg={78}
        pose={lerpPose(
          presetPose('kibas', 'dayang', seg(f, 0, 30)),
          presetPose('berdiri', 'dayang'),
          seg(f, 30, 47),
        )}
        expression="takut"
        eyeline={{x: -0.4, y: 0.05}}
        handL="mencubit-kain"
        handR="mencubit-kain"
        seed={5}
        windRad={0.13}
      />
      <RedCloth
        position={[1.69, contactY(loc, 1.35, 0.4) + 1.5, 0.46]}
        yawDeg={-8}
        frame={f}
        waveAmp={lerp(0.85, 0.3, seg(f, 26, 47))}
        lift={lerp(0.9, 0.35, seg(f, 26, 47))}
        scale={0.92}
        glow={0.9}
      />
      {jinSpots.map((jin) => {
        const jx = jin.x - flee * (2.4 + jin.seed * 0.08);
        const jz = jin.z - flee * 1.6;
        const frozen = f < 28;
        return (
          <JinFigure
            key={jin.seed}
            position={[jx, contactY(loc, jx, jz), jz]}
            yawDeg={frozen ? 84 : -118}
            frame={frozen ? jin.seed * 10 : f}
            mode={frozen ? 'diam' : 'buyak'}
            seed={jin.seed}
            heightM={jin.h}
          />
        );
      })}
      {/* banjir cahaya merah dari timur + pantulan danau lembah */}
      <GlowSprite
        position={[32, 7, -16]}
        scale={46}
        color="#E86A2E"
        opacity={0.16 + flood * 0.3}
      />
      <mesh position={[-25, -4.7, -17]} rotation={[-Math.PI / 2, 0, 0.3]} receiveShadow>
        <planeGeometry args={[36, 19]} />
        <meshStandardMaterial
          color="#7E3A28"
          roughness={0.15}
          metalness={0.08}
          transparent
          opacity={0.55 + flood * 0.3}
        />
      </mesh>
      <MistBand center={[-10, -0.8, -10]} frame={f} width={30} opacity={0.13} color="#D89A7E" />
      <LeafDrift center={[-2, 2.2, -2]} frame={f} wind={[1, -0.1]} count={30} color="#E8A87E" spread={13} />
      <Birds frame={f} from={[12, 9, -20]} to={[-13, 10, -24]} startFrame={16} endFrame={48} count={4} color="#3A2620" />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7C — ayam berkokok di pagar                                         */
/* ------------------------------------------------------------------ */

const Shot7C: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const crow = seg(f, 14, 24) * (1 - seg(f, 36, 46));
  const neckPre = seg(f, 8, 18) * (1 - seg(f, 40, 50));
  const crowTotal = Math.max(crow, neckPre * 0.55);
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={14} />
      <TerrainPatch location="pondok" paletteLocation={loc} />
      <FenceSegment position={[0, contactY(loc, 0, -0.28), -0.28]} yawDeg={14} length={3.6} height={1.04} />
      <Chicken
        position={[0.02, contactY(loc, 0.02, -0.24) + 0.84, -0.24]}
        yawDeg={64}
        frame={f}
        crow={crowTotal}
        headYawDeg={lerp(0, -58, seg(f, 40, 51))}
        scale={0.68}
      />
      {/* sahutan jauh: ayam kedua kecil di pagar barat */}
      <Chicken
        position={[-1.6, contactY(loc, -1.6, -1.2) + 0.8, -1.2]}
        yawDeg={72}
        frame={f + 9}
        crow={seg(f, 30, 40) * (1 - seg(f, 44, 52)) * 0.8}
        scale={0.5}
      />
      <GlowSprite position={[16, 4.5, -12]} scale={20} color="#E86A2E" opacity={0.3} />
      <GrassField
        center={[0, 0, 1.2]}
        radius={3.6}
        frame={f}
        seed={42}
        windAmp={1.2}
        ground={(x, z) => gy(loc, x, z)}
        colors={['#3A4A34', '#8B8B57']}
      />
      <LeafDrift center={[0, 1.2, -0.6]} frame={f} wind={[1, -0.1]} count={22} color="#E8B87E" size={0.05} spread={4.6} />
      <ForegroundLeaves shot={shot} frame={f} tint="#33402E" sides={['right']} opacity={0.6} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 8A — tendangan: kontak f46, perahu terbalik                         */
/* Set dirakit dari ekspor world (LocationSet menanam perahu statis    */
/* tanpa prop sembunyi — perahu animasi akan dobel).                   */
/* ------------------------------------------------------------------ */

const Shot8A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const kp = kickPoseAt(f, {touchFrame: 46, holdFrames: 8});
  const boat = boatStateAt(f, {touchFrame: 46, holdFrames: 8});
  const flip = seg(f, 54, 94);
  const flipEase = flip * flip * (3 - 2 * flip);
  // Perahu diskala 0,42 (panjang ~10 m): lambung 24 m penuh tidak
  // pernah muat jangkar kamera CU->WS shot ini (pusatnya keluar frame
  // ribuan px, terukur proyeksi). Offset luncur boatStateAt diskala
  // 0,3 mengikuti skala visual; kontak f46 + boatStateAt tak berubah.
  //
  // Fix still: staging lama (pusat [2,49,0,29,-0,63] yaw +0,15) menaruh
  // Sangkuriang DI DALAM tapak lambung — dinding selatan lambung
  // (z~+0,7 di x=0) di depan badannya dari kamera selatan, jadi di
  // frame kontak hanya kaki terlihat di bawah lambung. Sekarang
  // lambung diagonal NW-SE (yaw -18°): buritan di NW belakang
  // Sangkuriang, haluan keluar frame kanan-depan, Sangkuriang di
  // barat-daya lambung di ruang terbuka. Pusat [4,284,0,027,0,83]
  // dipilih supaya titik permukaan hullSection(t=-0,72, s=0,26)
  // diskala 0,42 jatuh PERSIS di HULL_CONTACT_LOCAL
  // (0,78, 0,576, -0,13) — kontak kaki-lambung f46 tetap nyata,
  // hanya sisi lambung yang menghadap kamera yang berubah.
  const BOAT_SCALE = 0.42;
  const BOAT_YAW = -0.314; // -18°
  const boatPosAt = (frame: number): V3 => {
    const b = boatStateAt(frame, {touchFrame: 46, holdFrames: 8});
    const fl = seg(frame, 54, 94);
    const fe = fl * fl * (3 - 2 * fl);
    return [
      4.284 + b.offsetM * 0.3 + fe * 0.55,
      0.027 + Math.sin(fl * Math.PI) * 2.6 + fe * 1.5,
      0.83 - fe * 1.9,
    ];
  };
  const boatPos = boatPosAt(f);
  const boatRoll = -flipEase * 2.88;
  const boatPitch = boat.pitchRad + flipEase * 0.14;
  const kickT =
    f < 34
      ? 0
      : f < 46
        ? seg(f, 34, 46) * 0.45
        : 0.45 + seg(f, 46, 62) * 0.55;
  const pose = withHead(
    lerpPose(
      lerpPose(
        presetPose('marah', 'sangkuriang'),
        presetPose('menendang', 'sangkuriang', kickT),
        seg(f, 30, 40),
      ),
      presetPose('berdiri', 'sangkuriang'),
      seg(f, 64, 84),
    ),
    lerp(0, 18, seg(f, 62, 92)),
    lerp(4, -16, seg(f, 62, 92)),
  );
  const ghost = flip > 0.04 && flip < 0.96;
  const renderBoat = (df: number, opacity: number) => {
    const gFlip = seg(f + df, 54, 94);
    const gEase = gFlip * gFlip * (3 - 2 * gFlip);
    const gBoat = boatStateAt(f + df, {touchFrame: 46, holdFrames: 8});
    return (
      <FadingGroup
        key={df}
        opacity={opacity}
        position={boatPosAt(f + df)}
        rotation={[-gEase * 2.88, BOAT_YAW, gBoat.pitchRad + gEase * 0.14]}
        scale={BOAT_SCALE}
      >
        <GiantBoat position={[0, 0, 0]} rotationY={0} completeness={0.94} /><HullPlanking completeness={0.94} />
      </FadingGroup>
    );
  };
  void kp;
  return (
    <>
      <SkyDome rig={rig} />
      <CelestialDisc rig={rig} />
      <RigLights rig={rig} frame={f} shadowExtent={30} />
      <TerrainMesh locationId={loc} />
      <WaterSurface locationId={loc} frame={f} />
      <TerrainPatch location="tepi-danau" paletteLocation={loc} />
      <TreeCluster locationId={loc} count={20} seed={4} radius={48} minRadius={16} />
      <Mountain position={[-38, -1, -72]} halfWidth={34} seed={6} />
      {/* sisa merah barat memudar (practical rig jauh; ini dekat staging) */}
      <pointLight
        position={[-7, 3.2, -3]}
        color="#C94A2E"
        intensity={26 * (1 - seg(f, 0, 94) * 0.75)}
        distance={26}
        decay={2}
      />
      {ghost && renderBoat(-0.7, 0.16)}
      {ghost && renderBoat(0.7, 0.16)}
      <group position={boatPos} rotation={[boatRoll, BOAT_YAW, boatPitch]} scale={BOAT_SCALE}>
        <GiantBoat position={[0, 0, 0]} rotationY={0} completeness={0.94} /><HullPlanking completeness={0.94} />
      </group>
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[0, KICK_GROUND_Y, 0]}
        yawDeg={88}
        pose={pose}
        expression={lerpExpression('marah', 'takut', seg(f, 58, 90) * 0.4)}
        eyeline={{x: 0.5, y: lerp(0.05, -0.55, seg(f, 60, 92))}}
        handL="menggenggam"
        handR="menggenggam"
        iketShift={0.1}
        seed={2}
        idle={f < 30 || f > 66}
      />
      <DustBurst origin={[0.82, 0.62, -0.13]} frame={f} startFrame={46} power={1.5} color="#C9A876" />
      <DustBurst origin={[0.3, 0.15, 0.1]} frame={f} startFrame={48} power={0.8} color="#A89878" />
      <RippleRings position={[3.4, -0.33, -6.8]} frame={f} maxRadius={2.8} />
      <GrassField
        center={[-0.8, 0, 1.7]}
        radius={4.2}
        frame={f}
        seed={45}
        windAmp={1.3}
        ground={(x, z) => gy(loc, x, z)}
        colors={['#33402E', '#6E7D5A']}
      />
      <LeafDrift center={[0, 1.6, -1]} frame={f} wind={[1, -0.15]} count={30} color="#D8C9A8" spread={7} />
      <ForegroundLeaves shot={shot} frame={f} tint="#2E3A30" sides={['left']} opacity={0.66} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 8B — lambung menjadi Gunung Tangkuban Parahu                        */
/* LocationSet gunung diskala 0,3 (profil 50 m tidak muat portrait).   */
/* ------------------------------------------------------------------ */

const Shot8B: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const morph = seg(f, 4, 44);
  const manX = lerp(-2.45, -4.7, seg(f, 54, 73));
  const manZ = 4.4;
  const manY = 0.6 + 0.3 * gy('gunung', manX / 0.3, (manZ + 1) / 0.3);
  const walking = seg(f, 54, 62);
  return (
    <>
      <group position={[0, 0.6, -1]} scale={0.3}>
        <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={95} />
        <TerrainPatch location="lereng-gunung" paletteLocation={loc} />
      </group>
      {/* lambung terbalik larut menjadi lereng */}
      {morph < 0.99 && (
        <FadingGroup
          opacity={0.88 * (1 - morph)}
          position={[0.5, lerp(3.35, 2.5, morph), -2.3]}
          rotation={[-2.72, 0.18, 0.1]}
          scale={0.52}
        >
          <GiantBoat position={[0, 0, 0]} rotationY={0} completeness={0.94} /><HullPlanking completeness={0.94} />
        </FadingGroup>
      )}
      <SmokeColumn
        position={[0.95, 4.15, -1.1]}
        frame={f}
        wind={[0.85, 0.05]}
        height={3.4}
        color="#EDEAE0"
        opacity={0.2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[manX, manY, manZ]}
        yawDeg={-86}
        pose={withHead(
          lerpPose(
            presetPose('sedih', 'sangkuriang'),
            walkPose(f / 27, 0.85, 'sangkuriang'),
            walking,
          ),
          0,
          lerp(0, 10, seg(f, 42, 58)) * (1 - walking * 0.5),
        )}
        expression="sedih"
        eyeline={{x: -0.3, y: 0.25}}
        seed={2}
        silhouette
      />
      <MistBand center={[0, 1.15, -3.5]} frame={f} width={24} opacity={0.16} />
      <GrassField
        center={[0, 0, 4.7]}
        radius={5.4}
        frame={f}
        seed={48}
        ground={(x, z) => 0.6 + 0.3 * gy('gunung', x / 0.3, (z + 1) / 0.3)}
      />
      <LeafDrift center={[0, 2.4, 0]} frame={f} wind={[1, 0]} count={24} color="#DCE6C8" spread={10} />
      <CloudPuffs center={[0, 10.5, -26]} frame={f} count={6} opacity={0.36} />
      <Birds frame={f} from={[-13, 8.5, -20]} to={[14, 9.5, -24]} startFrame={20} endFrame={73} count={3} scale={1.3} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 9A — aerial masa kini + title card                                  */
/* LocationSet aerial diskala 0,09 (terrain 16x profil gunung).        */
/* ------------------------------------------------------------------ */

const Shot9A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const fieldY = (x: number, z: number) =>
    -0.2 + 0.075 * gy('aerial-gunung', x / 0.075, (z + 2) / 0.075);
  const fields: {x: number; z: number; w: number; d: number; c: string; r: number}[] = [
    {x: -11, z: 11, w: 7, d: 4.4, c: '#7C9B57', r: 0.24},
    {x: -3.5, z: 13.5, w: 6, d: 4, c: '#A8B86B', r: -0.14},
    {x: 4.5, z: 12, w: 7.5, d: 4.6, c: '#5E8B57', r: 0.1},
    {x: 12, z: 14, w: 6.4, d: 4.2, c: '#C9B876', r: -0.3},
    {x: -8, z: 17.5, w: 8, d: 4.8, c: '#6E9B6B', r: 0.05},
    {x: 1.5, z: 18.5, w: 7, d: 4.4, c: '#8FA86B', r: 0.32},
    {x: 10.5, z: 19, w: 7.6, d: 4.6, c: '#7C9B57', r: -0.08},
  ];
  return (
    <>
      <group position={[0, -0.2, -2]} scale={0.075}>
        <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={420} />
      </group>
      {/* petak sawah lembah organik */}
      {fields.map((field, i) => (
        <mesh
          key={i}
          position={[field.x, fieldY(field.x, field.z) + 0.07, field.z]}
          rotation={[-Math.PI / 2, 0, field.r]}
          receiveShadow
        >
          <planeGeometry args={[field.w, field.d]} />
          <meshStandardMaterial color={field.c} roughness={0.96} transparent opacity={0.88} />
        </mesh>
      ))}
      <SmokeColumn
        position={[3.4, 12.6, -3]}
        frame={f}
        wind={[0.9, 0.05]}
        height={6.5}
        color="#F2EFE6"
        opacity={0.22}
        seed={9}
      />
      <MistBand center={[0, 7, -8]} frame={f} width={46} opacity={0.15} />
      <CloudPuffs center={[0, 16, -18]} frame={f} count={8} opacity={0.4} />
      <Birds
        frame={f}
        from={[-20, 11.5, -6]}
        to={[22, 12.5, -12]}
        startFrame={34}
        endFrame={128}
        count={3}
        scale={2.1}
      />
      <LeafDrift
        center={[0, 7.5, 2]}
        frame={f}
        wind={[1, 0]}
        count={22}
        color="#EDE8D8"
        size={0.16}
        opacity={0.4}
        spread={22}
      />
      <GlowSprite position={[26, 14, -20]} scale={30} color="#F2D98C" opacity={0.2} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Switch + overlay + ShotStage                                        */
/* ------------------------------------------------------------------ */

export const ShotContent: React.FC<{shot: Shot; frame: number}> = ({shot, frame}) => {
  const f = frame;
  switch (shot.id) {
    case '1A': return <Shot1A shot={shot} f={f} />;
    case '1B': return <Shot1B shot={shot} f={f} />;
    case '2A': return <ShotMap shot={shot} f={f} variant="2A" />;
    case '2B': return <Shot2B shot={shot} f={f} />;
    case '3A': return <Shot3A shot={shot} f={f} />;
    case '3B': return <Shot3B shot={shot} f={f} />;
    case '3C': return <Shot3C shot={shot} f={f} />;
    case '4A': return <Shot4A shot={shot} f={f} />;
    case '4B': return <Shot4B shot={shot} f={f} />;
    case '4C': return <Shot4C shot={shot} f={f} />;
    case '5A': return <Shot5A shot={shot} f={f} />;
    case '5B': return <ShotMap shot={shot} f={f} variant="5B" />;
    case '5C': return <Shot5C shot={shot} f={f} />;
    case '6A': return <Shot6A shot={shot} f={f} />;
    case '6B': return <Shot6B shot={shot} f={f} />;
    case '7A': return <Shot7A shot={shot} f={f} />;
    case '7B': return <Shot7B shot={shot} f={f} />;
    case '7C': return <Shot7C shot={shot} f={f} />;
    case '8A': return <Shot8A shot={shot} f={f} />;
    case '8B': return <Shot8B shot={shot} f={f} />;
    case '9A': return <Shot9A shot={shot} f={f} />;
    default: throw new Error(`shot tidak dikenal: ${shot.id}`);
  }
};

const overlayTitle = (
  text: string,
  sub: string | null,
  opacity: number,
  top: number,
): React.ReactNode => (
  <div
    style={{
      position: 'absolute',
      left: 90,
      width: 900,
      top,
      textAlign: 'center',
      opacity,
      pointerEvents: 'none',
      zIndex: 70,
    }}
  >
    <div
      style={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontWeight: 800,
        fontSize: 76,
        letterSpacing: '0.14em',
        color: '#F7EFDA',
        textShadow: '0 3px 14px rgba(8,12,10,0.8)',
      }}
    >
      {text}
    </div>
    {sub && (
      <div
        style={{
          marginTop: 10,
          fontFamily: "'EB Garamond', Georgia, serif",
          fontSize: 42,
          letterSpacing: '0.22em',
          color: '#E8DCC0',
          textShadow: '0 2px 10px rgba(8,12,10,0.8)',
        }}
      >
        {sub}
      </div>
    )}
  </div>
);

/** Overlay HTML per shot: judul peta, label gunung, title card. */
export const ShotOverlay: React.FC<{shot: Shot; frame: number}> = ({shot, frame}) => {
  switch (shot.id) {
    case '2A':
      return <>{overlayTitle('TANAH SUNDA', null, seg(frame, 10, 24), 330)}</>;
    case '5B':
      return <>{overlayTitle('SUNGAI CITARUM', null, seg(frame, 6, 20), 330)}</>;
    case '8B':
      return (
        <>{overlayTitle('GUNUNG TANGKUBAN PARAHU', null, seg(frame, 36, 54), 360)}</>
      );
    case '9A': {
      const opacity = seg(frame, 38, 62);
      if (opacity <= 0) return null;
      return (
        <div
          style={{
            position: 'absolute',
            left: 140,
            width: 800,
            top: 800,
            height: 380,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity,
            pointerEvents: 'none',
            zIndex: 70,
            background: 'rgba(12,20,16,0.34)',
            border: '2px solid rgba(232,220,192,0.55)',
            borderRadius: 26,
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 900,
              fontSize: 92,
              letterSpacing: '0.1em',
              color: '#F7EFDA',
              textShadow: '0 3px 16px rgba(8,12,10,0.85)',
            }}
          >
            SANGKURIANG
          </div>
          <div
            style={{
              marginTop: 16,
              width: 420,
              height: 3,
              background: 'rgba(232,220,192,0.75)',
            }}
          />
          <div
            style={{
              marginTop: 20,
              fontFamily: "'EB Garamond', Georgia, serif",
              fontSize: 46,
              letterSpacing: '0.3em',
              color: '#E8DCC0',
            }}
          >
            GUNUNG TANGKUBAN PARAHU
          </div>
        </div>
      );
    }
    default:
      return null;
  }
};

/**
 * Satu shot penuh: kanvas Three + overlay + subtitle zona aman.
 * frame = frame relatif shot (boleh melebihi duration saat dissolve
 * shot berikut — aksi berlanjut, kamera menahan di pose akhir).
 */
export const ShotStage: React.FC<{
  shot: Shot;
  frame: number;
  opacity?: number;
  showSubtitle?: boolean;
  label?: string;
}> = ({shot, frame, opacity = 1, showSubtitle = true, label}) => (
  <AbsoluteFill style={{opacity}}>
    <StageCanvas shot={shot} frame={frame}>
      <ShotContent shot={shot} frame={frame} />
    </StageCanvas>
    <ShotOverlay shot={shot} frame={frame} />
    {showSubtitle && <SubtitleR5 absoluteFrame={shot.start + frame} />}
    {label && (
      <div
        style={{
          position: 'absolute',
          left: 36,
          top: 44,
          zIndex: 90,
          background: 'rgba(10,14,12,0.72)',
          color: '#F2E8D0',
          fontFamily: 'sans-serif',
          fontWeight: 700,
          fontSize: 34,
          padding: '10px 22px',
          borderRadius: 14,
          pointerEvents: 'none',
        }}
      >
        {label}
      </div>
    )}
  </AbsoluteFill>
);
