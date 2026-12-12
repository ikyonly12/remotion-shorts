#!/usr/bin/env node
/**
 * Rule B Transition QA gate (user 2026-12-03 22:44 WIB; lesson L040).
 * Flags a JUMP CUT on a location/subject change: two consecutive shots whose
 * `scene` (or, when both declare it, `subject`) differs, but whose incoming
 * cut is a hard cut — no `transition: "dissolve"`, no legacy `xfade > 0`.
 * Rule B: location/subject change = cross-dissolve; same subject with only a
 * shot-size and/or angle change = hard cut + camera movement (allowed).
 *
 * The check runs the REAL `src/core/camera.ts` logic (`validateShotTransitions`
 * / `resolveShotTransitions` / `layersAt`, loaded via the same TS-transpile
 * trick as `qa_contract.mjs`), never a copy of it. The `story.ts` SHOTS table
 * is parsed statically (literal arrays, `smoothDissolveShots([...])`, and the
 * `TIMINGS` record style are all handled); episodes whose cameras live
 * elsewhere still get the shot-table audit.
 *
 * CALIBRATION / LEGACY (no hardcoded episode list — a slug allowlist would be
 * a private-release leak, cf. `qa_contract.mjs` §7f and L036): an episode
 * that declares NO transition anywhere (`transition:` in `story.ts`, or
 * `transitionRule` / `resolveShotTransitions` in its composition file) was
 * built under the old hard-cut rule, so its jump cuts are reported as
 * `[TRANSITION LEGACY]` warnings and the gate EXITS 0. An episode that DOES
 * declare transitions has opted into Rule B, so a jump cut is a hard FAIL
 * (exit 1). Flags: `--strict` fails legacy episodes too; `--grandfathered`
 * downgrades everything to warnings (explicit legacy runs).
 * `--self-test` runs the resolver + `layersAt` against the real `camera.ts`
 * on a synthetic 3-shot timeline (dissolve blends mid-cut, hard cut switches
 * in one frame, legacy `xfade` is preserved) — the no-render functional proof.
 * Stage 5 (S10c/S10d): the self-test also proves the TRUE cross-dissolve
 * (outgoing fades OUT, not stuck at alpha 1 — the G5 "hantu" root cause),
 * the 15f (0.5s) dissolve cap (`[TRANSITION_GHOSTING]`), and the time
 * lock (`validateTimeContinuity`: light may only move forward in story
 * time unless the incoming shot declares `timeJump: true`).
 *
 * Usage:
 *   node scripts/qa_transitions.mjs <story.ts path> [--strict] [--grandfathered]
 *   node scripts/qa_transitions.mjs --all [--strict] [--grandfathered]
 *   node scripts/qa_transitions.mjs --self-test
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadTs } from "./lib/load_ts.mjs";

function loadTsModule(relPath) {
  return loadTs(relPath, { jsx: "react" });
}

// ---------- static SHOTS parsing ----------

/** Bracket/brace-matched slice starting at the first opener at/after `from`. */
function matchedSlice(txt, from, open, close) {
  const start = txt.indexOf(open, from);
  if (start === -1) return null;
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = start; i < txt.length; i++) {
    const ch = txt[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return txt.slice(start, i + 1);
    }
  }
  return null;
}

/** Top-level `{...}` object literals inside a `[...]` array slice. */
function topLevelObjects(arraySlice) {
  const objs = [];
  let i = 0;
  while (i < arraySlice.length) {
    const start = arraySlice.indexOf("{", i);
    if (start === -1) break;
    const obj = matchedSlice(arraySlice, start, "{", "}");
    if (!obj) break;
    objs.push(obj);
    i = start + obj.length;
  }
  return objs;
}

const strField = (body, key) => {
  const m = body.match(new RegExp(`${key}:\\s*"([^"]+)"`)) || body.match(new RegExp(`${key}:\\s*'([^']+)'`));
  return m ? m[1] : undefined;
};
const numField = (body, key) => {
  const m = body.match(new RegExp(`${key}:\\s*(\\d+)`));
  return m ? Number(m[1]) : undefined;
};

