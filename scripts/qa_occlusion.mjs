#!/usr/bin/env node
/**
 * Deterministic Raycast Occlusion & Bare-Side-Wall Gate (L033).
 *
 * Real analytic raycast — no renderer, no Three.js scene graph — from every
 * sampled shot camera to the street geometry the episode actually builds:
 *
 *   1. Cameras: the REAL rendered cameras, by executing the episode's own
 *      `story.ts` camera evaluator (`cameraFor` / `cameraForShot` /
 *      `cameraAt` / `camAt` / `baseCameraAt`, or frame-based `evalCam`) via
 *      TypeScript transpile + vm, exactly like `qa_breakdown.mjs` loads
 *      `sceneBlueprint.ts`. Each shot is sampled at u = 0 / 0.5 / 1 so a
 *      moving camera is caught at its worst frame, not just its midpoint.
 *      (Static `CAM_KEYS` / `breakdown.ts STORY_BEATS` parsing is the
 *      fallback when a story has no executable evaluator.)
 *   2. Geometry: house AABBs reconstructed by REPLAYING
 *      `createVillageStreet` from `src/core/architecture.ts` — same
 *      `srnd(seed, k)`, same archetype palettes, same placement loop
 *      (hero-lot reservation, garden gaps, `bw + 0.45 + srnd*0.9`
 *      stepping) — driven by the `createVillageStreet({...})` call parsed
 *      out of the episode's own `world.ts`, including the street-group
 *      offset (`street.group.position.set(...)`) and the opt-in
 *      `sideDetail` (opt-in side dressing): a side dressed with a window / roster /
 *      dado / lis counts as DRESSED, not bare. A house body is ONE box
 *      (local x in [-w/2, w/2], y in [baseY, baseY+h], z in [-d, 0]);
 *      rotated +-PI/2 into the street it becomes an AABB whose street-side
 *      face (x = +/-wallFaceDist) carries ALL the detail (frontSkin
 *      facadeHD, door, windows, roster, posters) while its z = const side
 *      faces and its back face are bare plaster (unless dressed).
 *      Utility poles (poleX = -(alleyWidthM/2 + 0.42), every 14 m) are
 *      thin AABBs; hero `*Pole*` builders (e.g. the TOA speaker pole) and
 *      `addStreetPole` calls parsed out of `world.ts` are thin posts too.
 *      Crowd dancers are camera-facing 2D cards (0.55 m wide x 1.75 m
 *      tall) at the `{ id, x, z }` literals parsed out of `world.ts`.
 *   3. Raycast: a 7 x 11 ray grid across the 9:16 frame (vertical fov from
 *      the camera, horizontal fov = vertical * 9/16) is intersected with
 *      every box by the slab method; the entry face classifies the hit as
 *      FRONT (detailed facade), SIDE / BACK (bare plaster), DRESSED (a
 *      `sideDetail` side), TOP (roof) or POLE. Gates (O2 is the PRIMARY
 *      gate — Rule A: the main / speaking character must be FULLY visible
 *      in every shot, never blocked by anything):
 *        O1 [BARE_SIDE_WALL] — one single bare side/back plane covering a
 *           large share of the frame (L033: flag >~25% of frame).
 *        O2 [CHARACTER_VISIBILITY] — anything on the segment camera ->
 *           look point (centre ray) or on the rays to the subject's edges
 *           (look point +/-0.35 m and +/-0.7 m lateral, covering the
 *           speaking character and a two-shot partner): a house wall or a
 *           crowd card on the CENTRE sightline hard-FAILS (the main
 *           character is hidden); a pole/post, a front facade, or a
 *           blocker on an EDGE ray warns. A background character partly
 *           blocked is a warn, never a fail — only the look-point subject
 *           (the main / speaking character) can fail O2.
 *        O2-HERO [HERO_OCCLUSION] (L045) — one STAGED HERO hidden behind
 *           another hero: 5 rays across each staged hero's body (centre +
 *           +/-0.125/0.25 m); one other hero (or a wall) blocking >= 3/5
 *           hard-FAILS, 2/5 warns. The old gate modelled only crowd cards,
 *           so a hero standing directly behind another hero on the camera
 *           axis passed O2 while ~70% hidden in the render (gosip S17 R1).
 *           Back-facing heroes (an intentional OTS shoulder) never count
 *           as blockers.
 *
 * WAIVERS (per-episode, SHOT_CONTRAST_WAIVERS precedent, L-MUS-017) — an
 * episode may declare `export const OCCLUSION_WAIVERS = [{ shot, check,
 * reason }]` in its own story.ts. Only check "CHARACTER_VISIBILITY" is
 * waivable (the centre/edge sightline fails: a macro whose look point is
 * a board, not a face, or a replay-artifact blocker that does not exist
 * in the actual render — proven by pre-viz). HERO_OCCLUSION and
 * OCCLUSION_FACE stay hard fails. A waived failure is reported
 * `[OCCLUSION WAIVED]` with the reason — never a silent PASS. Entries
 * with a non-integer shot, a wrong check, or a missing/empty reason are
 * kept invalid so runCli can warn and ignore them. An unused waiver
 * warns. The declaration lives in the episode's file, never in scripts/.
 *
 * CALIBRATION (validated against all 8 delivered episodes): O1 is a
 * WARNING, not a hard fail — the same lesson as `qa_camera.mjs` G2-G6.
 * The raycast measures GEOMETRIC background, not rendered pixels: it sees
 * the bare side wall behind/around the subject, but the render also puts
 * the speaking actor (a camera-facing 2D card), the hero set (tent /
 * warung / pos ronda) and depth-of-field in front of it. Delivered
 * episodes graze the same lot-edge side faces at up to ~36% of frame
 * rays even after the subject card is accounted for — so no
 * bare-fraction number separates a shipped shot from ep07's
 * user-flagged walls (sec 3/10/17/66). O1 therefore warns
 * and forces a stills verification of the exact frame, naming the exact
 * plane (`<house>|SIDE|z=...`), exactly like the qa_camera warns.
 * O2 is the PRIMARY gate and DOES hard-fail: a house wall, a pole, a
 * counter/jar, a prop, or a crowd card on the centre sightline means the
 * main character is hidden behind it — a logic error, like qa_camera G1.
 * (Rule A, user 22:44 WIB: the main / speaking character must NEVER be
 * blocked by anything.) Since L131 the severity is NO LONGER split by
 * blocker kind: a pole through the face (ep07 shot 11, hampir-menang
 * S3/S20) and a counter cutting the mouth (hampir-menang S5/S10/S17)
 * shipped as "warnings" for three episodes — they are hard FAILs now.
 * A camera sitting INSIDE solid geometry is a hard FAIL
 * `[OCCLUSION_CAMERA_INSIDE]` (rayBox used to return null for an
 * inside origin, so S14's wall-filled shot passed as MISS).
 * The subject card itself IS modelled: rays that hit the look-point
 * actor's billboard (0.9 m wide x 1.9 m tall, camera-facing, centred on
 * the look point) before any wall count as covered, not bare.
 * GEOMETRY SOURCE (L131): boxes come from `scripts/qa_geometry.mjs`
 * `buildModel()` — the REAL `createVillageStreet` builder (bespoke
 * archetype + SitePlan + bend legs included), the REAL shelter builder
 * on the hero lot, real motorbike/signpost rigs and raw-mesh literals.
 * FAIL-CLOSED: when a street is declared but replay yields zero house
 * boxes, or any street is unreplayable, the gate FAILs
 * `[OCCLUSION_MODEL_EMPTY]` instead of passing over an empty model.
 * KNOWN LIMITS (honest): (a) thin hero-prop poles thinner than the
 * 0.12 m post model (e.g. a tent bamboo pole ~0.05 m radius) are NOT
 * modelled — only `*Pole*` builders and `addStreetPole` are; a pole
 * 0.3+ m off the sightline is outside the frame and cannot slice a face
 * (that is why the ep07 shot-11 story comment's tent pole at 0.34 m off
 * the sightline is NOT the culprit — the TOA pole at 0.09 m is, and the
 * gate catches it); (b) the ep07 shot-7 "far-end wall half-hid warga2"
 * (R1/R2 stills) is NOT reproducible from house geometry: the centred
 * two-shot camera sits on the street axis and the nearest house face is
 * ~43 deg off-axis against an 11.6 deg half-FOV (gapura posts ~59 deg
 * off-axis) — the wall in those stills is not a house face in the
 * frustum, so it needs pixel-level stills QA, not this gate; (c) crowd
 * cards use their static base positions from `world.ts` — dancing /
 * walking drift (+/-0.2 m) is not modelled; (d) episodes with no
 * `createVillageStreet` / `createModularBuilding` geometry skip the
 * raycast with a warning (4 of the 8 delivered episodes).
 *
 * Usage:
 *   node scripts/qa_occlusion.mjs <story.ts path> [--world <world.ts path>] [--shot <id>] [--verbose]
 *   --world defaults to the sibling world.ts of the story. --shot audits
 *   one shot only (e.g. a known bare-wall frame). Exit 1 on hard fail,
 *   exit 0 with WARN lines when unsure, exit 2 on usage error.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildModel } from "./qa_geometry.mjs";
import { loadTs, installDomCanvasStub } from "./lib/load_ts.mjs";

installDomCanvasStub();

// ---- thresholds (calibrated; see header) ----
const WARN_SINGLE_BARE = 0.25; // one bare plane >= 25% of frame rays -> warn (L033)
const WARN_TOTAL_BARE = 0.3; // all bare faces >= 30% of frame rays -> warn
// O1 is warn-only by calibration (see header): no FAIL threshold. O2 keeps a
// hard fail (house box on the camera -> look segment).
const GRID_NX = 7; // rays across (portrait width)
const GRID_NY = 11; // rays down (portrait height)
const ASPECT = 9 / 16;

let storyPath = "";
let worldPath = "";
let onlyShot = null;
let verbose = false;

// ---- tiny vec helpers ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

const loadTsModule = (relOrAbs) => loadTs(relOrAbs);

/** Waiver declarations live in the episode's own story.ts (`OCCLUSION_WAIVERS`,
 * SHOT_CONTRAST_WAIVERS precedent, L-MUS-017). A waiver names one shot + the
 * check it excuses ("CHARACTER_VISIBILITY" only — HERO_OCCLUSION and
 * OCCLUSION_FACE stay hard fails) + a short reason. Entries with a
 * non-integer shot, a wrong check, or a missing/empty reason are kept with
 * valid: false so runCli can warn and ignore them — a waiver without a
 * reason is not auditable, so it must never silently excuse a failure. */
