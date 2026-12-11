import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createBuktiYangDirobekWorld, waitBuktiYangDirobekAssets } from "./world";

import mixAudio from "./audio/mix.wav";

// audioSrc DIPASANG integrasi 2026-12-11: mix.wav -14,20 LUFS / LRA 6,38 /
// TP -2,02 dBTP, 73,00 dtk (hybrid_mix.py, plan audio/audio_plan.json,
// seed 937, investigative_pulse).
// TIDAK ADA overlay teks di episode ini: [NO_TEXT_0_3S] (f0–90 nol
// tulisan) + CTA hanya via VOICE (L3 recall narator, L12 tantangan
// Bu Ratna, L16 pertanyaan moral Adi) — tidak ada RamadanOpener /
// HookTag / CtaTag seperti arc Ramadan.
export const BUKTI_YANG_DIROBEK_FRAMES = TOTAL_FRAMES;

// [NO_TEXT_0_3S] fix v6 audit 2026-12-11 (preseden Ep4): core
// Subtitles tidak punya penekan f0-90, jadi WORDS yang diteruskan
// ke komposisi difilter s >= 3 dtk — subtitle pertama tampil
// >= 3,0 dtk. WORDS utuh di story.ts TIDAK diubah (lip sync
// world.ts tetap memakai timing riil dari 0,03 dtk).
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);

function resolveBuktiYangDirobekShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const prof = synthesizeMoodRecipe({
    timeOfDay: "morning",
    weather: "clear",
    tone: "warm",
    hasWarmSource: true,
  }).profile;
  // PAGI (semua shot): matches the profileOverride in world.ts exactly
  // (env 0.7, fog 0.004, sun #ffe0a8 1.5, hemi #9ab0d0/#8a7a5a 0.65,
  // god ray cone eksplisit — matahari pagi dari timur-atas).
  void shot;
  return {
    ...prof,
    envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.004, color: "#c8c8b8" },
    sun: { ...prof.sun, color: "#ffe0a8", intensity: 1.5 },
    hemi: { ...prof.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffe0a8" },
  };
}

export const BuktiYangDirobek: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createBuktiYangDirobekWorld}
    waitForAssets={waitBuktiYangDirobekAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveBuktiYangDirobekShotProfile}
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
