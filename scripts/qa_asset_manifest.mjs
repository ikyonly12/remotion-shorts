#!/usr/bin/env node
/**
 * [ASSET_MANIFEST] — asset provenance gate + texture-sheet registry check.
 *
 * WHY (P0-4, serapan mekanik Stikman-3D kit/assets.py — TANPA gambar/code
 * mereka): asset CC0 kita tersebar (public/models/MANIFEST.json,
 * public/sfx/MANIFEST.json, verified_props) tanpa satu registry yang
 * memaksa alias+use+authors+license+source+tile_m+hash. Cacat flat/
 * lisensi-tidak-jelas berulang karena tidak ada yang memaksa. Pola
 * manifest mereka bagus, tapi verify mereka TIDAK memverifikasi: docstring
 * menjanjikan cek md5, implementasinya hanya cek file ada
 * (stikman-parts/5-render-asset-skill.md §2.2). Gate ini memperbaiki itu:
 * hash sha256 dihitung SUNGGUHAN dari file di disk.
 *
 * BEDA DENGAN qa_material_map.mjs (audit, jangan duplikasi): gate itu
 * mem-parse literal material di world.ts (flat/tidak ber-map). Gate ini
 * tidak menyentuh world.ts sama sekali — ia memvalidasi MANIFEST asset
 * (provenans: siapa penulisnya, lisensi apa, dari mana, skala fisik
 * berapa, file-nya masih sama persis atau tidak) + registry sheet
 * config/texture_sheets.json. Keduanya komplementer.
 *
 * ATURAN FAIL (mode --manifest, skema kita):
 *   [ASSET_FIELD_MISSING]  alias/use/authors/license/source/file/hash kosong
 *   [ASSET_LICENSE_EMPTY]  lisensi kosong / "unknown" / "see License.txt"
 *                          (pola Kenney mereka yang tidak menolak apa pun)
 *   [ASSET_FILE_MISSING]   file di manifest tidak ada di disk
 *   [ASSET_HASH_MISMATCH]  sha256 file != hash tercatat (verify sungguhan)
 *   [ASSET_TILE_M_MISSING] type texture/sheet/pbr tanpa tile_m > 0
 *                          (lebar riil satu tile dalam meter)
 *   [ASSET_ALIAS_DUP]      alias ganda
 *   [ASSET_PATH_UNSAFE]    path absolut / ".." / drive-letter (traversal)
 * Asset hilang = FAIL sebelum render, BUKAN fallback material prosedural
 * flat (fallback mereka bertabrakan dengan aturan tekstur user).
 *
 * MODE DEFAULT (tanpa argumen): validasi registry texture_sheets.json +
 * inventaris manifest existing repo (public/models/MANIFEST.json,
 * public/sfx/MANIFEST.json). Manifest existing memakai skema lama (belum
 * ada hash/authors/use/tile_m) — itu dilaporkan jujur sebagai
 * [ASSET_MANIFEST_GAPS] WARN, bukan PASS diam-diam dan bukan FAIL yang
 * memblokir semua episode lama. Tapi cacat riil di manifest existing
 * (file hilang, lisensi kosong) tetap FAIL. --strict menaikkan gaps
 * legacy jadi FAIL (untuk wiring episode baru oleh koordinator).
 *
 * Usage:
 *   node scripts/qa_asset_manifest.mjs                 registry + inventaris
 *   node scripts/qa_asset_manifest.mjs --strict        gaps legacy = FAIL
 *   node scripts/qa_asset_manifest.mjs --manifest <p>  validasi skema kita
 *   node scripts/qa_asset_manifest.mjs --hash <file>   cetak sha256 (isi manifest)
 *   node scripts/qa_asset_manifest.mjs --self-test     fixture temp PASS+FAIL
 * Exit: 0 PASS, 1 FAIL, 2 usage error.
 * Exported runCli(argv) for preflight_unified.mjs (wiring = koordinator).
 *
 * Skema manifest kita:
 *   { "assets": [ { "alias": "brick_wall_cc0", "type": "texture",
 *       "use": "dinding bata musala", "authors": ["..."],
 *       "license": "CC0-1.0", "source": "https://...",
 *       "file": "public/pbr/brick/diffuse.jpg", "tile_m": 2.9,
 *       "sha256": "<64 hex>" } ] }
 *   Bentuk objek { "assets": { "<alias>": {...} } } juga diterima.
 *   tile_m wajib untuk type texture/sheet/pbr; opsional untuk model/sfx.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEXTURE_TYPES = new Set(["texture", "sheet", "pbr"]);
const BAD_LICENSES = new Set(["", "unknown", "see license.txt", "see license", "n/a", "-"]);

export function sha256File(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

const isBlank = (v) =>
  v === undefined || v === null || (typeof v === "string" && v.trim() === "") ||
  (Array.isArray(v) && v.length === 0);

/** Normalise both manifest shapes to a list of entries with alias filled. */
export function manifestEntries(doc) {
  const assets = doc?.assets;
  if (Array.isArray(assets)) return assets;
  if (assets && typeof assets === "object")
    return Object.entries(assets).map(([alias, e]) => ({ ...e, alias: e?.alias ?? alias }));
  return null;
}

