#!/usr/bin/env node
/* global console, process */
// scripts/qa_subtitle_face.mjs
// [SUBTITLE_COVERS_FACE] — N-1 (preflight-perfect spec §3.4).
//
// A subtitle is a DETERMINISTIC overlay: lower-third band, bottom-anchored
// (src/core/Subtitles.tsx `paddingBottom: bottomPx`, default 420) with a
// fixed font size per preset. The subject's eye line is ALSO deterministic
// — but NOT from the beat/camera `headHeight` declaration: that number is
// exactly what was wrong in R2-4 (camera + beat both assumed adult 1.48 m
// for Budi, a kid whose drawn head sits at ~1.07 m, so the camera aimed
// 0.5 m too high and the true eyes projected into the subtitle band).
// The gate therefore derives the TRUE head from the drawing code itself:
// outfit `build` (world.ts) -> BUILD table + headBlob (src/core/toon.ts)
// -> canvas head-centre -> world Y via the card plane (src/core/cast.ts
// SU / BODY geometry). The camera is the episode's OWN `cameraFor`
// evaluator, projected with repo-canonical `projectNdc`.
//
// Checks (per shot whose subject is an actor, u = 0/0.25/0.5/0.75/1):
//  - [SUBTITLE_COVERS_FACE] FAIL: an ACTIVE subtitle chunk's band overlaps
//    the subject's projected EYE band (crown -0.28 .. crown -0.10 m) in NDC y.
//  - [SUBTITLE_COVERS_FACE] FAIL: the CHIN band (chin +/-0.05 m) leaves
//    |ndc_y| > 1 (chin clipped off the bottom edge; redundant with G11 v2
//    by design — two independent gates for one class).
// A subtitle is active ONLY while a word chunk is on screen (words.json
// timing, Subtitles.tsx display window [displayStart, displayEnd): lead
// 0.04s, held through a following gap < 0.6s, 0.35s display floor, else
// end+0.14s); silent samples are NOT checked, so silent shots can never
// false-positive.
// Eye band off-frame sideways (|ndc_x| > 1) is G11's domain, not this
// gate's — no FAIL there.
//
// Subtitle-band constants are READ from code on every run (Subtitles.tsx
// presets/lineHeight/maxWidth, config/channels.json caption, episode
// composition props) — never hardcoded. If the component changes, the
// gate re-reads it.
//
// Usage: node scripts/qa_subtitle_face.mjs [story.ts] [--self-test]
//   Default story: src/series/rombongan-gelap-subuh-v2/story.ts
//   Exit 1 on any FAIL; warnings never fail the gate.
//   --self-test: unit checks + HEAD episode must PASS + pre-fix R2 tree
//   (commit e035702, extracted via `git show`) must FAIL S4 with this token.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadTsModule } from "./qa_geometry.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASPECT = 9 / 16; // vertical 1080x1920
const FRAME_H = 1920;
const US = [0, 0.25, 0.5, 0.75, 1];
const EYE_HALF_W = 0.11; // lateral half-width of the eye band (G11 convention)
const HEAD_TOP_DY = 0.27; // G11: crown sits +0.27 m above the head point
const HEAD_BOT_DY = 0.22; // G11: chin sits -0.22 m below the head point

let warnings = 0;
let failures = 0;
const warn = (m) => { warnings++; console.log(`[WARN] ${m}`); };
const fail = (m) => { failures++; console.error(`[FAIL] ${m}`); };

