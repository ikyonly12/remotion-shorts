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
 * O2 is the PRIMARY gate and DOES hard-fail: a house wall or a crowd
 * card on the centre sightline means the main character is hidden
 * behind it — a logic error, like qa_camera G1. (Rule A, user 22:44 WIB:
 * the main / speaking character must NEVER be blocked by anything.)
 * The subject card itself IS modelled: rays that hit the look-point
 * actor's billboard (0.9 m wide x 1.9 m tall, camera-facing, centred on
 * the look point) before any wall count as covered, not bare.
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
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);

// ---- thresholds (calibrated; see header) ----
const WARN_SINGLE_BARE = 0.25; // one bare plane >= 25% of frame rays -> warn (L033)
const WARN_TOTAL_BARE = 0.3; // all bare faces >= 30% of frame rays -> warn
// O1 is warn-only by calibration (see header): no FAIL threshold. O2 keeps a
// hard fail (house box on the camera -> look segment).
const GRID_NX = 7; // rays across (portrait width)
const GRID_NY = 11; // rays down (portrait height)
const ASPECT = 9 / 16;

const args = process.argv.slice(2);
const storyArg = args.find((a) => !a.startsWith("--"));
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const onlyShot = opt("--shot") ? Number(opt("--shot")) : null;
const verbose = args.includes("--verbose");
if (!storyArg) {
  console.error("Usage: node scripts/qa_occlusion.mjs <story.ts path> [--world <world.ts path>] [--shot <id>] [--verbose]");
  process.exit(2);
}
const storyPath = path.resolve(storyArg);
const worldPath = path.resolve(opt("--world") || path.join(path.dirname(storyPath), "world.ts"));

// ---- tiny vec helpers ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// ---- TS module loader (same pattern as qa_breakdown.mjs) ----
const modCache = new Map();
function loadTsModule(relOrAbs) {
  const absPath = path.resolve(relOrAbs);
  if (modCache.has(absPath)) return modCache.get(absPath);
  const src = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    fileName: absPath,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const mod = { exports: {} };
  modCache.set(absPath, mod.exports);
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(absPath), spec);
      if (fs.existsSync(target + ".ts")) return loadTsModule(target + ".ts");
      if (fs.existsSync(target + ".tsx")) return loadTsModule(target + ".tsx");
      if (fs.existsSync(target) && target.endsWith(".json")) return JSON.parse(fs.readFileSync(target, "utf8"));
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, {
    filename: absPath,
  }).runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  modCache.set(absPath, mod.exports);
  return mod.exports;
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
        const frames = [s.a, Math.floor((s.a + s.b) / 2), Math.max(s.a, s.b - 1)];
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

