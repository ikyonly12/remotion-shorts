#!/usr/bin/env node
// scripts/qa_heldprop.mjs
// [HELDPROP_OCCLUDES] + [HAND_HOLDS_PROP] — HeldProp 2D occlusion + grip gate.
//
// Research: `~/workspace/research_notes/deteksi-semua-bug-dari-kode-20261210/report.md`
// §2.3 + §3.2 #15; spec `~/workspace/viral-kampung/preflight-perfect-spec.md` §3.6.
// The infrastructure was already half-built:
//   - `scripts/lib/load_ts.mjs` `makeTrackingCanvas` records draw counts.
//   - `src/core/toon.ts` welds every HeldProp 2D to wrist pixel coords
//     (`drawHeldProp(p, prop, a.pts[2][0], a.pts[2][1], u)` — toon.ts:1302,
//     1449, 1663). The wrist data exists; it was never captured.
// This gate captures it with the v2 recorder
// (`scripts/lib/tracking_canvas_v2.mjs`: every draw call with coordinates
// + a real 2D affine transform stack + fillStyle/font/globalAlpha per call,
// precedent: jest-canvas-mock `__getDrawCalls()`).
//
// Two checks:
//  1. [HELDPROP_OCCLUDES] — 2D occlusion in CARD space (the 600x1000
//     design card, toon.ts:1): the prop's drawn box (differential
//     recording: render the body with vs without the prop, the extra
//     draw calls ARE the prop) vs the face-feature boxes (eyes band,
//     mouth, chin — coordinates from the face-draw functions in toon.ts,
//     `faceFront` toon.ts:465-486 / `faceSide` toon.ts:493-505, with the
//     head centre + scale recovered from the recorded head blob itself).
//     Card boxes map to frame space through the card UV plane + NDC
//     (cast.ts BODY plane, SU = 0.00216; projectNdc, propContract.ts).
//  2. [HAND_HOLDS_PROP] — the holding wrist (in frame px, recovered from
//     the recorded wrist dots — Pen.dot at 5.5u, the largest dots on the
//     card — cross-checked against the arm-stroke endpoints) must fall
//     inside, or within GRIP_TOL_PX of, the projected box of the held
//     thing. S35 "tidak ada tangan memegang tongkat" (R2-10 / R1-13) is
//     the negative fixture: a stick planted in the ground with no wrist
//     on it MUST fail; the HEAD fix (Budi two_hand_hold + mirror,
//     world.ts S35 block) MUST pass.
//
// The S35 stick is a 3D world prop (buildKembangApi, world.ts:834-900),
// not a 2D HeldProp, so check 2 runs on the 3D path: the stick AABB
// (from the true tilted-tip geometry) is projected to frame px and the
// nearest actor wrist — recovered by rendering the actor's REAL card
// (toon.ts bodyFront on the v2 canvas) and mapping card px -> world ->
// NDC -> frame px — must grip it.
//
// Usage:
//   node scripts/qa_heldprop.mjs [--slug <slug>] [--shot N] [--self-test] [--json]
//   Default slug: rombongan-gelap-subuh-v2, default shot: 35.
//   Exit 1 on any FAIL; 0 on PASS (or SKIP-only with a reason).
//   --self-test: recorder unit checks + real-render card checks + the
//     S35 HEAD-pass / pre-fix-fail fixtures. No episode files are read
//     in --self-test except story.ts/world.ts for the S35 fixture data.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { loadTsModule } from "./qa_geometry.mjs";
import {
  makeTrackingCanvasV2, makeTrackingCanvasV2 as makeV2,
  bboxOfCalls, unionBoxes, describeStyle,
} from "./lib/tracking_canvas_v2.mjs";
import { makeTrackingCanvas as makeV1 } from "./lib/load_ts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRAME_W = 1080, FRAME_H = 1920, ASPECT = 9 / 16;
const CARD_W = 600, CARD_H = 1000, SOLE_Y = 975;
const SU = 0.00216; // cast.ts:100 — card px -> metres
const GRIP_TOL_PX = 24; // frame px @1080x1920 (HEAD fix lands ~2px off the line; idle hands are 100s of px away)
const OCCLUDE_MIN_RATIO = 0.08; // FAIL when the prop covers >=8% of a face-feature box
const DEFAULT_SLUG = "rombongan-gelap-subuh-v2";
const DEFAULT_SHOT = 35;

// ---------------------------------------------------------------------------
// Pure 2D geometry. Boxes are [x0, y0, x1, y1]; points are [x, y].
// ---------------------------------------------------------------------------

export function rectsOverlap(a, b) {
  return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
}
export function intersectionArea(a, b) {
  if (!rectsOverlap(a, b)) return 0;
  return (Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * (Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
}
export function boxArea(b) { return Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]); }
/** Fraction of the FEATURE box covered by the prop box. */
export function overlapRatioVsFeature(propBox, featureBox) {
  const fa = boxArea(featureBox);
  return fa > 0 ? intersectionArea(propBox, featureBox) / fa : 0;
}
export function pointInBox(p, b, pad = 0) {
  return p[0] >= b[0] - pad && p[0] <= b[2] + pad && p[1] >= b[1] - pad && p[1] <= b[3] + pad;
}
/** Distance (px) from a point to a box; 0 when inside. */
export function distPointToBox(p, b) {
  const dx = p[0] < b[0] ? b[0] - p[0] : p[0] > b[2] ? p[0] - b[2] : 0;
  const dy = p[1] < b[1] ? b[1] - p[1] : p[1] > b[3] ? p[1] - b[3] : 0;
  return Math.hypot(dx, dy);
}
export function ndcToFrame(ndc) {
  return [((ndc.x + 1) / 2) * FRAME_W, ((1 - ndc.y) / 2) * FRAME_H];
}
export function ndcToFrameBox(ndcs) {
  const pts = ndcs.map(ndcToFrame);
  return [
    Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])),
    Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])),
  ];
}

// ---------------------------------------------------------------------------
// Checks (pure — unit-tested below)
// ---------------------------------------------------------------------------

