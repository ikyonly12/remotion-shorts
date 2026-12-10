#!/usr/bin/env node
/**
 * Pop + dissolve-ghost QA gate — `[POP]` / `[DISSOLVE_GHOST]`
 * (report `~/workspace/research_notes/deteksi-semua-bug-dari-kode-20261210/report.md`
 * §2.4 + §3.2 #19; preflight-perfect-spec §6.1 kick item is the sibling gate).
 *
 * Motion is data: the camera path (`cameraFor`), the subject staging
 * (`world.ts` per-shot `makeHero` + `locomotionPhase` walks) and the dissolve
 * windows (`resolveShotTransitions` / `layersAt`) are all code. This gate
 * samples them and fails the episode when the picture must jump or double.
 *
 * Checks (each failure fails the episode):
 *
 *   [POP]  (a) within-shot isolated spike — a subject's screen centroid or
 *          size, sampled every 3 frames inside one shot, jumps in ONE step
 *          far beyond the shot's own smooth motion (step > floor AND > 4x
 *          the shot median step). A crash zoom / whip pan / follow-track
 *          ramps smoothly (neighbours are large too) and does NOT trip
 *          this; a `cut: true` CamKey firing mid-shot, a branch switch in
 *          `cameraFor`, or a subject teleport inside a shot DOES.
 *          The same spike rule is applied to the raw camera path
 *          (pos / look / fov per 3 frames). Kick windows are EXCLUDED:
 *          kicks are declared motion and the kick gate owns them
 *          (`qa_kick_visibility.mjs`); the flip-sign alternation of
 *          `evalKicks` would otherwise read as a spike on every kick.
 *          (b) actor teleport across a shot boundary — the same actor id is
 *          staged > 0.5 m apart at the end of shot N vs the start of shot
 *          N+1, in the SAME scene with no time jump, and is in-frame on
 *          both sides with a screen-centroid jump > 60 px. A location /
 *          time jump exempts it (the actor legitimately re-enters
 *          elsewhere); an out-of-frame side exempts it (the jump is
 *          invisible — an off-screen reposition done right).
 *          (c) undeclared jump cut — across a boundary with NO declared
 *          transition and effective xfade == 0, the same subject's screen
 *          rect jumps (centroid > 60 px or size ratio > 25%). A declared
 *          cut is a reframe by definition (its quality is the shot-
 *          contrast gate's job); an UNDECLARED one that jumps reads as a
 *          pop. A dissolve boundary is the ghost check's job, not this.
 *
 *   [DISSOLVE_GHOST]  same-actor teleport across a DISSOLVE boundary:
 *          during the dissolve window, at a frame where the real
 *          `layersAt` incoming alpha is in (0.15, 0.85), the SAME actor
 *          is in-frame in BOTH layers at world positions > 0.5 m apart —
 *          the viewer sees two copies of one person at once. Reported
 *          with the screen overlap % (intersection / smaller box),
 *          centroid distance and world jump. The overlap % is EVIDENCE,
 *          not the trigger, and that is deliberate:
 *
 *          ── CALIBRATION (measured 2026-12-10, do not "fix" by feel) ──
 *          The naive rule (any outgoing/incoming subject-box overlap
 *          during a dissolve) FIRES on ~60% of the dissolve boundaries
 *          of the CLEAN head episode `rombongan-gelap-subuh-v2` (e.g.
 *          S3→S4 budi/budi 84%, S13→S14 pak_rt 100%, S32→S33 papan 100%
 *          with centroids only 30 px apart). Those are normal dissolves
 *          between different framings of the SAME world position — the
 *          brain reads them as a transition, not a double. What the eye
 *          actually flags as a ghost is the same figure in TWO WORLD
 *          PLACES at once (a teleport under the dissolve). Hence the
 *          trigger is the world discontinuity; the screen overlap % is
 *          reported so the builder can see how badly the two images
 *          collide. A same-subject dissolve with NO world jump is NOT
 *          flagged here — its quality is a Stage 6.5 / L3 pixel-diff
 *          question (report §5), not a static FAIL.
 *
 *          What this gate does NOT cover (honest limits): pops that live
 *          only in the 2D draw functions (`toon.ts` pose steps, overlay
 *          hard-cuts in the `.tsx`) and in `onFrame` update code are not
 *          visible to this sampler — they need the L3 pixel-diff cross-
 *          check (report §5). A dissolve whose two layers move at very
 *          different screen velocities (tracking shot dissolving into a
 *          static shot — the ep 4 evaluation's f566/f1176/f1224 frames)
 *          doubles the BACKGROUND, which no subject box measures; that
 *          is a known gap, reported as a WARN when the layer velocities
 *          differ by > 8 px/frame on the shot subject (see
 *          `[DISSOLVE_GHOST]` WARN below), not a FAIL.
 *
 * Subjects: per-shot actor positions come from `world.ts` (the truth —
 * breakdown.ts static positions are the u=0 pose and LIE for multi-shot
 * beats: ep 4 beat 9 stages Pak RT at the door for S14–S17 while world.ts
 * walks him to [0.5,-10.0] in S15 and keeps him there in S16). The parser
 * reads `makeHero("id", x, z, ...)` inside `if (shotId === N)` blocks,
 * resolving literals, `CONST[0]/CONST[2]` (from story.ts / breakdown.ts)
 * and `locomotionPhase([x1,z1],[x2,z2], uShot)` walks (from→to over the
 * shot). Props come from breakdown.ts heroProps (static). A subject the
 * gate cannot resolve is UNMEASURED (warn), never guessed.
 *
 * Usage:
 *   node scripts/qa_pop_ghost.mjs <story.ts>
 *   node scripts/qa_pop_ghost.mjs --all
 *   node scripts/qa_pop_ghost.mjs --self-test
 *
 * Exit codes: 0 = PASS (or SKIP: nothing measurable), 1 = FAIL,
 * 2 = usage / bad input.
 *
 * This gate runs the REAL `src/core/camera.ts` logic (`cameraFor` is the
 * episode's own evaluator, `resolveShotTransitions` / `layersAt` /
 * `evalKicks` are the real module) and the REAL `projectNdc`
 * (`src/core/propContract.ts`, same math as THREE.PerspectiveCamera).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRAME_W = 1080;
const FRAME_H = 1920;
const SAMPLE_EVERY = 3; // frames, per report §3.2 #19

export const LIMITS = {
  /** Within-shot spike: centroid step floor (px per 3-frame step). */
  spikeCentroidPx: 40,
  /** Within-shot spike: size-ratio change floor per 3-frame step. */
  spikeSizeRatio: 0.25,
  /** Within-shot spike: step must exceed this multiple of the shot median step. */
  spikeRatioVsMedian: 4,
  /** Camera-path spike floors (per 3-frame step). */
  spikeCamPosM: 0.3,
  spikeCamLookM: 0.3,
  spikeCamFovDeg: 2,
  /** Teleport: world jump floor (m) across a boundary. */
  teleportWorldM: 0.5,
  /** Teleport: screen-centroid jump floor (px) across a boundary. */
  teleportScreenPx: 60,
  /** Undeclared cut: size-ratio change floor. */
  undeclaredSizeRatio: 0.25,
  /** Dissolve-ghost alpha band (report §2.4). */
  ghostAlphaLo: 0.15,
  ghostAlphaHi: 0.85,
  /** Dissolve velocity-mismatch WARN floor (px/frame on the subject). */
  ghostVelocityWarnPxPerFrame: 8,
  /**
   * Opening-settle frames: sample pairs starting inside the first N frames
   * of a shot are NOT spike-checked. A shot opens with its entry move —
   * a crash-zoom snap (`crashZoomShot` snapEndU ≈ 0.22 of the shot, e.g.
   * gorengan S9 fov 54→36 in ~9 frames, 70% size jump in 3 frames) or a
   * whip-pan entry — and that snap is the grammar, not a pop. A spike
   * later in the shot has no such excuse. Calibration: without this,
   * gorengan S9 + hihu S3 (both deliberate crash-zoom openings after a
   * hard cut) false-fire; with it, the synthetic mid-shot step function
   * still fires.
   */
  openingSettleFrames: 9,
  /** Frames per second (from camera.ts FPS). */
  fps: 30,
};

