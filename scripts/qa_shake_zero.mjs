#!/usr/bin/env node
/**
 * [SHAKE_ZERO] — zero camera shake gate (aturan keras user 2026-12-10
 * 23:07 WIB, meng-override persetujuan cerita soal shake 02:43 WIB).
 *
 * Rule: NOL camera shake in the "Anak yang Difitnah" season (and in new
 * videos generally). The closing episode `biji-kurma-yang-tumbuh` ships
 * `KICKS = []` and no shake anywhere; this gate makes that a machine
 * check instead of a comment promise.
 *
 * Checks (static, from code only — no render, no frames):
 *
 *   (a) KICKS must be empty. ANY entry in the episode's `KICKS` table
 *       fails, whatever its amp/motivation — a kick IS a shake
 *       (`evalKicks` in `src/core/camera.ts` adds a flip-sign decaying
 *       offset to the camera position every frame of its duration).
 *   (b) Shake fields in SHOTS / cameraFor object literals must be absent
 *       or zero: `shake`, `shakeAmp`, `shakeAmount`, `swayAmp`,
 *       `handheld` with a numeric value > 0, or a boolean `true`, fails.
 *       A literal `0` / `false` passes. A non-literal value (identifier /
 *       expression) cannot be evaluated statically and is reported as a
 *       warning, not a failure — do not treat a warning as a pass on
 *       that field.
 *   (c) A `shake(` call with a numeric first argument > 0 fails.
 *       (`evalKicks(` is NOT matched here — it is the KICKS mechanism
 *       and is already covered by check (a).)
 *   (d) CORE [SHAKE_ZERO] — `handheldSway(t, amp)` in
 *       `src/core/camera.ts` MUST return zero displacement
 *       (`dp: [0, 0, 0]`, `dl: [0, 0, 0]`) — user order 2026-12-11
 *       08:03 WIB: ZERO SHAKE season C "Anak yang Difitnah". The old
 *       body (`Math.sin(t*1.73)*amp + ...`, default amp 0.008, 11 call
 *       sites at 0.005–0.011) is ~0.4 deg ≈ 11 px at 1080p and PASSED
 *       this gate before the root fix because the gate never looked at
 *       the core. A non-zero body fails even when KICKS is empty.
 *       Core `swayAmp = <n>` defaults > 0 also fail (followTrackShot
 *       default was 0.011). A direct `handheldSway(t, <amp> )` call in
 *       the episode story with a numeric amp > 0 fails as well.
 *       SCOPE NOTE: checks (b)–(d) fail ANY episode passing a nonzero
 *       swayAmp / handheldSway amp, including legacy episodes if they
 *       are ever rebuilt — zero shake is the standing rule for new
 *       work; a legacy carve-out needs a coordinator decision, not a
 *       silent gate exception.
 *
 * Deliberately NOT checked here (too complex for a static gate, per the
 * task spec): a `roll` that oscillates per frame. `roll` is a static
 * Dutch-cant value on `Cam` (`src/core/camera.ts:9`), and oscillating
 * it would need frame-by-frame evaluation of `cameraFor`.
 *
 * Usage:
 *   node scripts/qa_shake_zero.mjs <slug | path/to/story.ts>
 *   node scripts/qa_shake_zero.mjs --self-test
 *
 * Exit codes: 0 = PASS (no shake anywhere), 1 = FAIL (any [SHAKE_ZERO]),
 *   3 = SKIP (story.ts not found, or no SHOTS table parsed — explicit
 *   skip, never a silent pass), 2 = usage error.
 *
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls
 * (wired by another builder — this file must stay standalone).
 *
 * Method: the story is loaded with the same TS-transpile trick as
 * `qa_kick_visibility.mjs` (`loadTs` on `story.ts`, giving the real
 * `KICKS` / `SHOTS` tables); if that import fails, a static text parse
 * of the same tables is used as fallback (same bracket-matched parser
 * style as `qa_kick_visibility.mjs`). Either way the shake-field /
 * `shake(` scan runs on the comment-stripped source text, so comments
 * talking about shake ("TIDAK ADA shake...") can never false-positive
 * and can never hide a real field either.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Shake field names checked in SHOTS / cameraFor object literals. */
