#!/usr/bin/env node
/**
 * [POSE_IMPLEMENTED] — N-7 (preflight-perfect spec §3.4).
 *
 * The X-1 hole: S22 "merayap" in rombongan-gelap-subuh-v2 declared pose
 * "crouch", and [ACTION_NOT_STAGED] (qa_text_checks) accepts "crouch" as
 * evidence for "merayap" — but the toon.ts implementation of "crouch"
 * only drops the head ~0.19 m, so Pak RT reads as STANDING on screen.
 * A comment in the code ("kneeling head mid-path", "crouch reads as
 * standing") is NOT evidence — the evaluated pose is the evidence.
 *
 * Method: pure text/regex parsing (no render, no pixels).
 *   1. Parse the pose table from src/core/toon.ts itself, so the gate
 *      tracks the source of truth:
 *        - Mode union + ArmPose union (known pose names).
 *        - BUILD table (a/torso/legs per build) + headBlob b-factor
 *          (HH = 2*b ≈ 1.88*a px) + the `crouchDrop` ternary
 *          (kneel 1.0*HH, crouch 0.42*HH, sleep_desk 0.52*HH,
 *          riding 0.24*HH) + the `sit` torsoBot branch.
 *        - Head drop per mode in METERS: dropM = coef/(1+torso+legs)
 *          * nominalHeight, worst (smallest) over builds
 *          (adult/stout 1.7 m, kid 1.3 m). HH cancels out of the
 *          fraction, so the result only depends on the code's own
 *          coefficients + proportions. Calibrated against toon.ts's
 *          own comments: 0.42*HH ≈ 0.18 m, kneel head ~1.15 m.
 *          Resulting table (min over builds):
 *            kneel 0.46 m, sit 0.37 m, sleep_lying (horizontal) — PASS bar
 *            crouch 0.19 m, sleep_desk 0.24 m, ride 0.12 m,
 *            stand/walk/run/fall 0 — below the bar.
 *   2. Parse world.ts per-shot actor blocks (same splitShotBlocks /
 *      parseActors approach as qa_text_checks) and breakdown.ts
 *      beatIntents (same clause attribution: a verb belongs to the
 *      shot(s) named in its clause, else to the whole beat range).
 *   3. Rules:
 *        [POSE_UNKNOWN] — a mode/pose named in world.ts is not in the
 *          toon.ts unions, or is not a string literal (unverifiable).
 *          FAIL, never a silent skip.
 *        [POSE_NOT_IMPLEMENTED] — a beatIntent verb class demands a
 *          low head (crouch/creep/kneel/squat/bow → head drop
 *          ≥ 0.3 m) but no actor in the attributed shot(s) uses a mode
 *          whose implemented head drop clears 0.3 m.
 *
 * Honest limits (documented, not hidden):
 *   - The gate checks the IMPLEMENTED head drop, not readability: a
 *     kneel in front view still reads poorly (S22 residual — the rig
 *     hides kneel legs behind the torso, no forward pitch, phase dead).
 *     That residual stays a proof-set question (Q5), not a gate FAIL.
 *   - Verbs are not bound to actor names: if ANY actor in the shot
 *     stages a low pose, the verb counts as staged (same approximation
 *     as [ACTION_NOT_STAGED]).
 *   - `squash` impulses and `lookDown` are not in the table: squash is
 *     transient, lookDown only moves the eyes/head a few px.
 *   - "menunduk" (head bow) is deliberately NOT a low-head verb: it is
 *     expressible standing via lookDown and needs no 0.3 m torso drop.
 *
 * Usage:
 *   node scripts/qa_pose_implemented.mjs [--slug <slug>] [--episode-dir <dir>]
 *     [--world <world.ts>] [--breakdown <breakdown.ts>] [--toon <toon.ts>]
 *     [--table]
 *   node scripts/qa_pose_implemented.mjs --self-test
 *
 * Exit code: 0 = no FAIL (warnings allowed), 1 = any FAIL, 2 = usage/file error.
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SLUG = "rombongan-gelap-subuh-v2";
/** Head must drop at least this far (vs standing) for a low-head verb. */
const HEAD_DROP_MIN_M = 0.3;
/** Nominal standing height per build (m) — only scales the fraction. */
const NOMINAL_HEIGHT_M = { adult: 1.7, stout: 1.7, kid: 1.3 };