// ---------- small vector / projection helpers (same math as qa_ndc_subject.mjs) ----------

const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vlen = (v) => Math.hypot(v[0], v[1], v[2]);
const vnorm = (a) => {
  const l = vlen(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const median = (xs) => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

function boxCorners(b) {
  const out = [];
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const sz of [-1, 1])
        out.push([b.cx + sx * b.hx, b.cy + sy * b.hy, b.cz + sz * b.hz]);
  return out;
}

/**
 * Project an actor's HEAD point (y = 1.48 m) to screen px. The head is what
 * the viewer tracks across a boundary: in a close-up the body-box centre
 * (y = 0.87 m) can sit below the frame while the face is dead centre
 * (ep 1 S4 crash-zoom CU: body centre ndc.y = -1.27 at f256, head in
 * frame) — a body-centre in-frame test would wrongly call that teleport
 * invisible. Returns { x, y, inFrame } (px, 1080x1920).
 */
function headPx(pos, cam, projectNdc) {
  const n = projectNdc([pos[0], 1.48, pos[2]], {
    pos: cam.pos, look: cam.look, fov: cam.fov ?? 46,
  });
  return {
    x: ((n.x + 1) / 2) * FRAME_W,
    y: ((1 - n.y) / 2) * FRAME_H,
    inFrame: n.inFront && Math.abs(n.x) <= 1.05 && Math.abs(n.y) <= 1.05,
  };
}

/**
 * Project an AABB to a screen rect (px). Returns null when any corner is
 * behind the camera (untrustworthy); `centre` is always the projected box
 * centre and is used for the in-frame test (robust for big/near boxes
 * whose corners leave the frustum).
 */
function projectBox(box, cam, projectNdc) {
  const fwd = vnorm(vsub(cam.look, cam.pos));
  const centre = [box.cx, box.cy, box.cz];
  const depth = vdot(vsub(centre, cam.pos), fwd);
  const cn = projectNdc(centre, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 });
  const centrePx = { x: ((cn.x + 1) / 2) * FRAME_W, y: ((1 - cn.y) / 2) * FRAME_H };
  const inFrame =
    cn.inFront && Math.abs(cn.x) <= 1.05 && Math.abs(cn.y) <= 1.05;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  let anyBehind = false;
  for (const c of boxCorners(box)) {
    const n = projectNdc(c, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 });
    if (!n.inFront) { anyBehind = true; continue; }
    const px = ((n.x + 1) / 2) * FRAME_W;
    const py = ((1 - n.y) / 2) * FRAME_H;
    x0 = Math.min(x0, px); y0 = Math.min(y0, py);
    x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  if (anyBehind || !Number.isFinite(x0)) return { rect: null, centrePx, centreNdc: cn, inFrame, depth };
  return {
    rect: { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 },
    centrePx, centreNdc: cn, inFrame, depth,
  };
}

const rectArea = (r) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
function rectOverlap(a, b) {
  const ix0 = Math.max(a.x0, b.x0), iy0 = Math.max(a.y0, b.y0);
  const ix1 = Math.min(a.x1, b.x1), iy1 = Math.min(a.y1, b.y1);
  const inter = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
  const minArea = Math.min(rectArea(a), rectArea(b));
  return { inter, fracMin: minArea > 0 ? inter / minArea : 0 };
}

const actorBox = (id, pos) => ({
  id, kind: "actor",
  cx: pos[0], cy: (pos[1] ?? 0) + 0.87, cz: pos[2],
  hx: 0.28, hy: 0.87, hz: 0.18,
});
const propBox = (p) => ({
  id: p.id, kind: "prop",
  cx: p.x, cy: p.y + p.height / 2, cz: p.z,
  hx: p.radius, hy: p.height / 2, hz: p.radius,
});

// ---------- story / breakdown loading (same pattern as qa_ndc_subject.mjs) ----------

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

function loadEpisode(storyPath) {
  const storyMod = loadTs(path.resolve(storyPath));
  const dir = path.dirname(path.resolve(storyPath));
  const beatsPath = path.join(dir, "breakdown.ts");
  const beatsMod = fs.existsSync(beatsPath) ? loadTs(beatsPath) : {};
  const pc = loadTs(path.join(ROOT, "src/core/propContract.ts"));
  const cam = loadTs(path.join(ROOT, "src/core/camera.ts"), { jsx: "react" });
  return { storyMod, beatsMod, dir, projectNdc: pc.projectNdc, cam };
}

// ---------- world.ts per-shot staging parse ----------

