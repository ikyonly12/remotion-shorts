// Paper-world TRAVEL sound cue sheet (plan item 3b): the flight's sound is derived from the SAME plan that drives the
// picture (src/core/paperTravel.ts), so it is in sync by construction. Same CueSheet as src/core/paperSound.ts, mixed
// by scripts/paper_sound_mix.py and gated by scripts/qa_paper_sound.py + scripts/qa_paper_travel.mjs --cues:
//   altitude01 of the flight      -> wind_flight span whose level follows the height (gain_keys, ~14 dB low -> high)
//   the plane in the air          -> paper_flap (the sheet wings), a touch louder up high
//   reveal climbs                 -> whoosh_soft as the plane lifts
//   ink blooms (route + floods)   -> ink_brush at the start of each painted run, a stroke every 0.8 s in a long run
//   pieces folding up (in frame)  -> paper_fold clustered (>= 6 frames apart) + paper_rustle under a dense rise
//   the cloud cut                 -> whoosh_soft into the bank, paper_rustle as it covers the frame
//   mood from -> to               -> the two moods' beds, cross-faded where the light blends (moodIds)
//   open sea filling the frame    -> sea_waves span, louder the more sea and the lower the plane (phase 7b, I5)
//   a volcano in frame and near   -> volcano_rumble span, louder the nearer (phase 7b, I5)
//   the whole flight              -> the SCORE (src/core/paperScore.ts): the destination tale's region palette and
//                                    theme, beats fitted so every cloud cut lands on a beat, the travel arc
import * as THREE from "three";
import soundJson from "../../config/paper_sound.json";
import { getMood, MOODS } from "./paperMood";
import { LAYER, onLand, PAPER_RELIEF, project, unproject } from "./paperMap";
import { buildScoreSheet, travelScoreInput, type ScoreSheet } from "./paperScore";
import type { Cue, CueSheet } from "./paperSound";
import { TRAVEL, type TravelWorld } from "./paperTravel";
import { STYLE } from "./paperStylePack";

/** Travel cues add level automation: gain_keys = [frame, dB] pairs relative to gain_db (the mixer interpolates). */
export type TravelCue = Cue & { gain_keys?: [number, number][] };
export type TravelCueSheet = Omit<CueSheet, "cues" | "events"> & {
  cues: TravelCue[];
  events: CueSheet["events"] & {
    inks: number[]; cut: number[]; skips: number[]; reveals: number[]; wind: { frame: number; alt01: number; db: number }[];
    /** world presence along the flight (0..1 per key frame): open sea in frame (low = louder), a near volcano in frame */
    world: { sea: { frame: number; p: number }[]; volcano: { frame: number; p: number; id: string | null }[] };
  };
  score: ScoreSheet;
};

export const TRAVEL_SOUND = STYLE.travel_sound;
type WorldSpec = { db: number; floor_db: number; min_s: number; alt_cut?: number; min_share?: number; near_units?: number };
export const TRAVEL_WORLD = (soundJson as unknown as { travel_world: { key_every: number; grid: [number, number]; sea: WorldSpec; volcano: WorldSpec } }).travel_world;

const v = new THREE.Vector3();
const ndc = (p: THREE.Vector3, cam: THREE.Camera) => v.copy(p).project(cam);

