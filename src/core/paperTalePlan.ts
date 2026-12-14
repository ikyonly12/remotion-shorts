// Paper-world T-C PLANNER (claude 2026-12-12): a short naskah brief -> a skeleton tale.json that passes checkTale.
// scripts/plan_tale.mjs is the CLI. The brief carries only story facts (who, where, which beats, which words, which
// narration mode, which story situation leads into a beat); the planner adds what a model used to hand-type:
//   - line times (paperTaleSolve timeLines) -> shot lengths follow the words (paperTale taleTimeline)
//   - tale actors' marks on the stage (stage_s inland of the shore, spacing_m apart, facing each other opened to the lens,
//     never toward the trio), order kept across beats so nobody walks through anybody
//   - one frame intent per shot (wide/high opening, size / angle / side varied, one low angle on the last tale beat, the
//     trio flipped for the second half): the camera + trio SOLVER (paperTaleSolve) turns it into coordinates at load
//   - bridges: a place change / a declared story situation picks the fittest built bridge of config bridges.situations
//     (allow order = story fitness) not yet used max_uses times
//   - set pieces in a biome zone that allows them, at REAL size (scaleTaleSet: recipe height x world ratio)
// Nothing here is a template: every number comes from config/paper_tale_world.json or the brief.
import * as THREE from "three";
import { buildCharacter } from "./paperCharacter";
import { createPaperKit, type PaperLook } from "./paperWorld";
import type { TaleCastCue, TaleDirection, TaleDoc, TaleEnvCue, TaleExtras, TaleMode, TaleShotIn } from "./paperTale";
import { autoFrame, pieceRadius, SOLVER, SOLVER_TRIO, timeLines, type TaleFrameIntent } from "./paperTaleSolve";
import { registerTaleWorld, type TaleOwnWorld } from "./paperTaleOwn";
import { castRel, REAL_ADULT_M, recipeHeightOf, TALE_WORLD, type TalePlace, type TaleSetPiece } from "./paperTaleWorld";

type V3 = [number, number, number];
export type TaleBrief = {
  id: string; title: string; region: string; fps?: number;
  /** the people whose tale it is (minang, bugis...): buildings, cast and costumes must be theirs */
  culture?: string;
  /** the DIRECTOR layer (skill references/DIRECTING.md): what the tale is about, the question the hook asks, whose story it
   * is, which setups pay off where. Required: without it the tale is a list of scenes, not a story (TALE_DIRECTION_MISSING) */
  direction?: TaleDirection;
  /** the tale's own world (palette, pieces, biomes): set pieces and biomes are named from it, never from the library */
  world?: TaleOwnWorld;
  /** villagers behind the action: { place, who: a role "extra" character, n, action? } */
  extras?: TaleExtras[];
  /** places: biome + shoreline + the sun's world azimuth (centre default: 400 m apart along x) */
  places: Record<string, Omit<TalePlace, "centre"> & { centre?: V3; stage_s?: number }>;
  /** the tale's own characters (role "tale" in config/paper_characters.json): name tag */
  cast: Record<string, { card: string; sub: string; outsider?: boolean; /** adult (default) / child / baby / giant: config direction.sizes */ size?: string }>;
  /** the story's own set: zone = a biome zone (default: the first zone that allows the recipe, stage-facing first);
   * side = where on the stage it stands; sig = a story signature (>= 2); myth = a legendary piece */
  set: { recipe: string; sig?: string; zone?: string; side?: "left" | "right" | "centre"; myth?: boolean; x?: number; /** the place it stands at (default: the first place) */ place?: string }[];
  beats: {
    mode: TaleMode; mood: string; place?: string; name?: string;
    /** the beat's dramatic job (config direction.functions), its intensity 0..1 and why it is in the tale */
    fn?: string; feel?: number; why?: string;
    /** true = the host trio watches from the frame edges of this tale / narration beat (rare: TALE_TRIO_OVER_STORY);
     * default OFF since iky 2026-12-15 (the story fills the frame; the hosts open the tale and react in witness inserts) */
    trio?: boolean;
    /** extra silence after the beat's last line, s (default: config direction.breath.by_fn[fn]; a witness opener's last shot: breath.open_move_s) */
    hold_s?: number;
    /** who moves in this beat: to = left / right / toward / away (or yaw_deg), m metres, gait walk / run (config actions),
     * after = chase that actor (placed gap_m behind it, same heading) */
    moves?: Record<string, { to?: string; yaw_deg?: number; m?: number; gait?: string; after?: string }>;
    /** the world changes in this beat: a forest / wall rises, water floods (paperTale TaleEnvCue) */
    env?: TaleEnvCue[];
    /** a show-word (lari, menjadi...) said but meant otherwise: { word: why } — TALE_WORDS_UNSHOWN accepts it */
    said_not_shown?: Record<string, string>;
    /** the tale actors in this beat (mid layer); witness beats have none */
    cast?: string[];
    lines: { who: string; text: string; at?: number; /** the real spoken length from the voice (paper_sync_lines) */ dur?: number }[];
    /** the story situation leading INTO this beat (config bridges.situations), e.g. time_short; a place change without one = place_near */
    situation?: string;
    actions?: Record<string, string>;
    /** who changes over this beat: to = a config transforms row (batu, emas, kayu, garam, menjadi + into); at = the change's
     * window in the beat (u 0..1, default [0.25, 0.8]): later when the changing actor still speaks first */
    transform?: { who: string; to: string; into?: string; at?: [number, number] };
    frame?: TaleFrameIntent;
  }[];
};
export type PlanNote = { level: "info" | "warn"; msg: string };

