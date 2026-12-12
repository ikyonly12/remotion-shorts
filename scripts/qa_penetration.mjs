#!/usr/bin/env node
/**
 * qa_penetration — object-vs-object penetration gate (no render, no stills).
 *
 * WHY: every wired geometry gate before this one tests the camera->face
 * sightline or a 2D surface zone. None tests volume A vs volume B on a real
 * episode, so a bench post through an actor, a bench through a wall, an actor
 * sunk into the floor slab and a camera path through a solid wall all passed
 * preflight (audit core-gates.md §3-§4, ep5-ep6/ep9-ep10).
 *
 * HOW: reuse the qa_face_probe real-scene loader (setupProbe/sampleFrames):
 * create*World() + world.update(shot, frame, cam, scene) exactly like the
 * composition, so bespoke set pieces, crowd and hero staging are where the
 * render puts them. Colliders are world AABBs (Box3.setFromObject) of every
 * visible opaque mesh. Actor cards become logical cylinders (r = 0.32*scale,
 * design §4) at their real staging position; the camera is a point with a
 * 0.35 m clearance radius plus the segment between consecutive samples.
 *
 * Checks (FAIL, not WARN):
 *   [PEN_SOLID]  two solids overlap > 0.03 m on EVERY axis and the
 *                intersection is > 0.5% of the smaller solid's volume.
 *   [PEN_ACTOR]  actor cylinder penetrates a solid by > 0.02 m (solids whose
 *                top is <= base+0.50 m are seat/floor contact, not torso
 *                penetration; floor slabs are [PEN_GROUND] instead), or two
 *                actor centres are < 0.45 m apart.
 *   [PEN_CAMERA] camera point < 0.35 m from a solid / inside it, or the
 *                camera path segment between samples crosses a solid.
 *   [PEN_GROUND] actor base sunk > 0.02 m below the floor-slab top under it
 *                or floating > 0.05 m above it; prop sunk into / floating
 *                above its nearest support (see checkGround for bounds).
 *   [PEN_MODEL_EMPTY] world did not build / no colliders / no shots.
 *
 * Honest limits (printed in every run header):
 *   - Meshes sharing an immediate parent are parts of one logical prop /
 *     building; their mutual joins are NOT checked (construction overlaps
 *     inside one builder). Cross-parent penetration is checked.
 *   - AABB, not exact geometry: rotated props get inflated boxes.
 *   - InstancedMesh is skipped (its AABB spans all instances).
 *   - CC0/GLB props have no template headless (placeCC0Model throws
 *     [CC0_TEMPLATE_MISSING] since the C5 root fix); they are stubbed empty
 *     during the build (same seam as qa_scene_physics slug mode), so CC0
 *     props such as sandals are NOT colliders here. Count is printed.
 *   - Foliage/canopy, far-field, beams, glow, sky and blob shadows are not
 *     colliders.
 *
 * WAIVERS (per pair, never global): declare in the episode story.ts
 *   export const PENETRATION_ALLOW = [{ a, b, reason }]
 * or in config/penetration_waivers.json as { "<slug>": [{a,b,reason}] }.
 * a/b are substrings matched against the two labels in the finding (either
 * order; for actor/camera/ground findings b is the solid label and a is
 * "actor:<key>" / "camera" / the prop label). Waived findings print as
 * [PEN WAIVED] with the reason — never a silent PASS. A waiver without a
 * reason is ignored with a warning; an unused waiver warns.
 *
 * Usage:
 *   node scripts/qa_penetration.mjs <slug> [--frames 5] [--full] [--report]
 *   node scripts/qa_penetration.mjs --self-test
 * Exit 1 on any unwaived violation, 0 clean, 2 usage/build error.
 * --report prints everything and exits 0 (legacy episodes in preflight;
 * the mechanism and findings are identical, only the exit code differs).
 * --self-test runs synthetic fixtures of the historical bugs and exits
 * non-zero if any expected FAIL is not detected or any PASS case fails.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { setupProbe, sampleFrames } from "./qa_face_probe.mjs";
import { loadTs } from "./lib/load_ts.mjs";

const require = createRequire(import.meta.url);
const THREE = require("three");
const SU = 0.00216;

// ---------------------------------------------------------------------------
// Pure geometry core (plain boxes, unit-testable without a scene).
// Box = { label, min:[x,y,z], max:[x,y,z], parent? }
// ---------------------------------------------------------------------------
export const boxSize = (b) => [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
export const boxVol = (b) => { const s = boxSize(b); return Math.max(0, s[0]) * Math.max(0, s[1]) * Math.max(0, s[2]); };
// A ground slab is a wide thin box AT ground level. The max-y bound matters:
// a ceiling/plafon (wide thin box at y~3.1, added Ep5-8 rumah-emak after the
// Ep2 no-roof defect) otherwise reads as the floor and every actor "sinks"
// 3.16 m into it (false PEN_GROUND flood, 2026-12-12).
export const isGroundSlab = (b) => { const s = boxSize(b); return s[1] <= 0.35 && s[0] >= 1.2 && s[2] >= 1.2 && s[0] * s[2] >= 2.5 && b.max[1] <= 0.5; };

export function overlapDepths(a, b) {
  return [0, 1, 2].map((i) => Math.min(a.max[i], b.max[i]) - Math.max(a.min[i], b.min[i]));
}

/** [PEN_SOLID] predicate for one pair. Returns depths or null. */
export function solidPenetration(a, b) {
  if (a.parent && b.parent && a.parent === b.parent) return null; // one logical prop
  if (isGroundSlab(a) || isGroundSlab(b)) return null; // floor contact -> PEN_GROUND
  const d = overlapDepths(a, b);
  if (d[0] <= 0.03 || d[1] <= 0.03 || d[2] <= 0.03) return null;
  const vol = d[0] * d[1] * d[2];
  const small = Math.min(boxVol(a), boxVol(b));
  if (small <= 0 || vol / small <= 0.005) return null;
  // Support contact: bottom of one resting on top of the other.
  if (Math.abs(a.min[1] - b.max[1]) < 0.02 || Math.abs(b.min[1] - a.max[1]) < 0.02) return null;
  // Mount contact: shallow (<=0.05 m on the thin axis) with a flush face —
  // sign/poster/AC against a wall. Deep overlaps are never mounts.
  const thin = Math.min(...d);
  if (thin <= 0.05) {
    const flush = [0, 1, 2].some((i) =>
      Math.abs(a.min[i] - b.min[i]) < 0.02 || Math.abs(a.max[i] - b.max[i]) < 0.02 ||
      Math.abs(a.min[i] - b.max[i]) < 0.02 || Math.abs(a.max[i] - b.min[i]) < 0.02);
    if (flush) return null;
  }
  return d;
}

