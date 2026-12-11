#!/usr/bin/env node
/**
 * Shared real-geometry model for the camera/framing/occlusion gates
 * (L131 — root-cause fix for the hampir-menang QA blindness).
 *
 * WHY THIS FILE EXISTS: `qa_occlusion.mjs` used to rebuild street geometry
 * from a hardcoded 5-archetype PALETTES table and always built a STRAIGHT
 * street. A bespoke SitePlan archetype (e.g. `ks_kampung_betawi_...`) was
 * skipped with a warning, the `bend` layout was never modelled, and the
 * hero set (shelter + counter + kerupuk jars, kiosk, motorbikes, scoreboard,
 * signature pole) was modelled NOWHERE — so the gate passed with an empty
 * model (1 vista house + 0 poles) while the rendered video hid the hero
 * behind a counter. This module builds the geometry the episode REALLY
 * builds:
 *
 *   1. Streets: the REAL `createVillageStreet` builder from
 *      `src/core/architecture.ts`, driven by the episode's own
 *      `createVillageStreet({...})` literals — including the bespoke
 *      palette (`defineBespokeStreetSetting` kinds) and the episode
 *      `site.ts` SitePlan, so `bend` / `variable_width` / `plaza` legs,
 *      house rows, fences and utility poles land where the render puts
 *      them. Meshes are merged per top-level child into AABBs.
 *   2. Hero set: the REAL `createJavaneseWarungSaung` builder placed on
 *      the street's own hero lot (counter, display case, kerupuk jars,
 *      posts, walls — the exact parts that hid Bagas), real
 *      `createMotorbikeRig` rigs, a real `createPBRSignPost` scoreboard,
 *      and raw `THREE.Mesh` Box/Cylinder literals from `world.ts`
 *      (signature pole, kiosk counter/roof, ditch lips).
 *   3. Standalone `createModularBuilding` calls via the real builder.
 *
 * Fail-closed contract: `buildModel()` returns `unreplayable` reasons and
 * `hasStreetCall`. Callers MUST hard-fail `[OCCLUSION_MODEL_EMPTY]` when
 * a street was declared but replay produced zero house boxes (or any
 * street was unreplayable) — a gate that cannot see the street must never
 * report it clear.
 *
 * Headless only: pure Node + Three.js Box3, no WebGL, no local rendering.
 * Usage (library, not CLI):
 *   import { buildModel } from "./qa_geometry.mjs";
 *   const model = buildModel(worldPath); // { boxes, rootGroup, ... }
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import * as THREE from "three";
import { loadTs, installDomCanvasStub } from "./lib/load_ts.mjs";
// E-3: GLB bbox + place transform for placeCC0Model replay. One-way
// dependency: qa_raycast_coverage.mjs never imports qa_geometry.mjs.
import { parseGlbBbox, applyPlaceTransform } from "./qa_raycast_coverage.mjs";

installDomCanvasStub();

export function loadTsModule(relOrAbs) {
  return loadTs(relOrAbs);
}

const DUMMY_ASSETS = { hdris: {}, pbr: {}, glbs: {} };

function balancedBlock(txt, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < txt.length; i++) {
    if (txt[i] === "{") depth++;
    else if (txt[i] === "}") { depth--; if (depth === 0) return txt.slice(openIdx, i + 1); }
  }
  return null;
}

const numOrNull = (s) => {
  const v = Number(s);
  return Number.isNaN(v) ? null : v;
};

/** Resolve a `...CONST` spread or a numeric literal vector from the episode dir. */
export function resolveConstPos(worldDir, name) {
  // E-3: position consts also live in story.ts (PAK_RT_DOOR,
  // KEMBANG_API_POS, SANDAL_KECIL_POS, ...) — not just breakdown/world/site.
  for (const f of ["breakdown.ts", "world.ts", "site.ts", "story.ts"]) {
    const p = path.join(worldDir, f);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, "utf8");
    const m = txt.match(new RegExp(`export const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`)) || txt.match(new RegExp(`const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`));
    if (!m) continue;
    const v = m[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
    if (!v.some((x) => Number.isNaN(x))) return v;
  }
  return null;
}

export function parseVecArg(arg, worldDir) {
  const t = String(arg).trim();
  if (t.startsWith("...")) return resolveConstPos(worldDir, t.slice(3).trim());
  if (/^[A-Z][A-Z0-9_]*$/.test(t)) return resolveConstPos(worldDir, t);
  // L131: element access `PAPAN_SKOR_POS[0], 0, PAPAN_SKOR_POS[2]` — the
  // scoreboard position is a breakdown const, not a literal. Without
  // this the signpost replay silently skipped (pos null -> continue)
  // and the board was absent from the model entirely.
  const parts = t.split(",").slice(0, 3).map((x) => {
    const s = x.trim();
    const em = s.match(/^([A-Z][A-Z0-9_]*)\[(\d+)\]$/);
    if (em) {
      const v = resolveConstPos(worldDir, em[1]);
      return v ? v[Number(em[2])] : NaN;
    }
    return Number(s);
  });
  return parts.some((x) => Number.isNaN(x)) ? null : parts;
}

const ROT_Y = {
  "Math.PI / 2": Math.PI / 2, "-Math.PI / 2": -Math.PI / 2,
  "Math.PI": Math.PI, "-Math.PI": -Math.PI, "0": 0,
};
function parseRotY(expr) {
  const t = String(expr).trim();
  if (t in ROT_Y) return ROT_Y[t];
  if (t === "lot.rotY" || t.endsWith(".rotY")) return "__LOT_ROTY__";
  const v = numOrNull(t);
  if (v !== null) return v;
  return null;
}

/**
 * Resolve a raw-mesh literal's WORLD position by walking up the `.add()`
 * chain, composing each ancestor Group's `position.set` + `rotation.y`.
 * The raw-mesh replay assumes the mesh's parent group sits at the origin;
 * a mesh inside a transformed group (kipasHead inside kipas at
 * [2.45,0,-2.8]) was replayed at its LOCAL position — a phantom at the
 * origin ([0,1.25,0]) that false-blocked the S14 sightline
 * (pak-rt-yang-nulis-sendiri, 2026-12-09; the real render shows Pak RT
 * fully visible). Returns null when an ancestor transform cannot be
 * resolved — the caller skips the mesh rather than misplacing it.
 */
