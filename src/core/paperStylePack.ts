// Paper-world STYLE PACK loader (MASTER_PLAN §3 / phase 2): the engine is generic, the style is DATA.
// A pack = config/paper_style_<id>.json (palette by meaning, cast sheets, travel camera + sound numbers). Engine
// modules read colours from PAL.<group>.<key> and numbers from STYLE.<section>; they hold no colour literal
// ([PAPER_HARDCODED_LITERAL], scripts/qa_paper_lint.mjs). validateStylePack is the [PAPER_STYLE_SCHEMA] gate: it runs
// at module load (a broken pack fails the build, never renders wrong) and in qa_paper_lint.mjs.
// Packs are static JSON imports (Remotion bundles them; no fs, no network), registered in STYLE_PACKS.
import nusantaraJson from "../../config/paper_style_nusantara.json";

type Hex = string;
type Pal<T> = { [K in keyof T]: T[K] extends string ? Hex : T[K] extends string[] ? Hex[] : Pal<T[K]> };
type Raw = typeof nusantaraJson;
export type StylePack = {
  style_id: string;
  version: number;
  palette: Pal<Raw["palette"]>;
  cast: Raw["cast"];
  travel: Omit<Raw["travel"], "_doc" | "subject_band"> & { subject_band: [number, number] };
  travel_sound: Raw["travel_sound"];
};
export type StyleIssue = { code: "PAPER_STYLE_SCHEMA"; path: string; msg: string };

const HEX = /^#[0-9a-f]{6}$/i;
const REQUIRED = { palette: ["paper", "ink", "lights", "atmos", "map", "landmarks", "travel", "nusantara"], cast: ["kirana", "kancil"], sections: ["style_id", "version", "palette", "cast", "travel", "travel_sound"] };

/** [PAPER_STYLE_SCHEMA]: every palette leaf '#rrggbb' or a non-empty array of them; required groups; the reference
 * pack's keys all present (a new pack may add keys, never drop one the engine reads); travel numbers finite. */
export function validateStylePack(doc: unknown, reference: unknown = nusantaraJson): StyleIssue[] {
  const out: StyleIssue[] = [];
  const bad = (path: string, msg: string) => out.push({ code: "PAPER_STYLE_SCHEMA", path, msg });
  const d = doc as Record<string, unknown>;
  if (!d || typeof d !== "object") { bad("", "pack is not an object"); return out; }
  for (const k of REQUIRED.sections) if (!(k in d)) bad(k, "missing section");
  const pal = d.palette as Record<string, unknown> | undefined;
  for (const g of REQUIRED.palette) if (!pal || !(g in pal)) bad(`palette.${g}`, "missing palette group");
  const cast = d.cast as Record<string, unknown> | undefined;
  for (const c of REQUIRED.cast) if (!cast || !(c in cast)) bad(`cast.${c}`, "missing cast sheet");
  const leaf = (v: unknown, path: string): void => {
    if (path.endsWith("._doc") || path === "_doc") return;
    if (typeof v === "string") { if (!HEX.test(v)) bad(path, `"${v}" is not #rrggbb`); return; }
    if (Array.isArray(v)) { if (!v.length) bad(path, "empty colour list"); v.forEach((x, i) => leaf(x, `${path}[${i}]`)); return; }
    if (v && typeof v === "object") { for (const [k, x] of Object.entries(v)) leaf(x, `${path}.${k}`); return; }
    bad(path, `palette leaf must be a colour, got ${typeof v}`);
  };
  if (pal) leaf(pal, "palette");
  const castHex = (v: unknown, path: string): void => {
    if (typeof v === "string" && v.startsWith("#") && !HEX.test(v)) bad(path, `"${v}" is not #rrggbb`);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) castHex(x, `${path}.${k}`);
  };
  if (cast) castHex(cast, "cast");
  // the reference pack's key set is the engine's contract
  const keys = (v: unknown, p: string, acc: Set<string>) => {
    if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) { if (k !== "_doc") { acc.add(`${p}.${k}`); keys(x, `${p}.${k}`, acc); } }
    return acc;
  };
  const ref = reference as Record<string, unknown>;
  for (const sec of ["palette", "cast", "travel", "travel_sound"]) {
    const have = keys(d[sec], sec, new Set());
    for (const k of keys(ref[sec], sec, new Set())) if (!have.has(k)) bad(k, "key the engine reads is missing");
  }
  for (const sec of ["travel", "travel_sound"]) {
    for (const [k, v] of Object.entries((d[sec] as Record<string, unknown>) ?? {})) {
      if (k === "_doc") continue;
      const nums = Array.isArray(v) ? v : [v];
      if (!nums.every((x) => typeof x === "number" && Number.isFinite(x))) bad(`${sec}.${k}`, "must be a finite number (or number list)");
    }
  }
  const sb = (d.travel as Record<string, unknown> | undefined)?.subject_band;
  if (!Array.isArray(sb) || sb.length !== 2 || sb[0] >= sb[1]) bad("travel.subject_band", "must be [lo, hi] with lo < hi");
  return out;
}

const strip = <T,>(o: T): T => {
  if (Array.isArray(o)) return o.map(strip) as T;
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).filter(([k]) => k !== "_doc").map(([k, v]) => [k, strip(v)])) as T;
  return o;
};

/** Registered packs (static imports so Remotion bundles them). Add a pack: import its JSON and list it here. */
export const STYLE_PACKS: Record<string, unknown> = { nusantara: nusantaraJson };

export function loadStylePack(id = "nusantara"): StylePack {
  const doc = STYLE_PACKS[id];
  if (!doc) throw new Error(`[PAPER_STYLE_SCHEMA] unknown style pack "${id}" (registered: ${Object.keys(STYLE_PACKS).join(", ")})`);
  const issues = validateStylePack(doc);
  if (issues.length) throw new Error(`[PAPER_STYLE_SCHEMA] pack "${id}": ${issues.map((i) => `${i.path}: ${i.msg}`).join("; ")}`);
  return strip(doc) as StylePack;
}

/** The active pack (one style today; scenes pick by id once a second pack exists). */
export const STYLE: StylePack = loadStylePack();
export const PAL = STYLE.palette;
