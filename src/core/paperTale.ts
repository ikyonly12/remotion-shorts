// Paper-world T-C: inside the tale (user 2026-12-12, reference channel Nicomeetssiren). One tale = one data file
// (src/lab/paperworld/tales/<tale>/tale.json): its own set (recipes placed for THIS story, never a template), its own
// cast (paperCharacter, role "tale") acting on the MID layer, and the travelling trio (Kirana, Bangau, Kancil, the same
// selected variants as the plane) watching from the FRONT layer at the frame edges. A new tale character gets a paper
// name tag the first time it is on screen. Moods / lightning / hit-stop come from paperMood + paperAtmos.
// checkTale() = data gates, probeTale() = framing gates on the camera of every shot (no WebGL). Remotion time only.
import * as THREE from "three";
import motifsJson from "../../config/paper_motifs.json";
import { type PaperKit, type PaperLook, createPaperKit, createPaperLights, labelCard } from "./paperWorld";
import { buildCharacter, CAST, proposeVariants, type Character } from "./paperCharacter";
import { buildRecipe, palPath, RECIPES } from "./paperRecipe";
import { applyMoodLight, blendMood, createMoodRig, getMood, moodAtFrame, moodLook, MOODS, type MoodKey, type PaperMood } from "./paperMood";
import { createAtmosphere, type Impact } from "./paperAtmos";
import { alignHold, hitStopFrame, paperShake, type CamImpact } from "./paperCamera";
import { applyPaperMotion, stepped } from "./paperMotion";
import { PAL } from "./paperStylePack";
import type { TaleOwnWorld } from "./paperTaleOwn";
import { buildTaleEnvironment, checkTaleScale, castScale, checkTaleWorld, REAL_ADULT_M, recipeHeightOf, TALE_WORLD, type TaleEnv, type TalePlace, type TaleSetPiece } from "./paperTaleWorld";
import type { CueShot } from "./paperSound";
import { pieceRadius, resolveTale, timeLines as timeLinesOf, type TaleFrameIntent } from "./paperTaleSolve";
import { checkDirection } from "./paperTaleDirect";
import { buildBangau, buildPlaneRig, buildWipeClouds, placeWipeClouds, TRAVEL } from "./paperTravel";
export { resolveTale, solveShotCamera, trioMarks, timeLines, pieceRadius, type TaleFrameIntent } from "./paperTaleSolve";

type V3 = [number, number, number];
export type TaleCastCue = { who: string; pos: V3; yaw: number; action?: string; layer: "front" | "mid"; walk?: [number, number]; walk_m?: number; talking?: boolean;
  /** the action played while the cue walks (walk window): walk (default), run... (config actions of the rig) */
  gait?: string;
  /** the actor climbs / steps up from its mark to `to` over [u0, u1] of the shot (via = the step in between, e.g. onto
   * a wing before the seat): a quadratic curve, facing the travel, playing `action` (default gait / walk); after the
   * window the cue's own `action` holds at `to` (e.g. sit). Boarding is shown, never a cut to already-seated. */
  climb?: { at: [number, number]; to: V3; via?: V3; action?: string };
  /** the actor changes over u0..u1 of the shot: to = a config transforms row (batu, emas, menjadi...); into = the cast character it becomes (menjadi) */
  transform?: TaleTransform };
export type TaleTransform = { to: string; at: [number, number]; into?: string };
/** villagers standing behind the action at a place (role "extra" characters, one per proposed variant) */
export type TaleExtras = { place: string; who: string; n: number; action?: string };
/** T-C directing (user 2026-12-12): the trio are invisible eyewitnesses. Each shot has ONE narration mode and the
 * camera follows it: "tale" = a tale character acts and speaks (lens on that speaker, the trio at the edges);
 * "witness" = the trio reacts and talks about the story (lens turns to the trio's faces); "kancil_narrates" = the tale
 * plays while Kancil narrates over it (lens on the tale scene, tale mouths closed). */
export const TALE_MODES = ["tale", "witness", "kancil_narrates"] as const;
export type TaleMode = (typeof TALE_MODES)[number];
/** at: seconds from the shot start (absent = right after the line before: paperTaleSolve timeLines) */
export type TaleLine = { who: string; text: string; at: number; /** the spoken length from the real voice (s, scripts/paper_sync_lines.mjs); absent = estimated from the words */ dur?: number };
export const TALE_NARRATOR = "kancil";
/** a line's time in its shot: max(timing.line_min_s, words x timing.word_s) from its at */
export const lineSpan = (l: TaleLine): [number, number] => [l.at ?? 0, (l.at ?? 0) + (typeof l.dur === "number" && l.dur > 0 ? l.dur : Math.max(TALE_WORLD.timing.line_min_s, l.text.trim().split(/\s+/).length * TALE_WORLD.timing.word_s))];
/** a tale shot as written: camera is optional (solved from frame, paperTaleSolve), trio cues too */
export type TaleShotIn = {
  id: number | string; name: string; mood: string; place: string; mode: TaleMode; lines: TaleLine[];
  /** hand camera (override); absent = solved from frame */
  camera?: { from: { pos: V3; look: V3 }; to: { pos: V3; look: V3 } };
  /** the framing intent the solver turns into camera + trio marks */
  frame?: TaleFrameIntent;
  /** hand shot length in frames (override, must sit in timing min_s..max_s); absent = from the words */
  frames?: number;
  /** extra silence held after the last line, s (a breath, a look, the move into the next beat): adds to timing.hold_s and
   * to the max_s clamp (plan_tale fills it from config direction.breath; reference nicomeetsirrens breathes every ~6 s) */
  hold_s?: number;
  /** how the oner gets INTO this shot when the place changes or time skips (config bridges: kind fit for the story situation) */
  bridge?: { kind: string; situation: string };
  cast: TaleCastCue[];
  cards?: { who: string; u: [number, number] }[];
  impacts?: { u: number; hold?: number; strength?: number; kind?: Impact["kind"]; pos?: V3 }[];
  /** director layer (paperTaleDirect): the beat's dramatic function, its emotional intensity 0..1 and why it is there */
  fn?: string; feel?: number; why?: string;
  /** false = no eyewitness trio in this tale / narration shot (the story fills the frame); witness shots always have it */
  trio?: boolean;
  /** the world changes over this shot (things grow, water rises) and stays changed at this place */
  env?: TaleEnvCue[];
  /** the beat says a show-word it deliberately does not show: stem -> the director's reason ([TALE_WORDS_UNSHOWN]) */
  said_not_shown?: Record<string, string>;
};
/** a world change over a shot window: rise = n pieces grow out of the ground; flood = a paper sheet rises to level_m */
export type TaleEnvCue = { kind: "rise" | "flood"; recipe?: string; tint?: string; at: [number, number]; n?: number; spread_m?: number;
  /** around / behind this cast id; between = along the line between two cast ids (where they stand at the window's end) */
  near?: string; between?: [string, string]; level_m?: number; scale?: number };
/** the director's intent for the whole tale (paperTaleDirect; skill references/DIRECTING.md) */
export type TaleDirection = {
  logline: string; theme: string; question: string;
  /** whose story it is: a cast id */
  pov: string;
  /** something shown early that pays off later: beats are 1-based shot indices */
  setups?: { what: string; setup: number; payoff: number }[];
};
/** a resolved shot: camera and the trio's marks filled */
export type TaleShot = TaleShotIn & { camera: NonNullable<TaleShotIn["camera"]> };
/** episode-1 studio (TaleDoc.kind "studio", iky 2026-12-15): the paper plane takes off with the trio aboard (Kirana and
 * Kancil on its seat, Bangau flying beside it, the travel rig itself) over [at] of its shot, along a curve from -> via ->
 * to (out through the studio window), and the tale ends inside a cloud bank over its last cloud_s seconds; the flight
 * opens out of that bank (TravelSpec.open_cloud), so studio -> T-A is one cloud transition, never a flat cut */
export type TaleLaunch = { shot: number | string; at: [number, number]; from: V3; via: V3; to: V3; cloud_s?: number;
  /** first shot the plane stands parked in the set at `from` (riders + crane hidden until the launch shot, the
   * standing trio boards it on camera: cast cue climb, gated by [TALE_LAUNCH_TELEPORT]) */
  visible_from?: number | string };
export type TaleDoc = {
  id: string; title: string; region: string; fps: number;
  /** "studio" = the trio's own studio that opens episode 1 (no story: the story-structure / colour-script / mode gates
   *  do not apply, the craft, framing and line gates do); default a story */
  kind?: "story" | "studio";
  /** kind "studio": the plane's take-off (TaleLaunch) */
  launch?: TaleLaunch;
  /** legacy: shots used to be this long each; shot length now follows the words (taleTimeline) */
  segment_frames?: number;
  /** the travelling trio, ids from config/paper_characters.json (they keep the variant the user selected) */
  host: { trio: string[] };
  /** the people whose tale it is (bugis, minang...): its buildings must be theirs ([TALE_RECIPE_SUBSTITUTE]) */
  culture?: string;
  /** where the tale is set (paperTaleWorld): biome, shoreline, the sun's world azimuth */
  places: Record<string, TalePlace>;
  /** the story's own set: recipes placed for this tale at REAL size, in a zone of the biome that allows them.
   * sig = a story signature the gate wants on screen; myth = a legendary piece (may stand up to myth_max x real) */
  set: TaleSetPiece[];
  /** small props strewn over an area (seeded, this tale's own): rocks / shells / rice on the ground between the layers */
  scatter?: { recipe: string; area: [number, number, number, number]; count: number; scale: [number, number]; seed?: number }[];
  /** the tale's own characters (role "tale"): name tag text */
  cast: Record<string, { card: string; sub: string; /** a stranger from another people (allowed a foreign culture / costume) */ outsider?: boolean; /** config direction.sizes: adult (default), child, baby, giant */ size?: string }>;
  /** the director layer (required for production: qa_paper_tale --production) */
  direction?: TaleDirection;
  /** villagers behind the action ([TALE_EXTRAS_*]) */
  extras?: TaleExtras[];
  shots: TaleShotIn[];
  /** the tale's own world: palette from its script, pieces built from structure primitives, the biome of each place
   * (src/core/paperTaleOwn.ts; .agents/skills/paper-world/references/PAPERCRAFT_METHOD.md) */
  world?: TaleOwnWorld;
  /** lens blur on the tale stage (x look.dof.c_inf): the trio in front stays readable (Nicomeetssiren: hosts sharp;
   * a blurred front read as 63 % empty tiles on run 48966834046). default TALE_DOF_SCALE */
  dof_scale?: number;
};
export const TALE_DOF_SCALE = 0.35;
/** framing grammar bands: low / high lens heights (m), the opening must be >= open_wide x the widest later tale shot */
export const TALE_FRAMING = TALE_WORLD.framing;
export type TaleIssue = { code: string; msg: string; frame?: number };
export type ResolvedTale = Omit<TaleDoc, "shots"> & { shots: TaleShot[] };

/** Shot length follows the words (config timing): the last line's end + hold_s, clamped to min_s..max_s; a shot.frames
 * override is taken as written (checkTale bands it). starts[i] = shot i's first frame on the tale's own timeline. */
export type TaleTimeline = { starts: number[]; lens: number[]; total: number };
export function taleShotFrames(t: TaleDoc, s: TaleShotIn): number {
  if (typeof s.frames === "number") return Math.round(s.frames);
  const T = TALE_WORLD.timing, end = Math.max(0, ...resolveTaleLines(s).map((l) => lineSpan(l)[1]));
  const H = Math.max(0, s.hold_s ?? 0);
  return Math.round(Math.min(T.max_s + H, Math.max(T.min_s, end + T.hold_s + H)) * t.fps);
}
const resolveTaleLines = (s: TaleShotIn) => (s.lines ?? []).some((l) => typeof l.at !== "number") ? timeLinesOf(s.lines) : s.lines ?? [];
export function taleTimeline(t: TaleDoc): TaleTimeline {
  const lens = (t.shots ?? []).map((s) => taleShotFrames(t, s)), starts: number[] = [];
  lens.reduce((f, n, i) => { starts[i] = f; return f + n; }, 0);
  return { starts, lens, total: lens.reduce((a, b) => a + b, 0) };
}

