#!/usr/bin/env node
/**
 * qa_paper_print.mjs — T0 gate of the paper PRINT engine (src/core/paperPrint.ts + config/paper_motifs.json), no WebGL:
 * tiles are pure pixel math, evaluated here in Node at a small size.
 *   [PAPER_PRINT_SCHEMA]          unknown generator / palette / role outside the palette / missing region|tech
 *   [PAPER_PRINT_SEAM]            the tile does not wrap: evaluated one full period over (u + 1, v + 1) the pattern
 *                                 changes (non-integer counts / frequencies) — exact, unlike a pixel-jump heuristic
 *   [PAPER_PRINT_NONDETERMINISTIC] the same motif + seed gives different pixels twice
 *   [PAPER_PRINT_FLAT]            one colour covers too much of the tile, or too few colours show, or too little edge
 *                                 detail (a printed paper surface must carry pattern: C1/C2 "flat paper" findings)
 *   [PAPER_PRINT_LIBRARY]         fewer motifs / regions than the library floor (Nusantara breadth, anti-repetition)
 * Bands: config/paper_quality.json "print" (edge / colour shares are judged at --px, default 192: keep it fixed). Usage:
 *   node scripts/qa_paper_print.mjs [--px 192] [--sheet out/print_sheet.png [--sheet-px 256]] [--json] | --self-test
 * --sheet writes a contact sheet PNG (local look, gitignored out/) — a texture tile is not a render; the eye review of
 * the motifs in a scene still happens on cloud T1 stills.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

async function load() {
  const out = path.join(ROOT, "out", `.paper_print_${process.pid}.mjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await build({ entryPoints: [path.join(ROOT, "src/core/paperPrint.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
  try { return await import(pathToFileURL(out).href); } finally { fs.rmSync(out, { force: true }); }
}

/** per-tile stats from RGBA pixels */
export function tileStats(px, n) {
  const L = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
  const at = (x, y) => (y * n + x) * 4;
  const colDiff = (a, b) => { let s = 0; for (let y = 0; y < n; y++) s += Math.abs(L(at(a, y)) - L(at(b, y))); return s / n; };
  const rowDiff = (a, b) => { let s = 0; for (let x = 0; x < n; x++) s += Math.abs(L(at(x, a)) - L(at(x, b))); return s / n; };
  let inC = 0, inR = 0;
  for (let i = 0; i < n - 1; i++) { inC += colDiff(i, i + 1); inR += rowDiff(i, i + 1); }
  inC /= n - 1; inR /= n - 1;
  const seam = Math.max(colDiff(n - 1, 0) / Math.max(1, inC), rowDiff(n - 1, 0) / Math.max(1, inR));
  // colour clusters: quantise to 4 bits/channel, shares of the top bins
  const bins = new Map();
  for (let i = 0; i < px.length; i += 4) { const k = (px[i] >> 4) * 256 + (px[i + 1] >> 4) * 16 + (px[i + 2] >> 4); bins.set(k, (bins.get(k) ?? 0) + 1); }
  const shares = [...bins.values()].map((c) => c / (n * n)).sort((a, b) => b - a);
  const top = shares[0], colours = shares.filter((s) => s >= 0.03).length;
  // edge detail: share of pixels with a luma step > 18 to the right or below
  let edges = 0;
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const l = L(at(x, y)); if (Math.abs(l - L(at(x + 1, y))) > 18 || Math.abs(l - L(at(x, y + 1))) > 18) edges++; }
  let h = 0x811c9dc5; for (let i = 0; i < px.length; i += 3) h = Math.imul(h ^ px[i], 16777619);
  return { seam: +seam.toFixed(2), top: +top.toFixed(3), colours, edges: +(edges / ((n - 1) * (n - 1))).toFixed(3), hash: (h >>> 0).toString(16) };
}

export function judge(mod, doc, print, bands, n) {
  const issues = mod.validateMotifs(doc, print).map((i) => ({ code: i.code, motif: i.motif, msg: i.msg }));
  const stats = {};
  for (const [id, def] of Object.entries(doc.motifs)) {
    if (issues.some((i) => i.motif === id)) continue;
    const cols = print[def.palette];
    const a = mod.printPixels(def, cols, n, 1), b = mod.printPixels(def, cols, n, 1);
    const s = { ...tileStats(a, n), ...mod.roleStats(def, n) }, s2 = tileStats(b, n);   // flatness on printed roles
    stats[id] = s;
    const bad = (code, msg) => issues.push({ code, motif: id, msg });
    if (s.hash !== s2.hash) bad("PAPER_PRINT_NONDETERMINISTIC", "two renders of the same motif + seed differ — FIX: hash2 / seeded noise only");
    s.seam = +mod.seamMismatch(def, 128).toFixed(4);
    if (s.seam > bands.seam_mismatch_max) bad("PAPER_PRINT_SEAM", `${(s.seam * 100).toFixed(1)} % of the tile changes one period over (max ${bands.seam_mismatch_max * 100} %): the motif is not periodic, the repeat shows a seam — FIX: integer cell counts / frequencies (n, reps, teeth, freq, wave_n; even n with mirror)`);
    if (s.top > bands.top_colour_max) bad("PAPER_PRINT_FLAT", `one colour covers ${(s.top * 100).toFixed(0)} % of the tile (max ${bands.top_colour_max * 100} %) — FIX: denser layers / isen-isen fill`);
    if (s.colours < (def.min_colours ?? bands.colours_min)) bad("PAPER_PRINT_FLAT", `${s.colours} colour(s) above 3 % (min ${def.min_colours ?? bands.colours_min}) — FIX: use more palette roles`);
    if (s.edges < bands.edge_share_min) bad("PAPER_PRINT_FLAT", `edge detail ${s.edges.toFixed(3)} (min ${bands.edge_share_min}) — FIX: smaller cells, a second layer, an ink edge`);
  }
  const regions = new Set(Object.values(doc.motifs).map((d) => d.region));
  if (Object.keys(doc.motifs).length < bands.library_min_motifs || regions.size < bands.library_min_regions)
    issues.push({ code: "PAPER_PRINT_LIBRARY", motif: "(library)", msg: `${Object.keys(doc.motifs).length} motifs over ${regions.size} regions (min ${bands.library_min_motifs} / ${bands.library_min_regions}) — FIX: add motifs to config/paper_motifs.json` });
  return { issues, stats };
}

