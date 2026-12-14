// Paper-world JOURNEY (MASTER_PLAN phase 9, findings A5 I7 K7): the whole short-film path from ONE beat sheet.
//   T-A map flight (Jawa -> sea -> Sumatra) -> T-B landing set (with the in-set title card) -> T-C inside the tale.
// A journey scene is a travel scene (src/lab/paperworld/TravelLab.tsx TravelScene: travel spec, beats, probes,
// title_card) plus `tale`: which PaperLab fixture plays the T-C shots and which of its shots each one is. The shots
// whose tier is the last of config/paper_journey.json tier_path belong to the tale; every other shot is the travel
// plan's (map + set). The lines (narrator + cast) are the subtitles and the voice; the cast lines also drive the lip
// sync (paperBeats beatWords). checkJourney is the data gate; the travel gates (scripts/qa_paper_travel.mjs probes)
// run on the travel segment, the tale fixture keeps its own gates. Bands: config/paper_journey.json.
import { type Beat, type BeatSheet, type BeatWord, type Expanded, beatWords, expandBeats } from "./paperBeats";
import { GRAMMAR } from "./paperShot";
import { MOODS } from "./paperMood";
import { chunkWords } from "./Subtitles";
import journeyJson from "../../config/paper_journey.json";
import sceneC from "../lab/paperworld/scene_c.json";
import mapJson from "../../config/paper_map.json";
import worldStateFixture from "../lab/paperworld/world_state_fixture.json";
import worldStateReal from "../../config/paper_world_state.json";
import { TALES } from "../lab/paperworld/tales";
import { lineSpan, taleTimeline, timeLines } from "./paperTale";

export const JOURNEY = journeyJson;
export type JourneyBands = typeof journeyJson;

/** the PaperLab fixtures a tale segment can play (config tale_fixtures must name these): shot ids in order, each
 * segment_frames long, at the fixture's fps */
type TaleFixtureDoc = { fps: number; segment_frames: number; shots: { id: number | string; place?: string; mood?: string }[] };
export const TALE_FIXTURES: Record<string, TaleFixtureDoc> = { C: sceneC as unknown as TaleFixtureDoc };
/** what a tale segment can play, one view for both: a legacy PaperLab fixture (equal segment_frames shots, cut between
 * them) or a tale "tale:<id>" (src/lab/paperworld/tales/<id>/tale.json, played by createTaleWorld): a seamless oner
 * whose shot lengths follow its words (paperTale taleTimeline), so a journey tale segment keeps playing on into the next
 * tale shot instead of cutting. */
export type TalePlayable = { fps: number; starts: number[]; lens: number[]; total: number; ids: string[]; oner: boolean };
export function talePlayable(fixture: string): TalePlayable | undefined {
  if (fixture.startsWith("tale:")) {
    const t = TALES[fixture.slice(5)];
    if (!t) return undefined;
    const tl = taleTimeline(t);
    return { fps: t.fps, ...tl, ids: t.shots.map((x) => String(x.id)), oner: true };
  }
  const fx = TALE_FIXTURES[fixture];
  if (!fx) return undefined;
  const n = fx.shots.length;
  return { fps: fx.fps, starts: fx.shots.map((_, k) => k * fx.segment_frames), lens: new Array(n).fill(fx.segment_frames), total: n * fx.segment_frames, ids: fx.shots.map((x) => String(x.id)), oner: false };
}
/** every fixture name a journey may play: config tale_fixtures + one "tale:<id>" per registered tale */
export const taleFixtureNames = (b: JourneyBands = JOURNEY) => [...b.tale_fixtures, ...Object.keys(TALES).map((id) => `tale:${id}`)];

export type JourneyScene = {
  fps: number;
  world_state: string;
  travel: { from: string | [number, number]; to: string; duration_s: number; land_s?: number; mood_from?: string; mood_keys?: { t: number | string; mood: string; snap?: boolean }[]; [k: string]: unknown };
  shots: { id: number; kind: "travel" | "land"; place: string; from?: string; to?: string; transition?: string }[];
  probes: { probe: string; t: number | string }[];
  beats: Beat[];
  title_card?: { text: string; sub?: string; t: [number, number] };
  /** the tale segment: fixture = "tale:<id>" (a tale.json, the oner) or a legacy TALE_FIXTURES key; shots = journey shot
   * id -> the tale shot it plays (in a oner: the shot the playhead is in when that journey shot starts) */
  tale: { fixture: string; shots: Record<string, number | string> };
  /** how the episode opens (user 2026-12-12): "studio" = Kirana's studio, episode 1 only; "depart" = take off from the
   * last tale's place (world state) and fly A > B > C to the next tale */
  opening?: "studio" | "depart";
};
/** the parts of the channel's world state the opening rule reads */
export type OpeningWorld = { last_region: string | null; episodes: unknown[] };

