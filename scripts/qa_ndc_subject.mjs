#!/usr/bin/env node
// scripts/qa_ndc_subject.mjs
// [NDC_SUBJECT_SIZE] + [SUBJECT_OCCLUDED_NDC] — P1 gate (dry verification).
//
// Projects every required-in-frame prop + shot subject AABB to NDC per shot
// (u = 0/0.25/0.5/0.75/1) using the episode's OWN cameraFor evaluator and the
// repo-canonical projectNdc (src/core/propContract.ts — the same math as
// THREE.PerspectiveCamera + Vector3.project(): forward/right/up basis,
// tan(fov/2), aspect 9/16; G11 uses it and it matches rendered pixels
// within ~0.02 NDC).
//
// Checks:
//  - [NDC_SUBJECT_SIZE] FAIL: a SHOT'S OWN SUBJECT box is really gone in
//    its own shot — centre leaves |ndc| > 1 / goes behind the camera.
//    A macro subject that fills the frame (corners out, centre in) is a
//    legitimate close-up, not a defect — that is a WARN, even when < 25%
//    of its projected area is visible (a big near prop, e.g. a door, is
//    mostly out of frame by construction).
//  - [NDC_SUBJECT_SIZE] WARN: a required prop projects to < 2% of frame
//    width (too small to read — wiring is not visibility); a beat-level
//    required prop that never appears in ANY shot of its beat (one WARN
//    per beat+prop, worst shot cited). Beat-level is WARN-only by
//    evidence: beats span look-shots (the object is legitimately absent
//    while a character looks at it) and multi-pair arrangements (the
//    recorded prop position is one end of a row the camera frames from
//    the other end) — per-shot FAIL on beat-level props false-fired
//    48x on the fixed remake tree (door behind the S1 camera, sandals
//    below frame in the S12 look-shot).
//  - [SUBJECT_OCCLUDED_NDC] WARN: a nearer box covers > 30% of a farther
//    box's screen area, OR a ray camera->target hits a nearer box first
//    while screen overlap is already >= 10% (slab test — reproduces the
//    report's S31 ray that cut the fence plane at (-1.178, 1.034)). A lone
//    ray through a tiny box at < 10% overlap (e.g. the sparkler stick
//    crossing Pak RT) is NOT occlusion — coverage is.
//    Occlusion is WARN-only by design (report §4b mitigation): AABB is
//    coarse and there is no raycast confirmation yet ([RAYCAST_COVERAGE]
//    is the P1 sibling gate). A WARN here means "prove it in the proof
//    set", not "definitely blocked". P-1/P-2/P-3 promotions below are the
//    exception: see "PROMOTIONS P-1/P-2/P-3" after the exemptions list.
//
// PROMOTIONS P-1/P-2/P-3 (preflight-perfect-spec §3.3, §6.1 step 7).
// Calibration: the promotions land WARN-first for 1 episode. The flag
// PROMOTE_TO_FAIL (env) / --promote-to-fail (CLI) flips them to FAIL;
// default is WARN with the NEW token, so the calibration episode can
// measure the new tokens without blocking the render. Graduate by wiring
// PROMOTE_TO_FAIL=1 (or flipping the default here) after 1 episode with
// no false positive on the new tokens.
//  - P-1 [SUBJECT_OCCLUDED]: an actor/head target (incl. cam-derived)
//    whose CENTRE ray camera->target-centre hits a nearer box first while
//    screen overlap is >= 10%.
//  - P-2 [SUBJECT_CLIPPED]: a PROP that is the shot's own subject, not
//    macro, whose AABB corner leaves |ndc| > 1 (centre still in frame).
//    Macro = projected rect width > 50% of frame width OR camera
//    distance < 1.5 m — for macro, a corner out stays WARN (legit close-up).
//  - P-3 [SUBJECT_TOO_SMALL]: a hero prop in its key shot (the shot where
//    it is `subject`) projecting to < 2% of frame width.
// CALIBRATION EVIDENCE (measured 2026-12-10 on rombongan-gelap-subuh-v2
// HEAD vs the pre-fix scratch tree; probes in
// ~/workspace/scratch-workflow/ndc_occl_probe.mjs + ndc_probe.mjs):
//  - P-1 promotes on CENTRE ray only, actor/head targets only. Corner
//    rays NEVER promote: the pose-uncertainty head band's lower tail
//    (y≈1.03) ray-hits the 1.2 m fence top on HEAD in S16/S17/S20/S21/
//    S22/S26/S27 (frac 0.27-0.33) — the exact same signature as the real
//    pre-fix S31 seated-head case (frac 0.29, centre miss, 4 lower-corner
//    hits). No AABB rule separates them; that class needs a pose
//    declaration (P2) or real-mesh raycast, so R1-10/R2-7 stay WARN.
//    Prop targets NEVER promote yet either: on HEAD the S1 box is
//    centre-ray HIT at frac 1.00 on all 5 u (and S2 0.95, S14 sandal
//    0.63, S37 sandal 0.68-0.75) while the shipped stills show the props
//    visible — the static prop/actor positions disagree with the render
//    (held props, world.ts staging). Prop occlusion needs
//    [RAYCAST_COVERAGE] cross-confirmation with real meshes.
//    What DOES promote, verified: pre-fix S3/S4 Budi (actor, centre HIT,
//    frac 0.80-0.89) = R1-1, and pre-fix S21 pak_ustadz body/head
//    (centre HIT, frac 0.54-0.61) = R1-5. HEAD has ZERO actor/head
//    centre-ray hits, so HEAD stays green under promotion.
//  - P-2 promotes for PROP subjects only. Actor subjects stay WARN:
//    a body box's bottom corners leave the frame in any chest-up medium
//    shot (HEAD S21/S31/S34 pak_rt visible 71-80% — framing, not a clip;
//    head crop is G11's job). Non-subject (beat-level) props stay WARN
//    (48 false FAILs before the beat-level evidence). Measured macro
//    on HEAD: S1 box wFrac 0.55-0.58, S37/S38 sandal wFrac 0.74/1.32 —
//    all WARN, HEAD green. NOTE: on the available pre-fix tree S1 (box,
//    wFrac 0.74, dist 1.40 m) and S35 (sparkler, wFrac 0.53, dist 0.99 m)
//    are BOTH macro by the spec definition, so R2-1/R2-3 and R2-10/R1-13
//    do NOT promote on that tree — the FAIL path is proven by the
//    synthetic non-macro fixtures in the self-test, same defect class.
//  - P-3 promotes for PROP subjects only; beat-level props stay WARN.
//    HEAD has zero too-small WARNs, so HEAD is green. NOTE: the real
//    tasbih loop box projects 13-19% of frame width (143-201 px @1080),
//    NOT < 2% — the "tasbih kecil" defect is the BEADS, not the loop
//    box, so P-3 as specified does not catch the real S15/S30; and the
//    real garam (R1-20, ~25 px ≈ 2.3%) has NO heroProp box at all (2D
//    HeldProp) and sits just ABOVE the 2% line. Both need P2 data work
//    (bead-level box / garam prop box) — the mechanism is proven by the
//    synthetic fixtures below.
//
// Boxes come from breakdown.ts: heroProps (x/y/z/radius/height) and beat
// actors (speakingActor + passiveActors pos). Actors are 2D cards — their
// size per pose is NOT in code, so the gate models a standing figure
// (0.56 m wide, 1.74 m tall; head box is a POSE-UNCERTAINTY BAND
// [headHeight-0.45, headHeight+0.25], because the beat never declares the
// pose and a seated head sits ~0.4 m below the camera's standing
// assumption). Per-frame animation (walk phase, lean, crouch) is ignored
// — static pos only. A prop is checked only in shots whose scene is its
// location (a beat-level required prop in a cutaway location is behind the
// camera in a street shot, not missing). When the beat declares no actor
// for the shot subject, the gate falls back to CAMERA-DERIVED positions
// parsed from the `case N:` block (speakerBase / subjectHead / anchor +
// subject, resolved against the loaded story module) — labelled
// "cam:<role>" unless the position matches a beat actor within 0.5 m.
// That tests the camera's model of the staging, not world.ts staging,
// which is invisible statically — say so in every such WARN.
//
// Exemptions (documented, not silent):
//  - support relations (inside / on-top-of / attached-to): a carrier never
//    occludes its own carried prop.
//  - target centre inside the occluder box: the target is embedded in it
//    (e.g. tasbih inside the musala attic, seen through the window — the
//    AABB cannot represent the window opening, so the pair is skipped).
//
// Usage: node scripts/qa_ndc_subject.mjs [story.ts] [--self-test] [--promote-to-fail]
//   Default story: src/series/rombongan-gelap-subuh-v2/story.ts
//   Exit 1 on any FAIL; warnings never fail the gate.
//   PROMOTE_TO_FAIL=1 (env) or --promote-to-fail: P-1/P-2/P-3 emit FAIL
//   with the new tokens instead of calibration WARNs.
//   --self-test: synthetic projection/occlusion unit checks + fixed-state
//   episode assertions (S21/S31 clean after the R2 fix, S34 sparkler
//   in-frame). The PRE-FIX detection proof (S21/S31 WARN, S34 out-of-frame
//   FAIL on the committed HEAD code) is a manual run, recorded in the
//   build report — the self-test locks the FIXED state, not the broken one.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule } from "./qa_geometry.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASPECT = 9 / 16; // vertical 1080x1920
const FRAME_W = 1080;
const FRAME_H = 1920;
const US = [0, 0.25, 0.5, 0.75, 1];
const OCCLUDE_WARN_FRAC = 0.3;
const TOO_SMALL_WARN_FRAC = 0.02;

