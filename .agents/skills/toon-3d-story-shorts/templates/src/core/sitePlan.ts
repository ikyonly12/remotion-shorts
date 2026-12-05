// Site plan generator (L124) — turns "what kind of place is this story in?" into a concrete, UNIQUE street setting.
//
// Before this module the LLM picked one of 5 archetypes + 6 layouts, pasted a seed, and every kampung came out as
// the same corridor with the same two house rows. `planSite` instead rolls, from a story tag (+ optional brief):
//   - a TYPOLOGY (tepi kali, tepi sawah, pesisir, gang padat, pekarangan Jawa, pinggir rel, ...) — never one of the
//     last episodes' typologies (`avoidTypologies`), and a different layout when asked (`avoidLayouts`),
//   - what lines each side of the road (`edgeLeft` / `edgeRight`: houses | sawah | kebun | lapangan | kali | tembok | rel),
//   - the house DNA (grammar weights: floors / roof / wall / facade / extras / size / age) and plot rhythm
//     (setbacks, side gaps, yards, fences) — jittered per story so two episodes of one typology still differ,
//   - a colour palette (hue-jittered), road/ground materials, far-field theme + landmarks, and 3 "only here" signatures.
//
// Pure + deterministic: the same input always yields the same plan, so `scripts/plan_site.mjs` writes it once into
// `src/series/<slug>/site.ts` and `scripts/qa_site_plan.mjs` re-rolls it to detect hand edits. Geometry that the
// surface/keep-out gates replay from `world.ts` text (archetype, seed, lengthM, alleyWidthM, layout, edges, hero side)
// is emitted as plain literals in `plan.street` and MUST be pasted verbatim into `createVillageStreet({...})`.
//
// v2 (floor plan as a parameter): `plan.street` also carries `heroLotZ` (rolled z bucket, never -4), `vista`
// (off-centre north-end house, or open far-field), `staging` (the zone the main action is staged in) and
// `lightPair` (warm vs cool motivated light). All four roll from SEPARATE RNG streams, so every v1 field is
// byte-identical for the same input — `downgradeToV1` strips the v2 fields and recomputes the v1 fingerprint.
import type { StreetLayout, StreetPaletteSpec } from "./architecture";
import {
  EDGE_KINDS,
  EdgeKind,
  GrammarMix,
  ParcelMix,
  TYPOLOGIES,
  TYPOLOGY_IDS,
  Typology,
  Weighted,
  inferTypologies,
  typologyLibraryHash,
  weightedPick,
} from "./typologies";

export interface SitePlanInput {
  /** Unique story/episode tag — the only entropy source (same tag → same plan). */
  tag: string;
  /** Free text (script summary / location words); keywords pick the typology. */
  brief?: string;
  /** Force a typology id (skips inference). */
  typology?: string;
  /** Blend a second (flat) typology's edges/houses/landmarks into the primary. */
  secondary?: string;
  /** Typologies used by the most recent episodes — never chosen (inference falls through to the next best). */
  avoidTypologies?: string[];
  /** Layouts used by the most recent episodes — avoided when the typology offers an alternative. */
  avoidLayouts?: string[];
  /** Hero-lot z values used by recent episodes — the rolled hero z bucket must differ from every one of these. */
  avoidHeroZ?: number[];
  /** Staging zones used by recent episodes — the rolled staging zone must differ from every one of these. */
  avoidStaging?: string[];
  /** Which side the hero lot (warung / key house) sits on; `auto` = seed-derived. Always a `houses` side. */
  heroSide?: "left" | "right" | "auto";
}

export interface SitePlanStreet {
  archetype: string;
  seed: number;
  lengthM: number;
  alleyWidthM: number;
  layout: StreetLayout;
  edgeLeft: EdgeKind;
  edgeRight: EdgeKind;
  /** The side the episode's `reserveHeroLot` MUST use (it is a `houses` side). */
  heroLotSide: "left" | "right";
  /** Only for `layout: "bend"`: the turn direction (always away from an open edge). Paste it as `bendDir: "<left|right>"`. */
  bendDir?: "left" | "right";
  // --- v2 fields (absent on v1 plans; always present on v2 plans) ---
  /** z of the hero lot (metres, relative to street centre) — rolled from a bucket, never the old -4 hardcode. */
  heroLotZ?: number;
  /** What closes the north end of the street: a house off-centre, or open far-field (no house at all). */
  vista?: { x: number; z: number; mode: "house" | "open" };
  /** The patch where the episode's main action is staged. */
  staging?: { zone: "north" | "mid" | "south" | "plaza" | "bend" };
  /** The motivated light pair the episode must build as visible `light_warm_*` / `light_cool_*` objects. */
  lightPair?: { warm: string; cool: string };
}

