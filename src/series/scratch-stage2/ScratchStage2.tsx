// Stage 2 scratch composition (NOT an episode): two shots, 120 frames.
// Shot 1 — street C, dry warung frontage, staging on the terrace.
// Shot 2 — street C, gutter visible on the LEFT (far side), dry road
// between it and the warung lot.
import { ShortComposition } from "../../core/ShortComposition";
import { createScratchWorld, waitScratchAssets } from "./world";

const SHOTS = [
  { id: 1, a: 0, b: 60, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 2, a: 60, b: 120, light: "day" as const, sunAz: 18, sunEl: 15 },
];

const DOF_STOPS = [
  { f: 0, cInf: 2.0, focus: () => [5.3, 1.6, -4] as [number, number, number] },
  { f: 60, cInf: 2.0, focus: () => [3.5, 1.2, -4] as [number, number, number] },
];

export const ScratchStage2: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createScratchWorld}
    waitForAssets={waitScratchAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.04}
    pbrProfile="midday_clear"
    bgColor="#8ea6bf"
    watermark="STAGE2-SCRATCH"
  />
);