/** [HELDPROP_OCCLUDES]: prop box vs face-feature boxes (all in frame px). */
export function checkHeldPropOccludes(propBoxFrame, faceBoxesFrame) {
  const perFeature = {};
  let worst = { feature: null, ratio: 0 };
  for (const [name, fb] of Object.entries(faceBoxesFrame)) {
    const r = overlapRatioVsFeature(propBoxFrame, fb);
    perFeature[name] = r;
    if (r > worst.ratio) worst = { feature: name, ratio: r };
  }
  const fail = worst.ratio >= OCCLUDE_MIN_RATIO;
  return {
    token: "[HELDPROP_OCCLUDES]",
    fail, worstFeature: worst.feature, worstRatio: worst.ratio, perFeature,
    detail: fail
      ? `prop covers ${(worst.ratio * 100).toFixed(1)}% of ${worst.feature} box (>= ${(OCCLUDE_MIN_RATIO * 100).toFixed(0)}%)`
      : `max cover ${(worst.ratio * 100).toFixed(1)}% (${worst.feature || "none"})`,
  };
}

/** [HAND_HOLDS_PROP]: nearest wrist (frame px) must grip the handle box. */
export function checkHandHoldsProp(handleBoxFrame, wristFrames) {
  if (!handleBoxFrame) return { token: "[HAND_HOLDS_PROP]", fail: false, skipped: true, detail: "handle box not in frame — check not applicable" };
  if (!wristFrames || wristFrames.length === 0) {
    return { token: "[HAND_HOLDS_PROP]", fail: true, nearestDistPx: Infinity, detail: "no wrist recovered in frame — nothing holds the prop" };
  }
  let best = Infinity, bestIdx = -1;
  wristFrames.forEach((w, i) => {
    const d = distPointToBox(w, handleBoxFrame);
    if (d < best) { best = d; bestIdx = i; }
  });
  const fail = best > GRIP_TOL_PX;
  return {
    token: "[HAND_HOLDS_PROP]", fail, nearestDistPx: best, nearestWrist: bestIdx,
    detail: fail
      ? `nearest wrist ${best.toFixed(1)}px from handle box (tol ${GRIP_TOL_PX}px) — no hand grips the prop`
      : `nearest wrist ${best.toFixed(1)}px from handle box (tol ${GRIP_TOL_PX}px)`,
  };
}

// ---------------------------------------------------------------------------
// Card-space analysis on the v2 recorder (real toon.ts renders)
// ---------------------------------------------------------------------------

/** Render a body draw callback on a fresh v2 canvas; returns the canvas. */
export function renderCard(drawFn, w = CARD_W, h = CARD_H) {
  const canvas = makeTrackingCanvasV2(w, h);
  const ctx = canvas.getContext("2d");
  const toon = loadTsModule(path.join(ROOT, "src/core/toon.ts"));
  const pen = new toon.Pen(ctx);
  drawFn(pen, toon);
  return { canvas, toon };
}

/**
 * Alignment key for differential rendering: only the state a call
 * actually CONSUMES may be part of its key. Path ops (moveTo/lineTo/...)
 * consume no style at all — the style in effect while a path is being
 * built is whatever the previous draw left behind, and a HeldProp drawn
 * in between changes it (lantern leaves lineWidth 2.5u where the bare
 * arm left 5.2u). Keying path ops (or fills) on the ambient lineWidth
 * therefore breaks the alignment even though both renders draw the
 * identical head. Likewise a fill never consumes lineWidth and a stroke
 * never consumes fillStyle.
 */
function callKey(c) {
  const bb = c.bbox ? c.bbox.map((v) => Math.round(v * 100) / 100) : null;
  const tag = c.tag ?? null;
  switch (c.type) {
    case "fill": return JSON.stringify(["fill", c.args, c.fillStyleDesc, c.globalAlpha, tag, bb]);
    case "stroke": return JSON.stringify(["stroke", c.strokeStyleDesc, c.lineWidth, c.globalAlpha, tag, bb]);
    case "fillRect": return JSON.stringify(["fillRect", c.args, c.fillStyleDesc, c.globalAlpha, tag, bb]);
    case "strokeRect": return JSON.stringify(["strokeRect", c.args, c.strokeStyleDesc, c.lineWidth, c.globalAlpha, tag, bb]);
    case "fillText": return JSON.stringify(["fillText", c.args, c.font, c.fillStyleDesc, c.globalAlpha, tag, bb]);
    case "strokeText": return JSON.stringify(["strokeText", c.args, c.font, c.strokeStyleDesc, c.globalAlpha, tag, bb]);
    case "drawImage": return JSON.stringify(["drawImage", c.args.slice(1), c.globalAlpha, tag, bb]);
    case "clip": return JSON.stringify(["clip", bb]);
    case "clearRect": return JSON.stringify(["clearRect", c.args, bb]);
    case "putImageData": return JSON.stringify(["putImageData"]);
    case "save": case "restore": case "translate": case "rotate": case "scale":
    case "transform": case "setTransform": case "resetTransform":
      return JSON.stringify([c.type, c.args]);
    case "beginPath": case "closePath":
      return JSON.stringify([c.type]);
    default: // moveTo, lineTo, arc, ellipse, rect, roundRect, curves, arcTo
      return JSON.stringify([c.type, c.args, bb]);
  }
}

/**
 * Differential prop calls: render A (no prop) must appear as a subsequence
 * of render B (with prop); the inserted calls are the prop (+ the holding
 * arm, which is re-posed when a prop is present — excluded below).
 * `armWidth`/`wristRadius` (card px, from the head-blob scale u) identify
 * the holding-arm stroke (5.2u) and wrist dot (5.5u) to exclude.
 */
