// Geometry-recording 2D canvas for headless QA (no pixels, no rendering).
//
// The normal headless stub (load_ts.mjs makeTrackingCanvas) only COUNTS draw
// calls. Gates that need to know WHERE a card is opaque (which part of a
// billboard is the face, whether a ray that hits a tree card hits leaves or
// the transparent gap between them) need the actual filled shapes. This
// canvas tracks the 2D transform stack and records every fill() as a list of
// polygons in canvas PIXEL space, so a gate can ask "is pixel (x, y) covered".
//
// Limits (documented, not hidden): clip() regions are ignored (coverage is a
// slight over-estimate), strokes are recorded as fat polylines only when
// lineWidth >= 3 px, destination-out erasing is ignored, drawImage/text are
// treated as their bounding rectangle. All of these over-estimate coverage,
// i.e. they can only make a blocker look MORE solid, never hide one.

const STEP_RAD = Math.PI / 16;

function mulM(a, b) {
  // [a b c d e f] canvas matrix: x' = a x + c y + e ; y' = b x + d y + f
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

function bboxOf(poly) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of poly) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}

export function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi) inside = !inside;
  }
  return inside;
}

/** True when canvas pixel (x, y) lies inside any recorded opaque fill. */
export function canvasCovers(canvas, x, y) {
  const fills = canvas?.__fills;
  if (!fills) return null; // unknown canvas: caller decides
  for (const f of fills) {
    const b = f.bbox;
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
    if (f.polys.some((p) => pointInPoly(x, y, p))) return true;
  }
  return false;
}

