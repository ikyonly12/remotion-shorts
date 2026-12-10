#!/usr/bin/env node
/**
 * [TEXT_CHECKS] — P2 text-only gates: LIP_NULL_SHOCK_VO, ACTION_NOT_STAGED,
 * WALK_STRIDE_ZERO, GAIT_FREQ, GODRAYS_KILLED.
 *
 * Why this gate exists: five defect classes from the ep 5 / remake v2
 * forensics (research_notes/static-bug-detection-20261210/report.md §3
 * #7c/#7d/#9) are all detectable from TEXT alone — no render, no pixels:
 *   1. S29 (pre-fix): Pak RT `lip: null` + `expr: "shock"` (FACE mouth "O")
 *      during narrator VO L13 — mouth wide open while the narrator speaks.
 *   2. Six narrated actions never staged (lift a sandal, creep, scatter
 *      salt, slip, point...) — beatIntent verbs with no matching pose/mode/
 *      prop in the shot's staging.
 *   3. `toon.ts`: `strideX = 0` for mode "walk" (only "run" gets a forward
 *      swing) — the walk-shuffle root cause (L-MUS-043/051).
 *   4. Gait frequency from distance/duration: v2 S7/S18 walk 4 m in 48f @
 *      stride 0.85 → ~2.9 Hz, above the ~2 Hz cap.
 *   5. `hideClouds: true` kills god rays whatever the opacity
 *      (`worldHelpers.ts:471` raysActive requires !hideClouds) — ep 4 set
 *      godRaysOpacity 0.55 AND hideClouds: true (L-MUS-050).
 *
 * Method: pure text/regex parsing of story.ts (SHOTS), world.ts (per-shot
 * actor blocks, locomotionPhase calls, godRaysOpacity/hideClouds options),
 * breakdown.ts (beatIntent), voice/words.json (narrator timing), and
 * src/core/toon.ts (FACE table + strideX line). The FACE expr→mouth map is
 * parsed from toon.ts itself, so the gate tracks the source of truth.
 *
 * Honest limits (documented, not hidden):
 *   - ACTION_NOT_STAGED checks pose/mode/prop TEXT only. It cannot prove a
 *     prop is geometrically parented to a hand (e.g. heldSandal GLB sitting
 *     on the ground while the pose says "two_hand_hold") — that needs the
 *     NDC/raycast gates.
 *   - GAIT_FREQ uses the straight-line start→end distance of each
 *     locomotionPhase call; a curved path would under-count.
 *   - GODRAYS_KILLED evaluates the episode's own option expressions per
 *     shot in a vm sandbox; unknown identifiers degrade to a WARN skip.
 *
 * Usage:
 *   node scripts/qa_text_checks.mjs [--slug <slug>] [--episode-dir <dir>]
 *     [--world <world.ts>] [--story <story.ts>] [--breakdown <breakdown.ts>]
 *     [--words <words.json>] [--toon <toon.ts>]
 *   node scripts/qa_text_checks.mjs --self-test
 *
 * Exit code: 0 = no FAIL (warnings allowed), 1 = any FAIL, 2 = usage/file error.
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FPS = 30;
const GAIT_MAX_HZ = 2.0;
const RAY_OP_THRESHOLD = 0.004; // mirrors worldHelpers.ts raysActive: rayOp > 0.004
const DEFAULT_SLUG = "rombongan-gelap-subuh-v2";

/** Mouth shapes that read as visibly OPEN on camera (FACE[].mouth). */
// Only the ROUND open mouth reads as speaking/gasping on screen (the S29
// defect: shock -> "O" while the narrator talks). grin/smileWide/teeth/laugh
// are deliberate reaction expressions (e.g. happy kids in S35) — flagging
// them would be a false positive, so they are NOT in this set.
const OPEN_MOUTH = new Set(["O", "o"]);

/** Poses that never stage a dynamic action (frozen single step). */
const STATIC_POSES = new Set(["idle", "neutral"]);

/** Verb → what staging evidence proves it (poses / modes / held prop). */
const VERB_RULES = [
  { key: "merayap", re: /merayap/i, evidence: { modes: ["kneel", "crouch", "crawl"], poses: ["crouch", "kneel", "crawl"] } },
  { key: "mengangkat", re: /mengangkat|\bangkat\b/i, evidence: { poses: ["two_hand_hold", "hands_up_shock", "lift"], propsAny: true } },
  // "membalik" only — bare "balik" is ambiguous ("di balik pagar" = behind
  // the fence, not flipping); "membaliknya" still matches via "membalik".
  { key: "membalik", re: /membalik/i, evidence: { poses: ["two_hand_hold", "hands_up_shock"], propsAny: true } },
  // "ditabur" = di- + tabur (passive); "petunjuk" must NOT match "tunjuk" (pe- + tunjuk = noun)
  { key: "menabur", re: /(?:menabur|ditabur|\btabur\b)/i, evidence: { poses: ["point"], propsSub: ["GARAM", "SALT"] } },
  { key: "terpeleset", re: /terpeleset|peleset/i, evidence: { modes: ["fall"], poses: ["fall"] } },
  { key: "menunjuk", re: /menunjuk|(?<![A-Za-z])tunjuk/i, evidence: { poses: ["point"] } },
  { key: "jongkok", re: /jongkok/i, evidence: { modes: ["kneel"], poses: ["crouch", "kneel"] } },
];

