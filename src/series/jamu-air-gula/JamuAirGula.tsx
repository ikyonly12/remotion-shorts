import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createJamuWorld, waitJamuAssets } from "./world";

// NOTE: `audio/mix.wav` has landed (voice agent, commit 792552d, 64.06 s)
// but `audioSrc` is still omitted: the composition is 1872f (62.40 s,
// locked to the old ESTIMATED words.json) while the real voice runs to
// 63.996 s — wiring audio now would truncate the mix. The retime pass
// extends TOTAL_FRAMES to the real voice and re-locks the shot boundaries,
// then wires `audioSrc`. `WORDS` below is the REAL ElevenLabs timing
// (voice/words.json restored from 792552d); only story.ts's frame table is
// still estimate-locked.

export const JAMU_AIR_GULA_FRAMES = TOTAL_FRAMES;

function resolveJamuShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "midday_clear");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_placebo") {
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

export const JamuAirGula: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createJamuWorld}
    waitForAssets={waitJamuAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveJamuShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