/** one segment of the journey timeline: the travel lab (from 0) or the tale fixture (fixture frames from0 ..) */
export type JourneySegment =
  | { kind: "travel"; f0: number; f1: number }
  | { kind: "tale"; fixture: string; f0: number; f1: number; fixtureF0: number; shot: string; fixtureShot: number | string };
export type SubtitleChunk = { text: string; s: number; e: number; speaker: string };
export type JourneyPlan = {
  fps: number; frames: number; runtimeS: number;
  /** the full sheet expanded (shots, board, dialogue) */
  ex: Expanded;
  /** the travel scene for TravelLab / the travel gates: the beats minus the tale's shots, no tale block */
  travelScene: Omit<JourneyScene, "tale">;
  segments: JourneySegment[];
  /** every line as aligned words (narrator + cast), the subtitle / voice source */
  words: BeatWord[];
  subtitles: SubtitleChunk[];
};
export type JourneyIssue = { code: string; finding: string[]; msg: string; frame?: number };

const taleTier = (b: JourneyBands = JOURNEY) => b.tier_path[b.tier_path.length - 1];

/** Expand a journey scene: timed shots, the travel / tale split, the segments and the subtitle chunks. */
export function planJourney(j: JourneyScene, b: JourneyBands = JOURNEY): JourneyPlan {
  const fps = j.fps;
  const sheet: BeatSheet = { beats: j.beats };
  const ex = expandBeats(sheet, fps);
  const tt = taleTier(b);
  const travelBeats = j.beats
    .map((bt) => ({ ...bt, shots: bt.shots.filter((s) => s.tier !== tt) }))
    .filter((bt) => bt.shots.length)
    // a beat that lost its tale shots keeps no lines that run in the tale (they belong to the tale segment's subtitles)
    .map((bt) => bt);
  const { tale: _tale, ...rest } = j;
  const travelScene = { ...rest, beats: travelBeats };
  const travelF1 = Math.round((j.travel.duration_s + (j.travel.land_s ?? 0)) * fps);
  const segments: JourneySegment[] = [{ kind: "travel", f0: 0, f1: travelF1 }];
  const fx = talePlayable(j.tale?.fixture ?? "");
  let prev: JourneySegment | null = null;
  for (const s of ex.shots.filter((x) => x.tier === tt)) {
    const fixtureShot = j.tale?.shots?.[s.id];
    const k = fx ? fx.ids.indexOf(String(fixtureShot)) : -1;
    // a oner never cuts: a later tale segment continues where the one before stopped (the gate checks its map names that shot)
    const cont: number | null = fx?.oner && prev && prev.kind === "tale" ? prev.fixtureF0 + Math.round((prev.f1 - prev.f0) * (fx.fps / fps)) : null;
    const seg: JourneySegment = { kind: "tale", fixture: j.tale?.fixture ?? "", f0: s.f0, f1: s.f1, fixtureF0: cont ?? (k >= 0 && fx ? fx.starts[k] : 0), shot: s.id, fixtureShot: fixtureShot ?? "" };
    segments.push(seg);
    prev = seg;
  }
  const words = beatWords(ex);
  const S = b.subtitles;
  const subtitles = chunkWords(words.map((w) => ({ word: w.word, s: w.s, e: w.e, speaker: w.speaker })), S.max_words, S.max_chars)
    .map((c) => ({ text: c.words.map((w) => w.word).join(" "), s: c.start, e: c.end, speaker: c.words[0].speaker ?? "" }));
  return { fps, frames: ex.frames, runtimeS: ex.frames / fps, ex, travelScene, segments, words, subtitles };
}

