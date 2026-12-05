// Kampung typology library (L124) — typed view over config/kampung_typologies.json.
//
// Why this exists: every episode used to start from the same two ingredients — a straight-ish street with a
// house row on each side, and 8 fixed `BuildingKind`s — so every "new" kampung was the same kampung in a new
// colour. A TYPOLOGY is a place type (tepi kali, tepi sawah, pesisir, gang padat, pekarangan Jawa, pinggir rel...)
// that owns its street shape, what lines each side of the road (edges), its house DNA (grammar weights), its plot
// rhythm (setbacks, yards, fences), colours, far-field and "only-here" signature features.
// `src/core/sitePlan.ts` rolls one concrete SitePlan from a typology + the story tag; nothing here is a finished world.
import typJson from "../../config/kampung_typologies.json";

/** What lines one side of the street. `houses` = the normal house row; the rest are built by `frontage.ts`. */
export type EdgeKind = "houses" | "sawah" | "kebun" | "lapangan" | "kali" | "tembok" | "rel";
export const EDGE_KINDS: EdgeKind[] = ["houses", "sawah", "kebun", "lapangan", "kali", "tembok", "rel"];

export type Weighted = Record<string, number>;

export interface GrammarMix {
  floors: Weighted;
  roof: Weighted;
  wall: Weighted;
  facade: Weighted;
  extras: Weighted;
  width: [number, number];
  depth: [number, number];
  age: [number, number];
  /** Houses stand on stilts (pesisir deck). */
  stilt?: boolean;
}

export interface ParcelMix {
  /** Extra setback range (m) behind the default wall line. */
  setback: [number, number];
  /** Probability a house is set back at all. */
  setbackChance: number;
  /** Side gap range (m) between neighbouring houses. */
  gap: [number, number];
  yards: Weighted;
  fences: Weighted;
  /** Chance of an open garden gap between houses (maps to palette.openGardenChance). */
  garden: number;
}

export interface Typology {
  name: string;
  summary: string;
  keywords: string[];
  /** Built-in archetype whose terrain rules apply (stilt deck / slope / narrow), or null for a flat bespoke setting. */
  structure: string | null;
  farField: string;
  landmarks: string[];
  layouts: Weighted;
  width: [number, number];
  length: [number, number];
  edges: Array<{ left: EdgeKind; right: EdgeKind; w: number }>;
  grammar: GrammarMix;
  parcel: ParcelMix;
  palettes: Array<{ walls: string[]; accents: string[]; roofs: string[] }>;
  road: { pbr: string; cols: string[] };
  ground: string[];
  signatures: string[];
}

export const TYPOLOGIES: Record<string, Typology> = (typJson as unknown as { typologies: Record<string, Typology> }).typologies;
export const TYPOLOGY_IDS: string[] = Object.keys(TYPOLOGIES);

/** FNV-1a over the library JSON — a SitePlan records it so a changed library is noticed (not silently re-rolled). */
export function typologyLibraryHash(): string {
  const s = JSON.stringify(typJson);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Keyword scoring of free text (story brief / tag) against every typology. Highest first; zero-score entries dropped. */
export function inferTypologies(text: string): Array<{ id: string; score: number }> {
  const t = ` ${text.toLowerCase()} `;
  const out: Array<{ id: string; score: number }> = [];
  for (const id of TYPOLOGY_IDS) {
    let score = 0;
    for (const kw of TYPOLOGIES[id].keywords) if (t.includes(kw.toLowerCase())) score += kw.length >= 5 ? 2 : 1;
    if (score > 0) out.push({ id, score });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Deterministic weighted pick: `r` in [0,1). Entries with weight <= 0 are never chosen. */
export function weightedPick(w: Weighted, r: number): string {
  const entries = Object.entries(w).filter(([, v]) => v > 0);
  if (!entries.length) throw new Error("[SITE_PLAN] weightedPick on an empty weight table");
  const total = entries.reduce((s, [, v]) => s + v, 0);
  let acc = 0;
  const target = r * total;
  for (const [k, v] of entries) {
    acc += v;
    if (target < acc) return k;
  }
  return entries[entries.length - 1][0];
}
