#!/usr/bin/env node
/**
 * [PROP_GATED] — every hero prop must have a declared per-shot visibility window.
 *
 * Why this gate exists: in the remake v2 world build the sparkler group
 * (stick + emissive tip + starburst planes, `buildKembangApi()`) was added to
 * `wStreet` with NO per-shot gating — only its PointLight was gated
 * (`sparkLight.intensity = 0` outside S34–S35). The unlit burst planes read
 * as a glowing white plus/cross in the middle of 8+ frames (S3/S12/S14/S22/
 * S25/S36/S37/S38, including the final frame). Preflight passed 28/28 GREEN:
 * the existing toggle parser (`qa_prop_readability.mjs` `parseVisibilityToggles`)
 * only understands `shotId >=|<=|===|!== n` and two `&&` forms, and — the
 * actual hole — any expression it cannot parse is treated as ALWAYS VISIBLE
 * (fail-open). The fix round gated the group (`sparkler.visible =
 * shotId === 34 || shotId === 35`), an expression form the old parser ALSO
 * cannot parse (`||` of `===`). This gate closes both holes: it parses the
 * full `||`/`&&` predicate grammar, and an unparsable expression is a FAIL,
 * never a silent pass.
 *
 * What it checks (static only, no render):
 *   For every hero prop declared in `breakdown.ts` heroProps:
 *   1. It must have a visibility window — either a `shots:` declaration in
 *      `breakdown.ts` (see schema below) or a runtime `.visible` assignment
 *      in `world.ts` update(). Neither → FAIL `[PROP_GATED]`.
 *      (The starburst case: added to wStreet, no window at all.)
 *   2. A runtime `.visible` expression that cannot be parsed → FAIL
 *      `[PROP_GATED_UNPARSABLE]` (fail-closed — the old gate's hole).
 *   3. A declared `shots:` window must EQUAL the runtime visible-shot set
 *      (evaluated over 1..N, N = SHOTS count): leaked shots or missing shots
 *      → FAIL `[PROP_VISIBLE_WRONG_SHOT]` (both lists printed).
 *   4. A runtime window with no declaration yet → PASS + WARN
 *      `[PROP_WINDOW_UNDECLARED]` (works today, must be declared as data —
 *      the P2 migration direction; the declaration is the single source of
 *      truth, `world.ts` keeps the runtime assignment the renderer reads).
 *   5. A declared window with no runtime gating → FAIL `[PROP_GATED]`
 *      (a declaration nobody enforces is a lie).
 *   Ambient props (`ambientProps`, role "ambient") without a window get WARN
 *   `[PROP_AMBIENT_UNGATED]` only — ambient is supposed to be always
 *   visible. A hero prop whose group var cannot be found in `world.ts`
 *   (e.g. placed in a loop with no `.name`) gets WARN `[PROP_GATING_UNKNOWN]`
 *   — the gate cannot verify it, and says so instead of passing silently.
 *
 * ─── The `shots:` schema (declarative window, single source of truth) ───
 * In `breakdown.ts` heroProps entries, optional field:
 *     shots?: number[] | "always" | ">=N" | "<=N" | "N..M"
 *     [11, 25, 37, 38]  — visible exactly in those shots
 *     "always"          — visible whenever its scene/location is active
 *                         (scene-level set pieces: musala, pintu, pagar…);
 *                         `world.ts` gates it by scene flag only (isStreet…)
 *     ">=28" / "<=2"    — visible from / until shot N (inclusive)
 *     "28..35"          — inclusive range
 * `world.ts` update() keeps the runtime assignment (the renderer reads it);
 * `breakdown.ts` carries the declaration; this gate proves they agree.
 * Two different concepts — do not confuse them:
 *   - `shots:` = PHYSICAL visibility window (when the prop EXISTS on screen).
 *   - "Shots where the prop must be READ" already lives in
 *     `STORY_BEATS[].requiredInFrameProps` (the NDC gate's job, P1).
 *   Example of the difference: `sandal_kecil_biru` is a PARKED set piece —
 *   it sits on the ground in every street shot, so its physical window is
 *   `"always"`; its relevance shots [11, 25, 37, 38] (macro, banding, freeze)
 *   are already in `requiredInFrameProps`. Declaring [11,25,37,38] as its
 *   physical window would be WRONG (the sandals would pop in/out of wide
 *   shots). The [11,25,37,38] numbers are used in the self-test only as a
 *   synthetic window-equality demonstration.
 *
 * ─── Migration plan: the 14 street hero props of rombongan-gelap-subuh-v2 ───
 * Derived from SHOTS `subject:` + breakdown comments + requiredInFrameProps.
 * ("always" = set piece, scene-gated; confidence high unless flagged.)
 *   1. musala                  — "always" (scene jalan_gelap)
 *   2. pintu_rumah_pak_rt      — "always" (scene jalan_gelap)
 *   3. bungkus_kurma           — [1, 2] (already gated: `shotId <= 2`)
 *   4. sandal_kecil_biru       — "always" (parked set piece; relevance
 *                                [11, 25, 37, 38] in requiredInFrameProps;
 *                                ALSO needs a named group var in world.ts —
 *                                today it is placed in a loop with no `.name`,
 *                                so this gate can only WARN [PROP_GATING_UNKNOWN])
 *   5. sandal_besar_aus        — "always" (parked at the row's end; relevance
 *                                [23, 24] in requiredInFrameProps)
 *   6. kembang_api_kecil       — [34, 35] (already gated post-fix-round)
 *   7. pagar_bambu             — "always" (set piece; relevance [16,17,26,27])
 *   8. lampu_gantung_mushola   — "always" (attached to musala; MEDIUM
 *                                confidence — confirm it never needs hiding)
 *   9. tasbih_tua              — [15, 30] (plant + remind; NOTE: breakdown
 *                                comments ALSO say "S13/S24" in two places —
 *                                story owner must confirm 15/30 vs 13/24
 *                                before migrating; tasbih has no `.visible`
 *                                today, it is occlusion-governed via the bay)
 *  10. kotak_loteng            — [15, 30] (same window as tasbih; inside the
 *                                loteng, `loteng.visible = false` — the window
 *                                applies to the bay presentation, confirm with
 *                                the story owner)
 *  11. jemuran_sarung_panjang  — "always" (set piece; relevance [30, 31])
 *  12. rak_sandal_santri       — "always" (MEDIUM confidence — no explicit
 *                                shots in the breakdown comment)
 *  13. sajadah_gulung          — "always" (MEDIUM confidence — same)
 *  14. tangga_cuci_kali        — "always" (MEDIUM confidence — same)
 * Cutaway setting (separate location): papan_subuh [32, 33]; diorama_musala
 * and diorama_menara "always" within cutaway_subuh. Migration = add the
 * `shots:` field to each heroProps entry + (where missing) a matching
 * `.visible` assignment in world.ts update(); re-run this gate until green.
 * NOTE: the "S10 macro" comment on sandal_kecil_biru disagrees with the
 * SHOTS table (subject sandal_kecil is S11) — SHOTS wins; fix the comment
 * during migration.
 *
 * Known limitations (stated, not hidden):
 *   - Scene identifiers (`isStreet`, `isDay`, `isCutaway`) evaluate as TRUE
 *     when computing visible sets (upper bound). A scene-qualified predicate
 *     can only NARROW the set; the gate reports the qualifier when present.
 *   - Props placed without a named group var cannot be verified
 *     ([PROP_GATING_UNKNOWN] WARN — see sandal_kecil_biru above).
 *   - Occlusion-governed props (tasbih/kotak inside the loteng) have no
 *     `.visible` window today; the gate FAILs them until a window is declared
 *     AND enforced — that is the intended pressure, not a false positive:
 *     decide the window, then gate it.
 *   - This gate checks VISIBILITY WINDOWS only — whether the prop is
 *     actually in frame / readable is the NDC + readability gates' job (P1).
 *
 * Usage:
 *   node scripts/qa_prop_gated.mjs --slug rombongan-gelap-subuh-v2
 *   node scripts/qa_prop_gated.mjs --episode-dir src/series/<slug>
 *   node scripts/qa_prop_gated.mjs --self-test
 *   node scripts/qa_prop_gated.mjs --slug <slug> --json
 * Exit code: 0 = no FAIL (warnings allowed), 1 = any FAIL, 2 = usage/IO error.
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` will call
 * once this gate is wired in (integration is a separate step, not this file).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SERIES_DIR = path.join(REPO_ROOT, "src", "series");

// ─── small helpers ────────────────────────────────────────────────────────────

function setToSortedList(set) {
  return [...set].sort((a, b) => a - b);
}

function setToRanges(set) {
  const list = setToSortedList(set);
  if (list.length === 0) return "(none)";
  const ranges = [];
  let start = list[0];
  let prev = list[0];
  for (let i = 1; i <= list.length; i++) {
    const cur = list[i];
    if (cur === prev + 1) {
      prev = cur;
      continue;
    }
    ranges.push(start === prev ? `${start}` : `${start}..${prev}`);
    start = cur;
    prev = cur;
  }
  return ranges.join(", ");
}

// Extract the top-level `{...}` objects of a `key: [` array literal, by
// brace-matching (handles nested objects like `support: { ... }`).
function extractArrayObjects(src, key) {
  const marker = `${key}: [`;
  const start = src.indexOf(marker);
  if (start === -1) return [];
  let i = start + marker.length;
  let depth = 1; // inside the [ ... ]
  const objects = [];
  let objStart = -1;
  let objDepth = 0;
  let inStr = null;
  let escaped = false;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === inStr) inStr = null;
      continue;
    }
    // Skip comments: a `{` inside a comment must not corrupt depth counting.
    if (ch === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i++; // land on the `/` of `*/`; the loop's i++ moves past it
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) break;
    } else if (ch === "{") {
      if (depth === 1 && objStart === -1) {
        objStart = i;
        objDepth = 1;
      } else if (objStart !== -1) objDepth++;
    } else if (ch === "}") {
      if (objStart !== -1) {
        objDepth--;
        if (objDepth === 0) {
          objects.push(src.slice(objStart, i + 1));
          objStart = -1;
        }
      }
    }
  }
  return objects;
}

function parseShotsField(objText) {
  const m = objText.match(/\bshots\s*:\s*(\[[^\]]*\]|"[^"]*"|'[^']*')/);
  if (!m) return { present: false, value: null, raw: null };
  const raw = m[1].trim();
  if (raw.startsWith("[")) {
    try {
      const nums = JSON.parse(raw.replace(/'/g, '"'));
      if (!Array.isArray(nums) || !nums.every((n) => Number.isInteger(n))) {
        return { present: true, value: null, raw, invalid: true };
      }
      return { present: true, value: nums, raw };
    } catch {
      return { present: true, value: null, raw, invalid: true };
    }
  }
  return { present: true, value: raw.slice(1, -1), raw };
}

function parseProps(breakdownSrc) {
  const props = [];
  for (const [key, role] of [["heroProps", "hero"], ["ambientProps", "ambient"]]) {
    for (const obj of extractArrayObjects(breakdownSrc, key)) {
      const idm = obj.match(/\bid\s*:\s*"([^"]+)"/);
      if (!idm) continue;
      const shots = parseShotsField(obj);
      props.push({ id: idm[1], role, shots });
    }
  }
  return props;
}

// Max shot id in the SHOTS table (story.ts). Fallback 60 if unparseable.
function parseShotCount(storySrc) {
  const marker = "export const SHOTS";
  const start = storySrc.indexOf(marker);
  if (start === -1) return 60;
  const end = storySrc.indexOf("];", start);
  const body = end === -1 ? storySrc.slice(start) : storySrc.slice(start, end);
  let max = 0;
  for (const m of body.matchAll(/\bid\s*:\s*(\d+)/g)) max = Math.max(max, +m[1]);
  return max > 0 ? max : 60;
}

// ─── world.ts gating ──────────────────────────────────────────────────────────

// Map group var -> prop id via `<var>.name = "<id>"` (last assignment wins).
// Map var -> `.visible` expression (LAST assignment in file order wins: the
// build-time `visible = false` initialisers come first, update() assignments
// later — the update() one is the runtime-effective window).
function parseWorldGating(worldSrc) {
  const varToId = {};
  // `<var>.name = "id"` and builder-result `<var>.group.name = "id"`.
  for (const m of worldSrc.matchAll(/(\w+)(?:\.group)?\.name\s*=\s*"([^"]+)"/g)) {
    varToId[m[1]] = m[2];
  }
  // Named-mesh builders: `const counter = boxMesh(..., "counter_dapur")`
  // (name is the last string argument) and rumahEmakWorld furniture
  // builders `const meja = createMejaBaku({ id: "meja_teras", ... })`.
  for (const m of worldSrc.matchAll(/const\s+(\w+)\s*=\s*boxMesh\(([^;]*)\)\s*;/g)) {
    const strings = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    if (strings.length) varToId[m[1]] = strings[strings.length - 1];
  }
  for (const m of worldSrc.matchAll(/const\s+(\w+)\s*=\s*create(?:MejaBaku|KursiTeras|Kardus|Tikar|KasurEmak)\(\{[^}]*?\bid\s*:\s*"([^"]+)"/g)) {
    varToId[m[1]] = m[2];
  }
  const visibleByVar = {};
  // `<var>.visible = ...` and builder-result `<var>.group.visible = ...`.
  for (const m of worldSrc.matchAll(/(\w+)(?:\.group)?\.visible\s*=\s*([^;\n]+);/g)) {
    visibleByVar[m[1]] = m[2].trim();
  }
  const definedProps = new Set();
  const held2dProps = new Set();
  for (const m of worldSrc.matchAll(/defineHeroProp\(\s*"([^"]+)"\s*,\s*\{([^}]*)\}/g)) {
    definedProps.add(m[1]);
    if (/held2d\s*:\s*true/.test(m[2])) held2dProps.add(m[1]);
  }
  return { varToId, visibleByVar, definedProps, held2dProps };
}

// ─── predicate grammar (fail-CLOSED: anything outside it is unparsable) ──────
// expr := orExpr
// orExpr := andExpr ( "||" andExpr )*
// andExpr := unary ( "&&" unary )*
// unary := "!" unary | "(" expr ")" | atom
// atom := "shotId" cmp number | "true" | "false" | identifier (scene flag)
// cmp := === | !== | >= | <= | > | <
// Scene identifiers evaluate as TRUE (upper bound) and are reported.

function tokenizePredicate(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const two = expr.slice(i, i + 2);
    const three = expr.slice(i, i + 3);
    if (three === "===" || three === "!==") {
      tokens.push({ type: "op", value: three });
      i += 3;
      continue;
    }
    if (two === "||" || two === "&&" || two === ">=" || two === "<=") {
      tokens.push({ type: "op", value: two });
      i += 2;
      continue;
    }
    if (ch === ">" || ch === "<" || ch === "(" || ch === ")" || ch === "!") {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      const m = expr.slice(i).match(/^\d+/);
      tokens.push({ type: "num", value: +m[0] });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const m = expr.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$]*/);
      tokens.push({ type: "ident", value: m[0] });
      i += m[0].length;
      continue;
    }
    return { error: `unexpected character ${JSON.stringify(ch)} at offset ${i}` };
  }
  tokens.push({ type: "eof", value: null });
  return { tokens };
}

function parsePredicate(expr) {
  const lexed = tokenizePredicate(expr);
  if (lexed.error) return { ok: false, error: lexed.error };
  const tokens = lexed.tokens;
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const sceneFlags = new Set();

  function parseExpr() {
    return parseOr();
  }
  function parseOr() {
    let left = parseAnd();
    while (peek().type === "op" && peek().value === "||") {
      next();
      const right = parseAnd();
      left = { kind: "or", left, right };
    }
    return left;
  }
  function parseAnd() {
    let left = parseUnary();
    while (peek().type === "op" && peek().value === "&&") {
      next();
      const right = parseUnary();
      left = { kind: "and", left, right };
    }
    return left;
  }
  function parseUnary() {
    if (peek().type === "op" && peek().value === "!") {
      next();
      return { kind: "not", expr: parseUnary() };
    }
    if (peek().type === "op" && peek().value === "(") {
      next();
      const inner = parseExpr();
      if (!(peek().type === "op" && peek().value === ")")) {
        throw new Error("expected closing paren");
      }
      next();
      return inner;
    }
    return parseAtom();
  }
  function parseAtom() {
    const t = next();
    if (t.type === "ident" && t.value === "true") return { kind: "const", value: true };
    if (t.type === "ident" && t.value === "false") return { kind: "const", value: false };
    if (t.type === "ident" && t.value === "shotId") {
      const op = next();
      if (op.type !== "op" || !["===", "!==", ">=", "<=", ">", "<"].includes(op.value)) {
        throw new Error(`expected comparison after shotId, got ${JSON.stringify(op.value)}`);
      }
      const num = next();
      if (num.type !== "num") {
        throw new Error(`expected number after shotId ${op.value}, got ${JSON.stringify(num.value)}`);
      }
      return { kind: "cmp", op: op.value, n: num.value };
    }
    if (t.type === "ident") {
      sceneFlags.add(t.value);
      return { kind: "scene", name: t.value };
    }
    throw new Error(`unexpected token ${JSON.stringify(t.value)}`);
  }

  try {
    const ast = parseExpr();
    if (peek().type !== "eof") throw new Error(`trailing tokens after ${JSON.stringify(peek().value)}`);
    return { ok: true, ast, sceneFlags: [...sceneFlags] };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

function evalPredicate(ast, shotId) {
  switch (ast.kind) {
    case "const":
      return ast.value;
    case "scene":
      return true; // upper bound: scene flags can only narrow the set
    case "cmp": {
      switch (ast.op) {
        case "===":
          return shotId === ast.n;
        case "!==":
          return shotId !== ast.n;
        case ">=":
          return shotId >= ast.n;
        case "<=":
          return shotId <= ast.n;
        case ">":
          return shotId > ast.n;
        case "<":
          return shotId < ast.n;
      }
      return false;
    }
    case "and":
      return evalPredicate(ast.left, shotId) && evalPredicate(ast.right, shotId);
    case "or":
      return evalPredicate(ast.left, shotId) || evalPredicate(ast.right, shotId);
    case "not":
      return !evalPredicate(ast.expr, shotId);
    default:
      return false;
  }
}

function predicateHasShotId(ast) {
  if (!ast) return false;
  if (ast.kind === "cmp") return true;
  if (ast.kind === "and" || ast.kind === "or") {
    return predicateHasShotId(ast.left) || predicateHasShotId(ast.right);
  }
  if (ast.kind === "not") return predicateHasShotId(ast.expr);
  return false;
}

function visibleSet(ast, nShots) {
  const set = new Set();
  for (let s = 1; s <= nShots; s++) {
    if (evalPredicate(ast, s)) set.add(s);
  }
  return set;
}

// ─── declared window (`shots:`) ───────────────────────────────────────────────

function parseDeclaredWindow(shots, nShots) {
  if (!shots.present) return { present: false, set: null, always: false, invalid: false };
  const v = shots.value;
  if (shots.invalid || v === null || v === undefined) {
    return { present: true, set: null, always: false, invalid: true, raw: shots.raw };
  }
  if (typeof v === "string") {
    if (v === "always") return { present: true, set: null, always: true, invalid: false };
    let m = v.match(/^>=(\d+)$/);
    if (m) {
      const set = new Set();
      for (let s = +m[1]; s <= nShots; s++) set.add(s);
      return { present: true, set, always: false, invalid: false };
    }
    m = v.match(/^<=(\d+)$/);
    if (m) {
      const set = new Set();
      for (let s = 1; s <= +m[1]; s++) set.add(s);
      return { present: true, set, always: false, invalid: false };
    }
    m = v.match(/^(\d+)\.\.(\d+)$/);
    if (m) {
      const set = new Set();
      for (let s = +m[1]; s <= +m[2] && s <= nShots; s++) set.add(s);
      return { present: true, set, always: false, invalid: false };
    }
    return { present: true, set: null, always: false, invalid: true, raw: shots.raw };
  }
  if (Array.isArray(v)) {
    return { present: true, set: new Set(v.filter((n) => n >= 1 && n <= nShots)), always: false, invalid: false };
  }
  return { present: true, set: null, always: false, invalid: true, raw: shots.raw };
}

// ─── the gate ─────────────────────────────────────────────────────────────────

/**
 * Check one episode (sources as strings). Returns { errors, warnings, details, nShots, propCount }.
 * FAIL rules (errors): [PROP_GATED], [PROP_GATED_UNPARSABLE], [PROP_VISIBLE_WRONG_SHOT].
 * WARN rules: [PROP_WINDOW_UNDECLARED], [PROP_AMBIENT_UNGATED], [PROP_GATING_UNKNOWN].
 */
export function checkGate({ breakdownSrc, worldSrc, storySrc }) {
  const errors = [];
  const warnings = [];
  const details = [];
  const nShots = parseShotCount(storySrc);
  const props = parseProps(breakdownSrc);
  const { varToId, visibleByVar, held2dProps } = parseWorldGating(worldSrc);
  const idToVar = {};
  for (const [v, id] of Object.entries(varToId)) idToVar[id] = v;

  for (const prop of props) {
    const decl = parseDeclaredWindow(prop.shots, nShots);
    const varName = idToVar[prop.id];
    const hasRuntime = varName !== undefined && visibleByVar[varName] !== undefined;
    const runtimeExpr = hasRuntime ? visibleByVar[varName] : null;

    if (varName === undefined && held2dProps.has(prop.id)) {
      // Held 2D prop welded to the actor wrist (defineHeroProp held2d):
      // there is no 3D group to gate; visibility follows the holding actor.
      // Only an "always"/undeclared window is verifiable this way — a
      // specific shot window would need runtime evidence, fail closed.
      if (!decl.present || decl.always) {
        details.push({ id: prop.id, role: prop.role, status: "pass", window: "held2d" });
      } else {
        errors.push(
          `[PROP_GATED] ${prop.id}: held2d prop declares a specific shots window but has no 3D group/runtime gating to enforce it — declare "always" (visibility follows the holding actor) or gate it in world.ts.`,
        );
        details.push({ id: prop.id, role: prop.role, status: "held2d-window-unenforced" });
      }
      continue;
    }
    if (varName === undefined) {
      warnings.push(
        `[PROP_GATING_UNKNOWN] ${prop.id}: no named group var in world.ts (placed in a loop / unnamed group?) — gating cannot be verified; give it a \`.name = "${prop.id}"\` so this gate can see it.`,
      );
      details.push({ id: prop.id, role: prop.role, status: "unknown" });
      continue;
    }
    if (decl.present && decl.invalid) {
      errors.push(
        `[PROP_GATED] ${prop.id}: invalid shots: declaration ${decl.raw} — use [11, 25] / "always" / ">=28" / "<=2" / "28..35".`,
      );
      details.push({ id: prop.id, role: prop.role, status: "invalid-declaration" });
      continue;
    }
    if (!hasRuntime && !decl.present) {
      if (prop.role === "ambient") {
        warnings.push(
          `[PROP_AMBIENT_UNGATED] ${prop.id}: ambient prop with no visibility window (expected: always visible; confirm it is meant to be everywhere).`,
        );
      } else {
        errors.push(
          `[PROP_GATED] ${prop.id}: hero prop has NO visibility window — no \`shots:\` declaration in breakdown.ts and no \`.visible\` assignment in world.ts update(). Add \`shots:\` (e.g. "always" for set pieces, [34, 35] for a 2-shot effect).`,
        );
      }
      details.push({ id: prop.id, role: prop.role, status: "ungated" });
      continue;
    }
    if (!hasRuntime && decl.present) {
      errors.push(
        `[PROP_GATED] ${prop.id}: declares shots: ${decl.always ? '"always"' : setToRanges(decl.set)} but has NO runtime \`.visible\` assignment in world.ts update() — the declaration is unenforced.`,
      );
      details.push({ id: prop.id, role: prop.role, status: "declared-not-enforced" });
      continue;
    }
    // Has a runtime assignment: it must parse (fail-closed).
    const parsed = parsePredicate(runtimeExpr);
    if (!parsed.ok) {
      errors.push(
        `[PROP_GATED_UNPARSABLE] ${prop.id}: runtime gating \`${runtimeExpr}\` cannot be parsed (${parsed.error}) — fail-closed: an unparsable window is treated as NO window, never as always-visible.`,
      );
      details.push({ id: prop.id, role: prop.role, status: "unparsable", expr: runtimeExpr });
      continue;
    }
    const hasShotId = predicateHasShotId(parsed.ast);
    const runtimeSet = visibleSet(parsed.ast, nShots);
    const sceneNote =
      parsed.sceneFlags.length > 0
        ? ` (scene-qualified: ${parsed.sceneFlags.join(", ")} — evaluated as TRUE, upper bound)`
        : "";
    if (!decl.present) {
      if (prop.role === "ambient") {
        details.push({ id: prop.id, role: prop.role, status: "runtime-only", visible: setToRanges(runtimeSet) });
      } else {
        warnings.push(
          `[PROP_WINDOW_UNDECLARED] ${prop.id}: runtime window exists (\`${runtimeExpr}\` → visible ${setToRanges(runtimeSet)})${sceneNote} but no \`shots:\` declaration in breakdown.ts — declare it so the window is data, not just code.`,
        );
        details.push({ id: prop.id, role: prop.role, status: "undeclared", visible: setToRanges(runtimeSet) });
      }
      continue;
    }
    // Declaration present + runtime present: sets must be equal.
    if (decl.always) {
      if (!hasShotId || runtimeSet.size === nShots) {
        details.push({ id: prop.id, role: prop.role, status: "pass", window: "always" });
      } else {
        const all = new Set(Array.from({ length: nShots }, (_, i) => i + 1));
        const missing = [...all].filter((s) => !runtimeSet.has(s));
        errors.push(
          `[PROP_VISIBLE_WRONG_SHOT] ${prop.id}: declares "always" but runtime \`${runtimeExpr}\` only shows it in ${setToRanges(runtimeSet)} — missing ${setToRanges(new Set(missing))}.`,
        );
        details.push({ id: prop.id, role: prop.role, status: "mismatch" });
      }
      continue;
    }
    const leaked = [...runtimeSet].filter((s) => !decl.set.has(s));
    const missing = [...decl.set].filter((s) => !runtimeSet.has(s));
    if (leaked.length > 0 || missing.length > 0) {
      const parts = [];
      if (leaked.length > 0) parts.push(`leaked into shots ${setToRanges(new Set(leaked))}`);
      if (missing.length > 0) parts.push(`missing from declared shots ${setToRanges(new Set(missing))}`);
      const msg =
        `[PROP_VISIBLE_WRONG_SHOT] ${prop.id}: declared ${setToRanges(decl.set)} ` +
        `but runtime \`${runtimeExpr}\` shows ${setToRanges(runtimeSet)} — ${parts.join("; ")}.`;
      if (prop.role === "ambient") warnings.push(msg);
      else errors.push(msg);
      details.push({ id: prop.id, role: prop.role, status: "mismatch" });
    } else {
      details.push({ id: prop.id, role: prop.role, status: "pass", window: setToRanges(decl.set) });
    }
  }
  return { errors, warnings, details, nShots, propCount: props.length };
}