/** The episode path (T-A -> T-B -> the WHOLE tale): the journey plan, with the last tale segment carried on to the
 * tale's own end, so the episode plays the full oner instead of the journey fixture's tale glimpse. Only a "tale:<id>"
 * oner can be carried on; a legacy fixture keeps the journey's windows. The opening (studio / depart) is the sheet's. */
export function planEpisode(j: JourneyScene, b: JourneyBands = JOURNEY): JourneyPlan & { taleFrames: number } {
  const p = planJourney(j, b), fx = talePlayable(j.tale?.fixture ?? "");
  const last = [...p.segments].reverse().find((s) => s.kind === "tale");
  if (!fx?.oner || !last || last.kind !== "tale") return { ...p, taleFrames: 0 };
  const left = Math.max(0, Math.round((fx.total - last.fixtureF0) * (p.fps / fx.fps)));
  const seg = { ...last, f1: last.f0 + left };
  const segments = p.segments.map((s) => (s === last ? seg : s));
  const frames = Math.max(p.frames, seg.f1);
  // the tale's own lines join the subtitles / voice words on the episode clock (journey words stop where the tale starts)
  const t = TALES[(j.tale?.fixture ?? "").slice(5)], tl = taleTimeline(t), ep0 = seg.f0 / p.fps - last.fixtureF0 / fx.fps;
  const taleWords: BeatWord[] = [];
  t.shots.forEach((sh, i) => timeLines(sh.lines ?? []).forEach((l, li) => {
    const [a, z] = lineSpan(l), ws = l.text.trim().split(/\s+/), s0 = ep0 + tl.starts[i] / fx.fps + a, d = (z - a) / ws.length;
    ws.forEach((w, k) => { const s = s0 + k * d; if (s * p.fps >= seg.f0) taleWords.push({ word: w, s, e: s + d, speaker: l.who, emotion: sh.mood, line: 1000 + i * 100 + li }); });
  }));
  const words = [...p.words.filter((w) => w.s * p.fps < seg.f0), ...taleWords];
  const S = b.subtitles;
  const subtitles = chunkWords(words.map((w) => ({ word: w.word, s: w.s, e: w.e, speaker: w.speaker })), S.max_words, S.max_chars)
    .map((c) => ({ text: c.words.map((w) => w.word).join(" "), s: c.start, e: c.end, speaker: c.words[0].speaker ?? "" }));
  return { ...p, segments, frames, runtimeS: frames / p.fps, words, subtitles, taleFrames: left };
}

/** Which segment plays at frame f (JourneyLab): the travel lab frame, or the tale fixture's frame. */
export function segmentAt(p: JourneyPlan, f: number): { seg: JourneySegment; local: number } {
  const seg = p.segments.find((s) => f >= s.f0 && f < s.f1) ?? p.segments[p.segments.length - 1];
  return { seg, local: seg.kind === "travel" ? f : seg.fixtureF0 + (f - seg.f0) };
}

/** The journey data gate (K7 shape, I7 words on screen; A5 timing is checked by the travel gate on the built set). */
/** the top-level shape a sheet needs before the engine can plan it (contract: .agents/skills/paper-world/references/
 * DATA_CONTRACT.md); every message names the field and the FIX, so a model can repair the sheet without reading code */
