// Paper-world beat sheet (MASTER_PLAN phase 8, findings A1 A2 F2 G3 K3): the one thing an LLM writes for a scene.
//   beats[]   each beat = an arc role (depart / danger / climax / arrive / resolve, config/paper_quality.json
//             story.arc_roles), an event (who does what) and its shots
//   shots[]   each shot = paperShot ShotSpec (size, move, tier, anchor, giant) + its length (s) or its window on a
//             driven timeline (t: [t0, t1], e.g. the travel plan), the transition INTO it, and where it is (place)
// expandBeats turns the sheet into a timed shot list (frames), a board (one still per beat, K3) and the story view the
// scene-data gate reads (checkStory: a beat event per shot, the arc). checkBeats is the data gate: schema, arc order,
// size variety, rhythm, and transitions (a tier change needs a tagged transition, a "move" transition needs one map).
import { ANGLES, GRAMMAR, type ShotGrammar, type ShotSpec } from "./paperShot";
import { TIERS, type TiersDoc } from "./paperTiers";
import castJson from "../../config/paper_characters.json";

/** who can speak and which faces they print (config/paper_characters.json: characters, face_print.expressions) */
const CAST_DOC = castJson as unknown as { characters: Record<string, unknown>; face_print: { expressions: Record<string, unknown> }; dialogue: { emotion: Record<string, { expression: string }> } };
/** speakers, printed faces and the voice emotions -> face map (the one map, shared with the lip sync of phase 6) */
export type CastNames = { speakers: string[]; expressions: string[]; emotions: Record<string, string> };
export const CAST_NAMES: CastNames = {
  speakers: Object.keys(CAST_DOC.characters).filter((k) => !k.startsWith("_")),
  expressions: Object.keys(CAST_DOC.face_print.expressions).filter((k) => k !== "blink" && !k.startsWith("_")),
  emotions: Object.fromEntries(Object.entries(CAST_DOC.dialogue.emotion).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [k, v.expression])),
};
/** one aligned word, the shape of the repo's voice/words.json (paperCharacter DialogueWord) */
export type BeatWord = { word: string; s: number; e: number; speaker: string; emotion: string; line: number };

export type BeatShot = ShotSpec & {
  /** seconds (story timeline); ignored when t is given */
  s?: number;
  /** window on a driven timeline, seconds [t0, t1) */
  t?: [number, number];
  /** transition INTO this shot (grammar.transitions); none = continuous with the shot before */
  transition?: string;
  /** where the shot is: "map" = the giant map / table, else a pin or set id */
  place?: string;
  /** the shot's own event; else the beat's */
  event?: string;
  /** what the lens frames: a cast id, "vehicle", or "landscape" */
  subject?: string;
};
/** one spoken line: who says it, the words (the mouth runs for their length), the feeling (-> the face) and,
 * optionally, when it starts (seconds into the beat; default = after the line before) */
export type BeatLine = { who: string; text: string; emotion: string; at?: number };
export type Beat = { id: string; role?: string; event: string; shots: BeatShot[]; /** index of the beat's board shot */ key_shot?: number; lines?: BeatLine[] };
/** a timed line: drives the speaker's printed mouth (talking) and expression from f0 to f1 */
export type DialogueCue = { beat: string; who: string; text: string; emotion: string; expression: string | null; f0: number; f1: number; beatF1: number };
export type BeatSheet = { beats: Beat[] };
export type TimedShot = BeatShot & { beat: string; role?: string; event: string; f0: number; f1: number };
export type BoardFrame = { beat: string; role?: string; shot: string; frame: number; event: string };
export type Expanded = { fps: number; frames: number; shots: TimedShot[]; board: BoardFrame[]; dialogue: DialogueCue[]; story: { shots: { id: string; beat: { event: string } }[]; arc: { role: string; shots: string[] }[] } };
export type BeatIssue = { code: string; finding: string[]; msg: string; shot?: string };

