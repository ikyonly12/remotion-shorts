#!/usr/bin/env node
/**
 * Shot-contrast gate — a cut must be FELT.
 *
 * Two consecutive shots that frame the subject almost the same way (same size, same angle, same target) read as a
 * glitch / "broken video" instead of an edit. This gate EVALUATES the real camera of the story (`cameraFor`) on the last
 * frame of every shot and the first frame of the next, and measures how different they are:
 *
 *   size   framing width at the subject (distance x fov)      ratio >= 1.35
 *   angle  camera azimuth around the subject                  >= 30 deg
 *   tilt   camera elevation                                   >= 15 deg
 *   aim    where the camera points, in frame widths           >= 0.8
 *   roll   dutch angle difference                             >= 6 deg
 *
 * A pair passes when AT LEAST ONE of these changes clearly. Pairs in different `scene`s (a different place) are exempt.
 * It also reports the mean shot length (target band comes from config/channels.json `pacing.mean_shot_s`).
 *
 * WAIVERS (L-MUS-017) — a deliberately identical-framing cut can still be legitimate when it IS the device
 * (a locked-off time-jump montage: same camera, the month changes). Such cuts are waived ONLY by an explicit
 * declaration in the episode's own story.ts:
 *
 *   export const SHOT_CONTRAST_WAIVERS = [
 *     { from: 6, to: 7, reason: "montase locked-off 12 bulan, timeJump, disetujui user; ..." },
 *   ];
 *
 * and ONLY when the incoming shot carries `timeJump: true`. A waiver on a non-timeJump pair is IGNORED (warned)
 * and the pair is judged normally, so no episode can quietly slip out of the gate. A waiver without a reason is
 * ignored the same way (not auditable = not a waiver). Waived pairs are reported as WAIVED with their reason —
 * never as a silent PASS — and weak pairs without a waiver still FAIL. A waiver naming no cut, or one on a cut
 * that already passes / is exempt, warns as unused.
 *
 *   node scripts/qa_shot_contrast.mjs <slug | path/to/story.ts>   exit 1 on a weak cut
 *   node scripts/qa_shot_contrast.mjs <slug> --report              never fails (diagnostic)
 *   node scripts/qa_shot_contrast.mjs --all-report                 measure every episode
 *   node scripts/qa_shot_contrast.mjs <slug> --pairs               print every cut with its numbers
 *   node scripts/qa_shot_contrast.mjs --self-test*/
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