// ---------------------------------------------------------------------------
// Small text scanners (string-aware brace/paren matching)
// ---------------------------------------------------------------------------

/** Scan from an opening brace/paren/bracket; return { content, end } (end = index just past the closer). Skips '...' "..." `...` literals. */
function scanBalanced(text, openIdx) {
  const pairs = { "{": "}", "(": ")", "[": "]" };
  const open = text[openIdx];
  const close = pairs[open];
  if (!close) throw new Error(`scanBalanced: not an opener at ${openIdx}: ${JSON.stringify(open)}`);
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
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return { content: text.slice(openIdx + 1, i), end: i + 1 };
    }
    i += 1;
  }
  throw new Error("scanBalanced: unbalanced");
}

/**
 * Scan a whole if/else-if chain starting at its opening "{". Unlike
 * scanBalanced, a "}" that closes one branch does NOT end the scan when
 * it is followed by `else` — the chain continues. Returns the chain body
 * (without the outermost braces) and the end index.
 */
function scanIfChain(text, openIdx) {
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
        return { content: text.slice(openIdx + 1, i), end: i + 1 };
      }
    }
    i += 1;
  }
  throw new Error("scanIfChain: unbalanced");
}

/** Strip line and block comments (string-aware) — for option extraction, where a comment like `hideClouds: true di sini` would otherwise match as code. */
function stripComments(src) {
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

/** Find `key:` then scan its value expression up to the next top-level comma / closing brace. Returns the raw expression string or null. */
function extractOptionExpr(src, key) {
  const re = new RegExp(`\\b${key}\\s*:\\s*`);
  const m = re.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length;
  let depth = 0;
  let j = i;
  while (j < src.length) {
    const ch = src[j];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      j += 1;
      while (j < src.length && src[j] !== q) {
        if (src[j] === "\\") j += 1;
        j += 1;
      }
      j += 1;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth += 1;
    else if (ch === ")" || ch === "]" || ch === "}") {
      if (depth === 0) break;
      depth -= 1;
    } else if (ch === "," && depth === 0) break;
    j += 1;
  }
  return src.slice(i, j).trim();
}

/** Evaluate a small JS expression in a sandbox. Returns { ok, value } / { ok:false, error }. */
function evalExpr(expr, sandbox) {
  try {
    const value = vm.runInNewContext(`(${expr})`, { ...sandbox }, { timeout: 1000 });
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

// ---------------------------------------------------------------------------
// Parsers
// ---------------------------------------------------------------------------

/** Parse the FACE expr→mouth map from src/core/toon.ts (source of truth). */
function parseFaceTable(toonSrc) {
  const idx = toonSrc.indexOf("const FACE");
  if (idx < 0) return null;
  // The first "{" after "const FACE" is the Record<...> TYPE annotation —
  // the value object starts at the "{" after the "=".
  const eq = toonSrc.indexOf("=", idx);
  if (eq < 0) return null;
  const open = toonSrc.indexOf("{", eq);
  const { content } = scanBalanced(toonSrc, open);
  const map = new Map();
  for (const m of content.matchAll(/(\w+):\s*\{[^}]*?mouth:\s*"([^"]+)"[^}]*?\}/g)) {
    map.set(m[1], m[2]);
  }
  return map;
}

/** Parse the SHOTS table from story.ts. */
function parseShots(storySrc) {
  const totalMatch = storySrc.match(/(?:const|let|var)\s+TOTAL\s*=\s*(\d+)/);
  const total = totalMatch ? Number(totalMatch[1]) : null;
  const shots = [];
  const re = /\{\s*id:\s*(\d+),\s*a:\s*(\d+),\s*b:\s*(\d+|TOTAL),\s*light:\s*"([^"]+)",\s*scene:\s*"([^"]+)"(?:,\s*subject:\s*"([^"]+)")?[^}]*\}/g;
  let m;
  while ((m = re.exec(storySrc))) {
    const b = m[3] === "TOTAL" ? total : Number(m[3]);
    if (b == null) continue;
    shots.push({ id: Number(m[1]), a: Number(m[2]), b, light: m[4], scene: m[5], subject: m[6] || "" });
  }
  return shots;
}

/**
 * Split world.ts updateScene into per-shot actor blocks.
 * The actor assembly is one if/else-if chain starting at `if (shotId === 1)`.
 * Returns Map shotId -> block text. Only the chain is scanned, so stray
 * `if (shotId === N)` checks elsewhere in the file cannot leak in.
 */
function splitShotBlocks(worldSrc) {
  const anchor = worldSrc.indexOf("const actors");
  const searchFrom = anchor >= 0 ? anchor : 0;
  const firstIf = /if\s*\(shotId === 1\)\s*\{/.exec(worldSrc.slice(searchFrom));
  if (!firstIf) return new Map();
  const chainOpen = searchFrom + firstIf.index + firstIf[0].length - 1; // index of "{"
  // NOTE: the actor assembly is an if/else-if CHAIN, not one braced block —
  // the "}" closing branch 1 must not end the scan (scanIfChain handles it).
  const { end: chainEnd } = scanIfChain(worldSrc, chainOpen);
  const chain = worldSrc.slice(chainOpen, chainEnd);
  const boundaries = [];
  const re = /\}\s*else if\s*\(shotId === (\d+)\)\s*\{/g;
  let m;
  boundaries.push({ id: 1, start: 0 });
  while ((m = re.exec(chain))) boundaries.push({ id: Number(m[1]), start: m.index + m[0].length });
  const blocks = new Map();
  for (let i = 0; i < boundaries.length; i++) {
    const next = i + 1 < boundaries.length ? boundaries[i + 1].start : chain.length;
    blocks.set(boundaries[i].id, chain.slice(boundaries[i].start, next));
  }
  return blocks;
}

/** Extract mk(...) actor calls from a shot block: { name, poses, exprs, mode, lip, prop }. */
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
    const exprs = [...callText.matchAll(/expr:\s*"([^"]+)"/g)].map((x) => x[1]);
    const modeMatch = callText.match(/mode:\s*"([^"]+)"/);
    const lipMatch = callText.match(/lip:\s*(null|[A-Za-z_$][\w$]*)/);
    const propMatch = callText.match(/prop:\s*([A-Za-z_$][\w$]*|null)/);
    actors.push({
      name: m[1],
      poses,
      exprs,
      mode: modeMatch ? modeMatch[1] : null,
      // lip: literal null (or absent) = unwired; any identifier = wired via lipSyncAt
      lip: lipMatch ? (lipMatch[1] === "null" ? null : lipMatch[1]) : null,
      prop: propMatch ? propMatch[1] : null,
    });
  }
  return actors;
}

