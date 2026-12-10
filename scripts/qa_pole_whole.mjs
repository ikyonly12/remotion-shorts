#!/usr/bin/env node
// scripts/qa_pole_whole.mjs
// [POLE_WHOLE] — N-3 (preflight-perfect-spec §3.4). A pole whose shaft is
// visible in a shot must be WHOLE in that shot: base in frame (or shaft
// crossing the frame) and tip in frame. FAIL [POLE_TIP_CLIPPED] otherwise.
//
// Rule (spec): for every pole from buildModel() (kind "pole": PLN utility
// poles, street lamps, house posts) and every shot camera (u = 0/0.25/
// 0.5/0.75/1, the episode's OWN cameraFor + repo-canonical projectNdc,
// same pattern as qa_ndc_subject.mjs):
//   - project base (cx, min.y, cz) and tip (cx, max.y, cz = top of AABB);
//   - the pole is "in play" when its shaft touches the frame (any sample
//     along base->tip projects in-frame, |ndc| < 1, in front);
//   - FAIL [POLE_TIP_CLIPPED] when in play and |ndc_y tip| > 1.
// This catches both R2 shapes: R2-11 (S37: base visible, tip cut) and
// R2-12 (S38: two background poles, tips cut, bases not visible — their
// shafts still cross the top edge, so they are in play).
//
// Exemption (declaration required, never silent): a pole listed in
// breakdown.ts POLE_CROPPED_BY_DESIGN (array of strings — case-insensitive
// substring match on the pole id — or {match, reason}) is "tall, cropped
// by design". It must then still show its BASE in frame AND read as a
// pole: the visible shaft must span >= 20% of frame height (0.4 NDC).
// Failing either -> FAIL [POLE_TIP_CLIPPED] (the exemption's conditions
// are not met, so the default rule applies).
//
// Unmodeled poles (E-3 dependency): buildModel() replays only the street
// builder; local episode builders (pagar bambu, jemuran, tali jemuran,
// saung posts) are NOT modeled yet (E-3 runs in parallel). Poles from
// those builders are reported [SKIP] [POLE_UNKNOWN] — LOUD, never a
// silent pass. Detection is generic: a direct g.add(cyl(r1, r2, h, ...))
// with h >= 1.0 m and slenderness h/(2*max(r)) >= 10 is a pole-like
// cylinder; its world position is resolved from the group's
// position.set/rotation.y when they are numeric literals, and
// cross-checked against modeled pole boxes (within 1 m) so an E-3-modeled
// pole stops being reported automatically.
//
// Known residuals (2026-12-10, v2 HEAD):
//  - The literal rule fires 33x on v2 HEAD — ALL on tall street poles
//    (PLN 6.4 m, bend 8.38 m / 5.03 m) whose tips are genuinely cut
//    (e.g. S1 c22m0, cut tip visible in still s_22). Short poles never
//    fail. This is the rule working as specified, not a false positive:
//    tall poles can only be whole from far away / looking up, so the
//    spec's intended path is a POLE_CROPPED_BY_DESIGN declaration in
//    breakdown.ts (base visible + reads-as-pole holds for all of them).
//    Do NOT wire this gate as FAIL into preflight until that declaration
//    lands (or land it WARN-first for one episode per spec §6) — wiring
//    it FAIL today would block every episode with a PLN pole.
//  - S38's clipped pole IS the tali jemuran east pole (3.3, 0..2.05,
//    -20.0): fix-round-2 commit 7c54192 names it ("S38 tiang jemuran
//    ujung masih terpotong") and static projection agrees (base in-frame,
//    tip NDC y ~1.25). It is unmodeled today, so the gate reports it as
//    [POLE_UNKNOWN] SKIP; once E-3 models it, the same rule FAILs it.
//  - S37's clipped dark+yellow pair is NOT any known pole: static
//    projection of every modeled pole + every local-builder pole says
//    whole (tali tip NDC y 0.85-0.93 in S37). Open forensic question —
//    possibly far-field/horizon poles (also outside buildModel) or a
//    render/static camera mismatch. Do NOT "fix" the gate to fail S37
//    without identifying the pole; the SKIP + this note is the honest
//    state until E-3 + far-field modeling close it.
//  - Crossarm/cable tips are NOT checked: tip = top of the pole AABB
//    only (spec). A crossarm end cut at the frame edge is a separate
//    (smaller) defect class.
//
// Usage: node scripts/qa_pole_whole.mjs [story.ts] [--self-test]
//   Default story: src/series/rombongan-gelap-subuh-v2/story.ts
//   Exit 1 on any FAIL; SKIP/unknown never fails the gate (it reports).
//   --self-test: synthetic R2-11/R2-12 replicas + whole/out-of-frame /
//   exemption units + real-tree assertions (v2 HEAD: modeled FAILs only
//   on tall poles >= 5 m, S37/S38 clean, 4 unmodeled builders SKIP, S38
//   tali geometry FAILs).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule, buildModel } from "./qa_geometry.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASPECT = 9 / 16; // vertical 1080x1920
const US = [0, 0.25, 0.5, 0.75, 1];
const MIN_VISIBLE_SHAFT_NDC = 0.4; // >= 20% of frame height reads as a pole
const POLE_NEAR_M = 1.0; // modeled-box cross-check radius for local poles