/** The sheet -> timed shots + board + story view. */
export function expandBeats(sheet: BeatSheet, fps: number, g: ShotGrammar = GRAMMAR): Expanded {
  const shots: TimedShot[] = [];
  let tCursor = 0;
  for (const b of sheet.beats) for (const s of b.shots) {
    const t0 = s.t ? s.t[0] : tCursor;
    const t1 = s.t ? s.t[1] : t0 + (s.s ?? g.beats.shot_s);
    tCursor = t1;
    shots.push({ ...s, beat: b.id, role: b.role, event: s.event ?? b.event, f0: Math.round(t0 * fps), f1: Math.round(t1 * fps) });
  }
  const board: BoardFrame[] = sheet.beats.map((b) => {
    const hero = b.shots[Math.min(b.key_shot ?? 0, b.shots.length - 1)];
    const ts = shots.find((x) => x.beat === b.id && x.id === hero?.id);
    const frame = ts ? Math.round(ts.f0 + g.beats.board_key * Math.max(0, ts.f1 - ts.f0 - 1)) : 0;
    return { beat: b.id, role: b.role, shot: hero?.id ?? "", frame, event: b.event };
  });
  const arc = sheet.beats.filter((b) => b.role).map((b) => ({ role: b.role as string, shots: b.shots.map((s) => s.id) }));
  // dialogue: each line's mouth window, one after the other inside its beat
  const D = g.dialogue, dialogue: DialogueCue[] = [];
  for (const b of sheet.beats) {
    const own = shots.filter((x) => x.beat === b.id);
    if (!own.length || !b.lines?.length) continue;
    const bf0 = Math.min(...own.map((x) => x.f0)), bf1 = Math.max(...own.map((x) => x.f1));
    let cursor = bf0 + Math.round(D.lead_in_s * fps);
    for (const l of b.lines) {
      const f0 = l.at !== undefined ? bf0 + Math.round(l.at * fps) : cursor;
      const words = (l.text ?? "").trim().split(/\s+/).filter(Boolean).length;
      const f1 = f0 + Math.max(1, Math.round((words / (l.who === D.narrator ? D.narrator_words_per_s : D.words_per_s)) * fps));
      cursor = f1 + Math.round(D.gap_s * fps);
      dialogue.push({ beat: b.id, who: l.who, text: l.text, emotion: l.emotion, expression: expressionOf(l.emotion, g), f0, f1, beatF1: bf1 });
    }
  }
  return {
    fps, frames: shots.length ? Math.max(...shots.map((s) => s.f1)) : 0, shots, board, dialogue,
    story: { shots: shots.map((s) => ({ id: s.id, beat: { event: s.event } })), arc },
  };
}

/** a line's emotion -> a printed expression: the voice emotions of config/paper_characters.json dialogue.emotion
 * (the same map the lip sync uses), or an expression name itself */
export function expressionOf(emotion: string, _g: ShotGrammar = GRAMMAR, cast: CastNames = CAST_NAMES): string | null {
  const e = (emotion ?? "").trim().toLowerCase();
  const x = cast.emotions[e] ?? e;
  return cast.expressions.includes(x) ? x : null;
}
/** The beat lines as aligned words (seconds) until a voice track exists: each line's words share its window evenly,
 * longer words longer. Feed them to paperCharacter dialoguePose(t, words, who) and the mouth opens per syllable,
 * the face takes the line's emotion. A real voice/words.json replaces this with no change to the sheet. */
export function beatWords(ex: Expanded): BeatWord[] {
  const out: BeatWord[] = [];
  ex.dialogue.forEach((c, line) => {
    const ws = c.text.trim().split(/\s+/).filter(Boolean);
    const len = ws.map((w) => Math.max(1, w.replace(/[^\p{L}\p{N}]/gu, "").length));
    const tot = len.reduce((a, b) => a + b, 0), s0 = c.f0 / ex.fps, span = (c.f1 - c.f0) / ex.fps;
    let acc = 0;
    ws.forEach((w, i) => { const s = s0 + (span * acc) / tot; acc += len[i]; out.push({ word: w, s, e: s0 + (span * acc) / tot, speaker: c.who, emotion: c.emotion, line }); });
  });
  return out;
}
/** The face a speaker shows at frame f: the line they speak (mouth runs) or the last line's feeling, held to the end
 * of its beat; null = no line drives them (their action's own face). */
