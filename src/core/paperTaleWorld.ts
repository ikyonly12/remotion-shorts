// Paper-world T-C tale WORLD (user grid review 2026-12-12): the place a tale plays in is built from GEOGRAPHY and
// REAL SIZES, never from hand-placed props at arbitrary scales.
//   scale    every recipe has a real-world height (config/paper_tale_world.json scale.real_h); the world's metres per
//            real metre come from the tale's own adults (cast height / 1.65 m), so a palm is ~10x a person, a house ~5x
//   biome    ground bands measured inland from the shoreline (s = z - shore_z, the sea on -z): each band lists what may
//            stand in it (no rice on a beach, no house on the waterline, no tree in the sea)
//   fill     the engine strews the biome's own flora / boats / rocks at real size, off the stage and the lens' sightlines
//   horizon  silhouette rings (treeline / hills / mountains / headland, real height + distance -> angular size, aerial
//            haze) so the land never ends in mid-air; far_only recipes (mountains) exist ONLY here
//   ground   stacked paper sheets with torn edges (wet sand, dry sand, grass, sawah) + tint patches + upright tufts
//   sky      a vertical gradient (horizon -> zenith); sun fixed in the WORLD per place (sun_az_deg), rays cut from it
//   ambience foam that runs up the sand, gulls over the sea, dragonflies over the village, palms swaying in the wind
// checkTaleWorld() = data gates; checkTaleScale() = size gate (pure, the probe feeds it bbox heights). Remotion time only.
import * as THREE from "three";
import WORLD from "../../config/paper_tale_world.json";
import CHARS from "../../config/paper_characters.json";
import { type PaperKit, polygon, rng } from "./paperWorld";
import { buildRecipe } from "./paperRecipe";
import { animate } from "./paperMotion";

type V3 = [number, number, number];
type Band = { zone: string; from: number; to: number; ground: string };
type Fill = { recipe: string; zone: string; per_100m2: number; real: [number, number]; r: number; motion?: string };
type Ring = { kind: "treeline" | "hills" | "mountains" | "headland" | "island"; real_h: number; real_dist: number; jag: number; land: boolean; az?: [number, number] };
export type TaleBiome = {
  label: string;
  ground: Record<string, string>;
  sea: { near: string; far: string; foam: string };
  sky: { horizon: string; zenith: string };
  bands: Band[];
  allow: Record<string, string[]>;
  fill: Fill[];
  tufts: { zones: string[]; per_m2: Record<string, number>; h: [number, number]; blades?: number; width?: number };
  /** low creeping ground cover (katang-katang on the sand, clover on the grass): clumps of round paper leaves */
  creepers?: { zones: string[]; per_m2: Record<string, number>; leaf: string; leaf_dark: string };
  horizon: Ring[];
  ambience: { gulls?: number; foam?: boolean; sway?: number; dragonflies?: number };
};
/** how a scene bridge is made from engine parts (config/paper_tale_world.json bridges.kinds) */
export type TaleBridgeKind = {
  built: boolean; frames?: number; lift?: number; bulge?: number; pitch_mid_deg?: number; push?: number; follow?: boolean; look_trio?: boolean;
  sun_turns?: number; mood_mid?: string; mood_mid_w?: number; atmos?: Record<string, number>; dof_mid?: number; hidden_cut?: boolean;
  cover?: { mode: "fade" | "sweep"; colour: string; peak: number; width: number };
};
export type TaleWorldDoc = {
  scale: { paper_band: [number, number]; myth_max: number; sky_min_y: number; real_h: Record<string, number>; far_only: string[]; sky_only: string[] };
  biomes: Record<string, TaleBiome>;
  horizon: { r_base: number; r_step: number; exaggeration: number; haze: number[]; sea_open_deg: number };
  rays: { count: number; len: number; width: [number, number]; opacity: number; max_off_deg: number };
  gull: { span: number; color: string; tip: string; alt: [number, number]; radius: [number, number] };
  dragonfly: { span: number; color: string; alt: [number, number] };
  framing: { low_y: number; high_y: number; open_wide: number; repeat_m: number; repeat_deg: number };
  culture_family: Record<string, string>;
  transforms: Record<string, { tint?: string; freeze?: boolean; becomes?: boolean; sink_m?: number }>;
  acting: { strong_moods: string[]; plain: string[]; by_mood: Record<string, { speaker: string; listener: string }>; extras_r: [number, number]; extras_gap: number; extras_max: number };
  lens_clear_m: number; bounce: number;
  region_family: Record<string, string[] | string>;
  biome_required: { ground: string[]; sea: string[]; sky: string[]; keys: string[] };
  probe: { dark_min: number; back_dot: number; brush_m: number; floor_k: number; face_cover_max: number; set_cover?: { from_h: number; max: number; grid: [number, number] }; move_subject?: { min_area: number; min_frac: number } };
  bridges: {
    max_uses: number;
    situations: Record<string, { place: "same" | "change" | "any"; allow: string[] }>;
    kinds: Record<string, TaleBridgeKind>;
  };
  color_script: { gain: { tint: number; exposure: number; sat: number }; paper_rgb: number[]; min_de: number };
  flow: { settle_frames: number; blend_frames: number; blend_max: number; per_180: number; per_m: number; bulge: number; lift: number; cut_m: number; cut_deg: number; teleport_m: number; through_m: number; reversal?: { kind: string; min_deg: number } };
  /** shot length from the words (paperTale taleTimeline) */
  timing: { hold_s: number; min_s: number; max_s: number; word_s: number; line_min_s: number; first_at: number; gap_s: number };
  /** camera + trio solver (paperTaleSolve) */
  solver: {
    fov_deg: number; aspect: number; size_m: Record<"wide" | "medium" | "close", number> & { close_solo?: number };
    angle: Record<"low" | "eye" | "high", { y: number; look_y: number }>; push_m: number; max_side_deg: number; face_min: number; clear_pad_m: number; clear_turn_deg: number; max_side_back_deg: number; face_pad: number;
    trio: Record<string, { d: number; x: number; yaw: number; action: string; head_m: number; flip_x?: number }>;
    head_frac: number; trio_d_max: number; mid_x_max: number; fit_max: number; size_fit_ratio?: Record<string, number>;
    witness: { dist_m: number; y: number; look_y: number; push_m: number; open_m?: number; trio: Record<string, { d: number; x: number; yaw: number }> };
    stage_s: number; spacing_m: number; actor_yaw: number;
  };
  /** episode-1 studio take-off boarding gate (paperTale checkTale [TALE_LAUNCH_TELEPORT]) */
  launch: { board_tol_m: number };
  /** director layer (paperTaleDirect): beat functions, the emotion curve, pov, words that must be shown, sizes, UI safe area */
  direction: TaleDirectionConfig;
};
export type TaleDirectionConfig = {
  functions: string[]; rank: Record<string, number>; pov_share_min: number; hook_s: number; climax_pause_s: number; climax_feel_min: number;
  first_person: string[]; first_person_suffix: string[]; narrators: string[];
  show_skip: string[];
  show_words: Record<string, { gait?: string[]; action?: string[]; transform?: string[]; env?: string[] }>;
  size_words: Record<string, string>; sizes: Record<string, number>; adult_h: number; size_band?: [number, number]; size_h: Record<"wide" | "medium" | "close", [number, number]>;
  ui_safe: { top: number; bottom: number; left: number; right: number }; modes_required: string[];
  moves: { walk_window: [number, number]; gap_m: number; dirs: Record<string, number> };
  env: { rise_n_max: number; flood_r: number; level_max_m: number };
  /** reference style (nicomeetsirrens, claude 2026-12-14): the hosts open T-C talking, witness inserts stay short and few */
  open?: { host_speakers_min: number; max_s: number };
  witness_insert?: { max_s: number; max_n: number };
  /** voice breathing: a pause >= long_s at least every run_max_s; plan_tale holds by_fn[fn] s after a beat (open_move_s after a witness opener) */
  breath?: { long_s: number; run_max_s: number; by_fn: Record<string, number>; open_move_s: number };
  /** shot-size variety among the story shots: >= distinct_min sizes, never more than run_max alike in a row */
  shot_sizes?: { distinct_min: number; run_max: number };
};
export const TALE_WORLD = WORLD as unknown as TaleWorldDoc;
/** a real adult, metres: the tale's own adults set the world's metres per real metre */
export const REAL_ADULT_M = 1.65;

