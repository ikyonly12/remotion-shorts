#!/usr/bin/env node
/**
 * [DOF_COC] + [FOCUS_TARGET_MISMATCH] — DoF / circle-of-confusion gate.
 *
 * Why this gate exists: the remake v2 stills checklist found the tasbih
 * "small and blurred" (S15/S30). Root cause, from code: the DofStop focus
 * was TASBIH_POS [-6.0, 2.6, -24.0] — 1.55 m BEHIND the beads as actually
 * staged in the loft-window bay at (-5.53, 2.35, -22.51) (world.ts:904-907,
 * story.ts case 15 comment). No gate ever computed HOW BLURRY a subject
 * is; `qa_camera` G10 only checks a DofStop EXISTS near a scene cut
 * ([DOF_SCENE_CUT_BLUR]) — it never evaluates the blur magnitude.
 * This gate re-evaluates the render's own formula, from code, no render.
 *
 * The render formula (mirrored exactly, src/core/lensblur.ts + ShortComposition.tsx):
 *   focusDist = max(0.3, dot(focusPoint - camPos, camForward))
 *   c = cInf * s * (1 - focusDist / depth);  if (c < 0) c *= nearScale
 *   c = clamp(c, -maxCoC * s, +maxCoC * s);  |c| = blur-disc radius in px
 *   s = 1 at 1080x1920; nearScale = 1.35; maxCoC = 28 (LensBlur defaults);
 *   cInf < 0.25 means DoF is off. Declared stop cInf is used: in
 *   cinematic_pbr mode the effective cInf is max(declared, auto*0.65),
 *   so this gate's |c| is a LOWER BOUND — if it FAILs here, the render
 *   is at least this blurry.
 *
 * What it checks, per DofStop (story.ts DOF_STOPS, evaluated with the
 * episode's real cameraFor at that frame):
 *   1. [DOF_COC] — |c| of the shot's subject(s) at their staged depth.
 *      FAIL: |c| > 6 px (small prop) / > 12 px (face/person).
 *      WARN: |c| > 3 px (small prop) / > 6 px (face/person).
 *   2. [FOCUS_TARGET_MISMATCH] — 3D distance from the focus point to the
 *      CAMERA LOOK point (what the shot is actually aimed at). FAIL if
 *      > 2.0 m. (NOT vs beat-staged actor positions: actors walk between
 *      shots, so a beat position is stale — e.g. Pak RT at the door in
 *      the beat but crouching at the sandals in the shot. The look point
 *      is the only per-shot aim that is always true.)
 *      Calibration: the tasbih bay-vs-box gap is 1.53 m (must NOT
 *      false-positive on the fixed story); a focus on a different object
 *      is metres away. 2.0 m is the tightest threshold that keeps the
 *      fixed story green.
 *
 * Subject points for the CoC check (priority order): breakdown.ts beat
 * actors (speaking / passive, head point) > beat heroProps (x,y,z) >
 * story *_POS alias map for the SHOTS subject. A subject is only
 * CoC-checked if it projects INSIDE the frame (NDC |x|,|y| <= 1,
 * inFront) — a blurred figure that is not in the picture is not a
 * defect. A stop with no resolvable subject is skipped with a note
 * (counted, never silent). Walking-actor depths are static
 * approximations: a face CoC FAIL on a walking actor means "verify in
 * the proof set", and the finding names the static position used.
 *
 * Known limitation (honest): a subject's DECLARED position can differ
 * from where world.ts stages it (tasbih: TASBIH_POS vs beads in the bay).
 * This gate sees the declared position; the bay-gap class needs
 * world-placement data (P1 buildModel expansion). The formula itself is
 * verified against the tasbih numbers in --self-test.
 *
 * Usage:
 *   node scripts/qa_dof_coc.mjs [story.ts ...]   # default: all src/series/<slug>/story.ts
 *   node scripts/qa_dof_coc.mjs --self-test
 *
 * Exit code: 0 = no FAIL (warnings allowed), 1 = any FAIL.
 * Exported `runCli(argv)` / `checkStory` are what preflight will call.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SERIES_DIR = path.join(REPO_ROOT, "src", "series");

// Render constants — mirror src/core/ShortComposition.tsx LensBlur defaults.
const NEAR_SCALE = 1.35;
const MAX_COC = 28;
const SCALE_1080 = 1; // s = resolution.y / 1920 at 1080x1920

// Thresholds (px @1080x1920), calibrated once from stills (see header).
const THRESH = {
  prop: { fail: 6, warn: 3 },
  face: { fail: 12, warn: 6 },
};
const MISMATCH_FAIL_M = 2.0;

// SHOTS subject -> story *_POS alias (fallback only; beat actors win).
// [exportName, headY|null] — headY overrides the constant's y for people.
const SUBJECT_ALIAS = {
  pak_rt: ["PAK_RT_DOOR", 1.35],
  budi: ["BUDI_POS", 1.1],
  mbak_rini: ["MBAK_RINI_POS", 1.4],
  pak_ustadz: ["LANTERN_POS", 1.4],
  lentera: ["LANTERN_POS", 1.4],
  sandal_kecil: ["SANDAL_KECIL_POS", null],
  sandal_besar: ["SANDAL_BESAR_POS", null],
  tasbih_tua: ["TASBIH_POS", null],
  kotak_loteng: ["KOTAK_LOTENG_POS", null],
  kembang_api: ["KEMBANG_API_POS", null],
  papan_subuh: ["PAPAN_SUBUH_POS", null],
  bungkus_kurma: ["BUDI_POS", 0.15],
};
const SMALL_PROPS = new Set([
  "sandal_kecil", "sandal_besar", "tasbih_tua", "kotak_loteng",
  "kembang_api", "bungkus_kurma", "lentera",
]);

// ---- pure math (== lensblur.ts cocAt, then |.|) ---------------------------
export function cocPx(cInf, focusDist, depth, opts = {}) {
  const nearScale = opts.nearScale ?? NEAR_SCALE;
  const maxCoC = opts.maxCoC ?? MAX_COC;
  const s = opts.s ?? SCALE_1080;
  if (!(cInf >= 0.25)) return 0; // DoF off
  let c = cInf * s * (1 - focusDist / Math.max(depth, 1e-3));
  if (c < 0) c *= nearScale;
  c = Math.max(-maxCoC * s, Math.min(maxCoC * s, c));
  return Math.abs(c);
}

// Projected size of a feature (m) at a depth, in px @1080x1920.
export function featurePx(sizeM, depth, fovDeg) {
  const span = 2 * depth * Math.tan(((fovDeg / 2) * Math.PI) / 180);
  return (sizeM / span) * 1920;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// View-Z depth of a point from a camera (== -getViewZ, ShortComposition).
export function viewDepth(cam, point) {
  const fwd = norm(sub(cam.look, cam.pos));
  return dot(sub(point, cam.pos), fwd);
}

// ---- subject resolution ----------------------------------------------------
function headPoint(pos, headY) {
  if (!Array.isArray(pos) || pos.length < 3) return null;
  return [pos[0], headY ?? pos[1], pos[2]];
}

export function resolveSubjects(storyMod, breakdownMod, shot) {
  const out = new Map(); // id -> { point, kind }
  const beatId = storyMod.SHOT_BEATS ? storyMod.SHOT_BEATS[shot.id] : null;
  const beats = breakdownMod && Array.isArray(breakdownMod.STORY_BEATS)
    ? breakdownMod.STORY_BEATS
    : [];
  const beat = beatId != null ? beats.find((b) => b.id === beatId) : null;
  if (beat) {
    const actors = [];
    if (beat.speakingActor) actors.push(beat.speakingActor);
    for (const pa of beat.passiveActors || []) actors.push(pa);
    for (const a of actors) {
      const p = headPoint(a.pos, (a.headHeight ?? 1.35) + (a.pos ? 0 : 0));
      // headHeight in breakdown is the head TOP offset; focus targets sit
      // at face height (~1.35). Use face height directly for DoF purposes.
      const face = Array.isArray(a.pos) ? [a.pos[0], (a.pos[1] ?? 0) + 1.35, a.pos[2]] : null;
      if (face) out.set(a.id, { point: face, kind: "face" });
      void p;
    }
    for (const hp of beat.heroProps || []) {
      if (typeof hp.x === "number" && typeof hp.z === "number") {
        out.set(hp.id, {
          point: [hp.x, hp.y ?? 0, hp.z],
          kind: SMALL_PROPS.has(hp.id) ? "prop" : "face",
        });
      }
    }
    // requiredInFrameProps that are hero props declared elsewhere in beats
    for (const pid of beat.requiredInFrameProps || []) {
      if (out.has(pid)) continue;
      for (const b2 of beats) {
        const hp = (b2.heroProps || []).find((h) => h.id === pid);
        if (hp && typeof hp.x === "number") {
          out.set(pid, {
            point: [hp.x, hp.y ?? 0, hp.z],
            kind: SMALL_PROPS.has(pid) ? "prop" : "face",
          });
          break;
        }
      }
    }
  }
  // Fallback: SHOTS subject via the story *_POS alias map.
  if (typeof shot.subject === "string" && !out.has(shot.subject)) {
    const alias = SUBJECT_ALIAS[shot.subject];
    if (alias) {
      const base = storyMod[alias[0]];
      if (Array.isArray(base) && base.length >= 3) {
        out.set(shot.subject, {
          point: [base[0], alias[1] ?? base[1], base[2]],
          kind: SMALL_PROPS.has(shot.subject) ? "prop" : "face",
        });
      }
    }
  }
  return [...out.entries()].map(([id, v]) => ({ id, ...v }));
}

// ---- per-stop check ---------------------------------------------------------
export function checkStop(cam, stop, subjects, opts = {}) {
  const findings = [];
  const focusPt = typeof stop.focus === "function" ? stop.focus(stop.f) : null;
  const fp = focusPt && Array.isArray(focusPt) ? focusPt : cam.look;
  const fwd = norm(sub(cam.look, cam.pos));
  const focusDist = Math.max(0.3, dot(sub(fp, cam.pos), fwd));
  const focusBehind = dot(sub(fp, cam.pos), fwd) <= 0;
  if (focusBehind) {
    findings.push({
      code: "FOCUS_TARGET_MISMATCH", level: "FAIL",
      msg: `focus point [${fp.map((v) => +v.toFixed(2)).join(", ")}] is BEHIND the camera`,
    });
  }
  // Mismatch: focus must land near what the camera is aimed at.
  // (Beat actor positions are stale for walking actors — the look point
  // is the only per-shot aim that is always true.)
  const aimGap = dist3(fp, cam.look);
  if (aimGap > MISMATCH_FAIL_M) {
    findings.push({
      code: "FOCUS_TARGET_MISMATCH", level: "FAIL",
      msg: `focus [${fp.map((v) => +v.toFixed(2)).join(", ")}] is ${aimGap.toFixed(2)} m from the camera look point [${cam.look.map((v) => +v.toFixed(2)).join(", ")}] (limit ${MISMATCH_FAIL_M} m) — focus is on the wrong object`,
    });
  }
  // CoC per subject — only subjects actually inside the frame.
  const inFrame = opts.inFrame || null;
  for (const s of subjects) {
    if (inFrame && !inFrame(s.point)) continue;
    const depth = viewDepth(cam, s.point);
    if (depth <= 0) continue; // behind camera — another gate's job
    const c = cocPx(stop.cInf, focusDist, depth);
    const t = THRESH[s.kind];
    const detail = `|c|=${c.toFixed(2)} px (cInf=${stop.cInf}, focusDist=${focusDist.toFixed(2)} m, depth=${depth.toFixed(2)} m)`;
    if (c > t.fail) {
      findings.push({
        code: "DOF_COC", level: "FAIL",
        msg: `subject '${s.id}' (${s.kind}) blurred ${detail} > FAIL ${t.fail} px`,
      });
    } else if (c > t.warn) {
      findings.push({
        code: "DOF_COC", level: "WARN",
        msg: `subject '${s.id}' (${s.kind}) soft ${detail} > WARN ${t.warn} px`,
      });
    }
  }
  return { focusDist, findings };
}

// ---- episode check -----------------------------------------------------------
async function loadStory(storyPath) {
  const { loadTsModule } = await import("./qa_geometry.mjs");
  const storyMod = loadTsModule(path.resolve(storyPath));
  let breakdownMod = null;
  const beatsPath = path.join(path.dirname(path.resolve(storyPath)), "breakdown.ts");
  try {
    if (fs.existsSync(beatsPath)) breakdownMod = loadTsModule(beatsPath);
  } catch { /* breakdown optional */ }
  return { storyMod, breakdownMod };
}