// ---------------------------------------------------------------- geometry
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// Project a horizontal head band (world y in [y0, y1], lateral +/-w around
// the actor's XZ) to an NDC-y range. Returns null when behind the camera.
function bandNdcY(actorPos, y0, y1, halfW, cam, projectNdc) {
  const fwd = norm(sub(cam.look, cam.pos));
  let right = norm(cross(fwd, [0, 1, 0]));
  if (Math.hypot(right[0], right[1], right[2]) < 0.5) right = [1, 0, 0];
  let mn = Infinity, mx = -Infinity, cx = 0;
  for (const s of [-1, 1]) {
    for (const y of [y0, y1]) {
      const p = [actorPos[0] + right[0] * halfW * s, y, actorPos[2] + right[2] * halfW * s];
      const n = projectNdc(p, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
      if (!n.inFront) return null;
      mn = Math.min(mn, n.y); mx = Math.max(mx, n.y); cx += n.x;
    }
  }
  return { y0: mn, y1: mx, cx: cx / 4 };
}

// ---------------------------------------------------------------- subtitles
// chunkWords, mirrored from src/core/Subtitles.tsx (P0-2 caption discipline,
// same constants, same break rules): chunks of <= maxWords / <= maxChars
// (default 3 / 16), broken on a >= 0.22 s gap or clause punctuation (incl.
// commas), with display windows: lead 0.04s, held through a following gap
// < 0.6s, 0.35s display floor (next caption delayed by the shortfall), and
// the zero-text guard (a word at/after 3.0s never leaks into 0-3s via lead).
const CAPTION_LEAD_S = 0.04;
const CAPTION_TAIL_S = 0.14;
const CAPTION_HOLD_GAP_S = 0.6;
const CAPTION_MIN_DISPLAY_S = 0.35;
function chunkWords(words, maxWords = 3, maxChars = 16) {
  const raw = [];
  let cur = [];
  const flush = () => { if (cur.length) { raw.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e }); cur = []; } };
  for (const w of words) {
    const clean = (w.word || "").trim();
    if (!clean) continue;
    if (cur.length > 0) {
      const prev = cur[cur.length - 1];
      const gap = w.s - prev.e;
      const prevEndsClause = /[.!?…,;:—]$/.test(prev.word.trim());
      const nextLen = cur.map((x) => x.word.trim()).join(" ").length + 1 + clean.length;
      if (gap >= 0.22 || prevEndsClause || cur.length >= maxWords || nextLen > maxChars) flush();
    }
    cur.push({ ...w, word: clean });
  }
  flush();
  const chunks = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    const next = raw[i + 1];
    const prevDisplayEnd = chunks.length ? chunks[chunks.length - 1].displayEnd : -Infinity;
    const leadStart = c.start >= 3 ? Math.max(c.start - CAPTION_LEAD_S, 3) : c.start - CAPTION_LEAD_S;
    const displayStart = Math.max(leadStart, prevDisplayEnd);
    let displayEnd = next && next.start - c.end < CAPTION_HOLD_GAP_S
      ? next.start - CAPTION_LEAD_S
      : c.end + CAPTION_TAIL_S;
    displayEnd = Math.max(displayEnd, displayStart + CAPTION_MIN_DISPLAY_S);
    chunks.push({ ...c, displayStart, displayEnd });
  }
  return chunks;
}

// Active chunk at time t (Subtitles.tsx: [displayStart, displayEnd)).
function activeChunk(chunks, t) {
  return chunks.find((c) => t >= c.displayStart && t < c.displayEnd) || null;
}

// Approximate rendered width of one word at `fontSize` px (Inter 800):
// mean glyph advance ~0.56 em, narrow glyphs ~0.34, wide ~0.88, space 0.30.
// Only used to count WRAPPED LINES (band height); calibrated so the old R2
// chunk "sedekah diam-diam dari" (22 chars, now split by maxChars 16)
// estimates ~585 px < 900 -> 1 line, which matched the rendered still.
// A chunk estimating within 15% of maxWidth
// rounds UP to the next line (conservative toward detection).
function estimateLines(chunk, fontSize, maxWidth, colGap) {
  const cw = (ch) => {
    if (ch === " ") return 0.3;
    if ("iljtfI.,:;!'\"|".includes(ch)) return 0.34;
    if ("mwMW@%".includes(ch)) return 0.88;
    if (ch >= "A" && ch <= "Z") return 0.68;
    if (ch >= "0" && ch <= "9") return 0.58;
    if (ch === "-" || ch === "—") return 0.36;
    return 0.56;
  };
  const wordW = (w) => [...w].reduce((s, ch) => s + cw(ch), 0) * fontSize;
  let lines = 1, cur = 0;
  for (const w of chunk.words.map((x) => x.word)) {
    const ww = wordW(w);
    if (cur > 0 && cur + colGap + ww > maxWidth * 0.85) { lines++; cur = ww; }
    else cur += (cur > 0 ? colGap : 0) + ww;
  }
  return lines;
}

