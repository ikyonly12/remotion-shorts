import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import mixAudio from "./audio/mix.wav";
import { BREAKDOWN_AUDIT } from "./breakdown";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createWrappedWorld, waitForWrappedAssets } from "./world";

export const WRAPPED_RT05_FRAMES = TOTAL_FRAMES;

export const WrappedAkunPatunganRt05: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createWrappedWorld}
    waitForAssets={waitForWrappedAssets}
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
