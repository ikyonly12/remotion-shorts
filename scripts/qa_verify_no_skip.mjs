#!/usr/bin/env node
/**
 * [VERIFY_NO_SKIP] — W-3 (preflight-perfect-spec §3.1, riset §2.2 titik buta #8).
 *
 * "Hijau" hari ini bisa berarti "di-skip", bukan "diperiksa": `qa_breakdown`
 * warn+skip bila evaluator gagal, `qa_camera` G2–G6 numerik hanya warning,
 * `prebuild_probe` advisory. Gate ini menutup lubang itu dengan kontrak:
 *
 *   Setiap gate melaporkan { checked: n, skipped: [{ reason }] }.
 *   Gate yang me-skip input UTAMANYA (evaluator gagal, `world.ts` tidak
 *   ditemukan, ...) mengembalikan exit code 3 = SKIP — bukan 0.
 *   Preflight mengembalikan 1 (FAIL) bila ada REQUIRED gate yang SKIP,
 *   kecuali skip itu dideklarasikan di waiver episode dengan alasan.
 *
 * Kontrak exit code: 0 = PASS (semua input utama diperiksa), 1 = FAIL,
 * 2 = error pemakaian/eksekusi, 3 = SKIP (input utama dilewati).
 *
 * Waiver episode (pola sama seperti [BREAKDOWN]/[ACTING_WPS] — regex atas
 * story.ts, file TIDAK pernah dieksekusi):
 *   export const VERIFY_NO_SKIP_WAIVER = {
 *     reason: "…alasan kenapa gate ini boleh skip di episode ini…",
 *     gates: ["qa_breakdown"],
 *   };
 * Waiver tanpa reason diabaikan (tetap FAIL); skip yang di-waive dilaporkan
 * sebagai WAIVED dengan alasan, tidak pernah sebagai PASS diam-diam.
 *
 * Integrasi ke preflight_unified.mjs DITAHAN — lihat patch di
 * ~/workspace/scratch-workflow/patch-verify-no-skip.patch.
 *
 *   node scripts/qa_verify_no_skip.mjs --slug <slug>   # cek input utama episode
 *   node scripts/qa_verify_no_skip.mjs --self-test     # self-test (tanpa fixture repo)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const EXIT_PASS = 0;
export const EXIT_FAIL = 1;
export const EXIT_USAGE = 2;
export const EXIT_SKIP = 3;

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// --- Kontrak per-gate -------------------------------------------------------
/**
 * Klasifikasi hasil satu gate menjadi exit code.
 * @param {{gate: string, checked?: number, skipped?: {reason: string}[],
 *   primarySkipped?: boolean}} outcome
 * primarySkipped = gate melewati input utamanya (evaluator gagal, world.ts
 * hilang, ...). checked === 0 + ada skip juga berarti input utama tidak
 * diperiksa sama sekali. Gate yang checked 0 tanpa skip (tidak ada yang
 * perlu diperiksa, mis. tanpa cutaway) tetap PASS.
 */
export function classifyGateOutcome({ gate, checked = 0, skipped = [], primarySkipped = false }) {
  if (primarySkipped || (checked === 0 && skipped.length > 0)) return EXIT_SKIP;
  return EXIT_PASS;
}

/** Satu baris laporan CHECKED vs SKIPPED untuk satu gate. */
export function formatGateLine({ name, code, checked = null, skipped = [] }) {
  const status = code === EXIT_SKIP ? "SKIP" : code === EXIT_FAIL ? "FAIL" : code === EXIT_PASS ? "PASS" : `ERROR(${code})`;
  const c = checked === null || checked === undefined ? "-" : String(checked);
  const s = skipped.length ? `${skipped.length} (${skipped.map((x) => x.reason).join("; ")})` : "0";
  return `[VERIFY_NO_SKIP] ${name}: checked=${c} skipped=${s} status=${status}`;
}

// --- Agregasi preflight (murni — bisa diuji terisolasi) ----------------------
/**
 * @param {{name: string, code: number, checked?: number,
 *   skipped?: {reason: string}[], required?: boolean}[]} results
 * @param {{waivers?: {reason: string, gates: string[]}[]}} opts
 * @returns {{exitCode: number, lines: string[], skipped: string[], waived: string[]}}
 * REQUIRED default true. SKIP pada gate required yang tidak di-waive -> FAIL.
 */
