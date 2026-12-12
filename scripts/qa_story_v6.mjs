#!/usr/bin/env node
/**
 * [STORY_V6] — tuning penceritaan v5/v6 gate (user 2026-12-11 01:42-08:06 WIB).
 *
 * Generic code, per-season declaration in config/story_v6_rules.json.
 * An episode opts in via `export const STORY_CHAIN = { season: "C",
 * episode: N, ... }` in story.ts (same declaration qa_story_chain reads).
 * No season / no rules for the season -> exit 3 SKIP (explicit, never a
 * silent PASS; [VERIFY_NO_SKIP] in preflight turns an unwaived SKIP on a
 * required gate into a FAIL).
 *
 * Checks (static, no render):
 *   forbiddenSpoken[]      regex over SPOKEN lines only (voice/lines.json
 *                          `text`, [audio tags] stripped). Season C: foto
 *                          sebagai bukti, recall "baju Adi warna apa".
 *                          SCRIPT.md / story comments are NOT scanned —
 *                          they legitimately mention the banned thing
 *                          while banning it.
 *   amountBeforeFinale     the season's secret amount spoken before
 *                          finaleEp -> FAIL (belt-and-braces next to
 *                          qa_story_chain [AMOUNT_LEAKED_EP1], but declared
 *                          per season here, not hard-coded).
 *   narratorDeduction      deduction words (kok/berarti/ternyata/...) in a
 *                          NARRATOR line -> FAIL. Characters may voice
 *                          their own thoughts; the narrator may not voice
 *                          the audience's deduction.
 *   clueOnce[]             a clue pattern spoken in more than maxEpisodes
 *                          episodes of the season (counted across the
 *                          declared episode list, up to this episode)
 *                          -> FAIL. 1 clue, 1 appearance (v6).
 *   [NO_TEXT_0_3S]         story.ts must declare NO_TEXT_0_3S frames
 *                          covering [0,90]; the composition .tsx must
 *                          actually suppress subtitles in 0-3 s: words
 *                          prop filtered `w.s >= 3` (or > 3), OR first
 *                          word starts >= 3 s, OR no words prop at all.
 *                          Unfiltered WORDS with a first word < 3 s =
 *                          [SUBTITLE_0_3_LEAK] FAIL — this exact leak
 *                          shipped in Season C Ep1/2/3/5 (declaration
 *                          present, filter missing; Ep4/6/7/8/9/10 have
 *                          the filter). Overlay components (HookTag /
 *                          RamadanOpener / CtaTag / CalloutOverlay) in
 *                          the .tsx -> [OVERLAY_0_3] FAIL unless a
 *                          from>=90 / startFrame>=90 literal sits next
 *                          to the usage. Watermark is channel chrome,
 *                          not counted (declared honestly, not hidden).
 *   contribution gaps      if story.ts declares CONTRIBUTION_GAPS =
 *                          [{ atFrac|atSec, kind, carrier }, ...] it is
 *                          validated: >= minGaps, spread over the three
 *                          thirds, carrier/kind from the v5 taxonomy.
 *                          If absent: WARN + audience-address heuristic
 *                          count (visual spot/tebak gaps are not text-
 *                          detectable, so the heuristic must not FAIL),
 *                          unless the season sets
 *                          contribution.requireDeclaration=true, then
 *                          absence FAILs [CONTRIBUTION_UNDECLARED].
 *
 * Usage:
 *   node scripts/qa_story_v6.mjs --slug <slug>
 *   node scripts/qa_story_v6.mjs --self-test
 * Exit: 0 PASS, 1 FAIL, 3 SKIP (no season/rules), 2 usage/io error.
 * Exported runCli(argv) for preflight_unified.mjs.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Carrier taxonomy v5: Season C (adi/kang_udin/bu_ratna) + Rumah Emak
// (laras=dilema moral, emak=pilihan hati, hendra=tantangan,
// bu_wati=kepercayaan, nadia=suara anak muda). "character" stays as the
// generic fallback; a named carrier is preferred when the script names one.
const CARRIERS = ["narrator", "adi", "kang_udin", "bu_ratna", "pak_rt", "warga", "character", "visual", "laras", "emak", "hendra", "bu_wati", "nadia"];
const KINDS = ["spot", "pilih", "tebak", "teori", "moral", "percaya", "tantangan"];

const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
const spoken = (text) => String(text || "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();

export function loadRules(root = REPO_ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, "config/story_v6_rules.json"), "utf8")).seasons || {};
}

export function parseStoryChain(storySrc) {
  const src = stripComments(storySrc);
  const m = src.match(/STORY_CHAIN\s*=\s*\{([\s\S]*?)\n\}/);
  if (!m) return null;
  const season = m[1].match(/season\s*:\s*["']([^"']+)["']/);
  const episode = m[1].match(/episode\s*:\s*(\d+)/);
  if (!season) return null;
  return { season: season[1], episode: episode ? Number(episode[1]) : null };
}

function readLines(epDir) {
  const p = path.join(epDir, "voice/lines.json");
  if (!fs.existsSync(p)) return null;
  const data = JSON.parse(fs.readFileSync(p, "utf8"));
  return Array.isArray(data) ? data : data.lines || [];
}

export function checkEpisode({ slug, root = REPO_ROOT, rules = null }) {
  const epDir = path.join(root, "src/series", slug);
  const storyPath = path.join(epDir, "story.ts");
  if (!fs.existsSync(storyPath)) return { code: 3, fails: [], warns: [`[STORY_V6 SKIP] ${slug}: no story.ts`] };
  const storySrc = fs.readFileSync(storyPath, "utf8");
  const chain = parseStoryChain(storySrc);
  const allRules = rules || loadRules(root);
  if (!chain || !allRules[chain.season]) {
    return { code: 3, fails: [], warns: [`[STORY_V6 SKIP] ${slug}: no STORY_CHAIN season with rules in config/story_v6_rules.json — not checked, not passed`] };
  }
  const R = allRules[chain.season];
  const fails = [];
  const warns = [];
  const lines = readLines(epDir);
  if (!lines) {
    fails.push(`[STORY_V6_NO_LINES] ${slug}: voice/lines.json missing — spoken-line checks cannot run (fail-closed)`);
  } else {
    lines.forEach((l, i) => {
      const text = spoken(l.text);
      for (const f of R.forbiddenSpoken || []) {
        if (new RegExp(f.pattern, "i").test(text)) {
          fails.push(`[${f.tag}] ${slug} L${i + 1} (${l.speaker}): "${text}" — ${f.why}`);
        }
      }
      if (R.amountBeforeFinale && chain.episode != null && chain.episode < (R.finaleEp ?? Infinity)) {
        if (new RegExp(R.amountBeforeFinale.pattern, "i").test(text)) {
          fails.push(`[${R.amountBeforeFinale.tag}] ${slug} Ep${chain.episode} L${i + 1} (${l.speaker}): "${text}" — ${R.amountBeforeFinale.why}`);
        }
      }
      const nd = R.narratorDeduction;
      if (nd && l.speaker === (nd.speaker || "narrator")) {
        for (const pat of nd.patterns || []) {
          if (new RegExp(pat, "i").test(text)) {
            fails.push(`[${nd.tag}] ${slug} L${i + 1} (narrator): "${text}" matches /${pat}/ — ${nd.why}`);
            break;
          }
        }
      }
    });
    // clueOnce: count episodes (declared order, up to this one) whose
    // spoken lines match; a clue dragged across episodes FAILs here.
    for (const c of R.clueOnce || []) {
      const eps = (R.episodes || []).slice(0, chain.episode ?? undefined);
      const hits = [];
      for (const epSlug of eps) {
        const epLines = epSlug === slug ? lines : readLines(path.join(root, "src/series", epSlug));
        if (epLines && epLines.some((l) => new RegExp(c.pattern, "i").test(spoken(l.text)))) hits.push(epSlug);
      }
      if (hits.length > (c.maxEpisodes ?? 1)) {
        fails.push(`[${c.tag}] ${slug}: clue /${c.pattern}/ spoken in ${hits.length} episodes (${hits.join(", ")}) > max ${c.maxEpisodes ?? 1} — ${c.why}`);
      }
    }
  }

  if (R.noText0To3) {
    const clean = stripComments(storySrc);
    const decl = clean.match(/NO_TEXT_0_3S\s*=\s*\{([\s\S]*?)\}/);
    const frames = decl && decl[1].match(/frames\s*:\s*\[\s*(\d+)\s*,\s*(\d+)\s*\]/);
    if (!frames || Number(frames[1]) > 0 || Number(frames[2]) < 90) {
      fails.push(`[NO_TEXT_0_3S_UNDECLARED] ${slug}: story.ts must declare NO_TEXT_0_3S = { frames: [0, 90], reason } (tuning v5: nol tulisan detik 0-3)`);
    }
    const tsxFiles = fs.readdirSync(epDir).filter((f) => f.endsWith(".tsx"));
    const wordsPath = path.join(epDir, "voice/words.json");
    let firstWordS = null;
    if (fs.existsSync(wordsPath)) {
      const w = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
      const arr = Array.isArray(w) ? w : w.words || [];
      if (arr.length) firstWordS = Math.min(...arr.map((x) => x.s));
    }
    for (const f of tsxFiles) {
      const tsx = stripComments(fs.readFileSync(path.join(epDir, f), "utf8"));
      const wordsProp = tsx.match(/words=\{([^}]+)\}/);
      if (wordsProp) {
        const filtered = /\.filter\(\s*\(?\s*w\s*\)?\s*=>\s*w\.s\s*(>=\s*3(\.0)?|>\s*3(\.0)?)\s*\)/.test(tsx);
        if (!filtered && firstWordS != null && firstWordS < 3) {
          fails.push(`[SUBTITLE_0_3_LEAK] ${slug}/${f}: words={${wordsProp[1].trim()}} is NOT filtered s>=3 and first word starts at ${firstWordS.toFixed(2)}s — subtitle tampil di detik 0-3, melanggar NO_TEXT_0_3S. Fix: const WORDS_SUB = WORDS.filter((w) => w.s >= 3); words={WORDS_SUB} (lip-sync tetap pakai WORDS mentah di world.ts).`);
        }
      }
      for (const comp of R.overlayComponents || []) {
        const use = new RegExp(`<${comp}\\b`).exec(tsx);
        if (use) {
          const near = tsx.slice(Math.max(0, use.index - 200), use.index + 400);
          if (!/(from|startFrame|delay)\s*=\s*\{?\s*(9\d|[1-9]\d{2,})/.test(near)) {
            fails.push(`[OVERLAY_0_3] ${slug}/${f}: <${comp}> used without a from/startFrame >= 90 next to it — overlay teks bisa tampil di detik 0-3 (tuning v5). CTA/ajakan via VOICE, bukan teks.`);
          }
        }
      }
    }
  }

  const contrib = R.contribution || {};
  const cleanStory = stripComments(storySrc);
  const gapDecl = cleanStory.match(/CONTRIBUTION_GAPS\s*=\s*\[([\s\S]*?)\n\]/);
  if (gapDecl) {
    const entries = [...gapDecl[1].matchAll(/\{([^}]*)\}/g)].map((m) => m[1]);
    const thirds = new Set();
    entries.forEach((e, i) => {
      const frac = e.match(/atFrac\s*:\s*([\d.]+)/);
      if (frac) thirds.add(Math.min(2, Math.floor(Number(frac[1]) * 3)));
      const carrier = e.match(/carrier\s*:\s*["']([^"']+)["']/);
      const kind = e.match(/kind\s*:\s*["']([^"']+)["']/);
      if (!carrier || !CARRIERS.includes(carrier[1])) fails.push(`[CONTRIBUTION_CARRIER] ${slug} gap ${i + 1}: carrier must be one of ${CARRIERS.join("/")}`);
      if (!kind || !KINDS.includes(kind[1])) fails.push(`[CONTRIBUTION_KIND] ${slug} gap ${i + 1}: kind must be one of ${KINDS.join("/")}`);
    });
    if (entries.length < (contrib.minGaps ?? 3)) fails.push(`[CONTRIBUTION_TOO_FEW] ${slug}: ${entries.length} declared gaps < ${contrib.minGaps ?? 3} (v5: minimal 3 celah, awal/tengah/akhir)`);
    if (thirds.size && thirds.size < 3) fails.push(`[CONTRIBUTION_NOT_SPREAD] ${slug}: gaps cover ${thirds.size}/3 thirds of the episode (v5: 1 awal, 1 tengah, 1 akhir)`);
  } else if (contrib.requireDeclaration) {
    fails.push(`[CONTRIBUTION_UNDECLARED] ${slug}: declare CONTRIBUTION_GAPS = [{ atFrac, kind, carrier }, ...] (>= ${contrib.minGaps ?? 3}, spread awal/tengah/akhir) in story.ts`);
  } else if (lines) {
    const aud = lines.filter((l) => /menurutmu|menurut kamu|menurut kalian|kalian (percaya|tebak|lihat|baca|tahu|jadi)|tebak|perhatikan/i.test(spoken(l.text))).length;
    warns.push(`[CONTRIBUTION_UNDECLARED] ${slug}: no CONTRIBUTION_GAPS declaration (season does not require it yet); audience-address heuristic found ${aud} line(s) — visual spot/tebak gaps are NOT text-detectable, this WARN is not proof of >= ${contrib.minGaps ?? 3} gaps`);
  }

  return { code: fails.length ? 1 : 0, fails, warns, season: chain.season, episode: chain.episode };
}

function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-story-v6-"));
  const rules = loadRules();
  const mk = (slug, { story, lines, words, tsx }) => {
    const dir = path.join(tmp, "src/series", slug);
    fs.mkdirSync(path.join(dir, "voice"), { recursive: true });
    fs.writeFileSync(path.join(dir, "story.ts"), story);
    fs.writeFileSync(path.join(dir, "voice/lines.json"), JSON.stringify({ lines }));
    fs.writeFileSync(path.join(dir, "voice/words.json"), JSON.stringify(words));
    fs.writeFileSync(path.join(dir, "Comp.tsx"), tsx);
  };
  const story = (ep) => `export const STORY_CHAIN = {\n  season: "C",\n  episode: ${ep},\n};\nexport const NO_TEXT_0_3S = { frames: [0, 90], reason: "v5" };\n`;
  // Bug lama (v6 violations): foto bukti + recall baju + narator deduksi +
  // amount leak Ep1 + subtitle tanpa filter.
  mk("adi-dituduh-maling", {
    story: story(1),
    lines: [
      { speaker: "pak_rt", text: "Ini foto warga, baju Adi warna apa di foto ini?" },
      { speaker: "narrator", text: "Kok Bu Ratna tahu jumlahnya lima ratus ribu? Berarti dia yang ambil." },
    ],
    words: [{ word: "Ini", s: 0.1, e: 0.4 }],
    tsx: `export const C = () => <ShortComposition words={WORDS} />;`,
  });
  const bad = checkEpisode({ slug: "adi-dituduh-maling", root: tmp, rules });
  const badTags = bad.fails.join("\n");
  for (const tag of ["STORY_FOTO_BUKTI", "STORY_RECALL_BAJU", "NARRATOR_DEDUCTION", "STORY_AMOUNT_LEAK", "SUBTITLE_0_3_LEAK"]) {
    if (!badTags.includes(tag)) throw new Error(`self-test: bug-lama fixture must FAIL [${tag}], got:\n${badTags}`);
  }
  // Kasus benar: fakta + celah terbuka, karakter boleh deduksi, filter s>=3.
  mk("adi-dituduh-maling", {
    story: story(1),
    lines: [
      { speaker: "bu_ratna", text: "[shouts] MALING! Tangkap anak itu!" },
      { speaker: "narrator", text: "Jumlahnya berapa sudah tahu, tapi darimana. Kalian percaya siapa?" },
      { speaker: "kang_udin", text: "Berarti ada yang bohong di sini." },
    ],
    words: [{ word: "MALING!", s: 0.0, e: 0.4 }],
    tsx: `const WORDS_SUB = WORDS.filter((w) => w.s >= 3);\nexport const C = () => <ShortComposition words={WORDS_SUB} />;`,
  });
  const good = checkEpisode({ slug: "adi-dituduh-maling", root: tmp, rules });
  if (good.code !== 0) throw new Error(`self-test: correct fixture must PASS, got:\n${good.fails.join("\n")}`);
  // Finale boleh sebut jumlah (slip Bu Ratna).
  mk("bukti-di-depan-warga", {
    story: story(10),
    lines: [{ speaker: "bu_ratna", text: "Saya tidak ambil lima ratus ribu itu!" }],
    words: [{ word: "Saya", s: 3.5, e: 3.8 }],
    tsx: `export const C = () => <ShortComposition words={WORDS} />;`,
  });
  const finale = checkEpisode({ slug: "bukti-di-depan-warga", root: tmp, rules });
  if (finale.code !== 0) throw new Error(`self-test: finale amount slip must PASS, got:\n${finale.fails.join("\n")}`);
  // Rumah Emak carriers: laras/emak/hendra/bu_wati/nadia sah; carrier
  // ngawur tetap FAIL; tanpa CONTRIBUTION_GAPS = FAIL (requireDeclaration).
  const reStory = (gaps) => `export const STORY_CHAIN = {\n  season: "rumah-emak",\n  episode: 2,\n};\nexport const NO_TEXT_0_3S = { frames: [0, 90], reason: "v5" };\n${gaps}\n`;
  mk("meteran-di-kamar-emak", {
    story: reStory(`export const CONTRIBUTION_GAPS = [\n  { atFrac: 0.06, kind: "tebak", carrier: "narrator" },\n  { atFrac: 0.47, kind: "percaya", carrier: "bu_wati" },\n  { atFrac: 0.9, kind: "moral", carrier: "emak" },\n];`),
    lines: [{ speaker: "narrator", text: "Hari kedua. Kardus kedua datang." }],
    words: [{ word: "Hari", s: 3.5, e: 3.8 }],
    tsx: `export const C = () => <ShortComposition words={WORDS} />;`,
  });
  const reGood = checkEpisode({ slug: "meteran-di-kamar-emak", root: tmp, rules });
  if (reGood.code !== 0) throw new Error(`self-test: rumah-emak carrier fixture must PASS, got:\n${reGood.fails.join("\n")}`);
  mk("meteran-di-kamar-emak", {
    story: reStory(`export const CONTRIBUTION_GAPS = [\n  { atFrac: 0.06, kind: "tebak", carrier: "makelar" },\n  { atFrac: 0.47, kind: "percaya", carrier: "laras" },\n  { atFrac: 0.9, kind: "moral", carrier: "nadia" },\n];`),
    lines: [{ speaker: "narrator", text: "Hari kedua. Kardus kedua datang." }],
    words: [{ word: "Hari", s: 3.5, e: 3.8 }],
    tsx: `export const C = () => <ShortComposition words={WORDS} />;`,
  });
  const reBad = checkEpisode({ slug: "meteran-di-kamar-emak", root: tmp, rules });
  if (!reBad.fails.join("\n").includes("CONTRIBUTION_CARRIER")) throw new Error(`self-test: unknown carrier must FAIL [CONTRIBUTION_CARRIER], got:\n${reBad.fails.join("\n")}`);
  mk("meteran-di-kamar-emak", {
    story: reStory(""),
    lines: [{ speaker: "narrator", text: "Hari kedua. Kardus kedua datang." }],
    words: [{ word: "Hari", s: 3.5, e: 3.8 }],
    tsx: `export const C = () => <ShortComposition words={WORDS} />;`,
  });
  const reNone = checkEpisode({ slug: "meteran-di-kamar-emak", root: tmp, rules });
  if (!reNone.fails.join("\n").includes("CONTRIBUTION_UNDECLARED")) throw new Error(`self-test: rumah-emak without gaps must FAIL [CONTRIBUTION_UNDECLARED], got:\n${reNone.fails.join("\n")}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("[STORY_V6 SELF-TEST PASS] bug-lama fixture FAILs STORY_FOTO_BUKTI/STORY_RECALL_BAJU/NARRATOR_DEDUCTION/STORY_AMOUNT_LEAK/SUBTITLE_0_3_LEAK; correct fixture (fakta+celah, deduksi oleh karakter, filter s>=3) PASS; finale amount slip PASS; rumah-emak carriers bu_wati/emak PASS, carrier ngawur FAIL, tanpa gaps FAIL.");
  return 0;
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();
  const slugIdx = argv.indexOf("--slug");
  const slug = slugIdx >= 0 ? argv[slugIdx + 1] : argv.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: node scripts/qa_story_v6.mjs --slug <slug> | --self-test");
    return 2;
  }
  const res = checkEpisode({ slug });
  for (const w of res.warns) console.log(w);
  for (const f of res.fails) console.error(f);
  if (res.code === 3) console.log(`[STORY_V6 SKIP] ${slug} — explicit skip, not a pass`);
  else console.log(`[STORY_V6] ${slug} (season ${res.season} Ep${res.episode}): ${res.code === 0 ? "PASS" : `FAIL ${res.fails.length}`}, ${res.warns.length} warning(s)`);
  return res.code;
}

if (Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(runCli());
}
