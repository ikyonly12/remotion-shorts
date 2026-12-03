import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createGosipWorld, waitGosipAssets } from "./world";

// NOTE: `audio/mix.wav` does not exist yet (audio agent runs in parallel) —
// `audioSrc` is omitted until the mix lands; `WORDS` is empty until
// `voice/words.json` lands (see `story.ts`). Both are optional props.

export const GOSIP_TIGA_KAMPUNG_FRAMES = TOTAL_FRAMES;

function resolveGosipShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "golden_hour");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_gosip") {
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
    sun: { ...prof.sun, intensity: 2.05, color: "#ffdf9e" },
    hemi: { ...prof.hemi, intensity: 0.5 },
    scatter: { ...prof.scatter, sunGlowCol: "#ffb56b", sunGlowStr: 0.32 },
  };
}

export const GosipTigaKali: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createGosipWorld}
    waitForAssets={waitGosipAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveGosipShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
