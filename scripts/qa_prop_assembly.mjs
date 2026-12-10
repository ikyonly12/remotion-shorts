#!/usr/bin/env node
// scripts/qa_prop_assembly.mjs
// [PROP_ASSEMBLY] — multi-part hero props must stay attached on screen.
//
// Why this gate exists: R1-11 (rombongan-gelap-subuh-v2, S35). The sparkler
// burst was built at local (0.1, 0.37) while the tilted stick's TRUE tip is
// at (-0.098, 0.367) — the burst floated 0.198 m off the tip, visible in the
// S35 close-up as a detached glowing cross. Preflight passed 28/28 GREEN:
// no gate ever compared a child part's screen position against its parent's.
//
// Checks (static only, no render — NDC projection via the episode's OWN
// cameraFor + repo-canonical projectNdc, same math as qa_ndc_subject):
//  - [PROP_ASSEMBLY_DETACHED] FAIL: in a shot where the prop is the
//    subject, a child part's anchor projects farther (screen px) from its
//    parent part's anchor than max(child screen radius, 5% of frame width).
//  - [PROP_ASSEMBLY_DETACHED] FAIL: a child part is in frame while its
//    parent part's anchor is out of frame / behind the camera (burst
//    without its stick). A dangling parent id or a malformed anchor is
//    also a FAIL (fail-closed: a declaration nobody can resolve is a lie).
//  - [PROP_ASSEMBLY_UNKNOWN] WARN (never FAIL): a prop that IS multi-part
//    declares no `parts`. "Multi-part" = shape in MULTI_PART_SHAPES
//    (from breakdown.ts `shape`, else world.ts defineHeroProp shape, else
//    breakdown `kind`), or id in KNOWN_ASSEMBLY_FAILURES — props that
//    have FAILED assembly before MUST declare parts (R1-11). WARN-only by
//    design: this gate must not become a false-positive machine.
//
// ─── The `parts:` schema (declaration, single source of truth) ───
// In `breakdown.ts` heroProps entries, optional field:
//     parts?: [{ id: "burst", anchor: [x, y, z], parent: "stick",
//                attach: "tip", radius?: 0.09 }]
//   - `anchor`: WORLD coordinates [x, y, z] — same frame as the heroProps
//     entry's own x/y/z (NOT group-local). It is the point where the part
//     attaches to its parent (e.g. the burst's centre, which must sit ON
//     the stick tip — NOT the burst's bounding-box centre if that differs).
//   - `parent`: id of another part in the SAME `parts` array (its anchor
//     is that part's attach point), or the prop's own id — meaning the
//     part attaches to the prop body itself. Root parts (parent = prop id)
//     are anchors only; they are never distance-checked against the prop
//     origin (a stick tip legitimately sits 0.38 m from its ground point).
//   - `attach`: free-text label ("tip" | "base" | "lid" | ...) —
//     documentation for the reader; the gate does not interpret it.
//   - `radius`: half-extent of the child part in metres (its on-screen
//     radius). Defaults to the prop's declared heroProps `radius`.
//   - NO episode file is migrated by this gate. The first migration is
//     the sparkler's own declaration (owner's job, not this file's):
//         parts: [
//           { id: "stick", anchor: [-0.698, 0.667, -10.8],
//             parent: "kembang_api_kecil" },
//           { id: "burst", anchor: [-0.698, 0.667, -10.8],
//             parent: "stick", attach: "tip", radius: 0.09 },
//         ]
//     (anchors = KEMBANG_API_POS [-0.6, 0.3, -10.8] + local tip
//     (-0.098, 0.367, 0) — the FIXED burst sits exactly on the tip.)
//
// Usage:
//   node scripts/qa_prop_assembly.mjs --slug rombongan-gelap-subuh-v2
//   node scripts/qa_prop_assembly.mjs --episode-dir src/series/<slug>
//   node scripts/qa_prop_assembly.mjs --self-test
// Exit: 0 = no FAIL (warnings allowed), 1 = any FAIL, 2 = usage/IO error.
// Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` will call
// once this gate is wired in (integration is a separate step, not this file).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadTsModule } from "./qa_geometry.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SERIES_DIR = path.join(REPO_ROOT, "src", "series");
const ASPECT = 9 / 16; // vertical 1080x1920
const FRAME_W = 1080;
const FRAME_H = 1920;
const US = [0, 0.25, 0.5, 0.75, 1];
const DETACH_MIN_PX = 0.05 * FRAME_W; // 54 px — a gap smaller than this is contact
const MULTI_PART_SHAPES = new Set(["sparkler", "lantern", "lamp", "chandelier", "swing", "kite", "windmill", "mobile", "flagpole"]);
// Props that have FAILED assembly before (R1-11): they MUST declare parts.
const KNOWN_ASSEMBLY_FAILURES = new Map([
  ["kembang_api_kecil", "R1-11 S35: burst floated 0.198 m off the stick tip"],
]);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const isVec3 = (v) => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number" && Number.isFinite(n));