// ─── CLI ──────────────────────────────────────────────────────────────────────

function printUsage() {
  console.log(
    [
      "Usage:",
      "  node scripts/qa_prop_gated.mjs --slug <slug> [--json]",
      "  node scripts/qa_prop_gated.mjs --episode-dir src/series/<slug> [--json]",
      "  node scripts/qa_prop_gated.mjs --self-test",
      "  Overrides (testing): --world <world.ts> --breakdown <breakdown.ts> --story <story.ts>",
      "Exit: 0 = no FAIL (warnings allowed), 1 = any FAIL, 2 = usage/IO error.",
    ].join("\n"),
  );
}

export function runCli(argv) {
  let slug = null;
  let episodeDir = null;
  let worldPath = null;
  let breakdownPath = null;
  let storyPath = null;
  let selfTest = false;
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-test") selfTest = true;
    else if (a === "--json") json = true;
    else if (a === "--slug") slug = argv[++i];
    else if (a === "--episode-dir") episodeDir = argv[++i];
    else if (a === "--world") worldPath = argv[++i];
    else if (a === "--breakdown") breakdownPath = argv[++i];
    else if (a === "--story") storyPath = argv[++i];
    else if (a === "--help" || a === "-h") {
      printUsage();
      return 0;
    } else {
      console.error(`unknown arg: ${a}`);
      printUsage();
      return 2;
    }
  }
  if (selfTest) return runSelfTest();
  if (!episodeDir) {
    if (!slug) {
      console.error("usage: --slug <slug> or --episode-dir <dir> (or --self-test)");
      return 2;
    }
    episodeDir = path.join(DEFAULT_SERIES_DIR, slug);
  }
  worldPath = worldPath ?? path.join(episodeDir, "world.ts");
  breakdownPath = breakdownPath ?? path.join(episodeDir, "breakdown.ts");
  storyPath = storyPath ?? path.join(episodeDir, "story.ts");
  let breakdownSrc;
  let worldSrc;
  let storySrc;
  try {
    breakdownSrc = fs.readFileSync(breakdownPath, "utf8");
    worldSrc = fs.readFileSync(worldPath, "utf8");
    storySrc = fs.readFileSync(storyPath, "utf8");
  } catch (e) {
    console.error(`[PROP_GATED] cannot read episode files: ${e.message}`);
    return 2;
  }
  const result = checkGate({ breakdownSrc, worldSrc, storySrc });
  if (json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    for (const e of result.errors) console.error(e);
    for (const w of result.warnings) console.log(w);
    const passed = result.details.filter((d) => d.status === "pass").length;
    const gated = result.details.filter((d) => ["pass", "undeclared", "runtime-only"].includes(d.status)).length;
    console.log(
      `[PROP_GATED] ${result.errors.length === 0 ? "PASS" : "FAIL"}: ${result.propCount} props (${passed} declared-pass, ${gated} gated, ` +
        `${result.errors.length} FAIL, ${result.warnings.length} WARN, ${result.nShots} shots).`,
    );
  }
  return result.errors.length === 0 ? 0 : 1;
}