export function diffPropCalls(callsA, callsB, { armWidth = null, wristRadius = null } = {}) {
  // Two-way greedy alignment: A must appear as a subsequence of B, but a
  // call in A may also be REPLACED in B (the holding arm is re-posed when
  // a prop is present, so its stroke/dot vanish from B). A naive walk
  // stalls forever on the first deleted A call; instead, index B by key
  // and consume each A call at its next occurrence at-or-after the
  // current B position. B calls skipped over are insertions (the prop);
  // A calls with no later occurrence are deletions (the re-posed arm).
  const byKey = new Map();
  callsB.forEach((c, i) => {
    const k = callKey(c);
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(i);
  });
  const consumedB = new Set();
  let bPos = 0, matchedA = 0, deleted = 0;
  for (const c of callsA) {
    const positions = byKey.get(callKey(c)) || [];
    const idx = positions.find((p) => p >= bPos);
    if (idx === undefined) { deleted++; continue; }
    matchedA++;
    bPos = idx + 1;
    consumedB.add(idx);
  }
  const inserted = callsB.filter((_, i) => !consumedB.has(i));
  const isArmStroke = (c) => armWidth != null && c.type === "stroke" && Math.abs(c.lineWidth - armWidth) < 0.2 * armWidth;
  const isWristDot = (c) =>
    wristRadius != null && c.type === "fill" && Array.isArray(c.arcCenters) && c.arcCenters.length === 1 &&
    Math.abs(c.arcCenters[0].r - wristRadius) < 0.15 * wristRadius;
  const propCalls = inserted.filter((c) => !isArmStroke(c) && !isWristDot(c));
  const excluded = inserted.filter((c) => isArmStroke(c) || isWristDot(c));
  return { inserted, propCalls, excluded, missing: deleted, matchedA, totalA: callsA.length };
}

/** Union bbox of the prop's draw calls (card px); null when no prop drawn. */
export function propBoxFromDiff(diff) {
  return bboxOfCalls(diff.propCalls);
}

/**
 * Wrist dots: Pen.dot(wrist, 5.5u) is the LARGEST full-circle dot on the
 * card (buttons 2.6u, earrings 3.4u, stubble 1.4u, taper dots <= 2.75u).
 * Returns [{x, y, r}] in card px — one per arm.
 */
export function findWristDots(calls) {
  const dots = [];
  for (const c of calls) {
    if (c.type !== "fill" || !Array.isArray(c.arcCenters)) continue;
    for (const a of c.arcCenters) dots.push({ x: a.x, y: a.y, r: a.r });
  }
  if (!dots.length) return [];
  const maxR = Math.max(...dots.map((d) => d.r));
  return dots.filter((d) => d.r >= 0.95 * maxR);
}

/**
 * Head blob from the recording: the head is the only SKIN-coloured radial
 * gradient fill (Pen.shadedFill, toon.ts) — the torso uses a linear
 * gradient, hats/hair use their own colours. Returns {cx, cy, w, h, u, Hb}.
 */
export function findHeadBlob(calls, skin) {
  const norm = (s) => String(s || "").trim().toLowerCase();
  const want = norm(skin);
  let best = null;
  for (const c of calls) {
    if (c.type !== "fill" || !c.bbox) continue;
    const fs = c.fillStyle;
    if (!fs || typeof fs !== "object" || !Array.isArray(fs.stops) || fs.__kind !== "radial") continue;
    if (!fs.stops.length || norm(fs.stops[0].color) !== want) continue;
    const area = (c.bbox[2] - c.bbox[0]) * (c.bbox[3] - c.bbox[1]);
    if (!best || area > best.area) best = { bbox: c.bbox, area };
  }
  if (!best) return null;
  const [x0, y0, x1, y1] = best.bbox;
  const w = x1 - x0, h = y1 - y0;
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w, h, u: w / 100, Hb: h / 2 };
}

/**
 * Face-feature boxes in CARD px, from the face-draw geometry in toon.ts.
 * Front (faceFront, toon.ts:465-486): head centre (cx, cy) == (300, hc),
 * u = W/100, eyes at ey = cy, ex = 13u off fx = cx + 7u*facing, mouth at
 * (cx + 8u*facing, cy + 20u), chin at cy + Hb.
 * Side (faceSide, toon.ts:493-505): eye at (hx + 27u, hy), mouth at
 * (hx + 33u, hy + 21u), chin at (hx, hy + Hb).
 * Half-extents cover every eye/mouth kind (shock eyes 11u + outline,
 * laugh mouth rx 16u) with a small margin.
 */
export function faceFeatureBoxes(head, { facing = 0, side = false, lookDown = false, cx = null } = {}) {
  // Front bodies are ALWAYS drawn at x = 300 (bodyFront calls
  // faceFront(p, 300, ...) — toon.ts:1327): use the definitional centre,
  // not the blob bbox centre, because the blob's `asym` term shifts its
  // bbox by up to ~0.1*a (~11px) while its width (2a), height (2b) and
  // y-centre stay accurate. Side bodies use the blob centre (approx).
  const { cy, u, Hb } = head;
  const headCx = cx ?? (side ? head.cx : CARD_W / 2);
  const cxv = headCx;
  if (!side) {
    const fx = cxv + 7 * u * facing;
    const ex = 13 * u, ey = cy + (lookDown ? 3.5 * u : 0);
    const eyeL = [fx - ex - 14 * u, ey - 13 * u, fx - ex + 14 * u, ey + 13 * u];
    const eyeR = [fx + ex - 14 * u, ey - 13 * u, fx + ex + 14 * u, ey + 13 * u];
    return {
      eyes: unionBoxes(eyeL, eyeR),
      eyeL, eyeR,
      mouth: [cxv + 8 * u * facing - 18 * u, cy + 20 * u - 13 * u, cxv + 8 * u * facing + 18 * u, cy + 20 * u + 13 * u],
      chin: [cxv - 26 * u, cy + Hb - 9 * u, cxv + 26 * u, cy + Hb + 9 * u],
    };
  }
  const ey = cy + (lookDown ? 3.5 * u : 0);
  return {
    eyes: [cxv + 27 * u - 14 * u, ey - 13 * u, cxv + 27 * u + 14 * u, ey + 13 * u],
    eyeL: null, eyeR: null,
    mouth: [cxv + 33 * u - 14 * u, cy + 21 * u - 11 * u, cxv + 33 * u + 14 * u, cy + 21 * u + 11 * u],
    chin: [cxv - 20 * u, cy + Hb - 9 * u, cxv + 20 * u, cy + Hb + 9 * u],
  };
}

// ---------------------------------------------------------------------------
// Card px -> world -> NDC -> frame px (cast.ts BODY plane + projectNdc)
// ---------------------------------------------------------------------------