function parseShots(txt) {
  // Style 1: literal array — `SHOTS ... = [...]` or `smoothDissolveShots([...])`.
  // (Search from AFTER the `=` — the `ShotSpec[]` type annotation itself
  // contains a `[` that must not be mistaken for the array literal.)
  const decl = txt.search(/SHOTS[^=]*=/);
  if (decl !== -1) {
    const arr = matchedSlice(txt, txt.indexOf("=", decl), "[", "]");
    if (arr) {
      const shots = topLevelObjects(arr)
        .map((body) => ({
          id: numField(body, "id"),
          scene: strField(body, "scene"),
          subject: strField(body, "subject"),
          size: strField(body, "size"),
          insert: /insert:\s*true/.test(body) ? true : undefined,
          light: strField(body, "light"),
          timeJump: /timeJump:\s*true/.test(body) ? true : undefined,
          transition: strField(body, "transition"),
          dissolveFrames: numField(body, "dissolveFrames"),
          xfade: numField(body, "xfade"),
        }))
        .filter((s) => s.id !== undefined);
      if (shots.length > 0) return shots.sort((a, b) => a.id - b.id);
    }
  }
  // Style 2: TIMINGS record — `TIMINGS: Record<number, ShotTiming> = { N: { a, b, xfade? }, ... }`
  // (no `scene`/`subject` labels exist in this style, so only xfade is auditable).
  const timingsDecl = txt.search(/TIMINGS[^=]*=/);
  if (timingsDecl !== -1) {
    const rec = matchedSlice(txt, txt.indexOf("=", timingsDecl), "{", "}");
    if (rec) {
      const shots = [...rec.matchAll(/(\d+):\s*\{([^}]*)\}/g)].map((m) => ({
        id: Number(m[1]),
        xfade: numField(m[2], "xfade"),
      }));
      if (shots.length > 0) return shots.sort((a, b) => a.id - b.id);
    }
  }
  return [];
}

/** True when the episode opted into Rule B (declares transitions anywhere). */
function detectOptIn(storyPath, txt) {
  if (/transition:\s*"(dissolve|cut)"/.test(txt)) return "story.ts declares `transition:`";
  const dir = path.dirname(path.resolve(storyPath));
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".tsx")) continue;
    const t = fs.readFileSync(path.join(dir, f), "utf8");
    if (t.includes("transitionRule") || t.includes("resolveShotTransitions")) {
      return `${f} uses transitionRule/resolveShotTransitions`;
    }
  }
  return null;
}

// ---------- self-test (real camera.ts, no render) ----------

