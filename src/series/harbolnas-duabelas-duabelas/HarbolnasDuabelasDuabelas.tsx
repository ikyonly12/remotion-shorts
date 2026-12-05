import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createHarbolnasDuabelasDuabelasWorld, waitHarbolnasDuabelasDuabelasAssets } from "./world";

// NOTE — PRE-VOICE: `voice/words.json` does NOT exist yet (ElevenLabs
// billing blocked, user fixing), so there is NO `audio/mix.wav` and
// `WORDS` is an empty placeholder. TOTAL_FRAMES (2105f = 70.2 s) is the
// BLUEPRINT estimate — re-lock from the real words.json, wire the mix,
// and update this note when voice lands. The composition intentionally
// omits `audioSrc` (it is optional in ShortComposition).
export const HARBOLNAS_DUABELAS_DUABELAS_FRAMES = TOTAL_FRAMES;

function resolveHarbolnasDuabelasDuabelasShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "night_rain");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_diderot") {
    // Matches the cutaway profileOverride in world.ts: no fog wash, gentle bloom.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  // Matches the blue-moon profileOverride in world.ts: luminous blue
  // moonlight, NOT grey fog — fog 0.006 deep blue, moon sun #b8c8ff.
  return {
    ...prof,
    envIntensity: 0.35,
    fog: { ...prof.fog, density: 0.006, color: "#16233d" },
    sun: { ...prof.sun, color: "#b8c8ff", intensity: 1.1 },
    hemi: { ...prof.hemi, skyColor: "#7fb2e5", intensity: 0.45 },
    scatter: { ...prof.scatter, stars: 0.85, sunGlowCol: "#a8c4f0" },
  };
}

export const HarbolnasDuabelasDuabelas: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createHarbolnasDuabelasDuabelasWorld}
    waitForAssets={waitHarbolnasDuabelasDuabelasAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="night_rain"
    resolveShotProfile={resolveHarbolnasDuabelasDuabelasShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
