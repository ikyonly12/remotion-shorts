#!/usr/bin/env node
/**
 * [RAYCAST_COVERAGE] — GLB bbox parser + analytic raycast vs AABB + fail-closed model coverage.
 *
 * Why this gate exists: the stills-red class S21/S3/S31 (clue occluded by a
 * back / face 55% covered by a fence pole) was invisible to every gate because
 * the gates modelled the street + walls, never the hero geometry that was
 * actually in the shot. `qa_sightline` already raycasts real Three.js meshes
 * in Node without WebGL and `qa_occlusion` already does analytic slab raycast
 * vs AABB — but both are blind to (a) local episode builders that were never
 * replayed into `buildModel()` (allowlist), (b) GLB props (no bbox was ever
 * read from the file), and (c) any builder with no model at all (a blind spot
 * that silently passed). This gate closes those three holes — from code,
 * without rendering a single pixel.
 *
 * What it provides (static / Node execution without rasterisation):
 *   1. `parseGlbBbox(glbPath)` — pure-Buffer GLB parser: reads the JSON chunk
 *      only, takes `accessors[].min/max` per POSITION accessor, applies node
 *      transforms (TRS or 4x4 matrix) and unions the 8 corners. No load, no
 *      GPU, no WebGL. Draco-compressed GLBs still carry min/max in JSON, so
 *      the bbox works for them too (flagged `draco: true`).
 *   2. `applyPlaceTransform(bbox, opts)` — mirrors `placeCC0Model()` in
 *      `src/core/glbRegistry.ts` exactly: uniform scale `s` from
 *      `targetHeight / size.y` (or `scale`), floor snap (`-center.x*s`,
 *      `-box.min.y*s`, `-center.z*s`), wrapper `pos` + Euler rotation
 *      (XYZ, same as THREE). Result is the world-space AABB.
 *   3. `rayBox(origin, dir, box)` — analytic ray vs AABB, slab method,
 *      same semantics as `qa_occlusion.mjs` (origin INSIDE a box is NOT a
 *      hit — L131b: FrontSide shells let a camera inside their AABB see
 *      through; the real raycast in `qa_sightline` catches true wall-ins).
 *   4. `raycast(origin, target, boxes)` — nearest box hit strictly BEFORE
 *      the target point, i.e. "is the subject occluded from this camera".
 *   5. `checkBuilderCoverage(builders)` — FAIL-CLOSED: any builder with no
 *      model (`model: null | "none" | missing`) FAILs `[RAYCAST_COVERAGE]`
 *      instead of silently passing. A missing model is a defect, not a pass.
 *   6. `scanWorldBuilders(worldPath)` / `checkWorldCoverage(worldPath)` —
 *      E-3 (preflight-perfect-spec §3.2): the RECOGNIZED-BUILDER inventory
 *      for an episode's `world.ts`. Every local `build*` function with
 *      geometry, every inline `box()` / `cyl()` / `PlaneGeometry` site
 *      (e.g. the door-set walls), every `placeCC0Model` GLB placement and
 *      every core-builder call is listed with the model that replays it —
 *      and a builder with no model FAILs `[RAYCAST_COVERAGE]`. The list of
 *      what `buildModel()` replays is NOT a stale claim: local-builder
 *      coverage is true only when `scripts/qa_geometry.mjs` carries the
 *      `[E-3-LOCAL-BUILDER-REPLAY]` marker (see `buildModelSupportsLocalBuilders`).
 *
 * PLAYBOOK RULE (E-3, binding for world builds — also in
 * `~/workspace/scratch-workflow/buildmodel-rule.md`):
 *   **A new builder without a model pair in `buildModel()` + `--self-test`
 *   must not be merged.** If you add a `build*` function, an inline
 *   `box()`/`cyl()` group, a `PlaneGeometry` mesh or a `placeCC0Model`
 *   call to a `world.ts`, either `buildModel()` already replays that
 *   pattern (see the registry in `scanWorldBuilders`) or you extend the
 *   replay FIRST (the E-3 patch pattern) and prove it with
 *   `node scripts/qa_raycast_coverage.mjs --world <world.ts>` (exit 0)
 *   plus the gate `--self-test`. A builder the raycast gates cannot see
 *   is a blind spot, not a pass — `checkWorldCoverage` fails closed.
 *
 * Usage:
 *   node scripts/qa_raycast_coverage.mjs                                  # scan public/models/** GLBs
 *   node scripts/qa_raycast_coverage.mjs --world <world.ts>               # E-3: fail-closed builder coverage for one episode
 *   node scripts/qa_raycast_coverage.mjs --glb <file> [--target-height h] [--scale s] [--pos x,y,z] [--rot-y deg]
 *   node scripts/qa_raycast_coverage.mjs --check-coverage <builders.json>
 *   node scripts/qa_raycast_coverage.mjs --self-test
 *
 * Exit code: 0 = all checks pass (warnings allowed), 1 = any FAIL, 2 = usage/IO error.
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` will call.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const THREE = require("three");

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_MODELS_DIR = path.join(REPO_ROOT, "public", "models");

const GLTF_MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK_TYPE = 0x4e4f534a; // "JSON"
const DRACO_EXT = "KHR_draco_mesh_compression";

// ---- small vec helpers (plain arrays, same convention as qa_occlusion) ----
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const norm3 = (a) => {
  const l = len3(a);
  return l < 1e-12 ? [0, 0, 0] : [a[0] / l, a[1] / l, a[2] / l];
};
const boxCorners = (min, max) => {
  const out = [];
  for (const x of [min[0], max[0]])
    for (const y of [min[1], max[1]])
      for (const z of [min[2], max[2]]) out.push([x, y, z]);
  return out;
};
const unionBox = (acc, min, max) => {
  if (!acc) return { min: [...min], max: [...max] };
  for (let i = 0; i < 3; i++) {
    acc.min[i] = Math.min(acc.min[i], min[i]);
    acc.max[i] = Math.max(acc.max[i], max[i]);
  }
  return acc;
};
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const approxVec = (a, b, eps = 1e-6) =>
  a.length === b.length && a.every((v, i) => approx(v, b[i], eps));

// ---- (1) GLB bbox parser: JSON chunk only, no load, no GPU ----
function nodeMatrix(node) {
  if (Array.isArray(node.matrix) && node.matrix.length === 16) {
    // glTF matrices are column-major; THREE.Matrix4.set takes row-major args,
    // so fromArray (column-major) is the correct loader.
    return new THREE.Matrix4().fromArray(node.matrix);
  }
  const t = node.translation || [0, 0, 0];
  const r = node.rotation || [0, 0, 0, 1]; // xyzw quaternion
  const s = node.scale || [1, 1, 1];
  const m = new THREE.Matrix4();
  m.compose(
    new THREE.Vector3(t[0], t[1], t[2]),
    new THREE.Quaternion(r[0], r[1], r[2], r[3]),
    new THREE.Vector3(s[0], s[1], s[2]),
  );
  return m;
}

/**
 * Parse a .glb file and return its local-space AABB (before any
 * placeCC0Model transform). Throws on unreadable files — a GLB whose bbox
 * cannot be read is a gate failure, never a silent pass.
 */