/** minimal PNG writer (RGBA, filter 0) */
function png(file, rgba, w, h) {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
function sheet(mod, doc, print, file, n) {
  const ids = Object.keys(doc.motifs), cols = 5, rows = Math.ceil(ids.length / cols), gap = 6, W = cols * (n * 2 + gap), H = rows * (n * 2 + gap);
  const out = new Uint8ClampedArray(W * H * 4).fill(40);
  ids.forEach((id, k) => {
    const def = doc.motifs[id], t = mod.printPixels(def, print[def.palette], n, 1);
    const ox = (k % cols) * (n * 2 + gap), oy = Math.floor(k / cols) * (n * 2 + gap);
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) {   // 2 x 2 repeats: seams show
      const s = ((y % n) * n + (x % n)) * 4, d = ((oy + y) * W + ox + x) * 4;
      out[d] = t[s]; out[d + 1] = t[s + 1]; out[d + 2] = t[s + 2]; out[d + 3] = 255;
    }
  });
  png(file, out, W, H);
  return { ids, cols };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const mod = await load();
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));
  const bands = q.print;
  const style = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_style_nusantara.json"), "utf8"));
  const print = Object.fromEntries(Object.entries(style.palette.print).filter(([k]) => k !== "_doc"));
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_motifs.json"), "utf8"));
  const n = Number(arg("--px", 192));
  if (process.argv.includes("--self-test")) {
    const base = doc.motifs.kawung;
    const one = (def) => ({ px_default: 64, motifs: Object.fromEntries([["x", def], ...Object.entries(doc.motifs).filter(([k]) => k !== "kawung")]) });
    const cases = [
      ["library clean", doc, null],
      ["unknown generator", one({ ...base, layers: [{ gen: "hexagon", roles: [1] }] }), "PAPER_PRINT_SCHEMA"],
      ["role outside palette", one({ ...base, layers: [{ gen: "checker", roles: [9] }] }), "PAPER_PRINT_SCHEMA"],
      ["unknown palette", one({ ...base, palette: "neon" }), "PAPER_PRINT_SCHEMA"],
      ["non-integer cells", one({ ...base, layers: [{ gen: "checker", roles: [1], p: { n: 4.5 } }] }), "PAPER_PRINT_SEAM"],
      ["non-integer wave", one({ ...base, layers: [{ gen: "waves", roles: [1], p: { n: 6, freq: 2.5, amp: 0.3 } }] }), "PAPER_PRINT_SEAM"],
      ["one big colour", one({ ...base, layers: [{ gen: "dots", roles: [1], p: { n: 2, r: 0.05 } }] }), "PAPER_PRINT_FLAT"],
      ["blank tile", one({ ...base, layers: [{ gen: "tumpal", roles: [1], p: { height: 0 } }] }), "PAPER_PRINT_FLAT"],
      ["thin library", { px_default: 64, motifs: { kawung: base } }, "PAPER_PRINT_LIBRARY"],
    ];
    let bad = 0;
    for (const [name, d, want] of cases) {
      const codes = [...new Set(judge(mod, d, print, bands, n).issues.map((i) => i.code))];
      const ok = want ? codes.includes(want) : codes.length === 0;
      if (!ok) bad++;
      console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(22)} want [${want ?? "none"}] got [${codes.join(", ")}]`);
    }
    if (bad) { console.error(`[PAPER_PRINT SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
    console.log(`[PAPER_PRINT SELF-TEST PASS] ${cases.length} cases`);
    process.exit(0);
  }
  const { issues, stats } = judge(mod, doc, print, bands, n);
  if (process.argv.includes("--json")) console.log(JSON.stringify({ stats, issues }, null, 1));
  else for (const [id, s] of Object.entries(stats)) console.log(`${id.padEnd(22)} seam ${String(s.seam).padStart(5)}  top ${s.top}  colours ${s.colours}  edges ${s.edges}`);
  if (arg("--sheet")) { const r = sheet(mod, doc, print, path.resolve(ROOT, arg("--sheet")), Number(arg("--sheet-px", 256))); console.log(`[PAPER_PRINT SHEET] ${r.ids.length} motifs (2x2 repeats, ${r.cols} per row, reading order: ${r.ids.join(", ")}) -> ${arg("--sheet")}`); }
  for (const i of issues) console.error(`[${i.code}] ${i.motif}: ${i.msg}`);
  if (issues.length) { console.error(`[PAPER_PRINT FAIL] ${issues.length} issue(s)`); process.exit(1); }
  console.log(`[PAPER_PRINT PASS] ${Object.keys(stats).length} motifs: schema, seamless, deterministic, patterned`);
}
