import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createHampirMenangWorld, waitHampirMenangAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// NOTE: `audio/mix.wav` is wired (63.12 s, −14.26 LUFS) — TOTAL_FRAMES is
// 1894f = 63.13 s (retimed to the REAL words.json), so the mix fits with
// no truncation. `WORDS` is the REAL ElevenLabs timing (165 words, last
// word ends 63.117 s).
export const HAMPIR_MENANG_FRAMES = TOTAL_FRAMES;

function resolveHampirMenangShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "golden_hour");
  // Beat 9 mixes a street interlude (S14) with the cutaway graph (S15):
  // the mood follows the SHOT's scene, not the beat.
  const moodInput =
    shot.scene === "pangkalan_ojek" && beat.mood.indoor
      ? { timeOfDay: "golden" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true, hasSteamCue: true }
      : beat.mood;
  const prof = synthesizeMoodRecipe(moodInput).profile;
  if (shot.scene === "cutaway_otak") {
    // Matches the cutaway profileOverride in world.ts: no fog wash, gentle bloom.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  return {
    ...prof,
    envIntensity: 0.78,
    sun: { ...prof.sun, intensity: 2.2, color: "#ffe3b0" },
    hemi: { ...prof.hemi, intensity: 0.5 },
    scatter: { ...prof.scatter, sunGlowCol: "#ffb56b", sunGlowStr: 0.32 },
  };
}

export const HampirMenang: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createHampirMenangWorld}
    waitForAssets={waitHampirMenangAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveHampirMenangShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
