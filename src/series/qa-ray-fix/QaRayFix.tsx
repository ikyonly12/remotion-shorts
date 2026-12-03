// TEMPORARY verification composition for L037/L038 (god-ray world anchor +
// shimmer, volumetric-cone feather) — NOT a shipped episode. DELETE after
// cloud-stills verification.
import React from "react";
import { DofStop, ShotSpec } from "../../core/camera";
import { ShortComposition } from "../../core/ShortComposition";
import { createQaRayFixWorld, waitQaRayFixAssets } from "./world";

export const QA_RAY_FIX_FRAMES = 120;

const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 60, light: "golden" },
  { id: 2, a: 60, b: 120, light: "golden" },
];

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.6, focus: () => [-6.2, 2.0, -8.0] },
  { f: 60, cInf: 3.6, focus: () => [-6.2, 2.0, -8.0] },
];

export const QaRayFix: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createQaRayFixWorld}
    waitForAssets={waitQaRayFixAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
  />
);