export function buildTravelCues(world: TravelWorld): TravelCueSheet {
  const plan = world.plan, fps = TRAVEL.fps, S = TRAVEL_SOUND;
  const frames = plan.frames, mapF = Math.round(plan.mapS * fps);
  const cutF = plan.cutS === null ? null : Math.round(plan.cutS * fps);
  const cues: TravelCue[] = [];
  const ev: TravelCueSheet["events"] = { popups: [], impacts: [], strikes: [], gunungan: [], dissolves: [], moods: [], inks: [], cut: [], skips: [], reveals: [], wind: [], world: { sea: [], volcano: [] } };
  const room = "open" as const;

  // ---- mood beds: from-mood until the light is half way, then the to-mood (cross-fade over the blend)
  const from = plan.moodIds.from, to = plan.moodIds.to;
  let tHalf = plan.mapS;
  for (let t = 0; t < plan.mapS; t += 1 / fps) if (plan.progress(t) >= 0.75) { tHalf = t; break; } // smootherstep(0.55, 0.95) = 0.5 at u 0.75
  const xF = from === to ? frames : Math.min(frames - 1, Math.round(tHalf * fps));
  // phase 9: mood keys (a storm over the sea, the arrival mood) -> one bed run per key, cut at each key
  const mk = plan.moodKeys?.filter((k, i, all) => i === 0 || k.mood !== all[i - 1].mood);
  const runs = mk
    ? mk.map((k, i) => ({ mood: k.mood, a: Math.min(frames - 1, k.frame), b: i + 1 < mk.length ? Math.min(frames, mk[i + 1].frame) : frames })).filter((r) => r.b > r.a)
    : from === to ? [{ mood: from, a: 0, b: frames }] : [{ mood: from, a: 0, b: xF }, { mood: to, a: xF, b: frames }];
  for (const r of runs) {
    const m = getMood(r.mood);
    m.sound.bed.forEach((id, k) => cues.push({ id, frame: r.a, end: r.b, gain_db: m.sound.bed_db + 20 - (k ? 6 : 0), pan: 0, room, fade_s: MOODS.blend_s, why: `bed ${r.mood}` }));
    ev.moods.push({ frame: r.a, mood: r.mood });
    if (r.a > 0 && m.sound.enter) cues.push({ id: m.sound.enter, frame: r.a, gain_db: -12 + 10 * m.energy, pan: 0, room, why: `enter ${r.mood}` });
  }

  // ---- wind follows the height (map stage), then drops to a breeze in the landing set
  const keys: [number, number][] = [];
  for (let f = 0; f < frames; f += S.wind_key_every) {
    const t = f / fps;
    let db: number, alt = 0;
    if (f < mapF) { alt = plan.altitude01(plan.progress(t)); db = S.wind_low_db + (S.wind_high_db - S.wind_low_db) * alt; }
    else { const k = Math.min(1, (t - plan.mapS) / 1.2); db = S.wind_low_db + (S.wind_set_db - S.wind_low_db) * k; }
    keys.push([f, +db.toFixed(2)]);
    ev.wind.push({ frame: f, alt01: +alt.toFixed(3), db: +db.toFixed(2) });
  }
  cues.push({ id: "wind_flight", frame: 0, end: frames, gain_db: 0, gain_keys: keys, pan: 0, room, fade_s: 0.3, why: "wind follows altitude01" });
  // the sheet wings: in the air until the touchdown in the set (the plane lands ~1.5 s after the cut)
  const landF = Math.min(frames, cutF === null ? frames : cutF + Math.round(1.5 * fps));
  cues.push({ id: "paper_flap", frame: 0, end: landF, gain_db: S.flap_db, gain_keys: keys.filter(([f]) => f < landF).map(([f, db]) => [f, +((db - S.wind_low_db) * 0.35).toFixed(2)]), pan: 0, room, fade_s: 0.4, why: "plane wings" });

  // ---- reveal climbs
  for (const r of plan.reveals) {
    let t = 0;
    while (t < plan.mapS && plan.progress(t) < r.u0) t += 1 / fps;
    const f = Math.round(t * fps);
    ev.reveals.push(f);
    cues.push({ id: "whoosh_soft", frame: f, gain_db: -8, pan: 0, room, vary: 0.04, why: "climb to the reveal" });
  }

  // ---- ink: a brush at the start of each painted run (route blooms within run_gap_s), strokes through long runs;
  // the big floods (destination, landing set) get a full stroke each
  const blooms = [...plan.ink.blooms, ...plan.setInk.blooms].sort((a, b) => a.t0 - b.t0);
  const floodR = TRAVEL.bloom_r * 1.5;
  let runStart = -1, last = -1, lastStroke = -1;
  for (const b of blooms) {
    const flood = b.r > floodR;
    if (flood) {
      const f = Math.round(b.t0 * fps);
      ev.inks.push(f);
      cues.push({ id: "ink_brush", frame: f, gain_db: S.brush_flood_db, pan: 0, room, vary: 0.05, why: `ink flood r ${b.r.toFixed(2)}` });
      continue;
    }
    if (runStart < 0 || b.t0 - last > S.run_gap_s) {
      runStart = last = lastStroke = b.t0;
      const f = Math.round(b.t0 * fps);
      ev.inks.push(f);
      cues.push({ id: "ink_brush", frame: f, gain_db: S.brush_db, pan: 0, room, vary: 0.08, why: "ink run starts" });
      continue;
    }
    last = b.t0;
    if (b.t0 - lastStroke >= S.brush_repeat_s) {
      lastStroke = b.t0;
      cues.push({ id: "ink_brush", frame: Math.round(b.t0 * fps), gain_db: S.brush_db - 4, pan: 0, room, vary: 0.1, why: "ink run continues" });
    }
  }

  // ---- pieces folding up IN FRAME: map scatter (instanced: by position) and the landing set (objects)
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, 1080 / 1920, 0.1, 2000);
  const risesAt = new Map<number, number[]>(); // frame -> screen x of each piece
  const add = (f: number, x: number) => risesAt.set(f, [...(risesAt.get(f) ?? []), x]);
  const camAt = (f: number) => { world.update(f, cam); cam.updateMatrixWorld(true); return cam; };
  const p = new THREE.Vector3();
  const byFrame = new Map<number, { x: number; z: number }[]>();
  for (const pc of world.scatter.pieces) {
    if (!Number.isFinite(pc.riseT0) || pc.riseT0 <= 0) continue;
    const f = Math.round(pc.riseT0 * fps);
    if (f >= frames) continue;
    byFrame.set(f, [...(byFrame.get(f) ?? []), pc]);
  }
  for (const [f, pcs] of byFrame) {
    if (cutF !== null && f >= cutF) continue; // map pieces are gone after the cut
    const c = camAt(f);
    for (const pc of pcs) { const q = ndc(p.set(pc.x, 0, pc.z), c); if (Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1) add(f, q.x); }
  }
  for (const sp of world.setPieces) {
    if (!Number.isFinite(sp.piece.riseT0) || sp.piece.riseT0 <= 0) continue;
    const f = Math.round(sp.piece.riseT0 * fps);
    if (f >= frames) continue;
    const c = camAt(f);
    sp.obj.getWorldPosition(p);
    const q = ndc(p, c);
    if (Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1) add(f, q.x);
  }
  const rise = [...risesAt.entries()].sort((a, b) => a[0] - b[0]);
  let lastFold = -Infinity, dense: { a: number; b: number; n: number } | null = null;
  const flushDense = () => {
    if (dense && dense.n >= 6) cues.push({ id: "paper_rustle", frame: dense.a, end: dense.b + 8, gain_db: -10 + Math.min(6, 2 * Math.log2(dense.n / 6 + 1)), pan: 0, room, fade_s: 0.25, why: `${dense.n} pieces fold up` });
    dense = null;
  };
  for (const [f, xs] of rise) {
    if (f - lastFold >= S.fold_min_gap) {
      lastFold = f;
      ev.popups.push(f);
      cues.push({ id: "paper_fold", frame: f, gain_db: -6 + Math.min(6, 3 * Math.log2(xs.length + 1)), pan: xs.reduce((a, x) => a + x, 0) / xs.length, room, vary: 0.06, why: `fold up x${xs.length}` });
    }
    if (dense && f - dense.b <= 4) { dense.b = f; dense.n += xs.length; } else { flushDense(); dense = { a: f, b: f, n: xs.length }; }
  }
  flushDense();

  // ---- the cloud cut
  // tier cut (T-A -> T-B) and montage skip: covered by the same cloud bank
  if (plan.taCutS !== null) {
    const tf = Math.round(plan.taCutS * fps);
    ev.skips.push(tf);
    cues.push({ id: "whoosh_soft", frame: Math.max(0, tf - 12), gain_db: -5, pan: 0, room, why: "through a cloud bank (T-A -> T-B)" });
    cues.push({ id: "paper_rustle", frame: Math.max(0, tf - 2), gain_db: -10, pan: 0, room, vary: 0.05, why: "paper clouds cover tier cut" });
  }
  if (plan.skipS !== null) {
    const sf = Math.round(plan.skipS * fps);
    ev.skips.push(sf);
    cues.push({ id: "whoosh_soft", frame: sf - 12, gain_db: -6, pan: 0, room, why: "through a cloud bank (montage skip)" });
    cues.push({ id: "paper_rustle", frame: sf - 2, gain_db: -11, pan: 0, room, vary: 0.05, why: "paper clouds cover the skip" });
  }
  if (cutF !== null) {
    ev.cut.push(cutF);
    cues.push({ id: "whoosh_soft", frame: cutF - 12, gain_db: -4, pan: 0, room, why: "into the cloud bank" });
    cues.push({ id: "paper_rustle", frame: cutF - 2, gain_db: -9, pan: 0, room, vary: 0.05, why: "paper clouds cover the cut" });
  }
  // ---- the world below: open sea filling the frame (surf), a volcano near and in frame (rumble). Measured from the
  // camera the picture uses, so the sound is where the picture is.
  const W = TRAVEL_WORLD;
  const stageEnd = cutF ?? frames;
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ndcV = new THREE.Vector2();
  const volcs = PAPER_RELIEF.mountains.filter((m) => m.kind === "gunung_api").map((m) => ({ id: m.id, ...project(m.at) }))
    .filter((m) => !plan.corridor.some((c) => Math.hypot(c.x - m.x, c.z - m.z) < 1.0)); // the same keep-clear the relief uses
  const seaX: number[] = [], volX: number[] = [];
  for (let f = 0; f < stageEnd; f += W.key_every) {
    const c = camAt(f), alt = plan.altitude01(plan.progress(f / fps));
    let sea = 0, rays = 0, sx = 0;
    for (let i = 0; i < W.grid[0]; i++) for (let j = 0; j < W.grid[1]; j++) {
      ndcV.set(-1 + (2 * (i + 0.5)) / W.grid[0], -1 + (2 * (j + 0.5)) / W.grid[1]);
      ray.setFromCamera(ndcV, c);
      rays++;
      if (ray.ray.intersectPlane(ground, hit) && !onLand(unproject({ x: hit.x, z: hit.z }))) { sea++; sx += ndcV.x; }
    }
    const share = sea / rays;
    const low = Math.max(0, 1 - alt / (W.sea.alt_cut ?? 0.6));
    const pSea = share >= (W.sea.min_share ?? 0.25) ? Math.min(1, share * low * 1.4) : 0;
    ev.world.sea.push({ frame: f, p: +pSea.toFixed(3) });
    seaX.push(sea ? sx / sea : 0);
    let pv = 0, vid: string | null = null, vx = 0;
    for (const m of volcs) {
      const q = ndc(p.set(m.x, LAYER.land, m.z), c);
      if (!(Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1)) continue;
      const d = c.position.distanceTo(p.set(m.x, LAYER.land, m.z));
      const near = Math.max(0, 1 - d / (W.volcano.near_units ?? 9));
      if (near > pv) { pv = near; vid = m.id; vx = q.x; }
    }
    ev.world.volcano.push({ frame: f, p: +pv.toFixed(3), id: vid });
    volX.push(vx);
  }
  const spans = (keys: { frame: number; p: number }[], xs: number[], id: string, spec: WorldSpec) => {
    let a = -1;
    const flush = (b: number) => {
      if (a < 0) return;
      const run = keys.filter((k) => k.frame >= a && k.frame <= b);
      if ((b - a) / fps >= spec.min_s) {
        const ix = keys.findIndex((k) => k.frame === a);
        const pan = xs.slice(ix, ix + run.length).reduce((s, x) => s + x, 0) / Math.max(1, run.length);
        const gk: [number, number][] = run.map((k) => [k.frame, +(spec.floor_db + (spec.db - spec.floor_db) * Math.sqrt(k.p)).toFixed(2)]);
        cues.push({ id, frame: a, end: Math.min(stageEnd, b + W.key_every), gain_db: 0, gain_keys: gk, pan: +(0.6 * pan).toFixed(2), room, fade_s: 0.5, why: `${id} in frame ${(a / fps).toFixed(1)}-${(b / fps).toFixed(1)} s` });
      }
      a = -1;
    };
    for (const k of keys) {
      if (k.p > 0) { if (a < 0) a = k.frame; } else flush(k.frame - W.key_every);
    }
    flush(keys.length ? keys[keys.length - 1].frame : 0);
  };
  spans(ev.world.sea, seaX, "sea_waves", W.sea);
  spans(ev.world.volcano, volX, "volcano_rumble", W.volcano);

  cues.sort((a, b) => a.frame - b.frame);
  const score = buildScoreSheet(travelScoreInput(plan, fps, ev.moods, (plan.spec as { seed?: number }).seed));
  return { version: 1, fps, frames, cues, events: ev, score };
}

