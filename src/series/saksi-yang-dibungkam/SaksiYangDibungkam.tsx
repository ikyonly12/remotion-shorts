import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createSaksiYangDibungkamWorld, waitSaksiYangDibungkamAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// Season C Ep4 "Saksi yang Dibungkam" — Gang depan rumah saksi, Hari 2 pagi.
// NO on-screen text tags in this episode: the hook (S1, f0-90) is NOL
// tulisan by BIBLE tuning v5, and the CTA (L14) is voice-only. No
// "KAMPUNG RAMADHAN" opener either — that ident belongs to the Ramadan
// arc, not season C. Audio mix (voice restitched 72,00 dtk + SFX, -14,2
// LUFS) = audio/mix.wav (Fase 2 integrasi 2026-12-11; hybrid_mix.py,
// LUFS -14,20, LRA 4,53, TP -2,37).
export const SAKSI_YANG_DIBUNGKAM_FRAMES = TOTAL_FRAMES;

function resolveSaksiYangDibungkamShotProfile(): PbrQualityProfile | undefined {
  // ONE golden-morning profile for all 28 shots (no timeJump) — matches
  // the profileOverride in world.ts exactly (pagi golden: env 0.42,
  // fog 0.004, sun #ffcf9a 2.8, hemi #c8b898/#4a3a2a 0.5).
  const prof = synthesizeMoodRecipe({
    timeOfDay: "golden",
    weather: "clear",
    tone: "warm",
    indoor: false,
  }).profile;
  return {
    ...prof,
    envIntensity: 0.42,
    fog: { ...prof.fog, density: 0.004, color: "#8a7a6a" },
    sun: { ...prof.sun, color: "#ffcf9a", intensity: 2.8 },
    hemi: { ...prof.hemi, skyColor: "#c8b898", groundColor: "#4a3a2a", intensity: 0.5 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffcf9a" },
  };
}

export const SaksiYangDibungkam: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createSaksiYangDibungkamWorld}
    waitForAssets={waitSaksiYangDibungkamAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveSaksiYangDibungkamShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="fresh_green_daylight"
  />
);
