// R6 proof scenes: 3 still fase tersulit (F4 indah, F6 mencekam,
// F7 fajar palsu) untuk dinilai sebelum world penuh — look bible §5. — coordinator renders these stills via
// cloud (GitHub Actions). Three light proofs: siang backlight, senja,
// malam obor. Character is a PLACEHOLDER card (worker KARAKTER replaces
// it); the point under test is shadow direction/length, rim, practical
// pools and celestial-disc position, all derived from rig data.
//
// Debug overlay (default on): yellow arrow = EXPECTED shadow of the
// placeholder figure, computed from the rig (base -> shadow tip
// projected to screen). Coordinator measures the rendered shadow angle
// against this arrow; gate is |diff| <= 15 degrees. Set debug={false}
// for a clean still.
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  celestialScreenPos,
  expectedShadowScreenAngleDeg,
  projectToScreen,
  rigForShot,
  shadowLength,
  shadowTip,
  type ShotLightRig,
  type Vec3,
} from "./light-rig";
import { groundHeightAt, type LocationId } from "./terrain";
import { LocationSet, PlaceholderCharacterCard } from "./World";

export interface ProofSceneSpec {
  id: "indah-f4" | "mencekam-f6" | "fajar-palsu-f7";
  title: string;
  shotId: string;
  locationId: LocationId;
  figurePos: Vec3;
  figureYawDeg: number;
  shadowExtent: number;
}

export const PROOF_SCENES: readonly ProofSceneSpec[] = [
  {
    id: "indah-f4",
    title: "F4 indah: cakram di antara profil (basis 4B)",
    shotId: "4B",
    locationId: "pertemuan-mata-air",
    figurePos: [0, 0, 0],
    figureYawDeg: 18,
    shadowExtent: 14,
  },
  {
    id: "mencekam-f6",
    title: "F6 mencekam: bulan + dua obor (basis 6A)",
    shotId: "6A",
    locationId: "pembangunan-malam",
    figurePos: [-0.6, 0, 0.4],
    figureYawDeg: 24,
    shadowExtent: 24,
  },
  {
    id: "fajar-palsu-f7",
    title: "F7 fajar palsu: tanpa cakram, boeh rarang sumber (basis 7B)",
    shotId: "7B",
    locationId: "bukit-kain-merah",
    figurePos: [0, 0, 0],
    figureYawDeg: -30,
    shadowExtent: 44,
  },
];

export interface ProofExpectation {
  sceneId: string;
  expectedShadowAngleDeg: number;
  expectedShadowLengthM: number;
  celestialPx: { x: number; y: number } | null;
  note: string;
}

export const proofExpectation = (spec: ProofSceneSpec): ProofExpectation => {
  const rig = rigForShot(spec.shotId);
  const base: Vec3 = [
    spec.figurePos[0],
    groundHeightAt(spec.figurePos[0], spec.figurePos[2], spec.locationId),
    spec.figurePos[2],
  ];
  const cel = rig.celestialVisible ? celestialScreenPos(rig) : null;
  return {
    sceneId: spec.id,
    expectedShadowAngleDeg: expectedShadowScreenAngleDeg(rig, base),
    expectedShadowLengthM: shadowLength(rig.key, 1.72),
    celestialPx: cel ? { x: cel.x, y: cel.y } : null,
    note:
      spec.id === "mencekam-f6"
        ? "Bayangan utama malam = radial dari obor terdekat, bukan key bulan; panah kuning = bayangan bulan (lemah). Ukur bayangan obor: arah menjauhi posisi obor di layar."
        : "Ukur sudut bayangan jatuh tokoh di still vs panah kuning; selisih <=15 derajat.",
  };
};

const CameraRig: React.FC<{ rig: ShotLightRig }> = ({ rig }) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    const c = rig.assumedCamera;
    camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
    camera.lookAt(c.lookAt[0], c.lookAt[1], c.lookAt[2]);
    if ("fov" in camera) {
      (camera as { fov: number }).fov = c.fovDeg;
      camera.updateProjectionMatrix();
    }
  }, [camera, rig]);
  return null;
};

const DebugOverlay: React.FC<{ spec: ProofSceneSpec; rig: ShotLightRig }> = ({ spec, rig }) => {
  const base: Vec3 = [
    spec.figurePos[0],
    groundHeightAt(spec.figurePos[0], spec.figurePos[2], spec.locationId),
    spec.figurePos[2],
  ];
  const a = projectToScreen(rig.assumedCamera, base);
  const b = projectToScreen(rig.assumedCamera, shadowTip(rig.key, base, 1.72));
  const exp = proofExpectation(spec);
  const cel = rig.celestialVisible ? celestialScreenPos(rig) : null;
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#FFD23F" strokeWidth={7} />
      <circle cx={a.x} cy={a.y} r={16} fill="none" stroke="#FFD23F" strokeWidth={6} />
      <circle cx={b.x} cy={b.y} r={13} fill="#FFD23F" />
      {cel && (
        <circle cx={cel.x} cy={cel.y} r={54} fill="none" stroke="#7FE7DC" strokeWidth={5} strokeDasharray="14 10" />
      )}
      <rect x={60} y={110} width={960} height={150} fill="rgba(8,12,16,0.72)" rx={18} />
      <text x={92} y={168} fill="#F2E8D0" fontSize={40} fontFamily="sans-serif" fontWeight="bold">
        {spec.title} — PLACEHOLDER
      </text>
      <text x={92} y={224} fill="#FFD23F" fontSize={34} fontFamily="sans-serif">
        {`bayangan diharapkan ${exp.expectedShadowAngleDeg.toFixed(1)}° · panjang ${exp.expectedShadowLengthM.toFixed(2)} m`}
      </text>
    </svg>
  );
};

export const ProofLightScene: React.FC<{
  sceneId: ProofSceneSpec["id"];
  debug?: boolean;
  frameOverride?: number;
}> = ({ sceneId, debug = true, frameOverride }) => {
  const frame = useCurrentFrame();
  const spec = PROOF_SCENES.find((s) => s.id === sceneId)!;
  const rig = rigForShot(spec.shotId);
  const f = frameOverride ?? frame;
  const base: Vec3 = [
    spec.figurePos[0],
    groundHeightAt(spec.figurePos[0], spec.figurePos[2], spec.locationId),
    spec.figurePos[2],
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: rig.sky[0] }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="soft"
        gl={{ antialias: true, toneMappingExposure: 1.05 }}
        camera={{ fov: rig.assumedCamera.fovDeg, near: 0.1, far: 900 }}
      >
        <CameraRig rig={rig} />
        <LocationSet
          locationId={spec.locationId}
          rig={rig}
          frame={f}
          shadowExtent={spec.shadowExtent}
        />
        <PlaceholderCharacterCard position={base} yawDeg={spec.figureYawDeg} />
      </ThreeCanvas>
      {debug && <DebugOverlay spec={spec} rig={rig} />}
    </AbsoluteFill>
  );
};

export const ProofIndahF4: React.FC = () => <ProofLightScene sceneId="indah-f4" />;
export const ProofMencekamF6: React.FC = () => <ProofLightScene sceneId="mencekam-f6" />;
export const ProofFajarPalsuF7: React.FC = () => <ProofLightScene sceneId="fajar-palsu-f7" />;