let warnings = 0;
let failures = 0;
const warn = (m) => { warnings++; console.log(`[WARN] ${m}`); };
const fail = (m) => { failures++; console.error(`[FAIL] ${m}`); };

// P-1/P-2/P-3 calibration flag (§6.1 step 7): default WARN-dulu for 1
// episode. Flip with PROMOTE_TO_FAIL=1 or --promote-to-fail.
const PROMOTE = process.argv.includes("--promote-to-fail")
  || /^(1|true|yes)$/i.test(process.env.PROMOTE_TO_FAIL || "");
const MACRO_WIDTH_FRAC = 0.5; // >50% of frame width
const MACRO_DIST_M = 1.5; // camera distance < 1.5 m

// A subject is macro (legit close-up) when its projected rect fills more
// than half the frame width OR the camera is closer than 1.5 m.
function isMacro(wFrac, camDist) { return wFrac > MACRO_WIDTH_FRAC || camDist < MACRO_DIST_M; }

// P-2 decision: a PROP that is the shot's own subject, not macro, with a
// corner out of frame (or <25% visible) is a clipped subject -> FAIL
// [SUBJECT_CLIPPED]. Anything else stays WARN (macro close-up, actor
// framing, beat-level prop). Returns "FAIL" | "WARN" | null (no finding).
function decideClip({ kind, isSubject, clipped, wFrac, camDist }) {
  if (!clipped) return null;
  if (isSubject && kind === "prop" && !isMacro(wFrac, camDist)) return "FAIL";
  return "WARN";
}

// P-3 decision: a hero PROP in its key shot (isSubject) projecting to
// <2% of frame width is too small to read -> FAIL [SUBJECT_TOO_SMALL].
// Beat-level props stay WARN. Returns "FAIL" | "WARN" | null.
function decideTooSmall({ kind, isSubject, wFrac }) {
  if (kind !== "prop" || wFrac >= TOO_SMALL_WARN_FRAC) return null;
  return isSubject ? "FAIL" : "WARN";
}

// P-1 decision: an ACTOR/HEAD target whose CENTRE ray hits a nearer box
// first while screen overlap >= 10% is confirmed occluded -> FAIL
// [SUBJECT_OCCLUDED]. Corner-ray hits NEVER promote (HEAD false-positive
// evidence, see header): the pose-band tail ray-hits the fence on the
// shipped tree. Prop targets NEVER promote yet (S1 HEAD phantom, see
// header): they need [RAYCAST_COVERAGE] mesh cross-confirmation.
// Returns "FAIL" | "WARN".
function decideOcclusion({ kind, frac, centreRayHit }) {
  if ((kind === "actor" || kind === "head") && frac >= 0.1 && centreRayHit) return "FAIL";
  return "WARN";
}

// Emit a promotion finding: FAIL with the new token when the calibration
// flag is on, else WARN with the same token marked as calibration
// ("would FAIL"). findings[] records the promoted token either way so the
// calibration episode can count it.
function emitPromotion(findings, { shot, u, code, level, id, why, extra, message }, promote) {
  const rec = { shot, u, code, level, id, why, ...extra };
  if (level === "FAIL" && !promote) {
    rec.level = "WARN";
    rec.calibration = true;
    warn(`[${code}] ${message} (calibration: would FAIL with --promote-to-fail / PROMOTE_TO_FAIL=1 — see header P-1/P-2/P-3.)`);
  } else if (level === "FAIL") {
    fail(`[${code}] ${message}`);
  } else {
    warn(`[${code}] ${message}`);
  }
  findings.push(rec);
}

// ---------------------------------------------------------------- geometry
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function boxCorners(b) {
  const out = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    out.push([b.cx + sx * b.hx, b.cy + sy * b.hy, b.cz + sz * b.hz]);
  }
  return out;
}