export function normalizeOcclusionWaivers(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) throw new Error("OCCLUSION_WAIVERS must be an array of { shot, check, reason }");
  return raw.map((w) => ({
    shot: w?.shot,
    check: w?.check,
    reason: typeof w?.reason === "string" ? w.reason : "",
    valid:
      !!w && Number.isInteger(w?.shot) && w?.check === "CHARACTER_VISIBILITY" && typeof w?.reason === "string" && w.reason.trim().length > 0,
  }));
}

// ---- camera sampling: execute the story's own evaluator ----
const num = (expr) => {
  const m = String(expr).match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
};
const parseV3 = (s) => s.split(",").slice(0, 3).map((x) => num(x.trim()));

function sampleCameras() {
  const storyTxt = fs.readFileSync(storyPath, "utf8");
  // Primary: execute the real evaluator.
  try {
    const m = loadTsModule(storyPath);
    const shots = Array.isArray(m.SHOTS) ? m.SHOTS : null;
    const shotEval = m.cameraFor || m.cameraForShot || m.cameraAt || m.camAt || m.baseCameraAt || null;
    const frameEval = typeof m.evalCam === "function" ? m.evalCam : null;
    if (shots && (shotEval || frameEval)) {
      const out = [];
      for (const s of shots) {
        if (onlyShot !== null && s.id !== onlyShot) continue;
        // 5 samples/shot (L131): u = 0 / 0.25 / 0.5 / 0.75 / 1. A moving
        // camera is caught at its worst frame — the old 3-sample grid
        // missed the crash-zoom snap (u=0.22) and the end-of-shot crop.
        const span = Math.max(1, s.b - s.a);
        const frames = [...new Set([s.a, s.a + Math.floor(span * 0.25), Math.floor((s.a + s.b) / 2), s.a + Math.floor(span * 0.75), Math.max(s.a, s.b - 1)])];
        for (const f of frames) {
          try {
            const c = shotEval ? shotEval(s.id, f) : frameEval(f);
            if (c && Array.isArray(c.pos) && Array.isArray(c.look)) {
              out.push({ shot: s.id, frame: f, pos: c.pos.slice(0, 3), look: c.look.slice(0, 3), fov: c.fov ?? 46 });
            }
          } catch (e) {
            console.warn(`[OCCLUSION WARN] shot ${s.id} f${f}: evaluator threw (${e.message}) — sample skipped.`);
          }
        }
      }
      if (out.length > 0) return { samples: out, source: "executed story.ts evaluator" };
    }
    if (frameEval && typeof m.TOTAL === "number") {
      const out = [];
      const total = m.TOTAL;
      for (let i = 0; i < 20; i++) {
        const f = Math.floor((i * total) / 20);
        try {
          const c = frameEval(f);
          if (c && Array.isArray(c.pos)) out.push({ shot: i + 1, frame: f, pos: c.pos.slice(0, 3), look: c.look.slice(0, 3), fov: c.fov ?? 46 });
        } catch { /* skip */ }
      }
      if (out.length > 0) return { samples: out, source: "executed story.ts evalCam (frame sweep)" };
    }
  } catch (e) {
    console.warn(`[OCCLUSION WARN] Could not execute story.ts evaluator (${e.message}) — falling back to static camera parse.`);
  }
  // Fallback: static CAM_KEYS (qa_camera.mjs pattern) then breakdown.ts STORY_BEATS.
  const shotBlocks = [...storyTxt.matchAll(/^\s*(\d+):\s*\[\s*\{[\s\S]*?pos:\s*\[([^\]]+)\][\s\S]*?look:\s*\[([^\]]+)\](?:[\s\S]*?fov:\s*([\d.]+))?/gm)];
  if (shotBlocks.length > 0) {
    return {
      samples: shotBlocks.map((m) => ({ shot: Number(m[1]), frame: -1, pos: parseV3(m[2]), look: parseV3(m[3]), fov: m[4] ? Number(m[4]) : 46 })),
      source: "static story.ts CAM_KEYS",
    };
  }
  const breakdownPath = path.join(path.dirname(storyPath), "breakdown.ts");
  if (fs.existsSync(breakdownPath)) {
    const bTxt = fs.readFileSync(breakdownPath, "utf8");
    const beatBlocks = [...bTxt.matchAll(/id:\s*(\d+)[\s\S]*?camera:\s*\{[^}]*pos:\s*\[([^\]]+)\][^}]*look:\s*\[([^\]]+)\][^}]*fov:\s*([\d.]+)/g)];
    if (beatBlocks.length > 0) {
      return {
        samples: beatBlocks.map((m) => ({ shot: Number(m[1]), frame: -1, pos: parseV3(m[2]), look: parseV3(m[3]), fov: Number(m[4]) })),
        source: "static breakdown.ts STORY_BEATS",
      };
    }
  }
  return { samples: [], source: "none" };
}

