#!/usr/bin/env node
/**
 * Archetype Structure Gate (Stage 5, S9a/S9b — L097/L098).
 *
 * An archetype is a STRUCTURE, not a palette (audit M9): ep09's
 * `kampung_pesisir_panggung` changed the road texture and nothing else —
 * a "pesisir" with no sea, a plank deck under heavy brick houses (J6).
 * This gate enforces the structure table (`ARCHETYPE_STRUCTURES` in
 * `src/core/architecture.ts`) three ways:
 *
 *   1. `[ARCHETYPE_HOUSE_MISMATCH]` — the street's resolved palette
 *      (built-in, or a bespoke `customPalette` parsed from the call)
 *      lists a house kind the archetype's structure cannot carry (a
 *      heavy ground house on a stilt deck, a bungalow row in a narrow
 *      ruko alley). Checked statically, from the `world.ts` text.
 *   2. `[ARCHETYPE_COASTAL_NO_SEA]` — a `coastal_bay` horizon with no
 *      sea anywhere in the world: no pesisir street (which builds its
 *      sea by construction), no `createWaterFeature` / `createSurfaceWater`
 *      sea, no sea zone declared in the breakdown. A "pesisir" without
 *      a sea fails; a sea without a coastal horizon is fine (a river
 *      episode may show the sea from afar — the rule is one-directional).
 *   3. Headless build (`[ARCHETYPE_STRUCTURE_MISSING]` /
 *      `[ARCHETYPE_LOT_OVERLAP]`) — every replayable street is BUILT in
 *      node with fake assets (same pattern as `qa_s4_scatter.test.mjs`)
 *      and its `group.userData.archetypeStructure` is asserted: a
 *      stilt-deck street must carry a sea zone id + a pier zone id + two
 *      boats; a slope street must carry ≥3 terrace zones with its uphill
 *      houses raised; a narrow street must clamp to ≤3.2 m. The same
 *      build proves NO street-built house overlaps the hero lot (the
 *      Stage 5 titipan: the old 2.6 m lot trigger let a house span
 *      1.62 m into the lot) — a house whose z-span crosses the lot span
 *      on the lot's side FAILS.
 *
 * Data sources (same replay as the world audit — no duplicated math):
 * streets + zones come from `parseStreets` / `replayStreets` in
 * `qa_world_audit.mjs` (the real `computeStreetSurfaceZones`); horizons
 * and macro builders are parsed from the `world.ts` text; the headless
 * build uses the real `createVillageStreet`.
 *
 * KNOWN LIMITS (honest): a `customPalette` written as a non-literal
 * (imported const, spread) cannot be parsed statically — the gate warns
 * `[ARCHETYPE_CUSTOM_PALETTE_UNPARSEABLE]` and the BUILDER's runtime
 * throw (`[ARCHETYPE_STRUCTURE]`) is the backstop for those. Streets
 * whose geometry cannot be replayed (`parseStreets` unreplayable) fail
 * here the same way they fail the world audit.
 *
 * Usage:
 *   node scripts/qa_archetype.mjs <breakdown.ts> <world.ts>
 *   node scripts/qa_archetype.mjs --self-test
 * Exit 0 = clean; exit 1 = hard violations. `auditArchetype` is exported
 * for tests (pure: breakdown object + world.ts text, no files).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fileURLToPath } from "node:url";
import { loadTsModule, parseStreets, replayStreets } from "./qa_world_audit.mjs";

/** Bracket/brace-matched slice starting at the first opener at/after `from` (same trick as `qa_transitions.mjs`). */
function matchedSlice(txt, from, open, close) {
  const start = txt.indexOf(open, from);
  if (start === -1) return null;
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = start; i < txt.length; i++) {
    const ch = txt[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return txt.slice(start, i + 1);
    }
  }
  return null;
}

/** Raw `createVillageStreet({...})` call blocks in world.ts text. */
function parseStreetCallBlocks(worldTxt) {
  const blocks = [];
  const callRe = /createVillageStreet\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("{", m.index);
    if (openIdx < 0) continue;
    const block = matchedSlice(worldTxt, openIdx, "{", "}");
    if (block) blocks.push(block);
  }
  return blocks;
}