/** Actor cylinder {x,z,r,baseY,topY} vs solid box. Returns penetration m or null. */
export function actorPenetration(actor, b) {
  if (isGroundSlab(b)) return null; // PEN_GROUND owns the floor
  if (b.max[1] <= actor.baseY + 0.5) return null; // seat / low prop contact
  const yOv = Math.min(actor.topY, b.max[1]) - Math.max(actor.baseY, b.min[1]);
  if (yOv <= 0.03) return null;
  // Actor cards are oriented planes, not cylinders: front/back cards are
  // wide in X and ~0.12 m deep in Z (side cards the reverse). A cylinder
  // model flagged Laras standing 0.09 m in FRONT of a chair back as
  // 0.20 m penetration. Unknown facing keeps the cylinder (fail-closed).
  if (actor.facing === "front" || actor.facing === "back" || actor.facing === "side") {
    const hx = actor.facing === "side" ? 0.06 : actor.r;
    const hz = actor.facing === "side" ? actor.r : 0.06;
    const ovX = Math.min(actor.x + hx, b.max[0]) - Math.max(actor.x - hx, b.min[0]);
    const ovZ = Math.min(actor.z + hz, b.max[2]) - Math.max(actor.z - hz, b.min[2]);
    if (ovX <= 0.02 || ovZ <= 0.02) return null;
    return Math.min(ovX, ovZ);
  }
  const cx = Math.max(b.min[0], Math.min(actor.x, b.max[0]));
  const cz = Math.max(b.min[2], Math.min(actor.z, b.max[2]));
  const dist = Math.hypot(actor.x - cx, actor.z - cz);
  const pen = actor.r - dist;
  return pen > 0.02 ? pen : null;
}