export const SHAKE_FIELDS = ["shake", "shakeAmp", "shakeAmount", "swayAmp", "handheld"];

// ---------- string-aware comment stripping (same pattern as qa_text_checks.mjs) ----------

/** Strip line and block comments (string-aware) — a comment like `// no shake: 0.5` must never match as code. */
export function stripComments(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      let j = i + 1;
      while (j < src.length && src[j] !== q) {
        if (src[j] === "\\") j += 1;
        j += 1;
      }
      out += src.slice(i, Math.min(j + 1, src.length));
      i = Math.min(j + 1, src.length);
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

// ---------- bracket-matched parsing (same style as qa_kick_visibility.mjs) ----------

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

const numField = (body, key) => {
  const m = body.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
  return m ? Number(m[1]) : undefined;
};

/** Parse the KICKS table from comment-stripped source. Returns null when no array literal is found (e.g. assigned from an identifier). */
export function parseKicksText(code) {
  const decl = code.search(/KICKS[^=]*=/);
  if (decl === -1) return [];
  const arr = matchedSlice(code, code.indexOf("=", decl), "[", "]");
  if (!arr) return null;
  return topLevelObjects(arr).map((body) => ({
    t: numField(body, "t"),
    amp: numField(body, "amp"),
    dur: numField(body, "dur"),
    raw: body.slice(0, 120),
  }));
}

/** Parse the SHOTS table from comment-stripped source (ids + any shake fields per shot, so failures can name the shot). */
export function parseShotsText(code) {
  const decl = code.search(/SHOTS[^=]*=/);
  if (decl === -1) return [];
  const arr = matchedSlice(code, code.indexOf("=", decl), "[", "]");
  if (!arr) return [];
  return topLevelObjects(arr)
    .map((body) => {
      const shakeFields = [];
      for (const field of SHAKE_FIELDS) {
        const m = body.match(new RegExp(`\\b${field}\\s*:\\s*([^,}\\n]+)`));
        if (m) shakeFields.push({ field, value: m[1].trim() });
      }
      return { id: numField(body, "id"), raw: body, shakeFields };
    })
    .filter((s) => s.id !== undefined);
}

// ---------- shake-field / shake( scan (comment-stripped source) ----------

/**
 * Scan comment-stripped source for shake fields and `shake(` calls.
 * Returns { failures[], warnings[] } with [SHAKE_ZERO] details naming
 * the field / call site. A `roll:` field is deliberately ignored.
 */
export function scanShakeCode(code) {
  const failures = [];
  const warnings = [];
  for (const field of SHAKE_FIELDS) {
    const re = new RegExp(`\\b${field}\\s*:\\s*([^,}\\n]+)`, "g");
    let m;
    while ((m = re.exec(code))) {
      const raw = m[1].trim();
      const num = Number(raw);
      if (!Number.isNaN(num)) {
        if (num > 0) {
          failures.push({
            code: "SHAKE_ZERO",
            key: `${field}:${raw}`,
            detail: `field \`${field}: ${raw}\` (> 0) in story source — camera shake is forbidden (user 2026-12-10 23:07 WIB: NOL shake). Remove the field or set it to 0.`,
          });
        }
        // 0 / negative: no shake, passes silently.
      } else if (raw === "true") {
        failures.push({
          code: "SHAKE_ZERO",
          key: `${field}:true`,
          detail: `field \`${field}: true\` in story source — enables camera shake, which is forbidden (user 2026-12-10 23:07 WIB: NOL shake). Remove the field or set it to false.`,
        });
      } else if (raw === "false") {
        // Explicitly off — passes.
      } else {
        warnings.push(
          `[SHAKE_ZERO] WARN: field \`${field}: ${raw.slice(0, 60)}\` could not be evaluated statically (not a literal) — verify by hand that it is 0 / false at runtime; this gate cannot prove it.`,
        );
      }
    }
  }
  // `shake(` calls: first numeric argument is the amplitude.
  const callRe = /\bshake\s*\(\s*([^,)\n]+)/g;
  let cm;
  while ((cm = callRe.exec(code))) {
    const raw = cm[1].trim();
    const num = Number(raw);
    if (!Number.isNaN(num)) {
      if (num > 0) {
        failures.push({
          code: "SHAKE_ZERO",
          detail: `call \`shake(${raw}, ...)\` in story source — shake amplitude ${raw} > 0, forbidden (user 2026-12-10 23:07 WIB: NOL shake). Remove the call.`,
        });
      }
    } else {
      warnings.push(
        `[SHAKE_ZERO] WARN: call \`shake(${raw.slice(0, 60)}, ...)\` could not be evaluated statically (amplitude is not a literal) — verify by hand that it is 0 at runtime; this gate cannot prove it.`,
      );
    }
  }
  // `handheldSway(` calls: a direct call in the episode story with a
  // numeric amp > 0 fails — the core function must return zero, but a
  // nonzero amp literal in episode code still violates ZERO SHAKE at
  // the source (and would shake again if the core ever regressed).
  const swayRe = /\bhandheldSway\s*\(\s*[^,]+,\s*([^,)\n]+)/g;
  let sm;
  while ((sm = swayRe.exec(code))) {
    const raw = sm[1].trim();
    const num = Number(raw);
    if (!Number.isNaN(num)) {
      if (num > 0) {
        failures.push({
          code: "SHAKE_ZERO",
          detail: `call \`handheldSway(t, ${raw})\` in story source — sway amplitude ${raw} > 0, forbidden (user 2026-12-11 08:03 WIB: ZERO SHAKE season C). Remove the call or pass 0.`,
        });
      }
    } else {
      warnings.push(
        `[SHAKE_ZERO] WARN: call \`handheldSway(t, ${raw.slice(0, 60)})\` could not be evaluated statically (amplitude is not a literal) — verify by hand that it is 0 at runtime; this gate cannot prove it.`,
      );
    }
  }
  return { failures, warnings };
}

// ---------- core sway check (d): handheldSway must return zero ----------

/** Extract the `{...}` body of `export function <name>(...)` (brace-matched, string-aware). Returns null when not found. */
export function extractFunctionBody(src, name) {
  const m = new RegExp(`export function ${name}\\s*\\(`).exec(src);
  if (!m) return null;
  // Skip the parameter list first (paren-matched): the return-type
  // annotation `...: { dp: V3; dl: V3 }` contains braces that must NOT
  // be mistaken for the function body (that bug made the zero-body
  // fixture fail: it extracted `{ dp: V3; dl: V3 }` instead).
  const parenOpen = src.indexOf("(", m.index);
  let pDepth = 0;
  let i = parenOpen;
  let quote = null;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "(") pDepth += 1;
    else if (ch === ")") {
      pDepth -= 1;
      if (pDepth === 0) break;
    }
  }
  if (pDepth !== 0) return null;
  // After `)` comes the return-type annotation, which may itself
  // contain a balanced `{...}` object type (`: { dp: V3; dl: V3 }`).
  // Skip every balanced `{...}` block until the next non-space char
  // is NOT `{` — the remaining `{` opens the function body.
  let pos = i + 1;
  for (;;) {
    const cand = src.indexOf("{", pos);
    if (cand === -1) return null;
    let d = 0;
    let q = null;
    let end = -1;
    for (let j = cand; j < src.length; j++) {
      const ch = src[j];
      if (q) {
        if (ch === "\\") j += 1;
        else if (ch === q) q = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") q = ch;
      else if (ch === "{") d += 1;
      else if (ch === "}") {
        d -= 1;
        if (d === 0) { end = j; break; }
      }
    }
    if (end === -1) return null;
    const rest = src.slice(end + 1).trimStart();
    if (rest.startsWith("{")) {
      pos = end + 1;
      continue;
    }
    const openIdx = cand;
    let depth = 0;
    quote = null;
    for (let j = openIdx; j < src.length; j++) {
      const ch = src[j];
      if (quote) {
        if (ch === "\\") j += 1;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) return src.slice(openIdx, j + 1);
      }
    }
    return null;
  }
}

