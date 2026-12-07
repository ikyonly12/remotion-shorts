import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createIniPernahTerjadiWorld, waitIniPernahTerjadiAssets } from "./world";

// TOTAL_FRAMES is 1959f = 65.3 s (RETIMED from the real ElevenLabs
// `voice/words.json` — 150 words, last word ends 65.32 s, 2.32 w/s;
// OPSI A 2026-12-07: 3 lines re-voiced, TOTAL 1926 -> 1959f).
export const INI_PERNAH_TERJADI_FRAMES = TOTAL_FRAMES;

function resolveIniPernahTerjadiShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "midday_clear");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_alarm") {
    // Matches the cutaway profileOverride in world.ts: the chamber's own
    // warm lamps, no fog wash, gentle bloom.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  // Matches the bright-morning profileOverride in world.ts: north-east
  // morning sun, crisp shadows, light blue fog (NOT grey), warm
  // golden_warm look on a morning base. Mist beats (the rewind) get a
  // denser fog than the clear late-morning beats.
  const isMist = beat.mood.weather === "mist";
  return {
    ...prof,
    envIntensity: 0.5,
    fog: { ...prof.fog, density: isMist ? 0.007 : 0.004, color: "#c8d8e8" },
    sun: { ...prof.sun, color: "#fff2d8", intensity: 1.25 },
    hemi: { ...prof.hemi, skyColor: "#a8c8e8", intensity: 0.55 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff2c8" },
  };
}

export const IniPernahTerjadi: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createIniPernahTerjadiWorld}
    waitForAssets={waitIniPernahTerjadiAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveIniPernahTerjadiShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