/** Distance from point to AABB (0 when inside). */
export function pointBoxDistance(p, b) {
  let s = 0;
  for (let i = 0; i < 3; i++) {
    const c = Math.max(b.min[i], Math.min(p[i], b.max[i]));
    s += (p[i] - c) ** 2;
  }
  return Math.sqrt(s);
}

/** Segment vs AABB (slab method). True when the segment crosses the box. */
export function segmentHitsBox(p, q, b) {
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const d = q[i] - p[i];
    if (Math.abs(d) < 1e-9) {
      if (p[i] < b.min[i] || p[i] > b.max[i]) return false;
    } else {
      let ta = (b.min[i] - p[i]) / d, tb = (b.max[i] - p[i]) / d;
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      if (t0 > t1) return false;
    }
  }
  return true;
}

/**
 * [PEN_GROUND] for one actor/prop footprint.
 * supportTop = top of the highest ground slab under (x,z), or null.
 * Returns {kind:'sunk'|'floating', amount} or null.
 */
export function groundViolation(baseY, supportTop) {
  if (supportTop === null || supportTop === undefined) return null;
  if (baseY < supportTop - 0.02) return { kind: "sunk", amount: supportTop - baseY };
  if (baseY > supportTop + 0.05) return { kind: "floating", amount: baseY - supportTop };
  return null;
}

export function supportTopAt(boxes, x, z) {
  let top = null;
  for (const b of boxes) {
    if (!isGroundSlab(b)) continue;
    if (x >= b.min[0] && x <= b.max[0] && z >= b.min[2] && z <= b.max[2]) {
      if (top === null || b.max[1] > top) top = b.max[1];
    }
  }
  return top;
}

