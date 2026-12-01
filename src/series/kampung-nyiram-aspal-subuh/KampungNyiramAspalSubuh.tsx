import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import mixAudio from "./audio/mix.wav";
import { BREAKDOWN_AUDIT } from "./breakdown";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createKampungAspalWorld, waitForKampungAspalAssets } from "./world";

export const KAMPUNG_ASPAL_FRAMES = TOTAL_FRAMES;

export const KampungNyiramAspalSubuh: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createKampungAspalWorld}
    waitForAssets={waitForKampungAspalAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.12}
    pbrProfile="night_rain"
    resolveShotProfile={(shotId) => BREAKDOWN_AUDIT.synthesizedMoods[shotId]?.profile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
  />
);