function resolveMeshWorldPos(worldTxt, meshIndex, varName, localPos, worldDir) {
  let pos = [localPos[0], localPos[1], localPos[2]];
  let cur = varName;
  for (let depth = 0; depth < 4; depth++) {
    const addM = worldTxt.slice(meshIndex).match(new RegExp(`(\\w+)\\.add\\(\\s*${cur}\\s*\\)`));
    if (!addM) break;
    const parent = addM[1];
    const pPosM = worldTxt.match(new RegExp(`${parent}\\.position\\.set\\(\\s*([^)]+)\\)`));
    const pRotM = worldTxt.match(new RegExp(`${parent}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
    if (!pPosM && !pRotM) break; // parent has no transform: local == world
    const pPos = pPosM ? parseVecArg(pPosM[1], worldDir) : [0, 0, 0];
    if (!pPos) return null;
    let rotY = 0;
    if (pRotM) {
      const r = parseRotY(pRotM[1].trim());
      if (r === null || r === "__LOT_ROTY__") return null;
      rotY = r;
    }
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    const x = pos[0];
    const z = pos[2];
    pos = [pPos[0] + x * c + z * s, pPos[1] + pos[1], pPos[2] - x * s + z * c];
    cur = parent;
  }
  return pos;
}

/**
 * Parse every `createVillageStreet({...})` call out of world.ts, with the
 * full layout/edge/sideDetail fields the old qa_occlusion parser dropped.
 * Returns { streets, unreplayable } — same shape as qa_world_audit's
 * parseStreets, plus sideDetail + customPalette ref per street.
 */
export function parseStreetCalls(worldTxt) {
  const streets = [];
  const unreplayable = [];
  const callRe = /createVillageStreet\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
    if (!block) continue;
    const str = (key) => { const mm = block.match(new RegExp(`${key}:\\s*"([^"]+)"`)); return mm ? mm[1] : null; };
    const numField = (key) => { const mm = block.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`)); return mm ? Number(mm[1]) : null; };
    const boolField = (key, def) => { const mm = block.match(new RegExp(`${key}:\\s*(true|false)`)); return mm ? mm[1] === "true" : def; };
    const arrField = (key) => {
      const start = block.indexOf(`${key}:`);
      if (start < 0) return null;
      const open = block.indexOf("[", start);
      const close = open < 0 ? -1 : block.indexOf("]", open);
      if (open < 0 || close < 0) return null;
      const nums = block.slice(open + 1, close).split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n));
      return nums.length ? nums : null;
    };
    const archetype = str("archetype");
    const seed = numField("seed");
    if (!archetype || seed === null || Number.isNaN(seed)) {
      unreplayable.push(`createVillageStreet call at offset ${m.index} skipped (archetype=${archetype} seed=${seed}) — street geometry not replayable`);
      continue;
    }
    let reserveHeroLot = null;
    const lotM = block.match(/reserveHeroLot:\s*\{([^}]*)\}/);
    if (lotM) {
      const side = (lotM[1].match(/side:\s*"(\w+)"/) || [])[1];
      const z = (lotM[1].match(/z:\s*(-?[\d.]+)/) || [])[1];
      const width = (lotM[1].match(/width:\s*([\d.]+)/) || [])[1];
      if (side && z !== undefined) reserveHeroLot = { side, z: Number(z), width: width ? Number(width) : 6.2 };
    }
    // poleOffsets: `poleOffsets: [{ z: -4.4, dx: -0.54 }, ...]` — per-pole
    // lateral shifts declared in the street call (2026-12-10; see
    // architecture.ts). Without this the replay used the unshifted pole
    // and failed faces the render had already cleared.
    let poleOffsets = null;
    const poM = block.match(/poleOffsets:\s*\[([\s\S]*?)\]/);
    if (poM) {
      const parsed = [...poM[1].matchAll(/\{\s*z:\s*(-?[\d.]+)\s*,\s*dx:\s*(-?[\d.]+)\s*\}/g)]
        .map((mm) => ({ z: Number(mm[1]), dx: Number(mm[2]) }));
      if (parsed.length) poleOffsets = parsed;
    }
    const assignRe = /\b(\w+)\s*=\s*createVillageStreet\s*\(/g;
    let varName = null;
    for (const am of worldTxt.matchAll(assignRe)) { if (am.index < m.index) varName = am[1]; else break; }
    let offset = [0, 0, 0];
    if (varName) {
      const offM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
      if (offM) offset = offM[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
    }
    if (offset.some((n) => Number.isNaN(n))) {
      unreplayable.push(`street '${str("key") || "street"}' group offset is not literal numbers — use literal numbers so the gates can replay it`);
      continue;
    }
    // customPalette: `customPalette: <ident>` — the ident is usually a
    // `defineBespokeStreetSetting({...})` const in the same file.
    const palIdent = (block.match(/customPalette:\s*([A-Za-z_][A-Za-z0-9_]*)/) || [])[1] || null;
    streets.push({
      key: str("key") || "street", archetype, seed,
      lengthM: numField("lengthM") ?? 48, alleyWidthM: numField("alleyWidthM") ?? null,
      withDrainGutter: boolField("withDrainGutter", false), reserveHeroLot,
      layout: str("layout") || "straight",
      bendDir: str("bendDir") ?? undefined, bendAt: numField("bendAt") ?? undefined,
      bendLegM: numField("bendLegM") ?? undefined, widthProfile: arrField("widthProfile") ?? undefined,
      plazaAt: numField("plazaAt") ?? undefined, plazaLenM: numField("plazaLenM") ?? undefined,
      plazaExtraM: numField("plazaExtraM") ?? undefined,
      edgeLeft: str("edgeLeft") ?? undefined, edgeRight: str("edgeRight") ?? undefined,
      sideDetail: str("sideDetail") || "none", offset, customPaletteIdent: palIdent,
      poleOffsets: poleOffsets ?? undefined,
      hasSite: /site:\s*SITE_PLAN/.test(block),
    });
  }
  return { streets, unreplayable };
}

/** Bespoke palette kinds from a `defineBespokeStreetSetting({...})` block for one archetype id. */
function parseBespokePalette(worldTxt, archetype) {
  const re = /defineBespokeStreetSetting\s*\(/g;
  let m;
  while ((m = re.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
    if (!block || !block.includes(`"${archetype}"`)) continue;
    const kindsM = block.match(/kinds:\s*\[([^\]]+)\]/);
    const kinds = kindsM ? [...kindsM[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : null;
    const dwM = block.match(/defaultWidthM:\s*([\d.]+)/);
    const ogM = block.match(/openGardenChance:\s*([\d.]+)/);
    if (kinds && kinds.length) {
      return { kinds, defaultWidthM: dwM ? Number(dwM[1]) : 4.0, openGardenChance: ogM ? Number(ogM[1]) : 0.08, walls: ["#e8e0d2"], accents: ["#3f586e"], roofs: ["#7a5442"], roadPbr: "asphalt_02", roadCol: "#5f6368", posterLines: null };
    }
  }
  return null;
}

function isBlockingMesh(obj, box) {
  if (!obj.isMesh || !obj.visible) return false;
  if (box.isEmpty()) return false;
  const size = new THREE.Vector3();
  box.getSize(size);
  // Ground planes / road / gutter strips: flat and low.
  if (box.max.y <= 0.16 && Math.max(size.x, size.z) > 6) return false;
  if (size.x > 120 && size.z > 120) return false; // sky dome / horizon
  if (size.y < 0.03) return false; // decals / ground paint
  const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
  if (mat && mat.side === THREE.BackSide) return false;
  if (mat && mat.transparent && (mat.opacity ?? 1) < 0.35) return false;
  return true;
}

/** Merge a group's blocking meshes into one AABB; null when nothing blocks. */
function mergedBox(group) {
  const box = new THREE.Box3();
  const tmp = new THREE.Box3();
  let any = false;
  group.updateMatrixWorld(true);
  group.traverse((obj) => {
    if (!obj.isMesh) return;
    tmp.setFromObject(obj);
    if (!isBlockingMesh(obj, tmp)) return;
    box.union(tmp);
    any = true;
  });
  if (!any || box.isEmpty()) return null;
  return box;
}

function boxToRec(box, id, kind, frontNormal, dressedNormals) {
  return {
    id, kind,
    min: [box.min.x, box.min.y, box.min.z],
    max: [box.max.x, box.max.y, box.max.z],
    frontNormal: frontNormal ?? null,
    dressedNormals: dressedNormals ?? [],
  };
}

function frontNormalFor(rotY) {
  return [Math.sin(rotY), 0, Math.cos(rotY)];
}
function dressedNormalsFor(rotY, sideDetail) {
  // Local +x maps to (cos, 0, -sin); local -x to its negative.
  const px = [Math.cos(rotY), 0, -Math.sin(rotY)];
  const nx = [-px[0], 0, -px[2]];
  const out = [];
  if (sideDetail === "right" || sideDetail === "both") out.push(px);
  if (sideDetail === "left" || sideDetail === "both") out.push(nx);
  return out;
}

/**
 * Build the episode's real geometry model from its world.ts.
 * Returns { boxes, rootGroup, streets, heroLots, hasStreetCall,
 * unreplayable, counts, errors }.
 * `boxes` are AABBs { id, kind, min[3], max[3], frontNormal, dressedNormals }
 * with kind in {house, pole, prop, counter, jar}. `rootGroup` is a real
 * THREE.Group of the same geometry for `auditCameraLineOfSight`.
 * Never throws for a missing/odd world file: it reports via
 * `unreplayable` / `errors` so callers can fail closed.
 */
// ================= [E-3-LOCAL-BUILDER-REPLAY] machinery =================
// AST-based replay (TypeScript compiler API — same precedent as
// qa_composition_registry's Root.tsx AST check). Parses the episode
// world.ts once, walks `create*World` + local `build*` bodies as
// statements, and emits AABBs for the geometry the old allowlist never
// saw. No execution of the episode module, no WebGL, no pixels.
const _e3Require = createRequire(import.meta.url);
const _e3Ts = _e3Require("typescript");

class _E3Unresolvable extends Error {}

const _E3_SUPPORTED_GEO = new Set([
  "BoxGeometry", "CylinderGeometry", "SphereGeometry", "ConeGeometry",
  "CircleGeometry", "PlaneGeometry", "TorusGeometry",
]);

function _e3ScopeEntries(scope) {
  const out = {};
  let o = scope;
  while (o && o !== Object.prototype) {
    for (const k of Object.keys(o)) if (!(k in out)) out[k] = o[k];
    o = Object.getPrototypeOf(o);
  }
  return out;
}

const _e3ConstCache = new Map();
function _e3ResolveConst(worldDir, name) {
  const key = `${worldDir}::${name}`;
  if (_e3ConstCache.has(key)) return _e3ConstCache.get(key);
  const v = resolveConstPos(worldDir, name);
  _e3ConstCache.set(key, v);
  return v;
}

/** Evaluate an AST expression node to a plain value (number | string |
 *  boolean | number[] | string[] | function). Unknown UPPERCASE
 *  identifiers resolve lazily via resolveConstPos (episode position
 *  consts live in story.ts / breakdown.ts). Anything else throws
 *  _E3Unresolvable — never a guess, never a phantom. */
function _e3Eval(node, ctx) {
  const ts = _e3Ts;
  const scope = ctx.scope;
  const worldDir = ctx.worldDir;
  const fail = (why) => { throw new _E3Unresolvable(why); };
  if (!node) fail("missing expression");
  switch (node.kind) {
    case ts.SyntaxKind.NumericLiteral: return Number(node.text);
    case ts.SyntaxKind.StringLiteral:
    case ts.SyntaxKind.NoSubstitutionTemplateLiteral: return node.text;
    case ts.SyntaxKind.TrueKeyword: return true;
    case ts.SyntaxKind.FalseKeyword: return false;
    case ts.SyntaxKind.NullKeyword: return null;
    case ts.SyntaxKind.Identifier: {
      const flat = _e3ScopeEntries(scope);
      if (node.text in flat) return flat[node.text];
      if (/^[A-Z]/.test(node.text)) {
        const v = _e3ResolveConst(worldDir, node.text);
        if (v !== null) { scope[node.text] = v; return v; }
      }
      fail(`unknown identifier '${node.text}'`);
      break;
    }
    case ts.SyntaxKind.ParenthesizedExpression:
    case ts.SyntaxKind.AsExpression:
    case ts.SyntaxKind.SatisfiesExpression:
    case ts.SyntaxKind.NonNullExpression:
    case ts.SyntaxKind.TypeAssertionExpression:
      return _e3Eval(node.expression, ctx);
    case ts.SyntaxKind.PrefixUnaryExpression: {
      const v = _e3Eval(node.operand, ctx);
      if (node.operator === ts.SyntaxKind.MinusToken) return -v;
      if (node.operator === ts.SyntaxKind.PlusToken) return +v;
      if (node.operator === ts.SyntaxKind.ExclamationToken) return !v;
      if (node.operator === ts.SyntaxKind.TildeToken) return ~v;
      fail(`unsupported prefix operator ${node.operator}`);
      break;
    }
    case ts.SyntaxKind.BinaryExpression: {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken) {
        const l = _e3Eval(node.left, ctx);
        return l ? _e3Eval(node.right, ctx) : l;
      }
      if (op === ts.SyntaxKind.BarBarToken) {
        const l = _e3Eval(node.left, ctx);
        return l ? l : _e3Eval(node.right, ctx);
      }
      if (op === ts.SyntaxKind.QuestionQuestionToken) {
        const l = _e3Eval(node.left, ctx);
        return l !== null && l !== undefined ? l : _e3Eval(node.right, ctx);
      }
      const l = _e3Eval(node.left, ctx);
      const r = _e3Eval(node.right, ctx);
      switch (op) {
        case ts.SyntaxKind.PlusToken: return l + r;
        case ts.SyntaxKind.MinusToken: return l - r;
        case ts.SyntaxKind.AsteriskToken: return l * r;
        case ts.SyntaxKind.SlashToken: return l / r;
        case ts.SyntaxKind.PercentToken: return l % r;
        case ts.SyntaxKind.AsteriskAsteriskToken: return l ** r;
        case ts.SyntaxKind.LessThanToken: return l < r;
        case ts.SyntaxKind.LessThanEqualsToken: return l <= r;
        case ts.SyntaxKind.GreaterThanToken: return l > r;
        case ts.SyntaxKind.GreaterThanEqualsToken: return l >= r;
        case ts.SyntaxKind.EqualsEqualsToken: return l == r; // eslint-disable-line eqeqeq
        case ts.SyntaxKind.EqualsEqualsEqualsToken: return l === r;
        case ts.SyntaxKind.ExclamationEqualsToken: return l != r; // eslint-disable-line eqeqeq
        case ts.SyntaxKind.ExclamationEqualsEqualsToken: return l !== r;
        case ts.SyntaxKind.BarToken: return l | r;
        case ts.SyntaxKind.AmpersandToken: return l & r;
        case ts.SyntaxKind.CaretToken: return l ^ r;
        case ts.SyntaxKind.LessThanLessThanToken: return l << r;
        case ts.SyntaxKind.GreaterThanGreaterThanToken: return l >> r;
        case ts.SyntaxKind.GreaterThanGreaterThanGreaterThanToken: return l >>> r;
        default: fail(`unsupported binary operator ${op}`);
      }
      break;
    }
    case ts.SyntaxKind.ConditionalExpression:
      return _e3Eval(node.condition, ctx) ? _e3Eval(node.whenTrue, ctx) : _e3Eval(node.whenFalse, ctx);
    case ts.SyntaxKind.ArrayLiteralExpression: {
      const out = [];
      for (const el of node.elements) {
        if (ts.isOmittedExpression(el)) { out.push(undefined); continue; }
        out.push(_e3Eval(el, ctx));
      }
      return out;
    }
    case ts.SyntaxKind.PropertyAccessExpression: {
      if (ts.isIdentifier(node.expression) && node.expression.text === "Math") {
        const v = Math[node.name.text];
        if (v === undefined) fail(`Math.${node.name.text} does not exist`);
        return v;
      }
      const obj = _e3Eval(node.expression, ctx);
      if (Array.isArray(obj)) {
        if (node.name.text === "length") return obj.length;
        // Vector3 values are stored as plain [x, y, z] arrays: .x/.y/.z
        // must read the matching index (buildKembangApi `dir.x`).
        const ai = { x: 0, y: 1, z: 2 }[node.name.text];
        if (ai !== undefined && ai < obj.length) return obj[ai];
      }
      if (obj !== null && typeof obj === "object" && node.name.text in obj) return obj[node.name.text];
      fail(`cannot read property '${node.name.text}'`);
      break;
    }
    case ts.SyntaxKind.ElementAccessExpression: {
      const obj = _e3Eval(node.expression, ctx);
      const idx = _e3Eval(node.argumentExpression, ctx);
      if (obj !== null && typeof obj === "object" && idx in obj) return obj[idx];
      fail("element access on non-indexable value");
      break;
    }
    case ts.SyntaxKind.CallExpression: {
      if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression) &&
        node.expression.expression.text === "Math") {
        const fn = Math[node.expression.name.text];
        if (typeof fn !== "function") fail(`Math.${node.expression.name.text} is not a function`);
        return fn(...node.arguments.map((a) => _e3Eval(a, ctx)));
      }
      if (ts.isIdentifier(node.expression)) {
        const flat = _e3ScopeEntries(scope);
        const fn = flat[node.expression.text];
        if (typeof fn === "function") return fn(...node.arguments.map((a) => _e3Eval(a, ctx)));
      }
      fail(`cannot call '${node.expression.getText(ctx.sf)}'`);
      break;
    }
    case ts.SyntaxKind.TemplateExpression: {
      let s = node.head.text;
      for (const span of node.templateSpans) {
        s += String(_e3Eval(span.expression, ctx)) + span.literal.text;
      }
      return s;
    }
    case ts.SyntaxKind.NewExpression: {
      if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression) &&
        node.expression.expression.text === "THREE" && node.expression.name.text === "Vector3") {
        const vals = node.arguments.map((a) => _e3Num(a, ctx));
        return [vals[0] ?? 0, vals[1] ?? 0, vals[2] ?? 0];
      }
      fail("cannot evaluate 'new' expression");
      break;
    }
    default:
      fail(`unsupported expression kind ${ts.SyntaxKind[node.kind]}`);
  }
  throw new _E3Unresolvable("unreachable");
}

function _e3Num(node, ctx) {
  const v = _e3Eval(node, ctx);
  if (typeof v !== "number" || Number.isNaN(v)) throw new _E3Unresolvable(`not a number: ${node.getText(ctx.sf).slice(0, 60)}`);
  return v;
}

function _e3Vec(node, ctx) {
  const v = _e3Eval(node, ctx);
  if (Array.isArray(v) && v.length >= 3 && v.slice(0, 3).every((x) => typeof x === "number")) return [v[0], v[1], v[2]];
  throw new _E3Unresolvable(`not a vec3: ${node.getText(ctx.sf).slice(0, 60)}`);
}

/** Local AABB of a geometry literal, in mesh-local coords. */
function _e3GeoBoxNodes(geo, argNodes, ctx) {
  const n = (i, def = 0) => (i < argNodes.length ? _e3Num(argNodes[i], ctx) : def);
  switch (geo) {
    case "BoxGeometry": { const w = n(0), h = n(1), d = n(2); return { min: [-w / 2, -h / 2, -d / 2], max: [w / 2, h / 2, d / 2] }; }
    case "CylinderGeometry": { const r = Math.max(n(0), n(1)), h = n(2); return { min: [-r, -h / 2, -r], max: [r, h / 2, r] }; }
    case "SphereGeometry": { const r = n(0); return { min: [-r, -r, -r], max: [r, r, r] }; }
    case "ConeGeometry": { const r = n(0), h = n(1); return { min: [-r, -h / 2, -r], max: [r, h / 2, r] }; }
    case "CircleGeometry": { const r = n(0); return { min: [-r, -r, -0.005], max: [r, r, 0.005] }; }
    case "PlaneGeometry": { const w = n(0), h = n(1); return { min: [-w / 2, -h / 2, -0.01], max: [w / 2, h / 2, 0.01] }; }
    case "TorusGeometry": { const R = n(0), r = n(1); return { min: [-(R + r), -(R + r), -r], max: [R + r, R + r, r] }; }
    default: throw new _E3Unresolvable(`unsupported geometry ${geo}`);
  }
}

/** "opaque" | {transparent, opacity} | "additive" from material source text. */
function _e3ClassifyMaterial(matText) {
  const t = matText || "";
  if (/AdditiveBlending/.test(t)) return { material: "additive", opacity: 1 };
  if (/transparent\s*:\s*true/.test(t)) {
    const om = /opacity\s*:\s*([\d.]+)/.exec(t);
    return { material: "transparent", opacity: om ? Number(om[1]) : 1 };
  }
  return { material: "opaque", opacity: 1 };
}

/** Transform an AABB's 8 corners by pos + Euler/quaternion + scale. */
function _e3XformBox(box, t) {
  const pos = t.pos || [0, 0, 0];
  const scale = t.scale || [1, 1, 1];
  const quat = t.quat
    ? new THREE.Quaternion(t.quat[0], t.quat[1], t.quat[2], t.quat[3])
    : new THREE.Quaternion().setFromEuler(new THREE.Euler(t.rot?.[0] || 0, t.rot?.[1] || 0, t.rot?.[2] || 0, "XYZ"));
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(pos[0], pos[1], pos[2]),
    quat,
    new THREE.Vector3(scale[0], scale[1], scale[2]),
  );
  const out = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  for (let xi = 0; xi < 2; xi++)
    for (let yi = 0; yi < 2; yi++)
      for (let zi = 0; zi < 2; zi++) {
        const v = new THREE.Vector3(
          xi ? box.max[0] : box.min[0],
          yi ? box.max[1] : box.min[1],
          zi ? box.max[2] : box.min[2],
        ).applyMatrix4(m);
        for (let a = 0; a < 3; a++) {
          out.min[a] = Math.min(out.min[a], v.getComponent(a));
          out.max[a] = Math.max(out.max[a], v.getComponent(a));
        }
      }
  return out;
}

function _e3Mulberry32(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function _e3NewGroup() {
  return { boxes: [], glb: null, pos: [0, 0, 0], rot: [0, 0, 0], quat: null, scale: [1, 1, 1], mergedInto: null, emitted: false };
}
function _e3NewMesh(geo, material, opacity) {
  return { geo, pos: [0, 0, 0], rot: [0, 0, 0], quat: null, scale: [1, 1, 1], material, opacity, children: [] };
}

function _e3Line(ctx, node) {
  return ctx.sf.getLineAndCharacterOfPosition(node.getStart(ctx.sf)).line + 1;
}

/** Parse `new THREE.Mesh(geo, mat)` into a mesh entry (or null + problem). */
function _e3ParseMeshInit(node, ctx) {
  const ts = _e3Ts;
  const args = node.arguments || [];
  const geoArg = args[0];
  if (!geoArg || !ts.isNewExpression(geoArg) || !ts.isPropertyAccessExpression(geoArg.expression) ||
    !ts.isIdentifier(geoArg.expression.expression) || geoArg.expression.expression.text !== "THREE") {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: Mesh geometry is not a literal 'new THREE.<Geo>Geometry(...)'`);
    return null;
  }
  const geo = geoArg.expression.name.text;
  if (!_E3_SUPPORTED_GEO.has(geo)) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: unsupported geometry ${geo}`);
    return null;
  }
  let box;
  try {
    box = _e3GeoBoxNodes(geo, [...(geoArg.arguments || [])], ctx);
  } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: ${geo} dims unresolvable (${e.message})`);
    return null;
  }
  const matArg = args[1];
  let matText = "";
  if (matArg) {
    if (ts.isIdentifier(matArg)) matText = ctx.defText[matArg.text] || "";
    else matText = matArg.getText(ctx.sf);
  }
  const { material, opacity } = _e3ClassifyMaterial(matText);
  return _e3NewMesh(box, material, opacity);
}

