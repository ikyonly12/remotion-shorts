import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createKampungIniBerubahSendiriWorld, waitKampungIniBerubahSendiriAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 69.01 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const KAMPUNG_INI_BERUBAH_SENDIRI_FRAMES = TOTAL_FRAMES;

function resolveKampungIniBerubahSendiriShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "golden_hour");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  // Matches the profileOverride in world.ts exactly: morning mist (low
  // warm sun, warm fog 0.01) vs night (moon #b8c8ff, fog 0.008, stars).
  if (shot.light === "day") {
    return {
      ...prof,
      envIntensity: 0.5,
      fog: { ...prof.fog, density: 0.01, color: "#d8d2c0" },
      sun: { ...prof.sun, color: "#ffcf9a", intensity: 1.1 },
      hemi: { ...prof.hemi, skyColor: "#a8c8e8", intensity: 0.55 },
      scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff2c8" },
    };
  }
  return {
    ...prof,
    envIntensity: 0.32,
    fog: { ...prof.fog, density: 0.008, color: "#2a1c12" },
    sun: { ...prof.sun, color: "#b8c8ff", intensity: 1.0 },
    hemi: { ...prof.hemi, skyColor: "#5a6e9a", intensity: 0.5 },
    scatter: { ...prof.scatter, stars: 0.85, sunGlowCol: "#a8c4f0" },
  };
}

export const KampungIniBerubahSendiri: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createKampungIniBerubahSendiriWorld}
    waitForAssets={waitKampungIniBerubahSendiriAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveKampungIniBerubahSendiriShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="teal_orange_cinema"
  />
);