function balancedBlock(txt, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < txt.length; i++) {
    if (txt[i] === "{") depth++;
    else if (txt[i] === "}") {
      depth--;
      if (depth === 0) return txt.slice(openIdx, i + 1);
    }
  }
  return null;
}

/** Resolve a V3 const (`export const NAME ... = [x, y, z]`) from story/breakdown. */
function resolveVec3Const(worldDir, name) {
  for (const f of ["breakdown.ts", "story.ts"]) {
    const p = path.join(worldDir, f);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, "utf8");
    const m = txt.match(new RegExp(`export const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`));
    if (m) {
      const v = m[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
      if (!v.some((x) => Number.isNaN(x))) return v;
    }
  }
  return null;
}

/**
 * Parse `world.ts` per-shot actor staging. Returns Map shotId -> [{ id,
 * pos: [x,0,z] } | { id, walk: { from: [x,z], to: [x,z] } }].
 * Supports `makeHero("id", X, Z, ...)` where X/Z are literals, `CONST[0]` /
 * `CONST[2]`, or `<walkVar>.x` / `<walkVar>.z` with
 * `const <walkVar> = locomotionPhase([x1,z1],[x2,z2], uShot)` (elements
 * literals or `CONST[0]/CONST[2]`). Anything else is skipped and reported.
 */
export function parseWorldStaging(worldDir) {
  const skipped = [];
  const wPath = path.join(worldDir, "world.ts");
  if (!fs.existsSync(wPath)) return { byShot: new Map(), skipped, missing: true };
  const txt = fs.readFileSync(wPath, "utf8");
  const ifBlocks = [];
  const ifRe = /if\s*\((shotId[^)]*)\)\s*\{/g;
  let m;
  while ((m = ifRe.exec(txt)) !== null) {
    const cond = m[1];
    const shots = new Set();
    for (const em of cond.matchAll(/shotId\s*===\s*(\d+)/g)) shots.add(Number(em[1]));
    const rangeM = cond.match(/shotId\s*>=\s*(\d+)\s*&&\s*shotId\s*<=\s*(\d+)/);
    if (rangeM) for (let s = Number(rangeM[1]); s <= Number(rangeM[2]); s++) shots.add(s);
    if (shots.size === 0) continue;
    const openIdx = txt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(txt, openIdx) : null;
    if (!block) continue;
    ifBlocks.push({ shots, start: openIdx, end: openIdx + block.length });
  }
  const resolveXZ = (elems) => {
    const out = [];
    for (const e of elems) {
      const t = e.trim();
      if (t !== "" && !Number.isNaN(Number(t))) { out.push(Number(t)); continue; }
      const mm = t.match(/^([A-Z][A-Z0-9_]*)\[(\d+)\]$/);
      if (mm) {
        const v = resolveVec3Const(worldDir, mm[1]);
        if (v) { out.push(v[Number(mm[2])]); continue; }
      }
      return null;
    }
    return out.length === 2 ? out : null;
  };
  const scanVec = (s, i) => {
    let d = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === "[") d++;
      else if (s[j] === "]") {
        d--;
        if (d === 0) return [s.slice(i + 1, j), j + 1];
      }
    }
    return null;
  };
  const walks = new Map();
  const lpRe = /const\s+(\w+)\s*=\s*locomotionPhase\(/g;
  while ((m = lpRe.exec(txt)) !== null) {
    const open = txt.indexOf("(", m.index + m[0].length - 1);
    const a1 = scanVec(txt, txt.indexOf("[", open));
    if (!a1) continue;
    const a2 = scanVec(txt, txt.indexOf("[", a1[1]));
    if (!a2) continue;
    const from = resolveXZ(a1[0].split(","));
    const to = resolveXZ(a2[0].split(","));
    if (from && to) walks.set(m[1], { from, to });
  }
  const byShot = new Map();
  const heroRe = /makeHero\(\s*"([^"]+)",\s*([^,]+),\s*([^,]+),/g;
  while ((m = heroRe.exec(txt)) !== null) {
    let best = null;
    for (const b of ifBlocks) {
      if (m.index >= b.start && m.index < b.end && (!best || b.end - b.start < best.end - best.start)) best = b;
    }
    if (!best) continue;
    const id = m[1];
    const xExpr = m[2].trim();
    const zExpr = m[3].trim();
    let staging = null;
    const wv = xExpr.match(/^(\w+)\.x$/);
    if (wv && walks.has(wv[1])) staging = { walk: walks.get(wv[1]) };
    else {
      let x = null, z = null;
      const xm = xExpr.match(/^([A-Z][A-Z0-9_]*)\[0\]$/);
      if (xm) { const v = resolveVec3Const(worldDir, xm[1]); if (v) x = v[0]; }
      else if (!Number.isNaN(Number(xExpr))) x = Number(xExpr);
      const zm = zExpr.match(/^([A-Z][A-Z0-9_]*)\[2\]$/);
      if (zm) { const v = resolveVec3Const(worldDir, zm[1]); if (v) z = v[2]; }
      else if (!Number.isNaN(Number(zExpr))) z = Number(zExpr);
      if (x !== null && z !== null) staging = { pos: [x, 0, z] };
    }
    if (!staging) {
      skipped.push(`${id} (x=${xExpr} z=${zExpr})`);
      continue;
    }
    for (const s of best.shots) {
      if (!byShot.has(s)) byShot.set(s, []);
      byShot.get(s).push({ id, ...staging });
    }
  }
  return { byShot, skipped, missing: false };
}

/** Actor world position at frame f inside shot (walk lerps over the shot). */
function actorPosAt(staging, shot, f) {
  if (staging.walk) {
    const u = Math.max(0, Math.min(1, (f - shot.a) / Math.max(1, shot.b - shot.a)));
    const { from, to } = staging.walk;
    return [from[0] + (to[0] - from[0]) * u, 0, from[1] + (to[1] - from[1]) * u];
  }
  return staging.pos;
}

// ---------- the gate ----------

/**
 * Judge one episode. `ep` is { storyMod, beatsMod, dir, projectNdc, cam }
 * (or a synthetic equivalent in --self-test). Returns
 * { skip, failures[], warnings[], stats }.
 */
