#!/usr/bin/env node
/**
 * Edit-list / dissolve QA gate (Stikman-3D serapan P0-5, 2026-12-12).
 *
 * Code-only audit of a story.ts SHOTS table: builds the explicit edit list
 * (one row per boundary: frame, from->to, kind, dissolve frames) and checks
 * the dissolve discipline absorbed from the Stikman analysis
 * (viral-kampung/stikman-parts/1-kamera-set.md §1.4 + 5-render-asset-skill.md
 * §1.2, guide rules: dissolve 8f default / 11f calm, visibility PAD ±6f,
 * teleport only on hard cut/whip, never dissolve two framings of the same
 * person without a >30° angle change, readable insert >= 1s).
 *
 * RELATION TO OUR EXISTING CAPS (do not weaken): src/core/camera.ts already
 * has RULE_B_DEFAULT_DISSOLVE_FRAMES=12, MIN=4, MAX=15 ([TRANSITION_GHOSTING]
 * above 15f, root-caused from the ep08 ghost face). Stikman's 8/11f sit
 * INSIDE our [4,15] band and are STRICTER than our 12f default. This gate
 * therefore: hard-FAILs >15f / <4f (existing cap, unchanged), treats 8f
 * (default) / 11f (calm) as the target, and WARNs on 12-15f
 * ([EDIT_DISSOLVE_OVER_CALM]) instead of failing shipped episodes — moving
 * the camera.ts default 12->8 is a separate, evidence-gated decision this
 * file does not make. smoothDissolveShots' legacy default is already 8f.
 *
 * Declared fields read per shot (all optional, future-proof):
 *   transition: "dissolve"|"cut"|"whip"|"calm", dissolveFrames, xfade,
 *   dissolveKind: "default"|"calm", subject, scene,
 *   angleDeg|camAngleDeg|azimuthDeg (camera azimuth, degrees),
 *   padFrames|visibilityPad|visPad (visibility pad around dissolves),
 *   teleport: true | teleports: ["adi", ...] (actor jumps at this cut),
 *   teleport: false | teleports: [] (explicit: NO actor jumps at this edit),
 *   zoneChange: true (declared zone/location change across this edit —
 *     e.g. Emak pindah antar-zona lewat cross dissolve per naskah Rumah
 *     Emak; legal ONLY when the subject changes, same-subject zoneChange
 *     would double the actor mid-blend and FAILs),
 *   insert: true | kind: "insert" (readable insert shot).
 * Inserts are also INFERRED from `macroInsertShot(...)` inside a
 * `case N:` / `shotId === N` block of cameraFor — that is how Season C
 * declares them today, so the check is real on shipped episodes.
 *
 * Honesty rules: what the SHOTS table cannot prove is WARN, never fake
 * PASS — undeclared PAD and undeclared teleport are aggregated warnings
 * ([EDIT_PAD_UNDECLARED] / [EDIT_TELEPORT_UNDECLARED]); actor positions in
 * world.ts are NOT parsed here. A same-subject dissolve with NO declared
 * angle FAILs: the rule is "hard cut OR >30°", and absence of the angle is
 * absence of the evidence (subject label is the proxy for "same person").
 *
 * Usage:
 *   node scripts/qa_edit_list.mjs <story.ts> [more...] [--json] [--warn-only]
 *   node scripts/qa_edit_list.mjs --self-test
 * Exit: 0 pass (warnings allowed), 1 violations, 2 usage/IO/parse error.
 * --warn-only downgrades violations to warnings (probation wiring mode,
 * cf. preflight probation rule); the report still prints every finding.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export const FPS = 30;
export const DISSOLVE_DEFAULT_FRAMES = 8; // Stikman default
export const DISSOLVE_CALM_FRAMES = 11; // Stikman calm
export const OUR_DEFAULT_FRAMES = 12; // camera.ts RULE_B_DEFAULT_DISSOLVE_FRAMES
export const DISSOLVE_MIN_FRAMES = 4; // camera.ts RULE_B_DISSOLVE_MIN_FRAMES
export const DISSOLVE_MAX_FRAMES = 15; // camera.ts RULE_B_DISSOLVE_MAX_FRAMES (hard cap)
export const PAD_FRAMES = 6; // visibility pad each side of a dissolve
export const SAME_SUBJECT_MIN_ANGLE_DEG = 30;
export const INSERT_MIN_FRAMES = FPS; // readable insert >= 1s

// ---------- static parsing (robust secukupnya, same style as qa_transitions) ----------

function matchedSlice(txt, from, open, close) {
  const start = txt.indexOf(open, from);
  if (start === -1) return null;
  let depth = 0, quote = null, escaped = false;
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
    else if (ch === close && --depth === 0) return txt.slice(start, i + 1);
  }
  return null;
}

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
  const m = body.match(new RegExp(`\\b${key}:\\s*"([^"]+)"`)) || body.match(new RegExp(`\\b${key}:\\s*'([^']+)'`));
  return m ? m[1] : undefined;
};
const numField = (body, key) => {
  const m = body.match(new RegExp(`\\b${key}:\\s*(-?\\d+(?:\\.\\d+)?)`));
  return m ? Number(m[1]) : undefined;
};
const boolField = (body, key) => (new RegExp(`\\b${key}:\\s*true`).test(body) ? true : undefined);

/** Shot ids whose cameraFor block uses macroInsertShot (Season C insert style). */
export function inferInsertShotIds(txt) {
  const ids = new Set();
  const markers = [...txt.matchAll(/\bcase\s+(\d+)\s*:|\bshotId\s*===\s*(\d+)/g)];
  markers.forEach((m, i) => {
    const end = i + 1 < markers.length ? markers[i + 1].index : txt.length;
    if (txt.slice(m.index, end).includes("macroInsertShot")) ids.add(Number(m[1] ?? m[2]));
  });
  return ids;
}

