// Tale-owned world (papercraft method, MASTER_PLAN "paper world tanpa template").
//
// A tale (src/lab/paperworld/tales/<id>/tale.json) carries its OWN world: a palette derived from its script, the
// pieces it is built from (recipes assembled from the engine's structure primitives) and the biome of each of its
// places. Nothing story-specific lives in config or engine code: registerTaleWorld() lends the tale's data to the
// shared engine docs at load (recipes -> RECIPES.recipes, palette -> PAL.tales.<id>, biomes -> TALE_WORLD.biomes,
// heights -> scale.real_h, stand -> far_only / sky_only), stamped with the owner so another tale can never use it.
//
// Colour refs inside a tale: "tale:<role>" (a role of world.palette) or "print:<motif>". The engine rewrites them to
// "pal:tales.<id>.<role>" so the recipe builder needs no new code path.
import { PAL } from "./paperStylePack";
import { RECIPES, type Recipe } from "./paperRecipe";
import { TALE_WORLD, type TaleBiome } from "./paperTaleWorld";

export type TalePalette = Record<string, string>;
export type TaleOwnWorld = { palette: TalePalette; pieces: Record<string, Recipe>; biomes?: Record<string, TaleBiome> };
type WithWorld = { id: string; world?: TaleOwnWorld };

/** the palette roles every tale must derive from its script (papercraft palettes.md: ground muted, lead saturated,
 *  accent opposite the lead, ink darkest, haze lightest) */
export const TALE_PALETTE_ROLES = ["ground", "ground_dark", "lead", "lead_dark", "accent", "ink", "shadow", "haze", "sky"] as const;

const done = new WeakSet<object>();
const owner = new Map<string, string>();

function resolveRefs<T>(v: T, pal: TalePalette, where: string): T {
  if (typeof v === "string" && v.startsWith("tale:")) {
    const hex = pal[v.slice(5)];
    if (!hex) throw new Error(`[TALE_PALETTE_MISSING] ${where}: "${v}" is not a role of world.palette`);
    return hex as unknown as T;
  }
  if (Array.isArray(v)) return v.map((x, i) => resolveRefs(x, pal, `${where}[${i}]`)) as unknown as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveRefs(x, pal, `${where}.${k}`)])) as T;
  return v;
}

/** Lend one tale's world to the engine docs. Idempotent per tale object; throws on an id another tale owns. */
export function registerTaleWorld(t: WithWorld): void {
  if (!t || done.has(t) || !t.world) return;
  const w = t.world, id = t.id;
  const tales = ((PAL as unknown as Record<string, unknown>).tales ??= {}) as Record<string, TalePalette>;
  tales[id] = { ...w.palette };
  const claim = (key: string, what: string) => {
    const o = owner.get(`${what}:${key}`);
    if (o && o !== id) throw new Error(`[TALE_PIECE_ID_CLASH] ${what} "${key}" of tale ${id} is already tale ${o}'s — FIX: name it for this tale`);
    if (!o && what === "piece" && RECIPES.recipes[key] && !RECIPES.recipes[key]._owner) throw new Error(`[TALE_PIECE_ID_CLASH] piece "${key}" of tale ${id} has a library recipe's id — FIX: name it for this tale`);
    if (!o && what === "biome" && TALE_WORLD.biomes[key]) throw new Error(`[TALE_PIECE_ID_CLASH] biome "${key}" of tale ${id} has a config biome's id — FIX: name it for this tale`);
    owner.set(`${what}:${key}`, id);
  };
  for (const [pid, r] of Object.entries(w.pieces ?? {})) {
    claim(pid, "piece");
    const mats = Object.fromEntries(Object.entries(r.mats ?? {}).map(([role, ref]) => [role, typeof ref === "string" && ref.startsWith("tale:") ? `pal:tales.${id}.${ref.slice(5)}` : ref]));
    RECIPES.recipes[pid] = { ...r, mats, _owner: id };
    if (r.real_h) TALE_WORLD.scale.real_h[pid] = r.real_h;
    if (r.stand === "far" && !TALE_WORLD.scale.far_only.includes(pid)) TALE_WORLD.scale.far_only.push(pid);
    if (r.stand === "sky" && !TALE_WORLD.scale.sky_only.includes(pid)) TALE_WORLD.scale.sky_only.push(pid);
  }
  for (const [bid, b] of Object.entries(w.biomes ?? {})) {
    claim(bid, "biome");
    TALE_WORLD.biomes[bid] = { ...resolveRefs(b, w.palette, `biome ${bid}`), _owner: id } as TaleBiome;
  }
  done.add(t);
}

/** who owns a recipe / biome id ("" = the shared library) */
export const pieceOwner = (rid: string): string => RECIPES.recipes[rid]?._owner ?? "";
export const biomeOwner = (bid: string): string => (TALE_WORLD.biomes[bid] as { _owner?: string } | undefined)?._owner ?? "";
/** library kinds a tale may still borrow: weather and effects are physics, not a story's look */
export const TALE_BORROWABLE_KINDS = ["fx", "sky"];
