import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createAmplopDiMejaTerasWorld, waitAmplopDiMejaTerasAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav hybrid_mix -14.2 LUFS. Nol overlay teks: NO_TEXT_0_3S
// f0-90, celah kontribusi hanya via VOICE.
export const AMPLOP_DI_MEJA_TERAS_FRAMES = TOTAL_FRAMES;

function resolveShotProfile(): PbrQualityProfile | undefined {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "morning", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.004, color: "#c8c8b8" },
    sun: { ...prof.sun, color: "#ffe8b8", intensity: 1.5 },
    hemi: { ...prof.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffe8b8" },
  };
}

// NO_TEXT_0_3S: subtitle nol detik 0-3; lip-sync world tetap WORDS mentah.
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);

export const AmplopDiMejaTeras: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createAmplopDiMejaTerasWorld}
    waitForAssets={waitAmplopDiMejaTerasAssets}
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
