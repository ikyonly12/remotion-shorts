#!/usr/bin/env node
/**
 * Rider-hands-on-grips gate (L-MUS-009).
 *
 * WHY: mau-uduk-gak shipped riders with dangling hands — S10 f601/655/708
 * (Bu Siti from behind, arms hanging at hip height, hands as dark dots far
 * from the grips) and S2 f59 (same defect, front view). The riding pose in
 * src/core/toon.ts hung the hands at chin+0.42..0.66*HH (~25 cm BELOW the
 * handlebar grips) because the arms were posed from the FIGURE (shoulder /
 * chin / hip) and never referenced the BIKE: the grip exists in
 * createMotorbikeRig (src/core/vehicles.ts:385-390) but was never exported,
 * and the rig only exports getRiderWorldPos (the seat). No gate measured
 * the hands at all. Fix: toon.ts now welds riding wrists to the grip
 * anchors ([RIDER_GRIP] constants); this gate replays the REAL draw calls
 * and asserts every riding wrist lands in the grip window.
 *
 * HOW (real-builder replay, same philosophy as qa_geometry.mjs): load the
 * real toon.ts via the TS loader, call bodyBack/bodyFront/bodySide with
 * mode ride_moto / ride_bike for every build (adult/stout/kid) through a
 * recording Pen, and read the hand dots (p.dot r >= 9 — hands are 5.2u /
 * 5.5u; buttons/eyes are <= 2.6u). Exactly 2 hand dots per replay, both
 * inside the grip window, or the gate fails. The grip window is derived
 * from the SAME exported constants the draw code uses (single source of
 * truth), so a drift in either side fails loudly.
 *
 * Fail-closed: a replay that throws, yields != 2 hand dots, or puts any
 * hand outside the window is [RIDER_GRIP_FAIL]. Gesture overrides are
 * intentional exceptions, not defects: hands_up_shock throws both arms
 * up (a gag) and is NOT gated; a one-handed wave/point keeps the OTHER
 * hand on the grip and IS gated (exactly 1 grip dot, on the left).
 *
 * Usage:
 *   node scripts/qa_rider_grip.mjs [--toon <path-to-toon.ts>]
 *   node scripts/qa_rider_grip.mjs --self-test   # invariant + old-defect negative control
 */
import fs from "node:fs";
import path from "node:path";
import { loadTsModule } from "./qa_geometry.mjs";

const TOON_DEFAULT = "src/core/toon.ts";

// Grip window tolerances (px): the grip is a world anchor (fixed canvas
// coords), so the window is build-independent; ±30 x / ±35 y ≈ ±6.5/7.5 cm.
const TOL_X = 30;
const TOL_Y = 35;

function windows(toon) {
  const { RIDE_GRIP_HALF_X, RIDE_GRIP_Y, RIDE_GRIP_SIDE_X } = toon;
  return {
    back: { x: [300 - RIDE_GRIP_HALF_X - TOL_X, 300 + RIDE_GRIP_HALF_X + TOL_X], y: [RIDE_GRIP_Y - TOL_Y, RIDE_GRIP_Y + TOL_Y] },
    front: { x: [300 - RIDE_GRIP_HALF_X - TOL_X, 300 + RIDE_GRIP_HALF_X + TOL_X], y: [RIDE_GRIP_Y - TOL_Y, RIDE_GRIP_Y + TOL_Y] },
    side: { x: [RIDE_GRIP_SIDE_X - 45, 600], y: [RIDE_GRIP_Y - TOL_Y, RIDE_GRIP_Y + TOL_Y] },
  };
}

function inWindow(facing, x, y, win, toon) {
  if (facing === "back" || facing === "front") {
    // Both hands symmetric: |x - 300| must be near the grip half-width.
    const d = Math.abs(x - 300);
    return d >= toon.RIDE_GRIP_HALF_X - TOL_X && d <= toon.RIDE_GRIP_HALF_X + TOL_X && y >= win[facing].y[0] && y <= win[facing].y[1];
  }
  const w = win[facing];
  return x >= w.x[0] && x <= w.x[1] && y >= w.y[0] && y <= w.y[1];
}