/** Factory call box()/cyl()/strut() -> mesh entry (or null + problem). */
function _e3ParseFactoryCall(node, ctx) {
  const ts = _e3Ts;
  const fname = node.expression.text;
  const args = [...(node.arguments || [])];
  try {
    if (fname === "box") {
      const w = _e3Num(args[0], ctx), h = _e3Num(args[1], ctx), d = _e3Num(args[2], ctx);
      const x = args.length > 4 ? _e3Num(args[4], ctx) : 0;
      const y = args.length > 5 ? _e3Num(args[5], ctx) : 0;
      const z = args.length > 6 ? _e3Num(args[6], ctx) : 0;
      const m = _e3NewMesh({ min: [-w / 2, -h / 2, -d / 2], max: [w / 2, h / 2, d / 2] }, "opaque", 1);
      m.pos = [x, y, z];
      return m;
    }
    if (fname === "cyl") {
      const r = Math.max(_e3Num(args[0], ctx), _e3Num(args[1], ctx));
      const h = _e3Num(args[2], ctx);
      const x = args.length > 4 ? _e3Num(args[4], ctx) : 0;
      const y = args.length > 5 ? _e3Num(args[5], ctx) : 0;
      const z = args.length > 6 ? _e3Num(args[6], ctx) : 0;
      const m = _e3NewMesh({ min: [-r, -h / 2, -r], max: [r, h / 2, r] }, "opaque", 1);
      m.pos = [x, y, z];
      return m;
    }
    if (fname === "strut") {
      const a = _e3Vec(args[0], ctx), b = _e3Vec(args[1], ctx), r = _e3Num(args[2], ctx);
      const m = _e3NewMesh({
        min: [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r],
        max: [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r],
      }, "opaque", 1);
      return m;
    }
  } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: ${fname}() args unresolvable (${e.message})`);
    return null;
  }
  return null;
}

/** Object-literal field lookup: `{ ..., field: <expr>, ... }` -> initializer node or null. */
function _e3ObjField(objNode, field) {
  const ts = _e3Ts;
  if (!objNode || !ts.isObjectLiteralExpression(objNode)) return null;
  for (const p of objNode.properties) {
    if (ts.isPropertyAssignment(p) && p.name && p.name.text === field) return p.initializer;
  }
  return null;
}

/** placeCC0Model(assets.glbs.<key>, opts) -> GLB group entry (or null + problem). */
function _e3ParseGlbCall(node, ctx) {
  const ts = _e3Ts;
  const args = [...(node.arguments || [])];
  const assetArg = args[0];
  let key = null;
  if (assetArg && ts.isPropertyAccessExpression(assetArg) && ts.isPropertyAccessExpression(assetArg.expression) &&
    ts.isIdentifier(assetArg.expression.expression) && assetArg.expression.expression.text === "assets" &&
    assetArg.expression.name.text === "glbs") {
    key = assetArg.name.text;
  }
  if (!key) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: placeCC0Model asset is not assets.glbs.<key>`);
    return null;
  }
  const opts = args[1];
  let pos = [0, 0, 0];
  let targetHeight;
  let scale = 1;
  let rotX = 0, rotY = 0, rotZ = 0;
  try {
    const posNode = _e3ObjField(opts, "pos");
    if (posNode) pos = _e3Vec(posNode, ctx);
    const thNode = _e3ObjField(opts, "targetHeight");
    if (thNode) targetHeight = _e3Num(thNode, ctx);
    const sNode = _e3ObjField(opts, "scale");
    if (sNode) scale = _e3Num(sNode, ctx);
    const rxNode = _e3ObjField(opts, "rotX");
    if (rxNode) rotX = _e3Num(rxNode, ctx);
    const ryNode = _e3ObjField(opts, "rotY");
    if (ryNode) rotY = _e3Num(ryNode, ctx);
    const rzNode = _e3ObjField(opts, "rotZ");
    if (rzNode) rotZ = _e3Num(rzNode, ctx);
  } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: placeCC0Model opts unresolvable (${e.message})`);
    return null;
  }
  // Resolve the key to a file: `key: "...glb"` in world.ts, else glbRegistry.ts.
  const findIn = (txt) => {
    const m = txt.match(new RegExp(`${key}\\s*:\\s*"([^"]+\\.glb)"`));
    return m ? m[1] : null;
  };
  let rel = findIn(ctx.worldTxt);
  if (!rel) {
    const regPath = path.join(ctx.repoRoot, "src", "core", "glbRegistry.ts");
    if (fs.existsSync(regPath)) rel = findIn(fs.readFileSync(regPath, "utf8"));
  }
  if (!rel) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: GLB asset '${key}' does not resolve to a file under public/`);
    return null;
  }
  let file = null;
  for (const cand of [path.join(ctx.repoRoot, "public", rel), path.join(ctx.repoRoot, "public", "models", rel)]) {
    if (fs.existsSync(cand)) { file = cand; break; }
  }
  if (!file) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: GLB file not found for '${key}' (${rel})`);
    return null;
  }
  let local;
  try {
    const bbox = parseGlbBbox(file);
    local = applyPlaceTransform(bbox, { targetHeight, scale, pos: [0, 0, 0] });
  } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: GLB bbox unreadable for '${key}' (${e.message})`);
    return null;
  }
  const g = _e3NewGroup();
  g.glb = { min: local.min, max: local.max };
  g.pos = pos;
  g.rot = [rotX, rotY, rotZ];
  return g;
}

/** createRaffiaStrand / createTexturedDate -> analytic single-box group. */
function _e3ParseAnalyticCoreCall(node, ctx) {
  const ts = _e3Ts;
  const fname = node.expression.text;
  const opts = node.arguments[0];
  try {
    if (fname === "createRaffiaStrand") {
      const lenNode = _e3ObjField(opts, "length");
      const rNode = _e3ObjField(opts, "radius");
      const len = lenNode ? _e3Num(lenNode, ctx) : 0.36;
      const r = rNode ? _e3Num(rNode, ctx) : 0.0028;
      const h = 0.004 + r;
      const g = _e3NewGroup();
      g.boxes.push({ min: [-len / 2, -h, -h], max: [len / 2, h, h], material: "opaque", opacity: 1, source: null });
      return g;
    }
    if (fname === "createTexturedDate") {
      const rNode = _e3ObjField(opts, "radius");
      const sNode = _e3ObjField(opts, "squash");
      const r = rNode ? _e3Num(rNode, ctx) : 0.034;
      const sq = sNode ? _e3Vec(sNode, ctx) : [1, 1, 1];
      const g = _e3NewGroup();
      g.boxes.push({ min: [-r * sq[0], -r * sq[1], -r * sq[2]], max: [r * sq[0], r * sq[1], r * sq[2]], material: "opaque", opacity: 1, source: null });
      return g;
    }
  } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: ${fname} opts unresolvable (${e.message})`);
    return null;
  }
  return null;
}