export async function checkStory(storyPath) {
  const { storyMod, breakdownMod } = await loadStory(storyPath);
  const findings = [];
  const perStop = [];
  const stops = Array.isArray(storyMod.DOF_STOPS) ? storyMod.DOF_STOPS : [];
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
  const camFor = storyMod.cameraFor || storyMod.evalCam || null;
  if (stops.length === 0) {
    return { storyPath, stops: 0, findings, perStop, skipped: "no DOF_STOPS" };
  }
  if (typeof camFor !== "function") {
    return { storyPath, stops: stops.length, findings, perStop, skipped: "no cameraFor/evalCam" };
  }
  // NDC projector for the in-frame filter (same helper qa_camera G11 uses).
  let projectNdc = null;
  try {
    const { loadTsModule } = await import("./qa_geometry.mjs");
    const pc = loadTsModule(path.join(REPO_ROOT, "src", "core", "propContract.ts"));
    if (typeof pc.projectNdc === "function") projectNdc = pc.projectNdc;
  } catch { /* no in-frame filter then; CoC checks all resolved subjects */ }
  for (const stop of stops) {
    const f = stop.f;
    const shot = shots.find((s) => f >= s.a && f < s.b) || shots[shots.length - 1];
    if (!shot) continue;
    let cam = null;
    try {
      cam = storyMod.cameraFor ? storyMod.cameraFor(shot.id, f) : storyMod.evalCam(f);
    } catch { cam = null; }
    if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) {
      findings.push({ code: "DOF_CAM", level: "WARN", msg: `stop f=${f}: camera eval failed, skipped` });
      continue;
    }
    const subjects = resolveSubjects(storyMod, breakdownMod, shot);
    const inFrame = projectNdc
      ? (point) => {
          const ndc = projectNdc(point, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, 9 / 16);
          return ndc.inFront && Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
        }
      : null;
    const { focusDist, findings: fs } = checkStop(cam, stop, subjects, { inFrame });
    perStop.push({
      f, shotId: shot.id, subject: shot.subject, cInf: stop.cInf,
      focusDist: +focusDist.toFixed(2),
      subjects: subjects.map((s) => s.id),
      nFindings: fs.length,
    });
    for (const x of fs) findings.push({ ...x, f, shotId: shot.id });
  }
  return { storyPath, stops: stops.length, findings, perStop, skipped: null };
}

