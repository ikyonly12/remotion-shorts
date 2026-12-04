// Stage 5 scratch composition (NOT an episode): five shots, 150 frames.
// Shot 1 — coastal wide: sea + pier + stilt houses across the plank street.
// Shot 2 — pier close-up: deck + moored boats on the sea.
// Shot 3 — kota alley: down the narrow 3.2 m gang, two-storey ruko rows.
// Shot 4 — market row: three stall canopies (S9c location proof).
// Shot 5 — macro close-up: the jamu glass on the lot table (S10a done right).
import { ShortComposition } from "../../core/ShortComposition";
import { createScratchWorld, waitScratchAssets } from "./world";

const SHOTS = [
  { id: 1, a: 0, b: 30, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 2, a: 30, b: 60, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 3, a: 60, b: 90, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 4, a: 90, b: 120, light: "day" as const, sunAz: 18, sunEl: 15 },
  { id: 5, a: 120, b: 150, light: "day" as const, sunAz: 18, sunEl: 15 },
];

const DOF_STOPS = [
  { f: 0, cInf: 2.0, focus: () => [-16, 0.3, -2] as [number, number, number] },
  { f: 30, cInf: 2.0, focus: () => [-20, 0.1, 11] as [number, number, number] },
  { f: 60, cInf: 2.0, focus: () => [0, 2.2, -82] as [number, number, number] },
  { f: 90, cInf: 2.0, focus: () => [0, 1.2, -140] as [number, number, number] },
  { f: 120, cInf: 2.0, focus: () => [4.2, 0.8, -2.2] as [number, number, number] },
];

export const ScratchStage5: React.FC = () => (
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
    watermark="STAGE5-SCRATCH"
  />
);