// ---- statement walker ----
function _e3VecArg(node, ctx) {
  const ts = _e3Ts;
  if (ts.isNewExpression(node)) {
    const vals = [...node.arguments].map((a) => _e3Num(a, ctx));
    return [vals[0] ?? 0, vals[1] ?? 0, vals[2] ?? 0];
  }
  return _e3Vec(node, ctx);
}

function _e3MeshBoxes(mesh) {
  const out = [];
  const wb = _e3XformBox(mesh.geo, mesh);
  out.push({ min: wb.min, max: wb.max, material: mesh.material, opacity: mesh.opacity, source: null });
  for (const c of mesh.children) {
    const cb = _e3XformBox(c, mesh);
    out.push({ min: cb.min, max: cb.max, material: c.material, opacity: c.opacity, source: c.source || null });
  }
  return out;
}

function _e3GroupBoxes(g) {
  const out = [];
  for (const b of g.boxes) {
    const wb = _e3XformBox(b, g);
    out.push({ min: wb.min, max: wb.max, material: b.material, opacity: b.opacity, source: b.source || null });
  }
  if (g.glb) {
    const wb = _e3XformBox(g.glb, g);
    out.push({ min: wb.min, max: wb.max, material: "opaque", opacity: 1, source: null });
  }
  return out;
}

/** Resolve an `.add(...)` argument to an item, or null (skip / problem recorded). */
function _e3ResolveItem(node, ctx) {
  const ts = _e3Ts;
  if (ts.isNewExpression(node)) {
    if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "THREE" && node.expression.name.text === "Mesh") {
      const m = _e3ParseMeshInit(node, ctx);
      return m ? { kind: "mesh", entry: m } : null;
    }
    return null; // other `new X` inline (lights, ...) — not geometry
  }
  if (ts.isCallExpression(node)) {
    const callee = node.expression;
    if (ts.isIdentifier(callee)) {
      const fname = callee.text;
      if (fname === "box" || fname === "cyl" || fname === "strut") {
        const m = _e3ParseFactoryCall(node, ctx);
        return m ? { kind: "mesh", entry: m } : null;
      }
      if (/^build/.test(fname)) {
        const args = [...node.arguments].map((a) => { try { return _e3Eval(a, ctx); } catch { return null; } });
        const res = _e3ReplayBuilder(ctx, fname, args);
        if (!res.modelled) _e3NoteUnmodelled(ctx, fname, `nested builder ${fname} has no complete model`);
        const g = _e3NewGroup();
        g.boxes = res.boxes;
        return { kind: "group", entry: g };
      }
      if (fname === "placeCC0Model") {
        const g = _e3ParseGlbCall(node, ctx);
        return g ? { kind: "group", entry: g } : null;
      }
      if (fname === "createRaffiaStrand" || fname === "createTexturedDate") {
        const g = _e3ParseAnalyticCoreCall(node, ctx);
        return g ? { kind: "group", entry: g } : null;
      }
      if (fname === "createHorizonEnvironment") {
        // Far-field scenery (L122): background silhouettes, never an
        // occluder in the raycast model — out of scope by design, note
        // only. Any OTHER unknown call stays a problem (fail-closed).
        ctx.notes.push(`line ${_e3Line(ctx, node)}: far-field builder ${fname}() not replayed (background scenery, out of scope)`);
        return null;
      }
      ctx.problems.push(`line ${_e3Line(ctx, node)}: cannot replay call '${fname}(...)'`);
      return null;
    }
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === "clone" && ts.isIdentifier(callee.expression)) {
      const src = callee.expression.text;
      if (ctx.meshes[src]) {
        return { kind: "mesh", entry: { ...ctx.meshes[src], children: ctx.meshes[src].children.map((x) => ({ ...x })) } };
      }
      if (ctx.groups[src]) {
        return { kind: "group", entry: { ...ctx.groups[src], boxes: ctx.groups[src].boxes.map((b) => ({ ...b, min: [...b.min], max: [...b.max] })) } };
      }
      return null;
    }
    return null;
  }
  if (ts.isIdentifier(node)) {
    const name = node.text;
    if (ctx.meshes[name]) return { kind: "mesh", entry: ctx.meshes[name] };
    if (ctx.groups[name]) return { kind: "group", entry: ctx.groups[name], storedName: name };
    if (ctx.nonGeo.has(name)) return null;
    ctx.problems.push(`line ${_e3Line(ctx, node)}: cannot replay '${name}' added to a group`);
    return null;
  }
  return null;
}

function _e3HandleAdd(targetName, argNodes, ctx) {
  for (const arg of argNodes) {
    const item = _e3ResolveItem(arg, ctx);
    if (!item) continue;
    const boxes = item.kind === "mesh" ? _e3MeshBoxes(item.entry) : item.kind === "group" ? _e3GroupBoxes(item.entry) : item.boxes;
    for (const b of boxes) {
      if (!b.source) b.source = ctx.builderName ? `local:${ctx.builderName}` : `local:${targetName}`;
    }
    if (ctx.meshes[targetName]) {
      ctx.meshes[targetName].children.push(...boxes);
      continue;
    }
    const target = ctx.groups[targetName];
    if (!target) {
      ctx.problems.push(`add target '${targetName}' is not a known group`);
      continue;
    }
    target.boxes.push(...boxes);
    if (item.kind === "group" && item.storedName && ctx.groups[item.storedName]) {
      ctx.groups[item.storedName].mergedInto = targetName;
    }
  }
}

/** Route an unmodelled builder: a defined-but-failed builder is a real
 * problem (its boxes were dropped — fail-closed); an imported builder
 * (no definition in world.ts, e.g. buildDalilCutaway from ./cutaway) is
 * out of scope for this replay — note only, so a healthy episode does
 * not trip [OCCLUSION_MODEL_EMPTY]/[SIGHTLINE_MODEL_EMPTY]. */
function _e3NoteUnmodelled(ctx, name, detail) {
  if (ctx.builderDefs.has(name)) ctx.problems.push(detail);
  else ctx.notes.push(detail);
}

function _e3ReplayBuilder(ctx, name, argValues) {
  const cacheKey = `${name}::${JSON.stringify(argValues, (k, v) => (typeof v === "function" ? "fn" : v))}`;
  if (ctx.builderCache.has(cacheKey)) {
    const h = ctx.builderCache.get(cacheKey);
    return { boxes: h.boxes.map((b) => ({ ...b, min: [...b.min], max: [...b.max] })), problems: [...h.problems], modelled: h.modelled };
  }
  const problems = [];
  const def = ctx.builderDefs.get(name);
  if (!def) {
    problems.push(`${name}: definition not found in world.ts`);
    const r = { boxes: [], problems, modelled: false };
    ctx.builderCache.set(cacheKey, r);
    if (!ctx.coverage.some((c) => c.name === name)) {
      ctx.coverage.push({ name, modelled: false, boxes: 0, skipped: [...problems] });
    }
    return r;
  }
  const sub = {
    ...ctx,
    scope: {}, defText: {}, meshes: {}, groups: {}, nonGeo: new Set(),
    problems: [], builderName: name, returnGroup: null,
  };
  def.params.forEach((p, idx) => {
    if (idx < argValues.length && argValues[idx] !== undefined && argValues[idx] !== null) sub.scope[p] = argValues[idx];
  });
  try {
    walkStatements(def.bodyStatements, sub);
  } catch (e) {
    problems.push(`${name}: walk threw: ${e.message}`);
  }
  problems.push(...sub.problems);
  const rootName = sub.returnGroup || Object.keys(sub.groups)[0];
  const boxes = rootName && sub.groups[rootName] ? sub.groups[rootName].boxes : [];
  const modelled = problems.length === 0;
  // Fail-closed at the model level: a builder whose replay hit ANY
  // problem contributes NO boxes — a partial model (e.g. cones stuck at
  // the builder origin because their position failed to resolve) is a
  // phantom occluder, worse than a missing builder. The coverage entry
  // below still records modelled:false + the reasons, so the
  // [RAYCAST_COVERAGE] audit can see it.
  const keptBoxes = modelled ? boxes : [];
  if (!ctx.coverage.some((c) => c.name === name)) {
    ctx.coverage.push({ name, modelled, boxes: keptBoxes.length, skipped: [...new Set(problems)] });
  }
  const res = { boxes: keptBoxes.map((b) => ({ ...b, min: [...b.min], max: [...b.max] })), problems, modelled };
  ctx.builderCache.set(cacheKey, res);
  return res;
}

function _e3HandleDecl(decl, ctx, stmts, idx) {
  const ts = _e3Ts;
  if (!ts.isIdentifier(decl.name)) return; // destructuring — not a geometry var
  const name = decl.name.text;
  const init = decl.initializer;
  if (!init) return;
  ctx.defText[name] = init.getText(ctx.sf);
  if (ts.isArrowFunction(init)) {
    const bodyText = init.body.getText(ctx.sf);
    if (name === "mk") {
      const pm = /(\w+)\.add\(\s*g\s*\)/.exec(bodyText);
      ctx.mk = { parent: pm ? pm[1] : "ambient" };
      return;
    }
    if (bodyText.includes("0x6d2b79f5")) {
      let seed = null;
      for (let j = idx - 1; j >= 0; j--) {
        const st = stmts[j];
        if (!ts.isVariableStatement(st)) continue;
        for (const d of st.declarationList.declarations) {
          if (!ts.isIdentifier(d.name) || !d.initializer || !ts.isNumericLiteral(d.initializer)) continue;
          if (bodyText.includes(d.name.text)) { seed = Number(d.initializer.text); break; }
        }
        if (seed !== null) break;
      }
      if (seed !== null) { ctx.scope[name] = _e3Mulberry32(seed); return; }
      ctx.problems.push(`line ${_e3Line(ctx, decl)}: seeded RNG '${name}' has no resolvable seed`);
      return;
    }
    ctx.nonGeo.add(name);
    return;
  }
  if (ts.isNewExpression(init)) {
    const expr = init.expression;
    if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression) && expr.expression.text === "THREE") {
      const cname = expr.name.text;
      if (cname === "Group") { ctx.groups[name] = _e3NewGroup(); return; }
      if (cname === "Mesh") {
        const m = _e3ParseMeshInit(init, ctx);
        if (m) ctx.meshes[name] = m;
        return;
      }
      if (cname === "Vector3") {
        try {
          const vals = [...init.arguments].map((a) => _e3Num(a, ctx));
          ctx.scope[name] = [vals[0] ?? 0, vals[1] ?? 0, vals[2] ?? 0];
        } catch (e) { ctx.problems.push(`line ${_e3Line(ctx, decl)}: Vector3 unresolvable (${e.message})`); }
        return;
      }
      ctx.nonGeo.add(name);
      return;
    }
    ctx.nonGeo.add(name);
    return;
  }
  if (ts.isCallExpression(init)) {
    const callee = init.expression;
    if (ts.isIdentifier(callee)) {
      const fname = callee.text;
      if (fname === "box" || fname === "cyl" || fname === "strut") {
        const m = _e3ParseFactoryCall(init, ctx);
        if (m) ctx.meshes[name] = m;
        return;
      }
      if (/^build/.test(fname)) {
        const args = [...init.arguments].map((a) => { try { return _e3Eval(a, ctx); } catch { return null; } });
        const res = _e3ReplayBuilder(ctx, fname, args);
        if (!res.modelled) _e3NoteUnmodelled(ctx, fname, `nested builder ${fname} has no complete model`);
        const g = _e3NewGroup();
        g.boxes = res.boxes;
        ctx.groups[name] = g;
        return;
      }
      if (fname === "placeCC0Model") {
        const g = _e3ParseGlbCall(init, ctx);
        ctx.groups[name] = g || _e3NewGroup();
        return;
      }
      if (fname === "createRaffiaStrand" || fname === "createTexturedDate") {
        const g = _e3ParseAnalyticCoreCall(init, ctx);
        ctx.groups[name] = g || _e3NewGroup();
        return;
      }
      try { ctx.scope[name] = _e3Eval(init, ctx); return; } catch { ctx.nonGeo.add(name); return; }
    }
    if (ts.isPropertyAccessExpression(callee)) {
      if (callee.name.text === "clone" && ts.isIdentifier(callee.expression)) {
        const src = callee.expression.text;
        if (ctx.meshes[src]) { ctx.meshes[name] = { ...ctx.meshes[src], children: ctx.meshes[src].children.map((x) => ({ ...x })) }; return; }
        if (ctx.groups[src]) { ctx.groups[name] = { ...ctx.groups[src], boxes: ctx.groups[src].boxes.map((b) => ({ ...b, min: [...b.min], max: [...b.max] })) }; return; }
        return;
      }
      if (callee.name.text === "normalize" && ts.isNewExpression(callee.expression)) {
        try {
          const vals = [...callee.expression.arguments].map((a) => _e3Num(a, ctx));
          const l = Math.hypot(vals[0] ?? 0, vals[1] ?? 0, vals[2] ?? 0) || 1;
          ctx.scope[name] = [(vals[0] ?? 0) / l, (vals[1] ?? 0) / l, (vals[2] ?? 0) / l];
        } catch (e) { ctx.problems.push(`line ${_e3Line(ctx, decl)}: normalize unresolvable (${e.message})`); }
        return;
      }
      try { ctx.scope[name] = _e3Eval(init, ctx); return; } catch { ctx.nonGeo.add(name); return; }
    }
    try { ctx.scope[name] = _e3Eval(init, ctx); return; } catch { ctx.nonGeo.add(name); return; }
  }
  try { ctx.scope[name] = _e3Eval(init, ctx); return; }
  catch { ctx.nonGeo.add(name); return; }
}

