import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createTawaranYangMenghinaWorld, waitTawaranYangMenghinaAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// Season C Ep3 "Tawaran yang Menghina" — Warung, Hari 1 sore.
// audio/mix.wav = voice (words.json RIIL, 64,68 dtk) + CC0 SFX/ambience,
// mastered to -14.20 LUFS (LRA 4.56, TP -2.15 dBTP) by
// scripts/audio_core/hybrid_mix.py (Fase 2 integrasi 2026-12-11;
// retime 1997f = 66,57 dtk).
// TIDAK ADA overlay teks di episode ini: [NO_TEXT_0_3S] (f0–90 nol
// tulisan) + CTA hanya via VOICE (L17 Adi) — tidak ada RamadanOpener /
// HookTag / CtaTag seperti arc Ramadan.
export const TAWARAN_YANG_MENGHINA_FRAMES = TOTAL_FRAMES;

function resolveTawaranYangMenghinaShotProfile(): PbrQualityProfile | undefined {
  // SATU mood sore golden hour untuk semua 27 shot (tanpa timeJump) —
  // matches the profileOverride in world.ts exactly (env 0.6, fog
  // 0.004, sun #ffb84a 1.6, hemi #8a7ab8/#8a7a5a 0.55, god rays 0.7 —
  // matahari barat rendah dari atas, sunAz 270, sunEl 28).
  const prof = synthesizeMoodRecipe({
    timeOfDay: "golden",
    weather: "clear",
    tone: "warm",
    hasWarmSource: true,
  }).profile;
  return {
    ...prof,
    envIntensity: 0.6,
    fog: { ...prof.fog, density: 0.004, color: "#b8a8c8" },
    sun: { ...prof.sun, color: "#ffb84a", intensity: 1.6 },
    hemi: { ...prof.hemi, skyColor: "#8a7ab8", groundColor: "#8a7a5a", intensity: 0.55 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffb84a" },
  };
}

export const TawaranYangMenghina: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createTawaranYangMenghinaWorld}
    waitForAssets={waitTawaranYangMenghinaAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveTawaranYangMenghinaShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="golden_warm"
  />
);
