import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createSaksiKecilYangBicaraWorld, waitSaksiKecilYangBicaraAssets } from "./world";

import mixAudio from "./audio/mix.wav";

// audioSrc DIPASANG audit fix 2026-12-11: mix.wav -14,20 LUFS / LRA 4,73 /
// TP -1,96 dBTP, 78,17 dtk (hybrid_mix.py, plan audio/audio_plan.json,
// seed 1049, investigative_pulse). TOTAL 2345f retime RIIL.
// TIDAK ADA overlay teks di episode ini: [NO_TEXT_0_3S] (f0–90 nol
// tulisan) + CTA hanya via VOICE (L5 pilihan moral Adi, L13 arahan
// pandang narator, L19 prediksi sidang) — tidak ada RamadanOpener /
// HookTag / CtaTag seperti arc Ramadan.
export const SAKSI_KECIL_YANG_BICARA_FRAMES = TOTAL_FRAMES;

// v4 NO_TEXT_0_3S (koordinator, pola Ep4/Ep6/Ep7/Ep8/Ep10): subtitle
// tidak tampil detik 0-3. WORDS mentah tetap untuk lip-sync di world.
const WORDS_SUB = WORDS.filter((w) => w.s >= 3);

function resolveSaksiKecilYangBicaraShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const prof = synthesizeMoodRecipe({
    timeOfDay: "midday",
    weather: "clear",
    tone: "warm",
    hasWarmSource: true,
  }).profile;
  // SIANG (semua shot): matches the profileOverride in world.ts exactly
  // (env 0.7, fog 0.004, sun #ffe8c0 1.5, hemi #9ab0d0/#8a7a5a 0.65,
  // 6 cone createLightBeam opacity 0.10 di world.ts, built-in sunRays OFF — matahari siang tenggara-atas).
  void shot;
  return {
    ...prof,
    envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.004, color: "#c8c8b8" },
    sun: { ...prof.sun, color: "#ffe8c0", intensity: 1.5 },
    hemi: { ...prof.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffe8c0" },
  };
}

export const SaksiKecilYangBicara: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createSaksiKecilYangBicaraWorld}
    waitForAssets={waitSaksiKecilYangBicaraAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveSaksiKecilYangBicaraShotProfile}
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