/**
 * Check `src/core/camera.ts` source for the ZERO SHAKE root fix.
 * Returns { failures[], warnings[] }:
 *  - handheldSway body must return dp/dl of all zeros;
 *  - its `amp` default must be 0;
 *  - every `swayAmp = <n>` default in the core must be 0.
 * A FAIL here means the gate MUST fail even when the episode's KICKS
 * is empty — this is the check that caught nothing before the root
 * fix (the gate passed with the old swaying core).
 */
export function checkCoreSway(cameraSrc) {
  const failures = [];
  const warnings = [];
  const body = extractFunctionBody(cameraSrc, "handheldSway");
  if (body === null) {
    warnings.push("[SHAKE_ZERO] WARN: `handheldSway` not found in src/core/camera.ts — core sway check skipped (cannot prove zero).");
    return { failures, warnings };
  }
  const flat = body.replace(/\s+/g, " ");
  const dpZero = /dp:\s*\[\s*0\s*,\s*0\s*,\s*0\s*\]/.test(flat);
  const dlZero = /dl:\s*\[\s*0\s*,\s*0\s*,\s*0\s*\]/.test(flat);
  if (!dpZero || !dlZero) {
    failures.push({
      code: "SHAKE_ZERO",
      detail: `src/core/camera.ts handheldSway() does NOT return zero displacement (dp all-zero: ${dpZero}, dl all-zero: ${dlZero}) — every camera helper built on it sways (~0.4 deg ≈ 11 px at 1080p with the old amps). ZERO SHAKE (user 2026-12-11 08:03 WIB) requires dp: [0,0,0] and dl: [0,0,0].`,
    });
  }
  const defM = /handheldSway\(\s*t:\s*number,\s*amp\s*=\s*([\d.]+)\s*\)/.exec(cameraSrc);
  if (defM && Number(defM[1]) > 0) {
    failures.push({
      code: "SHAKE_ZERO",
      detail: `src/core/camera.ts handheldSway default amp = ${defM[1]} (> 0) — default must be 0 for ZERO SHAKE season C.`,
    });
  }
  const swayRe = /\bswayAmp\s*=\s*([\d.]+)/g;
  let sm;
  while ((sm = swayRe.exec(cameraSrc))) {
    if (Number(sm[1]) > 0) {
      failures.push({
        code: "SHAKE_ZERO",
        detail: `src/core/camera.ts core default \`swayAmp = ${sm[1]}\` (> 0) — core swayAmp defaults must be 0 for ZERO SHAKE season C (followTrackShot default was 0.011).`,
      });
    }
  }
  return { failures, warnings };
}