export function evaluateEpisode(ep) {
  const { storyMod, beatsMod, dir, projectNdc, cam } = ep;
  const failures = [];
  const warnings = [];
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
  const getCam = cameraGetter(storyMod);
  const shotBeats = storyMod.SHOT_BEATS || null;
  const beats = beatsMod.STORY_BEATS || beatsMod.BEATS || null;
  const beatById = beats ? new Map(beats.map((b) => [b.id, b])) : new Map();
  const kicks = Array.isArray(storyMod.KICKS) ? storyMod.KICKS : [];
  const fps = cam.FPS ?? LIMITS.fps;

  if (shots.length === 0 || !getCam || typeof projectNdc !== "function") {
    return {
      skip: true, failures, warnings,
      stats: { shots: shots.length },
      why: "no SHOTS table / cameraFor / projectNdc — nothing measurable",
    };
  }
  const resolved = cam.resolveShotTransitions
    ? cam.resolveShotTransitions(shots)
    : shots;

  // Kick windows (excluded from the spike check — declared motion).
  const kickWindows = kicks.map((k) => {
    const f0 = Math.round(k.t * fps);
    return [f0, f0 + (k.dur ?? 7)];
  });
  const inKickWindow = (f) => kickWindows.some(([a, b]) => f >= a && f < b);

  // Hero props (static) from breakdown locations / beats.
  const locations = beatsMod.LOCATIONS || [];
  const propById = new Map();
  for (const loc of locations) {
    for (const p of loc.heroProps || []) {
      if (typeof p.x === "number" && typeof p.radius === "number" && typeof p.height === "number") {
        propById.set(p.id, { prop: p, locId: loc.id });
      }
    }
  }
  for (const b of beats || []) {
    for (const p of b.heroProps || []) {
      if (typeof p.x === "number" && typeof p.radius === "number" && typeof p.height === "number") {
        propById.set(p.id, { prop: p, locId: b.locationId });
      }
    }
  }
  const resolveProp = (id) => {
    if (propById.has(id)) return propById.get(id);
    for (const key of propById.keys()) {
      if (key.startsWith(id + "_") || key === id) return propById.get(key);
    }
    return null;
  };

  // Per-shot staged actors (world.ts truth) + shot-subject boxes.
  const { byShot: staging, skipped, missing: stagingMissing } = parseWorldStaging(dir);
  if (stagingMissing) {
    warnings.push(
      "[POP_UNMEASURED] no world.ts in the episode folder — the teleport / ghost checks need per-shot staging and are skipped (the within-shot spike check still runs on breakdown subjects).",
    );
  } else if (skipped.length > 0) {
    warnings.push(
      `[POP_UNMEASURED] ${skipped.length} makeHero call(s) could not be resolved to a static position or walk and are skipped as teleport subjects: ${skipped.slice(0, 5).join("; ")}${skipped.length > 5 ? " …" : ""}. If one of them is the shot subject, extend parseWorldStaging instead of assuming it is static.`,
    );
  }
  if (!shotBeats || !beats) {
    warnings.push(
      "[POP_UNMEASURED] no SHOT_BEATS / STORY_BEATS — shot subjects fall back to world.ts staging only; breakdown props are unmeasured.",
    );
  }

  // Subjects per shot: { id, kind, posAt(f) }.
  const subjectsPerShot = new Map();
  for (const sh of shots) {
    const list = [];
    const seen = new Set();
    for (const st of staging.get(sh.id) || []) {
      if (seen.has(st.id)) continue;
      seen.add(st.id);
      list.push({ id: st.id, kind: "actor", posAt: (f) => actorPosAt(st, sh, f) });
    }
    const beat = beatById.get(shotBeats?.[sh.id]);
    if (beat && typeof sh.subject === "string" && !seen.has(sh.subject)) {
      const actors = new Map();
      if (beat.speakingActor) actors.set(beat.speakingActor.id, beat.speakingActor);
      for (const pa of beat.passiveActors || []) actors.set(pa.id, pa);
      if (actors.has(sh.subject)) {
        const pos = actors.get(sh.subject).pos;
        list.push({ id: sh.subject, kind: "actor", posAt: () => pos });
      } else {
        const e = resolveProp(sh.subject);
        if (e) {
          list.push({ id: e.prop.id, kind: "prop", box: propBox(e.prop), posAt: null });
        }
      }
    }
    subjectsPerShot.set(sh.id, list);
  }
  const boxAt = (subj, f) => {
    if (subj.kind === "prop") return subj.box;
    return actorBox(subj.id, subj.posAt(f));
  };

  let spikeSamples = 0;
  let teleportChecked = 0;
  let ghostChecked = 0;

  // ---- (a) within-shot isolated spike: subject rects + raw camera path ----
  for (const sh of shots) {
    const subjects = subjectsPerShot.get(sh.id) || [];
    const frames = [];
    for (let f = sh.a; f < sh.b; f += SAMPLE_EVERY) frames.push(f);
    if (frames.length < 3) continue;
    // Camera path samples (independent of any subject).
    const camSamples = [];
    for (const f of frames) {
      let c = null;
      try { c = getCam(sh, f); } catch { c = null; }
      if (c && Array.isArray(c.pos) && Array.isArray(c.look)) camSamples.push({ f, cam: c });
    }
    const camSteps = [];
    for (let i = 1; i < camSamples.length; i++) {
      const a = camSamples[i - 1], b = camSamples[i];
      if (inKickWindow(a.f) || inKickWindow(b.f)) continue;
      camSteps.push({
        f: a.f,
        dPos: vlen(vsub(b.cam.pos, a.cam.pos)),
        dLook: vlen(vsub(b.cam.look, a.cam.look)),
        dFov: Math.abs((b.cam.fov ?? 46) - (a.cam.fov ?? 46)),
      });
    }
    const medPos = median(camSteps.map((s) => s.dPos));
    const medLook = median(camSteps.map((s) => s.dLook));
    const medFov = median(camSteps.map((s) => s.dFov));
    // A spike is ISOLATED: it exceeds the floor AND 4x BOTH neighbouring
    // steps. A crash zoom / whip pan / follow-track ramps over several
    // steps (each step large, neighbours large too) and does NOT trip this;
    // a step function (mid-shot cut key / branch switch) is one huge step
    // with ~0 on both sides and DOES. Comparing against the shot median
    // alone false-fires on every crash zoom (ep 1 S4: steps 321/255/137
    // px vs a ~0 median once the zoom settles) — the neighbours are the
    // model, not the median.
    const isSpike = (steps, i, val, floor) => {
      if (val <= floor) return false;
      const prev = i > 0 ? steps[i - 1] : null;
      const next = i < steps.length - 1 ? steps[i + 1] : null;
      if (prev !== null && val <= LIMITS.spikeRatioVsMedian * prev) return false;
      if (next !== null && val <= LIMITS.spikeRatioVsMedian * next) return false;
      return true;
    };
    for (let si = 0; si < camSteps.length; si++) {
      const s = camSteps[si];
      // Opening-settle: a step starting inside the first N frames of the
      // shot is the entry move (crash-zoom snap), never flagged — but it
      // STAYS in the array as a neighbour, so the settle tail step after
      // it (46 px after 137 px) is correctly read as a deceleration, not
      // an isolated spike.
      if (s.f < sh.a + LIMITS.openingSettleFrames) continue;
      const spike =
        isSpike(camSteps.map((x) => x.dPos), si, s.dPos, LIMITS.spikeCamPosM) ||
        isSpike(camSteps.map((x) => x.dLook), si, s.dLook, LIMITS.spikeCamLookM) ||
        isSpike(camSteps.map((x) => x.dFov), si, s.dFov, LIMITS.spikeCamFovDeg);
      if (spike) {
        failures.push({
          code: "POP",
          shot: sh.id,
          detail: `S${sh.id} camera path jumps f${s.f}→f${s.f + SAMPLE_EVERY}: dPos ${s.dPos.toFixed(3)} m (shot median ${medPos.toFixed(3)} m), dLook ${s.dLook.toFixed(3)} m (median ${medLook.toFixed(3)} m), dFov ${s.dFov.toFixed(2)}° (median ${medFov.toFixed(2)}°) — an isolated step in the camera function (mid-shot cut key / branch switch), not smooth motion. A crash zoom or whip pan ramps over several steps and does not trip this.`,
        });
      }
    }
    // Subject rects.
    for (const subj of subjects) {
      const samples = [];
      for (const f of frames) {
        if (inKickWindow(f)) continue;
        let c = null;
        try { c = getCam(sh, f); } catch { c = null; }
        if (!c) continue;
        const pr = projectBox(boxAt(subj, f), c, projectNdc);
        if (!pr.rect) continue; // behind camera — unmeasurable at this frame
        samples.push({ f, cx: pr.rect.cx, cy: pr.rect.cy, w: pr.rect.w, h: pr.rect.h });
        spikeSamples++;
      }
      if (samples.length < 3) continue;
      const steps = [];
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1], b = samples[i];
        steps.push({
          f: a.f,
          dCentroid: Math.hypot(b.cx - a.cx, b.cy - a.cy),
          dSize: Math.abs(b.h / Math.max(1, a.h) - 1),
        });
      }
      const medC = median(steps.map((s) => s.dCentroid));
      const medS = median(steps.map((s) => s.dSize));
      for (let si = 0; si < steps.length; si++) {
        const s = steps[si];
        if (s.f < sh.a + LIMITS.openingSettleFrames) continue; // entry move — never flagged, but stays as a neighbour
        const spike =
          isSpike(steps.map((x) => x.dCentroid), si, s.dCentroid, LIMITS.spikeCentroidPx) ||
          isSpike(steps.map((x) => x.dSize), si, s.dSize, LIMITS.spikeSizeRatio);
        if (spike) {
          failures.push({
            code: "POP",
            shot: sh.id,
            detail: `S${sh.id} subject '${subj.id}' jumps f${s.f}→f${s.f + SAMPLE_EVERY}: centroid ${s.dCentroid.toFixed(0)} px (shot median ${medC.toFixed(1)} px), size change ${(s.dSize * 100).toFixed(0)}% (median ${(medS * 100).toFixed(1)}%) — one step far beyond this shot's own smooth motion, with no cut or transition at that frame.`,
          });
        }
      }
    }
  }

  // ---- (b) teleport across a boundary + (c) undeclared jump cut ----
  // ---- [DISSOLVE_GHOST] for the same teleport under a dissolve ----
  for (let i = 1; i < shots.length; i++) {
    const prevS = shots[i - 1];
    const s = shots[i];
    const res = resolved[i];
    const xfade = res?.xfade ?? 0;
    const declared = typeof s.transition === "string" || xfade > 0;
    const sameScene = prevS.scene === s.scene;
    const prevBeat = beatById.get(shotBeats?.[prevS.id]);
    const beat = beatById.get(shotBeats?.[s.id]);
    const timeJump = Boolean(beat?.timeJump) || prevBeat?.locationId !== beat?.locationId;
    if (!sameScene || timeJump) continue; // legitimate re-entry elsewhere
    const prevActors = staging.get(prevS.id) || [];
    const nextActors = staging.get(s.id) || [];
    for (const pa of prevActors) {
      const na = nextActors.find((x) => x.id === pa.id);
      if (!na) continue;
      teleportChecked++;
      const endPos = actorPosAt(pa, prevS, prevS.b - 1);
      const startPos = actorPosAt(na, s, s.a);
      const jump = Math.hypot(endPos[0] - startPos[0], endPos[2] - startPos[2]);
      if (jump <= LIMITS.teleportWorldM) continue;
      // Screen confirmation at the boundary frames. Visibility is tracked
      // on the HEAD (a close-up puts the body-box centre out of frame
      // while the face is centred); the jump itself is measured on the
      // BODY RECT centroid when both rects exist (both shots centre the
      // face, so a head-only jump understates a CU→wide reframe: ep 4
      // S6→S7 heads are 35 px apart while the bodies jump 512 px),
      // falling back to the head distance for close-ups whose boxes
      // exceed the frame.
      let cOut = null, cIn = null;
      try { cOut = getCam(prevS, prevS.b - 1); } catch { cOut = null; }
      try { cIn = getCam(s, s.a); } catch { cIn = null; }
      if (!cOut || !cIn) continue;
      const hOut = headPx(endPos, cOut, projectNdc);
      const hIn = headPx(startPos, cIn, projectNdc);
      if (!hOut.inFrame || !hIn.inFrame) continue; // off-screen reposition done right
      const rOut = projectBox(actorBox(pa.id, endPos), cOut, projectNdc);
      const rIn = projectBox(actorBox(na.id, startPos), cIn, projectNdc);
      const screenJump = rOut.rect && rIn.rect
        ? Math.hypot(rIn.rect.cx - rOut.rect.cx, rIn.rect.cy - rOut.rect.cy)
        : Math.hypot(hIn.x - hOut.x, hIn.y - hOut.y);
      if (screenJump <= LIMITS.teleportScreenPx) continue;
      failures.push({
        code: "POP",
        shot: s.id,
        detail: `'${pa.id}' teleports S${prevS.id}→S${s.id}: world [${endPos[0].toFixed(1)}, ${endPos[2].toFixed(1)}] → [${startPos[0].toFixed(1)}, ${startPos[2].toFixed(1)}] (${jump.toFixed(2)} m) in the same scene (${prevS.scene}) with no time jump, screen centroid jumps ${screenJump.toFixed(0)} px across the boundary. Fix: keep the actor where the last shot left him, or move him while he is out of frame.`,
      });
      if (xfade > 0) {
        ghostChecked++;
        // Worst mid-dissolve frame: both images in-frame, alpha in band.
        const winStart = s.a - xfade / 2;
        const winEnd = s.a + xfade / 2;
        let worst = null;
        for (let f = Math.ceil(winStart); f < winEnd; f++) {
          const layers = cam.layersAt ? cam.layersAt(resolved, f) : [];
          const inc = layers.find((l) => l.id === s.id);
          if (!inc || inc.alpha <= LIMITS.ghostAlphaLo || inc.alpha >= LIMITS.ghostAlphaHi) continue;
          let co = null, ci = null;
          try { co = getCam(prevS, f); } catch { co = null; }
          try { ci = getCam(s, f); } catch { ci = null; }
          if (!co || !ci) continue;
          const po = projectBox(actorBox(pa.id, endPos), co, projectNdc);
          const pi = projectBox(actorBox(na.id, startPos), ci, projectNdc);
          const ho = headPx(endPos, co, projectNdc);
          const hi = headPx(startPos, ci, projectNdc);
          if (!ho.inFrame || !hi.inFrame) continue;
          const headCd = Math.hypot(hi.x - ho.x, hi.y - ho.y);
          let ov = null;
          let cd = headCd;
          if (po.rect && pi.rect) {
            ov = rectOverlap(po.rect, pi.rect);
            cd = Math.hypot(pi.rect.cx - po.rect.cx, pi.rect.cy - po.rect.cy);
          }
          const score = ov ? ov.fracMin : 1;
          if (!worst || score > worst.score) {
            worst = { f, alpha: inc.alpha, fracMin: ov?.fracMin ?? null, cd, headCd, score };
          }
        }
        if (worst) {
          const overlapTxt = worst.fracMin === null
            ? `box overlap n/a (close-up — boxes exceed the frame), heads ${worst.headCd.toFixed(0)} px apart`
            : `screen boxes overlap ${(worst.fracMin * 100).toFixed(0)}% of the smaller box, centroids ${worst.cd.toFixed(0)} px apart`;
          failures.push({
            code: "DISSOLVE_GHOST",
            shot: s.id,
            detail: `'${pa.id}' is doubled during the dissolve S${prevS.id}→S${s.id} [f${Math.round(winStart)}, f${Math.round(winEnd)}): the outgoing image (at [${endPos[0].toFixed(1)}, ${endPos[2].toFixed(1)}]) and the incoming image (at [${startPos[0].toFixed(1)}, ${startPos[2].toFixed(1)}], ${jump.toFixed(2)} m apart) are both in-frame at f${worst.f} (incoming alpha ${worst.alpha.toFixed(2)}), ${overlapTxt}. Same fix as the [POP] teleport above.`,
          });
        } else {
          warnings.push(
            `[DISSOLVE_GHOST] '${pa.id}' teleports S${prevS.id}→S${s.id} (${jump.toFixed(2)} m) under a dissolve, but no mid-dissolve frame has both images in-frame at alpha in (${LIMITS.ghostAlphaLo}, ${LIMITS.ghostAlphaHi}) — the doubling may still read on the background; verify in stills.`,
          );
        }
      }
    }
    // (c) undeclared jump cut: same subject, no transition at all.
    if (!declared) {
      const prevSubjects = subjectsPerShot.get(prevS.id) || [];
      const nextSubjects = subjectsPerShot.get(s.id) || [];
      for (const ps of prevSubjects) {
        const ns = nextSubjects.find((x) => x.id === ps.id);
        if (!ns) continue;
        let co = null, ci = null;
        try { co = getCam(prevS, prevS.b - 1); } catch { co = null; }
        try { ci = getCam(s, s.a); } catch { ci = null; }
        if (!co || !ci) continue;
        const ro = projectBox(boxAt(ps, prevS.b - 1), co, projectNdc);
        const ri = projectBox(boxAt(ns, s.a), ci, projectNdc);
        if (!ro.rect || !ri.rect) continue;
        const dC = Math.hypot(ri.rect.cx - ro.rect.cx, ri.rect.cy - ro.rect.cy);
        const dS = Math.abs(ri.rect.h / Math.max(1, ro.rect.h) - 1);
        if (dC > LIMITS.teleportScreenPx || dS > LIMITS.undeclaredSizeRatio) {
          failures.push({
            code: "POP",
            shot: s.id,
            detail: `Undeclared jump cut S${prevS.id}→S${s.id}: subject '${ps.id}' jumps ${dC.toFixed(0)} px / size ${(dS * 100).toFixed(0)}% across a boundary with no declared transition (no transition field, effective xfade 0). Declare it (cut with a real size/angle change, or dissolve) or match the framing.`,
          });
        }
      }
    }
  }

  // ---- velocity-mismatch ghost WARN (background doubling, see header) ----
  for (let i = 1; i < resolved.length; i++) {
    const prevS = resolved[i - 1];
    const s = resolved[i];
    const x = s.xfade ?? 0;
    if (x <= 0) continue;
    const subj = (subjectsPerShot.get(s.id) || [])[0] ?? (subjectsPerShot.get(prevS.id) || [])[0];
    if (!subj) continue;
    const vel = (shot, f0) => {
      let c0 = null, c1 = null;
      try { c0 = getCam(shot, f0); c1 = getCam(shot, f0 + 3); } catch { return null; }
      if (!c0 || !c1) return null;
      const p0 = projectBox(boxAt(subj, f0), c0, projectNdc);
      const p1 = projectBox(boxAt(subj, f0 + 3), c1, projectNdc);
      if (!p0.rect || !p1.rect) return null;
      return Math.hypot(p1.rect.cx - p0.rect.cx, p1.rect.cy - p0.rect.cy) / 3;
    };
    const vOut = vel(prevS, Math.max(prevS.a, s.a - x / 2 - 3));
    const vIn = vel(s, s.a);
    if (vOut === null || vIn === null) continue;
    if (Math.abs(vOut - vIn) > LIMITS.ghostVelocityWarnPxPerFrame) {
      warnings.push(
        `[DISSOLVE_GHOST] S${prevS.id}→S${s.id}: the two dissolve layers move the subject at very different screen speeds (${vOut.toFixed(1)} vs ${vIn.toFixed(1)} px/frame) — a tracking shot dissolving into/out of a static shot doubles the background (ep 4 f566/f1176/f1224 pattern). WARN only: verify in stills; no static FAIL for background doubling yet (L3 pixel-diff).`,
      );
    }
  }

  return {
    skip: false, failures, warnings,
    stats: { shots: shots.length, spikeSamples, teleportChecked, ghostChecked },
  };
}

