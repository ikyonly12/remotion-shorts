#!/usr/bin/env node
/**
 * Kick visibility + timing QA gate (lesson L-MUS-045, evaluasi ep 4
 * `kurma-di-pintu-pak-rt`, ~/workspace/viral-kampung/evaluasi-ep4.md §2 + §10 P3).
 *
 * A camera kick is a punch the viewer must FEEL. Ep 4 proved the opposite:
 * all three kicks were wasted — one invisible, one buried under a dissolve,
 * one on the last frame — while the "shake" the user felt came from other
 * artifacts (dissolve ghosting, frozen-feet glide, pops). This gate fails a
 * story whose kicks are unmotivated, mistimed, or too small to read.
 *
 * Checks (each kick is judged on its own; any FAIL fails the episode):
 *
 *   [KICK_UNMOTIVATED]   kick without a written motivation (beat + why the
 *                          camera reacts). See MOTIVATION FORMAT below.
 *   [KICK_UNDER_DISSOLVE] kick frame range overlaps a cross-dissolve window.
 *   [KICK_AT_END]        kick starts < 10 frames before the last frame
 *                          (no runway to return to baseline).
 *   [KICK_INVISIBLE_AMP] kick projects to < 2 px of displacement at the
 *                          subject distance. See AMP DERIVATION below.
 *
 * A story with NO kicks at all SKIPs (exit 0) — a kick is optional; an
 * invisible / mistimed one is worse than none.
 *
 * Usage:
 *   node scripts/qa_kick_visibility.mjs <story.ts>
 *   node scripts/qa_kick_visibility.mjs --all
 *   node scripts/qa_kick_visibility.mjs --self-test
 *   node scripts/qa_kick_visibility.mjs <story.ts> --frames <dir>
 *       -> frame mode is NOT implemented yet (see §F); exits 2 with a
 *          pointer instead of faking a measurement.
 *
 * Exit codes: 0 = PASS (or SKIP: no kicks), 1 = FAIL, 2 = usage / bad input.
 *
 * This gate runs the REAL `src/core/camera.ts` logic (`evalKicks`,
 * `resolveShotTransitions`, `shotAt`, loaded via the same TS-transpile
 * trick as `qa_contract.mjs` / `qa_transitions.mjs`), never a copy of it.
 * The story itself is loaded the same way `qa_shot_contrast.mjs` loads it
 * (`loadTs` on `story.ts`, giving the real `SHOTS` / `KICKS` / `TOTAL` /
 * `cameraFor`); if that import fails, a static text parse of the same
 * tables is used as fallback (same bracket-matched parser style as
 * `qa_transitions.mjs`) and the amp check is reported as unmeasurable
 * instead of guessed.
 *
 * ── MOTIVATION FORMAT (mandatory — decided for L-MUS-045) ──────────────
 *
 * Motivation lives as a `motivation` STRING FIELD on the kick object
 * literal in `story.ts` — NOT in a trailing comment. Rationale:
 *   - Kicks are data (`KICKS: Kick[]`); motivation is data about the kick
 *     and belongs with the data, where a gate can read it. Ep 4's kicks
 *     carried only one-word trailing comments ("Punch", "Re-hook punch",
 *     "CTA button") — that is exactly the failure mode: a comment is free
 *     text a formatter can drop and a gate cannot trust.
 *   - Repo precedent is reason-as-field, not reason-as-comment: waiver
 *     declarations (`ACTING_WPS_WAIVER = { reason }`,
 *     `SHOT_CONTRAST_WAIVERS = [{ from, to, reason }]` in
 *     `qa_shot_contrast.mjs`) are ignored when the reason is missing.
 *
 * Required shape:
 *
 *   { t: 25.18, amp: 0.05, dur: 7,
 *     motivation: "beat 6 re-hook — Pak RT sadar tepung keinjak sama dia
 *       sendiri; kamera menghentak karena keterkejutan itu, bukan karena
 *       transisi" }
 *
 * Content rule (what the author must write): WHICH beat the kick punctuates
 * AND WHY the camera reacts at that instant. Static proxy enforced here
 * (this is a text gate, not NLP): the string must be >= 40 chars, >= 8
 * words, and contain at least one causal/temporal marker
 * (karena | saat | ketika | begitu | supaya | agar | reaksi | terkejut |
 * kaget | sadar | ketahuan | tiba-tiba | mendadak | seketika). A one-word
 * label fails on length; a long label with no reason fails on the marker.
 *
 * PREREQUISITE (coordinator, one line, before this gate is wired into
 * preflight): `Kick` in `src/core/camera.ts` is currently
 * `{ t: number; amp: number; dur?: number }` — adding `motivation:` to a
 * kick literal fails `tsc --noEmit` with TS2353 (verified 2026-12-10:
 * "Object literal may only specify known properties"). Widen it to
 * `{ t: number; amp: number; dur?: number; motivation?: string }`.
 * Until that lands, an episode cannot comply without breaking tsc, so do
 * NOT wire this gate into preflight first — land the type, then the gate.
 * This gate itself reads the field at runtime through the transpile-only
 * loader (no type checking), so it already accepts the field today.
 *
 * ── AMP DERIVATION (model kamera, bukan perasaan) ───────────────────────
 *
 * How a kick moves the picture: `evalKicks` (`src/core/camera.ts:156`)
 * returns an offset (kx, ky) in METERS added to the camera POSITION in
 * `DeclarativeWorld.ts:430` (`camPos = [pos.x + kx, pos.y + ky, pos.z]`),
 * while the LOOK point is unchanged — the camera re-aims at the same
 * point every frame. So a kick is a tiny translation + re-aim, and its
 * frame displacement is the parallax of content OFF the look point.
 *
 * Projection model (pinhole camera, vertical fov `fov`, 1080x1920 frame):
 *   - subject distance  D = |look - pos|  (real `cameraFor` at kick frame)
 *   - focal lengths     fy = 960 / tan(fov/2)  px   (vertical, 1920 tall)
 *                       fx = 540 / tan(fov/2 * 9/16) px (horizontal, 1080
 *                          wide; tan(fovX/2) = tan(fov/2) * 1080/1920)
 *   - offset vector     o = (kx, ky, 0) m; view dir d = (look-pos)/D
 *   - perpendicular part p = o - (o.d) d   (the along-axis part is a dolly,
 *     it only rescales; only p shifts the picture)
 *   - camera basis      r = normalize(cross(d, up)), u = cross(r, d)
 *   - pixels            pxR = (p.r / D) * fx, pxU = (p.u / D) * fy,
 *                       px = hypot(pxR, pxU)
 *   - the gate takes the MAX px over the kick's frames, using the REAL
 *     `evalKicks` output (flip-sign alternating, decaying envelope —
 *     frame f0 has the largest offset, amp * (0.7, 1.0) in (x, y)).
 * FAIL iff max px < 2 px (LIMITS.minPx). At D = 3 m, fov 46, that floor
 * corresponds to amp ≈ 0.003 m — i.e. it rejects only absurdly small amps.
 *
 * ── CALIBRATION — ep 4 measured numbers (why the 2 px floor is a floor,
 *    not a proof of visibility) ──────────────────────────────────────────
 *
 * Geometric projection of the ep 4 kicks (computed with the model above
 * from the real `cameraFor` + `evalKicks`; reproduced by `--self-test`):
 *
 *   S1  f98   amp 0.04/6f  D 2.95 m  fov 53.5  max offset (0.028, 0.040) m
 *       -> 26.3 px   (pxR -3.0, pxU 26.1)
 *   S9  f755  amp 0.05/7f  D 2.94 m  fov 44.6  max offset (0.035, 0.050) m
 *       -> 48.6 px   (pxR -27.9, pxU 39.9)
 *   S17 f1323 amp 0.05/7f  D 1.66 m  fov 46.0  max offset (0.035, 0.050) m
 *       -> 81.4 px   (pxR -46.3, pxU 66.9)
 *
 * All three project to 26–81 px — far above the 2 px floor — yet the ep 4
 * evaluation MEASURED them invisible: S1 f97->f98 MAD 10.05 vs static
 * control 0.79–1.15 but best integer shift (0,0), scale 1.00, framing
 * visually identical. Three reasons, all structural, not a tuning miss:
 *   (1) THE SUBJECT DOES NOT MOVE. The subject sits at the look point,
 *       and the look point is re-aimed every frame, so it stays dead
 *       center: its displacement is 0 px BY CONSTRUCTION. Only off-depth
 *       background parallaxes, by p.(1/D_bg - 1/D) — small when depths are
 *       close, and the background is exactly what DoF blurs away.
 *   (2) FLIP-SIGN ALTERNATION. `evalKicks` flips sign every frame
 *       (df % 2), so the displacement reverses at 30 fps: it reads as
 *       vibration/softness under heavy DoF, never as a punch in one
 *       direction.
 *   (3) DOF BLUR. Ep 4 shots run cInf 7–10 (DoF ratio 0.78, ref
 *       0.35–0.60): the background content that DOES shift is blurred, so
 *       a 26–81 px shift of blurred content does not register as a shift.
 * Consequence: the geometric px number is an UPPER BOUND on what could
 * move, and the 2 px floor is a NECESSARY condition only — it catches
 * amps so small they cannot move anything (amp <= ~0.003 m at 3 m).
 * A kick that passes the floor is NOT proven visible; sufficient proof is
 * the frame mode (§F), which measures real displacement on rendered
 * frames. Do NOT raise the floor by feel to "fix" ep 4: the honest fix
 * for an invisible kick is to move the LOOK point (a real punch moves the
 * subject in-frame) or to delete the kick — not to inflate amp until a
 * geometric formula looks big enough.
 *
 * ── DISSOLVE WINDOWS ────────────────────────────────────────────────────
 * A dissolve into shot i spans [a_i - xfade/2, a_i + xfade/2), exactly as
 * `layersAt` (`camera.ts`) defines it. `xfade` comes from the REAL
 * `resolveShotTransitions` on the episode's SHOTS table, so undeclared
 * location changes (which derive a 12f dissolve) are caught too — not
 * only declared `transition: "dissolve"` entries. ANY overlap between the
 * kick's active frames [f0, f0+dur) and a dissolve window FAILS. Ep 4:
 * S9 kick f755–761 sits ENTIRELY inside the dissolve into S10 [755,763);
 * S1 kick f98–103 overlaps the dissolve into S2 [100,112) on f100–103.
 *
 * ── END RUNWAY ──────────────────────────────────────────────────────────
 * Kick start frame f0 = round(t * 30). Last frame index = TOTAL - 1.
 * FAIL iff f0 > (TOTAL - 1) - 10, i.e. the kick starts inside the last 10
 * frames and has no runway to return to baseline. Ep 4: S17 kick starts
 * f1323 with TOTAL = 1323 (last frame 1322) — it starts ON the last frame
 * (0 frames of runway; frames 1323–1329 do not exist).
 *
 * ── §F. FRAME MODE (follow-up — NOT implemented, do not fake it) ──────
 * The static checks above cannot prove a kick is VISIBLE; only rendered
 * frames can. Frame mode is specified here so it can be built once its
 * inputs exist; it is deliberately NOT implemented in this file because
 * its inputs do not exist reliably at preflight time (see blockers).
 *
 * Spec (exact):
 *   CLI: `node scripts/qa_kick_visibility.mjs <story.ts> --frames <dir>`
 *   Inputs: `<dir>` holds rendered stills of THIS episode, one per frame
 *     number, named as `render-still.mjs` writes them:
 *     `<prefix>_f<frame>.jpg` (or `<prefix><frame>.jpg` with no variant).
 *     Required per kick: a KICK still at a frame inside [f0, f0+dur) and a
 *     CONTROL still at f0-2 (same shot, before the kick starts; if f0-2 is
 *     inside the incoming dissolve, use the nearest earlier frame in the
 *     same shot that is outside any dissolve window). Missing either still
 *     for a kick => that kick is reported UNMEASURED (warn), never PASS.
 *   Tooling (already in-repo, no new dependency): Python 3 + PIL + numpy
 *     (present on this VM: PIL 10.2.0, numpy 1.26.4; `scripts/qa_stills.py`
 *     already computes ADJ_MAD on 270x480 luma thumbs with exactly this
 *     stack) + ffmpeg for MP4 frame extraction. Helper: a new
 *     `scripts/qa_kick_frames.py` reusing the `qa_stills.py` luma-thumb
 *     pattern; the .mjs gate shells out to it and parses its JSON.
 *   Algorithm (same measurement the ep 4 evaluation used):
 *     1. Luma-convert kick + control stills; downscale to the 270x480
 *        thumb grid `qa_stills.py` uses (scale factor recorded in output).
 *     2. MAD0 = mean |kick - control| at shift (0,0).
 *     3. Best-shift search: integer shifts (dx, dy) in [-48, +48] px at
 *        FULL 1080x1920 resolution (i.e. [-12, +12] on the 270x480 thumb),
 *        MAD(dx, dy) = mean |kick shifted by (dx,dy) - control| over the
 *        overlap; best = argmin MAD.
 *     4. Static-control baseline: MAD between two stills 2 frames apart
 *        inside the same shot with no kick and no dissolve (same pair of
 *        frames the stills grid already ships); record MAD_static.
 *   Verdict per kick (starting values — CALIBRATE on the first pre-viz run
 *     that ships kick stills, do not treat as final):
 *     FAIL [KICK_INVISIBLE_FRAME] iff best shift is (0,0) OR
 *       |best shift| < 2 px at full resolution OR MAD0 < 3 * MAD_static
 *       (the kick moves nothing above the shot's own frame-to-frame noise).
 *     Calibration anchors from ep 4 (measured on the final MP4):
 *       static control MAD 0.79–1.15; S1 kick f97->f98 MAD 10.05 with best
 *       shift (0,0) -> invisible (the MAD is high from the flip-sign
 *       vibration + DoF shimmer, but no coherent shift exists); S9 kick
 *       MAD 27.6 is dissolve, not kick (luminance 111.7 -> 136.8) — a
 *       frame-mode run MUST exclude dissolve-overlapping kicks from the
 *       visibility verdict (they already fail [KICK_UNDER_DISSOLVE]).
 *   Blockers (why not now):
 *     - Preflight is static: no rendered frames exist when this gate
 *       runs. The frames only exist after pre-viz (Muse-only, scale
 *       0.25 = 270x480, sparse frame list chosen by the builder) or after
 *       cloud stills (after preflight). Somebody must pin WHO renders the
 *       kick + control stills and WHEN the gate reads them.
 *     - No pinned still set: nothing today guarantees a still at the kick
 *       frame AND at f0-2 for every kick; `preview-local.mjs` takes an
 *       explicit `--frames` list. The pre-viz checklist (playbook §2C
 *       stage 3b) must be extended to require those two frames per kick.
 *     - Threshold calibration needs one real pre-viz run with kick stills
 *       (rendering is out of scope for this gate task; do not generate
 *       frames to "test" the threshold).
 *   Until §F lands, the static amp floor + the three timing/motivation
 *   checks are the gate; a kick passing them is "not provably broken",
 *   not "proven visible" — the stills checklist remains the last guard.
 *
 * NOT gated here (out of scope, noted for the coordinator): kick density
 * (lesson: at most one kick per ~10 s unless the beat justifies more) and
 * the 7-frame duration cap — both are playbook text rules today.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadTs } from "./lib/load_ts.mjs";

export const LIMITS = {
  /** Minimum projected displacement (px at 1080x1920) for a kick to be measurable. */
  minPx: 2,
  /** Kick must start at least this many frames before the last frame. */
  endRunwayFrames: 10,
  /** Motivation string: minimum words / chars / causal-marker requirement. */
  minMotivationWords: 8,
  minMotivationChars: 40,
  /** Frames per second (from camera.ts FPS). */
  fps: 30,
};