function selfTest(cam) {
  console.log("[TRANSITIONS SELF-TEST] Exercising real src/core/camera.ts …");
  const shots = [
    { id: 1, a: 0, b: 40, light: "golden", scene: "loc_a", subject: "gang" },
    { id: 2, a: 40, b: 80, light: "night", scene: "loc_b", subject: "warung", transition: "dissolve" },
    { id: 3, a: 80, b: 120, light: "night", scene: "loc_b", subject: "warung", transition: "cut" },
  ];
  const resolved = cam.resolveShotTransitions(shots);
  assert.equal(resolved[1].xfade, 12, "declared dissolve resolves to the 12f default");
  assert.equal(resolved[2].xfade, 0, "declared cut resolves to xfade 0");
  // Mid-dissolve (f40, window f34–45): BOTH layers present, incoming half-blended.
  const mid = cam.layersAt(resolved, 40);
  assert.equal(mid.length, 2, `expected 2 layers mid-dissolve, got ${JSON.stringify(mid)}`);
  assert.ok(mid[1].alpha > 0.2 && mid[1].alpha < 0.8, `incoming alpha mid-dissolve should be ~0.5, got ${mid[1].alpha}`);
  // Stage 5 (S10c, G5 root fix): a TRUE cross-dissolve — the outgoing
  // layer fades OUT as the incoming fades in (old code kept it at alpha 1,
  // a fade-in over a static frame = the "ghost face"). Mid-dissolve the
  // two alphas must sum to ~1.0, not ~1.5.
  assert.ok(mid[0].alpha > 0.2 && mid[0].alpha < 0.8, `outgoing alpha mid-dissolve should be ~0.5, got ${mid[0].alpha}`);
  assert.ok(Math.abs(mid[0].alpha + mid[1].alpha - 1) < 0.05, `cross-dissolve alphas must sum to 1.0, got ${mid[0].alpha + mid[1].alpha}`);
  // Pure frames on either side: exactly one layer.
  assert.equal(cam.layersAt(resolved, 33).length, 1, "f33 (before window) must be a single layer");
  assert.equal(cam.layersAt(resolved, 46).length, 1, "f46 (after window) must be a single layer");
  // Same-subject cut boundary (f79 -> f80): instant switch, never two layers.
  assert.equal(cam.layersAt(resolved, 79).length, 1, "f79 must be a single layer");
  assert.equal(cam.layersAt(resolved, 80).length, 1, "f80 must be a single layer");
  assert.notEqual(cam.layersAt(resolved, 79)[0].id, cam.layersAt(resolved, 80)[0].id, "cut boundary must switch shot id in one frame");
  // Legacy: explicit xfade survives resolution untouched; undeclared boundaries derive.
  const legacy = cam.resolveShotTransitions([
    { id: 1, a: 0, b: 50, light: "golden", scene: "loc_a" },
    { id: 2, a: 50, b: 100, light: "golden", scene: "loc_b", xfade: 8 },
    { id: 3, a: 100, b: 150, light: "golden", scene: "loc_b" },
  ]);
  assert.equal(legacy[1].xfade, 8, "legacy explicit xfade=8 must be preserved verbatim");
  assert.equal(legacy[2].xfade, 0, "undeclared same-scene boundary must derive a hard cut");
  const derived = cam.resolveShotTransitions([
    { id: 1, a: 0, b: 50, light: "golden", scene: "loc_a" },
    { id: 2, a: 50, b: 100, light: "golden", scene: "loc_b" },
  ]);
  assert.equal(derived[1].xfade, 12, "undeclared location change must derive a 12f dissolve");
  // Validator: flags the jump cut, passes the declared dissolve + same-subject cut.
  const bad = cam.validateShotTransitions([
    { id: 1, a: 0, b: 40, light: "golden", scene: "loc_a" },
    { id: 2, a: 40, b: 80, light: "golden", scene: "loc_b" },
  ]);
  assert.equal(bad.violations.length, 1, "undeclared location change with no dissolve must violate");
  assert.ok(bad.violations[0].includes("[TRANSITION_JUMP_CUT]"), "violation must carry the [TRANSITION_JUMP_CUT] tag");
  // Insert exception: macro detail same scene hard-cuts in/out even when
  // the subject label changes (edit_list demands hard cut both sides);
  // insert across a scene change still dissolves.
  const insertCut = cam.validateShotTransitions([
    { id: 1, a: 0, b: 40, light: "night", scene: "kamar", subject: "emak", size: "macro", insert: true },
    { id: 2, a: 40, b: 80, light: "night", scene: "kamar", subject: "laras", transition: "cut" },
  ]);
  assert.equal(insertCut.violations.length, 0, `insert exit hard cut same scene must pass, got ${insertCut.violations}`);
  const insertScene = cam.validateShotTransitions([
    { id: 1, a: 0, b: 40, light: "night", scene: "kamar", subject: "emak", size: "macro", insert: true },
    { id: 2, a: 40, b: 80, light: "night", scene: "teras", subject: "laras", transition: "cut" },
  ]);
  assert.ok(insertScene.violations.some((v) => v.includes("[TRANSITION_JUMP_CUT]")), "insert across scene change hard cut must still violate");
  const good = cam.validateShotTransitions(shots);
  assert.equal(good.violations.length, 0, `declared dissolve + same-subject cut must pass, got ${good.violations}`);
  // Stage 5 (S10c): a dissolve over the 15f (0.5s) cap is a hard ghosting violation.
  const tooLong = cam.validateShotTransitions([
    { id: 1, a: 0, b: 40, light: "golden", scene: "loc_a" },
    { id: 2, a: 40, b: 80, light: "golden", scene: "loc_b", transition: "dissolve", dissolveFrames: 30 },
  ]);
  assert.ok(tooLong.violations.some((v) => v.includes("[TRANSITION_GHOSTING]")), `30f dissolve must violate [TRANSITION_GHOSTING], got: ${tooLong.violations.join(" | ")}`);
  const legacyLong = cam.validateShotTransitions([
    { id: 1, a: 0, b: 40, light: "golden", scene: "loc_a" },
    { id: 2, a: 40, b: 80, light: "golden", scene: "loc_b", xfade: 24 },
  ]);
  assert.ok(legacyLong.violations.some((v) => v.includes("[TRANSITION_GHOSTING]")), `legacy xfade=24 must violate [TRANSITION_GHOSTING], got: ${legacyLong.violations.join(" | ")}`);
  // Stage 5 (S10d): the time lock — light steps backwards without a marker.
  const timeBad = cam.validateTimeContinuity([
    { id: 1, a: 0, b: 40, light: "night", scene: "loc_a" },
    { id: 2, a: 40, b: 80, light: "golden", scene: "loc_b" },
  ]);
  assert.ok(timeBad.violations.some((v) => v.includes("[TIME_JUMP_UNMARKED]")), `night -> golden without timeJump must violate [TIME_JUMP_UNMARKED], got: ${timeBad.violations.join(" | ")}`);
  const timeMarked = cam.validateTimeContinuity([
    { id: 1, a: 0, b: 40, light: "night", scene: "loc_a" },
    { id: 2, a: 40, b: 80, light: "golden", scene: "loc_b", timeJump: true },
  ]);
  assert.equal(timeMarked.violations.length, 0, `night -> golden WITH timeJump must pass, got: ${timeMarked.violations.join(" | ")}`);
  const timeForward = cam.validateTimeContinuity([
    { id: 1, a: 0, b: 40, light: "golden", scene: "loc_a" },
    { id: 2, a: 40, b: 80, light: "night", scene: "loc_b" },
  ]);
  assert.equal(timeForward.violations.length, 0, `golden -> night (forward) must pass, got: ${timeForward.violations.join(" | ")}`);
  const timeCutaway = cam.validateTimeContinuity([
    { id: 1, a: 0, b: 40, light: "night", scene: "cutaway_gosip" },
    { id: 2, a: 40, b: 80, light: "golden", scene: "loc_b" },
  ]);
  assert.equal(timeCutaway.violations.length, 0, `cutaway scenes are exempt from the time lock, got: ${timeCutaway.violations.join(" | ")}`);
  console.log("[TRANSITIONS SELF-TEST PASS] dissolve blends mid-cut (2 layers, alpha ~0.5), cut switches in 1 frame, legacy xfade preserved, derivation + validator correct.");
}