/** A cast size on a character SHEET (config direction.sizes, adult_h). A sheet already draws its own height (a child's sheet
 * is short, a giant's tall), so the size is a target height, sizes[size] x adult_h, never a second multiplier on top of the
 * sheet: the scale moves the sheet toward the target and never against the size (a short-drawn giant grows, a tall-drawn
 * one is kept; a child never grows). adult (or no size) = the sheet as drawn. Unknown character = scale 1. */
const sheetH = (charId: string) => (CHARS as unknown as { characters: Record<string, { base?: { height?: number } }> }).characters[charId]?.base?.height;
export function castScale(charId: string, size?: string): number {
  const k = TALE_WORLD.direction.sizes[size ?? "adult"] ?? 1, h = sheetH(charId);
  if (!h || k === 1) return 1;
  const want = (k * TALE_WORLD.direction.adult_h) / h;
  return k > 1 ? Math.max(1, want) : Math.min(1, want);
}
/** the actor's drawn height against an adult sheet (the lens and the staging scale with it) */
/** stature relative to an adult, as the lens and the stage see it; ordinary people (inside size_band) count as 1, so only a giant / a baby changes the framing */
export function castRel(charId: string, size?: string): number {
  const D = TALE_WORLD.direction, r = ((sheetH(charId) ?? D.adult_h) * castScale(charId, size)) / D.adult_h, [lo, hi] = D.size_band ?? [0.8, 1.25];
  return r >= lo && r <= hi ? 1 : r;
}

/** where a tale is set: biome + shoreline + the sun's WORLD azimuth (deg, 0 = +z, 180 = -z = toward the sea) */
/** a far landmark the story names (Air Manis's offshore islet, a sacred mountain): a horizon ring with a name, never anonymous dressing */
export type TaleLandmark = Ring & { name: string; why?: string };
export type TalePlace = { centre: V3; biome: string; shore_z: number; sun_az_deg: number; landmarks?: TaleLandmark[]; /** an indoor place: the T-C world builds open-air places only ([TALE_INTERIOR_UNBUILT]) */ interior?: boolean };
export type TaleSetPiece = { recipe: string; pos: V3; yaw?: number; scale?: number; seed?: number; sig?: string; myth?: boolean; /** the place it stands at (default: the first place); pos stays in world metres */ place?: string };

export function zoneAt(b: TaleBiome, s: number): string {
  if (s < b.bands[0].from) return "sea";
  for (const z of b.bands) if (s >= z.from && s < z.to) return z.zone;
  return b.bands[b.bands.length - 1].zone;
}