export function parseStory(txt) {
  const totalM = txt.match(/\bexport const TOTAL(?:_FRAMES)?\s*(?::[^=]+)?=\s*(\d+)/);
  const total = totalM ? Number(totalM[1]) : undefined;
  const insertIds = inferInsertShotIds(txt);
  let shots = [];
  let smoothDefault = false;

  const decl = txt.search(/\bSHOTS\b[^=]*=/);
  if (decl !== -1) {
    const eq = txt.indexOf("=", decl);
    const arr = matchedSlice(txt, eq, "[", "]");
    if (arr) {
      smoothDefault = /smoothDissolveShots\s*\(/.test(txt.slice(eq, txt.indexOf("[", eq)));
      shots = topLevelObjects(arr)
        .map((body) => {
          const teleportsM = body.match(/\bteleports:\s*\[([^\]]*)\]/);
          const id = numField(body, "id");
          return {
            id,
            a: numField(body, "a"),
            b: numField(body, "b"),
            scene: strField(body, "scene"),
            subject: strField(body, "subject"),
            transition: strField(body, "transition"),
            dissolveKind: strField(body, "dissolveKind"),
            dissolveFrames: numField(body, "dissolveFrames"),
            xfade: numField(body, "xfade"),
            angleDeg: numField(body, "angleDeg") ?? numField(body, "camAngleDeg") ?? numField(body, "azimuthDeg"),
            padFrames: numField(body, "padFrames") ?? numField(body, "visibilityPad") ?? numField(body, "visPad"),
            teleport: /\bteleport:\s*true/.test(body) ? true
              : /\bteleport:\s*false/.test(body) ? false
              : teleportsM ? Boolean(teleportsM[1].trim()) : undefined,
            zoneChange: boolField(body, "zoneChange"),
            insert:
              boolField(body, "insert") ??
              (strField(body, "kind") === "insert" ? true : undefined) ??
              (id !== undefined && insertIds.has(id) ? true : undefined),
            insertInferred: id !== undefined && insertIds.has(id) && !boolField(body, "insert"),
          };
        })
        .filter((s) => s.id !== undefined);
    }
  }
  if (shots.length === 0) {
    // TIMINGS record style: { N: { a, b, xfade? }, ... }
    const tDecl = txt.search(/\bTIMINGS\b[^=]*=/);
    if (tDecl !== -1) {
      const rec = matchedSlice(txt, txt.indexOf("=", tDecl), "{", "}");
      if (rec) {
        shots = [...rec.matchAll(/(\d+):\s*\{([^}]*)\}/g)].map((m) => ({
          id: Number(m[1]),
          a: numField(m[2], "a"),
          b: numField(m[2], "b"),
          xfade: numField(m[2], "xfade"),
        }));
      }
    }
  }
  shots.sort((x, y) => (x.a ?? 0) - (y.a ?? 0) || x.id - y.id);
  return { shots, total, smoothDefault };
}

