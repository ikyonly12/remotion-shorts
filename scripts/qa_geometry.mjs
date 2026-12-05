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
import ts from "typescript";

// Headless canvas stub (same as qa_scene_physics.mjs): Canvas2D textures
// in src/core/ run in pure Node with this in place.
if (typeof globalThis.document === "undefined") {
  const noop = () => {};
  const grad = { addColorStop: noop };
  const baseCtx = {
    fillStyle: "", strokeStyle: "", lineWidth: 1, lineCap: "butt", lineJoin: "miter",
    font: "", textAlign: "left", textBaseline: "alphabetic", globalAlpha: 1,
    globalCompositeOperation: "source-over",
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w) * Math.round(h) * 4)) }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w) * Math.round(h) * 4)) }),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => null,
    measureText: (txt) => ({ width: String(txt || "").length * 10 }),
  };
  const fakeCtx = new Proxy(baseCtx, {
    get(target, prop) { if (prop in target) return target[prop]; return noop; },
    set(target, prop, value) { target[prop] = value; return true; },
  });
  globalThis.document = { createElement: () => ({ width: 256, height: 256, getContext: () => fakeCtx }) };
}

const require = createRequire(import.meta.url);
const modCache = new Map();

export function loadTsModule(relOrAbs) {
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
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, { filename: absPath }).runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  modCache.set(absPath, mod.exports);
  return mod.exports;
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
  for (const f of ["breakdown.ts", "world.ts", "site.ts"]) {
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
export function buildModel(worldPath) {
  const boxes = [];
  const rootGroup = new THREE.Group();
  rootGroup.name = "qa_geometry_root";
  const result = {
    boxes, rootGroup, streets: [], heroLots: [],
    hasStreetCall: false, unreplayable: [], errors: [],
    counts: { house: 0, pole: 0, prop: 0, counter: 0, jar: 0 },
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
          edgeLeft: st.edgeLeft, edgeRight: st.edgeRight,
          sideDetail: st.sideDetail !== "none" ? st.sideDetail : undefined,
          customPalette: customPalette ?? undefined,
          site: st.hasSite ? sitePlan ?? undefined : undefined,
        });
        const [ox, , oz] = st.offset;
        built.group.position.set(ox, 0, oz);
        rootGroup.add(built.group);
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
      const pos = parseVecArg(posM[1], worldDir);
      if (!pos) continue;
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