function _e3WalkBody(bodyNode, ctx) {
  const ts = _e3Ts;
  if (ts.isBlock(bodyNode)) { walkStatements(bodyNode.statements, ctx); return; }
  walkStatements([bodyNode], ctx);
}

function _e3HandleFor(node, ctx) {
  const ts = _e3Ts;
  const init = node.initializer;
  const cond = node.condition;
  const incr = node.incrementor;
  if (!init || !ts.isVariableDeclarationList(init) || init.declarations.length !== 1) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: unsupported for-loop initializer`);
    return;
  }
  const decl = init.declarations[0];
  if (!ts.isIdentifier(decl.name) || !decl.initializer) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: unsupported for-loop variable`);
    return;
  }
  const varName = decl.name.text;
  let i0;
  try { i0 = _e3Num(decl.initializer, ctx); } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: for-loop init unresolvable (${e.message})`);
    return;
  }
  if (!cond || !ts.isBinaryExpression(cond) || !ts.isIdentifier(cond.left) || cond.left.text !== varName) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: unsupported for-loop condition`);
    return;
  }
  const op = cond.operatorToken.kind;
  const stepOf = () => {
    if (!incr) return 1;
    if (ts.isPostfixUnaryExpression(incr)) return incr.operator === ts.SyntaxKind.PlusPlusToken ? 1 : -1;
    if (ts.isBinaryExpression(incr)) {
      if (incr.operatorToken.kind === ts.SyntaxKind.PlusEqualsToken) return _e3Num(incr.right, ctx);
      if (incr.operatorToken.kind === ts.SyntaxKind.MinusEqualsToken) return -_e3Num(incr.right, ctx);
    }
    return 1;
  };
  const test = (iVal) => {
    const limit = _e3Num(cond.right, ctx);
    if (op === ts.SyntaxKind.LessThanToken) return iVal < limit;
    if (op === ts.SyntaxKind.LessThanEqualsToken) return iVal <= limit;
    if (op === ts.SyntaxKind.GreaterThanToken) return iVal > limit;
    if (op === ts.SyntaxKind.GreaterThanEqualsToken) return iVal >= limit;
    return false;
  };
  let count = 0;
  for (let iVal = i0; test(iVal) && count < 500; iVal += stepOf(), count++) {
    const sub = { ...ctx, scope: Object.create(ctx.scope) };
    sub.scope[varName] = iVal;
    _e3WalkBody(node.statement, sub);
  }
  if (count >= 500) ctx.problems.push(`line ${_e3Line(ctx, node)}: for-loop exceeded 500 iterations (capped)`);
}

function _e3HandleForOf(node, ctx) {
  const ts = _e3Ts;
  const init = node.initializer;
  if (!ts.isVariableDeclarationList(init) || init.declarations.length !== 1) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: unsupported for-of initializer`);
    return;
  }
  const decl = init.declarations[0];
  let arr;
  try { arr = _e3Eval(node.expression, ctx); } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: for-of expression unresolvable (${e.message})`);
    return;
  }
  if (!Array.isArray(arr)) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: for-of over non-array`);
    return;
  }
  let count = 0;
  for (const el of arr) {
    if (count++ >= 500) { ctx.problems.push(`line ${_e3Line(ctx, node)}: for-of exceeded 500 iterations (capped)`); break; }
    const sub = { ...ctx, scope: Object.create(ctx.scope) };
    if (ts.isIdentifier(decl.name)) {
      sub.scope[decl.name.text] = el;
    } else if (ts.isArrayBindingPattern(decl.name)) {
      decl.name.elements.forEach((elm, ei) => {
        if (ts.isBindingElement(elm) && ts.isIdentifier(elm.name) && Array.isArray(el)) sub.scope[elm.name.text] = el[ei];
      });
    } else {
      ctx.problems.push(`line ${_e3Line(ctx, node)}: unsupported for-of binding pattern`);
      return;
    }
    _e3WalkBody(node.statement, sub);
  }
}

function _e3HandleForEach(arrayName, cbNode, ctx) {
  const ts = _e3Ts;
  const arr = _e3ScopeEntries(ctx.scope)[arrayName];
  if (!Array.isArray(arr)) {
    ctx.problems.push(`forEach over non-array '${arrayName}'`);
    return;
  }
  if (!cbNode || !ts.isArrowFunction(cbNode) || !cbNode.body || !ts.isBlock(cbNode.body)) {
    ctx.problems.push(`forEach callback is not a block arrow function`);
    return;
  }
  const params = cbNode.parameters;
  arr.forEach((el, idx) => {
    const sub = { ...ctx, scope: Object.create(ctx.scope) };
    const p0 = params[0];
    if (p0) {
      if (ts.isArrayBindingPattern(p0.name) && Array.isArray(el)) {
        p0.name.elements.forEach((elm, ei) => {
          if (ts.isBindingElement(elm) && ts.isIdentifier(elm.name)) sub.scope[elm.name.text] = el[ei];
        });
      } else if (ts.isIdentifier(p0.name)) {
        sub.scope[p0.name.text] = el;
      }
    }
    const p1 = params[1];
    if (p1 && ts.isIdentifier(p1.name)) sub.scope[p1.name.text] = idx;
    walkStatements(cbNode.body.statements, sub);
  });
}

function _e3HandleMkCall(node, ctx) {
  const ts = _e3Ts;
  const args = [...node.arguments];
  if (args.length < 3) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: mk() needs (name, pos, build)`);
    return;
  }
  let name = null;
  try { name = _e3Eval(args[0], ctx); } catch { /* keep null */ }
  let pos = [0, 0, 0];
  try { pos = _e3Vec(args[1], ctx); } catch (e) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: mk() pos unresolvable (${e.message})`);
    return;
  }
  const cb = args[2];
  if (!ts.isArrowFunction(cb) || !cb.body || !ts.isBlock(cb.body)) {
    ctx.problems.push(`line ${_e3Line(ctx, node)}: mk() callback is not a block arrow function`);
    return;
  }
  const paramName = cb.parameters[0] && ts.isIdentifier(cb.parameters[0].name) ? cb.parameters[0].name.text : "g";
  const sub = {
    ...ctx,
    scope: Object.create(ctx.scope), meshes: {}, groups: {}, defText: {}, nonGeo: new Set(),
    problems: [], builderName: `mk:${name ?? "?"}`,
  };
  sub.groups[paramName] = _e3NewGroup();
  walkStatements(cb.body.statements, sub);
  const g = sub.groups[paramName];
  if (g) {
    const parent = ctx.groups[ctx.mk.parent];
    if (parent) {
      for (const b of g.boxes) {
        const wb = _e3XformBox(b, { pos, rot: [0, 0, 0], scale: [1, 1, 1] });
        parent.boxes.push({ min: wb.min, max: wb.max, material: b.material, opacity: b.opacity, source: b.source || `local:mk:${name ?? "?"}` });
      }
    } else {
      ctx.problems.push(`line ${_e3Line(ctx, node)}: mk() parent group '${ctx.mk.parent}' not found`);
    }
  }
  ctx.problems.push(...sub.problems.map((p) => `mk:${name ?? "?"}: ${p}`));
}

function _e3HandleExprStatement(expr, ctx) {
  const ts = _e3Ts;
  if (ts.isCallExpression(expr)) {
    const callee = expr.expression;
    if (ts.isIdentifier(callee)) {
      if (callee.text === "mk" && ctx.mk) { _e3HandleMkCall(expr, ctx); return; }
      if (/^build/.test(callee.text)) {
        const args = [...expr.arguments].map((a) => { try { return _e3Eval(a, ctx); } catch { return null; } });
        const res = _e3ReplayBuilder(ctx, callee.text, args);
        if (!res.modelled) {
          _e3NoteUnmodelled(ctx, callee.text, `builder ${callee.text} has no model in buildModel() (imported, not defined in world.ts)`);
        } else {
          const first = expr.arguments[0];
          if (first && ts.isIdentifier(first) && ctx.groups[first.text]) {
            ctx.groups[first.text].boxes.push(...res.boxes);
          }
        }
        return;
      }
      return; // log(...) etc.
    }
    if (ts.isPropertyAccessExpression(callee)) {
      if (callee.name.text === "add" && ts.isIdentifier(callee.expression)) {
        _e3HandleAdd(callee.expression.text, [...expr.arguments], ctx);
        return;
      }
      if (callee.name.text === "forEach" && ts.isIdentifier(callee.expression)) {
        _e3HandleForEach(callee.expression.text, expr.arguments[0], ctx);
        return;
      }
      if (ts.isPropertyAccessExpression(callee.expression) && ts.isIdentifier(callee.expression.expression)) {
        const target = callee.expression.expression.text;
        const prop = callee.expression.name.text;
        const method = callee.name.text;
        const t = ctx.meshes[target] || ctx.groups[target];
        if (!t) return; // lights etc.
        try {
          if (prop === "position" && method === "set") {
            t.pos = [...expr.arguments].slice(0, 3).map((a) => _e3Num(a, ctx));
          } else if (prop === "rotation" && method === "set") {
            t.rot = [...expr.arguments].slice(0, 3).map((a) => _e3Num(a, ctx));
          } else if (prop === "scale" && method === "set") {
            t.scale = [...expr.arguments].slice(0, 3).map((a) => _e3Num(a, ctx));
          } else if (prop === "scale" && method === "setScalar") {
            const s = _e3Num(expr.arguments[0], ctx);
            t.scale = [s, s, s];
          } else if (prop === "quaternion" && method === "setFromUnitVectors") {
            const a = _e3VecArg(expr.arguments[0], ctx);
            const b = _e3VecArg(expr.arguments[1], ctx);
            const q = new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(a[0], a[1], a[2]).normalize(),
              new THREE.Vector3(b[0], b[1], b[2]).normalize(),
            );
            t.quat = [q.x, q.y, q.z, q.w];
          }
        } catch (e) {
          ctx.problems.push(`line ${_e3Line(ctx, expr)}: ${target}.${prop}.${method} unresolvable (${e.message})`);
        }
        return;
      }
      return; // other method calls (layers.set, etc.)
    }
    return;
  }
  if (ts.isBinaryExpression(expr) && expr.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    if (ts.isPropertyAccessExpression(expr.left) && ts.isPropertyAccessExpression(expr.left.expression) &&
      ts.isIdentifier(expr.left.expression.expression)) {
      const target = expr.left.expression.expression.text;
      const prop = expr.left.expression.name.text;
      const axis = expr.left.name.text;
      const t = ctx.meshes[target] || ctx.groups[target];
      if (!t) return;
      const ai = { x: 0, y: 1, z: 2 }[axis];
      if (ai === undefined) return;
      try {
        const v = _e3Num(expr.right, ctx);
        if (prop === "position") t.pos[ai] = v;
        else if (prop === "rotation") t.rot[ai] = v;
        else if (prop === "scale") t.scale[ai] = v;
      } catch (e) {
        ctx.problems.push(`line ${_e3Line(ctx, expr)}: ${target}.${prop}.${axis} unresolvable (${e.message})`);
      }
    }
    return;
  }
  // PostfixUnary (i++ as a statement), etc. — ignore.
}

function walkStatements(statements, ctx) {
  const ts = _e3Ts;
  for (let idx = 0; idx < statements.length; idx++) {
    const st = statements[idx];
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) _e3HandleDecl(d, ctx, statements, idx);
    } else if (ts.isExpressionStatement(st)) {
      _e3HandleExprStatement(st.expression, ctx);
    } else if (ts.isIfStatement(st)) {
      // Branches are skipped BY DESIGN (not a failure): the condition
      // cannot be evaluated statically, and the known branches in v2
      // are dead fallbacks (GLB-missing sandal fallback — the GLB
      // exists, so the branch never runs in the real render). Recorded
      // as a note, not an unreplayable entry: an `unreplayable` entry
      // FAILs [OCCLUSION_MODEL_EMPTY]/[SIGHTLINE_MODEL_EMPTY] in the
      // wired gates, and a dead branch must not fail a healthy episode.
      // KNOWN GAP (see buildmodel-rule.md): a branch that DOES hide
      // real geometry is invisible to the replay — keep geometry
      // unconditional in world.ts.
      ctx.notes.push(`line ${_e3Line(ctx, st)}: if-branch not replayed (conditional geometry)`);
    } else if (ts.isForStatement(st)) {
      _e3HandleFor(st, ctx);
    } else if (ts.isForOfStatement(st)) {
      _e3HandleForOf(st, ctx);
    } else if (ts.isBlock(st)) {
      walkStatements(st.statements, ctx);
    } else if (ts.isReturnStatement(st)) {
      if (st.expression && ts.isIdentifier(st.expression)) ctx.returnGroup = st.expression.text;
    } else if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) ||
      (ts.isBreakStatement && ts.isBreakStatement(st)) || (ts.isContinueStatement && ts.isContinueStatement(st))) {
      // nested function defs / control flow — not geometry; ignore silently.
    } else {
      ctx.problems.push(`line ${_e3Line(ctx, st)}: unsupported statement ${ts.SyntaxKind[st.kind]} — not replayed`);
    }
  }
}

/** Emit one box to the model (or record it non-blocking / sub-threshold). */
function _e3EmitBox(ctx, box, material, opacity, source) {
  if (material === "additive" || (material === "transparent" && opacity < 0.35)) {
    ctx.nonBlocking.push({ id: `${source}#nb${ctx.stats.emitCount++}`, kind: "plane", min: [...box.min], max: [...box.max], material });
    return 0;
  }
  const sx = box.max[0] - box.min[0];
  const sy = box.max[1] - box.min[1];
  const sz = box.max[2] - box.min[2];
  if (Math.max(sx, sy, sz) < 0.05 && sx * sy * sz < 0.002) {
    ctx.stats.skippedSubThreshold += 1;
    return 0;
  }
  const poleLike = sy >= 1.0 && Math.max(sx, sz) <= 0.15 && sy >= 5 * Math.max(sx, sz);
  const wallLike = sy >= 2 && Math.min(sx, sz) <= 0.3 && box.min[1] <= 0.1;
  const kind = poleLike ? "pole" : wallLike ? "house" : "prop";
  const rec = {
    id: `${source}#${ctx.stats.emitCount++}`, kind,
    min: [...box.min], max: [...box.max],
    frontNormal: null, dressedNormals: [],
    source, material,
  };
  if (wallLike) rec.wall = true;
  ctx.emit(rec);
  return 1;
}