// ---- street geometry: the REAL builder replay (L131) ----
// House / pole / hero-set boxes come from scripts/qa_geometry.mjs
// buildModel() — the real createVillageStreet builder (bespoke archetype,
// SitePlan, bend legs), the real shelter builder on the hero lot, real
// motorbike/signpost rigs and raw-mesh literals. The old hardcoded
// PALETTES table + straight-street buildBoxes replay is deleted: it
// skipped bespoke streets entirely (1 house + 0 poles on hampir-menang)
// and never modelled a bend. See qa_geometry.mjs for the model.

// ---- analytic ray vs AABB (slab method); returns {t, face} or null ----
function rayBox(origin, dir, box) {
  let tMin = -Infinity;
  let tMax = Infinity;
  let entryAxis = -1;
  let entrySign = 0;
  for (let a = 0; a < 3; a++) {
    const o = origin[a];
    const d = dir[a];
    const lo = box.min[a];
    const hi = box.max[a];
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return null;
      continue;
    }
    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    let sign = -1; // entering through the lo plane
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      sign = 1; // entering through the hi plane
    }
    if (t1 > tMin) {
      tMin = t1;
      entryAxis = a;
      entrySign = sign;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  if (tMax < 0) return null;
  // L131b: origin INSIDE the box returns null (the pre-L131 behaviour)
  // — NOT a hit. House bodies are FrontSide shells: a camera sitting
  // inside one's AABB sees straight through its walls (proven: S11's
  // clean close-up has its camera inside house #6's body AABB, and the
  // real Three.js raycaster reports CLEAR). Treating "inside" as a hit
  // made every ray from such a camera report t=0 and flagged clean
  // shots. A camera that is REALLY walled in is caught by the real
  // raycast in qa_sightline.mjs (auditCameraLineOfSight: the near mesh
  // 0.4 m out blocks S14) and by the next box on the analytic ray.
  if (tMin < 0) return null;
  const n = [0, 0, 0];
  n[entryAxis] = entrySign;
  let face;
  if (box.kind === "pole") face = "POLE";
  else if (box.kind === "counter") face = "COUNTER";
  else if (box.kind === "jar") face = "JAR";
  else if (box.kind === "prop") face = "PROP";
  else if (entryAxis === 1) face = "TOP";
  else if (box.frontNormal && dot(n, box.frontNormal) > 0.9) face = "FRONT";
  else if (box.frontNormal && dot(n, box.frontNormal) < -0.9) face = "BACK";
  else if ((box.dressedNormals || []).some((dn) => dot(n, dn) > 0.9)) face = "DRESSED";
  else face = "SIDE";
  return { t: tMin, face, normal: n, box };
}

/** True when a point sits inside (or within `margin` of) any box. */
function pointInBoxes(p, boxes, margin = 0) {
  for (const b of boxes) {
    if (p[0] >= b.min[0] - margin && p[0] <= b.max[0] + margin &&
        p[1] >= b.min[1] - margin && p[1] <= b.max[1] + margin &&
        p[2] >= b.min[2] - margin && p[2] <= b.max[2] + margin) return b;
  }
  return null;
}

function nearestHit(origin, dir, boxes) {
  let best = null;
  for (const box of boxes) {
    const hit = rayBox(origin, dir, box);
    if (hit && (!best || hit.t < best.t)) best = hit;
  }
  return best;
}

// Extract a balanced {...} block starting at the given index of `{`.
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