/** Effective incoming transition for shot idx: {kind, frames}. Mirrors camera.ts precedence. */
export function effectiveTransition(shot, idx, smoothDefault = false) {
  if (idx === 0) return { kind: "start", frames: 0 };
  if (shot.transition === "cut") return { kind: "cut", frames: 0 };
  if (shot.transition === "whip") return { kind: "whip", frames: 0 };
  if (shot.transition === "calm") return { kind: "dissolve", frames: shot.dissolveFrames ?? DISSOLVE_CALM_FRAMES, calm: true };
  if (shot.transition === "dissolve") {
    const calm = shot.dissolveKind === "calm";
    return {
      kind: "dissolve",
      frames: shot.dissolveFrames ?? (calm ? DISSOLVE_CALM_FRAMES : OUR_DEFAULT_FRAMES),
      calm,
      declaredFrames: shot.dissolveFrames !== undefined,
    };
  }
  if (shot.xfade !== undefined) return shot.xfade > 0 ? { kind: "dissolve", frames: shot.xfade, legacy: true } : { kind: "cut", frames: 0 };
  if (smoothDefault) return { kind: "dissolve", frames: DISSOLVE_DEFAULT_FRAMES, legacy: true };
  return { kind: "cut", frames: 0, undeclared: true };
}

const angleDelta = (x, y) => {
  const d = Math.abs(x - y) % 360;
  return d > 180 ? 360 - d : d;
};

// ---------- validator (pure; self-test drives this directly) ----------

