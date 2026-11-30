import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { CALLOUTS, DOF_STOPS, FLASH_AT, SHOTS, TOTAL } from "./story";
import { createKampungPamerWorld } from "./world";
import words from "./voice/words.json";

export const KAMPUNG_GENTENG_FRAMES = TOTAL;

export const KampungPamerGenteng: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createKampungPamerWorld}
    words={words}
    callouts={CALLOUTS}
    flashAt={FLASH_AT}
    bgColor="#182235"
    subtitleBottomPx={420}
  />
);
