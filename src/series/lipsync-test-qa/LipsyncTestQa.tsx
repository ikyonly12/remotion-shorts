import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { SHOTS, TOTAL_FRAMES, WORDS } from "./story";
import { createLipsyncTestWorld } from "./world";
import voiceAudio from "./voice/voice.wav";

export const LIPSYNC_TEST_QA_FRAMES = TOTAL_FRAMES;

export const LipsyncTestQa: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={[]}
    createWorld={createLipsyncTestWorld}
    renderMode="toon_ink"
    toneMapping="neutral"
    exposure={1.0}
    subtitleStyle="bold"
    words={WORDS}
    audioSrc={voiceAudio}
    subtitleBottomPx={420}
  />
);