// ---- street geometry: replay createVillageStreet (architecture.ts) ----
const srnd = (seed, k) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
const PALETTES = {
  gang_padat_kota: { kinds: ["house_1f_classic", "house_2f_balkon", "warung_shophouse", "house_2f_kontrakan", "house_1f_classic"], defaultWidthM: 3.6, openGardenChance: 0.0 },
  kampung_jawa_tradisional: { kinds: ["house_limasan", "house_1f_classic", "warung_shophouse", "house_limasan", "corner_kiosk"], defaultWidthM: 3.9, openGardenChance: 0.14 },
  perumahan_lama_80an: { kinds: ["house_perumahan_kluster", "house_2f_balkon", "house_1f_classic", "house_perumahan_kluster", "corner_kiosk"], defaultWidthM: 4.6, openGardenChance: 0.08 },
  kampung_pesisir_panggung: { kinds: ["house_stilt_wood", "house_stilt_wood", "warung_shophouse", "corner_kiosk"], defaultWidthM: 3.7, openGardenChance: 0.18 },
  desa_lereng_gunung: { kinds: ["house_limasan", "house_stilt_wood", "house_1f_classic", "house_2f_balkon", "corner_kiosk"], defaultWidthM: 4.1, openGardenChance: 0.28 },
};
const isTwoFloor = (kind) => kind === "house_2f_kontrakan" || kind === "house_2f_balkon";
function buildingDims(kind, bSeed) {
  const r1 = srnd(bSeed, 1);
  const r2 = srnd(bSeed, 2);
  const r3 = srnd(bSeed, 3);
  const w = kind === "corner_kiosk" ? 3.2 + r1 * 0.8 : kind === "house_perumahan_kluster" ? 6.0 + r1 * 1.4 : isTwoFloor(kind) ? 5.6 + r1 * 1.4 : 4.5 + r1 * 1.7;
  const h = isTwoFloor(kind) ? 6.1 + r2 * 0.6 : kind === "corner_kiosk" ? 2.9 + r2 * 0.4 : 3.55 + r2 * 0.75;
  const d = kind === "corner_kiosk" ? 3.2 : 4.2 + r3 * 1.1;
  return { w, h, d, baseY: kind === "house_stilt_wood" ? 0.92 : 0 };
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

function parseStreets(worldTxt) {
  const streets = [];
  const callRe = /createVillageStreet\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
    if (!block) continue;
    const str = (key) => {
      const mm = block.match(new RegExp(`${key}:\\s*"([^"]+)"`));
      return mm ? mm[1] : null;
    };
    const numField = (key) => {
      const mm = block.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
      return mm ? Number(mm[1]) : null;
    };
    const boolField = (key, def) => {
      const mm = block.match(new RegExp(`${key}:\\s*(true|false)`));
      return mm ? mm[1] === "true" : def;
    };
    const archetype = str("archetype");
    const seed = numField("seed");
    const pal = archetype ? PALETTES[archetype] : null;
    if (!pal || seed === null || Number.isNaN(seed)) {
      console.warn(`[OCCLUSION WARN] createVillageStreet call skipped (archetype=${archetype} seed=${seed}) — geometry not replicable statically.`);
      continue;
    }
    const lengthM = numField("lengthM") ?? 48;
    const alleyWidthM = numField("alleyWidthM") ?? pal.defaultWidthM;
    // Default is FALSE since Stage 1 (S2a): a street has no gutter unless opted in.
    const withDrainGutter = boolField("withDrainGutter", false);
    let reserveHeroLot = null;
    const lotM = block.match(/reserveHeroLot:\s*\{([^}]*)\}/);
    if (lotM) {
      const side = (lotM[1].match(/side:\s*"(\w+)"/) || [])[1];
      const z = (lotM[1].match(/z:\s*(-?[\d.]+)/) || [])[1];
      const width = (lotM[1].match(/width:\s*([\d.]+)/) || [])[1];
      if (side && z !== undefined) reserveHeroLot = { side, z: Number(z), width: width ? Number(width) : 6.2 };
    }
    // Street-group offset: `<var>.group.position.set(x, y, z)` after the call.
    // (Find the assignment `const <var> = createVillageStreet(` first: the
    // bare `createVillageStreet` token also appears in the import line.)
    const assignRe = /\b(\w+)\s*=\s*createVillageStreet\s*\(/g;
    let varName = null;
    for (const am of worldTxt.matchAll(assignRe)) {
      if (am.index < m.index) varName = am[1];
      else break;
    }
    let offset = [0, 0, 0];
    if (varName) {
      const offM = worldTxt.match(new RegExp(`${varName}\\.group\\.position\\.set\\(\\s*([^)]+)\\)`));
      if (offM) offset = offM[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
    }
    streets.push({ key: str("key") || "street", archetype, seed, lengthM, alleyWidthM, withDrainGutter, reserveHeroLot, offset, sideDetail: str("sideDetail") || "none" });
  }
  return streets;
}

// Standalone createModularBuilding calls (not via a street): only when the
// world places them with an explicit position + axis-aligned rotation.
function parseStandaloneBuildings(worldTxt) {
  const boxes = [];
  const callRe = /createModularBuilding\s*\(/g;
  let m;
  while ((m = callRe.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("{", m.index);
    const block = openIdx >= 0 ? balancedBlock(worldTxt, openIdx) : null;
    if (!block) continue;
    const kind = (block.match(/kind:\s*"([^"]+)"/) || [])[1];
    const seed = Number((block.match(/seed:\s*(-?[\d.]+)/) || [])[1]);
    if (!kind || Number.isNaN(seed)) continue;
    let varName = null;
    for (const am of worldTxt.matchAll(/\b(\w+)\s*=\s*createModularBuilding\s*\(/g)) {
      if (am.index < m.index) varName = am[1];
      else break;
    }
    if (!varName) continue;
    const tail = worldTxt.slice(m.index, m.index + 1200);
    const posM = tail.match(new RegExp(`${varName}\\.position\\.set\\(\\s*([^)]+)\\)`));
    const rotM = tail.match(new RegExp(`${varName}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
    if (!posM || !rotM) continue;
    const pos = posM[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
    const rotExpr = rotM[1].trim();
    const rotY = rotExpr === "Math.PI / 2" ? Math.PI / 2 : rotExpr === "-Math.PI / 2" ? -Math.PI / 2 : rotExpr === "Math.PI" ? Math.PI : rotExpr === "0" ? 0 : null;
    if (rotY === null) continue;
    const { w, h, d, baseY } = buildingDims(kind, seed);
    // Local box corners (x in [-w/2,w/2], z in [-d,0]) rotated by rotY, then translated.
    const corners = [];
    for (const lx of [-w / 2, w / 2]) {
      for (const lz of [-d, 0]) {
        corners.push([pos[0] + lx * Math.cos(rotY) + lz * Math.sin(rotY), pos[2] - lx * Math.sin(rotY) + lz * Math.cos(rotY)]);
      }
    }
    const xs = corners.map((c) => c[0]);
    const zs = corners.map((c) => c[1]);
    // sideDetail dresses the LOCAL x faces: local +x normal rotates to
    // (sin rotY, 0, cos rotY), local -x to its negative.
    const sd = (block.match(/sideDetail:\s*"(\w+)"/) || [])[1] || "none";
    const dressedNormals = [];
    if (sd === "right" || sd === "both") dressedNormals.push([Math.sin(rotY), 0, Math.cos(rotY)]);
    if (sd === "left" || sd === "both") dressedNormals.push([-Math.sin(rotY), 0, -Math.cos(rotY)]);
    boxes.push({
      id: `${varName}(${kind})`,
      kind: "house",
      min: [Math.min(...xs), baseY, Math.min(...zs)],
      max: [Math.max(...xs), baseY + h, Math.max(...zs)],
      frontNormal: [Math.sin(rotY), 0, Math.cos(rotY)],
      dressedNormals,
    });
  }
  return boxes;
}

function buildBoxes(streets) {
  const boxes = [];
  for (const st of streets) {
    const pal = PALETTES[st.archetype];
    // Stage 1: the house setback is alleyWidthM/2 + 2.15 ALWAYS, gutter or
    // not — the old no-gutter 1.55 let building fronts project into the
    // road (the gutter-on 2.15 only masked it). Must match architecture.ts.
    const wallFaceDist = st.alleyWidthM * 0.5 + 2.15;
    const resW = st.reserveHeroLot?.width ?? 6.2;
    const [ox, , oz] = st.offset;
    let idx = 0;
    for (const side of [-1, 1]) {
      const sideLabel = side < 0 ? "left" : "right";
      let curZ = -st.lengthM * 0.44;
      let lotRecorded = false;
      while (curZ < st.lengthM * 0.42) {
        if (st.reserveHeroLot && st.reserveHeroLot.side === sideLabel && !lotRecorded && curZ + 2.6 >= st.reserveHeroLot.z - resW * 0.5) {
          lotRecorded = true;
          curZ = Math.max(curZ + resW + 0.6, st.reserveHeroLot.z + resW * 0.5 + 0.5);
          continue;
        }
        idx++;
        const bSeed = st.seed * 31 + idx * 17;
        if (pal.openGardenChance > 0 && idx > 1 && srnd(bSeed, 19) < pal.openGardenChance) {
          curZ += 4.2 + srnd(bSeed, 20) * 2.2 + 0.6;
          continue;
        }
        const kind = pal.kinds[(idx + Math.floor(srnd(st.seed, idx * 3) * pal.kinds.length)) % pal.kinds.length];
        const { w, h, d, baseY } = buildingDims(kind, bSeed);
        const zCenter = curZ + w * 0.5;
        const xNear = side * wallFaceDist;
        const xFar = side * (wallFaceDist + d);
        // sideDetail (opt-in side dressing) dresses the LOCAL x faces. Local +x maps
        // to world +z on the right row (rotY -PI/2) and to world -z on the
        // left row (rotY +PI/2); local -x maps to the opposite z face.
        // A dressed z face counts as DRESSED, not bare.
        const sd = st.sideDetail || "none";
        const dressedNormals = [];
        const plusXWorld = side > 0 ? [0, 0, 1] : [0, 0, -1];
        const minusXWorld = side > 0 ? [0, 0, -1] : [0, 0, 1];
        if (sd === "right" || sd === "both") dressedNormals.push(plusXWorld);
        if (sd === "left" || sd === "both") dressedNormals.push(minusXWorld);
        boxes.push({
          id: `${st.key}_b${idx}(${kind})`,
          kind: "house",
          min: [Math.min(xNear, xFar) + ox, baseY, zCenter - w / 2 + oz],
          max: [Math.max(xNear, xFar) + ox, baseY + h, zCenter + w / 2 + oz],
          frontNormal: [-side, 0, 0],
          dressedNormals,
        });
        curZ += w + 0.45 + srnd(bSeed, 14) * 0.9;
      }
    }
    // Utility poles: thin occluders on the left shoulder, every 14 m.
    const poleX = -(st.alleyWidthM * 0.5 + 0.42) + ox;
    for (let pz = -st.lengthM * 0.4; pz <= st.lengthM * 0.4; pz += 14.0) {
      boxes.push({
        id: `${st.key}_pole_${Math.round(pz)}`,
        kind: "pole",
        min: [poleX - 0.18, 0, pz + oz - 0.18],
        max: [poleX + 0.18, 6.4, pz + oz + 0.18],
        frontNormal: null,
      });
    }
  }
  return boxes;
}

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
  if (tMin < 0) return null; // origin inside the box: wall at the lens, not "in frame"
  const n = [0, 0, 0];
  n[entryAxis] = entrySign;
  let face;
  if (box.kind === "pole") face = "POLE";
  else if (entryAxis === 1) face = "TOP";
  else if (box.frontNormal && dot(n, box.frontNormal) > 0.9) face = "FRONT";
  else if (box.frontNormal && dot(n, box.frontNormal) < -0.9) face = "BACK";
  else if ((box.dressedNormals || []).some((dn) => dot(n, dn) > 0.9)) face = "DRESSED";
  else face = "SIDE";
  return { t: tMin, face, normal: n, box };
}

function nearestHit(origin, dir, boxes) {
  let best = null;
  for (const box of boxes) {
    const hit = rayBox(origin, dir, box);
    if (hit && (!best || hit.t < best.t)) best = hit;
  }
  return best;
}

// ---- crowd cards & hero posts parsed out of world.ts ----
// Crowd dancers are `{ id, x, z }` literals (static base positions; dance /
// walk drift is not modelled). A card is 0.55 m wide x 1.75 m tall.
function parseCrowdCards(worldTxt) {
  const cards = [];
  const re = /\{\s*id:\s*"[^"]+",\s*x:\s*(-?[\d.]+),\s*z:\s*(-?[\d.]+)/g;
  let m;
  while ((m = re.exec(worldTxt)) !== null) {
    cards.push({ id: `crowd_${cards.length}`, x: Number(m[1]), z: Number(m[2]) });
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
const { samples, source } = sampleCameras();
console.log(`[OCCLUSION QA] ${samples.length} camera samples from ${source} (${storyPath})`);

let boxes = [];
let crowdCards = [];
let heroCardsByShot = new Map();
let streetNote = "";
if (fs.existsSync(worldPath)) {
  const worldTxt = fs.readFileSync(worldPath, "utf8");
  const streets = parseStreets(worldTxt);
  boxes = buildBoxes(streets);
  boxes.push(...parseStandaloneBuildings(worldTxt));
  boxes.push(...parseHeroPosts(worldTxt, path.dirname(worldPath)));
  crowdCards = parseCrowdCards(worldTxt);
  heroCardsByShot = parseHeroCards(worldTxt, path.dirname(worldPath));
  streetNote = streets.map((s) => `${s.key}: ${s.archetype} seed=${s.seed} L=${s.lengthM}m alley=${s.alleyWidthM}m wallFace=${(s.alleyWidthM * 0.5 + 2.15).toFixed(2)}m lot=${s.reserveHeroLot ? `${s.reserveHeroLot.side}@z=${s.reserveHeroLot.z}` : "none"} sideDetail=${s.sideDetail} offset=[${s.offset.join(",")}]`).join(" | ");
  console.log(`[OCCLUSION QA] Geometry: ${boxes.filter((b) => b.kind === "house").length} houses + ${boxes.filter((b) => b.kind === "pole").length} poles + ${crowdCards.length} crowd cards + ${[...heroCardsByShot.values()].flat().length} hero cards. ${streetNote || "(no createVillageStreet call found)"}`);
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

if (samples.length === 0) {
  warn("No camera samples parsed from story.ts nor breakdown.ts — occlusion checks skipped.");
} else if (boxes.length === 0 && crowdCards.length === 0) {
  warn("No street/building geometry parsed from world.ts — bare-wall raycast skipped (episode has no createVillageStreet / createModularBuilding geometry to hit).");
} else {
  if (!boxes.some((b) => b.kind === "house")) {
    warn("No house geometry parsed from world.ts (no createVillageStreet / createModularBuilding houses) — O1 bare-wall check is vacuous for this episode; only pole/crowd sightline (O2) checks ran.");
  }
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
      if (hit && hit.t < dist - 0.1) best = { kind: hit.face === "POLE" ? "pole" : hit.face === "FRONT" ? "front" : "wall", t: hit.t, label: `${hit.face} ${hit.box.id}` };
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
      const heroes = heroCardsByShot.get(s.shot) ?? [];
      for (const h of heroes) {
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
    if (centreBlock) {
      if (centreBlock.kind === "wall" || centreBlock.kind === "crowd") {
        fail(
          `O2 [CHARACTER_VISIBILITY] ${tag} — the main character is HIDDEN: a ${centreBlock.kind === "crowd" ? "crowd dancer" : "house wall"} (${centreBlock.label}) blocks the centre sightline ${centreBlock.t.toFixed(2)}m from the camera, ${(targetDist - centreBlock.t).toFixed(2)}m before the subject (Rule A: the speaking character must NEVER be blocked). Move the camera, the subject, or the blocker so the sightline is clear.`,
        );
      } else if (centreBlock.kind === "pole") {
        warn(`O2 [CHARACTER_VISIBILITY] ${tag} — a pole/post (${centreBlock.label}) stands on the centre sightline ${centreBlock.t.toFixed(2)}m from the camera, ${(targetDist - centreBlock.t).toFixed(2)}m before the subject. Verify in stills the pole does not slice the subject's face (ep07 shot 11 R1).`);
      } else {
        warn(`O2 [CHARACTER_VISIBILITY] ${tag} — the centre sightline first hits a detailed FRONT facade (${centreBlock.label}) ${centreBlock.t.toFixed(2)}m out, ${(targetDist - centreBlock.t).toFixed(2)}m before the look point. The subject may be hidden behind the house front: verify the subject is actually visible in stills.`);
      }
    } else if (edgeBlock) {
      warn(`O2 [CHARACTER_VISIBILITY] ${tag} — subject edge (${edgeBlock.off > 0 ? "+" : ""}${edgeBlock.off}m lateral) is behind a ${edgeBlock.kind} (${edgeBlock.label}) ${edgeBlock.t.toFixed(2)}m out. A background character / the subject's edge may be half-hidden in-frame: verify all characters are fully visible in stills (Rule A).`);
    }
  }
}

console.log(`[OCCLUSION QA DONE] warnings=${warnings} failures=${failures}`);
if (failures > 0) {
  console.error(`[OCCLUSION QA FAIL] ${failures} hard gate(s) failed — fix story.ts / world.ts before cloud render.`);
  process.exit(1);
}