const lerp3 = (a: V3, b: V3, u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
const smooth = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** The tale's shots as sound cue shots (src/core/paperSound.ts CueShot), on the oner's own timeline (taleTimeline):
 * biome = the shot place's T-C biome, so paperSound biomeAmbience lays the place beds under the mood bed (Paket 4).
 * A oner never cuts: transition "move" inside a place, the bridge kind where a bridge leads in. */
export function taleCueShots(tIn: TaleDoc): CueShot[] {
  const t = resolveTale(tIn), TL = taleTimeline(t), trio = new Set(t.host.trio);
  return t.shots.map((s, i) => ({
    start: TL.starts[i], end: TL.starts[i] + TL.lens[i], place: s.place, mood: s.mood,
    transition: i === 0 ? "start" : s.bridge?.kind ?? "move", interior: false,
    arrived: i > 0 && t.shots[i - 1].place !== s.place,
    walkers: s.cast.filter((c) => !trio.has(c.who) && (c.walk || c.walk_m)).map((c) => c.who),
    biome: t.places[s.place]?.biome,
  }));
}
export const TALE_HOST_TRIO = ["kirana", "bangau", "kancil"];

// ------------------------------------------------------------------ colour script (A4/E10)
type Grade = PaperMood["grade"];
/** a mood grade pushed away from neutral by config color_script.gain (T-C: each beat reads as its own colour) */
export function taleGrade(g: Grade): Grade {
  const G = TALE_WORLD.color_script.gain;
  return { ...g, exposure_mul: 1 + (g.exposure_mul - 1) * G.exposure, sat_mul: Math.max(0.2, 1 + (g.sat_mul - 1) * G.sat), tint: g.tint.map((v) => v * G.tint) };
}
const srgbLab = (c: number[]): number[] => {
  const lin = (v: number) => { v = Math.min(1, Math.max(0, v)); return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = c.map(lin), f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
};
/** the predicted colour spread of a tale: the paper colour under each shot's (gained) grade, largest CIE76 distance */
export function taleColorSpread(t: TaleDoc): number {
  const P = TALE_WORLD.color_script.paper_rgb;
  const labs = [...new Set(t.shots.map((s) => s.mood))].filter((m) => MOODS.moods[m]).map((m) => {
    const g = taleGrade((MOODS.moods[m] as PaperMood).grade), c = P.map((v) => v * g.exposure_mul), l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    return srgbLab(c.map((v, i) => l + (v - l) * g.sat_mul + (g.tint[i] ?? 0)));
  });
  let best = 0;
  for (const a of labs) for (const b of labs) best = Math.max(best, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
  return best;
}

// ------------------------------------------------------------------ data gates
export function checkTale(tIn: TaleDoc): TaleIssue[] {
  const t = resolveTale(tIn), TL = taleTimeline(t), T = TALE_WORLD.timing;
  const out: TaleIssue[] = [];
  const add = (code: string, msg: string, frame?: number) => out.push({ code, msg, frame });
  const story = t.kind !== "studio";
  if (story) {
    const de = taleColorSpread(t), min = TALE_WORLD.color_script.min_de;
    if (de < min) add("TALE_COLOR_SCRIPT_FLAT", `the beats' moods grade the paper only ${de.toFixed(1)} dE apart (< ${min}): the tale reads as one colour (A4/E10) — FIX: moods further apart per beat (night / storm / gold...), or config/paper_tale_world.json color_script.gain`);
  }
  // scene bridges: a place change / time skip inside the oner is a bridge fit for the story situation, never a cut
  {
    const BR = TALE_WORLD.bridges, uses: Record<string, number> = {};
    t.shots.forEach((s, i) => {
      if (i === 0) { if (s.bridge) add("TALE_BRIDGE_UNKNOWN", `shot ${s.id}: the first shot has a bridge — FIX: a bridge leads INTO a shot from the one before`); return; }
      const changed = t.shots[i - 1].place !== s.place, b = s.bridge;
      if (!b) { if (changed) add("TALE_BRIDGE_MISSING", `shot ${s.id}: the place changes ${t.shots[i - 1].place} -> ${s.place} with no bridge (a cut inside the oner) — FIX: shot.bridge {kind, situation} from config bridges.situations`); return; }
      const sit = BR.situations[b.situation], kind = BR.kinds[b.kind];
      if (!sit || !kind) { add("TALE_BRIDGE_UNKNOWN", `shot ${s.id}: bridge ${JSON.stringify(b)} — FIX: situation one of ${Object.keys(BR.situations).join("/")}, kind one of ${Object.keys(BR.kinds).join("/")}`); return; }
      if (!sit.allow.includes(b.kind)) add("TALE_BRIDGE_UNFIT", `shot ${s.id}: ${b.kind} does not fit a ${b.situation} — FIX: one of ${sit.allow.join(", ")}`);
      if ((sit.place === "same" && changed) || (sit.place === "change" && !changed)) add("TALE_BRIDGE_SITUATION_MISMATCH", `shot ${s.id}: a ${b.situation} must ${sit.place === "same" ? "stay in" : "leave"} the place, but the place ${changed ? "changes" : "stays"} — FIX: the situation the story really has`);
      if (!kind.built) add("TALE_BRIDGE_UNBUILT", `shot ${s.id}: bridge ${b.kind} is in the library but not built yet — FIX: build it (config bridges.kinds + paperTale camPathAt), or pick a built one fit for ${b.situation}`);
      uses[b.kind] = (uses[b.kind] ?? 0) + 1;
    });
    for (const [k, n] of Object.entries(uses)) if (n > BR.max_uses) add("TALE_BRIDGE_REPEAT", `bridge ${k} used ${n}x (max ${BR.max_uses}) — FIX: vary the bridges; the situation table lists the alternatives`);
  }
  if (JSON.stringify(t.host?.trio ?? []) !== JSON.stringify(TALE_HOST_TRIO)) add("TALE_HOST_MISMATCH", `host.trio ${JSON.stringify(t.host?.trio)} — FIX: ${JSON.stringify(TALE_HOST_TRIO)} (the same trio that flies the plane)`);
  for (const id of TALE_HOST_TRIO) if (!CAST.selected[id]) add("TALE_HOST_MISMATCH", `${id} has no selected variant: the tale would show a different ${id} than the plane — FIX: config/paper_characters.json selected.${id}`);
  for (const [id] of Object.entries(t.cast ?? {})) {
    const def = CAST.characters[id];
    if (!def) add("TALE_CAST_UNKNOWN", `tale character "${id}" is not in config/paper_characters.json — FIX: add it (role "tale") with its axes`);
    else if (def.role !== "tale") add("TALE_CAST_UNKNOWN", `"${id}" has role "${def.role}", a tale character has role "tale"`);
  }
  for (const s of t.set ?? []) if (!RECIPES.recipes[s.recipe]) add("TALE_SET_SCHEMA", `set piece recipe "${s.recipe}" is unknown — FIX: one of config/paper_recipes.json`);
  // geography (user grid review 2026-12-12): biome zones, far-only shapes, sky pieces, nobody in the sea
  const scat = (t.scatter ?? []).flatMap((x) => [[x.area[0], x.area[2]], [x.area[1], x.area[3]]].map(([px, pz]) => ({ recipe: x.recipe, pos: [px, 0, pz] as V3 })));
  // a tale's buildings are its own people's: same island family, same culture when both declare one (never a Minang house as a Bugis palace)
  {
    const fam = (r?: string) => { if (!r) return undefined; for (const [k, v] of Object.entries(TALE_WORLD.region_family)) if (Array.isArray(v) && (k === r || v.includes(r))) return k; return r; };
    const tf = fam(t.region);
    for (const p of t.set ?? []) {
      const r = RECIPES.recipes[p.recipe];
      if (!r || r.kind !== "architecture") continue;
      const wrongFam = !!r.region && fam(r.region) !== tf, wrongCul = !!t.culture && !!r.culture && r.culture !== t.culture;
      if (wrongFam || wrongCul) add("TALE_RECIPE_SUBSTITUTE", `${p.recipe}${p.sig ? ` (${p.sig})` : ""} is a ${r.culture ?? r.region} building (${r.region}) in a ${t.culture ?? t.region} tale (${t.region}) — FIX: build the tale's own building as a new recipe from a brief (parts library: part_*), never borrow another people's`);
    }
  }
  for (const w of checkTaleWorld(t.places, [...(t.set ?? []), ...scat], (t.shots ?? []).flatMap((sh) => sh.cast.filter((c) => !TALE_HOST_TRIO.includes(c.who))))) add(w.code, w.msg);
  // stacked-sheet rocks / buildings shrunk below a third read as stepped pyramids (stills run 48966834046)
  for (const s of [...(t.set ?? []).map((x) => ({ recipe: x.recipe, lo: x.scale ?? 1 })), ...(t.scatter ?? []).map((x) => ({ recipe: x.recipe, lo: x.scale[0] }))]) {
    const kind = (RECIPES.recipes[s.recipe] as { kind?: string } | undefined)?.kind;
    if ((kind === "rock" || kind === "architecture") && s.lo < 0.35) add("TALE_SCATTER_MISREAD", `${s.recipe} (${kind}) at scale ${s.lo} < 0.35 reads as a stepped pyramid — FIX: a bigger piece or a flora / vehicle prop`);
  }
  if ((t.set ?? []).filter((s) => s.sig).length < 2) add("TALE_SET_SIGNATURE_MISSING", "fewer than 2 story signatures in the set (sig) — FIX: mark the objects only THIS tale has (its ship, its rock, its house)");
  const seen = new Set<string>();
  t.shots.forEach((s, i) => {
    const f0 = TL.starts[i];
    const air = (MOODS.moods[s.mood] as { atmos?: Record<string, number> } | undefined)?.atmos ?? {};
    if (air.smoke && !t.set.some((x) => (RECIPES.recipes[x.recipe]?.tags ?? []).includes("fire"))) add("TALE_AIR_MISFIT", `shot ${s.id}: mood "${s.mood}" fills the air with smoke curls but the set has no fire — FIX: a mood without smoke, or the fire the smoke comes from`, f0);
    if (!MOODS.moods[s.mood]) add("TALE_SCHEMA", `shot ${s.id}: mood "${s.mood}" — FIX: one of ${Object.keys(MOODS.moods).join(", ")}`, f0);
    if (!t.places[s.place]) add("TALE_SCHEMA", `shot ${s.id}: place "${s.place}" is not in places`, f0);
    const ids = s.cast.map((c) => c.who);
    const lines = s.lines ?? [], who = new Set(lines.map((l) => l.who));
    if (!TALE_MODES.includes(s.mode)) add("TALE_MODE_SCHEMA", `shot ${s.id}: mode "${String(s.mode)}" — FIX: one of ${TALE_MODES.join(", ")}`, f0);
    // a wordless shot is allowed when it SHOWS something (a move, an acting action, a transform, a world change): shown, not told
    const shows = (s.env?.length ?? 0) > 0 || (!!t.launch && String(t.launch.shot) === String(s.id)) || s.cast.some((c) => !!c.transform || !!c.climb || (!!c.walk && !TALE_HOST_TRIO.includes(c.who)) || (!TALE_HOST_TRIO.includes(c.who) && !!c.action && !TALE_WORLD.acting.plain.includes(c.action)));
    if (!lines.length && !shows) add("TALE_MODE_LINES", `shot ${s.id} (${s.mode}): no lines and nothing shown — FIX: words, or a silent beat that shows an action / move / climb / transform / env change`, f0);
    for (const l of lines) if (!ids.includes(l.who) && !(s.mode === "kancil_narrates" && l.who === TALE_NARRATOR)) add("TALE_MODE_LINES", `shot ${s.id}: ${l.who} speaks but is not in the shot`, f0);
    // shot length follows the words: a line must end inside its shot (the max_s clamp or a frames override can cut it)
    for (const l of lines) if (lineSpan(l)[1] > TL.lens[i] / t.fps + 1e-6) add("TALE_LINE_UNFIT", `shot ${s.id}: ${l.who}'s line "${l.text}" ends at ${lineSpan(l)[1].toFixed(2)} s, the shot lasts ${(TL.lens[i] / t.fps).toFixed(2)} s (band ${T.min_s}-${T.max_s} s) — FIX: fewer words, an earlier at, or split it over two shots`, f0);
    if (typeof s.frames === "number" && (s.frames < T.min_s * t.fps - 1e-6 || s.frames > T.max_s * t.fps + 1e-6)) add("TALE_SHOT_BAND", `shot ${s.id}: frames ${s.frames} (${(s.frames / t.fps).toFixed(2)} s) is outside the shot band ${T.min_s}-${T.max_s} s — FIX: drop frames (the words set the length) or keep it inside config timing`, f0);
    if (s.mode === "tale") {
      if ([...who].some((w) => TALE_HOST_TRIO.includes(w))) add("TALE_MODE_LINES", `shot ${s.id} (tale): the trio speaks in a tale shot — FIX: mode "witness" for their reaction`, f0);
      for (const h of TALE_HOST_TRIO) if (s.trio === true && !ids.includes(h)) add("TALE_TRIO_MISSING", `shot ${s.id} (tale): ${h} is not watching but the beat asks for the trio (trio: true) — FIX: drop trio: true (default: the story fills the frame), or solve the trio's marks`, f0);
    }
    // iky 2026-12-15 (ref nicomeetsirrens): the story is never filmed from behind the three hosts; they open the tale and
    // come back as short full-frame witness inserts. trio: true on a tale / narration shot is an explicit, rare choice
    if (s.mode !== "witness" && s.trio === true) add("TALE_TRIO_OVER_STORY", `shot ${s.id} (${s.mode}): the trio stands at the frame edges over the story (trio: true) — FIX: drop it; the hosts react in a short witness insert instead (ref: frame characters only in the opening, 1-2 inserts, the close)`, f0);
    if (s.mode === "witness" && [...who].some((w) => !TALE_HOST_TRIO.includes(w))) add("TALE_MODE_LINES", `shot ${s.id} (witness): a tale character speaks — FIX: only the trio talks in a witness shot`, f0);
    if (s.mode === "kancil_narrates") {
      if ([...who].some((w) => w !== TALE_NARRATOR)) add("TALE_MODE_LINES", `shot ${s.id} (kancil_narrates): ${[...who].join(", ")} speak — FIX: only ${TALE_NARRATOR} narrates`, f0);
      if (!s.cast.some((c) => c.layer === "mid")) add("TALE_CAMERA_OFF_SPEAKER", `shot ${s.id} (kancil_narrates): no tale character in the shot — FIX: the narration plays over the tale scene`, f0);
    }
    // the tale's people cannot see the trio: they never name or address them
    for (const l of lines) if (!TALE_HOST_TRIO.includes(l.who) && /\b(kirana|bangau|kancil)\b/i.test(l.text)) add("TALE_CAST_SEES_TRIO", `shot ${s.id}: ${l.who} names the trio ("${l.text}") — FIX: the tale's people cannot see the eyewitnesses`, f0);
    for (const c of s.cast) {
      const host = TALE_HOST_TRIO.includes(c.who);
      if (!host && !t.cast[c.who]) add("TALE_CAST_UNKNOWN", `shot ${s.id}: "${c.who}" is neither the trio nor in cast`, f0);
      if (host && c.layer !== "front") add("TALE_TRIO_MISSING", `shot ${s.id}: ${c.who} is on layer "${c.layer}" — FIX: layer "front"`, f0);
      if (!host && c.layer !== "mid") add("TALE_CAST_NOT_MID", `shot ${s.id}: tale character ${c.who} on layer "${c.layer}" — FIX: layer "mid" (the trio owns the front)`, f0);
      if (!host && !seen.has(c.who)) {
        seen.add(c.who);
        if (!(s.cards ?? []).some((k) => k.who === c.who)) add("TALE_NAME_CARD_MISSING", `shot ${s.id}: ${c.who} appears for the first time without a name tag — FIX: cards: [{ who: "${c.who}", u: [0.15, 0.9] }]`, f0);
      }
    }
  });
  // framing grammar (Claude's grid verdict 2026-12-12: every shot was the same eye-level over-the-shoulder, Kirana always
  // on the left, two witness shots on one camera): no repeated lens, one low or high angle, an establishing opening,
  // and the trio's arrangement flips at least once
  const camOf = (s: TaleShot) => { const p = new THREE.Vector3(...s.camera.from.pos), d = new THREE.Vector3(...s.camera.from.look).sub(p).normalize(); return { p, d }; };
  for (let i = 0; i < (t.shots ?? []).length; i++) for (let j = i + 1; j < t.shots.length; j++) {
    const a = camOf(t.shots[i]), b = camOf(t.shots[j]);
    if (a.p.distanceTo(b.p) < TALE_FRAMING.repeat_m && THREE.MathUtils.radToDeg(a.d.angleTo(b.d)) < TALE_FRAMING.repeat_deg) add("TALE_FRAMING_REPEAT", `shots ${t.shots[i].id} and ${t.shots[j].id} use the same lens (${a.p.distanceTo(b.p).toFixed(2)} m, ${THREE.MathUtils.radToDeg(a.d.angleTo(b.d)).toFixed(0)} deg): a repeated frame reads as a loop — FIX: another height / side / distance for the later shot`);
  }
  if ((t.shots ?? []).length >= 4) {
    const ys = t.shots.map((s) => s.camera.from.pos[1]);
    if (!ys.some((y) => y < TALE_FRAMING.low_y || y > TALE_FRAMING.high_y)) add("TALE_FRAMING_MONOTONE", `every lens stands ${Math.min(...ys).toFixed(1)}-${Math.max(...ys).toFixed(1)} m high: all eye level — FIX: one low angle (< ${TALE_FRAMING.low_y} m, power: the proud / cursed) or high angle (> ${TALE_FRAMING.high_y} m, the opening / the small and pleading)`);
    const dist = (s: TaleShot) => { const m = s.cast.find((c) => c.layer === "mid"); return m ? new THREE.Vector3(...s.camera.from.pos).distanceTo(new THREE.Vector3(...m.pos)) : 0; };
    // a witness opener (the hosts talk first, reference nicomeetsirrens) IS the establishing shot: its lens stands beyond
    // the first story lens and looks across the hosts into the whole stage (paperTaleSolve openAt), so only a tale that
    // opens on the story itself has to open widest
    const fi = t.shots.findIndex((s) => s.mode !== "witness"), first = t.shots[Math.max(0, fi)], rest = t.shots.slice(fi + 1).filter((s) => s.mode !== "witness").map(dist);
    if (fi === 0 && rest.length && dist(first) < Math.max(...rest) * TALE_FRAMING.open_wide) add("TALE_FRAMING_MONOTONE", `the opening shot ${first.id} is not the widest (${dist(first).toFixed(1)} m to the action vs ${Math.max(...rest).toFixed(1)} m later): the place is never established — FIX: open wide / high on the whole set, then cut in`);
    const side = (s: TaleShot) => { const { p, d } = camOf(s), right = new THREE.Vector3(-d.z, 0, d.x).normalize(), k = s.cast.find((c) => c.who === TALE_HOST_TRIO[0]); return k ? Math.sign(new THREE.Vector3(...k.pos).sub(p).dot(right)) : 0; };
    // only shots that show the trio over the story have a side to flip (default: none since 2026-12-15)
    const withTrio = t.shots.filter((s) => s.mode !== "witness" && s.cast.some((c) => c.who === TALE_HOST_TRIO[0]));
    const sides = new Set(withTrio.map(side).filter((x) => x));
    if (withTrio.length >= 3 && sides.size < 2) add("TALE_FRAMING_MONOTONE", `${TALE_HOST_TRIO[0]} stands on the same side of every tale / narration frame — FIX: flip the trio's arrangement in at least one shot (a new eyeline, not a template)`);
  }
  // the modes a tale must have come from config (direction.modes_required): the story is SHOWN; witness / narration
  // beats are the director's choice per beat, never a quota (audit Timun Mas: the quota forced narration over action)
  if (!story && t.launch) {
    const L = t.launch, li = t.shots.findIndex((s) => String(s.id) === String(L.shot));
    const v3ok = (v: unknown) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number");
    if (li < 0 || li !== t.shots.length - 1 || !(L.at?.[0] >= 0 && L.at[1] > L.at[0] && L.at[1] <= 1) || ![L.from, L.via, L.to].every(v3ok)) add("TALE_LAUNCH_SCHEMA", `launch ${JSON.stringify({ shot: L.shot, at: L.at })} — FIX: shot = the LAST shot's id, at [u0, u1] inside 0..1 ascending, from / via / to [x, y, z]`);
    else {
      // boarding is shown, never a teleport (config launch): the plane stands parked in the set before the take-off
      // and each seated rider climbs aboard on camera, ending at the plane
      const vi = L.visible_from === undefined ? -1 : t.shots.findIndex((s) => String(s.id) === String(L.visible_from));
      if (vi < 0 || vi >= li) add("TALE_LAUNCH_TELEPORT", `launch.visible_from ${JSON.stringify(L.visible_from)}: the plane pops into existence on the take-off shot — FIX: visible_from = an earlier shot's id, so it stands parked in the set while the trio boards it`);
      for (const rider of [TALE_HOST_TRIO[0], TALE_HOST_TRIO[2]]) {
        const boarded = t.shots.slice(0, li).some((s) => s.cast.some((c) => c.who === rider && c.climb && Math.hypot(c.climb.to[0] - L.from[0], c.climb.to[2] - L.from[2]) <= TALE_WORLD.launch.board_tol_m));
        if (!boarded) add("TALE_LAUNCH_TELEPORT", `${rider} is on the floor before the take-off and seated on the plane in it, with no climb shown — FIX: a cast cue climb {at, to, via?, action?} in a pre-launch shot, ending within ${TALE_WORLD.launch.board_tol_m} m of launch.from (the seat), then action "sit"`);
      }
    }
  } else if (!story) add("TALE_LAUNCH_SCHEMA", "a studio without launch: the trio never takes off — FIX: launch { shot, at, from, via, to } on the last shot");
  else if (t.launch) add("TALE_LAUNCH_SCHEMA", `launch on a story tale (${t.id}) — FIX: the take-off belongs to kind "studio" (episode 1 opening)`);
  if (story) for (const m of TALE_WORLD.direction.modes_required) if (!t.shots.some((s) => s.mode === m)) add("TALE_MODE_MONOTONE", `no "${m}" shot — FIX: the series format (config direction.modes_required) alternates the tale acting, the trio reacting and the narrator`);
  out.push(...checkTaleCharacters(t));
  // the director layer blocks any tale that carries one (every new brief: plan_tale requires it); a tale written
  // before the layer is listed as LEGACY by qa_paper_tale and blocks only under --production
  // staging data the director layer added: a world change names a built recipe / a known kind, a gait a built action
  for (const s of t.shots) {
    for (const e of s.env ?? []) {
      const ok = (e.kind === "rise" && !!e.recipe && !!RECIPES.recipes[e.recipe]) || (e.kind === "flood" && !e.recipe);
      if (!ok) add("TALE_ENV_SCHEMA", `shot ${s.id}: env ${JSON.stringify({ kind: e.kind, recipe: e.recipe })} — FIX: kind "rise" with a built recipe, or kind "flood" (tint)`);
      if (!Array.isArray(e.at) || e.at[0] < 0 || e.at[1] > 1 || e.at[0] >= e.at[1]) add("TALE_ENV_SCHEMA", `shot ${s.id}: env at ${JSON.stringify(e.at)} — FIX: [start, end] inside 0..1 of the shot`);
      for (const w of [...(e.between ?? []), ...(e.near ? [e.near] : [])]) if (!s.cast.some((c) => c.who === w)) add("TALE_ENV_SCHEMA", `shot ${s.id}: env names ${w}, who is not in the shot`);
    }
    for (const c of s.cast) if (c.gait) { const d = CAST.characters[c.who]; if (d && !CAST.actions[d.plan]?.[c.gait]) add("TALE_ACTION_UNKNOWN", `shot ${s.id}: ${c.who} moves with gait "${c.gait}", which its body (${d.plan}) has no action for — FIX: one of ${Object.keys(CAST.actions[d.plan] ?? {}).join(", ")}`); }
    for (const c of s.cast) if (c.climb) {
      const v3ok = (v: unknown) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number");
      if (!v3ok(c.climb.to) || (c.climb.via !== undefined && !v3ok(c.climb.via)) || !Array.isArray(c.climb.at) || c.climb.at[0] < 0 || c.climb.at[1] > 1 || c.climb.at[0] >= c.climb.at[1]) add("TALE_CLIMB_SCHEMA", `shot ${s.id}: ${c.who} climb ${JSON.stringify(c.climb)} — FIX: climb {at: [u0, u1] inside 0..1 ascending, to: [x, y, z], via?: [x, y, z], action?}`);
      const d = CAST.characters[c.who];
      if (d && c.climb.action && !CAST.actions[d.plan]?.[c.climb.action]) add("TALE_ACTION_UNKNOWN", `shot ${s.id}: ${c.who} climbs with action "${c.climb.action}", which its body (${d.plan}) has no action for — FIX: one of ${Object.keys(CAST.actions[d.plan] ?? {}).join(", ")}`);
    }
  }
  for (const [id, c] of Object.entries(t.cast)) if (c.size && TALE_WORLD.direction.sizes[c.size] === undefined) add("TALE_SCHEMA", `cast ${id}: size "${c.size}" — FIX: one of ${Object.keys(TALE_WORLD.direction.sizes).join(", ")}`);
  if (tIn.direction) out.push(...checkDirection(tIn));
  return out;
}

/** How alike two tales' sets are (0..1): recipe multiset Jaccard (0.7) + their signatures' recipes (0.3). A tale set is
 * designed from its story, never copied: >= TALE_SET_MAX_SIM fails [TALE_SET_TOO_SIMILAR]. */
export const TALE_SET_MAX_SIM = 0.5;
export function taleSetSimilarity(a: TaleDoc, b: TaleDoc): number {
  const jac = (x: string[], y: string[]) => {
    const cx: Record<string, number> = {}, cy: Record<string, number> = {};
    for (const r of x) cx[r] = (cx[r] ?? 0) + 1;
    for (const r of y) cy[r] = (cy[r] ?? 0) + 1;
    let inter = 0, uni = 0;
    for (const k of new Set([...Object.keys(cx), ...Object.keys(cy)])) { inter += Math.min(cx[k] ?? 0, cy[k] ?? 0); uni += Math.max(cx[k] ?? 0, cy[k] ?? 0); }
    return uni ? inter / uni : 0;
  };
  return 0.7 * jac(a.set.map((s) => s.recipe), b.set.map((s) => s.recipe)) + 0.3 * jac(a.set.filter((s) => s.sig).map((s) => s.recipe), b.set.filter((s) => s.sig).map((s) => s.recipe));
}
export function checkTaleVariety(tales: Record<string, TaleDoc>): TaleIssue[] {
  const ids = Object.keys(tales), out: TaleIssue[] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const s = taleSetSimilarity(tales[ids[i]], tales[ids[j]]);
    if (s >= TALE_SET_MAX_SIM) out.push({ code: "TALE_SET_TOO_SIMILAR", msg: `${ids[i]} and ${ids[j]} share ${(s * 100).toFixed(0)} % of their set (>= ${TALE_SET_MAX_SIM * 100} %): a tale's set comes from its own story, never a template — FIX: build ${ids[j]}'s set from what only its story has` });
  }
  return out;
}

// ------------------------------------------------------------------ world
export type TaleWorld = {
  root: THREE.Group;
  /** the look the world was built with (light reference for the darkness gate) */
  look: PaperLook;
  update: (frame: number, cam: THREE.PerspectiveCamera) => { focus: number; dofScale?: number; flash: number; night: boolean; flashColor?: string; mood?: { exposure_mul: number; sat_mul: number; tint: number[]; contrast: number; vignette: number; lift_mul?: number } };
  /** for the gates: who / which card / which signature is what */
  actors: Record<string, Character>; cards: Record<string, THREE.Object3D>; sigs: Record<string, THREE.Object3D>;
  /** world metres per real metre (the tale's adults / REAL_ADULT_M) and every sized piece (set + biome fill) */
  ratio: number; pieces: { recipe: string; h: number; sig?: string; myth?: boolean }[]; env: Record<string, TaleEnv>;
  /** per-shot starts / lengths (frames) from the words */
  timeline: TaleTimeline;
  shotAt: (frame: number) => { i: number; u: number };
  /** inside a camera move between two shots (no framing rules there; the flow gate judges it) */
  blendAt: (frame: number) => { i: number; k: number } | null;
  /** a bridge's cover card hides the lens fully at this frame (a hidden cut is allowed there) */
  coveredAt: (frame: number) => boolean;
  dispose: () => void;
};

/** Paket 3 gates: actions exist and act, transforms are known rows, the cast wears its own people's prints, extras are villagers of the tale */
export function checkTaleCharacters(t: TaleDoc): TaleIssue[] {
  const out: TaleIssue[] = [], add = (code: string, msg: string) => out.push({ code, msg }), A = TALE_WORLD.acting, XF = TALE_WORLD.transforms;
  const fam = (c?: string) => (c ? TALE_WORLD.culture_family[c] : undefined);
  const MOT = (motifsJson as unknown as { motifs: Record<string, { region?: string }> }).motifs;
  const tf = fam(t.culture);
  if (t.culture && !tf) add("TALE_CAST_CULTURE", `tale culture "${t.culture}" has no motif family — FIX: config/paper_tale_world.json culture_family.${t.culture}`);
  // costumes: every print a tale / extra character can wear (base + every axis option) comes from its own people's family
  const prints = (id: string) => { const d = CAST.characters[id]; const out2: [string, string][] = []; const take = (where: string, s: { motif?: string | null; bottom_motif?: string | null }) => { for (const m of [s.motif, s.bottom_motif]) if (m) out2.push([where, m]); }; take("base", d.base); for (const [ax, a] of Object.entries(d.axes)) for (const o of a.options) take(`${ax}.${o.id}`, o.patch as { motif?: string; bottom_motif?: string }); return out2; };
  const costume = (id: string, outsider?: boolean) => {
    const d = CAST.characters[id];
    if (!d) return;
    const cf = fam(d.culture);
    if (!d.culture) add("TALE_CAST_CULTURE", `${id} declares no culture — FIX: config/paper_characters.json characters.${id}.culture (the people it belongs to)`);
    else if (t.culture && d.culture !== t.culture && !outsider) add("TALE_CAST_CULTURE", `${id} is ${d.culture} in a ${t.culture} tale — FIX: the tale's own people, or mark the cast entry outsider: true when the story says they are strangers`);
    for (const [where, m] of prints(id)) { const r = MOT[m]?.region; if (cf && r && r !== cf) add("TALE_COSTUME_FOREIGN", `${id} ${where} wears ${m} (${r}) but is ${d.culture} (${cf}) — FIX: a ${cf} motif from config/paper_motifs.json (any option may be picked, so every option must be right)`); }
  };
  for (const [id, c] of Object.entries(t.cast ?? {})) costume(id, c.outsider);
  // actions: a named action the plan lacks silently falls back to idle
  t.shots.forEach((s) => {
    for (const c of s.cast) {
      const d = CAST.characters[c.who];
      if (d && c.action && !CAST.actions[d.plan][c.action]) add("TALE_ACTION_UNKNOWN", `shot ${s.id}: ${c.who} action "${c.action}" is not a ${d.plan} action (${Object.keys(CAST.actions[d.plan]).join(", ")}) — FIX: one of these, or a new action row in config/paper_characters.json actions.${d.plan}`);
      if ((c as { stone?: unknown }).stone) add("TALE_TRANSFORM_UNKNOWN", `shot ${s.id}: ${c.who} "stone" is retired — FIX: transform {to: "batu", at: [0.25, 0.8]}`);
      const x = c.transform;
      if (x) {
        const row = XF[x.to];
        if (!row || x.to === "_doc") add("TALE_TRANSFORM_UNKNOWN", `shot ${s.id}: ${c.who} transform "${x.to}" — FIX: one of ${Object.keys(XF).filter((k) => k !== "_doc").join(", ")} or a new row in config/paper_tale_world.json transforms`);
        else if (row.becomes && (!x.into || !t.cast[x.into] || x.into === c.who)) add("TALE_TRANSFORM_UNKNOWN", `shot ${s.id}: ${c.who} becomes "${x.into}": into must be another character of the tale's cast`);
        if (!(x.at?.length === 2 && x.at[0] >= 0 && x.at[0] < x.at[1] && x.at[1] <= 1)) add("TALE_TRANSFORM_UNKNOWN", `shot ${s.id}: transform at must be [u0, u1] inside 0..1`);
      }
    }
    // acting: under a strong mood somebody of the tale must act (not stand idle / talk / walk)
    if (s.mode !== "witness" && A.strong_moods.includes(s.mood)) {
      const mids = s.cast.filter((c) => c.layer === "mid");
      const acts = mids.filter((c) => { const d = CAST.characters[c.who], a = d && c.action ? CAST.actions[d.plan][c.action] : undefined; return !!a?.acting && !A.plain.includes(c.action!); });
      if (mids.length && !acts.length && !mids.some((c) => c.transform)) add("TALE_ACTING_FLAT", `shot ${s.id} (${s.mood}): every tale actor just ${[...new Set(mids.map((c) => c.action ?? "idle"))].join(" / ")}s — FIX: an acting action (${A.by_mood[s.mood] ? `${A.by_mood[s.mood].speaker} / ${A.by_mood[s.mood].listener}` : "point, weep, kneel_plead..."}) for the speaker or a listener`);
    }
  });
  for (const e of t.extras ?? []) {
    const d = CAST.characters[e.who];
    if (!d || d.role !== "extra") { add("TALE_EXTRAS_UNKNOWN", `extras "${e.who}" is not a role "extra" character — FIX: a warga_<people> row in config/paper_characters.json (role extra, culture, costume axes from the people's motifs)`); continue; }
    if (!t.places[e.place]) add("TALE_EXTRAS_UNKNOWN", `extras ${e.who}: place "${e.place}" is not a place of the tale`);
    if (!(e.n >= 1 && e.n <= Math.min(A.extras_max, proposeVariants(e.who).length))) add("TALE_EXTRAS_UNKNOWN", `extras ${e.who}: n ${e.n} (1..${Math.min(A.extras_max, proposeVariants(e.who).length)}, one per proposed variant: no twins)`);
    if (e.action && !CAST.actions[d.plan][e.action]) add("TALE_ACTION_UNKNOWN", `extras ${e.who}: action "${e.action}" is not a ${d.plan} action`);
    costume(e.who);
  }
  return out;
}
/** where a place's villagers stand: behind the action as the lens sees it (centre of the actors, away from the mean lens), facing it */
export function extrasMarks(t: ReturnType<typeof resolveTale>): { who: string; variant: number; place: string; pos: V3; yaw: number; action?: string }[] {
  const A = TALE_WORLD.acting, out: { who: string; variant: number; place: string; pos: V3; yaw: number; action?: string }[] = [];
  for (const e of t.extras ?? []) {
    const sh = t.shots.filter((s) => s.place === e.place);
    const mids = sh.flatMap((s) => s.cast.filter((c) => c.layer === "mid"));
    const lens = sh.filter((s) => s.mode !== "witness").map((s) => s.camera.from.pos);
    if (!mids.length || !lens.length) continue;
    const cx = mids.reduce((k, c) => k + c.pos[0], 0) / mids.length, cz = mids.reduce((k, c) => k + c.pos[2], 0) / mids.length;
    const lx = lens.reduce((k, p) => k + p[0], 0) / lens.length, lz = lens.reduce((k, p) => k + p[2], 0) / lens.length;
    let dx = cx - lx, dz = cz - lz; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    const n = Math.min(e.n, A.extras_max);
    for (let k = 0; k < n; k++) {
      const R = A.extras_r[0] + (A.extras_r[1] - A.extras_r[0]) * ((k * 0.618) % 1), side = (k - (n - 1) / 2) * A.extras_gap;
      const x = cx + dx * R - dz * side, z = cz + dz * R + dx * side;
      out.push({ who: e.who, variant: k, place: e.place, pos: [+x.toFixed(2), 0, +z.toFixed(2)], yaw: Math.atan2(cx - x, cz - z), action: e.action });
    }
  }
  return out;
}

function stoneable(c: Character) {
  const mats: { m: THREE.MeshStandardMaterial; c0: THREE.Color }[] = [];
  c.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const arr = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x.clone());
    m.material = Array.isArray(m.material) ? arr : arr[0];
    for (const x of arr) if ((x as THREE.MeshStandardMaterial).color) mats.push({ m: x as THREE.MeshStandardMaterial, c0: (x as THREE.MeshStandardMaterial).color.clone() });
  });
  const tint = new THREE.Color();
  return (k: number, to: string = PAL.tale.stone) => { const v = to.startsWith("pal:") ? String(palPath(to.slice(4))) : to; tint.set(v); for (const { m, c0 } of mats) m.color.copy(c0).lerp(tint, k); };
}