export const LIMITS = { sizeRatio: 1.35, azimuthDeg: 30, elevationDeg: 15, aimFrameWidths: 0.8, rollDeg: 6 };
const RAD = 180 / Math.PI;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (v) => Math.hypot(v[0], v[1], v[2]);
const angDiff = (a, b) => {
  let d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/** Camera descriptor: framing width at the subject, azimuth / elevation around it.
 *  `roll` is reported in DEGREES — the production camera carries it in RADIANS
 *  (see src/core/camera.ts: `rollDeg * Math.PI / 180`), so it is converted here;
 *  comparing raw radians against the 6-degree floor (E-2) could never clear. */
export function describe(cam) {
  const d = sub(cam.pos, cam.look);
  const dist = Math.max(1e-3, len(d));
  const fov = cam.fov ?? 40;
  return {
    width: 2 * dist * Math.tan((fov / 2) / RAD),
    az: Math.atan2(d[0], d[2]) * RAD,
    el: Math.atan2(d[1], Math.hypot(d[0], d[2])) * RAD,
    roll: (cam.roll ?? 0) * RAD,
    look: cam.look,
  };
}

/** How different two cameras look: returns the per-axis measures and which axes clear their floor. */
export function contrast(camA, camB, limits = LIMITS) {
  const a = describe(camA);
  const b = describe(camB);
  const sizeRatio = Math.max(a.width, b.width) / Math.max(1e-3, Math.min(a.width, b.width));
  const azimuth = angDiff(a.az, b.az);
  const elevation = Math.abs(a.el - b.el);
  const aim = len(sub(a.look, b.look)) / Math.max(1e-3, Math.min(a.width, b.width));
  const roll = Math.abs(a.roll - b.roll);
  const clears = [];
  if (sizeRatio >= limits.sizeRatio) clears.push("size");
  if (azimuth >= limits.azimuthDeg) clears.push("angle");
  if (elevation >= limits.elevationDeg) clears.push("tilt");
  if (aim >= limits.aimFrameWidths) clears.push("aim");
  if (roll >= limits.rollDeg) clears.push("roll");
  return { sizeRatio, azimuth, elevation, aim, roll, clears, distinct: clears.length > 0 };
}

/** Episodes name their per-shot camera differently (cameraFor / cameraAt / camAt / cameraForShot / baseCameraAt);
 *  some take the shot id, some the ShotSpec. Resolve it once and normalise to (shot, frame) => Cam. */
function cameraGetter(story) {
  const name = ["cameraAt", "cameraForShot", "cameraFor", "camAt", "baseCameraAt"].find((n) => typeof story[n] === "function");
  if (!name) throw new Error("no per-shot camera function exported (cameraFor / cameraAt / camAt / cameraForShot)");
  const fn = story[name];
  const first = (/^[^(]*\(\s*([A-Za-z_$][\w$]*)/.exec(Function.prototype.toString.call(fn)) ?? [])[1] ?? "";
  const takesShot = /^shot$|^spec$|^s$/.test(first);
  return (shot, f) => fn(takesShot ? shot : shot.id, f);
}

/** Waiver declarations live in the episode's own story.ts (`SHOT_CONTRAST_WAIVERS`, L-MUS-017).
 *  A waiver names one cut (from -> to) + a short reason. Entries with non-numeric ids or a missing/empty
 *  reason are kept with valid: false so evaluate() can warn and ignore them — a waiver without a reason
 *  is not auditable, so it must never silently excuse a cut. */
export function normalizeWaivers(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) throw new Error("SHOT_CONTRAST_WAIVERS must be an array of { from, to, reason }");
  return raw.map((w) => ({
    from: w?.from,
    to: w?.to,
    reason: typeof w?.reason === "string" ? w.reason : "",
    valid:
      !!w && Number.isInteger(w.from) && Number.isInteger(w.to) && typeof w.reason === "string" && w.reason.trim().length > 0,
  }));
}

export function measureStory(storyPath) {
  const story = loadTs(storyPath);
  const shots = story.SHOTS;
  const camOf = cameraGetter(story);
  const pairs = [];
  for (let i = 0; i + 1 < shots.length; i++) {
    const A = shots[i];
    const B = shots[i + 1];
    const exempt = A.scene && B.scene && A.scene !== B.scene;
    const camA = camOf(A, Math.max(A.a, A.b - 1));
    const camB = camOf(B, B.a);
    pairs.push({ from: A.id, to: B.id, atFrame: B.a, exempt: !!exempt, transition: B.transition ?? "legacy", timeJump: !!B.timeJump, ...contrast(camA, camB) });
  }
  const total = story.TOTAL ?? shots[shots.length - 1].b;
  const fps = 30;
  const meanShotS = total / fps / shots.length;
  return { shots: shots.length, meanShotS, pairs, waivers: normalizeWaivers(story.SHOT_CONTRAST_WAIVERS) };
}

function resolveStory(arg) {
  if (arg.endsWith(".ts") && fs.existsSync(arg)) return arg;
  const p = path.join("src", "series", arg, "story.ts");
  if (!fs.existsSync(p)) throw new Error(`story.ts not found for '${arg}'`);
  return p;
}

function channelBand(slug) {
  try {
    const ch = JSON.parse(fs.readFileSync("config/channels.json", "utf8"));
    const chans = Array.isArray(ch.channels) ? ch.channels : Object.values(ch.channels ?? {});
    const fmt = path.join("src", "series", slug, "FORMAT.json");
    const id = fs.existsSync(fmt) ? JSON.parse(fs.readFileSync(fmt, "utf8")).channel : "cerita.kampung";
    return (chans.find((c) => c.id === id) ?? chans[0]).pacing.mean_shot_s;
  } catch {
    return null;
  }
}

function evaluate(m, band) {
  const errors = [];
  const warns = [];
  const waived = [];
  // Declared waivers, keyed by cut. Duplicates and reason-less entries warn and are ignored.
  const declared = new Map();
  for (const w of m.waivers ?? []) {
    if (!w.valid) {
      warns.push(
        `[SHOT_CONTRAST_WAIVER_NO_REASON] waiver ${w.from} -> ${w.to} has no usable reason — a waiver without a reason is not auditable, so it is ignored and the cut is judged normally.`,
      );
      continue;
    }
    const key = `${w.from}>${w.to}`;
    if (declared.has(key)) {
      warns.push(`[SHOT_CONTRAST_WAIVER_DUPLICATE] waiver ${w.from} -> ${w.to} is declared twice — the first entry wins.`);
      continue;
    }
    declared.set(key, w);
  }
  const seen = new Set();
  for (const p of m.pairs) {
    const key = `${p.from}>${p.to}`;
    const w = declared.get(key);
    if (w) seen.add(key);
    if (p.exempt) {
      p.status = "exempt";
      if (w) warns.push(`[SHOT_CONTRAST_WAIVER_UNUSED] waiver ${p.from} -> ${p.to} is declared but the cut is exempt (different scene) — the waiver excuses nothing.`);
      continue;
    }
    if (p.distinct) {
      p.status = "pass";
      if (w) warns.push(`[SHOT_CONTRAST_WAIVER_UNUSED] waiver ${p.from} -> ${p.to} is declared but the cut already passes — the waiver excuses nothing; remove it if the framing stays distinct.`);
      continue;
    }
    // Weak cut. A waiver excuses it ONLY when the incoming shot is a declared time jump
    // (the locked-off montage device). Anything else is judged normally.
    if (w && p.timeJump) {
      p.status = "waived";
      waived.push({ pair: p, reason: w.reason });
      continue;
    }
    p.status = "weak";
    if (w) {
      p.waiverIgnored = true;
      warns.push(
        `[SHOT_CONTRAST_WAIVER_IGNORED] waiver ${p.from} -> ${p.to} is declared but shot ${p.to} has no timeJump — waivers only cover time-jump montage cuts, so this waiver is ignored and the cut is judged normally.`,
      );
    }
    errors.push(
      `[SHOT_TOO_SIMILAR] shot ${p.from} -> ${p.to} (frame ${p.atFrame}, ${p.transition}): the cut is not felt — size x${p.sizeRatio.toFixed(2)} (need >= ${LIMITS.sizeRatio}), angle ${p.azimuth.toFixed(0)}° (>= ${LIMITS.azimuthDeg}), tilt ${p.elevation.toFixed(0)}° (>= ${LIMITS.elevationDeg}), aim ${p.aim.toFixed(2)} frame widths (>= ${LIMITS.aimFrameWidths}). Change shot size or camera angle clearly, or merge the two shots.`,
    );
  }
  for (const [key, w] of declared) {
    if (!seen.has(key)) warns.push(`[SHOT_CONTRAST_WAIVER_UNKNOWN] waiver ${w.from} -> ${w.to} names no cut in this episode — typo'd shot ids; the waiver excuses nothing.`);
  }
  if (band && (m.meanShotS < band[0] - 0.2 || m.meanShotS > band[1] + 0.2)) {
    warns.push(`[SHOT_PACING] mean shot ${m.meanShotS.toFixed(2)}s outside the channel band ${band[0]}-${band[1]}s (±0.2)`);
  }
  return { errors, warns, waived };
}

function selfTest() {
  const base = { pos: [0, 1.6, 4], look: [0, 1.4, 0], fov: 40, roll: 0 };
  // identical framing, tiny drift: NOT distinct
  const drift = { ...base, pos: [0.15, 1.62, 4.1] };
  assert(!contrast(base, drift).distinct, "near-identical cameras must fail");
  // same angle, much closer (close-up): distinct by size
  assert(contrast(base, { ...base, pos: [0, 1.5, 1.8] }).clears.includes("size"), "close-up is distinct by size");
  // same size, 45° orbit: distinct by angle
  const orbit = { ...base, pos: [4 * Math.sin(Math.PI / 4), 1.6, 4 * Math.cos(Math.PI / 4)] };
  assert(contrast(base, orbit).clears.includes("angle"), "45° orbit is distinct by angle");
  // low hero vs high: tilt
  assert(contrast(base, { ...base, pos: [0, 4.6, 3.2] }).clears.includes("tilt"), "high angle is distinct by tilt");
  // same position, camera swings to another subject: aim
  assert(contrast(base, { ...base, look: [3.5, 1.4, 0] }).clears.includes("aim"), "pointing elsewhere is distinct by aim");
  // dutch roll — production roll is in RADIANS (0.157 rad = 9°)
  assert(contrast(base, { ...base, roll: 0.157 }).clears.includes("roll"), "dutch roll counts");
  // E-2 regression: 0.122 rad is a real 7° dutch — it MUST clear the 6° floor
  // (before the fix the raw radian value 0.122 was compared against 6 and never cleared)
  assert(contrast(base, { ...base, roll: 0.122 }).clears.includes("roll"), "0.122 rad (7 deg) roll must clear");
  assert(!contrast(base, { ...base, roll: 0.05 }).clears.includes("roll"), "0.05 rad (2.9 deg) roll must not clear");
  // wrap-around of the azimuth (350° vs 10° is 20°, not 340°)
  assert(angDiff(350, 10) === 20, "azimuth wraps");
  // fov change alone changes framing width: 40 -> 62 at same distance is x1.6
  assert(contrast(base, { ...base, fov: 62 }).clears.includes("size"), "a wide lens at the same spot is a different size");
  // threshold edges: just under size floor fails, just over passes
  const near = (r) => ({ ...base, pos: [0, 1.6, 4 * r] });
  assert(!contrast(base, near(1.3)).distinct && contrast(base, near(1.45)).distinct, "size floor edge");
  // --- waiver controls (L-MUS-017): a declaration excuses a weak cut ONLY when the incoming shot is a time jump.
  const mkPair = (from, to, o = {}) => ({
    from, to, atFrame: 100, transition: o.transition ?? "cut",
    exempt: !!o.exempt, distinct: !!o.distinct, timeJump: !!o.timeJump,
    sizeRatio: 1.05, azimuth: 4, elevation: 2, aim: 0.1, roll: 0, clears: [],
  });
  const waivedM = (pairs, waivers) => ({ shots: 3, meanShotS: 2.6, pairs, waivers: normalizeWaivers(waivers) });
  // (a) weak timeJump pair with a declared waiver -> WAIVED, not FAIL
  {
    const r = evaluate(waivedM([mkPair(6, 7, { timeJump: true })], [{ from: 6, to: 7, reason: "montase locked-off 12 bulan, timeJump" }]), null);
    assert(r.errors.length === 0 && r.waived.length === 1 && r.waived[0].reason.includes("montase"), "timeJump waiver must waive the weak cut");
  }
  // (b) weak pair, no waiver -> FAIL
  {
    const r = evaluate(waivedM([mkPair(6, 7, { timeJump: true })], []), null);
    assert(r.errors.length === 1 && r.waived.length === 0, "weak cut without a waiver must fail");
  }
  // (c) waiver on a NON-timeJump weak pair -> ignored (warn) + FAIL
  {
    const r = evaluate(waivedM([mkPair(3, 4)], [{ from: 3, to: 4, reason: "sengaja sama" }]), null);
    assert(r.errors.length === 1 && r.waived.length === 0 && r.warns.some((w) => w.includes("WAIVER_IGNORED")), "waiver on a non-timeJump cut must be ignored and still fail");
  }
  // (d) episode without any waiver declaration -> behaviour unchanged: distinct passes, weak fails, no waived, no waiver warns
  {
    const r = evaluate({ shots: 3, meanShotS: 2.6, pairs: [mkPair(1, 2, { distinct: true }), mkPair(2, 3)] }, null);
    assert(r.errors.length === 1 && r.waived.length === 0 && r.warns.length === 0, "no-declaration episode must behave as before");
  }
  // (e) waiver on a cut that already passes -> unused warn, no error, no waive
  {
    const r = evaluate(waivedM([mkPair(6, 7, { distinct: true, timeJump: true })], [{ from: 6, to: 7, reason: "x" }]), null);
    assert(r.errors.length === 0 && r.waived.length === 0 && r.warns.some((w) => w.includes("WAIVER_UNUSED")), "waiver on a passing cut must warn unused");
  }
  // (f) waiver without a reason -> ignored, cut still fails
  {
    const r = evaluate(waivedM([mkPair(6, 7, { timeJump: true })], [{ from: 6, to: 7, reason: "" }]), null);
    assert(r.errors.length === 1 && r.waived.length === 0 && r.warns.some((w) => w.includes("WAIVER_NO_REASON")), "reason-less waiver must be ignored");
  }
  // (g) waiver naming no cut -> unknown warn, nothing waived
  {
    const r = evaluate(waivedM([mkPair(6, 7, { timeJump: true })], [{ from: 9, to: 10, reason: "typo" }]), null);
    assert(r.errors.length === 1 && r.waived.length === 0 && r.warns.some((w) => w.includes("WAIVER_UNKNOWN")), "waiver naming no cut must warn unknown");
  }
  console.log("[SHOT CONTRAST SELF-TEST PASS] near-identical cut fails; size / angle (with wrap-around) / tilt / aim / roll / lens each count; floors are sharp; waivers: timeJump weak cut waived, weak cut without waiver fails, non-timeJump waiver ignored, no-declaration behaviour unchanged, unused / reason-less / unknown waivers warned.");
  return 0;
}
function assert(c, msg) {
  if (!c) throw new Error("self-test failed: " + msg);
}

function main(argv) {
  if (!argv.length || argv[0] === "-h") {
    console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]);
    return 0;
  }
  if (argv[0] === "--self-test") return selfTest();
  if (argv[0] === "--all-report") {
    const rows = [];
    for (const slug of fs.readdirSync("src/series").sort()) {
      const sp = path.join("src", "series", slug, "story.ts");
      if (!fs.existsSync(sp)) continue;
      try {
        const m = measureStory(sp);
        const ev = evaluate(m, null);
        const real = m.pairs.filter((p) => !p.exempt);
        const weak = real.filter((p) => p.status === "weak");
        rows.push([slug, m.shots, m.meanShotS.toFixed(2), real.length, weak.length, ev.waived.length, weak.map((p) => `${p.from}>${p.to}`).join(" ")]);
      } catch (e) {
        rows.push([slug, "-", "-", "-", "-", "-", "load error: " + String(e.message).slice(0, 60)]);
      }
    }
    console.log("episode".padEnd(34), "shots mean_s pairs weak waived  which");
    for (const r of rows) console.log(String(r[0]).padEnd(34), String(r[1]).padStart(5), String(r[2]).padStart(6), String(r[3]).padStart(5), String(r[4]).padStart(4), String(r[5]).padStart(6), " ", r[6]);
    return 0;
  }
  const report = argv.includes("--report");
  const grandfathered = argv.includes("--grandfathered");
  const story = resolveStory(argv[0]);
  const slug = path.basename(path.dirname(story));
  const m = measureStory(story);
  const { errors, warns, waived } = evaluate(m, channelBand(slug));
  if (argv.includes("--pairs"))
    for (const p of m.pairs)
      console.log(
        `  ${String(p.from).padStart(2)}>${String(p.to).padEnd(2)} f${String(p.atFrame).padStart(5)} ${p.exempt ? "(other scene)" : p.status === "waived" ? "WAIVED" : p.distinct ? "ok  " : "WEAK"}${p.waiverIgnored ? " (waiver ignored: no timeJump)" : ""} size x${p.sizeRatio.toFixed(2)} angle ${p.azimuth.toFixed(0)}° tilt ${p.elevation.toFixed(0)}° aim ${p.aim.toFixed(2)} roll ${p.roll.toFixed(0)}° [${p.clears.join(",")}] ${p.transition}`,
      );
  console.log(`[SHOT CONTRAST] ${slug}: ${m.shots} shots, mean ${m.meanShotS.toFixed(2)}s, ${m.pairs.filter((p) => !p.exempt).length} same-scene cuts measured, ${errors.length} weak, ${waived.length} waived`);
  for (const w of waived) console.log(`  WAIVED [SHOT_CONTRAST_WAIVER] shot ${w.pair.from} -> ${w.pair.to} (frame ${w.pair.atFrame}): ${w.reason}`);
  for (const w of warns) console.log("  WARN " + w);
  if (errors.length) {
    const soft = report || grandfathered;
    console.log(soft ? `[SHOT CONTRAST ${grandfathered ? "GRANDFATHERED" : "REPORT"} — would fail]` : "[SHOT CONTRAST FAIL]");
    for (const e of errors) console.log("  " + e);
    return soft ? 0 : 1;
  }
  console.log(`[SHOT CONTRAST PASS] every same-scene cut changes size or angle clearly.${waived.length ? ` (${waived.length} waived: timeJump montage cuts — see WAIVED lines above.)` : ""}`);
  return 0;
}

export { main as runCli };

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exit(main(process.argv.slice(2)));