// ---------- story loading ----------

/**
 * Load a story: primary path executes the real module (real KICKS /
 * SHOTS, transpile-only); fallback is the static text parse of the
 * same tables. Returns { kicks, shots, src, source }.
 * `kicks` is null when neither path could determine the table.
 */
export function loadStory(storyPath) {
  const src = fs.readFileSync(path.resolve(storyPath), "utf8");
  const code = stripComments(src);
  const textKicks = parseKicksText(code);
  const textShots = parseShotsText(code);
  try {
    const story = loadTs(storyPath);
    const shots = Array.isArray(story.SHOTS) ? story.SHOTS : [];
    const kicks = Array.isArray(story.KICKS) ? story.KICKS : null;
    if (shots.length === 0 && textShots.length === 0) throw new Error("no SHOTS table in loaded module");
    return {
      kicks: kicks ?? textKicks,
      shots: shots.length > 0 ? shots : textShots,
      src,
      code,
      source: "module",
    };
  } catch (e) {
    return {
      kicks: textKicks,
      shots: textShots,
      src,
      code,
      source: `static-fallback (module load failed: ${String(e.message).slice(0, 120)})`,
    };
  }
}

// ---------- evaluation (pure over a loaded story) ----------

/**
 * Judge one loaded story. Returns { skip, failures[], warnings[] }.
 * SKIP (not PASS) when no SHOTS table could be found at all.
 */