// ─── self-test (synthetic fixtures; hermetic, no repo files) ──────────────────

function mkStory(n) {
  let s = "export const SHOTS: ShotSpec[] = [\n";
  for (let i = 1; i <= n; i++) {
    s += `  { id: ${i}, a: 0, b: 1, light: "night", scene: "jalan_gelap", subject: "x" },\n`;
  }
  return s + "];\n";
}

function mkBreakdown(props) {
  // props: [{ id, role, shots? }] — shots as array | string | undefined
  let s = "export const X = {\n  heroProps: [\n";
  for (const p of props.filter((x) => x.role === "hero")) {
    s += `    { id: "${p.id}", role: "hero", kind: "prop", x: 0, y: 0, z: 0, radius: 0.1, height: 0.1`;
    if (p.shots !== undefined) s += `, shots: ${typeof p.shots === "string" ? JSON.stringify(p.shots) : JSON.stringify(p.shots)}`;
    s += " },\n";
  }
  s += "  ],\n  ambientProps: [\n";
  for (const p of props.filter((x) => x.role === "ambient")) {
    s += `    { id: "${p.id}", role: "ambient", kind: "prop", x: 0, y: 0, z: 0, radius: 0.1, height: 0.1 },\n`;
  }
  return s + "  ],\n};\n";
}