const r2 = (x: number) => Math.round(x * 100) / 100;
const zoneRange = (place: TalePlace, zone: string): [number, number] | null => {
  const b = TALE_WORLD.biomes[place.biome];
  if (!b) return null;
  if (zone === "sea") return [place.shore_z - 60, place.shore_z - 30];
  const z = b.bands.find((x) => x.zone === zone);
  return z ? [place.shore_z + z.from, place.shore_z + Math.min(z.to, z.from + 40)] : null;
};

/** Brief -> skeleton tale (cameras solved at load from each shot's frame intent). notes = what the author still owes. */
export function planTale(brief: TaleBrief): { tale: TaleDoc; notes: PlanNote[] } {
  const notes: PlanNote[] = [];
  registerTaleWorld(brief);
  const W = TALE_WORLD, S = SOLVER, fps = brief.fps ?? 30;
  const placeIds = Object.keys(brief.places);
  const places: Record<string, TalePlace> = {};
  placeIds.forEach((id, k) => {
    const { stage_s: _s, centre, ...p } = brief.places[id];
    places[id] = { ...p, centre: centre ?? [k * 400, 0, 0] } as TalePlace;
  });
  const first = placeIds[0];
  const stageOf = (pid: string) => {
    const p = places[pid];
    return new THREE.Vector3(p.centre[0], 0, p.centre[2] + p.shore_z + (brief.places[pid].stage_s ?? S.stage_s));
  };
  // set pieces: a zone that allows the recipe (stage-facing zones first), spread left / right of the stage
  const set: TaleSetPiece[] = [];
  const order0 = ["beach", "waterline", "village", "sea"];
  let lr = -1;
  for (const [k, it] of brief.set.entries()) {
    // each piece is dressed at its own place (a tale moves: house, field, river...), in that place's biome zones
    const pid = it.place && places[it.place] ? it.place : first;
    if (it.place && !places[it.place]) notes.push({ level: "warn", msg: `set ${it.recipe}: place "${it.place}" is not in places — stands at ${first}` });
    const fp = places[pid], b = W.biomes[fp.biome], order = [...order0, ...Object.keys(b?.allow ?? {})];
    if (W.scale.far_only.includes(it.recipe)) { notes.push({ level: "warn", msg: `set ${it.recipe}: far-only (the biome's horizon draws it) — dropped` }); continue; }
    if (W.scale.sky_only.includes(it.recipe)) { set.push({ recipe: it.recipe, pos: [r2((k % 2 ? 1 : -1) * (2 + k)), W.scale.sky_min_y + 2 + (k % 3), r2(fp.shore_z - 14 - 4 * (k % 3))] }); continue; }
    const zone = it.zone ?? order.find((z) => (b?.allow[z] ?? []).includes(it.recipe));
    const rg = zone ? zoneRange(fp, zone) : null;
    if (!zone || !rg) { notes.push({ level: "warn", msg: `set ${it.recipe}: no zone of biome ${fp.biome} allows it — dropped (allowed per zone: config biomes.${fp.biome}.allow)` }); continue; }
    const side = it.side === "centre" ? 0 : it.side === "left" ? -1 : it.side === "right" ? 1 : (lr = -lr);
    // a stage-zone piece stands behind the actors (deeper than the stage) so it never covers them; a backshore piece far behind the lens (seen by witness shots)
    const stageZ = stageOf(pid).z - fp.centre[2], behindStage = Math.min(rg[1], stageZ - 2.5);
    const z = zone === "sea" ? rg[0] + 8 : zone === "waterline" ? fp.shore_z + 0.2 : stageZ >= rg[0] && behindStage > rg[0] ? (rg[0] + behindStage) / 2 : rg[0] < stageZ ? (rg[0] + rg[1]) / 2 : Math.max(rg[0] + 4, 20);
    let x = it.x ?? (zone === "sea" ? side * 3 : side * (it.sig ? 3.6 + (k % 2) : 5.5 + (k % 3)));
    // never two pieces on one footprint: step outward (a hand x stays as written)
    const rad = pieceRadius(it.recipe);
    for (let n = 0; it.x === undefined && n < 12 && set.some((q) => (q.place ?? first) === pid && Math.hypot(q.pos[0] - fp.centre[0] - x, q.pos[2] - fp.centre[2] - z) < rad + pieceRadius(q.recipe) + 0.3); n++) x += (side || 1) * 1.2;
    set.push({ recipe: it.recipe, pos: [r2(fp.centre[0] + x), 0, r2(fp.centre[2] + z)], ...(it.sig ? { sig: it.sig } : {}), ...(it.myth ? { myth: true } : {}), ...(pid !== first ? { place: pid } : {}) });
  }
  // actors: order of first appearance = left to right on every stage (nobody walks through anybody)
  const rank: string[] = [];
  for (const bt of brief.beats) for (const w of bt.cast ?? []) if (!rank.includes(w)) rank.push(w);
  // bridges: the fittest built kind for the situation, not used max_uses times
  const used: Record<string, number> = {};
  const pick = (sit: string) => {
    const s = W.bridges.situations[sit];
    if (!s) { notes.push({ level: "warn", msg: `situation "${sit}" is unknown — one of ${Object.keys(W.bridges.situations).join(", ")}` }); return undefined; }
    const ok = s.allow.filter((k) => W.bridges.kinds[k]?.built);
    const kind = ok.find((k) => (used[k] ?? 0) === 0) ?? ok.find((k) => (used[k] ?? 0) < W.bridges.max_uses);
    if (!kind) { notes.push({ level: "warn", msg: `situation ${sit}: no built bridge left (${s.allow.join(", ")}) — build one (config bridges.kinds)` }); return undefined; }
    used[kind] = (used[kind] ?? 0) + 1;
    return { kind, situation: sit };
  };
  const seen = new Set<string>();
  let prevPlace = brief.beats[0]?.place ?? first, prevMids: string[] = [];
  const shots: TaleShotIn[] = brief.beats.map((bt, i) => {
    const place = bt.place ?? prevPlace;
    const midIds = bt.mode === "witness" ? [] : bt.cast?.length ? bt.cast : prevMids;
    if (bt.mode === "kancil_narrates" && !bt.cast?.length) notes.push({ level: "info", msg: `beat ${i + 1}: kancil_narrates with no cast — the tale actors of the beat before play under the narration` });
    const st = stageOf(place), ids = [...midIds].sort((a, c) => rank.indexOf(a) - rank.indexOf(c));
    const shift = (i % 3 - 1) * 0.35;
    const speakers = new Set(bt.lines.map((l) => l.who));
    // a bigger actor (config direction.sizes) stands deeper, not wider: a giant towers behind the people it threatens,
    // so neither hides the other's face and both stay between the trio (Timun Mas audit: a giant the size of a woman)
    const szOf = (w: string) => castRel(w, brief.cast[w]?.size);
    const cast: TaleCastCue[] = ids.map((who, k) => {
      const n = ids.length, x = st.x + shift + (k - (n - 1) / 2) * S.spacing_m, deep = Math.max(0, szOf(who) - 1) * S.spacing_m;
      // facing each other, opened to the lens; a lone actor faces the side its stage half opens to
      const yaw = n === 1 ? (i % 2 ? -1 : 1) * S.actor_yaw : k === 0 ? S.actor_yaw : k === n - 1 ? -S.actor_yaw : (k % 2 ? -1 : 1) * S.actor_yaw * 0.8;
      // acting by mood when the brief names none (config acting.by_mood): the speaker acts the line, listeners react
      const bm = TALE_WORLD.acting.by_mood[bt.mood];
      const action = bt.actions?.[who] ?? (bm ? (speakers.has(who) ? bm.speaker : bm.listener) : speakers.has(who) && bt.mode === "tale" ? "talk" : "idle");
      // a default is a guess, never the director's choice: say it, so the author decides (audit: acting filled silently)
      if (!bt.actions?.[who] && !bt.moves?.[who]) notes.push({ level: "warn", msg: `beat ${i + 1}: ${who} acts "${action}" by default (mood ${bt.mood}) — FIX: actions.${who} = what the beat needs them to DO` });
      return { who, pos: [r2(x), 0, r2(st.z + (k % 2) * 0.4 - deep)], yaw: r2(yaw), action, layer: "mid" as const, ...(bt.transform?.who === who ? { transform: { to: bt.transform.to, at: (bt.transform.at ?? [0.25, 0.8]) as [number, number], ...(bt.transform.into ? { into: bt.transform.into } : {}) } } : {}) };
    });
    // moves: a walk / run across the beat; a chaser starts gap_m behind whom it chases, on the same heading
    const M = W.direction.moves, cueOf = (w: string) => cast.find((c) => c.who === w);
    const headingOf = (m: { to?: string; yaw_deg?: number }) => (m.yaw_deg ?? M.dirs[m.to ?? "right"] ?? 90) * Math.PI / 180;
    for (const [who, m] of Object.entries(bt.moves ?? {})) {
      const c = cueOf(who);
      if (!c) { notes.push({ level: "warn", msg: `beat ${i + 1}: moves.${who} — ${who} is not in the beat's cast` }); continue; }
      c.walk = [...M.walk_window] as [number, number];
      c.walk_m = m.m ?? 2.5;
      if (m.gait && m.gait !== "walk") c.gait = m.gait;
      c.yaw = r2(headingOf(m));
    }
    for (const [who, m] of Object.entries(bt.moves ?? {})) {
      const c = cueOf(who), tgt = m.after ? cueOf(m.after) : undefined;
      if (!c || !m.after) continue;
      if (!tgt) { notes.push({ level: "warn", msg: `beat ${i + 1}: ${who} chases ${m.after}, who is not in the beat` }); continue; }
      const yaw = tgt.walk ? tgt.yaw : c.yaw;
      c.yaw = yaw;
      const gap = M.gap_m;
      c.pos = [r2(tgt.pos[0] - Math.sin(yaw) * gap), 0, r2(tgt.pos[2] - Math.cos(yaw) * gap)];
      if (!m.m && tgt.walk_m) c.walk_m = tgt.walk_m;
    }
    const cards = ids.filter((w) => !seen.has(w)).map((who) => ({ who, u: [0.2, 0.95] as [number, number] }));
    ids.forEach((w) => seen.add(w));
    // a frame the author chose is LOCKED: the solver may not swap its size / angle to dodge a repeat (it reports instead)
    const frame: TaleFrameIntent = bt.frame ? { ...bt.frame, locked: true } : autoFrame(brief.beats.map((x) => x.mode), i, brief.beats.map((x) => x.trio !== true));
    if (bt.frame?.size === "close" && bt.trio === true && bt.mode !== "witness") notes.push({ level: "warn", msg: `beat ${i + 1}: frame "close" with the trio on the stage cannot be a close-up (the eyewitnesses would cover the face; TALE_SIZE_LABEL) — FIX: trio false for this beat, or size medium` });
    const sit = bt.situation ?? (i > 0 && place !== prevPlace ? "place_near" : undefined);
    const bridge = i > 0 && sit ? pick(sit) : undefined;
    prevPlace = place;
    if (midIds.length) prevMids = midIds;
    // breathing (reference nicomeetsirrens: a voice pause every ~6 s, a held beat at the turns): the beat's fn holds a silence,
    // and the last shot of a witness opener holds for the camera's move from the hosts into the story
    const BR = TALE_WORLD.direction.breath, opener = bt.mode === "witness" && brief.beats.slice(0, i + 1).every((x) => x.mode === "witness") && brief.beats[i + 1]?.mode !== "witness";
    const hold = bt.hold_s ?? Math.max(BR?.by_fn?.[bt.fn ?? ""] ?? 0, opener ? BR?.open_move_s ?? 0 : 0);
    return {
      id: i + 1, name: bt.name ?? `beat_${i + 1}`, mood: bt.mood, place, mode: bt.mode,
      lines: timeLines(bt.lines.map((l) => ({ ...l, at: l.at as number }))),
      frame, cast, ...(cards.length ? { cards } : {}), ...(bridge ? { bridge } : {}),
      ...(bt.fn ? { fn: bt.fn } : {}), ...(typeof bt.feel === "number" ? { feel: bt.feel } : {}), ...(bt.why ? { why: bt.why } : {}),
      ...(hold > 0 ? { hold_s: hold } : {}), ...(bt.trio === true ? { trio: true } : bt.trio === false ? { trio: false } : {}), ...(bt.env?.length ? { env: bt.env } : {}), ...(bt.said_not_shown ? { said_not_shown: bt.said_not_shown } : {}),
    };
  });
  if (set.filter((s) => s.sig).length < 2) notes.push({ level: "warn", msg: "fewer than 2 story signatures (set[].sig): mark what only this tale has" });
  if (placeIds.length > 1 && !brief.set.some((x) => x.place && x.place !== first)) notes.push({ level: "warn", msg: "every set piece stands at the first place: give each place its own pieces (set[].place)" });
  if (!brief.direction) notes.push({ level: "warn", msg: "no direction: the tale gets no director gates — FIX: direction {logline, theme, question, pov, setups} (skill references/DIRECTING.md); plan_tale fails without it" });
  notes.push({ level: "info", msg: "skeleton: add scatter (props strewn on the ground) and more set dressing until qa_paper_tale --tale <id> shows no TALE_FRAME_EMPTY / TALE_HORIZON_BARE" });
  const tale: TaleDoc = {
    id: brief.id, title: brief.title, region: brief.region, fps,
    host: { trio: [...SOLVER_TRIO] }, places, set, cast: brief.cast, shots,
    ...(brief.direction ? { direction: brief.direction } : {}),
    ...(brief.culture ? { culture: brief.culture } : {}), ...(brief.extras ? { extras: brief.extras } : {}), ...(brief.world ? { world: brief.world } : {}),
  };
  return { tale, notes };
}

/** Put every set piece at REAL size: scale = real_h x world ratio / recipe height x the paper band's middle (myth pieces keep theirs). */
export function scaleTaleSet(look: PaperLook, t: TaleDoc): TaleDoc {
  const kit = createPaperKit(look), cache = new Map<string, number>(), W = TALE_WORLD;
  const ids = Object.keys(t.cast);
  const ratio = ids.length ? ids.reduce((k, id) => k + buildCharacter(kit, id).height, 0) / ids.length / REAL_ADULT_M : 1;
  const mid = Math.sqrt(W.scale.paper_band[0] * W.scale.paper_band[1]);
  const set = t.set.map((s) => {
    const real = W.scale.real_h[s.recipe];
    if (!real || s.scale !== undefined) return s;
    const h = recipeHeightOf(kit, cache, s.recipe);
    return { ...s, scale: r2((real * ratio * mid) / h) };
  });
  kit.dispose();
  return { ...t, set };
}