export function evaluateStory(story) {
  const failures = [];
  const warnings = [];
  const shots = story.shots ?? [];
  if (shots.length === 0) {
    return { skip: true, failures, warnings };
  }

  // (a) KICKS must be empty — any entry at all fails.
  const kicks = story.kicks;
  if (kicks === null || kicks === undefined) {
    warnings.push(
      "[SHAKE_ZERO] WARN: KICKS table could not be determined (no array literal in source and module load gave nothing) — verify by hand that the episode declares no kicks; this gate cannot prove it.",
    );
  } else if (kicks.length > 0) {
    for (const [idx, k] of kicks.entries()) {
      const t = k.t !== undefined ? `t=${k.t}s` : "t=?";
      const amp = k.amp !== undefined ? `amp=${k.amp}` : "amp=?";
      failures.push({
        code: "SHAKE_ZERO",
        detail: `KICKS entry #${idx + 1} (${t}, ${amp}) — ANY kick is camera shake and shake is NOL in this season (user 2026-12-10 23:07 WIB). Delete the entry (KICKS must be []). A motivated punch kick is still a shake; the old 02:43 WIB punch-line allowance is overridden.`,
      });
    }
  }

  // (b)+(c) shake fields + shake( calls in the comment-stripped source.
  const scanned = scanShakeCode(story.code ?? stripComments(story.src ?? ""));
  warnings.push(...scanned.warnings);

  // Shot-named failures: from text-parsed per-shot shakeFields, or from
  // evaluated SHOTS objects when the module loaded. A field that appears
  // in a shot literal is reported ONCE, named by shot — the generic
  // whole-source failure for the same field+value is dropped as a dup.
  const shotNamed = [];
  const failField = (shotId, field, raw) => {
    const num = Number(raw);
    if (!Number.isNaN(num) && num > 0) {
      shotNamed.push({
        code: "SHAKE_ZERO",
        key: `${field}:${raw}`,
        detail: `shot S${shotId}: field \`${field}: ${raw}\` (> 0) — camera shake is forbidden (user 2026-12-10 23:07 WIB: NOL shake). Remove the field or set it to 0.`,
      });
    } else if (raw === "true" || raw === true) {
      shotNamed.push({
        code: "SHAKE_ZERO",
        key: `${field}:true`,
        detail: `shot S${shotId}: field \`${field}: true\` — enables camera shake, forbidden (user 2026-12-10 23:07 WIB: NOL shake). Remove the field or set it to false.`,
      });
    }
  };
  for (const shot of shots) {
    if (!shot || typeof shot !== "object") continue;
    if (Array.isArray(shot.shakeFields)) {
      for (const { field, value } of shot.shakeFields) failField(shot.id ?? "?", field, value);
    } else {
      // Module-loaded shot object: evaluated values (catches expressions
      // the text scan could not resolve).
      for (const field of SHAKE_FIELDS) {
        const v = shot[field];
        if (typeof v === "number" || v === true) failField(shot.id ?? "?", field, String(v));
      }
    }
  }
  const covered = new Set(shotNamed.map((f) => f.key));
  failures.push(...shotNamed);
  failures.push(...scanned.failures.filter((f) => !f.key || !covered.has(f.key)));

  return { skip: false, failures, warnings };
}

/** Evaluate raw story source text directly (self-test + unit use). */
export function evaluateSource(src, slug = "inline") {
  const code = stripComments(src);
  return evaluateStory({
    kicks: parseKicksText(code),
    shots: parseShotsText(code),
    src,
    code,
    source: `inline:${slug}`,
  });
}

