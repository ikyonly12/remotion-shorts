import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { DOF_STOPS, SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createFaktaUnikPakRtWorld, waitFaktaUnikPakRtAssets } from "./world";

// TOTAL_FRAMES is 2007f = 66.89 s (RETIMED from the real ElevenLabs
// `voice/words.json` — 165 aligner words, last word ends 66.89 s,
// 2.47 w/s).
export const FAKTA_UNIK_PAK_RT_FRAMES = TOTAL_FRAMES;

function resolveFaktaUnikPakRtShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  // NOTE: do NOT derive the profile from STORY_BEATS mood — beat 8
  // spans the night S14 AND the morning S15, so its MORNING_CLEAR mood
  // would light a night shot morning. shot.light is the truth (the
  // same rule as the profileOverride in world.ts).
  if (shot.scene === "cutaway_ilusi") {
    // Matches the cutaway profileOverride in world.ts: the chamber's
    // own warm lamps, no fog wash, gentle bloom.
    const prof = resolvePbrProfile(shot.light, "night_rain");
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  if (shot.light === "day") {
    // Matches the morning profileOverride in world.ts: north-east
    // morning sun, crisp shadows, light blue fog (NOT grey).
    const prof = resolvePbrProfile(shot.light, "midday_clear");
    return {
      ...prof,
      envIntensity: 0.5,
      fog: { ...prof.fog, density: 0.004, color: "#c8d8e8" },
      sun: { ...prof.sun, color: "#fff2d8", intensity: 1.25 },
      hemi: { ...prof.hemi, skyColor: "#a8c8e8", intensity: 0.55 },
      scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff2c8" },
    };
  }
  // Sodium-vapor night: cool moonlight as the directional "sun" (the
  // warm is the street lamp + post lantern, both real PointLights) +
  // warm fog. Matches the night profileOverride in world.ts.
  const prof = resolvePbrProfile(shot.light, "night_rain");
  return {
    ...prof,
    envIntensity: 0.32,
    fog: { ...prof.fog, density: 0.008, color: "#2a1c12" },
    sun: { ...prof.sun, color: "#b8c8ff", intensity: 1.0 },
    hemi: { ...prof.hemi, skyColor: "#5a6e9a", intensity: 0.5 },
    scatter: { ...prof.scatter, stars: 0.85, sunGlowCol: "#a8c4f0" },
  };
}

export const FaktaUnikPakRt: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createFaktaUnikPakRtWorld}
    waitForAssets={waitFaktaUnikPakRtAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="night_rain"
    resolveShotProfile={resolveFaktaUnikPakRtShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    watermark="@cerita.kampung"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
