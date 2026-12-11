import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createLampuPosRondaWorld, waitLampuPosRondaAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav — INTEGRASI 2026-12-11 (MUS): hybrid_mix.py, -14,20 LUFS,
// LRA 4,23, TP -2,14, 70,47 dtk (audio_plan.json seed 689,
// investigative_pulse; bed jangkrik + katak malam; kentongan titir S9 +
// langkah prosedural; kenong L1/L12/L15; angklung button L16).
// TIDAK ADA overlay teks di episode ini: [NO_TEXT_0_3S] (f0–90 nol
// tulisan) + CTA hanya via VOICE (L16 Adi) — tidak ada RamadanOpener /
// HookTag / CtaTag seperti arc Ramadan.
// [NO_TEXT_0_3S] — subtitle DITEKAN f0–90 (audit+fix 2026-12-11, pola
// Ep4/Ep7): ShortComposition TIDAK membaca deklarasi NO_TEXT_0_3S di
// story.ts, jadi WORDS yang diteruskan ke Subtitles difilter s >= 3,0
// dtk (seluruh L1 "Maaf, Di. Saya nggak bisa bantu lagi." s 0,06–2,80
// dibuang; kata pertama yang lolos = "Hari" L2 s 3,30). Lip-sync TIDAK
// terpengaruh — world.ts memakai WORDS mentah dari story.ts.
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);
export const LAMPU_POS_RONDA_FRAMES = TOTAL_FRAMES;

function resolveLampuPosRondaShotProfile(shotId: number): PbrQualityProfile | undefined {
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

export const LampuPosRonda: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createLampuPosRondaWorld}
    waitForAssets={waitLampuPosRondaAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveLampuPosRondaShotProfile}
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
