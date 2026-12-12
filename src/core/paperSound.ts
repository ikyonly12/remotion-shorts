// Paper-world SOUND CUE SHEET: the sound is derived from the SAME data that drives the picture, so it is in sync by
// construction and never forgotten:
//   mood (config/paper_moods.json)  -> beds (bed[0] leads, others -6 dB), cross-faded over the mood blend; enter stinger
//   shot.biome (paper_tale_world)   -> PLACE beds (config/paper_sound.json biome_ambience: surf, paddy frogs, slope wind),
//                                      layer "place", per run of same-biome shots; biomeAmbience() resolves any biome id
//   popup() tags                    -> paper_fold on the frame each flat stands up (clustered), cardboard_tap as it lands
//   flutter-tagged pieces in frame  -> paper_flap texture under the shot, louder with the mood's wind
//   impacts                         -> kendang roll leading in, sub boom + paper debris on the hit (confetti: angklung)
//   lightning (mood atmos)          -> thunder 0.3-0.9 s after each flash
//   transitions                     -> dissolve: page turn; gunungan: whoosh + kenong as it covers the cut
//   walking puppets                 -> soft footsteps on the stop-motion steps
// Levels: beds are normalised to -20 dBFS RMS by the mixer, so a bed cue's gain_db = mood.bed_db + 20 (bed_db is the
// absolute bed level); one-shots are normalised to -3 dBFS peak and gain_db is relative to that.
// Pan = the source's screen x; room = interior (short room) or open (long, thin) — the mixer applies both.
// Mixer: scripts/paper_sound_mix.py; gate: scripts/qa_paper_sound.py ([PAPER_SFX_*], [PAPER_SILENCE_GAP], [PAPER_LOUDNESS]).
import * as THREE from "three";
import { getMood, lightningStrikes, MOODS } from "./paperMood";
import { buildScoreSheet, type ScoreSheet } from "./paperScore";
import soundJson from "../../config/paper_sound.json";

type AmbEntry = { bed: string[]; night?: string[]; want?: string; why?: string };
type BiomeAmbienceDoc = { max_ids: number; db: number[]; biomes: Record<string, AmbEntry>; tokens: Record<string, AmbEntry> };
const BIOME_AMB = (soundJson as unknown as { biome_ambience: BiomeAmbienceDoc }).biome_ambience;
const SOUND_IDS = (soundJson as unknown as { ids: Record<string, unknown> }).ids;

/** the place beds of a T-C biome (config/paper_sound.json biome_ambience): the explicit entry, else every token of the
 *  id (split on "_") in id order, de-duplicated, at most max_ids; only known sound ids. [] = unresolved (the gate
 *  qa_paper_sound.py --tales fails [PAPER_SOUND_BIOME_UNRESOLVED] before that can ship). */
export function biomeAmbience(biome: string | null | undefined, night = false, doc: BiomeAmbienceDoc = BIOME_AMB): string[] {
  if (!biome) return [];
  const pick = (e: AmbEntry) => (night && e.night?.length ? e.night : e.bed);
  const own = doc.biomes[biome];
  const ids = own ? pick(own) : biome.split("_").flatMap((t) => (doc.tokens[t] ? pick(doc.tokens[t]) : []));
  return [...new Set(ids)].filter((id) => id in SOUND_IDS).slice(0, doc.max_ids);
}

export type Cue = { id: string; frame: number; end?: number; gain_db: number; pan: number; room: "room" | "open"; fade_s?: number; vary?: number; why: string; layer?: "place" };
export type CueSheet = {
  version: 1; fps: number; frames: number;
  cues: Cue[];
  /** what the picture does, for the sync gate */
  events: { popups: number[]; impacts: number[]; strikes: number[]; gunungan: number[]; dissolves: number[]; moods: { frame: number; mood: string }[] };
  /** the music (src/core/paperScore.ts): planned from the same shots, synthesised by scripts/paper_score.py */
  score?: ScoreSheet;
};
export type CueShot = {
  start: number; end: number; place: string; mood: string; transition: string; interior: boolean; arrived: boolean; walkers: string[];
  /** the T-C biome of the shot's place (config/paper_tale_world.json biomes): adds its place beds */
  biome?: string;
};
export type CueInput = {
  fps: number; frames: number; motionFps: number; popupStaggerS: number; popupS: number;
  shots: CueShot[];
  impacts: { frame: number; kind: "debris" | "confetti"; strength: number }[];
  placeRoot: (place: string) => THREE.Object3D;
  /** evaluate the world at a frame and return its camera */
  frameAt: (frame: number) => THREE.Camera;
  actorRoot: (who: string) => THREE.Object3D | undefined;
  /** the tale (pin id) this scene tells: its region's instruments and its theme score the scene (else a neutral palette) */
  tale?: string | null;
  region?: string | null;
  seed?: number;
};

