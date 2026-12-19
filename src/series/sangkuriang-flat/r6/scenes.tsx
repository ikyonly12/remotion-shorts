/**
 * RONDE 6 — STAGING 21 SHOT Sangkuriang (arah B: dunia 3D + kartu 2D).
 * Satu fungsi per shot: LocationSet + rig cahaya shot + TerrainPatch
 * kontrak grounding + CharacterCard staging (posisi dunia dari jangkar
 * kamera shots.ts, y kontak dari terrain world / DECK.topYM) +
 * Kontrak dimensi R6: SEMUA makhluk (manusia/jin/ayam/Tumang/burung)
 * CharacterCard 2,5D dan SEMUA properti dipegang heldProps menyatu di
 * kartu — nol mesh jin/ayam/Tumang/properti pegang. Dunia/perahu 3D.
 * Kain dua fungsi: sinjang merah (kain-merah) dipakai/dipegang Dayang;
 * boeh rarang putih (boeh-rarang) dibentangkan = sumber cahaya fajar.
 * Aksi mengikuti r6-shotlist.md: idle + aksi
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
  clamp01,
  contactY,
  DustBurst,
  FadingGroup,
  FenceSegment,
  Fireflies,
  ForegroundLeaves,
  GlowSprite,
  GodRayShaft,
  GrassField,
  gy,
  LeafDrift,
  lerp,
  LoomProp,
  MapRelief,
  MistBand,
  pulse,
  RippleRings,
  seg,
  shotPose,
  SmokeColumn,
  StageCanvas,
  TerrainPatch,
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
  type HeldPropSpec,
  type CreatureAction,
  type Viseme,
} from './character';
import {boatStateAt, clothPoseAt, kickPoseAt, KICK_GROUND_Y, KICK_R6} from './contact';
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
  /** R6 properti pegang menyatu kartu (socket pergelangan). */
  heldProps?: readonly HeldPropSpec[];
  /** R6 aksi makhluk: berkokok/mencengkeram/terbang/duduk/dll. */
  action?: CreatureAction;
  eyeGlow?: number;
  viseme?: Viseme;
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
  heldProps,
  action,
  eyeGlow,
  viseme,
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
      heldProps={heldProps}
      action={action}
      eyeGlow={eyeGlow}
      seed={seed}
      viseme={viseme}
    />
  );
};

const withHead = (pose: Pose, yawAdd: number, pitchAdd = 0): Pose => ({
  ...pose,
  headYaw: (pose.headYaw ?? 0) + yawAdd,
  headPitch: (pose.headPitch ?? 0) + pitchAdd,
});

const locOf = (rig: ShotLightRig): LocationId => rig.locationId as LocationId;

/** Helper heldProps R6: phase = gerak properti 0..1 digerakkan scene. */
const hp = (
  kind: HeldPropSpec['kind'],
  hand: HeldPropSpec['hand'] = 'both',
  phase = 0,
  scale = 1,
  seed = 1,
): HeldPropSpec => ({kind, hand, phase, scale, seed});

/** Viseme dialog deterministik selama jendela bicara (lip-sync kasar). */
const visemeAt = (f: number, start: number, end: number): Viseme => {
  if (f < start || f > end) return 'tutup';
  const seq: Viseme[] = ['A','E','MBP','I','O','E','A','U','E','MBP'];
  return seq[Math.floor((f - start) / 3) % seq.length];
};

/**
 * Jin kartu 2,5D (bukan mesh): pose kerja + beban heldProps yang
 * disentuh tangan. mode angkut/dorong/palu/diam/buyak.
 */
const JinKartu: React.FC<{
  shot: Shot; f: number; position: V3; yawDeg: number;
  mode: 'angkut' | 'dorong' | 'palu' | 'diam' | 'buyak';
  seed: number; heightM?: number;
  heldProps?: readonly HeldPropSpec[];
  frozen?: boolean;
}> = ({shot, f, position, yawDeg, mode, seed, heightM = 2.1, heldProps, frozen}) => {
  const kind: Kind = seed % 3 === 0 ? 'jin-buta' : seed % 3 === 1 ? 'jin-guriang' : 'jin-ipri';
  const ff = frozen ? seed * 10 : f;
  const walk = walkPose(ff / 24 + seed, mode === 'buyak' ? 1.25 : 0.9, kind as never);
  const base = presetPose('berdiri', kind as never);
  let pose: Pose;
  if (mode === 'angkut') {
    pose = {...walk, armL:{pitch:132,abd:34,elbow:52}, armR:{pitch:126,abd:30,elbow:64}, lean:10, headPitch:8};
  } else if (mode === 'dorong') {
    pose = {...walk, armL:{pitch:78,abd:16,elbow:18}, armR:{pitch:78,abd:16,elbow:18}, lean:20, headPitch:12};
  } else if (mode === 'palu') {
    const swing = 0.5 + 0.5 * Math.sin(ff * 0.42 + seed);
    pose = {...base, armR:{pitch:60 + swing * 86, abd:24, elbow:26 + swing * 44}, armL:{pitch:44,abd:14,elbow:38}, lean:8 + swing * 8, headPitch:14};
  } else if (mode === 'buyak') {
    pose = {...walk, armL:{pitch:-34,abd:44,elbow:30}, armR:{pitch:52,abd:40,elbow:34}, lean:16, headYaw:-30};
  } else {
    pose = {...base, headYaw:34, headPitch:-6};
  }
  return (
    <Actor shot={shot} frame={f} kind={kind} position={position} yawDeg={yawDeg}
      pose={pose} expression="ragu" eyeline={{x:0.4,y:0.05}}
      handL="menggenggam" handR="menggenggam" heightM={heightM}
      seed={seed} eyeGlow={0.85} heldProps={heldProps}
      action={kind === 'jin-ipri' ? {name:'melata', phase:(ff % 30) / 30} : undefined} />
  );
};