/**
 * Validate one manifest in OUR schema. rootDir resolves entry.file.
 * Returns { failures: string[], checked: number }.
 */
export function validateManifest(doc, rootDir) {
  const failures = [];
  const entries = manifestEntries(doc);
  if (!entries) return { failures: ["[ASSET_MANIFEST_SHAPE] no assets[] / assets{} in manifest"], checked: 0 };
  const seen = new Set();
  for (const e of entries) {
    const alias = typeof e?.alias === "string" ? e.alias.trim() : "";
    const tag = alias || "(no alias)";
    if (!alias) failures.push("[ASSET_FIELD_MISSING] entry without alias");
    else if (seen.has(alias)) failures.push(`[ASSET_ALIAS_DUP] ${alias}`);
    else seen.add(alias);
    for (const field of ["use", "authors", "source", "file"]) {
      if (isBlank(e?.[field])) failures.push(`[ASSET_FIELD_MISSING] ${tag}: ${field} kosong`);
    }
    const license = typeof e?.license === "string" ? e.license.trim() : "";
    if (BAD_LICENSES.has(license.toLowerCase()))
      failures.push(`[ASSET_LICENSE_EMPTY] ${tag}: license "${e?.license ?? ""}" tidak menyatakan grant apa pun`);
    if (TEXTURE_TYPES.has(String(e?.type ?? "").toLowerCase())) {
      if (!(typeof e.tile_m === "number" && e.tile_m > 0))
        failures.push(`[ASSET_TILE_M_MISSING] ${tag}: type ${e.type} wajib tile_m > 0 (meter per tile)`);
    }
    const hash = typeof e?.sha256 === "string" ? e.sha256.trim().toLowerCase() : "";
    if (!/^[0-9a-f]{64}$/.test(hash)) {
      failures.push(`[ASSET_FIELD_MISSING] ${tag}: sha256 kosong/bukan 64 hex`);
      continue;
    }
    if (isBlank(e?.file)) continue;
    const rel = String(e.file);
    if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..") || /^[a-zA-Z]:/.test(rel)) {
      failures.push(`[ASSET_PATH_UNSAFE] ${tag}: file "${rel}"`);
      continue;
    }
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      failures.push(`[ASSET_FILE_MISSING] ${tag}: ${rel} tidak ada di disk`);
      continue;
    }
    const actual = sha256File(abs);
    if (actual !== hash)
      failures.push(`[ASSET_HASH_MISMATCH] ${tag}: ${rel} sha256 ${actual.slice(0, 12)}… != tercatat ${hash.slice(0, 12)}…`);
  }
  return { failures, checked: entries.length };
}

/** Validate config/texture_sheets.json registry shape + numbers. */
export function validateSheetRegistry(doc) {
  const failures = [];
  const sheets = doc?.sheets;
  if (!sheets || typeof sheets !== "object")
    return { failures: ["[TEXTURE_SHEET_REGISTRY] config/texture_sheets.json tanpa sheets{}"], checked: 0 };
  const clamp = doc?.mapping?.tint?.gain_clamp;
  if (!(Array.isArray(clamp) && clamp.length === 2 && clamp[0] > 0 && clamp[0] < 1 && clamp[1] > 1))
    failures.push("[TEXTURE_SHEET_REGISTRY] mapping.tint.gain_clamp harus [0<x<1, y>1] (analis: [0.3, 2.8])");
  if (doc?.mapping?.repeat !== "mirror")
    failures.push('[TEXTURE_SHEET_REGISTRY] mapping.repeat harus "mirror" (MirroredRepeatWrapping, tanpa seam)');
  for (const [name, s] of Object.entries(sheets)) {
    if (!(typeof s?.sheet_m === "number" && s.sheet_m > 0 && s.sheet_m <= 20))
      failures.push(`[TEXTURE_SHEET_SCALE] ${name}: sheet_m ${s?.sheet_m} tidak masuk akal (meter per sheet)`);
    if (isBlank(s?.surface) || isBlank(s?.use))
      failures.push(`[TEXTURE_SHEET_REGISTRY] ${name}: surface/use kosong`);
    for (const k of ["contrast", "saturation", "brightness"]) {
      const v = s?.calm?.[k];
      if (v !== undefined && !(typeof v === "number" && v > 0 && v <= 2))
        failures.push(`[TEXTURE_SHEET_REGISTRY] ${name}: calm.${k} ${v} di luar (0, 2]`);
    }
  }
  return { failures, checked: Object.keys(sheets).length };
}