// ---------------------------------------------------------------------------
// Self-test: synthetic fixtures of the historical bugs. Every expected FAIL
// must be detected and every PASS case must stay clean, else exit non-zero.
// ---------------------------------------------------------------------------
export function runSelfTest(log = console.log) {
  const cases = [];
  const box = (label, min, max, parent) => ({ label, min, max, parent });
  const expect = (name, got, wantFail) => cases.push({ name, got: !!got, wantFail });

  // Ep6 bench backrest post x=-3.68 z=-11.21 vs Kang Udin staged (-3.7,-11.2):
  // the post sat on the actor's face axis (ep5-ep6.md A1).
  const tiang = box("bangku_tiang_sandaran", [-3.71, 0.045, -11.24], [-3.65, 0.595, -11.18], "bangku");
  const udin = { x: -3.7, z: -11.2, r: 0.32, baseY: 0, topY: 1.75 };
  expect("Ep6 tiang sandaran di sumbu wajah Kang Udin -> PEN_ACTOR", actorPenetration(udin, tiang), true);

  // Ep10 solid south wall + solid door frame filling the doorway
  // (ep9-ep10.md #14): wall y0..2.1 full width, frame y0..2.2 in the opening.
  const dinding = box("dinding_selatan_balai", [-5, 0, -7.075], [5.5, 2.1, -6.925], "balai");
  const kusen = box("kusen_pintu_solid", [-1.05, 0, -7.06], [1.55, 2.2, -6.94], "pintu");
  expect("Ep10 dinding solid x kusen solid menutup pintu -> PEN_SOLID", solidPenetration(dinding, kusen), true);
  expect("Ep10 segmen kamera menembus dinding solid -> PEN_CAMERA",
    segmentHitsBox([0, 1.6, -6.5], [0, 1.6, -8], dinding), true);
  expect("kamera di dalam AABB dinding -> jarak 0 < 0.35",
    pointBoxDistance([0, 1.6, -7], dinding) < 0.35, true);

  // Ep1 actor sunk 0.12 m: terrace slab top y=0.12, actor base y=0.
  const teras = box("teras_musala", [1, 0, -14], [8, 0.12, -11], "musala");
  const sunk = groundViolation(0, supportTopAt([teras], 2.2, -12.5));
  expect("Ep1 aktor tenggelam 0.12 di teras -> PEN_GROUND", sunk && Math.abs(sunk.amount - 0.12) < 1e-9, true);

  // Plafon Ep5-8 rumah-emak: wide thin box at y=3.04..3.16 is a CEILING,
  // never the floor slab (2026-12-12 false PEN_GROUND "sunk 3.16 m").
  const plafon = box("plafon_posyandu", [-3.4, 3.04, -1.7], [3.4, 3.16, 1.5], "set");
  expect("plafon y3.1 bukan ground slab -> PASS", isGroundSlab(plafon), false);
  expect("aktor di bawah plafon tidak tenggelam -> PASS",
    groundViolation(0, supportTopAt([plafon], 0, 0)), false);

  // Ep10 bench through the east wall by 0.65 m (ep9-ep10.md #20).
  const bangku = box("bangku_balai_timur", [3.95, 0.06, -9.8], [6.15, 0.54, -9.2], "bangku");
  const dindingTimur = box("dinding_timur_balai", [5.425, 0, -18], [5.575, 3.1, -7], "balai");
  expect("Ep10 bangku menembus dinding timur 0.65 -> PEN_SOLID", solidPenetration(bangku, dindingTimur), true);

  // PASS cases: objects separated by 0.5 m, prop resting on a table,
  // sign mounted flush, actor clear of the post, camera clear.
  const a = box("prop_a", [0, 0, 0], [0.5, 0.5, 0.5], "a");
  const b = box("prop_b", [1.0, 0, 0], [1.5, 0.5, 0.5], "b"); // 0.5 m gap
  expect("objek terpisah 0.5m -> PASS", solidPenetration(a, b), false);
  const meja = box("meja", [0, 0, 0], [1.2, 0.75, 0.6], "meja");
  const teko = box("teko", [0.4, 0.75, 0.2], [0.6, 0.95, 0.4], "teko");
  expect("prop di atas meja (support) -> PASS", solidPenetration(meja, teko), false);
  const sign = box("papan_nama", [0.2, 1.4, -0.03], [1.0, 1.9, 0.0], "sign");
  const wall = box("dinding", [0, 0, 0], [3, 3, 0.15], "balai");
  expect("sign nempel dinding (mount) -> PASS", solidPenetration(sign, wall), false);
  expect("aktor 0.5m dari tiang -> PASS",
    actorPenetration({ x: -3.18, z: -11.2, r: 0.32, baseY: 0, topY: 1.75 }, tiang), false);
  // Oriented card: front card 0.09 m in front of a chair back = PASS,
  // same card shifted into the back = FAIL, arm through hip plane = FAIL.
  const chairBack = box("kursi_back", [-2.86, 0.45, -3.09], [-2.14, 0.95, -3.04], "kursi");
  expect("kartu front 0,09m di depan sandaran kursi -> PASS",
    actorPenetration({ x: -2.2, z: -2.95, r: 0.29, baseY: 0, topY: 1.61, facing: "front" }, chairBack), false);
  expect("kartu front masuk sandaran kursi -> PEN_ACTOR",
    actorPenetration({ x: -2.2, z: -3.06, r: 0.29, baseY: 0, topY: 1.61, facing: "front" }, chairBack), true);
  const chairArm = box("kursi_arm", [-2.17, 0.63, -3.04], [-2.11, 0.67, -2.54], "kursi");
  expect("armrest menembus bidang pinggul kartu front -> PEN_ACTOR",
    actorPenetration({ x: -2.2, z: -2.95, r: 0.29, baseY: 0, topY: 1.61, facing: "front" }, chairArm), true);
  expect("kamera 0.5m dari dinding -> PASS", pointBoxDistance([0, 1.6, -6.425], dinding) < 0.35, false);
  expect("aktor berdiri tepat di atas slab -> PASS", groundViolation(0.12, 0.12), false);
  expect("segmen kamera sejajar dinding -> PASS",
    segmentHitsBox([-2, 1.6, -6.5], [2, 1.6, -6.5], dinding), false);

  let bad = 0;
  for (const c of cases) {
    const ok = c.got === c.wantFail;
    if (!ok) bad++;
    log(`[PEN SELF-TEST] ${ok ? "ok  " : "FAIL"} ${c.name} (detected=${c.got}, expected=${c.wantFail})`);
  }
  log(`[PEN SELF-TEST] ${cases.length - bad}/${cases.length} fixtures correct`);
  return bad === 0 ? 0 : 1;
}