function _e3FlushGroup(ctx, name) {
  const g = ctx.groups[name];
  if (!g || g.emitted) return 0;
  g.emitted = true;
  let n = 0;
  for (const b of g.boxes) {
    const wb = _e3XformBox(b, g);
    n += _e3EmitBox(ctx, wb, b.material, b.opacity, b.source || `local:${name}`);
  }
  if (g.glb) {
    const wb = _e3XformBox(g.glb, g);
    n += _e3EmitBox(ctx, wb, "opaque", 1, `local:${name}`);
  }
  return n;
}

/**
 * Replay an episode world.ts's local builders + inline groups + GLB
 * placements into the model. `emit(rec)` receives each AABB; `result`
 * gains `localBuilderCoverage` / `nonBlocking` / `unreplayable` entries.
 */
export function replayLocalBuilders(worldTxt, worldDir, emit, result) {
  const ts = _e3Ts;
  const sf = ts.createSourceFile("world.ts", worldTxt, ts.ScriptTarget.ES2022, true);
  const repoRoot = path.resolve(worldDir, "..", "..", "..");
  const ctx = {
    sf, worldTxt, worldDir, repoRoot, emit,
    scope: {}, defText: {}, meshes: {}, groups: {}, nonGeo: new Set(),
    problems: [], notes: [], coverage: [], nonBlocking: [],
    builderCache: new Map(), builderDefs: new Map(),
    mk: null, builderName: null, returnGroup: null,
    stats: { skippedSubThreshold: 0, emitCount: 0 },
  };
  for (const st of sf.statements) {
    if (ts.isFunctionDeclaration(st) && st.name && /^build/.test(st.name.text) && st.body) {
      ctx.builderDefs.set(st.name.text, {
        params: st.parameters.map((p) => p.name.getText(sf)),
        bodyStatements: st.body.statements,
      });
    } else if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        if (ts.isIdentifier(d.name) && /^build/.test(d.name.text) && d.initializer &&
          ts.isArrowFunction(d.initializer) && d.initializer.body && ts.isBlock(d.initializer.body)) {
          ctx.builderDefs.set(d.name.text, {
            params: d.initializer.parameters.map((p) => p.name.getText(sf)),
            bodyStatements: d.initializer.body.statements,
          });
        }
      }
    }
  }
  let cw = null;
  for (const st of sf.statements) {
    if (ts.isFunctionDeclaration(st) && st.name && /create\w*World/.test(st.name.text) && st.body) { cw = st; break; }
  }
  if (!cw) {
    result.unreplayable.push("local replay: no create*World function found — local builders not replayed");
    result.localBuilderCoverage = [];
    result.localReplayNotes = [];
    return;
  }
  try {
    walkStatements(cw.body.statements, ctx);
  } catch (e) {
    ctx.problems.push(`createWorld walk threw: ${e.message}`);
  }
  for (const [name, g] of Object.entries(ctx.groups)) {
    if (g.mergedInto || g.emitted) continue;
    if (g.boxes.length === 0 && !g.glb) continue;
    _e3FlushGroup(ctx, name);
  }
  for (const name of ctx.builderDefs.keys()) {
    if (!ctx.coverage.some((c) => c.name === name)) {
      ctx.coverage.push({ name, modelled: false, boxes: 0, skipped: ["defined but never placed in createWorld — no placement to replay"] });
    }
  }
  result.localBuilderCoverage = ctx.coverage;
  result.nonBlocking.push(...ctx.nonBlocking);
  result.localReplayNotes = [...new Set(ctx.notes)];
  // Dedupe: the same if-branch / problem is recorded once per loop
  // iteration (e.g. the GLB-fallback if inside the kid-sandals loop).
  result.unreplayable.push(...[...new Set(ctx.problems)].map((p) => `local replay: ${p}`));
}

const _modelCache = new Map();

export function buildModel(worldPath, opts = {}) {
  const absPath = path.resolve(worldPath);
  if (!opts.fresh && _modelCache.has(absPath)) {
    const cached = _modelCache.get(absPath);
    return {
      ...cached,
      boxes: [...cached.boxes],
      streets: [...cached.streets],
      heroLots: [...cached.heroLots],
      unreplayable: [...cached.unreplayable],
      errors: [...cached.errors],
      counts: { ...cached.counts },
    };
  }
  const built = _buildModelUncached(worldPath);
  if (!opts.fresh) _modelCache.set(absPath, built);
  return {
    ...built,
    boxes: [...built.boxes],
    streets: [...built.streets],
    heroLots: [...built.heroLots],
    unreplayable: [...built.unreplayable],
    errors: [...built.errors],
    counts: { ...built.counts },
  };
}