/**
 * Symbolic difference of two coordinate expressions. Handles literals
 * ("-11.5"), bare identifiers ("sx"), and "base +/- number" ("sz - 4.0"):
 * same base cancels out, so [sx, sz] -> [sx, sz - 4.0] is a 4.0 m walk
 * even though sx/sz are variables. Returns NaN when unresolvable.
 */
function coordDiff(a, b) {
  const x = a.trim();
  const y = b.trim();
  if (x === y) return 0;
  const nx = Number(x);
  const ny = Number(y);
  if (!Number.isNaN(nx) && !Number.isNaN(ny)) return ny - nx;
  const parse = (s) => {
    const m = s.match(/^(.*?)\s*([+-])\s*([\d.]+)$/);
    if (m) return { base: m[1].trim(), offset: (m[2] === "-" ? -1 : 1) * Number(m[3]) };
    return { base: s, offset: 0 };
  };
  const pa = parse(x);
  const pb = parse(y);
  if (pa.base === pb.base) return pb.offset - pa.offset;
  return NaN;
}

/** Extract locomotionPhase(start, end, u, stride) calls from a shot block. */
function parseWalks(block) {
  const walks = [];
  const re = /locomotionPhase\(\s*\[([^\]]+)\]\s*,\s*\[([^\]]+)\]\s*,\s*[^,]+,\s*([\d.]+)\s*\)/g;
  let m;
  while ((m = re.exec(block))) {
    const sp = m[1].split(",");
    const ep = m[2].split(",");
    if (sp.length < 2 || ep.length < 2) continue;
    const dx = coordDiff(sp[0], ep[0]);
    const dz = coordDiff(sp[1], ep[1]);
    if (Number.isNaN(dx) || Number.isNaN(dz)) continue;
    const dist = Math.hypot(dx, dz);
    walks.push({ dist, stride: Number(m[3]) });
  }
  return walks;
}

/** Parse breakdown.ts beatIntents → [{ text, shots: number[] }]. Ranges from "(S10–S12)" / "S22" mentions. */
function parseBeats(breakdownSrc) {
  const beats = [];
  const re = /beatIntent:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(breakdownSrc))) {
    const text = m[1].replace(/\\"/g, '"').replace(/\\n/g, "\n");
    const shots = new Set();
    for (const r of text.matchAll(/S(\d+)\s*[–\-]\s*S?(\d+)/g)) {
      const a = Number(r[1]);
      const b = Number(r[2]);
      for (let s = Math.min(a, b); s <= Math.max(a, b); s += 1) shots.add(s);
    }
    for (const s of text.matchAll(/(?<![\dA-Za-z])S(\d+)(?!\d)/g)) shots.add(Number(s[1]));
    beats.push({ text, shots: [...shots].sort((a, b) => a - b) });
  }
  return beats;
}

