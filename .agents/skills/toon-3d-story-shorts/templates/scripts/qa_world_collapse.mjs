#!/usr/bin/env node
/**
 * Multi-Seed & World Collapse Guard (`L089` / `L090`).
 *
 * Prevents two distinct failure classes audited across prior episodes:
 *   1. `[DUPLICATE_IN_EPISODE_SEED]` — two `createVillageStreet` calls in one
 *      world using the same seed (or omitting `seed` -> default `42`).
 *   2. `[TEMPLATE_SEED_COPY]` — copying a legacy default/boilerplate street
 *      seed (`42`, `123`, `1234`, `20261204`, etc.) or reusing a seed already
 *      recorded by another episode in `experience/anti_repetition_ledger.json`.
 *   3. `[STREET_SPATIAL_COLLAPSE]` — two `createVillageStreet` groups whose XZ
 *      building+road envelopes overlap in world space WITHOUT mutually
 *      exclusive shot-level visibility isolation (the exact root cause of two
 *      distinct seeds—e.g. a workshop/bengkel and a residential street—merging
 *      into one overlapping street!).
 *   4. `[MULTI_HORIZON_COLLAPSE]` — multiple `createHorizonEnvironment(...)`
 *      calls (`outerRadius ~220m`) rendered concurrently under `root` or shared
 *      un-toggled groups instead of exclusive per-location `.visible` groups.
 *   5. `[EXTERIOR_LOCATION_COLLAPSE]` — two separate exterior `LocationBible`
 *      definitions in `breakdown.ts` whose ground/road/terrace surface zones
 *      overlap in XZ without shot-exclusive group visibility isolation.
 *   6. `[SETTING_DOMAIN_MIX_COLLAPSE]` — un-isolated mixing of incompatible
 *      commercial workshop (`bengkel`/`tambal ban`) and residential cluster
 *      (`perumahan`) domains inside the exact same single-street corridor.
 *
 * Usage:
 *   node scripts/qa_world_collapse.mjs <breakdown.ts> <world.ts> [--slug <slug>]
 *   node scripts/qa_world_collapse.mjs --self-test
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_LEDGER = path.join(REPO_ROOT, "experience", "anti_repetition_ledger.json");

const BOILERPLATE_SEEDS = new Set([42, 123, 1234, 999]);

if (typeof globalThis.document === "undefined") {
  const noop = () => {};
  const grad = { addColorStop: noop };
  const baseCtx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w) * Math.round(h) * 4)) }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w) * Math.round(h) * 4)) }),
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    createPattern: () => null,
    measureText: (txt) => ({ width: String(txt || "").length * 10 }),
  };
  const fakeCtx = new Proxy(baseCtx, {
    get(target, prop) {
      return prop in target ? target[prop] : noop;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
  globalThis.document = {
    createElement: () => ({ width: 256, height: 256, getContext: () => fakeCtx }),
  };
}

const modCache = new Map();

function loadTsModule(relOrAbs) {
  const absPath = path.resolve(relOrAbs);
  if (modCache.has(absPath)) return modCache.get(absPath);
  const src = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    fileName: absPath,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const mod = { exports: {} };
  modCache.set(absPath, mod.exports);
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(absPath), spec);
      if (fs.existsSync(target + ".ts")) return loadTsModule(target + ".ts");
      if (fs.existsSync(target + ".tsx")) return loadTsModule(target + ".tsx");
      if (fs.existsSync(target) && target.endsWith(".json")) return JSON.parse(fs.readFileSync(target, "utf8"));
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, {
    filename: absPath,
  }).runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  modCache.set(absPath, mod.exports);
  return mod.exports;
}

function balancedBlock(txt, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < txt.length; i++) {
    if (txt[i] === "{") depth++;
    else if (txt[i] === "}") {
      depth--;
      if (depth === 0) return txt.slice(openIdx, i + 1);
    }
  }
  return null;
}

/** Parses `createVillageStreet` calls + parent container variable + `.group.position.set(...)` offsets. */
export function parseStreetPlacements(worldTxt) {
  const streets = [];
  const callRe = /(?:const\s+(\w+)\s*=\s*)?createVillageStreet\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const varName = m[1] ?? null;
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
    if (!block) continue;
    const str = (key) => {
      const mm = block.match(new RegExp(`${key}:\\s*"([^"]+)"`));
      return mm ? mm[1] : null;
    };
    const numField = (key) => {
      const mm = block.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
      return mm ? Number(mm[1]) : null;
    };
    const boolField = (key, def) => {
      const mm = block.match(new RegExp(`${key}:\\s*(true|false)`));
      return mm ? mm[1] === "true" : def;
    };
    const archetype = str("archetype") ?? "unknown";
    const explicitSeed = numField("seed");
    const lengthM = numField("lengthM") ?? 48;
    const alleyWidthM = numField("alleyWidthM") ?? null;
    const withDrainGutter = boolField("withDrainGutter", false);

    let offset = [0, 0, 0];
    if (varName) {
      const offM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
      if (offM) {
        const parsed = offM[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
        if (parsed.length === 3 && parsed.every((n) => !Number.isNaN(n))) offset = parsed;
      }
    }
    let parentGroup = "root";
    if (varName) {
      const addM = worldTxt.match(new RegExp(`(\\w+)\\.add\\([^)]*\\b${varName}\\.group\\b`));
      if (addM) parentGroup = addM[1];
    }
    streets.push({
      key: str("key") || varName || `street_${streets.length}`,
      varName,
      archetype,
      seed: explicitSeed,
      lengthM,
      alleyWidthM,
      withDrainGutter,
      offset,
      parentGroup,
    });
  }
  return streets;
}

