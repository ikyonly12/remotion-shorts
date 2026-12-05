// L124 site-lab scratch composition (NOT an episode): 8 shots × 30 frames = 240 frames.
// Per place (4): odd shot = street level, even shot = elevated overview. Stills at frames 15,45 | 75,105 | 135,165 | 195,225.
import { ShortComposition } from "../../core/ShortComposition";
import { createSiteLabWorld, waitSiteLabAssets, LAB_SITES } from "./world";

const SHOTS = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, a: i * 30, b: (i + 1) * 30, light: "day" as const, sunAz: 18, sunEl: 15 }));

const DOF_STOPS = SHOTS.map((s) => ({
  f: s.a,
  cInf: 2.0,
  focus: () => [0, 1.4, LAB_SITES[(s.id - 1) >> 1].oz + (s.id % 2 === 1 ? 4 : 0)] as [number, number, number],
}));

export const ScratchSiteLab: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createSiteLabWorld}
    waitForAssets={waitSiteLabAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.04}
    pbrProfile="midday_clear"
    bgColor="#8ea6bf"
    watermark="SITELAB-SCRATCH"
  />
);