/** Camera right vector (world, xz) from a Cam {pos, look}. */
export function cameraRightXZ(cam) {
  const fwd = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
  const fl = Math.hypot(...fwd) || 1;
  const f = fwd.map((v) => v / fl);
  // right = fwd x up (same basis as projectNdc, propContract.ts:139):
  // cross(f, [0,1,0]) = [-f.z, 0, f.x].
  const r = [-f[2], 0, f[0]];
  const rl = Math.hypot(r[0], r[2]) || 1;
  return [r[0] / rl, r[2] / rl];
}

/**
 * Card point -> world point. The BODY plane (cast.ts:101) is 600*SU wide,
 * 1000*SU tall, translated so the sole (card y=975) sits at the actor's
 * ground position; rotation.y = -faceYaw faces the camera, so local +x
 * maps to the camera-right xz vector (cast.ts:324,339). mirror flips x.
 */
export function cardPointToWorld([cx, cy], actor, camRight) {
  const dx = (actor.mirror ? -(cx - CARD_W / 2) : cx - CARD_W / 2) * SU * (actor.scale ?? 1);
  return [
    actor.x + camRight[0] * dx,
    (actor.groundY ?? 0) + (SOLE_Y - cy) * SU * (actor.scale ?? 1),
    actor.z + camRight[1] * dx,
  ];
}

export function cardPointToFrame(cardPt, actor, cam, camRight, projectNdc) {
  const w = cardPointToWorld(cardPt, actor, camRight);
  const ndc = projectNdc(w, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
  if (!ndc.inFront) return null;
  return ndcToFrame(ndc);
}

/** Card box -> frame box (project the 4 corners, take min/max). */
export function cardBoxToFrame(box, actor, cam, camRight, projectNdc) {
  const corners = [
    [box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]],
  ].map((p) => cardPointToFrame(p, actor, cam, camRight, projectNdc));
  if (corners.some((c) => !c)) return null;
  return [
    Math.min(...corners.map((c) => c[0])), Math.min(...corners.map((c) => c[1])),
    Math.max(...corners.map((c) => c[0])), Math.max(...corners.map((c) => c[1])),
  ];
}

/** 3D AABB {min:[x,y,z], max:[x,y,z]} -> frame box (8 corners). */
export function aabbToFrame(aabb, cam, projectNdc) {
  const pts = [];
  for (const x of [aabb.min[0], aabb.max[0]])
    for (const y of [aabb.min[1], aabb.max[1]])
      for (const z of [aabb.min[2], aabb.max[2]]) {
        const ndc = projectNdc([x, y, z], { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
        if (!ndc.inFront) return null;
        pts.push(ndc);
      }
  return ndcToFrameBox(pts);
}

// ---------------------------------------------------------------------------
// S35 staging (rombongan-gelap-subuh-v2) — parsed from the episode files,
// fail-closed when the parse misses.
// ---------------------------------------------------------------------------

function balancedBlock(txt, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < txt.length; i++) {
    if (txt[i] === "{") depth++;
    else if (txt[i] === "}") { depth--; if (depth === 0) return txt.slice(openIdx, i + 1); }
  }
  return null;
}

function parseOutfitLiteral(worldTxt, name) {
  const m = worldTxt.match(new RegExp(`const ${name}\\s*=\\s*\\{`));
  if (!m) return null;
  const block = balancedBlock(worldTxt, m.index + m[0].length - 1);
  if (!block) return null;
  try {
    return new Function(`return (${block.replace(/as const/g, "")})`)();
  } catch { return null; }
}

/** A `shotId === N` block in world.ts update() containing `mustContain`
 * (there can be several per shot — e.g. S35 has one for the spark light
 * intensity AND one for the actors; the light block has no mk() calls).
 * Null when no such block exists. */
function shotBlock(worldTxt, shotId, mustContain = null) {
  const re = new RegExp(`\\} else if \\(shotId === ${shotId}\\) \\{`, "g");
  let m;
  while ((m = re.exec(worldTxt)) !== null) {
    const open = worldTxt.indexOf("{", m.index);
    const block = balancedBlock(worldTxt, open);
    if (!block) continue;
    if (!mustContain || block.includes(mustContain)) return block;
  }
  return null;
}

/** mk("name", x, z, OUTFIT, { ... }) inside a shot block. */
function parseMk(block, name) {
  const m = block.match(new RegExp(`mk\\("${name}",\\s*([-\\d.]+),\\s*([-\\d.]+),\\s*(\\w+),\\s*\\{`));
  if (!m) return null;
  const open = block.indexOf("{", m.index + m[0].length - 1);
  const optsTxt = balancedBlock(block, open) || "";
  const pick = (re) => { const mm = optsTxt.match(re); return mm ? mm[1] : null; };
  return {
    name, x: Number(m[1]), z: Number(m[2]), outfitName: m[3],
    mode: pick(/mode:\s*"([^"]+)"/) || "stand",
    pose: pick(/pose:\s*"([^"]+)"/) || "idle",
    mirror: /mirror:\s*true/.test(optsTxt),
    expr: pick(/expr:\s*"([^"]+)"/) || "neutral",
  };
}

/** Sparkler stick AABB in world coords (buildKembangApi, world.ts:834-900). */
export function sparklerStickAabb(sparklerPos) {
  // Stick: cylinder r 0.01, h 0.38, centre y 0.19, rotZ 0.26.
  // Endpoints (0,0,0) -> (-sin(0.26)*0.38, cos(0.26)*0.38, 0).
  const tipX = -Math.sin(0.26) * 0.38, tipY = Math.cos(0.26) * 0.38;
  const r = 0.012;
  return {
    min: [sparklerPos[0] + Math.min(0, tipX) - r, 0, sparklerPos[2] - r],
    max: [sparklerPos[0] + Math.max(0, tipX) + r, tipY + r, sparklerPos[2] + r],
  };
}

// ---------------------------------------------------------------------------
// Episode driver: S35 (default) — 3D stick vs nearest actor wrist
// ---------------------------------------------------------------------------