// ---------------------------------------------------------------------------
// Real-scene extraction.
// ---------------------------------------------------------------------------
const NON_COLLIDER = /far_field|light_beam|beam_cone|glow|sky|blob|shadow|sun_|moon|halo|foliage|canopy|daun_pohon|api_obor|bohlam|light_/i;

function effectiveVisible(o) {
  for (let p = o; p; p = p.parent) if (p.visible === false) return false;
  return true;
}
function labelOf(o) {
  if (o.name) return o.name;
  for (let p = o.parent; p; p = p.parent) if (p.name) return `${p.name}:${o.geometry?.type ?? "mesh"}`;
  return `${o.geometry?.type ?? "mesh"}#${o.id}`;
}
function parentKey(o) {
  // Immediate named ancestor = logical prop/building. Unnamed parents fall
  // back to object identity so sibling parts of one builder still group.
  return o.parent ? (o.parent.name || `grp#${o.parent.id}`) : "root";
}

function extractScene(ctx) {
  const boxes = [];
  const actors = [];
  let instancedSkipped = 0;
  ctx.world.root.traverse((o) => {
    if (o.isInstancedMesh && effectiveVisible(o)) { instancedSkipped++; return; }
    if (!o.isMesh || !effectiveVisible(o)) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (mat && (mat.visible === false || mat.colorWrite === false ||
      mat.blending === THREE.AdditiveBlending ||
      (mat.transparent && (mat.opacity ?? 1) < 0.35) ||
      (mat.transparent && mat.depthWrite === false))) return;
    const label = labelOf(o);
    if (NON_COLLIDER.test(label)) return;
    const bb = new THREE.Box3().setFromObject(o);
    if (bb.isEmpty()) return;
    const size = bb.getSize(new THREE.Vector3());
    if (size.x > 15 || size.z > 15 || size.y > 15) return; // ground plane / horizon
    const isActorCard = Math.abs((o.geometry?.parameters?.height ?? 0) - 1000 * SU) < 1e-6 &&
      o.material?.map?.image?.__heads;
    if (isActorCard) {
      const pos = o.getWorldPosition(new THREE.Vector3());
      const scale = Math.abs(o.getWorldScale(new THREE.Vector3()).x) || 1;
      const actorKey = o.material.map.image.__actorKey ?? `actor#${o.id}`;
      actors.push({
        key: actorKey,
        facing: /(?:^|_)(front|back|side)(?:_|$)/.exec(actorKey)?.[1] ?? null,
        x: pos.x, z: pos.z, r: 0.32 * scale,
        baseY: pos.y, topY: pos.y + 1.75 * scale, scale,
      });
      return;
    }
    boxes.push({
      label, parent: parentKey(o),
      min: bb.min.toArray(), max: bb.max.toArray(),
    });
  });
  return { boxes, actors, instancedSkipped };
}

function loadWaivers(slug, story) {
  const out = [];
  const push = (raw, src) => {
    if (!Array.isArray(raw)) return;
    for (const w of raw) out.push({ a: w?.a, b: w?.b, reason: w?.reason, src, used: false,
      valid: typeof w?.a === "string" && w.a.length > 0 && typeof w?.b === "string" && w.b.length > 0 &&
        typeof w?.reason === "string" && w.reason.trim().length > 0 });
  };
  push(story?.PENETRATION_ALLOW, "story.ts PENETRATION_ALLOW");
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join("config", "penetration_waivers.json"), "utf8"));
    push(cfg?.[slug], "config/penetration_waivers.json");
  } catch { /* no config waivers */ }
  return out;
}

