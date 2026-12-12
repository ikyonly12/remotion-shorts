import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createMeteranWorld, waitMeteranAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// Mix 74,40 dtk -14,20 LUFS. Nol overlay teks: NO_TEXT_0_3S,
// celah kontribusi via voice saja.
export const METERAN_DI_KAMAR_EMAK_FRAMES = TOTAL_FRAMES;

function resolveShotProfile(): PbrQualityProfile {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "morning", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof,
    envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.003, color: "#e8dcc0" },
    sun: { ...prof.sun, color: "#ffe0b0", intensity: 1.55 },
    hemi: { ...prof.hemi, skyColor: "#b8c8dc", groundColor: "#8a7a5a", intensity: 0.65 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffe0b0" },
  };
}

// NO_TEXT_0_3S: subtitle nol detik 0-3; lip-sync world tetap WORDS mentah.
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);

export const MeteranDiKamarEmak: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createMeteranWorld}
    waitForAssets={waitMeteranAssets}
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
