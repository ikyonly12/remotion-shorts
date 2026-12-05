// Studio Remotion root. Compositions come from data only:
//  - "Calibration" (content-free test card)
//  - one composition per entry in engine/generated/registry.ts (written by the compiler)
// Never add an episode here by hand.
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Calibration } from "./Calibration";
import { EPISODES } from "./generated/registry";
import { FPS, HEIGHT, WIDTH, type Look } from "./types";
import paperDiorama from "../library/looks/paper_diorama.json";

// JSON arrays import as number[]; library/looks shape is validated by the gates.
const look = paperDiorama as unknown as Look;

const EpisodePlaceholder: React.FC = () => <AbsoluteFill style={{ backgroundColor: look.background }} />;

export const Root: React.FC = () => (
  <>
    <Composition id="Calibration" component={Calibration} defaultProps={{ look }} durationInFrames={90} fps={FPS} width={WIDTH} height={HEIGHT} />
    {EPISODES.map((e) => (
      <Composition key={e.compositionId} id={e.compositionId} component={EpisodePlaceholder} durationInFrames={e.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
    ))}
  </>
);
