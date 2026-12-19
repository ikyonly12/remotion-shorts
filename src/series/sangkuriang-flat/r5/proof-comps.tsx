/**
 * RONDE 5 — komposisi bukti untuk still/video cloud koordinator:
 * - ProofPair1/2/3: tiga pasangan shot ber-cut (Bagian 11.6) dengan
 *   transisi aslinya + potongan audio mix sementara dari frame shot A
 *   (J/L-cut bunyi terdengar seperti di film);
 * - R5Stills: 21 frame, frame tengah tiap shot, berlabel id shot;
 * - ProofLightClean/Debug: 3 adegan cahaya dengan karakter ASLI
 *   (menggantikan placeholder proof-light world), debug overlay
 *   panah bayangan diharapkan bisa dimatikan (clean = default bersih);
 * - HandSheet/ScarSheet: lembar SVG tangan + putaran luka.
 * Registrasi Root.tsx = koordinator; durasi diekspor di sini.
 */
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {PROOF_PAIRS, SHOTS, shotById} from './shots';
import {ShotStage} from './scenes';
import {ShotTimeline} from './SangkuriangR5';
import {
  adaptRig,
  assertPortrait,
  CameraRig,
  contactY,
  TerrainPatch,
} from './Stage';
import {
  celestialScreenPos,
  LocationSet,
  projectToScreen,
  PROOF_SCENES,
  proofExpectation,
  rigForShot,
  shadowTip,
  type LocationId,
} from './world';
import {
  CharacterCard,
  EXPRESSIONS,
  HandPoseSheet,
  presetPose,
  ScarTurnSheet,
  type PoseName,
} from './character';
import {useLoadFonts} from '../fonts';

/* ------------------------------------------------------------------ */
/* Pasangan shot ber-cut                                               */
/* ------------------------------------------------------------------ */

const pairShots = (index: number) => {
  const [a, b] = PROOF_PAIRS[index].pair;
  return [shotById(a), shotById(b)] as const;
};

export const PROOF_PAIR_DURATIONS: readonly number[] = PROOF_PAIRS.map(
  (_, i) => {
    const [a, b] = pairShots(i);
    return a.duration + b.duration;
  },
);

const ProofPair: React.FC<{index: number}> = ({index}) => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const shots = pairShots(index);
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotTimeline shots={shots} frame={frame} />
      {/* potongan mix sementara persis dari awal shot A */}
      <Audio src={staticFile('audio/mix-r4.wav')} startFrom={shots[0].start} />
    </AbsoluteFill>
  );
};

export const ProofPair1: React.FC = () => <ProofPair index={0} />;
export const ProofPair2: React.FC = () => <ProofPair index={1} />;
export const ProofPair3: React.FC = () => <ProofPair index={2} />;

/* ------------------------------------------------------------------ */
/* Stills 21 shot (frame tengah)                                       */
/* ------------------------------------------------------------------ */

export const R5_STILLS_FRAMES = SHOTS.length;

export const R5Stills: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const shot = SHOTS[Math.max(0, Math.min(SHOTS.length - 1, frame))];
  const mid = Math.floor(shot.duration / 2);
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotStage
        shot={shot}
        frame={mid}
        label={`${shot.id} · frame ${shot.start + mid}`}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Bukti cahaya karakter asli                                          */
/* ------------------------------------------------------------------ */

export const PROOF_LIGHT_FRAMES = PROOF_SCENES.length;

const PROOF_POSES: Record<string, PoseName> = {
  'siang-backlight': 'busur',
  senja: 'menunjuk',
  'malam-obor': 'memimpin',
};