/** Parse voice/words.json → word list. */
function parseWords(wordsJson) {
  const data = JSON.parse(wordsJson);
  return Array.isArray(data) ? data : data.words || [];
}

// ---------------------------------------------------------------------------
// The five checks (pure functions over parsed inputs — unit-testable)
// ---------------------------------------------------------------------------

/**
 * [LIP_NULL_SHOCK_VO] — an on-screen actor whose lip is NOT wired (lip: null
 * or absent) but whose step expr maps to an OPEN mouth, in a shot that
 * overlaps narrator VO. The mouth sits open while the narrator speaks.
 */
function checkLip({ shots, blocks, words, faceTable }) {
  const errors = [];
  const warnings = [];
  if (!faceTable) {
    warnings.push("[LIP_NULL_SHOCK_VO] WARN: FACE table not parsed from toon.ts — lip check skipped");
    return { errors, warnings };
  }
  for (const shot of shots) {
    const startSec = shot.a / FPS;
    const endSec = shot.b / FPS;
    const vo = words.filter(
      (w) =>
        (w.speaker === "narrator" || w.speaker === "narator") &&
        typeof w.s === "number" && typeof w.e === "number" &&
        w.s < endSec && w.e > startSec,
    );
    if (vo.length === 0) continue;
    const actors = parseActors(blocks.get(shot.id) || "");
    for (const actor of actors) {
      if (actor.lip !== null) continue; // wired via lipSyncAt → mouth driven by speech
      for (const expr of actor.exprs) {
        const mouth = faceTable.get(expr);
        if (mouth && OPEN_MOUTH.has(mouth)) {
          errors.push(
            `[LIP_NULL_SHOCK_VO] S${shot.id} actor "${actor.name}": lip: null + expr "${expr}" ` +
              `(FACE mouth "${mouth}" = open) while narrator VO plays ` +
              `(${vo[0].s.toFixed(2)}–${vo[vo.length - 1].e.toFixed(2)}s, line ${vo[0].line ?? "?"}). ` +
              `Wire lip via lipSyncAt or use a closed-mouth expr (e.g. "nervous").`,
          );
          break;
        }
      }
    }
  }
  return { errors, warnings };
}

/** Does one actor's staging satisfy one verb rule's evidence? */
function actorStagesVerb(actor, evidence) {
  if (evidence.modes && actor.mode && evidence.modes.includes(actor.mode)) return true;
  if (evidence.poses && actor.poses.some((p) => evidence.poses.includes(p))) return true;
  if (evidence.propsAny && actor.prop && actor.prop !== "null") return true;
  if (evidence.propsSub && actor.prop) {
    if (evidence.propsSub.some((sub) => actor.prop.toUpperCase().includes(sub))) return true;
  }
  return false;
}

/**
 * [ACTION_NOT_STAGED] — a verb in beatIntent (e.g. "merayap", "menabur")
 * with no actor in the relevant shot(s) staging it. A verb is attributed to
 * the shot(s) named in its clause when present, else to the whole beat range.
 */
function checkAction({ beats, blocks }) {
  const errors = [];
  const warnings = [];
  for (const beat of beats) {
    const clauses = beat.text.split(/\s*—\s*|[.;]\s+/);
    const assigned = []; // { verb, shots }
    for (const clause of clauses) {
      const clauseShots = new Set();
      for (const r of clause.matchAll(/S(\d+)\s*[–\-]\s*S?(\d+)/g)) {
        for (let s = Math.min(+r[1], +r[2]); s <= Math.max(+r[1], +r[2]); s += 1) clauseShots.add(s);
      }
      for (const s of clause.matchAll(/(?<![\dA-Za-z])S(\d+)(?!\d)/g)) clauseShots.add(Number(s[1]));
      for (const rule of VERB_RULES) {
        if (!rule.re.test(clause)) continue;
        assigned.push({
          rule,
          shots: clauseShots.size > 0 ? [...clauseShots].sort((a, b) => a - b) : beat.shots,
          clause: clause.slice(0, 80),
        });
      }
    }
    for (const { rule, shots, clause } of assigned) {
      const staged = shots.some((shotId) => {
        const actors = parseActors(blocks.get(shotId) || "");
        return actors.some((a) => actorStagesVerb(a, rule.evidence));
      });
      if (!staged) {
        errors.push(
          `[ACTION_NOT_STAGED] beat S${shots[0]}–S${shots[shots.length - 1]} verb "${rule.key}": ` +
            `no actor in shot(s) ${shots.join(", ")} stages it ` +
            `(need mode ${rule.evidence.modes ? rule.evidence.modes.join("/") : "—"} / ` +
            `pose ${rule.evidence.poses ? rule.evidence.poses.join("/") : "—"} / ` +
            `prop ${rule.evidence.propsAny ? "held" : rule.evidence.propsSub ? rule.evidence.propsSub.join("/") : "—"}). ` +
            `Clause: "${clause}…"`,
        );
      }
    }
  }
  return { errors, warnings };
}