export function runEpisodeCheck({ slug = DEFAULT_SLUG, shotId = DEFAULT_SHOT, poseOverride = null } = {}) {
  const failures = [], warnings = [], findings = [];
  const fail = (token, detail) => { failures.push({ token, detail }); };
  const warn = (token, detail) => { warnings.push({ token, detail }); };

  const epDir = path.join(ROOT, "src/series", slug);
  const storyPath = path.join(epDir, "story.ts");
  const worldPath = path.join(epDir, "world.ts");
  if (!fs.existsSync(storyPath) || !fs.existsSync(worldPath)) {
    fail("[HELDPROP_STAGING_UNPARSED]", `episode files missing for slug ${slug}`);
    return { failures, warnings, findings };
  }
  const storyMod = loadTsModule(storyPath);
  const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  const shot = (storyMod.SHOTS || []).find((s) => s.id === shotId);
  const cameraFor = storyMod.cameraFor;
  const sparklerPos = storyMod.KEMBANG_API_POS;
  if (!shot || typeof cameraFor !== "function" || !Array.isArray(sparklerPos) || typeof projectNdc !== "function") {
    fail("[HELDPROP_STAGING_UNPARSED]", `story.ts lacks SHOTS/cameraFor/KEMBANG_API_POS/projectNdc (shot=${Boolean(shot)}, cameraFor=${typeof cameraFor}, sparklerPos=${JSON.stringify(sparklerPos)})`);
    return { failures, warnings, findings };
  }
  const fMid = Math.round((shot.a + shot.b) / 2);
  const cam = cameraFor(shotId, fMid);
  const camRight = cameraRightXZ(cam);

  const worldTxt = fs.readFileSync(worldPath, "utf8");
  const block = shotBlock(worldTxt, shotId, 'mk("budi"');
  const budi = block ? parseMk(block, "budi") : null;
  if (!budi) {
    fail("[HELDPROP_STAGING_UNPARSED]", `world.ts shotId === ${shotId} block has no mk("budi", ...) — cannot locate the holding actor`);
    return { failures, warnings, findings };
  }
  const outfit = parseOutfitLiteral(worldTxt, budi.outfitName);
  if (!outfit) {
    fail("[HELDPROP_STAGING_UNPARSED]", `world.ts has no parseable ${budi.outfitName} literal`);
    return { failures, warnings, findings };
  }
  const pose = poseOverride || budi.pose;
  const mode = budi.mode;

  // Render Budi's REAL card (toon.ts bodyFront on the v2 recorder).
  const toon = loadTsModule(path.join(ROOT, "src/core/toon.ts"));
  const render = (opts) => {
    const canvas = makeTrackingCanvasV2(CARD_W, CARD_H);
    const pen = new toon.Pen(canvas.getContext("2d"));
    toon.bodyFront(pen, outfit, opts);
    return canvas.__drawCalls;
  };
  const baseOpts = { mode, armPose: pose, expr: budi.expr || "neutral", seed: 1, editorial: true };
  const calls = render(baseOpts);
  const skin = outfit.skin || toon.SKIN;
  const head = findHeadBlob(calls, skin);
  if (!head) {
    fail("[HELDPROP_STAGING_UNPARSED]", "head blob (skin radial gradient) not found in Budi card recording — recorder/head derivation broken");
    return { failures, warnings, findings };
  }
  const wrists = findWristDots(calls);
  if (wrists.length < 1) {
    fail("[HELDPROP_STAGING_UNPARSED]", "no wrist dots recovered from Budi card recording");
    return { failures, warnings, findings };
  }
  // A wrist drawn OUTSIDE the 600x1000 card is invisible in the render
  // (the BODY plane only shows card pixels — cast.ts:101). Kneeling idle
  // arms hang to card y ~1015, i.e. below the card: no visible hand at
  // all. Such wrists must not count as gripping anything (fail-closed).
  const wristsOnCard = wrists.filter((w) => w.x >= 0 && w.x <= CARD_W && w.y >= 0 && w.y <= CARD_H);
  const wristsOffCard = wrists.length - wristsOnCard.length;
  const actor = { x: budi.x, z: budi.z, groundY: 0, scale: 1, mirror: budi.mirror };
  const wristFrames = wristsOnCard
    .map((w) => cardPointToFrame([w.x, w.y], actor, cam, camRight, projectNdc))
    .filter(Boolean);
  const stickBox = aabbToFrame(sparklerStickAabb(sparklerPos), cam, projectNdc);
  if (!stickBox) {
    warnings.push({ token: "[HAND_HOLDS_PROP]", detail: "sparkler stick projects behind the camera — grip check not applicable" });
    return { failures, warnings, findings };
  }
  const grip = checkHandHoldsProp(stickBox, wristFrames);
  // Distinguish "no visible wrist at all" (hands off-card / absent) from
  // "wrist visible but not on the stick" — same token, clearer detail.
  if (wristFrames.length === 0 && wristsOffCard > 0) {
    grip.detail = `${wristsOffCard} wrist(s) drawn off-card (invisible in render) and none on-card — no visible hand grips the prop`;
  }
  findings.push({
    shot: shotId, frame: fMid, actor: "budi", pose, mode, mirror: budi.mirror,
    stickBoxFrame: stickBox.map((v) => Math.round(v)),
    wristFrames: wristFrames.map((w) => w.map((v) => Math.round(v))),
    wristsOffCard,
    headCard: { cx: Math.round(head.cx), cy: Math.round(head.cy), u: +head.u.toFixed(2) },
    ...grip,
  });
  if (grip.fail) fail(grip.token, `S${shotId}: ${grip.detail} (Budi ${pose}/${mode}${budi.mirror ? ", mirror" : ""} at (${budi.x}, ${budi.z}); stick at (${sparklerPos[0]}, ${sparklerPos[2]}))`);
  else findings[findings.length - 1].pass = true;

  // Mapping sanity: cross-check projectNdc against THREE's own
  // PerspectiveCamera on the same world point (validates the
  // card->world->NDC chain end to end). The story.ts case-35 comment
  // cites Budi face NDC (+0.41,+0.42) and tip (-0.34,-0.15); our chain
  // lands ~0.1-0.3 NDC away from those numbers, i.e. the comment is
  // stale (or was computed for a different camera iteration) — the
  // comment delta is reported as INFO only, never a WARN: the grip
  // verdict is relative (wrist vs stick through the SAME camera), so a
  // systematic camera shift moves both together and cannot flip it.
  const faceWorld = cardPointToWorld([head.cx, head.cy], actor, camRight);
  const faceNdc = projectNdc(faceWorld, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
  if (faceNdc.inFront) {
    const cam3 = new THREE.PerspectiveCamera(cam.fov ?? 46, ASPECT, 0.1, 100);
    cam3.position.set(...cam.pos);
    cam3.lookAt(new THREE.Vector3(...cam.look));
    cam3.updateMatrixWorld();
    const v3 = new THREE.Vector3(...faceWorld).project(cam3);
    const d3 = Math.max(Math.abs(v3.x - faceNdc.x), Math.abs(v3.y - faceNdc.y));
    if (d3 > 0.02) warn("[HELDPROP_MAP_SANITY]", `projectNdc vs THREE disagree by ${d3.toFixed(3)} NDC on Budi face — mapping math suspect`);
    else {
      findings[findings.length - 1].faceNdc = [+faceNdc.x.toFixed(2), +faceNdc.y.toFixed(2)];
      findings[findings.length - 1].commentDeltaNdc = [+Math.abs(faceNdc.x - 0.41).toFixed(2), +Math.abs(faceNdc.y - 0.42).toFixed(2)];
    }
  }
  return { failures, warnings, findings };
}

// ---------------------------------------------------------------------------
// Self-test
// ---------------------------------------------------------------------------

let _pass = 0, _fail = 0;
function check(name, cond, extra = "") {
  if (cond) { _pass++; console.log(`  PASS ${name}`); }
  else { _fail++; console.log(`  FAIL ${name} ${extra}`); }
}
function approx(a, b, tol) { return Math.abs(a - b) <= tol; }
function boxApprox(a, b, tol) {
  return !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= tol);
}