/** Causal/temporal markers a motivation must contain (beat + WHY the camera reacts). */
const MOTIVATION_MARKERS = [
  "karena", "saat", "ketika", "begitu", "supaya", "agar", "reaksi",
  "terkejut", "kaget", "sadar", "ketahuan", "tiba-tiba", "mendadak", "seketika",
];

const FRAME_W = 1080;
const FRAME_H = 1920;

// ---------- static SHOTS / KICKS parsing (fallback; same style as qa_transitions.mjs) ----------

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
  const m =
    body.match(new RegExp(`${key}:\\s*"([^"]*)"`)) ||
    body.match(new RegExp(`${key}:\\s*'([^']*)'`));
  return m ? m[1] : undefined;
};
const numField = (body, key) => {
  const m = body.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
  return m ? Number(m[1]) : undefined;
};

function parseShots(txt) {
  const decl = txt.search(/SHOTS[^=]*=/);
  if (decl !== -1) {
    const arr = matchedSlice(txt, txt.indexOf("=", decl), "[", "]");
    if (arr) {
      const shots = topLevelObjects(arr)
        .map((body) => ({
          id: numField(body, "id"),
          a: numField(body, "a"),
          b: numField(body, "b"),
          scene: strField(body, "scene"),
          subject: strField(body, "subject"),
          light: strField(body, "light"),
          transition: strField(body, "transition"),
          dissolveFrames: numField(body, "dissolveFrames"),
          xfade: numField(body, "xfade"),
        }))
        .filter((s) => s.id !== undefined && s.a !== undefined && s.b !== undefined);
      if (shots.length > 0) return shots.sort((a, b) => a.id - b.id);
    }
  }
  return [];
}