function _buildModelUncached(worldPath) {
  const boxes = [];
  const rootGroup = new THREE.Group();
  rootGroup.name = "qa_geometry_root";
  const result = {
    boxes, rootGroup, streets: [], heroLots: [],
    hasStreetCall: false, unreplayable: [], errors: [],
    counts: { house: 0, pole: 0, prop: 0, counter: 0, jar: 0 },
    localBuilderCoverage: [], nonBlocking: [],
    // Distinct house GROUPS (for the fail-closed check): per-mesh boxes
    // below cannot be counted as "houses".
    houseGroups: 0,
  };
  if (!fs.existsSync(worldPath)) {
    result.errors.push(`world.ts not found at ${worldPath}`);
    return result;
  }
  const worldTxt = fs.readFileSync(worldPath, "utf8");
  const worldDir = path.dirname(path.resolve(worldPath));
  result.hasStreetCall = /createVillageStreet\s*\(/.test(worldTxt);
  const { streets, unreplayable } = parseStreetCalls(worldTxt);
  result.unreplayable.push(...unreplayable);
  result.streets = streets;

  let arch = null;
  try { arch = loadTsModule("src/core/architecture.ts"); } catch (e) { result.errors.push(`cannot load architecture.ts: ${e.message}`); }

  // The episode SitePlan, when present, makes the replay exact (grammar,
  // plot rhythm, palette). A failure to load it is NOT fatal: the street
  // still replays from its literals + bespoke palette.
  let sitePlan = null;
  const sitePath = path.join(worldDir, "site.ts");
  if (fs.existsSync(sitePath)) {
    try { sitePlan = loadTsModule(sitePath).SITE_PLAN ?? null; } catch (e) { result.errors.push(`cannot load site.ts (replay continues without it): ${e.message}`); }
  }

  const pushBox = (rec) => {
    boxes.push(rec);
    const k = rec.kind === "house" ? "house" : rec.kind === "pole" ? "pole" : rec.kind === "counter" ? "counter" : rec.kind === "jar" ? "jar" : "prop";
    result.counts[k] = (result.counts[k] ?? 0) + 1;
  };

  if (arch) {
    for (const st of streets) {
      let customPalette = null;
      if (st.customPaletteIdent) customPalette = parseBespokePalette(worldTxt, st.archetype);
      if (!customPalette && sitePlan?.palette) customPalette = sitePlan.palette;
      try {
        const built = arch.createVillageStreet({
          key: st.key, archetype: st.archetype, assets: DUMMY_ASSETS,
          seed: st.seed, lengthM: st.lengthM,
          alleyWidthM: st.alleyWidthM ?? undefined,
          layout: st.layout, bendDir: st.bendDir, bendAt: st.bendAt, bendLegM: st.bendLegM,
          widthProfile: st.widthProfile, plazaAt: st.plazaAt, plazaLenM: st.plazaLenM,
          plazaExtraM: st.plazaExtraM, withDrainGutter: st.withDrainGutter,
          reserveHeroLot: st.reserveHeroLot ?? undefined,
          poleOffsets: st.poleOffsets ?? undefined,
          edgeLeft: st.edgeLeft, edgeRight: st.edgeRight,
          sideDetail: st.sideDetail !== "none" ? st.sideDetail : undefined,
          customPalette: customPalette ?? undefined,
          site: st.hasSite ? sitePlan ?? undefined : undefined,
        });
        const [ox, , oz] = st.offset;
        built.group.position.set(ox, 0, oz);
        rootGroup.add(built.group);
        // [GEOMETRY_OFFSET_FIX] built.group carries the street's world
        // offset (e.g. +24 z); its matrixWorld must be current BEFORE the
        // per-mesh boxes below are extracted — mergedBox(child) and
        // Box3.setFromObject both read the PARENT's matrixWorld, and
        // without this the offset is lost and phantom houses occlude the
        // hero (tiba-tiba-desember S21/S23: c16m0 at z-24 read as z-0).
        built.group.updateMatrixWorld(true);
        for (const lot of built.zoning?.heroLots ?? []) {
          result.heroLots.push({ ...lot, pos: [lot.pos[0] + ox, lot.pos[1], lot.pos[2] + oz] });
        }
        // PER-MESH boxes, not one merged AABB per child group (L131b):
        // a house group also contains its yard, fence and porch, so the
        // merged AABB swallows open ground the camera legitimately sits
        // in — the first replay flagged clean S6/S9 cameras as "inside a
        // house". Each structural mesh (wall, roof, fence run, post) is
        // its own occluder; tiny detail meshes (< 0.002 m^3) are dropped.
        // The house-GROUP count (for fail-closed) is tracked separately.
        for (let ci = 0; ci < built.group.children.length; ci++) {
          const child = built.group.children[ci];
          const name = child.name || child.type;
          const groupBox = mergedBox(child);
          if (groupBox) {
            const gs = new THREE.Vector3();
            groupBox.getSize(gs);
            if (groupBox.max.y - groupBox.min.y > 2.2 && gs.x * gs.z > 3) result.houseGroups++;
          }
          const rotY = typeof child.rotation?.y === "number" ? child.rotation.y : 0;
          const isHouseGroup = !!groupBox && (groupBox.max.y - groupBox.min.y) > 2.2;
          let mi = 0;
          child.traverse((obj) => {
            if (!obj.isMesh) return;
            const b = new THREE.Box3().setFromObject(obj);
            if (!isBlockingMesh(obj, b)) return;
            if (b.max.y < 0.5) return;
            const size = new THREE.Vector3();
            b.getSize(size);
            if (size.x * size.y * size.z < 0.002) return;
            const thinTall = Math.max(size.x, size.z) < 0.5 && size.y > 2;
            const kind = thinTall || /pole|lamp|tiang/i.test(name) ? "pole" : isHouseGroup ? "house" : "prop";
            pushBox(boxToRec(b, `${st.key}:c${ci}m${mi++}`, kind, frontNormalFor(rotY), dressedNormalsFor(rotY, st.sideDetail)));
          });
        }
      } catch (e) {
        result.unreplayable.push(`street '${st.key}' (${st.archetype}) could not be replayed with the real builder: ${e.message}`);
      }
    }
  }

  // ---- Hero shelter (real builder, on the street's own hero lot) ----
  // The shelter is the single most consequential occluder in the
  // hampir-menang video: its counter + kerupuk jars sit exactly on the
  // hero's face line from the street cameras. It is built, not guessed.
  try {
    const warungMod = loadTsModule("src/core/warungAudioProps.ts");
    const shelterRe = /\b(\w+)\s*=\s*createJavaneseWarungSaung\s*\(/g;
    let m;
    while ((m = shelterRe.exec(worldTxt)) !== null) {
      const varName = m[1];
      const lot = result.heroLots[0] ?? null;
      let pos = null;
      let rotY = null;
      const posM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
      if (posM) {
        const arg = posM[1].trim();
        pos = /\.\.\.lot\.pos|lot\.pos/.test(arg) && lot ? [...lot.pos] : parseVecArg(arg, worldDir);
      }
      const rotM = worldTxt.match(new RegExp(`${varName}\\.group\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
      if (rotM) {
        const r = parseRotY(rotM[1].trim());
        rotY = r === "__LOT_ROTY__" && lot ? lot.rotY : r;
      }
      if (!pos) pos = lot ? [...lot.pos] : null;
      if (rotY === null || rotY === undefined) rotY = lot ? lot.rotY : -Math.PI / 2;
      if (!pos) { result.errors.push(`shelter '${varName}': no lot position resolvable — shelter not modelled`); continue; }
      const shelter = warungMod.createJavaneseWarungSaung({ key: `${varName}`, assets: DUMMY_ASSETS, signStyle: "spanduk_warung" });
      shelter.group.position.set(pos[0], pos[1] ?? 0, pos[2]);
      shelter.group.rotation.y = rotY;
      rootGroup.add(shelter.group);
      // Per-mesh boxes: the counter, jars and posts must stay SEPARATE
      // boxes — merging the whole shelter into one AABB would block the
      // entire hero behind a 4.3 m wall even where the shelter is open.
      shelter.group.updateMatrixWorld(true);
      const tmp = new THREE.Box3();
      shelter.group.traverse((obj) => {
        if (!obj.isMesh) return;
        tmp.setFromObject(obj);
        if (!isBlockingMesh(obj, tmp)) return;
        if (tmp.max.y < 0.5) return;
        const size = new THREE.Vector3();
        tmp.getSize(size);
        const thinTall = Math.max(size.x, size.z) < 0.22 && size.y > 1.5;
        const jarLike = tmp.min.y >= 1.0 && tmp.max.y <= 1.5 && Math.max(size.x, size.z) < 0.35;
        const counterLike = tmp.min.y >= 0.2 && tmp.max.y <= 1.15 && size.x * size.z > 0.8;
        const kind = thinTall ? "pole" : jarLike ? "jar" : counterLike ? "counter" : "prop";
        pushBox(boxToRec(tmp.clone(), `shelter:${varName}:${obj.name || obj.type}@${tmp.min.x.toFixed(1)},${tmp.min.z.toFixed(1)}`, kind, null, []));
      });
    }
  } catch (e) {
    result.errors.push(`shelter replay failed (analytic fallback not attempted — shelter unmodelled): ${e.message}`);
  }

  // ---- Parked motorbikes (real builder, merged per rig) ----
  try {
    const vehMod = loadTsModule("src/core/vehicles.ts");
    const motoRe = /\b(\w+)\s*=\s*createMotorbikeRig\s*\(/g;
    let m;
    while ((m = motoRe.exec(worldTxt)) !== null) {
      const varName = m[1];
      const posM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
      const rotM = worldTxt.match(new RegExp(`${varName}\\.group\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
      const pos = posM ? parseVecArg(posM[1], worldDir) : null;
      if (!pos) continue;
      const rotY = rotM ? (parseRotY(rotM[1].trim()) ?? 0) : 0;
      if (rotY === "__LOT_ROTY__") continue;
      const rig = vehMod.createMotorbikeRig({ key: varName, bodyCol: "#a8382c" });
      rig.group.position.set(pos[0], pos[1] ?? 0, pos[2]);
      rig.group.rotation.y = rotY;
      rootGroup.add(rig.group);
      const b = mergedBox(rig.group);
      if (b && b.max.y >= 0.5) pushBox(boxToRec(b, `motor:${varName}`, "prop", null, []));
    }
  } catch (e) {
    result.errors.push(`motorbike replay failed: ${e.message}`);
  }

  // ---- Scoreboard / signpost (real builder, merged) ----
  try {
    const pbrMod = loadTsModule("src/core/pbrProps.ts");
    const signRe = /\b(\w+)\s*=\s*createPBRSignPost\s*\(/g;
    let m;
    while ((m = signRe.exec(worldTxt)) !== null) {
      const varName = m[1];
      const tail = worldTxt.slice(m.index, m.index + 800);
      const wM = tail.match(/w:\s*([\d.]+)/);
      const hM = tail.match(/h:\s*([\d.]+)/);
      const phM = tail.match(/postH:\s*([\d.]+)/);
      const posM = worldTxt.match(new RegExp(`${varName}\\.position\\.set\\(\\s*([^)]+)\\)`));
      const rotM = worldTxt.match(new RegExp(`${varName}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
      const pos = posM ? parseVecArg(posM[1], worldDir) : null;
      if (!pos) continue;
      const rotY = rotM ? (parseRotY(rotM[1].trim()) ?? 0) : 0;
      if (rotY === "__LOT_ROTY__") continue;
      const sign = pbrMod.createPBRSignPost(`${varName}`, ["QA", "SIGN"], {
        w: wM ? Number(wM[1]) : 1.5, h: hM ? Number(hM[1]) : 0.7, postH: phM ? Number(phM[1]) : 1.5,
        bg: "#5c3f28", accentBg: "#d9a24e", textCol: "#f2e7ce", fontSize: 40,
      });
      sign.position.set(pos[0], 0, pos[2]);
      sign.rotation.y = rotY;
      rootGroup.add(sign);
      const b = mergedBox(sign);
      if (b && b.max.y >= 0.5) {
        const rec = boxToRec(b, `sign:${varName}`, "prop", frontNormalFor(rotY), []);
        // L131: keep the BOARD's real dimensions (w/h/postH from the
        // builder call) — the merged AABB mixes post + board, and a
        // board-extent check needs the board face alone (y postH..postH+h,
        // width w around the post, facing frontNormal). The breakdown's
        // radius (0.3 m, the post) understates the 1.5 m board.
        rec.board = { w: wM ? Number(wM[1]) : 1.5, h: hM ? Number(hM[1]) : 0.7, postH: phM ? Number(phM[1]) : 1.5, pos: [pos[0], 0, pos[2]], rotY };
        pushBox(rec);
      }
    }
  } catch (e) {
    result.errors.push(`signpost replay failed: ${e.message}`);
  }

  // ---- Raw THREE.Mesh literals (signature pole, kiosk counter/roof, ...) ----
  // `const x = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), ...)` followed
  // by `x.position.set(x,y,z)` in a group that itself has no transform
  // (the sig_* groups in episode worlds sit at the origin) — world coords.
  {
    const meshRe = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.(BoxGeometry|CylinderGeometry)\(\s*([^)]*)\)/g;
    let m;
    while ((m = meshRe.exec(worldTxt)) !== null) {
      const varName = m[1];
      const geoKind = m[2];
      const geoArgs = m[3].split(",").map((x) => Number(x.trim()));
      const posM = worldTxt.slice(m.index, m.index + 1500).match(new RegExp(`${varName}\\.position\\.set\\(\\s*([^)]+)\\)`));
      if (!posM) continue;
      const localPos = parseVecArg(posM[1], worldDir);
      if (!localPos) continue;
      // Compose ancestor Group transforms (kipasHead fix, 2026-12-09):
      // the literal position is LOCAL to its parent group, not world.
      const pos = resolveMeshWorldPos(worldTxt, m.index, varName, localPos, worldDir);
      if (!pos) continue; // unresolvable ancestor transform: skip, no phantom
      let min, max, kind = "prop";
      if (geoKind === "BoxGeometry" && geoArgs.length >= 3) {
        min = [pos[0] - geoArgs[0] / 2, pos[1] - geoArgs[1] / 2, pos[2] - geoArgs[2] / 2];
        max = [pos[0] + geoArgs[0] / 2, pos[1] + geoArgs[1] / 2, pos[2] + geoArgs[2] / 2];
      } else if (geoKind === "CylinderGeometry" && geoArgs.length >= 3) {
        const r = Math.max(geoArgs[0], geoArgs[1]);
        min = [pos[0] - r, pos[1] - geoArgs[2] / 2, pos[2] - r];
        max = [pos[0] + r, pos[1] + geoArgs[2] / 2, pos[2] + r];
        if (r < 0.16 && geoArgs[2] > 2) kind = "pole";
      } else continue;
      if (max[1] < 0.5) continue; // ditch lips / planks / ground dressing
      boxes.push({ id: `mesh:${varName}`, kind, min, max, frontNormal: null, dressedNormals: [] });
      result.counts[kind === "pole" ? "pole" : "prop"]++;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]),
        new THREE.MeshBasicMaterial(),
      );
      mesh.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
      mesh.name = varName;
      rootGroup.add(mesh);
    }
  }

  // ---- [E-3-LOCAL-BUILDER-REPLAY] local episode builders + inline groups + GLB placements ----
  // Spec: preflight-perfect-spec.md §3.2 E-3. `buildModel()` used to be an
  // allowlist: local `build*` functions, inline `box()`/`cyl()` groups
  // (door-set walls), `PlaneGeometry` meshes and `placeCC0Model` GLB
  // placements were never replayed, so the raycast gates could not see
  // them (R1-8 starburst, R1-10/R2-7 fence poles, R2-11/R2-12 poles as
  // subjects, R1-17 door-set walls). This section replays them from the
  // episode world.ts with a small numeric-expression evaluator — no
  // execution of the episode module, no WebGL, no pixels.
  //
  // What is replayed (v2-proven patterns; anything else is recorded in
  // result.unreplayable, never silently skipped):
  //   - local `function buildX(...)` bodies: box()/cyl()/strut() factory
  //     calls, `new THREE.Mesh(new THREE.<Geo>Geometry(...))` for
  //     Box/Cylinder/Sphere/Cone/Circle/Plane/TorusGeometry, nested
  //     build*() calls (with position/rotation/scale on the child group),
  //     `.clone()`, `for` / `for...of` / `.forEach` loops, seeded
  //     mulberry32 RNG (`rnd()`/`r2()`), `Math.*` numeric expressions.
  //   - inline groups in createWorld: `doorGroup`/`doorPivot`,
  //     `wallDressing`, `bungkus`, `saltFall`, `mk("name", pos, cb)`
  //     ambient callbacks, `dawnRays` planes, tread/wear overlay planes
  //     on GLB wrappers (`pair`/`adultWear`), the `kabut` mist plane.
  //   - `placeCC0Model(assets.glbs.<key>, {pos, targetHeight, scale,
  //     rotY})` GLB placements (bbox via parseGlbBbox + place transform).
  //   - `createRaffiaStrand({length, radius})` (analytic tube AABB) and
  //     `createTexturedDate({radius, squash})` (scaled-sphere AABB).
  // What is NOT replayed (recorded, not hidden):
  //   - `if (...) {...}` conditional branches (e.g. the GLB-missing
  //     fallback sandals — dead in the real render).
  //   - Unknown `create*` calls inside builders/groups (incl. the
  //     imported `buildDalilCutaway` board — covered by qa_edu_cutaway,
  //     not by raycast; the [RAYCAST_COVERAGE] gate warns on it).
  //   - Transparent ADDITIVE planes (dawn god-ray beams) and transparent
  //     planes with opacity < 0.35 (kabut mist): recorded in
  //     result.nonBlocking, never added to boxes (they cannot occlude).
  // Size filter (local builders only): a mesh is kept when its longest
  // side is >= 0.05 m OR its volume is >= 0.002 m^3. Salt grains
  // (~0.01 m) are dropped; the burst cones (0.16 m), fence poles
  // (1.2 m) and door walls (3 m) are kept. The street replay's
  // `max.y < 0.5` drop does NOT apply here (a 0.3 m box on a step is
  // real geometry). Expressions are evaluated with `new Function` in a
  // numeric-only scope (world.ts is first-party repo code, already
  // executed by other gates via loadTs); anything unresolvable becomes
  // an `unreplayable` entry, never a phantom box.
  // Each emitted box carries `source: "local:<builder|group>"`,
  // `material: "opaque"|"additive"|"transparent"` and, for tall thin
  // walls, `wall: true` (for the future [WALL_COVERAGE] gate).
  // Per-builder coverage lands in `result.localBuilderCoverage`
  // [{name, modelled, boxes, skipped}] so the [RAYCAST_COVERAGE] gate
  // can audit it. By-design skips (dead if-branches, far-field,
  // imported builders) land in `result.localReplayNotes` — NOT in
  // `result.unreplayable`, because any `unreplayable` entry FAILs the
  // wired gates ([OCCLUSION_MODEL_EMPTY]/[SIGHTLINE_MODEL_EMPTY]) and
  // a dead branch must not fail a healthy episode. Genuine replay
  // failures (a defined builder whose boxes were dropped) DO land in
  // `unreplayable`.

  // ---- [E-3-LOCAL-BUILDER-REPLAY] call site: replay local builders ----
  try {
    replayLocalBuilders(worldTxt, worldDir, (rec) => {
      pushBox(rec);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(rec.max[0] - rec.min[0], rec.max[1] - rec.min[1], rec.max[2] - rec.min[2]),
        new THREE.MeshBasicMaterial(),
      );
      mesh.position.set((rec.min[0] + rec.max[0]) / 2, (rec.min[1] + rec.max[1]) / 2, (rec.min[2] + rec.max[2]) / 2);
      mesh.name = rec.id;
      rootGroup.add(mesh);
    }, result);
  } catch (e) {
    result.errors.push(`local builder replay failed: ${e.message}`);
  }

  // ---- Standalone createModularBuilding (real builder; analytic fallback) ----
  if (arch) {
    const callRe = /createModularBuilding\s*\(/g;
    let m;
    while ((m = callRe.exec(worldTxt)) !== null) {
      const openIdx = worldTxt.indexOf("{", m.index);
      const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
      if (!block) continue;
      const kind = (block.match(/kind:\s*"([^"]+)"/) || [])[1];
      const seed = Number((block.match(/seed:\s*(-?[\d.]+)/) || [])[1]);
      if (!kind || Number.isNaN(seed)) continue;
      let varName = null;
      for (const am of worldTxt.matchAll(/\b(\w+)\s*=\s*createModularBuilding\s*\(/g)) { if (am.index < m.index) varName = am[1]; else break; }
      if (!varName) continue;
      // Skip buildings already inside the street builder's own source —
      // this loop only sees the episode's world.ts, so every hit is real.
      const tail = worldTxt.slice(m.index, m.index + 1200);
      const posM = tail.match(new RegExp(`${varName}\\.position\\.set\\(\\s*([^)]+)\\)`));
      const rotM = tail.match(new RegExp(`${varName}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
      if (!posM || !rotM) continue;
      const pos = parseVecArg(posM[1], worldDir);
      const rotY = parseRotY(rotM[1].trim());
      if (!pos || rotY === null || rotY === "__LOT_ROTY__") continue;
      try {
        const bldg = arch.createModularBuilding({ key: varName, kind, assets: DUMMY_ASSETS, seed });
        bldg.position.set(pos[0], pos[1] ?? 0, pos[2]);
        bldg.rotation.y = rotY;
        rootGroup.add(bldg);
        const b = mergedBox(bldg);
        if (b) {
          const sd = (block.match(/sideDetail:\s*"(\w+)"/) || [])[1] || "none";
          pushBox(boxToRec(b, `${varName}(${kind})`, "house", frontNormalFor(rotY), dressedNormalsFor(rotY, sd)));
        }
      } catch (e) {
        result.errors.push(`standalone building '${varName}' replay failed: ${e.message}`);
      }
    }
  }

  rootGroup.updateMatrixWorld(true);
  return result;
}

// ---- P4 (Tahap 3 spike) — depth buckets from the replayed geometry ----
// A cheap ray-vs-AABB depth probe: for each camera sample, cast a small
// grid of rays through the frame (same fov/aspect as the vertical video)
// and bucket the NEAREST box hit per ray into near (<2.5 m) / mid
// (2.5–8 m) / far (>8 m) / miss (no box hit — sky, fog, or unmodelled
// space). Aggregated per shot.
//
// WHY AABBs, not real-mesh raycasts: `model.boxes` is the per-mesh
// replay from `buildModel` (one box per structural mesh, not one merged
// AABB per house), so the nearest-box distance is a good proxy for the
// first surface — and it is ~1000x cheaper than a THREE.Raycaster sweep
// over every triangle, which matters for a preflight gate over ~100
// samples. The trade-off is honest and bounded: an AABB face sits at or
// in front of its true surface, so a bucket can only err toward NEARER,
// never toward inventing a far layer that is not there; a ray that
// passes a hollow shell's box but misses its triangles counts a hit
// the render would not show. The spike verdict (see the Tahap 3 report)
// decides whether this probe is reliable enough to become a gate.
// `model.boxes` empty (no street replayed) yields all-miss — callers
// MUST fail closed on an empty model themselves, never read "flat"
// as "clear".

function rayBoxDistance(origin, dir, box) {
  let tmin = 0;
  let tmax = Infinity;
  for (let i = 0; i < 3; i++) {
    const o = origin[i];
    const d = dir[i];
    const mn = box.min[i];
    const mx = box.max[i];
    if (Math.abs(d) < 1e-9) {
      if (o < mn || o > mx) return Infinity;
    } else {
      let t1 = (mn - o) / d;
      let t2 = (mx - o) / d;
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return Infinity;
    }
  }
  return tmin;
}

const DEPTH_GRID = [-0.8, -0.4, 0, 0.4, 0.8];

/**
 * @param model `{ boxes }` from `buildModel()` (or any `{ boxes: [...] }` with `{min:[3],max:[3]}`).
 * @param samples `[{ shot, frame?, pos:[x,y,z], look:[x,y,z], fov? }]` — the same sampler
 *   `qa_sightline.mjs` uses (execute the story's own `cameraFor` evaluator).
 * @param opts `{ nearM=2.5, midM=8, aspect=9/16, grid=DEPTH_GRID }`.
 * @returns `{ shots: [{ shot, nSamples, near, mid, far, miss, filled, hasNear, flat }], totals }`
 *   where `filled` counts the near/mid/far buckets with ≥1 hit and `flat`
 *   is the CANDIDATE rule `filled < 3 || !hasNear` — a candidate only,
 *   not a gate verdict (see the Tahap 3 spike report for whether it holds).
 */
export function depthBuckets(model, samples, opts = {}) {
  const nearM = opts.nearM ?? 2.5;
  const midM = opts.midM ?? 8;
  const aspect = opts.aspect ?? (9 / 16);
  const grid = opts.grid ?? DEPTH_GRID;
  const boxes = model?.boxes ?? [];
  const byShot = new Map();
  for (const s of samples ?? []) {
    if (!byShot.has(s.shot)) byShot.set(s.shot, []);
    byShot.get(s.shot).push(s);
  }
  const shots = [];
  const totals = { near: 0, mid: 0, far: 0, miss: 0, flatShots: 0 };
  for (const [shot, list] of byShot) {
    const agg = { shot, nSamples: list.length, near: 0, mid: 0, far: 0, miss: 0 };
    for (const s of list) {
      const pos = s.pos;
      const fwd = [s.look[0] - pos[0], s.look[1] - pos[1], s.look[2] - pos[2]];
      const fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
      fwd[0] /= fl; fwd[1] /= fl; fwd[2] /= fl;
      // right = normalize(cross(fwd, up0=[0,1,0])), up = cross(right, fwd)
      let right = [-fwd[2], 0, fwd[0]];
      const rl = Math.hypot(right[0], right[1], right[2]);
      right = rl < 0.5 ? [1, 0, 0] : [right[0] / rl, right[1] / rl, right[2] / rl];
      const up = [
        right[1] * fwd[2] - right[2] * fwd[1],
        right[2] * fwd[0] - right[0] * fwd[2],
        right[0] * fwd[1] - right[1] * fwd[0],
      ];
      const tanV = Math.tan(((s.fov ?? 46) * Math.PI / 180) / 2);
      const tanH = tanV * aspect;
      for (const u of grid) {
        for (const v of grid) {
          const dir = [
            fwd[0] + right[0] * u * tanH + up[0] * v * tanV,
            fwd[1] + right[1] * u * tanH + up[1] * v * tanV,
            fwd[2] + right[2] * u * tanH + up[2] * v * tanV,
          ];
          const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
          dir[0] /= dl; dir[1] /= dl; dir[2] /= dl;
          let best = Infinity;
          for (const b of boxes) {
            const t = rayBoxDistance(pos, dir, b);
            if (t < best) best = t;
          }
          if (best === Infinity) agg.miss++;
          else if (best < nearM) agg.near++;
          else if (best < midM) agg.mid++;
          else agg.far++;
        }
      }
    }
    const filled = (agg.near > 0 ? 1 : 0) + (agg.mid > 0 ? 1 : 0) + (agg.far > 0 ? 1 : 0);
    const hasNear = agg.near > 0;
    const flat = filled < 3 || !hasNear;
    totals.near += agg.near; totals.mid += agg.mid; totals.far += agg.far; totals.miss += agg.miss;
    if (flat) totals.flatShots++;
    shots.push({ ...agg, filled, hasNear, flat });
  }
  return { shots, totals };
}
