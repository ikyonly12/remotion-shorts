#!/usr/bin/env node
/* global console, process */
/**
 * [CAM_GRAMMAR] — gate for src/core/cameraGrammar.ts (P0-1, Stikman camera
 * technique absorbed 2026-12-12; analysis:
 * ~/workspace/viral-kampung/stikman-parts/1-kamera-set.md §1, §4.2–4.4).
 *
 * This script loads the REAL module headlessly (scripts/lib/load_ts.mjs)
 * and proves its checks both ways: every negative control below MUST fail
 * and every positive control MUST pass. A gate that only ever prints PASS
 * is the false-green class that shipped 210 penetration/framing defects —
 * so the bad cases (head out of frame / in the caption band / behind the
 * camera, same-framing dissolve, excessive creep, nonzero sway) are the
 * point of this file, not decoration.
 *
 * Tokens exercised: [FRAME_SUBJECT] [DISSOLVE_SAME_FRAMING]
 * [DISSOLVE_FRAMES] [CAM_CREEP] [CAM_PRESET] [CAM_BEAT] [SHAKE_ZERO].
 *
 * Usage:
 *   node scripts/qa_camera_grammar.mjs --self-test
 * Exit 0 = all controls behave; exit 1 = a control misbehaved (the module
 * regressed or a constant drifted). Per-episode wiring (sampling real
 * cameraFor poses into checkFrameSubjectSamples) is the preflight
 * integrator's job — this gate deliberately does not edit preflight.
 */
import { loadTs } from "./lib/load_ts.mjs";

const G = loadTs("src/core/cameraGrammar.ts");

