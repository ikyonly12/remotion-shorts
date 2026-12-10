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
 *   5. Texture DATA statistics (report §2.1/§3.8 — "flat is a property
 *      of DATA"): each embedded image is decoded to grayscale and
 *      measured — gradient energy, Laplacian variance, high-frequency
 *      ratio, luminance stddev. A base-color map that is essentially a
 *      constant (solid fill) FAILs `[TEXTURE_FLAT_DATA]`; a map with
 *      almost no high-frequency content (smooth gradient / heavy blur)
 *      WARNs `[TEXTURE_LOW_DETAIL]`. Only the baseColor image is judged:
 *      normal/ORM maps are legitimately near-flat and are measured but
 *      never failed. Decoder: `sharp` is NOT in the repo (verified
 *      2026-12-10 — no `sharp` in package.json/node_modules), so PNG is
 *      decoded pure-JS (zlib inflate + unfilter, 8/16-bit, color types
 *      0/2/3/4/6, non-interlaced) and JPEG is decoded via the system
 *      `ffmpeg` binary when present (no new dependency — ffmpeg is
 *      already installed on this VM); when ffmpeg is absent a JPEG is
 *      recorded as skipped, never failed. Images < 8x8 are skipped (no
 *      meaningful gradient exists at that size; their uselessness is
 *      covered by the texel-density WARN). Calibration (2026-12-10,
 *      probe `/tmp/texprobe`, 512px downsample): flat 64px → stddev 0 /
 *      lapVar 0 / hfRatio 0; noise 64px → gradEnergy 0.038 / lapVar
 *      ~48k / hfRatio 0.11; smooth linear gradient → lapVar 0.08–0.98 /
 *      hfRatio ~0; blurred noise → lapVar 2.8 / hfRatio 0.00001; real
 *      Mint diffuse 2048px → stddev 12.9 / lapVar 57.6 / hfRatio
 *      0.00039. Thresholds sit in the empty band between "flat/gradient"
 *      (lapVar < 5) and real texture (lapVar > 50).
 *   6. Smooth-sphere audit (report §2.1 — kurma ep 4): a hero prop
 *      whose breakdown/world context names a wrinkled organic surface
 *      (kurma/date/buah/... or an explicit "kerut"/"berkerut"/"wrinkl"
 *      claim) but is built as a small `SphereGeometry` (radius ≤ 0.25 m,
 *      full ellipsoid) whose material has no map/normalMap/bumpMap and
 *      no vertex displacement nearby FAILs `[TEXTURE_SMOOTH_SPHERE]` —
 *      surface-normal variance vs the ideal sphere ≈ 0, i.e. a "smooth
 *      shiny ball". A real date is wrinkled: it needs a normal map OR
 *      vertex displacement; neither exists → FAIL proven from code.
 *      Guards against false positives: only spheres attributed to a
 *      hero prop (prop id within ±40 lines, nearest wins), only the
 *      wrinkled-organic trigger words, partial spheres (domes/shells,
 *      thetaLength < π) and materials defined outside the file are
 *      skipped. Deliberately NOT triggered by a bare "bertekstur"
 *      claim: a polished bead or lamp bulb can be smooth AND textured,
 *      and its texture is judged by the fail-closed / data-stats
 *      checks instead — this audit is only about surfaces that must
 *      be wrinkled.
 *   7. Scatter-shape mismatch (spec R1-21): a claim of scattered
 *      grains ("butiran tersebar", "butiran", "garis garam", "tersebar",
 *      "berbutir") whose implementation near the prop is flat
 *      plank-box geometry — literal `box(w,h,d)` / `BoxGeometry(w,h,d)`
 *      with max(w,d) ≥ 0.15 m, height ≤ 0.02 m, min(w,d) ≥ 0.08 m —
 *      FAILs `[SHAPE_CLAIM_MISMATCH]`. R1-21 literal: 5×
 *      `box(0.32, 0.012, 0.14)` white = boards with 90° corners, not
 *      scattered grains. Thin strips (min dim < 0.08 m, e.g. raffia
 *      bands) and tiny grain boxes (all dims < 0.03 m, e.g. the v2
 *      76-grain salt line) are NOT planks and do not fire.
 *
 * Honest limits (documented, not hidden): this gate proves a map EXISTS
 * and is wired, and that a shape claim has SOME geometry behind it. It
 * cannot prove the texture READS as "worn" to a human eye — that still
 * needs a proof-set macro frame. The claim check is a keyword heuristic
 * on comment-stripped code; an exotic thinning implementation that uses
 * none of the listed identifiers would false-positive (report it, do not
 * silently waive it). The data-stats check proves a base map is not a
 * solid fill / smooth gradient — it cannot prove the detail reads as the
 * claimed object ("wrinkled date" vs "random noise" is semantic; the
 * builder owns the claim→statistics mapping). JPEG stats need ffmpeg;
 * without it JPEGs are skipped, not failed. Canvas textures (ctex) are
 * not decoded here — their draw code is not executed by this gate.
 * The smooth-sphere audit is scoped to hero-prop-attributed spheres
 * with organic trigger words; a smooth sphere that is NOT a hero prop
 * (background dome, lamp bulb, toon body) is out of scope by design.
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
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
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

// ------------------------------------------------- texture DATA statistics
// "Flat" is a property of DATA (report §2.1/§3.8): decode the texture
// image bytes to grayscale and measure them. No render, no pixels shown.
//   * gradient energy — mean (Gx^2 + Gy^2) / 255^2 (central differences)
//   * Laplacian variance — classic blur/detail metric (3x3 kernel)
//   * high-frequency ratio — energy of (image - 3x3 box blur) / total
//     energy (a checkerboard scores here even though central-difference
//     gradients cancel on a 1px checker — hence lapVar is consulted too)
//   * luminance stddev — a solid fill has stddev 0
// A base-color map is FAIL-flat only when ALL of stddev / lapVar /
// hfRatio are ~0 (a solid fill). A map with almost no high-frequency
// content but some variation (smooth gradient, heavy blur) is WARN-only:
// failing it would overreach into legitimate soft shading.
// PNG is decoded pure-JS (zlib inflate + unfilter). JPEG has no pure-JS
// decoder in the repo and `sharp` is absent, so JPEG goes through the
// system `ffmpeg` binary when present (already installed on this VM —
// no new dependency); without ffmpeg the image is recorded as skipped,
// never failed. Decodes are downsampled to <= 512px per side: the
// statistics are scale-robust at the thresholds used, and a 2048px map
// decodes in ~1 s instead of ~15 s of gradient math.

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function decodePngToGray(buf) {
  if (buf.length < 8 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) {
    throw new Error("not a PNG");
  }
  let off = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let palette = null;
  const idat = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (data[12] !== 0) throw new Error("interlaced PNG unsupported");
      if (bitDepth !== 8 && bitDepth !== 16) throw new Error(`PNG bitDepth ${bitDepth} unsupported`);
    } else if (type === "PLTE") {
      palette = data;
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    off += 12 + len;
  }
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`PNG colorType ${colorType} unsupported`);
  if (!width || !height) throw new Error("PNG missing IHDR");
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bytesPerSample = bitDepth === 16 ? 2 : 1;
  const bpp = channels * bytesPerSample;
  const stride = width * bpp;
  const gray = new Uint8Array(width * height);
  let pos = 0;
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    const line = raw.subarray(pos, pos + stride);
    pos += stride;
    const recon = Buffer.alloc(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? recon[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (filter === 1) v = (v + a) & 0xff;
      else if (filter === 2) v = (v + b) & 0xff;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) v = (v + paethPredictor(a, b, c)) & 0xff;
      else if (filter !== 0) throw new Error(`PNG filter ${filter} unsupported`);
      recon[i] = v;
    }
    for (let x = 0; x < width; x++) {
      const o = x * bpp;
      if (colorType === 0 || colorType === 4) {
        gray[y * width + x] = recon[o]; // 16-bit: high byte is enough for stats
      } else if (colorType === 3) {
        const idx = recon[o] * 3;
        gray[y * width + x] = Math.round(0.299 * palette[idx] + 0.587 * palette[idx + 1] + 0.114 * palette[idx + 2]);
      } else {
        gray[y * width + x] = Math.round(0.299 * recon[o] + 0.587 * recon[o + 1] + 0.114 * recon[o + 2]);
      }
    }
    prev = recon;
  }
  return { width, height, gray };
}