export function journeyShape(j: unknown): string[] {
  const out: string[] = [];
  const o = j as Partial<JourneyScene> | null;
  if (!o || typeof o !== "object" || Array.isArray(o)) return ["the sheet is not a JSON object — FIX: one object { fps, world_state, travel, shots, probes, beats, title_card, tale }"];
  const pins = (mapJson.pins as { id: string }[]).map((x) => x.id);
  if (typeof o.fps !== "number" || o.fps <= 0) out.push("fps is missing — FIX: \"fps\": 30");
  if (typeof o.world_state !== "string") out.push("world_state is missing — FIX: \"world_state\": \"src/lab/paperworld/world_state_fixture.json\" (where the last episode ended)");
  const t = o.travel;
  if (!t || typeof t !== "object") out.push("travel is missing — FIX: travel { from, to, duration_s, land_s, mood_from, mood_keys }");
  else {
    const fromOk = t.from === "@world_state" || (typeof t.from === "string" && pins.includes(t.from)) || (Array.isArray(t.from) && t.from.length === 2 && t.from.every((x) => typeof x === "number"));
    if (!fromOk) out.push(`travel.from "${String(t.from)}" is no start — FIX: "@world_state", a pin id or [lon, lat]`);
    if (typeof t.to !== "string" || !pins.includes(t.to)) out.push(`travel.to "${String(t.to)}" is no pin — FIX: one of ${pins.join(", ")}`);
    if (typeof t.duration_s !== "number" || t.duration_s <= 0) out.push("travel.duration_s is missing — FIX: the flight in seconds, e.g. 14");
    if (t.land_s != null && (typeof t.land_s !== "number" || t.land_s < 0)) out.push("travel.land_s must be seconds >= 0 — FIX: the landing set's length, e.g. 7");
  }
  if (!Array.isArray(o.shots)) out.push("shots is missing — FIX: shots [] (the travel plan's map shots; [] lets the beats drive the cameras)");
  if (!Array.isArray(o.probes)) out.push("probes is missing — FIX: probes [{ probe, t }] (t = seconds or a mark: reveal, cut, ta_cut)");
  if (!Array.isArray(o.beats) || !o.beats.length) out.push("no beats — FIX: beats[] = the journey's beat sheet (src/core/paperBeats.ts)");
  if (!o.tale || typeof o.tale !== "object" || typeof o.tale.fixture !== "string" || !o.tale.shots || typeof o.tale.shots !== "object") out.push(`tale is missing — FIX: tale { fixture: one of ${taleFixtureNames().join(", ")}, shots: { "<journey shot id>": <fixture shot id> } }`);
  return out;
}

/** The episode spine (user 2026-12-12): episode 1 opens in Kirana's studio (never again); every later episode departs
 * from the place the last one ended (the world state) and flies to its tale. */
export function checkOpening(j: JourneyScene, ws: OpeningWorld): JourneyIssue[] {
  const out: JourneyIssue[] = [], first = ws.episodes.length === 0;
  const add = (code: string, msg: string) => out.push({ code, finding: ["K10"], msg });
  if (!j.opening) add("PAPER_OPENING_MISSING", `no opening — FIX: opening: "${first ? "studio" : "depart"}" (${first ? "no episode has aired yet: episode 1 opens in the studio" : "an episode has aired: depart from the last tale"})`);
  else if (j.opening === "studio" && !first) add("PAPER_OPENING_STUDIO_REUSE", `opening "studio" but ${ws.episodes.length} episode(s) have aired: the studio opens episode 1 only — FIX: opening: "depart" with travel.from "@world_state"`);
  else if (j.opening === "depart") {
    if (first) add("PAPER_OPENING_DEPART_MISMATCH", `opening "depart" but no episode has aired: there is no tale to depart from — FIX: opening: "studio" (episode 1)`);
    else if (j.travel.from !== "@world_state") add("PAPER_OPENING_DEPART_MISMATCH", `opening "depart" flies from ${JSON.stringify(j.travel.from)}, not from where the last episode ended (${ws.last_region}) — FIX: travel.from "@world_state"`);
  } else if (j.opening !== "studio") add("PAPER_OPENING_MISSING", `opening "${String(j.opening)}" — FIX: "studio" or "depart"`);
  return out;
}