const fmtBox = (b) =>
  `${b.label} [${b.min.map((v) => v.toFixed(2)).join(",")}..${b.max.map((v) => v.toFixed(2)).join(",")}]`;
const centreKey = (b) => [0, 1, 2].map((i) => ((b.min[i] + b.max[i]) / 2).toFixed(1)).join(",");

/**
 * Headless CC0 seam (mirrors qa_scene_physics): episode builders read a
 * module-level loadedPack that is null in Node, so placeCC0Model receives
 * an undefined template and now throws. Wrap the cached CJS export so an
 * undefined template becomes an empty stub Group for this gate only, and
 * restore the strict original afterwards.
 */
function installHeadlessCC0Stub(counter) {
  const glb = loadTs(path.resolve("src/core/glbRegistry.ts"));
  const orig = glb.placeCC0Model;
  if (typeof orig !== "function" || orig.__qaStubbed) return () => {};
  const stub = new THREE.Group();
  stub.name = "qa_headless_glb_stub";
  const wrapped = (template, opts) => {
    if (!template) counter.n++;
    return orig(template ?? stub, opts);
  };
  wrapped.__qaStubbed = true;
  glb.placeCC0Model = wrapped;
  return () => { glb.placeCC0Model = orig; };
}

export function runPenetration(slug, { frames = 5 } = {}) {
  const cc0Stubbed = { n: 0 };
  const restoreCC0 = installHeadlessCC0Stub(cc0Stubbed);
  try {
    return runPenetrationInner(slug, { frames, cc0Stubbed });
  } finally {
    restoreCC0();
  }
}