export interface SitePlan {
  version: 1 | 2;
  /** FNV hash of config/kampung_typologies.json at roll time. */
  library: string;
  input: SitePlanInput;
  seed: number;
  typology: string;
  secondary: string | null;
  summary: string;
  street: SitePlanStreet;
  palette: StreetPaletteSpec;
  grammar: GrammarMix;
  parcel: ParcelMix;
  farField: { theme: string; landmarks: string[] };
  /** 3 "only here" features of this place; world.ts must build/name each as `sig_<id>`. */
  signatures: string[];
  /** Comparable morphology tags (typology, layout, edges, dominant roof/wall/facade) for the novelty gates. */
  morphology: string[];
  fingerprint: string;
}

/** Same hash as `createSeedFromStoryTag` (storyWorldSettings.ts) — kept local so planning never imports THREE. */
export function siteSeed(tag: string): number {
  let hash = 2166136261;
  for (let i = 0; i < tag.length; i++) {
    hash ^= tag.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 100000 + (Math.abs(hash) % 899999);
}

function mulberry32(a: number): () => number {
  let s = a >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fnv(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

const round = (v: number, step: number): number => Math.round(v / step) * step;
const fix = (v: number, d = 1): number => Number(v.toFixed(d));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

// --- colour jitter (sRGB hex ↔ HSL) so one typology palette never repeats byte-for-byte --------------------------
function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslToHex(h: number, s: number, l: number): string {
  const f = (p: number, q: number, t: number): number => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const c = (v: number): string => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
  return `#${c(f(p, q, h + 1 / 3))}${c(f(p, q, h))}${c(f(p, q, h - 1 / 3))}`;
}
function jitterHex(hex: string, rng: () => number, hue = 0.03, lit = 0.035): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex((h + (rng() - 0.5) * 2 * hue + 1) % 1, Math.max(0, Math.min(1, s * (0.9 + rng() * 0.25))), Math.max(0.12, Math.min(0.95, l + (rng() - 0.5) * 2 * lit)));
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Jitter every weight by ×[0.45, 1.55], drop some minor entries, and boost one entry — so the same typology differs per story. */
function jitterWeights(w: Weighted, rng: () => number, boostOne = true): Weighted {
  const keys = Object.keys(w);
  const out: Weighted = {};
  for (const k of keys) out[k] = w[k] * (0.45 + rng() * 1.1);
  if (keys.length > 3) {
    const minor = keys.filter((k) => w[k] <= Math.max(...keys.map((x) => w[x])) * 0.35);
    if (minor.length && rng() < 0.5) delete out[minor[Math.floor(rng() * minor.length)]];
  }
  const ok = Object.keys(out);
  if (boostOne && ok.length) out[ok[Math.floor(rng() * ok.length)]] *= 1.8;
  for (const k of Object.keys(out)) out[k] = fix(out[k], 2);
  return out;
}

function mergeWeights(a: Weighted, b: Weighted, bShare: number): Weighted {
  const out: Weighted = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = (a[k] ?? 0) + (b[k] ?? 0) * bShare;
  return out;
}

function rangeJitter(r: [number, number], rng: () => number, step = 0.1): [number, number] {
  const span = r[1] - r[0];
  const lo = round(r[0] + (rng() - 0.5) * span * 0.3, step);
  const hi = round(r[1] + (rng() - 0.5) * span * 0.3, step);
  return [fix(Math.max(0, Math.min(lo, hi - step)), 2), fix(Math.max(lo + step, hi), 2)];
}

function topKey(w: Weighted): string {
  return Object.entries(w).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "none";
}

// --- SitePlan v2: floor plan as a parameter -----------------------------------------------------------
// Every new roll below uses its OWN mulberry32 stream, seeded from the story tag XOR a per-field salt.
// The main RNG stream (and its roll order) is NEVER touched, so every v1 field stays byte-identical for
// the same input — `downgradeToV1` below can prove it.
const saltInt = (salt: string): number => parseInt(fnv(salt), 16);
const v2rng = (seed: number, salt: string): (() => number) => mulberry32((seed ^ saltInt(salt)) >>> 0);
const slugify = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Hero-lot z buckets, as fractions of half the street length (rounded to 0.5 m). -4 is deliberately absent. */
const HERO_Z_FRACTIONS = [-0.65, -0.4, -0.15, 0.08];
function rollHeroLotZ(lengthM: number, rng: () => number, avoid: number[] = []): number {
  const half = lengthM / 2;
  const buckets = HERO_Z_FRACTIONS.map((f) => {
    let z = round(f * half, 0.5);
    if (Math.abs(z + 4) < 0.01) z = -3.5; // a long street could round a bucket onto the legacy -4 hardcode; never re-emit it
    return fix(z, 1);
  });
  const free = buckets.filter((z) => !avoid.some((a) => Math.abs(a - z) < 0.01));
  if (free.length) return free[Math.floor(rng() * free.length)];
  // Every bucket avoided (cannot happen with one previous episode): take the bucket farthest from the avoided set.
  return buckets.reduce((best, z) => {
    const d = Math.min(...avoid.map((a) => Math.abs(a - z)));
    const bd = Math.min(...avoid.map((a) => Math.abs(a - best)));
    return d > bd ? z : best;
  });
}

/** Vista x buckets — NEVER 0 (the old centred vista house). */
const VISTA_XS = [-8, -6, 6, 8];
/** Far-field themes whose north end may stay open (sawah / kali); every other theme gets a vista house. */
const OPEN_VISTA_THEMES = ["sawah", "sungai"];
function rollVista(lengthM: number, rng: () => number, farFieldTheme: string): { x: number; z: number; mode: "house" | "open" } {
  const x = VISTA_XS[Math.floor(rng() * VISTA_XS.length)];
  const mode: "house" | "open" = OPEN_VISTA_THEMES.includes(farFieldTheme) && rng() < 0.25 ? "open" : "house";
  return { x, z: fix(-(lengthM / 2 + 5), 1), mode };
}

/** Staging-zone options per layout — the main action patch moves with the floor plan. */
const STAGING_BY_LAYOUT: Record<StreetLayout, Array<"north" | "mid" | "south" | "plaza" | "bend">> = {
  bend: ["bend", "north", "mid"],
  plaza: ["plaza", "mid", "north"],
  dead_end: ["north", "mid"],
  t_junction: ["mid", "south"],
  straight: ["north", "mid", "south"],
  variable_width: ["north", "mid", "south"],
};
function rollStagingZone(layout: StreetLayout, rng: () => number, avoid: string[] = []): "north" | "mid" | "south" | "plaza" | "bend" {
  const options = STAGING_BY_LAYOUT[layout];
  const free = options.filter((z) => !avoid.includes(z));
  const pool = free.length ? free : options;
  return pool[Math.floor(rng() * pool.length)];
}

/**
 * Motivated light pairs (warm vs cool) per typology — kampung sources only, never casino.
 * `world.ts` must build both as visible objects named `light_warm_*` / `light_cool_*`.
 */
export const LIGHT_PAIRS: Record<string, Array<{ warm: string; cool: string }>> = {
  kampung_tepi_kali: [
    { warm: "lampu minyak di saung", cool: "kabut pagi di atas kali" },
    { warm: "obor bambu di tepi kali", cool: "cahaya bulan di air kali" },
  ],
  kampung_sawah_pematang: [
    { warm: "lampu minyak di saung", cool: "kabut pagi biru" },
    { warm: "lampu petromak di gubuk", cool: "langit senja ungu" },
  ],
  kampung_pesisir_nelayan: [
    { warm: "lampu perahu", cool: "cahaya bulan di air" },
    { warm: "lampu minyak di dermaga", cool: "kabut laut pagi" },
  ],
  gang_padat_kota: [
    { warm: "lampu warung kuning", cool: "langit senja ungu" },
    { warm: "lampu neon warung", cool: "cahaya bulan di sela atap" },
  ],
  kampung_jawa_pekarangan: [
    { warm: "lampu minyak di pendapa", cool: "kabut pagi biru" },
    { warm: "obor di gapura", cool: "cahaya bulan di halaman" },
  ],
  perumahan_klaster_tua: [
    { warm: "lampu teras kuning", cool: "langit senja ungu" },
    { warm: "lampu jalan oranye", cool: "cahaya bulan di aspal" },
  ],
  desa_lereng_terasering: [
    { warm: "lampu minyak di gubuk lereng", cool: "kabut pagi di lembah" },
    { warm: "obor bambu di pematang", cool: "cahaya bulan di terasering" },
  ],
  kampung_pinggir_rel: [
    { warm: "lampu warung kuning", cool: "langit senja ungu" },
    { warm: "lampu pos ronda", cool: "cahaya bulan di rel" },
  ],
  kampung_sentra_usaha: [
    { warm: "lampu warung kuning", cool: "langit senja ungu" },
    { warm: "lampu bengkel pijar", cool: "kabut pagi biru" },
  ],
  kampung_pesantren_masjid: [
    { warm: "lampu minyak di serambi masjid", cool: "cahaya bulan di kubah" },
    { warm: "lampu gantung mushola", cool: "kabut pagi biru" },
  ],
  kampung_lapangan_voli: [
    { warm: "lampu sorot lapangan", cool: "cahaya bulan di lapangan" },
    { warm: "lampu warung kuning", cool: "langit senja ungu" },
  ],
  kampung_pinggir_hutan_kebun: [
    { warm: "obor bambu di kebun", cool: "kabut pagi di pepohonan" },
    { warm: "lampu minyak di saung", cool: "cahaya bulan di antara pohon" },
  ],
  kampung_pasar_tradisional: [
    { warm: "lampu warung kuning", cool: "kabut pagi biru" },
    { warm: "lampu petromak los pasar", cool: "langit senja ungu" },
  ],
  kampung_betawi_pinggir_kota: [
    { warm: "lampu warung kuning", cool: "langit senja ungu" },
    { warm: "lampu minyak di teras", cool: "cahaya bulan di kali kecil" },
  ],
};
const FALLBACK_LIGHT_PAIR = { warm: "lampu warung kuning", cool: "kabut pagi biru" };
function rollLightPair(typologyId: string, rng: () => number): { warm: string; cool: string } {
  const pairs = LIGHT_PAIRS[typologyId] ?? [FALLBACK_LIGHT_PAIR];
  return pairs[Math.floor(rng() * pairs.length)];
}

/**
 * Strip every v2 field (and v2-only input) from a plan and recompute the v1 fingerprint with the same
 * fingerprint function. A v2 re-roll of a v1 input downgrades to EXACTLY the stored v1 plan — so the
 * audit can never fail `[SITE_PLAN_TAMPERED]` on a legacy episode because of this change.
 */
export function downgradeToV1(plan: SitePlan): SitePlan {
  const streetV1 = { ...plan.street };
  delete streetV1.heroLotZ;
  delete streetV1.vista;
  delete streetV1.staging;
  delete streetV1.lightPair;
  const inputV1 = { ...plan.input };
  delete inputV1.avoidHeroZ;
  delete inputV1.avoidStaging;
  const morphologyV1 = plan.morphology.filter((t) => !/^(hero|vista|staging|light):/.test(t));
  const out: SitePlan = { ...plan, version: 1, input: inputV1, street: streetV1, morphology: morphologyV1, fingerprint: "" };
  out.fingerprint = fnv(JSON.stringify({ ...out, fingerprint: "" }));
  return out;
}


/** Rolls a unique, deterministic SitePlan. Throws `[SITE_PLAN]` for an unknown typology / impossible request. */
export function planSite(input: SitePlanInput): SitePlan {
  const tag = input.tag?.trim();
  if (!tag) throw new Error("[SITE_PLAN] input.tag is required (unique story/episode tag)");
  const seed = siteSeed(tag);
  const rng = mulberry32(seed);
  const avoidT = new Set(input.avoidTypologies ?? []);

  // 1. Typology: explicit → inferred from brief/tag (best non-avoided) → seed pick among non-avoided.
  let primaryId = input.typology ?? "";
  if (primaryId) {
    if (!TYPOLOGIES[primaryId]) throw new Error(`[SITE_PLAN] unknown typology '${primaryId}' (have: ${TYPOLOGY_IDS.join(", ")})`);
    if (avoidT.has(primaryId)) throw new Error(`[SITE_PLAN] typology '${primaryId}' was used by a recent episode (avoid: ${[...avoidT].join(", ")}) — pick another place type`);
  } else {
    const ranked = inferTypologies(`${input.brief ?? ""} ${tag.replace(/[-_]/g, " ")}`).filter((c) => !avoidT.has(c.id));
    if (ranked.length) {
      const top = ranked.filter((c) => c.score >= ranked[0].score - 1);
      primaryId = top[Math.floor(rng() * top.length)].id;
    } else {
      const pool = TYPOLOGY_IDS.filter((id) => !avoidT.has(id));
      if (!pool.length) throw new Error("[SITE_PLAN] every typology is in avoidTypologies");
      primaryId = pool[Math.floor(rng() * pool.length)];
    }
  }
  const primary: Typology = TYPOLOGIES[primaryId];

  // 2. Secondary blend — only between flat typologies (a stilt/slope/narrow structure keeps its own rules).
  let secondaryId: string | null = null;
  if (primary.structure === null) {
    const wanted = input.secondary;
    if (wanted) {
      if (!TYPOLOGIES[wanted]) throw new Error(`[SITE_PLAN] unknown secondary typology '${wanted}'`);
      if (TYPOLOGIES[wanted].structure !== null) throw new Error(`[SITE_PLAN] secondary '${wanted}' has its own terrain structure and cannot be blended`);
      secondaryId = wanted === primaryId ? null : wanted;
    } else if (rng() < 0.35) {
      const pool = TYPOLOGY_IDS.filter((id) => id !== primaryId && TYPOLOGIES[id].structure === null && !avoidT.has(id));
      if (pool.length) secondaryId = pool[Math.floor(rng() * pool.length)];
    }
  }
  const secondary: Typology | null = secondaryId ? TYPOLOGIES[secondaryId] : null;

  // 3. Edges first (one `houses` side is mandatory — the hero lot lives there), then a layout that fits them.
  const edgePool = [...primary.edges, ...(secondary ? secondary.edges.map((e) => ({ ...e, w: e.w * 0.5 })) : [])];
  const edgeWeights: Weighted = {};
  edgePool.forEach((e, i) => (edgeWeights[String(i)] = e.w));
  const edge = edgePool[Number(weightedPick(edgeWeights, rng()))];
  if (!EDGE_KINDS.includes(edge.left) || !EDGE_KINDS.includes(edge.right)) throw new Error(`[SITE_PLAN] bad edge kind in typology ${primaryId}`);
  if (edge.left !== "houses" && edge.right !== "houses") throw new Error(`[SITE_PLAN] typology ${primaryId} has an edge pair with no house side`);
  const openEdge = edge.left !== "houses" || edge.right !== "houses";
  let heroLotSide: "left" | "right";
  if (!openEdge) {
    heroLotSide = input.heroSide && input.heroSide !== "auto" ? input.heroSide : rng() < 0.5 ? "left" : "right";
  } else {
    heroLotSide = edge.left === "houses" ? "left" : "right";
    if (input.heroSide && input.heroSide !== "auto" && input.heroSide !== heroLotSide) {
      throw new Error(`[SITE_PLAN] heroSide '${input.heroSide}' is an edge side (${edge.left}|${edge.right}) — the hero lot must stand on the houses side ('${heroLotSide}')`);
    }
  }

  // 4. Layout (avoid recent layouts when the typology offers another). A plaza pad / cross road would cut through an
  //    open edge, so those layouts are dropped when an edge is present.
  const avoidL = new Set(input.avoidLayouts ?? []);
  const layoutW: Weighted = { ...primary.layouts };
  if (openEdge) for (const k of ["plaza", "t_junction"]) delete layoutW[k];
  if (!Object.keys(layoutW).length) layoutW.straight = 1;
  for (const k of Object.keys(layoutW)) if (avoidL.has(k) && Object.keys(layoutW).some((x) => !avoidL.has(x))) delete layoutW[k];
  const layout = weightedPick(layoutW, rng()) as StreetLayout;
  // A side leg must turn AWAY from an open edge (a road cannot cross a canal / field wall).
  const bendDir: "left" | "right" | undefined =
    layout === "bend" ? (edge.left !== "houses" ? "right" : edge.right !== "houses" ? "left" : rng() < 0.5 ? "left" : "right") : undefined;

  // 5. Dimensions. A narrow structure clamps to the same 3.2 m the builder uses, so plan == mesh.
  let alleyWidthM = fix(round(lerp(primary.width[0], primary.width[1], rng()), 0.1), 1);
  if (primary.structure === "gang_padat_kota") alleyWidthM = Math.min(alleyWidthM, 3.2);
  const lengthM = round(lerp(primary.length[0], primary.length[1], rng()), 2);

  // 6. House DNA + plot rhythm, jittered per story.
  const g1 = primary.grammar;
  const g2 = secondary?.grammar;
  const mix = (a: Weighted, b: Weighted | undefined): Weighted => jitterWeights(b ? mergeWeights(a, b, 0.5) : a, rng);
  const grammar: GrammarMix = {
    floors: mix(g1.floors, g2?.floors),
    roof: mix(g1.roof, g2?.roof),
    wall: mix(g1.wall, g2?.wall),
    facade: mix(g1.facade, g2?.facade),
    extras: mix(g1.extras, g2?.extras),
    width: rangeJitter(g2 ? [lerp(g1.width[0], g2.width[0], 0.3), lerp(g1.width[1], g2.width[1], 0.3)] : g1.width, rng),
    depth: rangeJitter(g1.depth, rng),
    age: rangeJitter(g2 ? [lerp(g1.age[0], g2.age[0], 0.3), lerp(g1.age[1], g2.age[1], 0.3)] : g1.age, rng, 0.05),
    ...(g1.stilt ? { stilt: true } : {}),
  };
  const p1 = primary.parcel;
  const p2 = secondary?.parcel;
  const parcel: ParcelMix = {
    setback: rangeJitter(p1.setback, rng),
    setbackChance: fix(Math.max(0, Math.min(1, p1.setbackChance + (rng() - 0.5) * 0.3)), 2),
    gap: ((): [number, number] => { const g = rangeJitter(p1.gap, rng); return openEdge ? [g[0], Math.min(g[1], Math.max(g[0] + 0.3, 2.4))] : g; })(),
    yards: mix(p1.yards, p2?.yards),
    fences: mix(p1.fences, p2?.fences),
    // one house row only (the other side is an open edge): keep it built-up, not a row of garden gaps
    garden: fix(Math.max(0, p1.garden * (0.6 + rng() * 0.9) * (openEdge ? 0.45 : 1)), 2),
  };

  // 7. Palette (+ road/ground), hue-jittered; kinds are always grammar houses.
  const basePal = primary.palettes[Math.floor(rng() * primary.palettes.length)];
  const palette: StreetPaletteSpec = {
    walls: shuffle(basePal.walls, rng).map((c) => jitterHex(c, rng)),
    accents: shuffle(basePal.accents, rng).map((c) => jitterHex(c, rng, 0.02, 0.03)),
    roofs: shuffle(basePal.roofs, rng).map((c) => jitterHex(c, rng, 0.02, 0.03)),
    kinds: grammar.stilt ? ["house_grammar_stilt"] : ["house_grammar"],
    roadPbr: primary.road.pbr,
    roadCol: jitterHex(primary.road.cols[Math.floor(rng() * primary.road.cols.length)], rng, 0.01, 0.025),
    defaultWidthM: alleyWidthM,
    openGardenChance: parcel.garden,
    groundCol: jitterHex(primary.ground[Math.floor(rng() * primary.ground.length)], rng, 0.02, 0.03),
  };

  // 8. Far field + signatures.
  const landmarkPool = [...new Set([...primary.landmarks, ...(secondary?.landmarks ?? [])])];
  const landmarks = shuffle(landmarkPool, rng).slice(0, 3);
  const sigPool = shuffle(primary.signatures, rng);
  const signatures = [...sigPool.slice(0, secondary ? 2 : 3), ...(secondary ? shuffle(secondary.signatures, rng).slice(0, 1) : [])];

  const archetype = primary.structure ?? `ks_${primaryId}_${seed % 100000}`;
  // v2 floor plan — separate RNG streams per field (the main `rng` above is untouched, so v1 output is identical).
  const heroLotZ = rollHeroLotZ(lengthM, v2rng(seed, "hero-z"), input.avoidHeroZ ?? []);
  const vista = rollVista(lengthM, v2rng(seed, "vista"), primary.farField);
  const staging = { zone: rollStagingZone(layout, v2rng(seed, "staging"), input.avoidStaging ?? []) };
  const lightPair = rollLightPair(primaryId, v2rng(seed, "light"));
  const street: SitePlanStreet = {
    archetype,
    seed,
    lengthM,
    alleyWidthM,
    layout,
    edgeLeft: edge.left,
    edgeRight: edge.right,
    heroLotSide,
    ...(bendDir ? { bendDir } : {}),
    heroLotZ,
    vista,
    staging,
    lightPair,
  };
  const morphology = [
    `typology:${primaryId}`,
    ...(secondaryId ? [`secondary:${secondaryId}`] : []),
    `layout:${layout}`,
    `edges:${edge.left}|${edge.right}`,
    `roof:${topKey(grammar.roof)}`,
    `wall:${topKey(grammar.wall)}`,
    `facade:${topKey(grammar.facade)}`,
    `floors:${topKey(grammar.floors)}`,
    `hero:${heroLotSide}:${heroLotZ}`,
    `vista:${vista.mode === "open" ? "open" : vista.x}`,
    `staging:${staging.zone}`,
    `light:${slugify(lightPair.warm)}`,
    ...signatures.map((s) => `sig:${s}`),
  ];
  const plan: SitePlan = {
    version: 2,
    library: typologyLibraryHash(),
    input: { ...input, tag },
    seed,
    typology: primaryId,
    secondary: secondaryId,
    summary: `${primary.name}${secondary ? ` + ${secondary.name}` : ""} — ${primary.summary}`,
    street,
    palette,
    grammar,
    parcel,
    farField: { theme: primary.farField, landmarks },
    signatures,
    morphology,
    fingerprint: "",
  };
  plan.fingerprint = fnv(JSON.stringify({ ...plan, fingerprint: "" }));
  return plan;
}

/** Morphology similarity (0..1) between two plans/fingerprints' tag lists — same typology 0.3, same layout 0.1, same edges 0.15, same hero lot (side + z-bucket) 0.25, shared signatures up to 0.2, shared house DNA up to 0.25. */
export function siteSimilarity(a: string[], b: string[]): { score: number; reasons: string[] } {
  const has = (arr: string[], pre: string): string | undefined => arr.find((t) => t.startsWith(pre));
  let score = 0;
  const reasons: string[] = [];
  const same = (pre: string, wgt: number, label: string): void => {
    const x = has(a, pre);
    if (x && x === has(b, pre)) {
      score += wgt;
      reasons.push(`${label} ${x.slice(pre.length)} (+${wgt.toFixed(2)})`);
    }
  };
  same("typology:", 0.3, "same typology");
  same("layout:", 0.1, "same layout");
  same("edges:", 0.15, "same edges");
  same("hero:", 0.25, "same hero lot");
  const sa = a.filter((t) => t.startsWith("sig:"));
  const sb = new Set(b.filter((t) => t.startsWith("sig:")));
  const shared = sa.filter((t) => sb.has(t)).length;
  if (shared) {
    const w = Math.min(0.2, (shared / 3) * 0.2);
    score += w;
    reasons.push(`${shared} shared signature(s) (+${w.toFixed(2)})`);
  }
  const dna = ["roof:", "wall:", "facade:", "floors:"].filter((p) => has(a, p) && has(a, p) === has(b, p)).length;
  if (dna) {
    const w = (dna / 4) * 0.25;
    score += w;
    reasons.push(`${dna}/4 same dominant house DNA (+${w.toFixed(2)})`);
  }
  return { score: Math.round(score * 100) / 100, reasons };
}
