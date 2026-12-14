// Paper-world JOURNEY look-dev FIXTURE (not an episode): composition PaperLabJourney (phase 9, the whole chain on one
// timeline). Plays scene_journey.json as planJourney() cuts it: the travel segment (PaperLabTravel on the journey's
// travel scene: flight, cloud wipe, landing set, title card) and then each tale segment (PaperLabFixture on the tale
// fixture, offset so its shot starts at the segment's first frame), with the narration and the cast's lines as
// subtitles on top. Nothing here is per-episode: every frame number comes from the plan. Remotion time only.
// Cloud render only; register in src/Root.tsx when the Root lock frees.
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import type { DeepPartial, PaperLook } from "../../core/paperWorld";
import { Subtitles } from "../../core/Subtitles";
import JOURNEY_BANDS from "../../../config/paper_journey.json";
import { PaperLabFixture } from "./PaperLab";
import { PaperLabTravel, type TravelScene } from "./TravelLab";
import type { JourneyScene } from "../../core/paperJourney";
import { JOURNEY_SCENE, planJourney } from "./travelProbe";
import { planEpisode } from "../../core/paperJourney";
import { TALES } from "./tales";
import { taleTimeline } from "../../core/paperTale";

export const PAPER_JOURNEY_PLAN = planJourney(JOURNEY_SCENE);
export const PAPER_JOURNEY_FRAMES = PAPER_JOURNEY_PLAN.frames;

/** journey: any beat sheet (the data contract in .agents/skills/paper-world); absent = scene_journey.json */
export type PaperLabJourneyProps = { look?: DeepPartial<PaperLook>; subtitles?: boolean; journey?: JourneyScene; /** true = the episode path: the tale plays to its own end (planEpisode) */ episode?: boolean };
/** one tale on its own (composition PaperLabTale): its length is the tale timeline, never a fixed 420 f */
export const paperTaleFrames = (props: { fixture?: string }) => { const t = TALES[(props.fixture ?? "").replace(/^tale:/, "")]; if (!t) throw new Error(`[PAPER_TALE_UNKNOWN] ${props.fixture} (tale:${Object.keys(TALES).join(" | tale:")})`); return taleTimeline(t).total; };
export const PAPER_TALE_DEFAULT = `tale:${Object.keys(TALES)[0]}` as const;
/** the composition's length for a sheet (Root.tsx calculateMetadata) */
export const paperJourneyFrames = (props: PaperLabJourneyProps) => (props.episode ? planEpisode(props.journey ?? JOURNEY_SCENE).frames : props.journey ? planJourney(props.journey).frames : PAPER_JOURNEY_FRAMES);

export const PaperLabJourney: React.FC<PaperLabJourneyProps> = ({ look, subtitles = true, journey, episode = false }) => {
  const jp = useMemo(() => (episode ? planEpisode(journey ?? JOURNEY_SCENE) : journey ? planJourney(journey) : PAPER_JOURNEY_PLAN), [journey, episode]);
  const words = useMemo(() => jp.words.map(({ word, s, e, speaker }) => ({ word, s, e, speaker })), [jp]);
  const sub = JOURNEY_BANDS.subtitles;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {jp.segments.map((seg, i) => (
        <Sequence key={i} from={seg.f0} durationInFrames={seg.f1 - seg.f0} name={seg.kind === "travel" ? "travel" : `tale ${seg.shot}`}>
          {seg.kind === "travel" ? (
            <PaperLabTravel look={look} scene={jp.travelScene as unknown as TravelScene} />
          ) : (
            <Sequence from={-seg.fixtureF0}>
              <PaperLabFixture look={look} fixture={seg.fixture as "A" | "B" | "C" | `tale:${string}`} />
            </Sequence>
          )}
        </Sequence>
      ))}
      {subtitles ? <Subtitles words={words} maxWords={sub.max_words} maxChars={sub.max_chars} subtitleStyle="editorial" /> : null}
    </AbsoluteFill>
  );
};
