import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createMauUdukGakWorld, waitMauUdukGakAssets } from "./world";

// NOTE: `audio/mix.wav` is NOT wired yet — the mix worker lands it later
// (audioSrc is optional; the composition renders <Audio> only if present).
// TOTAL_FRAMES is 2045f = 68.2 s (ESTIMATE from words.json — retime after
// real TTS). `WORDS` is the ESTIMATED timing (154 words, 2.26 w/s — below
// the 2.95 target and 0.04 under the 2.3 [ACTING_WPS] floor; the TTS
// worker verifies runtime + wps from the real audio, trimming gaps first
// — voice is NEVER sped up).
export const MAU_UDUK_GAK_FRAMES = TOTAL_FRAMES;

function resolveMauUdukGakShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "midday_clear");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_lab") {
    // Matches the cutaway profileOverride in world.ts: the chamber's own
    // warm lamps, no fog wash, gentle bloom.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  // Matches the bright-afternoon profileOverride in world.ts: high sun,
  // crisp short shadows, light blue fog (NOT grey), warm golden_warm look
  // on a midday base.
  return {
    ...prof,
    envIntensity: 0.5,
    fog: { ...prof.fog, density: 0.004, color: "#c8d8e8" },
    sun: { ...prof.sun, color: "#fff2d8", intensity: 1.25 },
    hemi: { ...prof.hemi, skyColor: "#a8c8e8", intensity: 0.55 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff2c8" },
  };
}

export const MauUdukGak: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createMauUdukGakWorld}
    waitForAssets={waitMauUdukGakAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveMauUdukGakShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
