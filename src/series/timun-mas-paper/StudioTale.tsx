// Studio intro episode 1 in 3D (iky 2026-12-15): "studionya itu pake sistem T-C tapi di studio dan ketiga karakter kita
// muncul! dan naik pesawat lalu terbang dan transisi! bukan malah kertas flat 2d". The studio is a tale doc of kind
// "studio" (src/lab/paperworld/tales/studio_kirana/tale.json) played by the T-C engine as one camera move: the trio greets
// the viewer, Kirana and Kancil walk to the paper plane, it takes off with them (Bangau beside it) out of the window, and
// the studio ends in a cloud bank that the flight opens out of (TravelSpec.open_cloud). Replaces the 2D StudioIntro.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { PaperLabFixture } from "../../lab/paperworld/PaperLab";
import { TALES } from "../../lab/paperworld/tales";
import { lineSpan, taleTimeline } from "../../core/paperTale";
import { Subtitles, type WordTiming } from "../../core/Subtitles";
import journeyBands from "../../../config/paper_journey.json";

export const STUDIO_TALE_ID = "studio_kirana";
const STUDIO = TALES[STUDIO_TALE_ID];
const TL = taleTimeline(STUDIO);
export const STUDIO_TALE_FRAMES = TL.total;

/** the studio's spoken lines on the episode clock (seconds): the subtitles and the voice builder's reference */
export const STUDIO_TALE_LINES = STUDIO.shots.flatMap((s, i) => (s.lines ?? []).map((l) => {
  const [a, b] = lineSpan(l), o = TL.starts[i] / STUDIO.fps;
  return { who: l.who, text: l.text, s: +(o + a).toFixed(2), e: +(o + b).toFixed(2) };
}));

export const StudioTale: React.FC = () => {
  const words = useMemo<WordTiming[]>(() => STUDIO_TALE_LINES.flatMap((l) => {
    const ws = l.text.split(/\s+/), d = (l.e - l.s) / ws.length;
    return ws.map((w, k) => ({ word: w, s: l.s + k * d, e: l.s + (k + 1) * d, speaker: l.who }));
  }), []);
  const sub = (journeyBands as unknown as { subtitles: { max_words: number; max_chars: number } }).subtitles;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <PaperLabFixture fixture={`tale:${STUDIO_TALE_ID}`} />
      <Subtitles words={words} maxWords={sub.max_words} maxChars={sub.max_chars} subtitleStyle="editorial" />
    </AbsoluteFill>
  );
};
