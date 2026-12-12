import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createMesinJahitkuBukanWarisanWorld, waitMesinJahitkuBukanWarisanAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav hybrid_mix -14.2 LUFS. Nol overlay teks: NO_TEXT_0_3S
// f0-90, celah kontribusi hanya via VOICE.
export const MESIN_JAHITKU_BUKAN_WARISAN_FRAMES = TOTAL_FRAMES;

function resolveShotProfile(): PbrQualityProfile | undefined {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "golden", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.65,
    fog: { ...prof.fog, density: 0.004, color: "#d8c4a8" },
    sun: { ...prof.sun, color: "#ffb878", intensity: 1.6 },
    hemi: { ...prof.hemi, skyColor: "#a8b4d4", groundColor: "#8a6a4a", intensity: 0.6 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffb878" },
  };
}

// NO_TEXT_0_3S: subtitle nol detik 0-3; lip-sync world tetap WORDS mentah.
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);

export const MesinJahitkuBukanWarisan: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createMesinJahitkuBukanWarisanWorld}
    waitForAssets={waitMesinJahitkuBukanWarisanAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveShotProfile}
    subtitleStyle="editorial"
    words={WORDS_SUB}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="golden_warm"
  />
);
