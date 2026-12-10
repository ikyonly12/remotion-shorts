// scripts/lib/tracking_canvas_v2.mjs
// Canvas call recorder v2 — upgrade of `makeTrackingCanvas` in
// `scripts/lib/load_ts.mjs` (which stays untouched; integration is shipped
// as `~/workspace/scratch-workflow/patch-load-ts-canvas-v2.patch`).
//
// What v1 records: bare counts (`__drawOps`: fills/strokes/texts/images/
// pathOps + `drawnTexts`). What v1 does NOT record: coordinates, the 2D
// affine transform stack (its translate/rotate/scale are no-ops), or the
// fillStyle/font/globalAlpha in effect per call.
//
// What v2 records, per draw call (precedent: jest-canvas-mock /
// vitest-canvas-mock `__getDrawCalls()` — every draw call with its
// arguments, no pixels):
//   - `type` + raw `args`
//   - `bbox`: axis-aligned bounding box in CANVAS pixels, computed by
//     applying the CURRENT transform stack (a real 2D affine matrix,
//     save/restore included) to the call's geometry. Path calls (fill /
//     stroke) carry the bbox of the current path transformed at draw
//     time — the correct canvas semantics (path points are stored in
//     user space; the CTM applies at draw time).
//   - `transform`: snapshot of the CTM `[a,b,c,d,e,f]`
//   - `fillStyle` / `strokeStyle` / `lineWidth` / `font` / `globalAlpha` /
//     `globalCompositeOperation` in effect at the call (gradients are
//     recorded objects with their color stops, so a call's fill can be
//     identified, e.g. the skin radial gradient of a head blob)
//   - `tag`: semantic tag set via `ctx.__tag("eyes")` / cleared with
//     `ctx.__untag()` (opt-in; toon.ts does not tag today — the gate
//     derives face boxes from the face-draw geometry instead, see
//     `scripts/qa_heldprop.mjs`).
//
// `__drawOps` keeps the EXACT v1 counting rules so v2 is a drop-in
// replacement for existing consumers (qa_prop_readability): fillRect
// counts `fills` even for a full-canvas background (only `nonBgFills`/
// `nonBgOps` exclude it); fill() always counts as non-background;
// pathOps count lineTo/arc/ellipse/rect/roundRect/quadraticCurveTo/
// bezierCurveTo/arcTo but never `totalOps`.
//
// Limitations (documented, not silent):
// - No pixels are ever produced: getImageData returns zeroes, as in v1.
// - Text metrics are approximate: width = len * fontSize * 0.6, ascent
//   0.8 * size, descent 0.2 * size (no font file is parsed).
// - Clipping is recorded (a `clip` call with the path bbox) but NOT
//   enforced on later bboxes: a clipped-away call still reports its
//   unclipped bbox. Callers that need clip-exact boxes must intersect
//   with the recorded clip path themselves.
// - `arcTo` bboxes are conservative (they include the control points).

// ---------------------------------------------------------------------------
// 2D affine matrices: [a, b, c, d, e, f] with x' = a*x + c*y + e,
// y' = b*x + d*y + f (the CanvasRenderingContext2D convention).
// ---------------------------------------------------------------------------

export const IDENTITY = [1, 0, 0, 1, 0, 0];

/** m1 * m2 (apply m2 first, then m1). */
export function multiplyMat(m1, m2) {
  const [a1, b1, c1, d1, e1, f1] = m1;
  const [a2, b2, c2, d2, e2, f2] = m2;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
}

export function translateMat(tx, ty) { return [1, 0, 0, 1, tx, ty]; }
export function rotateMat(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [c, s, -s, c, 0, 0];
}
export function scaleMat(sx, sy) { return [sx, 0, 0, sy, 0, 0]; }

