#!/usr/bin/env node
/**
 * Scale & Prop-Consistency Gate (Stage 5, S10a/S10b — L099/L100).
 *
 * Audit M10: a ±1.5 m phone standing in the gang like a monument (G2),
 * a jamu glass that changes shape and colour every shot (J9). Two rules,
 * both enforced here:
 *
 *   S10a — MACRO convention. A macro/insert prop (phone, glass, bottle,
 *   sugar-pour rig) is a MAGNIFIED model built for a close-up
 *   (`macroInsertShot`), not a real-world object at that size. It must be
 *   DECLARED `macro: true` in the breakdown, it must have a `support`
 *   relation (in a hand, on a table/stool/dock — never freestanding), and
 *   it must never stand in the carriageway:
 *     - `[MACRO_UNDECLARED]` — `world.ts` calls a known street-placed
 *       macro builder (`createGossipChatPhoneRig`, `createJamuGlassRig`,
 *       `createJamuBottleRig`, `createSugarPourRig`) but the breakdown
 *       declares NO macro prop at all. (Cutaway-chamber dioramas are
 *       exempt: they live at z=140, not in the street.)
 *     - `[MACRO_UNSUPPORTED]` — a `macro: true` prop with no `support`.
 *     - `[MACRO_MONUMENT]` — a `macro: true` prop standing in the
 *       drivable carriageway (|x| < road half-width of a replayed
 *       street). A magnified phone on the asphalt reads as a monument.
 *   S10b — ONE prop = ONE definition. Hero props are defined once with
 *   `defineHeroProp(id, spec)` (`src/core/heroProps.ts`): kind, shape,
 *   colour, real-world size. Two definitions of the same id with a
 *   different shape / colour / size FAIL:
 *     - `[PROP_CONFLICT]` — same hero-prop id, different spec (static,
 *       from the `world.ts` text; the registry throws the same error at
 *       build time). Ep09 built its glass TWICE (`createJamuGlassRig`
 *       `jm_gw` on the warung bench + `jm_gt` on the teras table) — two
 *       rigs, one "glass", nothing to say they disagreed. With the
 *       registry, the second build must reuse the first definition.
 *
 * Data sources: breakdown props (`heroProps`/`ambientProps` per
 * location); streets replayed by `qa_world_audit.mjs` (real
 * `computeStreetSurfaceZones` — the carriageway half-width is
 * `roadEdge - 0.9`); macro-builder calls + `defineHeroProp` literals
 * parsed from the `world.ts` text.
 *
 * KNOWN LIMITS (honest): the gate cannot see WHICH camera shoots a
 * macro prop (story.ts cameras are built by helper calls, not the SHOTS
 * table) — "macro subjects are shot ONLY with `macroInsertShot`" is a
 * skill rule, not a machine check. It also cannot match a macro builder
 * call to one declared macro prop by name — the undeclared check is
 * episode-level (any macro builder + zero macro declarations = fail).
 *
 * Usage:
 *   node scripts/qa_scale.mjs <breakdown.ts> <world.ts>
 *   node scripts/qa_scale.mjs --self-test
 * Exit 0 = clean; exit 1 = hard violations. `auditScale` is exported
 * for tests (pure: breakdown object + world.ts text, no files).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule, parseStreets, replayStreets } from "./qa_world_audit.mjs";

/** Street-placed magnified-model builders (NOT cutaway-chamber dioramas). */
const MACRO_BUILDERS = [
  "createGossipChatPhoneRig",
  "createJamuGlassRig",
  "createJamuBottleRig",
  "createSugarPourRig",
];

/** Bracket/brace-matched slice starting at the first opener at/after `from`. */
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

/** `defineHeroProp("id", {...})` literals in world.ts text. */
function parseHeroPropDefinitions(worldTxt) {
  const defs = [];
  const callRe = /defineHeroProp\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const idM = worldTxt.slice(m.index, m.index + 200).match(/defineHeroProp\s*\(\s*"([^"]+)"/);
    if (!idM) continue;
    const objIdx = worldTxt.indexOf("{", m.index);
    const obj = objIdx >= 0 ? matchedSlice(worldTxt, objIdx, "{", "}") : null;
    if (!obj) continue;
    const str = (key) => {
      const mm = obj.match(new RegExp(`${key}:\\s*"([^"]+)"`));
      return mm ? mm[1] : undefined;
    };
    const num = (key) => {
      const mm = obj.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
      return mm ? Number(mm[1]) : undefined;
    };
    defs.push({ id: idM[1], kind: str("kind"), shape: str("shape"), colorHex: str("colorHex"), heightM: num("heightM"), widthM: num("widthM") });
  }
  return defs;
}

