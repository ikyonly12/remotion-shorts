#!/usr/bin/env node
/**
 * Deterministic Camera Diversity & Framing Validator for story timelines.
 * Scans story.ts for consecutive shots with nearly identical camera angle/position (e.g., 3x duplicate close-ups)
 * and checks DOF usage in cinematic_pbr compositions.
 */
import fs from "node:fs";
import path from "node:path";

const arg = process.argv[2];
if (!arg) {
  console.error("Usage: node scripts/qa_camera.mjs <story.ts path>");
  process.exit(2);
}

const txt = fs.readFileSync(path.resolve(arg), "utf8");

// Extract static sample points `pos: [x, y, z]` and `fov:` per shot key block inside CAM_KEYS
const shotBlocks = [...txt.matchAll(/^\s*(\d+):\s*\[\s*\{[\s\S]*?pos:\s*\[([^\]]+)\][\s\S]*?look:\s*\[([^\]]+)\](?:[\s\S]*?fov:\s*([\d.]+))?/gm)];
let sourceLabel = arg;
let parsedEntries = shotBlocks.map((m) => ({
  id: Number(m[1]),
  posStr: m[2],
  lookStr: m[3],
  fov: m[4] ? Number(m[4]) : null,
}));

// Fallback: when story.ts delegates beat cameras dynamically from sibling breakdown.ts (`STORY_BEATS`), audit breakdown.ts directly
if (parsedEntries.length === 0) {
  const breakdownPath = path.join(path.dirname(path.resolve(arg)), "breakdown.ts");
  if (fs.existsSync(breakdownPath)) {
    const bTxt = fs.readFileSync(breakdownPath, "utf8");
    const beatBlocks = [...bTxt.matchAll(/id:\s*(\d+)[\s\S]*?camera:\s*\{[^}]*pos:\s*\[([^\]]+)\][^}]*look:\s*\[([^\]]+)\][^}]*fov:\s*([\d.]+)/g)];
    if (beatBlocks.length > 0) {
      sourceLabel = breakdownPath;
      parsedEntries = beatBlocks.map((m) => ({
        id: Number(m[1]),
        posStr: m[2],
        lookStr: m[3],
        fov: Number(m[4]),
      }));
    }
  }
}

console.log(`[CAMERA QA] Parsed ${parsedEntries.length} shot camera keyframes from ${sourceLabel}`);

const num = (expr) => {
  const m = expr.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
};
const parseV3 = (s) => s.split(",").slice(0, 3).map((x) => num(x.trim()));

const dirs = parsedEntries.map((e) => {
  const pos = parseV3(e.posStr);
  const look = parseV3(e.lookStr);
  const dx = look[0] - pos[0];
  const dy = look[1] - pos[1];
  const dz = look[2] - pos[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  return { id: e.id, pos, look, fov: e.fov, dir: [dx / len, dy / len, dz / len] };
});

let warnings = 0;
const fovs = dirs.map((d) => d.fov).filter((v) => v !== null && !Number.isNaN(v));
if (fovs.length >= 3) {
  const fovSpread = Math.max(...fovs) - Math.min(...fovs);
  if (fovSpread < 12) {
    console.warn(`[CAMERA WARN] Tight lens variety across film (FOV spread=${fovSpread.toFixed(1)}° < 12°). Mix wide establishing & tight CUs.`);
    warnings++;
  }
}
for (let i = 2; i < dirs.length; i++) {
  const a = dirs[i - 2];
  const b = dirs[i - 1];
  const c = dirs[i];
  const distAB = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
  const distBC = Math.hypot(b.pos[0] - c.pos[0], b.pos[1] - c.pos[1], b.pos[2] - c.pos[2]);
  const dotAB = Math.min(1, Math.max(-1, a.dir[0] * b.dir[0] + a.dir[1] * b.dir[1] + a.dir[2] * b.dir[2]));
  const dotBC = Math.min(1, Math.max(-1, b.dir[0] * c.dir[0] + b.dir[1] * c.dir[1] + b.dir[2] * c.dir[2]));
  const angAB = (Math.acos(dotAB) * 180) / Math.PI;
  const angBC = (Math.acos(dotBC) * 180) / Math.PI;
  if (distAB < 1.1 && distBC < 1.1 && angAB < 14 && angBC < 14) {
    console.warn(`[CAMERA WARN] Consecutive shots ${a.id}, ${b.id}, ${c.id} share nearly identical framing (<14 deg, <1.1m move). Vary angle!`);
    warnings++;
  }
}

const cInfs = [...txt.matchAll(/cInf:\s*([\d.]+)/g)].map((m) => Number(m[1]));
if (cInfs.length && Math.max(...cInfs) < 1.2) {
  console.warn(`[CAMERA WARN] Max DOF cInf is ${Math.max(...cInfs)} (<1.2) -> depth of field blur will be imperceptible.`);
  warnings++;
}

console.log(`[CAMERA QA DONE] warnings=${warnings}`);
