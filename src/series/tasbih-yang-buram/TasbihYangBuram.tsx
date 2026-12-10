import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createTasbihYangBuramWorld, waitTasbihYangBuramAssets } from "./world";

// Season C Ep2 "Tasbih yang Buram" — Kontrakan Adi, Hari 1 siang.
// NO on-screen text tags in this episode: the hook (S1, f0-92) is NOL
// tulisan by BIBLE tuning v4, and the CTA (L16) is voice-only. No
// "KAMPUNG RAMADHAN" opener either — that ident belongs to the Ramadan
// arc, not season C. Audio mix (voice + SFX, -14.2 LUFS) lands in
// Fase 2; audioSrc is omitted until then (ShortComposition renders
// silent without it).
export const TASBIH_YANG_BURAM_FRAMES = TOTAL_FRAMES;

function resolveTasbihYangBuramShotProfile(): PbrQualityProfile | undefined {
  // ONE day-interior profile for all 29 shots (no timeJump) — matches
  // the profileOverride in world.ts exactly (indoor midday: env 0.42,
  // fog 0.004, sun #ffd6a3 2.65, hemi #b89f86/#3a2e25 0.48).
  const prof = synthesizeMoodRecipe({
    timeOfDay: "midday",
    weather: "clear",
    tone: "warm",
    indoor: true,
  }).profile;
  return {
    ...prof,
    envIntensity: 0.42,
    fog: { ...prof.fog, density: 0.004, color: "#8a7a6a" },
    sun: { ...prof.sun, color: "#ffd6a3", intensity: 2.65 },
    hemi: { ...prof.hemi, skyColor: "#b89f86", groundColor: "#3a2e25", intensity: 0.48 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffd6a3" },
  };
}

export const TasbihYangBuram: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createTasbihYangBuramWorld}
    waitForAssets={waitTasbihYangBuramAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveTasbihYangBuramShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="fresh_green_daylight"
  />
);
