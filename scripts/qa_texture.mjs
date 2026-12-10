#!/usr/bin/env node
/**
 * [TEXTURE_ENFORCEMENT] — texture gate. No untextured / low-effort flat
 * object may enter the visual. User rule (2026-12-10 13:17–13:19 WIB):
 * "harus bertekstur semua! gaboleh ada yang gaa! kaya flat gitu."
 *
 * Why this gate exists: the remake v2 stills checklist (2026-12-10 18:46)
 * went RED on texture: S11 sole flat, S23/S24 sandal wear unreadable,
 * while preflight was 28/28 GREEN. The "wear" was only ever a painted
 * oval: breakdown.ts claims "tumit menipis" (heel THINNED — a shape
 * claim) but world.ts implements it as a dark ellipse painted on a
 * 256x256 canvas (`wornFootbedMat`) on a thin overlay plane — the GLB
 * silhouette never changes. No gate ever asked "is there a texture
 * map at all?" or "does the claimed shape change exist as geometry?".
 * This gate asks — from code, without rendering.
 *
 * What it checks (static only, no render, no GPU):
 *   1. Every GLB under `public/models/` (or `--glb <path>`): parse the
 *      JSON chunk with a pure-Buffer parser. FAIL `[TEXTURE_MISSING]` if
 *      it has 0 images / 0 textures, no material with a baseColorTexture,
 *      no TEXCOORD_0 on any primitive, or any material that is flat
 *      baseColorFactor only. A GLB with maps must also carry UVs, or the
 *      maps cannot land on the surface.
 *   2. Texel density (WARN `[TEXTURE_LOW_TEXEL]`): map resolution /
 *      projected prop size in px at the given framing (size, distance,
 *      fov). Below 1 texel per screen pixel the map cannot resolve detail
 *      at that framing. Only runs when size/distance/fov are given.
 *   3. Claim-vs-geometry mismatch: a SHAPE claim in breakdown.ts
 *      ("tumit menipis", "thinned heel", "menipis" — a claim that the
 *      SHAPE changed) with no geometry implementation in world.ts
 *      (comment-stripped code: no thin/taper/deform/morph/vertex edit)
 *      is FAIL `[TEXTURE_CLAIM_MISMATCH]`. Painted texture is not shape.
 *      NOTE: plain "aus" (wear) is a TEXTURE claim, not a shape claim —
 *      dust/speckle texture is legitimate evidence for it, so bare "aus"
 *      does not fire this check.
 *   4. Fail-closed hero props (`--episode <slug>`): every hero prop
 *      declared in breakdown.ts must have texture evidence in world.ts
 *      (placeCC0Model / ctex / canvasToPBRMaps / makePBRMat /
 *      texturedProps / loadGLB / `map:` / CanvasTexture within ±25 lines
 *      of the prop id). A prop whose id never appears in world.ts at all
 *      is proven unbuilt and FAILs `[TEXTURE_NO_DATA]`. A prop whose id
 *      is present but whose texture code lives in a shared builder far
 *      away is WARN only (confirm in the proof set) — "no local evidence"
 *      is not proof of "untextured", and crying FAIL on 8 shared-builder
 *      props in the real v2 run would make the gate untrustworthy. Pure
 *      light-effect props (PointLight, no surface) are skipped with a
 *      note. GLB paths referenced in world.ts ("models/...glb") are
 *      resolved under public/ and checked too.
 *
 * Honest limits (documented, not hidden): this gate proves a map EXISTS
 * and is wired, and that a shape claim has SOME geometry behind it. It
 * cannot prove the texture READS as "worn" to a human eye — that still
 * needs a proof-set macro frame. The claim check is a keyword heuristic
 * on comment-stripped code; an exotic thinning implementation that uses
 * none of the listed identifiers would false-positive (report it, do not
 * silently waive it).
 *
 * Usage:
 *   node scripts/qa_texture.mjs                                   # scan public/models/ (recursive)
 *   node scripts/qa_texture.mjs --glb <path> [--size-m N --distance-m N --fov N]
 *   node scripts/qa_texture.mjs --episode <slug>
 *   node scripts/qa_texture.mjs --self-test
 *
 * Exit code: 0 = no FAIL (warnings allowed), 1 = any FAIL.
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_MODELS_DIR = path.join(REPO_ROOT, "public", "models");
const DEFAULT_SERIES_DIR = path.join(REPO_ROOT, "src", "series");
const FRAME_H = 1920; // vertical 1080x1920: vertical fov maps to 1920 px

// ---------------------------------------------------------------- GLB parsing
// Pure-Buffer glTF 2.0 parser: no loader, no GPU. Reads the JSON chunk and
// sniffs embedded image dimensions (PNG IHDR / JPEG SOF) from the BIN chunk.

function pngDimensions(buf, off) {
  if (buf[off] !== 0x89 || buf[off + 1] !== 0x50 || buf[off + 2] !== 0x4e || buf[off + 3] !== 0x47) return null;
  return { format: "png", width: buf.readUInt32BE(off + 16), height: buf.readUInt32BE(off + 20) };
}

function jpegDimensions(buf, off, end) {
  if (buf[off] !== 0xff || buf[off + 1] !== 0xd8) return null;
  let o = off + 2;
  while (o < end - 1) {
    if (buf[o] !== 0xff) { o += 1; continue; }
    const marker = buf[o + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { o += 2; continue; }
    if (o + 4 > end) return null;
    const len = buf.readUInt16BE(o + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { format: "jpeg", width: buf.readUInt16BE(o + 7), height: buf.readUInt16BE(o + 5) };
    }
    o += 2 + len;
  }
  return null;
}

export function parseGlb(buffer, label = "glb") {
  if (buffer.length < 20 || buffer.toString("ascii", 0, 4) !== "glTF") {
    throw new Error(`${label}: not a glTF 2.0 binary (bad magic)`);
  }
  const version = buffer.readUInt32LE(4);
  if (version !== 2) throw new Error(`${label}: unsupported glTF version ${version}`);
  const jsonLen = buffer.readUInt32LE(12);
  const json = JSON.parse(buffer.toString("utf8", 20, 20 + jsonLen));
  const binBase = 28 + jsonLen; // 12 header + 8 JSON chunk header + json + 8 BIN chunk header
  const hasBin = buffer.length > binBase && buffer.toString("ascii", binBase - 4, binBase) === "BIN\0";

  const images = (json.images || []).map((im) => {
    let dims = null;
    if (typeof im.bufferView === "number" && hasBin) {
      const bv = (json.bufferViews || [])[im.bufferView];
      if (bv) {
        const off = binBase + (bv.byteOffset || 0);
        const end = off + bv.byteLength;
        dims = pngDimensions(buffer, off) || jpegDimensions(buffer, off, end);
      }
    }
    return { name: im.name || null, mimeType: im.mimeType || null, bufferView: im.bufferView ?? null, uri: im.uri || null, ...dims };
  });

  const materials = (json.materials || []).map((m) => {
    const pbr = m.pbrMetallicRoughness || {};
    return {
      name: m.name || null,
      baseColorTexture: pbr.baseColorTexture ? pbr.baseColorTexture.index : null,
      metallicRoughnessTexture: pbr.metallicRoughnessTexture ? pbr.metallicRoughnessTexture.index : null,
      normalTexture: m.normalTexture ? m.normalTexture.index : null,
      emissiveTexture: m.emissiveTexture ? m.emissiveTexture.index : null,
      occlusionTexture: m.occlusionTexture ? m.occlusionTexture.index : null,
      baseColorFactor: pbr.baseColorFactor || null,
      hasAnyTexture:
        pbr.baseColorTexture || pbr.metallicRoughnessTexture || m.normalTexture || m.emissiveTexture || m.occlusionTexture
          ? true
          : false,
    };
  });

  const meshes = (json.meshes || []).map((m) => ({
    name: m.name || null,
    primitives: (m.primitives || []).map((pr) => ({
      attributes: Object.keys(pr.attributes || {}),
      hasUV: Boolean(pr.attributes && pr.attributes.TEXCOORD_0 !== undefined),
      material: pr.material ?? null,
      mode: pr.mode ?? 4,
      indices: pr.indices ?? null,
      positionCount:
        pr.attributes && pr.attributes.POSITION !== undefined && json.accessors && json.accessors[pr.attributes.POSITION]
          ? json.accessors[pr.attributes.POSITION].count
          : null,
    })),
  }));

  const totalTris = meshes.reduce(
    (sum, m) =>
      sum +
      m.primitives.reduce((s, pr) => {
        if (pr.mode !== 4) return s;
        // Indexed geometry: triangle count comes from the index accessor;
        // non-indexed: POSITION count / 3.
        const idxAcc = pr.indices !== null && pr.indices !== undefined && json.accessors && json.accessors[pr.indices];
        if (idxAcc) return s + Math.floor(idxAcc.count / 3);
        return s + (pr.positionCount !== null ? Math.floor(pr.positionCount / 3) : 0);
      }, 0),
    0,
  );

  return {
    json,
    images,
    textures: json.textures || [],
    materials,
    meshes,
    hasUV: meshes.some((m) => m.primitives.some((pr) => pr.hasUV)),
    totalTris,
    imageCount: (json.images || []).length,
    textureCount: (json.textures || []).length,
  };
}

// Texels per screen pixel at a framing: map resolution across the prop
// divided by the prop's projected size in px. < 1 means the map cannot
// resolve one texel per pixel it covers — the texture will read blurry.
export function texelDensity(mapResPx, propSizeM, distanceM, fovDeg, frameH = FRAME_H) {
  if (!mapResPx || !propSizeM || !distanceM || !fovDeg) return null;
  const projectedPx = (propSizeM / (2 * distanceM * Math.tan(((fovDeg / 2) * Math.PI) / 180))) * frameH;
  if (projectedPx <= 0) return null;
  return { projectedPx: Math.round(projectedPx), ratio: mapResPx / projectedPx };
}

export function checkGlb(glbPath, texelOpts = {}) {
  const errors = [];
  const warnings = [];
  const label = path.basename(glbPath);
  let parsed;
  try {
    parsed = parseGlb(fs.readFileSync(glbPath), label);
  } catch (e) {
    return { errors: [`[TEXTURE_MISSING] ${glbPath}: cannot parse GLB — ${e.message}`], warnings, stats: null };
  }

  const stats = {
    meshes: parsed.meshes.length,
    materials: parsed.materials.length,
    images: parsed.imageCount,
    textures: parsed.textureCount,
    hasUV: parsed.hasUV,
    totalTris: parsed.totalTris,
    maps: {
      baseColor: parsed.materials.filter((m) => m.baseColorTexture !== null).length,
      metallicRoughness: parsed.materials.filter((m) => m.metallicRoughnessTexture !== null).length,
      normal: parsed.materials.filter((m) => m.normalTexture !== null).length,
    },
    baseMapRes:
      parsed.images.find((im) => im.width && im.height)?.width || null,
  };

  if (parsed.imageCount === 0 || parsed.textureCount === 0) {
    errors.push(
      `[TEXTURE_MISSING] ${label}: 0 images / 0 textures — no texture map at all (flat baseColorFactor only, ${parsed.materials.length} material(s))`,
    );
  }
  if (parsed.materials.length > 0 && stats.maps.baseColor === 0) {
    errors.push(`[TEXTURE_MISSING] ${label}: no material has a baseColorTexture (diffuse map missing)`);
  }
  if (!parsed.hasUV) {
    errors.push(`[TEXTURE_MISSING] ${label}: no TEXCOORD_0 on any primitive — textures cannot map to the surface`);
  }
  for (const m of parsed.materials) {
    if (!m.hasAnyTexture) {
      errors.push(
        `[TEXTURE_MISSING] ${label}: material "${m.name ?? "?"}" is flat baseColorFactor only (${JSON.stringify(m.baseColorFactor)}) — no texture slot`,
      );
    }
  }

  // Texel density (only when framing is given).
  if (texelOpts.sizeM && texelOpts.distanceM && texelOpts.fovDeg) {
    if (stats.baseMapRes) {
      const t = texelDensity(stats.baseMapRes, texelOpts.sizeM, texelOpts.distanceM, texelOpts.fovDeg);
      if (t && t.ratio < 1) {
        warnings.push(
          `[TEXTURE_LOW_TEXEL] ${label}: base map ${stats.baseMapRes}px across a ${texelOpts.sizeM}m prop projected to ~${t.projectedPx}px at ${texelOpts.distanceM}m/fov ${texelOpts.fovDeg} — ${t.ratio.toFixed(2)} texels per screen pixel (< 1, map cannot resolve detail at this framing)`,
        );
      }
    } else {
      warnings.push(`[TEXTURE_LOW_TEXEL] ${label}: base map resolution unknown — texel-density check skipped`);
    }
  }

  return { errors, warnings, stats };
}

// ------------------------------------------------------- claim-vs-geometry
// Shape claims ("tumit menipis" etc.) need GEOMETRY evidence in world.ts.
// Texture-only evidence (canvas speckle, tint, dust patch) does not count:
// paint cannot thin a silhouette. Comments are stripped before the search
// so a comment saying "thinned heel" cannot count as its own evidence.
const SHAPE_CLAIM_RE = /tumit\s+menipis|thinned\s+heel|heel\s+thinn|menipis/i;
const GEOMETRY_EVIDENCE_RES = [
  /\battributes\s*\.\s*position\b/,
  /\bmorph(Target|Attributes)?\b/,
  /\btaper\w*\b/,
  /\bdeform\w*\b/,
  /\bthin\w*\s*\(/,
  /\bthinned\w*\b/,
];

export function stripComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function propIdNear(lines, idx, heroIds = null, windowLines = 8) {
  // Attribute a claim to the NEAREST hero prop id — searching DOWNWARD
  // first: in breakdown.ts a comment describes the entry BELOW it, so the
  // claim at :187 ("tumit menipis") belongs to sandal_besar_aus (id at
  // :190), not to sandal_kecil_biru (id at :185, 2 lines above). Only
  // upward when nothing follows within the window. When a hero-id set is
  // known, only those ids count — bare `id:` also matches actors
  // (pak_ustadz) and must not be blamed for a prop claim.
  const lo = Math.max(0, idx - windowLines);
  const hi = Math.min(lines.length - 1, idx + windowLines);
  const idAt = (i) => {
    const line = lines[i];
    const mDef = line.match(/defineHeroProp\s+["']?(\w+)/);
    if (mDef) return mDef[1];
    const mReq = line.match(/requiredInFrameProps:\s*\[[^\]]*"([^"]+)"/);
    if (mReq) return mReq[1];
    const mId = line.match(/id:\s*"([^"]+)"/);
    if (mId) return mId[1];
    return null;
  };
  for (let i = idx; i <= hi; i += 1) {
    const id = idAt(i);
    if (id && (!heroIds || heroIds.includes(id))) return id;
  }
  for (let i = idx - 1; i >= lo; i -= 1) {
    const id = idAt(i);
    if (id && (!heroIds || heroIds.includes(id))) return id;
  }
  return null;
}

export function checkClaims(breakdownPath, worldPath, heroIds = null) {
  const errors = [];
  const warnings = [];
  const breakdown = fs.readFileSync(breakdownPath, "utf8");
  const worldStripped = stripComments(fs.readFileSync(worldPath, "utf8"));
  const lines = breakdown.split("\n");

  const claims = new Map(); // propId -> [{ phrase, line }]
  lines.forEach((line, idx) => {
    const m = line.match(SHAPE_CLAIM_RE);
    if (!m) return;
    const prop = propIdNear(lines, idx, heroIds) || "(unknown prop)";
    if (!claims.has(prop)) claims.set(prop, []);
    claims.get(prop).push({ phrase: m[0], line: idx + 1 });
  });

  for (const [prop, list] of claims) {
    const hasGeometry = GEOMETRY_EVIDENCE_RES.some((re) => re.test(worldStripped));
    if (!hasGeometry) {
      const cites = list.map((c) => `breakdown.ts:${c.line} "${c.phrase}"`).join(", ");
      errors.push(
        `[TEXTURE_CLAIM_MISMATCH] prop "${prop}" claims a SHAPE change (${cites}) but world.ts has no geometry implementation in code (no thin/taper/deform/morph/vertex edit — wear exists only as texture/tint/dust)`,
      );
    }
  }
  return { errors, warnings, claims: [...claims.keys()] };
}

// ------------------------------------------------------------- fail-closed
const TEXTURE_EVIDENCE_RE = /placeCC0Model|ctex|canvasToPBRMaps|makePBRMat|texturedProps|loadGLB|CanvasTexture|\bmap\s*:|MeshStandardMaterial/;
const LIGHT_EFFECT_RE = /PointLight/;

export function checkEpisode(slug, seriesDir = DEFAULT_SERIES_DIR) {
  const errors = [];
  const warnings = [];
  const dir = path.join(seriesDir, slug);
  const breakdownPath = path.join(dir, "breakdown.ts");
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(breakdownPath) || !fs.existsSync(worldPath)) {
    return { errors: [`[TEXTURE_NO_DATA] episode "${slug}": breakdown.ts or world.ts not found under ${dir}`], warnings, checked: [] };
  }

  // (3) shape claims — hero ids known first so claims attribute correctly.
  const breakdown = fs.readFileSync(breakdownPath, "utf8");
  const heroIds = [...new Set([...breakdown.matchAll(/id:\s*"([^"]+)"\s*,\s*role:\s*"hero"/g)].map((m) => m[1]))];
  const claims = checkClaims(breakdownPath, worldPath, heroIds);
  errors.push(...claims.errors);
  warnings.push(...claims.warnings);

  const worldText = fs.readFileSync(worldPath, "utf8");
  const worldStripped = stripComments(worldText);
  const worldLines = worldStripped.split("\n");

  // GLB paths referenced in world.ts ("models/...glb") resolved under public/.
  const glbRefs = [...worldText.matchAll(/"((?:models|public)\/[^"]+\.glb)"/g)].map((m) => m[1]);
  for (const ref of [...new Set(glbRefs)]) {
    const full = path.join(REPO_ROOT, "public", ref.replace(/^public\//, ""));
    if (!fs.existsSync(full)) {
      warnings.push(`[TEXTURE_MISSING] world.ts references "${ref}" but the file does not exist under public/ — cannot verify its maps`);
      continue;
    }
    const r = checkGlb(full);
    errors.push(...r.errors.map((e) => `${e} (referenced by ${slug}/world.ts as "${ref}")`));
    warnings.push(...r.warnings);
  }

  // (4) fail-closed: every hero prop needs texture evidence in world.ts.
  // HONEST SCOPE (found on the real v2 run): props built via shared builder
  // functions keep their texture code far from the prop id, so "no evidence
  // within ±25 lines" is NOT proof of "untextured" — it is WARN (confirm in
  // the proof set), not FAIL. Only a prop whose id never appears in
  // world.ts at all is proven unbuilt/untextured and FAILs.
  for (const id of heroIds) {
    const occurrences = [];
    worldLines.forEach((line, idx) => {
      if (line.includes(id)) occurrences.push(idx);
    });
    if (occurrences.length === 0) {
      errors.push(`[TEXTURE_NO_DATA] hero prop "${id}" is declared in breakdown.ts but never appears in world.ts — no texture evidence at all`);
      continue;
    }
    let evidence = false;
    let lightOnly = true;
    for (const idx of occurrences) {
      const windowText = worldLines.slice(Math.max(0, idx - 25), idx + 26).join("\n");
      if (TEXTURE_EVIDENCE_RE.test(windowText)) evidence = true;
      if (!LIGHT_EFFECT_RE.test(windowText) || /Mesh|placeCC0Model|Geometry/.test(windowText)) lightOnly = false;
      if (evidence) break;
    }
    if (!evidence && lightOnly) {
      warnings.push(`[TEXTURE_NO_DATA] hero prop "${id}": light-effect only (PointLight, no surface) — skipped, nothing to texture`);
      continue;
    }
    if (!evidence) {
      warnings.push(
        `[TEXTURE_NO_DATA] hero prop "${id}": no texture evidence in world.ts within ±25 lines of its id (no placeCC0Model/ctex/canvasToPBRMaps/makePBRMat/texturedProps/loadGLB/map:) — built via a shared builder elsewhere, or untextured; confirm in the proof set, do not assume`,
      );
    }
  }

  return { errors, warnings, checked: heroIds };
}

export function scanModelsDir(modelsDir = DEFAULT_MODELS_DIR) {
  const errors = [];
  const warnings = [];
  const checked = [];
  if (!fs.existsSync(modelsDir)) {
    return { errors: [`[TEXTURE_MISSING] models dir not found: ${modelsDir}`], warnings, checked };
  }
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.isFile() && entry.name.endsWith(".glb")) {
        checked.push(p);
        const r = checkGlb(p);
        errors.push(...r.errors);
        warnings.push(...r.warnings);
      }
    }
  };
  walk(modelsDir);
  return { errors, warnings, checked };
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();

  const glbIdx = argv.indexOf("--glb");
  const epIdx = argv.indexOf("--episode");
  const sizeIdx = argv.indexOf("--size-m");
  const distIdx = argv.indexOf("--distance-m");
  const fovIdx = argv.indexOf("--fov");

  let result;
  if (glbIdx >= 0) {
    const texelOpts = {
      sizeM: sizeIdx >= 0 ? parseFloat(argv[sizeIdx + 1]) : undefined,
      distanceM: distIdx >= 0 ? parseFloat(argv[distIdx + 1]) : undefined,
      fovDeg: fovIdx >= 0 ? parseFloat(argv[fovIdx + 1]) : undefined,
    };
    result = checkGlb(path.resolve(argv[glbIdx + 1]), texelOpts);
    console.log(
      `[TEXTURE] ${path.basename(argv[glbIdx + 1])}: ${result.stats ? `${result.stats.meshes} mesh(es), ${result.stats.materials} material(s), ${result.stats.images} image(s), ${result.stats.textures} texture(s), UV=${result.stats.hasUV}, ~${result.stats.totalTris} tris, base maps ${result.stats.maps.baseColor}/${result.stats.maps.metallicRoughness}/${result.stats.maps.normal} (base/mr/normal), base map ${result.stats.baseMapRes ?? "?"}px` : "unparseable"}`,
    );
  } else if (epIdx >= 0) {
    result = checkEpisode(argv[epIdx + 1]);
    console.log(`[TEXTURE] episode ${argv[epIdx + 1]}: ${result.checked.length} hero prop(s) checked`);
  } else {
    result = scanModelsDir();
    console.log(`[TEXTURE] scanned ${result.checked.length} GLB(s) under public/models/`);
  }

  for (const w of result.warnings) console.error(`${w}`);
  for (const e of result.errors) console.error(`${e}`);
  if (result.errors.length === 0) {
    console.log(`[TEXTURE] PASS: 0 FAIL${result.warnings.length ? `, ${result.warnings.length} warning(s)` : ""}`);
    return 0;
  }
  console.error(`[TEXTURE] FAIL: ${result.errors.length} error(s)`);
  return 1;
}

// ---- self-test ----
function selfTest() {
  // /tmp is a 512M tmpfs shared by all agents and can fill up (2026-12-10:
  // node-compile-cache + other agents' fixtures). A mkdir can succeed on a
  // full tmpfs while writes fail, so probe writability before trusting it.
  const tryMkdtemp = (base) => {
    const d = fs.mkdtempSync(path.join(base, "qa-texture-"));
    fs.writeFileSync(path.join(d, ".probe"), "x");
    fs.unlinkSync(path.join(d, ".probe"));
    return d;
  };
  let tmp;
  try {
    tmp = tryMkdtemp(os.tmpdir());
  } catch (e) {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
    fs.mkdirSync(path.join(os.homedir(), "workspace", "scratch-p0"), { recursive: true });
    tmp = tryMkdtemp(path.join(os.homedir(), "workspace", "scratch-p0"));
    console.log(`[SELF-TEST] note: os.tmpdir() unusable (${e.code}), using ${tmp}`);
  }
  let failures = 0;
  const check = (name, cond, detail = "") => {
    console.log(`[SELF-TEST] ${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` — ${detail}`}`);
    if (!cond) failures += 1;
  };

  // Minimal GLB writer (JSON chunk + BIN chunk, pure Buffer).
  const makeGlb = ({ withMaps, withUV, mapW = 1024, mapH = 1024 }) => {
    // 1x1 red PNG (67 bytes) as the embedded image.
    const png = Buffer.from(
      "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415478da6360000000020001e221bc330000000049454e44ae426082",
      "hex",
    );
    const json = {
      asset: { version: "2.0" },
      buffers: [{ byteLength: 0 }],
      bufferViews: [],
      images: [],
      textures: [],
      materials: [],
      meshes: [],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3" }],
    };
    let binParts = [];
    let binLen = 0;
    const addBufferView = (buf) => {
      const idx = json.bufferViews.length;
      json.bufferViews.push({ buffer: 0, byteOffset: binLen, byteLength: buf.length });
      binParts.push(buf);
      binLen += buf.length;
      return idx;
    };
    // POSITION accessor (3 verts, 36 bytes float32).
    const pos = Buffer.alloc(36);
    addBufferView(pos);
    if (withUV) {
      const uv = Buffer.alloc(24); // 3 verts x 2 floats
      const uvView = addBufferView(uv);
      json.accessors.push({ bufferView: uvView, componentType: 5126, count: 3, type: "VEC2" });
      json.meshes.push({
        primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, material: 0, mode: 4 }],
      });
    } else {
      json.meshes.push({ primitives: [{ attributes: { POSITION: 0 }, material: 0, mode: 4 }] });
    }
    if (withMaps) {
      const imgView = addBufferView(png);
      json.images.push({ bufferView: imgView, mimeType: "image/png", name: "diffuse" });
      json.textures.push({ source: 0 });
      json.materials.push({
        pbrMetallicRoughness: { baseColorTexture: { index: 0 }, baseColorFactor: [1, 1, 1, 1] },
      });
    } else {
      json.materials.push({ pbrMetallicRoughness: { baseColorFactor: [0.9, 0.28, 0.2, 1] } });
    }
    json.buffers[0].byteLength = binLen;
    const jsonBuf = Buffer.from(JSON.stringify(json), "utf8");
    const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
    const binPad = (4 - (binLen % 4)) % 4;
    const total = 12 + 8 + jsonBuf.length + jsonPad + 8 + binLen + binPad;
    const out = Buffer.alloc(total);
    out.write("glTF", 0, "ascii");
    out.writeUInt32LE(2, 4);
    out.writeUInt32LE(total, 8);
    out.writeUInt32LE(jsonBuf.length + jsonPad, 12);
    out.write("JSON", 16, "ascii");
    jsonBuf.copy(out, 20);
    out.fill(0x20, 20 + jsonBuf.length, 20 + jsonBuf.length + jsonPad);
    const binStart = 28 + jsonBuf.length + jsonPad;
    out.writeUInt32LE(binLen + binPad, binStart - 8);
    out.write("BIN\0", binStart - 4, "ascii");
    let off = binStart;
    for (const part of binParts) {
      part.copy(out, off);
      off += part.length;
    }
    return { buffer: out, mapW, mapH };
  };
  const writeGlb = (name, spec) => {
    const p = path.join(tmp, name);
    fs.writeFileSync(p, makeGlb(spec).buffer);
    return p;
  };

  try {
    // 1. Real Mint GLB passes (3 maps, UV, 2048px).
    const mint = "/home/hatch/workspace/viral-kampung/assets-cc0/sandal/mint-rubber-flip-flops/rubber-flip-flops.glb";
    let r = checkGlb(mint, { sizeM: 0.27, distanceM: 0.95, fovDeg: 50 });
    check(
      "real Mint GLB passes (3 maps, UV, 2048px, texel ok at macro)",
      r.errors.length === 0 && r.stats.images === 3 && r.stats.textures === 3 && r.stats.hasUV && r.stats.baseMapRes === 2048,
      JSON.stringify({ errors: r.errors, stats: r.stats }),
    );

    // 2. Real 3DAssets GLB fails [TEXTURE_MISSING] (0 maps, no UV, flat).
    const flat = "/home/hatch/workspace/viral-kampung/assets-cc0/sandal/flip-flop-pair-3dassets/flip-flop-pair.glb";
    r = checkGlb(flat);
    check(
      "real 3DAssets GLB fails [TEXTURE_MISSING] (0 images/textures, no UV)",
      r.errors.some((e) => e.includes("[TEXTURE_MISSING]")) && r.stats.images === 0 && !r.stats.hasUV,
      JSON.stringify({ errors: r.errors, stats: r.stats }),
    );

    // 3. Synthetic GLB with maps + UV passes.
    r = checkGlb(writeGlb("with-maps.glb", { withMaps: true, withUV: true }));
    check("synthetic GLB with maps + UV passes", r.errors.length === 0, JSON.stringify(r.errors));

    // 4. Synthetic GLB without maps fails.
    r = checkGlb(writeGlb("no-maps.glb", { withMaps: false, withUV: true }));
    check(
      "synthetic GLB without maps fails [TEXTURE_MISSING]",
      r.errors.some((e) => e.includes("[TEXTURE_MISSING]")),
      JSON.stringify(r.errors),
    );

    // 5. Synthetic GLB with maps but no UV fails.
    r = checkGlb(writeGlb("no-uv.glb", { withMaps: true, withUV: false }));
    check(
      "synthetic GLB with maps but no UV fails [TEXTURE_MISSING]",
      r.errors.some((e) => e.includes("[TEXTURE_MISSING]") && e.includes("TEXCOORD_0")),
      JSON.stringify(r.errors),
    );

    // 6. Texel density: 2048px map at macro framing is fine; 128px is not.
    const t1 = texelDensity(2048, 0.27, 0.95, 50);
    const t2 = texelDensity(128, 0.27, 0.95, 50);
    check(
      "texel density: 2048px @ macro ≈ 3.5 texels/px (ok), 128px ≈ 0.22 (low)",
      t1 && t1.ratio > 1 && t2 && t2.ratio < 1,
      JSON.stringify({ t1, t2 }),
    );
    const lowGlb = writeGlb("low-texel.glb", { withMaps: true, withUV: true });
    r = checkGlb(lowGlb, { sizeM: 0.27, distanceM: 0.95, fovDeg: 50 });
    check(
      "1x1px map warns [TEXTURE_LOW_TEXEL] at macro framing",
      r.warnings.some((w) => w.includes("[TEXTURE_LOW_TEXEL]")),
      JSON.stringify(r.warnings),
    );

    // 7. Claim mismatch: "tumit menipis" + texture-only world fails.
    const bd1 = path.join(tmp, "breakdown-1.ts");
    const w1 = path.join(tmp, "world-1.ts");
    fs.writeFileSync(
      bd1,
      `export const BEATS = [\n  // treatment aus (tumit menipis, tali rafia, debu, tint lebih gelap)\n  { id: "sandal_besar_aus", role: "hero", kind: "prop" },\n];\n`,
    );
    fs.writeFileSync(
      w1,
      `function wornFootbedMat(key) {\n  const albedo = ctex("worn_" + key, 256, 256, (g) => {\n    g.fillStyle = "#5a6a7a"; g.fillRect(0, 0, 256, 256);\n    g.beginPath(); g.ellipse(128, 44, 72, 38, 0, 0, Math.PI * 2); g.fill();\n  });\n  return makePBRMat({ key: "worn_" + key, triplet: canvasToPBRMaps("worn_" + key, albedo) });\n}\nconst adultWear = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27), wornFootbedMat("a"));\nadultWear.name = "sandal_besar_aus_wear";\n`,
    );
    let c = checkClaims(bd1, w1);
    check(
      'claim "tumit menipis" + texture-only world fails [TEXTURE_CLAIM_MISMATCH]',
      c.errors.some((e) => e.includes("[TEXTURE_CLAIM_MISMATCH]") && e.includes("sandal_besar_aus")),
      JSON.stringify(c.errors),
    );

    // 8. Same claim + real geometry (vertex edit) passes.
    const w2 = path.join(tmp, "world-2.ts");
    fs.writeFileSync(
      w2,
      `function thinHeelGeometry(geo) {\n  const pos = geo.attributes.position;\n  for (let i = 0; i < pos.count; i++) {\n    if (pos.getZ(i) < -0.08) pos.setY(i, pos.getY(i) * 0.55);\n  }\n  pos.needsUpdate = true;\n  return geo;\n}\nconst heel = new THREE.Mesh(thinHeelGeometry(new THREE.BoxGeometry(0.09, 0.02, 0.12)), wornFootbedMat("a"));\nheel.name = "sandal_besar_aus";\n`,
    );
    c = checkClaims(bd1, w2);
    check(
      'claim "tumit menipis" + vertex-edit geometry passes (no mismatch)',
      c.errors.length === 0,
      JSON.stringify(c.errors),
    );

    // 9. Real v2 episode: "tumit menipis" MUST fail (required verification).
    // NOTE: self-test may run from scratch-p0 (REPO_ROOT != repo), so point
    // at the real repo series dir explicitly; installed in scripts/ the
    // default resolves correctly.
    const realSeriesDir = path.join(os.homedir(), "workspace", "repos", "remotion-shorts", "src", "series");
    const v2 = checkEpisode("rombongan-gelap-subuh-v2", realSeriesDir);
    check(
      'real v2 episode fails [TEXTURE_CLAIM_MISMATCH] on "tumit menipis" (sandal_besar_aus)',
      v2.errors.some((e) => e.includes("[TEXTURE_CLAIM_MISMATCH]") && e.includes("sandal_besar_aus")),
      JSON.stringify(v2.errors),
    );

    // 10. Fail-closed: hero prop declared but absent from world.ts fails.
    const epDir = path.join(tmp, "ep-test");
    fs.mkdirSync(epDir, { recursive: true });
    fs.writeFileSync(path.join(epDir, "breakdown.ts"), `export const HERO = [\n  { id: "kursi_antik", role: "hero", kind: "prop" },\n];\n`);
    fs.writeFileSync(path.join(epDir, "world.ts"), `export function buildWorld() {\n  const x = 1;\n  return x;\n}\n`);
    const ep = checkEpisode("ep-test", tmp);
    check(
      "hero prop declared but absent from world.ts fails [TEXTURE_NO_DATA]",
      ep.errors.some((e) => e.includes("[TEXTURE_NO_DATA]") && e.includes("kursi_antik")),
      JSON.stringify(ep.errors),
    );

    // 11. Hero prop present in world.ts but textured by a far-away shared
    // builder: WARN only, not FAIL (no local evidence != untextured).
    const epDir2 = path.join(tmp, "ep-test2");
    fs.mkdirSync(epDir2, { recursive: true });
    fs.writeFileSync(path.join(epDir2, "breakdown.ts"), `export const HERO = [\n  { id: "lampu_gantung", role: "hero", kind: "prop" },\n];\n`);
    const farWorld = Array.from({ length: 60 }, (_, i) => `// filler line ${i}`).join("\n");
    fs.writeFileSync(
      path.join(epDir2, "world.ts"),
      `export function buildWorld() {\n  const lamp = makeLamp("lampu_gantung");\n  return lamp;\n}\nfunction makeLamp(id) {\n  const m = new THREE.Mesh(new THREE.SphereGeometry(0.1), lampMat());\n  m.name = id;\n  return m;\n}\n${farWorld}\nfunction lampMat() { return makePBRMat({ key: "lamp", triplet: canvasToPBRMaps("lamp", ctex("lamp", 64, 64, () => {})) }); }\n`,
    );
    const ep2 = checkEpisode("ep-test2", tmp);
    check(
      "hero prop textured by far-away shared builder warns [TEXTURE_NO_DATA], does not fail",
      ep2.errors.length === 0 && ep2.warnings.some((w) => w.includes("[TEXTURE_NO_DATA]") && w.includes("lampu_gantung")),
      JSON.stringify({ errors: ep2.errors, warnings: ep2.warnings }),
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all 11 cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