// ---- CLI ----------------------------------------------------------------------
function defaultStories() {
  const out = [];
  if (!fs.existsSync(DEFAULT_SERIES_DIR)) return out;
  for (const d of fs.readdirSync(DEFAULT_SERIES_DIR, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const p = path.join(DEFAULT_SERIES_DIR, d.name, "story.ts");
    if (fs.existsSync(p)) out.push(p);
  }
  return out.sort();
}

export async function runCli(argv) {
  const args = argv.slice(2);
  if (args.includes("--self-test")) return selfTest();
  const stories = args.filter((a) => !a.startsWith("-"));
  const targets = stories.length > 0 ? stories : defaultStories();
  if (targets.length === 0) {
    console.log("[DOF QA] no story.ts found");
    return 0;
  }
  let failures = 0;
  let warnings = 0;
  for (const t of targets) {
    const r = await checkStory(t);
    const rel = path.relative(REPO_ROOT, t);
    if (r.skipped) {
      console.log(`[DOF QA] ${rel}: SKIPPED (${r.skipped})`);
      continue;
    }
    for (const x of r.findings) {
      const tag = x.level === "FAIL" ? "FAIL" : "WARN";
      if (x.level === "FAIL") failures++;
      else warnings++;
      console.log(`[${tag}] [${x.code}] ${rel} shot ${x.shotId} (f=${x.f}): ${x.msg}`);
    }
    console.log(`[DOF QA] ${rel}: ${r.stops} stops checked, ${r.findings.filter((x) => x.level === "FAIL").length} FAIL, ${r.findings.filter((x) => x.level === "WARN").length} WARN`);
  }
  console.log(`[DOF QA DONE] failures=${failures} warnings=${warnings}`);
  return failures > 0 ? 1 : 0;
}

// ---- self-test ------------------------------------------------------------------
function approx(a, b, tol, label, fails) {
  if (Math.abs(a - b) > tol) fails.push(`${label}: got ${a}, want ${b} ± ${tol}`);
}

async function selfTest() {
  const fails = [];
  // (a) Tasbih numbers from the forensic report: focus 6.37 m, beads
  // 4.79 m, cInf 9.0 -> raw |c| ~ 3.0 px. The report scaled by nearScale
  // 1.2 (-> 3.6 px); the repo's LensBlur default is 1.35 (-> 4.0 px).
  const raw = cocPx(9.0, 6.37, 4.79, { nearScale: 1 });
  approx(raw, 2.97, 0.05, "tasbih raw |c|", fails);
  const scaled135 = cocPx(9.0, 6.37, 4.79, { nearScale: 1.35 });
  approx(scaled135, 4.01, 0.05, "tasbih |c| x1.35", fails);
  const scaled12 = cocPx(9.0, 6.37, 4.79, { nearScale: 1.2 });
  approx(scaled12, 3.57, 0.05, "tasbih |c| x1.2 (report)", fails);
  // (b) Bead size: 0.043 m bead at 4.79 m, fov 44 -> ~22 px.
  approx(featurePx(0.043, 4.79, 44), 21.3, 1.0, "tasbih bead px", fails);
  // (c) Synthetic OLD focus on the CURRENT S15 camera: focus TASBIH_POS,
  // beads in the bay. focusDist ~5.04 m, beads depth ~3.52 m,
  // |c| ~5.25 px -> WARN (soft, below the 6 px FAIL line); mismatch
  // 1.53 m < 2.0 m -> no FAIL. This is the honest verdict for the old
  // state: flagged soft, not blocked.
  const cam15 = { pos: [-4.3, 1.95, -19.3], look: [-5.53, 2.5, -22.55], fov: 44 };
  const bay = [-5.53, 2.5, -22.55];
  const tasbihPos = [-6.0, 2.6, -24.0];
  const oldStop = { f: 896, cInf: 9.0, focus: () => tasbihPos };
  const rOld = checkStop(cam15, oldStop, [{ id: "tasbih_tua", point: bay, kind: "prop" }]);
  approx(rOld.focusDist, 5.04, 0.05, "old-focus focusDist", fails);
  if (!rOld.findings.some((x) => x.code === "DOF_COC" && x.level === "WARN")) {
    fails.push(`old-focus: expected WARN [DOF_COC], got ${JSON.stringify(rOld.findings)}`);
  }
  if (rOld.findings.some((x) => x.level === "FAIL")) {
    fails.push(`old-focus: expected no FAIL, got ${JSON.stringify(rOld.findings)}`);
  }
  // (d) Synthetic WRONG focus: focus on Pak RT's door while the subject
  // is the tasbih -> must FAIL [FOCUS_TARGET_MISMATCH].
  const wrongStop = { f: 896, cInf: 9.0, focus: () => [-2.5, 1.45, -6.0] };
  const rWrong = checkStop(cam15, wrongStop, [{ id: "tasbih_tua", point: bay, kind: "prop" }]);
  if (!rWrong.findings.some((x) => x.code === "FOCUS_TARGET_MISMATCH" && x.level === "FAIL")) {
    fails.push(`wrong-focus: expected FAIL [FOCUS_TARGET_MISMATCH], got ${JSON.stringify(rWrong.findings)}`);
  }
  // (e) Synthetic CoC FAIL: focus 6.37 m, subject at 3.0 m, cInf 9 ->
  // |c| ~13.6 px > 6 px -> FAIL [DOF_COC].
  const camFar = { pos: [0, 1.5, 0], look: [0, 1.2, -10], fov: 44 };
  const farStop = { f: 0, cInf: 9.0, focus: () => [0, 1.2, -6.37] };
  const rFar = checkStop(camFar, farStop, [{ id: "sandal_kecil", point: [0, 0.15, -3.0], kind: "prop" }]);
  if (!rFar.findings.some((x) => x.code === "DOF_COC" && x.level === "FAIL")) {
    fails.push(`coc-fail: expected FAIL [DOF_COC], got ${JSON.stringify(rFar.findings)}`);
  }
  // (f) Real episode, current (fixed) story: the S15 stop must pass —
  // focus = beads, CoC ~0 — and the run must check every stop.
  const v2 = path.join(REPO_ROOT, "src", "series", "rombongan-gelap-subuh-v2", "story.ts");
  const r = await checkStory(v2);
  const s15 = r.perStop.find((s) => s.f === 896);
  if (!s15) fails.push("real story: S15 stop (f=896) not found");
  else {
    approx(s15.focusDist, 3.52, 0.05, "real S15 focusDist", fails);
    if (s15.nFindings > 0) fails.push(`real S15: expected 0 findings, got ${s15.nFindings}`);
  }
  if (r.stops < 30) fails.push(`real story: expected >=30 stops, got ${r.stops}`);
  if (fails.length > 0) {
    console.log(`[DOF SELF-TEST] FAIL\n  - ${fails.join("\n  - ")}`);
    return 1;
  }
  console.log(`[DOF SELF-TEST] PASS (stops checked in real story: ${r.stops}, real-story findings: ${r.findings.length})`);
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli(process.argv).then(
    (code) => process.exit(code),
    (e) => { console.error(e); process.exit(2); },
  );
}