export function faceAt(cues: DialogueCue[], who: string, f: number): { expression: string; talking: boolean } | null {
  let held: DialogueCue | null = null;
  for (const c of cues) {
    if (c.who !== who || c.f0 > f || f >= c.beatF1) continue;
    if (f < c.f1 && c.expression) return { expression: c.expression, talking: true };
    if (!held || c.f0 > held.f0) held = c;
  }
  return held?.expression ? { expression: held.expression, talking: false } : null;
}

const sizeClass = (s: string, g: ShotGrammar, edges: [number, number]) => {
  const h = g.sizes[s]?.subject_h;
  if (h === null || h === undefined) return null;
  return h < edges[0] ? "wide" : h < edges[1] ? "medium" : "close";
};

/**
 * The beat sheet's data gate.
 * roles = config/paper_quality.json story.arc_roles; edges / classesMin = scene.shot_size_edges / shot_size_classes_min;
 * refMeanShot = reference bench mean_shot_s (rhythm).
 */
export function checkBeats(sheet: BeatSheet, fps: number, bands: { roles: string[]; edges: [number, number]; classesMin: number; refMeanShot?: number }, g: ShotGrammar = GRAMMAR, tiers: TiersDoc = TIERS): BeatIssue[] {
  const out: BeatIssue[] = [];
  const schema = (msg: string, shot?: string, finding = ["A1"]) => out.push({ code: "PAPER_BEAT_SCHEMA", finding, msg, shot });
  if (!sheet.beats?.length) { schema("no beats — FIX: beats[] = { id, role, event, shots[] }", undefined, ["A2"]); return out; }
  const ids = new Set<string>();
  for (const b of sheet.beats) {
    if (!b.event?.trim()) schema(`beat ${b.id}: no event — FIX: event = who does what (a wave hits, the lead points)`);
    if (!b.shots?.length) schema(`beat ${b.id}: no shots — FIX: at least one shot per beat`, undefined, ["A2"]);
    if (b.role && !bands.roles.includes(b.role)) schema(`beat ${b.id}: unknown role "${b.role}" — FIX: one of ${bands.roles.join(", ")}`, undefined, ["A2"]);
    for (const s of b.shots ?? []) {
      if (ids.has(s.id)) schema(`shot id ${s.id} used twice — FIX: unique shot ids`, s.id);
      ids.add(s.id);
      if (!g.sizes[s.size]) schema(`shot ${s.id}: unknown size "${s.size}" — FIX: one of ${Object.keys(g.sizes).join(", ")}`, s.id, ["F2"]);
      if (!g.moves[s.move]) schema(`shot ${s.id}: unknown move "${s.move}" — FIX: one of ${Object.keys(g.moves).join(", ")}`, s.id, ["F3"]);
      if (s.anchor && !g.anchors[s.anchor]) schema(`shot ${s.id}: unknown anchor "${s.anchor}" — FIX: one of ${Object.keys(g.anchors).join(", ")}`, s.id, ["F5"]);
      if (s.view && !(s.view in g.views.deg)) schema(`shot ${s.id}: unknown view "${s.view}" — FIX: one of ${Object.keys(g.views.deg).join(", ")}`, s.id, ["F5"]);
      if (s.angle && !(s.angle in ANGLES)) schema(`shot ${s.id}: unknown angle "${s.angle}" — FIX: one of ${Object.keys(ANGLES).join(", ")}`, s.id, ["G5"]);
      if (s.tier && !tiers.tiers[s.tier]) schema(`shot ${s.id}: unknown tier "${s.tier}" — FIX: A, B or C`, s.id, ["G5"]);
      if (s.transition && !g.transitions[s.transition] && !tiers.aliases?.[s.transition]) out.push({ code: "PAPER_TRANSITION_UNKNOWN", finding: ["G3"], shot: s.id, msg: `shot ${s.id}: unknown transition "${s.transition}" — FIX: one of ${Object.keys(g.transitions).join(", ")}` });
      if (s.t && !(s.t[1] > s.t[0])) schema(`shot ${s.id}: window t [${s.t}] is empty — FIX: t = [start, end) seconds`, s.id);
    }
  }
  // arc: every role, in order
  const roles = sheet.beats.map((b) => b.role).filter((r): r is string => !!r);
  const miss = bands.roles.filter((r) => !roles.includes(r));
  if (miss.length) out.push({ code: "PAPER_NO_ARC", finding: ["A2"], msg: `the beat sheet misses arc role(s) ${miss.join(", ")} — FIX: beats with role ${bands.roles.join(" -> ")}` });
  const order = roles.map((r) => bands.roles.indexOf(r)).filter((i) => i >= 0);
  if (order.some((v, i) => i > 0 && v < order[i - 1])) out.push({ code: "PAPER_ARC_ORDER", finding: ["A2"], msg: `arc roles run ${roles.join(" -> ")}; the arc is ${bands.roles.join(" -> ")} — FIX: reorder the beats` });
  const ex = expandBeats(sheet, fps, g);
  // windows on a driven timeline: no gaps, no overlaps (every frame belongs to one shot)
  const windowed = ex.shots.filter((s) => s.t);
  if (windowed.length && windowed.length !== ex.shots.length) schema("some shots give a window t and some a length s — FIX: one or the other for the whole sheet");
  for (let i = 1; i < ex.shots.length; i++) {
    const a = ex.shots[i - 1], b = ex.shots[i];
    if (b.f0 !== a.f1) schema(`shots ${a.id} -> ${b.id}: ${b.f0 > a.f1 ? `a gap of ${b.f0 - a.f1}` : `an overlap of ${a.f1 - b.f0}`} frame(s) — FIX: each shot starts where the last ended`, b.id, ["K3"]);
  }
  // size variety (F2), declared
  const cls = new Set(ex.shots.map((s) => sizeClass(s.size, g, bands.edges)).filter((c) => !!c));
  if (cls.size < bands.classesMin) out.push({ code: "PAPER_SHOT_SIZE_FLAT", finding: ["F2"], msg: `the beat sheet uses ${cls.size} shot-size class(es) (${[...cls].join(", ") || "none"}) < ${bands.classesMin} — FIX: mix wide / medium / close across the beats` });
  // rhythm (F2): mean shot length vs the reference
  if (bands.refMeanShot && ex.shots.length) {
    const mean = ex.shots.reduce((s, x) => s + (x.f1 - x.f0), 0) / ex.shots.length / fps;
    if (mean > bands.refMeanShot * g.beats.rhythm_ratio_max) out.push({ code: "PAPER_SHOT_RHYTHM_SLOW", finding: ["F2"], msg: `mean shot ${mean.toFixed(2)} s > ${g.beats.rhythm_ratio_max} x the reference ${bands.refMeanShot} s — FIX: split long shots by beat (grammar beats.shot_s ${g.beats.shot_s} s)` });
  }
  // dialogue (D1): a known speaker, words, a feeling the face can print; the line fits its beat, no cross-talk
  for (const b of sheet.beats) for (const l of b.lines ?? []) {
    if (!CAST_NAMES.speakers.includes(l.who) && l.who !== g.dialogue.narrator) schema(`beat ${b.id}: line by unknown speaker "${l.who}" — FIX: one of ${[...CAST_NAMES.speakers, g.dialogue.narrator].join(", ")} (config/paper_characters.json; ${g.dialogue.narrator} = the voice-over)`, undefined, ["D1", "A1"]);
    if (!l.text?.trim()) schema(`beat ${b.id}: a line by ${l.who} has no words — FIX: text = what they say (the mouth runs for its length)`, undefined, ["D1", "A1"]);
    if (!expressionOf(l.emotion, g)) schema(`beat ${b.id}: ${l.who}'s line feels "${l.emotion}", which no printed face shows — FIX: one of ${[...Object.keys(CAST_NAMES.emotions), ...CAST_NAMES.expressions].filter((x, i, a) => a.indexOf(x) === i).join(", ")} (config/paper_characters.json dialogue.emotion)`, undefined, ["D1", "A1"]);
  }
  for (const c of ex.dialogue) {
    if (c.f1 > c.beatF1) out.push({ code: "PAPER_DIALOGUE_OVERFLOW", finding: ["D1", "K3"], msg: `beat ${c.beat}: ${c.who}'s line "${c.text}" runs to f${c.f1}, past the beat's end f${c.beatF1} (${c.who === g.dialogue.narrator ? g.dialogue.narrator_words_per_s : g.dialogue.words_per_s} words/s) — FIX: fewer words, a longer shot, or split it over the next beat` });
  }
  for (let i = 0; i < ex.dialogue.length; i++) for (let j = i + 1; j < ex.dialogue.length; j++) {
    const a = ex.dialogue[i], b = ex.dialogue[j];
    if (a.f0 < b.f1 && b.f0 < a.f1) out.push({ code: "PAPER_DIALOGUE_OVERLAP", finding: ["D1"], msg: `${a.who} ("${a.text}") and ${b.who} ("${b.text}") speak at once (f${Math.max(a.f0, b.f0)}-${Math.min(a.f1, b.f1)}) — FIX: one line at a time (drop at, or move one later)` });
  }
  // one cloud bank per flight (iky 2026-12-15): a wipe on more than one shot boundary is spam, not a transition
  // the plane ride only (tiers A/B): the door into the tale (B -> C, C) is the tale's own business
  const wipes = ex.shots.filter((b, i) => i > 0 && b.tier !== "C" && b.transition && g.transitions[tiers.aliases?.[b.transition] ?? b.transition]?.kind === "wipe");
  if (wipes.length > 1) out.push({ code: "PAPER_CLOUD_SPAM", finding: ["G3"], shot: wipes[1].id, msg: `${wipes.length} wipe transitions (shots ${wipes.map((w) => w.id).join(", ")}): the cloud bank appears ONCE, on the T-A -> T-B cut only — FIX: transition "cut" on every other shot boundary (the montage skip and the map -> landing set are hard cuts)` });
  // transitions between consecutive shots (G3, G5)
  for (let i = 1; i < ex.shots.length; i++) {
    const a = ex.shots[i - 1], b = ex.shots[i];
    const name = b.transition ? (tiers.aliases?.[b.transition] ?? b.transition) : null;
    const def = name ? g.transitions[name] : null;
    const tierChange = a.tier && b.tier && a.tier !== b.tier;
    const placeChange = (a.place ?? "") !== (b.place ?? "");
    if (tierChange) {
      const ok = (tiers.transitions[`${a.tier}>${b.tier}`] ?? []) as string[];
      if (!name || !ok.includes(name)) out.push({ code: "PAPER_TIER_HARD_CUT", finding: ["G5"], shot: b.id, msg: `shots ${a.id} -> ${b.id}: tier ${a.tier} -> ${b.tier} by ${name ?? "a plain cut"}; this tier change takes ${ok.join(" / ") || "(none listed)"} — FIX: transition on shot ${b.id}` });
    } else if (placeChange && (!def || def.kind === "cut") && !(a.place === "map" && a.tier === "B" && b.tier === "B")) {
      // (iky 2026-12-15, ref nicomeetsirrens: one cloud only, on the T-A -> T-B cut) the low approach -> landing set inside
      // T-B is a hard cut on the descending plane (match on action), never a second cloud bank
      out.push({ code: "PAPER_TRANSITION_MISSING", finding: ["G3"], shot: b.id, msg: `shots ${a.id} -> ${b.id}: the place changes (${a.place ?? "?"} -> ${b.place ?? "?"}) on a plain cut — FIX: a sweep (${Object.entries(g.transitions).filter(([, d]) => d.kind === "wipe").map(([k]) => k).join(" / ")}) or travel_sweep on one map` });
    }
    if (def?.kind === "move" && def.same_map && placeChange && !(a.place === "map" || b.place === "map")) out.push({ code: "PAPER_TRANSITION_OFF_MAP", finding: ["G3"], shot: b.id, msg: `shots ${a.id} -> ${b.id}: ${name} is a camera move across one map / table, but ${a.place} -> ${b.place} are separate sets — FIX: a sweep (wipe) or a gate / title card` });
  }
  return out;
}

