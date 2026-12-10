#!/usr/bin/env node
/**
 * [SINGLE_SOURCE_POSITION] — position single-source-of-truth lint.
 *
 * Why this gate exists (forensic pattern #4 in the 2026-12-10 dry-verification
 * report: "satu sumber kebenaran dilanggar"): the same actor/position is
 * written in TWO places with DIFFERENT values, and the camera aims at one
 * while the actor stands at the other.
 *
 * Real cases it hunts (all caught from code, no render):
 *   1. Mbak Rini v2 @ commit 4e247bf — camera aimed at MBAK_RINI_POS
 *      [-3.2, -6.6] (story.ts:310) while world.ts staged her at the literal
 *      mk("mbak_rini", -2.8, -6.6) (S8/S9). 0.4 m off at ~2.3 m depth ≈ 10°:
 *      her head landed at NDC x +0.60 instead of -0.21. Stills S8/S9 red.
 *   2. Ep 5 original walk — breakdown.ts says the kids walk NORTH
 *      (ANAK_ROMBONGAN_START [1.0,-8.0] → END [1.0,-12.0]) while world.ts S4
 *      walks them SOUTH (locomotionPhase [sx,sz] → [sx,sz+4.0], i.e. -8→-4).
 *      The procession splits; the S4 camera follows the north path.
 *
 * What it checks (static only, no render):
 *   A. Literal-vs-constant: inside one shot block, an actor staged with
 *      numeric literals (mk("id", x, z, OUTFIT_...)) whose OWN `_POS`
 *      constant is referenced by that shot's `cameraFor` case in story.ts
 *      must sit ON the constant (tolerance 0.05 m). Otherwise FAIL
 *      `[SINGLE_SOURCE_POSITION]`.
 *      Scoping matters: the constant must be the camera's aim for THAT shot.
 *      Deliberate per-shot staging offsets (ep 5 S1: Pak RT 0.4 m west of
 *      PAK_RT_DOOR, camera looks at the doorway with a literal `look:` and
 *      never names the constant) are NOT flagged — the camera never claims
 *      the actor is at the constant. Staging via `CONST[0], CONST[2]` is
 *      consistent by construction and passes.
 *   B. Walk direction: every `*_START` / `*_END` constant pair in
 *      breakdown.ts is a declared walk direction. Every resolvable
 *      `locomotionPhase([ax,az],[bx,bz],...)` in world.ts whose start point
 *      matches a declared START (within 1.0 m) must walk the SAME direction
 *      on every significant axis (|delta| >= 0.5 m). Opposite sign = FAIL
 *      `[SINGLE_SOURCE_WALK_DIRECTION]`. Walks that cannot be resolved
 *      statically (computed `pos.x`, loop index `i`, ...) are SKIPPED and
 *      counted, never failed — this gate must not become a false-positive
 *      machine (that is exactly what the user forbids: "sistem bego").
 *
 * Usage:
 *   node scripts/qa_single_source.mjs <slug>                 # one episode
 *   node scripts/qa_single_source.mjs --episode-dir <dir>    # explicit dir
 *   node scripts/qa_single_source.mjs --self-test
 *
 * Exit code: 0 = no FAIL (warnings/skips allowed, reported), 1 = any FAIL,
 * 2 = cannot run (missing files).
 * Exported `checkSingleSource(episodeDir)` is what preflight would call.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SERIES_DIR = path.join(REPO_ROOT, "src", "series");

const TOL_M = 0.05; // literal-vs-constant tolerance (m)
const MATCH_M = 1.0; // walk-start vs declared START match radius (m)
const SIGNIFICANT_M = 0.5; // min |delta| for an axis to count as "walking that way" (m)

// ---------------------------------------------------------------- parsing ---

// export const NAME: [number, number, number] = [x, y, z];
// export const NAME: V3 = [x, y, z];
const CONST_RE =
  /export\s+const\s+([A-Z][A-Z0-9_]*)\s*:\s*(?:\[number,\s*number,\s*number\]|V3)\s*=\s*\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]/g;

function parseConstants(text) {
  const out = new Map(); // NAME -> { x, y, z }
  for (const m of text.matchAll(CONST_RE)) {
    out.set(m[1], { x: Number(m[2]), y: Number(m[3]), z: Number(m[4]) });
  }
  return out;
}

// Split story.ts cameraFor body into per-case chunks: { shotId, text }.
function parseCameraCases(storyText) {
  const fnIdx = storyText.indexOf("cameraFor");
  if (fnIdx < 0) return [];
  const body = storyText.slice(fnIdx);
  const cases = [];
  const re = /case\s+(\d+)\s*:/g;
  let m;
  const starts = [];
  while ((m = re.exec(body)) !== null) starts.push({ id: Number(m[1]), idx: m.index });
  for (let i = 0; i < starts.length; i++) {
    const end = i + 1 < starts.length ? starts[i + 1].idx : body.length;
    cases.push({ id: starts[i].id, text: body.slice(starts[i].idx, end) });
  }
  return cases;
}

// Split world.ts into per-shot chunks: { shotId, text }.
// Matches the top-level dispatch `if (shotId === N) {...} else if (shotId === N) {...}`.
function parseShotBlocks(worldText) {
  const re = /(?:if|else\s+if)\s*\(\s*shotId\s*===\s*(\d+)\s*\)/g;
  const starts = [];
  let m;
  while ((m = re.exec(worldText)) !== null) starts.push({ id: Number(m[1]), idx: m.index });
  const out = [];
  for (let i = 0; i < starts.length; i++) {
    const end = i + 1 < starts.length ? starts[i + 1].idx : worldText.length;
    out.push({ id: starts[i].id, text: worldText.slice(starts[i].idx, end) });
  }
  return out;
}

// ---- expression resolution (for locomotionPhase endpoints) ----
// Resolves: numeric literal | CONST[0] | CONST[2] | loop var bound from an
// array literal in the same block | EXPR +/- number. Returns number or null.
function resolveExpr(expr, constants, bindings) {
  const e = expr.trim();
  const num = Number(e);
  if (e !== "" && !Number.isNaN(num)) return num;
  const idx = e.match(/^([A-Z][A-Z0-9_]*)\[(0|2)\]$/);
  if (idx && constants.has(idx[1])) {
    const c = constants.get(idx[1]);
    return idx[2] === "0" ? c.x : c.z;
  }
  if (bindings && Object.prototype.hasOwnProperty.call(bindings, e)) return bindings[e];
  const arith = e.match(/^(.+?)\s*([+-])\s*(-?[\d.]+)$/);
  if (arith) {
    const base = resolveExpr(arith[1], constants, bindings);
    if (base === null) return null;
    return arith[2] === "+" ? base + Number(arith[3]) : base - Number(arith[3]);
  }
  return null;
}

// Find `for (const [a, b, ...] of ARRAY)` + `const ARRAY = [[...], ...]` in a
// block and bind loop vars from the FIRST row (the leader). Returns {} if the
// pattern is absent.
function loopBindings(blockText, fullText = "") {
  const out = {};
  const forRe = /for\s*\(\s*const\s*\[([^\]]+)\]\s*of\s+(\w+)\s*\)/g;
  let fm;
  while ((fm = forRe.exec(blockText)) !== null) {
    const vars = fm[1].split(",").map((v) => v.trim()).filter(Boolean);
    const arrName = fm[2];
    // Array may be declared inside the block (const kids = [...]) or at
    // module level (const KIDS = [...]) — search the block first, then the
    // whole file.
    const arrRe = new RegExp(`const\\s+${arrName}\\s*(?::[^=]+)?=\\s*\\[([\\s\\S]*?)\\];`);
    const am = blockText.match(arrRe) || (fullText ? fullText.match(arrRe) : null);
    if (!am) continue;
    const firstRow = am[1].match(/\[\s*([^\]]+)\]/);
    if (!firstRow) continue;
    const cells = firstRow[1].split(",").map((c) => c.trim());
    vars.forEach((v, i) => {
      if (i < cells.length) {
        const n = Number(cells[i]);
        if (!Number.isNaN(n)) out[v] = n;
      }
    });
  }
  return out;
}

// ----------------------------------------------------------------- checks ---

function checkSingleSource(episodeDir) {
  const errors = [];
  const warnings = [];
  const stats = { literalsChecked: 0, walksChecked: 0, walksSkipped: 0, mksSkipped: 0 };
  const storyPath = path.join(episodeDir, "story.ts");
  const breakdownPath = path.join(episodeDir, "breakdown.ts");
  const worldPath = path.join(episodeDir, "world.ts");
  for (const p of [storyPath, breakdownPath, worldPath]) {
    if (!fs.existsSync(p)) {
      return { ok: false, exitCode: 2, errors: [`[SINGLE_SOURCE_POSITION] missing file: ${p}`], warnings, stats };
    }
  }
  const storyText = fs.readFileSync(storyPath, "utf8");
  const breakdownText = fs.readFileSync(breakdownPath, "utf8");
  const worldText = fs.readFileSync(worldPath, "utf8");

  // Constants: story.ts wins on conflict (breakdown re-exports some).
  const constants = new Map([...parseConstants(breakdownText), ...parseConstants(storyText)]);

  // ---- Check A: literal vs constant, scoped by camera aim ----
  const aimByShot = new Map(); // shotId -> Set<CONST_NAME>
  for (const c of parseCameraCases(storyText)) {
    const aimed = new Set();
    for (const m of c.text.matchAll(/\b([A-Z][A-Z0-9_]*_POS)\b/g)) aimed.add(m[1]);
    aimByShot.set(c.id, aimed);
  }

  const actorMkRe = /mk\("([^"]+)",\s*([^,]+?),\s*([^,]+?),\s*OUTFIT_[A-Z0-9_]+/g;
  for (const block of parseShotBlocks(worldText)) {
    const aimed = aimByShot.get(block.id) ?? new Set();
    if (aimed.size === 0) continue;
    for (const m of block.text.matchAll(actorMkRe)) {
      const actorId = m[1];
      const constName = `${actorId.toUpperCase()}_POS`;
      const own = constants.get(constName);
      if (!own) continue;
      if (!aimed.has(constName)) continue; // camera does not aim at this actor's constant here
      // Resolve each axis: literal | CONST[0|2] | unresolvable.
      for (const [arg, axis, value] of [
        [m[2], "x", own.x],
        [m[3], "z", own.z],
      ]) {
        const lit = Number(arg.trim());
        if (!Number.isNaN(lit) && arg.trim() !== "") {
          stats.literalsChecked += 1;
          if (Math.abs(lit - value) > TOL_M) {
            errors.push(
              `[SINGLE_SOURCE_POSITION] shot ${block.id}: actor "${actorId}" staged at literal ${axis}=${lit} but the camera aims at ${constName} ${axis}=${value} (delta ${(lit - value).toFixed(2)} m) — camera and actor disagree on where "${actorId}" is (cf. Mbak Rini v2: literal -2.8 vs constant -3.2, head NDC -0.21 -> +0.60)`,
            );
          }
        } else {
          const ref = arg.trim().match(/^([A-Z][A-Z0-9_]*)\[(0|2)\]$/);
          if (ref) stats.literalsChecked += 1; // staged at a named constant: consistent by construction
          else stats.mksSkipped += 1; // computed position (pos.x / upos.x): not checkable statically
        }
      }
    }
  }

  // ---- Check B: walk direction (declared START/END vs locomotionPhase) ----
  const pairs = []; // { name, start: {x,z}, end: {x,z} }
  for (const [name, c] of constants) {
    const sm = name.match(/^(.*)_START$/);
    if (!sm) continue;
    const end = constants.get(`${sm[1]}_END`);
    if (end) pairs.push({ name: sm[1], start: { x: c.x, z: c.z }, end: { x: end.x, z: end.z } });
  }

  // Walk args may span lines and contain nested CONST[0]/[2] indexing, so
  // match one level of nested brackets (no plain [^\]]+ — it breaks on [0]).
  const walkRe =
    /locomotionPhase\(\s*\[((?:[^\[\]]|\[[^\]]*\])*)\]\s*,\s*\[((?:[^\[\]]|\[[^\]]*\])*)\]\s*,/gs;
  for (const block of parseShotBlocks(worldText)) {
    const bindings = loopBindings(block.text, worldText);
    for (const m of block.text.matchAll(walkRe)) {
      const a = m[1].split(",").map((s) => s.trim());
      const b = m[2].split(",").map((s) => s.trim());
      if (a.length < 2 || b.length < 2) {
        stats.walksSkipped += 1;
        continue;
      }
      const sx = resolveExpr(a[0], constants, bindings);
      const sz = resolveExpr(a[1], constants, bindings);
      const ex = resolveExpr(b[0], constants, bindings);
      const ez = resolveExpr(b[1], constants, bindings);
      if (sx === null || sz === null || ex === null || ez === null) {
        stats.walksSkipped += 1;
        continue;
      }
      const pair = pairs.find(
        (p) => Math.abs(p.start.x - sx) <= MATCH_M && Math.abs(p.start.z - sz) <= MATCH_M,
      );
      if (!pair) {
        stats.walksSkipped += 1; // continuation walk, no declared START to check against
        continue;
      }
      stats.walksChecked += 1;
      for (const [axis, pDelta, wDelta] of [
        ["x", pair.end.x - pair.start.x, ex - sx],
        ["z", pair.end.z - pair.start.z, ez - sz],
      ]) {
        if (Math.abs(pDelta) < SIGNIFICANT_M || Math.abs(wDelta) < SIGNIFICANT_M) continue;
        if (Math.sign(pDelta) !== Math.sign(wDelta)) {
          errors.push(
            `[SINGLE_SOURCE_WALK_DIRECTION] shot ${block.id}: walk "${pair.name}" starts at declared START (${sx}, ${sz}) but walks ${axis} ${wDelta > 0 ? "+" : ""}${wDelta.toFixed(1)} while breakdown declares ${pair.name}_START -> _END ${axis} ${pDelta > 0 ? "+" : ""}${pDelta.toFixed(1)} — opposite direction (cf. ep 5: breakdown anak -8 -> -12 utara, world S4 -8 -> -4 selatan, rombongan terbelah)`,
          );
        }
      }
    }
  }

  return { ok: errors.length === 0, exitCode: errors.length === 0 ? 0 : 1, errors, warnings, stats };
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();

  let episodeDir = null;
  const slugIdx = argv.indexOf("--slug");
  const dirIdx = argv.indexOf("--episode-dir");
  if (dirIdx >= 0) episodeDir = path.resolve(argv[dirIdx + 1]);
  else if (slugIdx >= 0) episodeDir = path.join(DEFAULT_SERIES_DIR, argv[slugIdx + 1]);
  else if (argv.length > 0 && !argv[0].startsWith("--")) episodeDir = path.join(DEFAULT_SERIES_DIR, argv[0]);
  if (!episodeDir) {
    console.error("usage: node scripts/qa_single_source.mjs <slug> | --episode-dir <dir> | --self-test");
    return 2;
  }

  const r = checkSingleSource(episodeDir);
  for (const e of r.errors) console.error(e);
  for (const w of r.warnings) console.error(w);
  if (r.exitCode === 2) return 2;
  if (r.errors.length === 0) {
    console.log(
      `[SINGLE_SOURCE_POSITION] PASS: ${path.basename(episodeDir)} — ${r.stats.literalsChecked} literal/constant placements checked, ${r.stats.walksChecked} walks checked against declared START/END, ${r.stats.walksSkipped} walks skipped (unresolvable statically), ${r.stats.mksSkipped} computed placements skipped`,
    );
    return 0;
  }
  console.error(`[SINGLE_SOURCE_POSITION] FAIL: ${r.errors.length} error(s) in ${path.basename(episodeDir)}`);
  return 1;
}

// ---- self-test ----
function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-single-source-"));
  let failures = 0;
  const check = (name, cond, detail = "") => {
    console.log(`[SELF-TEST] ${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` — ${detail}`}`);
    if (!cond) failures += 1;
  };
  const writeEp = (name, story, breakdown, world) => {
    const dir = path.join(tmp, name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "story.ts"), story);
    fs.writeFileSync(path.join(dir, "breakdown.ts"), breakdown);
    fs.writeFileSync(path.join(dir, "world.ts"), world);
    return dir;
  };
  // Minimal story/world shapes exercising the real patterns.
  const storyWith = (riniPos, case8) => `export const MBAK_RINI_POS: [number, number, number] = ${riniPos};
export function cameraFor(shotId: number, f: number): any {
  switch (shotId) {
    case 8:
${case8}
    default:
      return null;
  }
}
`;
  const breakdownWith = (start, end) => `export const ANAK_ROMBONGAN_START: V3 = ${start};
export const ANAK_ROMBONGAN_END: V3 = ${end};
`;
  const worldWith = (mkLine, walkLine) => `if (shotId === 8) {
  actors.push(${mkLine});
}
if (shotId === 4) {
  const kids = [["budi", OUTFIT_BUDI, 1.0, -8.0, 0]];
  for (const [kidId, outfit, sx, sz, off] of kids) {
    const pos = ${walkLine};
    actors.push(mk(kidId, pos.x, pos.z, outfit, {}));
  }
}
`;
  const aimRini = `      return speakerCloseShot({ speakerBase: MBAK_RINI_POS, dist: 2.8, fov: 44 });`;
  const noAim = `      return fullCam({ pos: [0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 });`;

  try {
    // 1. Rini pattern (v2 @ 4e247bf): literal -2.8 vs constant -3.2, camera aims at the constant -> FAIL.
    let dir = writeEp(
      "rini-broken",
      storyWith("[-3.2, 0, -6.6]", aimRini),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      worldWith('mk("mbak_rini", -2.8, -6.6, OUTFIT_MBAK_RINI, {})', "locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85)"),
    );
    let r = checkSingleSource(dir);
    check(
      "Rini literal -2.8 vs constant -3.2 fails [SINGLE_SOURCE_POSITION]",
      r.errors.some((e) => e.includes("[SINGLE_SOURCE_POSITION]") && e.includes("mbak_rini")),
      JSON.stringify(r.errors),
    );

    // 2. Same, but staged via the constant -> PASS.
    dir = writeEp(
      "rini-fixed",
      storyWith("[-3.2, 0, -6.6]", aimRini),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      worldWith('mk("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {})', "locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85)"),
    );
    r = checkSingleSource(dir);
    check("Rini staged via MBAK_RINI_POS passes", r.errors.length === 0, JSON.stringify(r.errors));

    // 3. Literal that EQUALS the constant -> PASS.
    dir = writeEp(
      "rini-literal-equal",
      storyWith("[-3.2, 0, -6.6]", aimRini),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      worldWith('mk("mbak_rini", -3.2, -6.6, OUTFIT_MBAK_RINI, {})', "locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85)"),
    );
    r = checkSingleSource(dir);
    check("Rini literal equal to constant passes", r.errors.length === 0, JSON.stringify(r.errors));

    // 4. Walk opposite (ep 5): declared -8 -> -12, world -8 -> -4 -> FAIL.
    dir = writeEp(
      "walk-opposite",
      storyWith("[-3.2, 0, -6.6]", noAim),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      worldWith('mk("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {})', "locomotionPhase([sx, sz], [sx, sz + 4.0], walkU, 0.85)"),
    );
    r = checkSingleSource(dir);
    check(
      "walk opposite direction fails [SINGLE_SOURCE_WALK_DIRECTION]",
      r.errors.some((e) => e.includes("[SINGLE_SOURCE_WALK_DIRECTION]")) && r.stats.walksChecked >= 1,
      JSON.stringify({ errors: r.errors, stats: r.stats }),
    );

    // 5. Walk same direction -> PASS.
    dir = writeEp(
      "walk-same",
      storyWith("[-3.2, 0, -6.6]", noAim),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      worldWith('mk("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {})', "locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85)"),
    );
    r = checkSingleSource(dir);
    check(
      "walk same direction passes",
      r.errors.length === 0 && r.stats.walksChecked >= 1,
      JSON.stringify({ errors: r.errors, stats: r.stats }),
    );

    // 6. No-aim scoping (ep 5 S1 pattern): literal differs, camera never names the constant -> PASS, no false positive.
    dir = writeEp(
      "no-aim",
      storyWith("[-2.5, 0, -6.0]", noAim),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      worldWith('mk("pak_rt", -2.9, -6.0, OUTFIT_PAK_RT, {})', "locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85)"),
    );
    // story constant is PAK_RT_DOOR, not BUDI_POS: rewrite story constant for this case
    fs.writeFileSync(
      path.join(dir, "story.ts"),
      `export const PAK_RT_DOOR: [number, number, number] = [-2.5, 0, -6.0];
export function cameraFor(shotId: number, f: number): any {
  switch (shotId) {
    case 8:
${noAim}
    default:
      return null;
  }
}
`,
    );
    r = checkSingleSource(dir);
    check(
      "deliberate offset where camera never names the constant passes (no FP)",
      r.errors.length === 0,
      JSON.stringify(r.errors),
    );

    // 7. Unresolvable walk (computed pos.x) -> skipped, not failed.
    dir = writeEp(
      "walk-unresolvable",
      storyWith("[-3.2, 0, -6.6]", noAim),
      breakdownWith("[1.0, 0, -8.0]", "[1.0, 0, -12.0]"),
      `if (shotId === 4) {
  const pos = locomotionPhase([sx, sz], [sx, sz + 4.0], walkU, 0.85);
  actors.push(mk("budi", pos.x, pos.z, OUTFIT_BUDI, {}));
}
`,
    );
    r = checkSingleSource(dir);
    check(
      "unresolvable walk is skipped, not failed",
      r.errors.length === 0 && r.stats.walksSkipped >= 1,
      JSON.stringify({ errors: r.errors, stats: r.stats }),
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all 7 cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