export function checkJourney(j: JourneyScene, b: JourneyBands = JOURNEY, ws: OpeningWorld = (j.world_state === "config/paper_world_state.json" ? worldStateReal : worldStateFixture) as unknown as OpeningWorld): JourneyIssue[] {
  const out: JourneyIssue[] = [];
  const add = (code: string, finding: string[], msg: string, frame?: number) => out.push({ code, finding, msg, frame });
  for (const m of journeyShape(j)) add("PAPER_JOURNEY_SCHEMA", ["K7", "L1"], m);
  if (out.length) return out;
  out.push(...checkOpening(j, ws));
  const p = planJourney(j, b);
  // K7 shape: runtime, beat count, the tier path, the seam between travel and tale
  if (p.runtimeS < b.runtime_s[0] || p.runtimeS > b.runtime_s[1]) add("PAPER_JOURNEY_RUNTIME", ["K7"], `the journey runs ${p.runtimeS.toFixed(2)} s, outside ${b.runtime_s[0]}-${b.runtime_s[1]} s — FIX: shot windows (t) that end inside the band`);
  // the plane ride's two halves (iky 2026-12-15: 10 s high + 10 s low): seconds of the sheet's shots per tier
  const TS = (b as { tier_s?: Record<string, unknown> }).tier_s;
  if (TS) for (const tier of ["A", "B"]) {
    const band = TS[tier] as [number, number] | undefined;
    if (!Array.isArray(band)) continue;
    const secs = p.ex.shots.filter((s) => s.tier === tier).reduce((n, s) => n + (s.f1 - s.f0), 0) / p.fps;
    if (secs < band[0] - 1e-6 || secs > band[1] + 1e-6) add("PAPER_JOURNEY_TIER_TIME", ["K7"], `tier ${tier} runs ${secs.toFixed(2)} s, outside ${band[0]}-${band[1]} s (the plane ride is ~10 s high over the map, ~10 s low to the landing set) — FIX: ${tier === "A" ? "travel.duration_s so the ta_cut mark lands near 10 s (qa_paper_journey --marks)" : "travel.land_s (and the map_low stretch) so tier B adds up to ~10 s"}, then the shot windows`);
  }
  if (j.beats.length < b.beats[0] || j.beats.length > b.beats[1]) add("PAPER_JOURNEY_BEATS", ["K7"], `${j.beats.length} beats, outside ${b.beats[0]}-${b.beats[1]} — FIX: one beat per story step (depart, danger, climax, arrive, the title card, resolve)`);
  const path: string[] = [];
  for (const s of p.ex.shots) if (s.tier && path[path.length - 1] !== s.tier) path.push(s.tier);
  if (path.join(">") !== b.tier_path.join(">")) add("PAPER_JOURNEY_TIERS", ["K7"], `the shots run tiers ${path.join(" > ") || "(none)"}; a journey runs ${b.tier_path.join(" > ")} once — FIX: shot tiers in that order (map high, landing set, inside the tale)`);
  const travelS = j.travel.duration_s + (j.travel.land_s ?? 0);
  const firstTale = p.segments.find((s) => s.kind === "tale");
  const lastTravel = Math.max(0, ...p.ex.shots.filter((s) => s.tier !== taleTier(b)).map((s) => s.f1));
  if (Math.abs(lastTravel / p.fps - travelS) > 1 / p.fps) add("PAPER_JOURNEY_SEAM", ["K7"], `the travel shots end at ${(lastTravel / p.fps).toFixed(2)} s but the flight + set run ${travelS} s — FIX: travel.duration_s + land_s = the last travel shot's end`);
  if (firstTale && Math.abs(firstTale.f0 - lastTravel) > 0) add("PAPER_JOURNEY_SEAM", ["K7"], `the tale starts at f${firstTale.f0}, the travel ends at f${lastTravel} — FIX: the first tale shot starts where the set stage ends`, firstTale.f0);
  // the tale: a known fixture, each tale shot names one of its shots and fits inside it
  const fx = talePlayable(j.tale?.fixture ?? "");
  if (!taleFixtureNames(b).includes(j.tale?.fixture ?? "") || !fx) add("PAPER_JOURNEY_TALE", ["K7"], `tale fixture "${j.tale?.fixture ?? ""}" — FIX: one of ${taleFixtureNames(b).join(", ")} ("tale:<id>" = src/lab/paperworld/tales/<id>/tale.json)`);
  else for (const s of p.segments) if (s.kind === "tale") {
    const k = fx.ids.indexOf(String(s.fixtureShot)), run = (s.f1 - s.f0) * (fx.fps / p.fps);
    // the tale shot the playhead is in at this segment's first frame
    let at = 0;
    while (at < fx.ids.length - 1 && s.fixtureF0 >= fx.starts[at + 1]) at++;
    if (k < 0) add("PAPER_JOURNEY_TALE", ["K7"], `tale shot ${s.shot} plays ${s.fixture} shot "${s.fixtureShot}", which it does not have — FIX: tale.shots["${s.shot}"] = one of ${fx.ids.join(", ")}`, s.f0);
    else if (fx.oner && k !== at) add("PAPER_JOURNEY_TALE", ["K7"], `tale shot ${s.shot} maps to ${s.fixture} shot ${s.fixtureShot}, but the oner is in shot ${fx.ids[at]} there (it continues, never cuts) — FIX: tale.shots["${s.shot}"] = ${fx.ids[at]}`, s.f0);
    else if (fx.oner ? s.fixtureF0 + run > fx.total : run > fx.lens[k]) add("PAPER_JOURNEY_TALE", ["K7"], `tale shot ${s.shot} runs ${((s.f1 - s.f0) / p.fps).toFixed(2)} s, past the end of ${s.fixture} ${fx.oner ? `(${((fx.total - s.fixtureF0) / fx.fps).toFixed(2)} s left from shot ${s.fixtureShot})` : `shot ${s.fixtureShot} (${(fx.lens[k] / fx.fps).toFixed(2)} s)`} — FIX: a shorter window${fx.oner ? " or a longer tale" : " or two tale shots"}`, s.f0);
  }
  // moods named in the flight exist
  for (const k of j.travel.mood_keys ?? []) if (!MOODS.moods[k.mood]) add("PAPER_JOURNEY_SCHEMA", ["K7"], `mood key "${k.mood}" is no mood — FIX: one of ${Object.keys(MOODS.moods).join(", ")}`);
  if (!j.title_card) add("PAPER_NO_TITLE_CARD", ["A5"], "no in-set title card — FIX: title_card { text, sub, t: [t0, t1] inside the set stage }");
  // I7: the words on screen (subtitles) are readable and the narration carries the film
  const S = b.subtitles, D = GRAMMAR.dialogue;
  for (const c of p.subtitles) {
    // on screen as src/core/Subtitles.tsx shows it: lead_s before the first word to hold_s after the last
    const dur = c.e - c.s + S.lead_s + S.hold_s, cps = c.text.replace(/\s+/g, "").length / Math.max(1e-3, dur);
    if (dur < S.min_on_s) add("PAPER_SUBTITLE_FLASH", ["I7"], `subtitle "${c.text}" is on ${dur.toFixed(2)} s < ${S.min_on_s} s — FIX: reword the line so its last chunk keeps 2+ words (chunks of ${S.max_words} words / ${S.max_chars} chars), or a slower line`, Math.round(c.s * p.fps));
    if (cps > S.max_cps) add("PAPER_SUBTITLE_FAST", ["I7"], `subtitle "${c.text}" reads at ${cps.toFixed(1)} chars/s > ${S.max_cps} — FIX: fewer words in that line`, Math.round(c.s * p.fps));
    if (c.text.length > S.max_chars && !c.text.includes(" ")) add("PAPER_SUBTITLE_LONG", ["I7"], `subtitle word "${c.text}" is ${c.text.length} chars > ${S.max_chars} — FIX: a shorter word`);
  }
  const narr = p.ex.dialogue.filter((c) => c.who === D.narrator);
  const cover = narr.reduce((s, c) => s + (c.f1 - c.f0), 0) / Math.max(1, p.frames);
  if (cover < S.narration_cover_min) add("PAPER_NARRATION_THIN", ["I7"], `the narrator speaks ${(cover * 100).toFixed(0)}% of the film (< ${S.narration_cover_min * 100}%) — FIX: a narrator line on more beats (who: "${D.narrator}")`);
  for (const c of p.ex.dialogue) if (c.f0 > p.frames - S.tail_s * p.fps) add("PAPER_SUBTITLE_TAIL", ["I7"], `${c.who}'s line "${c.text}" starts at f${c.f0}, inside the last ${S.tail_s} s — FIX: say it earlier`, c.f0);
  return out;
}

