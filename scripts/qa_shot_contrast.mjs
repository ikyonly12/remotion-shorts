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

/** Camera descriptor: framing width at the subject, azimuth / elevation around it. */
export function describe(cam) {
  const d = sub(cam.pos, cam.look);
  const dist = Math.max(1e-3, len(d));
  const fov = cam.fov ?? 40;
  return {
    width: 2 * dist * Math.tan((fov / 2) / RAD),
    az: Math.atan2(d[0], d[2]) * RAD,
    el: Math.atan2(d[1], Math.hypot(d[0], d[2])) * RAD,
    roll: cam.roll ?? 0,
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
    pairs.push({ from: A.id, to: B.id, atFrame: B.a, exempt: !!exempt, transition: B.transition ?? "legacy", ...contrast(camA, camB) });
  }
  const total = story.TOTAL ?? shots[shots.length - 1].b;
  const fps = 30;
  const meanShotS = total / fps / shots.length;
  return { shots: shots.length, meanShotS, pairs };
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
  for (const p of m.pairs) {
    if (p.exempt || p.distinct) continue;
    errors.push(
      `[SHOT_TOO_SIMILAR] shot ${p.from} -> ${p.to} (frame ${p.atFrame}, ${p.transition}): the cut is not felt — size x${p.sizeRatio.toFixed(2)} (need >= ${LIMITS.sizeRatio}), angle ${p.azimuth.toFixed(0)}° (>= ${LIMITS.azimuthDeg}), tilt ${p.elevation.toFixed(0)}° (>= ${LIMITS.elevationDeg}), aim ${p.aim.toFixed(2)} frame widths (>= ${LIMITS.aimFrameWidths}). Change shot size or camera angle clearly, or merge the two shots.`,
    );
  }
  if (band && (m.meanShotS < band[0] - 0.2 || m.meanShotS > band[1] + 0.2)) {
    warns.push(`[SHOT_PACING] mean shot ${m.meanShotS.toFixed(2)}s outside the channel band ${band[0]}-${band[1]}s (±0.2)`);
  }
  return { errors, warns };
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
  // dutch roll
  assert(contrast(base, { ...base, roll: 9 }).clears.includes("roll"), "dutch roll counts");
  // wrap-around of the azimuth (350° vs 10° is 20°, not 340°)
  assert(angDiff(350, 10) === 20, "azimuth wraps");
  // fov change alone changes framing width: 40 -> 62 at same distance is x1.6
  assert(contrast(base, { ...base, fov: 62 }).clears.includes("size"), "a wide lens at the same spot is a different size");
  // threshold edges: just under size floor fails, just over passes
  const near = (r) => ({ ...base, pos: [0, 1.6, 4 * r] });
  assert(!contrast(base, near(1.3)).distinct && contrast(base, near(1.45)).distinct, "size floor edge");
  console.log("[SHOT CONTRAST SELF-TEST PASS] near-identical cut fails; size / angle (with wrap-around) / tilt / aim / roll / lens each count; floors are sharp.");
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
        const real = m.pairs.filter((p) => !p.exempt);
        const weak = real.filter((p) => !p.distinct);
        rows.push([slug, m.shots, m.meanShotS.toFixed(2), real.length, weak.length, weak.map((p) => `${p.from}>${p.to}`).join(" ")]);
      } catch (e) {
        rows.push([slug, "-", "-", "-", "-", "load error: " + String(e.message).slice(0, 60)]);
      }
    }
    console.log("episode".padEnd(34), "shots mean_s pairs weak  which");
    for (const r of rows) console.log(String(r[0]).padEnd(34), String(r[1]).padStart(5), String(r[2]).padStart(6), String(r[3]).padStart(5), String(r[4]).padStart(4), " ", r[5]);
    return 0;
  }
  const report = argv.includes("--report");
  const grandfathered = argv.includes("--grandfathered");
  const story = resolveStory(argv[0]);
  const slug = path.basename(path.dirname(story));
  const m = measureStory(story);
  const { errors, warns } = evaluate(m, channelBand(slug));
  if (argv.includes("--pairs")) for (const p of m.pairs) console.log(`  ${String(p.from).padStart(2)}>${String(p.to).padEnd(2)} f${String(p.atFrame).padStart(5)} ${p.exempt ? "(other scene)" : p.distinct ? "ok  " : "WEAK"} size x${p.sizeRatio.toFixed(2)} angle ${p.azimuth.toFixed(0)}° tilt ${p.elevation.toFixed(0)}° aim ${p.aim.toFixed(2)} roll ${p.roll.toFixed(0)}° [${p.clears.join(",")}] ${p.transition}`);
  console.log(`[SHOT CONTRAST] ${slug}: ${m.shots} shots, mean ${m.meanShotS.toFixed(2)}s, ${m.pairs.filter((p) => !p.exempt).length} same-scene cuts measured, ${errors.length} weak`);
  for (const w of warns) console.log("  WARN " + w);
  if (errors.length) {
    const soft = report || grandfathered;
    console.log(soft ? `[SHOT CONTRAST ${grandfathered ? "GRANDFATHERED" : "REPORT"} — would fail]` : "[SHOT CONTRAST FAIL]");
    for (const e of errors) console.log("  " + e);
    return soft ? 0 : 1;
  }
  console.log("[SHOT CONTRAST PASS] every same-scene cut changes size or angle clearly.");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exit(main(process.argv.slice(2)));
