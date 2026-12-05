#!/usr/bin/env node
/**
 * World-vs-Breakdown Audit (Stage 1, S6c — L067).
 *
 * `validateStoryBreakdown` audits only what the episode DECLARED in
 * `breakdown.ts`. The audit (2026-12-04) proved declarations lie: the
 * gosip `street_floor` 50x60 m ground blanket swallowed the gutter, the
 * twin stool stood in water that no declaration mentioned, and half the
 * dressing was never declared at all. This gate reads the REAL `world.ts`:
 *
 *   1. It parses the episode's own `createVillageStreet({...})` call and
 *      replays the EXACT surface plan via the real
 *      `computeStreetSurfaceZones` from `src/core/architecture.ts` (same
 *      code the builder runs — no duplicated palette math).
 *   2. Every breakdown-declared prop AND every literal `placeCC0Model`
 *      position in `world.ts` is resolved against the REAL street zones:
 *      `[WATER_CLIP]` / `[VOID_SURFACE]` / `[NO_SURFACE]` hard-fail.
 *   3. Every breakdown `ground` zone is tested against the REAL street
 *      water zones: a blanket that swallows the gutter is
 *      `[SURFACE_OVERLAP]` (the gosip `street_floor` defect class).
 *   4. Every literal world prop must be declared in the breakdown
 *      (`[WORLD_UNDECLARED_PROP]`) — dressing invisible to the audit is a
 *      defect, not a shortcut.
 *   5. Every declared prop SHOULD correspond to a real object in
 *      `world.ts` (a `placeCC0Model` literal, an exported `*_POS`/`*_BASE`
 *      const the world imports, or a hero-lot anchor for structures):
 *      `[WORLD_BREAKDOWN_DRIFT]` is a WARNING — crowd markers and
 *      signposts built by other builders are the known exceptions, so this
 *      direction warns instead of failing.
 *
 * Usage:
 *   node scripts/qa_world_audit.mjs <breakdown.ts> <world.ts>
 * Exit 0 = clean; exit 1 = hard violations. `auditWorldVsBreakdown` is
 * exported for `qa_contract.mjs` (real-episode scenario, S6e).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);

// Headless document stub (same as qa_scene_physics.mjs): Canvas2D textures
// in src/core/ run in pure Node with this in place.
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
      if (prop in target) return target[prop];
      return noop;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
  globalThis.document = {
    createElement: () => ({
      width: 256,
      height: 256,
      getContext: () => fakeCtx,
    }),
  };
}

const modCache = new Map();

function loadTsModule(relOrAbs) {
  const absPath = path.resolve(relOrAbs);
  if (modCache.has(absPath)) return modCache.get(absPath);
  const src = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  modCache.set(absPath, mod.exports);
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(absPath), spec);
      if (fs.existsSync(target + ".ts")) return loadTsModule(target + ".ts");
      if (fs.existsSync(target + ".tsx")) return loadTsModule(target + ".tsx");
      if (fs.existsSync(target) && target.endsWith(".json")) {
        return JSON.parse(fs.readFileSync(target, "utf8"));
      }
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

// ---- world.ts parsing (same balanced-block approach as qa_occlusion.mjs) ----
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

function parseStreets(worldTxt) {
  const streets = [];
  // Streets whose geometry cannot be replayed from the source text
  // (missing archetype/seed, or a non-literal group offset) are reported
  // here — auditWorldVsBreakdown turns each into a hard violation, so a
  // silently-unreplayable street can never pass the audit by omission.
  const unreplayable = [];
  const callRe = /createVillageStreet\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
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
    const archetype = str("archetype");
    const seed = numField("seed");
    if (!archetype || seed === null || Number.isNaN(seed)) {
      unreplayable.push(`createVillageStreet call at offset ${m.index} skipped (archetype=${archetype} seed=${seed}) — street geometry not replayable`);
      continue;
    }
    const lengthM = numField("lengthM") ?? 48;
    const alleyWidthM = numField("alleyWidthM") ?? null;
    // Default is FALSE since Stage 1 (S2): a street has no gutter unless opted in.
    const withDrainGutter = boolField("withDrainGutter", false);
    // Stage 3 (S1a): layout parameters are seed-derived when omitted, so
    // the replay MUST use the same seed — and any explicit override in the
    // call must be parsed too, or the replayed zones diverge from the real
    // geometry (a bend replayed as straight would check the wrong ground).
    const arrField = (key) => {
      // No regex here on purpose: the escaping layers in this file make
      // a bracket pattern unreadable — scan for `key: [...]` literally.
      const start = block.indexOf(`${key}:`);
      if (start < 0) return null;
      const open = block.indexOf("[", start);
      const close = open < 0 ? -1 : block.indexOf("]", open);
      if (open < 0 || close < 0) return null;
      const nums = block.slice(open + 1, close).split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n));
      return nums.length ? nums : null;
    };
    const layoutOpts = {
      bendDir: str("bendDir") ?? undefined,
      bendAt: numField("bendAt") ?? undefined,
      bendLegM: numField("bendLegM") ?? undefined,
      widthProfile: arrField("widthProfile") ?? undefined,
      plazaAt: numField("plazaAt") ?? undefined,
      plazaLenM: numField("plazaLenM") ?? undefined,
      plazaExtraM: numField("plazaExtraM") ?? undefined,
    };
    let reserveHeroLot = null;
    const lotM = block.match(/reserveHeroLot:\s*\{([^}]*)\}/);
    if (lotM) {
      const side = (lotM[1].match(/side:\s*"(\w+)"/) || [])[1];
      const z = (lotM[1].match(/z:\s*(-?[\d.]+)/) || [])[1];
      const width = (lotM[1].match(/width:\s*([\d.]+)/) || [])[1];
      if (side && z !== undefined) reserveHeroLot = { side, z: Number(z), width: width ? Number(width) : 6.2 };
    }
    const assignRe = /\b(\w+)\s*=\s*createVillageStreet\s*\(/g;
    let varName = null;
    for (const am of worldTxt.matchAll(assignRe)) {
      if (am.index < m.index) varName = am[1];
      else break;
    }
    let offset = [0, 0, 0];
    if (varName) {
      const offM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
      if (offM) offset = offM[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
    }
    if (offset.some((n) => Number.isNaN(n))) {
      unreplayable.push(
        `street '${str("key") || "street"}' group offset is not literal numbers (${varName}.group.position.set(...)) — use literal numbers so the audit can replay it`,
      );
      continue;
    }
    streets.push({
      key: str("key") || "street",
      archetype,
      seed,
      lengthM,
      alleyWidthM,
      withDrainGutter,
      reserveHeroLot,
      layout: str("layout") || "straight",
      ...layoutOpts,
      edgeLeft: str("edgeLeft") ?? undefined,
      edgeRight: str("edgeRight") ?? undefined,
      offset,
    });
  }
  return { streets, unreplayable };
}

/** Literal `placeCC0Model(<tpl>, { pos: [x, y, z], ... })` positions in world.ts (identifier-based pos is skipped — it comes from a breakdown const, which corroborates by construction). `template` is the CC0 model key (`anthurium_botany_01`, `woodentable_01`, …) when the call passes `assets.glbs.<key>` / `CC0_MODELS.<key>` — `qa_set_logic.mjs` classifies literals by it. */
function parsePlaceCC0Literals(worldTxt) {
  const out = [];
  const callRe = /placeCC0Model\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const slice = worldTxt.slice(m.index, m.index + 600);
    const pm = slice.match(/pos:\s*\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]/);
    if (!pm) continue;
    const tm = slice.match(/(?:assets\.glbs|CC0_MODELS)\.(\w+)/);
    const line = worldTxt.slice(0, m.index).split("\n").length;
    out.push({ x: Number(pm[1]), y: Number(pm[2]), z: Number(pm[3]), line, template: tm ? tm[1] : null });
  }
  return out;
}

