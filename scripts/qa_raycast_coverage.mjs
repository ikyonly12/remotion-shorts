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
 *
 * Usage:
 *   node scripts/qa_raycast_coverage.mjs                                  # scan public/models/** GLBs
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
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all 11 cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