/** Burung kartu 2,5D melintas (pengganti mesh Birds). */
const BurungKartu: React.FC<{
  shot: Shot; f: number; from: V3; to: V3; startFrame: number; endFrame: number;
  count?: number; scale?: number;
}> = ({shot, f, from, to, startFrame, endFrame, count = 1, scale = 1}) => {
  if (f < startFrame || f > endFrame) return null;
  const u = clamp01((f - startFrame) / Math.max(1, endFrame - startFrame));
  return (
    <>
      {Array.from({length: count}, (_, i) => {
        const uu = clamp01(u - i * 0.06);
        const pos: V3 = [
          lerp(from[0], to[0], uu),
          lerp(from[1], to[1], uu) + Math.sin(uu * Math.PI) * 0.5 + i * 0.35,
          lerp(from[2], to[2], uu) - i * 0.8,
        ];
        return (
          <Actor key={i} shot={shot} frame={f} kind="burung" position={pos}
            yawDeg={to[0] >= from[0] ? 90 : -90}
            pose={presetPose('berdiri', 'burung' as never)} expression="netral"
            heightM={0.42 * scale} seed={60 + i} idle={false}
            action={{name:'terbang', phase:((f + i * 5) % 18) / 18}} />
        );
      })}
    </>
  );
};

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
  const jinX = lerp(-3.6, 1.7, clamp01(f / 78));
  const jin2X = lerp(2.3, -1.7, clamp01(f / 78));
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
        expression={lerpExpression('netral', 'marah', seg(f, 60, 72) * 0.55)}
        eyeline={{x: 0.45, y: -0.05}}
        handR="menunjuk"
        seed={2}
      />
      <JinKartu shot={shot} f={f} position={[jinX, contactY(loc, jinX, -2.7), -2.7]}
        yawDeg={88} mode="angkut" seed={1} heightM={2.15}
        heldProps={[hp('papan','both',clamp01(f/78),1.15,1)]} />
      <JinKartu shot={shot} f={f} position={[jin2X, contactY(loc, jin2X, -4.1), -4.1]}
        yawDeg={-84} mode="angkut" seed={4} heightM={1.95}
        heldProps={[hp('batu','both',clamp01(f/78),0.9,4)]} />
      <JinKartu shot={shot} f={f} position={[1.45, contactY(loc, 1.45, -2.2), -2.2]}
        yawDeg={-38} mode="palu" seed={7} heightM={2.25}
        heldProps={[hp('palu','R',(f%15)/15,1,7)]} />
      <SmokeColumn position={[-3.2, 1.85, 1.8]} frame={f} wind={[0.12, 0.55]} />
      <Fireflies center={[0, 0.6, -3]} frame={f} count={20} />
      <RippleRings position={[1.8, -0.33, -6.4]} frame={f} maxRadius={2.2} />
      <RippleRings position={[-3.4, -0.33, -7.6]} frame={f} maxRadius={1.7} seed={5} />
      <GrassField
        center={[-1, 0, 0.4]}
        radius={3.6}
        count={240}
        heightScale={0.72}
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
  const jinX = lerp(-3.0, -0.4, clamp01(f / 91));
  const eastGlow = 0.1 + seg(f, 0, 91) * 0.3;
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
      <JinKartu shot={shot} f={f} position={[jinX, crestY(jinX), -8.35]}
        yawDeg={90} mode="dorong" seed={3} heightM={2.1}
        heldProps={[hp('batu','both',clamp01(f/91),1.25,3)]} />
      <JinKartu shot={shot} f={f} position={[3.4, crestY(3.4), -8.2]}
        yawDeg={-70} mode="palu" seed={6} heightM={2.0}
        heldProps={[hp('palu','R',(f%15)/15,1,6)]} />
      <JinKartu shot={shot} f={f} position={[-6.8, crestY(-6.8), -7.2]}
        yawDeg={84} mode="angkut" seed={9} heightM={1.95}
        heldProps={[hp('balok','both',0.4,1.1,9)]} />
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
  const glance = seg(f, 72, 86);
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
        handR="mencubit-kain"
        seed={5}
        windRad={0.045}
        heldProps={[hp('toropong','R',(f%34)/34,1,5), hp('kain-merah','L',0.15,0.8,5)]}
      />
      <LoomProp
        position={[0.03, DECK.topYM, -1.25]}
        yawDeg={52}
        frame={f}
        shuttlePhase={weavePhase}
      />
      <Actor shot={shot} frame={f} kind="tumang"
        position={[-0.95, contactY(loc, -0.95, -1.35), -1.35]}
        yawDeg={72} pose={presetPose('duduk', 'tumang' as never)}
        expression="netral" eyeline={{x:lerp(-0.1,0.5,glance), y:0.1}}
        heightM={0.62} seed={11} action={{name:'duduk', phase:(f%60)/60}} />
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
      <BurungKartu shot={shot} f={f} from={[-9, 7.5, -16]} to={[10, 8.6, -19]} startFrame={18} endFrame={88} />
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
        heldProps={[hp('busur','both',aim,heightM/1.72,3)]}
      />
      <GrassField
        center={[0, 0, 0.1]}
        radius={3.8}
        count={240}
        heightScale={0.68}
        frame={f}
        seed={18}
        ground={(gx, gz) => gy(loc, gx, gz)}
      />
      <LeafDrift center={[0, 1.7, -1]} frame={f} wind={WIND[loc]} count={36} spread={8} />
      <BurungKartu shot={shot} f={f} from={[9, 6.8, -15]} to={[-10, 7.6, -18]} startFrame={30} endFrame={92} count={2} />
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
  const swipe = seg(f, 8, 22) * (1 - seg(f, 30, 38)); // mendekat8 sentuh16 tahan22 lepas30 pulih34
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
    headPitch: lerp(-3, 2, seg(f, 44, 62)),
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
        expression={lerpExpression('senang', 'ragu', seg(f, 38, 62))}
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
        heldProps={[hp('buntelan','R',(f%27)/27,1,3)]}
      />
      <GrassField
        center={[0.4, 0, -0.7]}
        radius={4.2}
        count={260}
        heightScale={0.7}
        frame={f}
        seed={21}
        windAmp={1.25}
        ground={(gx, gz) => gy(loc, gx, gz)}
        colors={['#3A4A34', '#8B8B57']}
      />
      <LeafDrift center={[0, 1.5, -2]} frame={f} wind={[-1, 0.35]} count={34} color="#C98F5E" spread={9} />
      <BurungKartu shot={shot} f={f} from={[-11, 8, -18]} to={[12, 9, -22]} startFrame={8} endFrame={84} />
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
  const approach = seg(f, 0, 82);
  const sx = lerp(-2.5, -0.7, approach);
  const sz = lerp(1.0, 0.55, approach);
  const walking = 1 - seg(f, 72, 90);
  const kneelStart = seg(f, 104, 115) * 0.32; // lutut mulai turun, dilanjutkan 4B
  const sPose = lerpPose(
    lerpPose(presetPose('berdiri', 'sangkuriang'), presetPose('melamar', 'sangkuriang'), kneelStart),
    walkPose(f / 27, 0.9, 'sangkuriang'),
    walking * (1 - kneelStart),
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
        pose={withHead(sPose, lerp(0, -8, seg(f, 88, 110)))}
        expression={lerpExpression('netral', 'cinta', seg(f, 96, 112))}
        eyeline={{x: 0.42, y: -0.04}}
        seed={2}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[0.9, contactY(loc, 0.9, -0.38), -0.38]}
        yawDeg={lerp(-128, -64, dayangTurn)}
        pose={withHead(presetPose('berdiri', 'dayang'), lerp(0, 10, seg(f, 92, 110)), lerp(4, -3, seg(f, 92, 110)))}
        expression={lerpExpression('netral', 'terkejut', seg(f, 92, 106) * 0.55)}
        eyeline={{x: -0.42, y: -0.02}}
        seed={5}
        windRad={0.075}
      />
      <RippleRings position={[3.6, -0.23, -1.3]} frame={f} maxRadius={1.5} color="#D8E4D8" />
      <GlowSprite position={[3.6, -0.05, -1.3]} scale={0.85} color="#F2D98C" opacity={0.22} />
      <GrassField
        center={[-0.4, 0, 0.4]}
        radius={3.8}
        count={250}
        heightScale={0.7}
        frame={f}
        seed={24}
        ground={(x, z) => gy(loc, x, z)}
      />
      {/* bunga liar foreground: titik cahaya lembut tepi bawah */}
      {[-1.7, -0.7, 0.5, 1.6].map((x, i) => (
        <GlowSprite key={x} position={[x, contactY(loc, x, 2.15 - i * 0.12) + 0.22, 2.15 - i * 0.12]}
          scale={0.34} color="#E8B8C8" opacity={0.35 + 0.12 * Math.sin(f * 0.08 + i)} />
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
      <BurungKartu shot={shot} f={f} from={[-10, 7, -17]} to={[11, 8, -20]} startFrame={40} endFrame={114} count={2} />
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
  const kneel = seg(f, 0, 16); // lutut menyentuh tanah ~f14, beranimasi bukan teleport
  const sPose = lerpPose(
    presetPose('berdiri', 'sangkuriang'),
    presetPose('melamar', 'sangkuriang'),
    kneel,
  );
  const hesitate = seg(f, 52, 66);
  const dayangBase = presetPose('berdiri', 'dayang');
  const dayangPose: Pose = {
    ...dayangBase,
    armR: {
      pitch: lerp(dayangBase.armR.pitch, 66, hesitate),
      abd: lerp(dayangBase.armR.abd, 14, hesitate),
      elbow: lerp(dayangBase.armR.elbow, 38, hesitate),
      wrist: -8 * hesitate,
    },
    headPitch: lerp(9, -2, seg(f, 58, 72)),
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
        expression={lerpExpression('cinta', 'ragu', seg(f, 44, 66))}
        eyeline={{x: 0.38, y: -0.28}}
        handL="menggenggam"
        handR="menggenggam"
        seed={2}
        heldProps={[hp('bunga','both',0.5 + tremble * 18,1.15,2)]}
        viseme={visemeAt(f, 18, 58)}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="dayang"
        position={[0.42, contactY(loc, 0.42, -0.28), -0.28]}
        yawDeg={-62}
        pose={dayangPose}
        expression={lerpExpression('terkejut', 'ragu', seg(f, 24, 60))}
        eyeline={{x: -0.34, y: lerp(0.42, -0.18, seg(f, 58, 74))}}
        handR={hesitate > 0.3 ? 'membuka' : 'santai'}
        seed={5}
        windRad={0.075}
      />
      <RippleRings position={[3.6, -0.23, -1.3]} frame={f} maxRadius={1.3} color="#D8E4D8" />
      <GrassField
        center={[0, 0, 0.4]}
        radius={3.2}
        count={220}
        heightScale={0.68}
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
  const t = f * (2.15 / 86); // 5 langkah: senyum 0-18, mata f30, napas f44, tangan f58, wajah f72, eyeline f86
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
          seg(f, 20, 52),
        )}
        expression="cinta"
        eyeline={{x: 0.4, y: -0.3}}
        handL="menggenggam"
        handR="menggenggam"
        heldProps={[hp('bunga','both',0.4,1.05,2)]}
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
        center={[0, 0, 0.3]}
        radius={2.6}
        count={180}
        heightScale={0.62}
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
  const reach = seg(f, 32, 46) * (1 - seg(f, 54, 62)); // mendekat32 sentuh40 tahan46 lepas54 pulih58
  const pointEast = seg(f, 64, 76);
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
  const iketShift = 0.08 + seg(f, 36, 48) * 0.3 - seg(f, 56, 66) * 0.16;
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
        expression={lerpExpression('cinta', 'ragu', seg(f, 48, 70))}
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
          lerpExpression('takut', 'ragu', seg(f, 40, 60)),
          'marah',
          pointEast * 0.35,
        )}
        eyeline={{
          x: lerp(-0.5, 0.55, pointEast),
          y: lerp(-0.32, -0.1, pointEast),
        }}
        blink={f > 10 && f < 62 ? 0 : undefined} // kedip berhenti: mata mengunci dahi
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
  const point = seg(f, 16, 38); // dagu naik f16 lengan lurus f30
  const nod = pulse(f, 72, 84);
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
        viseme={visemeAt(f, 46, 74)}
      />
      <Actor
        shot={shot}
        frame={f}
        kind="sangkuriang"
        position={[-0.9, contactY(loc, -0.9, 0.85), 0.85]}
        yawDeg={76}
        pose={withHead(presetPose('berdiri', 'sangkuriang'), -6, nod * 13)}
        expression={lerpExpression('ragu', 'netral', seg(f, 58, 80))}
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
        center={[0, 0, 0.5]}
        radius={3.6}
        count={240}
        heightScale={0.7}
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
  const sx = lerp(-0.75, 0.05, seg(f, 0, 92));
  const commandSwap = seg(f, 48, 74); // lengan kanan f22, sapu f48, lengan kiri f74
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
    headYaw: lerp(18, -22, seg(f, 42, 78)),
  };
  const fgX = lerp(-1.55, -1.3, clamp01(f / 92));
  const midX = lerp(-3.4, 1.9, clamp01(f / 92));
  const stoneX = lerp(2.8, -1.6, clamp01(f / 92));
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
      {/* jin kartu foreground melintas, balok heldProps disentuh tangan */}
      <JinKartu shot={shot} f={f} position={[fgX, contactY(loc, fgX, 1.5), 1.5]}
        yawDeg={90} mode="angkut" seed={8} heightM={2.3}
        heldProps={[hp('balok','both',clamp01(f/92),1.2,8)]} />
      {/* dua jin kartu memikul papan heldProps ke lambung */}
      {[0, 1].map((i) => {
        const jx = midX + i * 2.1;
        const jz = -1.85 - i * 0.25;
        return (
          <JinKartu key={i} shot={shot} f={f + i * 4}
            position={[jx, contactY(loc, jx, jz), jz]}
            yawDeg={86} mode="angkut" seed={9 + i} heightM={2.05 - i * 0.12}
            heldProps={[hp('papan','both',clamp01(f/92),1.15,9 + i)]} />
        );
      })}
      <JinKartu shot={shot} f={f} position={[stoneX, contactY(loc, stoneX, -3.3), -3.3]}
        yawDeg={-90} mode="dorong" seed={12} heightM={2.18}
        heldProps={[hp('batu','both',clamp01(f/92),1.3,12)]} />
      <JinKartu shot={shot} f={f} position={[2.35, contactY(loc, 2.35, -2.4), -2.4]}
        yawDeg={-24} mode="palu" seed={13} heightM={2.0}
        heldProps={[hp('palu','R',(f%15)/15,1,13)]} />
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
        center={[-0.6, 0, 0.7]}
        radius={3.6}
        count={240}
        heightScale={0.72}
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
  const lookEast = seg(f, 84, 100); // menoleh timur f84, bahu lega f100
  const pose = withHead(
    lerpPose(
      presetPose('menunjuk', 'sangkuriang'),
      presetPose('berdiri', 'sangkuriang'),
      seg(f, 36, 66),
    ),
    lerp(-14, 34, lookEast),
    lerp(0, 6, seg(f, 96, 110)),
  );
  const plankLift = seg(f, 4, 46); // papan terakhir dipasang, kontak rangka
  const waterY = lerp(0.92, 1.13, seg(f, 0, 111));
  const logX = lerp(-5.2, -2.6, clamp01(f / 111));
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
      <group position={[-1.7, 0.28, -15.8]} rotation={[0, 0.46, 0]} scale={0.58}><GiantBoat position={[0, 0, 0]} rotationY={0} completeness={0.9} /><HullPlanking completeness={0.9} /></group>
      {/* jin kartu memasang papan heldProps; sesudah kontak papan jadi
          bagian lambung 3D (cut-on-action berikutnya), bukan mesh pegang */}
      <JinKartu shot={shot} f={f}
        position={[lerp(2.4, 1.7, plankLift), lerp(1.15, 2.05, plankLift), lerp(-12.6, -13.0, plankLift)]}
        yawDeg={-32} mode="palu" seed={14} heightM={2.1}
        heldProps={[hp('papan','L',plankLift,1.1,14), hp('palu','R',(f%15)/15,1,14)]} />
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
      <JinKartu shot={shot} f={f} position={[logX, crestY(logX), -8.3]}
        yawDeg={90} mode="dorong" seed={15} heightM={2.12}
        heldProps={[hp('balok','both',clamp01(f/111),1.15,15)]} />
      <JinKartu shot={shot} f={f} position={[-3.6, crestY(-3.6), -7.7]}
        yawDeg={72} mode="angkut" seed={16} heightM={1.95}
        heldProps={[hp('papan','both',0.5,1,16)]} />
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
  // Satu kibasan besar terbaca: napas f6, genggaman f14, putar f28,
  // kibasan penuh f40-62, periksa lembah f64 (shot 69f).
  const waveAmp = Math.max(pulse(f, 40, 66), seg(f, 24, 40) * 0.35);
  const kibasPhase = seg(f, 40, 62);
  const pose = lerpPose(
    presetPose('panik', 'dayang'),
    presetPose('kibas', 'dayang', kibasPhase),
    seg(f, 14, 34),
  );
  const deflection = clothPoseAt(f, {touchFrame: 14, holdFrames: 26}).deflectionM;
  void deflection;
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
        yawDeg={lerp(18, 80, seg(f, 20, 34))}
        pose={pose}
        expression={lerpExpression('takut', 'marah', seg(f, 34, 64) * 0.45)}
        eyeline={{x: 0.55, y: -0.14}}
        handL="mencubit-kain"
        handR="mencubit-kain"
        seed={5}
        windRad={0.13}
        viseme={visemeAt(f, 14, 38)}
        heldProps={[
          hp('kain-merah', 'L', 0.25 + waveAmp * 0.4, 0.9, 5),
          hp('boeh-rarang', 'both', kibasPhase, lerp(1, 1.45, seg(f, 58, 68)), 5),
        ]}
      />
      {/* cahaya kain berdenyut mengikuti kibasan (practical rig = puncak) */}
      <pointLight
        position={[2.0, 2.1, -0.1]}
        color="#E86A3A"
        intensity={6 + waveAmp * 30}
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
        center={[0.4, 0, 0.4]}
        radius={3.6}
        count={240}
        heightScale={0.7}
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
  const flee = seg(f, 24, 40); // membeku f8, menoleh f16, buyar f24-38
  const jinSpots: {x: number; z: number; seed: number; h: number}[] = [
    {x: -1.45, z: -2.3, seed: 21, h: 2.15},
    {x: -1.8, z: -0.5, seed: 22, h: 2.0},
    {x: -1.2, z: 0.55, seed: 23, h: 2.25},
    {x: -2.35, z: -3.6, seed: 24, h: 1.95},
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
        position={[0.78, contactY(loc, 0.78, -0.55), -0.55]}
        yawDeg={78}
        pose={lerpPose(
          presetPose('kibas', 'dayang', seg(f, 0, 24)),
          presetPose('berdiri', 'dayang'),
          seg(f, 24, 40),
        )}
        expression="takut"
        eyeline={{x: -0.4, y: 0.05}}
        handL="mencubit-kain"
        handR="mencubit-kain"
        seed={5}
        windRad={0.13}
        heldProps={[
          hp('kain-merah', 'L', 0.3, 0.85, 5),
          hp('boeh-rarang', 'both', lerp(0.9, 0.35, seg(f, 22, 40)), 0.92, 5),
        ]}
      />
      {jinSpots.map((jin) => {
        const jx = jin.x - flee * (1.5 + jin.seed * 0.05);
        const jz = jin.z - flee * 1.6;
        const frozen = f < 24;
        return (
          <JinKartu key={jin.seed} shot={shot} f={f}
            position={[jx, contactY(loc, jx, jz), jz]}
            yawDeg={f < 16 ? 84 : -118}
            mode={frozen ? 'diam' : 'buyak'}
            seed={jin.seed} heightM={jin.h} frozen={frozen} />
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
      <BurungKartu shot={shot} f={f} from={[12, 9, -20]} to={[-13, 10, -24]} startFrame={10} endFrame={40} count={4} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7C — ayam berkokok di pagar                                         */
/* ------------------------------------------------------------------ */

const Shot7C: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  // Whip settle f0-5, leher mengembang f4, paruh terbuka f8-16,
  // menoleh waspada ke danau f20, diam sesudah kokok (shot 24f).
  const crowPhase = seg(f, 4, 16) * (1 - seg(f, 16, 21));
  return (
    <>
      <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={14} />
      <TerrainPatch location="pondok" paletteLocation={loc} />
      <FenceSegment position={[0, contactY(loc, 0, -0.28), -0.28]} yawDeg={14} length={3.6} height={1.04} />
      <Actor shot={shot} frame={f} kind="ayam"
        position={[0.02, contactY(loc, 0.02, -0.24) + 0.98, -0.24]}
        yawDeg={lerp(64, 18, seg(f, 18, 23))}
        pose={presetPose('berdiri', 'ayam' as never)}
        expression="terkejut" eyeline={{x:-0.5,y:-0.1}}
        heightM={0.46} seed={7} idle={false}
        action={{name:'berkokok', phase:crowPhase}} />
      {/* sahutan jauh: ayam kedua kecil di pagar barat */}
      <Actor shot={shot} frame={f} kind="ayam"
        position={[-1.6, contactY(loc, -1.6, -1.2) + 0.94, -1.2]}
        yawDeg={72} pose={presetPose('berdiri', 'ayam' as never)}
        expression="netral" heightM={0.42} seed={8} idle={false}
        action={{name:'mencengkeram', phase:0.8}} />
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

/**
 * Splinter + debu cone searah gaya tendangan (timur-atas): serpih kayu
 * rigid memanjang, parabola g=9,81, tanpa squash. Deterministik seed.
 */
const SplinterCone: React.FC<{f: number; origin: V3}> = ({f, origin}) => {
  const t = (f - KICK_R6.touchFrame) / 30;
  if (t < 0 || t > 0.65) return null;
  const shards = Array.from({length: 42}, (_, i) => {
    const r1 = ((i * 2654435761) % 1000) / 1000;
    const r2 = ((i * 40503 + 77) % 1000) / 1000;
    const r3 = ((i * 65599 + 131) % 1000) / 1000;
    const speed = 2.2 + r1 * 3.4;
    const vx = speed * (0.82 + r2 * 0.3);
    const vy = speed * (0.34 + r3 * 0.42);
    const vz = (r2 - 0.5) * speed * 0.55;
    return {
      pos: [origin[0] + vx * t, origin[1] + vy * t - 4.905 * t * t, origin[2] + vz * t] as V3,
      rot: [r1 * 6 + t * (4 + r2 * 6), r2 * 6, r3 * 6 + t * 5] as V3,
      len: 0.1 + r3 * 0.24,
    };
  });
  return (
    <>
      {shards.map((sh, i) => (
        <mesh key={i} position={sh.pos} rotation={sh.rot} castShadow>
          <boxGeometry args={[sh.len, 0.018, 0.03]} />
          <meshStandardMaterial color={i % 3 ? '#8A5E38' : '#C9A876'} roughness={0.9} />
        </mesh>
      ))}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 8A — tendangan: sadar, dialog, kontak f69, hitstop, perahu terbalik */
/* Set dirakit dari ekspor world (LocationSet menanam perahu statis    */
/* tanpa prop sembunyi — perahu animasi akan dobel).                   */
/* ------------------------------------------------------------------ */

const Shot8A: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const rig = rigForShot(shot.id);
  const loc = locOf(rig);
  const kp = kickPoseAt(f); // KICK_R6: anticipation54 strike66-68 kontak69 hitstop69-72
  const boat = boatStateAt(f);
  const flip = seg(f, 73, 87); // sesudah hitstop: rigid, tanpa squash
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
    const b = boatStateAt(frame);
    const fl = seg(frame, 73, 87);
    const fe = fl * fl * (3 - 2 * fl);
    return [
      4.2 + b.offsetM * 0.3 + fe * 0.55,
      0.027 + Math.sin(fl * Math.PI) * 2.6 + fe * 1.5,
      0.83 - fe * 1.9,
    ];
  };
  const boatPos = boatPosAt(f);
  const boatRoll = -flipEase * 2.88;
  const boatPitch = boat.pitchRad + flipEase * 0.14;
  // Sadar f2-18 -> dialog f8-51 -> hening napas -> anticipation
  // f54-62 -> strike f66-68 -> kontak f69 -> hitstop -> recoil f73-82.
  const kickT =
    f < 54 ? 0
    : f < 66 ? seg(f, 54, 62) * 0.3
    : f < 69 ? 0.3 + seg(f, 66, 69) * 0.15
    : f <= 72 ? 0.45
    : 0.45 + seg(f, 73, 82) * 0.55;
  const aware = seg(f, 2, 18);
  const pose = withHead(
    lerpPose(
      lerpPose(
        presetPose('marah', 'sangkuriang'),
        presetPose('menendang', 'sangkuriang', kickT),
        seg(f, 50, 60),
      ),
      presetPose('berdiri', 'sangkuriang'),
      seg(f, 82, 88) * 0.45,
    ),
    lerp(0, 18, seg(f, 73, 87)),
    lerp(4, -16, seg(f, 73, 87)) - aware * 2,
  );
  const recoilX = 0.16 - 0.3 * seg(f, 73, 80) + 0.1 * seg(f, 80, 87);
  // Kaki penendang dari IK kontak (contact.ts): sol kp.kickSole persis di
  // permukaan lambung saat sentuh/tahan, nol penetrasi — preset saja
  // menembus lambung (sol preset x~0,84 > titik kontak). Dua-tulang
  // sagital: paha 0,42 betis 0,423 (proporsi skeleton x tinggi 1,72),
  // pinggul lokal (-0,02, 0,93). Blend masuk f50-58, keluar f80-87.
  const ikBlend = seg(f, 50, 58) * (1 - seg(f, 80, 87));
  const soleLocal = {x: kp.kickSole.x - recoilX, y: kp.kickSole.y - KICK_GROUND_Y};
  const hipLocal = {x: -0.02, y: 0.93};
  const dxIk = soleLocal.x - hipLocal.x;
  const dyIk = soleLocal.y - hipLocal.y;
  const distIk = Math.min(0.835, Math.max(0.25, Math.hypot(dxIk, dyIk)));
  const alphaIk = (Math.atan2(dxIk, -dyIk) * 180) / Math.PI;
  const betaIk = (Math.acos(Math.min(1, Math.max(-1,
    (0.42 ** 2 + distIk ** 2 - 0.423 ** 2) / (2 * 0.42 * distIk)))) * 180) / Math.PI;
  const kneeIk = 180 - (Math.acos(Math.min(1, Math.max(-1,
    (0.42 ** 2 + 0.423 ** 2 - distIk ** 2) / (2 * 0.42 * 0.423)))) * 180) / Math.PI;
  const poseIk: Pose = {
    ...pose,
    legR: {
      pitch: lerp(pose.legR.pitch, alphaIk - betaIk, ikBlend),
      abd: lerp(pose.legR.abd, 6, ikBlend),
      knee: lerp(pose.legR.knee, kneeIk, ikBlend),
      ankle: lerp(pose.legR.ankle ?? 0, 24, ikBlend),
    },
  };
  const ghost = flip > 0.04 && flip < 0.96;
  const renderBoat = (df: number, opacity: number) => {
    const gFlip = seg(f + df, 73, 87);
    const gEase = gFlip * gFlip * (3 - 2 * gFlip);
    const gBoat = boatStateAt(f + df);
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
        intensity={26 * (1 - seg(f, 0, 88) * 0.75)}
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
        position={[recoilX, KICK_GROUND_Y, 0]}
        yawDeg={88}
        pose={poseIk}
        expression={lerpExpression(
          lerpExpression('terkejut', 'marah', seg(f, 8, 24)),
          'takut', seg(f, 73, 87) * 0.35)}
        eyeline={{x: 0.5, y: lerp(0.05, -0.55, seg(f, 73, 87))}}
        handL="menggenggam"
        handR="menggenggam"
        iketShift={0.1}
        seed={2}
        idle={f < 50}
        viseme={visemeAt(f, 8, 51)}
      />
      <SplinterCone f={f} origin={[0.72, 0.66, -0.13]} />
      <DustBurst origin={[0.72, 0.66, -0.13]} frame={f} startFrame={KICK_R6.touchFrame} count={120} power={1.7} color="#C9A876" />
      <DustBurst origin={[0.1, 0.12, 0.1]} frame={f} startFrame={73} count={60} power={0.8} color="#A89878" />
      <RippleRings position={[3.4, -0.33, -6.8]} frame={f} maxRadius={2.8} />
      <GrassField
        center={[-0.8, 0, 0.5]}
        radius={3.2}
        count={220}
        heightScale={0.68}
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
  const landing = seg(f, 0, 18);
  const morph = seg(f, 26, 70);
  const tremor = f >= 18 && f <= 30 ? Math.sin((f - 18) * 2.4) * 0.03 * (1 - (f - 18) / 12) : 0;
  const manX = lerp(-2.45, -4.7, seg(f, 62, 88));
  const manZ = 4.4;
  const manY = 0.6 + 0.3 * gy('gunung', manX / 0.3, (manZ + 1) / 0.3);
  const walking = seg(f, 62, 70);
  return (
    <>
      <group position={[0, 0.6, -1]} scale={0.3}>
        <LocationSet locationId={loc} rig={rig} frame={f} shadowExtent={95} />
        <TerrainPatch location="lereng-gunung" paletteLocation={loc} />
      </group>
      {/* lambung terbalik larut menjadi lereng */}
      {morph < 0.99 && (
        <FadingGroup
          opacity={0.92 * (1 - morph)}
          position={[0.5, lerp(3.9, 2.5, landing) + tremor, -2.3]}
          rotation={[-2.72, 0.18, 0.1]}
          scale={0.52}
        >
          <GiantBoat position={[0, 0, 0]} rotationY={0} completeness={0.94} /><HullPlanking completeness={0.94} />
        </FadingGroup>
      )}
      {/* landing: debu + riak + getaran tanah sesudah kontak f18 */}
      <DustBurst origin={[-1.6, 1.0, -1.2]} frame={f} startFrame={18} count={110} power={1.5} color="#B8A888" />
      <DustBurst origin={[2.4, 1.0, -1.4]} frame={f} startFrame={19} count={90} power={1.3} color="#A89878" />
      <RippleRings position={[0.4, 0.72, 1.8]} frame={f} maxRadius={3.4} />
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
          lerp(0, 12, seg(f, 34, 54)) * (1 - walking * 0.5), // diam f34, kepala menunduk f52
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
      <BurungKartu shot={shot} f={f} from={[-13, 8.5, -20]} to={[14, 9.5, -24]} startFrame={20} endFrame={92} count={3} scale={1.3} />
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
      <BurungKartu shot={shot} f={f} from={[-20, 11.5, -6]} to={[22, 12.5, -12]}
        startFrame={34} endFrame={140} count={3} scale={2.1} />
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
      left: 110,
      width: 860,
      top,
      textAlign: 'center',
      background: 'rgba(14,22,18,0.42)',
      borderRadius: 22,
      padding: '18px 24px 22px',
      boxSizing: 'border-box',
      opacity,
      pointerEvents: 'none',
      zIndex: 70,
    }}
  >
    <div
      style={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontWeight: 800,
        fontSize: 66,
        letterSpacing: '0.12em',
        whiteSpace: 'normal',
        overflowWrap: 'break-word',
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
      const opacity = seg(frame, 52, 78);
      if (opacity <= 0) return null;
      return (
        <div
          style={{
            position: 'absolute',
            left: 190,
            width: 700,
            top: 275,
            height: 295,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity,
            pointerEvents: 'none',
            zIndex: 70,
            background: 'rgba(12,20,16,0.30)',
            border: '2px solid rgba(232,220,192,0.55)',
            borderRadius: 26,
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 900,
              fontSize: 63,
              letterSpacing: '0.08em',
              whiteSpace: 'nowrap',
              color: '#F7EFDA',
              textShadow: '0 3px 16px rgba(8,12,10,0.85)',
            }}
          >
            SANGKURIANG
          </div>
          <div
            style={{
              marginTop: 16,
              width: 340,
              height: 3,
              background: 'rgba(232,220,192,0.75)',
            }}
          />
          <div
            style={{
              marginTop: 20,
              fontFamily: "'EB Garamond', Georgia, serif",
              fontSize: 33,
              letterSpacing: '0.24em',
              whiteSpace: 'nowrap',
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

/* Subtitle R6: frasa narator + dialog baru, zona aman x90-984
 * y1200-1600 maks 2 baris. Timing mengikuti shotlist 1788 frame. */
const PHRASES_R6: {text: string; start: number; end: number}[] = [
  {text:'Bayangin kamu disuruh bikin perahu raksasa,', start:0, end:78},
  {text:'dan membendung sungai jadi danau... dalam satu malam.', start:78, end:169},
  {text:'Di tanah Sunda, hiduplah Dayang Sumbi,', start:169, end:229},
  {text:'awet muda, ditemani anjing setianya, Tumang.', start:229, end:319},
  {text:'Anaknya, Sangkuriang, tumbuh', start:319, end:366},
  {text:'jadi pemuda tampan dan sakti,', start:366, end:414},
  {text:'dengan bekas luka kecil di dahinya.', start:414, end:481},
  {text:'Karena kesalahpahaman, ia pergi merantau jauh.', start:481, end:564},
  {text:'Bertahun-tahun kemudian ia pulang,', start:564, end:622},
  {text:'bertemu Dayang Sumbi yang masih muda,', start:622, end:679},
  {text:'“Nyai… maukah kau jadi istriku?”', start:697, end:754},
  {text:'Ia tak tahu, perempuan itu ibunya sendiri.', start:760, end:856},
  {text:'Dayang Sumbi mengenali bekas luka itu.', start:856, end:935},
  {text:'Ia memberi syarat mustahil:', start:935, end:978},
  {text:'bendung Sungai Citarum jadi danau,', start:978, end:1032},
  {text:'dan buat perahu raksasa,', start:1032, end:1078},
  {text:'“Sebelum fajar.”', start:1078, end:1106},
  {text:'Malam itu, Sangkuriang dibantu makhluk-makhluk halus.', start:1120, end:1212},
  {text:'Perahu hampir selesai, danau pun mulai terisi.', start:1212, end:1323},
  {text:'Ia panik.', start:1323, end:1344},
  {text:'“Sebelum dia selesai…”', start:1337, end:1365},
  {text:'Langit menyala seperti fajar,', start:1365, end:1412},
  {text:'“Fajar?! Perahuku belum selesai!”', start:1465, end:1508},
  {text:'Perahu itu terbalik...', start:1545, end:1590},
  {text:'dan jadilah Gunung Tangkuban Parahu.', start:1590, end:1641},
  {text:'Menurut kamu, Sangkuriang gagal', start:1641, end:1696},
  {text:'karena takdir, atau karena ibunya?', start:1696, end:1748},
  {text:'Tulis di komentar!', start:1748, end:1788},
];

const splitTwoLinesR6 = (text: string): string[] => {
  if (text.length <= 27) return [text];
  const words = text.split(' ');
  let best = 1, bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (d < bestDiff) { bestDiff = d; best = i; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
};

export const SubtitleR6: React.FC<{absoluteFrame: number}> = ({absoluteFrame}) => {
  const phrase = PHRASES_R6.find((p) => absoluteFrame >= p.start && absoluteFrame < p.end);
  if (!phrase) return null;
  const opacity = Math.min(
    clamp01((absoluteFrame - phrase.start) / 4),
    clamp01((phrase.end - absoluteFrame) / 4),
  );
  const lines = splitTwoLinesR6(phrase.text);
  const longest = Math.max(...lines.map((l) => l.length));
  // Lebar teks maks 894-2*28=838px di x90..984; ~0,44em/karakter
  // EB Garamond bold -> font turun sebelum baris menyentuh tepi.
  const fontSize = longest > 36 ? 46 : longest > 32 ? 50 : longest > 27 ? 54 : 58;
  return (
    <div style={{position:'absolute', left:90, width:894, top:1330, display:'flex',
      justifyContent:'center', pointerEvents:'none', zIndex:80, boxSizing:'border-box'}}>
      <div style={{opacity, maxWidth:'100%', width:'100%', boxSizing:'border-box',
        textAlign:'center',
        fontFamily:"'EB Garamond', Georgia, serif", fontWeight:700, fontSize,
        lineHeight:1.18, color:'#F7EFDA', background:'rgba(10,14,12,0.5)',
        borderRadius:20, padding:'10px 28px 14px', textShadow:'0 2px 8px rgba(0,0,0,0.85)',
        whiteSpace:'normal', overflowWrap:'break-word', overflow:'hidden'}}>
        {lines.map((line, i) => (
          <div key={i} style={{whiteSpace:'normal', overflowWrap:'break-word'}}>{line}</div>
        ))}
      </div>
    </div>
  );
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
    {showSubtitle && <SubtitleR6 absoluteFrame={shot.start + frame} />}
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