/**
 * Inventory the repo's pre-existing manifests (legacy schema). Real defects
 * (missing file, empty license) are failures; missing new-schema fields
 * (hash/authors/use/tile_m) are gaps — WARN by default, FAIL with strict.
 */
export function inventoryLegacy(rootDir) {
  const failures = [];
  const gaps = [];
  const lines = [];
  const modelsPath = path.join(rootDir, "public/models/MANIFEST.json");
  if (fs.existsSync(modelsPath)) {
    const doc = JSON.parse(fs.readFileSync(modelsPath, "utf8"));
    const models = doc.models ?? {};
    let missing = 0, noLicense = 0;
    for (const [alias, e] of Object.entries(models)) {
      if (isBlank(e.license)) { noLicense++; failures.push(`[ASSET_LICENSE_EMPTY] models/${alias}`); }
      if (isBlank(e.path) || !fs.existsSync(path.join(rootDir, "public", e.path ?? ""))) {
        missing++; failures.push(`[ASSET_FILE_MISSING] models/${alias}: public/${e.path}`);
      }
    }
    const pbr = Array.isArray(doc.pbr) ? doc.pbr.length : Object.keys(doc.pbr ?? {}).length;
    const hdris = Array.isArray(doc.hdris) ? doc.hdris.length : Object.keys(doc.hdris ?? {}).length;
    const decals = Object.keys(doc.decals ?? {}).length;
    lines.push(`public/models/MANIFEST.json: ${Object.keys(models).length} models, ${pbr} pbr, ${hdris} hdris, ${decals} decals (schema ${doc.schema_version ?? "?"})`);
    gaps.push("models manifest: belum ada alias-use/authors-per-asset/tile_m/sha256 (hanya path/source/license/res/bytes) — migrasi ke skema kita sebelum wiring strict");
    if (missing || noLicense) lines.push(`  cacat riil: ${missing} file hilang, ${noLicense} lisensi kosong`);
  } else {
    gaps.push("public/models/MANIFEST.json tidak ada");
  }
  const sfxPath = path.join(rootDir, "public/sfx/MANIFEST.json");
  if (fs.existsSync(sfxPath)) {
    const doc = JSON.parse(fs.readFileSync(sfxPath, "utf8"));
    const sounds = doc.sounds ?? {};
    let missing = 0, noLicense = 0;
    for (const [alias, e] of Object.entries(sounds)) {
      if (isBlank(e.license)) { noLicense++; failures.push(`[ASSET_LICENSE_EMPTY] sfx/${alias}`); }
      if (isBlank(e.file) || !fs.existsSync(path.join(rootDir, e.file ?? ""))) {
        missing++; failures.push(`[ASSET_FILE_MISSING] sfx/${alias}: ${e.file}`);
      }
    }
    lines.push(`public/sfx/MANIFEST.json: ${Object.keys(sounds).length} sounds (schema ${doc.schema_version ?? "?"})`);
    gaps.push("sfx manifest: sudah ada license/creator/source_url, belum ada use/sha256");
    if (missing || noLicense) lines.push(`  cacat riil: ${missing} file hilang, ${noLicense} lisensi kosong`);
  } else {
    gaps.push("public/sfx/MANIFEST.json tidak ada");
  }
  return { failures, gaps, lines };
}

function selfTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qa-asset-manifest-"));
  const results = [];
  const check = (name, cond) => results.push({ name, ok: !!cond });
  try {
    fs.mkdirSync(path.join(dir, "tex"), { recursive: true });
    const texAbs = path.join(dir, "tex/brick.jpg");
    fs.writeFileSync(texAbs, "fake-brick-bytes");
    const good = {
      alias: "brick_cc0", type: "texture", use: "dinding bata musala",
      authors: ["Contoh Author"], license: "CC0-1.0",
      source: "https://example.invalid/brick", file: "tex/brick.jpg",
      tile_m: 2.9, sha256: sha256File(texAbs),
    };
    const run = (entries) => validateManifest({ assets: entries }, dir).failures;
    check("PASS manifest valid (hash sungguhan cocok)", run([good]).length === 0);
    check("PASS bentuk objek assets{}", validateManifest({ assets: { brick_cc0: { ...good, alias: undefined } } }, dir).failures.length === 0);
    check("FAIL file hilang", run([{ ...good, file: "tex/hilang.jpg" }]).some((f) => f.includes("ASSET_FILE_MISSING")));
    fs.writeFileSync(texAbs, "bytes-berubah-setelah-manifest-ditulis");
    check("FAIL hash beda (verify sungguhan, bukan cek-ada)", run([good]).some((f) => f.includes("ASSET_HASH_MISMATCH")));
    fs.writeFileSync(texAbs, "fake-brick-bytes");
    check("FAIL lisensi kosong", run([{ ...good, license: "" }]).some((f) => f.includes("ASSET_LICENSE_EMPTY")));
    check("FAIL lisensi 'see License.txt'", run([{ ...good, license: "see License.txt" }]).some((f) => f.includes("ASSET_LICENSE_EMPTY")));
    check("FAIL texture tanpa tile_m", run([{ ...good, tile_m: undefined }]).some((f) => f.includes("ASSET_TILE_M_MISSING")));
    check("FAIL alias ganda", run([good, { ...good }]).some((f) => f.includes("ASSET_ALIAS_DUP")));
    check("FAIL authors/use/source kosong", run([{ ...good, authors: [], use: "", source: "" }]).filter((f) => f.includes("ASSET_FIELD_MISSING")).length === 3);
    check("FAIL path traversal", run([{ ...good, file: "../keluar.jpg" }]).some((f) => f.includes("ASSET_PATH_UNSAFE")));
    check("FAIL sha256 bukan 64 hex", run([{ ...good, sha256: "abc" }]).some((f) => f.includes("sha256")));
    const reg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "config/texture_sheets.json"), "utf8"));
    const regResult = validateSheetRegistry(reg);
    check(`PASS registry texture_sheets.json riil (${regResult.checked} sheet)`, regResult.failures.length === 0);
    check("FAIL registry sheet_m rusak", validateSheetRegistry({ mapping: reg.mapping, sheets: { brick: { sheet_m: 0, surface: "wall", use: "x" } } }).failures.length > 0);
    check("FAIL registry repeat bukan mirror", validateSheetRegistry({ mapping: { ...reg.mapping, repeat: "repeat" }, sheets: reg.sheets }).failures.length > 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  let failed = 0;
  for (const r of results) {
    console.log(`${r.ok ? "ok" : "NOT OK"} - ${r.name}`);
    if (!r.ok) failed++;
  }
  console.log(failed === 0
    ? `[ASSET_MANIFEST] self-test PASS ${results.length}/${results.length}`
    : `[ASSET_MANIFEST] self-test FAIL ${failed}/${results.length}`);
  return failed === 0 ? 0 : 1;
}

export function runCli(argv) {
  const args = argv.slice(2);
  if (args.includes("--self-test")) return selfTest();
  const hashIdx = args.indexOf("--hash");
  if (hashIdx >= 0) {
    const file = args[hashIdx + 1];
    if (!file || !fs.existsSync(file)) { console.error("usage: --hash <file>"); return 2; }
    console.log(sha256File(path.resolve(file)));
    return 0;
  }
  const manifestIdx = args.indexOf("--manifest");
  if (manifestIdx >= 0) {
    const file = args[manifestIdx + 1];
    if (!file || !fs.existsSync(file)) { console.error("usage: --manifest <path>"); return 2; }
    const doc = JSON.parse(fs.readFileSync(file, "utf8"));
    const { failures, checked } = validateManifest(doc, REPO_ROOT);
    for (const f of failures) console.log(`FAIL ${f}`);
    console.log(failures.length === 0
      ? `[ASSET_MANIFEST] PASS ${checked} asset terverifikasi (lisensi + file + sha256 sungguhan)`
      : `[ASSET_MANIFEST] FAIL ${failures.length} masalah di ${checked} asset — perbaiki manifest/asset, JANGAN fallback flat`);
    return failures.length === 0 ? 0 : 1;
  }
  const strict = args.includes("--strict");
  const regPath = path.join(REPO_ROOT, "config/texture_sheets.json");
  const reg = validateSheetRegistry(JSON.parse(fs.readFileSync(regPath, "utf8")));
  for (const f of reg.failures) console.log(`FAIL ${f}`);
  console.log(`[TEXTURE_SHEET] registry ${reg.checked} sheet: ${reg.failures.length === 0 ? "PASS" : "FAIL"}`);
  const inv = inventoryLegacy(REPO_ROOT);
  for (const l of inv.lines) console.log(`[ASSET_INVENTORY] ${l}`);
  for (const g of inv.gaps) console.log(`${strict ? "FAIL" : "WARN"} [ASSET_MANIFEST_GAPS] ${g}`);
  for (const f of inv.failures) console.log(`FAIL ${f}`);
  const failCount = reg.failures.length + inv.failures.length + (strict ? inv.gaps.length : 0);
  console.log(failCount === 0
    ? `[ASSET_MANIFEST] PASS (registry + inventaris; gaps legacy ${inv.gaps.length} WARN — migrasi sebelum --strict)`
    : `[ASSET_MANIFEST] FAIL ${failCount} masalah${strict ? " (strict)" : ""}`);
  return failCount === 0 ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runCli(process.argv));
}