const PLANT_TEMPLATE_TOKENS = [
  "plant", "fern", "anthurium", "tree", "shrub", "weed", "grass", "palm",
  "bush", "flower", "bamboo", "sprout", "reed",
];
const FURNITURE_TEMPLATE_KINDS = [
  "table", "chair", "bench", "stool", "crate", "bed", "sofa", "desk",
  "shelf", "cabinet",
];

/** Classifies a CC0 template key as a plant / furniture kind for the set-logic gate (`qa_set_logic.mjs`); null when the template carries no kind the gate checks (bins, lamps, utility boxes). */
export function kindFromTemplate(tpl) {
  const t = (tpl ?? "").toLowerCase();
  if (!t) return null;
  // Lamp trap (Stage 4 fix): "street_lamp_02" contains "tree"
  // ("s-TREE-t") — a lamp post is road furniture, not a plant. The
  // lamp guard runs BEFORE the plant-token check, or every street
  // lamp literal in the repo classifies as a plant (gosip/jamu
  // `lampu_jalan_ujung` false positive).
  if (t.includes("lamp")) return null;
  if (PLANT_TEMPLATE_TOKENS.some((tok) => t.includes(tok))) return "plant";
  for (const k of FURNITURE_TEMPLATE_KINDS) {
    if (t.includes(k)) return k;
  }
  return null;
}