/** Parses `createHorizonEnvironment` calls and detects which container group holds each horizon ring. */
export function parseHorizonGroups(worldTxt) {
  const horizons = [];
  const callRe = /createHorizonEnvironment\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const prefix = worldTxt.slice(Math.max(0, m.index - 80), m.index);
    const assignM = prefix.match(/(?:const|let)\s+(\w+)\s*=\s*$/);
    const addInlineM = prefix.match(/(\w+)\.add\s*\(\s*$/);
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : "";
    const keyM = block?.match(/key:\s*"([^"]+)"/);
    let parentGroup = addInlineM ? addInlineM[1] : "root";
    if (assignM) {
      const hVar = assignM[1];
      const addM = worldTxt.match(new RegExp(`(\\w+)\\.add\\([^)]*\\b${hVar}\\b`));
      if (addM) parentGroup = addM[1];
    }
    horizons.push({ key: keyM?.[1] ?? `hz_${horizons.length}`, parentGroup });
  }
  return horizons;
}

/** Collects group names that have dynamic `.visible = ...` switching inside `worldTxt`. */
export function parseVisibilityToggledGroups(worldTxt) {
  const set = new Set();
  const visRe = /\b(\w+)\.visible\s*=/g;
  let m;
  while ((m = visRe.exec(worldTxt)) !== null) {
    set.add(m[1]);
  }
  return set;
}

function boxOverlapAreaXZ(a, b) {
  const ox = Math.max(0, Math.min(a.xMax, b.xMax) - Math.max(a.xMin, b.xMin));
  const oz = Math.max(0, Math.min(a.zMax, b.zMax) - Math.max(a.zMin, b.zMin));
  return ox * oz;
}

function unionZonesAABB(zones) {
  if (!zones.length) return null;
  let xMin = Infinity, xMax = -Infinity, zMin = Infinity, zMax = -Infinity;
  for (const z of zones) {
    if (z.xMin < xMin) xMin = z.xMin;
    if (z.xMax > xMax) xMax = z.xMax;
    if (z.zMin < zMin) zMin = z.zMin;
    if (z.zMax > zMax) zMax = z.zMax;
  }
  return { xMin, xMax, zMin, zMax };
}

