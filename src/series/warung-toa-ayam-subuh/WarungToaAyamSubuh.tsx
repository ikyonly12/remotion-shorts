import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import mixAudio from "./audio/mix.wav";
import { BREAKDOWN_AUDIT } from "./breakdown";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createWarungToaWorld, waitForWarungToaAssets } from "./world";

export const WARUNG_TOA_FRAMES = TOTAL_FRAMES;

export const WarungToaAyamSubuh: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createWarungToaWorld}
    waitForAssets={waitForWarungToaAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.08}
    pbrProfile="golden_hour"
    resolveShotProfile={(shotId) => BREAKDOWN_AUDIT.synthesizedMoods[shotId]?.profile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
  />
);
