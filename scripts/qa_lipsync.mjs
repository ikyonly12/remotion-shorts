#!/usr/bin/env node
/**
 * Lip-sync QA gate (L036 — ep07 root cause: mouth never matched dialogue).
 *
 * ep07 shipped with a frozen mouth because its `world.ts` NEVER called
 * `speechLipAt` at all (the header comment even says lip-sync "will later
 * replace" the pose cycles) — every speaking character kept its fixed
 * per-shot `expr` mouth (grin/laugh/shock) while the voice spoke. The timing
 * source itself was innocent: ep07 `words.json` is aligned to the FINAL
 * voice.wav (last word ends 68.33 s, voice.wav 68.417 s, 203/203 tokens
 * aligned to lines.json), so no retime/shift bug existed to find.
 *
 * This gate anchors the whole chain audio -> words -> beat -> mouth, using
 * the REAL `speechLipAt` from src/core/toon.ts (transpiled + executed, same
 * loader pattern as qa_contract.mjs):
 *  A. words.json is anchored to the FINAL voice.wav (WAV energy, not trust):
 *     every real word interval must contain speech energy, and every long
 *     inter-word gap must be (near-)silent — a stale/regenerated voice with
 *     unshifted words fails here.
 *  B. Dynamic sampling of speechLipAt: mid-word the speaker must be
 *     `speaking` with an OPEN mouth; mid-gap the mouth must be closed
 *     ("dash"). Mouth variety inside long words is a WARNING only.
 *  C. Static wiring: world.ts must call speechLipAt/lipSyncAt for EVERY
 *     non-narrator speaker in words.json, pass the cue to `mouthOverride`,
 *     and include the mouth in the actor cache key (Pool reuses a texture
 *     while the key is unchanged — a mouth missing from the key never
 *     visibly moves, however correct the cue is).
 *  D. lines.json token alignment is a WARNING (wording drift, not a sync break).
 *
 * CALIBRATION (thresholds measured across all 9 episodes, see table in the
 * L036 lesson): only logic errors hard-FAIL. Word-energy floor is 5% of the
 * episode median word RMS (worst legitimate word: 9.7% of median);
 * gap-energy ceiling is 20% of median (worst legitimate gap: 4.6%).
 * Grandfathered (WARN, exit 0): the 3 pre-lip-sync episodes whose worlds
 * never wired speechLipAt. They ship with static mouths by construction; the
 * gate must not rewrite history — but the episode slugs MUST NOT be hardcoded
 * in this file (private-release leak: sync_skill.py --check hard-fails on any
 * shipped-episode slug inside the skill templates this script is copied to).
 * Grandfathering is therefore an explicit per-invocation flag, never a list
 * in code: pass --grandfathered ONLY for a pre-lip-sync episode. The
 * defective frozen episode is NOT grandfathered: it FAILS this gate by design
 * — that failure is the proof the gate catches the defect class.
 *
 * Usage:
 *   node scripts/qa_lipsync.mjs <src/series/<slug>> [--grandfathered]
 *   node scripts/qa_lipsync.mjs --all [--grandfathered]
 */
process.noDeprecation = true;
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OPEN_MOUTHS = new Set(["smile", "smileWide", "grin", "laugh", "o", "O", "teeth", "lick"]);
// L036: NO hardcoded episode slugs in this file — sync_skill.py copies it into
// the distributable skill templates, where any shipped-episode slug is a
// private-release leak and fails --check. Grandfathering is a CLI flag.
const GRANDFATHERED = process.argv.includes("--grandfathered");
const isWordToken = (w) => Boolean(w.replace(/[^a-z0-9]/gi, ""));

// --- load the REAL speechLipAt from src/core/toon.ts (same pattern as qa_contract.mjs) ---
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
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, {
    filename: absPath,
  }).runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}
const { speechLipAt } = loadTsModule(path.join(REPO, "src/core/toon.ts"));
assert.equal(typeof speechLipAt, "function", "speechLipAt did not load from src/core/toon.ts");

