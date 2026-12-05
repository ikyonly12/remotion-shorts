// `node studio.mjs voice [--arc <id> --episode <N>] [--dry] [--force]`
// One ElevenLabs call per beat (cached on disk, so a re-run costs nothing unless a line or a
// voice changed). Writes voice/words.json: every word with its speaker and second, which is
// what drives the mouth, the subtitles and the timeline. The API key is read ONLY from the
// ELEVENLABS_API_KEY environment variable; this command never opens any .env file.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { writeJson, readJsonOrNull } from "../lib/json.mjs";
import { loadEpisode, loadBible, loadArc } from "../lib/content.mjs";
import { narratorVoice, loadPool } from "../lib/narrators.mjs";
import { resolveUnit } from "../lib/ops.mjs";
import { epFiles, findEpisode, voiceOf } from "../lib/storyboard.mjs";
import { tokenize } from "../lib/pronounce.mjs";

const SR = 48000;
const LEAD_IN = 0.35;
const GAP_SAME = 0.3;
const GAP_OTHER = 0.45;
const TAIL = 0.8;

export const decodeMp3 = (file) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "s16le", "-ar", String(SR), "-ac", "1", "-"], { maxBuffer: 1 << 29 });
  if (r.error || r.status !== 0) throw new Error(`ffmpeg could not decode ${file}: ${r.error?.message ?? r.stderr?.toString()}`);
  return r.stdout;
};

export function writeWav(file, pcm) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, pcm]));
}