export function createTaleWorld(look: PaperLook, taleIn: TaleDoc, kitIn?: PaperKit): TaleWorld {
  const tale = resolveTale(taleIn);
  const kit = kitIn ?? createPaperKit(look);
  const root = new THREE.Group();
  root.name = `tale:${tale.id}`;
  const lights = createPaperLights(look);
  root.add(lights.group);
  const rig = createMoodRig();
  // bounce: a reflector from the lens side, up when the world sun stands behind the action (backlit faces went black, run 48975175779)
  const bounce = new THREE.DirectionalLight(0xffffff, 0);
  root.add(bounce, bounce.target);
  root.add(rig.group);
  // cast: trio first (their selected variants = the plane's), then the tale's own characters
  const actors: Record<string, Character> = {};
  const stone: Record<string, (k: number, to?: string) => void> = {};
  for (const id of [...TALE_HOST_TRIO, ...Object.keys(tale.cast)]) {
    const c = buildCharacter(kit, id);
    c.root.name = `${TALE_HOST_TRIO.includes(id) ? "host" : "tale"}:${id}`;
    c.root.traverse((m) => { if ((m as THREE.Mesh).isMesh) m.castShadow = true; });
    root.add(c.root);
    actors[id] = c;
    if (!TALE_HOST_TRIO.includes(id)) stone[id] = stoneable(c);
  }
  // villagers behind the action (role extra: one per proposed variant, no twins)
  const extras = extrasMarks(tale).map((m) => {
    const c = buildCharacter(kit, m.who, { variant: proposeVariants(m.who)[m.variant], crowd: true });
    c.root.name = `extra:${m.who}:${m.variant}`;
    c.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
    c.root.position.set(...m.pos); c.root.rotation.y = m.yaw;
    root.add(c.root);
    return { ...m, c };
  });
  // the world's metres per real metre: the tale's own adults are REAL_ADULT_M tall
  const taleIds = Object.keys(tale.cast);
  const ratio = taleIds.length ? taleIds.reduce((k, id) => k + actors[id].height, 0) / taleIds.length / REAL_ADULT_M : 1;
  // cast size (config direction.sizes): a giant is a giant against the adults, a baby is small; the world's metres stay
  // the adults' (ratio above is from the unscaled cast) [TALE_SIZE_WORDS]
  const baseScale: Record<string, number> = {};
  for (const id of Object.keys(actors)) { baseScale[id] = castScale(id, tale.cast[id]?.size); actors[id].root.scale.setScalar(baseScale[id]); }
  const heightOf = (id: string) => actors[id].height * (baseScale[id] ?? 1);
  // the studio's take-off (TaleLaunch): the travel plane rig (its seated Kirana sized to this world's Kirana), Bangau, the bank
  const launch = tale.launch ? (() => {
    const L = tale.launch!, li = tale.shots.findIndex((s) => String(s.id) === String(L.shot));
    const plane = buildPlaneRig(kit), crane = buildBangau(kit), clouds = buildWipeClouds(kit);
    const kb = new THREE.Box3().setFromObject(plane.kirana.root), kh = Math.max(1e-3, kb.max.y - kb.min.y);
    const scale = heightOf("kirana") / kh;
    for (const o of [plane.root, crane.root, clouds]) { o.visible = false; root.add(o); }
    plane.root.name = "launch:plane"; crane.root.name = "launch:bangau"; clouds.name = "launch:clouds";
    const P = (k: number) => { const a = new THREE.Vector3(...L.from), b = new THREE.Vector3(...L.via), c = new THREE.Vector3(...L.to); return a.multiplyScalar((1 - k) ** 2).addScaledVector(b, 2 * k * (1 - k)).addScaledVector(c, k * k); };
    return { L, li, plane, crane, clouds, scale, P };
  })() : null;
  // places: biome ground / sea / sky / horizon / fill / ambience, off the stage and every lens sightline
  const places: Record<string, THREE.Group> = {};
  const env: Record<string, TaleEnv> = {};
  const keepClear = tale.shots.flatMap((sh) => [...sh.cast.map((c) => ({ x: c.pos[0], z: c.pos[2], r: 1.0 })), ...[sh.camera.from.pos, sh.camera.to.pos].map((p) => ({ x: p[0], z: p[2], r: TALE_WORLD.lens_clear_m }))]);
  const sight = tale.shots.flatMap((sh) => sh.cast.filter((c) => (sh.mode === "witness") === TALE_HOST_TRIO.includes(c.who)).flatMap((c) => [sh.camera.from.pos, sh.camera.to.pos].map((p) => [new THREE.Vector3(...p), new THREE.Vector3(...c.pos)] as [THREE.Vector3, THREE.Vector3])));
  for (const [id, p] of Object.entries(tale.places)) {
    const g = new THREE.Group();
    g.name = `place:${id}`;
    g.position.set(...p.centre);
    env[id] = buildTaleEnvironment(kit, p, ratio, keepClear, sight, 4001 + id.length * 97);
    g.add(env[id].group);
    places[id] = g;
    root.add(g);
  }
  const firstPlace = Object.keys(places)[0];
  const sigs: Record<string, THREE.Object3D> = {};
  const hCache = new Map<string, number>();
  const pieces: TaleWorld["pieces"] = env[firstPlace].fill.map((o) => o.userData.tale);
  tale.set.forEach((s, k) => {
    const o = buildRecipe(kit, s.recipe, { seed: s.seed ?? 101 + k * 17 });
    // a piece of another place: pos is world metres, the place group sits at its centre
    const pl = s.place && s.place !== firstPlace && places[s.place] ? s.place : firstPlace, c0 = pl === firstPlace ? [0, 0, 0] : tale.places[pl].centre;
    o.position.set(s.pos[0] - c0[0], s.pos[1] - c0[1], s.pos[2] - c0[2]);
    o.rotation.y = s.yaw ?? 0;
    o.scale.setScalar(s.scale ?? 1);
    o.name = `set:${s.recipe}${s.sig ? `:${s.sig}` : ""}`;
    o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    places[pl].add(o);
    if (s.sig) sigs[s.sig] = o;
    pieces.push({ recipe: s.recipe, h: recipeHeightOf(kit, hCache, s.recipe) * (s.scale ?? 1), sig: s.sig, myth: s.myth });
  });
  for (const [k, sc] of (tale.scatter ?? []).entries()) {
    let st = (sc.seed ?? 7 + k * 131) >>> 0;
    const rnd = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
    for (let n = 0; n < sc.count; n++) {
      const o = buildRecipe(kit, sc.recipe, { seed: Math.floor(rnd() * 1e6) });
      o.position.set(sc.area[0] + (sc.area[1] - sc.area[0]) * rnd(), 0, sc.area[2] + (sc.area[3] - sc.area[2]) * rnd());
      o.rotation.y = rnd() * Math.PI * 2;
      o.scale.setScalar(sc.scale[0] + (sc.scale[1] - sc.scale[0]) * rnd());
      o.name = `scatter:${sc.recipe}`;
      o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      places[firstPlace].add(o);
      pieces.push({ recipe: sc.recipe, h: recipeHeightOf(kit, hCache, sc.recipe) * o.scale.x });
    }
  }
  // world changes (shot.env, config direction.env): built hidden at load, grown over their shot window, kept at their
  // place for the rest of the tale (what the words say turns into something is SHOWN turning) [TALE_WORDS_UNSHOWN]
  type EnvBuilt = { shot: number; at: [number, number]; kind: "rise" | "flood"; objs: THREE.Object3D[]; level: number };
  const envBuilt: EnvBuilt[] = [];
  const EV = TALE_WORLD.direction.env;
  const cueEnd = (sh: TaleShot, who: string, u: number) => {
    const c = sh.cast.find((x) => x.who === who);
    if (!c) return null;
    const w = c.walk ? smooth((u - c.walk[0]) / Math.max(1e-3, c.walk[1] - c.walk[0])) * (c.walk_m ?? 1.2) : 0;
    return new THREE.Vector3(c.pos[0] + Math.sin(c.yaw) * w, 0, c.pos[2] + Math.cos(c.yaw) * w);
  };
  tale.shots.forEach((sh, si) => (sh.env ?? []).forEach((e, ei) => {
    const pl = places[sh.place] ? sh.place : firstPlace, c0 = new THREE.Vector3(...(pl === firstPlace ? [0, 0, 0] as V3 : tale.places[pl].centre));
    const mids = sh.cast.filter((c) => c.layer === "mid"), half = (e.spread_m ?? 4) / 2;
    const stage = mids.length ? mids.reduce((v, c) => v.add(new THREE.Vector3(c.pos[0], 0, c.pos[2])), new THREE.Vector3()).multiplyScalar(1 / mids.length) : new THREE.Vector3(...tale.places[sh.place].centre);
    let a = stage.clone().add(new THREE.Vector3(-half, 0, -1.5)), b = stage.clone().add(new THREE.Vector3(half, 0, -1.5));
    if (e.between) { const p = cueEnd(sh, e.between[0], e.at[1]), q = cueEnd(sh, e.between[1], e.at[1]); if (p && q) { a = p.clone().lerp(q, 0.3); b = p.clone().lerp(q, 0.7); } }
    else if (e.near) { const p = cueEnd(sh, e.near, e.at[1]); if (p) { a = p.clone().add(new THREE.Vector3(-half, 0, -1.2)); b = p.clone().add(new THREE.Vector3(half, 0, -1.2)); } }
    const objs: THREE.Object3D[] = [];
    if (e.kind === "rise" && e.recipe) {
      const n = Math.max(1, Math.min(EV.rise_n_max, e.n ?? 5));
      for (let q = 0; q < n; q++) {
        const o = buildRecipe(kit, e.recipe, { seed: 4441 + si * 97 + ei * 13 + q * 7 });
        const p = a.clone().lerp(b, n > 1 ? q / (n - 1) : 0.5);
        p.x += (((q * 37) % 5) - 2) * 0.12; p.z += (((q * 53) % 5) - 2) * 0.18;
        o.position.copy(p.sub(c0)); o.rotation.y = q * 1.7;
        o.userData.s = e.scale ?? 1; o.scale.setScalar(1e-3); o.visible = false;
        o.name = `env:${e.recipe}`;
        o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
        places[pl].add(o); objs.push(o);
      }
    } else if (e.kind === "flood") {
      const ref = e.tint ?? "pal:tale.stone";
      const col = ref.startsWith("tale:") ? String(palPath(`tales.${tale.id}.${ref.slice(5)}`)) : ref.startsWith("pal:") ? String(palPath(ref.slice(4))) : ref;
      const m = new THREE.Mesh(new THREE.CircleGeometry(EV.flood_r, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.9 }));
      const mid = a.clone().lerp(b, 0.5).sub(c0);
      m.rotation.x = -Math.PI / 2; m.position.set(mid.x, -0.05, mid.z); m.visible = false; m.name = "env:flood"; m.receiveShadow = true;
      places[pl].add(m); objs.push(m);
    }
    envBuilt.push({ shot: si, at: e.at, kind: e.kind, objs, level: Math.min(EV.level_max_m, e.level_m ?? 0.6) });
  }));
  // name tags: a paper card on a stick that pops up beside the character the first time it is on screen
  const cards: Record<string, THREE.Object3D> = {};
  for (const [id, cc] of Object.entries(tale.cast)) {
    const g = new THREE.Group();
    const card = labelCard(kit, cc.card, cc.sub, 1.5, 0.42);
    g.add(card);
    g.name = `card:${id}`;
    g.visible = false;
    root.add(g);
    cards[id] = g;
  }
  // moods, lightning, hit-stop
  // per-shot lengths from the words (taleTimeline): st[i] = shot i's first frame, ln[i] = its length
  const TL = taleTimeline(tale), st = TL.starts, ln = TL.lens;
  // seamless oner (user 2026-12-12: no cuts inside a T): every shot boundary is a camera MOVE over flow.blend_frames,
  // centred on the boundary; moods ease across it, the cast walks from one shot's mark to the next
  const nS = tale.shots.length, FL = TALE_WORLD.flow;
  // a move's length grows with how far the lens turns and travels (a 180 deg swing to the trio needs more than a nudge)
  // a lens reversal between the tale and the watching trio (witness <-> tale, swing >= flow.reversal.min_deg) gets an implicit
  // bridge (flow.reversal.kind, a paper card sweeping the lens): the even swing sweeps bare ground (still 49012078030
  // f412, [TALE_MOVE_EMPTY]) and any lens pull on top of it whips (TALE_CAMERA_CUT, tried 5x 2026-12-13)
  const autoBk: (typeof TALE_WORLD.bridges.kinds[string] | undefined)[] = [];
  const HBs = tale.shots.slice(0, -1).map((s, i) => {
    const n = tale.shots[i + 1], da = new THREE.Vector3(...s.camera.to.look).sub(new THREE.Vector3(...s.camera.to.pos)).setY(0).normalize(), db = new THREE.Vector3(...n.camera.from.look).sub(new THREE.Vector3(...n.camera.from.pos)).setY(0).normalize();
    const ang = THREE.MathUtils.radToDeg(da.angleTo(db)), dist = new THREE.Vector3(...s.camera.to.pos).distanceTo(new THREE.Vector3(...n.camera.from.pos));
    const RV = FL.reversal, flip = (s.mode === "witness") !== (n.mode === "witness");
    autoBk[i] = !n.bridge && RV && flip && ang >= RV.min_deg ? TALE_WORLD.bridges.kinds[RV.kind] : undefined;
    const bk = n.bridge ? TALE_WORLD.bridges.kinds[n.bridge.kind] : autoBk[i];
    // the cast walks mark to mark across the move on a smoothstep (peak speed 1.5x the mean): long enough that nobody
    // outruns teleport_m per frame (a solved trio re-forms around every lens, so its walk can outgrow the lens move)
    const walk = Math.max(0, ...s.cast.map((c) => { const m = n.cast.find((x) => x.who === c.who); return m ? new THREE.Vector3(...c.pos).distanceTo(new THREE.Vector3(...m.pos)) : 0; }));
    const walkF = Math.ceil((1.5 * walk) / (0.9 * FL.teleport_m));
    return Math.floor(Math.min(Math.max(FL.blend_max, bk?.frames ?? 0, walkF), Math.max(FL.blend_frames, bk?.frames ?? 0, walkF, FL.blend_frames + (ang / 180) * FL.per_180 + dist * FL.per_m), Math.min(ln[i], ln[i + 1]) - 2) / 2);
  });
  // a shot between two moves keeps settle_frames of its own (moves in + out may not eat the whole shot: the lens jumped, R3 f277)
  for (let i = 1; i < ln.length - 1; i++) {
    const room = ln[i] - FL.settle_frames, used = HBs[i - 1] + HBs[i];
    if (used > room) { const k = Math.max(0, room) / used; HBs[i - 1] = Math.floor(HBs[i - 1] * k); HBs[i] = Math.floor(HBs[i] * k); }
  }
  const hbIn = (i: number) => (i > 0 ? HBs[i - 1] : 0), hbOut = (i: number) => (i < nS - 1 ? HBs[i] : 0);
  const moodKeys: MoodKey[] = tale.shots.map((s, i) => ({ frame: i ? st[i] - HBs[i - 1] : 0, mood: s.mood, snap: false }));
  const moodBlend = FL.blend_frames / tale.fps;
  /** the move between shot i and i+1, or null: k = 0..1 across [ st[i+1] - HB, st[i+1] + HB ] */
  const blendAt = (frame: number): { i: number; k: number } | null => {
    for (let i = 0; i < nS - 1; i++) { const b = st[i + 1], h = HBs[i]; if (frame >= b - h && frame < b + h) return { i, k: (frame - (b - h)) / (2 * h) }; }
    return null;
  };
  /** a shot's own camera, settled: from at its start (+HB), to at its end (-HB) */
  const shotCam = (i: number, frame: number) => {
    const s = tale.shots[i], a = st[i] + hbIn(i), e = st[i] + ln[i] - 1 - hbOut(i);
    const su = smooth((frame - a) / Math.max(1, e - a));
    return { pos: lerp3(s.camera.from.pos, s.camera.to.pos, su), look: lerp3(s.camera.from.look, s.camera.to.look, su) };
  };
  // where everybody stands in a shot (its cue, walk applied at u), held between appearances
  const castAt = (id: string, i: number, u: number): { pos: THREE.Vector3; yaw: number; cue?: TaleCastCue; shot: number; climbing?: boolean } | null => {
    for (let j = i; j >= 0; j--) {
      const c = tale.shots[j].cast.find((x) => x.who === id);
      if (!c) continue;
      const uu = j === i ? u : 1, w = c.walk ? smooth((uu - c.walk[0]) / Math.max(1e-3, c.walk[1] - c.walk[0])) : 0, st = c.walk ? w * (c.walk_m ?? 1.2) : 0;
      const base = new THREE.Vector3(c.pos[0] + Math.sin(c.yaw) * st, c.pos[1], c.pos[2] + Math.cos(c.yaw) * st);
      if (!c.climb) return { pos: base, yaw: c.yaw, cue: j === i ? c : undefined, shot: j };
      // climb: from the mark (walk applied) through via to `to`, a quadratic curve on a smoothstep clock; the actor
      // turns into the travel and back to the cue's facing at the ends, so boarding reads as one continuous move
      const k = smooth((uu - c.climb.at[0]) / Math.max(1e-3, c.climb.at[1] - c.climb.at[0]));
      const to = new THREE.Vector3(...c.climb.to), via = c.climb.via ? new THREE.Vector3(...c.climb.via) : base.clone().lerp(to, 0.5);
      const pos = base.clone().multiplyScalar((1 - k) ** 2).addScaledVector(via, 2 * k * (1 - k)).addScaledVector(to, k * k);
      const travel = Math.hypot(to.x - base.x, to.z - base.z) > 0.25 ? Math.atan2(to.x - base.x, to.z - base.z) : c.yaw;
      let dt = travel - c.yaw; dt = Math.atan2(Math.sin(dt), Math.cos(dt));
      const yaw = k <= 0 || k >= 1 ? c.yaw : c.yaw + dt * Math.min(1, Math.min(k, 1 - k) / 0.2);
      return { pos, yaw, cue: j === i ? c : undefined, shot: j, climbing: k > 0 && k < 1 };
    }
    return null;
  };
  const bridgeOf = (i: number) => { const b = tale.shots[i + 1]?.bridge; return b ? TALE_WORLD.bridges.kinds[b.kind] : autoBk[i]; };
  const trioAt = (i: number) => {
    const fr = tale.shots[i].cast.filter((c) => TALE_HOST_TRIO.includes(c.who));
    return fr.length ? fr.reduce((v, c) => v.add(new THREE.Vector3(c.pos[0], c.pos[1] + 0.6, c.pos[2])), new THREE.Vector3()).multiplyScalar(1 / fr.length) : null;
  };
  const walkerAt = (bl: { i: number; k: number }) => {
    let best: { d: number; p: THREE.Vector3 } | null = null;
    for (const c of tale.shots[bl.i + 1].cast) {
      if (TALE_HOST_TRIO.includes(c.who)) continue;
      const a = castAt(c.who, bl.i, 1);
      if (!a) continue;
      const to = new THREE.Vector3(...c.pos), d = a.pos.distanceTo(to);
      if (d > 0.25 && (!best || d > best.d)) best = { d, p: a.pos.clone().lerp(to, smooth(bl.k)).add(new THREE.Vector3(0, 0.9, 0)) };
    }
    return best?.p ?? null;
  };
  /** the bridge's cover card over the lens: opacity 0..1 and sweep offset (frame widths); covered = the lens may jump */
  const coverAt = (frame: number) => {
    const bl = blendAt(frame), cv = bl ? bridgeOf(bl.i)?.cover : undefined;
    if (!bl || !cv) return { a: 0, x: 0, covered: false, colour: "" };
    if (cv.mode === "sweep") {
      const u = Math.min(1, Math.max(0, (bl.k - (0.5 - cv.width)) / (2 * cv.width))), x = (1 - 2 * u) * 1.25;
      return { a: u > 0 && u < 1 ? cv.peak : 0, x, covered: Math.abs(x) <= 0.25 && cv.peak >= 0.98, colour: cv.colour };
    }
    const a = cv.peak * smooth(Math.min(1, Math.max(0, (cv.width - Math.abs(bl.k - 0.5)) / (cv.width * 0.5))));
    return { a, x: 0, covered: a >= 0.98, colour: cv.colour };
  };
  /** the bridge's mood / atmosphere in the middle of the move */
  const bridgeMood = (m: PaperMood, frame: number): PaperMood => {
    const bl = blendAt(frame), bk = bl ? bridgeOf(bl.i) : undefined;
    if (!bl || !bk) return m;
    const mid = Math.sin(Math.PI * bl.k);
    let out = bk.mood_mid ? blendMood(m, getMood(bk.mood_mid), (bk.mood_mid_w ?? 1) * mid) : m;
    if (bk.atmos) { const at = { ...out.atmos } as Record<string, number>; for (const [id, w] of Object.entries(bk.atmos)) at[id] = Math.max(at[id] ?? 0, w * mid); out = { ...out, atmos: at as PaperMood["atmos"] }; }
    return out;
  };
  const camPathAt = (frame: number) => {
    const bl = blendAt(frame);
    if (!bl) { const { i } = shotAt(frame); return shotCam(i, frame); }
    const A = shotCam(bl.i, st[bl.i + 1] - HBs[bl.i]), Bc = shotCam(bl.i + 1, st[bl.i + 1] + HBs[bl.i]), k = smooth(bl.k), bk = bridgeOf(bl.i);
    const mid = Math.sin(Math.PI * bl.k);
    if (bk?.hidden_cut) {
      // 1917-style: push in toward the look point, the cover fills the lens, come out of it in the next shot
      const push = bk.push ?? 0.5, side = bl.k < 0.5, S = side ? A : Bc, kk = side ? bl.k * 2 : (1 - bl.k) * 2;
      // how far the lens may push: the bridge's share of the way, no faster than a smooth move (flow.cut_m), stopping short of anybody in its path
      const FLw = TALE_WORLD.flow, dir = S.look.clone().sub(S.pos), full = dir.length(); dir.normalize();
      let reach = Math.min(push * full * 0.9, (0.6 * FLw.cut_m * HBs[bl.i]) / 1.5);
      for (const c of [...tale.shots[bl.i].cast, ...tale.shots[bl.i + 1].cast]) {
        const w = new THREE.Vector3(...c.pos).setY(0), o = S.pos.clone().setY(0), along = w.clone().sub(o).dot(dir.clone().setY(0).normalize());
        const off = w.distanceTo(o.clone().addScaledVector(dir.clone().setY(0).normalize(), along));
        if (along > 0 && off < FLw.through_m + 0.35) reach = Math.min(reach, Math.max(0, along - FLw.through_m - 0.35));
      }
      const pos = S.pos.clone().addScaledVector(dir, reach * smooth(kk)), look = S.look.clone();
      if (bk.pitch_mid_deg) look.y = pos.y + (look.y - pos.y) - Math.tan(THREE.MathUtils.degToRad(-bk.pitch_mid_deg)) * pos.distanceTo(look) * smooth(kk);
      return { pos, look };
    }
    // bulge the path sideways + up, to the side that keeps clear of the cast of both shots
    const d = Bc.pos.clone().sub(A.pos), side = new THREE.Vector3(-d.z, 0, d.x).normalize(), len = d.length();
    // obstacles: the cast of both shots + the tale's set pieces (a palm on the move's path filled the frame, R3 f412)
    const who = [...tale.shots[bl.i].cast, ...tale.shots[bl.i + 1].cast].map((c) => new THREE.Vector3(c.pos[0], 0, c.pos[2]))
      .concat(tale.set.filter((p) => p.pos[1] < 3).map((p) => new THREE.Vector3(p.pos[0], 0, p.pos[2])));
    const rad = [...tale.shots[bl.i].cast, ...tale.shots[bl.i + 1].cast].map(() => 0).concat(tale.set.filter((p) => p.pos[1] < 3).map((p) => pieceRadius(p.recipe, p.scale)));
    const ctrl = (sg: number) => A.pos.clone().add(Bc.pos).multiplyScalar(0.5).addScaledVector(side, sg * (bk?.bulge ?? TALE_WORLD.flow.bulge) * len).add(new THREE.Vector3(0, bk?.lift ?? TALE_WORLD.flow.lift, 0));
    const clear = (sg: number) => { let m = Infinity; for (let q = 1; q < 8; q++) { const t = q / 8, c = ctrl(sg), p = A.pos.clone().multiplyScalar((1 - t) ** 2).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(Bc.pos, t * t).setY(0); who.forEach((w, q2) => { m = Math.min(m, p.distanceTo(w) - rad[q2]); }); } return m; };
    const c = ctrl(clear(1) >= clear(-1) ? 1 : -1);
    const pos = A.pos.clone().multiplyScalar((1 - k) ** 2).addScaledVector(c, 2 * k * (1 - k)).addScaledVector(Bc.pos, k * k);
    // turn the lens by angle (yaw / pitch / reach), not by sliding the look point: an even swing, no whip in the middle
    const sph = (from: THREE.Vector3, at: THREE.Vector3) => { const v = at.clone().sub(from); return { yaw: Math.atan2(v.x, v.z), pitch: Math.atan2(v.y, Math.hypot(v.x, v.z)), r: v.length() }; };
    const sa = sph(A.pos, A.look), sb = sph(Bc.pos, Bc.look);
    const yaw = sa.yaw + Math.atan2(Math.sin(sb.yaw - sa.yaw), Math.cos(sb.yaw - sa.yaw)) * k, r = sa.r + (sb.r - sa.r) * k;
    const pitch = sa.pitch + (sb.pitch - sa.pitch) * k + THREE.MathUtils.degToRad(bk?.pitch_mid_deg ?? 0) * mid;
    let look = pos.clone().add(new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(r));
    // follow the one who walks across, or turn to the watching trio while the set changes behind them
    const target = bk?.follow ? walkerAt(bl) : bk?.look_trio ? trioAt(bl.i) : null;
    if (target) {
      // the turn fades out (not snaps off) as the target nears the lens: a close target would whip the view
      const st = sph(pos, target), w = smooth(mid) * smooth(Math.min(1, Math.max(0, (target.distanceTo(pos) - 1.5) / 2.5)));
      const ty = yaw + Math.atan2(Math.sin(st.yaw - yaw), Math.cos(st.yaw - yaw)) * w, tp = pitch + (st.pitch - pitch) * w;
      look = pos.clone().add(new THREE.Vector3(Math.sin(ty) * Math.cos(tp), Math.sin(tp), Math.cos(ty) * Math.cos(tp)).multiplyScalar(r));
    }
    return { pos, look };
  };
  const camImpacts: CamImpact[] = [];
  const bursts: Impact[] = [];
  tale.shots.forEach((s, i) => (s.impacts ?? []).forEach((im) => {
    const f = st[i] + Math.round(im.u * (ln[i] - 1));
    camImpacts.push({ frame: f, hold: alignHold(f, im.hold ?? 3, Math.round(tale.fps / look.motion.fps)), strength: im.strength ?? 1 });
    if (im.kind) bursts.push({ t: f / tale.fps, pos: (im.pos ?? s.camera.to.look) as V3, kind: im.kind, strength: im.strength ?? 1 });
  }));
  const atmos = createAtmosphere(kit, look, { seed: 977, impacts: bursts });
  root.add(atmos.group);

  const shotAt = (frame: number) => {
    let i = 0;
    while (i < nS - 1 && frame >= st[i + 1]) i++;
    return { i, u: Math.min(1, Math.max(0, (frame - st[i]) / Math.max(1, ln[i] - 1))) };
  };

  const cover = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
  cover.name = "bridge_cover"; cover.renderOrder = 999; cover.frustumCulled = false; cover.visible = false; cover.raycast = () => {};
  root.add(cover);
  const update = (rawFrame: number, cam: THREE.PerspectiveCamera) => {
    const frame = hitStopFrame(rawFrame, camImpacts);
    const mood = bridgeMood(moodAtFrame(moodKeys, frame, tale.fps, moodBlend), frame);
    const stepFrame = Math.round(stepped(frame / tale.fps, look.motion.fps) * tale.fps);
    const mlook = moodLook(look, bridgeMood(moodAtFrame(moodKeys, stepFrame, tale.fps, moodBlend), stepFrame));
    const { i, u } = shotAt(frame);
    const shot = tale.shots[i];
    const t = frame / tale.fps;
    const path = camPathAt(frame), bl = blendAt(frame);
    cam.position.copy(path.pos);
    const lookAt = path.look;
    cam.fov = look.camera.fov; cam.near = 0.05; cam.far = 160;
    cam.lookAt(lookAt);
    const sh = paperShake(rawFrame, tale.fps, look.motion.fps, camImpacts, mood.camera.shake, cam);
    cam.position.add(sh); lookAt.add(sh); cam.lookAt(lookAt);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const bkNow = bl ? bridgeOf(bl.i) : undefined;
    for (const [id, g] of Object.entries(places)) g.visible = id === shot.place || (!!bl && !bkNow?.hidden_cut && (id === tale.shots[bl.i].place || id === tale.shots[bl.i + 1].place));
    const centre = new THREE.Vector3(...tale.places[shot.place].centre);
    lights.set(centre, false);
    applyMoodLight(lights, rig, look, mood, false, centre, cam.position.clone(), lookAt.clone(), tale.places[shot.place].sun_az_deg + (bl && bkNow?.sun_turns ? 360 * bkNow.sun_turns * smooth(bl.k) : 0));
    // the bridge's paper cover card in front of the lens (fade or sweep)
    const cv = coverAt(frame);
    cover.visible = cv.a > 0.001;
    if (cover.visible) {
      const d = cam.near * 1.5, h = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), w = h * cam.aspect;
      (cover.material as THREE.MeshBasicMaterial).color.set(cv.colour);
      (cover.material as THREE.MeshBasicMaterial).opacity = cv.a;
      cover.scale.set(w * (cv.x ? 1.5 : 1.1), h * 1.1, 1);
      cover.position.copy(cam.position).addScaledVector(new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), d).addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), cv.x * w);
      cover.quaternion.copy(cam.quaternion);
    }
    // cast on the stop-motion steps
    const ts = stepped(t, look.motion.fps);
    const us = Math.min(1, Math.max(0, (ts * tale.fps - st[i]) / Math.max(1, ln[i] - 1)));
    for (const a of Object.values(actors)) a.root.visible = false;
    const tShot = (frame - st[i]) / tale.fps;
    const speaking = new Set((shot.lines ?? []).filter((l) => { const [a0, a1] = lineSpan(l); return tShot >= a0 && tShot <= a1; }).map((l) => l.who));
    // everybody who has entered the tale stays on the set (no pop): at their mark, walking mark to mark across a move
    // transforms: done = the last change before this shot; now = this shot's own window
    const XF = TALE_WORLD.transforms;
    const doneBy = (id: string, upto: number) => { let r: TaleTransform | undefined; tale.shots.slice(0, upto).forEach((x) => x.cast.forEach((c) => { if (c.who === id && c.transform) r = c.transform; })); return r; };
    const becameFrom: Record<string, { from: string; k: number }> = {};
    for (const [id] of Object.entries(actors)) {
      const now = shot.cast.find((c) => c.who === id)?.transform, done = doneBy(id, i);
      const x = now ?? done;
      if (x && XF[x.to]?.becomes && x.into) becameFrom[x.into] = { from: id, k: now ? smooth((u - now.at[0]) / Math.max(1e-3, now.at[1] - now.at[0])) : 1 };
    }
    for (const e of extras) { e.c.root.visible = e.place === shot.place || (!!bl && (e.place === tale.shots[bl.i].place || e.place === tale.shots[bl.i + 1].place)); if (e.c.root.visible) e.c.pose({ action: e.action ?? "idle", t: ts + e.variant * 0.61 }); }
    for (const [id, a] of Object.entries(actors)) {
      const first = tale.shots.findIndex((x) => x.cast.some((c) => c.who === id));
      const bf = becameFrom[id];
      if (bf && (first < 0 || first > (bl ? bl.i + 1 : i))) {
        // a character born of a transform stands at its source's mark, unfolding as the source folds away
        const src = actors[bf.from];
        if (bf.k > 0.5 && src) { const bs = baseScale[id] ?? 1; a.root.visible = true; a.root.position.copy(src.root.position); a.root.rotation.y = src.root.rotation.y; a.root.scale.set(Math.max(0.02, 2 * bf.k - 1) * bs, bs, bs); a.pose({ action: "idle", t: ts }); }
        continue;
      }
      if (first < 0 || first > (bl ? bl.i + 1 : i)) continue;
      // who is in the frame = who is in the shot's cast (audit: an actor of a later beat stood in an earlier one);
      // across a move both shots' casts may be seen
      const inShot = (j: number) => !!tale.shots[j]?.cast.some((c) => c.who === id);
      if (!(inShot(i) || (bl && (inShot(bl.i) || inShot(bl.i + 1))))) continue;
      // a move starts where the actor actually is when it begins (a walk / climb may still be finishing inside the
      // move's first half: assuming the shot's end state teleported the actor to its mark [TALE_ACTOR_TELEPORT])
      let at = castAt(id, bl ? bl.i : i, bl ? Math.min(1, Math.max(0, (st[bl.i + 1] - HBs[bl.i] - st[bl.i]) / Math.max(1, ln[bl.i] - 1))) : us), walking = false;
      if (bl) {
        const nx = tale.shots[bl.i + 1].cast.find((c) => c.who === id);
        if (nx && at) {
          const k = smooth(bl.k), to = castAt(id, bl.i + 1, HBs[bl.i] / Math.max(1, ln[bl.i + 1] - 1))!.pos, dist = at.pos.distanceTo(to);
          let dy = nx.yaw - at.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          const travel = dist > 0.25 ? Math.atan2(to.x - at.pos.x, to.z - at.pos.z) : at.yaw;
          let dt = travel - at.yaw; dt = Math.atan2(Math.sin(dt), Math.cos(dt));
          walking = dist > 0.25 && k > 0.02 && k < 0.98;
          // turn to walk, walk, turn to the next mark's facing
          const yaw = walking ? (k < 0.2 ? at.yaw + dt * (k / 0.2) : k > 0.8 ? travel + Math.atan2(Math.sin(nx.yaw - travel), Math.cos(nx.yaw - travel)) * ((k - 0.8) / 0.2) : travel) : at.yaw + dy * k;
          at = { ...at, pos: at.pos.clone().lerp(to, k), yaw };
        } else if (nx && !at) at = { pos: castAt(id, bl.i + 1, HBs[bl.i] / Math.max(1, ln[bl.i + 1] - 1))!.pos, yaw: nx.yaw, shot: bl.i + 1 };
      }
      if (!at) continue;
      a.root.visible = true;
      a.root.position.copy(at.pos);
      a.root.rotation.y = at.yaw;
      const c = at.cue;
      const cueWalk = !!c?.walk && us > c.walk[0] && us < c.walk[1];
      const xNow = c?.transform, xDone = doneBy(id, i), xr = xNow ? XF[xNow.to] : xDone ? XF[xDone.to] : undefined;
      const xk = xNow ? smooth((u - xNow.at[0]) / Math.max(1e-3, xNow.at[1] - xNow.at[0])) : xDone ? 1 : 0;
      const frozenT = xNow && xr?.freeze && xk > 0 ? (st[i] + xNow.at[0] * (ln[i] - 1)) / tale.fps : xDone && xr?.freeze ? 0 : null;
      a.pose({ action: at.climbing ? c?.climb?.action ?? c?.gait ?? "walk" : walking ? "walk" : cueWalk ? c?.gait ?? "walk" : c?.action ?? "idle", t: frozenT ?? ts + (id.length % 5) * 0.37, talking: speaking.has(id) && xk === 0 });
      const bs = baseScale[id] ?? 1;
      a.root.scale.setScalar(bs);
      if (xr?.becomes) { if (xk >= 0.5) a.root.visible = false; else a.root.scale.set(Math.max(0.02, 1 - 2 * xk) * bs, bs, bs); }
      if (stone[id]) stone[id](xr?.tint ? xk : 0, xr?.tint);
      // sinking (transform sink_m): down into the ground / water by sink_m of its own height over the window; the height
      // is the POSED one (a fallen actor lies low: sinking a standing height drove its head metres under the frame)
      // once sunk (a later shot) it is gone under: hidden, never a body re-posed and re-sunk by another height
      if (xr?.sink_m && ((!xNow && xDone) || xk >= 0.999)) a.root.visible = false;
      else if (xr?.sink_m && xk > 0) {
        a.root.updateMatrixWorld(true);
        const top = new THREE.Box3().setFromObject(a.root).max.y - a.root.getWorldPosition(new THREE.Vector3()).y;
        a.root.position.y -= xr.sink_m * Math.min(heightOf(id), Math.max(0.3, top)) * xk;
      }
    }
    // world changes: hidden before their shot, growing over its window, grown after it
    for (const e of envBuilt) {
      const k = i < e.shot ? -1 : i > e.shot ? 1 : smooth((u - e.at[0]) / Math.max(1e-3, e.at[1] - e.at[0]));
      e.objs.forEach((o, q) => {
        if (k <= 0) { o.visible = false; return; }
        if (e.kind === "flood") { o.visible = true; o.position.y = -0.05 + e.level * k; return; }
        const kq = Math.min(1, Math.max(0, k * 1.4 - (q / Math.max(1, e.objs.length)) * 0.4)), s = o.userData.s ?? 1;
        o.visible = kq > 0.001;
        o.scale.set(s * (0.6 + 0.4 * kq), Math.max(1e-3, s * kq), s * (0.6 + 0.4 * kq));
      });
    }
    // name tags: pop up beside their character, facing the lens
    for (const [id, g] of Object.entries(cards)) {
      const cue = (shot.cards ?? []).find((k) => k.who === id);
      const a = actors[id];
      if (!cue || !a.root.visible) { g.visible = false; continue; }
      const k = Math.min(smooth((u - cue.u[0]) / 0.08), smooth((cue.u[1] - u) / 0.06));
      g.visible = k > 0.01;
      const d = cam.position.distanceTo(a.root.position), sc = Math.max(1.2, d / 6);
      g.position.copy(a.root.position).add(new THREE.Vector3(0, heightOf(id) + 0.3 + 0.21 * sc, 0));
      g.quaternion.copy(cam.quaternion);
      g.scale.setScalar(Math.max(1e-3, k) * sc);
      // keep the whole tag inside the platform's UI-safe frame (config direction.ui_safe: the right edge holds the like /
      // share buttons, the top the status bar): measure the tag's projected box, then slide it along the lens' right / up
      // vectors (a giant's tag would rise into the top band; a tag beside a frame-edge actor would reach the buttons)
      const UI = TALE_WORLD.direction.ui_safe, R = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), Up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
      const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect, tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      for (let k2 = 0; k2 < 2; k2++) {
        g.updateMatrixWorld(true);
        const bx = new THREE.Box3().setFromObject(g), cs = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((l) => new THREE.Vector3(i ? bx.max.x : bx.min.x, j ? bx.max.y : bx.min.y, l ? bx.max.z : bx.min.z).project(cam))));
        if (bx.isEmpty() || cs.some((c) => c.z > 1)) break;
        const x0 = Math.min(...cs.map((c) => c.x)), x1 = Math.max(...cs.map((c) => c.x)), y1 = Math.max(...cs.map((c) => c.y));
        const limR = 1 - 2 * UI.right - 0.005, limL = -(1 - 2 * UI.left) + 0.005, limT = 1 - 2 * UI.top - 0.005;
        const dx = x1 > limR ? limR - x1 : x0 < limL ? limL - x0 : 0, dy = y1 > limT ? limT - y1 : 0;
        if (!dx && !dy) break;
        const dd = Math.max(0.1, cam.position.distanceTo(g.position));
        g.position.addScaledVector(R, dx * dd * tanH).addScaledVector(Up, dy * dd * tanV);
      }
    }
    if (launch) {
      const L = launch.L, on = launch.li >= 0 && i >= launch.li;
      const vi = L.visible_from === undefined ? launch.li : tale.shots.findIndex((s) => String(s.id) === String(L.visible_from));
      const parked = !on && vi >= 0 && i >= vi;
      launch.plane.root.visible = on || parked;
      launch.crane.root.visible = on;
      if (on || parked) {
        // parked: the plane stands in the set at `from` with an empty seat while the standing trio boards it
        // (climb cues); on the launch shot the trio is aboard: Kirana and Kancil on the seat, Bangau beside it
        launch.plane.kirana.root.visible = launch.plane.kancil.root.visible = on;
        if (on) for (const h of TALE_HOST_TRIO) if (actors[h]) actors[h].root.visible = false;
        const k = on ? smooth((us - L.at[0]) / Math.max(1e-3, L.at[1] - L.at[0])) : 0, e = 0.02;
        const pos = launch.P(k), d = launch.P(Math.min(1, k + e)).sub(launch.P(Math.max(0, k - e)));
        const yaw = Math.atan2(d.x, d.z), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
        const pose = { stage: "set" as const, pos, yaw, pitch, bank: 0.1 * Math.sin(Math.PI * k), scale: launch.scale, alt01: k };
        launch.plane.pose(pose, ts);
        if (on) launch.crane.pose(pose, ts);
      }
      // the last cloud_s seconds: the bank rises over the lens and covers it at the tale's end (the flight opens out of it)
      const cs = L.cloud_s ?? TRAVEL.wipe_half_s, tEnd = TL.total / tale.fps;
      launch.clouds.visible = t > tEnd - cs;
      if (launch.clouds.visible) placeWipeClouds(launch.clouds, cam, Math.min(0, -1 + (t - (tEnd - cs)) / cs));
    }
    applyPaperMotion(root, t, mlook, places[shot.place]);
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    // focus follows the words: the speaker (tale / witness), else the tale's actor the narration plays over
    const spk = (shot.lines ?? []).map((l) => l.who).find((w) => speaking.has(w) && actors[w]?.root.visible && !(shot.mode === "kancil_narrates"));
    const midCast = shot.cast.find((c) => c.layer === "mid");
    const focusAt = bl ? lookAt.clone() : spk ? actors[spk].root.position : midCast ? actors[midCast.who].root.position : lookAt;
    const focus = Math.max(0.3, focusAt.clone().sub(cam.position).dot(fwd));
    const sunDir = lights.key.position.clone().sub(lights.key.target.position).normalize();
    {
      const fw = new THREE.Vector3(); cam.getWorldDirection(fw);
      const back = Math.max(0, fw.setY(0).normalize().dot(sunDir.clone().setY(0).normalize()));
      bounce.color.set(mood.fill.sky).lerp(new THREE.Color(mood.key.color), 0.5);
      // a reflector floor: dark moods (storm, grief) keep the mid layer readable — never a black silhouette (R3 f352, [TALE_ACTOR_DARK])
      const floorI = (TALE_WORLD.probe.dark_min * TALE_WORLD.probe.floor_k * (look.light.key.intensity + look.light.fill.intensity)) / Math.max(0.05, 0.85 * (0.2126 * bounce.color.r + 0.7152 * bounce.color.g + 0.0722 * bounce.color.b) * mood.grade.exposure_mul);
      bounce.intensity = Math.max(floorI, look.light.key.intensity * TALE_WORLD.bounce * (0.35 + 0.65 * back) * Math.max(0.6, mood.key.mul));
      bounce.position.copy(cam.position).add(new THREE.Vector3(0, 1.5, 0)); bounce.target.position.copy(focusAt); bounce.target.updateMatrixWorld();
    }
    env[shot.place].update(ts, cam, sunDir, lights.key.color, Math.max(0, Math.min(1, (mood.key.mul - 0.45) / 0.6)), focusAt.clone());
    // the mood's camera-pinned god-rays read as brown curtains (stills run 48968347050): the tale's rays come from its world sun
    const air = atmos.update(t, { ...mood, atmos: { ...mood.atmos, rays: 0 } }, cam, lookAt);
    let flash = air.flash, flashColor = air.flashColor;
    for (const im of camImpacts) {
      const d = rawFrame - im.frame;
      if (d >= 0 && d < (im.hold ?? 3) + 4) { const f = 0.55 * (im.strength ?? 1) * (1 - Math.max(0, d - (im.hold ?? 3)) / 4); if (f > flash) { flash = f; flashColor = PAL.tale.impact_flash; } }
    }
    const dofMid = bl && bkNow?.dof_mid ? 1 + (bkNow.dof_mid - 1) * Math.sin(Math.PI * bl.k) : 1;
    return { focus, dofScale: (tale.dof_scale ?? TALE_DOF_SCALE) * dofMid, flash, night: false, flashColor, mood: taleGrade(mood.grade) };
  };
  return { root, look, update, actors, cards, sigs, ratio, pieces, env, timeline: TL, shotAt, blendAt, coveredAt: (f: number) => coverAt(f).covered, dispose: () => { if (!kitIn) kit.dispose(); } };
}