export function aggregateGateResults(results, { waivers = [] } = {}) {
  const lines = [];
  const skipped = [];
  const waived = [];
  let exitCode = EXIT_PASS;
  for (const r of results) {
    const required = r.required !== false;
    lines.push(formatGateLine(r));
    if (r.code === EXIT_FAIL) exitCode = EXIT_FAIL;
    if (r.code === EXIT_SKIP && required) {
      const w = waivers.find((x) => x && x.reason && (x.gates || []).includes(r.name));
      if (w) {
        waived.push(r.name);
        lines.push(`[VERIFY_NO_SKIP] ${r.name}: WAIVED — ${w.reason}`);
      } else {
        skipped.push(r.name);
        exitCode = EXIT_FAIL;
        lines.push(`[VERIFY_NO_SKIP] ${r.name}: SKIP on REQUIRED gate (no waiver) -> FAIL`);
      }
    }
  }
  return { exitCode, lines, skipped, waived };
}

// --- Waiver episode ---------------------------------------------------------
const WAIVER_DECL_RE = /export\s+const\s+VERIFY_NO_SKIP_WAIVER\s*=\s*\{/;
const WAIVER_REASON_RE = /reason\s*:\s*(?:"([^"\\]*)"|'([^'\\]*)')/;
const QUOTED_STR_RE = /"([^"\\]+)"|'([^'\\]+)'/g;

function waiverObjectBody(text) {
  const m = WAIVER_DECL_RE.exec(text);
  if (!m) return null;
  let i = m.index + m[0].length - 1; // di '{' pembuka
  let depth = 0;
  let quote = null;
  for (; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) return text.slice(m.index + m[0].length, i); }
  }
  return null; // unbalanced — fail closed
}

/** null = tidak ada deklarasi; { reason: "" } = dideklarasi tanpa alasan (diabaikan). */
export function parseVerifyNoSkipWaiver(text) {
  if (typeof text !== "string") return null;
  const body = waiverObjectBody(text);
  if (body === null) return null;
  const rm = WAIVER_REASON_RE.exec(body);
  const reason = (rm ? (rm[1] ?? rm[2] ?? "") : "").trim();
  const gm = /gates\s*:\s*\[([^\]]*)\]/.exec(body);
  const gates = gm ? [...gm[1].matchAll(QUOTED_STR_RE)].map((q) => q[1] ?? q[2]) : [];
  return { reason, gates };
}

/** Baca waiver dari story.ts episode (fail-closed: masalah baca = null). */
export function readVerifyNoSkipWaiver(epDir) {
  const p = path.join(epDir, "story.ts");
  if (!fs.existsSync(p)) return null;
  try { return parseVerifyNoSkipWaiver(fs.readFileSync(p, "utf-8")); } catch { return null; }
}

// --- Cek input utama episode (CLI gate ini sendiri) -------------------------
/** story.ts + world.ts = input utama; breakdown.ts = input sekunder. */
export function checkEpisodeInputs(epDir) {
  const checked = [];
  const skipped = [];
  let primarySkipped = false;
  for (const [file, primary] of [["story.ts", true], ["world.ts", true], ["breakdown.ts", false]]) {
    if (fs.existsSync(path.join(epDir, file))) checked.push(file);
    else { skipped.push({ reason: `${file} missing` }); if (primary) primarySkipped = true; }
  }
  return { checked: checked.length, skipped, primarySkipped };
}

export async function runCli(argv) {
  const args = argv.slice(2);
  if (args.includes("--self-test")) return selfTest();
  const slugIdx = args.indexOf("--slug");
  const slug = slugIdx >= 0 ? args[slugIdx + 1] : args.find((a) => !a.startsWith("--"));
  if (!slug) { console.error("Usage: node scripts/qa_verify_no_skip.mjs --slug <slug> | --self-test"); return EXIT_USAGE; }
  const epDir = path.join(REPO_ROOT, "src", "series", slug);
  const outcome = checkEpisodeInputs(epDir);
  const code = classifyGateOutcome({ gate: "qa_verify_no_skip", ...outcome });
  console.log(formatGateLine({ name: "qa_verify_no_skip", code, ...outcome }));
  if (code === EXIT_SKIP) console.error(`[VERIFY_NO_SKIP] ${slug}: primary input skipped — ${outcome.skipped.map((s) => s.reason).join(", ")}`);
  return code;
}