const ProofLight: React.FC<{debug: boolean}> = ({debug}) => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const spec =
    PROOF_SCENES[Math.max(0, Math.min(PROOF_SCENES.length - 1, frame))];
  const rig = rigForShot(spec.shotId);
  const loc = spec.locationId as LocationId;
  const base: [number, number, number] = [
    spec.figurePos[0],
    contactY(loc, spec.figurePos[0], spec.figurePos[2]),
    spec.figurePos[2],
  ];
  const cam = rig.assumedCamera;
  const exp = proofExpectation(spec);
  const cel = rig.celestialVisible ? celestialScreenPos(rig) : null;
  const arrowA = projectToScreen(cam, base);
  const arrowB = projectToScreen(cam, shadowTip(rig.key, base, 1.72));
  return (
    <AbsoluteFill style={{backgroundColor: rig.sky[0]}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="soft"
        gl={{antialias: true, toneMappingExposure: 1.05}}
        camera={{fov: cam.fovDeg, near: 0.08, far: 900}}
      >
        <CameraRig
          pose={{
            position: cam.pos,
            lookAt: cam.lookAt,
            fov: cam.fovDeg,
            pathSpeed: 0,
          }}
        />
        <LocationSet
          locationId={loc}
          rig={rig}
          frame={30}
          shadowExtent={spec.shadowExtent}
        />
        <TerrainPatch
          location={loc}
          paletteLocation={loc}
          bounds={{
            minX: base[0] - 5,
            maxX: base[0] + 5,
            minZ: base[2] - 5,
            maxZ: base[2] + 5,
          }}
          stepM={0.15}
        />
        <CharacterCard
          kind="sangkuriang"
          position={base}
          yawDeg={spec.figureYawDeg}
          heightM={1.72}
          pose={presetPose(PROOF_POSES[spec.id] ?? 'berdiri', 'sangkuriang')}
          expression={EXPRESSIONS.netral}
          eyeline={{x: 0.3, y: -0.05}}
          blink={0}
          handR={spec.id === 'senja' ? 'menunjuk' : 'menggenggam'}
          handL={spec.id === 'siang-backlight' ? 'memegang-busur' : 'santai'}
          iketShift={0.12}
          lightRig={adaptRig(rig)}
          cameraPosition={[cam.pos[0], cam.pos[1], cam.pos[2]]}
        />
      </ThreeCanvas>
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
        {spec.title} · karakter asli
      </div>
      {debug && (
        <svg
          width={1080}
          height={1920}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 80}}
        >
          <line
            x1={arrowA.x}
            y1={arrowA.y}
            x2={arrowB.x}
            y2={arrowB.y}
            stroke="#FFD23F"
            strokeWidth={7}
          />
          <circle cx={arrowA.x} cy={arrowA.y} r={16} fill="none" stroke="#FFD23F" strokeWidth={6} />
          <circle cx={arrowB.x} cy={arrowB.y} r={13} fill="#FFD23F" />
          {cel && (
            <circle
              cx={cel.x}
              cy={cel.y}
              r={54}
              fill="none"
              stroke="#7FE7DC"
              strokeWidth={5}
              strokeDasharray="14 10"
            />
          )}
          <rect x={60} y={1500} width={960} height={210} fill="rgba(8,12,16,0.78)" rx={18} />
          <text x={92} y={1570} fill="#F2E8D0" fontSize={38} fontFamily="sans-serif" fontWeight="bold">
            {`bayangan diharapkan ${exp.expectedShadowAngleDeg.toFixed(1)}° · ${exp.expectedShadowLengthM.toFixed(2)} m`}
          </text>
          <text x={92} y={1640} fill="#FFD23F" fontSize={31} fontFamily="sans-serif">
            ukur sudut bayangan asli vs panah kuning (gate ≤15°)
          </text>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Bersih untuk dinilai user (tanpa overlay debug). */
export const ProofLightClean: React.FC = () => <ProofLight debug={false} />;
/** Dengan panah bayangan diharapkan + lingkaran cakram. */
export const ProofLightDebug: React.FC = () => <ProofLight debug />;

/* ------------------------------------------------------------------ */
/* Lembar tangan + luka                                                */
/* ------------------------------------------------------------------ */

export const HAND_SHEET_FRAMES = 2;
export const SCAR_SHEET_FRAMES = 2;

const SheetShell: React.FC<{title: string; children: React.ReactNode}> = ({
  title,
  children,
}) => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#EFE6D4',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 36,
      }}
    >
      <div
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 800,
          fontSize: 54,
          color: '#33241A',
          marginBottom: 28,
          textAlign: 'center',
        }}
      >
        {title}
      </div>
      {children}
    </AbsoluteFill>
  );
};

export const HandSheet: React.FC = () => (
  <SheetShell title="Delapan Pose Tangan">
    <HandPoseSheet width={1008} />
  </SheetShell>
);

export const ScarSheet: React.FC = () => (
  <SheetShell title="Luka Ruang Lokal Kepala">
    <ScarTurnSheet width={1008} />
  </SheetShell>
);
