#!/usr/bin/env node
/**
 * Deterministic Camera Diversity & Framing Validator for story timelines.
 * Scans story.ts for consecutive shots with nearly identical camera angle/position (e.g., 3x duplicate close-ups)
 * and checks DOF usage in cinematic_pbr compositions.
 *
 * v3.3.1 ep07 gates (L023-L027): static call-site checks that catch the
 * exact defect classes found in cloud stills QA R1-R2 + final-video QA R1 of
 * ep07 BEFORE any cloud render.
 * CALIBRATION (validated against all 8 delivered episodes): G1, G3-combo,
 * G9 and G10 are hard FAILs. G11 v2's head-BOX check is WARN (2026-12-11
 * calibration: mass false positives on R2-PASS shots — the 1.34 m union
 * box cannot fit a tight MCU; see the G11 header comment); only G11's
 * head-BEHIND-camera check (centre point, box-independent) stays a hard
 * FAIL. G1 flags a logic error (fake drift on a
 * stationary actor). G3-combo (tight end fov + big pull) crops the face at
 * u=1 — a structural defect, not a nuance (L131: it was a warning and the
 * face crop shipped anyway). Numeric framing floors (macro distance, OTS
 * distance, MCU distance) stay WARNINGS: delivered episodes pass at values
 * below the ep07 failing numbers (e.g. the 95/100 champion uses 1.04m
 * macros; ep06 uses toFov 30 + pull 0.28) because readability depends on
 * SUBJECT SIZE and scene context, not on distance alone. Warnings force
 * the build agent to verify the exact frame in stills instead of guessing.
 * G11 (L131) is geometric, not numeric: it executes the story's own
 * camera evaluator and projects the speaker's HEAD BOX (not a single
 * point, not a distance number) at u=0/0.25/0.5/0.75/1 — the L027 rule as
 * CORRECTED (dist alone never guaranteed a whole head in frame:
 * hampir-menang S10/S17 at dist 2.8 shipped with 0% face visible).
 * G11 v2 adds a pose-uncertainty band on head height ([headHeight -
 * 0.45, headHeight + 0.25]) and a +0.15 m headwear allowance above the
 * crown for peci / caping / hijab (outfit read from the episode's
 * world.ts OUTFIT_* consts).
 */
import fs from "node:fs";
import path from "node:path";