// --- minimal WAV reader: PCM 16/24/32-bit, any channel count, mono-mixed ---
function readWav(p) {
  const b = fs.readFileSync(p);
  if (b.toString("ascii", 0, 4) !== "RIFF") throw new Error(`not a RIFF WAV: ${p}`);
  let off = 12, fmt = null, data = null;
  while (off + 8 <= b.length) {
    const id = b.toString("ascii", off, off + 4), sz = b.readUInt32LE(off + 4);
    if (id === "fmt ") fmt = { ch: b.readUInt16LE(off + 10), sr: b.readUInt32LE(off + 12), bits: b.readUInt16LE(off + 22) };
    if (id === "data") { data = { off: off + 8, len: sz }; break; }
    off += 8 + sz + (sz % 2);
  }
  if (!fmt || !data) throw new Error(`WAV without fmt/data chunk: ${p}`);
  const bps = fmt.bits / 8, n = Math.floor(data.len / (bps * fmt.ch));
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let acc = 0;
    for (let c = 0; c < fmt.ch; c++) {
      const o = data.off + (i * fmt.ch + c) * bps;
      let v = 0;
      if (fmt.bits === 16) v = b.readInt16LE(o) / 32768;
      else if (fmt.bits === 24) v = b.readIntLE(o, 3) / 8388608;
      else if (fmt.bits === 32) v = b.readInt32LE(o) / 2147483648;
      acc += v;
    }
    samples[i] = acc / fmt.ch;
  }
  return { sr: fmt.sr, dur: n / fmt.sr, samples };
}
const rms = (s, sr, a, b) => {
  let s2 = 0, n = 0;
  for (let i = Math.max(0, Math.floor(a * sr)); i < Math.min(s.length, Math.ceil(b * sr)); i++) { s2 += s[i] * s[i]; n++; }
  return n ? Math.sqrt(s2 / n) : 0;
};
const normTok = (w) => w.toLowerCase().replace(/[^a-z0-9—]/g, "");

