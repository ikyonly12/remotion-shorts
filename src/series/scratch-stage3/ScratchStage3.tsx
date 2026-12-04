// Stage 3 scratch composition (NOT an episode): three shots, 180 frames.
// Shot 1 — street A (bend): warung on the lot, road turning right.
// Shot 2 — street B (plaza): widened road + sitting pad.
// Shot 3 — street C (dead end): turnaround square + end-cap building.
import { ShortComposition } from "../../core/ShortComposition";
import { createScratchWorld, waitScratchAssets } from "./world";

const SHOTS = [
  { id: 1, a: 0, b: 60, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 2, a: 60, b: 120, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 3, a: 120, b: 180, light: "day" as const, sunAz: 18, sunEl: 15 },
];

const DOF_STOPS = [
  { f: 0, cInf: 2.0, focus: () => [5.3, 1.6, -4] as [number, number, number] },
  { f: 60, cInf: 2.0, focus: () => [0, 1.0, -64] as [number, number, number] },
  { f: 120, cInf: 2.0, focus: () => [0, 1.2, -120] as [number, number, number] },
];

export const ScratchStage3: React.FC = () => (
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
    watermark="STAGE3-SCRATCH"
  />
);