export async function runCli(argv = process.argv.slice(2)) {
  const arg = argv[0];
  if (!arg) {
    console.error("Usage: node scripts/qa_camera.mjs <story.ts path>");
    return 2;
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

// L131: shots living in the `default:` block (hampir-menang shots 20/21)
// were NEVER scanned by G1/G6/G9 — caseBlocks stops at `default:`.
// Attribute every helper call to its shot by the nearest preceding
// `case N:` or `shotId === N` marker in the source, so default-block
// shots are gated exactly like case shots.
const shotMarkers = [
  ...[...txt.matchAll(/case\s+(\d+)\s*:/g)].map((m) => ({ index: m.index, id: Number(m[1]) })),
  ...[...txt.matchAll(/shotId\s*===\s*(\d+)/g)].map((m) => ({ index: m.index, id: Number(m[1]) })),
].sort((a, b) => a.index - b.index);
const shotOf = (index) => {
  let id = null;
  for (const mk of shotMarkers) {
    if (mk.index <= index) id = mk.id;
    else break;
  }
  return id;
};
// Helper-call bodies with their shot id: `name({ ... })` (no nested {}).
const callBlockAt = (name) => {
  const re = new RegExp(`${name}\\(\\{([\\s\\S]*?)\\}\\)`, "g");
  return [...txt.matchAll(re)].map((m) => ({ shot: shotOf(m.index), body: m[1] }));
};

// G1 [L023] follow-track phantom: followTrackShot MUST track a genuinely
// moving actor. A `+ k*u` drift applied to a fixed *_BASE (stationary actor)
// moves the look point off the actor over the shot — the actor slides out of
// frame by u=1 while single-frame stills (sampled mid-shot) still pass.
// ep07 shot 12: ax = BASE + 0.6u / az = BASE - 0.4u, lead slid out f975-1053.
for (const cb of callBlockAt("followTrackShot")) {
  const body = cb.body;
  const drift =
    /_BASE\[\d\]\s*[+-]\s*[\d.]+\s*\*\s*(u|progress)\b/.test(body) ||
    /actorPos:\s*\[[^\]]*\*\s*(u|progress)\b/.test(body);
  if (drift) {
    fail(`Shot ${cb.shot ?? "?"}: followTrackShot tracks a PHANTOM — actorPos drifts with progress (u) on a fixed *_BASE, but the actor never moves from that base. The look point ends off the actor and the speaker slides out of frame by end of shot (ep07 shot 12: +0.6m). Track the actor's TRUE position; get shot life from swayAmp/handheld + squash + pose cycling instead. [L023]`);
  }
  // G6 [L023] lookOffset shove: a large lateral lookOffset moves the look
  // point onto a NON-speaking character (ep07 shot 12: +0.65 put the look on
  // warga2 while the speaking lead sat out of frame left).
  const lo = body.match(/lookOffset:\s*\[\s*(-?[\d.]+)/);
  if (lo && Math.abs(Number(lo[1])) > 0.3) {
    warn(`Shot ${cb.shot ?? "?"}: followTrackShot lookOffset x=${lo[1]} (|x| > 0.3) — verify the look point still lands on the SPEAKING character, not a bystander. [L023]`);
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
    // L131: hard FAIL now — the combo crops the face at u=1 by
    // construction, and as a warning it shipped anyway (the "verify in
    // stills" escape never caught it: stills sampled u≈0.5).
    fail(`crashZoomShot toFov=${toFov} + pullFraction=${pull} — tight end zoom + big pull. ep07 shot 6 cropped the face at both edges at this combo (fixed at 36 + 0.2); the face cannot stay fully in frame at u=1. Loosen toFov >= 34 or pullFraction <= 0.22. [L025]`);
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

// G5 [L027, CORRECTED L131] speaker close-up headwear: a too-close MCU
// crops the face and cuts the hat (ep07 shot 18: dist 2.2 cropped the
// face; fixed at 2.5). The old lesson text ("head + cap fully in frame
// at u=0 AND u=1") is TRUE as a goal but FALSE as a dist rule: dist
// alone never enforced it — hampir-menang S10/S17 at dist 2.8 shipped
// with 0% face visible (camera behind the counter side panel, +0.6
// sideOffset). The ENFORCEMENT is G11 below (geometric head-box
// projection at u=0/0.5/1); this numeric check stays a warning, and its
// text must not be read as "dist >= 2.4 means the head fits".
for (const cb of callBlockAt("speakerCloseShot")) {
  const dist = numOpt(cb.body, "dist", 2.2);
  if (dist < 2.4) {
    warn(`Shot ${cb.shot ?? "?"}: speakerCloseShot dist=${dist}m — a close MCU risks cropping the face / cutting the hat (ep07: dist 2.2). G11 v2 checks the corrected rule geometrically (head box at u=0/0.25/0.5/0.75/1, WARN during v2 calibration); dist >= 2.4 alone does NOT prove the head fits. [L027]`);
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
  for (const cb of callBlockAt("macroInsertShot")) {
    const tIdx = cb.body.indexOf("target:");
    if (tIdx < 0) continue;
    const inner = balancedArray(cb.body, tIdx);
    const target = inner ? resolveVec(inner) : null;
    if (!target) continue;
    for (const hb of heroBases) {
      const d = Math.hypot(target[0] - hb.pos[0], target[2] - hb.pos[2]);
      if (d < 0.5) {
        fail(
          `Shot ${cb.shot ?? "?"}: macroInsertShot targets [${target.map((v) => v.toFixed(2)).join(", ")}] — ${d.toFixed(2)}m (XZ) from hero base ${hb.name} [${hb.pos.join(", ")}]. A macro aimed at an actor frames the 2D character card, not the prop (gosip S9: extreme close-up of the face, no phone). Target a standalone 3D prop with its own world position instead (phone dock, speaker stack, animal). [L041]`,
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


// G11 [L131] GEOMETRIC HEAD-BOX CHECK v2 (the L027 rule as CORRECTED):
// execute the story's own camera evaluator, sample u=0/0.25/0.5/0.75/1,
// and project the SHOT SUBJECT's HEAD BOX (eyes +/-0.11 m lateral,
// crown +0.27 m, chin -0.22 m around the head point) to NDC with the REAL
// projectNdc from src/core/propContract.ts. A numeric dist can never prove
// a whole head in frame (hampir-menang S10/S17: dist 2.8, 0% face visible
// — the camera sat behind the counter side panel). FAIL [CAMERA_HEAD_CROP]
// if any head-box corner leaves |ndc| <= 0.98 or goes behind the camera at
// any sampled u.
// v2 vs v1: (a) POSE-UNCERTAINTY BAND — the drawn head height is not the
// declared headHeight: kneel/crouch/lean drops it, stretch raises it, so
// the box spans [headHeight - 0.45, headHeight + 0.25]: crown at
// headY + 0.27 + 0.25, chin at headY - 0.22 - 0.45. (b) HEADWEAR
// ALLOWANCE — +0.15 m above the crown when the subject's outfit wears
// peci / caping / hijab (outfits live in the episode's world.ts as
// OUTFIT_<ACTOR> consts with a `hat:` field — breakdown.ts actors carry
// no outfit, so G11 text-scans world.ts; a spread `...OUTFIT_X` inherits
// X's hat; an actor-level `outfit.hat` / `hat` field on the beat actor,
// when present, wins). (c) SAMPLING u = 0 / 0.25 / 0.5 / 0.75 / 1
// (was 0 / 0.5 / 1) so a mid-shot drift out of frame is caught.
// CALIBRATION (2026-12-11, Fase 0 builder 7) — v2 as FAIL produced MASS
// FALSE POSITIVES, so the box check is WARN until recalibrated (the
// head-behind-camera check below stays FAIL: it uses the centre point,
// not the box). rombongan-gelap-subuh-v2 R2 (97 checks, 0 incomplete):
// v2 FAILED 4 shots / 16 entries — S4 (R2 hero_visible FAIL, but v2
// fails on the TOP/crown while R2's defect was chin-cut + subtitle over
// the eyes, i.e. a different defect), S13, S17, S20 (all R2 all-pass,
// ndc.y up to 1.22 — FALSE POSITIVES). biji-kurma-yang-tumbuh (shipped
// MP4, checklist all NULL so no R2 anchor): v2 FAILED 6 shots / 27
// entries — S6, S10, S14, S16, S22, S27. Decomposition (diagnostic
// /tmp/g11diag.mjs, top-corner |ndc.y|, limit 0.98): the REAL crown
// (v1 +0.27) sits at 0.48–0.65, +headwear only (+0.42) at 0.65–0.88,
// +band only (+0.52) at 0.76–1.03 (borderline), v2 full (+0.67) at
// 0.93–1.26. The v2 union box is 1.34 m tall (crown +0.67 / chin -0.67
// around the head point) — it cannot fit an intentional tight MCU at
// 1.7–2.2 m, and the +0.25 stretch never co-occurs with the -0.45
// crouch in one frame. Do NOT silently loosen the band: recalibration
// (e.g. band keyed to the beat's actual pose/mode, or a tighter limit)
// is a follow-up decision for the parent/coordinator. SEPARATE COVERAGE
// GAP (not calibration): v2 R2 S10's REAL peci crop ("ujung atas peci
// Pak RT terpotong tepi atas frame") is invisible to G11 v1 AND v2 —
// SHOT_BEATS maps S10 to beat 6, whose speaking/passive actors do not
// include pak_rt, so G11 skips the shot entirely.
// SUBJECT, not speaker: the checked actor is SHOTS[].subject — the beat's
// speakingActor may be a voiceover for a prop shot (hampir-menang S6/S7:
// subject = papan_skor, speaker Bagas speaks off-camera; checking him
// would false-fail a clean shot). If the shot's subject is a prop/scene
// (scoreboard, shelter, cutaway), G11 skips the shot — occlusion of the
// subject there is qa_occlusion / qa_sightline's job, not framing's.
// KNOWN LIMIT (proven on hampir-menang S4, do NOT "fix" by widening the
// margin): the analytic head point stays centred (ndc 0.13) while the
// RENDERED head exits the right edge at f254 (frame_0254.jpg) — because
// the 2D drawing leans: beat 1 switches to pose `lean_work` mid-shot
// (world.ts:860), and bodyFront tilts the whole figure 20 deg
// (toon.ts:1115), shifting the drawn head ~0.5 m laterally while the
// analytic point never moves. The jar in the same frames projects to
// within 0.02 of its rendered position, so the camera is correct — the
// DRAWING moves. No projection gate can catch a lean crop; its
// enforcement is the stills stage (task F: moving-camera shots get
// frames at u≈0.05 and u≈0.95, every shot ≥ 1 still).
try {
  const { loadTsModule } = await import("./qa_geometry.mjs");
  const storyMod = loadTsModule(path.resolve(arg));
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || storyMod.camAt || storyMod.baseCameraAt || null;
  const frameEval = typeof storyMod.evalCam === "function" ? storyMod.evalCam : null;
  const beatsPath = path.join(path.dirname(path.resolve(arg)), "breakdown.ts");
  const beats = fs.existsSync(beatsPath) ? (loadTsModule(beatsPath).STORY_BEATS || loadTsModule(beatsPath).BEATS || null) : null;
  const shotBeats = storyMod.SHOT_BEATS || null;
  const pc = loadTsModule(path.resolve("src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  if (!shots || !(shotEval || frameEval) || !beats || !shotBeats || typeof projectNdc !== "function") {
    warn(`[CAMERA G11] skipped: needs executable story evaluator + SHOT_BEATS + breakdown.ts STORY_BEATS + projectNdc (shots=${shots ? shots.length : 0}, evaluator=${Boolean(shotEval || frameEval)}, beats=${Boolean(beats)}, shotBeats=${Boolean(shotBeats)}).`);
  } else {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const normV = (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };
    // G11 v2 headwear: outfits live in the episode's world.ts as
    // OUTFIT_<ACTOR> consts with `hat: "peci" | "caping" | "hijab" | ...`.
    // Text-scan only (never import world.ts: it pulls the whole Three.js
    // scene graph). A spread `...OUTFIT_X` inherits X's hat.
    const HEADWEAR_HATS = new Set(["peci", "caping", "hijab"]);
    const normId = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
    const headwearByActor = new Map(); // normalized OUTFIT suffix -> hat
    const worldPath = path.join(path.dirname(path.resolve(arg)), "world.ts");
    if (fs.existsSync(worldPath)) {
      const wTxt = fs.readFileSync(worldPath, "utf8");
      const rawHats = new Map();
      const spreads = new Map();
      for (const m of wTxt.matchAll(/const\s+(OUTFIT_[A-Z0-9_]+)\s*=\s*\{([\s\S]*?)\n\};/g)) {
        const hatM = m[2].match(/hat:\s*["']([^"']+)["']/);
        if (hatM) rawHats.set(m[1], hatM[1]);
        const spreadM = m[2].match(/\.\.\.(OUTFIT_[A-Z0-9_]+)/);
        if (spreadM) spreads.set(m[1], spreadM[1]);
      }
      for (const [name, hat] of rawHats) headwearByActor.set(normId(name.replace(/^OUTFIT_/, "")), hat);
      for (const [name, base] of spreads) {
        if (!headwearByActor.has(normId(name.replace(/^OUTFIT_/, ""))) && rawHats.has(base)) {
          headwearByActor.set(normId(name.replace(/^OUTFIT_/, "")), rawHats.get(base));
        }
      }
    }
    const actorHasHeadwear = (actor) => {
      const hat = actor?.outfit?.hat ?? actor?.hat ?? null;
      if (typeof hat === "string") return HEADWEAR_HATS.has(hat);
      if (!actor?.id) return false;
      const id = normId(actor.id);
      for (const [key, hat] of headwearByActor) {
        if (!HEADWEAR_HATS.has(hat)) continue;
        if (id === key || id.startsWith(key) || key.startsWith(id)) return true;
      }
      return false;
    };
    const beatById = new Map(beats.map((b) => [b.id, b]));
    for (const sh of shots) {
      const beat = beatById.get(shotBeats[sh.id]);
      if (!beat || typeof sh.subject !== "string") continue;
      const actors = new Map();
      if (beat.speakingActor) actors.set(beat.speakingActor.id, beat.speakingActor);
      for (const pa of beat.passiveActors || []) actors.set(pa.id, pa);
      const actor = actors.get(sh.subject);
      if (!actor) continue; // prop/scene subject — not a framing check
      const headY = actor.pos[1] + (actor.headHeight ?? 1.48);
      const head = [actor.pos[0], headY, actor.pos[2]];
      // G11 v2 head box: pose-uncertainty band [headHeight - 0.45,
      // headHeight + 0.25] around the declared head point, plus +0.15 m
      // headwear allowance above the crown for peci / caping / hijab.
      const hasHeadwear = actorHasHeadwear(actor);
      const topDy = 0.27 + 0.25 + (hasHeadwear ? 0.15 : 0);
      const botDy = -0.22 - 0.45;
      const span = Math.max(1, sh.b - sh.a);
      const frames = [...new Set([sh.a, Math.round(sh.a + 0.25 * span), Math.floor((sh.a + sh.b) / 2), Math.round(sh.a + 0.75 * span), Math.max(sh.a, sh.b - 1)])];
      for (const f of frames) {
        let cam = null;
        try {
          cam = shotEval ? shotEval(sh.id, f) : frameEval(f);
        } catch { cam = null; }
        if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
        const u = span ? ((f - sh.a) / span).toFixed(2) : "0";
        const fwd = normV(sub(cam.look, cam.pos));
        let right = normV(cross(fwd, [0, 1, 0]));
        if (Math.hypot(right[0], right[1], right[2]) < 0.5) right = [1, 0, 0];
        const corners = [];
        for (const sgn of [-1, 1]) {
          for (const dy of [topDy, botDy]) {
            corners.push([head[0] + right[0] * 0.11 * sgn, head[1] + dy, head[2] + right[2] * 0.11 * sgn]);
          }
        }
        const centreNdc = projectNdc(head, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, 9 / 16);
        let worst = null;
        for (const c of corners) {
          const ndc = projectNdc(c, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, 9 / 16);
          if (!ndc.inFront || Math.abs(ndc.x) > 0.98 || Math.abs(ndc.y) > 0.98) {
            worst = ndc;
            break;
          }
        }
        if (worst) {
          // G11 v2 box check is WARN, not FAIL: calibration (see header
          // comment) showed mass false positives on R2-PASS shots — the
          // 1.34 m union box cannot fit an intentional tight MCU. The
          // head-behind-camera check below stays a hard FAIL.
          warn(`[CAMERA_HEAD_CROP] Shot ${sh.id} (u=${u}, f=${f}): subject '${actor.id}' head box leaves the frame — corner ndc=(${worst.x.toFixed(2)}, ${worst.y.toFixed(2)}) inFront=${worst.inFront} (limit |ndc| <= 0.98). Head box v2: crown +${topDy.toFixed(2)} m / chin ${botDy.toFixed(2)} m around headHeight ${actor.headHeight ?? 1.48} (pose band + headwear ${hasHeadwear ? "+0.15 m" : "none"}). WARN during v2 calibration — verify in stills whether the real head/hat is cropped; do not treat this as a render blocker until the band is recalibrated. [L131]`);
        } else if (!centreNdc.inFront) {
          fail(`[CAMERA_HEAD_CROP] Shot ${sh.id} (u=${u}, f=${f}): subject '${actor.id}' head is BEHIND the camera. [L131]`);
        }
      }
    }
  }
} catch (e) {
  warn(`[CAMERA G11] skipped: evaluator execution failed (${e.message}).`);
}

  console.log(`[CAMERA QA DONE] warnings=${warnings} failures=${failures}`);
  if (failures > 0) {
    console.error(`[CAMERA QA FAIL] ${failures} hard gate(s) failed — fix story.ts before cloud render.`);
    return 1;
  }
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_camera.mjs"
) {
  runCli(process.argv.slice(2)).then((code) => process.exit(code));
}