export function parseGlbBbox(glbPath) {
  const buf = fs.readFileSync(glbPath);
  if (buf.length < 20) throw new Error(`GLB too short (${buf.length} bytes): ${glbPath}`);
  if (buf.readUInt32LE(0) !== GLTF_MAGIC) throw new Error(`not a GLB (bad magic): ${glbPath}`);
  if (buf.readUInt32LE(4) !== 2) throw new Error(`unsupported glTF version ${buf.readUInt32LE(4)}: ${glbPath}`);
  const jsonLen = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== JSON_CHUNK_TYPE) throw new Error(`GLB chunk 0 is not JSON: ${glbPath}`);
  const json = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));

  const draco = (json.extensionsUsed || []).includes(DRACO_EXT);
  const nodes = json.nodes || [];
  const meshes = json.meshes || [];
  const accessors = json.accessors || [];
  const scenes = json.scenes || [];
  const sceneIdx = typeof json.scene === "number" ? json.scene : 0;
  const roots = (scenes[sceneIdx] && scenes[sceneIdx].nodes) || [];
  // No scenes listed at all: fall back to every node as a root (defensive;
  // real exporters always write scenes).
  const rootList = roots.length > 0 ? roots : nodes.map((_, i) => i);

  let bbox = null;
  let meshCount = 0;
  let primitiveCount = 0;
  const missing = [];
  const visit = (nodeIdx, parentMatrix) => {
    const node = nodes[nodeIdx];
    if (!node) return;
    const m = nodeMatrix(node).premultiply(parentMatrix);
    if (typeof node.mesh === "number") {
      meshCount += 1;
      const mesh = meshes[node.mesh];
      if (!mesh) {
        missing.push(`node ${nodeIdx}: mesh ${node.mesh} missing`);
        return;
      }
      for (const prim of mesh.primitives || []) {
        primitiveCount += 1;
        const posIdx = prim.attributes && prim.attributes.POSITION;
        const acc = typeof posIdx === "number" ? accessors[posIdx] : undefined;
        if (!acc || !Array.isArray(acc.min) || !Array.isArray(acc.max)) {
          missing.push(`node ${nodeIdx}: POSITION accessor ${posIdx} has no min/max`);
          continue;
        }
        // Transform the 8 corners by the accumulated node matrix.
        const corners = boxCorners(acc.min, acc.max).map((c) => {
          const v = new THREE.Vector3(c[0], c[1], c[2]).applyMatrix4(m);
          return [v.x, v.y, v.z];
        });
        const cMin = [Math.min(...corners.map((c) => c[0])), Math.min(...corners.map((c) => c[1])), Math.min(...corners.map((c) => c[2]))];
        const cMax = [Math.max(...corners.map((c) => c[0])), Math.max(...corners.map((c) => c[1])), Math.max(...corners.map((c) => c[2]))];
        bbox = unionBox(bbox, cMin, cMax);
      }
    }
    for (const child of node.children || []) visit(child, m);
  };
  const identity = new THREE.Matrix4();
  for (const r of rootList) visit(r, identity);

  if (missing.length > 0) {
    throw new Error(`GLB bbox incomplete: ${glbPath} — ${missing.join("; ")}`);
  }
  if (!bbox) throw new Error(`GLB has no mesh geometry: ${glbPath}`);
  return {
    min: bbox.min,
    max: bbox.max,
    size: [bbox.max[0] - bbox.min[0], bbox.max[1] - bbox.min[1], bbox.max[2] - bbox.min[2]],
    meshCount,
    primitiveCount,
    draco,
  };
}

// ---- (2) placeCC0Model transform mirror ----
// placeCC0Model (src/core/glbRegistry.ts): s = targetHeight/size.y (or
// scale); clone.position = (-center.x*s, -box.min.y*s, -center.z*s) when
// snapToFloor; wrapper.position = pos; wrapper.rotation = (rotX, rotY, rotZ).
export function applyPlaceTransform(bbox, opts = {}) {
  const {
    targetHeight,
    scale = 1,
    pos = [0, 0, 0],
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    snapToFloor = true,
  } = opts;
  const size = [bbox.max[0] - bbox.min[0], bbox.max[1] - bbox.min[1], bbox.max[2] - bbox.min[2]];
  const center = [(bbox.min[0] + bbox.max[0]) / 2, (bbox.min[1] + bbox.max[1]) / 2, (bbox.min[2] + bbox.max[2]) / 2];
  const s = targetHeight && size[1] > 0.001 ? targetHeight / size[1] : scale;
  const euler = new THREE.Euler(rotX, rotY, rotZ, "XYZ");
  const world = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  for (const c of boxCorners(bbox.min, bbox.max)) {
    // Mirror clone.position: x/z recentered, y snapped to floor (min.y -> 0).
    const p = new THREE.Vector3(
      (c[0] - center[0]) * s,
      (c[1] - (snapToFloor ? bbox.min[1] : center[1])) * s,
      (c[2] - center[2]) * s,
    );
    p.applyEuler(euler);
    p.add(new THREE.Vector3(pos[0], pos[1], pos[2]));
    for (let i = 0; i < 3; i++) {
      world.min[i] = Math.min(world.min[i], p.getComponent(i));
      world.max[i] = Math.max(world.max[i], p.getComponent(i));
    }
  }
  return { min: world.min, max: world.max, scale: s };
}