// Project a box: screen rect in px + forward depth of its centre.
// Returns null when any corner is behind the camera (cannot be trusted).
function projectBox(box, cam, projectNdc) {
  const fwd = norm(sub(cam.look, cam.pos));
  const centre = [box.cx, box.cy, box.cz];
  const depth = dot(sub(centre, cam.pos), fwd);
  const centreNdc = projectNdc(centre, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  let worst = null;
  let anyBehind = false;
  for (const c of boxCorners(box)) {
    const n = projectNdc(c, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
    if (!n.inFront) { anyBehind = true; continue; }
    const px = ((n.x + 1) / 2) * FRAME_W;
    const py = ((1 - n.y) / 2) * FRAME_H;
    if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1) {
      if (!worst || Math.max(Math.abs(n.x), Math.abs(n.y)) > Math.max(Math.abs(worst.x), Math.abs(worst.y))) worst = n;
    }
    x0 = Math.min(x0, px); y0 = Math.min(y0, py);
    x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  if (anyBehind || !Number.isFinite(x0)) return { behind: true, depth, centreNdc };
  const rect = { x0, y0, x1, y1 };
  const visW = Math.max(0, Math.min(x1, FRAME_W) - Math.max(x0, 0));
  const visH = Math.max(0, Math.min(y1, FRAME_H) - Math.max(y0, 0));
  const visibleFrac = rectArea(rect) > 0 ? (visW * visH) / rectArea(rect) : 0;
  return { rect, depth, outCorner: worst, centreNdc, visibleFrac };
}

function rectArea(r) { return Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0); }
function rectOverlapFrac(near, far) {
  const ix0 = Math.max(near.x0, far.x0), iy0 = Math.max(near.y0, far.y0);
  const ix1 = Math.min(near.x1, far.x1), iy1 = Math.min(near.y1, far.y1);
  const inter = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
  const farArea = rectArea(far);
  return farArea > 0 ? inter / farArea : 0;
}

// Slab test: segment p0->p1 vs AABB. Returns {t, point} of first hit with
// 0 < t < 1, or null. A hit at t<=0 means the camera is inside the box.
function segHitsBox(p0, p1, box) {
  const d = sub(p1, p0);
  const mn = [box.cx - box.hx, box.cy - box.hy, box.cz - box.hz];
  const mx = [box.cx + box.hx, box.cy + box.hy, box.cz + box.hz];
  let tmin = 0, tmax = 1;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (p0[i] < mn[i] || p0[i] > mx[i]) return null;
    } else {
      let t1 = (mn[i] - p0[i]) / d[i], t2 = (mx[i] - p0[i]) / d[i];
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  if (tmin <= 1e-6 || tmin >= 1 - 1e-6) return null;
  return { t: tmin, point: [p0[0] + d[0] * tmin, p0[1] + d[1] * tmin, p0[2] + d[2] * tmin] };
}

function pointInBox(p, box) {
  return Math.abs(p[0] - box.cx) <= box.hx && Math.abs(p[1] - box.cy) <= box.hy && Math.abs(p[2] - box.cz) <= box.hz;
}

// ---------------------------------------------------------------- boxes
function propBox(p) {
  return {
    id: p.id, kind: "prop",
    cx: p.x, cy: p.y + p.height / 2, cz: p.z,
    hx: p.radius, hy: p.height / 2, hz: p.radius,
    support: p.support || null,
  };
}

// Standing-figure approximation for a 2D card actor (size per pose is not
// in code — see header). Head box is a POSE-UNCERTAINTY BAND
// [headH-0.45, headH+0.25] instead of G11's tight [headH-0.22, headH+0.27]:
// the beat never declares the pose, and a seated/crouching head sits ~0.4 m
// lower than the camera's standing assumption (S31 pre-fix: the render
// staged Pak RT seated, head ~1.05, while the camera aimed at 1.48 — the
// tight box would miss the fence occlusion entirely).
function actorBoxes(a, headHOverride) {
  const headH = headHOverride ?? a.headHeight ?? 1.48;
  const body = { id: a.id, kind: "actor", cx: a.pos[0], cy: a.pos[1] + 0.87, cz: a.pos[2], hx: 0.28, hy: 0.87, hz: 0.18 };
  const head = { id: `${a.id}:head`, kind: "head", cx: a.pos[0], cy: a.pos[1] + headH - 0.1, cz: a.pos[2], hx: 0.11, hy: 0.35, hz: 0.11 };
  return { body, head };
}

// Camera-derived subject boxes (fallback when the beat does not declare the
// shot-subject actor — e.g. S31: beat 16 has no actor entry, Pak RT's
// position lives only in the cameraFor call). Parses the `case N:` block
// for speakerBase / subjectHead / anchor+subject and resolves the idents
// against the loaded story/breakdown modules. Boxes are labelled with the
// beat-actor id when the position matches one (within 0.5 m), else
// "cam:<role>". Clearly a fallback: it tests the CAMERA's model of the
// staging, not the world's (world.ts staging is invisible statically).
function cameraDerivedBoxes(sh, beat, storyMod, beatsMod, storySrc) {
  const out = [];
  if (!storySrc) return out;
  const m = storySrc.match(new RegExp(`case ${sh.id}:([\\s\\S]*?)(?=\\n    case \\d+:|\\n    default:)`));
  if (!m) return out;
  const block = m[1];
  const resolveIdent = (name) => {
    if (storyMod && Array.isArray(storyMod[name])) return storyMod[name];
    if (beatsMod && Array.isArray(beatsMod[name])) return beatsMod[name];
    return null;
  };
  const resolveVecExpr = (expr) => {
    const parts = expr.split(",").map((s) => s.trim());
    if (parts.length !== 3) return null;
    const vals = parts.map((p) => {
      const num = Number(p);
      if (!Number.isNaN(num)) return num;
      const em = p.match(/^([A-Z][A-Z0-9_]*)\[(\d+)\]$/);
      if (em) { const v = resolveIdent(em[1]); return v ? v[Number(em[2])] : NaN; }
      return NaN;
    });
    return vals.some((v) => Number.isNaN(v)) ? null : vals;
  };
  const actors = [];
  if (beat && beat.speakingActor) actors.push(beat.speakingActor);
  for (const pa of (beat && beat.passiveActors) || []) actors.push(pa);
  const labelFor = (pos, role) => {
    for (const a of actors) {
      if (Math.hypot(a.pos[0] - pos[0], a.pos[2] - pos[2]) < 0.5) return a.id;
    }
    return `cam:${role}`;
  };
  const pushActorAt = (pos, headH, role) => {
    const id = labelFor(pos, role);
    const { body, head } = actorBoxes({ id, pos, headHeight: headH }, headH);
    out.push(body, head);
  };
  const sb = block.match(/speakerBase:\s*([A-Z][A-Z0-9_]*)/);
  if (sb) {
    const base = resolveIdent(sb[1]);
    if (base) {
      const hh = block.match(/headHeight:\s*([\d.]+)/);
      pushActorAt(base, hh ? Number(hh[1]) : 1.48, "speaker");
    }
    return out;
  }
  const sh2 = block.match(/subjectHead:\s*\[([^\]]+)\]/);
  if (sh2) {
    const pt = resolveVecExpr(sh2[1]);
    if (pt) pushActorAt([pt[0], pt[1] - 1.48, pt[2]], 1.48, "subject");
    return out;
  }
  const an = block.match(/anchor:\s*([A-Z][A-Z0-9_]*)/);
  const su = block.match(/subject:\s*([A-Z][A-Z0-9_]*)/);
  if (an && su) {
    const aPos = resolveIdent(an[1]);
    const sPos = resolveIdent(su[1]);
    if (aPos) pushActorAt(aPos, 1.48, "anchor");
    if (sPos) pushActorAt(sPos, 1.48, "subject");
  }
  return out;
}