/** The key may also live in the studio's own gitignored .env (never the repo-root one). Only that one line is read. */
function studioKey() {
  const f = path.join(P.root, ".env");
  if (!fs.existsSync(f)) return null;
  const m = fs.readFileSync(f, "utf8").match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.+?)\s*$/m);
  return m ? m[1].replace(/^["']|["']$/g, "") : null;
}

/** Which key wins: the studio's own .env first (it is what the owner put here for this studio), then the shell variable.
 *  A stale ELEVENLABS_API_KEY left in Windows' user variables used to beat a good .env and made every new session fail with 401. */
export const apiKey = () => studioKey() ?? process.env.ELEVENLABS_API_KEY ?? null;

async function synth(key, v, text) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${v.voice_id}/with-timestamps?output_format=mp3_44100_128`;
  const body = { text, model_id: v.model_id ?? "eleven_multilingual_v2", voice_settings: { stability: v.stability ?? 0.5, similarity_boost: v.similarity_boost ?? 0.75, style: v.style ?? 0.2, use_speaker_boost: true, ...(v.speed ? { speed: v.speed } : {}) } };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) return res.json();
    const msg = (await res.text()).slice(0, 300);
    if (res.status === 429 || res.status >= 500) { await new Promise((r) => setTimeout(r, 1500 * attempt)); continue; }
    throw new Error(`ElevenLabs HTTP ${res.status}: ${msg}`);
  }
  throw new Error("ElevenLabs kept failing (rate limit or outage): wait a minute and re-run, cached beats are kept");
}

/** Group character timings back into the written words (subtitles keep the written token). */
export function alignWords(tokens, spokenText, al) {
  const starts = al.character_start_times_seconds;
  const ends = al.character_end_times_seconds;
  const out = [];
  let pos = 0;
  tokens.forEach((tk, i) => {
    const from = pos;
    const to = from + tk.spoken.length - 1;
    pos = to + 2; // the joining space
    const a = Math.min(from, starts.length - 1);
    const b = Math.min(to, ends.length - 1);
    out.push({ w: tk.written, start: starts[a], end: Math.max(ends[b], starts[a] + 0.06) });
  });
  return out;
}

/** `voice --check`: asks ElevenLabs who the key belongs to (read-only, spends no credit) and prints plan + characters left. */
async function checkKey() {
  const key = apiKey();
  if (!key) die("VOICE_NO_KEY", "ELEVENLABS_API_KEY is not set in this shell", "PowerShell: $env:ELEVENLABS_API_KEY = '<key>'  (this shell only), then run this command in the SAME shell");
  const res = await fetch("https://api.elevenlabs.io/v1/user", { headers: { "xi-api-key": key } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok && res.status === 401 && body.detail?.status === "missing_permissions") {
    // a restricted key (text-to-speech only) cannot read the account: prove it can speak instead (3 characters)
    const v = { voice_id: loadPool()[0]?.voice_id, model_id: "eleven_multilingual_v2" };
    if (!v.voice_id) die("VOICE_NO_VOICE", "library/voices/narrators.json has no voices", "restore the narrator pool");
    try {
      await synth(key, v, "Ya.");
    } catch (e) {
      die("VOICE_KEY_REJECTED", e.message, "give the key the Text to Speech permission (or create a new one)");
    }
    console.log("✓ key accepted for text-to-speech (restricted key: plan and balance are not readable, that is fine). Probe cost: 3 characters.");
    return true;
  }
  if (!res.ok) {
    const d = body.detail ?? {};
    die("VOICE_KEY_REJECTED", `ElevenLabs HTTP ${res.status}: ${d.status ?? ""} ${d.message ?? ""}`.trim(), res.status === 401 ? "create a new key at elevenlabs.io (API Keys) and set it in this shell; a key that was revoked or regenerated stops working" : "see the message above");
  }
  const sub = body.subscription ?? {};
  const left = (sub.character_limit ?? 0) - (sub.character_count ?? 0);
  console.log(`✓ key accepted: plan ${sub.tier ?? "?"}, ${sub.character_count ?? "?"}/${sub.character_limit ?? "?"} characters used, ${left} left`);
  const resets = sub.next_character_count_reset_unix;
  if (resets) console.log(`  resets ${new Date(resets * 1000).toISOString().slice(0, 10)}`);
  return true;
}

export async function voice(argv) {
  const args = parseArgs(argv, ["dry", "force", "check"]);
  if (args.check) return checkKey();
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("VOICE_NONE", r.error, r.fix);
  const ep = findEpisode(r.arc, r.n);
  if (!ep) die("VOICE_NO_EPISODE", `${r.arc} ep ${r.n} has no folder`, "claim it first: node studio.mjs claim");
  const f = epFiles(ep);
  const episode = loadEpisode(ep);
  if (!episode?.beats) die("VOICE_NO_SCRIPT", "episode.json is missing", "finish the script stage first");

  const arc = loadArc(r.arc);
  const plan = episode.beats.map((b, i) => {
    // characters keep their LOCKED voice; the narrator is the arc's narrator (gender follows the lead) and its
    // delivery follows the arc genre x this beat's emotion (sad story: slow, calm, deep; funny story: fast, bright)
    const v = b.speaker === "narrator" ? narratorVoice(arc, b.emotion) : voiceOf(b.speaker);
    if (v?.error) die("VOICE_NARRATOR", `beat ${i}: ${v.error}`, v.fix);
    if (!v) die("VOICE_NO_VOICE", `beat ${i}: speaker "${b.speaker}" has no voice`, `content/characters/${b.speaker}/voice.json is missing`);
    const bible = loadBible(b.speaker);
    if (bible && v.gender && bible.gender && v.gender !== bible.gender) die("VOICE_GENDER_MISMATCH", `${b.speaker}: character is ${bible.gender} but the voice is ${v.gender}`, "pick a voice of the character's gender in voice.json before spending any credit");
    const tokens = tokenize(b.line);
    const text = tokens.map((t) => t.spoken).join(" ");
    const hash = crypto.createHash("sha1").update(JSON.stringify([text, v.voice_id, v.model_id, v.stability, v.similarity_boost, v.style, v.speed ?? null])).digest("hex").slice(0, 12);
    return { i, speaker: b.speaker, line: b.line, tokens, text, v, hash };
  });
  const chars = plan.reduce((a, p) => a + p.text.length, 0);
  fs.mkdirSync(f.beatsDir, { recursive: true });
  const need = plan.filter((p) => args.force || readJsonOrNull(path.join(f.beatsDir, `${String(p.i).padStart(2, "0")}.json`))?.hash !== p.hash);
  console.log(`voice: ${plan.length} beats, ${chars} characters, ${need.length} to generate (${plan.length - need.length} cached)`);
  if (args.dry) {
    for (const p of plan) console.log(`  ${String(p.i).padStart(2)} ${p.speaker.padEnd(14)} ${p.text}${p.v.profile ? `
     ↳ narrator ${p.v.narrator} (${p.v.gender}) · ${p.v.profile} · speed ${p.v.speed} stability ${p.v.stability} style ${p.v.style}` : ""}`);
    return true;
  }
  const key = apiKey();
  if (need.length && !key) die("VOICE_NO_KEY", "ELEVENLABS_API_KEY is not set (environment or studios/dunia-bungkus/.env)", "set it for this shell only, e.g. PowerShell: $env:ELEVENLABS_API_KEY = '<key>'   (never write it into a file in this repo)");
  for (const p of need) {
    process.stdout.write(`  generating beat ${p.i} (${p.speaker}) ... `);
    try {
      const res = await synth(key, p.v, p.text);
      const base = path.join(f.beatsDir, String(p.i).padStart(2, "0"));
      fs.writeFileSync(`${base}.mp3`, Buffer.from(res.audio_base64, "base64"));
      writeJson(`${base}.json`, { hash: p.hash, text: p.text, alignment: res.alignment ?? res.normalized_alignment });
      console.log("ok");
    } catch (e) {
      console.log("failed");
      die("VOICE_API", `beat ${p.i}: ${e.message}`, "fix the cause and re-run `node studio.mjs voice`; beats already generated are cached");
    }
  }

  // assemble: mono 48 kHz, words with speaker + absolute time
  const words = [];
  const beats = [];
  const chunks = [];
  let t = LEAD_IN;
  chunks.push(Buffer.alloc(Math.round(LEAD_IN * SR) * 2));
  for (const p of plan) {
    const base = path.join(f.beatsDir, String(p.i).padStart(2, "0"));
    const meta = readJsonOrNull(`${base}.json`);
    const pcm = decodeMp3(`${base}.mp3`);
    const dur = pcm.length / 2 / SR;
    const ws = alignWords(p.tokens, p.text, meta.alignment);
    for (const w of ws) words.push({ w: w.w, start: +(t + w.start).toFixed(3), end: +(t + w.end).toFixed(3), speaker: p.speaker, beat: p.i });
    beats.push({ index: p.i, speaker: p.speaker, text: p.line, start: +t.toFixed(3), end: +(t + dur).toFixed(3) });
    chunks.push(pcm);
    t += dur;
    const next = plan[p.i + 1];
    if (next) {
      const gap = next.speaker === p.speaker ? GAP_SAME : GAP_OTHER;
      chunks.push(Buffer.alloc(Math.round(gap * SR) * 2));
      t += gap;
    }
  }
  chunks.push(Buffer.alloc(Math.round(TAIL * SR) * 2));
  writeWav(path.join(f.dir, "voice", "voice.wav"), Buffer.concat(chunks));
  const total = t + TAIL;
  writeJson(f.words, { version: 1, sample_rate: SR, duration_s: +total.toFixed(3), lead_in: LEAD_IN, tail: TAIL, beats, words });
  console.log(`✓ voice done: ${words.length} words, ${total.toFixed(1)} s -> voice/words.json`);
  return true;
}