type Issue = { code: string; msg: string };
/** data gates: biome known, every set piece stands in a zone that allows it, far-only shapes never near, sky pieces high */
/** a biome is a composition of data: every required key / colour, contiguous bands, allow + fill + tufts on its own zones */
export function checkBiome(id: string, b: TaleBiome | undefined, W: TaleWorldDoc = TALE_WORLD): Issue[] {
  const out: Issue[] = [], R = W.biome_required, add = (msg: string) => out.push({ code: "TALE_BIOME_INCOMPLETE", msg: `biome ${id}: ${msg} — FIX: config/paper_tale_world.json biomes.${id} (PAPER_PRODUCTION.md 'biome brief')` });
  if (!b) return [{ code: "TALE_BIOME_UNKNOWN", msg: `biome ${id} is not defined` }];
  const rec = b as unknown as Record<string, unknown>;
  for (const k of R.keys) if (rec[k] === undefined) add(`no "${k}"`);
  for (const grp of ["ground", "sea", "sky"] as const) for (const k of R[grp]) { const v = (rec[grp] as Record<string, string> | undefined)?.[k]; if (typeof v !== "string" || !/^#[0-9a-f]{6}$/i.test(v)) add(`${grp}.${k} must be a #rrggbb colour`); }
  const bands = b.bands ?? [];
  if (!bands.length) add("no bands (zones by distance from the water line)");
  bands.forEach((z, i) => { if (i && Math.abs(z.from - bands[i - 1].to) > 1e-6) add(`band ${z.zone} starts at ${z.from}, the one before ends at ${bands[i - 1].to}: bands must touch`); });
  const zones = new Set(["sea", ...bands.map((z) => z.zone)]);
  for (const z of Object.keys(b.allow ?? {})) if (!zones.has(z)) add(`allow.${z} is no zone of this biome`);
  for (const f of b.fill ?? []) { if (!zones.has(f.zone)) add(`fill ${f.recipe} in unknown zone ${f.zone}`); if (!(b.allow?.[f.zone] ?? []).includes(f.recipe)) add(`fill ${f.recipe} in zone ${f.zone}, which does not allow it`); if (!W.scale.real_h[f.recipe]) add(`fill ${f.recipe} has no real height (scale.real_h)`); }
  for (const z of b.tufts?.zones ?? []) if (!zones.has(z)) add(`tufts zone ${z} unknown`);
  if (!(b.horizon ?? []).some((r) => r.land)) add("no land horizon ring: the land's far edge floats in the sky");
  return out;
}
export function checkTaleWorld(places: Record<string, TalePlace>, set: TaleSetPiece[], cast: { who: string; pos: V3 }[], W: TaleWorldDoc = TALE_WORLD): Issue[] {
  const out: Issue[] = [];
  const add = (code: string, msg: string) => out.push({ code, msg });
  const place = Object.values(places)[0];
  const b = place && W.biomes[place.biome];
  if (!place || !b) { add("TALE_BIOME_UNKNOWN", `place biome "${place?.biome}" is not a biome of this tale — FIX: build it in tale.json world.biomes (ground, sea, sky, bands, allow, fill, horizon: biome_required)`); return out; }
  for (const id of new Set(Object.values(places).map((p) => p.biome))) out.push(...checkBiome(id, W.biomes[id], W));
  for (const [pid, p] of Object.entries(places)) {
    if ((p as { horizon_extra?: unknown }).horizon_extra) add("TALE_LANDMARK_UNNAMED", `place ${pid}: horizon_extra is retired — FIX: landmarks [{name, why, kind, real_h, real_dist, az}] (the story names it, so name it)`);
    for (const l of p.landmarks ?? []) if (!l.name) add("TALE_LANDMARK_UNNAMED", `place ${pid}: a landmark ring without a name — FIX: name the real place the story points at (or drop it)`);
    if (p.interior) add("TALE_INTERIOR_UNBUILT", `place ${pid} is indoors: the T-C world builds open-air dioramas only — FIX: stage the beat at the doorway / veranda / under the house (PAPER_PRODUCTION.md 'indoor beats'), or build a room shell first`);
  }
  if (typeof place.sun_az_deg !== "number") add("TALE_SUN_UNSET", `place has no sun_az_deg: the sun must stand still in the world (not follow the lens) — FIX: the azimuth the sun has at this place and hour`);
  for (const p of set) {
    if (W.scale.far_only.includes(p.recipe)) { add("TALE_FAR_ONLY_NEAR", `${p.recipe} is placed in the set: mountains / far trees exist only as horizon silhouettes at their real distance — FIX: delete it (the biome's horizon rings draw it)`); continue; }
    if (W.scale.sky_only.includes(p.recipe)) { if (p.pos[1] < W.scale.sky_min_y) add("TALE_SKY_LOW", `${p.recipe} at y ${p.pos[1]} < ${W.scale.sky_min_y}: a cloud on the ground — FIX: lift it into the sky`); continue; }
    const z = zoneAt(b, p.pos[2] - place.shore_z);
    if (!(b.allow[z] ?? []).includes(p.recipe)) add("TALE_BIOME_MISPLACED", `${p.recipe}${p.sig ? ` (${p.sig})` : ""} at z ${p.pos[2]} stands in the ${b.label.split(":")[0]} zone "${z}", where it does not belong (allowed: ${(b.allow[z] ?? []).join(", ") || "nothing"}) — FIX: move it to a zone that allows it (${Object.entries(b.allow).filter(([, v]) => v.includes(p.recipe)).map(([k]) => k).join(", ") || "none: drop it"})`);
  }
  for (const c of cast) if (zoneAt(b, c.pos[2] - place.shore_z) === "sea") add("TALE_CAST_IN_SEA", `${c.who} stands in the sea at z ${c.pos[2]} (shore ${place.shore_z}) — FIX: on the sand`);
  return out;
}

/** size gate: placed height / world ratio must be paper_band x the real height (myth pieces up to myth_max) */
export function checkTaleScale(pieces: { recipe: string; h: number; sig?: string; myth?: boolean }[], ratio: number, W: TaleWorldDoc = TALE_WORLD): Issue[] {
  const out: Issue[] = [];
  for (const p of pieces) {
    const real = W.scale.real_h[p.recipe];
    if (!real) continue;
    const k = p.h / ratio / real, [lo, hi] = W.scale.paper_band, top = p.myth ? W.scale.myth_max : hi;
    if (k < lo || k > top) out.push({ code: "TALE_SCALE_UNREAL", msg: `${p.recipe}${p.sig ? ` (${p.sig})` : ""} stands ${(p.h / ratio).toFixed(1)} real m tall (${p.h.toFixed(2)} world / ${ratio.toFixed(2)} per m), a real one is ~${real} m: ${k.toFixed(2)}x outside ${lo}-${top}x — FIX: scale ${(real * ratio * Math.sqrt(lo * Math.min(hi, top)) / (p.h / 1)).toFixed(2)}x of now` });
  }
  return out;
}

const lerpC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
/** one recipe's height at scale 1 (cached per recipe) */
export function recipeHeightOf(kit: PaperKit, cache: Map<string, number>, recipe: string): number {
  if (!cache.has(recipe)) {
    const o = buildRecipe(kit, recipe, { seed: 1 });
    cache.set(recipe, new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y || 1);
  }
  return cache.get(recipe)!;
}

/** torn paper edge: points along x at depth s (+ jitter), returned as [x, -z] shape coordinates */
function tornEdge(x0: number, x1: number, z: number, amp: number, r: () => number, step = 0.7): [number, number][] {
  const pts: [number, number][] = [];
  for (let x = x0; x <= x1 + 1e-6; x += step * (0.6 + 0.8 * r())) pts.push([x, -(z + (r() - 0.5) * 2 * amp)]);
  return pts;
}


/** printed paper ground: the sheet's own colour with sand grain + wind ripples, or grass strokes + clumps (world-space,
 * hash value noise, no sine hash). A flat colour sheet read as "very flat" (user grid review 2026-12-12) */
const PRINT_GLSL = /* glsl */ `
varying vec3 vTgP;
float tgFr(float x) { return x - floor(x); }
float tgH(float x, float y) { vec3 p3 = fract(vec3(x, y, x) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return tgFr((p3.x + p3.y) * p3.z); }
float tgN(vec2 p) { vec2 i = floor(p), f = p - i, u = f * f * (3.0 - 2.0 * f); float a = tgH(i.x, i.y), b = tgH(i.x + 1.0, i.y), c = tgH(i.x, i.y + 1.0), d = tgH(i.x + 1.0, i.y + 1.0); return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y; }
`;
function printGround(m: THREE.Material, kind: "sand" | "grass" | "fibre"): THREE.Material {
  const mat = m.clone() as THREE.MeshStandardMaterial;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTgP;").replace("#include <fog_vertex>", "#include <fog_vertex>\nvTgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    const body = kind === "sand"
      ? `vec2 q = vTgP.xz; float g = tgN(q * 11.0), w = tgN(q * 1.2); float rp = abs(tgFr(q.y * 2.3 + w * 1.7 + q.x * 0.12) - 0.5);
         diffuseColor.rgb *= (0.88 + 0.22 * g) * (0.93 + 0.12 * w) * (1.0 - 0.09 * (1.0 - smoothstep(0.02, 0.08, rp)));`
      : kind === "fibre"
      ? `vec2 q = vec2(vTgP.x + vTgP.z, vTgP.y + 0.35 * vTgP.z); float mo = tgN(q * 0.18), fb = tgN(q * 3.1), fi = tgN(vec2(q.x * 9.0, q.y * 1.4));
         diffuseColor.rgb *= (0.95 + 0.07 * mo) * (0.97 + 0.05 * fb) * (0.985 + 0.03 * fi);`
      : `vec2 q = vTgP.xz; float st = tgN(vec2(q.x * 16.0, q.y * 3.5)), cl = tgN(q * 0.7), sp = tgN(q * 5.0);
         diffuseColor.rgb *= (0.8 + 0.32 * st) * (0.88 + 0.2 * cl) * (0.95 + 0.08 * sp);`;
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + PRINT_GLSL).replace("#include <color_fragment>", "#include <color_fragment>\n" + body);
  };
  mat.customProgramCacheKey = () => `tale-ground-${kind}`;
  return mat;
}