// ---------- per-episode audit ----------

function auditEpisode(cam, storyPath, { strict, grandfathered }) {
  const txt = fs.readFileSync(path.resolve(storyPath), "utf8");
  const slug = path.basename(path.dirname(path.resolve(storyPath)));
  const shots = parseShots(txt);
  if (shots.length === 0) {
    console.warn(`[TRANSITIONS WARN] ${slug}: no parseable SHOTS table in ${storyPath} — shot-table audit skipped (cameras may be built programmatically).`);
    return { failures: 0, warnings: 1 };
  }
  const optIn = detectOptIn(storyPath, txt);
  const { violations, warnings } = cam.validateShotTransitions(shots);
  // Stage 5 (S10d): the time lock runs on the same shot table — a light
  // that steps backwards without a `timeJump` marker is a hard violation
  // for opted-in episodes, a legacy warning otherwise (same rule as jump
  // cuts above). Cutaway scenes and atemporal lights are exempt inside
  // `validateTimeContinuity`.
  const time = cam.validateTimeContinuity ? cam.validateTimeContinuity(shots) : { violations: [], warnings: [] };
  const allViolations = [...violations, ...time.violations];
  const allWarnings = [...warnings, ...time.warnings];
  const changes = shots.slice(1).filter((s, i) => cam.isLocationOrSubjectChange(shots[i], s)).length;
  const labelled = shots.filter((s) => s.scene !== undefined).length;
  console.log(
    `[TRANSITIONS QA] ${slug}: ${shots.length} shots, ${changes} location/subject change(s), ` +
      `${labelled}/${shots.length} shots carry a scene label, opted-in=${optIn ? "yes (" + optIn + ")" : "no (pre-Rule-B legacy)"}, ` +
      `violations=${allViolations.length} warnings=${allWarnings.length}`,
  );
  if (labelled === 0) {
    console.warn(`[TRANSITIONS WARN] ${slug}: no shot declares \`scene:\` — location changes are invisible to this gate. New episodes MUST label every shot's scene (and subject where one dominates).`);
  }
  for (const w of allWarnings) console.warn(`[TRANSITIONS WARN] ${slug}: ${w}`);
  if (allViolations.length === 0) return { failures: 0, warnings: allWarnings.length };
  const hardFail = strict || (optIn !== null && !grandfathered);
  for (const v of allViolations) {
    if (hardFail) console.error(`[TRANSITIONS FAIL] ${slug}: ${v}`);
    else console.warn(`[TRANSITION LEGACY] ${slug}: ${v} — built under the pre-Rule-B hard-cut rule: WARN only, not a failure. (Pass --strict to fail legacy episodes too.)`);
  }
  return { failures: hardFail ? allViolations.length : 0, warnings: allWarnings.length + (hardFail ? 0 : allViolations.length) };
}