/** Apply matrix m to point [x, y]. */
export function applyMat(m, x, y) {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

/** AABB of points (array of [x, y]) after matrix m; null when empty. */
export function bboxOfPoints(points, m) {
  if (!points || points.length === 0) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) {
    const [tx, ty] = m ? applyMat(m, x, y) : [x, y];
    if (tx < x0) x0 = tx; if (ty < y0) y0 = ty;
    if (tx > x1) x1 = tx; if (ty > y1) y1 = ty;
  }
  if (!Number.isFinite(x0)) return null;
  return [x0, y0, x1, y1];
}

/** Union of two AABBs ([x0, y0, x1, y1]); null-tolerant. */
export function unionBoxes(a, b) {
  if (!a) return b ? [...b] : null;
  if (!b) return [...a];
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
}

/** Union bbox of every recorded call that has a bbox (optionally filtered). */
export function bboxOfCalls(calls, predicate = null) {
  let out = null;
  for (const c of calls || []) {
    if (predicate && !predicate(c)) continue;
    out = unionBoxes(out, c.bbox || null);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Style helpers
// ---------------------------------------------------------------------------

function parseFontSize(font) {
  const m = /(\d+(?:\.\d+)?)\s*px/.exec(String(font || ""));
  return m ? Number(m[1]) : 16;
}

/** Human/JSON-friendly description of a fill/stroke style value. */
export function describeStyle(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "object" && Array.isArray(v.stops)) {
    return `gradient:${v.__kind || "?"}(${v.stops.map((s) => `${s.color}@${s.offset}`).join(",")})`;
  }
  return String(v);
}

function makeGradient(kind, args) {
  const g = { __kind: kind, args: [...args], stops: [], addColorStop(offset, color) { this.stops.push({ offset: Number(offset), color: String(color) }); } };
  return g;
}

// Sampled points of an arc/ellipse segment (user space, for bboxes).
function sampleArc(cx, cy, rx, ry, a0, a1, rot = 0, ccw = false) {
  const pts = [];
  const start = a0, end = a1;
  let sweep = end - start;
  if (ccw && sweep > 0) sweep -= Math.PI * 2;
  if (!ccw && sweep < 0) sweep += Math.PI * 2;
  const n = Math.max(4, Math.min(48, Math.ceil(Math.abs(sweep) / (Math.PI / 16))));
  const cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i <= n; i++) {
    const a = start + (sweep * i) / n;
    const x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return pts;
}

// ---------------------------------------------------------------------------
// Recorder
// ---------------------------------------------------------------------------

export function makeTrackingCanvasV2(width = 256, height = 256) {
  const drawOps = {
    fills: 0, nonBgFills: 0, strokes: 0, texts: 0, images: 0,
    pathOps: 0, nonBgOps: 0, totalOps: 0, drawnTexts: [],
  };
  const drawCalls = [];
  const canvas = {
    width, height, style: {},
    __drawOps: drawOps, __drawCalls: drawCalls,
    __isHeadlessStub: true, __isTrackingCanvasV2: true,
    getContext: null,
    __getDrawCalls() { return drawCalls; },
    __reset() { drawCalls.length = 0; for (const k of Object.keys(drawOps)) drawOps[k] = Array.isArray(drawOps[k]) ? [] : 0; },
  };

  // Mutable ctx state (what save()/restore() snapshot).
  const freshState = () => ({
    ctm: [...IDENTITY],
    fillStyle: "", strokeStyle: "", lineWidth: 1, lineCap: "butt", lineJoin: "miter",
    font: "16px sans-serif", textAlign: "left", textBaseline: "alphabetic",
    globalAlpha: 1, globalCompositeOperation: "source-over",
    shadowColor: "", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    tag: null,
  });
  let state = freshState();
  const stack = [];
  // Current path: list of subpaths; each subpath is a list of user-space
  // points. Arc/ellipse segments are sampled into points at record time.
  let path = [];
  let currentSub = null;

  const styleSnapshot = () => ({
    fillStyle: state.fillStyle, strokeStyle: state.strokeStyle,
    lineWidth: state.lineWidth, font: state.font,
    globalAlpha: state.globalAlpha,
    globalCompositeOperation: state.globalCompositeOperation,
    fillStyleDesc: describeStyle(state.fillStyle),
    strokeStyleDesc: describeStyle(state.strokeStyle),
    tag: state.tag,
  });

  const record = (type, args, bbox) => {
    const rec = {
      i: drawCalls.length, type, args: [...args], bbox: bbox ? [...bbox] : null,
      transform: [...state.ctm], ...styleSnapshot(),
    };
    drawCalls.push(rec);
    return rec;
  };

  const pathPoints = () => path.flat();
  const pathBbox = () => bboxOfPoints(pathPoints(), state.ctm);
  // Full-circle arcs inside the current path (transformed centres + radii)
  // — e.g. Pen.dot() wrist dots: beginPath + arc(x, y, r, 0, 2π) + fill.
  const pathArcCenters = () => {
    const out = [];
    for (const sub of path) {
      for (const p of sub) {
        if (p.__arc && Math.abs(p.__arc.a1 - p.__arc.a0 - Math.PI * 2) < 1e-6) {
          const [x, y] = applyMat(state.ctm, p.__arc.x, p.__arc.y);
          // Uniform-scale radius: |a| and |d| agree for the scales we use;
          // take the mean so a mirrored CTM (negative scale) still works.
          const r = p.__arc.r * (Math.abs(state.ctm[0]) + Math.abs(state.ctm[3])) / 2;
          out.push({ x, y, r });
        }
      }
    }
    return out;
  };

  const startSub = (x, y) => { currentSub = [[x, y]]; path.push(currentSub); };
  const appendPt = (x, y) => {
    if (!currentSub) startSub(x, y);
    else currentSub.push([x, y]);
  };

  const target = {
    canvas,
    get fillStyle() { return state.fillStyle; }, set fillStyle(v) { state.fillStyle = v; },
    get strokeStyle() { return state.strokeStyle; }, set strokeStyle(v) { state.strokeStyle = v; },
    get lineWidth() { return state.lineWidth; }, set lineWidth(v) { state.lineWidth = v; },
    get lineCap() { return state.lineCap; }, set lineCap(v) { state.lineCap = v; },
    get lineJoin() { return state.lineJoin; }, set lineJoin(v) { state.lineJoin = v; },
    get font() { return state.font; }, set font(v) { state.font = v; },
    get textAlign() { return state.textAlign; }, set textAlign(v) { state.textAlign = v; },
    get textBaseline() { return state.textBaseline; }, set textBaseline(v) { state.textBaseline = v; },
    get globalAlpha() { return state.globalAlpha; }, set globalAlpha(v) { state.globalAlpha = v; },
    get globalCompositeOperation() { return state.globalCompositeOperation; },
    set globalCompositeOperation(v) { state.globalCompositeOperation = v; },
    get shadowColor() { return state.shadowColor; }, set shadowColor(v) { state.shadowColor = v; },
    get shadowBlur() { return state.shadowBlur; }, set shadowBlur(v) { state.shadowBlur = v; },
    get shadowOffsetX() { return state.shadowOffsetX; }, set shadowOffsetX(v) { state.shadowOffsetX = v; },
    get shadowOffsetY() { return state.shadowOffsetY; }, set shadowOffsetY(v) { state.shadowOffsetY = v; },

    // Semantic tagging (opt-in): tags every following draw call until cleared.
    __tag(label) { state.tag = label == null ? null : String(label); },
    __untag() { state.tag = null; },
    __getTag() { return state.tag; },

    save() {
      stack.push({ ...state, ctm: [...state.ctm] });
      record("save", [], null);
    },
    restore() {
      const prev = stack.pop();
      if (prev) state = prev;
      record("restore", [], null);
    },
    translate(tx = 0, ty = 0) {
      state.ctm = multiplyMat(state.ctm, translateMat(tx, ty));
      record("translate", [tx, ty], null);
    },
    rotate(rad = 0) {
      state.ctm = multiplyMat(state.ctm, rotateMat(rad));
      record("rotate", [rad], null);
    },
    scale(sx = 1, sy = sx) {
      state.ctm = multiplyMat(state.ctm, scaleMat(sx, sy));
      record("scale", [sx, sy], null);
    },
    transform(a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) {
      state.ctm = multiplyMat(state.ctm, [a, b, c, d, e, f]);
      record("transform", [a, b, c, d, e, f], null);
    },
    setTransform(a, b, c, d, e, f) {
      state.ctm = a === undefined ? [...IDENTITY] : [a, b, c, d, e, f];
      record("setTransform", [a, b, c, d, e, f], null);
    },
    resetTransform() {
      state.ctm = [...IDENTITY];
      record("resetTransform", [], null);
    },
    getTransform() { return [...state.ctm]; },

    beginPath() { path = []; currentSub = null; record("beginPath", [], null); },
    closePath() {
      if (currentSub && currentSub.length > 1) currentSub.push([...currentSub[0]]);
      record("closePath", [], null);
    },
    moveTo(x = 0, y = 0) { startSub(x, y); record("moveTo", [x, y], bboxOfPoints([[x, y]], state.ctm)); },
    lineTo(x = 0, y = 0) {
      appendPt(x, y); drawOps.pathOps++;
      record("lineTo", [x, y], bboxOfPoints([[x, y]], state.ctm));
    },
    arc(x = 0, y = 0, r = 0, a0 = 0, a1 = Math.PI * 2, ccw = false) {
      const pts = sampleArc(x, y, r, r, a0, a1, 0, ccw);
      // Tag the sampled points so a later fill() can report full circles.
      const arcPt = [...pts[0]];
      arcPt.__arc = { x, y, r, a0, a1 };
      if (!currentSub) { currentSub = [arcPt]; path.push(currentSub); }
      else currentSub.push(arcPt);
      for (const p of pts.slice(1)) currentSub.push(p);
      drawOps.pathOps++;
      record("arc", [x, y, r, a0, a1, ccw], bboxOfPoints(pts, state.ctm));
    },
    ellipse(x = 0, y = 0, rx = 0, ry = 0, rot = 0, a0 = 0, a1 = Math.PI * 2, ccw = false) {
      const pts = sampleArc(x, y, rx, ry, a0, a1, rot, ccw);
      if (!currentSub) { currentSub = [...pts]; path.push(currentSub); }
      else for (const p of pts) currentSub.push(p);
      drawOps.pathOps++;
      record("ellipse", [x, y, rx, ry, rot, a0, a1, ccw], bboxOfPoints(pts, state.ctm));
    },
    rect(x = 0, y = 0, w = 0, h = 0) {
      startSub(x, y);
      currentSub.push([x + w, y], [x + w, y + h], [x, y + h], [x, y]);
      drawOps.pathOps++;
      record("rect", [x, y, w, h], bboxOfPoints(currentSub, state.ctm));
    },
    roundRect(x = 0, y = 0, w = 0, h = 0) {
      startSub(x, y);
      currentSub.push([x + w, y], [x + w, y + h], [x, y + h], [x, y]);
      drawOps.pathOps++;
      record("roundRect", [x, y, w, h], bboxOfPoints(currentSub, state.ctm));
    },
    quadraticCurveTo(cpx = 0, cpy = 0, x = 0, y = 0) {
      // Conservative bbox: include the control point (curve lies inside
      // its control polygon).
      appendPt(cpx, cpy); appendPt(x, y);
      drawOps.pathOps++;
      record("quadraticCurveTo", [cpx, cpy, x, y], bboxOfPoints([[cpx, cpy], [x, y]], state.ctm));
    },
    bezierCurveTo(cp1x = 0, cp1y = 0, cp2x = 0, cp2y = 0, x = 0, y = 0) {
      appendPt(cp1x, cp1y); appendPt(cp2x, cp2y); appendPt(x, y);
      drawOps.pathOps++;
      record("bezierCurveTo", [cp1x, cp1y, cp2x, cp2y, x, y],
        bboxOfPoints([[cp1x, cp1y], [cp2x, cp2y], [x, y]], state.ctm));
    },
    arcTo(x1 = 0, y1 = 0, x2 = 0, y2 = 0, r = 0) {
      appendPt(x1, y1); appendPt(x2, y2);
      drawOps.pathOps++;
      record("arcTo", [x1, y1, x2, y2, r], bboxOfPoints([[x1, y1], [x2, y2]], state.ctm));
    },
    clip() {
      const rec = record("clip", [], pathBbox());
      rec.pathBbox = rec.bbox;
    },
    setLineDash() {},
    getLineDash() { return []; },

    fillRect(x = 0, y = 0, w = 0, h = 0) {
      drawOps.fills++; drawOps.totalOps++;
      const cw = canvas.width || 256, ch = canvas.height || 256;
      const isFullBg = x <= 1 && y <= 1 && w >= cw - 1 && h >= ch - 1;
      if (!isFullBg && w > 0 && h > 0) { drawOps.nonBgFills++; drawOps.nonBgOps++; }
      record("fillRect", [x, y, w, h],
        bboxOfPoints([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], state.ctm));
    },
    clearRect(x = 0, y = 0, w = 0, h = 0) {
      record("clearRect", [x, y, w, h],
        bboxOfPoints([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], state.ctm));
    },
    strokeRect(x = 0, y = 0, w = 0, h = 0) {
      drawOps.strokes++; drawOps.totalOps++; drawOps.nonBgOps++;
      record("strokeRect", [x, y, w, h],
        bboxOfPoints([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], state.ctm));
    },
    fill(rule) {
      drawOps.fills++; drawOps.nonBgFills++; drawOps.totalOps++; drawOps.nonBgOps++;
      const rec = record("fill", rule === undefined ? [] : [rule], pathBbox());
      rec.pathBbox = rec.bbox; rec.arcCenters = pathArcCenters();
    },
    stroke() {
      drawOps.strokes++; drawOps.totalOps++; drawOps.nonBgOps++;
      const rec = record("stroke", [], pathBbox());
      rec.pathBbox = rec.bbox; rec.arcCenters = pathArcCenters();
    },
    fillText(text, x = 0, y = 0, maxWidth) {
      drawOps.texts++; drawOps.fills++; drawOps.totalOps++; drawOps.nonBgOps++;
      const s = String(text ?? "").trim();
      if (s) drawOps.drawnTexts.push(s);
      const size = parseFontSize(state.font);
      const w = this.measureText(text).width;
      const m = maxWidth !== undefined ? Math.min(w, maxWidth) : w;
      let x0 = x;
      if (state.textAlign === "center" || state.textAlign === "middle") x0 = x - m / 2;
      else if (state.textAlign === "right" || state.textAlign === "end") x0 = x - m;
      const rec = record("fillText", [text, x, y, maxWidth],
        bboxOfPoints([[x0, y - 0.8 * size], [x0 + m, y - 0.8 * size], [x0 + m, y + 0.2 * size], [x0, y + 0.2 * size]], state.ctm));
      rec.text = String(text ?? "");
    },
    strokeText(text, x = 0, y = 0, maxWidth) {
      drawOps.texts++; drawOps.strokes++; drawOps.totalOps++; drawOps.nonBgOps++;
      const s = String(text ?? "").trim();
      if (s) drawOps.drawnTexts.push(s);
      const size = parseFontSize(state.font);
      const w = this.measureText(text).width;
      const m = maxWidth !== undefined ? Math.min(w, maxWidth) : w;
      let x0 = x;
      if (state.textAlign === "center" || state.textAlign === "middle") x0 = x - m / 2;
      else if (state.textAlign === "right" || state.textAlign === "end") x0 = x - m;
      const rec = record("strokeText", [text, x, y, maxWidth],
        bboxOfPoints([[x0, y - 0.8 * size], [x0 + m, y - 0.8 * size], [x0 + m, y + 0.2 * size], [x0, y + 0.2 * size]], state.ctm));
      rec.text = String(text ?? "");
    },
    drawImage(img, ...rest) {
      drawOps.images++; drawOps.totalOps++; drawOps.nonBgOps++;
      // drawImage(img, dx, dy) | (img, dx, dy, dw, dh) | (img, sx, sy, sw, sh, dx, dy, dw, dh)
      let dx = 0, dy = 0, dw = 0, dh = 0;
      if (rest.length >= 4) { [dx, dy, dw, dh] = rest.slice(-4); }
      else if (rest.length >= 2) { [dx, dy] = rest; dw = img?.width || 0; dh = img?.height || 0; }
      record("drawImage", [img, ...rest],
        bboxOfPoints([[dx, dy], [dx + dw, dy], [dx + dw, dy + dh], [dx, dy + dh]], state.ctm));
    },
    measureText(t) {
      const size = parseFontSize(state.font);
      return { width: String(t || "").length * size * 0.6 };
    },
    createLinearGradient(x0, y0, x1, y1) { return makeGradient("linear", [x0, y0, x1, y1]); },
    createRadialGradient(x0, y0, r0, x1, y1, r1) { return makeGradient("radial", [x0, y0, r0, x1, y1, r1]); },
    createPattern() { return {}; },
    createImageData(w, h) {
      return { data: new Uint8ClampedArray(Math.max(4, Math.round(w || 1) * Math.round(h || 1) * 4)), width: Math.round(w || 1), height: Math.round(h || 1) };
    },
    getImageData(_x, _y, w, h) {
      return { data: new Uint8ClampedArray(Math.max(4, Math.round(w || 1) * Math.round(h || 1) * 4)), width: Math.round(w || 1), height: Math.round(h || 1) };
    },
    putImageData(imgData, ...rest) {
      const data = imgData?.data;
      if (data && data.length) {
        let nonZero = false;
        const step = Math.max(1, Math.floor(data.length / 256));
        for (let i = 0; i < data.length; i += step) {
          if (data[i] !== 0) { nonZero = true; break; }
        }
        if (nonZero) { drawOps.images++; drawOps.totalOps++; drawOps.nonBgOps++; }
      }
      record("putImageData", [imgData, ...rest], null);
    },
    // Introspection helpers for gates (not part of the canvas API).
    __getPath() { return path.map((sub) => sub.map(([x, y]) => [x, y])); },
    __drawOps: drawOps,
    __drawCalls: drawCalls,
  };

  const noop = () => {};
  const proxyCtx = new Proxy(target, {
    get(t, prop) {
      if (prop in t) {
        const v = t[prop];
        return typeof v === "function" ? v.bind(t) : v;
      }
      return noop;
    },
    set(t, prop, value) {
      if (prop === "__semanticTag") { state.tag = value == null ? null : String(value); return true; }
      t[prop] = value;
      return true;
    },
  });
  canvas.getContext = () => proxyCtx;
  return canvas;
}

/** Drop-in for `installDomCanvasStub` (load_ts.mjs): document.createElement("canvas") returns a v2 recorder. */
export function installDomCanvasStubV2() {
  if (typeof globalThis.document === "undefined") {
    globalThis.document = { createElement: () => makeTrackingCanvasV2(256, 256) };
    return;
  }
  const prevCreate = globalThis.document.createElement;
  if (prevCreate && !prevCreate.__isTrackingCanvasV2Wrapper) {
    const wrapped = (tag, ...rest) => {
      if (String(tag).toLowerCase() === "canvas") {
        const el = prevCreate.call(globalThis.document, tag, ...rest);
        if (el && !el.__drawOps) return makeTrackingCanvasV2(el.width || 256, el.height || 256);
        return el;
      }
      return prevCreate.call(globalThis.document, tag, ...rest);
    };
    wrapped.__isTrackingCanvasV2Wrapper = true;
    globalThis.document.createElement = wrapped;
  }
}