function makePen() {
  const dots = [];
  const noop = () => {};
  const ctx = new Proxy({}, {
    get(t, p) { if (p in t) return t[p]; return noop; },
    set(t, p, v) { t[p] = v; return true; },
  });
  const pen = new Proxy({}, {
    get(t, prop) {
      if (prop === "g") return ctx;
      if (prop === "dot") return (x, y, r) => { dots.push({ x, y, r }); };
      if (prop === "clip") return (_pts, fn) => { if (typeof fn === "function") fn(); };
      if (prop in t) return t[prop];
      return noop;
    },
    set(t, prop, v) { t[prop] = v; return true; },
  });
  return { pen, dots };
}

const OUTFIT = (build) => ({ jacket: "#885533", pants: "#334455", boots: "#222222", build, hat: null, hair: "short" });

function replay(toon, facing, build, mode, extraOpts = {}) {
  const { pen, dots } = makePen();
  const fn = facing === "back" ? toon.bodyBack : facing === "front" ? toon.bodyFront : toon.bodySide;
  fn(pen, OUTFIT(build), { mode, seed: 1, light: 0, facing: 1, ...extraOpts });
  // Hand dots are 5.2u / 5.5u (u >= 2.24 even for a kid) → r >= 11;
  // buttons / eyes / freckles are <= 2.6u (r <= ~7). Threshold 9 splits them.
  return dots.filter((d) => d.r >= 9);
}

/** Run the invariant over the loaded toon.ts; return the list of failures. */
function checkInvariant(toon) {
  // The grip anchors are the contract: a toon.ts that does not export
  // them is pre-fix code (hands were never welded to the bike) — fail
  // loudly instead of checking against NaN windows.
  if (toon.RIDE_GRIP_HALF_X === undefined || toon.RIDE_GRIP_Y === undefined || toon.RIDE_GRIP_SIDE_X === undefined) {
    return ["[RIDER_GRIP_FAIL] toon.ts does not export RIDE_GRIP_HALF_X / RIDE_GRIP_Y / RIDE_GRIP_SIDE_X — the grip anchors are missing (pre-L-MUS-009 code: riding hands were never welded to the handlebar grips)"];
  }
  const win = windows(toon);
  const failures = [];
  for (const facing of ["back", "front", "side"]) {
    for (const build of ["adult", "stout", "kid"]) {
      for (const mode of ["ride_moto", "ride_bike"]) {
        let hands;
        try {
          hands = replay(toon, facing, build, mode);
        } catch (e) {
          failures.push(`[RIDER_GRIP_FAIL] ${facing}/${build}/${mode}: replay threw (${e.message})`);
          continue;
        }
        if (hands.length !== 2) {
          failures.push(`[RIDER_GRIP_FAIL] ${facing}/${build}/${mode}: expected 2 hand dots, got ${hands.length} — hands are not dotted (prop override? draw change?)`);
          continue;
        }
        for (const h of hands) {
          if (!inWindow(facing, h.x, h.y, win, toon)) {
            failures.push(`[RIDER_GRIP_FAIL] ${facing}/${build}/${mode}: hand at (${h.x.toFixed(1)}, ${h.y.toFixed(1)}) is outside the grip window ${facing === "side" ? `x ${win.side.x[0]}..600` : `|x-300| ${toon.RIDE_GRIP_HALF_X - TOL_X}..${toon.RIDE_GRIP_HALF_X + TOL_X}`}, y ${win[facing].y[0]}..${win[facing].y[1]}`);
          }
        }
      }
    }
  }
  // One-handed gestures: the gesturing hand waves/points, the OTHER hand
  // must stay on the grip. Front view: exactly 1 grip dot, on the LEFT
  // (x < 300 — the right hand is the gesturing one). Side view: exactly 1
  // grip dot (the far arm; the near arm waves — both hands share the grip
  // point from the side, so no left/right test applies).
  for (const [facing, extraOpts, label, isLeft] of [
    ["front", { wave: 1 }, "wave", true],
    ["front", { armPose: "point" }, "point", true],
    ["side", { wave: 1 }, "wave", false],
  ]) {
    let hands;
    try {
      hands = replay(toon, facing, "adult", "ride_moto", extraOpts);
    } catch (e) {
      failures.push(`[RIDER_GRIP_FAIL] ${facing}/adult/ride_moto/${label}: replay threw (${e.message})`);
      continue;
    }
    const gripHands = hands.filter((h) => inWindow(facing, h.x, h.y, win, toon));
    const ok = gripHands.length === 1 && (!isLeft || gripHands[0].x < 300);
    if (!ok) {
      failures.push(`[RIDER_GRIP_FAIL] ${facing}/adult/ride_moto/${label}: expected exactly 1 hand on the grip${isLeft ? " (left)" : ""}, got ${gripHands.length} grip hand(s) of ${hands.length} hand dot(s)`);
    }
  }
  return failures;
}