// ---------- self-test (inline fixtures only — no repo files touched) ----------

function selfTest() {
  console.log("[SHAKE_ZERO SELF-TEST] Exercising inline fixtures (no files) …");
  let n = 0;
  const ok = (name, cond, detail = "") => {
    n += 1;
    assert.ok(cond, `${name} ${detail}`);
    console.log(`[SHAKE_ZERO SELF-TEST] ok (${n}): ${name}`);
  };

  const cleanStory = `
export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 90, light: "night", scene: "jalan", subject: "pak_rt" },
  { id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt" },
];
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB).
// TIDAK ADA shake berkelanjutan di shot mana pun.
export const KICKS: Kick[] = [];
`;

  // (1) Story without kicks passes — and a comment talking about shake
  // must NOT false-positive.
  {
    const r = evaluateSource(cleanStory, "clean");
    ok("story tanpa kicks lolos (KICKS=[])", r.skip === false && r.failures.length === 0, JSON.stringify(r.failures));
  }

  // (2) Story with KICKS entries FAILS.
  {
    const src = cleanStory.replace(
      "export const KICKS: Kick[] = [];",
      `export const KICKS: Kick[] = [
  { t: 2.03, amp: 0.04, dur: 6, motivation: "Hook: Pak RT terkejut saat sadar Budi yang naruh kurma." },
  { t: 51.47, amp: 0.05, dur: 7, motivation: "Tebakan salah: Pak RT yakin hantu kepala rombongan." },
];`,
    );
    const r = evaluateSource(src, "kicks");
    ok("story KICKS=[2 entri] FAIL", r.failures.length === 2, JSON.stringify(r.failures));
    ok("detail FAIL menyebut t + amp kick", r.failures.every((f) => f.detail.includes("t=") && f.detail.includes("amp=")), JSON.stringify(r.failures));
    ok("token FAIL adalah [SHAKE_ZERO]", r.failures.every((f) => f.code === "SHAKE_ZERO"));
  }

  // (3) Story with shakeAmp 0.5 in a shot FAILS.
  {
    const src = cleanStory.replace(
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt" },`,
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt", shakeAmp: 0.5 },`,
    );
    const r = evaluateSource(src, "shakeAmp");
    ok("story shakeAmp 0.5 FAIL", r.failures.length === 1, JSON.stringify(r.failures));
    ok("detail FAIL menyebut field + shot", r.failures[0].detail.includes("shakeAmp") && r.failures[0].detail.includes("S2"), r.failures[0].detail);
  }

  // (4) Missing file -> SKIP (exit 3), via runCli on a nonexistent path.
  {
    const code = runCli(["src/series/does-not-exist-xyz/story.ts"]);
    ok("story.ts tidak ditemukan -> SKIP (exit 3)", code === 3, `got ${code}`);
  }

  // (5) Bonus: shake( call, handheld: true, and zero values pass.
  {
    const src = cleanStory.replace(
      "export const KICKS: Kick[] = [];",
      "export const KICKS: Kick[] = [];\nconst wobble = shake(0.05, 7);",
    );
    const r = evaluateSource(src, "shake-call");
    ok("panggilan shake(0.05) FAIL", r.failures.length === 1 && r.failures[0].detail.includes("shake(0.05"), JSON.stringify(r.failures));
  }
  {
    const src = cleanStory.replace(
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt" },`,
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt", handheld: true },`,
    );
    const r = evaluateSource(src, "handheld-true");
    ok("field handheld: true FAIL", r.failures.length === 1 && r.failures[0].detail.includes("handheld"), JSON.stringify(r.failures));
  }
  {
    const src = cleanStory.replace(
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt" },`,
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt", shakeAmp: 0, handheld: false },`,
    );
    const r = evaluateSource(src, "zero-values");
    ok("shakeAmp: 0 + handheld: false lolos", r.failures.length === 0, JSON.stringify(r.failures));
  }
  {
    // A `roll:` Dutch cant is NOT shake and must not be flagged.
    const src = cleanStory.replace(
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt" },`,
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt", roll: 0.08 },`,
    );
    const r = evaluateSource(src, "roll");
    ok("field roll: 0.08 TIDAK di-flag (di luar scope gate)", r.failures.length === 0, JSON.stringify(r.failures));
  }

  // (9) CORE check — the OLD handheldSway body MUST FAIL (this is the
  // case the pre-fix gate missed: KICKS=[] passed while core swayed).
  {
    const oldCore = `
export function handheldSway(t: number, amp = 0.008): { dp: V3; dl: V3 } {
  return {
    dp: [
      Math.sin(t * 1.73) * amp + Math.sin(t * 3.11) * amp * 0.45,
      Math.cos(t * 1.37) * amp * 0.8 + Math.sin(t * 2.63) * amp * 0.35,
      Math.sin(t * 1.07) * amp * 0.5,
    ],
    dl: [
      Math.cos(t * 1.49) * amp * 0.55,
      Math.sin(t * 1.91) * amp * 0.5,
      0,
    ],
  };
}
export function followTrackShot(opts: { swayAmp?: number; t?: number }): Cam {
  const { swayAmp = 0.011, t = 0 } = opts;
  const sw = handheldSway(t, swayAmp);
  return { pos: [0, 0, 0], look: [0, 0, 0], fov: 46, roll: 0 };
}
`;
    const r = checkCoreSway(oldCore);
    ok("core LAMA (handheldSway nonzero + swayAmp 0.011) FAIL", r.failures.length === 3, JSON.stringify(r.failures));
    ok("detail core FAIL menyebut handheldSway + ZERO SHAKE", r.failures.some((f) => f.detail.includes("handheldSway") && f.detail.includes("ZERO SHAKE")), JSON.stringify(r.failures));
  }

  // (10) CORE check — the NEW zero body MUST PASS.
  {
    const newCore = `
export function handheldSway(t: number, amp = 0): { dp: V3; dl: V3 } {
  return { dp: [0, 0, 0], dl: [0, 0, 0] };
}
export function followTrackShot(opts: { swayAmp?: number; t?: number }): Cam {
  const { swayAmp = 0, t = 0 } = opts;
  const sw = handheldSway(t, swayAmp);
  return { pos: [0, 0, 0], look: [0, 0, 0], fov: 46, roll: 0 };
}
`;
    const r = checkCoreSway(newCore);
    ok("core BARU (handheldSway nol + swayAmp 0) PASS", r.failures.length === 0, JSON.stringify(r.failures));
  }

  // (11) Story-level: direct handheldSway(t, 0.006) FAILs; swayAmp: 0.012 FAILs.
  {
    const src = cleanStory.replace(
      "export const KICKS: Kick[] = [];",
      "export const KICKS: Kick[] = [];\nconst sw = handheldSway(t, 0.006);",
    );
    const r = evaluateSource(src, "story-sway-call");
    ok("story handheldSway(t, 0.006) FAIL", r.failures.length === 1 && r.failures[0].detail.includes("handheldSway(t, 0.006"), JSON.stringify(r.failures));
  }
  {
    const src = cleanStory.replace(
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt" },`,
      `{ id: 2, a: 90, b: 180, light: "night", scene: "jalan", subject: "pak_rt", swayAmp: 0.012 },`,
    );
    const r = evaluateSource(src, "story-swayAmp");
    ok("story swayAmp: 0.012 FAIL", r.failures.length === 1 && r.failures[0].detail.includes("swayAmp"), JSON.stringify(r.failures));
  }

  console.log(`[SHAKE_ZERO SELF-TEST PASS] ${n} case(s) green: clean PASS, KICKS FAIL, shakeAmp FAIL, missing file SKIP, shake( FAIL, handheld:true FAIL, zero values PASS, roll ignored, core OLD FAIL, core NEW PASS, story handheldSway FAIL, story swayAmp FAIL.`);
  return 0;
}