export function validateEditList(shots, total, { smoothDefault = false } = {}) {
  const violations = [];
  const warnings = [];
  const edits = [];
  const fail = (tag, msg) => violations.push(`[${tag}] ${msg}`);
  const warn = (tag, msg) => warnings.push(`[${tag}] ${msg}`);

  if (!shots.length) {
    fail("EDIT_NO_SHOTS", "no parseable SHOTS table — edit list cannot be built");
    return { violations, warnings, edits };
  }

  // Coverage: shots tile [0, total] with no gap/overlap.
  const seenIds = new Set();
  shots.forEach((s, i) => {
    if (seenIds.has(s.id)) fail("EDIT_DUP_ID", `shot id ${s.id} appears twice`);
    seenIds.add(s.id);
    if (s.a === undefined || s.b === undefined) {
      fail("EDIT_UNPARSEABLE_RANGE", `shot ${s.id}: a/b not numeric literals — coverage unverifiable`);
      return;
    }
    if (!Number.isInteger(s.a) || !Number.isInteger(s.b)) fail("EDIT_NON_INTEGER", `shot ${s.id}: a=${s.a} b=${s.b} must be integer frames`);
    if (s.b <= s.a) fail("EDIT_EMPTY_SHOT", `shot ${s.id}: b (${s.b}) <= a (${s.a})`);
    if (i === 0 && s.a !== 0) fail("EDIT_COVERAGE_GAP", `first shot ${s.id} starts at f${s.a}, not f0 — frames 0..${s.a - 1} uncovered`);
    if (i > 0 && shots[i - 1].b !== undefined) {
      const prev = shots[i - 1];
      if (s.a > prev.b) fail("EDIT_COVERAGE_GAP", `gap f${prev.b}..${s.a - 1} between shot ${prev.id} (b=${prev.b}) and shot ${s.id} (a=${s.a})`);
      if (s.a < prev.b) fail("EDIT_COVERAGE_OVERLAP", `shot ${s.id} starts f${s.a} before shot ${prev.id} ends f${prev.b} (${prev.b - s.a}f overlap)`);
    }
  });
  const last = shots[shots.length - 1];
  if (total === undefined) warn("EDIT_TOTAL_UNDECLARED", "no numeric TOTAL/TOTAL_FRAMES literal — end-of-timeline coverage unverifiable");
  else if (last.b !== undefined && last.b !== total)
    fail("EDIT_COVERAGE_TOTAL", `last shot ${last.id} ends f${last.b} but TOTAL=${total} (${total - last.b > 0 ? `${total - last.b}f uncovered at end` : `${last.b - total}f past TOTAL`})`);

  // Per-boundary edit list + dissolve discipline.
  let padUndeclared = 0;
  let teleportUndeclared = 0;
  shots.forEach((s, i) => {
    const t = effectiveTransition(s, i, smoothDefault);
    if (i === 0) {
      if (s.transition !== undefined) warn("EDIT_FIRST_SHOT_TRANSITION", `shot ${s.id}: transition "${s.transition}" on first shot is ignored (no incoming cut)`);
      return;
    }
    const prev = shots[i - 1];
    const delta = prev.angleDeg !== undefined && s.angleDeg !== undefined ? angleDelta(prev.angleDeg, s.angleDeg) : undefined;
    edits.push({
      frame: s.a, from: prev.id, to: s.id, kind: t.kind, frames: t.frames,
      fromSubject: prev.subject ?? null, toSubject: s.subject ?? null, angleDeltaDeg: delta ?? null,
    });

    if (t.kind === "dissolve") {
      if (t.frames > DISSOLVE_MAX_FRAMES)
        fail("EDIT_DISSOLVE_CAP", `shot ${s.id}: dissolve ${t.frames}f exceeds our ${DISSOLVE_MAX_FRAMES}f hard cap (camera.ts [TRANSITION_GHOSTING]) — use ${DISSOLVE_DEFAULT_FRAMES}f default / ${DISSOLVE_CALM_FRAMES}f calm`);
      else if (t.frames < DISSOLVE_MIN_FRAMES)
        fail("EDIT_DISSOLVE_TOO_SHORT", `shot ${s.id}: dissolve ${t.frames}f below ${DISSOLVE_MIN_FRAMES}f minimum — reads as a pop; use 0 (cut) or >=${DISSOLVE_MIN_FRAMES}f`);
      else if (t.calm && t.frames !== DISSOLVE_CALM_FRAMES)
        fail("EDIT_DISSOLVE_CALM_MISMATCH", `shot ${s.id}: declared calm but dissolve is ${t.frames}f, calm is ${DISSOLVE_CALM_FRAMES}f`);
      else if (s.dissolveKind === "default" && t.frames !== DISSOLVE_DEFAULT_FRAMES)
        fail("EDIT_DISSOLVE_DEFAULT_MISMATCH", `shot ${s.id}: declared default dissolve but ${t.frames}f, default is ${DISSOLVE_DEFAULT_FRAMES}f`);
      else if (t.frames > DISSOLVE_CALM_FRAMES)
        warn("EDIT_DISSOLVE_OVER_CALM", `shot ${s.id}: dissolve ${t.frames}f is legal under our ${DISSOLVE_MAX_FRAMES}f cap but longer than Stikman calm ${DISSOLVE_CALM_FRAMES}f (default ${DISSOLVE_DEFAULT_FRAMES}f) — ghosting risk, prefer ${DISSOLVE_DEFAULT_FRAMES}/${DISSOLVE_CALM_FRAMES}f`);
      // Handles: dissolve window is centered on the cut (layersAt ±frames/2);
      // it must fit inside both neighbours (Stikman: max 2*len-2, else cut).
      const prevLen = prev.b - prev.a, len = s.b - s.a;
      if (Number.isFinite(prevLen) && Number.isFinite(len) && t.frames > 2 * Math.min(prevLen, len) - 2)
        fail("EDIT_DISSOLVE_NO_HANDLE", `shot ${s.id}: dissolve ${t.frames}f does not fit neighbours (shot ${prev.id} ${prevLen}f, shot ${s.id} ${len}f; max ${2 * Math.min(prevLen, len) - 2}f) — shorten dissolve or lengthen shots`);
      // Same person/subject framing: hard cut or >30° angle change.
      if (prev.subject && s.subject && prev.subject === s.subject) {
        if (delta === undefined)
          fail("EDIT_DISSOLVE_SAME_SUBJECT", `shot ${prev.id}->${s.id}: dissolve between two framings of "${s.subject}" with no declared angleDeg — declare angleDeg proving >${SAME_SUBJECT_MIN_ANGLE_DEG}° change, or hard-cut (same person doubles for ${t.frames}f)`);
        else if (delta <= SAME_SUBJECT_MIN_ANGLE_DEG)
          fail("EDIT_DISSOLVE_SAME_SUBJECT", `shot ${prev.id}->${s.id}: dissolve between two framings of "${s.subject}" with only ${delta}° angle change (need >${SAME_SUBJECT_MIN_ANGLE_DEG}°) — hard-cut instead`);
      }
      // PAD visibility ±6f (and at least half the dissolve window).
      const needPad = Math.max(PAD_FRAMES, Math.ceil(t.frames / 2));
      for (const side of [prev, s]) {
        if (side.padFrames === undefined) padUndeclared++;
        else if (side.padFrames < needPad)
          fail("EDIT_PAD_TOO_SMALL", `shot ${side.id}: padFrames=${side.padFrames} < ${needPad} needed around the ${t.frames}f dissolve into shot ${s.id} (PAD ±${PAD_FRAMES}f: who enters/leaves via dissolve must be visible ${PAD_FRAMES}f early/late)`);
      }
    }

    // Teleport only on hard cut / whip. A declared zoneChange (actors
    // reposition between zones across a dissolve, subject changes) is
    // the legal Rumah Emak pattern, not a teleport; teleport:false is
    // an explicit "no actor jumps here" declaration. Only a shot with
    // NEITHER declaration is unverifiable.
    if (s.zoneChange) {
      if (prev.subject && s.subject && prev.subject === s.subject)
        fail("EDIT_ZONECHANGE_SAME_SUBJECT", `shot ${prev.id}->${s.id}: zoneChange declared but subject stays "${s.subject}" — the actor would double mid-blend; zone change needs a subject/location change or a hard cut`);
    } else if (s.teleport) {
      if (t.kind === "dissolve")
        fail("EDIT_TELEPORT_IN_DISSOLVE", `shot ${s.id}: teleport declared but incoming edit is a ${t.frames}f dissolve — teleport only on hard cut/whip, never mid-blend (declared zone change with subject change = zoneChange: true)`);
    } else if (s.teleport === undefined) teleportUndeclared++;
  });

  // Readable inserts: >=1s, hard cut on both sides.
  shots.forEach((s, i) => {
    if (!s.insert) return;
    const len = s.b - s.a;
    const label = `insert shot ${s.id}${s.insertInferred ? " (inferred macroInsertShot)" : ""}`;
    if (Number.isFinite(len) && len < INSERT_MIN_FRAMES)
      fail("EDIT_INSERT_TOO_SHORT", `${label}: ${len}f < ${INSERT_MIN_FRAMES}f (1s) — a readable insert must hold >=1s`);
    const inT = effectiveTransition(s, i, smoothDefault);
    if (i > 0 && inT.kind === "dissolve")
      fail("EDIT_INSERT_DISSOLVE_IN", `${label}: enters via ${inT.frames}f dissolve — readable insert needs hard cut on both sides`);
    if (i + 1 < shots.length) {
      const outT = effectiveTransition(shots[i + 1], i + 1, smoothDefault);
      if (outT.kind === "dissolve")
        fail("EDIT_INSERT_DISSOLVE_OUT", `${label}: exits via ${outT.frames}f dissolve into shot ${shots[i + 1].id} — readable insert needs hard cut on both sides`);
    }
  });

  if (padUndeclared > 0)
    warn("EDIT_PAD_UNDECLARED", `${padUndeclared} dissolve-side shot(s) declare no padFrames — ±${PAD_FRAMES}f visibility PAD unverifiable from story.ts (declare padFrames: ${PAD_FRAMES} once world visibility honours it; NOT a pass)`);
  if (teleportUndeclared > 0 && edits.some((e) => e.kind === "dissolve"))
    warn("EDIT_TELEPORT_UNDECLARED", `${teleportUndeclared} incoming shot(s) declare neither teleport/teleports nor zoneChange — actor jumps at dissolves unverifiable code-only (world.ts positions not parsed; declare teleport: false, teleport: true on cut/whip, or zoneChange: true on the incoming shot; NOT a pass)`);

  return { violations, warnings, edits };
}

