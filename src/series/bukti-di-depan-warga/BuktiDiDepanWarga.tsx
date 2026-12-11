import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createBuktiDiDepanWargaWorld, waitBuktiDiDepanWargaAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// Audio: audio/mix.wav 77,67 dtk = TOTAL 2330f (hybrid_mix.py,
// LUFS -14,20, LRA 4,85, TP -2,12; audit+fix 2026-12-11). Voice
// take 1 TIDAK di-revoice: audio/voice.wav = voice RIIL 71,57 dtk +
// hening 2,0 dtk disisipkan di 37,0 (S15) + pad freeze.
// [NO_TEXT_0_3S] subtitle DITEKAN f0-90: kata s<3 dibuang (L1 awal).
// RETIME SUBTITLE: words.json mentah, kata s>=37 digeser +2,0 dtk
// mengikuti hening S15 (lip shift sama di world.ts). CTA hanya via
// VOICE (L4/L8/L17) — tidak ada overlay teks/RamadanOpener.
const WORDS_SUB = WORDS.filter((w) => w.s >= 3).map((w) =>
  w.s >= 37 ? { ...w, s: w.s + 2, e: w.e + 2 } : w,
);
export const BUKTI_DI_DEPAN_WARGA_FRAMES = TOTAL_FRAMES;

function resolveBuktiDiDepanWargaShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const prof = synthesizeMoodRecipe({
    timeOfDay: "night",
    weather: "clear",
    tone: "warm",
    hasWarmSource: true,
  }).profile;
  // MALAM (semua shot): matches the profileOverride in world.ts exactly
  // (env 0.35, fog 0.008 #0e0c14, sun #8aa0c8 0.25, hemi #2a3a66 /
  // #1a140e 0.35, stars 0.6, sunGlowCol #8aa0c8 — bulan di ATAS,
  // god rays 0 — sodium satu-satunya cahaya hidup).
  void shot;
  return {
    ...prof,
    envIntensity: 0.35,
    fog: { ...prof.fog, density: 0.008, color: "#0e0c14" },
    sun: { ...prof.sun, color: "#8aa0c8", intensity: 0.25 },
    hemi: { ...prof.hemi, skyColor: "#2a3a66", groundColor: "#1a140e", intensity: 0.35 },
    scatter: { ...prof.scatter, stars: 0.6, sunGlowCol: "#8aa0c8" },
  };
}

export const BuktiDiDepanWarga: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createBuktiDiDepanWargaWorld}
    waitForAssets={waitBuktiDiDepanWargaAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveBuktiDiDepanWargaShotProfile}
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
