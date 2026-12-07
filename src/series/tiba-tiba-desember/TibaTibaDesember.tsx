import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS, monthForShot } from "./story";
import { MONTH_LIGHT, createTibaTibaDesemberWorld, waitTibaTibaDesemberAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 64.42 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const TIBA_TIBA_DESEMBER_FRAMES = TOTAL_FRAMES;

function resolveTibaTibaDesemberShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "midday_clear");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  // Matches the per-month profileOverride in world.ts: each montage month
  // carries its own light (rain = cold dim, senja = orange, heavy rain dark).
  if (shotId >= 6 && shotId <= 17) {
    const m = monthForShot(shotId);
    if (m) {
      const ml = MONTH_LIGHT[m.light];
      return {
        ...prof,
        fog: { ...prof.fog, density: ml.fogD, color: ml.fog },
        sun: { ...prof.sun, color: ml.sun, intensity: ml.sunI },
        hemi: { ...prof.hemi, skyColor: ml.hemi },
      };
    }
    return prof;
  }
  // Matches the afternoon/golden overrides in world.ts (S24 teras sore,
  // S25 halaman senja).
  if (shotId === 24) {
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.005, color: "#e8c8a0" },
      sun: { ...prof.sun, color: "#ffb36b", intensity: 1.15 },
      hemi: { ...prof.hemi, skyColor: "#e8b890" },
    };
  }
  if (shotId === 25) {
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.006, color: "#d8b890" },
      sun: { ...prof.sun, color: "#ff9a4d", intensity: 1.2 },
      hemi: { ...prof.hemi, skyColor: "#e8a06a" },
    };
  }
  return prof;
}

export const TibaTibaDesember: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createTibaTibaDesemberWorld}
    waitForAssets={waitTibaTibaDesemberAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.06}
    pbrProfile="midday_clear"
    resolveShotProfile={resolveTibaTibaDesemberShotProfile}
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