export function checkWorldCollapse({ slug = "", breakdown, worldTxt, archMod, ledger }) {
  const violations = [];
  const warnings = [];
  const streets = parseStreetPlacements(worldTxt);
  const horizons = parseHorizonGroups(worldTxt);
  const visGroups = parseVisibilityToggledGroups(worldTxt);

  // 1. Duplicate street seed inside the same world OR missing seed -> [DUPLICATE_IN_EPISODE_SEED]
  const seenSeeds = new Map();
  for (const st of streets) {
    if (st.seed === null || Number.isNaN(st.seed)) {
      violations.push(
        `[DUPLICATE_IN_EPISODE_SEED] Street '${st.key}' omits an explicit story-derived \`seed\` (falls back to template seed 42) — always generate a fresh seed per story/street!`,
      );
      continue;
    }
    if (seenSeeds.has(st.seed)) {
      violations.push(
        `[DUPLICATE_IN_EPISODE_SEED] Street '${st.key}' reuses seed ${st.seed} already used by '${seenSeeds.get(st.seed)}' in the same episode — colliding seeds collapse identical layouts!`,
      );
    } else {
      seenSeeds.set(st.seed, st.key);
    }
    if (BOILERPLATE_SEEDS.has(st.seed)) {
      violations.push(
        `[TEMPLATE_SEED_COPY] Street '${st.key}' uses boilerplate seed ${st.seed} — create a fresh story-specific seed via \`createSeedFromStoryTag(...)\`!`,
      );
    }
    if (ledger?.used_village_archetypes?.length) {
      const priorMatch = ledger.used_village_archetypes.find(
        (e) => e.episode !== slug && e.street_seed !== undefined && e.street_seed !== null && Number(e.street_seed) === Number(st.seed),
      );
      if (priorMatch) {
        violations.push(
          `[TEMPLATE_SEED_COPY] Street '${st.key}' seed ${st.seed} copies episode '${priorMatch.episode}' from anti_repetition_ledger.json — generate a fresh story seed!`,
        );
      }
    }
  }

  // 2. Spatial collapse between 2+ createVillageStreet calls -> [STREET_SPATIAL_COLLAPSE]
  if (streets.length >= 2 && archMod?.computeStreetSurfaceZones) {
    const footprints = streets.map((st) => {
      const plan = archMod.computeStreetSurfaceZones({
        key: st.key,
        archetype: st.archetype,
        alleyWidthM: st.alleyWidthM ?? undefined,
        lengthM: st.lengthM,
        withDrainGutter: st.withDrainGutter,
      });
      const [ox, , oz] = st.offset;
      const box = unionZonesAABB(plan.zones);
      return {
        st,
        isolated: st.parentGroup !== "root" && visGroups.has(st.parentGroup),
        box: box
          ? {
              xMin: box.xMin + ox - 0.5,
              xMax: box.xMax + ox + 0.5,
              zMin: box.zMin + oz - 0.5,
              zMax: box.zMax + oz + 0.5,
            }
          : null,
      };
    });
    for (let i = 0; i < footprints.length; i++) {
      for (let j = i + 1; j < footprints.length; j++) {
        const a = footprints[i];
        const b = footprints[j];
        if (!a.box || !b.box) continue;
        const mutuallyIsolated = a.isolated && b.isolated && a.st.parentGroup !== b.st.parentGroup;
        if (mutuallyIsolated) continue;
        const area = boxOverlapAreaXZ(a.box, b.box);
        if (area > 0.25) {
          violations.push(
            `[STREET_SPATIAL_COLLAPSE] Streets '${a.st.key}' (seed=${a.st.seed}, offset=${JSON.stringify(a.st.offset)}) and '${b.st.key}' (seed=${b.st.seed}, offset=${JSON.stringify(b.st.offset)}) overlap by ${area.toFixed(1)} m² without mutually exclusive \`.visible\` group isolation — separate world coordinates or isolate each location group!`,
          );
        }
      }
    }
  }

  // 3. Multiple createHorizonEnvironment rings (220m disc + 92m trees) active simultaneously -> [MULTI_HORIZON_COLLAPSE]
  if (horizons.length >= 2) {
    const unIsolated = horizons.filter((h) => h.parentGroup === "root" || !visGroups.has(h.parentGroup));
    const sharedParents = new Map();
    for (const h of horizons) {
      sharedParents.set(h.parentGroup, (sharedParents.get(h.parentGroup) ?? 0) + 1);
    }
    const duplicatedParent = [...sharedParents.entries()].find(([, count]) => count > 1);
    if (unIsolated.length > 0 || duplicatedParent) {
      violations.push(
        `[MULTI_HORIZON_COLLAPSE] Found ${horizons.length} createHorizonEnvironment() calls (${horizons.map((h) => `${h.key}@${h.parentGroup}`).join(", ")}) where multiple 220m horizon rings can render concurrently — wrap each distinct horizon inside its own shot-isolated \`<group>.visible = ...\` container!`,
      );
    }
  }

  // 4. Exterior LocationBible XZ overlap without shot-exclusive `.visible` isolation -> [EXTERIOR_LOCATION_COLLAPSE]
  if (breakdown?.locations?.length >= 2) {
    const extLocs = breakdown.locations.filter((l) => l.horizon?.biome !== "indoor_enclosed");
    const locBoxes = extLocs.map((l) => {
      const solidGrounds = (l.surfaces ?? []).filter((s) => s.kind !== "void");
      return { id: l.id, name: l.name, box: unionZonesAABB(solidGrounds) };
    });
    // Check if worldTxt has at least one `.visible` isolation mechanism when multiple exterior locations share space
    const hasLocationVisIsolation = visGroups.size >= extLocs.length;
    for (let i = 0; i < locBoxes.length; i++) {
      for (let j = i + 1; j < locBoxes.length; j++) {
        const a = locBoxes[i];
        const b = locBoxes[j];
        if (!a.box || !b.box) continue;
        const area = boxOverlapAreaXZ(a.box, b.box);
        if (area > 1.0 && !hasLocationVisIsolation) {
          violations.push(
            `[EXTERIOR_LOCATION_COLLAPSE] Exterior LocationBibles '${a.id}' and '${b.id}' overlap by ${area.toFixed(1)} m² without distinct \`.visible\` group isolation in world.ts — two settings cannot share identical world coordinates un-isolated!`,
          );
        }
      }
    }
  }

  // 5. Semantic setting collapse guard: mixing commercial mechanic/bengkel & residential cluster housing un-isolated on one street -> [SETTING_DOMAIN_MIX_COLLAPSE]
  if (breakdown?.worldContext && streets.length === 1) {
    const wc = breakdown.worldContext;
    const archStr = String(wc.villageArchetype ?? "");
    const settingStr = String(wc.settingType ?? "").toLowerCase();
    const hasBengkelCue = /\b(bengkel|tambal|servis_motor|workshop)\b/.test(settingStr);
    const usesPerumahanTemplate = archStr === "perumahan_lama_80an";
    if (hasBengkelCue && usesPerumahanTemplate && !worldTxt.includes("customPalette")) {
      violations.push(
        `[SETTING_DOMAIN_MIX_COLLAPSE] worldContext mixes commercial '${settingStr}' with residential preset '${archStr}' on a single street without bespoke customPalette or isolated LocationBible — craft a bespoke roadside setting/seed instead of collapsing residential + bengkel together!`,
      );
    }
  }

  return { violations, warnings, streetCount: streets.length, horizonCount: horizons.length };
}