/** Deliberately broken journeys: each must raise its code (the gate tests itself). good = the fixture journey. */
export function journeySelfTest(good: JourneyScene, b: JourneyBands = JOURNEY): { name: string; want: string; got: string[] }[] {
  const clone = () => JSON.parse(JSON.stringify(good)) as JourneyScene;
  const res: { name: string; want: string; got: string[] }[] = [];
  const v = (name: string, want: string, mut: (j: JourneyScene) => void) => { const j = clone(); mut(j); res.push({ name, want, got: checkJourney(j, b).map((i) => i.code) }); };
  res.push({ name: "fixture journey is clean", want: "", got: checkJourney(clone(), b).map((i) => i.code) });
  v("too long", "PAPER_JOURNEY_RUNTIME", (j) => { const last = j.beats[j.beats.length - 1], s = last.shots[last.shots.length - 1]; if (s.t) s.t = [s.t[0], s.t[0] + 20]; });
  v("too few beats", "PAPER_JOURNEY_BEATS", (j) => { j.beats = j.beats.slice(0, 2).concat(j.beats.slice(-1)); });
  v("never enters the tale", "PAPER_JOURNEY_TIERS", (j) => { for (const bt of j.beats) for (const s of bt.shots) if (s.tier === taleTier(b)) s.tier = "B"; });
  v("a 3 s flight over the map", "PAPER_JOURNEY_TIER_TIME", (j) => { for (const bt of j.beats) for (const x of bt.shots) if (x.tier === "A") x.tier = "B"; const a = j.beats[0].shots[0]; a.tier = "A"; });
  v("travel and tale do not meet", "PAPER_JOURNEY_SEAM", (j) => { j.travel.land_s = (j.travel.land_s ?? 0) - 2; });
  v("tale shot the fixture lacks", "PAPER_JOURNEY_TALE", (j) => { const k = Object.keys(j.tale.shots)[0]; j.tale.shots[k] = 99; });
  v("unknown tale fixture", "PAPER_JOURNEY_TALE", (j) => { j.tale.fixture = "Z"; });
  v("unknown tale.json", "PAPER_JOURNEY_TALE", (j) => { j.tale.fixture = "tale:nope"; });
  v("no title card", "PAPER_NO_TITLE_CARD", (j) => { delete j.title_card; });
  { const aired: OpeningWorld = { last_region: "jawa_tengah", episodes: [{ slug: "ep1" }] }, fresh: OpeningWorld = { last_region: null, episodes: [] };
    const o = (name: string, want: string, ws: OpeningWorld, mut: (j: JourneyScene) => void) => { const j = clone(); mut(j); res.push({ name, want, got: checkJourney(j, b, ws).map((i) => i.code) }); };
    o("no opening", "PAPER_OPENING_MISSING", aired, (j) => { delete j.opening; });
    o("studio after episode 1", "PAPER_OPENING_STUDIO_REUSE", aired, (j) => { j.opening = "studio"; });
    o("depart before any episode", "PAPER_OPENING_DEPART_MISMATCH", fresh, (j) => { j.opening = "depart"; });
    o("depart from elsewhere", "PAPER_OPENING_DEPART_MISMATCH", aired, (j) => { j.opening = "depart"; j.travel.from = [100, -1]; }); }
  v("no travel block", "PAPER_JOURNEY_SCHEMA", (j) => { delete (j as Partial<JourneyScene>).travel; });
  v("flies to no pin", "PAPER_JOURNEY_SCHEMA", (j) => { j.travel.to = "atlantis"; });
  v("a mood that does not exist", "PAPER_JOURNEY_SCHEMA", (j) => { j.travel.mood_keys = [{ t: 1, mood: "gloomy" }]; });
  v("narrator silent", "PAPER_NARRATION_THIN", (j) => { for (const bt of j.beats) bt.lines = (bt.lines ?? []).filter((l) => l.who !== GRAMMAR.dialogue.narrator); });
  v("a word flashes by", "PAPER_SUBTITLE_FLASH", (j) => { j.beats[0].lines = [{ who: GRAMMAR.dialogue.narrator, text: "Di balik awan, Sumatra terbentang luas sekali, ya.", emotion: "calm", at: 0.3 }]; });
  v("a line too fast to read", "PAPER_SUBTITLE_FAST", (j) => { j.beats[0].lines = [{ who: GRAMMAR.dialogue.narrator, text: "Pemberangkatan internasional.", emotion: "calm", at: 0.3 }]; });
  v("a line at the very end", "PAPER_SUBTITLE_TAIL", (j) => { const last = j.beats[j.beats.length - 1]; const s = last.shots[last.shots.length - 1]; const end = s.t ? s.t[1] : 0; const st = last.shots[0].t ? last.shots[0].t[0] : 0; last.lines = [...(last.lines ?? []), { who: GRAMMAR.dialogue.narrator, text: "Tamat.", emotion: "calm", at: end - st - 0.3 }]; });
  return res;
}