/**
 * Replays every parsed street into real surface zones (offset by the
 * street-group position) via the real `computeStreetSurfaceZones` from
 * `src/core/architecture.ts`. Exported so `qa_set_logic.mjs` (S7) replays
 * the EXACT same geometry instead of duplicating the street math.
 */
export function replayStreets(streets, arch) {
  const replayed = [];
  for (const st of streets) {
    const plan = arch.computeStreetSurfaceZones({
      key: st.key,
      archetype: st.archetype,
      seed: st.seed,
      alleyWidthM: st.alleyWidthM ?? undefined,
      lengthM: st.lengthM,
      withDrainGutter: st.withDrainGutter,
      reserveHeroLot: st.reserveHeroLot ?? undefined,
      layout: st.layout,
      bendDir: st.bendDir,
      bendAt: st.bendAt,
      bendLegM: st.bendLegM,
      widthProfile: st.widthProfile,
      plazaAt: st.plazaAt,
      plazaLenM: st.plazaLenM,
      plazaExtraM: st.plazaExtraM,
      edgeLeft: st.edgeLeft,
      edgeRight: st.edgeRight,
    });
    const [ox, , oz] = st.offset;
    const zones = plan.zones.map((z) => ({ ...z, xMin: z.xMin + ox, xMax: z.xMax + ox, zMin: z.zMin + oz, zMax: z.zMax + oz }));
    const heroLots = plan.heroLots.map((h) => ({ ...h, pos: [h.pos[0] + ox, h.pos[1], h.pos[2] + oz] }));
    // Stage 4 (S4a): the plan-derived keep-out zones (road / gutter /
    // hero lot / staging), offset like the zones — the set-logic gate
    // checks declared / literal plants against them ([SET_KEEPOUT]).
    // Door zones are builder-only (the pure plan has no house positions)
    // and are NOT replayed here; the runtime filter enforces them.
    const keepOut = (arch.computeStreetKeepOutZones
      ? arch.computeStreetKeepOutZones(plan)
      : []
    ).map((k) => ({ ...k, xMin: k.xMin + ox, xMax: k.xMax + ox, zMin: k.zMin + oz, zMax: k.zMax + oz }));
    replayed.push({ ...st, zones, heroLots, gutterSide: plan.gutterSide, gutterX: plan.gutterX === null ? null : plan.gutterX + ox, roadEdge: plan.roadEdge, keepOut });
  }
  return replayed;
}

export { loadTsModule, parseStreets, parsePlaceCC0Literals };

const STRUCTURE_KINDS = new Set([
  "structure", "house", "shop", "stall", "warung", "building", "kiosk", "booth", "pos_ronda", "cart", "pole",
]);

/**
 * Audits one breakdown against one world.ts. `archMod` / `contractMod` /
 * `registryMod` are the loaded core modules (injected so tests can pass
 * them in; defaulted to the real files when omitted).
 */
