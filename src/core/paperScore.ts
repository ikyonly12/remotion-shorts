// Paper-world SCORE SHEET (MASTER_PLAN 6.3, phase 7b): the music is planned from the SAME data as the picture, so any
// LLM that writes a scene gets a score that fits it without writing a note:
//   the tale (pin)            -> its region's instrument palette and scale (config/paper_score.json regions), and the
//                                tale's theme (tales[id].theme, else a theme generated from the id: deterministic)
//   the cuts of the scene     -> the beat grid: each section between two cuts gets a whole number of beats at a bpm
//                                inside tempo.band, so EVERY cut lands on a beat ([PAPER_CUT_OFF_BEAT])
//   the story's beats (arc)   -> intensity 0..1 per frame (anchors + mood energy): which layers play and how loud
//                                ([PAPER_SCORE_ARC]: valley -> climax, the loudness arc the reference has)
//   every cut                 -> an accent (gong + low drum on the beat, a drum roll into it)
// Synthesised by scripts/paper_score.py (CC0, ours), mixed by scripts/paper_sound_mix.py (score bus), gated by
// scripts/qa_paper_sound.py ([PAPER_NO_SCORE], [PAPER_SCORE_REGION_MISMATCH], [PAPER_CUT_OFF_BEAT], [PAPER_SCORE_ARC]).
import scoreJson from "../../config/paper_score.json";
import { PAPER_MAP } from "./paperMap";
import { getMood } from "./paperMood";

type Anchor = { at: string; dt?: number; i: number; why: string };
type Palette = { label: string; scale: string; base_hz: number; lead: string; lead2: string; pulse: string; elaboration: string; hand_drum: string; low_drum: string; gong: string; drone: string; pad: string };
type ScoreDoc = {
  tempo: { default_bpm: number; band: [number, number]; prefer_beats_multiple: number; beats_per_bar: number; phrase_bars: number; cut_tolerance_frames: number };
  arc: { mood_weight: number; mood_pivot: number; smooth_s: number; level_db: [number, number]; min_span_db: number; min_r: number; travel_arc: Anchor[] };
  scales: Record<string, number[]>;
  regions: Record<string, Palette>;
  islands: Record<string, string>;
  tales: Record<string, { theme?: number[]; contour?: string; region?: string; region_reason?: string; why?: string }>;
  /** finer region name (tale.json region) -> map region; resolved before the palette */
  region_alias?: Record<string, string>;
  /** the theme RULE: goal per quarter of the phrase = shapes[contour][q] x peak */
  contours?: { default: string; shapes: Record<string, number[]> };
  /** mood -> contour (every mood has one: qa_paper_sound.py --tales) */
  mood_contour?: Record<string, { contour: string; why?: string } | string>;
};
export const SCORE = scoreJson as unknown as ScoreDoc;

export type ScoreSheet = {
  version: 1; fps: number; frames: number;
  tale: string | null; region: string | null; palette: string; region_reason?: string; seed: number;
  /** the scene's dominant mood and the theme contour it chose (config/paper_score.json mood_contour) */
  mood?: string | null; contour?: string;
  /** scale degrees, one per half beat */
  theme: number[];
  /** [frame, 0..1] keys (linear between) */
  intensity: [number, number][];
  /** seconds; beats[0] = 0; every cut is one of them */
  beats: number[];
  /** bpm of each section between cuts (for the report) */
  sections: { a: number; b: number; beats: number; bpm: number }[];
  /** what the score answers: every cut gets an accent on its beat */
  accents: { t: number; frame: number; kind: string }[];
  /** the arc's anchors as resolved (for the gate and for reading) */
  anchors: { frame: number; i: number; why: string }[];
};

export type ScoreInput = {
  fps: number; frames: number; seed?: number;
  /** pin id of the tale this scene belongs to (or the destination of a travel) */
  tale?: string | null;
  /** region override (else the tale's region) */
  region?: string | null;
  /** cuts of the picture (frames) with a kind: cut, tier_cut, skip, gunungan, dissolve */
  cuts: { frame: number; kind: string }[];
  /** the story's intensity anchors (frame, 0..1) */
  anchors: { frame: number; i: number; why: string }[];
  /** mood keys of the scene (nudge the intensity by the mood's energy) */
  moods: { frame: number; mood: string }[];
};

export function taleRegion(tale: string | null | undefined): string | null {
  if (!tale) return null;
  const pin = PAPER_MAP.pins.find((p) => p.id === tale);
  if (pin) return pin.region;
  return PAPER_MAP.regions.some((r) => r.id === tale) ? tale : null;
}