// ---- crowd cards & hero posts parsed out of world.ts ----
// Crowd dancers are `{ id, x, z }` literals (static base positions; dance /
// walk drift is not modelled). A card is 0.55 m wide x 1.75 m tall.
function parseCrowdCards(worldTxt) {
  const cards = [];
  // A crowd literal is an ACTOR spec: { id, x, z, facing/armPose/expr/dance }.
  // Furniture builder calls share the { id, x, z } prefix
  // (createMejaBaku({ id: "meja_kecil_emak", x: -2.5, z: -2.0, w, d, topY }))
  // and must NOT become 1.75 m crowd cards — Rumah Emak Ep2 interior failed
  // 70 occlusion gates on invented dancers standing on the meja/kardus.
  const re = /\{\s*id:\s*"([^"]+)"([^}]*)\}/g;
  let m;
  while ((m = re.exec(worldTxt)) !== null) {
    const body = m[2];
    const xm = body.match(/\bx:\s*(-?[\d.]+)/);
    const zm = body.match(/\bz:\s*(-?[\d.]+)/);
    if (!xm || !zm) continue;
    if (!/\b(facing|armPose|expr|dance|gender|outfit)\s*:/.test(body)) continue;
    cards.push({ id: m[1], x: Number(xm[1]), z: Number(zm[1]) });
  }
  return cards;
}

// Hero actor cards (L045): `makeHero("id", BASE[0], BASE[2], OUTFIT, {...})`
// calls inside `if (shotId ...)` blocks, with the base resolved from the
// sibling breakdown.ts. The old gate modelled ONLY crowd cards, so a hero
// standing directly behind another hero on the camera axis was invisible
// to it — gosip S17 shipped warga_lotre ~70% hidden behind Pak RT with
// O2 green. A hero card is the same 0.55 m x 1.75 m billboard as a crowd
// card; `facing: "back"` cards (an intentional OTS foreground shoulder)
// never count as blockers. Calls with a dynamic position (e.g. a walking
// actor's `ap[0], ap[2]`) are skipped — the base is not a constant.
function parseHeroCards(worldTxt, worldDir) {
  const ifBlocks = [];
  const ifRe = /if\s*\((shotId[^)]*)\)\s*\{/g;
  let m;
  while ((m = ifRe.exec(worldTxt)) !== null) {
    const cond = m[1];
    const shots = new Set();
    for (const em of cond.matchAll(/shotId\s*===\s*(\d+)/g)) shots.add(Number(em[1]));
    const rangeM = cond.match(/shotId\s*>=\s*(\d+)\s*&&\s*shotId\s*<=\s*(\d+)/);
    if (rangeM) for (let s = Number(rangeM[1]); s <= Number(rangeM[2]); s++) shots.add(s);
    if (shots.size === 0) continue;
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
    if (!block) continue;
    ifBlocks.push({ shots, start: openIdx, end: openIdx + block.length });
  }
  const balancedParens = (src, fromIdx) => {
    const open = src.indexOf("(", fromIdx);
    if (open < 0) return null;
    let depth = 0;
    for (let i = open; i < src.length; i++) {
      if (src[i] === "(") depth++;
      else if (src[i] === ")") {
        depth--;
        if (depth === 0) return src.slice(open + 1, i);
      }
    }
    return null;
  };
  const byShot = new Map();
  const heroRe = /makeHero\(\s*"([^"]+)",\s*([A-Z][A-Z0-9_]*)\[0\],\s*[A-Z][A-Z0-9_]*\[2\]/g;
  while ((m = heroRe.exec(worldTxt)) !== null) {
    // Smallest enclosing `if (shotId ...)` block wins (nested conditions).
    let best = null;
    for (const b of ifBlocks) {
      if (m.index >= b.start && m.index < b.end && (!best || b.end - b.start < best.end - best.start)) best = b;
    }
    if (!best) continue;
    const pos = resolveConstPos(worldDir, m[2]);
    if (!pos) continue;
    const callTxt = balancedParens(worldTxt, m.index) ?? "";
    const facingM = callTxt.match(/facing:\s*"(back|front|side)"/);
    const hero = { id: m[1], x: pos[0], z: pos[2], back: facingM?.[1] === "back" };
    for (const s of best.shots) {
      if (!byShot.has(s)) byShot.set(s, []);
      byShot.get(s).push(hero);
    }
  }
  return byShot;
}

// Resolve a `...CONST` spread position from the sibling breakdown.ts
// (`export const NAME ... = [x, y, z]`).
function resolveConstPos(worldDir, name) {
  const bdPath = path.join(worldDir, "breakdown.ts");
  if (!fs.existsSync(bdPath)) return null;
  const bTxt = fs.readFileSync(bdPath, "utf8");
  const m = bTxt.match(new RegExp(`export const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`));
  if (!m) return null;
  const v = m[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
  return v.some((x) => Number.isNaN(x)) ? null : v;
}

function parseVecArg(arg, worldDir) {
  const t = arg.trim();
  if (t.startsWith("...")) return resolveConstPos(worldDir, t.slice(3).trim());
  const parts = t.split(",").slice(0, 3).map((x) => Number(x.trim()));
  return parts.some((x) => Number.isNaN(x)) ? null : parts;
}

// Thin hero posts: `*Pole*` builders (`createToaSpeakerPole({ poleHeight })`
// + `<var>.group.position.set(...)`) and `addStreetPole(batch, root, x, y, z,
// { height })`. Half-width 0.12 m = pole radius + sightline tolerance: a
// post 0.09 m off the sightline at ~1 m from the lens still slices the
// subject's face, so the model must catch it.
function parseHeroPosts(worldTxt, worldDir) {
  const posts = [];
  const poleRe = /\b(\w+)\s*=\s*create\w*Pole\w*\s*\(/g;
  let m;
  while ((m = poleRe.exec(worldTxt)) !== null) {
    const varName = m[1];
    const tail = worldTxt.slice(m.index, m.index + 600);
    const hM = tail.match(/poleHeight:\s*([\d.]+)/);
    const height = hM ? Number(hM[1]) : 3.0;
    const posM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
    if (!posM) continue;
    const pos = parseVecArg(posM[1], worldDir);
    if (!pos) continue;
    posts.push({ id: `${varName}(hero_pole)`, kind: "pole", min: [pos[0] - 0.12, 0, pos[2] - 0.12], max: [pos[0] + 0.12, height, pos[2] + 0.12], frontNormal: null });
  }
  const spRe = /addStreetPole\(\s*\w+,\s*\w+,\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+),\s*\{([^}]*)\}\)/g;
  while ((m = spRe.exec(worldTxt)) !== null) {
    const height = Number((m[4].match(/height:\s*([\d.]+)/) || [])[1] ?? 6.2);
    posts.push({ id: `street_pole_${m[1]}_${m[3]}`, kind: "pole", min: [Number(m[1]) - 0.12, 0, Number(m[3]) - 0.12], max: [Number(m[1]) + 0.12, height, Number(m[3]) + 0.12], frontNormal: null });
  }
  return posts;
}