export function auditWorldVsBreakdown(breakdown, breakdownModule, worldTxt, mods = {}) {
  const arch = mods.arch ?? loadTsModule("src/core/architecture.ts");
  const contract = mods.contract ?? loadTsModule("src/core/propContract.ts");
  const registryMod = mods.registry ?? loadTsModule("src/core/surfaceRegistry.ts");
  const violations = [];
  const warnings = [];

  const streets = parseStreets(worldTxt);
  const literals = parsePlaceCC0Literals(worldTxt);

  // A street the audit cannot replay is a HARD failure, not a skip: the
  // alternative is a green audit over geometry it never checked (a NaN
  // group offset once made street B invisible to every check).
  for (const reason of streets.unreplayable) {
    violations.push(`[WORLD_AUDIT_UNREPLAYABLE] ${reason}`);
  }
  const replayableStreets = streets.streets;

  // Exported V3 consts from the breakdown module (JAMU_TABLE_POS etc.):
  // positions the world imports — a declared prop matching one of these is
  // corroborated by construction.
  const exportedPoints = [];
  for (const [k, v] of Object.entries(breakdownModule)) {
    if (Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number")) {
      exportedPoints.push({ name: k, x: v[0], z: v[2] });
    }
  }

  // Replay each street into real zones (offset by the street-group position).
  const replayed = replayStreets(replayableStreets, arch);

  // Stage 3 (S1a): the footprint is the union of the replayed zones — a
  // `"bend"` street reaches ~22 m along X, far outside the old fixed
  // ±13.5 m box, and props on the side leg must still be checked.
  const inStreetFootprint = (x, z, st) =>
    st.zones.some((zn) => x >= zn.xMin - 0.5 && x <= zn.xMax + 0.5 && z >= zn.zMin - 0.5 && z <= zn.zMax + 0.5);

  const resolveReal = (x, z, st) => contract.resolveSurfaceAt(st.zones, x, z, false);

  // Episode-built SOLID structures (a terrace / deck / interior floor the
  // episode really builds in world.ts and declares in its breakdown)
  // legitimately cover street water: a bamboo terrace decked OVER the
  // gutter is a real floor, and a prop standing on it is not standing in
  // water. A `ground` blanket does NOT count — it is the fake layer check
  // (c) flags. So a street-water hit is only a violation when no solid
  // episode structure covers the point.
  const SOLID_KINDS = new Set(["terrace", "deck", "interior_floor"]);
  const episodeSolidCover = (x, z, locationId) => {
    const locs = locationId
      ? (breakdown.locations ?? []).filter((l) => l.id === locationId)
      : (breakdown.locations ?? []);
    return locs.some((l) =>
      (l.surfaces ?? []).some((s) => SOLID_KINDS.has(s.kind) && x >= s.xMin && x <= s.xMax && z >= s.zMin && z <= s.zMax),
    );
  };

  const checkPointAgainstStreet = (id, x, z, st, locationId) => {
    const zone = resolveReal(x, z, st);
    if (!zone) {
      violations.push(
        `[NO_SURFACE] '${id}' at (${x.toFixed(2)}, ${z.toFixed(2)}) has no registered surface under it in the REAL street '${st.key}' — the ground there is a void (no mesh). Move it onto road/ground/terrace.`,
      );
    } else if (zone.kind === "water") {
      if (episodeSolidCover(x, z, locationId)) return; // stands on a real episode-built deck over the gutter
      violations.push(
        `[WATER_CLIP] '${id}' at (${x.toFixed(2)}, ${z.toFixed(2)}) sits over REAL water zone '${zone.id}' of street '${st.key}' (gutter on the ${st.gutterSide ?? "n/a"} side) — move it onto solid ground.`,
      );
    } else if (zone.kind === "void") {
      violations.push(`[VOID_SURFACE] '${id}' at (${x.toFixed(2)}, ${z.toFixed(2)}) sits over void zone '${zone.id}' of street '${st.key}'.`);
    }
  };

  // (a) Breakdown-declared props vs the REAL street geometry.
  const allProps = [];
  for (const loc of breakdown.locations ?? []) {
    for (const p of [...(loc.heroProps ?? []), ...(loc.ambientProps ?? [])]) {
      allProps.push({ ...p, locationId: loc.id });
    }
  }
  for (const p of allProps) {
    for (const st of replayed) {
      if (inStreetFootprint(p.x, p.z, st)) checkPointAgainstStreet(`${p.id} [${p.locationId}]`, p.x, p.z, st, p.locationId);
    }
  }

  // (a2) Literal world.ts placements vs the REAL street geometry.
  for (const lit of literals) {
    for (const st of replayed) {
      if (inStreetFootprint(lit.x, lit.z, st)) {
        checkPointAgainstStreet(`world.ts:${lit.line} placeCC0Model`, lit.x, lit.z, st, undefined);
      }
    }
  }

  // (c) Breakdown ground blankets vs REAL street water.
  for (const loc of breakdown.locations ?? []) {
    for (const s of loc.surfaces ?? []) {
      if (s.kind !== "ground") continue;
      for (const st of replayed) {
        for (const wz of st.zones) {
          if (wz.kind !== "water") continue;
          const area = registryMod.zonesOverlapArea(s, wz);
          if (area > 0.01) {
            violations.push(
              `[SURFACE_OVERLAP] Location '${loc.id}': ground zone '${s.id}' overlaps the REAL street water zone '${wz.id}' by ${area.toFixed(1)} m² — the blanket swallows the gutter, so [WATER_CLIP] can never fire. Declare the water zone and split the ground around it (see L064).`,
            );
          }
        }
      }
    }
  }

  // (d) Every literal world prop must be declared in the breakdown.
  const near = (x, z, px, pz, tol) => Math.hypot(x - px, z - pz) <= tol;
  for (const lit of literals) {
    const inAnyStreet = replayed.some((st) => inStreetFootprint(lit.x, lit.z, st));
    if (!inAnyStreet) continue;
    const declared = allProps.some((p) => near(lit.x, lit.z, p.x, p.z, 0.75));
    if (!declared) {
      violations.push(
        `[WORLD_UNDECLARED_PROP] world.ts:${lit.line} places a prop at (${lit.x.toFixed(2)}, ${lit.z.toFixed(2)}) that NO breakdown location declares — dressing invisible to validateStoryBreakdown is a defect class, not a shortcut. Declare it in breakdown.ts (heroProps/ambientProps) or remove it.`,
      );
    }
  }

  // (e) Declared props SHOULD map to a real object in world.ts (warning:
  // crowd markers and signposts built by other builders are the known
  // exceptions, so this warns instead of failing).
  for (const p of allProps) {
    const inAnyStreet = replayed.some((st) => inStreetFootprint(p.x, p.z, st));
    if (!inAnyStreet) continue;
    const hasLiteral = literals.some((lit) => near(p.x, p.z, lit.x, lit.z, 0.75));
    const hasConst = exportedPoints.some((pt) => near(p.x, p.z, pt.x, pt.z, 0.75));
    const hasLot =
      STRUCTURE_KINDS.has(p.kind) &&
      replayed.some((st) => st.heroLots.some((h) => near(p.x, p.z, h.pos[0], h.pos[2], 0.75)));
    if (!hasLiteral && !hasConst && !hasLot) {
      warnings.push(
        `[WORLD_BREAKDOWN_DRIFT] Declared prop '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) has no matching object in world.ts (no placeCC0Model literal, no exported *_POS const, no hero-lot anchor within 0.75 m) — verify it exists in the render, or it is a phantom declaration.`,
      );
    }
  }

  return { violations, warnings, streets: replayed.length, literals: literals.length, props: allProps.length };
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  const [breakdownPath, worldPath] = process.argv.slice(2);
  assert.ok(breakdownPath && worldPath, "Usage: node scripts/qa_world_audit.mjs <breakdown.ts> <world.ts>");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
  const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
  const res = auditWorldVsBreakdown(breakdown, bdMod, worldTxt);
  console.log(
    `[WORLD AUDIT] "${breakdown.title ?? breakdownPath}" vs ${worldPath} -> ${res.streets} street(s) replayed, ${res.literals} literal placements, ${res.props} declared props, violations=${res.violations.length}, warnings=${res.warnings.length}`,
  );
  for (const w of res.warnings) console.log(`  WARN ${w}`);
  if (res.violations.length) {
    console.error(res.violations.join("\n"));
  }
  assert.equal(res.violations.length, 0, `${worldPath} failed the world-vs-breakdown audit (${res.violations.length} violations)`);
  console.log("[WORLD AUDIT PASS] Breakdown declarations match the real world.ts geometry: no prop on water/void, no ground blanket over water, every world prop declared.");
}