/**
 * [WALK_STRIDE_ZERO] — toon.ts gives walk zero horizontal stride
 * (`strideX = running ? … : 0`): the foot only lifts, never swings forward.
 */
function checkWalkStride(toonSrc) {
  const errors = [];
  const warnings = [];
  const m = toonSrc.match(/const strideX\s*=\s*([^;]+);/);
  if (!m) {
    warnings.push("[WALK_STRIDE_ZERO] WARN: strideX assignment not found in toon.ts — check skipped");
    return { errors, warnings };
  }
  const expr = m[1].trim();
  const ternary = expr.match(/^(.+?)\?\s*([\s\S]+?)\s*:\s*([\s\S]+)$/);
  if (!ternary) {
    warnings.push(`[WALK_STRIDE_ZERO] WARN: strideX is not a ternary: ${expr.slice(0, 80)}`);
    return { errors, warnings };
  }
  const falseBranch = ternary[3].trim();
  if (falseBranch === "0") {
    errors.push(
      `[WALK_STRIDE_ZERO] toon.ts strideX: non-running branch is 0 — mode "walk" gets ` +
        `vertical lift only, no forward swing (strideX = ${expr}). Walk reads as a shuffle; ` +
        `give walk a horizontal stride like the run branch.`,
    );
  }
  return { errors, warnings };
}

/**
 * [GAIT_FREQ] — gait frequency from each locomotionPhase call:
 * steps = distance / stride; freq = steps / shot duration. FAIL above 2 Hz.
 */
function checkGaitFreq({ shots, blocks }) {
  const errors = [];
  const warnings = [];
  for (const shot of shots) {
    const durSec = (shot.b - shot.a) / FPS;
    if (durSec <= 0) continue;
    for (const walk of parseWalks(blocks.get(shot.id) || "")) {
      if (walk.stride <= 0) continue;
      // Round to 2 decimals BEFORE comparing: hypot(0.6, 0.8) is
      // 1.0000000000000002 in binary, so an exactly-2.00 Hz gait would
      // otherwise FAIL on the 17th decimal.
      const freq = Math.round((walk.dist / walk.stride / durSec) * 100) / 100;
      if (freq > GAIT_MAX_HZ) {
        errors.push(
          `[GAIT_FREQ] S${shot.id}: walk ${walk.dist.toFixed(2)} m @ stride ${walk.stride} in ` +
            `${shot.b - shot.a}f (${durSec.toFixed(2)}s) = ${freq.toFixed(2)} Hz > ${GAIT_MAX_HZ} Hz cap. ` +
            `Lengthen the shot, shorten the path, or lengthen the stride.`,
        );
      }
    }
  }
  return { errors, warnings };
}

/**
 * [GODRAYS_KILLED] — per shot, evaluate the episode's own godRaysOpacity /
 * hideClouds option expressions. FAIL where rays are declared on
 * (opacity > 0.004) but hideClouds is true (raysActive requires !hideClouds).
 * isCutaway/isDay/isDawn are evaluated from the file's own definitions when
 * present, else from light/scene heuristics.
 */
function checkGodrays({ shots, worldSrc }) {
  const errors = [];
  const warnings = [];
  // Strip comments first: a comment like `hideClouds: true di sini membuat`
  // would otherwise match as code and break evaluation.
  const code = stripComments(worldSrc);
  const opacityExpr = extractOptionExpr(code, "godRaysOpacity");
  const hideExpr = extractOptionExpr(code, "hideClouds");
  if (!opacityExpr || !hideExpr) {
    warnings.push("[GODRAYS_KILLED] WARN: godRaysOpacity/hideClouds options not found in world.ts — check skipped");
    return { errors, warnings };
  }
  const defOf = (name, fallback) => {
    const m = code.match(new RegExp(`const ${name}\\s*=\\s*([^;]+);`));
    return m ? m[1].trim() : fallback;
  };
  const cutawayDef = defOf("isCutaway", 'shot.scene.includes("cutaway")');
  const dayDef = defOf("isDay", 'shot.light === "day"');
  const dawnDef = defOf("isDawn", 'shot.light === "dawn"');
  for (const shot of shots) {
    const base = { shot, shotId: shot.id, light: shot.light, opts: {} };
    const evalDef = (expr) => evalExpr(expr, base);
    const cutaway = evalDef(cutawayDef);
    const day = evalDef(dayDef);
    const dawn = evalDef(dawnDef);
    if (!cutaway.ok || !day.ok || !dawn.ok) {
      warnings.push(`[GODRAYS_KILLED] WARN: S${shot.id} could not evaluate shot predicates — skipped (cutaway: ${cutaway.ok ? cutaway.value : cutaway.error}; day: ${day.ok ? day.value : day.error}; dawn: ${dawn.ok ? dawn.value : dawn.error}; defs: ${JSON.stringify({ cutawayDef, dayDef, dawnDef })})`);
      continue;
    }
    const sandbox = { ...base, isCutaway: cutaway.value, isDay: day.value, isDawn: dawn.value };
    const opacity = evalExpr(opacityExpr, sandbox);
    const hide = evalExpr(hideExpr, sandbox);
    if (!opacity.ok || !hide.ok) {
      warnings.push(`[GODRAYS_KILLED] WARN: S${shot.id} could not evaluate ray options (${opacity.ok ? "" : opacity.error}${hide.ok ? "" : hide.error}) — skipped`);
      continue;
    }
    if (typeof opacity.value === "number" && opacity.value > RAY_OP_THRESHOLD && hide.value === true) {
      errors.push(
        `[GODRAYS_KILLED] S${shot.id} (light "${shot.light}", scene "${shot.scene}"): ` +
          `godRaysOpacity ${opacity.value} but hideClouds: true — raysActive is false, ` +
          `so the declared rays NEVER show. Set hideClouds false for this shot or drop the opacity.`,
      );
    }
  }
  return { errors, warnings };
}