let warnings = 0;
let failures = 0;
let skipped = 0;
const warn = (m) => { warnings++; console.log(`[WARN] ${m}`); };
const fail = (m) => { failures++; console.error(`[FAIL] ${m}`); };
const skip = (m) => { skipped++; console.log(`[SKIP] ${m}`); };

// ---------------------------------------------------------------- geometry
const ndcOf = (pt, cam, projectNdc) =>
  projectNdc(pt, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
const inFrame = (n) => n.inFront && Math.abs(n.x) < 1 && Math.abs(n.y) < 1;

function poleFromBox(b) {
  return {
    id: b.id,
    cx: (b.min[0] + b.max[0]) / 2,
    cz: (b.min[2] + b.max[2]) / 2,
    y0: b.min[1], y1: b.max[1],
  };
}
const basePt = (p) => [p.cx, p.y0, p.cz];
const tipPt = (p) => [p.cx, p.y1, p.cz];

// Any sample along the shaft in frame? (base->tip, 9 samples — catches a
// shaft that enters from the top edge with its base below/out of frame,
// and a shaft crossing a corner; a pole fully out of frame has none.)
function shaftTouchesFrame(p, cam, projectNdc) {
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const n = ndcOf([p.cx, p.y0 + t * (p.y1 - p.y0), p.cz], cam, projectNdc);
    if (inFrame(n)) return true;
  }
  return false;
}

// NDC height of the visible part of the shaft (0 when fully out of frame).
function visibleShaftNdc(p, cam, projectNdc) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const n = ndcOf([p.cx, p.y0 + t * (p.y1 - p.y0), p.cz], cam, projectNdc);
    if (inFrame(n)) { lo = Math.min(lo, n.y); hi = Math.max(hi, n.y); }
  }
  return Number.isFinite(lo) ? hi - lo : 0;
}