// ---------- self-test ----------

function selfTest() {
  console.log("[POP-GHOST SELF-TEST] Synthetic fixtures + real ep4 / ep1 / HEAD …");
  const pc = loadTs(path.join(ROOT, "src/core/propContract.ts"));
  const cam = loadTs(path.join(ROOT, "src/core/camera.ts"), { jsx: "react" });
  const projectNdc = pc.projectNdc;
  const mkEp = (storyMod, beatsMod = {}, dir = "/tmp/pop-ghost-fixture") => ({
    storyMod, beatsMod, dir, projectNdc, cam,
  });

  // (A) Synthetic mid-shot camera spike: cameraFor teleports at f30 inside
  // one shot (cut-key shape) — must FAIL [POP]; the smooth twin PASSES.
  const spikeCam = (shot, f) => {
    if (f < 30) return { pos: [0, 1.5, 0], look: [0, 1.4, -3], fov: 46, roll: 0 };
    return { pos: [2.5, 1.5, 0], look: [0, 1.4, -3], fov: 46, roll: 0 };
  };
  const smoothCam = (shot, f) => ({
    pos: [0 + 0.002 * f, 1.5, 0], look: [0, 1.4, -3], fov: 46, roll: 0,
  });
  const spikeStory = {
    SHOTS: [{ id: 1, a: 0, b: 90, light: "day", scene: "jalan", subject: "pak_rt" }],
    KICKS: [],
    cameraFor: spikeCam,
  };
  const smoothStory = {
    SHOTS: [{ id: 1, a: 0, b: 90, light: "day", scene: "jalan", subject: "pak_rt" }],
    KICKS: [],
    cameraFor: smoothCam,
  };
  // A fixed world anchor subject so the rect spike is measurable even when
  // the camera jumps: subject at the look point's neighbourhood.
  const beatsStub = {
    STORY_BEATS: [{ id: 1, speakingActor: { id: "pak_rt", pos: [0, 0, -3] } }],
  };
  const rSpike = evaluateEpisode(mkEp(spikeStory, beatsStub));
  assert.ok(
    rSpike.failures.some((f) => f.code === "POP" && f.detail.includes("camera path jumps")),
    `mid-shot camera teleport must FAIL [POP] (camera path), got: ${JSON.stringify(rSpike.failures)}`,
  );
  const rSmooth = evaluateEpisode(mkEp(smoothStory, beatsStub));
  assert.equal(rSmooth.failures.length, 0, `smooth twin must PASS, got: ${JSON.stringify(rSmooth.failures)}`);
  console.log("[POP-GHOST SELF-TEST] (A) mid-shot camera teleport FAILs [POP]; smooth twin PASSES.");

  // (B) Synthetic teleport across a dissolve: same actor 2 m apart, same
  // scene, no time jump — must FAIL [POP] + [DISSOLVE_GHOST] with a %.
  // world.ts staging is parsed from disk, so the fixture writes a tiny
  // episode folder into /tmp.
  const fixDir = "/tmp/pop-ghost-fixture";
  fs.mkdirSync(fixDir, { recursive: true });
  const fixStorySrc = `
    export const SHOTS = [
      { id: 1, a: 0, b: 60, light: "day", scene: "jalan", subject: "pak_rt" },
      { id: 2, a: 60, b: 120, light: "day", scene: "jalan", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
    ];
    export const TOTAL = 120;
    export const SHOT_BEATS = { 1: 1, 2: 1 };
    export const KICKS = [];
    export function cameraFor(shotId, f) {
      if (shotId === 1) return { pos: [0, 1.5, 0], look: [0.5, 1.4, -8], fov: 46, roll: 0 };
      return { pos: [0, 1.5, -2], look: [0.5, 1.4, -8], fov: 46, roll: 0 };
    }
  `;
  const fixWorldTeleport = `
    import { } from "x";
    export function buildWorld() {
      const actors = [];
      if (shotId === 1) { actors.push(makeHero("pak_rt", 0.5, -8.0, OUTFIT)); }
      else if (shotId === 2) { actors.push(makeHero("pak_rt", 0.5, -6.0, OUTFIT)); }
      return actors;
    }
  `;
  const fixBeatsSrc = `
    export const STORY_BEATS = [{ id: 1, locationId: "jalan", speakingActor: { id: "pak_rt", pos: [0.5, 0, -8.0] } }];
  `;
  fs.writeFileSync(path.join(fixDir, "story.ts"), fixStorySrc);
  fs.writeFileSync(path.join(fixDir, "world.ts"), fixWorldTeleport);
  fs.writeFileSync(path.join(fixDir, "breakdown.ts"), fixBeatsSrc);
  const rTele = evaluateEpisode(loadEpisode(path.join(fixDir, "story.ts")));
  assert.ok(
    rTele.failures.some((f) => f.code === "POP" && f.detail.includes("teleports")),
    `2 m same-scene teleport must FAIL [POP], got: ${JSON.stringify(rTele.failures)}`,
  );
  const ghost = rTele.failures.find((f) => f.code === "DISSOLVE_GHOST");
  assert.ok(ghost, `teleport under a dissolve must FAIL [DISSOLVE_GHOST], got: ${JSON.stringify(rTele.failures)}`);
  assert.ok(/overlap \d+%/.test(ghost.detail), `ghost detail must carry an overlap %, got: ${ghost.detail}`);
  console.log(`[POP-GHOST SELF-TEST] (B) 2 m teleport FAILs [POP] + [DISSOLVE_GHOST] (${ghost.detail.match(/overlap \d+%/)[0]}).`);
  // Fixed twin: same position both shots — must PASS.
  const fixWorldOk = fixWorldTeleport.replace("0.5, -6.0", "0.5, -8.0");
  fs.writeFileSync(path.join(fixDir, "world.ts"), fixWorldOk);
  const rFixed = evaluateEpisode(loadEpisode(path.join(fixDir, "story.ts")));
  assert.equal(rFixed.failures.length, 0, `fixed twin (no teleport) must PASS, got: ${JSON.stringify(rFixed.failures)}`);
  console.log("[POP-GHOST SELF-TEST] (B2) fixed twin (actor stays put) PASSES.");

  // (C) Real ep 4 must FAIL: the two same-scene 2 m teleports.
  const ep4 = loadEpisode("src/series/kurma-di-pintu-pak-rt/story.ts");
  const r4 = evaluateEpisode(ep4);
  const pop4 = r4.failures.filter((f) => f.code === "POP" && f.detail.includes("teleports"));
  const ghost4 = r4.failures.filter((f) => f.code === "DISSOLVE_GHOST");
  assert.ok(pop4.some((f) => f.detail.includes("S6→S7")), `ep4 must FAIL [POP] at S6→S7, got: ${JSON.stringify(pop4.map((f) => f.detail))}`);
  assert.ok(pop4.some((f) => f.detail.includes("S16→S17")), `ep4 must FAIL [POP] at S16→S17, got: ${JSON.stringify(pop4.map((f) => f.detail))}`);
  assert.ok(ghost4.some((f) => f.detail.includes("S6→S7")), `ep4 must FAIL [DISSOLVE_GHOST] at S6→S7, got: ${JSON.stringify(ghost4.map((f) => f.detail))}`);
  assert.ok(ghost4.some((f) => f.detail.includes("S16→S17")), `ep4 must FAIL [DISSOLVE_GHOST] at S16→S17, got: ${JSON.stringify(ghost4.map((f) => f.detail))}`);
  // The location-change teleport S3→S4 (12.26 m, musala→jalan) must NOT fire.
  assert.ok(!r4.failures.some((f) => f.detail.includes("S3→S4")), "ep4 S3→S4 is a location change and must NOT fail as a teleport");
  console.log(`[POP-GHOST SELF-TEST] (C) ep4 FAILs as expected: ${pop4.length}x [POP] teleport (S6→S7, S16→S17) + ${ghost4.length}x [DISSOLVE_GHOST]; S3→S4 location change correctly exempt.`);

  // (D) Real ep 1 (pak-rt-cari-ritual-rajab, 27 pops on video) must FAIL.
  const ep1 = loadEpisode("src/series/pak-rt-cari-ritual-rajab/story.ts");
  const r1 = evaluateEpisode(ep1);
  const pop1 = r1.failures.filter((f) => f.code === "POP" && f.detail.includes("teleports"));
  assert.ok(pop1.some((f) => f.detail.includes("S4→S5")), `ep1 must FAIL [POP] at S4→S5 (3.84 m), got: ${JSON.stringify(pop1.map((f) => f.detail))}`);
  console.log(`[POP-GHOST SELF-TEST] (D) ep1 FAILs as expected: ${pop1.length}x [POP] teleport (${pop1.map((f) => (f.detail.match(/S\d+→S\d+/) || ["?"])[0]).join(", ")}).`);

  // (E) HEAD (rombongan-gelap-subuh-v2, the fixed remake) must PASS.
  const head = loadEpisode("src/series/rombongan-gelap-subuh-v2/story.ts");
  const rH = evaluateEpisode(head);
  assert.equal(rH.failures.length, 0, `HEAD v2 must PASS, got: ${JSON.stringify(rH.failures.map((f) => `[${f.code}] ${f.detail}`))}`);
  console.log(`[POP-GHOST SELF-TEST] (E) HEAD rombongan-gelap-subuh-v2 PASSES (0 failures; ${rH.warnings.length} warning(s)).`);

  console.log("[POP-GHOST SELF-TEST PASS] synthetic spike FAILs / smooth PASSES; synthetic teleport FAILs [POP]+[DISSOLVE_GHOST] / fixed PASSES; ep4 FAILs (S6→S7, S16→S17); ep1 FAILs (S4→S5); HEAD PASSES.");
  return 0;
}