export function selfTest() {
  _pass = 0; _fail = 0;
  console.log("[qa_heldprop] self-test");

  // --- A. Recorder v2 unit checks ---
  console.log("-- recorder v2 --");
  {
    const c = makeTrackingCanvasV2(600, 1000);
    const g = c.getContext("2d");
    g.fillStyle = "#ff0000";
    g.fillRect(10, 20, 100, 50);
    check("fillRect bbox (identity)", boxApprox(c.__drawCalls.at(-1).bbox, [10, 20, 110, 70], 0.01));
    check("fillRect records fillStyle", c.__drawCalls.at(-1).fillStyle === "#ff0000");
    g.save(); g.translate(100, 0); g.scale(2, 2);
    g.fillRect(10, 20, 100, 50);
    check("fillRect bbox under translate+scale", boxApprox(c.__drawCalls.at(-1).bbox, [120, 40, 320, 140], 0.01));
    check("transform snapshot recorded", JSON.stringify(c.__drawCalls.at(-1).transform) === JSON.stringify([2, 0, 0, 2, 100, 0]));
    g.rotate(Math.PI / 2);
    g.fillRect(0, 0, 10, 20);
    // CTM = T(100,0)*S(2,2)*R(90°): (0,0)->(100,0); (10,20)->(100-40,20)=(60,20)
    check("fillRect bbox under rotate", boxApprox(c.__drawCalls.at(-1).bbox, [60, 0, 100, 20], 0.01));
    g.restore();
    g.fillRect(0, 0, 5, 5);
    check("restore resets CTM", boxApprox(c.__drawCalls.at(-1).bbox, [0, 0, 5, 5], 0.01));
  }
  {
    const c = makeTrackingCanvasV2(200, 200);
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(50, 50, 0, 50, 50, 40);
    gr.addColorStop(0, "#e8b98d"); gr.addColorStop(1, "#7a4a30");
    g.fillStyle = gr;
    g.beginPath(); g.arc(50, 50, 40, 0, Math.PI * 2); g.fill();
    const fill = c.__drawCalls.find((d) => d.type === "fill");
    check("gradient stops recorded on fill", !!fill && describeStyle(fill.fillStyle).includes("#e8b98d@0"));
    check("fill path bbox = arc bbox", boxApprox(fill.bbox, [10, 10, 90, 90], 0.01));
    check("fill arcCenters finds the dot", fill.arcCenters.length === 1 && approx(fill.arcCenters[0].r, 40, 0.01));
  }
  {
    const c = makeTrackingCanvasV2(200, 200);
    const g = c.getContext("2d");
    g.font = "900 32px 'Inter', sans-serif";
    g.__tag("label");
    g.fillText("BUAT PAK RT", 10, 100);
    const t = c.__drawCalls.find((d) => d.type === "fillText");
    check("fillText records font + tag + text", !!t && t.font.includes("32px") && t.tag === "label" && t.text === "BUAT PAK RT");
    check("fillText bbox width ≈ len*size*0.6", approx(t.bbox[2] - t.bbox[0], t.text.length * 32 * 0.6, 1));
    g.__untag();
    g.fillText("x", 0, 0);
    check("__untag clears tag", c.__drawCalls.at(-1).tag === null);
  }
  {
    // v1 parity: the same op sequence must produce identical __drawOps.
    const runOps = (cv) => {
      const g = cv.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256); // full bg
      g.fillStyle = "#f00"; g.fillRect(10, 10, 20, 20);
      g.strokeRect(5, 5, 30, 30);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 10); g.arc(50, 50, 5, 0, Math.PI * 2); g.rect(1, 1, 4, 4); g.fill(); g.stroke();
      g.fillText("hello", 0, 10); g.strokeText("bye", 0, 20);
      g.drawImage({ width: 10, height: 10 }, 0, 0, 10, 10);
      const img = g.createImageData(2, 2); img.data[0] = 9; g.putImageData(img, 0, 0);
      const img0 = g.createImageData(2, 2); g.putImageData(img0, 0, 0);
      g.clearRect(0, 0, 4, 4);
      g.save(); g.translate(3, 4); g.restore();
      return cv.__drawOps;
    };
    const a = runOps(makeV1(256, 256));
    const b = runOps(makeV2(256, 256));
    const keys = ["fills", "nonBgFills", "strokes", "texts", "images", "pathOps", "nonBgOps", "totalOps"];
    check("v1/v2 __drawOps parity", keys.every((k) => a[k] === b[k]), JSON.stringify({ a, b }));
    check("v1/v2 drawnTexts parity", JSON.stringify(a.drawnTexts) === JSON.stringify(b.drawnTexts));
  }

  // --- B. Pure geometry ---
  console.log("-- geometry --");
  check("overlap ratio eyes", approx(overlapRatioVsFeature([0, 0, 10, 10], [5, 0, 15, 10]), 0.5, 1e-9));
  check("no overlap = 0", overlapRatioVsFeature([0, 0, 10, 10], [20, 20, 30, 30]) === 0);
  check("dist inside = 0", distPointToBox([5, 5], [0, 0, 10, 10]) === 0);
  check("dist outside", approx(distPointToBox([13, 5], [0, 0, 10, 10]), 3, 1e-9));
  check("ndc centre -> frame centre", JSON.stringify(ndcToFrame({ x: 0, y: 0 })) === JSON.stringify([540, 960]));
  {
    const occ = checkHeldPropOccludes([0, 0, 10, 10], { eyes: [0, 0, 10, 10], mouth: [50, 50, 60, 60], chin: [50, 70, 60, 80] });
    check("occludes FAIL on full eye cover", occ.fail && occ.worstFeature === "eyes");
    const ok = checkHeldPropOccludes([100, 100, 110, 110], { eyes: [0, 0, 10, 10], mouth: [50, 50, 60, 60], chin: [50, 70, 60, 80] });
    check("occludes PASS when clear", !ok.fail);
    const grip = checkHandHoldsProp([100, 100, 110, 110], [[105, 105], [500, 500]]);
    check("grip PASS inside box", !grip.fail && grip.nearestDistPx === 0);
    const nogrip = checkHandHoldsProp([100, 100, 110, 110], [[500, 500]]);
    check("grip FAIL far wrist", nogrip.fail && nogrip.nearestDistPx > GRIP_TOL_PX);
    check("grip FAIL with no wrists", checkHandHoldsProp([100, 100, 110, 110], []).fail);
  }

  // --- C. Real-render card checks (toon.ts bodyFront, OUTFIT_BUDI verbatim
  // from src/series/rombongan-gelap-subuh-v2/world.ts:230-234) ---
  console.log("-- real card renders (toon.ts) --");
  const OUTFIT_BUDI = {
    jacket: "#f2ead8", pants: "#2e3a4a", boots: "#6b4f33", skin: "#e8b98d",
    hair: "#1c191d", hairStyle: "short", hat: "peci",
    hatCol: "#f2ead8", build: "kid", gender: "male",
  };
  const toon = loadTsModule(path.join(ROOT, "src/core/toon.ts"));
  // Analytic ground truth for two_hand_hold wrists (toon.ts bodyFront):
  // BUILD kid {a:112, torso:0.85, legs:1.0, tw:0.72} (toon.ts:627-631);
  // H = headBlob(seed, 112, 0); W = 224; u = 2.24; HH = 2*H.b.
  // kneel: torsoBot = 975 - 1.0*HH + 1.0*HH = 975; chin = 975 - 0.85*HH.
  // T.a = (0.72/2 * 224)/1.06; tcx = 300; tx = 300 + 1.15*T.a + 18u;
  // ty = chin + 0.62*HH; wrists (tx-10u, ty) and (tx, ty).
  const H = toon.headBlob(1, 112, 0);
  const u = 224 / 100, HH = 2 * H.b;
  const chin = 975 - 0.85 * HH;
  const Ta = (0.72 / 2 * 224) / 1.06;
  const tx = 300 + 1.15 * Ta + 18 * u, ty = chin + 0.62 * HH;
  const expectWrists = [[tx - 10 * u, ty], [tx, ty]];
  const renderBody = (opts) => {
    const canvas = makeTrackingCanvasV2(CARD_W, CARD_H);
    const pen = new toon.Pen(canvas.getContext("2d"));
    toon.bodyFront(pen, OUTFIT_BUDI, opts);
    return canvas.__drawCalls;
  };
  const noProp = renderBody({ mode: "kneel", armPose: "two_hand_hold", expr: "grin", seed: 1, editorial: true });
  const wrists = findWristDots(noProp);
  check("wrist dots found (2)", wrists.length === 2, JSON.stringify(wrists));
  if (wrists.length === 2) {
    const sorted = [...wrists].sort((a, b) => a.x - b.x);
    check("wrist L matches analytic two_hand_hold", approx(sorted[0].x, expectWrists[0][0], 3) && approx(sorted[0].y, expectWrists[0][1], 3),
      `got (${sorted[0].x.toFixed(1)}, ${sorted[0].y.toFixed(1)}) want (${expectWrists[0][0].toFixed(1)}, ${expectWrists[0][1].toFixed(1)})`);
    check("wrist R matches analytic two_hand_hold", approx(sorted[1].x, expectWrists[1][0], 3) && approx(sorted[1].y, expectWrists[1][1], 3),
      `got (${sorted[1].x.toFixed(1)}, ${sorted[1].y.toFixed(1)}) want (${expectWrists[1][0].toFixed(1)}, ${expectWrists[1][1].toFixed(1)})`);
    check("wrist dot radius = 5.5u", approx(sorted[0].r, 5.5 * u, 0.6), `r=${sorted[0].r.toFixed(2)} 5.5u=${(5.5 * u).toFixed(2)}`);
  }
  const head = findHeadBlob(noProp, OUTFIT_BUDI.skin);
  check("head blob found (skin gradient)", !!head, JSON.stringify(head));
  if (head) {
    // Blob bbox centre x is biased by the blob's `asym` term (up to ~0.1*a
    // ≈ 11px, toon.ts blobPts); the face boxes use the definitional x=300
    // instead (see faceFeatureBoxes). Only y-centre / u / Hb come from it.
    check("head bbox centre x near 300 (asym bias ≤ ~11px)", approx(head.cx, 300, 12), `cx=${head.cx.toFixed(1)}`);
    check("head u = 2.24 (kid W=224)", approx(head.u, 2.24, 0.06), `u=${head.u.toFixed(2)}`);
    const fb = faceFeatureBoxes(head, { facing: 0 });
    const ctr = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    check("eyes centre above mouth centre above chin centre",
      ctr(fb.eyes)[1] < ctr(fb.mouth)[1] && ctr(fb.mouth)[1] < ctr(fb.chin)[1],
      JSON.stringify({ eyes: ctr(fb.eyes).map((v) => Math.round(v)), mouth: ctr(fb.mouth).map((v) => Math.round(v)), chin: ctr(fb.chin).map((v) => Math.round(v)) }));
    check("eyes band centred on head", approx((fb.eyes[0] + fb.eyes[2]) / 2, 300, 8));
  }
  {
    // HeldProp differential: lantern (drawHeldProp branch, toon.ts) vs none.
    const withProp = renderBody({ mode: "kneel", armPose: "two_hand_hold", expr: "grin", prop: { kind: "lantern" }, propHand: "right", seed: 1, editorial: true });
    const diff = diffPropCalls(noProp, withProp, { armWidth: 5.2 * u, wristRadius: 5.5 * u });
    check("diff matches all no-prop calls", diff.missing === 0 && diff.matchedA === diff.totalA, `matched ${diff.matchedA}/${diff.totalA} missing ${diff.missing}`);
    check("diff inserts prop calls", diff.propCalls.length > 5, `propCalls=${diff.propCalls.length}`);
    const pb = propBoxFromDiff(diff);
    // Analytic lantern extent from drawHeldProp (toon.ts, kind "lantern"):
    // anchor (hx,hy) = right wrist (tx, ty); x hx-13u..hx+17u (+2.6u outline),
    // y hy-2u (arc top) .. hy+52u (+2.6u outline).
    const want = [tx - 13 * u - 3 * u, ty - 2 * u - 3 * u, tx + 17 * u + 3 * u, ty + 52 * u + 3 * u];
    check("lantern prop box matches drawHeldProp geometry", boxApprox(pb, want, 8),
      `got ${pb ? pb.map((v) => Math.round(v)) : pb} want ${want.map((v) => Math.round(v))}`);
    if (head) {
      const fb = faceFeatureBoxes(head, { facing: 0 });
      const occ = checkHeldPropOccludes(pb, { eyes: fb.eyes, mouth: fb.mouth, chin: fb.chin });
      check("lantern at hand does NOT occlude face", !occ.fail, occ.detail);
      // Synthetic positive: slide the same box over the eyes.
      const over = [fb.eyes[0] + 5, fb.eyes[1] + 2, fb.eyes[2] - 5, fb.eyes[3] - 2];
      const occ2 = checkHeldPropOccludes(over, { eyes: fb.eyes, mouth: fb.mouth, chin: fb.chin });
      check("prop over eyes FAILS [HELDPROP_OCCLUDES]", occ2.fail && occ2.worstFeature === "eyes", occ2.detail);
    }
  }

  // --- D. S35 fixtures: HEAD must PASS, pre-fix staging must FAIL ---
  console.log("-- S35 fixtures (rombongan-gelap-subuh-v2) --");
  {
    const head = runEpisodeCheck({ slug: DEFAULT_SLUG, shotId: 35 });
    const f0 = head.findings[0];
    check("S35 HEAD: no FAIL", head.failures.length === 0, JSON.stringify(head.failures));
    check("S35 HEAD: grip within tolerance", !!f0 && !f0.fail && f0.nearestDistPx <= GRIP_TOL_PX,
      f0 ? `nearest ${f0.nearestDistPx?.toFixed(1)}px wrists ${JSON.stringify(f0.wristFrames)} stick ${JSON.stringify(f0.stickBoxFrame)}` : "no finding");
    check("S35 HEAD: face NDC cross-checked vs THREE (comment delta is info only)", !!f0 && !!f0.faceNdc, JSON.stringify(f0?.faceNdc));
    const pre = runEpisodeCheck({ slug: DEFAULT_SLUG, shotId: 35, poseOverride: "idle" });
    check("S35 pre-fix (idle arms): FAIL [HAND_HOLDS_PROP]", pre.failures.some((x) => x.token === "[HAND_HOLDS_PROP]"),
      JSON.stringify(pre.failures) + " " + JSON.stringify(pre.findings[0]?.nearestDistPx));
    check("S35 pre-fix: nearest wrist far from stick (>100px)", (pre.findings[0]?.nearestDistPx ?? 0) > 100,
      `nearest ${pre.findings[0]?.nearestDistPx}`);
  }

  console.log(`[qa_heldprop] self-test: ${_pass} passed, ${_fail} failed`);
  return _fail === 0;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function main() {
  const argv = process.argv.slice(2);
  const get = (flag, dflt) => {
    const i = argv.indexOf(flag);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt;
  };
  if (argv.includes("--self-test")) {
    const ok = selfTest();
    process.exit(ok ? 0 : 1);
  }
  const slug = get("--slug", DEFAULT_SLUG);
  const shotId = Number(get("--shot", String(DEFAULT_SHOT)));
  const json = argv.includes("--json");
  const res = runEpisodeCheck({ slug, shotId });
  if (json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    for (const f of res.findings) {
      console.log(`[qa_heldprop] S${f.shot} f${f.frame} Budi ${f.pose}/${f.mode}${f.mirror ? " mirror" : ""}: ${f.detail}`);
      console.log(`  stick(frame px) ${JSON.stringify(f.stickBoxFrame)} wrists ${JSON.stringify(f.wristFrames)}${f.faceNdc ? ` faceNdc ${JSON.stringify(f.faceNdc)}` : ""}`);
    }
    for (const w of res.warnings) console.log(`WARN ${w.token}: ${w.detail}`);
    for (const f of res.failures) console.log(`FAIL ${f.token}: ${f.detail}`);
    console.log(res.failures.length === 0 ? "[qa_heldprop] PASS" : `[qa_heldprop] FAIL (${res.failures.length})`);
  }
  process.exit(res.failures.length === 0 ? 0 : 1);
}

// Only run the CLI when executed directly (importable for other gates/tests).
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
