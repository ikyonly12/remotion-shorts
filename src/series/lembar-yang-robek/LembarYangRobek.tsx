import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createLembarYangRobekWorld, waitLembarYangRobekAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// audio/mix.wav DIBUAT integrator 2026-12-11 (hybrid_mix.py): 77,10 dtk,
// -14,20 LUFS (mixer) / -14,34 LUFS (ffmpeg loudnorm), TP -2,21, LRA 6,09,
// 48 kHz stereo. audioSrc dipasang (preseden Ep1/Ep6). CATATAN: voice.wav
// mengandung cacat — L17 CTA (69,82-72,11) + tengah L16 ('Adi. Bu Ratna',
// 66,35-67,21) nyaris sunyi (RMS ~0,01 vs normal 0,33; 'Bu' 66,81-66,89 =
// nol digital) — domain voice engineer, DILAPORKAN ke koordinator, mix
// memakai voice.wav apa adanya (tidak di-override/di-re-voice di sini).
// [NO_TEXT_0_3S] — subtitle DITEKAN f0–90: ShortComposition TIDAK
// membaca deklarasi NO_TEXT_0_3S di story.ts (tidak ada prop
// penekannya), jadi komposisi ini memfilter WORDS yang diteruskan ke
// Subtitles: kata dengan s <= 3,0 dtk dibuang (seluruh L1 "Pelan, Di.
// Jangan nyalain lampu lain." s 0,10–2,79; kata pertama yang lolos =
// "Hari" L2 s 3,27). Lip-sync TIDAK terpengaruh — world.ts memakai
// WORDS mentah dari story.ts, bukan prop ini. Pre-viz pv_45 pertama
// membuktikan subtitle L1 TAMPIL di f45 sebelum filter ini dipasang.
// Watermark "@cerita.kampung" tetap tampil (channel chrome, seperti
// semua episode — bukan overlay teks yang dimaksud aturan ini).
const WORDS_SUB = WORDS.filter((w) => w.s > 3.0);
// TIDAK ADA overlay teks di episode ini: [NO_TEXT_0_3S] (f0–90 nol
// tulisan) + CTA hanya via VOICE (L14 Adi, L18 Adi) — tidak ada
// RamadanOpener / HookTag / CtaTag seperti arc Ramadan.
export const LEMBAR_YANG_ROBEK_FRAMES = TOTAL_FRAMES;

function resolveLembarYangRobekShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const prof = synthesizeMoodRecipe({
    timeOfDay: "night",
    weather: "clear",
    tone: "warm",
    hasWarmSource: true,
  }).profile;
  // SUBUH GELAP (semua shot): matches the profileOverride in world.ts
  // exactly (env 0.35, fog 0.008 #0e0c14, sun #7a90c8 0.3, hemi
  // #2a3a66 / #1a140e 0.35, stars 0.4, sunGlowCol #7a90c8 — subuh di
  // ATAS timur, god rays 0 — sodium satu-satunya cahaya hidup).
  void shot;
  return {
    ...prof,
    envIntensity: 0.35,
    fog: { ...prof.fog, density: 0.008, color: "#0e0c14" },
    sun: { ...prof.sun, color: "#7a90c8", intensity: 0.3 },
    hemi: { ...prof.hemi, skyColor: "#2a3a66", groundColor: "#1a140e", intensity: 0.35 },
    scatter: { ...prof.scatter, stars: 0.4, sunGlowCol: "#7a90c8" },
  };
}

export const LembarYangRobek: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createLembarYangRobekWorld}
    waitForAssets={waitLembarYangRobekAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.05}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveLembarYangRobekShotProfile}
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