/** Synthetic sheets: a good one passes, every broken variant raises its code. */
export function beatsSelfTest(fps = 30, bands = { roles: ["depart", "danger", "climax", "arrive", "resolve"], edges: [0.2, 0.45] as [number, number], classesMin: 2, refMeanShot: 3.51 } as { roles: string[]; edges: [number, number]; classesMin: number; refMeanShot?: number }): { name: string; want: string; got: string[] }[] {
  const shot = (id: string, o: Partial<BeatShot> = {}): BeatShot => ({ id, size: "medium", move: "push_in", tier: "C", place: "kampung", ...o });
  const good = (): BeatSheet => ({ beats: [
    { id: "b1", role: "depart", event: "Kirana pushes the boat off the sand", shots: [shot("1", { size: "wide", move: "crane_down" })] },
    { id: "b2", role: "danger", event: "a wave rises over the bow", shots: [shot("2", { move: "track_left" }), shot("3", { size: "close", giant: true })] },
    { id: "b3", role: "climax", event: "the wave breaks; Kancil holds the mast", shots: [shot("4", { size: "close", move: "tilt_up" })] },
    { id: "b4", role: "arrive", event: "the boat touches the beach of the island", shots: [shot("5", { size: "wide", move: "pull_out", place: "pantai", transition: "wave_sweep" })] },
    { id: "b5", role: "resolve", event: "Kirana looks back at the sea and smiles", shots: [shot("6", { size: "medium", move: "hold", place: "pantai" })], lines: [{ who: CAST_NAMES.speakers[0], text: "kita sampai", emotion: "tender_soft" }] },
  ] });
  const codes = (s: BeatSheet) => { const c = Array.from(new Set(checkBeats(s, fps, bands).map((i) => i.code))); return c.length ? c : ["(none)"]; };
  const res: { name: string; want: string; got: string[] }[] = [];
  const v = (name: string, want: string, f: (s: BeatSheet) => void) => { const s = good(); f(s); res.push({ name, want, got: codes(s) }); };
  v("good sheet", "(none)", () => {});
  // the line drives the face: talking while it runs, its feeling held after, nothing once the beat is over
  {
    const ex = expandBeats(good(), fps), c = ex.dialogue[0], who = CAST_NAMES.speakers[0];
    const a = faceAt(ex.dialogue, who, c.f0), b = faceAt(ex.dialogue, who, c.f1), z = faceAt(ex.dialogue, who, c.beatF1);
    const ok = a?.talking === true && a.expression === expressionOf("tender_soft") && b?.talking === false && b.expression === a.expression && z === null;
    res.push({ name: "a line drives mouth + face", want: "(none)", got: ok ? ["(none)"] : [`faceAt ${JSON.stringify([a, b, z])}`] });
    const w = beatWords(ex), t0 = c.f0 / fps, t1 = c.f1 / fps;
    const wok = w.length === 2 && w[0].speaker === who && Math.abs(w[0].s - t0) < 1e-9 && Math.abs(w[1].e - t1) < 1e-9 && w[0].e <= w[1].s + 1e-9 && w[0].emotion === "tender_soft";
    res.push({ name: "lines as aligned words for the lip sync", want: "(none)", got: wok ? ["(none)"] : [`beatWords ${JSON.stringify(w)}`] });
  }
  v("a beat with no event", "PAPER_BEAT_SCHEMA", (s) => { s.beats[1].event = ""; });
  v("line by a stranger", "PAPER_BEAT_SCHEMA", (s) => { s.beats[0].lines = [{ who: "nobody", text: "halo", emotion: "happy" }]; });
  v("a feeling no face prints", "PAPER_BEAT_SCHEMA", (s) => { s.beats[0].lines = [{ who: CAST_NAMES.speakers[0], text: "halo", emotion: "smug" }]; });
  v("a line longer than its beat", "PAPER_DIALOGUE_OVERFLOW", (s) => { s.beats[0].lines = [{ who: CAST_NAMES.speakers[0], text: Array(60).fill("kata").join(" "), emotion: "happy" }]; });
  v("two speak at once", "PAPER_DIALOGUE_OVERLAP", (s) => { s.beats[0].lines = [{ who: CAST_NAMES.speakers[0], text: "ayo kita pergi", emotion: "excited", at: 0 }, { who: CAST_NAMES.speakers[1], text: "tunggu aku", emotion: "worried", at: 0.3 }]; });
  v("unknown view", "PAPER_BEAT_SCHEMA", (s) => { s.beats[0].shots[0].view = "overhead"; });
  v("unknown angle", "PAPER_BEAT_SCHEMA", (s) => { (s.beats[0].shots[0] as { angle?: string }).angle = "dutch"; });
  v("unknown move", "PAPER_BEAT_SCHEMA", (s) => { s.beats[0].shots[0].move = "whip"; });
  v("no climax", "PAPER_NO_ARC", (s) => { s.beats.splice(2, 1); });
  v("resolve before arrive", "PAPER_ARC_ORDER", (s) => { [s.beats[3], s.beats[4]] = [s.beats[4], s.beats[3]]; s.beats[3].shots[0].transition = "wave_sweep"; s.beats[4].shots[0].transition = undefined; });
  v("every shot medium", "PAPER_SHOT_SIZE_FLAT", (s) => { for (const b of s.beats) for (const x of b.shots) x.size = "medium"; });
  v("8 s shots", "PAPER_SHOT_RHYTHM_SLOW", (s) => { for (const b of s.beats) for (const x of b.shots) x.s = 8; });
  v("new place on a plain cut", "PAPER_TRANSITION_MISSING", (s) => { s.beats[3].shots[0].transition = undefined; });
  v("a second cloud bank", "PAPER_CLOUD_SPAM", (s) => { s.beats[1].shots[1].transition = "cloud_sweep"; s.beats[1].shots[1].place = "laut"; s.beats[2].shots[0].place = "laut"; s.beats[3].shots[0].transition = "cloud_sweep"; for (const b of s.beats.slice(0, 4)) for (const x of b.shots) x.tier = "A"; });
  v("map_low -> landing set on a hard cut (T-B)", "(none)", (s) => { for (const b of s.beats) for (const x of b.shots) x.tier = "B"; s.beats[2].shots[0].place = "map"; s.beats[1].shots[1].place = "map"; s.beats[1].shots[0].place = "map"; s.beats[0].shots[0].place = "map"; s.beats[3].shots[0].transition = "cut"; });
  v("unknown transition", "PAPER_TRANSITION_UNKNOWN", (s) => { s.beats[3].shots[0].transition = "spin_wipe"; });
  v("tier C -> B on a cut", "PAPER_TIER_HARD_CUT", (s) => { s.beats[3].shots[0].tier = "B"; s.beats[3].shots[0].transition = "cut"; });
  v("travel_sweep between two sets", "PAPER_TRANSITION_OFF_MAP", (s) => { s.beats[3].shots[0].transition = "travel_sweep"; });
  v("windows with a gap", "PAPER_BEAT_SCHEMA", (s) => { let t = 0; for (const b of s.beats) for (const x of b.shots) { x.t = [t, t + 2]; t += 2.5; } });
  return res;
}