// ---- (3) analytic ray vs AABB (slab method, qa_occlusion semantics) ----
export function rayBox(origin, dir, box) {
  let tMin = -Infinity;
  let tMax = Infinity;
  let entryAxis = -1;
  for (let a = 0; a < 3; a++) {
    const o = origin[a];
    const d = dir[a];
    const lo = box.min[a];
    const hi = box.max[a];
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return null;
      continue;
    }
    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    if (t1 > tMin) {
      tMin = t1;
      entryAxis = a;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  if (tMax < 0) return null;
  if (tMin < 0) return null; // origin INSIDE the box: NOT a hit (L131b)
  return { t: tMin, axis: entryAxis, box };
}

// ---- (4) camera -> subject occlusion test ----
export function raycast(origin, target, boxes) {
  const toTarget = sub3(target, origin);
  const targetT = len3(toTarget);
  if (targetT < 1e-9) return { blocked: false, box: null, t: null, targetT };
  const dir = norm3(toTarget);
  let best = null;
  for (const box of boxes) {
    const hit = rayBox(origin, dir, box);
    if (hit && hit.t < targetT && (!best || hit.t < best.t)) best = hit;
  }
  if (!best) return { blocked: false, box: null, t: null, targetT };
  return { blocked: true, box: best.box, t: best.t, targetT };
}

// ---- (5) fail-closed model coverage ----
// builders: [{ name, model }] where model is "buildModel" | "glb" |
// "replay" (modelled) or null | "none" | missing (blind spot).
// A builder with no model FAILs — a missing model is a defect, never a pass.
export function checkBuilderCoverage(builders) {
  const errors = [];
  const warnings = [];
  let covered = 0;
  let uncovered = 0;
  for (const b of builders || []) {
    const name = (b && b.name) || "(unnamed builder)";
    const model = b && b.model;
    if (!model || model === "none") {
      uncovered += 1;
      errors.push(
        `[RAYCAST_COVERAGE] builder '${name}' has no model in buildModel() — geometry invisible to raycast gates (fail-closed, not a blind spot)`,
      );
    } else if (!["buildModel", "glb", "replay"].includes(model)) {
      warnings.push(`[RAYCAST_COVERAGE] builder '${name}' has unknown model kind '${model}' — treated as covered, verify manually`);
      covered += 1;
    } else {
      covered += 1;
    }
  }
  return { errors, warnings, covered, uncovered, total: (builders || []).length };
}

// ---- (6) E-3: fail-closed coverage of EPISODE-LOCAL builders ----
// Spec: preflight-perfect-spec.md §3.2 E-3 + §2.1 (occlusion/sightline
// rows); research static-bug-detection §4 (e) + §2.2 #2.
//
// Problem: `buildModel()` (scripts/qa_geometry.mjs) is an allowlist. It
// replays the street, the warung shelter, motorbikes, signposts, raw
// top-level Mesh literals and standalone createModularBuilding calls —
// but NEVER a local episode builder (`buildKembangApi`,
// `buildPagarBambu`, `buildSajadahGulung`, ...), NEVER an interior
// `box()`/`cyl()` group (the door-set walls), NEVER a `PlaneGeometry`
// mesh, and NEVER a `placeCC0Model` GLB placement. Those geometries
// were invisible to every raycast gate: the starburst leaked into 8
// shots (R1-8), a fence pole covered Pak RT's face (R1-10/R2-7), poles
// could not be checked as subjects (R2-11/R2-12), and the door-set
// wall never existed as a mesh (R1-17).
//
// This section is the gate side of E-3: it inventories EVERY geometry
// site in an episode `world.ts` and fails closed on any site with no
// model. The replay side lives in `scripts/qa_geometry.mjs` (the E-3
// patch — `replayLocalBuilders`, marker `[E-3-LOCAL-BUILDER-REPLAY]`);
// this gate does NOT trust a registry claim about it. It reads the
// qa_geometry.mjs source for the marker (`buildModelSupportsLocalBuilders`)
// and only then counts local builders as modelled. Before the patch
// lands, every local builder FAILs — that is the correct verdict, not
// a false positive: the geometry really is invisible to the gates.
//
// Recognized-builder inventory (what counts as "modelled"):
//   - local `build*` function with geometry AND the replay marker
//     present in qa_geometry.mjs AND only supported constructs in its
//     body (Box/Cylinder/Sphere/Cone/Circle/Plane/TorusGeometry,
//     box()/cyl()/strut() factories, nested build* calls, placeCC0Model,
//     known core builders) -> "buildModel"
//   - inline `box()`/`cyl()`/`PlaneGeometry` site outside any build*
//     body (door-set walls, dawn-ray planes, tread/wear overlay planes)
//     AND the replay marker present -> "buildModel"
//   - `placeCC0Model(assets.glbs.<key>, ...)` whose GLB resolves to a
//     file under public/ and parses via parseGlbBbox -> "glb"
//   - core builders buildModel() replays today (createVillageStreet,
//     createJavaneseWarungSaung, createMotorbikeRig, createPBRSignPost,
//     createModularBuilding; createRaffiaStrand only with the marker)
//     -> "buildModel"
//   - top-level raw `new THREE.Mesh(new THREE.Box|CylinderGeometry)`
//     literals -> "buildModel" (replayed by qa_geometry.mjs today)
//
// Known limitations (honest, not hidden):
//   - Actors are 2D cards, lights/sky/far-field/canvas textures are
//     not occluder geometry: other `create*` calls are skipped, not
//     flagged. A NEW occluding core builder must be added to
//     KNOWN_REPLAYED_CORE + replayed in buildModel() first.
//   - A builder whose body uses an unsupported construct (e.g.
//     TubeGeometry directly) FAILs even after the patch, until the
//     replay learns that construct. The scanner and the replay share
//     the SUPPORTED_GEOMETRIES + factory contract above.
//   - Placement precision (single-source positions, pole-shift
//     arithmetic) is NOT checked here — that is [SINGLE_SOURCE_POSITION].
//     This gate checks EXISTENCE of a model, not its exact coordinates.

export const LOCAL_BUILDER_REPLAY_MARKER = "[E-3-LOCAL-BUILDER-REPLAY]";
const GEOMETRY_MODULE_PATH = path.join(REPO_ROOT, "scripts", "qa_geometry.mjs");
const GLB_REGISTRY_PATH = path.join(REPO_ROOT, "src", "core", "glbRegistry.ts");

// Core builders buildModel() replays (qa_geometry.mjs). createRaffiaStrand
// is replayed ONLY by the E-3 patch (analytic tube AABB).
export const KNOWN_REPLAYED_CORE = [
  "createVillageStreet",
  "createJavaneseWarungSaung",
  "createMotorbikeRig",
  "createPBRSignPost",
  "createModularBuilding",
];
export const PATCH_ONLY_CORE = ["createRaffiaStrand"];

// Geometry types the E-3 local-builder replay understands.
// TorusGeometry: a flat ring — modelled as its ring-plane box
// (2(R+r) x 2(R+r) x 2r, oriented by the mesh matrix); the bicycle
// wheels in `mk("sepeda_onthel", ...)` are the reason it is listed.
export const SUPPORTED_GEOMETRIES = [
  "BoxGeometry",
  "CylinderGeometry",
  "SphereGeometry",
  "ConeGeometry",
  "CircleGeometry",
  "PlaneGeometry",
  "TorusGeometry",
];
// Local mesh factories an episode world.ts may define (v2: box/cyl/strut).
const LOCAL_FACTORIES = ["box", "cyl", "strut"];

/**
 * Does the buildModel() implementation actually replay local episode
 * builders? True only when scripts/qa_geometry.mjs carries BOTH the
 * E-3 marker comment AND the replayLocalBuilders function. Pass
 * `sourceText` in tests to avoid depending on the repo file's state.
 */
export function buildModelSupportsLocalBuilders(sourceText = null) {
  const src =
    sourceText ??
    (fs.existsSync(GEOMETRY_MODULE_PATH) ? fs.readFileSync(GEOMETRY_MODULE_PATH, "utf8") : "");
  return src.includes(LOCAL_BUILDER_REPLAY_MARKER) && /function\s+replayLocalBuilders\s*\(/.test(src);
}

function balancedBlockLocal(txt, openIdx) {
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

function lineOf(txt, idx) {
  return txt.slice(0, idx).split("\n").length;
}

/** Function-body spans (incl. the signature) for `function <name>(...) {` defs. */
function functionBodySpans(txt, names) {
  const spans = [];
  for (const name of names) {
    const re = new RegExp(`function\\s+${name}\\s*\\([^)]*\\)\\s*(?::[^{]+)?\\{`, "g");
    let m;
    while ((m = re.exec(txt)) !== null) {
      const openIdx = txt.indexOf("{", m.index);
      const block = openIdx >= 0 ? balancedBlockLocal(txt, openIdx) : null;
      if (block) spans.push({ name, start: m.index, end: openIdx + block.length });
    }
  }
  return spans;
}

function insideAnySpan(spans, idx) {
  return spans.some((s) => idx >= s.start && idx < s.end);
}

/** True when idx sits after `//` on its own line (a comment, not code). */
function inLineComment(txt, idx) {
  const lineStart = txt.lastIndexOf("\n", idx - 1) + 1;
  return txt.slice(lineStart, idx).includes("//");
}

/**
 * Does a local builder body use only constructs the E-3 replay
 * understands? Returns { ok, reason } — reason names the first
 * unsupported construct, so the FAIL tells the builder what to fix.
 */
export function usesOnlySupportedLocalGeometry(body, worldTxt) {
  const geoRe = /new THREE\.Mesh\(\s*new THREE\.(\w+)\s*\(/g;
  let m;
  while ((m = geoRe.exec(body)) !== null) {
    if (!SUPPORTED_GEOMETRIES.includes(m[1])) {
      return { ok: false, reason: `uses unsupported geometry ${m[1]} (replay knows: ${SUPPORTED_GEOMETRIES.join(", ")})` };
    }
  }
  // A Mesh whose geometry is a variable / helper result, not a literal
  // `new THREE.<Geo>Geometry(...)` — the replay cannot size it.
  // NOTE: the trailing \S is load-bearing. Without it, `\s*` backtracks
  // into partial whitespace on a MULTILINE literal (`new THREE.Mesh(\n
  // new THREE.SphereGeometry(...))`) and the negative lookahead passes
  // on the leftover space — a false FAIL (buildSaungMinyak, 2026-12-10).
  const meshRe = /new THREE\.Mesh\(\s*(?!new THREE\.)\S/g;
  if (meshRe.test(body)) {
    return { ok: false, reason: "uses a THREE.Mesh whose geometry is not a literal `new THREE.<Geo>Geometry(...)`" };
  }
  // Local factories must exist in the file, or the replay cannot call them.
  for (const f of LOCAL_FACTORIES) {
    if (new RegExp(`\\b${f}\\s*\\(`).test(body) && !new RegExp(`function\\s+${f}\\s*\\(`).test(worldTxt)) {
      return { ok: false, reason: `calls local factory ${f}() but world.ts defines no \`function ${f}(\`` };
    }
  }
  // Unknown core builders inside a local builder: only known-replayed
  // ones (plus patch-only raffia) are supported.
  const createRe = /\b(create[A-Z][A-Za-z0-9_]*)\s*\(/g;
  while ((m = createRe.exec(body)) !== null) {
    if (!KNOWN_REPLAYED_CORE.includes(m[1]) && !PATCH_ONLY_CORE.includes(m[1])) {
      return { ok: false, reason: `calls core builder ${m[1]}() which buildModel() does not replay` };
    }
  }
  return { ok: true, reason: "" };
}

/** Resolve a `placeCC0Model` asset key to a GLB file under public/. Exported
 *  so the E-3 replay in qa_geometry.mjs uses the same resolution. */
export function resolveGlbAssetPath(worldTxt, key) {
  const findIn = (txt) => {
    const m = txt.match(new RegExp(`${key}\\s*:\\s*"([^"]+\\.glb)"`));
    return m ? m[1] : null;
  };
  let rel = findIn(worldTxt);
  if (!rel && fs.existsSync(GLB_REGISTRY_PATH)) {
    rel = findIn(fs.readFileSync(GLB_REGISTRY_PATH, "utf8"));
  }
  if (!rel) return null;
  for (const cand of [path.join(REPO_ROOT, "public", rel), path.join(REPO_ROOT, "public", "models", rel)]) {
    if (fs.existsSync(cand)) return cand;
  }
  return null;
}

/**
 * Inventory every geometry site in an episode world.ts.
 * Returns { builders: [{name, kind, model, reason, line, count}], errors, warnings }.
 * kind: local-builder | inline-group | plane | glb | core-builder | raw-mesh.
 * model: "buildModel" | "glb" | null (null = blind spot = FAIL).
 * Pass opts.geometrySourceText to override the qa_geometry.mjs marker read (tests).
 */
export function scanWorldBuilders(worldPath, opts = {}) {
  const absPath = path.resolve(worldPath);
  const worldTxt = fs.readFileSync(absPath, "utf8");
  const localReplay = buildModelSupportsLocalBuilders(opts.geometrySourceText ?? null);
  const builders = [];
  const errors = [];
  const warnings = [];

  // ---- (a) local build* function definitions ----
  const builderSpans = [];
  const defRe = /function\s+(build[A-Za-z0-9_]*)\s*\([^)]*\)\s*(?::[^{]+)?\{|const\s+(build[A-Za-z0-9_]*)\s*=\s*(?:\([^)]*\)|[A-Za-z0-9_]+)\s*=>\s*\{/g;
  let dm;
  while ((dm = defRe.exec(worldTxt)) !== null) {
    const name = dm[1] || dm[2];
    const openIdx = worldTxt.indexOf("{", dm.index);
    const block = openIdx >= 0 ? balancedBlockLocal(worldTxt, openIdx) : null;
    if (!block) continue;
    const body = block;
    builderSpans.push({ name, start: dm.index, end: openIdx + block.length });
    const hasMesh = /new THREE\.Mesh\s*\(/.test(body);
    const hasFactory = new RegExp(`\\b(?:${LOCAL_FACTORIES.join("|")})\\s*\\(`).test(body);
    const hasNested = /\bbuild[A-Za-z0-9_]*\s*\(/.test(body.replace(new RegExp(`function\\s+${name}\\b`), ""));
    const hasGlb = /placeCC0Model\s*\(/.test(body);
    const hasCore = [...KNOWN_REPLAYED_CORE, ...PATCH_ONLY_CORE].some((c) => new RegExp(`\\b${c}\\s*\\(`).test(body));
    if (!hasMesh && !hasFactory && !hasNested && !hasGlb && !hasCore) continue; // not a geometry builder
    const line = lineOf(worldTxt, dm.index);
    if (!hasMesh && !hasFactory && !hasNested && hasGlb) {
      builders.push({ name, kind: "local-builder", model: "glb", reason: "", line, count: 1 });
      continue;
    }
    if (!hasMesh && !hasFactory && !hasNested && hasCore) {
      builders.push({ name, kind: "local-builder", model: "buildModel", reason: "", line, count: 1 });
      continue;
    }
    if (!localReplay) {
      builders.push({
        name, kind: "local-builder", model: null,
        reason: "no model in buildModel(): local-builder replay not present in scripts/qa_geometry.mjs (E-3 patch not applied)",
        line, count: 1,
      });
      continue;
    }
    const sup = usesOnlySupportedLocalGeometry(body, worldTxt);
    builders.push({
      name, kind: "local-builder", model: sup.ok ? "buildModel" : null,
      reason: sup.ok ? "" : `no model in buildModel(): ${sup.reason}`,
      line, count: 1,
    });
  }

  // Imported builders: `build*` calls with no definition in this file
  // (e.g. buildDalilCutaway from ./cutaway) are NOT replayed by the
  // local-builder replay and are NOT counted as builders here — they
  // belong to another gate (qa_edu_cutaway for the cutaway). Warn so a
  // silently-unmodelled builder is visible instead of invisible.
  {
    const definedNames = new Set(builderSpans.map((s) => s.name));
    const seenWarn = new Set();
    // `build[A-Z]...`: the bare callback parameter `build(g)` in the mk()
    // helper is NOT a builder — requiring the capital after `build`
    // excludes it.
    const callRe = /\b(build[A-Z][A-Za-z0-9_]*)\s*\(/g;
    let cm;
    while ((cm = callRe.exec(worldTxt)) !== null) {
      const name = cm[1];
      if (definedNames.has(name) || seenWarn.has(name)) continue;
      if (inLineComment(worldTxt, cm.index)) continue;
      seenWarn.add(name);
      warnings.push(`[RAYCAST_COVERAGE] imported builder '${name}' is called but not defined in world.ts — not replayed by buildModel() (covered by its own gate, if any)`);
    }
  }

  // Spans to exclude from the inline scan: builder bodies + the local
  // mesh-factory definitions (their `new THREE.Mesh` is the factory
  // itself, not a geometry site).
  const excludeSpans = [...builderSpans, ...functionBodySpans(worldTxt, LOCAL_FACTORIES)];

  // ---- (b) inline geometry sites outside any build* body ----
  // Grouped by the parent group in `.add(...)`: door-set walls land on
  // `doorGroup`, dawn-ray planes on `dawnRays`, tread/wear planes on the
  // GLB wrapper (`pair` / `adultWear`).
  const inlineSites = new Map(); // parent -> { kinds:Set, count, firstLine }
  // Ambient props are built via mk("name", pos, (g) => {...}) — the
  // callback param is always `g`, so attribute those sites to the mk
  // name instead of the meaningless `g`.
  const mkNameBefore = (idx) => {
    const all = [...worldTxt.slice(0, idx).matchAll(/mk\(\s*"([^"]+)"/g)];
    return all.length ? all[all.length - 1][1] : null;
  };
  const noteInline = (parent, kind, idx) => {
    if (parent === "g") {
      const mkName = mkNameBefore(idx);
      if (mkName) parent = `mk:${mkName}`;
    }
    const key = parent || `inline@${lineOf(worldTxt, idx)}`;
    if (!inlineSites.has(key)) inlineSites.set(key, { kinds: new Set(), count: 0, firstLine: lineOf(worldTxt, idx) });
    const s = inlineSites.get(key);
    s.kinds.add(kind);
    s.count += 1;
  };
  const parentOfMeshVar = (varName, fromIdx) => {
    const m = worldTxt.slice(fromIdx).match(new RegExp(`(\\w+)\\.add\\(\\s*${varName}\\s*\\)`));
    return m ? m[1] : null;
  };
  // box()/cyl() calls (skip the `function box(` / `function cyl(` signatures).
  const fcRe = /\b(box|cyl)\s*\(/g;
  let fm;
  while ((fm = fcRe.exec(worldTxt)) !== null) {
    if (worldTxt.slice(Math.max(0, fm.index - 9), fm.index) === "function ") continue;
    if (inLineComment(worldTxt, fm.index)) continue;
    if (insideAnySpan(excludeSpans, fm.index)) continue;
    let parent = null;
    const before = worldTxt.slice(Math.max(0, fm.index - 40), fm.index);
    const addM = before.match(/(\w+)\.add\(\s*$/);
    if (addM) parent = addM[1];
    else {
      const assignM = worldTxt.slice(0, fm.index).match(/const\s+(\w+)\s*=\s*$/);
      if (assignM) parent = parentOfMeshVar(assignM[1], fm.index);
    }
    noteInline(parent, "inline-group", fm.index);
  }
  // Any other `new THREE.Mesh(new THREE.<Geo>Geometry(...))` outside builders
  // (PlaneGeometry beams/overlays, SphereGeometry knobs, ...).
  const meshRe2 = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.(\w+)\s*\(|(\w+)\.add\(\s*new THREE\.Mesh\(\s*new THREE\.(\w+)\s*\(/g;
  while ((fm = meshRe2.exec(worldTxt)) !== null) {
    if (inLineComment(worldTxt, fm.index)) continue;
    if (insideAnySpan(excludeSpans, fm.index)) continue;
    const geo = fm[2] || fm[4];
    // Top-level `const v = new Mesh(new Box|CylinderGeometry(...))` is a
    // raw-mesh literal (section (e) below) — replayed by buildModel()
    // today, not an inline site. Other geometries (Plane/Sphere/...)
    // assigned to a const ARE inline sites (knob, overlay planes).
    if (fm[1] && (geo === "BoxGeometry" || geo === "CylinderGeometry")) continue;
    if (!SUPPORTED_GEOMETRIES.includes(geo)) {
      // Unsupported inline geometry: a site the replay cannot model.
      builders.push({
        name: `inline@${lineOf(worldTxt, fm.index)}`, kind: "inline-mesh", model: null,
        reason: `no model in buildModel(): inline ${geo} is not a supported replay geometry`,
        line: lineOf(worldTxt, fm.index), count: 1,
      });
      continue;
    }
    let parent = fm[3] || null;
    if (fm[1]) parent = parentOfMeshVar(fm[1], fm.index);
    noteInline(parent, geo === "PlaneGeometry" ? "plane" : "inline-mesh", fm.index);
  }
  for (const [parent, s] of inlineSites) {
    const kinds = [...s.kinds];
    builders.push({
      name: parent,
      kind: kinds.includes("inline-group") ? "inline-group" : kinds[0],
      model: localReplay ? "buildModel" : null,
      reason: localReplay
        ? ""
        : "no model in buildModel(): inline geometry replay not present in scripts/qa_geometry.mjs (E-3 patch not applied)",
      line: s.firstLine,
      count: s.count,
    });
  }

  // ---- (c) placeCC0Model GLB placements ----
  const glbSites = new Map(); // key -> { count, firstLine }
  const glbRe = /placeCC0Model\s*\(\s*assets\.glbs\.(\w+)\s*,/g;
  while ((fm = glbRe.exec(worldTxt)) !== null) {
    const key = fm[1];
    if (!glbSites.has(key)) glbSites.set(key, { count: 0, firstLine: lineOf(worldTxt, fm.index) });
    glbSites.get(key).count += 1;
  }
  for (const [key, s] of glbSites) {
    const file = resolveGlbAssetPath(worldTxt, key);
    if (!file) {
      builders.push({
        name: `glb:${key}`, kind: "glb", model: null,
        reason: `no model in buildModel(): GLB asset '${key}' does not resolve to a file under public/`,
        line: s.firstLine, count: s.count,
      });
      continue;
    }
    try {
      parseGlbBbox(file);
      builders.push({ name: `glb:${key}`, kind: "glb", model: "glb", reason: "", line: s.firstLine, count: s.count });
    } catch (err) {
      builders.push({
        name: `glb:${key}`, kind: "glb", model: null,
        reason: `no model in buildModel(): GLB bbox unreadable (${err.message})`,
        line: s.firstLine, count: s.count,
      });
    }
  }
  // placeCC0Model with a non-assets.glbs.* first arg: unresolvable.
  const glbOtherRe = /placeCC0Model\s*\(\s*(?!assets\.glbs\.)([^\s,)]+)/g;
  while ((fm = glbOtherRe.exec(worldTxt)) !== null) {
    builders.push({
      name: `glb:${fm[1]}`, kind: "glb", model: null,
      reason: "no model in buildModel(): placeCC0Model asset is not assets.glbs.<key> — cannot resolve the GLB file",
      line: lineOf(worldTxt, fm.index), count: 1,
    });
  }

  // ---- (d) core-builder calls buildModel() replays ----
  for (const name of [...KNOWN_REPLAYED_CORE, ...PATCH_ONLY_CORE]) {
    const count = (worldTxt.match(new RegExp(`\\b${name}\\s*\\(`, "g")) || []).length;
    if (count === 0) continue;
    const patchOnly = PATCH_ONLY_CORE.includes(name);
    builders.push({
      name, kind: "core-builder",
      model: patchOnly && !localReplay ? null : "buildModel",
      reason: patchOnly && !localReplay
        ? "no model in buildModel(): createRaffiaStrand replay is part of the E-3 patch (not applied)"
        : "",
      line: lineOf(worldTxt, worldTxt.search(new RegExp(`\\b${name}\\s*\\(`))),
      count,
    });
  }

  // ---- (e) top-level raw Mesh literals (replayed by qa_geometry.mjs today) ----
  const rawRe = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.(BoxGeometry|CylinderGeometry)\s*\(/g;
  while ((fm = rawRe.exec(worldTxt)) !== null) {
    if (insideAnySpan(excludeSpans, fm.index)) continue;
    builders.push({ name: `mesh:${fm[1]}`, kind: "raw-mesh", model: "buildModel", reason: "", line: lineOf(worldTxt, fm.index), count: 1 });
  }

  for (const b of builders) {
    if (!b.model) {
      errors.push(
        `[RAYCAST_COVERAGE] builder '${b.name}' (${b.kind}, world.ts:${b.line}) has no model in buildModel() — ${b.reason}`,
      );
    }
  }
  return { builders, errors, warnings };
}

/**
 * Fail-closed coverage verdict for one episode world.ts.
 * Returns { builders, errors, warnings, covered, uncovered, total }.
 * Exit contract for the CLI: errors.length > 0 -> FAIL (exit 1).
 */
export function checkWorldCoverage(worldPath, opts = {}) {
  const scan = scanWorldBuilders(worldPath, opts);
  let covered = 0;
  let uncovered = 0;
  for (const b of scan.builders) {
    if (b.model) covered += 1;
    else uncovered += 1;
  }
  return {
    builders: scan.builders,
    errors: scan.errors,
    warnings: scan.warnings,
    covered,
    uncovered,
    total: scan.builders.length,
  };
}

// ---- repo scan: every GLB under public/models must yield a bbox ----
export function scanGlbDir(dir = DEFAULT_MODELS_DIR) {
  const found = [];
  const errors = [];
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && e.name.toLowerCase().endsWith(".glb")) found.push(p);
    }
  };
  walk(dir);
  const results = [];
  for (const f of found) {
    try {
      const b = parseGlbBbox(f);
      results.push({ file: path.relative(REPO_ROOT, f), ok: true, min: b.min, max: b.max, meshes: b.meshCount, draco: b.draco });
    } catch (err) {
      errors.push(`[GLB_BBOX_UNREADABLE] ${path.relative(REPO_ROOT, f)}: ${err.message}`);
      results.push({ file: path.relative(REPO_ROOT, f), ok: false, error: err.message });
    }
  }
  return { results, errors, total: found.length };
}

// ---- CLI ----
export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();

  const glbIdx = argv.indexOf("--glb");
  if (glbIdx >= 0) {
    const file = path.resolve(argv[glbIdx + 1] || "");
    const num = (flag, def) => {
      const i = argv.indexOf(flag);
      return i >= 0 ? Number(argv[i + 1]) : def;
    };
    const vec = (flag, def) => {
      const i = argv.indexOf(flag);
      return i >= 0 ? argv[i + 1].split(",").map(Number) : def;
    };
    try {
      const b = parseGlbBbox(file);
      const world = applyPlaceTransform(b, {
        targetHeight: argv.includes("--target-height") ? num("--target-height") : undefined,
        scale: num("--scale", 1),
        pos: vec("--pos", [0, 0, 0]),
        rotX: (num("--rot-x", 0) * Math.PI) / 180,
        rotY: (num("--rot-y", 0) * Math.PI) / 180,
        rotZ: (num("--rot-z", 0) * Math.PI) / 180,
      });
      console.log(`[RAYCAST_COVERAGE] ${path.relative(REPO_ROOT, file)}`);
      console.log(`  local bbox  min [${b.min.map((v) => v.toFixed(4)).join(", ")}] max [${b.max.map((v) => v.toFixed(4)).join(", ")}] meshes=${b.meshCount} draco=${b.draco}`);
      console.log(`  world bbox  min [${world.min.map((v) => v.toFixed(4)).join(", ")}] max [${world.max.map((v) => v.toFixed(4)).join(", ")}] scale=${world.scale.toFixed(4)}`);
      return 0;
    } catch (err) {
      console.error(`[GLB_BBOX_UNREADABLE] ${file}: ${err.message}`);
      return 1;
    }
  }

  const covIdx = argv.indexOf("--check-coverage");
  if (covIdx >= 0) {
    const file = path.resolve(argv[covIdx + 1] || "");
    let builders;
    try {
      builders = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (err) {
      console.error(`[RAYCAST_COVERAGE] cannot read builders JSON ${file}: ${err.message}`);
      return 2;
    }
    const r = checkBuilderCoverage(builders);
    for (const w of r.warnings) console.error(w);
    for (const e of r.errors) console.error(e);
    if (r.errors.length > 0) {
      console.error(`[RAYCAST_COVERAGE] FAIL: ${r.uncovered}/${r.total} builder(s) without a model`);
      return 1;
    }
    console.log(`[RAYCAST_COVERAGE] PASS: ${r.covered}/${r.total} builder(s) modelled`);
    return 0;
  }

  // E-3: fail-closed builder coverage for one episode world.ts.
  const worldIdx = argv.indexOf("--world");
  const positionalWorld = argv.find((a) => !a.startsWith("--") && a.endsWith("world.ts"));
  const worldArg = worldIdx >= 0 ? argv[worldIdx + 1] : positionalWorld;
  if (worldArg) {
    const file = path.resolve(worldArg);
    if (!fs.existsSync(file)) {
      console.error(`[RAYCAST_COVERAGE] world.ts not found: ${file}`);
      return 2;
    }
    let r;
    try {
      r = checkWorldCoverage(file);
    } catch (err) {
      console.error(`[RAYCAST_COVERAGE] cannot scan ${file}: ${err.message}`);
      return 2;
    }
    for (const b of r.builders) {
      const mark = b.model ? "MODELLED " : "MISSING  ";
      const extra = b.count > 1 ? ` x${b.count}` : "";
      console.log(
        `[RAYCAST_COVERAGE] ${mark}${b.name} (${b.kind}${extra}, world.ts:${b.line}) -> ${b.model ?? "NO MODEL"}${b.reason ? ` — ${b.reason}` : ""}`,
      );
    }
    for (const w of r.warnings) console.error(w);
    if (r.errors.length > 0) {
      for (const e of r.errors) console.error(e);
      console.error(`[RAYCAST_COVERAGE] FAIL: ${r.uncovered}/${r.total} builder(s) without a model in ${path.relative(REPO_ROOT, file)}`);
      return 1;
    }
    console.log(`[RAYCAST_COVERAGE] PASS: ${r.covered}/${r.total} builder(s) modelled in ${path.relative(REPO_ROOT, file)}`);
    return 0;
  }

  // Default: every GLB in public/models must parse to a bbox.
  if (!fs.existsSync(DEFAULT_MODELS_DIR)) {
    console.error(`[RAYCAST_COVERAGE] models dir not found: ${DEFAULT_MODELS_DIR}`);
    return 2;
  }
  const r = scanGlbDir(DEFAULT_MODELS_DIR);
  for (const e of r.errors) console.error(e);
  if (r.errors.length > 0) {
    console.error(`[RAYCAST_COVERAGE] FAIL: ${r.errors.length}/${r.total} GLB(s) unreadable`);
    return 1;
  }
  console.log(`[RAYCAST_COVERAGE] PASS: ${r.total} GLB(s) under public/models parse to a bbox`);
  return 0;
}

// ---- self-test ----
function makeGlb(json) {
  const jsonStr = JSON.stringify(json);
  const jsonPadded = jsonStr + " ".repeat((4 - (jsonStr.length % 4)) % 4);
  const total = 20 + jsonPadded.length;
  const buf = Buffer.alloc(total);
  buf.writeUInt32LE(GLTF_MAGIC, 0);
  buf.writeUInt32LE(2, 4);
  buf.writeUInt32LE(total, 8);
  buf.writeUInt32LE(jsonPadded.length, 12);
  buf.writeUInt32LE(JSON_CHUNK_TYPE, 16);
  buf.write(jsonPadded, 20, "utf8");
  return buf;
}

function makeTempDir() {
  const prefix = "qa-raycast-coverage-";
  const tryDir = (base) => {
    const d = fs.mkdtempSync(path.join(base, prefix));
    // Probe with a realistic write: mkdir + a 1-byte probe can succeed on a
    // nearly-full tmpfs while the real test files still fail (ENOSPC).
    fs.writeFileSync(path.join(d, ".probe"), Buffer.alloc(65536, 0));
    fs.rmSync(path.join(d, ".probe"));
    return d;
  };
  try {
    return tryDir(os.tmpdir());
  } catch {
    // /tmp is a 512M tmpfs shared by every parallel agent; fall back to
    // workspace scratch (same disk as the repo) instead of failing.
    const alt = path.join(REPO_ROOT, "..", "..", "workspace", "scratch-p0");
    fs.mkdirSync(alt, { recursive: true });
    return tryDir(alt);
  }
}

function selfTest() {
  const tmp = makeTempDir();
  let failures = 0;
  const check = (name, cond, detail = "") => {
    console.log(`[SELF-TEST] ${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` — ${detail}`}`);
    if (!cond) failures += 1;
  };
  const writeGlb = (name, json) => {
    const p = path.join(tmp, name);
    fs.writeFileSync(p, makeGlb(json));
    return p;
  };
  const boxJson = (min, max, extra = {}) => ({
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: "Mesh", ...extra }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 8, type: "VEC3", min, max }],
    ...{},
  });

  try {
    // 1. Real Mint GLB parses with the known bbox.
    const mint = path.join(REPO_ROOT, "public", "models", "mint", "rubber-flip-flops", "rubber-flip-flops.glb");
    let b = parseGlbBbox(mint);
    check(
      "Mint rubber-flip-flops bbox reads from JSON",
      approxVec(b.min, [-0.9058, -0.2109, -0.9464], 1e-3) &&
        approxVec(b.max, [0.907, 0.2077, 0.9472], 1e-3) &&
        b.meshCount === 1 && b.draco === false,
      JSON.stringify({ min: b.min, max: b.max, meshes: b.meshCount, draco: b.draco }),
    );

    // 2. Draco flag: min/max still present in JSON -> bbox works.
    const dracoPath = writeGlb("draco.glb", {
      ...boxJson([-1, -1, -1], [1, 1, 1]),
      extensionsUsed: ["KHR_draco_mesh_compression"],
    });
    b = parseGlbBbox(dracoPath);
    check("Draco GLB still yields bbox from JSON min/max", b.draco === true && approxVec(b.min, [-1, -1, -1]) && approxVec(b.max, [1, 1, 1]), JSON.stringify(b));

    // 3. Node TRS: translation + scale shift the bbox.
    const trsPath = writeGlb("trs.glb", boxJson([-1, 0, -1], [1, 2, 1], { translation: [10, 0, 0], scale: [2, 2, 2] }));
    b = parseGlbBbox(trsPath);
    check("node TRS applies (translate + scale)", approxVec(b.min, [8, 0, -2]) && approxVec(b.max, [12, 4, 2]), JSON.stringify({ min: b.min, max: b.max }));

    // 4. Node 4x4 matrix (column-major) applies.
    const mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1]; // translate (5,6,7)
    const matPath = writeGlb("mat.glb", boxJson([0, 0, 0], [1, 1, 1], { matrix: mat }));
    b = parseGlbBbox(matPath);
    check("node matrix applies", approxVec(b.min, [5, 6, 7]) && approxVec(b.max, [6, 7, 8]), JSON.stringify({ min: b.min, max: b.max }));

    // 5. POSITION accessor without min/max -> unreadable (fail, never silent pass).
    const noMinMax = writeGlb("nominmax.glb", {
      asset: { version: "2.0" },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 8, type: "VEC3" }],
    });
    let threw = false;
    try {
      parseGlbBbox(noMinMax);
    } catch {
      threw = true;
    }
    check("POSITION without min/max throws (unreadable)", threw);

    // 6. placeCC0Model mirror: targetHeight normalises height, floor snap puts min.y at pos.y.
    const local = { min: [-0.9058, -0.2109, -0.9464], max: [0.907, 0.2077, 0.9472] };
    const w = applyPlaceTransform(local, { targetHeight: 0.27, pos: [2, 0, -3] });
    check(
      "targetHeight 0.27 -> world height 0.27, floor-snapped at y=0, centred at x=2,z=-3",
      approx(w.max[1] - w.min[1], 0.27, 1e-3) &&
        approx(w.min[1], 0, 1e-6) &&
        approx((w.min[0] + w.max[0]) / 2, 2, 1e-6) &&
        approx((w.min[2] + w.max[2]) / 2, -3, 1e-6),
      JSON.stringify({ min: w.min, max: w.max, scale: w.scale }),
    );

    // 7. rotY 90deg swaps x/z extents.
    const w2 = applyPlaceTransform({ min: [-1, 0, -0.5], max: [1, 1, 0.5] }, { pos: [0, 0, 0], rotY: Math.PI / 2 });
    check(
      "rotY 90deg swaps x/z extents",
      approx(w2.max[0] - w2.min[0], 1, 1e-6) && approx(w2.max[2] - w2.min[2], 2, 1e-6),
      JSON.stringify({ min: w2.min, max: w2.max }),
    );

    // 8. rayBox: hit, miss, origin-inside is NOT a hit (L131b).
    const box = { min: [4, -1, -1], max: [6, 1, 1] };
    const hit = rayBox([0, 0, 0], [1, 0, 0], box);
    check("rayBox hits box straight ahead (t=4)", hit !== null && approx(hit.t, 4), JSON.stringify(hit));
    check("rayBox misses off-axis ray", rayBox([0, 0, 0], [0, 1, 0], box) === null);
    check("rayBox origin inside box is NOT a hit (L131b)", rayBox([5, 0, 0], [1, 0, 0], box) === null);

    // 9. raycast: box between camera and target blocks; box behind target does not.
    const r1 = raycast([0, 0, 0], [10, 0, 0], [box]);
    check("raycast blocks when box is between camera and target", r1.blocked === true && approx(r1.t, 4), JSON.stringify(r1));
    const behind = { min: [12, -1, -1], max: [14, 1, 1] };
    const r2 = raycast([0, 0, 0], [10, 0, 0], [behind]);
    check("raycast clear when box is behind the target", r2.blocked === false, JSON.stringify(r2));

    // 10. Fail-closed: synthetic builder without a model FAILs.
    const cov = checkBuilderCoverage([
      { name: "buildKembangApi", model: null },
      { name: "buildPagarBambu", model: "none" },
      { name: "createVillageStreet", model: "buildModel" },
      { name: "mint-rubber-flip-flops", model: "glb" },
    ]);
    check(
      "builder without model FAILs [RAYCAST_COVERAGE] (fail-closed)",
      cov.errors.length === 2 &&
        cov.errors.every((e) => e.includes("[RAYCAST_COVERAGE]")) &&
        cov.uncovered === 2 && cov.covered === 2,
      JSON.stringify(cov),
    );

    // 11. Bad magic throws.
    const badPath = path.join(tmp, "bad.glb");
    fs.writeFileSync(badPath, Buffer.from("NOPE"));
    let threwBad = false;
    try {
      parseGlbBbox(badPath);
    } catch {
      threwBad = true;
    }
    check("non-GLB file throws", threwBad);

    // ---- E-3: builder coverage fixtures (synthetic world.ts) ----
    const NO_MARKER = "// qa_geometry.mjs without the E-3 replay\n";
    const WITH_MARKER = `// ${LOCAL_BUILDER_REPLAY_MARKER}\nfunction replayLocalBuilders() {}\n`;
    const fixtureWorld = `
function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; }
function cyl(r1, r2, h, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 12), mat); m.position.set(x, y, z); return m; }
function buildKembangApi() {
  const g = new THREE.Group();
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), {});
  tip.position.set(-0.098, 0.367, 0); g.add(tip);
  const burst = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.16, 6), {});
    cone.position.set(0, 0, 0); burst.add(cone);
  }
  g.add(burst); return g;
}
function buildPagarBambu() {
  const g = new THREE.Group();
  for (let i = 0; i <= 10; i++) { const x = -0.75 + i * 0.15; g.add(cyl(0.028, 0.028, 1.2, {}, x, 0.6, 0)); }
  return g;
}
function buildSajadahGulung() {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.15, 20), {});
  g.add(roll); return g;
}
const doorGroup = new THREE.Group();
doorGroup.add(box(0.15, 3.0, 1.0, {}, -0.55, 1.5, -0.45));
doorGroup.add(box(2.24, 3.0, 0.2, {}, -1.57, 1.5, -1.4));
`;
    const fixturePath = path.join(tmp, "world.ts");
    fs.writeFileSync(fixturePath, fixtureWorld);

    // 12. Marker detection: replay present iff marker + function both exist.
    check(
      "buildModelSupportsLocalBuilders: marker + function -> true, either missing -> false",
      buildModelSupportsLocalBuilders(WITH_MARKER) === true &&
        buildModelSupportsLocalBuilders(NO_MARKER) === false &&
        buildModelSupportsLocalBuilders(`// ${LOCAL_BUILDER_REPLAY_MARKER}\n`) === false &&
        buildModelSupportsLocalBuilders("function replayLocalBuilders() {}\n") === false,
    );

    // 13. Pre-patch (no marker): starburst + fence poles + sajadah roll +
    // door-set walls ALL FAIL [RAYCAST_COVERAGE] (R1-8 / R1-10 / R2-7 / R1-17).
    const prePatch = checkWorldCoverage(fixturePath, { geometrySourceText: NO_MARKER });
    check(
      "pre-patch fixture: 4 builders without a model FAIL [RAYCAST_COVERAGE]",
      prePatch.errors.length === 4 &&
        prePatch.uncovered === 4 && prePatch.covered === 0 &&
        ["buildKembangApi", "buildPagarBambu", "buildSajadahGulung", "doorGroup"].every((n) =>
          prePatch.errors.some((e) => e.includes(`'${n}'`) && e.includes("[RAYCAST_COVERAGE]")),
        ),
      JSON.stringify(prePatch.errors),
    );

    // 14. Post-patch (marker present): the same fixture is fully modelled.
    const postPatch = checkWorldCoverage(fixturePath, { geometrySourceText: WITH_MARKER });
    check(
      "post-patch fixture: same 4 builders MODELLED, 0 errors",
      postPatch.errors.length === 0 && postPatch.covered === 4 && postPatch.uncovered === 0,
      JSON.stringify(postPatch),
    );

    // 15. Unsupported construct FAILs even with the marker (contract boundary).
    const tubePath = path.join(tmp, "world-tube.ts");
    fs.writeFileSync(
      tubePath,
      `function buildRaffiaBad() {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TubeGeometry({}, 64, 0.003, 6, false), {});
  g.add(tube); return g;
}
`,
    );
    const tube = checkWorldCoverage(tubePath, { geometrySourceText: WITH_MARKER });
    check(
      "TubeGeometry builder FAILs even with the marker (unsupported construct)",
      tube.errors.length === 1 && tube.errors[0].includes("TubeGeometry") && tube.errors[0].includes("[RAYCAST_COVERAGE]"),
      JSON.stringify(tube.errors),
    );

    // 16. GLB placement resolves to a real bbox (Mint flip-flops).
    const glbWorldPath = path.join(tmp, "world-glb.ts");
    fs.writeFileSync(
      glbWorldPath,
      `const ASSETS = { glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" } };
const pair = placeCC0Model(assets.glbs.flipflops, { pos: [0, 0, 0], targetHeight: 0.27 });
`,
    );
    const glbScan = scanWorldBuilders(glbWorldPath, { geometrySourceText: NO_MARKER });
    check(
      "placeCC0Model Mint GLB resolves to a parsed bbox (model glb)",
      glbScan.builders.some((b) => b.name === "glb:flipflops" && b.model === "glb") && glbScan.errors.length === 0,
      JSON.stringify(glbScan.builders),
    );

    // 17. Core builder + raw Mesh literal are already modelled today.
    const coreWorldPath = path.join(tmp, "world-core.ts");
    fs.writeFileSync(
      coreWorldPath,
      `const street = createVillageStreet({ key: "s", archetype: "ks_test", seed: 1 });
const pole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 0.2), {});
pole.position.set(1, 1.5, -2);
`,
    );
    const core = checkWorldCoverage(coreWorldPath, { geometrySourceText: NO_MARKER });
    check(
      "createVillageStreet + raw Mesh literal are MODELLED without the patch",
      core.errors.length === 0 && core.covered === 2 &&
        core.builders.some((b) => b.name === "createVillageStreet" && b.model === "buildModel") &&
        core.builders.some((b) => b.name === "mesh:pole" && b.model === "buildModel"),
      JSON.stringify(core.builders),
    );

    // 18. Multiline `new THREE.Mesh(\n new THREE.SphereGeometry(...))`
    // is a literal geometry, NOT a variable-geometry Mesh (buildSaungMinyak
    // false FAIL, 2026-12-10: the old meshRe backtracked into partial
    // whitespace and the negative lookahead passed on leftover space).
    check(
      "multiline Mesh literal passes usesOnlySupportedLocalGeometry",
      usesOnlySupportedLocalGeometry(
        `function buildSaungMinyak() {
  const g = new THREE.Group();
  const lampGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#f2e4ce" }),
  );
  lampGlass.position.set(0, 1.88, 0);
  g.add(lampGlass);
  return g;
}
`,
        "",
      ).ok === true,
    );

    // 19. A `build*` call with no definition in world.ts (imported
    // builder, e.g. buildDalilCutaway) warns but is not counted as a
    // builder and does not fail the gate.
    const impPath = path.join(tmp, "world-imported.ts");
    fs.writeFileSync(
      impPath,
      `import { buildDalilCutaway } from "./cutaway";
function createWorld() {
  const wCutaway = new THREE.Group();
  buildDalilCutaway(wCutaway, {});
  return wCutaway;
}
`,
    );
    const imp = checkWorldCoverage(impPath, { geometrySourceText: WITH_MARKER });
    check(
      "imported builder warns (not counted, not a FAIL)",
      imp.errors.length === 0 && imp.warnings.some((w) => w.includes("buildDalilCutaway")) &&
        !imp.builders.some((b) => b.name === "buildDalilCutaway"),
      JSON.stringify(imp),
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all 19 cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