// ---------------------------------------------------------------------------
// Episode runner + CLI
// ---------------------------------------------------------------------------

function checkEpisode({ episodeDir, worldSrc, storySrc, breakdownSrc, wordsSrc, toonSrc }) {
  const errors = [];
  const warnings = [];
  const shots = parseShots(storySrc);
  if (shots.length === 0) return { errors: ["[TEXT_CHECKS] story.ts: no SHOTS parsed"], warnings, shots: 0 };
  const blocks = splitShotBlocks(worldSrc);
  const words = parseWords(wordsSrc);
  const faceTable = parseFaceTable(toonSrc);
  for (const fn of [
    () => checkLip({ shots, blocks, words, faceTable }),
    () => checkAction({ beats: parseBeats(breakdownSrc), blocks }),
    () => checkWalkStride(toonSrc),
    () => checkGaitFreq({ shots, blocks }),
    () => checkGodrays({ shots, worldSrc }),
  ]) {
    const r = fn();
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  return { errors, warnings, shots: shots.length };
}

function readOrDie(p, label) {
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
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--slug") slug = args[++i];
    else if (args[i] === "--episode-dir") episodeDir = args[++i];
    else if (args[i] === "--world") over.world = args[++i];
    else if (args[i] === "--story") over.story = args[++i];
    else if (args[i] === "--breakdown") over.breakdown = args[++i];
    else if (args[i] === "--words") over.words = args[++i];
    else if (args[i] === "--toon") over.toon = args[++i];
    else if (args[i].startsWith("--")) {
      console.error(`[TEXT_CHECKS] unknown flag ${args[i]}`);
      return 2;
    }
  }
  const dir = episodeDir || path.join(REPO_ROOT, "src", "series", slug);
  const worldSrc = readOrDie(over.world || path.join(dir, "world.ts"), "world.ts");
  const storySrc = readOrDie(over.story || path.join(dir, "story.ts"), "story.ts");
  const breakdownSrc = readOrDie(over.breakdown || path.join(dir, "breakdown.ts"), "breakdown.ts");
  const wordsSrc = readOrDie(over.words || path.join(dir, "voice", "words.json"), "words.json");
  const toonSrc = readOrDie(over.toon || path.join(REPO_ROOT, "src", "core", "toon.ts"), "toon.ts");
  const missing = [
    ["world.ts", worldSrc],
    ["story.ts", storySrc],
    ["breakdown.ts", breakdownSrc],
    ["words.json", wordsSrc],
    ["toon.ts", toonSrc],
  ].filter(([, v]) => v == null);
  if (missing.length > 0) {
    console.error(`[TEXT_CHECKS] missing files: ${missing.map(([n]) => n).join(", ")} (slug ${slug})`);
    return 2;
  }
  const { errors, warnings, shots } = checkEpisode({ episodeDir: dir, worldSrc, storySrc, breakdownSrc, wordsSrc, toonSrc });
  for (const w of warnings) console.log(w);
  for (const e of errors) console.error(e);
  console.log(`[TEXT_CHECKS] ${shots} shots: ${errors.length} FAIL, ${warnings.length} warnings`);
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

  const face = new Map([["shock", "O"], ["nervous", "wave"], ["neutral", "dash"], ["grin", "grin"]]);
  const mkStory = (shots) =>
    `export const SHOTS = [\n${shots.map((s) => `  { id: ${s.id}, a: ${s.a}, b: ${s.b}, light: "${s.light}", scene: "${s.scene}", subject: "${s.subject}" },`).join("\n")}\n];\n`;
  const mkWorld = (blocks) =>
    `const actors = [];\nif (shotId === 1) {\n${blocks[1] || ""}\n${Object.entries(blocks).filter(([k]) => k !== "1").map(([id, b]) => `} else if (shotId === ${id}) {\n${b}`).join("\n")}\n}\n`;

  // --- LIP ---
  {
    const story = mkStory([
      { id: 1, a: 0, b: 60, light: "night", scene: "jalan", subject: "pak_rt" },
      { id: 2, a: 60, b: 120, light: "night", scene: "jalan", subject: "pak_rt" },
    ]);
    const world = mkWorld({
      1: `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }], prop: null, lip: null }));`,
      2: `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "shock" }], prop: null, lip: lipPakRt }));`,
    });
    const words = [
      { word: "Hantu", s: 0.5, e: 0.9, speaker: "narrator", line: 1 },
      { word: "Hai", s: 2.5, e: 2.9, speaker: "pak_rt", line: 0 },
    ];
    const r = checkLip({ shots: parseShots(story), blocks: splitShotBlocks(world), words, faceTable: face });
    check("LIP: lip null + shock + narrator VO fails", r.errors.some((e) => e.includes("S1") && e.includes("[LIP_NULL_SHOCK_VO]")), JSON.stringify(r.errors));
    check("LIP: wired lip passes (S2 not flagged)", !r.errors.some((e) => e.includes("S2")), JSON.stringify(r.errors));
    const r2 = checkLip({
      shots: parseShots(story),
      blocks: splitShotBlocks(mkWorld({ 1: `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }], prop: null, lip: null }));` })),
      words,
      faceTable: face,
    });
    check("LIP: closed-mouth expr (nervous/wave) passes", r2.errors.length === 0, JSON.stringify(r2.errors));
  }

  // --- ACTION ---
  {
    const mkBeat = (text) => [{ text, shots: [22] }];
    const creepFail = mkWorld({ 1: `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, mode: "walk" }));` });
    // shot 22 block needs its own fixture: reuse splitShotBlocks on a world whose chain starts at 1 — instead test via direct blocks map
    const blocksFail = new Map([[22, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, mode: "walk" }));`]]);
    const r = checkAction({ beats: mkBeat("Lalu LOOK merayap ke titik sosok (S22, tanpa kata)."), blocks: blocksFail });
    check("ACTION: merayap + idle/walk fails", r.errors.some((e) => e.includes("merayap")), JSON.stringify(r.errors));
    const blocksPass = new Map([[22, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }], prop: null, lip: null, mode: "kneel" }));`]]);
    const r2 = checkAction({ beats: mkBeat("Lalu LOOK merayap ke titik sosok (S22, tanpa kata)."), blocks: blocksPass });
    check("ACTION: merayap + kneel passes", r2.errors.length === 0, JSON.stringify(r2.errors));
    const blocksNoActor = new Map([[28, `// Salt-line macro — no actors.`]]);
    const r3 = checkAction({ beats: [{ text: "Lalu S28: garis garam putih TERLIHAT ditabur.", shots: [28] }], blocks: blocksNoActor });
    check("ACTION: menabur + no actor fails", r3.errors.some((e) => e.includes("menabur")), JSON.stringify(r3.errors));
    const blocksTabur = new Map([[28, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "point", expr: "neutral" }], prop: GARAM_ONLY_PROP, propHand: "right", lip: null, mode: "kneel" }));`]]);
    const r4 = checkAction({ beats: [{ text: "Lalu S28: garis garam putih TERLIHAT ditabur.", shots: [28] }], blocks: blocksTabur });
    check("ACTION: menabur + point + GARAM prop passes", r4.errors.length === 0, JSON.stringify(r4.errors));
    const blocksSlip = new Map([[29, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "nervous" }], prop: null, lip: null, mode: "fall" }));`]]);
    const r5 = checkAction({ beats: [{ text: "Pak RT menginjak garis garamnya sendiri, terpeleset kecil.", shots: [29] }], blocks: blocksSlip });
    check("ACTION: terpeleset + fall passes", r5.errors.length === 0, JSON.stringify(r5.errors));
    const r6 = checkAction({ beats: [{ text: "Pak RT menginjak garis garamnya sendiri, terpeleset kecil.", shots: [29] }], blocks: new Map([[29, `actors.push(mk("pak_rt", 0, 0, OUTFIT, { steps: [{ afterSec: 0, pose: "idle", expr: "shock" }], prop: null, lip: null }));`]]) });
    check("ACTION: terpeleset + no fall fails", r6.errors.some((e) => e.includes("terpeleset")), JSON.stringify(r6.errors));
    const r7 = checkAction({ beats: [{ text: "Petunjuk semusim: tasbih = petunjuk ep 5 (kotak dibuka awal Ramadan).", shots: [15] }], blocks: new Map([[15, ``]]) });
    check("ACTION: 'petunjuk' (noun) does not trigger menunjuk", r7.errors.length === 0, JSON.stringify(r7.errors));
    const r8 = checkAction({ beats: [{ text: "SETUP CLUE 2 (S16–S17): Pak RT ngumpet di balik pagar, sarung di kepala.", shots: [16, 17] }], blocks: new Map([[16, ``], [17, ``]]) });
    check("ACTION: 'di balik pagar' (behind) does not trigger membalik", r8.errors.length === 0, JSON.stringify(r8.errors));
  }

  // --- WALK_STRIDE_ZERO ---
  {
    const bad = `const L = running ? lift * 1.15 : mode === "walk" ? lift * 0.65 : 0;\nconst strideX = running ? Math.cos(two * (phase + ph)) * 24 * u : 0;`;
    check("WALK: strideX false-branch 0 fails", checkWalkStride(bad).errors.some((e) => e.includes("[WALK_STRIDE_ZERO]")));
    const good = `const strideX = running ? Math.cos(two * (phase + ph)) * 24 * u : Math.cos(two * (phase + ph)) * 12 * u;`;
    check("WALK: walk stride nonzero passes", checkWalkStride(good).errors.length === 0);
  }

  // --- GAIT_FREQ ---
  {
    const story = mkStory([{ id: 7, a: 410, b: 458, light: "night", scene: "jalan", subject: "rombongan" }]);
    const blocks = new Map([[7, `const pos = locomotionPhase([1.0, -8.0], [1.0, -12.0], walkU, 0.85);`]]);
    const r = checkGaitFreq({ shots: parseShots(story), blocks });
    check("GAIT: 4m/0.85/48f = 2.94 Hz fails", r.errors.some((e) => e.includes("2.94")), JSON.stringify(r.errors));
    const blocks2 = new Map([[7, `const pos = locomotionPhase([1.5, -11.5], [1.5, -12.5], uShot, 1.15);`]]);
    const story2 = mkStory([{ id: 7, a: 0, b: 97, light: "night", scene: "jalan", subject: "pak_rt" }]);
    const r2 = checkGaitFreq({ shots: parseShots(story2), blocks: blocks2 });
    check("GAIT: 1m/1.15/97f = 0.27 Hz passes", r2.errors.length === 0, JSON.stringify(r2.errors));
    const blocks3 = new Map([[7, `const pos = locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85);`]]);
    const r3 = checkGaitFreq({ shots: parseShots(story), blocks: blocks3 });
    check("GAIT: variable coords [sx,sz]->[sx,sz-4.0]/0.85/48f = 2.94 Hz fails", r3.errors.some((e) => e.includes("2.94")), JSON.stringify(r3.errors));
    const blocks4 = new Map([[22, `const pos = locomotionPhase([-1.2, -12.8], [-0.6, -12.0], clamp01(uShot), 0.5);`]]);
    const story4 = mkStory([{ id: 22, a: 1340, b: 1370, light: "night", scene: "jalan", subject: "pak_rt" }]);
    const r4 = checkGaitFreq({ shots: parseShots(story4), blocks: blocks4 });
    check("GAIT: exactly 2.00 Hz (1m/0.5/30f) passes — boundary, not over", r4.errors.length === 0, JSON.stringify(r4.errors));
  }

  // --- GODRAYS_KILLED ---
  {
    const worldBad = `const isCutaway = shot.scene === "cutaway_subuh";\nconst isDay = shot.light === "day";\nconst opts = { godRaysOpacity: isCutaway ? 0 : isDay ? 0.7 : 0, hideClouds: true };`;
    const shots = [
      { id: 37, a: 0, b: 30, light: "day", scene: "jalan", subject: "sandal" },
      { id: 1, a: 30, b: 60, light: "night", scene: "jalan", subject: "pak_rt" },
    ];
    const r = checkGodrays({ shots, worldSrc: worldBad });
    check("GODRAYS: opacity 0.7 + hideClouds true fails on day shot", r.errors.some((e) => e.includes("S37") && e.includes("[GODRAYS_KILLED]")), JSON.stringify(r.errors));
    check("GODRAYS: night shot (opacity 0) not flagged", !r.errors.some((e) => e.includes("S1 ")), JSON.stringify(r.errors));
    const worldGood = `const isCutaway = shot.scene === "cutaway_subuh";\nconst isDay = shot.light === "day";\nconst opts = { godRaysOpacity: isCutaway ? 0 : isDay ? 0.7 : 0, hideClouds: isCutaway || light === "night" };`;
    const r2 = checkGodrays({ shots, worldSrc: worldGood });
    check("GODRAYS: opacity 0.7 + hideClouds false passes", r2.errors.length === 0, JSON.stringify(r2.errors));
  }

  // --- FACE parse ---
  {
    const toon = `const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {\n  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },\n  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },\n};`;
    const map = parseFaceTable(toon);
    check("FACE: shock maps to O", map && map.get("shock") === "O");
    check("FACE: nervous maps to wave", map && map.get("nervous") === "wave");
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