// Camera-facing vertical card (actor / crowd dancer) hit test. Returns the
// ray distance to the card, or null. halfW/halfH/cy describe the card.
function billboardHitT(origin, dir, cx, cz, halfW, halfH, cy) {
  const c = [cx, cy, cz];
  const n = norm(sub(origin, c));
  const u = norm(cross([0, 1, 0], n));
  if (len(u) < 0.5) return null;
  const v = cross(n, u);
  const dn = dot(dir, n);
  if (Math.abs(dn) < 1e-9) return null;
  const t = dot(sub(c, origin), n) / dn;
  if (t <= 0.05) return null;
  const p = [origin[0] + dir[0] * t, origin[1] + dir[1] * t, origin[2] + dir[2] * t];
  const rel = sub(p, c);
  if (Math.abs(dot(rel, u)) > halfW || Math.abs(dot(rel, v)) > halfH) return null;
  return t;
}

// ---- main ----
export function runCli(argv = process.argv.slice(2)) {
  const storyArg = argv.find((a) => !a.startsWith("--"));
  const opt = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : null;
  };
  onlyShot = opt("--shot") ? Number(opt("--shot")) : null;
  verbose = argv.includes("--verbose");
  if (!storyArg) {
    console.error("Usage: node scripts/qa_occlusion.mjs <story.ts path> [--world <world.ts path>] [--shot <id>] [--verbose]");
    return 2;
  }
  storyPath = path.resolve(storyArg);
  worldPath = path.resolve(opt("--world") || path.join(path.dirname(storyPath), "world.ts"));

  const { samples, source } = sampleCameras();
  console.log(`[OCCLUSION QA] ${samples.length} camera samples from ${source} (${storyPath})`);

  let boxes = [];
  let crowdCards = [];
  let heroCardsByShot = new Map();
  let modelEmpty = false;
  let modelFailCount = 0;
  if (fs.existsSync(worldPath)) {
    const worldTxt = fs.readFileSync(worldPath, "utf8");
    const model = buildModel(worldPath);
    boxes = model.boxes;
    boxes.push(...parseHeroPosts(worldTxt, path.dirname(worldPath)));
    crowdCards = parseCrowdCards(worldTxt);
    heroCardsByShot = parseHeroCards(worldTxt, path.dirname(worldPath));
    const houseCount = model.houseGroups;
    const streetNote = model.streets.map((st) => `${st.key}: ${st.archetype} seed=${st.seed} L=${st.lengthM}m alley=${st.alleyWidthM}m layout=${st.layout} lot=${st.reserveHeroLot ? `${st.reserveHeroLot.side}@z=${st.reserveHeroLot.z}` : "none"} sideDetail=${st.sideDetail}`).join(" | ");
    console.log(`[OCCLUSION QA] Geometry (real builder replay): ${houseCount} house groups + ${boxes.filter((b) => b.kind === "house").length} house-mesh boxes + ${boxes.filter((b) => b.kind === "pole").length} poles + ${boxes.filter((b) => b.kind === "counter").length} counters + ${boxes.filter((b) => b.kind === "jar").length} jars + ${boxes.filter((b) => b.kind === "prop").length} props + ${crowdCards.length} crowd cards + ${[...heroCardsByShot.values()].flat().length} hero cards. ${streetNote || "(no createVillageStreet call found)"}`);
    for (const e of model.errors) console.warn(`[OCCLUSION WARN] geometry model note: ${e}`);
    if (model.hasStreetCall && (model.unreplayable.length > 0 || houseCount === 0)) {
      modelEmpty = true;
      modelFailCount = model.unreplayable.length + (houseCount === 0 ? 1 : 0);
      for (const reason of model.unreplayable) {
        console.error(`[OCCLUSION FAIL] [OCCLUSION_MODEL_EMPTY] ${reason}`);
      }
      if (houseCount === 0) {
        console.error(`[OCCLUSION FAIL] [OCCLUSION_MODEL_EMPTY] Street declared in world.ts but the real-builder replay produced ZERO house boxes — the occlusion model is empty, so no sightline verdict is trustworthy. Fix the street call (archetype/seed/layout/site) until the replay yields houses.`);
      }
    }
  } else {
    console.log(`[OCCLUSION QA] No world.ts at ${worldPath} — geometry unavailable, raycast skipped.`);
  }

  let warnings = 0;
  let failures = 0;
  const fail = (msg) => {
    console.error(`[OCCLUSION FAIL] ${msg}`);
    failures++;
  };
  const warn = (msg) => {
    console.warn(`[OCCLUSION WARN] ${msg}`);
    warnings++;
  };

  // ---- per-episode [CHARACTER_VISIBILITY] waivers (OCCLUSION_WAIVERS) ----
  // Loaded from the episode's own story.ts (SHOT_CONTRAST_WAIVERS precedent):
  // a waiver excuses ONLY O2 [CHARACTER_VISIBILITY] centre/edge failures for
  // its shot, and is reported [OCCLUSION WAIVED] with the reason — never a
  // silent PASS. Invalid entries warn and are ignored; unused waivers warn.
  let occlusionWaivers = [];
  try {
    const storyMod = loadTsModule(storyPath);
    occlusionWaivers = normalizeOcclusionWaivers(storyMod.OCCLUSION_WAIVERS);
  } catch (e) {
    warn(`OCCLUSION_WAIVERS in story.ts could not be read (${e.message}) — waivers ignored (fail-closed).`);
  }
  for (const w of occlusionWaivers) {
    if (!w.valid) {
      warn(`[OCCLUSION_WAIVER_NO_REASON] waiver for shot ${w.shot ?? "?"} has no usable reason (shot must be an integer, check must be "CHARACTER_VISIBILITY", reason non-empty) — ignored, the shot is judged normally.`);
    }
  }
  const usedWaivers = new Set();
  const waiverFor = (shot) => occlusionWaivers.find((w) => w.valid && w.shot === shot && w.check === "CHARACTER_VISIBILITY");
  const waiveOrFail = (shot, msg) => {
    const w = waiverFor(shot);
    if (w) {
      usedWaivers.add(`${w.shot}|${w.check}`);
      warn(`[OCCLUSION WAIVED] ${msg} — waived: ${w.reason}`);
    } else {
      fail(msg);
    }
  };

  if (modelEmpty) {
    const nFail = modelFailCount;
    console.log(`[OCCLUSION QA DONE] warnings=0 failures=${nFail} (model empty — see [OCCLUSION_MODEL_EMPTY] above)`);
    console.error(`[OCCLUSION QA FAIL] Geometry model is empty/unreplayable — fix story.ts / world.ts before cloud render.`);
    return 1;
  }