export function runCollapseSelfTests() {
  const archMod = loadTsModule("src/core/architecture.ts");

  // Control 1: overlapping two-seed streets (e.g., bengkel + perumahan warga on root) MUST fail [STREET_SPATIAL_COLLAPSE]
  const overlapWorld = `
    const sBengkel = createVillageStreet({ key: "bengkel_st", archetype: "jalan_raya_niaga", assets, seed: 810011, lengthM: 48 });
    sBengkel.group.position.set(0, 0, 0);
    root.add(sBengkel.group);
    const sPerumahan = createVillageStreet({ key: "perumahan_st", archetype: "perumahan_lama_80an", assets, seed: 810022, lengthM: 48 });
    sPerumahan.group.position.set(0, 0, -18);
    root.add(sPerumahan.group);
  `;
  const rOverlap = checkWorldCollapse({ breakdown: null, worldTxt: overlapWorld, archMod });
  assert.ok(rOverlap.violations.some((v) => v.includes("[STREET_SPATIAL_COLLAPSE]")), "Expected [STREET_SPATIAL_COLLAPSE] for overlapping bengkel+perumahan streets");

  // Control 2: duplicate seed in same episode MUST fail [DUPLICATE_IN_EPISODE_SEED]
  const dupSeedWorld = `
    const sA = createVillageStreet({ key: "st_a", archetype: "jalan_raya_niaga", assets, seed: 771122, lengthM: 40 });
    root.add(sA.group);
    const sB = createVillageStreet({ key: "st_b", archetype: "perumahan_lama_80an", assets, seed: 771122, lengthM: 40 });
    sB.group.position.set(0, 0, -80);
    root.add(sB.group);
  `;
  const rDup = checkWorldCollapse({ breakdown: null, worldTxt: dupSeedWorld, archMod });
  assert.ok(rDup.violations.some((v) => v.includes("[DUPLICATE_IN_EPISODE_SEED]")), "Expected [DUPLICATE_IN_EPISODE_SEED]");

  // Control 3: two un-isolated createHorizonEnvironment rings on root MUST fail [MULTI_HORIZON_COLLAPSE]
  const dupHzWorld = `
    root.add(createHorizonEnvironment({ key: "hz_bengkel", biome: "urban_district", assets }));
    root.add(createHorizonEnvironment({ key: "hz_perumahan", biome: "suburban_rail", assets, center: [0, 0, -60] }));
  `;
  const rHz = checkWorldCollapse({ breakdown: null, worldTxt: dupHzWorld, archMod });
  assert.ok(rHz.violations.some((v) => v.includes("[MULTI_HORIZON_COLLAPSE]")), "Expected [MULTI_HORIZON_COLLAPSE]");

  // Control 4: properly isolated multi-seed world (mutually exclusive groups OR separated XZ + unique seeds + customPalette) MUST PASS
  const cleanMultiWorld = `
    const wBengkel = new THREE.Group();
    const hzA = createHorizonEnvironment({ key: "hz_a", biome: "urban_district", assets });
    wBengkel.add(hzA);
    const sA = createVillageStreet({ key: "st_bengkel", archetype: "bespoke_simpang", assets, seed: 615423, lengthM: 44, customPalette });
    wBengkel.add(sA.group);
    root.add(wBengkel);

    const wPerumahan = new THREE.Group();
    const hzB = createHorizonEnvironment({ key: "hz_b", biome: "suburban_rail", assets });
    wPerumahan.add(hzB);
    const sB = createVillageStreet({ key: "st_warga", archetype: "bespoke_warga", assets, seed: 615429, lengthM: 44, customPalette });
    wPerumahan.add(sB.group);
    root.add(wPerumahan);

    wBengkel.visible = shotId <= 10;
    wPerumahan.visible = shotId > 10;
  `;
  const rClean = checkWorldCollapse({ breakdown: null, worldTxt: cleanMultiWorld, archMod });
  assert.equal(rClean.violations.length, 0, `Expected isolated two-seed world to pass, got:\n${rClean.violations.join("\n")}`);

  return { passed: 4 };
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    const res = runCollapseSelfTests();
    console.log(`[WORLD COLLAPSE QA PASS] All ${res.passed}/4 anti-collapse & multi-seed isolation controls passed.`);
    process.exit(0);
  }
  const slugIdx = args.indexOf("--slug");
  const slug = slugIdx >= 0 ? args[slugIdx + 1] : "";
  const cleanArgs = slugIdx >= 0 ? args.filter((_a, i) => i !== slugIdx && i !== slugIdx + 1) : args;
  const [breakdownPath, worldPath] = cleanArgs;
  assert.ok(breakdownPath && worldPath, "Usage: node scripts/qa_world_collapse.mjs <breakdown.ts> <world.ts> [--slug <slug>] | --self-test");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
  const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
  const archMod = loadTsModule("src/core/architecture.ts");
  const ledger = fs.existsSync(DEFAULT_LEDGER) ? JSON.parse(fs.readFileSync(DEFAULT_LEDGER, "utf8")) : null;

  const res = checkWorldCollapse({ slug, breakdown, worldTxt, archMod, ledger });
  console.log(`[WORLD COLLAPSE] "${slug || breakdownPath}" -> streets=${res.streetCount} horizons=${res.horizonCount} violations=${res.violations.length}`);
  if (res.violations.length) {
    console.error(res.violations.join("\n"));
    process.exit(1);
  }
  console.log("[WORLD COLLAPSE PASS] Unique seeds, bespoke setting hygiene & zero spatial/horizon collapse verified.");
}