const v = new THREE.Vector3();
const ndcX = (o: THREE.Object3D, cam: THREE.Camera) => { o.getWorldPosition(v); const p = v.project(cam); return Math.max(-1, Math.min(1, p.x)); };
const inFrame = (o: THREE.Object3D, cam: THREE.Camera) => { o.getWorldPosition(v); const p = v.project(cam); return Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1; };
const visibleChain = (o: THREE.Object3D | null) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

export function buildPaperCues(p: CueInput): CueSheet {
  const cues: Cue[] = [];
  const ev: CueSheet["events"] = { popups: [], impacts: [], strikes: [], gunungan: [], dissolves: [], moods: [] };
  const room = (s: CueShot) => (s.interior ? "room" : "open") as Cue["room"];
  const shotAt = (f: number) => p.shots.find((s) => f >= s.start && f < s.end) ?? p.shots[p.shots.length - 1];

  // ---- beds: one span per run of shots with the same mood
  let runStart = 0;
  for (let i = 0; i < p.shots.length; i++) {
    const s = p.shots[i], next = p.shots[i + 1];
    if (next && next.mood === s.mood) continue;
    const m = getMood(s.mood);
    const a = p.shots[runStart].start, b = s.end;
    m.sound.bed.forEach((id, k) => cues.push({ id, frame: a, end: b, gain_db: m.sound.bed_db + 20 - (k ? 6 : 0), pan: 0, room: room(p.shots[runStart]), fade_s: MOODS.blend_s, why: `bed ${s.mood}` }));
    ev.moods.push({ frame: a, mood: s.mood });
    if (runStart > 0 && m.sound.enter) cues.push({ id: m.sound.enter, frame: a, gain_db: -12 + 10 * m.energy, pan: 0, room: room(p.shots[runStart]), why: `enter ${s.mood}` });
    runStart = i + 1;
  }

  // ---- place beds: one span per run of shots with the same biome (the mood says how it feels, the biome where it is)
  let placeStart = 0;
  for (let i = 0; i < p.shots.length; i++) {
    const s = p.shots[i], next = p.shots[i + 1];
    if (next && next.biome === s.biome) continue;
    const first = p.shots[placeStart];
    placeStart = i + 1;
    if (!s.biome || s.interior) continue;
    const m = getMood(first.mood);
    const night = m.time.length === 1 && m.time[0] === "night";
    biomeAmbience(s.biome, night).filter((id) => !m.sound.bed.includes(id)).forEach((id, k) =>
      cues.push({ id, frame: first.start, end: s.end, gain_db: m.sound.bed_db + 20 + (BIOME_AMB.db[k] ?? -10), pan: 0, room: "open", fade_s: MOODS.blend_s, why: `place ${s.biome}`, layer: "place" }));
  }

  for (const s of p.shots) {
    // ---- pop-ups: every flat that stands up when the story arrives
    if (s.arrived) {
      const byFrame = new Map<number, THREE.Object3D[]>();
      p.placeRoot(s.place).traverse((o) => {
        const k = o.userData.paperPop as number | undefined;
        if (k === undefined) return;
        const tS = Math.ceil(k * p.popupStaggerS * p.motionFps) / p.motionFps; // first stepped frame it moves
        const f = s.start + Math.round(tS * p.fps);
        if (f >= s.end) return;
        ev.popups.push(f);
        byFrame.set(f, [...(byFrame.get(f) ?? []), o]);
      });
      for (const [f, objs] of [...byFrame.entries()].sort((x, y) => x[0] - y[0])) {
        const cam = p.frameAt(f);
        const pan = objs.reduce((acc, o) => acc + ndcX(o, cam), 0) / objs.length;
        cues.push({ id: "paper_fold", frame: f, gain_db: -4 + Math.min(6, 3 * Math.log2(objs.length)), pan, room: room(s), vary: 0.06, why: `popup x${objs.length}` });
        if (objs.length >= 2) cues.push({ id: "cardboard_tap", frame: f + Math.round(p.popupS * 0.7 * p.fps), gain_db: -12, pan, room: room(s), vary: 0.08, why: "popup lands" });
      }
    }
    // ---- flutter texture: tagged cloth/paper flapping in frame
    const mid = Math.round((s.start + s.end) / 2);
    const cam = p.frameAt(mid);
    let flutter = 0, panAcc = 0;
    p.placeRoot(s.place).traverse((o) => {
      const ms = o.userData.paperMotion as { kind: string }[] | undefined;
      if (ms?.some((m) => m.kind === "flutter") && visibleChain(o) && inFrame(o, cam)) { flutter++; panAcc += ndcX(o, cam); }
    });
    const m = getMood(s.mood);
    if (flutter) cues.push({ id: "paper_flap", frame: s.start, end: s.end, gain_db: -14 + 4 * Math.log2(1 + flutter) + 6 * Math.log2(Math.max(0.25, m.motion.wind_mul)), pan: panAcc / flutter, room: room(s), fade_s: 0.4, why: `flutter x${flutter}` });
    // ---- lightning -> thunder
    const rate = m.atmos.lightning ?? 0;
    for (const t of lightningStrikes(s.start / p.fps, s.end / p.fps, rate, p.fps)) {
      const f = Math.round(t * p.fps);
      ev.strikes.push(f);
      cues.push({ id: "thunder", frame: f + Math.round((0.3 + ((f * 0.37) % 0.6)) * p.fps), gain_db: -1, pan: ((f % 7) - 3) / 6, room: "open", why: "thunder after flash" });
    }
    // ---- transitions
    if (s.transition === "gunungan") {
      ev.gunungan.push(s.start);
      cues.push({ id: "whoosh_soft", frame: s.start - 10, gain_db: -6, pan: 0, room: "open", why: "gunungan rises" });
      cues.push({ id: "sting_kenong", frame: s.start, gain_db: -5, pan: 0, room: "open", why: "gunungan covers the cut" });
    } else if (s.transition === "dissolve" && s.start > 0) {
      ev.dissolves.push(s.start);
      cues.push({ id: "page_turn", frame: s.start - 6, gain_db: -10, pan: 0.2, room: room(s), vary: 0.05, why: "dissolve" });
    }
    // ---- footsteps on the stop-motion steps (2 per second)
    for (const who of s.walkers) {
      const a = p.actorRoot(who);
      if (!a) continue;
      for (let f = s.start + 4; f < s.end - 2; f += Math.round(p.fps / 2)) {
        const c = p.frameAt(f);
        cues.push({ id: "foot_soft", frame: f, gain_db: -10, pan: ndcX(a, c), room: room(s), vary: 0.1, why: `${who} walks` });
      }
    }
  }
  // ---- impacts
  for (const im of p.impacts) {
    const s = shotAt(im.frame);
    ev.impacts.push(im.frame);
    if (im.kind === "confetti") {
      cues.push({ id: "sting_angklung", frame: im.frame, gain_db: -3, pan: 0, room: room(s), why: "confetti burst" });
      cues.push({ id: "paper_rustle", frame: im.frame, gain_db: -8, pan: 0, room: room(s), why: "confetti falls" });
    } else {
      cues.push({ id: "sting_kendang_roll", frame: im.frame - Math.round(0.8 * p.fps), gain_db: -3, pan: 0, room: room(s), why: "roll into the hit" });
      cues.push({ id: "impact_boom", frame: im.frame, gain_db: -1 + 3 * Math.log2(im.strength), pan: 0, room: room(s), why: "hit" });
      cues.push({ id: "debris_paper", frame: im.frame + 1, gain_db: -5, pan: 0, room: room(s), vary: 0.05, why: "paper debris" });
    }
  }
  cues.sort((a, b) => a.frame - b.frame);
  // ---- the score: every shot's mood sets its intensity (energy), impacts are its peaks, every cut is a beat
  const anchors = p.shots.flatMap((s) => {
    const e = getMood(s.mood).energy;
    return [{ frame: s.start, i: 0.25 + 0.6 * e, why: `shot ${s.place} (${s.mood})` }, { frame: Math.max(s.start, s.end - 1), i: 0.25 + 0.6 * e, why: `shot ${s.place} ends` }];
  });
  for (const im of p.impacts) anchors.push({ frame: im.frame, i: Math.min(1, 0.75 + 0.15 * im.strength), why: `impact (${im.kind})` });
  const cutsF = p.shots.slice(1).map((s) => ({ frame: s.start, kind: s.transition || "cut" }));
  const score = buildScoreSheet({ fps: p.fps, frames: p.frames, seed: p.seed, tale: p.tale ?? null, region: p.region ?? null, cuts: cutsF, anchors, moods: ev.moods });
  return { version: 1, fps: p.fps, frames: p.frames, cues, events: ev, score };
}
