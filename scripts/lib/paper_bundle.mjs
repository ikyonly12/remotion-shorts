import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CACHE_DIR = path.join(ROOT, "out", ".paper_bundle_cache");

/** Install lightweight Node Canvas2D stub for geometry/framing QA without WebGL. */
export function installPaperCanvasStub({ headlessGeom = true } = {}) {
  if (headlessGeom) {
    globalThis.__PAPER_HEADLESS_GEOM = true;
    process.env.PAPER_HEADLESS_GEOM = "1";
  }
  const noop = () => {};
  const grad = { addColorStop: noop };
  const img = (w, h) => ({
    width: w | 0,
    height: h | 0,
    data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)),
  });
  const ctx = new Proxy(
    {},
    {
      get: (_t, k) => {
        if (k === "createImageData") return (w, h) => img(typeof w === "object" ? w.width : w, h ?? w?.height);
        if (k === "getImageData") return (_x, _y, w, h) => img(w, h);
        if (k === "measureText") return (t) => ({ width: String(t).length * 10 });
        if (k === "createLinearGradient" || k === "createRadialGradient" || k === "createPattern" || k === "createConicGradient") {
          return () => grad;
        }
        return noop;
      },
      set: () => true,
    },
  );
  globalThis.document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, toDataURL: () => "" }),
  };
  const noopProxy = new Proxy(function () {}, {
    get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : noopProxy),
    apply: () => noopProxy,
    construct: () => noopProxy,
  });
  globalThis.DOMMatrix ??= noopProxy;
  globalThis.Path2D ??= noopProxy;
}

function fileHash(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex").slice(0, 16);
}

function cacheIsFresh(depsPath, mjsPath) {
  if (!fs.existsSync(depsPath) || !fs.existsSync(mjsPath)) return false;
  try {
    const meta = JSON.parse(fs.readFileSync(depsPath, "utf8"));
    if (!Array.isArray(meta.inputs) || meta.inputs.length === 0) return false;
    for (const item of meta.inputs) {
      const st = fs.statSync(item.path);
      if (st.mtimeMs === item.mtimeMs && st.size === item.size) continue;
      if (fileHash(item.path) !== item.hash) return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Bundle `relEntry` via esbuild once into `out/.paper_bundle_cache/` and reuse it across QA scripts/runs
 * until any transitive dependency in esbuild's metafile changes.
 */
export async function loadBundledPaperModule(relEntry, { external = [] } = {}) {
  const absEntry = path.resolve(ROOT, relEntry);
  const extKey = [...external].sort().join(",");
  const cacheKey = crypto.createHash("sha256").update(`${relEntry}|${extKey}`).digest("hex").slice(0, 12);
  const safeName = path.basename(relEntry, path.extname(relEntry)).replace(/[^a-z0-9_-]/gi, "_");
  const mjsPath = path.join(CACHE_DIR, `${safeName}_${cacheKey}.mjs`);
  const depsPath = path.join(CACHE_DIR, `${safeName}_${cacheKey}.deps.json`);

  fs.mkdirSync(CACHE_DIR, { recursive: true });
  if (!cacheIsFresh(depsPath, mjsPath)) {
    const tmpOut = `${mjsPath}.${process.pid}.${Date.now()}.tmp.mjs`;
    const tmpDeps = `${depsPath}.${process.pid}.${Date.now()}.tmp.json`;
    const res = await build({
      entryPoints: [absEntry],
      bundle: true,
      platform: "node",
      format: "esm",
      outfile: tmpOut,
      logLevel: "error",
      jsx: "automatic",
      metafile: true,
      ...(external.length ? { external } : {}),
    });
    const inputs = Object.keys(res.metafile?.inputs ?? {})
      .map((p) => path.resolve(ROOT, p))
      .filter((p) => fs.existsSync(p) && !p.includes(`${path.sep}node_modules${path.sep}`))
      .map((p) => {
        const st = fs.statSync(p);
        return { path: p, mtimeMs: st.mtimeMs, size: st.size, hash: fileHash(p) };
      });
    fs.writeFileSync(tmpDeps, JSON.stringify({ entry: relEntry, inputs }));
    try {
      fs.renameSync(tmpOut, mjsPath);
      fs.renameSync(tmpDeps, depsPath);
    } catch {
      // Another concurrent worker may have refreshed the same cache key; clean temp files cleanly.
      fs.rmSync(tmpOut, { force: true });
      fs.rmSync(tmpDeps, { force: true });
    }
  }
  return import(pathToFileURL(mjsPath).href);
}
