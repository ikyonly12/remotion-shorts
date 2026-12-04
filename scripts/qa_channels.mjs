#!/usr/bin/env node
/**
 * Channel + Look Bible gate (headless — no rendering).
 *
 *   node scripts/qa_channels.mjs
 *
 * Verifies config/channels.json, config/looks.json and config/story_formats.json are consistent with each
 * other and with the code that consumes them:
 *   [CHANNEL_SCHEMA]      required fields, unique ids / handles / publish account_refs, HH:MM slots, #hashtags
 *   [CHANNEL_XREF]        every format / world domain / look / narrator voice a channel names really exists
 *                         (voices are parsed from scripts/tts_engine.py ELEVENLABS_VOICES)
 *   [CHANNEL_PACING]      ranges sane (lo < hi) and caption max_chars fits two lines at the channel font size
 *   [CHANNEL_DISTINCT]    the five channels must not share default look, caption design or narrator pool head
 *   [LOOK_IDENTITY]       golden_warm applied to every base profile changes NOTHING (shipped episodes unchanged)
 *   [LOOK_CURVE]          reshaped grade curves stay inside [0,1] and strictly increasing
 *   [LOOK_DISTINCT]       every non-identity look differs measurably from golden_warm AND from every other look
 *                         (hue/lightness signature of fog + sky horizon + hemi + sun + grade tint)
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const channels = J("config/channels.json").channels;
const looksCfg = J("config/looks.json").looks;
const formats = J("config/story_formats.json");
const errors = [];
const fail = (tag, msg) => errors.push(`[${tag}] ${msg}`);

// ---- voices from tts_engine.py ------------------------------------------------------------------
const tts = fs.readFileSync(path.join(ROOT, "scripts", "tts_engine.py"), "utf8");
const block = tts.slice(tts.indexOf("ELEVENLABS_VOICES = {"), tts.indexOf("ELEVENLABS_MOOD_SETTINGS"));
const voiceKeys = new Set([...block.matchAll(/^\s*"([a-z_]+)":\s*\{"id"/gm)].map((m) => m[1]));
assert(voiceKeys.size >= 10, `could not parse ELEVENLABS_VOICES (got ${voiceKeys.size})`);

const formatIds = new Set(formats.formats.map((f) => f.id));
const worldIds = new Set(Object.keys(formats.world_domains));
const lookIds = new Set(looksCfg.map((l) => l.id));

// ---- channels ------------------------------------------------------------------------------------
const seen = { id: new Set(), handle: new Set(), ref: new Set() };
const PLATFORMS = new Set(["youtube_shorts", "tiktok", "instagram_reels", "facebook_reels"]);
for (const c of channels) {
  const where = `channel ${c.id}`;
  for (const k of ["id", "display_name", "handle", "niche", "looks", "formats", "world_domains", "pacing", "voice", "subtitle", "chrome", "audio", "publish"]) {
    if (c[k] === undefined) fail("CHANNEL_SCHEMA", `${where}: missing "${k}"`);
  }
  if (seen.id.has(c.id)) fail("CHANNEL_SCHEMA", `duplicate id ${c.id}`);
  seen.id.add(c.id);
  if (!/^@[a-z0-9._]+$/.test(c.handle)) fail("CHANNEL_SCHEMA", `${where}: handle "${c.handle}" must match ^@[a-z0-9._]+$`);
  if (seen.handle.has(c.handle)) fail("CHANNEL_SCHEMA", `duplicate handle ${c.handle}`);
  seen.handle.add(c.handle);
  for (const p of c.publish?.platforms ?? []) {
    if (!PLATFORMS.has(p.platform)) fail("CHANNEL_SCHEMA", `${where}: unknown platform ${p.platform}`);
    if (!/^[A-Z0-9_]+$/.test(p.account_ref)) fail("CHANNEL_SCHEMA", `${where}: account_ref "${p.account_ref}" must be UPPER_SNAKE (it prefixes env vars)`);
    if (seen.ref.has(p.account_ref)) fail("CHANNEL_SCHEMA", `duplicate account_ref ${p.account_ref}`);
    seen.ref.add(p.account_ref);
  }
  for (const s of c.publish?.slots ?? []) if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) fail("CHANNEL_SCHEMA", `${where}: slot "${s}" is not HH:MM`);
  for (const h of c.publish?.hashtags ?? []) if (!/^#\S+$/.test(h)) fail("CHANNEL_SCHEMA", `${where}: hashtag "${h}"`);
  if (!c.publish?.title_template?.includes("{title}")) fail("CHANNEL_SCHEMA", `${where}: title_template must contain {title}`);
  if (!c.publish?.caption_template?.includes("{hashtags}")) fail("CHANNEL_SCHEMA", `${where}: caption_template must contain {hashtags}`);

  for (const f of c.formats ?? []) if (!formatIds.has(f)) fail("CHANNEL_XREF", `${where}: unknown format "${f}"`);
  for (const w of c.world_domains ?? []) if (!worldIds.has(w)) fail("CHANNEL_XREF", `${where}: unknown world domain "${w}"`);
  for (const l of c.looks?.allowed ?? []) if (!lookIds.has(l)) fail("CHANNEL_XREF", `${where}: unknown look "${l}"`);
  if (!(c.looks?.allowed ?? []).includes(c.looks?.default)) fail("CHANNEL_XREF", `${where}: default look "${c.looks?.default}" not in allowed`);
  for (const v of c.voice?.narrator_pool ?? []) if (!voiceKeys.has(v)) fail("CHANNEL_XREF", `${where}: narrator voice "${v}" not in ELEVENLABS_VOICES`);
  // every format a channel names must list at least one of the channel's world domains, or the planner has no legal pick
  for (const fid of c.formats ?? []) {
    const f = formats.formats.find((x) => x.id === fid);
    if (f && !f.world_domains.some((w) => c.world_domains.includes(w))) fail("CHANNEL_XREF", `${where}: format ${fid} shares no world domain with the channel`);
  }
  if ((c.formats ?? []).length < 5) fail("CHANNEL_XREF", `${where}: needs >= 5 formats so a 2-episode format window never exhausts them`);
  if ((c.looks?.allowed ?? []).length < 2 && c.id !== "dunia.mini") fail("CHANNEL_XREF", `${where}: needs >= 2 allowed looks`);

  for (const [k, r] of Object.entries(c.pacing ?? {})) if (!(Array.isArray(r) && r[0] < r[1] && r[0] > 0)) fail("CHANNEL_PACING", `${where}: pacing.${k} must be [lo<hi]`);
  const sub = c.subtitle ?? {};
  const pad = sub.box ? sub.box.pad_x * 2 : 88;
  const lineW = 900 - pad;
  const charW = sub.font_size * (sub.uppercase ? 0.72 : 0.58) * (1 + (sub.letter_spacing_em || 0));
  const lines = Math.ceil((sub.max_chars * charW) / lineW);
  if (lines > 2) fail("CHANNEL_PACING", `${where}: caption chunk of ${sub.max_chars} chars at ${sub.font_size}px wraps to ${lines} lines (max 2)`);
  if (sub.bottom_px < 300 || sub.bottom_px > 560) fail("CHANNEL_PACING", `${where}: caption bottom_px ${sub.bottom_px} outside the platform-safe band 300..560`);
  if (sub.preset === "custom" && sub.stroke_px === 0 && !sub.box) fail("CHANNEL_PACING", `${where}: custom caption with no stroke and no box is unreadable on busy frames`);
}

// distinctness between channels
const sig = (c) => JSON.stringify([c.looks.default, c.subtitle.font_family, c.subtitle.anim, c.chrome.frame, c.voice.narrator_pool[0]]);
const sigSeen = new Map();
for (const c of channels) {
  if (sigSeen.has(sig(c))) fail("CHANNEL_DISTINCT", `${c.id} and ${sigSeen.get(sig(c))} share look + caption font + anim + frame + narrator`);
  sigSeen.set(sig(c), c.id);
}
const defaults = channels.map((c) => c.looks.default);
if (new Set(defaults).size !== defaults.length) fail("CHANNEL_DISTINCT", `default looks are not unique per channel: ${defaults.join(", ")}`);

// ---- looks ---------------------------------------------------------------------------------------
const lookMod = loadTs(path.join(ROOT, "src/core/looks.ts"));
const profMod = loadTs(path.join(ROOT, "src/core/qualityProfile.ts"));
const { applyLook, resolveLook, hueOf, reshapeCurve, mixHex } = lookMod;
const base = profMod.PBR_PROFILES;

for (const pid of Object.keys(base)) {
  const before = JSON.stringify(base[pid]);
  const after = JSON.stringify(applyLook(base[pid], resolveLook("golden_warm")));
  if (before !== after) fail("LOOK_IDENTITY", `golden_warm changed profile ${pid}`);
  if (JSON.stringify(base[pid]) !== before) fail("LOOK_IDENTITY", `applyLook mutated PBR_PROFILES.${pid}`);
}
for (const l of looksCfg) {
  for (const pid of Object.keys(base)) {
    const p = applyLook(base[pid], resolveLook(l.id));
    const ky = p.grade.params.ky;
    for (let i = 0; i < ky.length; i++) {
      if (!(ky[i] >= 0 && ky[i] <= 1)) fail("LOOK_CURVE", `${l.id}/${pid}: ky[${i}]=${ky[i]} outside [0,1]`);
      if (i && !(ky[i] > ky[i - 1])) fail("LOOK_CURVE", `${l.id}/${pid}: ky not strictly increasing at ${i} (${ky[i - 1]} -> ${ky[i]})`);
    }
    if (!(p.post.exposure >= 0.6 && p.post.exposure <= 1.5)) fail("LOOK_CURVE", `${l.id}/${pid}: exposure ${p.post.exposure}`);
    if (!(p.grade.amount > 0 && p.grade.amount <= 1)) fail("LOOK_CURVE", `${l.id}/${pid}: grade.amount ${p.grade.amount}`);
    for (const s of p.grade.params.sat) if (!(s > 0 && s < 2)) fail("LOOK_CURVE", `${l.id}/${pid}: sat ${s}`);
  }
}
// signature: [hue(fog), hue(sky horizon), hue(hemi sky), lightness(fog), sat grade mid, contrast spread, tint(Cb,Cr shadows)]
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
const hd = (a, b) => (a < 0 || b < 0 ? 0 : Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) / 180);
const signature = (lookId) => {
  const p = applyLook(base.golden_hour, resolveLook(lookId));
  return {
    id: lookId, fog: hueOf(p.fog.color), sky: hueOf(p.sky.c[2]), hemi: hueOf(p.hemi.skyColor), sun: hueOf(p.sun.color),
    lum: (lum(p.fog.color) + lum(p.sky.c[0]) + lum(p.hemi.groundColor)) / 3,
    sat: p.grade.params.sat[1], spread: p.grade.params.ky[5] - p.grade.params.ky[1],
    tintS: p.grade.params.tintS, exposure: p.post.exposure, bloom: p.post.bloomIntensity,
  };
};
const dist = (a, b) =>
  hd(a.fog, b.fog) * 1.2 + hd(a.sky, b.sky) * 1.2 + hd(a.hemi, b.hemi) * 0.6 + hd(a.sun, b.sun) * 0.6 +
  Math.abs(a.lum - b.lum) * 2 + Math.abs(a.sat - b.sat) * 1.2 + Math.abs(a.spread - b.spread) * 2 +
  (Math.abs(a.tintS[0] - b.tintS[0]) + Math.abs(a.tintS[1] - b.tintS[1])) * 6 + Math.abs(a.exposure - b.exposure) * 1 +
  Math.abs(a.bloom - b.bloom) * 1;
const sigs = looksCfg.map((l) => signature(l.id));
const MIN_DIST = 0.35;
const matrix = [];
for (let i = 0; i < sigs.length; i++) {
  for (let j = i + 1; j < sigs.length; j++) {
    const d = dist(sigs[i], sigs[j]);
    matrix.push([sigs[i].id, sigs[j].id, d]);
    if (d < MIN_DIST) fail("LOOK_DISTINCT", `${sigs[i].id} vs ${sigs[j].id}: distance ${d.toFixed(2)} < ${MIN_DIST} — looks are not meaningfully different`);
  }
}
// palette hex sanity
for (const l of looksCfg) {
  for (const hx of [...l.palette, ...(l.fog.color ? [l.fog.color] : []), ...(l.sky.c ?? [])]) {
    if (!/^#[0-9a-f]{6}$/i.test(hx)) fail("LOOK_CURVE", `${l.id}: bad hex ${hx}`);
  }
}
// mixHex/reshapeCurve unit checks
assert.equal(mixHex("#000000", "#ffffff", 0.5), "#808080");
assert.deepEqual(reshapeCurve([0, 0.1, 0.25, 0.5, 0.75, 0.9, 1], 1, 0).map((v) => +v.toFixed(3)), [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]);

// negative controls: the gates above must be able to fail
assert(dist(sigs[1], sigs[1]) < MIN_DIST, "control: identical looks must score below the distinctness floor");
assert(!voiceKeys.has("id_male_does_not_exist"), "control: unknown voice must not resolve");
assert.notEqual(JSON.stringify(applyLook(base.golden_hour, resolveLook("neon_nocturne"))), JSON.stringify(base.golden_hour), "control: a real look must change the profile");

matrix.sort((a, b) => a[2] - b[2]);
console.log(`[CHANNEL/LOOK QA] ${channels.length} channels, ${looksCfg.length} looks, ${formats.formats.length} formats, ${voiceKeys.size} known voices`);
console.log(`  closest look pairs: ${matrix.slice(0, 3).map(([a, b, d]) => `${a}~${b}=${d.toFixed(2)}`).join(", ")} (min allowed ${MIN_DIST})`);
if (errors.length) {
  console.error("\n" + errors.join("\n"));
  console.error(`\n[CHANNEL/LOOK QA FAIL] ${errors.length} violation(s)`);
  process.exit(1);
}
console.log("[CHANNEL/LOOK QA PASS] schema, cross-references, caption fit, channel distinctness, look identity/curves/distinctness verified.");
