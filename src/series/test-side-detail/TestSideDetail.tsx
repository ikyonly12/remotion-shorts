// TEMPORARY verification composition for L034 (`sideDetail` opt-in) — NOT a
// shipped episode. DELETE after cloud-stills verification.
import React from "react";
import { DofStop, ShotSpec } from "../../core/camera";
import { ShortComposition } from "../../core/ShortComposition";
import { createTestSideDetailWorld, waitTestSideDetailAssets } from "./world";

export const TEST_SIDE_DETAIL_FRAMES = 90;

const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 45, light: "golden" },
  { id: 2, a: 45, b: 90, light: "golden" },
];

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.6, focus: () => [5.5, 1.9, -8.0] },
  { f: 45, cInf: 3.6, focus: () => [0.5, 1.8, -22] },
];

export const TestSideDetail: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createTestSideDetailWorld}
    waitForAssets={waitTestSideDetailAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
  />
);