function strokeToPoly(pts, w) {
  // Thick polyline as a quad per segment (good enough for coverage).
  const out = [];
  const h = w / 2;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = (-dy / L) * h, ny = (dx / L) * h;
    out.push([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  return out;
}

export function makeGeomCanvas(width = 256, height = 256) {
  const canvas = { width, height, style: {}, __fills: [], __heads: [], __isGeomCanvas: true, __isHeadlessStub: true };
  let M = [1, 0, 0, 1, 0, 0];
  const stack = [];
  let subs = [];
  let cur = null;
  const tp = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  const lineTo = (x, y) => { if (!cur) { cur = [tp(x, y)]; subs.push(cur); } else cur.push(tp(x, y)); };
  const last = () => (cur && cur.length ? cur[cur.length - 1] : null);
  const inv = () => {
    const det = M[0] * M[3] - M[1] * M[2] || 1e-12;
    return (px, py) => {
      const x = px - M[4], y = py - M[5];
      return [(M[3] * x - M[2] * y) / det, (-M[1] * x + M[0] * y) / det];
    };
  };
  const record = (polys, kind) => {
    const keep = polys.filter((p) => p.length >= 3);
    if (!keep.length) return;
    if ((ctx.globalAlpha ?? 1) < 0.35) return; // near-invisible wash: not an occluder
    if (ctx.globalCompositeOperation && ctx.globalCompositeOperation !== "source-over") return;
    const all = keep.flat();
    const entry = { polys: keep, bbox: bboxOf(all), kind };
    canvas.__fills.push(entry);
    if (canvas.__markHead && kind === "fill") { canvas.__heads.push(entry); canvas.__markHead = false; }
  };
  const ctx = {
    canvas,
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter",
    font: "16px sans-serif", textAlign: "left", textBaseline: "alphabetic", globalAlpha: 1,
    globalCompositeOperation: "source-over", shadowColor: "", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    imageSmoothingEnabled: true, filter: "none",
    save() { stack.push({ M: M.slice(), a: ctx.globalAlpha, c: ctx.globalCompositeOperation }); },
    restore() { const s = stack.pop(); if (s) { M = s.M; ctx.globalAlpha = s.a; ctx.globalCompositeOperation = s.c; } },
    translate(x, y) { M = mulM(M, [1, 0, 0, 1, x, y]); },
    scale(x, y) { M = mulM(M, [x, 0, 0, y, 0, 0]); },
    rotate(a) { const c = Math.cos(a), s = Math.sin(a); M = mulM(M, [c, s, -s, c, 0, 0]); },
    transform(a, b, c, d, e, f) { M = mulM(M, [a, b, c, d, e, f]); },
    setTransform(a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) {
      if (typeof a === "object" && a) M = [a.a ?? 1, a.b ?? 0, a.c ?? 0, a.d ?? 1, a.e ?? 0, a.f ?? 0];
      else M = [a, b, c, d, e, f];
    },
    resetTransform() { M = [1, 0, 0, 1, 0, 0]; },
    getTransform() { return { a: M[0], b: M[1], c: M[2], d: M[3], e: M[4], f: M[5] }; },
    beginPath() { subs = []; cur = null; },
    closePath() { if (cur && cur.length) { const p0 = cur[0]; cur = [p0.slice()]; subs.push(cur); } },
    moveTo(x, y) { cur = [tp(x, y)]; subs.push(cur); },
    lineTo,
    rect(x, y, w, h) { ctx.moveTo(x, y); lineTo(x + w, y); lineTo(x + w, y + h); lineTo(x, y + h); ctx.closePath(); },
    roundRect(x, y, w, h) { ctx.rect(x, y, w, h); },
    arc(cx, cy, r, a0, a1, ccw = false) { ctx.ellipse(cx, cy, r, r, 0, a0, a1, ccw); },
    ellipse(cx, cy, rx, ry, rot, a0, a1, ccw = false) {
      let span = a1 - a0;
      if (ccw) { if (span > 0) span -= Math.PI * 2 * Math.ceil(span / (Math.PI * 2)); }
      else if (span < 0) span += Math.PI * 2 * Math.ceil(-span / (Math.PI * 2));
      if (Math.abs(span) > Math.PI * 2) span = Math.sign(span) * Math.PI * 2;
      const n = Math.max(4, Math.ceil(Math.abs(span) / STEP_RAD));
      const cr = Math.cos(rot), sr = Math.sin(rot);
      for (let i = 0; i <= n; i++) {
        const a = a0 + (span * i) / n, ex = rx * Math.cos(a), ey = ry * Math.sin(a);
        lineTo(cx + ex * cr - ey * sr, cy + ex * sr + ey * cr);
      }
    },
    arcTo(x1, y1, x2, y2) { lineTo(x1, y1); lineTo(x2, y2); },
    quadraticCurveTo(qx, qy, x, y) {
      const l = last(); if (!l) { lineTo(x, y); return; }
      const [sx, sy] = inv()(l[0], l[1]);
      for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; lineTo(u * u * sx + 2 * u * t * qx + t * t * x, u * u * sy + 2 * u * t * qy + t * t * y); }
    },
    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
      const l = last(); if (!l) { lineTo(x, y); return; }
      const [sx, sy] = inv()(l[0], l[1]);
      for (let i = 1; i <= 10; i++) {
        const t = i / 10, u = 1 - t;
        lineTo(u * u * u * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y);
      }
    },
    fill() { record(subs.map((s) => s.slice()), "fill"); },
    stroke() {
      const pxW = (ctx.lineWidth || 1) * Math.hypot(M[0], M[1]);
      if (pxW < 3) return;
      record(subs.flatMap((s) => strokeToPoly(s, pxW)), "stroke");
    },
    clip() {},
    fillRect(x, y, w, h) {
      const s0 = subs, c0 = cur;
      subs = []; cur = null; ctx.rect(x, y, w, h); record(subs.map((s) => s.slice()), "fill");
      subs = s0; cur = c0;
    },
    strokeRect() {},
    clearRect(x, y, w, h) {
      const [px0, py0] = tp(x, y), [px1, py1] = tp(x + w, y + h);
      if (Math.min(px0, px1) <= 0 && Math.min(py0, py1) <= 0 && Math.max(px0, px1) >= canvas.width && Math.max(py0, py1) >= canvas.height) {
        canvas.__fills = []; canvas.__heads = [];
      }
    },
    fillText(t, x, y) { const w = String(t ?? "").length * 10; ctx.fillRect(x, y - 12, w, 14); },
    strokeText() {},
    drawImage(img, ...a) {
      if (a.length === 2) ctx.fillRect(a[0], a[1], img?.width ?? 0, img?.height ?? 0);
      else if (a.length === 4) ctx.fillRect(a[0], a[1], a[2], a[3]);
      else if (a.length === 8) ctx.fillRect(a[4], a[5], a[6], a[7]);
    },
    measureText: (t) => ({ width: String(t || "").length * 10, actualBoundingBoxAscent: 12, actualBoundingBoxDescent: 3 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createConicGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
    setLineDash() {}, getLineDash: () => [],
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w || 1) * Math.round(h || 1) * 4)), width: Math.round(w || 1), height: Math.round(h || 1) }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w || 1) * Math.round(h || 1) * 4)), width: Math.round(w || 1), height: Math.round(h || 1) }),
    putImageData() {},
    isPointInPath: () => false,
  };
  const noop = () => {};
  const proxy = new Proxy(ctx, {
    get(t, p) { return p in t ? t[p] : noop; },
    set(t, p, v) { t[p] = v; return true; },
  });
  canvas.getContext = () => proxy;
  canvas.toDataURL = () => "data:,";
  return canvas;
}

/** Make every document.createElement("canvas") a geometry-recording canvas. Call BEFORE loading TS modules. */
export function installGeomCanvas() {
  const make = (tag) => (String(tag).toLowerCase() === "canvas" ? makeGeomCanvas(256, 256) : { style: {}, setAttribute() {}, appendChild() {} });
  globalThis.document = { createElement: make, createElementNS: (_ns, tag) => make(tag) };
}