export function auditScale(breakdown, worldTxt, mods = {}) {
  const arch = mods.arch ?? loadTsModule("src/core/architecture.ts");
  const violations = [];
  const warnings = [];

  const allProps = [];
  for (const loc of breakdown.locations ?? []) {
    for (const p of [...(loc.heroProps ?? []), ...(loc.ambientProps ?? [])]) {
      allProps.push({ ...p, locationId: loc.id });
    }
  }
  const macroProps = allProps.filter((p) => p.macro === true);

  // Street replay (carriageway half-width per street).
  const parsed = parseStreets(worldTxt);
  const replayed = replayStreets(parsed.streets, arch);
  const inCarriageway = (x, z) =>
    replayed.some((st) => {
      const half = st.roadEdge - 0.9; // roadEdge = halfWidth + 0.9
      return Math.abs(x) <= half && st.zones.some((zn) => zn.kind === "road" && x >= zn.xMin && x <= zn.xMax && z >= zn.zMin && z <= zn.zMax);
    });

  // (S10a) Declared macro props: supported + out of the carriageway.
  for (const p of macroProps) {
    if (!p.support) {
      violations.push(
        `[MACRO_UNSUPPORTED] Macro prop '${p.id}' [${p.locationId}] at (${p.x}, ${p.z}) declares macro: true but NO support relation — a magnified model with nothing holding it reads as a freestanding monument (audit G2). Give it support: { relation: "on-top-of", targetId: "<table/stool/dock>" } (or "attached-to" a hand).`,
      );
    }
    if (inCarriageway(p.x, p.z)) {
      violations.push(
        `[MACRO_MONUMENT] Macro prop '${p.id}' [${p.locationId}] at (${p.x}, ${p.z}) stands IN the carriageway — a magnified phone/glass on the asphalt reads as a monument, not a close-up subject (audit G2). Move it onto a table/stool/hand inside a location, and shoot it ONLY with macroInsertShot.`,
      );
    }
  }

  // (S10a) Macro builders called but nothing declared macro.
  const calledMacroBuilders = MACRO_BUILDERS.filter((b) => new RegExp(`\\b${b}\\s*\\(`).test(worldTxt));
  if (calledMacroBuilders.length && macroProps.length === 0) {
    violations.push(
      `[MACRO_UNDECLARED] world.ts builds magnified macro rig(s) (${calledMacroBuilders.join(", ")}) but the breakdown declares NO macro prop — no gate can know these are close-up models, not real 1.5 m objects in the street (audit G2/J9). Declare each macro rig in the breakdown with macro: true + a support relation.`,
    );
  }

  // (S10b) One prop = one definition.
  const defs = parseHeroPropDefinitions(worldTxt);
  const byId = new Map();
  for (const d of defs) {
    const prev = byId.get(d.id);
    if (!prev) {
      byId.set(d.id, d);
      continue;
    }
    const diffs = [];
    if (prev.kind !== d.kind) diffs.push(`kind '${prev.kind}' vs '${d.kind}'`);
    if (prev.shape !== d.shape) diffs.push(`shape '${prev.shape}' vs '${d.shape}'`);
    if ((prev.colorHex ?? "").toLowerCase() !== (d.colorHex ?? "").toLowerCase()) diffs.push(`colorHex '${prev.colorHex}' vs '${d.colorHex}'`);
    if ((prev.heightM ?? -1) !== (d.heightM ?? -1)) diffs.push(`heightM ${prev.heightM} vs ${d.heightM}`);
    if ((prev.widthM ?? -1) !== (d.widthM ?? -1)) diffs.push(`widthM ${prev.widthM ?? "unset"} vs ${d.widthM ?? "unset"}`);
    if (diffs.length) {
      violations.push(
        `[PROP_CONFLICT] Hero prop '${d.id}' is defined TWICE with different specs (${diffs.join("; ")}) — one prop = one definition (audit J9: the jamu glass changed shape/colour every shot). Keep the first definition and rebuild every shot's rig from it.`,
      );
    }
  }

  return { violations, warnings, macroProps: macroProps.length, heroPropDefs: defs.length, streets: replayed.length };
}

