import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createTeleponBibiWorld, waitTeleponBibiAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// Nol overlay teks: hook 0-3 dtk gambar+suara, celah via voice.
// Malam lampu kamar dari atas, lighting_intent front semua shot.
export const TELEPON_BIBI_MALAM_ITU_FRAMES = TOTAL_FRAMES;
const WORDS_SUB = WORDS.filter((w) => w.s >= 3); // nol tulisan 0-3 dtk; lip-sync WORDS mentah di world

function resolveShotProfile(): PbrQualityProfile {
  const prof = synthesizeMoodRecipe({
    timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true,
  }).profile;
  return {
    ...prof, envIntensity: 0.3,
    fog: { ...prof.fog, density: 0.004, color: "#1c2436" },
    sun: { ...prof.sun, color: "#8aa8d8", intensity: 0.35 },
    hemi: { ...prof.hemi, skyColor: "#3a4a6a", groundColor: "#4a3a2c", intensity: 0.45 },
    scatter: { ...prof.scatter, stars: 1, sunGlowCol: "#8aa8d8" },
  };
}

export const TeleponBibiMalamItu: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createTeleponBibiWorld}
    waitForAssets={waitTeleponBibiAssets}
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