// Returns a finding {code, why, baseNdc, tipNdc} or null (whole / out of
// frame / cannot judge because the tip is behind the camera).
function checkPole(p, cam, projectNdc, exempt) {
  const base = ndcOf(basePt(p), cam, projectNdc);
  const tip = ndcOf(tipPt(p), cam, projectNdc);
  if (!tip.inFront) return null;
  if (!shaftTouchesFrame(p, cam, projectNdc)) return null; // fully out
  if (exempt) {
    if (!inFrame(base)) {
      return { code: "POLE_TIP_CLIPPED", why: "cropped-by-design but base not visible", baseNdc: [base.x, base.y], tipNdc: [tip.x, tip.y] };
    }
    const vis = visibleShaftNdc(p, cam, projectNdc);
    if (vis < MIN_VISIBLE_SHAFT_NDC) {
      return { code: "POLE_TIP_CLIPPED", why: `cropped-by-design but visible shaft only ${(vis * 50).toFixed(0)}% of frame height (< 20%)`, baseNdc: [base.x, base.y], tipNdc: [tip.x, tip.y] };
    }
    return null;
  }
  if (Math.abs(tip.y) > 1) {
    return { code: "POLE_TIP_CLIPPED", why: `tip out of frame (ndc_y=${tip.y.toFixed(2)}) while shaft is visible`, baseNdc: [base.x, base.y], tipNdc: [tip.x, tip.y] };
  }
  return null;
}

// ---------------------------------------------------------------- exemptions
function loadExemptions(beatsMod) {
  const out = [];
  const decl = beatsMod?.POLE_CROPPED_BY_DESIGN;
  if (!Array.isArray(decl)) return out;
  for (const d of decl) {
    if (typeof d === "string") out.push({ match: d, reason: d });
    else if (d && typeof d.match === "string") out.push({ match: d.match, reason: d.reason || d.match });
  }
  return out;
}
const isExempt = (poleId, exemptions) =>
  exemptions.find((e) => poleId.toLowerCase().includes(e.match.toLowerCase())) || null;

