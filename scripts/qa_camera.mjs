#!/usr/bin/env node
/**
 * Deterministic Camera Diversity & Framing Validator for story timelines.
 * Scans story.ts for consecutive shots with nearly identical camera angle/position (e.g., 3x duplicate close-ups)
 * and checks DOF usage in cinematic_pbr compositions.
 *
 * v3.3.1 ep07 gates (L023-L027): static call-site checks that catch the
 * exact defect classes found in cloud stills QA R1-R2 + final-video QA R1 of
 * ep07 BEFORE any cloud render.
 * CALIBRATION (validated against all 8 delivered episodes): only G1 is a
 * hard FAIL — it flags a logic error (fake drift on a stationary actor),
 * which no delivered episode contains. Numeric framing floors (macro
 * distance, crash-zoom combo, OTS distance, MCU distance) are WARNINGS, not
 * fails: delivered episodes pass at values below the ep07 failing numbers
 * (e.g. the 95/100 champion uses 1.04m macros; ep06 uses toFov 30 + pull
 * 0.28) because readability depends on SUBJECT SIZE and scene context, not
 * on distance alone. Warnings force the build agent to verify the exact
 * frame in stills instead of guessing.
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
let failures = 0;
const fail = (msg) => {
  console.error(`[CAMERA FAIL] ${msg}`);
  failures++;
};
const warn = (msg) => {
  console.warn(`[CAMERA WARN] ${msg}`);
  warnings++;
};

// G0: a story with zero parseable camera keyframes makes the diversity
// checks below vacuous. Older episodes declare cameras via function calls
// (cameraForShot(N, ...), STORY_CAM_SNAPSHOTS[N]) instead of inline
// {pos, look, fov} literals, so the static parser is blind to them —
// warn, do not fail. The call-site gates (G1-G6) scan story.ts source
// directly and still apply to those episodes.
if (parsedEntries.length === 0) {
  warn("No static camera keyframes parsed from story.ts CAM_KEYS nor breakdown.ts STORY_BEATS — diversity checks skipped (cameras likely declared via function calls). Call-site gates below still apply.");
}

const fovs = dirs.map((d) => d.fov).filter((v) => v !== null && !Number.isNaN(v));
if (fovs.length >= 3) {
  const fovSpread = Math.max(...fovs) - Math.min(...fovs);
  if (fovSpread < 12) {
    warn(`Tight lens variety across film (FOV spread=${fovSpread.toFixed(1)}° < 12°). Mix wide establishing & tight CUs.`);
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
    warn(`Consecutive shots ${a.id}, ${b.id}, ${c.id} share nearly identical framing (<14 deg, <1.1m move). Vary angle!`);
  }
}

const cInfs = [...txt.matchAll(/cInf:\s*([\d.]+)/g)].map((m) => Number(m[1]));
if (cInfs.length && Math.max(...cInfs) < 1.2) {
  warn(`Max DOF cInf is ${Math.max(...cInfs)} (<1.2) -> depth of field blur will be imperceptible.`);
}

// ---- v3.3.1 ep07 call-site hard gates (L023-L027) ----
// These scan the computed camera code in story.ts (cameraFor), NOT the
// declared breakdown.ts cameras: the declared cameras are hand-kept static
// approximations, while the render uses the computed ones — the shot-12
// phantom drift lived ONLY in the computed code, so declared-data checks
// (qa_breakdown [SPEAKER_FRAMING]) could never see it.

// Split cameraFor into `case N:` blocks for per-shot call-site analysis.
const caseBlocks = [...txt.matchAll(/case\s+(\d+):([\s\S]*?)(?=case\s+\d+:|default:|}$)/g)].map((m) => ({
  id: Number(m[1]),
  body: m[2],
}));

// G1 [L023] follow-track phantom: followTrackShot MUST track a genuinely
// moving actor. A `+ k*u` drift applied to a fixed *_BASE (stationary actor)
// moves the look point off the actor over the shot — the actor slides out of
// frame by u=1 while single-frame stills (sampled mid-shot) still pass.
// ep07 shot 12: ax = BASE + 0.6u / az = BASE - 0.4u, lead slid out f975-1053.
for (const cb of caseBlocks) {
  if (!cb.body.includes("followTrackShot")) continue;
  const drift =
    /_BASE\[\d\]\s*[+-]\s*[\d.]+\s*\*\s*(u|progress)\b/.test(cb.body) ||
    /actorPos:\s*\[[^\]]*\*\s*(u|progress)\b/.test(cb.body);
  if (drift) {
    fail(`Shot ${cb.id}: followTrackShot tracks a PHANTOM — actorPos drifts with progress (u) on a fixed *_BASE, but the actor never moves from that base. The look point ends off the actor and the speaker slides out of frame by end of shot (ep07 shot 12: +0.6m). Track the actor's TRUE position; get shot life from swayAmp/handheld + squash + pose cycling instead. [L023]`);
  }
  // G6 [L023] lookOffset shove: a large lateral lookOffset moves the look
  // point onto a NON-speaking character (ep07 shot 12: +0.65 put the look on
  // warga2 while the speaking lead sat out of frame left).
  const lo = cb.body.match(/lookOffset:\s*\[\s*(-?[\d.]+)/);
  if (lo && Math.abs(Number(lo[1])) > 0.3) {
    warn(`Shot ${cb.id}: followTrackShot lookOffset x=${lo[1]} (|x| > 0.3) — verify the look point still lands on the SPEAKING character, not a bystander. [L023]`);
  }
}

// Helper: extract a flat helper-call opts block `name({ ... })` (no nested {}).
const callBlock = (name) => {
  const re = new RegExp(`${name}\\(\\{([\\s\\S]*?)\\}\\)`, "g");
  return [...txt.matchAll(re)].map((m) => m[1]);
};
const numOpt = (body, key, fallback) => {
  const m = body.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
  return m ? Number(m[1]) : fallback;
};

// G2 [L024] macro subject coverage: macroInsertShot with a too-close offset
// or too-tight fov renders the subject as an unreadable slab/blob (ep07:
// speaker 2.2m/fov34 = black slabs; goat 2.1m/fov34 = torso blob; fixed at
// 2.6-2.9m/fov40; other episodes use 2.76m/fov48). Defaults in camera.ts
// (offset |.|~1.55m, fov 34) are themselves too tight — always override.
for (const body of callBlock("macroInsertShot")) {
  const off = body.match(/offset:\s*\[([^\]]+)\]/);
  const offLen = off ? Math.hypot(...off[1].split(",").slice(0, 3).map((x) => Number(x.trim()))) : 1.55;
  const fov = numOpt(body, "fov", 34);
  if (offLen < 2.5 || fov < 38) {
    warn(`macroInsertShot offset |.|=${offLen.toFixed(2)}m fov=${fov} — close/tight macro. Readability depends on SUBJECT SIZE, not distance alone (the 95/100 champion uses ~1m macros on phone screens). Verify in stills that the identifying feature fills 40-80% of frame height and is recognizable (not a slab/blob); aim at the feature (animal HEAD, whole cabinet + context), never the body center. [L024]`);
  }
}

// G3 [L025] crash-zoom end state: the failing combination is a tight end
// fov AND a big pull (ep07 shot 6: toFov 30 + pull 0.28 cropped the face at
// both edges; fixed at 36 + 0.2). Either value alone passed in other
// episodes (toFov 30/31, pull 0.28 seen separately), so only the combo fails.
for (const body of callBlock("crashZoomShot")) {
  const toFov = numOpt(body, "toFov", 46);
  const pull = numOpt(body, "pullFraction", 0);
  if (toFov < 34 && pull > 0.22) {
    warn(`crashZoomShot toFov=${toFov} + pullFraction=${pull} — tight end zoom + big pull. ep07 shot 6 cropped the face at both edges at this combo (fixed at 36 + 0.2); verify the face stays fully in frame at u=1 in stills. [L025]`);
  } else if (toFov < 34 || pull > 0.25) {
    warn(`crashZoomShot toFov=${toFov} pullFraction=${pull} — tight end zoom; verify the face stays fully in frame at u=1 in stills. [L025]`);
  }
}

// G4 [L026] over-the-shoulder foreground: a close foreground head fills the
// frame as a giant blurred blob (ep07 shot 8: distBack 1.6 AND 3.2 both
// failed when crowd dancers stood between camera and subject; fixed at
// distBack 4.8 + height 2.5, shooting OVER the crowd). Other episodes pass
// at 1.05-1.35 with a lone anchor, so this stays a warning: verify the
// foreground in stills, and with a crowd in the corridor use distBack >= 4.0
// and height >= 2.2.
for (const body of callBlock("overShoulderShot")) {
  const distBack = numOpt(body, "distBack", 1.15);
  const height = numOpt(body, "height", 1.48);
  if (distBack < 2.5) {
    warn(`overShoulderShot distBack=${distBack}m height=${height}m — foreground head may fill the frame as a giant blurred blob. Verify the foreground in stills; if a crowd stands between camera and subject, use distBack >= 4.0 and height >= 2.2 (shoot over the crowd). [L026]`);
  }
}

// G5 [L027] speaker close-up headwear: a too-close MCU crops the face and
// cuts the hat (ep07 shot 18: dist 2.2 cropped the face; fixed at 2.5.
// Another episode passes at 2.35 with different fov/push, so this is a
// warning, not a fail: keep head + hat fully in frame at u=0 and u=1).
for (const body of callBlock("speakerCloseShot")) {
  const dist = numOpt(body, "dist", 2.2);
  if (dist < 2.4) {
    warn(`speakerCloseShot dist=${dist}m — verify head + hat stay fully inside the frame at u=0 AND u=1 (ep07: dist 2.2 cropped the face and cut Pak RT's hat). [L027]`);
  }
}

// ---- v3.3.1 ep07 call-site gates (L037): god-ray defects ----
// The ep07 light-ray defect was NOT in createSunShafts /
// createVolumetricLightCone (neither is used by that episode) but in
// rig.sunRays (worldHelpers.ts createSkyRig): 10 crossed additive planes
// re-centered on the camera look target every frame, frozen in time, with
// no source anchoring. In the final video they read as giant diagonal
// smears with a visible straight edge washing over the utility pole and
// the GANG MELATI sign (shot 2, t≈4.3-6.1s), sliding through the tent
// during crane/parallax moves, and popping back on in shot 11 (golden,
// t=27.7-31.4s) in the middle of the night sequence after the sun set.

// Parse the SHOTS table light sequence (`{ id: N, ..., light: "golden" }`).
const shotLights = [...txt.matchAll(/\{\s*id:\s*(\d+)[^}]*?light:\s*"(\w+)"/g)].map((m) => ({
  id: Number(m[1]),
  light: m[2],
}));

// G7 [L037] sun-continuity pop: a golden/day shot SANDWICHED between night
// shots means the sun — and its god-rays — come back for one shot after
// already setting, then vanish again. ep07 shot 11 (golden, t=27.7-31.4s)
// sits between night shots 7-10 and 12-20: the golden haze + rays snap on
// for one shot, then off again. Warning, not fail: a dawn sequence
// (night→golden, sun stays up) or a golden finale is legitimate — only
// the sandwiched pop is flagged — and even that can be an intentional
// flashback; verify in stills that the pop is intentional.
{
  const isNight = (l) => l === "night";
  const isSunlit = (l) => l === "golden" || l === "day";
  for (let i = 0; i < shotLights.length; i++) {
    const s = shotLights[i];
    if (!isSunlit(s.light)) continue;
    const nightBefore = shotLights.slice(0, i).some((x) => isNight(x.light));
    const nightAfter = shotLights.slice(i + 1).some((x) => isNight(x.light));
    if (nightBefore && nightAfter) {
      warn(`Shot ${s.id}: light "${s.light}" is sandwiched between night shots — the sun already set, so golden god-rays will pop on for one shot mid-night-sequence, then off again (ep07 shot 11: golden at t=27.7-31.4s between night shots). Keep the shot night, or make the dusk→night transition monotonic. [L037]`);
    }
  }
}

// G8 [L037] camera-anchored god-rays on a moving camera: with the default
// godRaysAnchor ("camera") the beam field follows the look target, so on
// parallax/crane/orbit/crash-zoom/follow-track golden shots the beams slide
// through rooftops and tent instead of staying fixed to the sky (ep07
// shots 1-3). Pass godRaysAnchor: "world" in the world.ts lighting opts,
// or verify the beams at u=0 AND u=1 in stills.
{
  const worldPath = path.join(path.dirname(path.resolve(arg)), "world.ts");
  if (fs.existsSync(worldPath) && shotLights.length > 0) {
    const wTxt = fs.readFileSync(worldPath, "utf8");
    const usesGodRays = wTxt.includes("godRaysOpacity") && !/disableGodRays:\s*true/.test(wTxt);
    const hasWorldAnchor = /godRaysAnchor:\s*"world"/.test(wTxt);
    if (usesGodRays && !hasWorldAnchor) {
      const movingRe = /(parallaxRevealShot|craneSweepShot|orbitArcShot|crashZoomShot|followTrackShot)/;
      const lightById = new Map(shotLights.map((s) => [s.id, s.light]));
      const sliding = caseBlocks
        .filter((cb) => movingRe.test(cb.body))
        .map((cb) => cb.id)
        .filter((id) => lightById.get(id) === "golden" || lightById.get(id) === "day");
      if (sliding.length > 0) {
        warn(`God-rays use the default camera anchor on moving-camera golden shots [${sliding.join(", ")}] — the beam field follows the camera look target and slides through rooftops/tent during the move (ep07 shots 1-3). Pass godRaysAnchor: "world" (+ godRaysShimmer/godRaysTime for a living beam) in world.ts, or verify the beams at u=0 AND u=1 in stills. [L037]`);
      }
    }
  }
}

// G9 [L041] macro aimed at an actor: a macroInsertShot whose target sits
// on a hero actor's base (XZ < 0.5 m) frames the actor's 2D card, not the
// prop — the card is ~200u tall and a 2D-welded phone is ~26u, so the macro
// fills with the actor's face/torso and the prop is never seen (gosip S9
// R1: target = Pak Udin's chest, result = extreme close-up of his face, no
// phone). Macros MUST target a standalone 3D prop (phone dock, speaker
// stack, animal, instrument) with its own world position. Hard FAIL: the
// defect is structural, not a framing nuance — no distance/fov tweak can
// rescue a macro aimed at a card.
{
  const bPath = path.join(path.dirname(path.resolve(arg)), "breakdown.ts");
  const constMap = new Map();
  for (const f of [path.resolve(arg), bPath]) {
    if (!fs.existsSync(f)) continue;
    const fTxt = fs.readFileSync(f, "utf8");
    for (const m of fTxt.matchAll(/export const\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=]+)?=\s*\[\s*([^;\]]+)\]/g)) {
      const parts = m[2].split(",").slice(0, 3).map((x) => Number(x.trim()));
      if (parts.length === 3 && parts.every((v) => !Number.isNaN(v))) constMap.set(m[1], parts);
    }
  }
  const heroBases = [];
  if (fs.existsSync(bPath)) {
    const bTxt = fs.readFileSync(bPath, "utf8");
    for (const m of bTxt.matchAll(/export const\s+([A-Za-z_][A-Za-z0-9_]*_BASE)\s*(?::[^=]+)?=\s*\[\s*([^;\]]+)\]/g)) {
      const parts = m[2].split(",").slice(0, 3).map((x) => Number(x.trim()));
      if (parts.length === 3 && parts.every((v) => !Number.isNaN(v))) heroBases.push({ name: m[1], pos: parts });
    }
  }
  // Balanced-bracket scan: the target array may hold `NAME[0]` items, so a
  // plain `[^\]]+` match would stop at the first inner `]`.
  const balancedArray = (src, fromIdx) => {
    const open = src.indexOf("[", fromIdx);
    if (open < 0) return null;
    let depth = 0;
    for (let i = open; i < src.length; i++) {
      if (src[i] === "[") depth++;
      else if (src[i] === "]") {
        depth--;
        if (depth === 0) return src.slice(open + 1, i);
      }
    }
    return null;
  };
  const resolveVec = (inner) => {
    const items = [];
    let depth = 0;
    let cur = "";
    for (const ch of inner) {
      if (ch === "[") depth++;
      if (ch === "]") depth--;
      if (ch === "," && depth === 0) {
        items.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    if (cur.trim()) items.push(cur.trim());
    const vec = items.slice(0, 3).map((it) => {
      const idxM = it.match(/^([A-Za-z_][A-Za-z0-9_]*)\[(\d)\]$/);
      if (idxM && constMap.has(idxM[1])) return constMap.get(idxM[1])[Number(idxM[2])];
      const v = Number(it);
      return Number.isNaN(v) ? null : v;
    });
    return vec.some((v) => v === null) ? null : vec;
  };
  for (const cb of caseBlocks) {
    if (!cb.body.includes("macroInsertShot")) continue;
    const tIdx = cb.body.indexOf("target:");
    if (tIdx < 0) continue;
    const inner = balancedArray(cb.body, tIdx);
    const target = inner ? resolveVec(inner) : null;
    if (!target) continue;
    for (const hb of heroBases) {
      const d = Math.hypot(target[0] - hb.pos[0], target[2] - hb.pos[2]);
      if (d < 0.5) {
        fail(
          `Shot ${cb.id}: macroInsertShot targets [${target.map((v) => v.toFixed(2)).join(", ")}] — ${d.toFixed(2)}m (XZ) from hero base ${hb.name} [${hb.pos.join(", ")}]. A macro aimed at an actor frames the 2D character card, not the prop (gosip S9: extreme close-up of the face, no phone). Target a standalone 3D prop with its own world position instead (phone dock, speaker stack, animal). [L041]`,
        );
      }
    }
  }
}

// G10 [L121] [DOF_SCENE_CUT_BLUR]: when a shot switches `scene` (e.g.
// cutaway <-> outdoor street), DOF_STOPS MUST place a fresh focus stop right
// at the incoming cut `[shot.a - 5 .. shot.a + 18]`. Otherwise the lens stays
// focused at the previous scene's depth for 2-3 seconds, blurring the cut!
{
  const shotsDecl = txt.search(/SHOTS[^=]*=/);
  const dofDecl = txt.search(/DOF_STOPS[^=]*=/);
  if (shotsDecl !== -1 && dofDecl !== -1) {
    const dofSlice = txt.slice(dofDecl);
    const dofFrames = [...dofSlice.matchAll(/\{\s*f:\s*(\d+)/g)].map((m) => Number(m[1]));
    const shotsSlice = txt.slice(shotsDecl, dofDecl > shotsDecl ? dofDecl : txt.length);
    const sceneShots = [...shotsSlice.matchAll(/\{\s*id:\s*(\d+)[^}]*?a:\s*(\d+)[^}]*?scene:\s*["']([^"']+)["']/g)].map((m) => ({
      id: Number(m[1]),
      a: Number(m[2]),
      scene: m[3],
    }));
    if (dofFrames.length >= 2 && sceneShots.length >= 2) {
      sceneShots.sort((x, y) => x.id - y.id);
      for (let i = 1; i < sceneShots.length; i++) {
        const prev = sceneShots[i - 1];
        const cur = sceneShots[i];
        if (prev.scene === cur.scene) continue;
        const hasStop = dofFrames.some((f) => f >= cur.a - 5 && f <= cur.a + 18);
        if (!hasStop) {
          const nearest = dofFrames.reduce((best, f) => (Math.abs(f - cur.a) < Math.abs(best - cur.a) ? f : best), dofFrames[0]);
          fail(
            `[DOF_SCENE_CUT_BLUR] Shot ${cur.id} (f=${cur.a}) switches scene ('${prev.scene}' -> '${cur.scene}') with NO DofStop within [${cur.a - 5}..${cur.a + 18}] (nearest stop f=${nearest}). Add a DofStop at f=${cur.a} in DOF_STOPS aiming at the new scene's hero subject! [L121]`,
          );
        }
      }
    }
  }
}

console.log(`[CAMERA QA DONE] warnings=${warnings} failures=${failures}`);
if (failures > 0) {
  console.error(`[CAMERA QA FAIL] ${failures} hard gate(s) failed — fix story.ts before cloud render.`);
  process.exit(1);
}
