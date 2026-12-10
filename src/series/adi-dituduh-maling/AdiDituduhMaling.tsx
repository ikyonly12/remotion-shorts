import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createAdiDituduhMalingWorld, waitAdiDituduhMalingAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav — INTEGRASI 2026-12-11 (MUS): hybrid_mix.py, -14.20 LUFS,
// LRA 4.81, TP -1.74 dBTP, 72.03 dtk (voice + investigative_pulse + SFX CC0).
// TIDAK ADA overlay teks di episode ini: [NO_TEXT_0_3S] (f0–90 nol
// tulisan) + CTA hanya via VOICE (L16 Adi) — tidak ada RamadanOpener /
// HookTag / CtaTag seperti arc Ramadan.
export const ADI_DITUDUH_MALING_FRAMES = TOTAL_FRAMES;

function resolveAdiDituduhMalingShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const prof = synthesizeMoodRecipe({
    timeOfDay: "morning",
    weather: "clear",
    tone: "warm",
    hasWarmSource: true,
  }).profile;
  // SIANG (semua shot): matches the profileOverride in world.ts exactly
  // (env 0.7, fog 0.004, sun #ffe8b8 1.5, hemi #9ab0d0/#8a7a5a 0.65,
  // god rays 0.7 — matahari tinggi dari atas).
  void shot;
  return {
    ...prof,
    envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.004, color: "#c8c8b8" },
    sun: { ...prof.sun, color: "#ffe8b8", intensity: 1.5 },
    hemi: { ...prof.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffe8b8" },
  };
}

export const AdiDituduhMaling: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createAdiDituduhMalingWorld}
    waitForAssets={waitAdiDituduhMalingAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveAdiDituduhMalingShotProfile}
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
