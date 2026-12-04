// Stage 1 scratch composition (NOT an episode): two shots, 120 frames.
// Shot 1 — street A, no gutter: the warung frontage must be dry ground.
// Shot 2 — street B, gutter opted in: the gutter must be visible on the
// LEFT side of the road, far from the right-side hero lot.
import { ShortComposition } from "../../core/ShortComposition";
import { createScratchWorld, waitScratchAssets } from "./world";

const SHOTS = [
  { id: 1, a: 0, b: 60, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 2, a: 60, b: 120, light: "day" as const, sunAz: 18, sunEl: 15 },
];

const DOF_STOPS = [
  { f: 0, cInf: 3.8, focus: () => [5.0, 1.3, -4] as [number, number, number] },
  { f: 60, cInf: 3.8, focus: () => [5.0, 1.3, -74] as [number, number, number] },
];

export const ScratchStage1: React.FC = () => (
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
    watermark="STAGE1-SCRATCH"
  />
);
