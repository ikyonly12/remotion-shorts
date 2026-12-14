// Episode paper Timun Mas extended: studio 3D (StudioTale: tale kind "studio", trio menyapa, naik pesawat, lepas
// landas keluar jendela, ditutup awan; iky 2026-12-15, menggantikan StudioIntro 2D) -> PaperLabJourney episode:true dengan journey-extended.json tertanam di
// folder ini (travel+land 7 dtk, lalu tale extended penuh via planEpisode). Sheet tertanam
// (bukan out/, yang gitignored) agar ikut cloud render; salinan kerja koordinator di
// out/muse/timun-mas/journey-extended.json harus identik dengan file ini.
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { PaperLabJourney, paperJourneyFrames } from "../../lab/paperworld/JourneyLab";
import type { JourneyScene } from "../../core/paperJourney";
import journeyExtended from "./journey-extended.json";
import { StudioTale, STUDIO_TALE_FRAMES } from "./StudioTale";

export const TIMUN_MAS_JOURNEY = journeyExtended as unknown as JourneyScene;
export const TIMUN_MAS_JOURNEY_FRAMES = paperJourneyFrames({ episode: true, journey: TIMUN_MAS_JOURNEY });
export const TIMUN_MAS_PAPER_FRAMES = STUDIO_TALE_FRAMES + TIMUN_MAS_JOURNEY_FRAMES;

export const TimunMasPaperEpisode: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence from={0} durationInFrames={STUDIO_TALE_FRAMES} name="studio-3d">
      <StudioTale />
    </Sequence>
    <Sequence from={STUDIO_TALE_FRAMES} durationInFrames={TIMUN_MAS_JOURNEY_FRAMES} name="journey-tale">
      <PaperLabJourney episode journey={TIMUN_MAS_JOURNEY} />
    </Sequence>
  </AbsoluteFill>
);