function runPenetrationInner(slug, { frames = 5, cc0Stubbed }) {
  const ctx = setupProbe(slug);
  if (ctx.error) return { error: ctx.error };
  const shots = ctx.story.SHOTS ?? [];
  if (!shots.length) return { error: `[PEN_MODEL_EMPTY] ${slug}: story.ts has no SHOTS` };
  const waivers = loadWaivers(slug, ctx.story);
  const findings = new Map(); // dedupe key -> finding {token,msg,a,b,shots:Set}
  const add = (token, a, b, msg, shotId) => {
    const key = `${token}|${a}|${b}`;
    if (!findings.has(key)) findings.set(key, { token, a, b, msg, shots: new Set() });
    findings.get(key).shots.add(shotId);
  };
  let colliderCount = 0, actorCount = 0, samples = 0, instancedSkipped = 0;

  for (const shot of shots) {
    const frameList = sampleFrames(shot, frames);
    let prevCam = null;
    frameList.forEach((f, idx) => {
      try { ctx.world.update(shot.id, f, ctx.cam, ctx.scene, undefined); }
      catch (e) { add("PEN_MODEL_EMPTY", slug, `shot${shot.id}`, `world.update threw: ${e.message}`, shot.id); return; }
      ctx.scene.updateMatrixWorld(true);
      samples++;
      const { boxes, actors, instancedSkipped: inst } = extractScene(ctx);
      instancedSkipped = Math.max(instancedSkipped, inst);
      colliderCount = Math.max(colliderCount, boxes.length);
      actorCount = Math.max(actorCount, actors.length);
      const cam = ctx.cam.position.toArray();

      // Solid vs solid + prop ground: once per shot (mid sample) — the set
      // is static within a shot apart from visibility toggles.
      if (idx === Math.floor(frameList.length / 2)) {
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const d = solidPenetration(boxes[i], boxes[j]);
            if (!d) continue;
            add("PEN_SOLID", `${boxes[i].label}@${centreKey(boxes[i])}`, `${boxes[j].label}@${centreKey(boxes[j])}`,
              `${fmtBox(boxes[i])} x ${fmtBox(boxes[j])} overlap ${d.map((v) => v.toFixed(2)).join("x")} m`, shot.id);
          }
        }
        // Prop sunk into / floating above the floor slab under its centre.
        // Bounded to prop-sized solids so roofs/signs/lamps don't flood;
        // anything resting on furniture has no slab contact to judge here.
        for (const b of boxes) {
          if (isGroundSlab(b)) continue;
          const s = boxSize(b);
          if (s[1] > 1.2 || s[0] > 2 || s[2] > 2) continue;
          const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2;
          const top = supportTopAt(boxes, cx, cz);
          if (top === null) continue;
          if (b.min[1] < top - 0.02 && b.min[1] > top - 0.35) {
            add("PEN_GROUND", `${b.label}@${centreKey(b)}`, "floor-slab",
              `${fmtBox(b)} sunk ${(top - b.min[1]).toFixed(2)} m into floor slab (top y=${top.toFixed(2)})`, shot.id);
          } else if (b.min[1] > top + 0.05 && b.min[1] < top + 0.6 && s[1] <= 1.0 &&
            !/^(gh_street|yard_)/.test(b.label)) {
            // Floating only counts with no other support top just below it.
            // Support = a box whose top meets this bottom AND whose XZ
            // footprint overlaps this footprint (chair seat on 4 corner
            // legs: centre-inside-legs never holds, overlap does).
            const supported = boxes.some((o) => o !== b && !isGroundSlab(o) &&
              Math.abs(o.max[1] - b.min[1]) < 0.05 &&
              Math.min(b.max[0], o.max[0]) - Math.max(b.min[0], o.min[0]) > -0.005 &&
              Math.min(b.max[2], o.max[2]) - Math.max(b.min[2], o.min[2]) > -0.005);
            if (!supported) {
              add("PEN_GROUND", `${b.label}@${centreKey(b)}`, "floor-slab",
                `${fmtBox(b)} floating ${(b.min[1] - top).toFixed(2)} m above floor slab (top y=${top.toFixed(2)}), no support below`, shot.id);
            }
          }
        }
      }

      // Actor cylinder vs solids + actor ground + actor vs actor.
      for (const actor of actors) {
        const shortKey = actor.key.split("_").slice(0, 3).join("_");
        for (const b of boxes) {
          const pen = actorPenetration(actor, b);
          if (pen) {
            add("PEN_ACTOR", `actor:${shortKey}`, `${b.label}@${centreKey(b)}`,
              `actor ${shortKey} at (${actor.x.toFixed(2)},${actor.z.toFixed(2)}) r=${actor.r.toFixed(2)} penetrates ${fmtBox(b)} by ${pen.toFixed(2)} m`, shot.id);
          }
        }
        const top = supportTopAt(boxes, actor.x, actor.z);
        const gv = groundViolation(actor.baseY, top);
        if (gv) {
          add("PEN_GROUND", `actor:${shortKey}`, "floor-slab",
            `actor ${shortKey} at (${actor.x.toFixed(2)},${actor.z.toFixed(2)}) base y=${actor.baseY.toFixed(2)} ${gv.kind} ${gv.amount.toFixed(2)} m vs floor slab top y=${top.toFixed(2)}`, shot.id);
        }
      }
      for (let i = 0; i < actors.length; i++) {
        for (let j = i + 1; j < actors.length; j++) {
          const d = Math.hypot(actors[i].x - actors[j].x, actors[i].z - actors[j].z);
          if (d < 0.45) {
            const ka = actors[i].key.split("_").slice(0, 3).join("_");
            const kb = actors[j].key.split("_").slice(0, 3).join("_");
            add("PEN_ACTOR", `actor:${ka}`, `actor:${kb}`,
              `actors ${ka} and ${kb} centres ${d.toFixed(2)} m apart (< 0.45)`, shot.id);
          }
        }
      }

      // Camera clearance + path segment.
      for (const b of boxes) {
        if (isGroundSlab(b)) continue;
        const dist = pointBoxDistance(cam, b);
        if (dist < 0.35) {
          add("PEN_CAMERA", "camera", `${b.label}@${centreKey(b)}`,
            `camera (${cam.map((v) => v.toFixed(2)).join(",")}) ${dist.toFixed(2)} m from ${fmtBox(b)} (< 0.35)`, shot.id);
        } else if (prevCam && segmentHitsBox(prevCam, cam, b)) {
          add("PEN_CAMERA", "camera-path", `${b.label}@${centreKey(b)}`,
            `camera path segment crosses ${fmtBox(b)}`, shot.id);
        }
      }
      prevCam = cam;
    });
  }

  if (colliderCount === 0) {
    return { error: `[PEN_MODEL_EMPTY] ${slug}: world built but 0 colliders extracted — bespoke set not modelled, refusing to pass` };
  }

  const violations = [], waived = [], warnings = [];
  for (const f of findings.values()) {
    const w = waivers.find((x) => x.valid &&
      ((f.a.includes(x.a) && f.b.includes(x.b)) || (f.a.includes(x.b) && f.b.includes(x.a))));
    const line = `[${f.token}] shot ${[...f.shots].sort((x, y) => x - y).join(",")}: ${f.msg}`;
    if (w) { w.used = true; waived.push(`${line} — WAIVED (${w.src}): ${w.reason}`); }
    else violations.push(line);
  }
  for (const w of waivers) {
    if (!w.valid) warnings.push(`[PEN_WAIVER_INVALID] ${w.src}: ${JSON.stringify({ a: w.a, b: w.b })} needs a, b and a reason — ignored`);
    else if (!w.used) warnings.push(`[PEN_WAIVER_UNUSED] ${w.src}: ${w.a} x ${w.b} — nothing to waive, remove it`);
  }
  return { violations, waived, warnings, shots: shots.length, samples, colliderCount, actorCount, instancedSkipped, cc0Stubbed: cc0Stubbed.n };
}