// ---------- CLI ----------

function auditEpisode(storyPath) {
  const slug = path.basename(path.dirname(path.resolve(storyPath)));
  const ep = loadEpisode(storyPath);
  const r = evaluateEpisode(ep);
  if (r.skip) {
    console.log(`[POP-GHOST QA SKIP] ${slug}: ${r.why} (exit 0).`);
    return { failures: 0, warnings: 0, skip: true };
  }
  console.log(
    `[POP-GHOST QA] ${slug}: ${r.stats.shots} shot(s), ${r.stats.spikeSamples} subject samples, ` +
      `${r.stats.teleportChecked} teleport pair(s) checked, ${r.stats.ghostChecked} dissolve ghost check(s).`,
  );
  for (const w of r.warnings) console.warn(`[POP-GHOST QA WARN] ${slug}: ${w}`);
  for (const f of r.failures) console.error(`[POP-GHOST FAIL] ${slug}: [${f.code}] ${f.detail}`);
  if (r.failures.length === 0) {
    console.log(`[POP-GHOST QA PASS] ${slug}: no within-shot spike, no actor teleport, no dissolve ghost.`);
  } else {
    console.error(`[POP-GHOST QA FAIL] ${slug}: ${r.failures.length} failure(s).`);
  }
  return { failures: r.failures.length, warnings: r.warnings.length, skip: false };
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) {
    return selfTest();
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
      console.error("Usage: node scripts/qa_pop_ghost.mjs <story.ts> | --all | --self-test");
      return 2;
    }
    console.log(`[POP-GHOST QA] Scanning ${targets.length} episode story tables (--all)`);
  }
  let failures = 0;
  let warnings = 0;
  for (const t of targets) {
    if (!fs.existsSync(t)) {
      console.error(`[POP-GHOST QA] story file not found: ${t}`);
      return 2;
    }
    const r = auditEpisode(t);
    failures += r.failures;
    warnings += r.warnings;
  }
  console.log(`[POP-GHOST QA DONE] failures=${failures} warnings=${warnings}`);
  return failures > 0 ? 1 : 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_pop_ghost.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