/** `kinds: [...]` inside a `customPalette: {...}` literal, or null when the call has none / it is not a literal. */
function parseCustomPaletteKinds(block) {
  const cpIdx = block.indexOf("customPalette:");
  if (cpIdx < 0) return null;
  const obj = matchedSlice(block, block.indexOf("{", cpIdx), "{", "}");
  if (!obj) return "unparseable";
  const km = obj.match(/kinds:\s*\[([^\]]*)\]/);
  if (!km) return null;
  const kinds = [...km[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  return kinds.length ? kinds : "unparseable";
}

/** `biome: "..."` values of every `createHorizonEnvironment({...})` call. */
function parseHorizonBiomes(worldTxt) {
  const biomes = [];
  const callRe = /createHorizonEnvironment\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("{", m.index);
    if (openIdx < 0) continue;
    const block = matchedSlice(worldTxt, openIdx, "{", "}");
    if (!block) continue;
    const bm = block.match(/biome:\s*"([^"]+)"/);
    if (bm) biomes.push(bm[1]);
  }
  return biomes;
}

const FAKE_GLB = () => new THREE.Group();
const FAKE_ASSETS = {
  pbr: {},
  glbs: {
    anthurium_botany_01: FAKE_GLB(),
    fern_02: FAKE_GLB(),
    exterior_aircon_unit: FAKE_GLB(),
    utility_box_01: FAKE_GLB(),
    metal_trash_can: FAKE_GLB(),
    woodenchair_01: FAKE_GLB(),
    water_manhole_cover: FAKE_GLB(),
  },
};

/**
 * Headless street build + structure assertions. Returns violations for
 * this one street (empty = the builder constructed what the table
 * promises, and no house overlaps the hero lot).
 */
function checkBuiltStreet(street, arch) {
  const violations = [];
  let built;
  try {
    built = arch.createVillageStreet({
      key: street.key,
      archetype: street.archetype,
      assets: FAKE_ASSETS,
      seed: street.seed,
      lengthM: street.lengthM,
      alleyWidthM: street.alleyWidthM ?? undefined,
      withDrainGutter: street.withDrainGutter,
      reserveHeroLot: street.reserveHeroLot ?? undefined,
      layout: street.layout,
      bendDir: street.bendDir,
      bendAt: street.bendAt,
      bendLegM: street.bendLegM,
      widthProfile: street.widthProfile,
      plazaAt: street.plazaAt,
      plazaLenM: street.plazaLenM,
      plazaExtraM: street.plazaExtraM,
      edgeLeft: street.edgeLeft,
      edgeRight: street.edgeRight,
    });
  } catch (err) {
    // The builder's own rejection (e.g. [ARCHETYPE_STRUCTURE] for a bad
    // bespoke palette) is a gate violation, not a crash.
    violations.push(`[ARCHETYPE_BUILD_REJECTED] Street '${street.key}' (${street.archetype}): ${err.message}`);
    return violations;
  }
  const st = built.structure;
  const struct = arch.resolveArchetypeStructure(street.archetype);
  if (st.terrain !== struct.terrain) {
    violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (${street.archetype}): built terrain '${st.terrain}' ≠ table terrain '${struct.terrain}'.`);
  }
  if (struct.terrain === "stilt_deck") {
    if (!st.seaZoneId) violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (pesisir): no sea zone built — a "pesisir" without a sea is the audit-M9 contradiction.`);
    if (!st.pierZoneId) violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (pesisir): no pier built.`);
    const boats = [];
    built.group.traverse((o) => { if (o.name && o.name.includes("_boat")) boats.push(o.name); });
    if (boats.length < 2) violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (pesisir): expected 2 boats, found ${boats.length} (${boats.join(", ") || "none"}).`);
    const seaZone = built.surfaces.find((z) => z.id === st.seaZoneId);
    if (seaZone && seaZone.kind !== "water") violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}': sea zone '${st.seaZoneId}' is kind '${seaZone.kind}', not water.`);
  }
  if (struct.terrain === "slope") {
    if (st.terraceLevels < 3) violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (lereng): expected ≥3 terrace zones, built ${st.terraceLevels}.`);
    let raised = 0;
    built.group.traverse((o) => { if (o.userData && typeof o.userData.buildingWidth === "number" && o.position.y > 0) raised++; });
    if (raised === 0) violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (lereng): no uphill house raised onto a terrace — the slope changed nothing.`);
  }
  if (struct.terrain === "narrow" && st.alleyWidthM > 3.2) {
    violations.push(`[ARCHETYPE_STRUCTURE_MISSING] Street '${street.key}' (gang kota): alley width ${st.alleyWidthM} m — a "gang" wider than 3.2 m is not a gang.`);
  }
  // Titipan regression gate: no street-built house may overlap the hero
  // lot. Houses are the group children carrying `buildingWidth`; on the
  // entry Z leg their width runs along Z.
  for (const lot of built.zoning.heroLots) {
    if (lot.side === "t_junction") continue;
    const lotZ0 = lot.pos[2] - lot.widthM / 2;
    const lotZ1 = lot.pos[2] + lot.widthM / 2;
    const lotSideSign = lot.side === "right" ? 1 : -1;
    built.group.traverse((o) => {
      if (!o.userData || typeof o.userData.buildingWidth !== "number") return;
      if (Math.sign(o.position.x) !== lotSideSign) return;
      const bw = o.userData.buildingWidth;
      const hZ0 = o.position.z - bw / 2;
      const hZ1 = o.position.z + bw / 2;
      const overlap = Math.min(hZ1, lotZ1) - Math.max(hZ0, lotZ0);
      if (overlap > 0) {
        violations.push(
          `[ARCHETYPE_LOT_OVERLAP] Street '${street.key}': house at x=${o.position.x.toFixed(2)}, z=[${hZ0.toFixed(2)}, ${hZ1.toFixed(2)}] (width ${bw.toFixed(2)} m) overlaps hero lot '${lot.id}' z=[${lotZ0.toFixed(2)}, ${lotZ1.toFixed(2)}] by ${overlap.toFixed(2)} m — the lot reservation must clear the widest house (MAX_HOUSE_WIDTH_M).`,
        );
      }
    });
  }
  return violations;
}

