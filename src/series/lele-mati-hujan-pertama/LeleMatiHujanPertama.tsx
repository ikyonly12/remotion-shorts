import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createLeleWorld, waitLeleAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` is wired (63.00 s, -14.34 LUFS). TOTAL_FRAMES = 1890f = 63.0 s,
// so the mix fits with no truncation. `WORDS` is the REAL ElevenLabs timing
// (153 words, speaker-tagged, last word ends 62.977 s).
export const LELE_MATI_HUJAN_PERTAMA_FRAMES = TOTAL_FRAMES;

function resolveLeleShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "night_rain");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_kolam") {
    // Matches the cutaway profileOverride in world.ts: no fog wash, gentle bloom.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  return { ...prof, envIntensity: 0.9, hemi: { ...prof.hemi, intensity: 0.62 } };
}

export const LeleMatiHujanPertama: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createLeleWorld}
    waitForAssets={waitLeleAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="night_rain"
    resolveShotProfile={resolveLeleShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
    channel="cerita.kampung"
    look="monsoon_cool_rain"
  />
);