export type TravelSoundIssue = { code: string; msg: string; frame?: number };

/** Travel-specific sound sync (the generic CC0 / bed / pop-up / loudness rules are scripts/qa_paper_sound.py). */
export function checkTravelCues(sheet: TravelCueSheet): TravelSoundIssue[] {
  const out: TravelSoundIssue[] = [];
  const near = (id: string, f: number, lo: number, hi: number) => sheet.cues.some((c) => c.id === id && c.frame - f >= lo && c.frame - f <= hi);
  // wind: level tracks the height over the flight (r >= 0.9) and spans >= 8 dB low -> high
  const w = sheet.events.wind.filter((k) => k.frame < Math.min(...sheet.events.cut, sheet.frames));
  const wc = sheet.cues.find((c) => c.id === "wind_flight");
  if (!wc?.gain_keys) out.push({ code: "PAPER_TRAVEL_SFX_WIND", msg: "no wind_flight cue with gain_keys — FIX: buildTravelCues (wind follows altitude01)" });
  else if (w.length > 3) {
    const lv = w.map((k) => { const key = wc.gain_keys!.find(([f]) => f === k.frame); return key ? key[1] : NaN; });
    const al = w.map((k) => k.alt01);
    const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
    const ma = mean(al), ml = mean(lv);
    const cov = al.reduce((s, a, i) => s + (a - ma) * (lv[i] - ml), 0);
    const sa = Math.sqrt(al.reduce((s, a) => s + (a - ma) ** 2, 0)), sl = Math.sqrt(lv.reduce((s, l) => s + (l - ml) ** 2, 0));
    const r = sa > 0 && sl > 0 ? cov / (sa * sl) : 0;
    const span = Math.max(...lv) - Math.min(...lv);
    if (!(r >= 0.9) || span < 8) out.push({ code: "PAPER_TRAVEL_SFX_WIND", msg: `wind level vs altitude r ${r.toFixed(2)}, span ${span.toFixed(1)} dB (need r >= 0.9, >= 8 dB) — FIX: wind gain_keys from altitude01` });
  }
  for (const f of sheet.events.inks) if (!near("ink_brush", f, -2, 2)) out.push({ code: "PAPER_TRAVEL_SFX_INK", frame: f, msg: `ink starts at f${f} with no ink_brush within +-2 frames — FIX: a brush on every run start and flood` });
  for (const f of [...sheet.events.cut, ...(sheet.events.skips ?? [])]) if (!near("whoosh_soft", f, -14, 0)) out.push({ code: "PAPER_TRAVEL_SFX_CUT", frame: f, msg: `cloud cut at f${f} with no whoosh_soft in the 14 frames before it — FIX: whoosh into the bank` });
  // world SFX (I5): wherever the sea / a volcano is strongly present for min_s, its span plays there and is not at its floor
  const fps = sheet.fps, W = TRAVEL_WORLD;
  for (const [kind, id, spec] of [["sea", "sea_waves", W.sea], ["volcano", "volcano_rumble", W.volcano]] as const) {
    const keys = sheet.events.world?.[kind] ?? [];
    let run: number[] = [];
    const check = () => {
      if (run.length * W.key_every / fps >= spec.min_s) {
        const f = run[Math.floor(run.length / 2)];
        const c = sheet.cues.find((q) => q.id === id && q.frame <= f && (q.end ?? q.frame) >= f);
        const k = c?.gain_keys?.reduce((best, x) => (Math.abs(x[0] - f) < Math.abs(best[0] - f) ? x : best), [Infinity, -99] as [number, number]);
        if (!c || !k || k[1] < spec.floor_db + 6) out.push({ code: "PAPER_TRAVEL_SFX_WORLD", frame: f, msg: `${kind} fills the frame at f${f} (${(run.length * W.key_every / fps).toFixed(1)} s) but ${id} ${c ? "sits at its floor" : "does not play"} — FIX: buildTravelCues world spans (config/paper_sound.json travel_world)` });
      }
      run = [];
    };
    for (const k of keys) { if (k.p >= 0.5) run.push(k.frame); else check(); }
    check();
  }
  if (!sheet.score) out.push({ code: "PAPER_NO_SCORE", msg: "the travel cue sheet has no score — FIX: buildScoreSheet(travelScoreInput(plan)) in buildTravelCues" });
  return out;
}