function selfTest() {
  const fails = [];
  const ok = (c, msg) => { if (!c) fails.push(msg); };
  // (1) Gate yang skip input utama -> exit 3 (fixture: dir tanpa world.ts).
  const noWorld = fs.mkdtempSync(path.join(os.tmpdir(), "vns-noworld-"));
  fs.writeFileSync(path.join(noWorld, "story.ts"), "export const SHOTS = [];\n");
  const o1 = checkEpisodeInputs(noWorld);
  ok(classifyGateOutcome({ gate: "g", ...o1 }) === EXIT_SKIP, "missing world.ts must classify SKIP (3)");
  ok(o1.skipped.some((s) => s.reason === "world.ts missing"), "missing world.ts must be listed as skipped");
  // (2) Gate yang memeriksa -> exit 0 (fixture lengkap).
  const full = fs.mkdtempSync(path.join(os.tmpdir(), "vns-full-"));
  for (const f of ["story.ts", "world.ts", "breakdown.ts"]) fs.writeFileSync(path.join(full, f), "export {};\n");
  const o2 = checkEpisodeInputs(full);
  ok(classifyGateOutcome({ gate: "g", ...o2 }) === EXIT_PASS, "complete inputs must classify PASS (0)");
  ok(o2.checked === 3 && o2.skipped.length === 0, "complete inputs must report checked=3 skipped=0");
  // (3) Agregasi terisolasi: SKIP required tanpa waiver -> FAIL (1).
  const agg1 = aggregateGateResults([
    { name: "qa_breakdown", code: EXIT_SKIP, checked: 0, skipped: [{ reason: "evaluator failed" }] },
    { name: "qa_camera", code: EXIT_PASS, checked: 12, skipped: [] },
  ]);
  ok(agg1.exitCode === EXIT_FAIL, "unwaived SKIP on required gate must aggregate to FAIL (1)");
  ok(agg1.skipped.includes("qa_breakdown"), "unwaived SKIP gate must be listed");
  // (4) Agregasi: SKIP yang di-waive dengan alasan -> PASS (0), dilaporkan WAIVED.
  const agg2 = aggregateGateResults(
    [{ name: "qa_breakdown", code: EXIT_SKIP, checked: 0, skipped: [{ reason: "evaluator failed" }] }],
    { waivers: [{ reason: "evaluator crash di CI, dunia sudah diperiksa manual", gates: ["qa_breakdown"] }] },
  );
  ok(agg2.exitCode === EXIT_PASS, "waived SKIP must aggregate to PASS (0)");
  ok(agg2.waived.includes("qa_breakdown") && agg2.lines.some((l) => l.includes("WAIVED")), "waived SKIP must be reported WAIVED with reason");
  // (5) Agregasi: waiver tanpa reason diabaikan; SKIP non-required tidak FAIL.
  const agg3 = aggregateGateResults(
    [{ name: "qa_breakdown", code: EXIT_SKIP, checked: 0, skipped: [{ reason: "evaluator failed" }] }],
    { waivers: [{ reason: "", gates: ["qa_breakdown"] }] },
  );
  ok(agg3.exitCode === EXIT_FAIL, "waiver without reason must be ignored (still FAIL)");
  const agg4 = aggregateGateResults([{ name: "prebuild_probe", code: EXIT_SKIP, checked: 0, skipped: [{ reason: "advisory" }], required: false }]);
  ok(agg4.exitCode === EXIT_PASS, "SKIP on non-required gate must not FAIL");
  // (6) Waiver parse: deklarasi penuh, tanpa deklarasi, tanpa reason.
  const w = parseVerifyNoSkipWaiver('export const VERIFY_NO_SKIP_WAIVER = {\n  reason: "evaluator crash",\n  gates: ["qa_breakdown", "qa_camera"],\n};');
  ok(w && w.reason === "evaluator crash" && w.gates.length === 2, "waiver parse must return reason + gates");
  ok(parseVerifyNoSkipWaiver("export const X = 1;") === null, "no declaration must parse to null");
  ok(parseVerifyNoSkipWaiver('export const VERIFY_NO_SKIP_WAIVER = { gates: ["qa_breakdown"] };').reason === "", "declaration without reason must parse to empty reason");
  fs.rmSync(noWorld, { recursive: true, force: true });
  fs.rmSync(full, { recursive: true, force: true });
  if (fails.length > 0) { console.log(`[VERIFY_NO_SKIP SELF-TEST] FAIL\n  - ${fails.join("\n  - ")}`); return EXIT_FAIL; }
  console.log("[VERIFY_NO_SKIP SELF-TEST] PASS (6 groups: skip-primary=3, checked=0, aggregate unwaived/waived/no-reason/non-required, waiver parse)");
  return EXIT_PASS;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli(process.argv).then(
    (code) => process.exit(code),
    (e) => { console.error(e); process.exit(EXIT_USAGE); },
  );
}