export type TaleEnv = {
  group: THREE.Group;
  /** ts = stop-motion time, cam = the lens, sun = unit vector TO the sun, sunColor, sunK = 0..1 sun strength */
  update: (ts: number, cam: THREE.PerspectiveCamera, sun: THREE.Vector3, sunColor: THREE.Color, sunK: number, focus: THREE.Vector3) => void;
  fill: THREE.Object3D[];
  biome: TaleBiome;
};

/** the place's ground / sea / sky / horizon / biome fill / ambience. keepClear = stage + lens spots, sight = lens -> subject segments */
export function buildTaleEnvironment(kit: PaperKit, place: TalePlace, ratio: number, keepClear: { x: number; z: number; r: number }[], sight: [THREE.Vector3, THREE.Vector3][], seed: number, W: TaleWorldDoc = TALE_WORLD): TaleEnv {
  const b = W.biomes[place.biome];
  const g = new THREE.Group();
  g.name = `env:${place.biome}`;
  const r = rng(seed);
  const shore = place.shore_z;
  const R = W.horizon.r_base + W.horizon.r_step * 3 + 4; // world radius (inside the sky wall)
  // ---------------------------------------------------------------- sky: gradient wall + dome cap
  {
    const geo = new THREE.CylinderGeometry(R + 6, R + 6, 70, 64, 12, true);
    const pos = geo.attributes.position, col: number[] = [];
    const ch = new THREE.Color(b.sky.horizon), cz = new THREE.Color(b.sky.zenith);
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + 34; const k = Math.min(1, Math.max(0, y / 30)) ** 0.8; const c = ch.clone().lerp(cz, k); col.push(c.r, c.g, c.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const sky = new THREE.Mesh(geo, printGround(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }), "fibre"));
    sky.position.y = 34; sky.name = "sky";
    g.add(sky);
  }
  // ---------------------------------------------------------------- sea: near -> far gradient, wave crests, foam
  const zSeaFar = -R - 8;
  {
    const geo = new THREE.PlaneGeometry(2 * R + 20, shore - zSeaFar, 1, 10);
    const pos = geo.attributes.position, col: number[] = [];
    const cn = new THREE.Color(b.sea.near), cf = new THREE.Color(b.sea.far);
    for (let i = 0; i < pos.count; i++) { const k = (0.5 - pos.getY(i) / (shore - zSeaFar)); const c = cn.clone().lerp(cf, Math.min(1, Math.max(0, 1 - k)) ** 0.6); col.push(c.r, c.g, c.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const sea = new THREE.Mesh(geo, printGround(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }), "fibre"));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.03, (shore + zSeaFar) / 2); sea.receiveShadow = true; sea.name = "sea";
    g.add(sea);
    // engraved crests: thin pale torn strips parallel to the shore, denser near the sand
    for (let i = 0; i < 16; i++) {
      const z = shore - 1.2 - (i ** 1.5) * 1.1, w = 2 + r() * 6, x = (r() - 0.5) * 2 * Math.min(R, 8 + i * 3);
      const top = tornEdge(x - w / 2, x + w / 2, z, 0.04, r, 0.5), bot = tornEdge(x - w / 2, x + w / 2, z + 0.09 + 0.05 * r(), 0.03, r, 0.5).reverse();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(polygon([...top, ...bot])), new THREE.MeshStandardMaterial({ color: lerpC(b.sea.near, b.sea.foam, 0.55 - i * 0.02), roughness: 1 }));
      m.rotation.x = -Math.PI / 2; m.position.y = -0.02; m.name = "sea";
      animate(m, { kind: "slide", axis: "x", amp: 0.25, period: 5 + r() * 3, phase: r() });
      g.add(m);
    }
  }
  // ---------------------------------------------------------------- ground: stacked torn paper sheets per band
  const xw = R + 4;
  const groundCol = (band: Band) => b.ground[band.ground] ?? b.ground.base;
  b.bands.forEach((band, i) => {
    const edge = tornEdge(-xw, xw, shore + band.from, i === 0 ? 0.12 : 0.35, r, i === 0 ? 0.5 : 0.9);
    const shape = polygon([...edge, [xw, -(shore + R + 10)], [-xw, -(shore + R + 10)]]);
    const m = kit.extrude(shape, 0.025, groundCol(band));
    const kind = band.ground === "wet" || band.ground === "dry" ? "sand" : "grass";
    m.material = Array.isArray(m.material) ? m.material.map((x, j) => (j === 0 ? printGround(x, kind) : x)) : printGround(m.material, kind);
    m.rotation.x = -Math.PI / 2; m.position.y = -0.025 + 0.006 * i; m.receiveShadow = true; m.name = "ground_print";
    g.add(m);
  });
  const topY = 0.006 * b.bands.length;
  const zoneRange = (zone: string) => { const z = b.bands.find((x) => x.zone === zone)!; return [shore + z.from, Math.min(shore + z.to, shore + R)] as [number, number]; };
  // tint patches: darker / lighter blots on each band (paper texture without a texture)
  for (const band of b.bands) {
    const [z0, z1] = zoneRange(band.zone), base = groundCol(band);
    const n = Math.round(Math.min(80, (z1 - z0) * 2.2));
    for (let k = 0; k < n; k++) {
      const cx = (r() - 0.5) * 2 * Math.min(xw, 30), cz = z0 + 0.4 + (z1 - z0 - 0.8) * r(), rad = 0.4 + r() * 1.6;
      const pts: [number, number][] = [];
      for (let a = 0; a < 9; a++) { const t = (a / 9) * Math.PI * 2, rr = rad * (0.6 + 0.5 * r()); pts.push([cx + Math.cos(t) * rr * 1.6, -(cz + Math.sin(t) * rr * 0.7)]); }
      const tint = band.ground === "dry" || band.ground === "wet" ? lerpC(base, b.ground.wet ?? base, 0.35 + 0.3 * r()) : lerpC(base, b.ground.grass_dark ?? base, 0.25 + 0.45 * r());
      const m = new THREE.Mesh(new THREE.ShapeGeometry(polygon(pts)), new THREE.MeshStandardMaterial({ color: tint, roughness: 1 }));
      m.rotation.x = -Math.PI / 2; m.position.y = topY + 0.001 + k * 1e-5; m.receiveShadow = true; m.name = "ground";
      g.add(m);
    }
  }
  // sawah: dikes (pematang) as raised strips + water glints, only in a sawah band
  if (b.bands.some((x) => x.zone === "sawah") && b.ground.dike) {
    const [z0, z1] = zoneRange("sawah");
    for (let z = z0 + 1.5; z < z1; z += 3.2 + r() * 0.8) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(2 * xw, 0.08, 0.22), kit.face(b.ground.dike));
      d.position.set(0, topY + 0.04, z); d.receiveShadow = true; d.name = "tuft";
      g.add(d);
    }
  }
  // ---------------------------------------------------------------- tufts: upright paper grass blades (instanced per 10 m cell)
  {
    const bw = (b.tufts.width ?? 0.1) / 2, blade = new THREE.ShapeGeometry(polygon([[-bw, 0], [bw, 0], [bw * 0.25, 1], [-bw * 0.25, 1]]));
    const cells = new Map<string, THREE.Matrix4[]>();
    const cellCol = new Map<string, THREE.Color[]>();
    for (const zone of b.tufts.zones) {
      const [z0, z1] = zoneRange(zone), dens = b.tufts.per_m2[zone] ?? 0;
      const zMax = Math.min(z1, z0 + 30), n = Math.round(dens * (zMax - z0) * 50);
      for (let k = 0; k < n; k++) {
        const x = (r() - 0.5) * 50, z = z0 + (zMax - z0) * r();
        if (keepClear.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r * 0.6) ** 2)) continue;
        const h = b.tufts.h[0] + (b.tufts.h[1] - b.tufts.h[0]) * r();
        const key = `${Math.floor(x / 10)}:${Math.floor(z / 10)}`;
        const nb = b.tufts.blades ?? 3;
        for (let bl = 0; bl < nb; bl++) {
          const m = new THREE.Matrix4().compose(new THREE.Vector3(x + (r() - 0.5) * 0.2, topY, z + (r() - 0.5) * 0.2), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * Math.PI, (bl - (nb - 1) / 2) * (0.9 / nb))), new THREE.Vector3(1, h * (0.7 + 0.5 * r()), 1));
          (cells.get(key) ?? cells.set(key, []).get(key)!).push(m);
          (cellCol.get(key) ?? cellCol.set(key, []).get(key)!).push(lerpC(b.ground.grass ?? b.ground.base, b.ground.grass_dark ?? b.ground.base, 0.2 + 0.7 * r()));
        }
      }
    }
    if (b.creepers) {
      const C = b.creepers;
      for (const zone of C.zones) {
        const [z0, z1] = zoneRange(zone), zMax = Math.min(z1, z0 + 30), n = Math.round((C.per_m2[zone] ?? 0) * (zMax - z0) * 50);
        for (let k = 0; k < n; k++) {
          const cx = (r() - 0.5) * 50, cz = z0 + (zMax - z0) * r();
          // flat creepers may run up to the lens (they cannot hog the frame); only the actors' feet stay clear
          if (keepClear.some((c) => c.r < 2 && (c.x - cx) ** 2 + (c.z - cz) ** 2 < (c.r * 0.6) ** 2)) continue;
          const key = `c${Math.floor(cx / 10)}:${Math.floor(cz / 10)}`, leaves = 8 + Math.floor(r() * 8), sz = 0.6 + r() * 0.8;
          for (let l = 0; l < leaves; l++) {
            const a = r() * Math.PI * 2, d = r() * 0.45 * sz;
            const m = new THREE.Matrix4().compose(new THREE.Vector3(cx + Math.cos(a) * d, topY + 0.01, cz + Math.sin(a) * d), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (r() - 0.5) * 0.9, 0, r() * Math.PI * 2)), new THREE.Vector3(0.9 * sz, 0.12 * sz, 1));
            (cells.get(key) ?? cells.set(key, []).get(key)!).push(m);
            (cellCol.get(key) ?? cellCol.set(key, []).get(key)!).push(lerpC(C.leaf, C.leaf_dark, r()));
          }
        }
      }
    }
    const mat = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide });
    for (const [key, ms] of cells) {
      const im = new THREE.InstancedMesh(blade, mat, ms.length);
      ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cellCol.get(key)![i]); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.name = "tuft"; im.castShadow = true; im.receiveShadow = true;
      g.add(im);
    }
  }
  // ---------------------------------------------------------------- horizon rings
  const isLand = (x: number, z: number) => z > shore + 2;
  [...b.horizon, ...(place.landmarks ?? [])].forEach((ring, i) => {
    const rad = W.horizon.r_base + W.horizon.r_step * Math.min(i, 3);
    const h = rad * (ring.real_h / ring.real_dist) * W.horizon.exaggeration;
    const haze = W.horizon.haze[Math.min(i, W.horizon.haze.length - 1)];
    const col = lerpC(b.ground.grass_dark ?? b.ground.base, b.sky.horizon, haze);
    const rr = rng(seed + 31 * (i + 1));
    const ph = [rr() * 9, rr() * 9, rr() * 9];
    const prof = (a: number) => {
      const n1 = 0.5 + 0.5 * Math.sin(a * 3 + ph[0]) * Math.sin(a * 7.3 + ph[1]), n2 = 0.5 + 0.5 * Math.sin(a * 23 + ph[2]);
      if (ring.kind === "treeline") return 0.62 + 0.25 * n1 + ring.jag * 0.35 * Math.abs(Math.sin(a * 61 + ph[0])) ** 0.6;
      if (ring.kind === "mountains") return 0.25 + 0.75 * (1 - Math.abs(Math.sin(a * 4.1 + ph[1]))) ** 1.6 * (0.7 + 0.3 * n2);
      return 0.45 + 0.4 * n1 + ring.jag * 0.15 * n2;
    };
    const runs: [number, number][] = [];
    const step = THREE.MathUtils.degToRad(1.2);
    const inArc = (az: number) => {
      const x = place.centre[0] + Math.sin(az) * rad, z = place.centre[2] + Math.cos(az) * rad;
      if (ring.az) { const d = ((THREE.MathUtils.radToDeg(az) % 360) + 360) % 360; return d >= ring.az[0] && d <= ring.az[1]; }
      return ring.land === isLand(x, z);
    };
    let start: number | null = null;
    for (let az = 0; az <= Math.PI * 2 + 1e-6; az += step) { const on = inArc(az); if (on && start === null) start = az; if ((!on || az + step > Math.PI * 2) && start !== null) { runs.push([start, az]); start = null; } }
    for (const [a0, a1] of runs) {
      const pts: number[] = [], idx: number[] = [];
      const n = Math.max(2, Math.ceil((a1 - a0) / step));
      for (let k = 0; k <= n; k++) {
        const a = a0 + ((a1 - a0) * k) / n, x = place.centre[0] + Math.sin(a) * rad, z = place.centre[2] + Math.cos(a) * rad;
        const edgeK = ring.az ? Math.min(1, Math.min(k, n - k) / (n * 0.35)) ** 0.7 : 1; // a headland / island rises from the sea
        pts.push(x, -0.6, z, x, h * prof(a) * edgeK, z);
        if (k) { const j = 2 * k; idx.push(j - 2, j - 1, j, j - 1, j + 1, j); }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false }));
      m.name = "horizon"; m.renderOrder = -10 + i;
      g.add(m);
    }
  });
  // ---------------------------------------------------------------- biome fill at real size, off the stage and the sightlines
  const fill: THREE.Object3D[] = [];
  const hCache = new Map<string, number>();
  const placed: { x: number; z: number; r: number }[] = [...keepClear];
  const segDist = (px: number, pz: number, a: THREE.Vector3, c: THREE.Vector3) => {
    const dx = c.x - a.x, dz = c.z - a.z, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / L));
    return Math.hypot(px - (a.x + t * dx), pz - (a.z + t * dz));
  };
  for (const f of b.fill) {
    const [z0, z1] = zoneRange(f.zone);
    const zMax = Math.min(z1, shore + 40), area = 70 * (zMax - z0), n = Math.round((f.per_100m2 * area) / 100);
    const h1 = recipeHeightOf(kit, hCache, f.recipe), real = W.scale.real_h[f.recipe] ?? 1;
    for (let k = 0, tries = 0; k < n && tries < n * 30; tries++) {
      const x = (r() - 0.5) * 70, z = z0 + (zMax - z0) * r();
      if (placed.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < (p.r + f.r) ** 2)) continue;
      if (sight.some(([a, c]) => segDist(x, z, a, c) < f.r * 0.6 + 0.4)) continue;
      const o = buildRecipe(kit, f.recipe, { seed: Math.floor(r() * 1e6) });
      const kReal = f.real[0] + (f.real[1] - f.real[0]) * r();
      o.scale.setScalar((real * ratio * kReal) / h1);
      o.position.set(x, topY, z); o.rotation.y = r() * Math.PI * 2;
      o.name = `fill:${f.recipe}`;
      o.userData.tale = { recipe: f.recipe, h: h1 * o.scale.x };
      o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      if (f.motion === "sway") animate(o, { kind: "sway", amp: 0.6 * (b.ambience.sway ?? 1), phase: r() });
      g.add(o); fill.push(o); placed.push({ x, z, r: f.r }); k++;
    }
  }
  // ---------------------------------------------------------------- ambience: foam, gulls, dragonflies
  const foam: THREE.Mesh[] = [];
  if (b.ambience.foam) for (let i = 0; i < 3; i++) {
    const top = tornEdge(-xw, xw, shore + b.bands[0].from + 0.15 + i * 0.25, 0.08, r, 0.4), bot = tornEdge(-xw, xw, shore + b.bands[0].from + 0.3 + i * 0.25, 0.1, r, 0.4).reverse();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(polygon([...top, ...bot])), new THREE.MeshStandardMaterial({ color: new THREE.Color(b.sea.foam), roughness: 1, transparent: true, opacity: 0.85 - i * 0.2 }));
    m.rotation.x = -Math.PI / 2; m.position.y = topY * 0.4 + 0.002 * i; m.name = "sea"; m.userData.phase = i * 0.21;
    g.add(m); foam.push(m);
  }
  type Flyer = { o: THREE.Group; wl: THREE.Object3D; wr: THREE.Object3D; c: THREE.Vector3; rad: number; w: number; ph: number; flap: number; bob: number };
  const flyers: Flyer[] = [];
  const mkFlyer = (span: number, col: string, tip: string, c: THREE.Vector3, rad: number, w: number, flap: number) => {
    const o = new THREE.Group(), mk = (sgn: number) => {
      const wing = new THREE.Mesh(new THREE.ShapeGeometry(polygon([[0, 0], [sgn * span * 0.5, span * 0.08], [sgn * span * 0.42, -span * 0.08]])), new THREE.MeshStandardMaterial({ color: col, roughness: 1, side: THREE.DoubleSide }));
      const tipM = new THREE.Mesh(new THREE.ShapeGeometry(polygon([[sgn * span * 0.4, -span * 0.07], [sgn * span * 0.5, span * 0.08], [sgn * span * 0.46, -span * 0.02]])), new THREE.MeshStandardMaterial({ color: tip, roughness: 1, side: THREE.DoubleSide }));
      const p = new THREE.Group(); wing.rotation.x = -Math.PI / 2; tipM.rotation.x = -Math.PI / 2; p.add(wing, tipM); o.add(p); return p;
    };
    const body = new THREE.Mesh(new THREE.BoxGeometry(span * 0.07, span * 0.06, span * 0.3), new THREE.MeshStandardMaterial({ color: col, roughness: 1 }));
    o.add(body); o.name = "ambience";
    const fl = { o, wl: mk(-1), wr: mk(1), c, rad, w, ph: r() * Math.PI * 2, flap, bob: r() * 6 };
    g.add(o); flyers.push(fl);
  };
  for (let i = 0; i < (b.ambience.gulls ?? 0); i++) {
    const G = W.gull;
    mkFlyer(G.span, G.color, G.tip, new THREE.Vector3((r() - 0.5) * 10, G.alt[0] + (G.alt[1] - G.alt[0]) * r(), shore - 6 - r() * 10), G.radius[0] + (G.radius[1] - G.radius[0]) * r(), (r() < 0.5 ? -1 : 1) * (0.12 + 0.08 * r()), 2.2);
  }
  for (let i = 0; i < (b.ambience.dragonflies ?? 0); i++) {
    const D = W.dragonfly, [z0, z1] = zoneRange(b.bands.find((x) => x.zone === "village") ? "village" : b.bands[b.bands.length - 1].zone);
    mkFlyer(D.span, D.color, D.color, new THREE.Vector3((r() - 0.5) * 8, D.alt[0] + (D.alt[1] - D.alt[0]) * r(), z0 + (z1 - z0) * 0.3 * r()), 1 + 2 * r(), 0.5 + 0.4 * r(), 9);
  }
  // ---------------------------------------------------------------- sun rays: translucent strips ALONG the world sun direction
  const RY = W.rays;
  const rays = Array.from({ length: RY.count }, (_, i) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Array(18).fill(0), 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(new Array(24).fill(0), 4));
    geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.raycast = () => undefined; m.name = "rays"; m.frustumCulled = false; m.renderOrder = 20;
    g.add(m);
    return { m, off: (i - (RY.count - 1) / 2) * 1.3 + (r() - 0.5) * 0.6, depth: r(), w: RY.width[0] + (RY.width[1] - RY.width[0]) * r(), ph: r() * 6 };
  });

  const update: TaleEnv["update"] = (ts, cam, sun, sunColor, sunK, focus) => {
    for (const f of foam) { const k = Math.sin(2 * Math.PI * (ts / 4.5 + (f.userData.phase as number))); f.position.z = 0.35 * k; f.scale.x = 1; }
    for (const fl of flyers) {
      const a = fl.ph + ts * fl.w * 2 * Math.PI * 0.15;
      fl.o.position.set(fl.c.x + Math.cos(a) * fl.rad, fl.c.y + 0.25 * Math.sin(ts * 1.3 + fl.bob), fl.c.z + Math.sin(a) * fl.rad * 0.6);
      fl.o.rotation.y = -a + (fl.w > 0 ? 0 : Math.PI);
      const fa = 0.55 * Math.sin(ts * fl.flap * 2 * Math.PI * 0.4 + fl.bob);
      fl.wl.rotation.z = fa; fl.wr.rotation.z = -fa;
    }
    // rays: only while the sun stands in front of / beside the lens, strength x how far it faces it
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    const fh = fwd.clone().setY(0).normalize(), sh = sun.clone().setY(0).normalize();
    const face = (fh.dot(sh) - Math.cos(THREE.MathUtils.degToRad(RY.max_off_deg))) / (1 - Math.cos(THREE.MathUtils.degToRad(RY.max_off_deg)));
    const op = RY.opacity * Math.max(0, Math.min(1, face)) * sunK;
    const side = new THREE.Vector3().crossVectors(sun, new THREE.Vector3(0, 1, 0)).normalize();
    const camD = cam.position.distanceTo(focus);
    for (const ry of rays) {
      ry.m.visible = op > 0.005;
      if (!ry.m.visible) continue;
      const P = cam.position.clone().lerp(focus, 0.55 + 0.6 * ry.depth).addScaledVector(side, ry.off * (0.4 + camD / 12));
      P.y = 0.2;
      const A = P.clone().addScaledVector(sun, RY.len), M = P.clone().addScaledVector(sun, RY.len * 0.45);
      const v = cam.position.clone().sub(M).normalize(), wd = new THREE.Vector3().crossVectors(sun, v).normalize();
      const w = ry.w * (0.85 + 0.15 * Math.sin(ts * 0.7 + ry.ph));
      const pts = [A.clone().addScaledVector(wd, -w * 0.7), A.clone().addScaledVector(wd, w * 0.7), M.clone().addScaledVector(wd, -w * 0.5), M.clone().addScaledVector(wd, w * 0.5), P.clone().addScaledVector(wd, -w * 0.3), P.clone().addScaledVector(wd, w * 0.3)];
      const pa = ry.m.geometry.attributes.position as THREE.BufferAttribute, ca = ry.m.geometry.attributes.color as THREE.BufferAttribute;
      pts.forEach((p, k) => pa.setXYZ(k, p.x, p.y, p.z));
      const al = [0, 0, op * (0.7 + 0.3 * Math.sin(ts * 0.5 + ry.ph)), op * (0.7 + 0.3 * Math.sin(ts * 0.5 + ry.ph)), 0, 0];
      al.forEach((a, k) => ca.setXYZW(k, sunColor.r, sunColor.g, sunColor.b, a));
      pa.needsUpdate = true; ca.needsUpdate = true;
    }
  };
  return { group: g, update, fill, biome: b };
}