function mkWorld(entries) {
  // entries: [{ var, id, visible? }]
  let src = "";
  for (const e of entries) {
    src += `  ${e.var}.name = "${e.id}";\n`;
    if (e.visible !== undefined) src += `  ${e.var}.visible = ${e.visible};\n`;
  }
  return src;
}

function runSelfTest() {
  let failures = 0;
  let total = 0;
  const check = (name, ok, detail) => {
    total++;
    if (ok) console.log(`  ok: ${name}`);
    else {
      failures++;
      console.error(`  FAIL: ${name} — ${detail}`);
    }
  };
  const story38 = mkStory(38);

  // 1. Pre-fix sparkler (HEAD state): no .visible, no declaration → FAIL.
  let r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "kembang_api_kecil", role: "hero" }]),
    worldSrc: mkWorld([
      { var: "sparkler", id: "kembang_api_kecil" },
      { var: "sparkLight", id: "light_warm_kembang_api", visible: "shotId === 34 || shotId === 35" },
    ]),
    storySrc: story38,
  });
  check(
    "pre-fix sparkler (no window) → [PROP_GATED]",
    r.errors.some((e) => e.includes("[PROP_GATED]") && e.includes("kembang_api_kecil")),
    JSON.stringify(r.errors),
  );

  // 2. Fixed sparkler (working tree): `=== 34 || === 35`, no declaration → PASS + WARN undeclared.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "kembang_api_kecil", role: "hero" }]),
    worldSrc: mkWorld([{ var: "sparkler", id: "kembang_api_kecil", visible: "shotId === 34 || shotId === 35" }]),
    storySrc: story38,
  });
  check(
    "fixed sparkler (|| form parses) → PASS + [PROP_WINDOW_UNDECLARED]",
    r.errors.length === 0 && r.warnings.some((w) => w.includes("[PROP_WINDOW_UNDECLARED]")),
    JSON.stringify({ errors: r.errors, warnings: r.warnings }),
  );

  // 3. Declared [34,35] + same predicate → clean PASS.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "kembang_api_kecil", role: "hero", shots: [34, 35] }]),
    worldSrc: mkWorld([{ var: "sparkler", id: "kembang_api_kecil", visible: "shotId === 34 || shotId === 35" }]),
    storySrc: story38,
  });
  check(
    "declared [34,35] + matching predicate → PASS",
    r.errors.length === 0 && r.warnings.length === 0,
    JSON.stringify({ errors: r.errors, warnings: r.warnings }),
  );

  // 4. Declared [34,35] but runtime `>= 34` → FAIL, leaked 36..38.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "kembang_api_kecil", role: "hero", shots: [34, 35] }]),
    worldSrc: mkWorld([{ var: "sparkler", id: "kembang_api_kecil", visible: "shotId >= 34" }]),
    storySrc: story38,
  });
  check(
    "declared [34,35] + `>= 34` → [PROP_VISIBLE_WRONG_SHOT] leaked 36..38",
    r.errors.some((e) => e.includes("[PROP_VISIBLE_WRONG_SHOT]") && e.includes("36..38")),
    JSON.stringify(r.errors),
  );

  // 5. Declared [34,35] but runtime only `=== 34` → FAIL, missing 35.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "kembang_api_kecil", role: "hero", shots: [34, 35] }]),
    worldSrc: mkWorld([{ var: "sparkler", id: "kembang_api_kecil", visible: "shotId === 34" }]),
    storySrc: story38,
  });
  check(
    "declared [34,35] + `=== 34` → [PROP_VISIBLE_WRONG_SHOT] missing 35",
    r.errors.some((e) => e.includes("[PROP_VISIBLE_WRONG_SHOT]") && e.includes("35")),
    JSON.stringify(r.errors),
  );

  // 6. Unparsable predicate (`%`) → FAIL fail-closed, never always-visible.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "kembang_api_kecil", role: "hero" }]),
    worldSrc: mkWorld([{ var: "sparkler", id: "kembang_api_kecil", visible: "shotId % 2 === 0" }]),
    storySrc: story38,
  });
  check(
    "unparsable predicate → [PROP_GATED_UNPARSABLE]",
    r.errors.some((e) => e.includes("[PROP_GATED_UNPARSABLE]")),
    JSON.stringify(r.errors),
  );

  // 7. Ambient without window → WARN only, exit stays green.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "pot_bunga_musala", role: "ambient" }]),
    worldSrc: mkWorld([{ var: "pot", id: "pot_bunga_musala" }]),
    storySrc: story38,
  });
  check(
    "ambient ungated → WARN only",
    r.errors.length === 0 && r.warnings.some((w) => w.includes("[PROP_AMBIENT_UNGATED]")),
    JSON.stringify({ errors: r.errors, warnings: r.warnings }),
  );

  // 8. Declared "always" + scene-only predicate → PASS.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "musala", role: "hero", shots: "always" }]),
    worldSrc: mkWorld([{ var: "musalaGroup", id: "musala", visible: "isStreet" }]),
    storySrc: story38,
  });
  check('"always" + scene-only predicate → PASS', r.errors.length === 0, JSON.stringify(r.errors));

  // 9. Declared ">=28" + matching predicate → PASS.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "garam_hantu", role: "hero", shots: ">=28" }]),
    worldSrc: mkWorld([{ var: "saltLine", id: "garam_hantu", visible: "shotId >= 28" }]),
    storySrc: story38,
  });
  check('declared ">=28" + matching predicate → PASS', r.errors.length === 0, JSON.stringify(r.errors));

  // 10. Sandal example (task numbers): declared [11,25,37,38] + matching || predicate → PASS.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "sandal_kecil_biru", role: "hero", shots: [11, 25, 37, 38] }]),
    worldSrc: mkWorld([
      {
        var: "sandalKecil",
        id: "sandal_kecil_biru",
        visible: "shotId === 11 || shotId === 25 || shotId === 37 || shotId === 38",
      },
    ]),
    storySrc: story38,
  });
  check(
    "sandal [11,25,37,38] + matching || predicate → PASS",
    r.errors.length === 0,
    JSON.stringify(r.errors),
  );

  // 11. Hero prop with no named var in world.ts → WARN unknown (not silent).
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "sandal_kecil_biru", role: "hero" }]),
    worldSrc: mkWorld([]),
    storySrc: story38,
  });
  check(
    "hero with no named var → [PROP_GATING_UNKNOWN] WARN",
    r.errors.length === 0 && r.warnings.some((w) => w.includes("[PROP_GATING_UNKNOWN]")),
    JSON.stringify({ errors: r.errors, warnings: r.warnings }),
  );

  // 12. Tasbih: declared [15,30] but NO runtime gating → FAIL (unenforced declaration).
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "tasbih_tua", role: "hero", shots: [15, 30] }]),
    worldSrc: mkWorld([{ var: "tasbih", id: "tasbih_tua" }]),
    storySrc: story38,
  });
  check(
    "declared [15,30] + no runtime gating → [PROP_GATED]",
    r.errors.some((e) => e.includes("[PROP_GATED]") && e.includes("tasbih_tua")),
    JSON.stringify(r.errors),
  );

  // 13. Named-mesh/builder-result forms (Rumah Emak): boxMesh name arg,
  // createMejaBaku id + .group.visible, held2d defineHeroProp.
  r = checkGate({
    breakdownSrc: mkBreakdown([
      { id: "counter_dapur", role: "hero", shots: "always" },
      { id: "meja_teras", role: "hero", shots: "always" },
      { id: "meteran_tanah", role: "hero", shots: "always" },
    ]),
    worldSrc: [
      'const counter = boxMesh(1.5, 0.85, 0.6, mat, "counter_dapur"); counter.visible = true;',
      'const meja = createMejaBaku({ id: "meja_teras", x: 0, z: 0 }); meja.group.visible = true;',
      'defineHeroProp("meteran_tanah", { kind: "prop", held2d: true });',
    ].join("\n"),
    storySrc: story38,
  });
  check(
    "boxMesh/createMejaBaku/held2d forms → PASS no unknown",
    r.errors.length === 0 && r.warnings.length === 0,
    JSON.stringify({ errors: r.errors, warnings: r.warnings }),
  );

  // 14. held2d with a specific window → FAIL (unenforceable).
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "meteran_tanah", role: "hero", shots: [3, 4] }]),
    worldSrc: 'defineHeroProp("meteran_tanah", { kind: "prop", held2d: true });',
    storySrc: story38,
  });
  check(
    "held2d specific window → [PROP_GATED] FAIL",
    r.errors.some((e) => e.includes("[PROP_GATED]") && e.includes("meteran_tanah")),
    JSON.stringify(r.errors),
  );

  // 15. boxMesh-named prop declared always but never gated → still FAIL.
  r = checkGate({
    breakdownSrc: mkBreakdown([{ id: "panci_bubur", role: "hero", shots: "always" }]),
    worldSrc: 'const panci = boxMesh(0.3, 0.2, 0.3, mat, "panci_bubur");',
    storySrc: story38,
  });
  check(
    "boxMesh declared always, no visible → [PROP_GATED] FAIL",
    r.errors.some((e) => e.includes("[PROP_GATED]") && e.includes("panci_bubur")),
    JSON.stringify(r.errors),
  );

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures}/${total} case(s) failed`);
    return 1;
  }
  console.log(`[SELF-TEST] PASS: all ${total} cases green`);
  return 0;
}

if (Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(runCli(process.argv.slice(2)));
}