/** a finer region name (tale.json region, e.g. sulawesi_selatan) -> its map region (config/paper_score.json region_alias) */
export function resolveRegion(region: string | null | undefined, doc: ScoreDoc = SCORE): string | null {
  if (!region) return null;
  return doc.region_alias?.[region] ?? region;
}

/** region id -> its palette key (alias -> its own, else its island's, else _default) */
export function paletteFor(region0: string | null | undefined, doc: ScoreDoc = SCORE): string {
  const region = resolveRegion(region0, doc);
  if (region && doc.regions[region]) return region;
  const isl = PAPER_MAP.regions.find((r) => r.id === region)?.island;
  return (isl && doc.islands[isl]) || doc.islands._default;
}

// mulberry32: a tiny seeded RNG (themes must not change between runs)
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (s: string) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

/** the RULE: the dominant mood's contour, else tales[id].contour, else contours.default (arch) */
export function contourFor(tale: string | null | undefined, mood?: string | null, doc: ScoreDoc = SCORE): string {
  const mc = doc.mood_contour?.[mood ?? ""];
  const fromMood = typeof mc === "string" ? mc : mc?.contour;
  return fromMood || doc.tales[tale ?? ""]?.contour || doc.contours?.default || "arch";
}

/** the mood with the most frames over the scene's mood keys (ties -> the earliest) */
export function dominantMood(moods: { frame: number; mood: string }[], frames: number): string | null {
  if (!moods.length) return null;
  const ks = [...moods].sort((a, b) => a.frame - b.frame);
  const span = new Map<string, number>();
  ks.forEach((k, i) => span.set(k.mood, (span.get(k.mood) ?? 0) + Math.max(0, (i + 1 < ks.length ? ks[i + 1].frame : frames) - k.frame)));
  let best: string | null = null;
  for (const k of ks) if (best === null || span.get(k.mood)! > span.get(best)!) best = k.mood;
  return best;
}

/** the tale's theme from data, else generated BY RULE from its id (seed) inside the scale, walking toward the contour
 *  of its dominant mood per quarter of the phrase, home to the tonic (arch = the original generator, identical) */
export function themeFor(tale: string | null | undefined, scaleLen: number, doc: ScoreDoc = SCORE, mood?: string | null): number[] {
  const t = doc.tales[tale ?? ""];
  if (t?.theme?.length) return [...t.theme];
  const shape = doc.contours?.shapes[contourFor(tale, mood, doc)] ?? [1, 1, 0, 0];
  const r = rng(hash(tale ?? "paper"));
  const peak = scaleLen - 1 + Math.floor(r() * 3);
  const out = [0];
  let d = 0;
  for (let i = 1; i < 15; i++) {
    const q = i < 4 ? 0 : i < 8 ? 1 : i < 11 ? 2 : 3;
    const goal = Math.floor(shape[q] * peak + 0.5);
    const step = r() < 0.7 ? Math.sign(goal - d) : [-1, 0, 1][Math.floor(r() * 3)];
    d = Math.max(-2, Math.min(scaleLen + 2, d + step));
    out.push(d);
  }
  out.push(0);
  return out;
}

/** beats fitted to the cuts: each section between two cuts gets a whole number of beats with its bpm in the band,
 *  nearest the previous section's bpm (the tempo breathes, it does not jump), a multiple of prefer_beats_multiple when one fits */
export function fitBeats(cutsS: number[], totalS: number, doc: ScoreDoc = SCORE) {
  const T = doc.tempo;
  const edges = [0, ...[...new Set(cutsS.filter((c) => c > 0.05 && c < totalS - 0.05))].sort((a, b) => a - b), totalS];
  const beats: number[] = [];
  const sections: ScoreSheet["sections"] = [];
  let prev = T.default_bpm;
  for (let s = 0; s + 1 < edges.length; s++) {
    const a = edges[s], b = edges[s + 1], L = b - a;
    const lo = Math.max(1, Math.ceil((L * T.band[0]) / 60)), hi = Math.max(1, Math.floor((L * T.band[1]) / 60));
    let best = Math.max(1, Math.round((L * prev) / 60)), bestCost = Infinity;
    for (let nb = lo; nb <= hi; nb++) {
      const bpm = (nb * 60) / L;
      const cost = Math.abs(bpm - prev) + (nb % T.prefer_beats_multiple ? 4 : 0);
      if (cost < bestCost) { bestCost = cost; best = nb; }
    }
    const bpm = (best * 60) / L;
    for (let i = 0; i < best; i++) beats.push(+(a + (i * L) / best).toFixed(4));
    sections.push({ a: +a.toFixed(3), b: +b.toFixed(3), beats: best, bpm: +bpm.toFixed(2) });
    prev = bpm;
  }
  return { beats, sections };
}