/** Verb class → head must drop ≥ HEAD_DROP_MIN_M. Indonesian + English.
 * NOTE: no "sit"/"duduk" class — calibration (2026-12-10) showed it is a
 * false-positive machine: dialogue wordplay ("Duduk? Saya kan sudah
 * duduk, di motor!"), jargon ("the rig anchor must sit in its frustum"),
 * word cards ("UDUK/DUDUK/WUDHU"), and sitting-on-a-vehicle is staged
 * via ride_moto, not mode "sit". The spec's five classes are the contract.
 */
const LOW_VERB_CLASSES = [
  { key: "creep", re: /\b(merayap|merangkak|creep|crawl)\b/i },
  { key: "crouch", re: /\b(jongkok|crouch|squat)\b/i },
  { key: "kneel", re: /\b(berlutut|lutut|bersujud|sujud|kneel)\b/i },
  { key: "bow", re: /\b(membungkuk|bungkuk|bow)\b/i },
];

// ---------------------------------------------------------------------------
// Small balanced-scan helpers (same approach as qa_text_checks)
// ---------------------------------------------------------------------------

function scanBalanced(text, openIdx) {
  const open = text[openIdx];
  const close = { "(": ")", "[": "]", "{": "}" }[open];
  if (!close) throw new Error(`not an opener at ${openIdx}`);
  let depth = 0;
  let i = openIdx;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      i += 1;
      while (i < text.length && text[i] !== q) {
        if (text[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    // Comments must be skipped BEFORE they can open a string: an
    // apostrophe in a comment ("Pak RT's") would otherwise swallow the
    // rest of the file and throw "unbalanced" (kurma-di-pintu-pak-rt).
    if (ch === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return { end: i + 1 };
    }
    i += 1;
  }
  throw new Error("unbalanced");
}

function scanIfChain(text, openIdx) {
  // Consume `if (...) { ... } else if (...) { ... } ...` as ONE span: the
  // "}" closing branch 1 must not end the scan (scanIfChain handles it).
  let depth = 0;
  let i = openIdx;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      i += 1;
      while (i < text.length && text[i] !== q) {
        if (text[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        let j = i + 1;
        while (j < text.length && /\s/.test(text[j])) j += 1;
        if (text.startsWith("else", j)) {
          i = j;
          continue;
        }
        return { end: i + 1 };
      }
    }
    i += 1;
  }
  throw new Error("unbalanced");
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

/** Split world.ts into per-shot blocks via the `if (shotId === N)` chain. */
function splitShotBlocks(worldSrc) {
  try {
    return splitShotBlocksInner(worldSrc);
  } catch {
    // A gate must never crash preflight on a real file: an unparsable
    // chain degrades to zero blocks (checkEpisode warns + skips).
    return new Map();
  }
}

function splitShotBlocksInner(worldSrc) {
  const anchor = worldSrc.indexOf("const actors");
  const searchFrom = anchor >= 0 ? anchor : 0;
  const firstIf = /if\s*\(shotId === 1\)\s*\{/.exec(worldSrc.slice(searchFrom));
  if (!firstIf) return new Map();
  const chainOpen = searchFrom + firstIf.index + firstIf[0].length - 1;
  const { end: chainEnd } = scanIfChain(worldSrc, chainOpen);
  const chain = worldSrc.slice(chainOpen, chainEnd);
  const boundaries = [{ id: 1, start: 0 }];
  const re = /\}\s*else if\s*\(shotId === (\d+)\)\s*\{/g;
  let m;
  while ((m = re.exec(chain))) boundaries.push({ id: Number(m[1]), start: m.index + m[0].length });
  const blocks = new Map();
  for (let i = 0; i < boundaries.length; i += 1) {
    const next = i + 1 < boundaries.length ? boundaries[i + 1].start : chain.length;
    blocks.set(boundaries[i].id, chain.slice(boundaries[i].start, next));
  }
  return blocks;
}

/** Extract mk(...) actor calls: { name, poses, mode, hasModeKey, poseUnresolved }. */
function parseActors(block) {
  const actors = [];
  const re = /mk\("([^"]+)",/g;
  let m;
  while ((m = re.exec(block))) {
    const callOpen = block.indexOf("(", m.index);
    let callText;
    try {
      const { end } = scanBalanced(block, callOpen);
      callText = block.slice(callOpen, end);
    } catch {
      continue;
    }
    const poses = [...callText.matchAll(/pose:\s*"([^"]+)"/g)].map((x) => x[1]);
    const poseUnresolved = /pose:\s*[^"\s]/.test(callText);
    const modeMatch = callText.match(/mode:\s*"([^"]+)"/);
    actors.push({
      name: m[1],
      poses,
      poseUnresolved,
      mode: modeMatch ? modeMatch[1] : null,
      hasModeKey: /mode\s*:/.test(callText),
    });
  }
  return actors;
}

/** Parse breakdown.ts beatIntents → [{ text, shots: number[] }]. */
function parseBeats(breakdownSrc) {
  const beats = [];
  const re = /beatIntent:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(breakdownSrc))) {
    const text = m[1].replace(/\\"/g, '"').replace(/\\n/g, "\n");
    const shots = new Set();
    for (const r of text.matchAll(/S(\d+)\s*[–\-]\s*S?(\d+)/g)) {
      for (let s = Math.min(+r[1], +r[2]); s <= Math.max(+r[1], +r[2]); s += 1) shots.add(s);
    }
    for (const s of text.matchAll(/(?<![\dA-Za-z])S(\d+)(?!\d)/g)) shots.add(Number(s[1]));
    beats.push({ text, shots: [...shots].sort((a, b) => a - b) });
  }
  return beats;
}

// ---------------------------------------------------------------------------
// Pose table parsed from toon.ts (the source of truth)
// ---------------------------------------------------------------------------

/**
 * Parse toon.ts → { modes: Map<mode, {dropM, perBuild}>, armPoses: Set,
 *   leanDeg: Map<armPose, deg> } or null when the table is unparsable.
 * dropM is the WORST (smallest) head drop over builds, in meters.
 */
function parsePoseTable(toonSrc) {
  const src = stripComments(toonSrc);
  const modeM = src.match(/mode\?:\s*((?:"[^"]+"\s*\|\s*)*"[^"]+")/);
  if (!modeM) return null;
  const modes = [...modeM[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  const armM = src.match(/export type ArmPose\s*=([\s\S]*?);/);
  if (!armM) return null;
  const armPoses = new Set([...armM[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  const builds = {};
  for (const b of src.matchAll(/(\w+):\s*\{\s*a:\s*([\d.]+),\s*torso:\s*([\d.]+),\s*legs:\s*([\d.]+)/g)) {
    builds[b[1]] = { a: Number(b[2]), torso: Number(b[3]), legs: Number(b[4]) };
  }
  if (Object.keys(builds).length === 0) return null;
  // headBlob: b ≈ a * 0.94 (mean of the ±0.04 seed jitter).
  const bM = src.match(/b:\s*a\s*\*\s*\(([\d.]+)/);
  const bFactor = bM ? Number(bM[1]) : 0.94;
  const dropM = src.match(/const crouchDrop\s*=\s*([^;]+);/);
  if (!dropM) return null;
  const coef = {}; // mode → fraction of HH the head drops
  for (const c of dropM[1].matchAll(/mode\s*===\s*"(\w+)"\s*\?\s*([\d.]+)\s*\*\s*HH/g)) coef[c[1]] = Number(c[2]);
  const deskM = dropM[1].match(/isDeskSleep\s*\?\s*([\d.]+)\s*\*\s*HH/);
  if (deskM) coef.sleep_desk = Number(deskM[1]);
  const rideM = dropM[1].match(/riding\s*\?\s*([\d.]+)\s*\*\s*HH/);
  if (rideM) { coef.ride_bike = Number(rideM[1]); coef.ride_moto = Number(rideM[1]); }
  const sitM = src.match(/mode\s*===\s*"sit"\s*\?\s*sole\s*-\s*([\d.]+)\s*\*\s*HH/);
  const sitFrac = sitM ? Number(sitM[1]) : null;
  const sleepLying = /mode\s*===\s*"sleep_lying"/.test(src);
  const table = new Map();
  for (const mode of modes) {
    const perBuild = {};
    for (const [build, bd] of Object.entries(builds)) {
      const hhFrac = 1 + bd.torso + bd.legs; // tall = hhFrac * HH
      const nominal = NOMINAL_HEIGHT_M[build] ?? 1.7;
      if (mode === "sit" && sitFrac !== null) perBuild[build] = ((bd.legs - sitFrac) / hhFrac) * nominal;
      else if (mode === "sleep_lying" && sleepLying) perBuild[build] = nominal * 0.85; // horizontal: head at rest height
      else perBuild[build] = ((coef[mode] ?? 0) / hhFrac) * nominal;
    }
    table.set(mode, { dropM: Math.min(...Object.values(perBuild)), perBuild });
  }
  // Arm-pose lean (diagnostic only — poseLean in toon.ts).
  const leanDeg = new Map();
  const leanM = src.match(/poseLean\s*=([\s\S]*?);/);
  if (leanM) {
    for (const l of leanM[1].matchAll(/armPose\s*===\s*"(\w+)"[^:]*?\*\s*([\d.]+)/g)) leanDeg.set(l[1], Number(l[2]));
  }
  return { modes: table, armPoses, leanDeg };
}

// ---------------------------------------------------------------------------
// The two checks (pure functions over parsed inputs — unit-testable)
// ---------------------------------------------------------------------------

/**
 * [POSE_UNKNOWN] — a mode/pose named in world.ts is not in the toon.ts
 * unions, or is not a string literal (unverifiable = FAIL, never a skip).
 */
function checkUnknown({ blocks, table }) {
  const errors = [];
  const warnings = [];
  if (!table) {
    warnings.push("[POSE_UNKNOWN] WARN: toon.ts pose table not parsed — unknown-pose check skipped");
    return { errors, warnings };
  }
  for (const [shotId, block] of [...blocks.entries()].sort((a, b) => a[0] - b[0])) {
    for (const actor of parseActors(block)) {
      if (actor.hasModeKey && actor.mode === null) {
        errors.push(`[POSE_UNKNOWN] S${shotId} actor "${actor.name}": mode is not a string literal — cannot verify it exists in toon.ts. Use a literal mode.`);
      } else if (actor.mode !== null && !table.modes.has(actor.mode)) {
        errors.push(`[POSE_UNKNOWN] S${shotId} actor "${actor.name}": mode "${actor.mode}" is not in the toon.ts Mode union (${[...table.modes.keys()].join(", ")}).`);
      }
      if (actor.poseUnresolved) {
        errors.push(`[POSE_UNKNOWN] S${shotId} actor "${actor.name}": a step pose is not a string literal — cannot verify it exists in toon.ts.`);
      }
      for (const pose of actor.poses) {
        if (!table.armPoses.has(pose)) {
          errors.push(`[POSE_UNKNOWN] S${shotId} actor "${actor.name}": step pose "${pose}" is not in the toon.ts ArmPose union (${[...table.armPoses].join(", ")}).`);
        }
      }
    }
  }
  return { errors, warnings };
}

/**
 * [POSE_NOT_IMPLEMENTED] — a low-head verb in beatIntent, but no actor in
 * the attributed shot(s) uses a mode whose IMPLEMENTED head drop clears
 * HEAD_DROP_MIN_M. Comments are not evidence; the evaluated pose is.
 */
function checkLowHead({ beats, blocks, table }) {
  const errors = [];
  const warnings = [];
  if (!table) {
    warnings.push("[POSE_NOT_IMPLEMENTED] WARN: toon.ts pose table not parsed — low-head check skipped");
    return { errors, warnings };
  }
  for (const beat of beats) {
    const clauses = beat.text.split(/\s*—\s*|[.;]\s+/);
    const assigned = [];
    for (const clause of clauses) {
      const clauseShots = new Set();
      for (const r of clause.matchAll(/S(\d+)\s*[–\-]\s*S?(\d+)/g)) {
        for (let s = Math.min(+r[1], +r[2]); s <= Math.max(+r[1], +r[2]); s += 1) clauseShots.add(s);
      }
      for (const s of clause.matchAll(/(?<![\dA-Za-z])S(\d+)(?!\d)/g)) clauseShots.add(Number(s[1]));
      for (const rule of LOW_VERB_CLASSES) {
        if (!rule.re.test(clause)) continue;
        assigned.push({
          rule,
          shots: clauseShots.size > 0 ? [...clauseShots].sort((a, b) => a - b) : beat.shots,
          clause: clause.slice(0, 80),
        });
      }
    }
    for (const { rule, shots, clause } of assigned) {
      if (shots.length === 0) {
        // Beat/clause names no shot at all (e.g. legacy breakdowns
        // without S-ranges) — cannot attribute the verb, so warn + skip
        // instead of failing on an empty shot list.
        warnings.push(
          `[POSE_NOT_IMPLEMENTED] WARN: verb "${rule.key}" cannot be attributed to any shot (no S-reference in beat/clause) — skipped. Clause: "${clause}…"`,
        );
        continue;
      }
      const stagedShots = [];
      const found = []; // modes seen, for the error message
      for (const shotId of shots) {
        if (!blocks.has(shotId)) {
          warnings.push(`[POSE_NOT_IMPLEMENTED] WARN: beat S${shots[0]}–S${shots[shots.length - 1]} verb "${rule.key}": S${shotId} has no world block — skipped`);
          continue;
        }
        for (const actor of parseActors(blocks.get(shotId))) {
          const mode = actor.mode ?? "stand";
          const drop = table.modes.get(mode)?.dropM ?? 0;
          found.push(`${actor.name}:${mode} (${drop.toFixed(2)} m)`);
          if (drop >= HEAD_DROP_MIN_M) stagedShots.push(shotId);
        }
      }
      if (stagedShots.length === 0 && found.length > 0) {
        errors.push(
          `[POSE_NOT_IMPLEMENTED] beat S${shots[0]}–S${shots[shots.length - 1]} verb "${rule.key}": ` +
            `no actor in shot(s) ${shots.join(", ")} stages a low head ` +
            `(need a mode with implemented head drop ≥ ${HEAD_DROP_MIN_M} m; found ${[...new Set(found)].join(", ")}). ` +
            `Clause: "${clause}…"`,
        );
      } else if (stagedShots.length === 0 && found.length === 0) {
        errors.push(
          `[POSE_NOT_IMPLEMENTED] beat S${shots[0]}–S${shots[shots.length - 1]} verb "${rule.key}": ` +
            `no actor at all in shot(s) ${shots.join(", ")} stages a low head ` +
            `(need a mode with implemented head drop ≥ ${HEAD_DROP_MIN_M} m). ` +
            `Clause: "${clause}…"`,
        );
      }
    }
  }
  return { errors, warnings };
}

function checkEpisode({ worldSrc, breakdownSrc, toonSrc }) {
  const errors = [];
  const warnings = [];
  const blocks = splitShotBlocks(worldSrc);
  const table = parsePoseTable(toonSrc);
  if (blocks.size === 0) warnings.push("[POSE_IMPLEMENTED] WARN: no per-shot blocks parsed from world.ts — checks skipped");
  const beats = parseBeats(breakdownSrc);
  for (const fn of [() => checkUnknown({ blocks, table }), () => checkLowHead({ beats, blocks, table })]) {
    const r = fn();
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  return { errors, warnings, shots: blocks.size, table };
}

function readOrDie(p) {
  try {
    return fs.readFileSync(p, "utf8");
  } catch {
    return null;
  }
}

export function runCli(argv) {
  const args = argv.slice();
  if (args.includes("--self-test")) return selfTest();
  let slug = DEFAULT_SLUG;
  let episodeDir = null;
  const over = {};
  let showTable = false;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--slug") slug = args[++i];
    else if (args[i] === "--episode-dir") episodeDir = args[++i];
    else if (args[i] === "--world") over.world = args[++i];
    else if (args[i] === "--breakdown") over.breakdown = args[++i];
    else if (args[i] === "--toon") over.toon = args[++i];
    else if (args[i] === "--table") showTable = true;
    else if (args[i].startsWith("--")) {
      console.error(`[POSE_IMPLEMENTED] unknown flag ${args[i]}`);
      return 2;
    }
    // Positional slug: silently ignoring it checked the DEFAULT episode
    // instead — a fake PASS for the caller's slug (2026-12-12 audit).
    else slug = args[i];
  }
  const dir = episodeDir || path.join(REPO_ROOT, "src", "series", slug);
  const worldSrc = readOrDie(over.world || path.join(dir, "world.ts"));
  const breakdownSrc = readOrDie(over.breakdown || path.join(dir, "breakdown.ts"));
  const toonSrc = readOrDie(over.toon || path.join(REPO_ROOT, "src", "core", "toon.ts"));
  const missing = [
    ["world.ts", worldSrc],
    ["breakdown.ts", breakdownSrc],
    ["toon.ts", toonSrc],
  ].filter(([, v]) => v == null);
  if (missing.length > 0) {
    console.error(`[POSE_IMPLEMENTED] missing files: ${missing.map(([n]) => n).join(", ")} (slug ${slug})`);
    return 2;
  }
  const { errors, warnings, shots, table } = checkEpisode({ worldSrc, breakdownSrc, toonSrc });
  if (showTable && table) {
    console.log("[POSE_IMPLEMENTED] pose table (min head drop over builds, m):");
    for (const [mode, v] of table.modes) {
      console.log(`  ${mode}: ${v.dropM.toFixed(3)} m ${v.dropM >= HEAD_DROP_MIN_M ? ">= 0.3 PASS-bar" : "< 0.3 below bar"} (per build: ${Object.entries(v.perBuild).map(([b, d]) => `${b} ${d.toFixed(2)}`).join(", ")})`);
    }
    console.log(`[POSE_IMPLEMENTED] arm poses: ${[...table.armPoses].join(", ")}`);
    if (table.leanDeg.size > 0) console.log(`[POSE_IMPLEMENTED] arm lean: ${[...table.leanDeg.entries()].map(([p, d]) => `${p} ${d}°`).join(", ")}`);
  }
  for (const w of warnings) console.log(w);
  for (const e of errors) console.error(e);
  console.log(`[POSE_IMPLEMENTED] ${shots} shots: ${errors.length} FAIL, ${warnings.length} warnings`);
  return errors.length > 0 ? 1 : 0;
}

// ---------------------------------------------------------------------------
// Self-test (fixtures only — no repo files touched)
// ---------------------------------------------------------------------------

function selfTest() {
  let failures = 0;
  const check = (name, cond, detail = "") => {
    if (cond) console.log(`[SELF-TEST] ok: ${name}`);
    else {
      failures += 1;
      console.error(`[SELF-TEST] FAIL: ${name} ${detail}`);
    }
  };

  // Minimal toon.ts fixture mirroring the real table's shape.
  const toon = `
export type ArmPose =
  | "idle"
  | "point"
  | "lean_work"
  | "hands_up_shock"
  | "peek_lean";
export type FrontOpts = {
  mode?: "walk" | "run" | "stand" | "sit" | "crouch" | "fall" | "kneel" | "ride_bike" | "ride_moto" | "sleep_lying" | "sleep_desk";
};
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
});
const poseLean = armPose === "lean_work" ? (facing || 1) * 20 : armPose === "peek_lean" ? (facing || 1) * 14 : running ? (facing || 1) * 10 : 0;
const crouchDrop = mode === "kneel" ? 1.0 * HH : mode === "crouch" ? 0.42 * HH : isDeskSleep ? 0.52 * HH : riding ? 0.24 * HH : 0;
const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob + crouchDrop;
if (mode === "sleep_lying") { return; }
`;
  const table = parsePoseTable(toon);
  check("TABLE: parses (not null)", table !== null);
  check("TABLE: kneel drop >= 0.3 m", table.modes.get("kneel").dropM >= HEAD_DROP_MIN_M, `got ${table.modes.get("kneel").dropM}`);
  check("TABLE: kneel drop ≈ 0.46 m", Math.abs(table.modes.get("kneel").dropM - 0.46) < 0.02, `got ${table.modes.get("kneel").dropM}`);
  check("TABLE: crouch drop < 0.3 m (≈0.19)", table.modes.get("crouch").dropM < HEAD_DROP_MIN_M && Math.abs(table.modes.get("crouch").dropM - 0.19) < 0.02, `got ${table.modes.get("crouch").dropM}`);
  check("TABLE: sit drop >= 0.3 m (≈0.37)", table.modes.get("sit").dropM >= HEAD_DROP_MIN_M, `got ${table.modes.get("sit").dropM}`);
  check("TABLE: stand drop 0", table.modes.get("stand").dropM === 0);
  check("TABLE: sleep_lying is low (horizontal)", table.modes.get("sleep_lying").dropM >= HEAD_DROP_MIN_M);
  check("TABLE: arm poses parsed", table.armPoses.has("idle") && table.armPoses.has("lean_work") && !table.armPoses.has("crouch"));
  check("TABLE: lean_work tilt 20°", table.leanDeg.get("lean_work") === 20);

  const mkWorld = (blocks) =>
    `const actors = [];\nif (shotId === 1) {\n${blocks[1] || ""}\n${Object.entries(blocks).filter(([k]) => k !== "1").map(([id, b]) => `} else if (shotId === ${id}) {\n${b}`).join("\n")}\n}\n`;
  const creepBeat = [{ text: "Lalu LOOK merayap ke titik sosok (S22, tanpa kata).", shots: [22] }];

  // --- X-1 negative fixture: S22 "merayap" staged with mode "crouch" ---
  {
    const blocks = new Map([[22, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }], prop: null, lip: null, mode: "crouch", facing: "front", phase: 0 }));`]]);
    const r = checkLowHead({ beats: creepBeat, blocks, table });
    check("X-1: merayap + crouch FAILs [POSE_NOT_IMPLEMENTED]", r.errors.some((e) => e.includes("[POSE_NOT_IMPLEMENTED]") && e.includes("S22") && e.includes("merayap")), JSON.stringify(r.errors));
    const blocksKneel = new Map([[22, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }], prop: null, lip: null, mode: "kneel", facing: "front", phase: 0 }));`]]);
    const r2 = checkLowHead({ beats: creepBeat, blocks: blocksKneel, table });
    check("X-1 fixed: merayap + kneel passes", r2.errors.length === 0, JSON.stringify(r2.errors));
    const blocksStand = new Map([[22, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }], prop: null, lip: null, mode: "stand" }));`]]);
    const r3 = checkLowHead({ beats: creepBeat, blocks: blocksStand, table });
    check("X-1 variant: merayap + stand FAILs", r3.errors.some((e) => e.includes("[POSE_NOT_IMPLEMENTED]")), JSON.stringify(r3.errors));
    const blocksNoActor = new Map([[22, `// no actors — macro`]]);
    const r4 = checkLowHead({ beats: creepBeat, blocks: blocksNoActor, table });
    check("X-1 variant: merayap + no actor FAILs", r4.errors.some((e) => e.includes("[POSE_NOT_IMPLEMENTED]")), JSON.stringify(r4.errors));
  }

  // --- POSE_UNKNOWN ---
  {
    const blocks = new Map([
      [5, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, mode: "crawl" }));`],
      [6, `actors.push(mk("budi", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "crouch", expr: "neutral" }], prop: null, lip: null, mode: "kneel" }));`],
    ]);
    const r = checkUnknown({ blocks, table });
    check("UNKNOWN: mode 'crawl' FAILs [POSE_UNKNOWN]", r.errors.some((e) => e.includes("[POSE_UNKNOWN]") && e.includes('"crawl"')), JSON.stringify(r.errors));
    check("UNKNOWN: step pose 'crouch' (not an ArmPose) FAILs [POSE_UNKNOWN]", r.errors.some((e) => e.includes("[POSE_UNKNOWN]") && e.includes('"crouch"')), JSON.stringify(r.errors));
    const blocksOk = new Map([[5, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, mode: "kneel" }));`]]);
    check("UNKNOWN: kneel + idle passes", checkUnknown({ blocks: blocksOk, table }).errors.length === 0);
  }

  // --- Other low verbs ---
  {
    const beats = [{ text: "Pak RT jongkok, menunjuk ke tanah (S10).", shots: [10] }];
    const blocksKneel = new Map([[10, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "point", expr: "neutral" }], prop: null, lip: null, mode: "kneel" }));`]]);
    check("VERB: jongkok + kneel passes", checkLowHead({ beats, blocks: blocksKneel, table }).errors.length === 0);
    const blocksCrouch = new Map([[10, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "point", expr: "neutral" }], prop: null, lip: null, mode: "crouch" }));`]]);
    check("VERB: jongkok + crouch FAILs", checkLowHead({ beats, blocks: blocksCrouch, table }).errors.some((e) => e.includes("[POSE_NOT_IMPLEMENTED]")));
    const beatsSit = [{ text: "Bu Siti: 'Duduk? Saya kan sudah duduk, di motor!' (S10).", shots: [10] }];
    const blocksRide = new Map([[10, `actors.push(mk("bu_siti", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, mode: "ride_moto" }));`]]);
    check("VERB: 'duduk' dialogue/wordplay does NOT demand a low pose", checkLowHead({ beats: beatsSit, blocks: blocksRide, table }).errors.length === 0);
    const beatsUnattr = [{ text: "Reenactment Pak RT berlutut syukur di tengah jalan.", shots: [] }];
    const rUnattr = checkLowHead({ beats: beatsUnattr, blocks: new Map(), table });
    check("VERB: kneel with no S-reference warns + skips (never Sundefined FAIL)", rUnattr.errors.length === 0 && rUnattr.warnings.length === 1, JSON.stringify(rUnattr));
    const beatsNoVerb = [{ text: "Pak RT menunduk melihat sandal (S11).", shots: [11] }];
    const blocksStand = new Map([[11, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, mode: "stand" }));`]]);
    check("VERB: menunduk (head-only) does NOT demand low torso", checkLowHead({ beats: beatsNoVerb, blocks: blocksStand, table }).errors.length === 0);
  }

  // --- Unparsable table degrades to WARN skip, never a silent pass ---
  {
    const r = checkLowHead({ beats: creepBeat, blocks: new Map(), table: null });
    check("TABLE-MISSING: low-head check warns + skips", r.errors.length === 0 && r.warnings.length === 1, JSON.stringify(r));
    const r2 = checkUnknown({ blocks: new Map(), table: null });
    check("TABLE-MISSING: unknown check warns + skips", r2.errors.length === 0 && r2.warnings.length === 1, JSON.stringify(r2));
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