// ---------------------------------------------------------------- gate
function runGate(storyPath, opts = {}) {
  const promote = opts.promote ?? PROMOTE;
  const storyMod = loadTsModule(path.resolve(storyPath));
  const dir = path.dirname(path.resolve(storyPath));
  const beatsPath = path.join(dir, "breakdown.ts");
  const beatsMod = fs.existsSync(beatsPath) ? loadTsModule(beatsPath) : {};
  const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || null;
  const shotBeats = storyMod.SHOT_BEATS || null;
  const beats = beatsMod.STORY_BEATS || beatsMod.BEATS || null;
  const locations = beatsMod.LOCATIONS || [];
  if (!shots || !shotEval || !shotBeats || !beats || typeof projectNdc !== "function") {
    warn(`[NDC] skipped: needs executable story evaluator + SHOT_BEATS + STORY_BEATS + projectNdc (shots=${shots ? shots.length : 0}, evaluator=${Boolean(shotEval)}, beats=${Boolean(beats)}).`);
    return { warnings, failures, findings: [] };
  }
  const beatById = new Map(beats.map((b) => [b.id, b]));
  // propById: id -> { prop, locId } — a prop lives in ONE location, and a
  // beat-level required prop must be checked ONLY in shots whose scene is
  // that location (58 false FAILs before this: beat 16's papan_subuh +
  // diorama_musala live in cutaway_subuh but were checked in S31, whose
  // scene is jalan_gelap — they are behind the camera there).
  const propById = new Map();
  for (const loc of locations) {
    for (const p of loc.heroProps || []) {
      if (typeof p.x === "number" && typeof p.radius === "number" && typeof p.height === "number") propById.set(p.id, { prop: p, locId: loc.id });
    }
  }
  // Also pick up heroProps declared directly on beats (cutaway locations).
  for (const b of beats) {
    for (const p of b.heroProps || []) {
      if (typeof p.x === "number" && typeof p.radius === "number" && typeof p.height === "number") propById.set(p.id, { prop: p, locId: b.locationId });
    }
  }
  const resolveProp = (id) => {
    if (propById.has(id)) return propById.get(id);
    for (const key of propById.keys()) if (key.startsWith(id + "_") || key === id) return propById.get(key);
    return null;
  };
  const storySrc = fs.readFileSync(path.resolve(storyPath), "utf8");
  const findings = [];
  // Beat-level required props that were out/behind in a shot, and the
  // (beat, prop) pairs seen in-frame at least once. Emitted as one WARN
  // per pair after the loop, only for never-seen pairs (see header).
  const beatPropOut = new Map();
  const beatPropSeen = new Set();
  const recordPropOut = (beatId, sh, t, pr, u, f) => {
    const key = `${beatId}|${t.id}`;
    const score = Math.abs(pr.centreNdc.x) + Math.abs(pr.centreNdc.y) + (1 - pr.visibleFrac);
    const prev = beatPropOut.get(key);
    if (!prev || score > prev.score) beatPropOut.set(key, { shot: sh.id, u, f, ndc: [pr.centreNdc.x, pr.centreNdc.y], visibleFrac: pr.visibleFrac, score, id: t.id, beat: beatId });
  };
  for (const sh of shots) {
    const beat = beatById.get(shotBeats[sh.id]);
    if (!beat) continue;
    const actors = new Map();
    if (beat.speakingActor) actors.set(beat.speakingActor.id, beat.speakingActor);
    for (const pa of beat.passiveActors || []) actors.set(pa.id, pa);
    // Targets: shot subject + every requiredInFrameProp of the beat —
    // but a prop only in shots whose scene is the prop's location.
    const targets = [];
    const seenTarget = new Set();
    const pushTarget = (b) => { if (!seenTarget.has(b.id)) { seenTarget.add(b.id); targets.push(b); } };
    const pushPropTarget = (entry) => { if (entry && (!entry.locId || entry.locId === sh.scene)) pushTarget(propBox(entry.prop)); };
    // The shot's own subject is the only target that can FAIL for being
    // out of frame (see header); everything else is beat-level (WARN).
    const subjectIds = new Set();
    if (typeof sh.subject === "string") {
      if (actors.has(sh.subject)) { subjectIds.add(sh.subject); subjectIds.add(`${sh.subject}:head`); }
      else { const e = resolveProp(sh.subject); if (e) subjectIds.add(e.prop.id); }
    }
    if (typeof sh.subject === "string") {
      if (actors.has(sh.subject)) {
        const { body, head } = actorBoxes(actors.get(sh.subject));
        pushTarget(body); pushTarget(head);
      } else {
        pushPropTarget(resolveProp(sh.subject));
      }
    }
    for (const pid of beat.requiredInFrameProps || []) {
      if (actors.has(pid)) {
        const { body, head } = actorBoxes(actors.get(pid));
        pushTarget(body); pushTarget(head);
      } else {
        pushPropTarget(resolveProp(pid));
      }
    }
    // Camera-derived subject (fallback when the beat declares no actor for
    // the shot subject — S31: beat 16 has no actor, Pak RT lives only in
    // the cameraFor call). Also feeds the occluder list (an over-shoulder
    // anchor is the foreground figure).
    const camBoxes = cameraDerivedBoxes(sh, beat, storyMod, beatsMod, storySrc);
    for (const b of camBoxes) pushTarget(b);
    if (targets.length === 0) continue;
    // Occluders: every actor in the beat + every hero prop in THIS scene.
    const occluders = [];
    for (const a of actors.values()) occluders.push(actorBoxes(a).body);
    for (const b of camBoxes) if (b.kind === "actor") occluders.push(b);
    for (const { prop, locId } of propById.values()) {
      if (locId && locId !== sh.scene) continue;
      occluders.push(propBox(prop));
    }
    const span = Math.max(1, sh.b - sh.a);
    const warnedPairs = new Set();
    for (const u of US) {
      const f = Math.round(sh.a + u * span);
      let cam = null;
      try { cam = shotEval(sh.id, f); } catch { cam = null; }
      if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
      const proj = new Map();
      for (const t of targets) {
        const pr = projectBox(t, cam, projectNdc);
        const isSubject = subjectIds.has(t.id);
        if (pr.behind) {
          if (isSubject) {
            fail(`[NDC_SUBJECT_SIZE] Shot ${sh.id} (u=${u}, f=${f}): shot subject '${t.id}' is BEHIND the camera.`);
            findings.push({ shot: sh.id, u, code: "NDC_SUBJECT_SIZE", level: "FAIL", id: t.id, why: "behind-camera" });
          } else {
            recordPropOut(beat.id, sh, t, pr, u, f);
          }
          continue;
        }
        proj.set(t.id, pr);
        // Out of frame is a FAIL only for the shot's own subject. A macro
        // subject that fills the frame (corners out, centre in) is a
        // legitimate close-up — WARN, even at < 25% visible area.
        const centreOut = !pr.centreNdc.inFront || Math.abs(pr.centreNdc.x) > 1 || Math.abs(pr.centreNdc.y) > 1;
        if (centreOut) {
          if (isSubject) {
            fail(`[NDC_SUBJECT_SIZE] Shot ${sh.id} (u=${u}, f=${f}): shot subject '${t.id}' is out of frame — centre ndc=(${pr.centreNdc.x.toFixed(2)}, ${pr.centreNdc.y.toFixed(2)}) inFront=${pr.centreNdc.inFront}, visible ${(pr.visibleFrac * 100).toFixed(0)}% of its projected area.`);
            findings.push({ shot: sh.id, u, code: "NDC_SUBJECT_SIZE", level: "FAIL", id: t.id, why: "out-of-frame", ndc: [pr.centreNdc.x, pr.centreNdc.y], visibleFrac: pr.visibleFrac });
          } else {
            recordPropOut(beat.id, sh, t, pr, u, f);
          }
        } else {
          if (!isSubject) beatPropSeen.add(`${beat.id}|${t.id}`);
          if (pr.outCorner || pr.visibleFrac < 0.25) {
            // P-2: a non-macro PROP subject with a corner out of frame is
            // clipped, not a close-up. Macro / actor / beat-level stay WARN.
            const wFrac = (pr.rect.x1 - pr.rect.x0) / FRAME_W;
            const camDist = Math.hypot(...sub([t.cx, t.cy, t.cz], cam.pos));
            const clip = decideClip({ kind: t.kind, isSubject, clipped: true, wFrac, camDist });
            if (clip === "FAIL") {
              emitPromotion(findings, { shot: sh.id, u, code: "SUBJECT_CLIPPED", level: "FAIL", id: t.id, why: "partial-crop", extra: { ndc: pr.outCorner ? [pr.outCorner.x, pr.outCorner.y] : null, visibleFrac: pr.visibleFrac, wFrac, camDist }, message: `Shot ${sh.id} (u=${u}, f=${f}): shot subject '${t.id}' is CLIPPED — corner ndc=(${pr.outCorner ? `${pr.outCorner.x.toFixed(2)}, ${pr.outCorner.y.toFixed(2)}` : "in"}), centre in-frame, visible ${(pr.visibleFrac * 100).toFixed(0)}%, width ${(wFrac * 100).toFixed(0)}% of frame, camera ${camDist.toFixed(2)} m away (not macro: width <= 50% and distance >= 1.5 m).` }, promote);
            } else {
              const macroNote = (isSubject && t.kind === "prop") ? ` Macro (width ${(wFrac * 100).toFixed(0)}% / camera ${camDist.toFixed(2)} m) — a close-up crop is legitimate.` : "";
              warn(`[NDC_SUBJECT_SIZE] Shot ${sh.id} (u=${u}, f=${f}): '${t.id}' is partially cropped — corner ndc=(${pr.outCorner ? `${pr.outCorner.x.toFixed(2)}, ${pr.outCorner.y.toFixed(2)}` : "in"}), centre in-frame, visible ${(pr.visibleFrac * 100).toFixed(0)}%. Check the proof set: a macro fill is fine, an accidental crop is not.${macroNote}`);
              findings.push({ shot: sh.id, u, code: "NDC_SUBJECT_SIZE", level: "WARN", id: t.id, why: "partial-crop", ndc: pr.outCorner ? [pr.outCorner.x, pr.outCorner.y] : null, visibleFrac: pr.visibleFrac });
            }
          } else if (t.kind === "prop") {
            const wFrac = (pr.rect.x1 - pr.rect.x0) / FRAME_W;
            if (wFrac < TOO_SMALL_WARN_FRAC) {
              // P-3: a hero prop in its key shot (isSubject) that small is
              // unreadable. Beat-level props stay WARN.
              if (decideTooSmall({ kind: t.kind, isSubject, wFrac }) === "FAIL") {
                emitPromotion(findings, { shot: sh.id, u, code: "SUBJECT_TOO_SMALL", level: "FAIL", id: t.id, why: "too-small", extra: { wFrac }, message: `Shot ${sh.id} (u=${u}, f=${f}): hero prop '${t.id}' in its key shot projects to ${(wFrac * 100).toFixed(1)}% of frame width (${Math.round(pr.rect.x1 - pr.rect.x0)} px @1080) — too small to read.` }, promote);
              } else {
                warn(`[NDC_SUBJECT_SIZE] Shot ${sh.id} (u=${u}, f=${f}): '${t.id}' projects to ${(wFrac * 100).toFixed(1)}% of frame width (${Math.round(pr.rect.x1 - pr.rect.x0)} px @1080) — too small to read.`);
                findings.push({ shot: sh.id, u, code: "NDC_SUBJECT_SIZE", level: "WARN", id: t.id, why: "too-small", wFrac });
              }
            }
          }
        }
      }
      // Occlusion: each target vs each nearer occluder. Targets whose
      // centre is out of frame are skipped — their screen rect is mostly
      // outside and overlap against it is meaningless.
      for (const t of targets) {
        const tPr = proj.get(t.id);
        if (!tPr) continue;
        if (Math.abs(tPr.centreNdc.x) > 1 || Math.abs(tPr.centreNdc.y) > 1) continue;
        const tCentre = [t.cx, t.cy, t.cz];
        for (const o of occluders) {
          if (o.id === t.id || o.id === t.id.replace(/:head$/, "")) continue;
          if (t.support && t.support.targetId === o.id) continue; // carrier
          if (pointInBox(tCentre, o)) continue; // embedded (e.g. attic window)
          const oPr = projectBox(o, cam, projectNdc);
          // Skip only occluders that are behind the camera or ENTIRELY out
          // of frame. A partially-visible occluder (corner out) can still
          // cover the target — e.g. a wall entering from the frame edge —
          // so outCorner alone must not exempt it.
          if (oPr.behind || oPr.visibleFrac === 0) continue;
          if (oPr.depth >= tPr.depth - 0.1) continue; // not nearer
          const pairKey = `${sh.id}|${t.id}|${o.id}`;
          const frac = rectOverlapFrac(oPr.rect, tPr.rect);
          // The ray test only CONFIRMS a medium screen overlap (frac >=
          // 0.10). A lone ray through a tiny box (e.g. the sparkler stick
          // crossing Pak RT at frac 0.08) is not occlusion — coverage is.
          // P-1: the CENTRE ray is computed for every candidate (frac >=
          // 0.10), not just the medium-overlap band — a 54% screen
          // overlap (pre-fix S21) still needs the centre ray to promote.
          // Corner rays are only consulted for the WARN path: they never
          // promote (HEAD false-positive evidence, see header).
          let rayHit = null;
          let centreRayHit = null;
          if (frac >= 0.1) {
            centreRayHit = segHitsBox(cam.pos, tCentre, o);
            rayHit = centreRayHit;
            if (!rayHit && frac < OCCLUDE_WARN_FRAC) {
              for (const c of boxCorners(t)) { rayHit = segHitsBox(cam.pos, c, o); if (rayHit) break; }
            }
          }
          if (frac >= OCCLUDE_WARN_FRAC || rayHit) {
            if (warnedPairs.has(pairKey)) continue;
            warnedPairs.add(pairKey);
            const how = frac >= OCCLUDE_WARN_FRAC
              ? `screen overlap ${(frac * 100).toFixed(0)}% of '${t.id}' covered by nearer '${o.id}' (depth ${oPr.depth.toFixed(2)} m vs ${tPr.depth.toFixed(2)} m)`
              : `ray camera->'${t.id}' hits '${o.id}' at (${rayHit.point.map((v) => v.toFixed(2)).join(", ")})`;
            // P-1: actor/head target + centre-ray confirmation promotes.
            if (decideOcclusion({ kind: t.kind, frac, centreRayHit: Boolean(centreRayHit) }) === "FAIL") {
              emitPromotion(findings, { shot: sh.id, u, code: "SUBJECT_OCCLUDED", level: "FAIL", id: t.id, why: "occluded-raycast-confirmed", extra: { occluder: o.id, frac, rayHit: centreRayHit ? centreRayHit.point : null }, message: `Shot ${sh.id} (u=${u}, f=${f}): '${t.id}' is OCCLUDED — ${how}; centre ray camera->'${t.id}' hits nearer '${o.id}' first at (${centreRayHit.point.map((v) => v.toFixed(2)).join(", ")}).` }, promote);
            } else {
              warn(`[SUBJECT_OCCLUDED_NDC] Shot ${sh.id} (u=${u}, f=${f}): '${t.id}' may be occluded — ${how}. AABB is coarse and actor boxes are standing-figure approximations: confirm in the proof set; do NOT auto-fail.`);
              findings.push({ shot: sh.id, u, code: "SUBJECT_OCCLUDED_NDC", level: "WARN", id: t.id, occluder: o.id, frac, rayHit: rayHit ? rayHit.point : null });
            }
          }
        }
      }
    }
  }
  // Beat-level required props that never appeared in any shot of their
  // beat: one WARN each (worst shot cited). They were seen in no shot, so
  // the beat-level declaration is either wrong or the prop sits where no
  // shot of the beat looks (row end, look-shot only) — proof set decides.
  for (const [key, rec] of beatPropOut) {
    if (beatPropSeen.has(key)) continue;
    warn(`[NDC_SUBJECT_SIZE] Beat ${rec.beat}: required prop '${rec.id}' never in frame in any shot of the beat — worst shot ${rec.shot} (u=${rec.u}, f=${rec.f}): centre ndc=(${rec.ndc[0].toFixed(2)}, ${rec.ndc[1].toFixed(2)}), visible ${(rec.visibleFrac * 100).toFixed(0)}%. Check the proof set: the beat may only look at it, or the recorded position may be one end of a row.`);
    findings.push({ shot: rec.shot, u: rec.u, code: "NDC_SUBJECT_SIZE", level: "WARN", id: rec.id, why: "never-in-beat", ndc: rec.ndc, visibleFrac: rec.visibleFrac });
  }
  return { warnings, failures, findings };
}