export function buildScoreSheet(p: ScoreInput, doc: ScoreDoc = SCORE): ScoreSheet {
  const tale = p.tale ?? null;
  const taleReg = taleRegion(tale);
  const entry = doc.tales[tale ?? ""];
  const region = p.region ?? entry?.region ?? taleReg;
  const palette = paletteFor(region, doc);
  const scale = doc.scales[doc.regions[palette].scale];
  const mood = dominantMood(p.moods, p.frames);
  const totalS = p.frames / p.fps;
  const cuts = [...p.cuts].filter((c) => c.frame > 0 && c.frame < p.frames).sort((a, b) => a.frame - b.frame);
  const { beats, sections } = fitBeats(cuts.map((c) => c.frame / p.fps), totalS, doc);

  // intensity: the anchors, nudged by the mood's energy at that frame
  const moodAt = (f: number) => { let m = p.moods[0]?.mood; for (const k of p.moods) if (k.frame <= f) m = k.mood; return m; };
  const A = doc.arc;
  const anchors = [...p.anchors].map((a) => ({ ...a, frame: Math.max(0, Math.min(p.frames, Math.round(a.frame))) })).sort((a, b) => a.frame - b.frame);
  const keys: [number, number][] = anchors.map((a) => {
    const m = moodAt(a.frame);
    const e = m ? getMood(m).energy : A.mood_pivot;
    return [a.frame, +Math.max(0, Math.min(1, a.i + A.mood_weight * (e - A.mood_pivot))).toFixed(3)];
  });
  // one key per frame (two anchors on one frame: their mean), so the curve never jumps
  for (let k = keys.length - 1; k > 0; k--) if (keys[k][0] === keys[k - 1][0]) { keys[k - 1][1] = +((keys[k - 1][1] + keys[k][1]) / 2).toFixed(3); keys.splice(k, 1); }
  if (!keys.length || keys[0][0] > 0) keys.unshift([0, keys[0]?.[1] ?? 0.4]);
  if (keys[keys.length - 1][0] < p.frames) keys.push([p.frames, keys[keys.length - 1][1]]);

  const out: ScoreSheet = {
    version: 1, fps: p.fps, frames: p.frames, tale, region: region ?? null, palette, seed: p.seed ?? hash(tale ?? "paper") % 100000,
    mood, contour: entry?.theme?.length ? "override" : contourFor(tale, mood, doc),
    theme: themeFor(tale, scale.length, doc, mood), intensity: keys, beats, sections,
    accents: cuts.map((c) => ({ t: +(c.frame / p.fps).toFixed(4), frame: c.frame, kind: c.kind })),
    anchors,
  };
  if (entry?.region_reason) out.region_reason = entry.region_reason;
  return out;
}

/** the travel adapter: anchor names (start, reveal, ta_cut, skip, cut, end) resolved from the flight plan */
export function travelScoreInput(plan: {
  spec: { to: string }; frames: number; mapS: number; cutS: number | null; taCutS: number | null; skipS: number | null;
  reveals: { u0: number; u1?: number }[]; progress: (t: number) => number;
}, fps: number, moods: { frame: number; mood: string }[], seed?: number, doc: ScoreDoc = SCORE): ScoreInput {
  const revealS = (() => {
    // the reveal anchor = the middle of the climb (the high view), not its first frame
    const r = plan.reveals[0] as { u0: number; u1?: number } | undefined;
    if (!r) return null;
    const um = (r.u0 + (r.u1 ?? r.u0)) / 2;
    for (let t = 0; t < plan.mapS; t += 1 / fps) if (plan.progress(t) >= um) return t;
    return null;
  })();
  const at: Record<string, number | null> = { start: 0, reveal: revealS, ta_cut: plan.taCutS, skip: plan.skipS, cut: plan.cutS, end: plan.frames / fps };
  const anchors = doc.arc.travel_arc
    .filter((a) => at[a.at] !== null && at[a.at] !== undefined)
    .map((a) => ({ frame: Math.round(((at[a.at] as number) + (a.dt ?? 0)) * fps), i: a.i, why: a.why }))
    .filter((a) => a.frame >= 0 && a.frame <= plan.frames);
  const cuts = [
    ...(plan.taCutS !== null ? [{ frame: Math.round(plan.taCutS * fps), kind: "tier_cut" }] : []),
    ...(plan.skipS !== null ? [{ frame: Math.round(plan.skipS * fps), kind: "skip" }] : []),
    ...(plan.cutS !== null ? [{ frame: Math.round(plan.cutS * fps), kind: "cut" }] : []),
  ];
  return { fps, frames: plan.frames, seed, tale: plan.spec.to, cuts, anchors, moods };
}
