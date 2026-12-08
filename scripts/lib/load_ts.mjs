// Minimal headless TypeScript loader for QA scripts: transpiles a .ts/.tsx file (and its relative .ts/.tsx/.json
// imports) to CommonJS in-process with an invalidation-safe sha256 disk cache in `out/.ts_cache/`.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TS_CACHE_DIR = path.join(ROOT, "out", ".ts_cache");
let _tsMod = null;
function getTs() {
  if (!_tsMod) _tsMod = require("typescript");
  return _tsMod;
}

const memCache = new Map();

function transpileCached(abs, src, jsxMode) {
  const key = crypto
    .createHash("sha256")
    .update(abs)
    .update("|v1|")
    .update(jsxMode)
    .update("|")
    .update(src)
    .digest("hex")
    .slice(0, 24);
  const cacheFile = path.join(TS_CACHE_DIR, `${key}.cjs`);
  try {
    if (fs.existsSync(cacheFile)) return fs.readFileSync(cacheFile, "utf8");
  } catch { /* fall through to compile */ }

  const ts = getTs();
  const { outputText } = ts.transpileModule(src, {
    fileName: abs,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: jsxMode === "react" ? ts.JsxEmit.React : ts.JsxEmit.ReactJSX,
    },
  });
  try {
    fs.mkdirSync(TS_CACHE_DIR, { recursive: true });
    const tmp = `${cacheFile}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, outputText, "utf8");
    try { fs.renameSync(tmp, cacheFile); } catch { fs.rmSync(tmp, { force: true }); }
  } catch { /* non-fatal if read-only */ }
  return outputText;
}

export function loadTs(file, opts = {}) {
  const jsxMode = opts.jsx === "react" ? "react" : "react-jsx";
  const abs = path.resolve(file);
  const memKey = `${jsxMode}:${abs}`;
  if (memCache.has(memKey)) return memCache.get(memKey);
  const src = fs.readFileSync(abs, "utf8");
  const outputText = transpileCached(abs, src, jsxMode);
  const mod = { exports: {} };
  memCache.set(memKey, mod.exports);
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(abs), spec);
      for (const ext of [".ts", ".tsx"]) if (fs.existsSync(target + ext)) return loadTs(target + ext, opts);
      if (fs.existsSync(target) && target.endsWith(".json")) return JSON.parse(fs.readFileSync(target, "utf8"));
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, { filename: abs }).runInThisContext();
  fn(mod.exports, localRequire, mod, abs, path.dirname(abs));
  memCache.set(memKey, mod.exports);
  return mod.exports;
}

export const loadTsModule = loadTs;

export function makeTrackingCanvas(width = 256, height = 256) {
  const drawOps = {
    fills: 0,
    nonBgFills: 0,
    strokes: 0,
    texts: 0,
    images: 0,
    pathOps: 0,
    nonBgOps: 0,
    totalOps: 0,
    drawnTexts: [],
  };
  const canvas = { width, height, style: {}, __drawOps: drawOps, __isHeadlessStub: true, getContext: null };
  const noopGrad = () => ({ addColorStop: () => {} });
  const ctx = {
    canvas,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "16px sans-serif",
    textAlign: "left",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    scale: () => {},
    transform: () => {},
    setTransform: () => {},
    resetTransform: () => {},
    beginPath: () => {},
    closePath: () => {},
    clip: () => {},
    setLineDash: () => {},
    getLineDash: () => [],
    moveTo: () => {},
    lineTo: () => { drawOps.pathOps++; },
    arc: () => { drawOps.pathOps++; },
    ellipse: () => { drawOps.pathOps++; },
    rect: () => { drawOps.pathOps++; },
    roundRect: () => { drawOps.pathOps++; },
    quadraticCurveTo: () => { drawOps.pathOps++; },
    bezierCurveTo: () => { drawOps.pathOps++; },
    arcTo: () => { drawOps.pathOps++; },
    fillRect: (x = 0, y = 0, w = 0, h = 0) => {
      drawOps.fills++;
      drawOps.totalOps++;
      const cw = canvas.width || 256;
      const ch = canvas.height || 256;
      const isFullBg = x <= 1 && y <= 1 && w >= cw - 1 && h >= ch - 1;
      if (!isFullBg && w > 0 && h > 0) {
        drawOps.nonBgFills++;
        drawOps.nonBgOps++;
      }
    },
    clearRect: () => {},
    strokeRect: () => {
      drawOps.strokes++;
      drawOps.totalOps++;
      drawOps.nonBgOps++;
    },
    fill: () => {
      drawOps.fills++;
      drawOps.nonBgFills++;
      drawOps.totalOps++;
      drawOps.nonBgOps++;
    },
    stroke: () => {
      drawOps.strokes++;
      drawOps.totalOps++;
      drawOps.nonBgOps++;
    },
    fillText: (text) => {
      drawOps.texts++;
      drawOps.fills++;
      drawOps.totalOps++;
      drawOps.nonBgOps++;
      const s = String(text ?? "").trim();
      if (s) drawOps.drawnTexts.push(s);
    },
    strokeText: (text) => {
      drawOps.texts++;
      drawOps.strokes++;
      drawOps.totalOps++;
      drawOps.nonBgOps++;
      const s = String(text ?? "").trim();
      if (s) drawOps.drawnTexts.push(s);
    },
    drawImage: () => {
      drawOps.images++;
      drawOps.totalOps++;
      drawOps.nonBgOps++;
    },
    measureText: (t) => ({ width: String(t || "").length * 10 }),
    createLinearGradient: noopGrad,
    createRadialGradient: noopGrad,
    createPattern: () => ({}),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w || 1) * Math.round(h || 1) * 4)), width: Math.round(w || 1), height: Math.round(h || 1) }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w || 1) * Math.round(h || 1) * 4)), width: Math.round(w || 1), height: Math.round(h || 1) }),
    putImageData: (imgData) => {
      const data = imgData?.data;
      if (data && data.length) {
        let nonZero = false;
        const step = Math.max(1, Math.floor(data.length / 256));
        for (let i = 0; i < data.length; i += step) {
          if (data[i] !== 0) { nonZero = true; break; }
        }
        if (nonZero) {
          drawOps.images++;
          drawOps.totalOps++;
          drawOps.nonBgOps++;
        }
      }
    },
  };
  const noop = () => {};
  const proxyCtx = new Proxy(ctx, {
    get(target, prop) { return prop in target ? target[prop] : noop; },
    set(target, prop, value) { target[prop] = value; return true; },
  });
  canvas.getContext = () => proxyCtx;
  return canvas;
}

export function installDomCanvasStub() {
  if (typeof globalThis.document === "undefined") {
    globalThis.document = { createElement: () => makeTrackingCanvas(256, 256) };
    return;
  }
  const prevCreate = globalThis.document.createElement;
  if (prevCreate && !prevCreate.__isTrackingCanvasWrapper) {
    const wrapped = (tag, ...rest) => {
      if (String(tag).toLowerCase() === "canvas") {
        const el = prevCreate.call(globalThis.document, tag, ...rest);
        if (el && !el.__drawOps) return makeTrackingCanvas(el.width || 256, el.height || 256);
        return el;
      }
      return prevCreate.call(globalThis.document, tag, ...rest);
    };
    wrapped.__isTrackingCanvasWrapper = true;
    globalThis.document.createElement = wrapped;
  }
}