export function decodeJpegToGray(buf, maxSide = 512) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-texture-jpeg-"));
  try {
    const f = path.join(tmp, "img.jpg");
    fs.writeFileSync(f, buf);
    const probe = execFileSync(
      "ffprobe",
      ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f],
      { encoding: "utf8" },
    ).trim();
    const [w0, h0] = probe.split(",").map(Number);
    if (!w0 || !h0) throw new Error("ffprobe could not read JPEG dimensions");
    const scale = Math.min(1, maxSide / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * scale));
    const h = Math.max(1, Math.round(h0 * scale));
    const raw = execFileSync(
      "ffmpeg",
      ["-v", "error", "-i", f, "-vf", `scale=${w}:${h}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    return { width: w, height: h, gray: new Uint8Array(raw) };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// Decode one embedded image (PNG/JPEG bytes from a GLB BIN chunk) to
// grayscale. Returns { width, height, gray } or { skipped, reason } —
// NEVER throws: an undecodable image is a gap in evidence, not a FAIL.
export function decodeImageToGray(buf, format) {
  try {
    if (format === "png") return decodePngToGray(buf);
    if (format === "jpeg") {
      try {
        return decodeJpegToGray(buf);
      } catch (e) {
        return { skipped: `JPEG decode unavailable (${e.code === "ENOENT" ? "ffmpeg not installed" : e.message})` };
      }
    }
    return { skipped: `format ${format || "unknown"} has no decoder` };
  } catch (e) {
    return { skipped: `decode failed: ${e.message}` };
  }
}

// Downsample grayscale to <= maxSide per side by stride sampling (stats
// are robust to this at the thresholds used; keeps 2048px maps cheap).
function downsampleGray(gray, w, h, maxSide = 512) {
  const stride = Math.max(1, Math.ceil(Math.max(w, h) / maxSide));
  if (stride === 1) return { gray, width: w, height: h };
  const nw = Math.ceil(w / stride);
  const nh = Math.ceil(h / stride);
  const out = new Uint8Array(nw * nh);
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) out[y * nw + x] = gray[y * stride * w + x * stride];
  }
  return { gray: out, width: nw, height: nh };
}

export function textureStats(gray, w, h) {
  const n = w * h;
  let sum = 0;
  let sum2 = 0;
  for (let i = 0; i < n; i++) {
    sum += gray[i];
    sum2 += gray[i] * gray[i];
  }
  const mean = sum / n;
  const stddev = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  let gradSum = 0;
  let gradCount = 0;
  let lapSum = 0;
  let lapSum2 = 0;
  let hpSum = 0;
  let totSum = 0;
  const at = (x, y) => gray[y * w + x];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = at(x, y);
      totSum += c * c;
      if (x > 0 && x < w - 1 && y > 0 && y < h - 1) {
        const gx = (at(x + 1, y) - at(x - 1, y)) / 2;
        const gy = (at(x, y + 1) - at(x, y - 1)) / 2;
        gradSum += gx * gx + gy * gy;
        gradCount += 1;
        const lap = at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1) - 4 * c;
        lapSum += lap;
        lapSum2 += lap * lap;
        const blur =
          (at(x - 1, y - 1) + at(x, y - 1) + at(x + 1, y - 1) + at(x - 1, y) + c + at(x + 1, y) + at(x - 1, y + 1) + at(x, y + 1) + at(x + 1, y + 1)) / 9;
        const hp = c - blur;
        hpSum += hp * hp;
      }
    }
  }
  const lapMean = gradCount ? lapSum / gradCount : 0;
  return {
    mean: +mean.toFixed(2),
    stddev: +stddev.toFixed(2),
    gradEnergy: gradCount ? +(gradSum / gradCount / (255 * 255)).toFixed(6) : 0,
    lapVar: gradCount ? +Math.max(0, lapSum2 / gradCount - lapMean * lapMean).toFixed(2) : 0,
    hfRatio: totSum ? +(hpSum / totSum).toFixed(6) : 0,
  };
}

// Thresholds from the 2026-12-10 calibration (see header §5): flat maps
// sit at stddev 0 / lapVar 0 / hfRatio 0, real texture at lapVar > 50,
// smooth gradients / blurred noise at lapVar < 5.
export const FLAT_DATA = { stddevMax: 0.5, lapVarMax: 1.0, hfRatioMax: 0.00001 };
export const LOW_DETAIL = { lapVarMax: 5.0, hfRatioMax: 0.00005 };
const MIN_STATS_PX = 8; // images smaller than 8x8 carry no gradient signal

// Extract the raw bytes of one embedded image from a GLB buffer.
export function glbImageBytes(buffer, parsed, imageIdx) {
  const jsonLen = buffer.readUInt32LE(12);
  const binBase = 28 + jsonLen;
  const im = (parsed.json.images || [])[imageIdx];
  if (!im || typeof im.bufferView !== "number") return null;
  const bv = (parsed.json.bufferViews || [])[im.bufferView];
  if (!bv) return null;
  const off = binBase + (bv.byteOffset || 0);
  return Buffer.from(buffer.subarray(off, off + bv.byteLength));
}

export function checkGlb(glbPath, texelOpts = {}) {
  const errors = [];
  const warnings = [];
  const label = path.basename(glbPath);
  let parsed;
  let glbBuffer;
  try {
    glbBuffer = fs.readFileSync(glbPath);
    parsed = parseGlb(glbBuffer, label);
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
    textureStats: [],
  };

  // (5) Texture DATA statistics: decode each embedded image and measure
  // it. Only baseColor (diffuse) images are judged — normal/ORM maps
  // are legitimately near-flat and are measured but never failed.
  const baseImageIdxs = new Set();
  for (const m of parsed.materials) {
    if (m.baseColorTexture === null) continue;
    const tex = (parsed.json.textures || [])[m.baseColorTexture];
    if (tex && typeof tex.source === "number") baseImageIdxs.add(tex.source);
  }
  parsed.images.forEach((im, idx) => {
    const entry = { image: im.name || `#${idx}`, format: im.format || null, width: im.width || null, height: im.height || null };
    if (!im.width || !im.height) {
      entry.skipped = "dimensions unknown (external URI or undecodable header)";
    } else if (im.width < MIN_STATS_PX || im.height < MIN_STATS_PX) {
      entry.skipped = `too small (${im.width}x${im.height}) for gradient stats`;
    } else {
      const bytes = glbImageBytes(glbBuffer, parsed, idx);
      if (!bytes) {
        entry.skipped = "no embedded bytes (external URI)";
      } else {
        const decoded = decodeImageToGray(bytes, im.format);
        if (decoded.skipped) {
          entry.skipped = decoded.skipped;
        } else {
          const ds = downsampleGray(decoded.gray, decoded.width, decoded.height);
          Object.assign(entry, textureStats(ds.gray, ds.width, ds.height));
          entry.isBaseColor = baseImageIdxs.has(idx);
          if (entry.isBaseColor) {
            if (
              entry.stddev <= FLAT_DATA.stddevMax &&
              entry.lapVar <= FLAT_DATA.lapVarMax &&
              entry.hfRatio <= FLAT_DATA.hfRatioMax
            ) {
              errors.push(
                `[TEXTURE_FLAT_DATA] ${label}: base-color image "${entry.image}" (${im.width}x${im.height} ${im.format}) is data-flat — stddev ${entry.stddev}, Laplacian variance ${entry.lapVar}, high-frequency ratio ${entry.hfRatio} (all ~0: a solid fill, not a texture)`,
              );
            } else if (entry.lapVar <= LOW_DETAIL.lapVarMax && entry.hfRatio <= LOW_DETAIL.hfRatioMax) {
              warnings.push(
                `[TEXTURE_LOW_DETAIL] ${label}: base-color image "${entry.image}" (${im.width}x${im.height} ${im.format}) has almost no high-frequency content — stddev ${entry.stddev}, Laplacian variance ${entry.lapVar}, high-frequency ratio ${entry.hfRatio} (smooth gradient / heavy blur; confirm the map reads as surface detail, not flat shading)`,
              );
            }
          }
        }
      }
    }
    stats.textureStats.push(entry);
  });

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
// Scatter-shape claims (spec R1-21): the breakdown promises scattered
// grains / a line of grains, which must be built as MANY TINY pieces —
// not as a few flat boards. Fires [SHAPE_CLAIM_MISMATCH] only together
// with plank geometry (below); a grain claim with grain geometry passes.
const SCATTER_CLAIM_RE = /butiran\s+tersebar|butiran\s+garam|garis\s+garam|butir-butir|berbutir|\btersebar\b/i;
const GEOMETRY_EVIDENCE_RES = [
  /\battributes\s*\.\s*position\b/,
  /\bmorph(Target|Attributes)?\b/,
  /\btaper\w*\b/,
  /\bdeform\w*\b/,
  /\bthin\w*\s*\(/,
  /\bthinned\w*\b/,
];

// A plank box: literal `box(w,h,d,...)` / `BoxGeometry(w,h,d)` with a
// wide flat board shape — max horizontal dim >= 0.15 m, height <= 0.02 m,
// min horizontal dim >= 0.08 m. R1-21 literal: box(0.32, 0.012, 0.14).
// Thin strips (min dim < 0.08 m, e.g. raffia bands 0.36 x 0.008 x 0.02)
// and tiny grain boxes (all dims < 0.03 m) are NOT planks. Variable dims
// (e.g. the v2 salt grains `box(s, 0.004 + rnd() * 0.004, ...)`) cannot
// be judged from literals and are not planks either.
export function findPlankBoxes(worldStripped) {
  const planks = [];
  const res = [
    /\bbox\s*\(\s*([0-9]*\.?[0-9]+)\s*,\s*([0-9]*\.?[0-9]+)\s*,\s*([0-9]*\.?[0-9]+)/g,
    /\bBoxGeometry\s*\(\s*([0-9]*\.?[0-9]+)\s*,\s*([0-9]*\.?[0-9]+)\s*,\s*([0-9]*\.?[0-9]+)/g,
  ];
  for (const re of res) {
    for (const m of worldStripped.matchAll(re)) {
      const [w, h, d] = [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
      if (Math.max(w, d) >= 0.15 && h <= 0.02 && Math.min(w, d) >= 0.08) {
        planks.push({ w, h, d, index: m.index });
      }
    }
  }
  return planks;
}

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
  const scatterClaims = new Map(); // propId -> [{ phrase, line }]
  lines.forEach((line, idx) => {
    const m = line.match(SHAPE_CLAIM_RE);
    if (m) {
      const prop = propIdNear(lines, idx, heroIds) || "(unknown prop)";
      if (!claims.has(prop)) claims.set(prop, []);
      claims.get(prop).push({ phrase: m[0], line: idx + 1 });
    }
    const s = line.match(SCATTER_CLAIM_RE);
    if (s) {
      const prop = propIdNear(lines, idx, heroIds) || "(unknown prop)";
      if (!scatterClaims.has(prop)) scatterClaims.set(prop, []);
      scatterClaims.get(prop).push({ phrase: s[0], line: idx + 1 });
    }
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

  // (7) Scatter-shape mismatch (R1-21): a scattered-grains claim whose
  // implementation near the prop is plank-box geometry. Planks are
  // searched within ±80 lines of any occurrence of the prop id in
  // world.ts — the salt builder lives next to its prop, not in a shared
  // helper far away. An unattributed claim ("(unknown prop)") is NOT
  // failed: without attribution a plank elsewhere in the scene (a floor
  // board, a sign) is not evidence about this claim.
  if (scatterClaims.size > 0) {
    const worldLines = worldStripped.split("\n");
    const lineOfChar = (charIdx) => worldStripped.slice(0, charIdx).split("\n").length - 1;
    const planks = findPlankBoxes(worldStripped).map((p) => ({ ...p, line: lineOfChar(p.index) }));
    for (const [prop, list] of scatterClaims) {
      if (prop === "(unknown prop)") continue;
      const propLines = [];
      worldLines.forEach((line, idx) => {
        if (line.includes(prop)) propLines.push(idx);
      });
      if (propLines.length === 0) continue; // prop absent: [TEXTURE_NO_DATA] covers it
      const near = planks.filter((p) => propLines.some((pl) => Math.abs(p.line - pl) <= 80));
      if (near.length > 0) {
        const cites = list.map((c) => `breakdown.ts:${c.line} "${c.phrase}"`).join(", ");
        const boards = near.map((p) => `world.ts:${p.line + 1} box(${p.w}, ${p.h}, ${p.d})`).join(", ");
        errors.push(
          `[SHAPE_CLAIM_MISMATCH] prop "${prop}" claims scattered grains (${cites}) but world.ts implements it as flat plank box(es) — ${boards} — boards with 90° corners, not scattered grains (R1-21: 5x box(0.32, 0.012, 0.14) white read as a board)`,
        );
      }
    }
  }
  return { errors, warnings, claims: [...claims.keys()], scatterClaims: [...scatterClaims.keys()] };
}

// ---------------------------------------------------- smooth-sphere audit
// (6) A small full sphere with a flat material is mathematically smooth:
// surface-normal variance vs the ideal sphere is ~0. For an organic,
// wrinkled surface (a date fruit, a root, a textured fruit) that reads
// as a "smooth shiny ball" — kurma ep 4 (R2-2): SphereGeometry(0.032,
// 10, 8) + flat MeshStandardMaterial, no displacement, no normal map.
// Only fires when ALL of these hold, so domes, balls, lamps and toon
// body parts do not false-positive:
//   - the sphere is attributed to a hero prop (prop id within ±40 lines)
//   - the prop context names an organic/wrinkled surface (trigger words)
//   - radius is a numeric literal <= 0.25 m and the sphere is whole
//     (partial spheres — domes/shells with thetaLength < PI — are skipped)
//   - the material is resolvable in this file and has no map/normalMap/
//     bumpMap/roughnessMap, and no vertex displacement sits within
//     ±25 lines of the sphere.
const ORGANIC_SPHERE_RE = /kurma|\bdates?\b|buah|anggur|jeruk|apel|mangga|pisang|kentang|ubi|jahe|kunyit|bawang|bakso|roti|donat|kerut|berkerut|wrinkl/i;
const SMOOTH_SPHERE_MAX_R = 0.25;
const DISPLACEMENT_RES = [
  /\battributes\s*\.\s*position\b/,
  /\bdisplace\w*/i,
  /\bmorph(Target|Attributes)?\b/,
  /\bnoise\s*\(/,
];
const MAP_SLOT_RES = [/\bmap\s*:/, /\bnormalMap\s*:/, /\bbumpMap\s*:/, /\broughnessMap\s*:/];
const TEXTURED_BUILDER_RE = /makePBRMat|ctex|canvasToPBRMaps|CanvasTexture|loadGLB/;

function resolveMaterialTextured(worldStripped, matExpr) {
  const expr = (matExpr || "").trim();
  if (!expr) return null; // unknown
  if (TEXTURED_BUILDER_RE.test(expr)) return true;
  if (/^new THREE\.Mesh(Standard|Physical|Basic)Material\s*\(/.test(expr)) {
    return MAP_SLOT_RES.some((re) => re.test(expr));
  }
  if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
    // Variable: find its Mesh*Material constructor literal in this file.
    const def = worldStripped.match(
      new RegExp(`(?:const|let|var)\\s+${expr}\\s*=\\s*new THREE\\.Mesh(?:Standard|Physical|Basic)Material\\s*\\(([\\s\\S]*?)\\)\\s*;`),
    );
    if (def) return MAP_SLOT_RES.some((re) => re.test(def[1]));
    const built = worldStripped.match(
      new RegExp(`(?:const|let|var)\\s+${expr}\\s*=\\s*([^;]*${TEXTURED_BUILDER_RE.source}[^;]*);`),
    );
    if (built) return true;
    return null; // defined elsewhere (imported/shared) — cannot prove flat
  }
  return null;
}

export function checkSmoothSpheres(breakdownPath, worldPath, heroIds = null) {
  const errors = [];
  const warnings = [];
  const breakdown = fs.readFileSync(breakdownPath, "utf8");
  const worldStripped = stripComments(fs.readFileSync(worldPath, "utf8"));
  const worldLines = worldStripped.split("\n");
  const breakdownLines = breakdown.split("\n");
  const lineOfChar = (charIdx) => worldStripped.slice(0, charIdx).split("\n").length - 1;
  const spheres = [];

  const sphereRe = /new THREE\.SphereGeometry\(\s*([^)]*)\)/g;
  for (const m of worldStripped.matchAll(sphereRe)) {
    const args = m[1].split(",").map((a) => a.trim());
    const radius = parseFloat(args[0]);
    if (Number.isNaN(radius)) continue; // variable radius — cannot size it
    if (radius > SMOOTH_SPHERE_MAX_R) continue;
    // Partial sphere (dome/shell): thetaLength is the 7th arg.
    if (args.length >= 7) {
      const thetaLength = parseFloat(args[6]);
      if (!Number.isNaN(thetaLength) && thetaLength < Math.PI - 1e-9) continue;
    }
    const line = lineOfChar(m.index);
    // Material: the 2nd arg of the enclosing `new THREE.Mesh(geo, mat)`.
    // Extracted by balanced-paren scan (a regex would truncate an inline
    // material literal at its first comma and miss a later `map:`).
    let matExpr = null;
    const meshStart = worldStripped.lastIndexOf("new THREE.Mesh(", m.index);
    if (meshStart >= 0 && m.index - meshStart <= 40) {
      const geoEnd = m.index + m[0].length;
      let depth = 0;
      let commaAt = -1;
      for (let i = geoEnd; i < worldStripped.length; i++) {
        const ch = worldStripped[i];
        if (ch === "(") depth += 1;
        else if (ch === ")") {
          if (depth === 0) break;
          depth -= 1;
        } else if (ch === "," && depth === 0) {
          commaAt = i;
          break;
        }
      }
      if (commaAt >= 0) {
        // Material expression runs to the Mesh( closing paren at depth 0.
        let d2 = 0;
        let end = -1;
        for (let i = commaAt + 1; i < worldStripped.length; i++) {
          const ch = worldStripped[i];
          if (ch === "(" || ch === "{") d2 += 1;
          else if (ch === ")" || ch === "}") {
            if (d2 === 0) {
              end = i;
              break;
            }
            d2 -= 1;
          }
        }
        if (end > 0) matExpr = worldStripped.slice(commaAt + 1, end).trim().replace(/,\s*$/, "");
      }
    }
    const textured = resolveMaterialTextured(worldStripped, matExpr);
    if (textured === null) continue; // unresolvable material — do not guess
    if (textured) continue;
    // Displacement near the sphere?
    const nearText = worldLines.slice(Math.max(0, line - 25), line + 26).join("\n");
    if (DISPLACEMENT_RES.some((re) => re.test(nearText))) continue;
    // Attribution: hero prop id within ±40 lines — NEAREST by line
    // distance wins (the date spheres at :727 sit 4 lines below the
    // bungkus_kurma group, 20+ lines below the door prop).
    const nearProps = (heroIds || [])
      .map((id) => {
        let best = Infinity;
        worldLines.forEach((l, i) => {
          if (l.includes(id)) best = Math.min(best, Math.abs(i - line));
        });
        return { id, dist: best };
      })
      .filter((p) => p.dist <= 40)
      .sort((a, b) => a.dist - b.dist)
      .map((p) => p.id);
    if (nearProps.length === 0) continue;
    // Trigger: organic/wrinkled words in the prop id, the breakdown text
    // around the prop's HERO DECLARATION (not the first textual mention
    // — the episode header comment carries the episode tag and would
    // trigger every prop in the file), or the world lines around the
    // sphere.
    const triggerText = [
      nearProps.join(" "),
      ...nearProps.flatMap((id) => {
        const declRe = new RegExp(`id:\\s*"${id}"\\s*,\\s*role:\\s*"hero"`);
        let at = breakdownLines.findIndex((l) => declRe.test(l));
        if (at < 0) at = breakdownLines.findIndex((l) => l.includes(`id: "${id}"`));
        if (at < 0) return [];
        return [breakdownLines.slice(Math.max(0, at - 3), at + 4).join("\n")];
      }),
      nearText,
    ].join("\n");
    if (!ORGANIC_SPHERE_RE.test(triggerText)) continue;
    spheres.push({ prop: nearProps[0], line: line + 1, radius, material: matExpr });
    errors.push(
      `[TEXTURE_SMOOTH_SPHERE] prop "${nearProps[0]}" (world.ts:${line + 1}) is a smooth SphereGeometry(r=${radius}) with a flat material (${matExpr || "?"}) — no map/normalMap/bumpMap and no vertex displacement nearby: surface-normal variance vs the ideal sphere is ~0, a "smooth shiny ball". A real ${nearProps[0].includes("kurma") ? "kurma (date)" : "organic prop"} is wrinkled — it needs a normal map OR vertex displacement (kurma ep 4, R2-2)`,
    );
  }
  return { errors, warnings, spheres };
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

  // (6) smooth-sphere audit (kurma ep 4).
  const smooth = checkSmoothSpheres(breakdownPath, worldPath, heroIds);
  errors.push(...smooth.errors);
  warnings.push(...smooth.warnings);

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
      `[TEXTURE] ${path.basename(argv[glbIdx + 1])}: ${result.stats ? `${result.stats.meshes} mesh(es), ${result.stats.materials} material(s), ${result.stats.images} image(s), ${result.stats.textures} texture(s), UV=${result.stats.hasUV}, ~${result.stats.totalTris} tris, base maps ${result.stats.maps.baseColor}/${result.stats.maps.metallicRoughness}/${result.stats.maps.normal} (base/mr/normal), base map ${result.stats.baseMapRes ?? "?"}px${(result.stats.textureStats || []).map((s) => `, ${s.image}: ${s.skipped ? `stats skipped (${s.skipped})` : `stddev ${s.stddev}, lapVar ${s.lapVar}, hfRatio ${s.hfRatio}`}`).join("")}` : "unparseable"}`,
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
  let total = 0;
  const check = (name, cond, detail = "") => {
    total += 1;
    console.log(`[SELF-TEST] ${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` — ${detail}`}`);
    if (!cond) failures += 1;
  };

  // 16x16 fixture textures (generated with PIL, 2026-12-10): flat solid
  // fill, random noise, and a smooth linear gradient — one per mapKind.
  // The old 1x1 red PNG is kept as "tiny" (too small for gradient
  // stats; its uselessness is covered by the texel-density WARN).
  const FIXTURE_PNG = {
    flat: "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAGUlEQVR4nGM8ceIEAymAiSTVoxpGNQwpDQBdSQJ4ThjLpwAAAABJRU5ErkJggg==",
    noise:
      "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAADG0lEQVR4nAEQA+/8AE7MQCIQ+ukgZ3oNzIqs0H98ZAyX3sv7mdPrULawKVgHjfFJfN973iVUN8hm0zyf7QLnvvlqJxse8g/J5L4KMWii3WwWKm7cylneCGxErJrbmAMzAmJ32pg55wKHvwg4S5UCoABf5Sz+qZed7Kl048ZCJaaJ7hrcOYwxzflJXyIziSpHQBlh+2smTYduMVDkCEEBAAK39/CZoxXRnt7T1mIykIw343X7ACgd+981lyJou1o0KhrxTudFwY0bo+jSANTOewLZTuEL85VbiaSh0xfQmOIL0wwPvZaLH0EWLvd1S2wDmV4lDZRwTUhRNnW7JdCQKKUAUUpaxxMcknc9t4mvuffyRkMHuwPTJ0cV2QYB+S6bXOWOeq1NEx4RbpH1rD3XGM8lAW1shW5K9Ib2HQnzfZDOsTnEXR1fyd80/BL9Eb12EJkAWGVSPTAM29xwhacnIOk5FwFxeicASMcRlqvbxCEtQVDukY9RaO6iomAILzAtdirmFaGtQtzRxB9SdBPWuL7kblYAsYyKTqM06iga4wYB6msW/8KI/hZL8q91g3DU0fD957BxEkvb37n+DXfASH/ihLcIAFXgBDEHQYzYsde7Ek1uf5ZetCgFC5oHT0PGye5pmD9R5b0eT7FA2BYpilLGMRM0LAFZBbkmao3Ml/ovn8VbPcsBLIsr9BukXQGTCOc1ZQAjVKYs+qG/LppCZOlsUKEkGmkAoQ9Z7CgB2g8aBCokozkwmRDVBt5IYVDl2N5uvW7D5QZMl9RqaWQdzsbOKody+64wAR/wTY9HFhrg8XdsXrSl5xGCLzmyMyykUBjkT2/kZDPys1kR9k0umbW6z+eW65EP4AIvyvVEvcXTINPDE4wUqRZMyGfiHtkbFffQnd13tvNOQC7WYbcLy6Vy6kpgN5U/330C+6pU/XKjAjjBBomIRm/IAB5QpoWFsQZ93NQpefhbzRADO1G9uOleIZ31TghRzDgQAj0cDQtvsCHPBnQiZclq6YgiJJBOitzM/lgiiWoT23uB/z9Q+QnIE5i9ZGFiOjPKSmHsbQAXWlCOAAAAAElFTkSuQmCC",
    grad: "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAGUlEQVR4nGNkYGAQJAUwMZAIRjWMahg6GgANtQMdx7MrTAAAAABJRU5ErkJggg==",
  };
  const FIXTURE_JPG = {
    flat: "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7AooooA//2Q==",
    noise:
      "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwA0s/2DaxSeG9JkXxJc3q6g1iJhdXaTSwM9tc7twVYlmyuyRsHz0OBKzEyapqumXGs6b4l15b1U1a4nvJr7TbZkWKWKLcj4814pDsdgZSrQ+TEV5b73IappniWxGs6RHfT3t7HFba0t1YRSWN5cR/8AHwkbzDHyvMExEVZw21ITsZRXbeIYdN1Sx1vXv7T8UajapaRC3jMEsRghjgKFkdBsWSBGmwzAQq91H91laOqj7VU4163NCck4x5Wr3fKoX5rOMbuMnZbW2cUysXDDUXNYeaU9JPSSitGuRubfu2leLmklypXd3Bf/2Q==",
  };

  // Minimal GLB writer (JSON chunk + BIN chunk, pure Buffer).
  const makeGlb = ({ withMaps, withUV, mapW = 1024, mapH = 1024, mapKind = "noise", mapMime = "image/png" }) => {
    // Embedded image bytes: 16x16 fixture PNG/JPEG by mapKind, or the old
    // 1x1 red PNG when mapKind is "tiny".
    const imgBytes =
      mapKind === "tiny"
        ? Buffer.from(
            "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415478da6360000000020001e221bc330000000049454e44ae426082",
            "hex",
          )
        : Buffer.from(
            mapMime === "image/jpeg" ? FIXTURE_JPG[mapKind] : FIXTURE_PNG[mapKind],
            "base64",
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
      const imgView = addBufferView(imgBytes);
      json.images.push({ bufferView: imgView, mimeType: mapMime, name: "diffuse" });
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
    const lowGlb = writeGlb("low-texel.glb", { withMaps: true, withUV: true, mapKind: "tiny" });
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

    // 12. Texture DATA stats: a flat 16x16 PNG base map FAILs.
    r = checkGlb(writeGlb("flat-map.glb", { withMaps: true, withUV: true, mapKind: "flat" }));
    check(
      "flat 16x16 PNG base map fails [TEXTURE_FLAT_DATA] (stddev 0, lapVar 0)",
      r.errors.some((e) => e.includes("[TEXTURE_FLAT_DATA]")),
      JSON.stringify({ errors: r.errors, textureStats: r.stats.textureStats }),
    );

    // 13. Same GLB with a noise map passes the data-stats check.
    r = checkGlb(writeGlb("noise-map.glb", { withMaps: true, withUV: true, mapKind: "noise" }));
    check(
      "noise 16x16 PNG base map passes (no [TEXTURE_FLAT_DATA], no [TEXTURE_LOW_DETAIL])",
      r.errors.length === 0 &&
        !r.warnings.some((w) => w.includes("[TEXTURE_LOW_DETAIL]")) &&
        r.stats.textureStats[0] &&
        r.stats.textureStats[0].lapVar > 1000,
      JSON.stringify({ errors: r.errors, warnings: r.warnings, textureStats: r.stats.textureStats }),
    );

    // 14. A smooth linear-gradient map is WARN-only, never FAIL.
    r = checkGlb(writeGlb("grad-map.glb", { withMaps: true, withUV: true, mapKind: "grad" }));
    check(
      "smooth-gradient 16x16 PNG base map warns [TEXTURE_LOW_DETAIL] but does not fail",
      r.errors.length === 0 && r.warnings.some((w) => w.includes("[TEXTURE_LOW_DETAIL]")),
      JSON.stringify({ errors: r.errors, warnings: r.warnings, textureStats: r.stats.textureStats }),
    );

    // 15. JPEG path (ffmpeg): flat JPEG FAILs, noise JPEG passes. If
    // ffmpeg is absent the stats are skipped, not failed — the test then
    // only asserts the skip is recorded, never a false FAIL.
    const flatJpg = checkGlb(writeGlb("flat-map.jpg.glb", { withMaps: true, withUV: true, mapKind: "flat", mapMime: "image/jpeg" }));
    const noiseJpg = checkGlb(writeGlb("noise-map.jpg.glb", { withMaps: true, withUV: true, mapKind: "noise", mapMime: "image/jpeg" }));
    const jpgSkipped = flatJpg.stats.textureStats[0]?.skipped;
    check(
      "flat 16x16 JPEG base map fails [TEXTURE_FLAT_DATA] via ffmpeg (or records a skip when ffmpeg is absent)",
      jpgSkipped
        ? !flatJpg.errors.some((e) => e.includes("[TEXTURE_FLAT_DATA]"))
        : flatJpg.errors.some((e) => e.includes("[TEXTURE_FLAT_DATA]")),
      JSON.stringify({ errors: flatJpg.errors, textureStats: flatJpg.stats.textureStats }),
    );
    check(
      "noise 16x16 JPEG base map passes via ffmpeg (or records a skip when ffmpeg is absent)",
      jpgSkipped
        ? !noiseJpg.errors.some((e) => e.includes("[TEXTURE_FLAT_DATA]"))
        : noiseJpg.errors.length === 0,
      JSON.stringify({ errors: noiseJpg.errors, textureStats: noiseJpg.stats.textureStats }),
    );

    // 16. Real kurma episode: smooth SphereGeometry dates FAIL.
    const kurma = checkEpisode("kurma-di-pintu-pak-rt", realSeriesDir);
    check(
      'real kurma episode fails [TEXTURE_SMOOTH_SPHERE] on the smooth dates (bungkus_kurma)',
      kurma.errors.some((e) => e.includes("[TEXTURE_SMOOTH_SPHERE]") && e.includes("bungkus_kurma")),
      JSON.stringify(kurma.errors),
    );

    // 17. R1-21 fixture: "butiran tersebar" + 5x plank box FAILs; the
    // real v2 salt line (76 tiny grain boxes) does NOT fire it.
    const bd3 = path.join(tmp, "breakdown-3.ts");
    const w3 = path.join(tmp, "world-3.ts");
    fs.writeFileSync(
      bd3,
      `export const BEATS = [\n  // S28 garis garam: butiran tersebar di jalan\n  { id: "garam", role: "hero", kind: "prop" },\n];\n`,
    );
    fs.writeFileSync(
      w3,
      `const saltMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });\nconst garam = new THREE.Group();\ngaram.name = "garam";\nfor (let i = 0; i < 5; i++) {\n  const plank = box(0.32, 0.012, 0.14, saltMat, -0.6 + i * 0.3, 0.006, 0);\n  garam.add(plank);\n}\nfunction box(w, h, d, m, x, y, z) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y, z); return g; }\n`,
    );
    c = checkClaims(bd3, w3);
    check(
      'R1-21 fixture: "butiran tersebar" + 5x box(0.32, 0.012, 0.14) fails [SHAPE_CLAIM_MISMATCH]',
      c.errors.some((e) => e.includes("[SHAPE_CLAIM_MISMATCH]") && e.includes("garam")),
      JSON.stringify(c.errors),
    );
    check(
      "real v2 episode does NOT fire [SHAPE_CLAIM_MISMATCH] (76 tiny grain boxes are not planks)",
      !v2.errors.some((e) => e.includes("[SHAPE_CLAIM_MISMATCH]")),
      JSON.stringify(v2.errors.filter((e) => e.includes("SHAPE_CLAIM"))),
    );

    // 18. Real Mint GLB: base (diffuse) map stats pass — no flat/low-detail
    // verdict on a real textured map (its near-flat NORMAL map must not trip
    // the check: only base-color images are judged).
    r = checkGlb(mint, { sizeM: 0.27, distanceM: 0.95, fovDeg: 50 });
    check(
      "real Mint GLB base map stats pass (diffuse lapVar >> 5; normal map not judged)",
      r.errors.length === 0 &&
        !r.warnings.some((w) => w.includes("[TEXTURE_LOW_DETAIL]")) &&
        (r.stats.textureStats.find((s) => s.isBaseColor)?.lapVar ?? 0) > 5,
      JSON.stringify({ errors: r.errors, warnings: r.warnings, textureStats: r.stats.textureStats }),
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log(`[SELF-TEST] PASS: all ${total} cases green`);
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