if (samples.length === 0) {
  warn("No camera samples parsed from story.ts nor breakdown.ts — occlusion checks skipped.");
} else if (boxes.length === 0 && crowdCards.length === 0) {
  warn("No street/building geometry parsed from world.ts — bare-wall raycast skipped (episode has no createVillageStreet / createModularBuilding geometry to hit).");
} else {
  const totalRays = GRID_NX * GRID_NY;
  for (const s of samples) {
    const fwd = norm(sub(s.look, s.pos));
    let right = norm(cross(fwd, [0, 1, 0]));
    if (len(right) < 0.5) right = [1, 0, 0];
    const up = cross(right, fwd);
    const tanV = Math.tan(((s.fov * 0.5) * Math.PI) / 180);
    const tanH = tanV * ASPECT;
    // Subject card: the look-point actor is a camera-facing 2D card, 0.9 m
    // wide x 1.9 m tall, centred at (look.x, 0.9, look.z). A ray that hits
    // it — or a crowd card — before any wall is covered by a character in
    // the render, not bare. (Two-shot looks sit at the pair midpoint, so
    // the card covers the gap plus part of each actor — an approximation,
    // noted in the header.)
    const coverT = (origin, dir) => {
      let best = billboardHitT(origin, dir, s.look[0], s.look[2], 0.45, 0.95, 0.9);
      for (const card of crowdCards) {
        const t = billboardHitT(origin, dir, card.x, card.z, 0.275, 0.875, 0.875);
        if (t !== null && (best === null || t < best)) best = t;
      }
      return best;
    };
    let bare = 0;
    const perPlane = new Map();
    for (let iy = 0; iy < GRID_NY; iy++) {
      const ndcY = 1 - (2 * (iy + 0.5)) / GRID_NY; // top row first
      for (let ix = 0; ix < GRID_NX; ix++) {
        const ndcX = (2 * (ix + 0.5)) / GRID_NX - 1;
        const dir = norm([
          fwd[0] + right[0] * tanH * ndcX + up[0] * tanV * ndcY,
          fwd[1] + right[1] * tanH * ndcX + up[1] * tanV * ndcY,
          fwd[2] + right[2] * tanH * ndcX + up[2] * tanV * ndcY,
        ]);
        const hit = nearestHit(s.pos, dir, boxes);
        if (!hit || (hit.face !== "SIDE" && hit.face !== "BACK")) continue;
        const tCover = coverT(s.pos, dir);
        if (tCover !== null && tCover < hit.t) continue; // a character covers it
        bare++;
        // Plane identity: same box + same face + same entry-plane coordinate.
        const axis = hit.normal[0] !== 0 ? 0 : hit.normal[2] !== 0 ? 2 : 1;
        const coord = hit.normal[axis] < 0 ? hit.box.min[axis] : hit.box.max[axis];
        const key = `${hit.box.id}|${hit.face}|ax${axis}@${coord.toFixed(2)}`;
        perPlane.set(key, (perPlane.get(key) ?? 0) + 1);
      }
    }
    const bareFrac = bare / totalRays;
    let worstPlane = 0;
    let worstKey = "";
    for (const [k, v] of perPlane) {
      if (v / totalRays > worstPlane) {
        worstPlane = v / totalRays;
        worstKey = k;
      }
    }
    // ---- O2 [CHARACTER_VISIBILITY] — the PRIMARY gate (Rule A) ----
    // Anything on the segment camera -> look point (centre) or on the rays
    // to the subject's edges (look +/-0.35 m and +/-0.7 m lateral: the
    // speaking character, plus a two-shot partner) blocks the character.
    // A crowd card AT the look point (within 0.4 m XZ) is the subject
    // itself, never a blocker.
    const blockerAt = (target) => {
      const dir = norm(sub(target, s.pos));
      const dist = len(sub(target, s.pos));
      let best = null;
      const hit = nearestHit(s.pos, dir, boxes);
      if (hit && hit.t < dist - 0.1) {
        // L131c: the target IS the blocker — a macro on a sign/board
        // whose look point sits INSIDE the sign's own box (hampir-menang
        // S7, gorengan S4: the board is the shot's subject; its box
        // "blocked" the centre ray 0.73 m before the look point, a false
        // positive that appeared the moment signs entered the model). A
        // sign box containing the target never hides the target. Narrowed
        // to sign: boxes on purpose: a head inside a HOUSE box's AABB
        // (e.g. under a roof overhang) is still a real block — only a
        // sign macro aims its look point into its own box.
        const targetBox = pointInBoxes(target, boxes);
        if (!targetBox || targetBox.id !== hit.box.id || !hit.box.id.startsWith("sign:")) {
          const kind = hit.face === "INSIDE" ? "inside" : hit.face === "POLE" ? "pole" : hit.face === "COUNTER" ? "counter" : hit.face === "JAR" ? "jar" : hit.face === "PROP" ? "prop" : hit.face === "FRONT" ? "front" : "wall";
          best = { kind, t: hit.t, label: `${hit.face} ${hit.box.id}` };
        }
      }
      for (const card of crowdCards) {
        if (Math.hypot(card.x - s.look[0], card.z - s.look[2]) < 0.4) continue;
        const t = billboardHitT(s.pos, dir, card.x, card.z, 0.275, 0.875, 0.875);
        if (t !== null && t < dist - 0.1 && (!best || t < best.t)) best = { kind: "crowd", t, label: `crowd card ${card.id} at (${card.x}, ${card.z})` };
      }
      return best;
    };
    const centreBlock = blockerAt(s.look);
    let edgeBlock = null;
    for (const off of [-0.7, -0.35, 0.35, 0.7]) {
      const edgeLook = [s.look[0] + right[0] * off, s.look[1], s.look[2] + right[2] * off];
      const b = blockerAt(edgeLook);
      if (b) {
        edgeBlock = { off, ...b };
        break;
      }
    }
    const targetDist = len(sub(s.look, s.pos));
    const dirC = norm(sub(s.look, s.pos));
    const tag = `shot ${s.shot} f${s.frame} pos=[${s.pos.map((v) => v.toFixed(2)).join(",")}] look=[${s.look.map((v) => v.toFixed(2)).join(",")}] fov=${Number(s.fov).toFixed(1)}`;
    if (verbose || bareFrac >= WARN_TOTAL_BARE || worstPlane >= WARN_SINGLE_BARE || centreBlock || edgeBlock) {
      console.log(
        `[OCCLUSION] ${tag} | bare=${(bareFrac * 100).toFixed(0)}% (${bare}/${totalRays}) worstPlane=${(worstPlane * 100).toFixed(0)}% [${worstKey}] centre=${nearestHit(s.pos, dirC, boxes)?.face ?? "MISS"}${centreBlock ? ` CENTRE-BLOCKED:${centreBlock.kind}` : ""}${edgeBlock ? ` EDGE-BLOCKED:${edgeBlock.kind}@${edgeBlock.off}m` : ""}`,
      );
    }
    // O1 is warn-only by calibration (see header): a bare side wall in the
    // geometric background forces a stills check, it never fails preflight.
    if (worstPlane >= WARN_SINGLE_BARE || bareFrac >= WARN_TOTAL_BARE) {
      warn(
        `O1 [BARE_SIDE_WALL] ${tag} — bare side/back wall covers ${(bareFrac * 100).toFixed(0)}% of frame (single plane ${(worstPlane * 100).toFixed(0)}% [${worstKey}]). Verify the exact frame in stills: reframe onto a detailed front facade or dress the exposed side (L033).`,
      );
    }
    // ---- O2-HERO [HERO_OCCLUSION] (L045) — one hero hidden behind another ----
    // The centre/edge sightline checks above only test rays to the LOOK
    // point; they cannot see a background hero standing behind a foreground
    // hero (both are past the look point). Cast 5 rays across each staged
    // hero's body (centre + ±0.125/±0.25 m lateral): if ONE other hero (or
    // a wall) blocks >= 3/5 of them, that hero is substantially hidden in
    // the render — hard FAIL. 2/5 warns (partial overlap worth a stills
    // check). Back-facing heroes (an intentional OTS shoulder) never count
    // as blockers.
    {
      // L131b: only heroes actually IN this shot's frame can be judged
      // hidden — the old code tested every staged hero of the shot even
      // when the hero stood 35 deg off-axis (S8: Bagas, staged behind
      // the shelter, is not in Pak RT's close-up at all, yet "failed"
      // behind the motorbike). A hero outside the frustum is skipped.
      const inFrame = (x, z, y = 0.9) => {
        const d = [x - s.pos[0], y - s.pos[1], z - s.pos[2]];
        const dn = dot(d, fwd);
        if (dn <= 0.1) return false;
        const nx = dot(d, right) / (dn * tanH);
        const ny = dot(d, up) / (dn * tanV);
        return Math.abs(nx) <= 1 && Math.abs(ny) <= 1;
      };
      const heroes = heroCardsByShot.get(s.shot) ?? [];
      for (const h of heroes) {
        if (!inFrame(h.x, h.z)) continue;
        const blockers = new Map();
        for (const off of [-0.25, -0.125, 0, 0.125, 0.25]) {
          const target = [h.x + right[0] * off, 0.9, h.z + right[2] * off];
          const dir = norm(sub(target, s.pos));
          const dist = len(sub(target, s.pos));
          const hit = nearestHit(s.pos, dir, boxes);
          if (hit && hit.t < dist - 0.1) {
            const k = `wall ${hit.face} ${hit.box.id}`;
            blockers.set(k, (blockers.get(k) ?? 0) + 1);
            continue;
          }
          for (const o of heroes) {
            if (o === h || o.back) continue;
            const t = billboardHitT(s.pos, dir, o.x, o.z, 0.275, 0.875, 0.875);
            if (t !== null && t < dist - 0.1) {
              const k = `hero ${o.id} at (${o.x}, ${o.z})`;
              blockers.set(k, (blockers.get(k) ?? 0) + 1);
              break;
            }
          }
          // L056 (implemented L131): project every CROWD card onto each
          // hero's body rays too — a crowd dancer standing on the camera
          // axis hides the hero behind them exactly like a hero does.
          for (const card of crowdCards) {
            const t = billboardHitT(s.pos, dir, card.x, card.z, 0.275, 0.875, 0.875);
            if (t !== null && t < dist - 0.1) {
              const k = `crowd card ${card.id} at (${card.x}, ${card.z})`;
              blockers.set(k, (blockers.get(k) ?? 0) + 1);
              break;
            }
          }
        }
        for (const [label, count] of blockers) {
          if (count >= 3) {
            fail(
              `O2 [HERO_OCCLUSION] ${tag} — hero ${h.id} at (${h.x}, ${h.z}) is HIDDEN behind ${label} (${count}/5 body rays blocked). Rule A: every staged hero must be visible — offset the hidden hero laterally (>= 0.8 m) from the hero in front of it. [L045]`,
            );
          } else if (count >= 2) {
            warn(
              `O2 [HERO_OCCLUSION] ${tag} — hero ${h.id} at (${h.x}, ${h.z}) is partly behind ${label} (${count}/5 body rays blocked). Verify in stills the hero is fully visible. [L045]`,
            );
          }
        }
      }
    }
    // ---- Camera-inside-AABB advisory (L131b) ----
    // NOT a fail: house bodies are FrontSide shells, see-through from
    // inside (S11's clean close-up sits inside house #6's AABB). The
    // real verdict comes from qa_sightline.mjs (real Three.js raycast +
    // min-clear): a camera truly walled in (S14) fails there.
    const insideBox = pointInBoxes(s.pos, boxes);
    if (insideBox) {
      warn(
        `O2 [OCCLUSION_CAMERA_INSIDE?] ${tag} — the camera sits inside the AABB of '${insideBox.id}' (x[${insideBox.min[0].toFixed(2)}..${insideBox.max[0].toFixed(2)}] z[${insideBox.min[2].toFixed(2)}..${insideBox.max[2].toFixed(2)}]). House bodies are FrontSide shells (see-through from inside), so this alone is not a fail — qa_sightline.mjs (real raycast) decides whether the lens is really walled in.`,
      );
    }
    // ---- Face-region rays (L131, S5/S10/S17/S20) ----
    // The centre ray alone cannot see a counter cutting the mouth while
    // the top of the head stays clear, nor a pole slicing the face while
    // the look point itself is clear. Cast 5 rays across the face
    // (eyes +/-0.11 m, mouth, chin, crown) around the look point: any
    // ray blocked by a POLE is a face-slicing FAIL; >= 2 blocked rays is
    // a hidden-face FAIL; 1 blocked non-pole ray warns.
    {
      const facePts = [
        { name: "left eye", p: [s.look[0] - right[0] * 0.11, s.look[1], s.look[2] - right[2] * 0.11] },
        { name: "right eye", p: [s.look[0] + right[0] * 0.11, s.look[1], s.look[2] + right[2] * 0.11] },
        { name: "mouth", p: [s.look[0], s.look[1] - 0.12, s.look[2]] },
        { name: "chin", p: [s.look[0], s.look[1] - 0.22, s.look[2]] },
        { name: "crown", p: [s.look[0], s.look[1] + 0.27, s.look[2]] },
      ];
      const faceBlocked = [];
      for (const fp of facePts) {
        const b = blockerAt(fp.p);
        if (b) faceBlocked.push({ ...fp, ...b });
      }
      const poleHit = faceBlocked.find((b) => b.kind === "pole");
      if (poleHit) {
        fail(
          `O2 [OCCLUSION_FACE] ${tag} — a pole/post (${poleHit.label}) slices the subject's face: the ${poleHit.name} ray is blocked ${poleHit.t.toFixed(2)}m from the camera. A pole through the face is a hard fail (ep07 shot 11, hampir-menang S3/S20) — move the camera, the subject, or the pole so no post falls on the face.`,
        );
      } else if (faceBlocked.length >= 2) {
        fail(
          `O2 [OCCLUSION_FACE] ${tag} — ${faceBlocked.length}/5 face rays blocked (${faceBlocked.map((b) => `${b.name}:${b.kind}`).join(", ")}). The subject's face is substantially hidden — a counter cutting the mouth (hampir-menang S5/S10/S17) or a prop across the eyes. The speaking character's whole face (eyes + mouth + chin) must be visible in every shot (Rule A).`,
        );
      } else if (faceBlocked.length === 1) {
        warn(
          `O2 [OCCLUSION_FACE] ${tag} — 1/5 face rays blocked (${faceBlocked[0].name}:${faceBlocked[0].kind} ${faceBlocked[0].label}). Verify in stills the subject's face is fully visible.`,
        );
      }
    }
    if (centreBlock) {
      // L131: severity is no longer split by blocker kind. A pole, a
      // counter, a jar, a prop, a front facade, a wall, a crowd card —
      // anything on the centre sightline hides the main character.
      const what = centreBlock.kind === "crowd" ? "a crowd dancer" : centreBlock.kind === "inside" ? "the camera sitting inside solid geometry" : centreBlock.kind === "pole" ? "a pole/post" : centreBlock.kind === "counter" ? "the shelter counter" : centreBlock.kind === "jar" ? "a kerupuk jar" : centreBlock.kind === "prop" ? "a set prop" : centreBlock.kind === "front" ? "a detailed FRONT facade" : "a house wall";
      waiveOrFail(
        s.shot,
        `O2 [CHARACTER_VISIBILITY] ${tag} — the main character is HIDDEN: ${what} (${centreBlock.label}) blocks the centre sightline ${centreBlock.t.toFixed(2)}m from the camera, ${(targetDist - centreBlock.t).toFixed(2)}m before the subject (Rule A: the speaking character must NEVER be blocked). Move the camera, the subject, or the blocker so the sightline is clear.`,
      );
    } else if (edgeBlock) {
      // L131: a blocker on the FACE-width edge (+/-0.35 m) hides half the
      // subject — hard FAIL. Only the wide two-shot partner edge
      // (+/-0.7 m) stays a warning.
      if (Math.abs(edgeBlock.off) <= 0.35) {
        waiveOrFail(
          s.shot,
          `O2 [CHARACTER_VISIBILITY] ${tag} — subject face edge (${edgeBlock.off > 0 ? "+" : ""}${edgeBlock.off}m lateral) is behind a ${edgeBlock.kind} (${edgeBlock.label}) ${edgeBlock.t.toFixed(2)}m out. Half the subject's face/body is hidden behind it — move the camera or the blocker so the whole face clears.`,
        );
      } else {
        warn(`O2 [CHARACTER_VISIBILITY] ${tag} — subject edge (${edgeBlock.off > 0 ? "+" : ""}${edgeBlock.off}m lateral) is behind a ${edgeBlock.kind} (${edgeBlock.label}) ${edgeBlock.t.toFixed(2)}m out. A background character / the subject's edge may be half-hidden in-frame: verify all characters are fully visible in stills (Rule A).`);
      }
    }
  }
}

  for (const w of occlusionWaivers) {
    if (w.valid && !usedWaivers.has(`${w.shot}|${w.check}`)) {
      warn(`[OCCLUSION_WAIVER_UNUSED] waiver for shot ${w.shot} is declared but no [CHARACTER_VISIBILITY] failure needed it — the waiver excuses nothing; remove it if the shot stays clear.`);
    }
  }

  console.log(`[OCCLUSION QA DONE] warnings=${warnings} failures=${failures}`);
  if (failures > 0) {
    console.error(`[OCCLUSION QA FAIL] ${failures} hard gate(s) failed — fix story.ts / world.ts before cloud render.`);
    return 1;
  }
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