function selfTest() {
  console.log("[SCALE SELF-TEST] Exercising real src/core/heroProps.ts + replay …");
  const heroProps = loadTsModule("src/core/heroProps.ts");
  const streetTxt = (extra) => `
    const street = createVillageStreet({ key: "t_st", archetype: "kampung_jawa_tradisional", assets, seed: 20261209, lengthM: 40, reserveHeroLot: { side: "right", z: -4.0, width: 6.0 } });
    ${extra ?? ""}
  `;
  const bd = (props) => ({ locations: [{ id: "street", heroProps: props, ambientProps: [] }] });

  // (1) Negative: a macro phone freestanding in the carriageway.
  const monument = auditScale(
    bd([{ id: "hp_grup_rt", role: "hero", kind: "phone", x: 0, z: -16, radius: 0.3, height: 1.5, macro: true }]),
    streetTxt(`const phone = createGossipChatPhoneRig({ key: "t_phone" });`),
  );
  assert.ok(monument.violations.some((v) => v.includes("[MACRO_MONUMENT]")), `phone in carriageway must fail [MACRO_MONUMENT], got: ${monument.violations.join(" | ")}`);
  assert.ok(monument.violations.some((v) => v.includes("[MACRO_UNSUPPORTED]")), `macro without support must fail [MACRO_UNSUPPORTED], got: ${monument.violations.join(" | ")}`);

  // (2) Negative: a macro rig built but never declared macro.
  const undeclared = auditScale(bd([]), streetTxt(`const phone = createGossipChatPhoneRig({ key: "t_phone" });`));
  assert.ok(undeclared.violations.some((v) => v.includes("[MACRO_UNDECLARED]")), `undeclared macro rig must fail [MACRO_UNDECLARED], got: ${undeclared.violations.join(" | ")}`);

  // (3) Negative: the same hero prop defined twice, differently.
  const conflict = auditScale(
    bd([]),
    streetTxt(`
      defineHeroProp("gelas_jamu", { kind: "glass", shape: "tumbler", colorHex: "#e8c832", heightM: 0.12 });
      defineHeroProp("gelas_jamu", { kind: "glass", shape: "goblet", colorHex: "#f2ede2", heightM: 0.16 });
    `),
  );
  assert.ok(conflict.violations.some((v) => v.includes("[PROP_CONFLICT]")), `conflicting hero-prop definitions must fail [PROP_CONFLICT], got: ${conflict.violations.join(" | ")}`);

  // (4) Runtime backstop: the registry throws the same conflict at build time.
  heroProps.resetHeroProps();
  heroProps.defineHeroProp("gelas_jamu", { kind: "glass", shape: "tumbler", colorHex: "#e8c832", heightM: 0.12 });
  assert.throws(
    () => heroProps.defineHeroProp("gelas_jamu", { kind: "glass", shape: "goblet", colorHex: "#f2ede2", heightM: 0.16 }),
    /\[PROP_CONFLICT\]/,
    "defineHeroProp must throw [PROP_CONFLICT] on a conflicting re-definition",
  );
  assert.doesNotThrow(
    () => heroProps.defineHeroProp("gelas_jamu", { kind: "glass", shape: "tumbler", colorHex: "#e8c832", heightM: 0.12 }),
    "An identical re-definition must be a no-op, not a conflict",
  );
  heroProps.resetHeroProps();

  // (5) Positive: a macro glass ON a table (support) off the carriageway passes.
  const ok = auditScale(
    bd([
      { id: "meja_teras", role: "hero", kind: "table", x: 5.3, z: -4, radius: 0.4, height: 0.72 },
      { id: "gelas_jamu", role: "hero", kind: "glass", x: 5.3, z: -4, radius: 0.1, height: 0.12, macro: true, support: { relation: "on-top-of", targetId: "meja_teras" } },
    ]),
    streetTxt(`
      defineHeroProp("gelas_jamu", { kind: "glass", shape: "tumbler", colorHex: "#e8c832", heightM: 0.12 });
      const glass = createJamuGlassRig({ key: "t_glass" });
    `),
  );
  assert.equal(ok.violations.length, 0, `supported off-road macro + single definition must pass, got: ${ok.violations.join(" | ")}`);

  console.log("[SCALE SELF-TEST PASS] macro monument / unsupported / undeclared rejected, prop conflict rejected (static + registry throw), supported macro + single definition passes.");
}

export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) {
    selfTest();
    return 0;
  }
  const [breakdownPath, worldPath] = args;
  assert.ok(breakdownPath && worldPath, "Usage: node scripts/qa_scale.mjs <breakdown.ts> <world.ts> | --self-test");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN || bdMod.SCRATCH_BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN, BREAKDOWN or SCRATCH_BREAKDOWN`);
  const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
  const res = auditScale(breakdown, worldTxt);
  console.log(
    `[SCALE QA] "${breakdown.title ?? breakdownPath}" vs ${worldPath} -> ${res.streets} street(s) replayed, macroProps=${res.macroProps}, heroPropDefs=${res.heroPropDefs}, violations=${res.violations.length}, warnings=${res.warnings.length}`,
  );
  for (const w of res.warnings) console.log(`  WARN ${w}`);
  if (res.violations.length) {
    console.error(res.violations.join("\n"));
  }
  assert.equal(res.violations.length, 0, `${worldPath} failed the scale audit (${res.violations.length} violations)`);
  console.log("[SCALE QA PASS] No macro monument, every macro rig declared + supported, one prop = one definition.");
  return 0;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}
