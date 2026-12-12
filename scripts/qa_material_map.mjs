#!/usr/bin/env node
/**
 * [MATERIAL_MAP] — no flat untextured material may enter the visual.
 *
 * User rule (2026-12-10 13:17-13:19 WIB): "jangan ada objek yang masuk ke
 * visual tanpa tekstur dan low-effort low-poly — HARUS BERTEKSTUR SEMUA,
 * tanpa kecuali, jangan ada yang flat."
 *
 * qa_texture.mjs enforces this for declared HERO props only (texture
 * evidence near the prop id in world.ts). It cannot see a flat material
 * that is not a hero prop: Season C HEAD ships makePBRMat({key, color})
 * with NO map/triplet for the musala dome, menara top, tanah, window
 * frame, sandal fallback, tasbih cord, ... (9-21 per episode, measured
 * 2026-12-12). makePBRMat's `key` does NOT generate a map (src/core/
 * pbr.ts: map = opts.map ?? triplet?.map ?? null) — key+color = flat.
 *
 * This gate parses every material construction in world.ts + props.ts
 * (balanced-brace object literal) and FAILs [MATERIAL_NO_MAP] when the
 * literal carries no map/triplet/normalMap/roughnessMap/worldDirt and is
 * not an honest non-surface material:
 *   - transparent: true / opacity < 1   (glass, glow, beams, haze)
 *   - emissive                          (lamp bulbs, lit windows)
 *   - MeshBasicMaterial with fog: false (sky/moon/backdrop cards)
 * A deliberate exception is declared per episode in story.ts:
 *   export const TEXTURE_FLAT_WAIVERS = [{ key: "adi_finial", reason: "..." }];
 * A waiver without a reason is ignored (still FAILs); a waiver that
 * matches nothing warns as unused. Waived materials are reported as
 * [MATERIAL_NO_MAP WAIVED], never a silent PASS (WPS-waiver precedent).
 *
 * Honest limits: this checks the material LITERAL, not the rendered
 * surface. A map can still be flat DATA (qa_texture [TEXTURE_FLAT_DATA]
 * covers hero props), a GLB can ship untextured submeshes (placeCC0Model
 * is not parsed here), and a material built in src/core helpers is out
 * of scope. Static PASS != textured on screen; Stage 6.5 full watch
 * remains the proof.
 *
 * Usage:
 *   node scripts/qa_material_map.mjs --slug <slug>
 *   node scripts/qa_material_map.mjs --self-test
 * Exit: 0 PASS, 1 FAIL, 3 SKIP (no world.ts), 2 usage error.
 * Exported runCli(argv) for preflight_unified.mjs.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");

/** Balanced-brace object literals passed to material constructors. */
export function parseMaterials(src) {
  const clean = stripComments(src);
  const out = [];
  const re = /(makePBRMat|new\s+THREE\.Mesh(?:Standard|Basic|Lambert|Phong)Material)\s*\(\s*\{/g;
  let m;
  while ((m = re.exec(clean))) {
    let i = re.lastIndex - 1;
    let depth = 0;
    let j = i;
    for (; j < clean.length; j++) {
      if (clean[j] === "{") depth++;
      else if (clean[j] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    const body = clean.slice(i, j + 1);
    const line = clean.slice(0, m.index).split("\n").length;
    const keyM = body.match(/key\s*:\s*(?:"([^"]+)"|`([^`]+)`)/);
    out.push({ kind: m[1].replace(/\s+/g, " "), body, line, key: keyM ? keyM[1] || keyM[2] : null });
    re.lastIndex = j + 1;
  }
  return out;
}

export function isFlat(mat) {
  const b = mat.body;
  if (/\bmap\s*:|\btriplet\b|\bnormalMap\s*:|\broughnessMap\s*:|\bworldDirt\b/.test(b)) return false;
  if (/transparent\s*:\s*true/.test(b)) return false;
  const op = b.match(/opacity\s*:\s*([\d.]+)/);
  if (op && Number(op[1]) < 1) return false;
  if (/\bemissive\b/.test(b)) return false;
  if (/MeshBasicMaterial/.test(mat.kind) && /fog\s*:\s*false/.test(b)) return false;
  return true;
}

function readWaivers(epDir) {
  const storyPath = path.join(epDir, "story.ts");
  if (!fs.existsSync(storyPath)) return [];
  const clean = stripComments(fs.readFileSync(storyPath, "utf8"));
  const m = clean.match(/TEXTURE_FLAT_WAIVERS\s*=\s*\[([\s\S]*?)\n\]/);
  if (!m) return [];
  return [...m[1].matchAll(/\{([^}]*)\}/g)].map((e) => {
    const key = e[1].match(/key\s*:\s*["']([^"']+)["']/);
    const reason = e[1].match(/reason\s*:\s*["']([^"']+)["']/);
    return { key: key ? key[1] : null, reason: reason ? reason[1] : null, used: false };
  });
}

export function checkEpisode({ slug, root = REPO_ROOT }) {
  const epDir = path.join(root, "src/series", slug);
  const files = ["world.ts", "props.ts"].filter((f) => fs.existsSync(path.join(epDir, f)));
  if (!files.length) return { code: 3, fails: [], warns: [`[MATERIAL_MAP SKIP] ${slug}: no world.ts/props.ts`] };
  const waivers = readWaivers(epDir);
  const fails = [];
  const warns = [];
  let total = 0;
  let flat = 0;
  for (const f of files) {
    const mats = parseMaterials(fs.readFileSync(path.join(epDir, f), "utf8"));
    total += mats.length;
    for (const mat of mats) {
      if (!isFlat(mat)) continue;
      flat++;
      const w = mat.key && waivers.find((x) => x.key === mat.key && x.reason);
      if (w) {
        w.used = true;
        warns.push(`[MATERIAL_NO_MAP WAIVED] ${slug}/${f}:${mat.line} key="${mat.key}" — ${w.reason}`);
      } else {
        fails.push(`[MATERIAL_NO_MAP] ${slug}/${f}:${mat.line} ${mat.kind} ${mat.body.replace(/\s+/g, " ").slice(0, 110)} — material tanpa map/triplet = flat (aturan user: semua bertekstur, tanpa kecuali). Beri triplet/map (ctex+canvasToPBRMaps) atau deklarasikan TEXTURE_FLAT_WAIVERS {key, reason} di story.ts.`);
      }
    }
  }
  for (const w of waivers) {
    if (w.key && !w.reason) warns.push(`[MATERIAL_MAP] ${slug}: TEXTURE_FLAT_WAIVERS key="${w.key}" has no reason — ignored`);
    else if (w.key && !w.used) warns.push(`[MATERIAL_MAP] ${slug}: TEXTURE_FLAT_WAIVERS key="${w.key}" matches no flat material — unused waiver`);
  }
  return { code: fails.length ? 1 : 0, fails, warns, total, flat };
}

function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-material-map-"));
  const dir = path.join(tmp, "src/series/fixture-ep");
  fs.mkdirSync(dir, { recursive: true });
  // Bug lama: kubah + sandal fallback flat (pola Season C HEAD).
  fs.writeFileSync(path.join(dir, "world.ts"), `
    const domeMat = makePBRMat({ key: "dome", color: "#2e5a4a", metalness: 0.4, roughness: 0.35 });
    const sandalFb = makePBRMat({ key: "sandal_fb", color: "#1c5fa8", roughness: 0.8 });
    const wallMat = makePBRMat({ key: "wall", color: "#e8dcc0", triplet, roughness: 0.9 });
    const glass = new THREE.MeshStandardMaterial({ color: "#cfe4f2", transparent: true, opacity: 0.18 });
    const moon = new THREE.MeshBasicMaterial({ color: "#d8e0f0", fog: false });
  `);
  fs.writeFileSync(path.join(dir, "story.ts"), `export const X = 1;\n`);
  const bad = checkEpisode({ slug: "fixture-ep", root: tmp });
  if (bad.code !== 1 || bad.fails.length !== 2) throw new Error(`self-test: flat fixture must FAIL x2, got code=${bad.code} fails=${bad.fails.length}\n${bad.fails.join("\n")}`);
  // Kasus benar: semua bertekstur / non-surface jujur.
  fs.writeFileSync(path.join(dir, "world.ts"), `
    const domeMat = makePBRMat({ key: "dome", color: "#2e5a4a", triplet: domeTriplet, roughness: 0.35 });
    const wallMat = makePBRMat({ key: "wall", map: wallTex, roughness: 0.9 });
    const glass = new THREE.MeshStandardMaterial({ color: "#cfe4f2", transparent: true, opacity: 0.18 });
    const bulb = new THREE.MeshStandardMaterial({ color: "#fff2cc", emissive: "#ffca7a", emissiveIntensity: 2 });
  `);
  const good = checkEpisode({ slug: "fixture-ep", root: tmp });
  if (good.code !== 0) throw new Error(`self-test: textured fixture must PASS, got:\n${good.fails.join("\n")}`);
  // Waiver beralasan dilaporkan WAIVED, bukan PASS diam-diam.
  fs.writeFileSync(path.join(dir, "world.ts"), `const finial = makePBRMat({ key: "finial", color: "#c9a227", metalness: 1.0, roughness: 0.25 });\n`);
  fs.writeFileSync(path.join(dir, "story.ts"), `export const TEXTURE_FLAT_WAIVERS = [\n  { key: "finial", reason: "logam poles 4cm, map tidak terbaca di framing mana pun" },\n];\n`);
  const waived = checkEpisode({ slug: "fixture-ep", root: tmp });
  if (waived.code !== 0 || !waived.warns.some((w) => w.includes("WAIVED"))) throw new Error(`self-test: reasoned waiver must pass as WAIVED, got code=${waived.code} warns=${waived.warns.join(" | ")}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("[MATERIAL_MAP SELF-TEST PASS] flat dome+sandal-fallback fixture FAIL x2 [MATERIAL_NO_MAP]; textured/glass/emissive fixture PASS; reasoned waiver reported WAIVED.");
  return 0;
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();
  const slugIdx = argv.indexOf("--slug");
  const slug = slugIdx >= 0 ? argv[slugIdx + 1] : argv.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: node scripts/qa_material_map.mjs --slug <slug> | --self-test");
    return 2;
  }
  const res = checkEpisode({ slug });
  for (const w of res.warns) console.log(w);
  for (const f of res.fails) console.error(f);
  if (res.code === 3) console.log(`[MATERIAL_MAP SKIP] ${slug} — explicit skip, not a pass`);
  else console.log(`[MATERIAL_MAP] ${slug}: ${res.total} material(s), ${res.flat} flat, ${res.code === 0 ? "PASS" : `FAIL ${res.fails.length}`}`);
  return res.code;
}

if (Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(runCli());
}