// The shipped defect, as measured canvas coordinates (mau-uduk-gak S10/S2,
// replayed from the pre-fix toon.ts, adult build, ride_moto): back hands
// (120.6/479.4, 632), front hands (164.2/449.9, 640.6), side hands
// (445.3, 571.8) / (435.8, 581.3). If any of these passes the window
// check, the gate is too lax to catch the defect it exists for.
const OLD_DEFECT = {
  back: [[120.6, 632], [479.4, 632]],
  front: [[164.2, 640.6], [449.9, 640.6]],
  side: [[445.3, 571.8], [435.8, 581.3]],
};

function selfTest(toonPath) {
  const toon = loadTsModule(toonPath);
  // (a) Constants match the documented derivation (guards silent drift).
  const expected = { RIDE_GRIP_HALF_X: 148, RIDE_GRIP_Y: 503, RIDE_GRIP_SIDE_X: 585 };
  for (const [k, v] of Object.entries(expected)) {
    if (toon[k] !== v) {
      console.error(`[RIDER_GRIP SELF-TEST FAIL] ${k} = ${toon[k]}, expected ${v} (0.32 m / 0.00216 m/px, 975 - 1.02/0.00216, 300 + 0.68/0.00216 clamped)`);
      return 1;
    }
  }
  // (b) Invariant passes on the current toon.ts.
  const failures = checkInvariant(toon);
  if (failures.length) {
    console.error(`[RIDER_GRIP SELF-TEST FAIL] invariant fails on current toon.ts:\n${failures.join("\n")}`);
    return 1;
  }
  // (c) Negative control: the OLD (pre-fix) hand positions must FAIL the window.
  const win = windows(toon);
  let caught = 0, total = 0;
  for (const [facing, pts] of Object.entries(OLD_DEFECT)) {
    for (const [x, y] of pts) {
      total++;
      if (!inWindow(facing, x, y, win, toon)) caught++;
    }
  }
  if (caught !== total) {
    console.error(`[RIDER_GRIP SELF-TEST FAIL] negative control: only ${caught}/${total} old-defect hands fail the window — gate too lax to catch mau-uduk-gak S10/S2`);
    return 1;
  }
  console.log(`[RIDER_GRIP SELF-TEST PASS] constants exact; invariant passes on 18 replays + 3 gesture cases; negative control: all ${total} old-defect hand positions FAIL the grip window (would have caught mau-uduk-gak S10 f601/655/708, S2 f59).`);
  return 0;
}

export function runCli(args = process.argv.slice(2)) {
  const selfTestFlag = args.includes("--self-test");
  const toonIdx = args.indexOf("--toon");
  const toonPath = toonIdx >= 0 ? args[toonIdx + 1] : TOON_DEFAULT;
  if (!fs.existsSync(path.resolve(toonPath))) {
    console.error(`[RIDER_GRIP_FAIL] toon.ts not found: ${toonPath}`);
    return 1;
  }
  if (selfTestFlag) return selfTest(toonPath);
  const toon = loadTsModule(toonPath);
  const failures = checkInvariant(toon);
  if (failures.length) {
    for (const f of failures) console.error(f);
    console.error(`[RIDER_GRIP_FAIL] ${failures.length} riding wrist(s) off the grips (${toonPath})`);
    return 1;
  }
  console.log(`[RIDER_GRIP PASS] all riding wrists on the grips: 3 facings x 3 builds x 2 modes + 3 one-handed gesture cases (${toonPath})`);
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_rider_grip.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