// ---------- self-test (inline fixtures, FAIL + PASS per rule) ----------

function selfTest() {
  const tags = (r) => r.violations.map((v) => v.match(/\[([A-Z_]+)\]/)[1]);
  const has = (r, tag) => tags(r).includes(tag);

  // PASS fixture: coverage exact, 8f default + 11f calm, same-subject
  // dissolve with 45° declared, PAD 6, teleport on whip, insert 30f hard cuts.
  const pass = validateEditList(
    [
      { id: 1, a: 0, b: 60, subject: "adi", angleDeg: 0, padFrames: 6 },
      { id: 2, a: 60, b: 120, subject: "adi", angleDeg: 45, padFrames: 6, transition: "dissolve", dissolveFrames: 8 },
      { id: 3, a: 120, b: 150, subject: "tasbih", insert: true, transition: "cut" },
      { id: 4, a: 150, b: 220, subject: "bu_ratna", padFrames: 6, transition: "cut" },
      { id: 5, a: 220, b: 300, subject: "pak_rt", padFrames: 6, transition: "calm" },
      { id: 6, a: 300, b: 360, subject: "adi", teleport: true, transition: "whip" },
    ],
    360,
  );
  assert.equal(pass.violations.length, 0, `PASS fixture must pass, got: ${pass.violations.join(" | ")}`);
  assert.equal(pass.edits.length, 5);
  assert.equal(pass.edits[3].frames, 11, "calm resolves to 11f");

  const base = (over) => [
    { id: 1, a: 0, b: 60, subject: "adi", padFrames: 6 },
    { id: 2, a: 60, b: 120, subject: "bu_ratna", padFrames: 6, transition: "dissolve", dissolveFrames: 8, ...over },
  ];
  // Coverage gap / overlap / total.
  assert.ok(has(validateEditList([{ id: 1, a: 0, b: 50 }, { id: 2, a: 60, b: 120 }], 120), "EDIT_COVERAGE_GAP"));
  assert.ok(has(validateEditList([{ id: 1, a: 0, b: 70 }, { id: 2, a: 60, b: 120 }], 120), "EDIT_COVERAGE_OVERLAP"));
  assert.ok(has(validateEditList(base({}), 200), "EDIT_COVERAGE_TOTAL"));
  assert.ok(has(validateEditList([{ id: 1, a: 10, b: 120 }], 120), "EDIT_COVERAGE_GAP"), "must start at f0");
  // Dissolve length: our cap/min unchanged, calm/default intent, over-calm warn-only.
  assert.ok(has(validateEditList(base({ dissolveFrames: 16 }), 120), "EDIT_DISSOLVE_CAP"), "16f > 15f cap FAILs");
  assert.ok(has(validateEditList(base({ dissolveFrames: 3 }), 120), "EDIT_DISSOLVE_TOO_SHORT"));
  assert.ok(has(validateEditList(base({ transition: "calm", dissolveFrames: 8 }), 120), "EDIT_DISSOLVE_CALM_MISMATCH"));
  const overCalm = validateEditList(base({ dissolveFrames: 12 }), 120);
  assert.equal(overCalm.violations.length, 0, "12f is legal under our cap — warn, not fail");
  assert.ok(overCalm.warnings.some((w) => w.includes("[EDIT_DISSOLVE_OVER_CALM]")));
  // Same subject: no angle FAIL, 10° FAIL, 45° PASS (in fixture above).
  assert.ok(has(validateEditList(base({ subject: "adi" }), 120), "EDIT_DISSOLVE_SAME_SUBJECT"), "no angle = no evidence");
  const angled = [
    { id: 1, a: 0, b: 60, subject: "adi", angleDeg: 350, padFrames: 6 },
    { id: 2, a: 60, b: 120, subject: "adi", angleDeg: 0, padFrames: 6, transition: "dissolve", dissolveFrames: 8 },
  ];
  assert.ok(has(validateEditList(angled, 120), "EDIT_DISSOLVE_SAME_SUBJECT"), "350->0 is 10°, not 350°");
  // PAD too small; undeclared PAD is WARN not PASS.
  assert.ok(has(validateEditList(base({ padFrames: 3 }), 120), "EDIT_PAD_TOO_SMALL"));
  const padWarn = validateEditList(base({ padFrames: undefined }), 120);
  assert.ok(padWarn.warnings.some((w) => w.includes("[EDIT_PAD_UNDECLARED]")));
  // Teleport in dissolve FAIL; on cut PASS.
  assert.ok(has(validateEditList(base({ teleport: true }), 120), "EDIT_TELEPORT_IN_DISSOLVE"));
  assert.equal(validateEditList(base({ teleport: true, transition: "cut", dissolveFrames: undefined }), 120).violations.length, 0);
  // teleport:false = declared none (no warn); zoneChange across dissolve
  // with subject change PASSes; same-subject zoneChange FAILs; undeclared warns.
  const noJump = validateEditList(base({ teleport: false }), 120);
  assert.equal(noJump.violations.length, 0);
  assert.ok(!noJump.warnings.some((w) => w.includes("[EDIT_TELEPORT_UNDECLARED]")), "teleport:false is a declaration, not undeclared");
  const zone = validateEditList(base({ zoneChange: true }), 120);
  assert.equal(zone.violations.length, 0, `zoneChange subject-change dissolve must PASS, got: ${zone.violations.join(" | ")}`);
  assert.ok(!zone.warnings.some((w) => w.includes("[EDIT_TELEPORT_UNDECLARED]")));
  assert.ok(has(validateEditList(base({ zoneChange: true, subject: "adi" }), 120), "EDIT_ZONECHANGE_SAME_SUBJECT"));
  assert.ok(validateEditList(base({}), 120).warnings.some((w) => w.includes("[EDIT_TELEPORT_UNDECLARED]")), "no declaration still warns");
  // Insert: too short, dissolve in, dissolve out.
  const ins = (len, inT, outT) => [
    { id: 1, a: 0, b: 60, subject: "adi", padFrames: 6 },
    { id: 2, a: 60, b: 60 + len, subject: "tasbih", insert: true, transition: inT, dissolveFrames: inT === "dissolve" ? 8 : undefined },
    { id: 3, a: 60 + len, b: 180, subject: "adi", padFrames: 6, transition: outT, dissolveFrames: outT === "dissolve" ? 8 : undefined },
  ];
  assert.ok(has(validateEditList(ins(20, "cut", "cut"), 180), "EDIT_INSERT_TOO_SHORT"));
  assert.ok(has(validateEditList(ins(40, "dissolve", "cut"), 180), "EDIT_INSERT_DISSOLVE_IN"));
  assert.ok(has(validateEditList(ins(40, "cut", "dissolve"), 180), "EDIT_INSERT_DISSOLVE_OUT"));
  assert.equal(validateEditList(ins(30, "cut", "cut"), 180).violations.length, 0, "30f insert hard cuts PASS");
  // Parser: smoothDissolveShots default 8f, TOTAL, macroInsertShot inference.
  const parsed = parseStory(`
    export const TOTAL = 180;
    export const SHOTS = smoothDissolveShots([
      { id: 1, a: 0, b: 60, subject: "adi" },
      { id: 2, a: 60, b: 100, subject: "tasbih" },
      { id: 3, a: 100, b: 180, subject: "adi", transition: "cut" },
    ]);
    export function cameraFor(shotId, f) { switch (shotId) {
      case 2: return macroInsertShot({ target: [0,0,0] });
      default: return null; } }`);
  assert.equal(parsed.total, 180);
  assert.equal(parsed.smoothDefault, true);
  assert.equal(parsed.shots[1].insert, true, "macroInsertShot case inferred as insert");
  const pr = validateEditList(parsed.shots, parsed.total, { smoothDefault: parsed.smoothDefault });
  assert.ok(has(pr, "EDIT_INSERT_DISSOLVE_IN"), "smooth-default 8f dissolve into inferred insert FAILs");
  console.log("[EDIT_LIST SELF-TEST PASS] coverage gap/overlap/total, dissolve cap15/min4/calm11/default8/over-calm-warn, same-subject angle>30 (incl. wraparound), PAD±6, teleport cut/whip-only, insert >=30f hard-cut both sides, parser (smoothDissolveShots+TOTAL+macroInsertShot) — PASS fixture clean, every FAIL fixture flagged.");
}