// Screen position of a world point in px, plus whether it is in front of
// the camera. Returns null when behind the camera.
function projectPx(pt, cam, projectNdc) {
  const n = projectNdc(pt, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
  if (!n.inFront) return null;
  return { x: ((n.x + 1) / 2) * FRAME_W, y: ((1 - n.y) / 2) * FRAME_H, ndc: n };
}

// On-screen radius (px) of a part with world half-extent `radiusM` at
// `anchor`, measured along the camera-right axis.
function screenRadiusPx(anchor, radiusM, cam, projectNdc) {
  const fwd = norm(sub(cam.look, cam.pos));
  let right = cross(fwd, [0, 1, 0]);
  if (Math.hypot(...right) < 1e-6) right = [1, 0, 0];
  right = norm(right);
  const c = projectPx(anchor, cam, projectNdc);
  const e = projectPx([anchor[0] + right[0] * radiusM, anchor[1] + right[1] * radiusM, anchor[2] + right[2] * radiusM], cam, projectNdc);
  if (!c || !e) return 0;
  return Math.hypot(e.x - c.x, e.y - c.y);
}

function collectHeroProps(beatsMod) {
  const out = [];
  for (const loc of beatsMod.LOCATIONS || []) for (const p of loc.heroProps || []) out.push(p);
  for (const b of beatsMod.STORY_BEATS || beatsMod.BEATS || []) for (const p of b.heroProps || []) out.push(p);
  return out;
}

// shape of a prop: breakdown `shape` field, else world.ts defineHeroProp
// shape (text parse, same style as qa_prop_gated), else breakdown `kind`.
function propShape(prop, worldSrc) {
  if (typeof prop.shape === "string") return prop.shape;
  if (worldSrc) {
    const m = worldSrc.match(new RegExp(`defineHeroProp\\(\\s*"${prop.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^)]*?shape\\s*:\\s*"([^"]+)"`));
    if (m) return m[1];
  }
  return typeof prop.kind === "string" ? prop.kind : null;
}

export function checkGate({ storyMod, beatsMod, worldSrc, projectNdc }) {
  const errors = [];
  const warnings = [];
  const details = [];
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || null;
  if (!shots.length || typeof shotEval !== "function" || typeof projectNdc !== "function") {
    warnings.push("[PROP_ASSEMBLY] skipped: needs SHOTS + cameraFor evaluator + projectNdc.");
    return { errors, warnings, details, checked: 0 };
  }
  const props = collectHeroProps(beatsMod);
  const subjectShots = new Map(); // propId -> [shot, ...]
  for (const sh of shots) if (typeof sh.subject === "string") {
    if (!subjectShots.has(sh.subject)) subjectShots.set(sh.subject, []);
    subjectShots.get(sh.subject).push(sh);
  }
  let checked = 0;
  for (const prop of props) {
    if (typeof prop.id !== "string") continue;
    const parts = Array.isArray(prop.parts) ? prop.parts : null;
    const shape = propShape(prop, worldSrc);
    const isMultiPart = Boolean(parts) || MULTI_PART_SHAPES.has(shape) || KNOWN_ASSEMBLY_FAILURES.has(prop.id);
    if (!isMultiPart) { details.push({ id: prop.id, status: "single-part" }); continue; }
    if (!parts) {
      const why = KNOWN_ASSEMBLY_FAILURES.get(prop.id)
        || `shape "${shape}" is multi-part (stick+tip+burst, cord+fixture, ...)`;
      warnings.push(`[PROP_ASSEMBLY_UNKNOWN] ${prop.id}: multi-part prop declares no \`parts:\` in breakdown.ts (${why}) — assembly cannot be verified; declare parts (see qa_prop_assembly.mjs header) so the next build proves the parts stay attached.`);
      details.push({ id: prop.id, status: "unknown", shape });
      continue;
    }
    const byId = new Map(parts.map((p) => [p.id, p]));
    const shotsForProp = subjectShots.get(prop.id) || [];
    // Declaration integrity first (fail-closed, no camera needed).
    let declOk = true;
    for (const p of parts) {
      if (typeof p.id !== "string" || !isVec3(p.anchor)) {
        errors.push(`[PROP_ASSEMBLY_DETACHED] ${prop.id}: part ${JSON.stringify(p.id)} has a malformed anchor ${JSON.stringify(p.anchor)} — anchor must be a world [x, y, z].`);
        details.push({ id: prop.id, part: p.id, status: "bad-anchor" });
        declOk = false;
        continue;
      }
      if (typeof p.parent !== "string") {
        errors.push(`[PROP_ASSEMBLY_DETACHED] ${prop.id}: part "${p.id}" declares no parent — every part needs parent (another part id, or the prop id "${prop.id}").`);
        details.push({ id: prop.id, part: p.id, status: "no-parent" });
        declOk = false;
      } else if (p.parent !== prop.id && !byId.has(p.parent)) {
        errors.push(`[PROP_ASSEMBLY_DETACHED] ${prop.id}: part "${p.id}" declares parent "${p.parent}" which is not a part of the same prop — dangling parent.`);
        details.push({ id: prop.id, part: p.id, status: "dangling-parent" });
        declOk = false;
      }
    }
    if (!declOk) continue;
    if (shotsForProp.length === 0) {
      details.push({ id: prop.id, status: "declared-no-subject-shot", parts: parts.length });
      continue; // declared but never the shot subject: nothing to project
    }
    for (const sh of shotsForProp) {
      const span = Math.max(1, sh.b - sh.a);
      for (const u of US) {
        const f = Math.round(sh.a + u * span);
        let cam = null;
        try { cam = shotEval(sh.id, f); } catch { cam = null; }
        if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
        for (const p of parts) {
          if (p.parent === prop.id) continue; // root part: anchor only
          const parent = byId.get(p.parent);
          const childPx = projectPx(p.anchor, cam, projectNdc);
          const parentPx = projectPx(parent.anchor, cam, projectNdc);
          checked++;
          if (!childPx) continue; // child out of frame/behind: nothing to detach
          if (!parentPx) {
            errors.push(`[PROP_ASSEMBLY_DETACHED] Shot ${sh.id} (u=${u}, f=${f}): '${prop.id}' part "${p.id}" is IN frame but its parent "${p.parent}" is out of frame / behind the camera — ${p.id} without its ${p.parent}.`);
            details.push({ id: prop.id, part: p.id, shot: sh.id, u, status: "child-without-parent" });
            continue;
          }
          const distPx = Math.hypot(childPx.x - parentPx.x, childPx.y - parentPx.y);
          const radiusPx = screenRadiusPx(p.anchor, typeof p.radius === "number" ? p.radius : (prop.radius ?? 0.05), cam, projectNdc);
          const limitPx = Math.max(radiusPx, DETACH_MIN_PX);
          if (distPx > limitPx) {
            errors.push(`[PROP_ASSEMBLY_DETACHED] Shot ${sh.id} (u=${u}, f=${f}): '${prop.id}' part "${p.id}" is ${distPx.toFixed(0)} px from its parent "${p.parent}" (limit ${limitPx.toFixed(0)} px = max(child radius ${radiusPx.toFixed(0)} px, 5% frame ${DETACH_MIN_PX.toFixed(0)} px)) — child anchor [${p.anchor}] vs parent anchor [${parent.anchor}].`);
            details.push({ id: prop.id, part: p.id, shot: sh.id, u, status: "detached", distPx, limitPx });
          }
        }
      }
    }
    if (!errors.some((e) => e.includes(`'${prop.id}'`))) details.push({ id: prop.id, status: "attached", parts: parts.length, shots: shotsForProp.map((s) => s.id) });
  }
  return { errors, warnings, details, checked };
}

// ---------------------------------------------------------------- self-test
function selfTest() {
  let passes = 0, failures = 0;
  const assert = (cond, msg) => { if (cond) passes++; else { failures++; console.error(`[SELF-TEST FAIL] ${msg}`); } };
  const pc = loadTsModule(path.join(REPO_ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  // Synthetic episode: the REAL S35 camera (story.ts case 35, mid-shot
  // values — pos [-0.45,1.15,-9.0], look [-0.65,0.5,-11.3], fov 46) and the
  // REAL sparkler anchors. Pre-fix burst (0.1, 0.37 local) vs true tip
  // (-0.098, 0.367 local) at KEMBANG_API_POS [-0.6, 0.3, -10.8].
  const storyMod = {
    SHOTS: [{ id: 35, a: 2252, b: 2282, scene: "jalan_gelap", subject: "kembang_api_kecil" }],
    cameraFor: () => ({ pos: [-0.45, 1.15, -9.0], look: [-0.65, 0.5, -11.3], fov: 46 }),
  };
  const sparkler = (burstAnchor) => ({
    LOCATIONS: [{ id: "jalan_gelap", heroProps: [{
      id: "kembang_api_kecil", role: "hero", kind: "prop",
      x: -0.6, y: 0.3, z: -10.8, radius: 0.08, height: 0.5,
      parts: [
        { id: "stick", anchor: [-0.698, 0.667, -10.8], parent: "kembang_api_kecil" },
        { id: "burst", anchor: burstAnchor, parent: "stick", attach: "tip", radius: 0.09 },
      ],
    }] }],
  });
  // 1. NEGATIVE fixture (R1-11 pre-fix): burst at [-0.5, 0.67, -10.8]
  // (local x +0.1) vs tip [-0.698, 0.667, -10.8] — 0.198 m apart.
  const pre = checkGate({ storyMod, beatsMod: sparkler([-0.5, 0.67, -10.8]), worldSrc: "", projectNdc });
  assert(pre.errors.some((e) => e.includes("[PROP_ASSEMBLY_DETACHED]") && e.includes("Shot 35") && e.includes('"burst"')),
    `R1-11 fixture must FAIL [PROP_ASSEMBLY_DETACHED] on S35 burst, got: ${JSON.stringify(pre.errors)}`);
  const dist = pre.details.find((d) => d.status === "detached");
  assert(dist && dist.distPx > 150 && dist.distPx < 250,
    `R1-11 gap must measure ~195 px on screen, got ${dist ? dist.distPx.toFixed(0) : "none"} px`);
  assert(dist && dist.limitPx < dist.distPx,
    `R1-11 limit (${dist ? dist.limitPx.toFixed(0) : "?"}) must be below the gap`);
  // 2. FIXED fixture (HEAD): burst exactly on the tip.
  const fixed = checkGate({ storyMod, beatsMod: sparkler([-0.698, 0.667, -10.8]), worldSrc: "", projectNdc });
  assert(fixed.errors.length === 0, `fixed burst (on the tip) must PASS, got: ${JSON.stringify(fixed.errors)}`);
  // 3. Child-without-parent: parent anchor behind the camera, child in frame.
  const orphan = checkGate({
    storyMod, projectNdc,
    beatsMod: { LOCATIONS: [{ id: "jalan_gelap", heroProps: [{
      id: "kembang_api_kecil", x: -0.6, y: 0.3, z: -10.8, radius: 0.08, height: 0.5,
      parts: [
        { id: "stick", anchor: [-0.45, 1.15, -6.0], parent: "kembang_api_kecil" }, // behind camera (z -6 > cam z -9, looking -z)
        { id: "burst", anchor: [-0.698, 0.667, -10.8], parent: "stick", attach: "tip" },
      ],
    }] }] },
    worldSrc: "",
  });
  assert(orphan.errors.some((e) => e.includes("[PROP_ASSEMBLY_DETACHED]") && e.includes("without its")),
    `child in frame with parent behind camera must FAIL, got: ${JSON.stringify(orphan.errors)}`);
  // 4. Undeclared multi-part prop -> WARN [PROP_ASSEMBLY_UNKNOWN], not FAIL.
  const unknown = checkGate({
    storyMod, projectNdc, worldSrc: "",
    beatsMod: { LOCATIONS: [{ id: "jalan_gelap", heroProps: [
      { id: "kembang_api_kecil", x: -0.6, y: 0.3, z: -10.8, radius: 0.08, height: 0.5 },
    ] }] },
  });
  assert(unknown.errors.length === 0 && unknown.warnings.some((w) => w.includes("[PROP_ASSEMBLY_UNKNOWN]") && w.includes("kembang_api_kecil")),
    `undeclared known-failure prop must WARN (not FAIL), got errors=${JSON.stringify(unknown.errors)} warnings=${JSON.stringify(unknown.warnings)}`);
  // 5. Single-part prop with no parts -> silent (no WARN, no FAIL).
  const single = checkGate({
    storyMod, projectNdc, worldSrc: "",
    beatsMod: { LOCATIONS: [{ id: "jalan_gelap", heroProps: [
      { id: "bungkus_kurma", kind: "prop", x: 0, y: 0.15, z: -5, radius: 0.18, height: 0.25 },
    ] }] },
  });
  assert(single.errors.length === 0 && single.warnings.length === 0,
    `single-part prop must be silent, got ${JSON.stringify(single.errors)} ${JSON.stringify(single.warnings)}`);
  // 6. Dangling parent -> FAIL (fail-closed declaration).
  const dangling = checkGate({
    storyMod, projectNdc, worldSrc: "",
    beatsMod: { LOCATIONS: [{ id: "jalan_gelap", heroProps: [{
      id: "kembang_api_kecil", x: -0.6, y: 0.3, z: -10.8, radius: 0.08, height: 0.5,
      parts: [{ id: "burst", anchor: [-0.5, 0.67, -10.8], parent: "no_such_part" }],
    }] }] },
  });
  assert(dangling.errors.some((e) => e.includes("dangling parent")),
    `dangling parent must FAIL, got: ${JSON.stringify(dangling.errors)}`);
  // 7. Real HEAD tree: 0 FAIL (kembang_api_kecil still undeclared -> WARN only).
  const storyPath = path.join(REPO_ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
  if (fs.existsSync(storyPath)) {
    const realStory = loadTsModule(storyPath);
    const realBeats = loadTsModule(path.join(REPO_ROOT, "src/series/rombongan-gelap-subuh-v2/breakdown.ts"));
    const realWorld = fs.readFileSync(path.join(REPO_ROOT, "src/series/rombongan-gelap-subuh-v2/world.ts"), "utf8");
    const head = checkGate({ storyMod: realStory, beatsMod: realBeats, worldSrc: realWorld, projectNdc });
    assert(head.errors.length === 0, `HEAD tree must have 0 FAIL, got: ${JSON.stringify(head.errors)}`);
    assert(head.warnings.some((w) => w.includes("[PROP_ASSEMBLY_UNKNOWN]") && w.includes("kembang_api_kecil")),
      `HEAD must WARN that kembang_api_kecil (R1-11) still declares no parts, got: ${JSON.stringify(head.warnings)}`);
  } else {
    console.log("[SELF-TEST] HEAD assertions skipped: v2 story.ts not present.");
  }
  console.log(`[SELF-TEST] passes=${passes} failures=${failures}`);
  return failures > 0 ? 1 : 0;
}

// ---------------------------------------------------------------- CLI
function printUsage() {
  console.log([
    "Usage:",
    "  node scripts/qa_prop_assembly.mjs --slug <slug>",
    "  node scripts/qa_prop_assembly.mjs --episode-dir src/series/<slug>",
    "  node scripts/qa_prop_assembly.mjs --self-test",
    "Exit: 0 = no FAIL (warnings allowed), 1 = any FAIL, 2 = usage/IO error.",
  ].join("\n"));
}

export function runCli(argv) {
  let slug = null, episodeDir = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-test") return selfTest();
    if (a === "--slug") slug = argv[++i];
    else if (a === "--episode-dir") episodeDir = argv[++i];
    else if (a === "--help" || a === "-h") { printUsage(); return 0; }
    else { console.error(`unknown arg: ${a}`); printUsage(); return 2; }
  }
  const dir = episodeDir
    ? path.resolve(episodeDir)
    : slug
      ? path.join(DEFAULT_SERIES_DIR, slug)
      : path.join(REPO_ROOT, "src/series/rombongan-gelap-subuh-v2");
  const storyPath = path.join(dir, "story.ts");
  const breakdownPath = path.join(dir, "breakdown.ts");
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(storyPath) || !fs.existsSync(breakdownPath)) {
    console.error(`[PROP_ASSEMBLY] episode dir ${dir} needs story.ts + breakdown.ts.`);
    return 2;
  }
  const storyMod = loadTsModule(storyPath);
  const beatsMod = loadTsModule(breakdownPath);
  const worldSrc = fs.existsSync(worldPath) ? fs.readFileSync(worldPath, "utf8") : "";
  const pc = loadTsModule(path.join(REPO_ROOT, "src/core/propContract.ts"));
  const res = checkGate({ storyMod, beatsMod, worldSrc, projectNdc: pc.projectNdc });
  for (const w of res.warnings) console.log(`[WARN] ${w}`);
  for (const e of res.errors) console.error(`[FAIL] ${e}`);
  console.log(`[PROP_ASSEMBLY DONE] episode=${path.basename(dir)} checked=${res.checked} warnings=${res.warnings.length} failures=${res.errors.length}`);
  if (res.errors.length > 0) {
    console.error(`[PROP_ASSEMBLY FAIL] ${res.errors.length} detached part(s) — fix breakdown.ts parts anchors (or the world build) before cloud render.`);
    return 1;
  }
  return 0;
}

if (Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(runCli(process.argv.slice(2)));
}
