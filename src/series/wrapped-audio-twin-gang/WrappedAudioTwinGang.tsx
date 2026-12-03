import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { WordTiming, CalloutItem } from "../../core/Subtitles";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { DOF_STOPS, SHOTS, TOTAL } from "./story";
import { STORY_BEATS } from "./breakdown";
import { createWrappedAudioTwinWorld, waitWrappedTwinAssets } from "./world";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import wordsRaw from "./voice/words.json";
import mixAudio from "./audio/mix.wav";

export const WRAPPED_TWIN_FRAMES = TOTAL; // 1875 frames (62.50s @ 30fps)
const WORDS = wordsRaw as WordTiming[];

const CALLOUTS: CalloutItem[] = [
  {
    id: "twin_hook",
    startSec: 3.2,
    endSec: 6.8,
    yPct: 10,
    title: "AUDIO TWIN 99%",
    subtitle: "WRAPPED 2026 • GANG MELATI",
    accent: "#1ed760",
  },
  {
    id: "pantura_0300",
    startSec: 17.0,
    endSec: 19.6,
    yPct: 10,
    title: "03.00 SUBUH: DANGDUT PANTURA",
    subtitle: "TOP #1 • 418 JAM FULL BASS",
    accent: "#f43f5e",
  },
  {
    id: "vector_matcher",
    startSec: 24.2,
    endSec: 30.3,
    yPct: 10,
    title: "VECTOR MATCHER 3D",
    subtitle: "SINYAL MIC TEMBUS LANTAI",
    accent: "#38bdf8",
  },
  {
    id: "ibu_kos_reveal",
    startSec: 38.7,
    endSec: 43.2,
    yPct: 10,
    title: "TWIST: KEMBARAN = IBU KOS!",
    subtitle: "BONUS TAGIHAN NUNGGAK 2 BLN",
    accent: "#facc15",
  },
];

function resolveTwinShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === shotId);
  if (!beat) return resolvePbrProfile(shot.light, "overcast_soft");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (shot.scene === "cutaway_audio_twin") {
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  return {
    ...prof,
    fog: { ...prof.fog, density: 0.0052, color: "#dce7f2" },
    envIntensity: 0.86,
    sun: { ...prof.sun, intensity: 3.2, color: "#ffefd0" },
    hemi: { ...prof.hemi, intensity: 0.56 },
    scatter: { ...prof.scatter, sunGlowCol: "#ffe6a8", sunGlowStr: 0.72 },
  };
}

export const WrappedAudioTwinGang: React.FC = () => {
  return (
    <ShortComposition
      shots={SHOTS}
      dofStops={DOF_STOPS}
      createWorld={createWrappedAudioTwinWorld}
      waitForAssets={waitWrappedTwinAssets}
      renderMode="cinematic_pbr"
      toneMapping="agx"
      exposure={1.04}
      pbrProfile="overcast_soft"
      resolveShotProfile={resolveTwinShotProfile}
      words={WORDS}
      callouts={CALLOUTS}
      audioSrc={mixAudio}
      bgColor="#cfe0ef"
      subtitleStyle="editorial"
      subtitleBottomPx={420}
      watermark="@cerita.kampung"
      watermarkPlacement="below"
      transitionRule="rule-b"
    />
  );
};
