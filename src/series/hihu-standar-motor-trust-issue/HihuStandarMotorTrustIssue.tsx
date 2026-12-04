import React from "react";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { ShortComposition } from "../../core/ShortComposition";
import mixAudio from "./audio/mix.wav";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createHihuWorld, waitHihuAssets } from "./world";

export const HIHU_STANDAR_MOTOR_FRAMES = TOTAL_FRAMES;

function resolveHihuShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "golden_hour");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_trust") {
    return {
      ...prof,
      envIntensity: 0.92,
      sun: { ...prof.sun, intensity: 2.8, color: "#fff3df" },
      hemi: { ...prof.hemi, intensity: 0.85 },
      fog: { ...prof.fog, density: 0.001, color: "#283546" },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.22, exposure: 1.18 },
    };
  }
  return {
    ...prof,
    envIntensity: 0.78,
    sun: { ...prof.sun, intensity: 2.35, color: "#ffdba6" },
    hemi: { ...prof.hemi, intensity: 0.52 },
    scatter: { ...prof.scatter, sunGlowCol: "#ffad5c", sunGlowStr: 0.42 },
  };
}

export const HihuStandarMotorTrustIssue: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createHihuWorld}
    waitForAssets={waitHihuAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="golden_hour"
    resolveShotProfile={resolveHihuShotProfile}
    subtitleStyle="editorial"
    words={WORDS}
    audioSrc={mixAudio}
    watermark="@cerita.jalan"
    subtitleBottomPx={420}
    transitionRule="rule-b"
  />
);