// ---------- CLI ----------

export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) { selfTest(); return 0; }
  const json = args.includes("--json");
  const warnOnly = args.includes("--warn-only");
  const targets = args.filter((a) => !a.startsWith("--"));
  if (!targets.length) {
    console.error("Usage: node scripts/qa_edit_list.mjs <story.ts> [more...] [--json] [--warn-only] | --self-test");
    return 2;
  }
  let failures = 0, warnings = 0;
  const report = [];
  for (const t of targets) {
    if (!fs.existsSync(t)) { console.error(`[EDIT_LIST QA] story file not found: ${t}`); return 2; }
    const slug = path.basename(path.dirname(path.resolve(t)));
    const { shots, total, smoothDefault } = parseStory(fs.readFileSync(t, "utf8"));
    const r = validateEditList(shots, total, { smoothDefault });
    failures += warnOnly ? 0 : r.violations.length;
    warnings += r.warnings.length + (warnOnly ? r.violations.length : 0);
    report.push({ slug, shots: shots.length, total: total ?? null, edits: r.edits, violations: r.violations, warnings: r.warnings });
    if (!json) {
      const kinds = {};
      for (const e of r.edits) kinds[e.kind === "dissolve" ? `dissolve${e.frames}f` : e.kind] = (kinds[e.kind === "dissolve" ? `dissolve${e.frames}f` : e.kind] ?? 0) + 1;
      console.log(`[EDIT_LIST QA] ${slug}: ${shots.length} shots, TOTAL=${total ?? "?"}, edits=${r.edits.length} (${Object.entries(kinds).map(([k, v]) => `${k}x${v}`).join(" ") || "none"}), violations=${r.violations.length} warnings=${r.warnings.length}${warnOnly ? " (--warn-only: violations downgraded)" : ""}`);
      for (const e of r.edits)
        console.log(`  edit f${e.frame} shot ${e.from}->${e.to} ${e.kind}${e.kind === "dissolve" ? ` ${e.frames}f` : ""} subject ${e.fromSubject ?? "?"}->${e.toSubject ?? "?"}${e.angleDeltaDeg !== null ? ` angleΔ${e.angleDeltaDeg}°` : ""}`);
      for (const w of r.warnings) console.warn(`[EDIT_LIST WARN] ${slug}: ${w}`);
      for (const v of r.violations) (warnOnly ? console.warn : console.error)(`[EDIT_LIST ${warnOnly ? "WARN" : "FAIL"}] ${slug}: ${v}`);
    }
  }
  if (json) console.log(JSON.stringify(report, null, 2));
  console.log(`[EDIT_LIST QA DONE] failures=${failures} warnings=${warnings}`);
  return failures > 0 ? 1 : 0;
}

if (Boolean(process.argv[1]) && path.basename(process.argv[1]).toLowerCase() === "qa_edit_list.mjs") {
  process.exit(runCli(process.argv.slice(2)));
}
