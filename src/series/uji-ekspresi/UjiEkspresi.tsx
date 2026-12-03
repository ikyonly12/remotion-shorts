import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { DOF_STOPS, SHOTS, TOTAL } from "./story";
import { createUjiEkspresiWorld } from "./world";

export const UJI_EKSPRESI_FRAMES = TOTAL;

// TEMPORARY calibration composition for L034 — delete with the folder after
// cloud-stills verification. No words/audio: subtitles stay off the face.
export const UjiEkspresi: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createUjiEkspresiWorld}
    bgColor="#cfe3f2"
    subtitleBottomPx={420}
  />
);