// Resolve the subtitle band from the render chain, reading every constant
// from its source file: Subtitles.tsx presets/lineHeight/maxWidth/default
// bottomPx; channels.json caption (preset/bottom_px/font_size/max_*);
// episode composition <ShortComposition> props (channel, subtitleBottomPx,
// subtitleStyle). Returns the band geometry + the provenance of each value.
function resolveSubtitleBand(episodeDir, repoRoot) {
  const subSrc = fs.readFileSync(path.join(repoRoot, "src/core/Subtitles.tsx"), "utf8");
  const defaultBottomPx = Number((subSrc.match(/bottomPx\s*=\s*(\d+)/) || [])[1] ?? 420);
  const lineHeight = Number((subSrc.match(/lineHeight:\s*([\d.]+)/) || [])[1] ?? 1.18);
  const maxWidth = Number((subSrc.match(/maxWidth:\s*(\d+)/) || [])[1] ?? 900);
  const presets = {};
  for (const m of subSrc.matchAll(/(\w+):\s*\{\s*fontSize:\s*(\d+)[\s\S]*?gap:\s*"(\d+)px\s+(\d+)px"/g)) {
    presets[m[1]] = { fontSize: Number(m[2]), colGap: Number(m[4]) };
  }
  // Episode composition props (the file that renders <ShortComposition ...>).
  let epChannel = null, epBottomPx = null, epStyle = null;
  for (const f of fs.readdirSync(episodeDir).filter((x) => x.endsWith(".tsx"))) {
    const src = fs.readFileSync(path.join(episodeDir, f), "utf8");
    if (!src.includes("<ShortComposition")) continue;
    epChannel = (src.match(/channel="([^"]+)"/) || [])[1] ?? null;
    epBottomPx = src.match(/subtitleBottomPx=\{(\d+)\}/) ? Number(src.match(/subtitleBottomPx=\{(\d+)\}/)[1]) : null;
    epStyle = (src.match(/subtitleStyle="([^"]+)"/) || [])[1] ?? null;
    break;
  }
  let chanSub = null;
  const chanPath = path.join(repoRoot, "config/channels.json");
  if (epChannel && fs.existsSync(chanPath)) {
    const channels = JSON.parse(fs.readFileSync(chanPath, "utf8")).channels || [];
    chanSub = (channels.find((c) => c.id === epChannel) || {}).subtitle || null;
  }
  // Mirror ShortComposition: subtitleBottomPx ?? channel.bottom_px ?? 420;
  // fontSize = custom?.font_size ?? preset.fontSize (preset "custom" only).
  const preset = epStyle ?? chanSub?.preset ?? "bold";
  const bottomPx = epBottomPx ?? chanSub?.bottom_px ?? defaultBottomPx;
  const fontSize = (preset === "custom" ? chanSub?.font_size : null)
    ?? presets[preset]?.fontSize ?? presets.bold?.fontSize ?? 46;
  return {
    preset, channel: epChannel, bottomPx, fontSize, lineHeight, maxWidth,
    colGap: presets[preset]?.colGap ?? 26,
    maxWords: chanSub?.max_words ?? 3, maxChars: chanSub?.max_chars ?? 16,
  };
}

// NDC-y band of the subtitle block with `lines` lines:
// px-from-bottom [bottomPx, bottomPx + lines*fontSize*lineHeight].
function subtitleBandNdc(band, lines) {
  const hPx = lines * band.fontSize * band.lineHeight;
  return { y0: -1 + (2 * band.bottomPx) / FRAME_H, y1: -1 + (2 * (band.bottomPx + hPx)) / FRAME_H, hPx };
}

// ---------------------------------------------------------------- true head
// The RENDERED head height, from the drawing code (see header). Parses the
// BUILD table + sole row from toon.ts and SU / BODY plane from cast.ts at
// runtime; headBlob is executed (loadTsModule) with the hero.ts seed.
// Returns { headY, crownY, chinY } (world metres above the mesh origin) or
// null when the constants cannot be read.
function trueHeadFromBuild(build, actorId, mode, scale, originY, repoRoot) {
  try {
    const toonSrc = fs.readFileSync(path.join(repoRoot, "src/core/toon.ts"), "utf8");
    const castSrc = fs.readFileSync(path.join(repoRoot, "src/core/cast.ts"), "utf8");
    const buildM = toonSrc.match(new RegExp(`${build}:\\s*\\{\\s*a:\\s*([\\d.]+),\\s*torso:\\s*([\\d.]+),\\s*legs:\\s*([\\d.]+)`));
    const soleM = toonSrc.match(/const sole\s*=\s*(\d+)/);
    const suM = castSrc.match(/export const SU\s*=\s*([\d.]+)/);
    const bodyM = castSrc.match(/PlaneGeometry\(600\s*\*\s*SU,\s*(\d+)\s*\*\s*SU\);\s*g\.translate\(0,\s*\((\d+)\s*-\s*500\)\s*\*\s*SU/);
    if (!buildM || !soleM || !suM || !bodyM) return null;
    const Bd = { a: Number(buildM[1]), torso: Number(buildM[2]), legs: Number(buildM[3]) };
    const sole = Number(soleM[1]);
    const SU = Number(suM[1]);
    const canvasH = Number(bodyM[1]);
    const planeTop = (Number(bodyM[2]) - 500 + canvasH / 2) * SU; // (975-500)*SU + 500*SU
    const toon = loadTsModule(path.join(repoRoot, "src/core/toon.ts"));
    const seed = actorId.charCodeAt(0) * 19 + actorId.length * 7; // hero.ts seed
    const H = toon.headBlob(seed, Bd.a, 0);
    const HH = 2 * H.b;
    // bodyFront (standing): torsoBot = sole - legs*HH (+ mode drop);
    // chin = torsoBot - torso*HH; head centre hc = chin - H.b.
    let torsoBot;
    if (mode === "sit") torsoBot = sole - 0.2 * HH;
    else {
      const drop = mode === "kneel" ? 1.0 * HH : mode === "crouch" ? 0.42 * HH
        : mode === "sleep_desk" ? 0.52 * HH : mode === "ride_bike" || mode === "ride_moto" ? 0.24 * HH : 0;
      torsoBot = sole - Bd.legs * HH + drop;
    }
    const hcCanvas = torsoBot - Bd.torso * HH - H.b;
    const headY = originY + (planeTop / SU - hcCanvas) * SU * scale;
    const halfHead = H.b * SU * scale;
    return { headY, crownY: headY + halfHead, chinY: headY - halfHead };
  } catch { return null; }
}

// Outfit build + per-shot staging for an actor, parsed from world.ts.
// Returns { build, mode, scale, originY } or null when unresolvable.
function resolveActorStaging(episodeDir, actorId, shotId) {
  const worldPath = path.join(episodeDir, "world.ts");
  if (!fs.existsSync(worldPath)) return null;
  const src = fs.readFileSync(worldPath, "utf8");
  const outfits = new Map();
  const rawBodies = new Map();
  for (const m of src.matchAll(/const\s+(OUTFIT_[A-Z0-9_]+)\s*=\s*\{([\s\S]*?)\n\};/g)) {
    rawBodies.set(m[1], m[2]);
  }
  // Resolve `build:` directly, or via a spread base (`...OUTFIT_PAK_RT`).
  const resolveBuild = (name, seen = new Set()) => {
    if (outfits.has(name)) return outfits.get(name);
    if (seen.has(name) || !rawBodies.has(name)) return null;
    seen.add(name);
    const body = rawBodies.get(name);
    const direct = body.match(/build:\s*"(\w+)"/);
    if (direct) { outfits.set(name, direct[1]); return direct[1]; }
    const spread = body.match(/\.\.\.(OUTFIT_[A-Z0-9_]+)/);
    if (spread) { const b = resolveBuild(spread[1], seen); if (b) outfits.set(name, b); return b; }
    return null;
  };
  for (const name of rawBodies.keys()) resolveBuild(name);
  // Per-shot staging block first, then any mk() call for the actor.
  const shotBlock = src.match(new RegExp(`shotId\\s*===\\s*${shotId}\\b([\\s\\S]*?)(?=\\}\\s*else if \\(shotId|\\}\\s*else\\s*\\{|$)`));
  const searchSrc = shotBlock ? shotBlock[1] : src;
  const mkRe = new RegExp(`mk\\("${actorId}",\\s*[^,]+,\\s*[^,]+,\\s*([A-Z][A-Z0-9_]*)\\s*,\\s*\\{([\\s\\S]*?)\\}\\s*\\)`, "g");
  let m = [...searchSrc.matchAll(mkRe)][0] || [...src.matchAll(mkRe)][0];
  if (!m) return null;
  const build = outfits.get(m[1]);
  if (!build) return null;
  const opts = m[2];
  return {
    build,
    mode: (opts.match(/mode:\s*"(\w+)"/) || [])[1] ?? "stand",
    scale: opts.match(/scale:\s*([\d.]+)/) ? Number(opts.match(/scale:\s*([\d.]+)/)[1]) : 1,
    originY: opts.match(/(?<![A-Za-z])y:\s*([\d.]+)/) ? Number(opts.match(/(?<![A-Za-z])y:\s*([\d.]+)/)[1]) : 0,
  };
}

// Repo root for a story path: walk up until src/core/Subtitles.tsx exists.
function repoRootFor(storyPath) {
  let dir = path.dirname(path.resolve(storyPath));
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(dir, "src/core/Subtitles.tsx"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return ROOT;
}

// ---------------------------------------------------------------- gate
function runGate(storyPath) {
  const repoRoot = repoRootFor(storyPath);
  const episodeDir = path.dirname(path.resolve(storyPath));
  const storyMod = loadTsModule(path.resolve(storyPath));
  const beatsPath = path.join(episodeDir, "breakdown.ts");
  const beatsMod = fs.existsSync(beatsPath) ? loadTsModule(beatsPath) : {};
  const pc = loadTsModule(path.join(repoRoot, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || null;
  const shotBeats = storyMod.SHOT_BEATS || null;
  const beats = beatsMod.STORY_BEATS || beatsMod.BEATS || null;
  if (!shots || !shotEval || !shotBeats || !beats || typeof projectNdc !== "function") {
    warn(`[SUBTITLE] skipped: needs executable story evaluator + SHOT_BEATS + STORY_BEATS + projectNdc (shots=${shots ? shots.length : 0}, evaluator=${Boolean(shotEval)}, beats=${Boolean(beats)}).`);
    return { warnings, failures, findings: [], skipped: true };
  }
  // Words: voice/words.json is the source of truth; story WORDS is the copy.
  let words = null;
  const wordsPath = path.join(episodeDir, "voice/words.json");
  if (fs.existsSync(wordsPath)) words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
  else if (Array.isArray(storyMod.WORDS)) words = storyMod.WORDS;
  if (!words || words.length === 0) {
    warn(`[SUBTITLE] skipped: no word timings (voice/words.json nor story WORDS) — subtitle activity cannot be determined.`);
    return { warnings, failures, findings: [], skipped: true };
  }
  const fps = storyMod.FPS ?? 30;
  const band = resolveSubtitleBand(episodeDir, repoRoot);
  const chunks = chunkWords(words, band.maxWords, band.maxChars);
  console.log(`[SUBTITLE] band: preset=${band.preset} channel=${band.channel} bottomPx=${band.bottomPx} fontSize=${band.fontSize} lineHeight=${band.lineHeight} maxWidth=${band.maxWidth} chunks=${chunks.length}`);
  const beatById = new Map(beats.map((b) => [b.id, b]));
  const findings = [];
  let checked = 0, silent = 0;
  for (const sh of shots) {
    const beat = beatById.get(shotBeats[sh.id]);
    if (!beat || typeof sh.subject !== "string") continue;
    const actors = new Map();
    if (beat.speakingActor) actors.set(beat.speakingActor.id, beat.speakingActor);
    for (const pa of beat.passiveActors || []) actors.set(pa.id, pa);
    let actor = actors.get(sh.subject);
    if (!actor) {
      // Camera-derived fallback: match speakerBase position to a beat actor.
      const storySrc = fs.readFileSync(path.resolve(storyPath), "utf8");
      const block = storySrc.match(new RegExp(`case ${sh.id}:([\\s\\S]*?)(?=\\n    case \\d+:|\\n    default:)`));
      const baseName = block ? (block[1].match(/speakerBase:\s*([A-Z][A-Z0-9_]*)/) || [])[1] : null;
      if (baseName) {
        const pos = storyMod[baseName] || beatsMod[baseName];
        if (Array.isArray(pos)) {
          for (const b of beats) {
            for (const a of [b.speakingActor, ...(b.passiveActors || [])]) {
              if (a && Math.hypot(a.pos[0] - pos[0], a.pos[2] - pos[2]) < 0.5) actor = a;
            }
          }
        }
      }
    }
    if (!actor) continue; // prop/scene subject — not a face check
    // TRUE head: outfit-derived from the drawing code; fall back to the
    // beat declaration (G11 convention) when staging cannot be resolved.
    let head = null, headSource = "beat";
    const staging = resolveActorStaging(episodeDir, actor.id, sh.id);
    if (staging) {
      head = trueHeadFromBuild(staging.build, actor.id, staging.mode, staging.scale, staging.originY, repoRoot);
      if (head) headSource = `draw:${staging.build}/${staging.mode}`;
    }
    if (!head) {
      const headH = actor.headHeight ?? 1.48;
      head = { headY: actor.pos[1] + headH, crownY: actor.pos[1] + headH + HEAD_TOP_DY, chinY: actor.pos[1] + headH - HEAD_BOT_DY };
      warn(`[SUBTITLE] Shot ${sh.id}: staging for '${actor.id}' unresolvable — using beat headHeight ${headH} (camera-tracked value; a wrong declaration can mask a real overlap).`);
    }
    const eyeY0 = head.crownY - 0.28, eyeY1 = head.crownY - 0.1;
    const chinY0 = head.chinY - 0.05, chinY1 = head.chinY + 0.05;
    const span = Math.max(1, sh.b - sh.a);
    for (const u of US) {
      const f = Math.round(sh.a + u * span);
      const t = f / fps;
      const chunk = activeChunk(chunks, t);
      if (!chunk) { silent++; continue; } // silent sample: not checked
      checked++;
      const lines = estimateLines(chunk, band.fontSize, band.maxWidth, band.colGap);
      const subBand = subtitleBandNdc(band, lines);
      let cam = null;
      try { cam = shotEval(sh.id, f); } catch { cam = null; }
      if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
      const eye = bandNdcY(actor.pos, eyeY0, eyeY1, EYE_HALF_W, cam, projectNdc);
      if (!eye) continue; // head behind camera — G11's domain
      if (Math.abs(eye.cx) > 1) continue; // face off-frame sideways — G11's domain
      if (eye.y0 <= subBand.y1 && eye.y1 >= subBand.y0) {
        const overlapPx = Math.round((Math.min(eye.y1, subBand.y1) - Math.max(eye.y0, subBand.y0)) / 2 * FRAME_H);
        fail(`[SUBTITLE_COVERS_FACE] Shot ${sh.id} (u=${u}, f=${f}, t=${t.toFixed(2)}s): subtitle "${chunk.words.map((w) => w.word).join(" ")}" (${lines} line${lines > 1 ? "s" : ""}, band ndc y [${subBand.y0.toFixed(3)}, ${subBand.y1.toFixed(3)}]) covers subject '${actor.id}' eye band (ndc y [${eye.y0.toFixed(3)}, ${eye.y1.toFixed(3)}], overlap ~${overlapPx} px, head via ${headSource}, crown ${head.crownY.toFixed(2)} m). Reframe the camera so the eyes clear the lower third, or retime the line.`);
        findings.push({ shot: sh.id, u, f, code: "SUBTITLE_COVERS_FACE", level: "FAIL", id: actor.id, why: "eye-band-overlap", chunk: chunk.words.map((w) => w.word).join(" "), overlapPx });
      }
      const chin = bandNdcY(actor.pos, chinY0, chinY1, EYE_HALF_W, cam, projectNdc);
      if (chin && (chin.y0 < -1 || chin.y1 < -1 || chin.y0 > 1 || chin.y1 > 1)) {
        fail(`[SUBTITLE_COVERS_FACE] Shot ${sh.id} (u=${u}, f=${f}, t=${t.toFixed(2)}s): subject '${actor.id}' chin band leaves the frame (ndc y [${chin.y0.toFixed(3)}, ${chin.y1.toFixed(3)}], chin ${head.chinY.toFixed(2)} m, head via ${headSource}). The chin is clipped off the bottom edge while a subtitle is active; reframe so the whole head clears the lower third.`);
        findings.push({ shot: sh.id, u, f, code: "SUBTITLE_COVERS_FACE", level: "FAIL", id: actor.id, why: "chin-clipped", chinNdc: [chin.y0, chin.y1] });
      }
    }
  }
  console.log(`[SUBTITLE] checked=${checked} subtitle-active samples, silent=${silent} skipped (no words), findings=${findings.length}`);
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
  // 1. Projection sanity.
  const cam = { pos: [0, 1.5, 0], look: [0, 1.5, -10], fov: 50 };
  const ahead = projectNdc([0, 1.5, -5], cam, ASPECT);
  assert(Math.abs(ahead.x) < 0.01 && Math.abs(ahead.y) < 0.01 && ahead.inFront, `dead-ahead projects to (0,0), got (${ahead.x}, ${ahead.y})`, state);
  const behind = projectNdc([0, 1.5, 5], cam, ASPECT);
  assert(behind.inFront === false, `behind-camera point must be inFront=false`, state);
  // 2. Subtitle band is READ from code, not hardcoded.
  const epDir = path.join(ROOT, "src/series/rombongan-gelap-subuh-v2");
  const band = resolveSubtitleBand(epDir, ROOT);
  assert(band.bottomPx === 420, `bottomPx must read 420 from the render chain, got ${band.bottomPx}`, state);
  assert(band.preset === "editorial" && band.fontSize === 46, `preset/fontSize must read editorial/46, got ${band.preset}/${band.fontSize}`, state);
  assert(Math.abs(band.lineHeight - 1.18) < 0.001 && band.maxWidth === 900, `lineHeight/maxWidth must read 1.18/900, got ${band.lineHeight}/${band.maxWidth}`, state);
  const oneLine = subtitleBandNdc(band, 1);
  assert(Math.abs(oneLine.y0 - (-0.5625)) < 0.001 && oneLine.y1 > oneLine.y0, `1-line band must start at ndc y -0.5625, got ${oneLine.y0}`, state);
  // 3. Chunking + activity at cerita.kampung maxChars 16 (P0-2b): the old
  // 22-char R2 chunk "sedekah diam-diam dari" now splits into "sedekah" /
  // "diam-diam dari", so f202 (t=6.73s) shows "uang jajan."; nothing is
  // active before the first word (t=1.0s). Display windows hold through
  // gaps < 0.6s (no blank between "diam-diam dari" and "uang jajan.").
  const words = JSON.parse(fs.readFileSync(path.join(epDir, "voice/words.json"), "utf8"));
  assert(band.maxChars === 16, `cerita.kampung maxChars must read 16 from channels.json, got ${band.maxChars}`, state);
  const chunks = chunkWords(words, band.maxWords, band.maxChars);
  assert(chunks.every((c) => c.words.map((w) => w.word).join(" ").length <= 16 || c.words.length === 1),
    `every chunk must fit maxChars 16 (single long word exempt)`, state);
  assert(chunks.every((c) => c.displayEnd - c.displayStart >= CAPTION_MIN_DISPLAY_S - 1e-9),
    `every chunk must display >= ${CAPTION_MIN_DISPLAY_S}s`, state);
  const active202 = activeChunk(chunks, 202 / 30);
  assert(active202 && active202.words.map((w) => w.word).join(" ") === "uang jajan.",
    `f202 must have active chunk "uang jajan.", got ${active202 ? active202.words.map((w) => w.word).join(" ") : "none"}`, state);
  const active189 = activeChunk(chunks, 189 / 30);
  assert(active189 && active189.words.map((w) => w.word).join(" ") === "diam-diam dari",
    `f189 must have active chunk "diam-diam dari", got ${active189 ? active189.words.map((w) => w.word).join(" ") : "none"}`, state);
  assert(activeChunk(chunks, 1.0) === null, `t=1.0s (before first word) must have no active chunk`, state);
  assert(estimateLines(active202, band.fontSize, band.maxWidth, band.colGap) === 1, `R2 chunk must estimate 1 line`, state);
  // 4. True head from the drawing code: Budi (kid) head centre ~1.07 m,
  // crown ~1.30 m — NOT the adult 1.48 m the R2 camera assumed.
  const head = trueHeadFromBuild("kid", "budi", "stand", 1, 0, ROOT);
  assert(head && Math.abs(head.headY - 1.07) < 0.05, `kid Budi head centre must be ~1.07 m, got ${head ? head.headY.toFixed(3) : "null"}`, state);
  assert(head && Math.abs(head.crownY - 1.30) < 0.05, `kid Budi crown must be ~1.30 m, got ${head ? head.crownY.toFixed(3) : "null"}`, state);
  const adultHead = trueHeadFromBuild("adult", "pak_rt", "stand", 1, 0, ROOT);
  assert(adultHead && Math.abs(adultHead.headY - 1.44) < 0.06, `adult head centre must be ~1.44 m, got ${adultHead ? adultHead.headY.toFixed(3) : "null"}`, state);
  // 5. HEAD episode must PASS (fix round 2 reframed S4 onto the true head).
  const before = { w: warnings, f: failures };
  const headRes = runGate(path.join(epDir, "story.ts"));
  assert(headRes.failures === 0, `HEAD tree must have zero SUBTITLE FAILs, got ${headRes.failures}: ${JSON.stringify(headRes.findings.slice(0, 2))}`, state);
  warnings = before.w; failures = before.f;
  // 6. Pre-fix R2 tree (e035702) must FAIL S4 with the right token.
  // Extracted via `git show` into a temp mirror (symlinked core/config,
  // HEAD voice/.tsx — identical for S4 purposes); skipped if git is absent.
  try {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "subtitle-face-prefix-"));
    const mirrorEp = path.join(tmp, "src/series/rombongan-gelap-subuh-v2");
    fs.mkdirSync(mirrorEp, { recursive: true });
    for (const f of ["story.ts", "breakdown.ts", "world.ts"]) {
      const content = execFileSync("git", ["show", `e035702:src/series/rombongan-gelap-subuh-v2/${f}`], { cwd: ROOT, encoding: "utf8" });
      fs.writeFileSync(path.join(mirrorEp, f), content);
    }
    fs.symlinkSync(path.join(ROOT, "src/core"), path.join(tmp, "src/core"));
    fs.symlinkSync(path.join(ROOT, "config"), path.join(tmp, "config"));
    fs.cpSync(path.join(epDir, "voice"), path.join(mirrorEp, "voice"), { recursive: true });
    for (const f of fs.readdirSync(epDir).filter((x) => x.endsWith(".tsx") || x === "FORMAT.json")) {
      fs.copyFileSync(path.join(epDir, f), path.join(mirrorEp, f));
    }
    const pre = runGate(path.join(mirrorEp, "story.ts"));
    const s4 = pre.findings.filter((x) => x.shot === 4 && x.code === "SUBTITLE_COVERS_FACE" && x.why === "eye-band-overlap");
    assert(s4.length > 0, `pre-fix tree must FAIL S4 [SUBTITLE_COVERS_FACE] (eye-band overlap), got ${JSON.stringify(pre.findings.slice(0, 3))}`, state);
    assert(s4.some((x) => x.chunk && (x.chunk.includes("sedekah") || x.chunk.includes("diam-diam"))), `pre-fix S4 FAIL must cite a chunk of the "sedekah diam-diam dari" phrase (split at maxChars 16), got ${JSON.stringify(s4.map((x) => x.chunk))}`, state);
    const s4f202 = s4.filter((x) => x.f >= 189 && x.f <= 216);
    assert(s4f202.length > 0, `pre-fix S4 FAIL must fire around f202 (u=0.25..0.75), got frames ${JSON.stringify(s4.map((x) => x.f))}`, state);
    warnings = before.w; failures = before.f;
    fs.rmSync(tmp, { recursive: true, force: true });
  } catch (e) {
    console.log(`[SELF-TEST] pre-fix fixture skipped: ${e.message}`);
  }
  console.log(`[SELF-TEST] passes=${state.passes} failures=${state.failures}`);
  return state.failures > 0 ? 1 : 0;
}

// ---------------------------------------------------------------- CLI
const args = process.argv.slice(2);
const isSelfTest = args.includes("--self-test");
if (isSelfTest) {
  process.exit(selfTest());
}
const storyArg = args.find((a) => !a.startsWith("--"));
const storyPath = storyArg
  ? path.resolve(storyArg)
  : path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
const res = runGate(storyPath);
console.log(`[SUBTITLE QA DONE] story=${path.relative(ROOT, storyPath)} warnings=${res.warnings} failures=${res.failures}`);
if (res.failures > 0) {
  console.error(`[SUBTITLE QA FAIL] ${res.failures} hard gate(s) failed — fix the camera / retime the line before cloud render.`);
  process.exit(1);
}
process.exit(0);
