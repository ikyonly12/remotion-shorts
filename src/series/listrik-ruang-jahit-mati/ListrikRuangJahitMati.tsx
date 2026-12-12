import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createListrikRuangJahitMatiWorld, waitListrikRuangJahitMatiAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav hybrid_mix -14.2 LUFS. Nol overlay teks f0-90,
// celah via VOICE. Malam hujan sodium jendela + lampu HP grip.
export const LISTRIK_RUANG_JAHIT_MATI_FRAMES = TOTAL_FRAMES;
const WORDS_SUB = WORDS.filter((w) => w.s >= 3); // nol tulisan 0-3 dtk

function resolveShotProfile(): PbrQualityProfile {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "night", weather: "rain", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.3,
    fog: { ...prof.fog, density: 0.004, color: "#1a202e" },
    sun: { ...prof.sun, color: "#ff9a3c", intensity: 0.5 },
    hemi: { ...prof.hemi, skyColor: "#3a4a6a", groundColor: "#4a3a2c", intensity: 0.5 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ff9a3c" },
  };
}

export const ListrikRuangJahitMati: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createListrikRuangJahitMatiWorld}
    waitForAssets={waitListrikRuangJahitMatiAssets}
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
    look="sodium_vapor_night"
  />
);
