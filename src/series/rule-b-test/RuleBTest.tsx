// TEMPORARY verification composition for Rule B (lesson L037) — NOT a
// shipped episode. DELETE after cloud-stills verification.
import React from "react";
import { DofStop } from "../../core/camera";
import { ShortComposition } from "../../core/ShortComposition";
import { SHOTS, TOTAL_FRAMES } from "./story";
import { createRuleBTestWorld, waitRuleBTestAssets } from "./world";

export const RULE_B_TEST_FRAMES = TOTAL_FRAMES;

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.6, focus: () => [0.5, 1.8, -22] },
  { f: 40, cInf: 3.6, focus: () => [0, 1.6, 8] },
  { f: 80, cInf: 3.6, focus: () => [0, 1.5, 2] },
];

export const RuleBTest: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createRuleBTestWorld}
    waitForAssets={waitRuleBTestAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    transitionRule="rule-b"
  />
);