export function auditArchetype(breakdown, worldTxt, mods = {}) {
  const arch = mods.arch ?? loadTsModule("src/core/architecture.ts");
  const violations = [];
  const warnings = [];
  const parsed = parseStreets(worldTxt);
  for (const reason of parsed.unreplayable) {
    violations.push(`[ARCHETYPE_UNREPLAYABLE] ${reason}`);
  }
  const streets = parsed.streets;
  const blocks = parseStreetCallBlocks(worldTxt);
  const replayed = replayStreets(streets, arch);

  // (1) House-kind consistency per street (static, from the call text).
  streets.forEach((st, idx) => {
    // Blocks are in call order like streets — unless a street was
    // unreplayable (skipped above), in which case match by key.
    let block = blocks[idx] ?? "";
    if (blocks.length !== streets.length) {
      block = blocks.find((b) => b.includes(`key: "${st.key}"`)) ?? "";
    }
    const customKinds = parseCustomPaletteKinds(block);
    let kinds;
    if (customKinds === "unparseable") {
      warnings.push(`[ARCHETYPE_CUSTOM_PALETTE_UNPARSEABLE] Street '${st.key}' (${st.archetype}): customPalette is not a literal — the gate cannot check its kinds statically; the builder's runtime [ARCHETYPE_STRUCTURE] throw is the backstop.`);
      kinds = arch.resolveStreetPalette(st.archetype).kinds;
    } else if (Array.isArray(customKinds)) {
      kinds = customKinds;
    } else {
      kinds = arch.resolveStreetPalette(st.archetype).kinds;
    }
    for (const bad of arch.archetypeHouseMismatches(st.archetype, kinds)) {
      violations.push(
        `[ARCHETYPE_HOUSE_MISMATCH] Street '${st.key}' (archetype '${st.archetype}', ${arch.resolveArchetypeStructure(st.archetype).terrain}): house kind '${bad}' cannot stand in this structure — allowed: ${arch.resolveArchetypeStructure(st.archetype).houseKinds.join(", ")}. A heavy ground house on a stilt deck (audit J6) is a contradiction, not a variation.`,
      );
    }
  });

  // (2) coastal_bay horizon must have a sea somewhere.
  const biomes = parseHorizonBiomes(worldTxt);
  if (biomes.includes("coastal_bay")) {
    const hasSeaStreet = streets.some((st) => arch.resolveArchetypeStructure(st.archetype).requiresWater === "sea");
    const hasSeaFeature =
      /createWaterFeature\s*\([^)]*sea/i.test(worldTxt) ||
      /createWaterFeature\s*\([^)]*laut/i.test(worldTxt) ||
      /createSurfaceWater\s*\(/.test(worldTxt) ||
      replayed.some((s) => s.zones.some((z) => z.kind === "water" && /sea|laut/i.test(z.id)));
    const breakdownSea = (breakdown?.locations ?? []).some((l) =>
      (l.surfaces ?? []).some((s) => s.kind === "water" && /sea|laut|pesisir/i.test(s.id)),
    );
    if (!hasSeaStreet && !hasSeaFeature && !breakdownSea) {
      violations.push(
        `[ARCHETYPE_COASTAL_NO_SEA] World uses a 'coastal_bay' horizon but builds NO sea: no pesisir street (which builds its sea by construction), no createWaterFeature/createSurfaceWater sea, no sea zone in the breakdown. Biome 'coastal_bay' only changes the ground colour (horizon.ts) — a "pesisir" without a sea is the audit-M9 fake. Add a kampung_pesisir_panggung street or a real sea water feature.`,
      );
    }
  }

  // (3) Headless build: the builder must construct what the table promises.
  for (const st of streets) {
    violations.push(...checkBuiltStreet(st, arch));
  }

  return { violations, warnings, streets: streets.length };
}

function selfTest() {
  console.log("[ARCHETYPE SELF-TEST] Exercising real src/core/architecture.ts …");
  const arch = loadTsModule("src/core/architecture.ts");
  const fakeBd = { locations: [] };

  // (1) Positive: a pesisir street builds sea + pier + 2 boats, stilt houses only.
  const coast = auditArchetype(fakeBd, `
    import { createVillageStreet } from "../../core/architecture";
    const street = createVillageStreet({ key: "t_coast", archetype: "kampung_pesisir_panggung", assets, seed: 20261209, lengthM: 40, reserveHeroLot: { side: "right", z: -4.0, width: 6.0 } });
    const hz = createHorizonEnvironment({ key: "t_hz", biome: "coastal_bay", assets });
  `);
  assert.equal(coast.violations.length, 0, `pesisir street + coastal horizon must pass, got: ${coast.violations.join(" | ")}`);

  // (2) Negative: a heavy brick house on a stilt deck is REJECTED (static kinds check).
  const brickOnDeck = auditArchetype(fakeBd, `
    const street = createVillageStreet({ key: "t_bad", archetype: "kampung_pesisir_panggung", assets, seed: 20261209, lengthM: 40, customPalette: { walls: ["#e8e0d2"], accents: ["#3c5c75"], roofs: ["#a85a3e"], kinds: ["house_1f_classic", "house_stilt_wood"], roadPbr: "brown_planks_05", roadCol: "#a88f70", defaultWidthM: 3.7, openGardenChance: 0.1 } });
  `);
  assert.ok(brickOnDeck.violations.some((v) => v.includes("[ARCHETYPE_HOUSE_MISMATCH]") && v.includes("house_1f_classic")), `brick house on deck must fail [ARCHETYPE_HOUSE_MISMATCH], got: ${brickOnDeck.violations.join(" | ")}`);
  // The builder itself must throw on the same bad palette (runtime backstop).
  assert.throws(
    () =>
      arch.createVillageStreet({
        key: "t_bad",
        archetype: "kampung_pesisir_panggung",
        assets: FAKE_ASSETS,
        seed: 20261209,
        lengthM: 40,
        customPalette: {
          walls: ["#e8e0d2"],
          accents: ["#3c5c75"],
          roofs: ["#a85a3e"],
          kinds: ["house_1f_classic", "house_stilt_wood"],
          roadPbr: "brown_planks_05",
          roadCol: "#a88f70",
          defaultWidthM: 3.7,
          openGardenChance: 0.1,
        },
      }),
    /\[ARCHETYPE_STRUCTURE\]/,
    "createVillageStreet must throw [ARCHETYPE_STRUCTURE] for a brick house on a stilt deck",
  );

  // (3) Negative: coastal_bay horizon with NO sea anywhere is REJECTED.
  const coastNoSea = auditArchetype(fakeBd, `
    const street = createVillageStreet({ key: "t_flat", archetype: "kampung_jawa_tradisional", assets, seed: 20261209, lengthM: 40 });
    const hz = createHorizonEnvironment({ key: "t_hz", biome: "coastal_bay", assets });
  `);
  assert.ok(coastNoSea.violations.some((v) => v.includes("[ARCHETYPE_COASTAL_NO_SEA]")), `coastal horizon without sea must fail [ARCHETYPE_COASTAL_NO_SEA], got: ${coastNoSea.violations.join(" | ")}`);

  // (4) Positive: a narrow gang clamps to ≤3.2 m; a slope street terraces.
  const kota = auditArchetype(fakeBd, `
    const street = createVillageStreet({ key: "t_kota", archetype: "gang_padat_kota", assets, seed: 20261209, lengthM: 40, alleyWidthM: 4.6 });
  `);
  assert.equal(kota.violations.length, 0, `gang kota must pass, got: ${kota.violations.join(" | ")}`);
  const kotaBuilt = arch.createVillageStreet({ key: "t_kota", archetype: "gang_padat_kota", assets: FAKE_ASSETS, seed: 20261209, lengthM: 40, alleyWidthM: 4.6 });
  assert.ok(kotaBuilt.structure.alleyWidthM <= 3.2, `gang alley must clamp to ≤3.2 m, got ${kotaBuilt.structure.alleyWidthM}`);
  const lereng = auditArchetype(fakeBd, `
    const street = createVillageStreet({ key: "t_lereng", archetype: "desa_lereng_gunung", assets, seed: 20261209, lengthM: 40, reserveHeroLot: { side: "right", z: -4.0, width: 6.0 } });
  `);
  assert.equal(lereng.violations.length, 0, `lereng street must pass, got: ${lereng.violations.join(" | ")}`);

  // (5) Titipan regression: the S4 test street (seed 20261207, lot right
  // z=-4 width 6.0) must have ZERO house/lot overlap — the old 2.6 m
  // trigger let the house before the lot span 1.62 m into it.
  const s4street = auditArchetype(fakeBd, `
    const street = createVillageStreet({ key: "tst", archetype: "kampung_jawa_tradisional", assets, seed: 20261207, lengthM: 40, withDrainGutter: true, reserveHeroLot: { side: "right", z: -4.0, width: 6.0 } });
  `);
  assert.equal(s4street.violations.filter((v) => v.includes("[ARCHETYPE_LOT_OVERLAP]")).length, 0, `S4 street must have zero lot overlap, got: ${s4street.violations.join(" | ")}`);

  // (6) L124 regression: a `variable_width` street whose hero lot sits in the wide MIDDLE leg (not the entry leg) used to
  // record the lot on the entry leg, leaving a house standing inside the lot / spilling across the leg boundary.
  const vwStreet = auditArchetype(fakeBd, `
    const street = createVillageStreet({ key: "t_vw", archetype: "kampung_jawa_tradisional", assets, seed: 262402, lengthM: 52, alleyWidthM: 4.4, layout: "variable_width", reserveHeroLot: { side: "right", z: -4, width: 6.2 } });
  `);
  assert.equal(vwStreet.violations.filter((v) => v.includes("[ARCHETYPE_LOT_OVERLAP]")).length, 0, `variable_width lot in the middle leg must have zero overlap, got: ${vwStreet.violations.join(" | ")}`);

  console.log("[ARCHETYPE SELF-TEST PASS] pesisir builds sea+pier+boats, brick-on-deck rejected (static + builder throw), coastal-without-sea rejected, gang clamps ≤3.2 m, lereng terraces, zero lot overlap (incl. variable_width lot in the middle leg).");
}

export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) {
    selfTest();
    return 0;
  }
  const [breakdownPath, worldPath] = args;
  assert.ok(breakdownPath && worldPath, "Usage: node scripts/qa_archetype.mjs <breakdown.ts> <world.ts> | --self-test");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN || bdMod.SCRATCH_BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN, BREAKDOWN or SCRATCH_BREAKDOWN`);
  const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
  const res = auditArchetype(breakdown, worldTxt);
  console.log(
    `[ARCHETYPE QA] "${breakdown.title ?? breakdownPath}" vs ${worldPath} -> ${res.streets} street(s) replayed + built headlessly, violations=${res.violations.length}, warnings=${res.warnings.length}`,
  );
  for (const w of res.warnings) console.log(`  WARN ${w}`);
  if (res.violations.length) {
    console.error(res.violations.join("\n"));
  }
  assert.equal(res.violations.length, 0, `${worldPath} failed the archetype-structure audit (${res.violations.length} violations)`);
  console.log("[ARCHETYPE QA PASS] Archetypes change structure, not just palette; no heavy house on a deck; every coastal horizon has a sea; no house overlaps a hero lot.");
  return 0;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}