function loadStoryWords(storyPath) {
  if (!fs.existsSync(storyPath)) return null;
  const absStory = path.resolve(storyPath);
  try {
    const src = fs.readFileSync(absStory, "utf8");
    const rawMatch = src.match(/import\s+(\w+)\s+from\s+["']([^"']*words\.json)["']/);
    if (!rawMatch) return null;
    const jsonPath = path.resolve(path.dirname(absStory), rawMatch[2]);
    if (!fs.existsSync(jsonPath)) return null;
    const rawWords = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    const wordsDecl = src.match(/export\s+const\s+WORDS[^=]*=\s*([\s\S]*?);\s*(?=\n|$)/);
    if (!wordsDecl) return null;
    const exprTs = `${rawMatch[1]} = ${JSON.stringify(rawWords)}; const WORDS = ${wordsDecl[1]};`;
    const { outputText } = ts.transpileModule(exprTs, {
      fileName: "story-words.ts",
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    const sandbox = { result: null };
    new vm.Script(`var ${outputText}\nresult = WORDS;`, { filename: absStory }).runInNewContext(sandbox);
    return Array.isArray(sandbox.result) ? sandbox.result : null;
  } catch {
    return null;
  }
}

function checkEpisode(dir) {
  const slug = path.basename(path.resolve(dir));
  const failures = [], warnings = [];
  const fail = (m) => failures.push(m);
  const warn = (m) => warnings.push(m);
  const wordsPath = path.join(dir, "voice", "words.json");
  const voicePath = path.join(dir, "voice", "voice.wav");
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(wordsPath)) { fail(`missing voice/words.json`); return { slug, failures, warnings }; }
  if (!fs.existsSync(voicePath)) { fail(`missing voice/voice.wav`); return { slug, failures, warnings }; }
  const words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
  const realWords = words.filter((w) => isWordToken(w.word));
  if (!words.length) { fail(`words.json is empty`); return { slug, failures, warnings }; }
  for (let i = 1; i < words.length; i++) if (words[i].s < words[i - 1].s) fail(`words.json not sorted at index ${i}`);
  for (const w of words) if (!(w.e > w.s) || w.s < 0) fail(`bad word interval ${JSON.stringify(w)}`);

  // A. Anchor words.json to the FINAL voice.wav via audio energy.
  const wav = readWav(voicePath);
  const lastE = words[words.length - 1].e;
  if (lastE > wav.dur + 0.25) fail(`words run past voice.wav: last word ends ${lastE.toFixed(2)}s but voice is ${wav.dur.toFixed(2)}s (stale words.json?)`);
  if (wav.dur - lastE > 1.0) warn(`trailing silence ${(wav.dur - lastE).toFixed(2)}s after last word (voice longer than words)`);
  const wordRms = realWords.map((w) => rms(wav.samples, wav.sr, w.s, w.e));
  const med = [...wordRms].sort((a, b) => a - b)[Math.floor(wordRms.length / 2)] || 0;
  realWords.forEach((w, i) => {
    if (wordRms[i] < 0.05 * med) fail(`word "${w.word}" [${w.s.toFixed(2)}-${w.e.toFixed(2)}s] is silent in voice.wav (RMS ${wordRms[i].toFixed(4)} < 5% of median ${med.toFixed(4)}) — words.json misaligned with final voice`);
  });
  for (let i = 0; i < words.length - 1; i++) {
    const g = words[i + 1].s - words[i].e;
    if (g >= 0.4 && rms(wav.samples, wav.sr, words[i].e, words[i + 1].s) > 0.2 * med)
      fail(`speech energy inside a ${(g).toFixed(2)}s inter-word gap after "${words[i].word}" — words.json is missing/misaligned words`);
  }

  // B. Dynamic sampling of the REAL speechLipAt.
  const storyPath = path.join(dir, "story.ts");
  const storyWords = loadStoryWords(storyPath);
  const distinctSpeakers = [...new Set(realWords.map((w) => w.speaker).filter(Boolean))];
  if (storyWords && distinctSpeakers.length >= 1) {
    const preserved = storyWords.some((w) => typeof w.speaker === "string" && w.speaker.length > 0);
    if (!preserved) {
      fail(
        `[LIPSYNC_SPEAKER_STRIPPED] story.ts stripped \`speaker\` when exporting WORDS from words.json (${distinctSpeakers.length} speaker tag(s) in words.json lost) — non-speaking characters will mouth every narrator & foreign dialogue line! Preserve \`speaker\` in WordTiming & story.ts WORDS. [L119]`,
      );
    }
  }
  const evalWords = storyWords ?? words;
  const nonNarratorSpeakers = distinctSpeakers.filter((s) => !/^narr?ator$/.test(s));
  const crossTalkReported = new Set();
  let noOpen = 0, noMove = 0, gapSpeaking = 0, gapOpen = 0;
  for (const w of realWords) {
    const dur = w.e - w.s;
    if (dur < 0.08) continue;
    const mid = (w.s + w.e) / 2;
    if (w.speaker) {
      for (const sp of nonNarratorSpeakers) {
        if (sp === w.speaker) continue;
        const concurrent = realWords.some((o) => o.speaker === sp && mid >= o.s - 0.03 && mid <= o.e + 0.03);
        if (concurrent) continue;
        const silentCheck = speechLipAt(mid, evalWords, sp);
        if (silentCheck.speaking || silentCheck.mouth !== "dash") {
          const pairKey = `${sp}<-${w.speaker}`;
          if (!crossTalkReported.has(pairKey)) {
            crossTalkReported.add(pairKey);
            fail(
              `[LIPSYNC_CROSS_TALK] At ${mid.toFixed(2)}s (${w.speaker} speaks "${w.word}"), non-speaking character "${sp}" has speaking=${silentCheck.speaking} mouth="${silentCheck.mouth}" instead of closed "dash" — narrator/other lines make silent characters flap mouths! [L119]`,
            );
          }
        }
      }
    }
    if (dur < 0.15) continue;
    const mouths = new Set(); let open = 0, speaking = 0;
    for (let k = 0; k < 5; k++) {
      const c = speechLipAt(w.s + 0.02 + (dur - 0.04) * (k / 4), evalWords, w.speaker);
      if (c.speaking) speaking++;
      if (c.mouth && OPEN_MOUTHS.has(c.mouth)) open++;
      if (c.mouth) mouths.add(c.mouth);
    }
    if (speaking < 4) fail(`speechLipAt silent mid-word "${w.word}" (${speaking}/5 samples speaking)`);
    if (open === 0) { noOpen++; fail(`mouth never opens during "${w.word}" [${w.s.toFixed(2)}-${w.e.toFixed(2)}s] — frozen/closed mouth while speaking`); }
    if (dur >= 0.5 && mouths.size < 2) { noMove++; warn(`mouth takes only 1 shape during long word "${w.word}" (${dur.toFixed(2)}s) — low viseme variety`); }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const g = words[i + 1].s - words[i].e;
    if (g < 0.3) continue;
    const c = speechLipAt((words[i].e + words[i + 1].s) / 2, words);
    if (c.speaking) { gapSpeaking++; fail(`speechLipAt claims speech mid-gap after "${words[i].word}"`); }
    if (c.mouth !== "dash") { gapOpen++; fail(`mouth is "${c.mouth}" (not closed) mid-gap after "${words[i].word}"`); }
  }

  // C. Static wiring: every on-screen speaker must be wired, keyed, overridden.
  // Narrator is voice-only by design (no body) — spelled "narrator" in ep07
  // and "narator" in older episodes, so match the prefix.
  const speakers = [...new Set(realWords.map((w) => w.speaker).filter(Boolean))].filter((s) => !/^narr?ator$/.test(s));
  if (fs.existsSync(worldPath)) {
    const src = fs.readFileSync(worldPath, "utf8");
    const hasCall = /speechLipAt\s*\(|lipSyncAt\s*\(/.test(src);
    const hasOverride = src.includes("mouthOverride");
    // Case-insensitive + optional-chaining: matches lipMbah.mouth, dimLip.mouth,
    // opts.lip?.mouth, lip.key / lipKey fragments in actor cache keys.
    const hasMouthInKey = /lip[\w?]*\.mouth|lip\.key|lipkey/i.test(src);
    // Variable-speaker call, e.g. speechLipAt(t, WORDS, id) inside a shared
    // makeHero(id) helper (wrapped-audio-twin): covers a speaker when that
    // speaker id is passed to the helper as a literal somewhere in world.ts.
    const hasVarArgCall = /(?:speechLipAt|lipSyncAt)\s*\(\s*t\s*,\s*\w+\s*,\s*[A-Za-z_$][\w$]*\s*\)/.test(src);
    if (!hasCall) {
      const msg = `world.ts never calls speechLipAt/lipSyncAt — speaking characters keep frozen expr mouths (ep07 defect)`;
      if (GRANDFATHERED) warn(`${msg} (grandfathered pre-lip-sync episode, --grandfathered flag)`);
      else fail(msg);
    } else {
      for (const sp of speakers) {
        const re = new RegExp(`(?:speechLipAt|lipSyncAt)\\s*\\(\\s*t\\s*,\\s*\\w+\\s*,\\s*"${sp}"`);
        const viaHelper = hasVarArgCall && src.includes(`"${sp}"`);
        if (!re.test(src) && !viaHelper) fail(`speaker "${sp}" has ${realWords.filter((w) => w.speaker === sp).length} words but no speechLipAt/lipSyncAt(t, WORDS, "${sp}") call in world.ts`);
      }
      if (!hasOverride) fail(`world.ts calls speechLipAt but never passes mouthOverride — cue computed but mouth never drawn`);
      if (!hasMouthInKey) fail(`world.ts never puts the lip mouth in the actor cache key — Pool reuses the texture, so the mouth cannot visibly move`);
    }
  } else {
    warn(`no world.ts found — wiring check skipped`);
  }

  // D. lines.json token alignment (warning only).
  const linesPath = path.join(dir, "voice", "lines.json");
  if (fs.existsSync(linesPath)) {
    const lines = JSON.parse(fs.readFileSync(linesPath, "utf8")).lines ?? [];
    const lineToks = lines.flatMap((l) => String(l.text ?? "").replace(/\[beat[^\]]*\]/g, " ").split(/\s+/).filter(Boolean).map(normTok));
    const wordToks = words.map((w) => normTok(w.word));
    if (lineToks.length !== wordToks.length) warn(`lines.json has ${lineToks.length} tokens but words.json has ${wordToks.length} — re-check alignment`);
    else {
      const diffs = lineToks.filter((t, i) => t !== wordToks[i]);
      if (diffs.length) warn(`lines/words token mismatch at ${diffs.length} positions (e.g. "${diffs[0]}")`);
    }
  }
  return { slug, failures, warnings, stats: { words: words.length, speakers, medRms: med, dur: wav.dur, lastE } };
}

const arg = process.argv[2];
let dirs;
if (!arg || arg === "--grandfathered") { console.error("Usage: node scripts/qa_lipsync.mjs <src/series/<slug>|--all> [--grandfathered]"); process.exit(2); }
if (arg === "--all") {
  dirs = fs.readdirSync(path.join(REPO, "src/series")).map((d) => path.join(REPO, "src/series", d))
    .filter((d) => fs.existsSync(path.join(d, "voice", "words.json")));
} else {
  dirs = [path.resolve(arg)];
}
let exitCode = 0;
for (const dir of dirs) {
  const r = checkEpisode(dir);
  const status = r.failures.length ? "FAIL" : r.warnings.length ? "WARN" : "PASS";
  if (r.failures.length) exitCode = 1;
  console.log(`[LIPSYNC ${status}] ${r.slug}: ${r.stats ? `${r.stats.words} words, speakers=${r.stats.speakers.join(",") || "none"}, voice=${r.stats.dur.toFixed(2)}s, lastWordEnd=${r.stats.lastE.toFixed(2)}s, medianWordRMS=${r.stats.medRms.toFixed(4)}` : "no stats"}`);
  for (const m of r.failures) console.error(`  [FAIL] ${m}`);
  for (const m of r.warnings) console.log(`  [WARN] ${m}`);
}
process.exit(exitCode);