function parseKicks(txt) {
  const decl = txt.search(/KICKS[^=]*=/);
  if (decl === -1) return [];
  const arr = matchedSlice(txt, txt.indexOf("=", decl), "[", "]");
  if (!arr) return [];
  return topLevelObjects(arr)
    .map((body) => ({
      t: numField(body, "t"),
      amp: numField(body, "amp"),
      dur: numField(body, "dur"),
      motivation: strField(body, "motivation"),
    }))
    .filter((k) => k.t !== undefined && k.amp !== undefined);
}

function parseTotal(txt, shots) {
  const m = txt.match(/TOTAL(?:_FRAMES)?\s*=\s*(\d+)/);
  if (m) return Number(m[1]);
  if (shots.length > 0) return shots[shots.length - 1].b;
  return null;
}

// ---------- story loading ----------

/** Resolve the episode's per-shot camera function (same variants as qa_shot_contrast.mjs). */
function cameraGetter(story) {
  const name = ["cameraFor", "cameraAt", "cameraForShot", "camAt", "baseCameraAt"].find(
    (n) => typeof story[n] === "function",
  );
  if (!name) return null;
  const fn = story[name];
  const first = (/^[^(]*\(\s*([A-Za-z_$][\w$]*)/.exec(Function.prototype.toString.call(fn)) ?? [])[1] ?? "";
  const takesShot = /^shot$|^spec$|^s$/.test(first);
  return (shot, f) => fn(takesShot ? shot : shot.id, f);
}

/**
 * Load a story: primary path executes the real module (real SHOTS / KICKS /
 * TOTAL / cameraFor, transpile-only so a `motivation` field reads fine even
 * before the `Kick` type is widened); fallback is a static text parse of
 * the same tables, with no camera (amp check then reports unmeasurable).
 */
function loadStory(storyPath) {
  try {
    const story = loadTs(storyPath);
    const shots = Array.isArray(story.SHOTS) ? story.SHOTS : [];
    const kicks = Array.isArray(story.KICKS) ? story.KICKS : [];
    const total = story.TOTAL ?? story.TOTAL_FRAMES ?? (shots.length ? shots[shots.length - 1].b : null);
    if (shots.length === 0) throw new Error("no SHOTS table in loaded module");
    return { shots, kicks, total, cameraFor: cameraGetter(story), source: "module" };
  } catch (e) {
    const txt = fs.readFileSync(path.resolve(storyPath), "utf8");
    const shots = parseShots(txt);
    const kicks = parseKicks(txt);
    return {
      shots,
      kicks,
      total: parseTotal(txt, shots),
      cameraFor: null,
      source: `static-fallback (module load failed: ${String(e.message).slice(0, 120)})`,
    };
  }
}

// ---------- geometry: project a kick offset (meters) to pixels ----------

const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vlen = (v) => Math.hypot(v[0], v[1], v[2]);
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/**
 * Project a camera-position offset (meters) to frame displacement (px at
 * 1080x1920) for a camera at `pos` looking at `look` with vertical `fov`.
 * Only the component perpendicular to the view axis shifts the picture
 * (the along-axis part is a dolly = rescale); the look point itself never
 * moves, so this is the displacement of off-look-point content — an upper
 * bound on what the kick can move (see header calibration).
 */
export function projectionPx(cam, offset) {
  const d = vsub(cam.look, cam.pos);
  const dist = Math.max(1e-3, vlen(d));
  const dhat = [d[0] / dist, d[1] / dist, d[2] / dist];
  const along = vdot(offset, dhat);
  const perp = [offset[0] - along * dhat[0], offset[1] - along * dhat[1], offset[2] - along * dhat[2]];
  let right = vcross(dhat, [0, 1, 0]);
  if (vlen(right) < 1e-6) right = [1, 0, 0];
  const rl = vlen(right);
  right = [right[0] / rl, right[1] / rl, right[2] / rl];
  const up = vcross(right, dhat);
  const tanHalf = Math.tan((((cam.fov ?? 40) / 2) * Math.PI) / 180);
  const focalY = FRAME_H / 2 / tanHalf;
  const focalX = FRAME_W / 2 / (tanHalf * (FRAME_W / FRAME_H));
  const pxR = (vdot(perp, right) / dist) * focalX;
  const pxU = (vdot(perp, up) / dist) * focalY;
  return { px: Math.hypot(pxR, pxU), pxR, pxU, dist, perpMag: vlen(perp) };
}

/** Motivation proxy: a sentence naming the beat AND why the camera reacts. */
export function validateMotivation(motivation) {
  if (typeof motivation !== "string" || motivation.trim().length === 0) {
    return { ok: false, why: "no `motivation` field on the kick — add a `motivation: \"...\"` string (beat + why the camera reacts); a trailing comment does not count" };
  }
  const text = motivation.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  if (text.length < LIMITS.minMotivationChars || words < LIMITS.minMotivationWords) {
    return { ok: false, why: `motivation too short to state beat + reason (${words} words, ${text.length} chars; need >= ${LIMITS.minMotivationWords} words and >= ${LIMITS.minMotivationChars} chars)` };
  }
  const lower = text.toLowerCase();
  if (!MOTIVATION_MARKERS.some((m) => lower.includes(m))) {
    return { ok: false, why: `motivation states no reason for the camera to react (needs a causal/temporal marker: ${MOTIVATION_MARKERS.join(" | ")})` };
  }
  return { ok: true, why: "" };
}

/** Dissolve windows [start, end) from the REAL transition resolver. */
function dissolveWindows(shots, cam) {
  const resolved = cam.resolveShotTransitions ? cam.resolveShotTransitions(shots) : shots;
  const windows = [];
  for (const s of resolved) {
    const x = s.xfade ?? 0;
    if (x > 0 && s.a !== undefined) windows.push({ shotId: s.id, start: s.a - x / 2, end: s.a + x / 2, xfade: x });
  }
  return windows;
}

/**
 * Judge one story. Returns { skip, failures[], warnings[], kicks[] } where
 * each kick entry carries its frames, shot, px projection and per-check
 * results. Pure except for the loaded `cam` module (real camera.ts).
 */
export function evaluateStory(story, cam) {
  const fps = cam.FPS ?? LIMITS.fps;
  const kicks = story.kicks ?? [];
  if (kicks.length === 0) return { skip: true, failures: [], warnings: [], kicks: [] };
  const shots = story.shots ?? [];
  const total = story.total;
  const windows = dissolveWindows(shots, cam);
  const failures = [];
  const warnings = [];
  if (story.cameraFor === null) {
    warnings.push(
      "[KICK_AMP_UNMEASURABLE] story module did not load, so no real cameraFor is available — the [KICK_INVISIBLE_AMP] check is skipped for every kick (static fallback only). Fix the module load; do not treat this as a pass on amp.",
    );
  }
  if (total === null || total === undefined) {
    warnings.push("[KICK_NO_TOTAL] no TOTAL / TOTAL_FRAMES and no shot table end — the [KICK_AT_END] check is skipped.");
  }
  const judged = [];
  for (const [idx, k] of kicks.entries()) {
    const dur = k.dur ?? 7;
    const f0 = Math.round(k.t * fps);
    const f1 = f0 + dur; // active frames [f0, f1)
    const shot = cam.shotAt ? cam.shotAt(shots, f0) : shots[shots.length - 1];
    const entry = { index: idx, t: k.t, amp: k.amp, dur, f0, f1, shotId: shot?.id, checks: {} };

    // 1. [KICK_UNMOTIVATED]
    const mot = validateMotivation(k.motivation);
    entry.checks.motivation = mot;
    if (!mot.ok) {
      failures.push({
        code: "KICK_UNMOTIVATED",
        kick: idx,
        detail: `kick #${idx + 1} (t=${k.t}s, f${f0}, shot S${shot?.id ?? "?"}): ${mot.why}. Ep 4's one-word comments ("Punch", "Re-hook punch", "CTA button") are exactly this failure (L-MUS-045).`,
      });
    }

    // 2. [KICK_UNDER_DISSOLVE] — any overlap of [f0, f1) with a dissolve window.
    const hit = windows.find((w) => f0 < w.end && f1 > w.start);
    entry.checks.dissolve = hit ?? null;
    if (hit) {
      const overlapStart = Math.max(f0, hit.start);
      const overlapEnd = Math.min(f1, hit.end);
      const full = overlapStart <= f0 && overlapEnd >= f1;
      failures.push({
        code: "KICK_UNDER_DISSOLVE",
        kick: idx,
        detail: `kick #${idx + 1} (t=${k.t}s, frames f${f0}–f${f1 - 1}, shot S${shot?.id ?? "?"}) overlaps the dissolve into S${hit.shotId} [f${hit.start}, f${hit.end}) on f${overlapStart}–f${overlapEnd - 1} (${full ? "ENTIRE kick under dissolve — the viewer sees the dissolve, not the punch" : "partial overlap — the tail of the punch dissolves away"}). Move the kick out of the dissolve window or shorten it.`,
      });
    }

    // 3. [KICK_AT_END] — needs 10 frames of runway after the kick starts.
    if (total !== null && total !== undefined) {
      const lastFrame = total - 1;
      entry.checks.end = { lastFrame, runway: lastFrame - f0 };
      if (f0 > lastFrame - LIMITS.endRunwayFrames) {
        failures.push({
          code: "KICK_AT_END",
          kick: idx,
          detail: `kick #${idx + 1} (t=${k.t}s) starts at f${f0}, only ${Math.max(0, lastFrame - f0)} frame(s) before the last frame f${lastFrame} (TOTAL ${total}) — needs >= ${LIMITS.endRunwayFrames} frames of runway to return to baseline. Move it earlier or cut it.`,
        });
      }
    }

    // 4. [KICK_INVISIBLE_AMP] — real evalKicks offsets, real cameraFor.
    if (story.cameraFor) {
      try {
        const camAt = story.cameraFor(shot, f0);
        let maxPx = 0;
        let maxDetail = null;
        for (let f = f0; f < f1; f++) {
          const [kx, ky] = cam.evalKicks(kicks, f, fps);
          const p = projectionPx(camAt, [kx, ky, 0]);
          if (p.px > maxPx) {
            maxPx = p.px;
            maxDetail = { f, kx, ky, ...p };
          }
        }
        entry.checks.amp = { px: maxPx, dist: maxDetail?.dist, fov: camAt.fov, ...maxDetail };
        if (maxPx < LIMITS.minPx) {
          failures.push({
            code: "KICK_INVISIBLE_AMP",
            kick: idx,
            detail: `kick #${idx + 1} (t=${k.t}s, amp=${k.amp}, f${f0}, shot S${shot?.id ?? "?"}, subject ${maxDetail?.dist?.toFixed(2) ?? "?"} m, fov ${camAt.fov}): projects to only ${maxPx.toFixed(2)} px (< ${LIMITS.minPx} px floor). Amp is too small to move anything at this distance — raise it (calibrate by measurement, not feel) or delete the kick.`,
          });
        }
      } catch (e) {
        warnings.push(
          `[KICK_AMP_UNMEASURABLE] kick #${idx + 1} (f${f0}): cameraFor/evalKicks threw (${String(e.message).slice(0, 100)}) — amp check skipped for this kick.`,
        );
        entry.checks.amp = null;
      }
    } else {
      entry.checks.amp = null;
    }
    judged.push(entry);
  }
  return { skip: false, failures, warnings, kicks: judged };
}

// ---------- self-test (real camera.ts + real ep 4 story; no render) ----------

function selfTest(cam) {
  console.log("[KICK SELF-TEST] Exercising real src/core/camera.ts + real ep 4 story.ts …");
  const repoStory = "src/series/kurma-di-pintu-pak-rt/story.ts";

  // (A) Ep 4 must FAIL, with the exact frames from the evaluation.
  const ep4 = loadStory(repoStory);
  assert.equal(ep4.kicks.length, 3, `ep 4 must declare 3 kicks, got ${ep4.kicks.length}`);
  const r4 = evaluateStory(ep4, cam);
  assert.equal(r4.skip, false, "ep 4 has kicks, must not SKIP");
  const byCode = (code) => r4.failures.filter((f) => f.code === code);
  // No motivation anywhere: all three kicks carry only one-word comments.
  assert.equal(byCode("KICK_UNMOTIVATED").length, 3, `ep 4: all 3 kicks must fail [KICK_UNMOTIVATED], got ${JSON.stringify(r4.failures.map((f) => f.code))}`);
  // S9 kick f755–761 entirely under the dissolve into S10 [755,763).
  const d755 = byCode("KICK_UNDER_DISSOLVE").find((f) => f.kick === 1);
  assert.ok(d755, "ep 4: kick #2 (S9, f755) must fail [KICK_UNDER_DISSOLVE]");
  assert.ok(d755.detail.includes("f755") && d755.detail.includes("ENTIRE"), `S9 dissolve detail must name f755 + ENTIRE, got: ${d755.detail}`);
  // S1 kick f98–103 partially under the dissolve into S2 [100,112).
  const d98 = byCode("KICK_UNDER_DISSOLVE").find((f) => f.kick === 0);
  assert.ok(d98, "ep 4: kick #1 (S1, f98) must fail [KICK_UNDER_DISSOLVE] (partial, f100–103)");
  assert.ok(d98.detail.includes("f100"), `S1 dissolve detail must name the f100 overlap, got: ${d98.detail}`);
  // S17 kick starts f1323 = TOTAL (last frame 1322): zero runway.
  const e1323 = byCode("KICK_AT_END").find((f) => f.kick === 2);
  assert.ok(e1323, "ep 4: kick #3 (S17, f1323) must fail [KICK_AT_END]");
  assert.ok(e1323.detail.includes("f1323") && e1323.detail.includes("f1322"), `S17 end detail must name f1323 + last frame f1322, got: ${e1323.detail}`);
  // Amp check: geometric projection is 26–81 px (>= 2 px floor), so it
  // PASSES ep 4 — the calibration gap documented in the header (the kicks
  // were measured invisible anyway: subject at look point moves 0 px,
  // flip-sign alternation, DoF blur). Assert the measured ranges to prove
  // the model ran on the real cameras.
  assert.equal(byCode("KICK_INVISIBLE_AMP").length, 0, `ep 4: amp check must PASS geometrically (calibration gap — see header), got ${JSON.stringify(byCode("KICK_INVISIBLE_AMP"))}`);
  const px = r4.kicks.map((k) => k.checks.amp?.px ?? -1);
  assert.ok(px[0] > 20 && px[0] < 35, `S1 kick must project 20–35 px, got ${px[0]}`);
  assert.ok(px[1] > 40 && px[1] < 60, `S9 kick must project 40–60 px, got ${px[1]}`);
  assert.ok(px[2] > 70 && px[2] < 95, `S17 kick must project 70–95 px, got ${px[2]}`);
  console.log(`[KICK SELF-TEST] ep 4 FAILS as expected (${r4.failures.length} failures): 3x UNMOTIVATED, 2x UNDER_DISSOLVE (f98 partial f100–103, f755 entire), 1x AT_END (f1323, last f1322); amp projects ${px.map((v) => v.toFixed(1)).join("/")} px (passes the 2 px floor — calibration gap, see header).`);

  // (B) Fixed fixture must PASS: motivated kick, amp enough, clear of
  // dissolves, far from the end.
  const fixed = {
    shots: [
      { id: 1, a: 0, b: 450, light: "day", scene: "jalan", subject: "pak_rt" },
      { id: 2, a: 450, b: 900, light: "day", scene: "jalan", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
    ],
    kicks: [
      {
        t: 10.0, amp: 0.06, dur: 6,
        motivation: "beat 3 pengakuan — Pak RT sadar tepung keinjak sama dia sendiri; kamera menghentak karena keterkejutan itu, bukan karena transisi",
      },
    ],
    total: 900,
    cameraFor: () => ({ pos: [0, 1.5, -6], look: [0, 1.4, -8], fov: 46, roll: 0 }),
  };
  const rf = evaluateStory(fixed, cam);
  assert.equal(rf.failures.length, 0, `fixed fixture must PASS, got: ${JSON.stringify(rf.failures)}`);
  assert.ok(rf.kicks[0].checks.amp.px >= LIMITS.minPx, `fixed kick must project >= ${LIMITS.minPx} px, got ${rf.kicks[0].checks.amp.px}`);
  console.log(`[KICK SELF-TEST] fixed fixture PASSES (motivated kick f300, ${rf.kicks[0].checks.amp.px.toFixed(1)} px, clear of dissolve [444,456), 600 frames before the end).`);

  // (C) No kicks at all => SKIP.
  const nokicks = { shots: fixed.shots, kicks: [], total: 900, cameraFor: fixed.cameraFor };
  assert.equal(evaluateStory(nokicks, cam).skip, true, "a story with no kicks must SKIP");

  // (D) Unit checks: projection math + motivation proxy + amp floor.
  const straight = projectionPx({ pos: [0, 1.5, 0], look: [0, 1.5, -3], fov: 46 }, [0, 0.05, 0]);
  assert.ok(Math.abs(straight.px - 37.7) < 1.5, `0.05 m straight up at 3 m / fov 46 must project ~37.7 px, got ${straight.px.toFixed(2)}`);
  assert.equal(straight.pxR, 0, "a straight-up offset must have zero horizontal component");
  const tiny = {
    ...fixed,
    kicks: [{ t: 10.0, amp: 0.001, dur: 6, motivation: fixed.kicks[0].motivation }],
  };
  const rt = evaluateStory(tiny, cam);
  assert.equal(rt.failures.filter((f) => f.code === "KICK_INVISIBLE_AMP").length, 1, `amp 0.001 must fail [KICK_INVISIBLE_AMP], got ${JSON.stringify(rt.failures)}`);
  assert.ok(rt.kicks[0].checks.amp.px < LIMITS.minPx, `amp 0.001 must project < 2 px, got ${rt.kicks[0].checks.amp.px}`);
  assert.equal(validateMotivation("Punch").ok, false, "one-word motivation must fail");
  assert.equal(validateMotivation("beat 1 hook bedug jam 2 pagi").ok, false, "a label with no reason marker must fail");
  assert.equal(validateMotivation(fixed.kicks[0].motivation).ok, true, "a beat + reason sentence must pass");
  assert.equal(validateMotivation(undefined).ok, false, "a missing motivation field must fail");
  console.log("[KICK SELF-TEST PASS] ep 4 FAILS (3x unmotivated, S9 f755 entire under dissolve, S1 f98 partial f100–103, S17 f1323 at end; amp 26/49/81 px passes the floor — calibration gap documented); fixed fixture PASSES; no-kick story SKIPs; projection math + amp floor + motivation proxy verified.");
  return 0;
}

// ---------- CLI ----------

function auditEpisode(cam, storyPath) {
  const slug = path.basename(path.dirname(path.resolve(storyPath)));
  const story = loadStory(storyPath);
  const r = evaluateStory(story, cam);
  if (r.skip) {
    console.log(`[KICK QA SKIP] ${slug}: no kicks declared — nothing to check (exit 0).`);
    return { failures: 0, warnings: 0, skip: true };
  }
  console.log(
    `[KICK QA] ${slug}: ${story.kicks.length} kick(s), TOTAL ${story.total ?? "?"} frames, ` +
      `${r.kicks.map((k) => `#${k.index + 1} f${k.f0} S${k.shotId ?? "?"} ${k.checks.amp ? `${k.checks.amp.px.toFixed(1)}px` : "amp?"}`).join(", ")} (source: ${story.source})`,
  );
  for (const w of r.warnings) console.warn(`[KICK QA WARN] ${slug}: ${w}`);
  for (const f of r.failures) console.error(`[KICK FAIL] ${slug}: [${f.code}] ${f.detail}`);
  if (r.failures.length === 0) {
    console.log(`[KICK QA PASS] ${slug}: every kick is motivated, clear of dissolves, clear of the end, and projects >= ${LIMITS.minPx} px. (Passing the ${LIMITS.minPx} px floor is necessary, not sufficient — see header §F: frame mode is the real visibility proof.)`);
  } else {
    console.error(`[KICK QA FAIL] ${slug}: ${r.failures.length} failure(s) — fix the kick (motivate it, move it out of the dissolve / away from the end, or delete it) or raise the amp by measurement.`);
  }
  return { failures: r.failures.length, warnings: r.warnings.length, skip: false };
}

export function runCli(argv = process.argv.slice(2)) {
  const cam = loadTs("src/core/camera.ts", { jsx: "react" });

  if (argv.includes("--self-test")) {
    return selfTest(cam);
  }

  const framesIdx = argv.indexOf("--frames");
  if (framesIdx !== -1) {
    console.error(
      "[KICK QA] frame mode (--frames <dir>) is NOT implemented yet — see the §F spec in the header of scripts/qa_kick_visibility.mjs. " +
        "It needs rendered kick + control stills that do not exist at preflight time, and faking the measurement would be worse than refusing it. " +
        "The 4 static checks above are the gate until §F lands; use the stills checklist as the visibility guard meanwhile.",
    );
    return 2;
  }

  let targets = argv.filter((a) => !a.startsWith("--"));
  if (argv.includes("--all") || targets.length === 0) {
    targets = fs
      .readdirSync("src/series", { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => path.join("src/series", e.name, "story.ts"))
      .filter((p) => fs.existsSync(p))
      .sort();
    if (targets.length === 0) {
      console.error("Usage: node scripts/qa_kick_visibility.mjs <story.ts> | --all | --self-test");
      return 2;
    }
    console.log(`[KICK QA] Scanning ${targets.length} episode story tables (--all)`);
  }

  let failures = 0;
  let warnings = 0;
  for (const t of targets) {
    if (!fs.existsSync(t)) {
      console.error(`[KICK QA] story file not found: ${t}`);
      return 2;
    }
    const r = auditEpisode(cam, t);
    failures += r.failures;
    warnings += r.warnings;
  }
  console.log(`[KICK QA DONE] failures=${failures} warnings=${warnings}`);
  return failures > 0 ? 1 : 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_kick_visibility.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