// ---------------------------------------------------------------- self-test
function assert(cond, msg, state) {
  if (!cond) { state.failures++; console.error(`[SELF-TEST FAIL] ${msg}`); }
  else state.passes++;
}

function selfTest() {
  const state = { passes: 0, failures: 0 };
  const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  const cam = { pos: [0, 1.5, 0], look: [0, 1.5, -10], fov: 50 };
  // 1. Projection sanity: dead-ahead -> (0,0); behind -> inFront=false.
  const ahead = projectNdc([0, 1.5, -5], cam, ASPECT);
  assert(Math.abs(ahead.x) < 0.01 && Math.abs(ahead.y) < 0.01 && ahead.inFront, `dead-ahead projects to (0,0), got (${ahead.x}, ${ahead.y}) inFront=${ahead.inFront}`, state);
  const behind = projectNdc([0, 1.5, 5], cam, ASPECT);
  assert(behind.inFront === false, `behind-camera point must be inFront=false, got ${JSON.stringify(behind)}`, state);
  // (was [5,1.5,-10] — that genuinely projects to ndc.x ≈ 1.91 at fov 50,
  //  the old bound was wrong arithmetic, not gate logic.)
  const right = projectNdc([2, 1.5, -10], cam, ASPECT);
  assert(right.inFront && right.x > 0.5 && right.x < 1.5, `right point must have 0.5<x<1.5, got ${right.x}`, state);
  // 2. Box projection: box in front -> rect inside frame; box behind -> behind.
  const near = projectBox({ id: "t", cx: 0, cy: 1.5, cz: -5, hx: 0.3, hy: 0.5, hz: 0.3 }, cam, projectNdc);
  assert(!near.behind && !near.outCorner && near.rect.x0 >= 0 && near.rect.x1 <= FRAME_W, `front box rect must be inside frame, got ${JSON.stringify(near.rect)}`, state);
  const far = projectBox({ id: "t", cx: 0, cy: 1.5, cz: 5, hx: 0.3, hy: 0.5, hz: 0.3 }, cam, projectNdc);
  assert(far.behind === true, `behind-camera box must flag behind`, state);
  // 3. Occlusion synthetic: near box dead-ahead of far box -> overlap ~100% + ray hit.
  const nearBox = { id: "near", cx: 0, cy: 1.5, cz: -2, hx: 0.5, hy: 0.9, hz: 0.2 };
  const farBox = { id: "far", cx: 0, cy: 1.5, cz: -5, hx: 0.5, hy: 0.9, hz: 0.2 };
  const nPr = projectBox(nearBox, cam, projectNdc);
  const fPr = projectBox(farBox, cam, projectNdc);
  const frac = rectOverlapFrac(nPr.rect, fPr.rect);
  assert(frac > 0.9, `collinear boxes must overlap >90%, got ${(frac * 100).toFixed(0)}%`, state);
  const hit = segHitsBox(cam.pos, [farBox.cx, farBox.cy, farBox.cz], nearBox);
  assert(hit && Math.abs(hit.point[2] + 1.8) < 0.05, `ray must hit near box front face z=-1.8, got ${hit ? JSON.stringify(hit.point) : null}`, state);
  // Separated far box -> no overlap, no ray hit.
  const farBox2 = { id: "far2", cx: 4, cy: 1.5, cz: -5, hx: 0.5, hy: 0.9, hz: 0.2 };
  const f2Pr = projectBox(farBox2, cam, projectNdc);
  assert(rectOverlapFrac(nPr.rect, f2Pr.rect) < 0.01, `separated boxes must not overlap`, state);
  assert(!segHitsBox(cam.pos, [farBox2.cx, farBox2.cy, farBox2.cz], nearBox), `ray to separated box must miss`, state);
  // 3b. P-1/P-2/P-3 promotion decisions (spec §3.3). Fixtures are the
  // named checklist FAILs, modelled at the measured geometry.
  // --- P-1 [SUBJECT_OCCLUDED]: geometry -> decision chain.
  const occFrac = frac; // collinear boxes above: frac > 0.9, centre ray hit
  assert(decideOcclusion({ kind: "actor", frac: occFrac, centreRayHit: true }) === "FAIL", `P-1: collinear actor boxes (frac ${(occFrac * 100).toFixed(0)}%, centre ray hit) must promote to FAIL`, state);
  assert(decideOcclusion({ kind: "head", frac: 0.84, centreRayHit: true }) === "FAIL", `P-1 R1-1 (S3 Budi head, frac 0.84, centre ray hit) must FAIL`, state);
  assert(decideOcclusion({ kind: "actor", frac: 0.54, centreRayHit: true }) === "FAIL", `P-1 R1-5 (S21 pak_ustadz, frac 0.54, centre ray hit) must FAIL`, state);
  assert(decideOcclusion({ kind: "head", frac: 0.29, centreRayHit: false }) === "WARN", `P-1 R1-10/R2-7 class (head, frac 0.29, centre ray MISS, corner-only) must stay WARN — same signature as the HEAD fence FP`, state);
  assert(decideOcclusion({ kind: "head", frac: 0.32, centreRayHit: false }) === "WARN", `P-1 HEAD FP signature (head vs fence, frac 0.32, centre miss, S16/S17/S20/S21/S22/S26/S27) must stay WARN`, state);
  assert(decideOcclusion({ kind: "prop", frac: 1.00, centreRayHit: true }) === "WARN", `P-1 HEAD S1 phantom (prop box, frac 1.00, centre ray hit, still visible in render) must stay WARN — props need mesh raycast`, state);
  assert(decideOcclusion({ kind: "actor", frac: 0.05, centreRayHit: true }) === "WARN", `P-1: overlap below the 0.10 floor must stay WARN even with a centre-ray hit`, state);
  assert(decideOcclusion({ kind: "actor", frac: 0.60, centreRayHit: false }) === "WARN", `P-1: corner-only confirmation must never promote`, state);
  // Corner-only geometry exists (thin pole over a chin): centre ray
  // misses the pole, a lower-corner ray hits it — the R1-10/R2-7 shape.
  const poleBox = { id: "pole", cx: 0.22, cy: 1.0, cz: -2.5, hx: 0.03, hy: 0.6, hz: 0.03 };
  const chinBox = { id: "chin", cx: 0.35, cy: 1.38, cz: -5, hx: 0.11, hy: 0.35, hz: 0.11 };
  assert(!segHitsBox(cam.pos, [chinBox.cx, chinBox.cy, chinBox.cz], poleBox), `P-1 fixture: centre ray to the chin must MISS the thin pole`, state);
  assert(boxCorners(chinBox).some((c) => segHitsBox(cam.pos, c, poleBox)), `P-1 fixture: some corner ray to the chin must HIT the thin pole`, state);
  // --- P-2 [SUBJECT_CLIPPED]: macro definition + scoping.
  assert(isMacro(0.51, 3.0) === true, `P-2: width 51% is macro`, state);
  assert(isMacro(0.2, 1.49) === true, `P-2: camera 1.49 m is macro`, state);
  assert(isMacro(0.50, 1.5) === false, `P-2: exactly 50% / 1.5 m is NOT macro (strict > / <)`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: true, wFrac: 0.30, camDist: 3.0 }) === "FAIL", `P-2 R2-1/R2-3 (kotak, non-macro, corner out) must FAIL`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: true, wFrac: 0.20, camDist: 2.0 }) === "FAIL", `P-2 R2-10/R1-13 (gagang, non-macro, corner out) must FAIL`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: true, wFrac: 0.74, camDist: 3.5 }) === "WARN", `P-2 HEAD S37/S38 sandal (macro by width 74%) must stay WARN`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: true, wFrac: 0.53, camDist: 0.99 }) === "WARN", `P-2 pre-fix S35 sparkler (macro by width 53% + dist 0.99 m) must stay WARN`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: true, wFrac: 0.20, camDist: 1.40 }) === "WARN", `P-2 pre-fix S1 box (macro by dist 1.40 m) must stay WARN`, state);
  assert(decideClip({ kind: "actor", isSubject: true, clipped: true, wFrac: 0.20, camDist: 3.0 }) === "WARN", `P-2: actor subjects stay WARN (chest-up framing, not a clip)`, state);
  assert(decideClip({ kind: "prop", isSubject: false, clipped: true, wFrac: 0.30, camDist: 3.0 }) === "WARN", `P-2: beat-level (non-subject) props stay WARN`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: false, wFrac: 0.30, camDist: 3.0 }) === null, `P-2: no corner out means no finding`, state);
  // Geometry -> decision chain: a non-macro box with its centre in-frame
  // but a corner out (|ndc| > 1) must clip-FAIL.
  const clipBox = { id: "kotak", cx: 1.2, cy: 1.5, cz: -5, hx: 0.3, hy: 0.3, hz: 0.3 };
  const clipPr = projectBox(clipBox, cam, projectNdc);
  assert(!clipPr.behind && Math.abs(clipPr.centreNdc.x) < 1 && clipPr.outCorner, `P-2 fixture: box centre must be in-frame with a corner out, got centre=(${clipPr.centreNdc.x.toFixed(2)}) outCorner=${JSON.stringify(clipPr.outCorner)}`, state);
  const clipWFrac = (clipPr.rect.x1 - clipPr.rect.x0) / FRAME_W;
  const clipDist = Math.hypot(clipBox.cx - cam.pos[0], clipBox.cy - cam.pos[1], clipBox.cz - cam.pos[2]);
  assert(clipWFrac > 0.25 && clipWFrac < 0.30 && clipDist > 1.5, `P-2 fixture: box must be non-macro (wFrac=${clipWFrac.toFixed(3)}, dist=${clipDist.toFixed(2)} m)`, state);
  assert(decideClip({ kind: "prop", isSubject: true, clipped: true, wFrac: clipWFrac, camDist: clipDist }) === "FAIL", `P-2 fixture: geometry-derived non-macro clipped prop subject must FAIL`, state);
  // --- P-3 [SUBJECT_TOO_SMALL]: key-shot hero prop < 2% of frame width.
  assert(decideTooSmall({ kind: "prop", isSubject: true, wFrac: 0.014 }) === "FAIL", `P-3 R1-4/R1-9 class (tasbih beads, ~15 px @1080) must FAIL`, state);
  assert(decideTooSmall({ kind: "prop", isSubject: true, wFrac: 0.019 }) === "FAIL", `P-3 R1-20 class (garam, ~20 px @1080) must FAIL`, state);
  assert(decideTooSmall({ kind: "prop", isSubject: true, wFrac: 0.023 }) === null, `P-3 boundary: 25 px (2.3%) is ABOVE the 2% line — no finding (real R1-20 garam sits here)`, state);
  assert(decideTooSmall({ kind: "prop", isSubject: true, wFrac: 0.167 }) === null, `P-3 gap: real tasbih LOOP box (16.7% of frame) is not < 2% — the defect is the beads, not the loop`, state);
  assert(decideTooSmall({ kind: "prop", isSubject: false, wFrac: 0.014 }) === "WARN", `P-3: beat-level props stay WARN`, state);
  assert(decideTooSmall({ kind: "actor", isSubject: true, wFrac: 0.014 }) === null, `P-3: actors are never too-small findings`, state);
  // Geometry -> decision chain: a tiny box 8 m away projects < 2%.
  const tinyBox = { id: "beads", cx: 0, cy: 1.5, cz: -8, hx: 0.02, hy: 0.02, hz: 0.02 };
  const tinyPr = projectBox(tinyBox, cam, projectNdc);
  const tinyWFrac = (tinyPr.rect.x1 - tinyPr.rect.x0) / FRAME_W;
  assert(!tinyPr.behind && tinyWFrac < 0.02, `P-3 fixture: tiny box must project < 2% (got ${(tinyWFrac * 100).toFixed(2)}%)`, state);
  assert(decideTooSmall({ kind: "prop", isSubject: true, wFrac: tinyWFrac }) === "FAIL", `P-3 fixture: geometry-derived too-small prop subject must FAIL`, state);
  // 4. Episode fixed-state assertions (working tree = post-R2-fix state).
  const storyPath = path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
  if (!fs.existsSync(storyPath)) {
    console.log("[SELF-TEST] episode assertions skipped: v2 story.ts not present.");
  } else {
    const before = { w: warnings, f: failures };
    const res = runGate(storyPath);
    // S21 fixed: the LANTERN figure must no longer be occluded (that was
    // the defect). NOTE: 'pak_rt:head' vs 'pagar_bambu' still WARNs once —
    // a KNOWN false positive of the pose-uncertainty head band: the band's
    // lower tail (seated hypothesis, y≈1.03) dips below the 1.2 m fence
    // top while the standing head (1.23–1.73) clears it. The band is kept
    // because it is what catches the S31 pre-fix seated case below; a
    // pose declaration in the beat (P2) will retire this FP.
    const s21lantern = res.findings.filter((x) => x.shot === 21 && x.code === "SUBJECT_OCCLUDED_NDC" && x.id.startsWith("pak_ustadz"));
    const s31 = res.findings.filter((x) => x.shot === 31 && x.code === "SUBJECT_OCCLUDED_NDC");
    const s34fail = res.findings.filter((x) => x.shot === 34 && x.level === "FAIL");
    assert(s21lantern.length === 0, `S21 (fixed) lantern must have no occlusion WARN, got ${JSON.stringify(s21lantern)}`, state);
    assert(s31.length === 0, `S31 (fixed) must have no occlusion WARN, got ${JSON.stringify(s31)}`, state);
    assert(s34fail.length === 0, `S34 (fixed) must have no FAIL (sparkler in-frame), got ${JSON.stringify(s34fail)}`, state);
    assert(res.failures === 0, `fixed tree must have zero NDC FAILs, got ${res.failures}: ${JSON.stringify(res.findings.filter((x) => x.level === "FAIL").slice(0, 3))}`, state);
    // P-1/P-2/P-3 calibration: HEAD must emit NONE of the new tokens in
    // default mode (no promotion candidate survives on the fixed tree).
    const NEW_TOKENS = ["SUBJECT_OCCLUDED", "SUBJECT_CLIPPED", "SUBJECT_TOO_SMALL"];
    const headNew = res.findings.filter((x) => NEW_TOKENS.includes(x.code));
    assert(headNew.length === 0, `fixed tree must emit no promotion tokens in calibration mode, got ${JSON.stringify(headNew.slice(0, 3))}`, state);
    // HEAD under --promote-to-fail must still PASS: the calibrated rules
    // (centre-ray-only, actor/head-only for P-1; prop-subject-only for
    // P-2/P-3) were measured to keep HEAD green.
    const beforePromote = { w: warnings, f: failures };
    const resPromote = runGate(storyPath, { promote: true });
    const promoteFails = resPromote.findings.filter((x) => x.level === "FAIL");
    assert(promoteFails.length === 0, `fixed tree must have zero FAILs even with --promote-to-fail, got ${JSON.stringify(promoteFails.slice(0, 3))}`, state);
    assert(resPromote.failures - beforePromote.f === 0, `fixed tree promote-mode failure delta must be 0, got ${resPromote.failures - beforePromote.f}`, state);
    warnings = beforePromote.w; failures = beforePromote.f;
    // 5. Pre-fix detection proof (only when the HEAD-archive scratch copy
    // exists — it is not part of the repo, so this is skipped elsewhere).
    const prefixPath = path.join(process.env.HOME || "~", "workspace/scratch-p0/ndc-prefix/src/series/rombongan-gelap-subuh-v2/story.ts");
    if (fs.existsSync(prefixPath)) {
      const pre = runGate(prefixPath);
      // Calibration mode: P-1 candidates emit the NEW token as WARN.
      const pre21 = pre.findings.filter((x) => x.shot === 21 && x.code === "SUBJECT_OCCLUDED" && x.id.startsWith("pak_ustadz"));
      const pre21cal = pre21.filter((x) => x.level === "WARN" && x.calibration === true);
      const pre31 = pre.findings.filter((x) => x.shot === 31 && x.code === "SUBJECT_OCCLUDED_NDC" && x.id.includes("speaker") && x.occluder === "pagar_bambu");
      const pre31promoted = pre.findings.filter((x) => x.shot === 31 && x.code === "SUBJECT_OCCLUDED");
      const pre34fail = pre.findings.filter((x) => x.shot === 34 && x.level === "FAIL");
      const pre34occ = pre.findings.filter((x) => x.shot === 34 && x.code === "SUBJECT_OCCLUDED_NDC" && x.id === "kembang_api_kecil");
      assert(pre21cal.length > 0, `S21 (pre-fix) must WARN [SUBJECT_OCCLUDED] in calibration mode (R1-5 lantern occluded by Pak RT), got ${JSON.stringify(pre.findings.filter((x) => x.shot === 21 && x.code === "SUBJECT_OCCLUDED"))}`, state);
      assert(pre31.length > 0, `S31 (pre-fix) must WARN the speaker head occluded by the fence, got none`, state);
      assert(pre31promoted.length === 0, `S31 (pre-fix) must NOT promote (corner-only ray, same signature as HEAD FP), got ${JSON.stringify(pre31promoted)}`, state);
      assert(pre34fail.length === 0, `S34 (pre-fix) must have no FAIL (sparkler in-frame, only occluded), got ${JSON.stringify(pre34fail)}`, state);
      assert(pre34occ.length > 0, `S34 (pre-fix) must WARN the sparkler occluded by Pak RT, got none`, state);
      // Promote mode on the pre-fix tree: R1-1 (S3/S4 Budi) + R1-5 (S21)
      // FAIL with [SUBJECT_OCCLUDED]; S31/S35/S1 stay un-promoted.
      const beforePrePromote = { w: warnings, f: failures };
      const preP = runGate(prefixPath, { promote: true });
      const preP21 = preP.findings.filter((x) => x.shot === 21 && x.code === "SUBJECT_OCCLUDED" && x.level === "FAIL" && x.id.startsWith("pak_ustadz"));
      const preP3 = preP.findings.filter((x) => (x.shot === 3 || x.shot === 4) && x.code === "SUBJECT_OCCLUDED" && x.level === "FAIL" && x.id.startsWith("budi"));
      const preP31 = preP.findings.filter((x) => x.shot === 31 && x.code === "SUBJECT_OCCLUDED");
      const prePClip = preP.findings.filter((x) => x.code === "SUBJECT_CLIPPED");
      assert(preP21.length > 0, `S21 (pre-fix, promote) must FAIL [SUBJECT_OCCLUDED] (R1-5), got none`, state);
      assert(preP3.length > 0, `S3/S4 (pre-fix, promote) must FAIL [SUBJECT_OCCLUDED] (R1-1 Budi occluded by Pak RT), got none`, state);
      assert(preP31.length === 0, `S31 (pre-fix, promote) must still not promote [SUBJECT_OCCLUDED], got ${JSON.stringify(preP31)}`, state);
      assert(prePClip.length === 0, `pre-fix tree must emit no [SUBJECT_CLIPPED] (S1 box + S35 sparkler are macro by the spec definition), got ${JSON.stringify(prePClip.slice(0, 3))}`, state);
      assert(preP.failures - beforePrePromote.f > 0, `pre-fix promote run must add FAILs, got delta ${preP.failures - beforePrePromote.f}`, state);
      warnings = beforePrePromote.w; failures = beforePrePromote.f;
    } else {
      console.log("[SELF-TEST] pre-fix detection proof skipped: scratch prefix not present.");
    }
    // The gate run above already printed its WARN/FAIL lines; reset the
    // global counters so the self-test verdict is about the unit checks.
    warnings = before.w; failures = before.f;
  }
  console.log(`[SELF-TEST] passes=${state.passes} failures=${state.failures}`);
  return state.failures > 0 ? 1 : 0;
}

// ---------------------------------------------------------------- CLI
// Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls.
// It returns the process exit code instead of calling process.exit, so
// importing this module never kills the importer (same pattern as
// qa_camera.mjs). The CLI below only runs when this file is invoked
// directly as a script.
export function runCli(argv = process.argv.slice(2)) {
  const args = argv.slice();
  if (args.includes("--self-test")) return selfTest();
  const promote = args.includes("--promote-to-fail") || PROMOTE;
  const storyArg = args.find((a) => !a.startsWith("--"));
  const storyPath = storyArg
    ? path.resolve(storyArg)
    : path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
  const res = runGate(storyPath, { promote });
  console.log(`[NDC QA DONE] story=${path.relative(ROOT, storyPath)} warnings=${res.warnings} failures=${res.failures}`);
  if (res.failures > 0) {
    console.error(`[NDC QA FAIL] ${res.failures} hard gate(s) failed — fix story.ts / breakdown.ts before cloud render.`);
    return 1;
  }
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_ndc_subject.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