// ------------------------------------------------------------------ framing gates (camera of every sampled frame)
export type TaleBands = { see_cone_deg: number; speaker_min_h: number; speaker_face_dot: number; trio_edge_x: number; trio_head_in: number; trio_max_h: number; mid_min_h: number; mid_max_x: number; cover_max: number; card_min_h: number; sample_step: number; empty_max: number; empty_grid: [number, number]; seam_max: number; hog_max: number };
/** card_min_h 0.07: a 3.5 % tag rendered unreadable (stills run 48960313877); empty_max: the share of a shot's mid frame
 * that sees only bare ground / sea / sky (the media gate failed 69 % flat frame on the same run, when this probe read 0.26-0.33: calibrated to 0.25) */
export const TALE_BANDS: TaleBands = { see_cone_deg: 30, speaker_min_h: 0.25, speaker_face_dot: 0.3, trio_edge_x: 0.3, trio_head_in: 0.96, trio_max_h: 0.75, mid_min_h: 0.14, mid_max_x: 0.7, cover_max: 0.2, card_min_h: 0.07, sample_step: 6, empty_max: 0.25, empty_grid: [12, 21], seam_max: 0.15, hog_max: 0.2 };

function ndcBox(o: THREE.Object3D, cam: THREE.Camera) {
  const b = new THREE.Box3().setFromObject(o);
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, behind: false };
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
    const p = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse);
    if (p.z > -0.05) { box.behind = true; continue; }
    p.applyMatrix4((cam as THREE.PerspectiveCamera).projectionMatrix);
    box.x0 = Math.min(box.x0, p.x); box.x1 = Math.max(box.x1, p.x); box.y0 = Math.min(box.y0, p.y); box.y1 = Math.max(box.y1, p.y);
  }
  return box;
}
const clip = (b: { x0: number; x1: number; y0: number; y1: number }) => ({ x0: Math.max(-1, b.x0), x1: Math.min(1, b.x1), y0: Math.max(-1, b.y0), y1: Math.min(1, b.y1) });
const area = (b: { x0: number; x1: number; y0: number; y1: number }) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);

