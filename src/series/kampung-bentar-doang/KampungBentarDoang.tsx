import React from "react";
import { ShortComposition } from "../../core/ShortComposition";
import { STORY_AUDIT } from "./breakdown";
import { CALLOUTS, DOF_STOPS, FLASH_AT, SHOTS, TOTAL } from "./story";
import { createKampungBentarWorld, loadKampungBentarAssets } from "./world";
import words from "./voice/words.json";

export const KAMPUNG_BENTAR_FRAMES = TOTAL;

export const KampungBentarDoang: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createKampungBentarWorld}
    waitForAssets={loadKampungBentarAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={1.04}
    resolveShotProfile={(sid) => STORY_AUDIT.synthesizedMoods[sid]?.profile}
    words={words}
    callouts={CALLOUTS}
    flashAt={FLASH_AT}
    watermark="@cerita.kampung"
    bgColor="#8ea6bf"
    subtitleBottomPx={420}
  />
);
