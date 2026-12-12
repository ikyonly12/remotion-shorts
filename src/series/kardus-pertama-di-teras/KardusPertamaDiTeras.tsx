import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createKardusPertamaWorld, waitKardusPertamaAssets } from "./world";
import mixAudio from "./audio/mix.wav";

const WORDS_SUB = WORDS.filter((w) => w.s >= 3);
// Nol overlay teks: hook 0-3 dtk gambar+suara, celah via voice.
export const KARDUS_PERTAMA_DI_TERAS_FRAMES = TOTAL_FRAMES;

function resolveShotProfile(): PbrQualityProfile {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "golden", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.65,
    fog: { ...prof.fog, density: 0.0035, color: "#e8d8b8" },
    sun: { ...prof.sun, color: "#ffcf98", intensity: 1.6 },
    hemi: { ...prof.hemi, skyColor: "#b8c4d8", groundColor: "#8a7a5a", intensity: 0.6 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffcf98" },
  };
}

export const KardusPertamaDiTeras: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createKardusPertamaWorld}
    waitForAssets={waitKardusPertamaAssets}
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
    look="golden_warm"
  />
);
