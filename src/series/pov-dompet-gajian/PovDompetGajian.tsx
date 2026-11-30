import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { CALLOUTS, DOF_STOPS, FLASH_AT, SHOTS, TOTAL } from "./story";
import { createDompetWorld } from "./world";
import words from "./voice/words.json";

export const POV_DOMPET_FRAMES = TOTAL;

export const PovDompetGajian: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createDompetWorld}
    words={words}
    callouts={CALLOUTS}
    flashAt={FLASH_AT}
    bgColor="#182235"
    subtitleBottomPx={420}
  />
);