let failures = 0;
let checks = 0;
const ok = (name, cond, detail = "") => {
  checks += 1;
  if (cond) {
    console.log(`  PASS ${name}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
};
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const hasToken = (verdict, token) => verdict.violations.some((v) => v.includes(token));

// A level camera at the medium preset distance, aimed at chest height of a
// 2.16 m card standing at the origin. Head at 0.92 * card height.
const cardH = G.ACTOR_CARD_HEIGHT_M;
const headY = 0.92 * cardH;
const mediumDist = G.presetDistanceM("medium");
const camAt = (dist, lookY, fov = G.SHOT_SIZE_PRESETS.medium.fov) => ({
  pos: [0, lookY, dist],
  look: [0, lookY, 0],
  fov,
  roll: 0,
});

function selfTest() {
  console.log("[CAM_GRAMMAR] self-test — negative controls must FAIL, positive must PASS");

  // --- preset table invariants -------------------------------------------
  for (const size of ["macro", "cu", "mcu", "medium", "full", "wide", "set"]) {
    const p = G.SHOT_SIZE_PRESETS[size];
    const dist = G.presetDistanceM(size);
    ok(
      `preset ${size}: distance reproduces frame fraction ${p.subjectFrameFraction}`,
      near(G.frameFractionAt(dist, p.fov), p.subjectFrameFraction, 1e-9),
      `dist=${dist.toFixed(3)}m fov=${p.fov}`,
    );
    ok(`preset ${size}: fov ${p.fov} inside our 34–50 band`, p.fov >= 34 && p.fov <= 50);
  }
  ok(
    "preset distances increase macro<cu<mcu<medium<full<wide<set",
    ["macro", "cu", "mcu", "medium", "full", "wide", "set"]
      .map((s) => G.presetDistanceM(s))
      .every((d, i, a) => i === 0 || d > a[i - 1]),
  );
  ok("aim screen is the studied (0.5, 0.45)", G.SHOT_SIZE_PRESETS.medium.aimScreen.x === 0.5 && G.SHOT_SIZE_PRESETS.medium.aimScreen.y === 0.45);
  ok("eye aim height fraction 0.80", G.AIM_HEIGHT_PRESETS.eye.heightFraction === 0.8);

  // --- beat / bell ---------------------------------------------------------
  ok("beat constants 1.4s / overlap 0.85 / sigma 0.31", G.BEAT_SEC === 1.4 && G.BEAT_OVERLAP === 0.85 && G.BELL_SIGMA === 0.31);
  ok("bellProgress endpoints 0/1, midpoint 0.5",
    near(G.bellProgress(0), 0) && near(G.bellProgress(1), 1) && near(G.bellProgress(0.5), 0.5, 1e-9));
  const endSpeed = G.bellSpeedFactor(0);
  ok("bell endpoint speed ~0.27x peak (never parks)", endSpeed > 0.2 && endSpeed < 0.35, `got ${endSpeed.toFixed(3)}`);
  const beats = G.planBeats(3.0);
  ok("3s shot plans >=2 overlapped beats, first pre-rolled",
    beats.length >= 2 && beats[0].startSec < 0 &&
    near(beats[1].startSec - beats[0].startSec, G.BEAT_SEC * G.BEAT_OVERLAP, 1e-9),
    JSON.stringify(beats));

  // --- creep: smooth push, adapted 3–4%/s, NOT their 7% -------------------
  ok("creep default inside 3–4%/s start band",
    G.CREEP_DEFAULT_PER_SEC >= 0.03 && G.CREEP_DEFAULT_PER_SEC <= 0.04);
  ok("creep distance shrinks monotonically, no oscillation",
    G.creepDistanceM(4, 1) < 4 && G.creepDistanceM(4, 2) < G.creepDistanceM(4, 1) &&
    near(G.creepDistanceM(4, 0), 4));
  ok("NEG creep 7%/s (their default) FAILS our cap",
    hasToken(G.validateCreep(0.07, 3), "[CAM_CREEP]"));
  ok("NEG creep closing >25% of distance FAILS",
    hasToken(G.validateCreep(0.04, 9), "[CAM_CREEP]"));
  ok("POS creep 3.5%/s over a 3s shot passes",
    G.validateCreep(0.035, 3).violations.length === 0);

  // --- dissolve ------------------------------------------------------------
  ok("dissolve constants default 8f / calm 11f / pad 6f",
    G.DISSOLVE_DEFAULT_FRAMES === 8 && G.DISSOLVE_CALM_FRAMES === 11 &&
    G.DISSOLVE_VISIBILITY_PAD_FRAMES === 6 && G.dissolveFramesFor("calm") === 11);
  ok("NEG dissolve same subject+size, 10° apart FAILS",
    hasToken(G.validateDissolve({
      frames: 8, kind: "default",
      prev: { subjectId: "adi", size: "medium", angleDeg: 0 },
      next: { subjectId: "adi", size: "medium", angleDeg: 10 },
    }), "[DISSOLVE_SAME_FRAMING]"));
  ok("NEG dissolve same framing, angle undeclared FAILS",
    hasToken(G.validateDissolve({
      frames: 8,
      prev: { subjectId: "adi", size: "cu" },
      next: { subjectId: "adi", size: "cu" },
    }), "[DISSOLVE_SAME_FRAMING]"));
  ok("NEG 2f dissolve FAILS (below 4f minimum)",
    hasToken(G.validateDissolve({ frames: 2 }), "[DISSOLVE_FRAMES]"));
  ok("NEG 20f dissolve FAILS (ghosting cap)",
    hasToken(G.validateDissolve({ frames: 20 }), "[DISSOLVE_FRAMES]"));
  ok("POS 8f dissolve, size change medium->cu passes",
    G.validateDissolve({
      frames: 8, kind: "default",
      prev: { subjectId: "adi", size: "medium", angleDeg: 0 },
      next: { subjectId: "adi", size: "cu", angleDeg: 5 },
    }).violations.length === 0);
  ok("POS 11f calm dissolve, same size but 45° apart passes",
    G.validateDissolve({
      frames: 11, kind: "calm",
      prev: { subjectId: "adi", size: "medium", angleDeg: 0 },
      next: { subjectId: "adi", size: "medium", angleDeg: 45 },
    }).violations.length === 0);
  ok("POS hard cut (0f) between same framings passes",
    G.validateDissolve({
      frames: 0, kind: "cut",
      prev: { subjectId: "adi", size: "medium", angleDeg: 0 },
      next: { subjectId: "adi", size: "medium", angleDeg: 0 },
    }).violations.length === 0);

  // --- projection round-trips ---------------------------------------------
  const cam = camAt(mediumDist, G.aimHeightY("chest", 0));
  const centre = G.projectToScreen(cam, [0, cam.look[1], 0]);
  ok("aim point projects to screen centre (0.5, 0.5)",
    near(centre.x, 0.5, 1e-9) && near(centre.y, 0.5, 1e-9) && !centre.behind);
  const placed = G.screenPointAt(cam, 3, 0.1, 0.93);
  const back = G.projectToScreen(cam, placed);
  ok("screenPointAt -> projectToScreen round-trips (0.1, 0.93) foreground slot",
    near(back.x, 0.1, 1e-9) && near(back.y, 0.93, 1e-9), `got (${back.x}, ${back.y})`);
  const ground = G.groundAtScreen(cam, 0.5, 0.9, 0);
  ok("groundAtScreen hits y=0 in front of camera",
    ground !== null && near(ground[1], 0) && ground[2] < cam.pos[2] && ground[2] > -50,
    JSON.stringify(ground));
  ok("groundAtScreen above horizon returns null", G.groundAtScreen(cam, 0.5, 0.05, 0) === null);
  const rolled = G.projectToScreen({ ...cam, roll: 90 }, [0, cam.look[1] + 1, 0]);
  ok("roll 90° rotates screen content (top point moves left)",
    rolled.x < 0.5 && near(rolled.y, 0.5, 1e-9), `got (${rolled.x.toFixed(3)}, ${rolled.y.toFixed(3)})`);

  // --- [FRAME_SUBJECT] ------------------------------------------------------
  ok("frame-subject bounds x 0.25–0.75, y 0.18–0.62",
    G.FRAME_SUBJECT_BOUNDS.xMin === 0.25 && G.FRAME_SUBJECT_BOUNDS.xMax === 0.75 &&
    G.FRAME_SUBJECT_BOUNDS.yMin === 0.18 && G.FRAME_SUBJECT_BOUNDS.yMax === 0.62);
  const good = G.checkFrameSubject(cam, [0, headY, 0], { label: "adi" });
  ok("POS head inside bounds passes", good.violations.length === 0,
    `screen=(${good.screen.x.toFixed(2)}, ${good.screen.y.toFixed(2)})`);
  const headRight = G.checkFrameSubject(cam, [2.5, headY, 0], { label: "adi" });
  ok("NEG head pushed past x 0.75 FAILS",
    hasToken(headRight, "[FRAME_SUBJECT]"), `x=${headRight.screen.x.toFixed(2)}`);
  // Camera aimed well above the head -> head sinks into the caption band.
  const camHigh = camAt(mediumDist, headY + 2.2);
  const headLow = G.checkFrameSubject(camHigh, [0, headY, 0], { label: "adi" });
  ok("NEG head in caption band (y > 0.62) FAILS",
    hasToken(headLow, "[FRAME_SUBJECT]") && headLow.screen.y > 0.62,
    `y=${headLow.screen.y.toFixed(2)}`);
  // Camera aimed at the feet from close -> head cropped above y 0.18.
  const camLow = camAt(G.presetDistanceM("cu"), 0.3, G.SHOT_SIZE_PRESETS.cu.fov);
  const headCropped = G.checkFrameSubject(camLow, [0, headY, 0], { label: "adi" });
  ok("NEG head cropped above y 0.18 FAILS",
    hasToken(headCropped, "[FRAME_SUBJECT]") && headCropped.screen.y < 0.18,
    `y=${headCropped.screen.y.toFixed(2)}`);
  const behind = G.checkFrameSubject(cam, [0, headY, mediumDist + 2], { label: "adi" });
  ok("NEG head behind camera FAILS with sentinel",
    hasToken(behind, "[FRAME_SUBJECT]") && behind.screen.behind && behind.screen.x === 9);
  const samples = G.checkFrameSubjectSamples([
    { frame: 0, cam, head: [0, headY, 0], label: "adi" },
    { frame: 3, cam, head: [2.5, headY, 0], label: "adi" },
    { frame: 6, cam, head: [2.6, headY, 0], label: "adi" },
    { frame: 9, cam, head: [0, headY, 0], label: "adi" },
  ]);
  ok("sampled check collapses bad run f3–f6 into one violation",
    samples.violations.length === 1 && samples.violations[0].startsWith("f3–f6"),
    JSON.stringify(samples.violations));

  // --- whole-shot grammar ---------------------------------------------------
  ok("POS full medium spec passes (preset dist, 3s, creep default, 8f dissolve)",
    G.validateCameraGrammar({
      size: "medium", distanceM: mediumDist, shotDurSec: 3.0,
      dissolve: { frames: 8, kind: "default", prev: { subjectId: "adi", size: "wide" }, next: { subjectId: "adi", size: "medium" } },
    }).violations.length === 0);
  ok("NEG swayAmp nonzero FAILS [SHAKE_ZERO] (creep is not shake, sway is)",
    hasToken(G.validateCameraGrammar({ swayAmp: 0.008, shotDurSec: 3 }), "[SHAKE_ZERO]"));
  ok("NEG declared medium at cu distance FAILS [CAM_PRESET]",
    hasToken(G.validateCameraGrammar({ size: "medium", distanceM: G.presetDistanceM("cu"), shotDurSec: 3 }), "[CAM_PRESET]"));
  ok("NEG beat 2.5s FAILS [CAM_BEAT] (studied band 0.9–1.9s)",
    hasToken(G.validateCameraGrammar({ beatSec: 2.5, shotDurSec: 3 }), "[CAM_BEAT]"));
  ok("NEG excessive creep inside full spec FAILS [CAM_CREEP]",
    hasToken(G.validateCameraGrammar({ size: "medium", distanceM: mediumDist, shotDurSec: 3, creepPerSec: 0.12 }), "[CAM_CREEP]"));

  console.log(`[CAM_GRAMMAR] ${checks - failures}/${checks} controls behaved`);
  if (failures > 0) {
    console.log("[CAM_GRAMMAR] SELF-TEST FAIL");
    process.exit(1);
  }
  console.log("[CAM_GRAMMAR] SELF-TEST PASS");
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--self-test")) {
  selfTest();
} else {
  console.error("usage: node scripts/qa_camera_grammar.mjs --self-test");
  process.exit(2);
}
