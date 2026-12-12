import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createCapJempolYangDitolakWorld, waitCapJempolYangDitolakAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav hybrid_mix -14.2 LUFS. Nol overlay teks: NO_TEXT_0_3S
// f0-90, celah kontribusi hanya via VOICE.
export const CAP_JEMPOL_YANG_DITOLAK_FRAMES = TOTAL_FRAMES;
const WORDS_SUB = WORDS.filter((w) => w.s >= 3); // nol tulisan 0-3 dtk

function resolveShotProfile(): PbrQualityProfile | undefined {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "morning", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.004, color: "#c8d0b8" },
    sun: { ...prof.sun, color: "#ffe4ae", intensity: 1.45 },
    hemi: { ...prof.hemi, skyColor: "#9ab8d4", groundColor: "#8a7a5a", intensity: 0.65 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffe4ae" },
  };
}

export const CapJempolYangDitolak: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createCapJempolYangDitolakWorld}
    waitForAssets={waitCapJempolYangDitolakAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveShotProfile}
    subtitleStyle="editorial"
    words={WORDS_SUB}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="fresh_green_daylight"
  />
);
