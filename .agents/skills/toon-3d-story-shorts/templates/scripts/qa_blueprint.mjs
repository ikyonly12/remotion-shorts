#!/usr/bin/env node
/**
 * Pre-Production BLUEPRINT.md Gate (L118 — Shot Synchronization Matrix).
 *
 * Ensures every new or revised episode has an audited `BLUEPRINT.md` shot-by-shot
 * sync matrix BEFORE scene code / cloud rendering:
 *  - Every shot ID 1..N is present, ascending, contiguous.
 *  - Every shot row declares frame range (`fA-fB` or `fA..fB`), active speaker / narration,
 *    physical visual action + sightlines, closed-mouth rules (`dash` / diam) for idle characters,
 *    and Camera + Transition + DoF target.
 *  - Cross-checks shot count against `story.ts` (when present) and character dialogue
 *    speakers active in `voice/words.json` (when present).
 *
 * Usage:
 *   node scripts/qa_blueprint.mjs <src/series/<slug> | BLUEPRINT.md path> [--self-test]
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const FPS = 30;

function parseBlueprintTable(md) {
  const lines = md.split(/\r?\n/);
  const headerIdx = lines.findIndex(
    (l) => l.trim().startsWith("|") && /shot/i.test(l) && /frame|waktu|time/i.test(l) && /speaker|suara/i.test(l),
  );
  if (headerIdx === -1) return { headers: [], rows: [], error: "[BLUEPRINT_INCOMPLETE] Missing Shot Synchronization Matrix Markdown table (need columns: Shot | Time / Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target)." };
  const splitRow = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const headers = splitRow(lines[headerIdx]);
  const rows = [];
  for (let i = headerIdx + 2; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l.startsWith("|")) break;
    const cells = splitRow(l);
    if (cells.length < 6 || cells.every((c) => /^-+$/.test(c.replace(/:/g, "")))) continue;
    rows.push(cells);
  }
  return { headers, rows, error: null };
}

function extractFrameSpan(cell) {
  const m = cell.match(/f?(\d+)\s*(?:\.\.|-|–|to)\s*f?(\d+)/i);
  if (!m) return null;
  return { a: Number(m[1]), b: Number(m[2]) };
}

export function validateBlueprintText(md, { storyText = null, wordsJson = null, label = "BLUEPRINT.md" } = {}) {
  const failures = [];
  const warnings = [];
  const fail = (m) => failures.push(m);
  const warn = (m) => warnings.push(m);

  const { headers, rows, error } = parseBlueprintTable(md);
  if (error) {
    fail(`${label}: ${error}`);
    return { failures, warnings, shotCount: 0 };
  }
  if (rows.length < 8) {
    fail(`[BLUEPRINT_INCOMPLETE] ${label}: Shot Synchronization Matrix has only ${rows.length} row(s) (minimum 8 required).`);
    return { failures, warnings, shotCount: rows.length };
  }

  const colIdx = (re, fallback) => {
    const idx = headers.findIndex((h) => re.test(h));
    return idx >= 0 ? idx : fallback;
  };
  const iShot = colIdx(/shot|\bid\b/i, 0);
  const iTime = colIdx(/frame|waktu|time/i, 1);
  const iSpeak = colIdx(/speaker|suara|dialog/i, 2);
  const iAct = colIdx(/action|subject|visual|adegan/i, 3);
  const iMouth = colIdx(/mouth|mulut|closed|dash/i, 4);
  const iCam = colIdx(/camera|transition|dof/i, 5);

  const parsedRows = [];
  for (let r = 0; r < rows.length; r++) {
    const c = rows[r];
    const idMatch = (c[iShot] || "").match(/\d+/);
    const id = idMatch ? Number(idMatch[0]) : NaN;
    if (!Number.isFinite(id) || id !== r + 1) {
      fail(`[BLUEPRINT_INCOMPLETE] ${label} row ${r + 1}: Shot ID '${c[iShot] || ""}' must be contiguous integer ${r + 1}.`);
    }
    const span = extractFrameSpan(c[iTime] || "");
    if (!span || span.b <= span.a) {
      fail(`[BLUEPRINT_INCOMPLETE] ${label} Shot ${r + 1}: invalid/missing frame range '${c[iTime] || ""}' (expected fA-fB).`);
    }
    if ((c[iSpeak] || "").length < 4) fail(`[BLUEPRINT_INCOMPLETE] ${label} Shot ${r + 1}: missing Speaker & Spoken Words detail.`);
    if ((c[iAct] || "").length < 10) fail(`[BLUEPRINT_INCOMPLETE] ${label} Shot ${r + 1}: Subject & Sightline Action too brief/empty.`);
    if (!/(dash|closed|tutup|diam|silent|no mouth|semua diam|bukan pembicara)/i.test(c[iMouth] || "")) {
      fail(`[BLUEPRINT_INCOMPLETE] ${label} Shot ${r + 1}: Mouths Closed Rule must explicitly state which non-speakers keep closed mouths (dash/diam/closed).`);
    }
    if (!/(cut|dissolve)/i.test(c[iCam] || "") || !/(dof|focus|f\d+)/i.test(c[iCam] || "")) {
      fail(`[BLUEPRINT_INCOMPLETE] ${label} Shot ${r + 1}: Camera/Transition/DoF column must specify transition (cut/dissolve) AND DoF focus target.`);
    }
    parsedRows.push({
      id: r + 1,
      span,
      speakText: (c[iSpeak] || "").toLowerCase(),
      actionText: (c[iAct] || "").toLowerCase(),
      mouthText: (c[iMouth] || "").toLowerCase(),
      camText: (c[iCam] || "").toLowerCase(),
    });
  }

  if (storyText) {
    const shotIds = [...storyText.matchAll(/\{\s*id:\s*(\d+)\s*,\s*a:\s*(\d+)/g)].map((m) => ({
      id: Number(m[1]),
      a: Number(m[2]),
    }));
    if (shotIds.length > 0 && shotIds.length !== parsedRows.length) {
      fail(`[BLUEPRINT_SHOT_MISMATCH] ${label}: BLUEPRINT lists ${parsedRows.length} shots but story.ts declares ${shotIds.length} shots.`);
    }
  }

  if (Array.isArray(wordsJson) && wordsJson.length > 0) {
    for (const row of parsedRows) {
      if (!row.span) continue;
      const tA = row.span.a / FPS;
      const tB = row.span.b / FPS;
      const midWords = wordsJson.filter((w) => ((w.s + w.e) / 2) >= tA && ((w.s + w.e) / 2) <= tB && w.speaker);
      const dialogueSpeakers = [...new Set(midWords.map((w) => w.speaker).filter((sp) => !/^narr?ator$/i.test(sp)))];
      for (const sp of dialogueSpeakers) {
        const spNorm = sp.toLowerCase().replace(/_/g, "[_ ]");
        if (!new RegExp(spNorm).test(row.speakText) && !new RegExp(spNorm).test(row.actionText)) {
          fail(`[BLUEPRINT_SPEAKER_OMISSION] ${label} Shot ${row.id} (f${row.span.a}-${row.span.b}): dialogue speaker '${sp}' speaks in voice/words.json during this shot but is missing from the blueprint row!`);
        }
      }
      if (dialogueSpeakers.length === 0 && midWords.some((w) => /^narr?ator$/i.test(w.speaker))) {
        if (!/(narrator|narator|vox|off-screen|offscreen)/i.test(row.speakText)) {
          warn(`${label} Shot ${row.id}: words.json is narrator-only here; note 'narrator' explicitly in Speaker column.`);
        }
      }
    }
  }

  return { failures, warnings, shotCount: parsedRows.length };
}

function selfTest() {
  const goodRows = Array.from({ length: 8 }, (_, i) =>
    `| ${i + 1} | f${i * 60}-f${(i + 1) * 60} | narrator: contoh narasi shot ${i + 1} | Dani berkendara maju ke depan kamera | Semua karakter non-pembicara mouth='dash' tertutup | followTrackShot, cut, DoF f${i * 60} pada Dani |`
  ).join("\n");
  const goodMd = `# Blueprint Test\n\n## Shot Synchronization Matrix\n\n| Shot | Time / Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |\n| --- | --- | --- | --- | --- | --- |\n${goodRows}\n`;
  const okRes = validateBlueprintText(goodMd);
  assert.equal(okRes.failures.length, 0, `Valid blueprint must pass, got: ${okRes.failures.join("; ")}`);

  const badMd = goodMd.replace("mouth='dash' tertutup", "bebas");
  const badRes = validateBlueprintText(badMd);
  assert.ok(badRes.failures.some((f) => f.includes("[BLUEPRINT_INCOMPLETE]")), "Missing closed mouth rule must fail [BLUEPRINT_INCOMPLETE]");

  const omittedSp = validateBlueprintText(goodMd, {
    wordsJson: [{ word: "Mas", s: 0.5, e: 0.8, speaker: "bagas" }],
  });
  assert.ok(omittedSp.failures.some((f) => f.includes("[BLUEPRINT_SPEAKER_OMISSION]")), "Omitted speaker must fail [BLUEPRINT_SPEAKER_OMISSION]");
  console.log("[BLUEPRINT SELF-TEST PASS] Matrix completeness, closed-mouth check, and words.json speaker check verified.");
}

export function runCli(argv = process.argv.slice(2)) {
  const arg = argv[0];
  if (!arg) {
    console.error("Usage: node scripts/qa_blueprint.mjs <src/series/<slug> | BLUEPRINT.md> [--self-test]");
    return 2;
  }
  if (arg === "--self-test") {
    selfTest();
    return 0;
  }
  const resolved = path.resolve(arg);
  const bpPath = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? path.join(resolved, "BLUEPRINT.md")
    : resolved;
  if (!fs.existsSync(bpPath)) {
    console.error(`[BLUEPRINT_INCOMPLETE] Missing ${bpPath} — create BLUEPRINT.md BEFORE writing world/story code (L118).`);
    return 1;
  }
  const epDir = path.dirname(bpPath);
  const storyPath = path.join(epDir, "story.ts");
  const wordsPath = path.join(epDir, "voice", "words.json");
  const md = fs.readFileSync(bpPath, "utf8");
  const storyText = fs.existsSync(storyPath) ? fs.readFileSync(storyPath, "utf8") : null;
  const wordsJson = fs.existsSync(wordsPath) ? JSON.parse(fs.readFileSync(wordsPath, "utf8")) : null;

  const { failures, warnings, shotCount } = validateBlueprintText(md, {
    storyText,
    wordsJson,
    label: path.relative(process.cwd(), bpPath),
  });
  for (const w of warnings) console.warn(`[BLUEPRINT WARN] ${w}`);
  for (const f of failures) console.error(`[BLUEPRINT FAIL] ${f}`);
  if (failures.length > 0) return 1;
  console.log(`[BLUEPRINT PASS] ${path.relative(process.cwd(), bpPath)}: ${shotCount} shots verified against speakers, closed mouths, and DoF targets.`);
  return 0;
}

const isMain = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (isMain) {
  process.exit(runCli(process.argv.slice(2)));
}