export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) return runSelfTest();
  const slug = args.find((a) => !a.startsWith("--")) ??
    (args.indexOf("--slug") >= 0 ? args[args.indexOf("--slug") + 1] : null);
  if (!slug) {
    console.error("Usage: node scripts/qa_penetration.mjs <slug> [--frames 5] [--full] [--report] | --self-test");
    return 2;
  }
  const framesIdx = args.indexOf("--frames");
  const frames = framesIdx >= 0 ? Number(args[framesIdx + 1]) : 5;
  const full = args.includes("--full");
  const t0 = Date.now();
  const r = runPenetration(slug, { frames });
  if (r.error) { console.error(r.error); return 2; }
  console.log(`[PEN] ${slug}: real scene via qa_face_probe loader, ${r.shots} shots x ${frames} samples (${r.samples} frames), max ${r.colliderCount} colliders, max ${r.actorCount} actors, ${r.instancedSkipped} instanced skipped, ${r.cc0Stubbed} CC0 props stubbed empty headless (not colliders); same-parent joins + foliage/far-field/beam excluded (see header)`);
  for (const w of r.warnings) console.log(`[PEN WARN] ${w}`);
  for (const w of r.waived) console.log(`[PEN WAIVED] ${w}`);
  const cap = full ? Infinity : 60;
  r.violations.slice(0, cap).forEach((v) => console.log(v));
  if (r.violations.length > cap) {
    console.log(`[PEN] ... ${r.violations.length - cap} more violations not printed (use --full)`);
  }
  const byToken = {};
  for (const v of r.violations) byToken[v.slice(1, v.indexOf("]"))] = (byToken[v.slice(1, v.indexOf("]"))] ?? 0) + 1;
  console.log(`[PEN] ${slug}: ${r.violations.length} violations ${JSON.stringify(byToken)}, ${r.waived.length} waived, ${r.warnings.length} warnings (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (args.includes("--report")) {
    console.log(`[PEN REPORT-ONLY] ${slug}: findings above do not fail this run (--report, legacy episode)`);
    return 0;
  }
  return r.violations.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(runCli());
