import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createAduSawerWorld, waitAduSawerAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 55.0 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const ADU_SAWER_FRAMES = TOTAL_FRAMES;

function resolveAduSawerShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "golden_hour");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  // Matches the dusk profileOverride in world.ts: low warm sun, purple
  // fog (thinned so the far field survives), purple hemi sky.
  return {
    ...prof,
    envIntensity: 0.45,
    fog: { ...prof.fog, density: 0.006, color: "#9a8fc0" },
    sun: { ...prof.sun, color: "#ffb36b", intensity: 1.1 },
    hemi: { ...prof.hemi, skyColor: "#8a7fd8", intensity: 0.5 },
    scatter: { ...prof.scatter, stars: 0.04 },
  };
}

export const AduSawer: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createAduSawerWorld}
    waitForAssets={waitAduSawerAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveAduSawerShotProfile}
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