// ---------- CLI ----------

/** Resolve a CLI target: a slug, a story.ts path, or an episode directory. */
export function resolveTarget(target) {
  if (target.endsWith(".ts")) return path.resolve(target);
  const asPath = path.resolve(target);
  if (fs.existsSync(asPath) && fs.statSync(asPath).isDirectory()) {
    return path.join(asPath, "story.ts");
  }
  return path.join(REPO_ROOT, "src", "series", target, "story.ts");
}

function auditEpisode(storyPath) {
  const slug = path.basename(path.dirname(path.resolve(storyPath)));
  if (!fs.existsSync(storyPath)) {
    console.log(`[SHAKE_ZERO SKIP] ${slug}: story.ts not found at ${storyPath} — explicit SKIP (exit 3), not a pass.`);
    return { failures: 0, warnings: 0, skip: true };
  }
  const story = loadStory(storyPath);
  const r = evaluateStory(story);
  // (d) CORE check — runs on every audit, not just self-test: the old
  // gate passed episodes while the shared core still swayed. Core
  // failures are printed ONCE here (not re-printed by the story loop
  // below) and counted in the total.
  const cameraPath = path.join(REPO_ROOT, "src", "core", "camera.ts");
  let coreFailures = [];
  if (fs.existsSync(cameraPath)) {
    const core = checkCoreSway(fs.readFileSync(cameraPath, "utf8"));
    for (const w of core.warnings) console.warn(`[SHAKE_ZERO QA WARN] ${slug}: ${w}`);
    for (const f of core.failures) console.error(`[SHAKE_ZERO FAIL] ${slug}: [${f.code}] ${f.detail}`);
    coreFailures = core.failures;
    r.warnings.push(...core.warnings);
  } else {
    console.warn(`[SHAKE_ZERO QA WARN] ${slug}: src/core/camera.ts not found — core sway check skipped (cannot prove zero).`);
  }
  if (r.skip) {
    console.log(`[SHAKE_ZERO SKIP] ${slug}: no SHOTS table parsed from ${storyPath} — explicit SKIP (exit 3), not a pass.`);
    return { failures: 0, warnings: 0, skip: true };
  }
  const kickCount = Array.isArray(story.kicks) ? story.kicks.length : "?";
  const totalFailures = r.failures.length + coreFailures.length;
  console.log(`[SHAKE_ZERO QA] ${slug}: ${story.shots.length} shot(s), KICKS=${kickCount}, story failures=${r.failures.length}, core handheldSway failures=${coreFailures.length} (source: ${story.source})`);
  for (const w of r.warnings) console.warn(`[SHAKE_ZERO QA WARN] ${slug}: ${w}`);
  for (const f of r.failures) console.error(`[SHAKE_ZERO FAIL] ${slug}: [${f.code}] ${f.detail}`);
  if (totalFailures === 0) {
    console.log(`[SHAKE_ZERO PASS] ${slug}: NOL camera shake — KICKS empty, no shake field > 0, no shake() call with amplitude > 0, core handheldSway returns zero displacement.`);
  } else {
    console.error(`[SHAKE_ZERO FAIL] ${slug}: ${totalFailures} failure(s) — delete every kick / shake field / shake() call; shake is NOL in this season.`);
  }
  return { failures: totalFailures, warnings: r.warnings.length, skip: false };
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) {
    return selfTest();
  }
  const targets = argv.filter((a) => !a.startsWith("--"));
  if (targets.length === 0) {
    console.error("Usage: node scripts/qa_shake_zero.mjs <slug | path/to/story.ts> | --self-test");
    return 2;
  }
  if (targets.length > 1) {
    console.error("[SHAKE_ZERO] this gate audits one episode per run — pass a single <slug | story.ts>.");
    return 2;
  }
  const storyPath = resolveTarget(targets[0]);
  const r = auditEpisode(storyPath);
  if (r.skip) return 3;
  console.log(`[SHAKE_ZERO DONE] failures=${r.failures} warnings=${r.warnings}`);
  return r.failures > 0 ? 1 : 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