// ------------------------------------------------- unmodeled local poles
// Safe numeric evaluator for position/rotation literals: numbers, Math.PI,
// + - * / and parens only. Anything with an identifier -> null.
function evalNumeric(expr) {
  const e = expr.replace(/Math\.PI/g, "3.141592653589793").trim();
  if (!/^[0-9.+\-*/() \t]+$/.test(e) || e === "") return null;
  try {
    const v = Function(`"use strict"; return (${e});`)();
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

// Parse one cyl(...) call starting at src[idx] ("cyl("). Returns the full
// call text + end index, or null. Balances parens (the material arg nests).
function parseCylCall(src, idx) {
  let depth = 0, i = idx;
  while (i < src.length) {
    const c = src[i];
    if (c === "(") depth++;
    else if (c === ")") { depth--; if (depth === 0) return { text: src.slice(idx, i + 1), end: i + 1 }; }
    i++;
  }
  return null;
}
function splitTopLevel(s) {
  const parts = []; let depth = 0, cur = "";
  for (const c of s) {
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth--;
    if (c === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += c;
  }
  parts.push(cur);
  return parts;
}

// Scan world.ts for direct g.add(cyl(...)) pole-like cylinders, group by
// enclosing builder function, resolve the group's world placement when
// its position.set/rotation.y are numeric literals, and cross-check each
// resolved pole against modeled pole boxes. Returns SKIP entries.
function findUnmodeledPoles(worldSrc, modeledBoxes) {
  const entries = new Map(); // fnName -> {count, resolved: [[x,z,h]], unresolved: n}
  const re = /g\.add\(\s*cyl\(/g;
  let m;
  while ((m = re.exec(worldSrc))) {
    const call = parseCylCall(worldSrc, m.index + "g.add(".length);
    if (!call) continue;
    const inner = call.text.slice(4, -1); // strip "cyl(" ... ")"
    const args = splitTopLevel(inner);
    if (args.length < 7) continue;
    const r1 = Number(args[0]), r2 = Number(args[1]), h = Number(args[2]);
    if (![r1, r2, h].every(Number.isFinite)) continue;
    if (h < 1.0 || h / (2 * Math.max(r1, r2)) < 10) continue; // not pole-like
    const lx = Number(args[4]), lz = Number(args[6]);
    const before = worldSrc.slice(0, m.index);
    const fns = [...before.matchAll(/function\s+(\w+)\s*\(/g)];
    const fn = fns.length ? fns[fns.length - 1][1] : "unknown";
    const e = entries.get(fn) || { count: 0, resolved: [], unresolved: 0 };
    e.count++;
    // Resolve the group's world placement: `const v = fn(...);`
    // `v.position.set(x, y, z);` + optional `v.rotation.y = ...`.
    let placed = null;
    const callSite = worldSrc.match(new RegExp(`\\b(\\w+)\\s*=\\s*${fn}\\s*\\(`));
    if (callSite) {
      const v = callSite[1];
      const posM = worldSrc.match(new RegExp(`${v}\\.position\\.set\\(([^)]+)\\)`));
      if (posM) {
        const parts = splitTopLevel(posM[1]).map((s) => evalNumeric(s));
        const rotM = worldSrc.match(new RegExp(`${v}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
        const rotY = rotM ? evalNumeric(rotM[1]) : 0;
        if (parts.every((x) => x !== null) && rotY !== null && Number.isFinite(lx) && Number.isFinite(lz)) {
          const [gx, , gz] = parts;
          const c = Math.cos(rotY), s = Math.sin(rotY);
          placed = [gx + lx * c + lz * s, gz - lx * s + lz * c, h];
        }
      }
    }
    if (placed) e.resolved.push(placed); else e.unresolved++;
    entries.set(fn, e);
  }
  const out = [];
  for (const [fn, e] of entries) {
    // A resolved pole is modeled when a buildModel pole box stands within
    // 1 m of it — E-3 landing retires the SKIP automatically.
    const uncovered = e.resolved.filter(([x, z]) =>
      !modeledBoxes.some((b) => Math.hypot((b.min[0] + b.max[0]) / 2 - x, (b.min[2] + b.max[2]) / 2 - z) < POLE_NEAR_M));
    const unknown = e.unresolved + uncovered.length;
    if (unknown > 0) {
      const where = uncovered.length
        ? `uncovered at ${uncovered.map(([x, z]) => `(${x.toFixed(1)}, ${z.toFixed(1)})`).join(", ")}`
        : "position unresolvable from source";
      out.push({ fn, count: e.count, unknown, where });
    }
  }
  return out;
}

// ---------------------------------------------------------------- gate
function runGate(storyPath) {
  const storyMod = loadTsModule(path.resolve(storyPath));
  const dir = path.dirname(path.resolve(storyPath));
  const beatsPath = path.join(dir, "breakdown.ts");
  const beatsMod = fs.existsSync(beatsPath) ? loadTsModule(beatsPath) : {};
  const worldPath = path.join(dir, "world.ts");
  const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || null;
  const findings = [];
  const skips = [];
  if (!shots || !shotEval || typeof projectNdc !== "function") {
    warn(`[POLE_WHOLE] skipped: needs executable story evaluator + SHOTS + projectNdc (shots=${shots ? shots.length : 0}, evaluator=${Boolean(shotEval)}).`);
    return { warnings, failures, skipped, findings, skips };
  }
  if (!fs.existsSync(worldPath)) {
    skip(`[POLE_UNKNOWN] no world.ts at ${path.relative(ROOT, worldPath)} — no pole is modeled, nothing checked.`);
    skips.push({ fn: "(no world.ts)" });
    return { warnings, failures, skipped, findings, skips };
  }
  const model = buildModel(worldPath);
  const poles = model.boxes.filter((b) => b.kind === "pole").map(poleFromBox);
  const exemptions = loadExemptions(beatsMod);
  const worldSrc = fs.readFileSync(worldPath, "utf8");
  // One finding per (shot, pole): the worst clip across u.
  const worst = new Map();
  for (const sh of shots) {
    const span = Math.max(1, sh.b - sh.a);
    for (const u of US) {
      const f = Math.round(sh.a + u * span);
      let cam = null;
      try { cam = shotEval(sh.id, f); } catch { cam = null; }
      if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
      for (const p of poles) {
        const ex = isExempt(p.id, exemptions);
        const r = checkPole(p, cam, projectNdc, ex);
        if (!r) continue;
        const key = `${sh.id}|${p.id}`;
        const prev = worst.get(key);
        const score = Math.abs(r.tipNdc[1]);
        if (!prev || score > prev.score) {
          worst.set(key, { shot: sh.id, u, f, pole: p.id, height: p.y1 - p.y0, exempt: ex ? ex.reason : null, ...r, score });
        }
      }
    }
  }
  for (const w of [...worst.values()].sort((a, b) => a.shot - b.shot || a.pole.localeCompare(b.pole))) {
    fail(`[POLE_TIP_CLIPPED] Shot ${w.shot} (u=${w.u}, f=${w.f}): pole '${w.pole}'${w.exempt ? ` [exempt: ${w.exempt}]` : ""} — ${w.why}; base ndc=(${w.baseNdc[0].toFixed(2)}, ${w.baseNdc[1].toFixed(2)}), tip ndc=(${w.tipNdc[0].toFixed(2)}, ${w.tipNdc[1].toFixed(2)}).`);
    findings.push({ shot: w.shot, u: w.u, f: w.f, code: "POLE_TIP_CLIPPED", level: "FAIL", id: w.pole, why: w.why, baseNdc: w.baseNdc, tipNdc: w.tipNdc, height: w.height });
  }
  for (const u of model.unreplayable || []) {
    skip(`[POLE_UNKNOWN] buildModel() unreplayable: ${u} — poles inside it are not checked.`);
    skips.push({ fn: "(unreplayable)", detail: u });
  }
  for (const e of findUnmodeledPoles(worldSrc, model.boxes.filter((b) => b.kind === "pole"))) {
    skip(`[POLE_UNKNOWN] ${e.fn}: ${e.unknown} of ${e.count} pole call site(s) not modeled in buildModel() (E-3 pending) — ${e.where}. Not checked, not a pass.`);
    skips.push(e);
  }
  return { warnings, failures, skipped, findings, skips };
}

// ---------------------------------------------------------------- self-test
function assert(cond, msg, state) {
  if (!cond) { state.failures++; console.error(`[SELF-TEST FAIL] ${msg}`); }
  else state.passes++;
}

function selfTest() {
  const state = { passes: 0, failures: 0 };
  const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  // Synthetic cameras (real projectNdc, S37-like downward wide + an
  // upward-looking one for the R2-12 base-below-frame shape).
  const camDown = { pos: [0, 2.0, 0], look: [0, 0.6, -10], fov: 46 };
  const camUp = { pos: [0, 1.0, 0], look: [0, 2.5, -10], fov: 46 };
  const show = (p, cam) => {
    const b = ndcOf(basePt(p), cam, projectNdc);
    const t = ndcOf(tipPt(p), cam, projectNdc);
    return `base=(${b.x.toFixed(2)}, ${b.y.toFixed(2)}) tip=(${t.x.toFixed(2)}, ${t.y.toFixed(2)})`;
  };
  // 1. R2-11 replica (S37 shape): base in frame, tip cut at the top edge.
  const r211 = { id: "r2-11-pole", cx: 0.2, cz: -8, y0: 0, y1: 5 };
  const r211b = ndcOf(basePt(r211), camDown, projectNdc);
  const r211t = ndcOf(tipPt(r211), camDown, projectNdc);
  assert(inFrame(r211b) && Math.abs(r211t.y) > 1, `R2-11 fixture geometry must be base-in/tip-out, got ${show(r211, camDown)}`, state);
  const f211 = checkPole(r211, camDown, projectNdc, null);
  assert(f211 && f211.code === "POLE_TIP_CLIPPED", `R2-11 replica must FAIL [POLE_TIP_CLIPPED], got ${JSON.stringify(f211)}`, state);
  // 2. R2-12 replica (S38 shape): TWO poles, shafts cross the top edge,
  //    tips cut, bases below the frame (not visible).
  for (const [i, cx] of [[1, 0.6], [2, -0.6]]) {
    const p = { id: `r2-12-pole-${i}`, cx, cz: -3.5, y0: 0, y1: 6 };
    const b = ndcOf(basePt(p), camUp, projectNdc);
    const t = ndcOf(tipPt(p), camUp, projectNdc);
    assert(!inFrame(b) && b.y < -1 && Math.abs(t.y) > 1 && shaftTouchesFrame(p, camUp, projectNdc),
      `R2-12 fixture pole ${i} must be base-below/shaft-in/tip-out, got ${show(p, camUp)}`, state);
    const f = checkPole(p, camUp, projectNdc, null);
    assert(f && f.code === "POLE_TIP_CLIPPED", `R2-12 replica pole ${i} must FAIL [POLE_TIP_CLIPPED], got ${JSON.stringify(f)}`, state);
  }
  // 3. Whole pole: base + tip in frame -> no finding.
  const whole = { id: "whole-pole", cx: 0, cz: -8, y0: 0, y1: 2 };
  assert(checkPole(whole, camDown, projectNdc, null) === null, `whole pole must PASS, got ${JSON.stringify(checkPole(whole, camDown, projectNdc, null))} (${show(whole, camDown)})`, state);
  // 4. Fully out-of-frame pole -> no finding (not a false FAIL).
  const out = { id: "out-pole", cx: 8, cz: -10, y0: 0, y1: 6 };
  assert(checkPole(out, camDown, projectNdc, null) === null, `out-of-frame pole must PASS, got ${JSON.stringify(checkPole(out, camDown, projectNdc, null))}`, state);
  // 5. Exemption: declared cropped-by-design, base visible + shaft reads
  //    as a pole -> PASS; same pole with base below the frame (shaft still
  //    in frame, tip cut) -> FAIL (the exemption requires a visible base).
  const ex = { match: "r2-11-pole", reason: "test" };
  assert(checkPole(r211, camDown, projectNdc, ex) === null, `exempt R2-11 pole (base visible, shaft reads) must PASS, got ${JSON.stringify(checkPole(r211, camDown, projectNdc, ex))}`, state);
  const exOut = { id: "r2-11-pole", cx: 0.2, cz: -3, y0: 0, y1: 5 };
  const exOutB = ndcOf(basePt(exOut), camDown, projectNdc);
  assert(!inFrame(exOutB) && exOutB.y < -1 && shaftTouchesFrame(exOut, camDown, projectNdc),
    `exempt-base-out fixture geometry must be base-below/shaft-in, got ${show(exOut, camDown)}`, state);
  const fExOut = checkPole(exOut, camDown, projectNdc, ex);
  assert(fExOut && fExOut.code === "POLE_TIP_CLIPPED", `exempt pole with base out of frame must FAIL, got ${JSON.stringify(fExOut)}`, state);
  // 6. Real tree (v2 HEAD): the literal N-3 rule fires ONLY on tall
  //    street poles (PLN 6.4 m, bend 8.38 m / 5.03 m) whose tips are
  //    genuinely cut — e.g. S1 c22m0, whose cut tip is visible in still
  //    s_22 (top-right, blurred background pole). Short poles never fail
  //    on HEAD. S37/S38 have NO modeled-pole FAILs (their culprits are
  //    unmodeled local builders -> SKIP, below). The fix for the tall
  //    poles is a POLE_CROPPED_BY_DESIGN declaration in breakdown.ts
  //    (the spec's intended path), NOT a gate change — so the test
  //    asserts the SHAPE of the result, not a green tree.
  const storyPath = path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
  if (!fs.existsSync(storyPath)) {
    console.log("[SELF-TEST] real-tree assertions skipped: v2 story.ts not present.");
  } else {
    const before = { w: warnings, f: failures, s: skipped };
    const res = runGate(storyPath);
    const modeledFails = res.findings.filter((x) => x.level === "FAIL");
    assert(modeledFails.length > 0, `v2 HEAD must produce modeled-pole FAILs (tall poles, literal rule), got 0`, state);
    assert(modeledFails.every((x) => x.height >= 5), `every v2 modeled FAIL must be a tall pole (h >= 5 m), got ${JSON.stringify(modeledFails.filter((x) => x.height < 5))}`, state);
    assert(modeledFails.some((x) => x.shot === 1 && x.id.endsWith("c22m0")), `v2 HEAD must FAIL S1 c22m0 (cut tip visible in still s_22), got ${JSON.stringify(modeledFails.filter((x) => x.shot === 1))}`, state);
    assert(!modeledFails.some((x) => x.shot === 37 || x.shot === 38), `v2 HEAD must have no modeled-pole FAILs in S37/S38 (culprits unmodeled), got ${JSON.stringify(modeledFails.filter((x) => x.shot === 37 || x.shot === 38))}`, state);
    const skipFns = res.skips.map((s) => s.fn);
    for (const fn of ["buildPagarBambu", "buildJemuranSarung", "buildTaliJemuran", "buildSaungMinyak"]) {
      assert(skipFns.includes(fn), `v2 HEAD must SKIP unmodeled builder ${fn}, got skips=${JSON.stringify(skipFns)}`, state);
    }
    assert(res.skipped >= 4, `v2 HEAD must SKIP >= 4 unmodeled pole groups, got skipped=${res.skipped}`, state);
    // S38 tali jemuran east pole, measured from world.ts: buildTaliJemuran
    // cyl(0.035, 0.045, 2.05) at local (8.3, 1.02, 0), group at
    // (-5.0, 0, -20.0) -> world (3.3, 0..2.05, -20.0). With the REAL S38
    // camera it must FAIL: this is the E-3 preview — once the pole is
    // modeled, the gate catches the documented S38 residual.
    const storyMod = loadTsModule(storyPath);
    const cam38 = storyMod.cameraFor(38, 2485);
    const tali = { id: "tali-east", cx: 3.3, cz: -20.0, y0: 0, y1: 2.05 };
    const f38 = checkPole(tali, cam38, projectNdc, null);
    assert(f38 && f38.code === "POLE_TIP_CLIPPED", `S38 tali pole (measured) must FAIL [POLE_TIP_CLIPPED], got ${JSON.stringify(f38)} (${show(tali, cam38)})`, state);
    // Same pole in S37 is whole statically (tip NDC y ~0.90) — the R2
    // still shows a clipped pair there, but no KNOWN pole explains it
    // (see header); assert the honest static state, not the still.
    const cam37 = storyMod.cameraFor(37, 2423);
    assert(checkPole(tali, cam37, projectNdc, null) === null, `S37 tali pole must PASS statically, got ${JSON.stringify(checkPole(tali, cam37, projectNdc, null))} (${show(tali, cam37)})`, state);
    warnings = before.w; failures = before.f; skipped = before.s;
  }
  console.log(`[SELF-TEST] passes=${state.passes} failures=${state.failures}`);
  return state.failures > 0 ? 1 : 0;
}

// ---------------------------------------------------------------- CLI
export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();
  const storyArg = argv.find((a) => !a.startsWith("--"));
  const storyPath = storyArg
    ? path.resolve(storyArg)
    : path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
  const res = runGate(storyPath);
  console.log(`[POLE_WHOLE DONE] story=${path.relative(ROOT, storyPath)} warnings=${res.warnings} failures=${res.failures} skipped=${res.skipped}`);
  if (res.failures > 0) {
    console.error(`[POLE_WHOLE FAIL] ${res.failures} pole(s) with clipped tips — reframe the camera or declare the pole cropped-by-design in breakdown.ts.`);
    return 1;
  }
  return 0;
}

const args = process.argv.slice(2);
if (import.meta.url === `file://${process.argv[1]}`) process.exit(runCli(args));
