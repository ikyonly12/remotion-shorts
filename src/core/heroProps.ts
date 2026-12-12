// Hero-prop definition registry (Stage 5, S10b — audit M10/J9).
//
// Audit J9 (ep09): the jamu glass changed shape and colour from shot to
// shot — yellow with black dots, then a cream cylinder like a candle, then
// a floating glass, then a white card. Each shot built its own version of
// "the glass" from a different builder, so nothing in the repo could say
// they disagreed. The rule is: ONE prop = ONE definition.
//
// An episode defines each hero prop ONCE, in `world.ts`, with
// `defineHeroProp(id, spec)` — kind, shape, colour, real-world size —
// and every shot's rig reads that definition (or is built from the same
// builder call the definition describes). A second definition of the same
// id with a different shape / colour / size THROWS `[PROP_CONFLICT]` at
// build time, and the preflight gate (`qa_scale.mjs`) reports the same
// conflict statically from the `world.ts` text, without building
// anything. Same id + IDENTICAL spec is a no-op (re-imports are safe).
//
// The registry is module-level and per-process: a headless gate run and a
// cloud render each start from an empty registry. `resetHeroProps()` exists
// for tests only — episode code must never call it (it would hide a
// conflict).
export interface HeroPropSpec {
  /** What the prop is (`phone`, `glass`, `bottle`, `motorbike`, ...). */
  kind: string;
  /** Silhouette family (`slab_phone`, `tumbler`, `goblet`, `flask`, ...). Two rigs with different shapes are different props. */
  shape: string;
  /** Canonical colour, hex (`#232830`). */
  colorHex: string;
  /** Real-world height in metres (the PROP's own size — a phone is 0.15 m, even when its macro rig is built oversized for the camera; see `macroProps` / S10a). */
  heightM: number;
  /** Real-world width in metres (optional). */
  widthM?: number;
  /** Held prop drawn 2D welded to the wrist (toon.ts HeldProp, v3.3
   *  HANDHELD_2D_ONLY): there is deliberately NO 3D group in the world,
   *  so geometry gates report it held2d instead of unlocated. */
  held2d?: boolean;
}

const REGISTRY = new Map<string, HeroPropSpec>();

export function defineHeroProp(id: string, spec: HeroPropSpec): HeroPropSpec {
  const prev = REGISTRY.get(id);
  if (prev) {
    const diffs: string[] = [];
    if (prev.kind !== spec.kind) diffs.push(`kind '${prev.kind}' vs '${spec.kind}'`);
    if (prev.shape !== spec.shape) diffs.push(`shape '${prev.shape}' vs '${spec.shape}'`);
    if (prev.colorHex.toLowerCase() !== spec.colorHex.toLowerCase()) diffs.push(`colorHex '${prev.colorHex}' vs '${spec.colorHex}'`);
    if (Math.abs(prev.heightM - spec.heightM) > 0.001) diffs.push(`heightM ${prev.heightM} vs ${spec.heightM}`);
    if ((prev.widthM ?? -1) !== (spec.widthM ?? -1)) diffs.push(`widthM ${prev.widthM ?? "unset"} vs ${spec.widthM ?? "unset"}`);
    if (diffs.length) {
      throw new Error(
        `[PROP_CONFLICT] Hero prop '${id}' is defined TWICE with different specs (${diffs.join("; ")}) — one prop = one definition (audit J9: the jamu glass changed shape/colour every shot). Keep the first definition and rebuild every shot's rig from it; do not invent a second version of the same prop.`,
      );
    }
    return prev;
  }
  REGISTRY.set(id, { ...spec });
  return spec;
}

export function getHeroProp(id: string): HeroPropSpec | undefined {
  return REGISTRY.get(id);
}

export function listHeroProps(): Array<{ id: string; spec: HeroPropSpec }> {
  return [...REGISTRY.entries()].map(([id, spec]) => ({ id, spec }));
}

/** Test-only reset (never call from episode code — it would hide a conflict). */
export function resetHeroProps(): void {
  REGISTRY.clear();
}
