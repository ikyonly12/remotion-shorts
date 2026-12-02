import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import mixAudio from "./audio/mix.wav";
import { BREAKDOWN_AUDIT } from "./breakdown";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createKentonganWorld, waitForKentonganAssets } from "./world";

export const KENTONGAN_RONDA_FRAMES = TOTAL_FRAMES;

export const KentonganSalahKodeRonda: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createKentonganWorld}
    waitForAssets={waitForKentonganAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    resolveShotProfile={(shotId) => BREAKDOWN_AUDIT.synthesizedMoods[shotId]?.profile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
  />
);
