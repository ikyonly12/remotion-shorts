import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createPakRtCariRitualRajabWorld, waitPakRtCariRitualRajabAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 64.57 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const PAK_RT_CARI_RITUAL_RAJAB_FRAMES = TOTAL_FRAMES;

function resolvePakRtCariRitualRajabShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "golden_hour");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (beat.locationId === "cutaway_dalil") {
    // Dalil Cutaway diorama: indoor warm — matches the profileOverride
    // in world.ts exactly (fog 0.002, warm post, no god-rays).
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  // Morning mist (pagi buta, 05:30): warm fog 0.01, low warm sun,
  // lavender-blue fajar hemi wash — matches the profileOverride in
  // world.ts exactly.
  return {
    ...prof,
    envIntensity: 0.5,
    fog: { ...prof.fog, density: 0.01, color: "#d3ccd9" },
    sun: { ...prof.sun, color: "#ffcf9a", intensity: 1.1 },
    hemi: { ...prof.hemi, skyColor: "#a89ad8", intensity: 0.55 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff2c8" },
  };
}

/**
 * "KAMPUNG RAMADHAN" ident (user 2026-12-08 18:18 WIB — dipakai konsisten
 * selama arc Ramadan). Overlay di S1 SAJA (f0-24, fade out sampai f30):
 * tipografi besar bold warna emas, terpusat, dengan scrim gelap halus
 * (radial, hanya di balik teks) supaya terbaca. Hook misteri (macro
 * kertas) tetap visual di bawahnya dari f0 — overlay ini TIDAK menunda
 * hook, hanya menumpang 0.8 detik pertama sebagai pembuka film.
 */
const RamadanOpener: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 30) return null;
  const opacity = f <= 24 ? 1 : 1 - (f - 24) / 6;
  return (
    <AbsoluteFill
      style={{
        opacity,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse 64% 32% at 50% 50%, rgba(12,8,4,0.62) 0%, rgba(12,8,4,0.28) 55%, rgba(12,8,4,0) 100%)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 80,
            letterSpacing: "0.06em",
            whiteSpace: "nowrap",
            color: "#f6c453",
            textShadow: "0 4px 24px rgba(0,0,0,0.65), 0 2px 0 rgba(120,72,0,0.9)",
          }}
        >
          KAMPUNG RAMADHAN
        </div>
        <div
          style={{
            width: 220,
            height: 4,
            margin: "26px auto 0",
            background: "#f6c453",
            borderRadius: 2,
            boxShadow: "0 2px 12px rgba(0,0,0,0.5)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const PakRtCariRitualRajab: React.FC = () => (
  <>
    <ShortComposition
      shots={SHOTS}
      dofStops={DOF_STOPS}
      createWorld={createPakRtCariRitualRajabWorld}
      waitForAssets={waitPakRtCariRitualRajabAssets}
      renderMode="cinematic_pbr"
      toneMapping="agx"
      exposure={1.06}
      pbrProfile="golden_hour"
      resolveShotProfile={resolvePakRtCariRitualRajabShotProfile}
      subtitleStyle="editorial"
      words={WORDS}
      audioSrc={mixAudio}
      watermark="@cerita.kampung"
      subtitleBottomPx={420}
      transitionRule="rule-b"
      channel="cerita.kampung"
      look="golden_warm"
    />
    <RamadanOpener />
  </>
);