// ---------- CLI ----------

export function runCli(args = process.argv.slice(2)) {
  const strict = args.includes("--strict");
  const grandfathered = args.includes("--grandfathered");
  const cam = loadTsModule("src/core/camera.ts");

  if (args.includes("--self-test")) {
    selfTest(cam);
    return 0;
  }

  let targets = args.filter((a) => !a.startsWith("--"));
  if (args.includes("--all") || targets.length === 0) {
    targets = fs
      .readdirSync("src/series", { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => path.join("src/series", e.name, "story.ts"))
      .filter((p) => fs.existsSync(p))
      .sort();
    if (targets.length === 0) {
      console.error("Usage: node scripts/qa_transitions.mjs <story.ts path> [--strict] [--grandfathered] | --all | --self-test");
      return 2;
    }
    console.log(`[TRANSITIONS QA] Scanning ${targets.length} episode story tables (--all)${strict ? " --strict" : ""}${grandfathered ? " --grandfathered" : ""}`);
  }

  let failures = 0;
  let warnings = 0;
  for (const t of targets) {
    if (!fs.existsSync(t)) {
      console.error(`[TRANSITIONS QA] story file not found: ${t}`);
      return 2;
    }
    const r = auditEpisode(cam, t, { strict, grandfathered });
    failures += r.failures;
    warnings += r.warnings;
  }

  console.log(`[TRANSITIONS QA DONE] failures=${failures} warnings=${warnings}`);
  if (failures > 0) {
    console.error("[TRANSITIONS QA FAIL] Location/subject change(s) cut in hard — declare transition: \"dissolve\" (or a legacy xfade > 0) on the incoming shot.");
    return 1;
  }
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_transitions.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
