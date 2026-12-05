import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { CALLOUTS, DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createHihuAlarmWorld, resolveHihuShotProfile, waitHihuAlarmAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 55.66 s) + CC0 SFX/ambience/music
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const HIHU_ALARM_PALSU_FRAMES = TOTAL_FRAMES;

export const HihuStandarAlarmPalsu: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createHihuAlarmWorld}
    waitForAssets={waitHihuAlarmAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    resolveShotProfile={resolveHihuShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    callouts={CALLOUTS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="fresh_green_daylight"
  />
);