export function probeTale(world: TaleWorld, taleIn: TaleDoc, bands: TaleBands = TALE_BANDS): { issues: TaleIssue[]; rows: Record<string, unknown>[] } {
  const tale = resolveTale(taleIn), { starts: st, lens: ln, total } = world.timeline;
  const cam = new THREE.PerspectiveCamera(28, 9 / 16, 0.05, 160);
  const issues: TaleIssue[] = [], rows: Record<string, unknown>[] = [];
  const fired = new Set<string>();
  const add = (code: string, key: string, msg: string, frame: number) => { if (fired.has(code + key)) return; fired.add(code + key); issues.push({ code, msg, frame }); };
  const cardSeen: Record<string, number> = {};
  const sigSeen: Record<string, number> = {};
  world.root.updateMatrixWorld(true);
  const PR = TALE_WORLD.probe;
  // non-signature dressing pieces with their (static) world boxes, for the lens-brush check
  // per MESH boxes (a palm's crown box hangs high over the lens; only the parts at lens height can brush it)
  const dress: { name: string; box: THREE.Box3; o: THREE.Object3D; tris: Float32Array }[] = [];
  world.root.traverse((o) => {
    if (!/^(fill|set|scatter):/.test(o.name) || o.name.split(":").length >= 3) return;
    o.traverse((m) => {
      if (!(m as THREE.Mesh).isMesh) return;
      // world-space triangles: a baked mesh merges every part of one colour, so its box can span a whole room
      // (a roof's beams) and read as brushing a lens it never nears; the brush check falls back to these
      const mesh = m as THREE.Mesh, g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      const pos = g.getAttribute("position"), tris = new Float32Array(pos.count * 3), v = new THREE.Vector3();
      for (let q = 0; q < pos.count; q++) { v.fromBufferAttribute(pos, q).applyMatrix4(mesh.matrixWorld); tris.set([v.x, v.y, v.z], q * 3); }
      dress.push({ name: o.name, box: new THREE.Box3().setFromObject(m), o, tris });
    });
  });
  const triDist = (tris: Float32Array, p: THREE.Vector3): number => {
    const tri = new THREE.Triangle(), cp = new THREE.Vector3();
    let best = Infinity;
    for (let q = 0; q + 9 <= tris.length; q += 9) {
      tri.a.fromArray(tris, q); tri.b.fromArray(tris, q + 3); tri.c.fromArray(tris, q + 6);
      best = Math.min(best, tri.closestPointToPoint(p, cp).distanceTo(p));
      if (best === 0) break;
    }
    return best;
  };
  const shownP = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  // light on an actor's visible side: directional lights x facing + hemisphere / ambient, x the grade's exposure
  const lightOn = (a: { root: THREE.Object3D }, camPos: THREE.Vector3, expo: number) => {
    const n = camPos.clone().sub(a.root.getWorldPosition(new THREE.Vector3())).setY(0).normalize();
    let e = 0;
    world.root.traverse((o) => {
      const l = o as THREE.Light;
      if (!l.isLight || !shownP(l) || l.intensity <= 0) return;
      if ((l as THREE.DirectionalLight).isDirectionalLight) {
        const dl = l as THREE.DirectionalLight, dir = dl.getWorldPosition(new THREE.Vector3()).sub(dl.target.getWorldPosition(new THREE.Vector3())).normalize();
        e += dl.intensity * lum(dl.color) * Math.max(0, n.dot(dir) * 0.8 + dir.y * 0.2);
      } else if ((l as THREE.HemisphereLight).isHemisphereLight) { const hl = l as THREE.HemisphereLight; e += hl.intensity * (lum(hl.color) + lum(hl.groundColor)) / 2; }
      else if ((l as THREE.AmbientLight).isAmbientLight) e += l.intensity * lum(l.color);
    });
    return e * expo;
  };
  const LL = world.look.light, lightRef = LL.key.intensity + LL.fill.intensity;
  // every set / fill / scatter mesh, signature pieces included: a stair or wall between the lens and an actor
  // (stills 49012078030 f353: the rumah bola's tangga over Tenriabeng + Sawerigading) [TALE_SET_COVERS_CAST]
  const occl: THREE.Mesh[] = [];
  world.root.traverse((o) => { if (/^(fill|set|scatter):/.test(o.name)) o.traverse((m) => { if ((m as THREE.Mesh).isMesh) occl.push(m as THREE.Mesh); }); });
  const occRay = new THREE.Raycaster();
  const SC = PR.set_cover ?? { from_h: 0.35, max: 0.3, grid: [3, 5] as [number, number] };
  const MV = PR.move_subject ?? { min_area: 0.01, min_frac: 0.5 };
  const setCover = (a: { root: THREE.Object3D }, camPos: THREE.Vector3, vis: THREE.Mesh[]) => {
    const bx = new THREE.Box3().setFromObject(a.root), sz = bx.getSize(new THREE.Vector3());
    const base = a.root.getWorldPosition(new THREE.Vector3()), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
    const half = 0.5 * Math.min(sz.x, sz.z), [gx, gy] = SC.grid;
    let n = 0, hit = 0; const by: Record<string, number> = {};
    for (let ix = 0; ix < gx; ix++) for (let iy = 0; iy < gy; iy++) {
      const u = gx > 1 ? (ix / (gx - 1) - 0.5) * 1.2 : 0, v = SC.from_h + (1 - SC.from_h) * (gy > 1 ? iy / (gy - 1) : 0.5) * 0.97;
      const pt = base.clone().addScaledVector(right, u * half).setY(bx.min.y + v * sz.y), dir = pt.clone().sub(camPos), d = dir.length();
      occRay.set(camPos, dir.normalize()); occRay.far = Math.max(0.01, d - 0.12);
      const h = occRay.intersectObjects(vis, false)[0];
      n++;
      if (h) { hit++; let q: THREE.Object3D | null = h.object; while (q && !/^(fill|set|scatter):/.test(q.name)) q = q.parent; const k = q?.name ?? h.object.name; by[k] = (by[k] ?? 0) + 1; }
    }
    return { frac: n ? hit / n : 0, by };
  };
  for (let f = 3; f < total; f += bands.sample_step) {
    const out = world.update(f, cam);
    world.root.updateMatrixWorld(true);
    const { i } = world.shotAt(f);
    const shot = tale.shots[i];
    const camPos = cam.position.clone();
    // a dressing piece brushing the lens (shot or move frames): seen huge and out of focus
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    for (const d of dress) {
      if (!shownP(d.o)) continue;
      const boxDist = d.box.distanceToPoint(camPos);
      if (boxDist >= PR.brush_m) continue;
      const dist = triDist(d.tris, camPos), c = d.box.getCenter(new THREE.Vector3());
      if (dist < PR.brush_m && c.sub(camPos).dot(fwd) > 0) add("TALE_LENS_BRUSH", `${d.name}#${d.o.id}`, `f${f}${world.blendAt(f) ? " (camera move)" : ""}: ${d.name} is ${dist.toFixed(2)} m from the lens (< ${PR.brush_m}): it fills the frame as a blurred wall — FIX: plan the piece out of every lens path (keepClear / lens_clear_m) or bend the move around it`, f);
    }
    if (world.blendAt(f)) {
      // a camera move that frames no one (stills 49012078030 f412: an empty rice field mid-move) [TALE_MOVE_EMPTY]
      cam.updateMatrixWorld(true);
      // the studio's take-off: the plane carries the trio (TaleLaunch), so it is the move's subject
      const subj = [...Object.values(world.actors).map((a) => a.root), world.root.getObjectByName("launch:plane")].some((o) => { if (!o?.visible) return false; const b = ndcBox(o, cam); return !b.behind && area(clip(b)) >= MV.min_area; });
      rows.push({ f, shot: shot.id, move: true, subj }); continue;
    }
    const row: Record<string, unknown> = { f, shot: shot.id };
    const depth = (id: string) => world.actors[id].root.getWorldPosition(new THREE.Vector3()).distanceTo(camPos);
    const mode = shot.mode, tShot = (f - st[i]) / tale.fps;
    const lines = shot.lines ?? [];
    const speaker = (lines.find((l) => { const [a0, a1] = lineSpan(l); return tShot >= a0 && tShot <= a1; }) ?? lines[0])?.who;
    // the story needs a face: in tale / narration frames not every tale actor may turn away from the lens
    if (mode !== "witness") {
      const midA = shot.cast.filter((c) => c.layer === "mid" && world.actors[c.who]?.root.visible);
      const facing = midA.map((c) => { const a = world.actors[c.who]; return new THREE.Vector3(Math.sin(a.root.rotation.y), 0, Math.cos(a.root.rotation.y)).dot(camPos.clone().sub(a.root.position).setY(0).normalize()); });
      if (midA.length && facing.every((v) => v < PR.back_dot)) add("TALE_CAST_BACK_TO_LENS", String(shot.id), `shot ${shot.id} f${f}: every tale actor faces away from the lens (${facing.map((v) => v.toFixed(2)).join(", ")}): the story has no face — FIX: a lens on the actors' front / profile side, or turn them open to the lens`, f);
      const expo = out.mood?.exposure_mul ?? 1;
      for (const c of midA) {
        if (speaker && c.who !== speaker && midA.some((m) => m.who === speaker)) continue;
        const r = lightOn(world.actors[c.who], camPos, expo) / Math.max(1e-6, lightRef);
        row[`light:${c.who}`] = +r.toFixed(2);
        if (r < PR.dark_min) add("TALE_ACTOR_DARK", `${shot.id}:${c.who}`, `shot ${shot.id} f${f}: ${c.who} gets ${(r * 100).toFixed(0)} % of a front-lit actor's light (< ${PR.dark_min * 100} %): a black silhouette on the stage (mood ${shot.mood}) — FIX: the mood keeps a floor on the mid layer (bounce / fill), or the lens sees the lit side`, f);
      }
    }
    // the tale's people never look at the eyewitnesses
    for (const c of shot.cast) {
      if (TALE_HOST_TRIO.includes(c.who)) continue;
      const a = world.actors[c.who], fw = new THREE.Vector3(Math.sin(a.root.rotation.y), 0, Math.cos(a.root.rotation.y));
      for (const h of TALE_HOST_TRIO) {
        const hb = world.actors[h];
        if (!hb.root.visible) continue;
        const to = hb.root.position.clone().sub(a.root.position).setY(0).normalize();
        const ang = THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, fw.dot(to)))));
        if (ang < bands.see_cone_deg) add("TALE_CAST_SEES_TRIO", `${shot.id}:${c.who}:${h}`, `shot ${shot.id} f${f}: ${c.who} faces ${h} (${ang.toFixed(0)} deg < ${bands.see_cone_deg}): the tale's people cannot see the eyewitnesses — FIX: turn ${c.who} to the other actor / the sea, not to the trio's side`, f);
      }
    }
    // the lens follows the words
    if (speaker && mode === "tale") {
      const sa = world.actors[speaker], b = ndcBox(sa.root, cam), h = (Math.min(1, b.y1) - Math.max(-1, b.y0)) / 2, cx = (b.x0 + b.x1) / 2;
      const sf = new THREE.Vector3(Math.sin(sa.root.rotation.y), 0, Math.cos(sa.root.rotation.y)).dot(camPos.clone().sub(sa.root.position).setY(0).normalize());
      if (sf < 0) add("TALE_CAMERA_OFF_SPEAKER", `${shot.id}:${speaker}:back`, `shot ${shot.id} f${f}: ${speaker} speaks with the back to the lens (facing ${sf.toFixed(2)}): the words have no face — FIX: a lens on the speaker's front / profile side (they still never face the trio)`, f);
      if (b.behind || h < bands.mid_min_h || Math.abs(cx) > 0.6) add("TALE_CAMERA_OFF_SPEAKER", `${shot.id}:${speaker}`, `shot ${shot.id} f${f}: ${speaker} speaks but the lens is not on them (${(h * 100).toFixed(0)} % tall, x ${cx.toFixed(2)}) — FIX: the speaking tale actor near the frame centre, >= ${bands.mid_min_h * 100} % tall`, f);
    }
    if (speaker && mode === "witness") {
      const a = world.actors[speaker], b = ndcBox(a.root, cam), hb = ndcBox(a.head, cam), h = (Math.min(1, b.y1) - Math.max(-1, b.y0)) / 2;
      const fw = new THREE.Vector3(Math.sin(a.root.rotation.y), 0, Math.cos(a.root.rotation.y)), toCam = camPos.clone().sub(a.root.position).setY(0).normalize();
      const headIn = !hb.behind && hb.x1 > -1 && hb.x0 < 1 && hb.y0 < 1 && hb.y1 > -1;
      if (!a.root.visible || !headIn || h < bands.speaker_min_h || fw.dot(toCam) < bands.speaker_face_dot) add("TALE_CAMERA_OFF_SPEAKER", `${shot.id}:${speaker}`, `shot ${shot.id} f${f}: ${speaker} reacts but the lens does not see their face (${(h * 100).toFixed(0)} % tall, facing ${fw.dot(toCam).toFixed(2)}) — FIX: a witness shot turns the lens to the trio's faces (>= ${bands.speaker_min_h * 100} % tall, facing the lens)`, f);
    }
    const mids = mode === "witness" ? [] : shot.cast.filter((c) => c.layer === "mid");
    const midBoxes = mids.map((c) => ({ id: c.who, b: ndcBox(world.actors[c.who].root, cam), d: depth(c.who) }));
    for (const m of midBoxes) {
      const h = Math.min(1, m.b.y1) - Math.max(-1, m.b.y0), cx = (m.b.x0 + m.b.x1) / 2;
      row[m.id] = `${(h / 2 * 100).toFixed(0)}%h x${cx.toFixed(2)} d${m.d.toFixed(1)}`;
      if (m.b.behind || h / 2 < bands.mid_min_h) add("TALE_CAST_NOT_MID", `${shot.id}:${m.id}`, `shot ${shot.id} f${f}: ${m.id} is ${(h / 2 * 100).toFixed(0)} % of the frame tall (< ${bands.mid_min_h * 100} %): the story's actor reads as a speck — FIX: bring the actor / lens closer`, f);
      if (Math.abs(cx) > bands.mid_max_x) add("TALE_CAST_NOT_MID", `${shot.id}:${m.id}:x`, `shot ${shot.id} f${f}: ${m.id} stands at x ${cx.toFixed(2)} (|x| > ${bands.mid_max_x}): the action is off the stage centre — FIX: the tale actors play between the trio`, f);
    }
    // the size a shot's label promises (frame.size) is the size its subject has on screen (audit: a "close" read as a
    // long shot and passed) [TALE_SIZE_LABEL] — config direction.size_h
    const fsz = shot.frame?.size;
    if (fsz && mode !== "witness" && midBoxes.length) {
      const subj = shot.frame?.subject?.length ? shot.frame.subject : speaker && midBoxes.some((m) => m.id === speaker) ? [speaker] : midBoxes.map((m) => m.id);
      const hs = midBoxes.filter((m) => subj.includes(m.id) && !m.b.behind).map((m) => (Math.min(1, m.b.y1) - Math.max(-1, m.b.y0)) / 2);
      const band = TALE_WORLD.direction.size_h[fsz];
      if (hs.length && band) {
        const h = Math.max(...hs);
        row.size = `${fsz} ${(h * 100).toFixed(0)}%h`;
        if (h < band[0] || h > band[1]) add("TALE_SIZE_LABEL", String(shot.id), `shot ${shot.id} f${f}: labelled "${fsz}" but its subject is ${(h * 100).toFixed(0)} % of the frame tall (band ${band[0] * 100}-${band[1] * 100} %) — FIX: the solver's size_m for "${fsz}", the subject, or the label the shot really is`, f);
      }
    }
    if (mids.length) {
      cam.updateMatrixWorld(true);
      const vis = occl.filter((m) => shownP(m));
      for (const m of mids) {
        const { frac, by } = setCover(world.actors[m.who], camPos, vis);
        if (frac > 0) row[`setcover:${m.who}`] = +frac.toFixed(2);
        const top = Object.entries(by).sort((x, y) => y[1] - x[1])[0]?.[0] ?? "?";
        if (frac > SC.max) add("TALE_SET_COVERS_CAST", `${shot.id}:${m.who}:${top}`, `shot ${shot.id} f${f}: ${top} stands between the lens and ${m.who} (${(frac * 100).toFixed(0)} % of the body rays blocked > ${SC.max * 100} %) — FIX: plan the piece out of the line lens -> actor (planner keepClear on the actor's marks) or stage the actor clear of it; never turn the lens for it`, f);
      }
    }
    // one tale actor hides another's face (stills 49007657315: Tenriabeng's back over Sawerigading at f353)
    for (const n of midBoxes) for (const m of midBoxes) {
      if (m.id === n.id || m.d >= n.d - 0.05) continue;
      const hb = ndcBox(world.actors[n.id].head, cam);
      if (hb.behind) continue;
      const hc = clip(hb), mb = m.b, ov = area({ x0: Math.max(hc.x0, mb.x0), x1: Math.min(hc.x1, mb.x1), y0: Math.max(hc.y0, mb.y0), y1: Math.min(hc.y1, mb.y1) }) / Math.max(1e-6, area(hc));
      if (ov > PR.face_cover_max) add("TALE_CAST_COVERS_CAST", `${shot.id}:${m.id}:${n.id}`, `shot ${shot.id} f${f}: ${m.id} hides ${(ov * 100).toFixed(0)} % of ${n.id}'s face (> ${PR.face_cover_max * 100} %) — FIX: spread the actors across the lens (planner spacing / staging), or a lens from the side that opens both faces`, f);
    }
    for (const h of TALE_HOST_TRIO) {
      const a = world.actors[h];
      if (!a.root.visible || mode === "witness") continue;
      const b = ndcBox(a.root, cam), hb = ndcBox(a.head, cam), d = depth(h);
      const cx = (b.x0 + b.x1) / 2, hh = (Math.min(1, b.y1) - Math.max(-1, b.y0)) / 2;
      const headIn = !hb.behind && hb.x1 > -bands.trio_head_in && hb.x0 < bands.trio_head_in && hb.y0 < bands.trio_head_in && hb.y1 > -1;
      row[h] = `${(hh * 100).toFixed(0)}%h x${cx.toFixed(2)} d${d.toFixed(1)}${headIn ? "" : " HEAD-OUT"}`;
      if (!headIn) add("TALE_TRIO_MISSING", `${shot.id}:${h}:head`, `shot ${shot.id} f${f}: ${h}'s head is outside the frame — FIX: the trio sits at the edge but stays readable (move it in / down)`, f);
      if (Math.abs(cx) < bands.trio_edge_x) add("TALE_TRIO_MISSING", `${shot.id}:${h}:edge`, `shot ${shot.id} f${f}: ${h} stands mid-frame (x ${cx.toFixed(2)}, |x| < ${bands.trio_edge_x}): the trio watches from the edges, the stage centre is the tale's — FIX: move it to a side`, f);
      if (hh > bands.trio_max_h) add("TALE_TRIO_MISSING", `${shot.id}:${h}:big`, `shot ${shot.id} f${f}: ${h} fills ${(hh * 100).toFixed(0)} % of the frame height (> ${bands.trio_max_h * 100} %) — FIX: further from the lens`, f);
      for (const m of midBoxes) {
        if (d >= m.d) add("TALE_TRIO_MISSING", `${shot.id}:${h}:depth`, `shot ${shot.id} f${f}: ${h} (${d.toFixed(1)} m) is not in front of ${m.id} (${m.d.toFixed(1)} m) — FIX: the trio owns the front layer`, f);
        const mb = clip(m.b), ov = area({ x0: Math.max(mb.x0, b.x0), x1: Math.min(mb.x1, b.x1), y0: Math.max(mb.y0, b.y0), y1: Math.min(mb.y1, b.y1) }) / Math.max(1e-6, area(mb));
        if (ov > bands.cover_max) add("TALE_TRIO_COVERS_CAST", `${shot.id}:${h}:${m.id}`, `shot ${shot.id} f${f}: ${h} covers ${(ov * 100).toFixed(0)} % of ${m.id} (> ${bands.cover_max * 100} %) — FIX: the trio frames the action from the edge, never over it`, f);
      }
    }
    for (const [id, g] of Object.entries(world.cards)) {
      if (!g.visible) continue;
      const b = ndcBox(g, cam), h = (Math.min(1, b.y1) - Math.max(-1, b.y0)) / 2;
      if (!b.behind && b.x0 > -1 && b.x1 < 1 && b.y0 > -1 && b.y1 < 1 && h >= bands.card_min_h) cardSeen[id] = Math.min(cardSeen[id] ?? Infinity, f);
      // the platform UI covers the frame edges (like / share column right, caption bottom, status top) [TALE_UI_SAFE]
      const UI = TALE_WORLD.direction.ui_safe;
      if (!b.behind && h >= bands.card_min_h && (b.x1 > 1 - 2 * UI.right + 0.01 || b.x0 < -(1 - 2 * UI.left) - 0.01 || b.y1 > 1 - 2 * UI.top + 0.01 || b.y0 < -(1 - 2 * UI.bottom) - 0.01)) add("TALE_UI_SAFE", `${id}`, `${id}'s name card reaches into the platform UI area (x ${b.x0.toFixed(2)}..${b.x1.toFixed(2)}, y ${b.y0.toFixed(2)}..${b.y1.toFixed(2)}; safe x ${(-(1 - 2 * UI.left)).toFixed(2)}..${(1 - 2 * UI.right).toFixed(2)}, y ${(-(1 - 2 * UI.bottom)).toFixed(2)}..${(1 - 2 * UI.top).toFixed(2)}) — FIX: a lens that leaves room above the actor, or the card's cue later`, f);
      row[`card:${id}`] = `${(h * 100).toFixed(1)}%h`;
    }
    for (const [sig, o] of Object.entries(world.sigs)) {
      if (!o.parent?.visible) continue;
      const b = ndcBox(o, cam);
      if (!b.behind && area(clip(b)) > 0.002) sigSeen[sig] = Math.min(sigSeen[sig] ?? Infinity, f);
    }
    rows.push(row);
  }
  // move runs (consecutive sampled move frames): at least min_frac of them must frame an actor or the trio
  for (let k = 0; k < rows.length;) {
    if (!rows[k].move) { k++; continue; }
    let j = k, seen = 0, firstEmpty = -1;
    while (j < rows.length && rows[j].move) { if (rows[j].subj) seen++; else if (firstEmpty < 0) firstEmpty = rows[j].f as number; j++; }
    const n = j - k;
    if (n >= 2 && seen / n < MV.min_frac) add("TALE_MOVE_EMPTY", `f${rows[k].f}`, `camera move f${rows[k].f}-f${rows[j - 1].f} (into shot ${rows[j - 1].shot}): only ${seen}/${n} sampled frames show an actor or the trio (< ${MV.min_frac * 100} %), e.g. f${firstEmpty} frames bare set — FIX: the move path keeps a subject in frame (look target eases between the two shots' subjects, bend the path), not a pan over empty ground`, firstEmpty);
    k = j;
  }
  // empty frame: rays through a grid at each shot's mid frame; a ray that sees only bare ground / sea / sky (or nothing) is empty
  const ray = new THREE.Raycaster();
  const shown = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const bare = (o: THREE.Object3D) => o.name === "ground" || o.name === "sea" || o.name === "sky";
  const landish = (n: string) => n === "ground" || n === "ground_print";
  tale.shots.forEach((s, i) => {
    const f = st[i] + Math.round(ln[i] / 2);
    world.update(f, cam);
    world.root.updateMatrixWorld(true);
    const meshes: THREE.Object3D[] = [];
    world.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && shown(o)) meshes.push(o); });
    const [gx, gy] = bands.empty_grid;
    let empty = 0;
    const why: Record<string, number> = {};
    const band: number[] = new Array(gy).fill(0);
    const owner: Record<string, number> = {};
    for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) {
      ray.setFromCamera(new THREE.Vector2(((x + 0.5) / gx) * 2 - 1, ((y + 0.5) / gy) * 2 - 1), cam);
      const hit = ray.intersectObjects(meshes, false)[0];
      for (let p: THREE.Object3D | null = hit?.object ?? null; p; p = p.parent) if (/^(fill|set|scatter):/.test(p.name)) { if (p.name.split(":").length < 3) owner[p.name + "#" + p.id] = (owner[p.name + "#" + p.id] ?? 0) + 1; break; }
      // printed ground (grain / ripples / strokes) is half-bare: texture without an object (the media gate judges the render)
      if (hit?.object.name === "ground_print") { empty += 0.5; band[y] += 0.5; why.ground_print = (why.ground_print ?? 0) + 1; continue; }
      if (!hit || bare(hit.object)) { empty++; const k = hit ? `${hit.object.name}@z${Math.round(hit.point.z / 3) * 3}` : "miss"; why[k] = (why[k] ?? 0) + 1; band[y]++; }
    }
    const share = empty / (gx * gy);
    // a prop parked on the lens: one set / fill piece (not a story signature) owning > hog_max of the ray grid (pixels, not its
    // bounding box: a far palm's wide crown is mostly sky)
    for (const [name, n] of Object.entries(owner)) if (n / (gx * gy) > bands.hog_max) add("TALE_PROP_HOGS_FRAME", `${s.id}:${name}`, `shot ${s.id} f${f}: ${name} covers ${((n / (gx * gy)) * 100).toFixed(0)} % of the frame (> ${bands.hog_max * 100} %): a prop parked on the lens — FIX: move it off this lens' view (or further than lens_clear_m)`, f);
    // the land's far edge: per column, the first thing above the ground / sand must not be the bare sky (the sea's own
    // horizon is a true edge); a bare land-sky seam reads as a floating slab (user grid review 2026-12-12)
    let landCols = 0, bareCols = 0;
    for (let x = 0; x < gx; x++) {
      let last: string | null = null;
      for (let y = 0; y < 60; y++) {
        ray.setFromCamera(new THREE.Vector2(((x + 0.5) / gx) * 2 - 1, (y / 59) * 2 - 1), cam);
        const nm = ray.intersectObjects(meshes, false)[0]?.object.name ?? "miss";
        if (nm === "sky" || nm === "miss") { if (last && last !== "sea") { landCols++; if (last === "ground") bareCols++; } if (last) break; continue; }
        last = landish(nm) ? "ground" : nm === "sea" ? "sea" : "dressed";
      }
    }
    const seam = landCols ? bareCols / landCols : 0;
    rows.push({ f, shot: s.id, empty: +share.toFixed(2), why, rows_bottom_up: band.join(" "), seam: +seam.toFixed(2), owners: Object.fromEntries(Object.entries(owner).filter(([, n]) => n >= 10)) });
    if (seam > bands.seam_max) add("TALE_HORIZON_BARE", String(s.id), `shot ${s.id} f${f}: ${(seam * 100).toFixed(0)} % of the land's far edge meets the bare sky (> ${bands.seam_max * 100} %): the ground reads as a slab floating in the sky — FIX: the biome's horizon rings (treeline / hills) behind that edge`, f);
    if (share > bands.empty_max) add("TALE_FRAME_EMPTY", String(s.id), `shot ${s.id} f${f}: ${(share * 100).toFixed(0)} % of the frame is bare ground / sea / sky (> ${bands.empty_max * 100} %) — FIX: dress the tale's own set (props on the sand, far silhouettes on the horizon, clouds in the sky)`, f);
  });
  // the oner: no cut (camera jump), nobody teleports, the lens never passes through anybody
  {
    const F = TALE_WORLD.flow, prevPos = new THREE.Vector3(), prevDir = new THREE.Vector3(), prevA: Record<string, THREE.Vector3 | null> = {};
    for (let f = 0; f < total; f++) {
      world.update(f, cam);
      const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
      const hid = world.coveredAt(f) || world.coveredAt(f - 1);
      if (f > 0 && !hid) {
        const dm = cam.position.distanceTo(prevPos), dd = THREE.MathUtils.radToDeg(dir.angleTo(prevDir));
        if (dm > F.cut_m || dd > F.cut_deg) add("TALE_CAMERA_CUT", String(world.shotAt(f).i), `f${f}: the lens jumps ${dm.toFixed(2)} m / ${dd.toFixed(1)} deg in one frame (> ${F.cut_m} m / ${F.cut_deg} deg): a cut — FIX: the paper world has no cuts inside a T, the camera moves shot to shot (flow.blend_frames)`, f);
      }
      for (const [id, a] of Object.entries(world.actors)) {
        const p = a.root.visible ? a.root.position.clone() : null;
        // a jump nobody sees (the actor is off the lens in both frames) is a reposition, not a teleport
        const onLens = (q: THREE.Vector3) => { const v = q.clone().add(new THREE.Vector3(0, a.height / 2, 0)).project(cam); return v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15; };
        if (p && prevA[id] && !hid && p.distanceTo(prevA[id]!) > F.teleport_m && (onLens(p) || onLens(prevA[id]!))) add("TALE_ACTOR_TELEPORT", id, `f${f}: ${id} jumps ${p.distanceTo(prevA[id]!).toFixed(2)} m in one frame (> ${F.teleport_m}) — FIX: walk mark to mark across the move`, f);
        if (p && f > 0 && prevA[id] === null && world.blendAt(f) === null && f - st[world.shotAt(f).i] > 1) add("TALE_ACTOR_TELEPORT", `${id}:pop`, `f${f}: ${id} pops onto the set mid-shot — FIX: enter by walking in, or be there from the move before`, f);
        if (p && cam.position.clone().setY(0).distanceTo(p.clone().setY(0)) < F.through_m && cam.position.y < a.height + 0.1) add("TALE_CAMERA_THROUGH", id, `f${f}: the lens passes through ${id} (${cam.position.clone().setY(0).distanceTo(p.clone().setY(0)).toFixed(2)} m) — FIX: the move's path bends around the cast (flow.bulge / lift) or the marks change`, f);
        prevA[id] = p;
      }
      prevPos.copy(cam.position); prevDir.copy(dir);
    }
  }
  for (const id of Object.keys(world.cards)) {
    const first = tale.shots.findIndex((s) => s.cast.some((c) => c.who === id));
    if (first >= 0 && !(cardSeen[id] < st[first] + ln[first])) add("TALE_NAME_CARD_MISSING", id, `${id}'s name tag is never whole on screen (>= ${bands.card_min_h * 100} % tall) in the shot it first appears (${tale.shots[first].id}) — FIX: cards u window / card size / the lens`, st[first]);
  }
  // a transform is the story's climax: the changing actor must be on screen, whole-headed, at the middle of the change
  tale.shots.forEach((s, i) => s.cast.forEach((c) => {
    if (!c.transform || !world.actors[c.who]) return;
    const f = Math.round(st[i] + ((c.transform.at[0] + c.transform.at[1]) / 2) * (ln[i] - 1));
    world.update(f, cam); world.root.updateMatrixWorld(true);
    const a = world.actors[c.who], p = a.head.getWorldPosition(new THREE.Vector3()).project(cam), ok = a.root.visible && p.z < 1 && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95;
    if (!ok) add("TALE_TRANSFORM_UNSEEN", `${s.id}:${c.who}`, `shot ${s.id} f${f}: ${c.who} turns ${c.transform.to} off screen (head at ${p.x.toFixed(2)}, ${p.y.toFixed(2)}) — FIX: the change happens where the lens looks (frame the actor, or move the window)`, f);
  }));
  for (const w of checkTaleScale(world.pieces, world.ratio)) add(w.code, w.msg, w.msg, 0);
  for (const s of tale.set) if (s.sig && sigSeen[s.sig] === undefined) add("TALE_SET_SIGNATURE_MISSING", s.sig, `story signature ${s.sig} (${s.recipe}) is never on screen — FIX: place it where a shot sees it`, 0);
  return { issues, rows };
}
