import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);
import { createOrangAsingDiDapurEmakWorld, waitOrangAsingDiDapurEmakAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav hybrid_mix -14.2 LUFS. Nol overlay teks: NO_TEXT_0_3S
// f0-90, celah kontribusi hanya via VOICE. Root registrasi integrator.
export const ORANG_ASING_DI_DAPUR_EMAK_FRAMES = TOTAL_FRAMES;

function resolveShotProfile(): PbrQualityProfile | undefined {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "midday", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.75,
    fog: { ...prof.fog, density: 0.0035, color: "#cfe0c0" },
    sun: { ...prof.sun, color: "#fff0c8", intensity: 1.6 },
    hemi: { ...prof.hemi, skyColor: "#a8c8e8", groundColor: "#8a7a5a", intensity: 0.7 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff0c8" },
  };
}

export const OrangAsingDiDapurEmak: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createOrangAsingDiDapurEmakWorld}
    waitForAssets={waitOrangAsingDiDapurEmakAssets}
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
