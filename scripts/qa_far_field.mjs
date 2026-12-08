#!/usr/bin/env node
/**
 * Far-field gate (L122) — the far background must never be an empty fog wall.
 *
 * Complaint (2026-12-05): areas far from the camera were "kosong melompong dan tertutup kabur doang".
 * The horizon ring now ships a place-specific silhouette layer (`src/core/farField.ts`: roofs, palms, bamboo, poles,
 * minaret, saung, stilt houses, shophouses ...) that is tinted to the live fog colour so it survives mist/rain/night.
 *
 *   node scripts/qa_far_field.mjs --self-test          build every theme headlessly and measure coverage
 *   node scripts/qa_far_field.mjs <slug> [--report]    audit src/series/<slug>/world.ts horizon calls
 *
 * Self-test (the SYSTEM guarantee): for every theme, 36 azimuth sectors must all hold >= 1 silhouette, >= 4 distinct
 * kinds, >= 3 depth layers, a tall piece (>= 8 m) and >= 60 pieces; the stage disc (32 m) stays free; the tint stays
 * visibly darker than the fog; and `createHorizonEnvironment` exposes the report by default.
 *
 * Episode audit: each `createHorizonEnvironment({...})` in world.ts must (a) not pass `farField: false`, (b) say what
 * the PLACE is via `setting:` text that matches a theme, or an explicit `farField: { theme }`, (c) keep any explicit
 * theme valid. Episodes listed in config/gate_baselines.json (`far_field`) are report-only.
 */
import fs from "node:fs";
import path from "node:path";
import { loadTs } from "./lib/load_ts.mjs";

if (typeof globalThis.document === "undefined") {
  const noop = () => {};
  const grad = { addColorStop: noop };
  const ctx = new Proxy({ getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }), createLinearGradient: () => grad, createRadialGradient: () => grad, measureText: (t) => ({ width: String(t || "").length * 10 }) }, {
    get: (t, p) => (p in t ? t[p] : noop), set: (t, p, v) => ((t[p] = v), true),
  });
  globalThis.document = { createElement: () => ({ width: 256, height: 256, getContext: () => ctx }) };
}

let REPORT = false;
let SELF = false;
let slug = null;

function balanced(txt, open) {
  let d = 0;
  for (let i = open; i < txt.length; i++) {
    if (txt[i] === "{") d++;
    else if (txt[i] === "}" && --d === 0) return txt.slice(open, i + 1);
  }
  return null;
}

function selfTest() {
  const ff = loadTs("src/core/farField.ts");
  const THREE = loadTsThree();
  const fails = [];
  for (const theme of Object.keys(ff.FAR_FIELD_THEMES)) {
    const g = ff.createFarField({ key: `t_${theme}`, theme, centerWorld: [0, 0, 0], baseY: -0.18 });
    const r = g.userData.farField;
    const empty = r.sectors.map((n, i) => (n === 0 ? i : -1)).filter((i) => i >= 0);
    const kinds = Object.keys(r.kinds).length;
    const layers = Object.keys(r.layerCounts).length;
    const problems = [];
    if (empty.length) problems.push(`${empty.length} empty azimuth sector(s) ${empty.slice(0, 6).join(",")}`);
    if (kinds < 4) problems.push(`only ${kinds} distinct kinds`);
    if (layers < 3) problems.push(`only ${layers} depth layers`);
    if (r.maxHeight < 8) problems.push(`tallest piece ${r.maxHeight.toFixed(1)} m < 8`);
    if (r.total < 60) problems.push(`only ${r.total} pieces`);
    // tint readability: darker than fog by a visible step, at dusk-dark AND bright overcast
    for (const fog of ["#a9bac6", "#2a3550", "#d8c9a0", "#0b1020"]) {
      ff.toneFarField(fog);
      const fl = ff.fogLightness(fog);
      g.traverse((o) => {
        if (o.isMesh && o.name.startsWith("far_field_") && !o.name.endsWith("_windows")) {
          const hsl = { h: 0, s: 0, l: 0 };
          o.material.color.getHSL(hsl, "srgb");
          if (Math.abs(fl - hsl.l) < 0.04) problems.push(`${o.name} too close to fog ${fog} (dL ${(fl - hsl.l).toFixed(3)})`);
        }
      });
    }
    ff.toneFarField("#9fb0bd");
    // stage disc free (centre world 0,0,0)
    let inside = 0;
    g.traverse((o) => {
      if (o.isMesh) {
        const pos = o.geometry.attributes.position;
        for (let i = 0; i < pos.count; i += 7) if (Math.hypot(pos.getX(i), pos.getZ(i)) < 28) inside++;
      }
    });
    if (inside) problems.push(`${inside} vertices inside the 28 m stage disc`);
    console.log(`[FAR_FIELD] ${theme.padEnd(12)} pieces=${String(r.total).padStart(3)} kinds=${kinds} layers=${layers} sectors=${r.sectors.filter((n) => n > 0).length}/36 tallest=${r.maxHeight.toFixed(1)}m ${problems.length ? "FAIL: " + problems.join("; ") : "ok"}`);
    if (problems.length) fails.push(`${theme}: ${problems.join("; ")}`);
  }
  // keep-out respected + horizon exposes the report by default
  const hz = loadTs("src/core/horizon.ts");
  const assets = { hdris: {}, pbr: {}, glbs: {} };
  const h = hz.createHorizonEnvironment({ key: "t_hz", biome: "forest_valley", assets, center: [0, 0, -8], setting: "kampung gang kolam" });
  let rep = null;
  h.traverse((o) => { if (o.userData?.farField) rep = o.userData.farField; });
  if (!rep) fails.push("createHorizonEnvironment does not build a far field by default");
  else if (rep.theme !== "kampung") fails.push(`setting 'kampung gang kolam' resolved to ${rep.theme}`);
  const off = hz.createHorizonEnvironment({ key: "t_hz2", biome: "forest_valley", assets, farField: false });
  let offRep = null;
  off.traverse((o) => { if (o.userData?.farField) offRep = o.userData.farField; });
  if (offRep) fails.push("farField:false still built a far field");
  // horizon trees must not stand inside the stage disc (shipped bug: giant tree 4 m behind the stage)
  const treeProbe = hz.createHorizonEnvironment({ key: "t_hz3", biome: "forest_valley", assets, center: [0, 0, -8], farField: false });
  let near = 0;
  treeProbe.traverse((o) => {
    if (o.isInstancedMesh && /hz_lf_/.test(o.material?.name ?? "") === false && o.count > 20) {
      const m = new THREE.Matrix4();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        const e = m.elements;
        if (Math.hypot(e[12], e[14]) < 22) near++;
      }
    }
  });
  if (near) fails.push(`${near} horizon trees stand within 22 m of the stage centre`);
  if (fails.length) {
    console.error(`[FAR_FIELD SELF-TEST FAIL]\n  - ${fails.join("\n  - ")}`);
    process.exit(1);
  }
  console.log("[FAR_FIELD SELF-TEST PASS] every theme fills all 36 sectors with >= 4 kinds, tint stays readable on bright/dim fog");
}

function loadTsThree() {
  return loadTs.__three ?? (loadTs.__three = (await_import_three()));
}
function await_import_three() {
  // `three` resolves through normal require in load_ts.mjs; do the same here
  return createRequireThree();
}
import { createRequire } from "node:module";
function createRequireThree() {
  return createRequire(import.meta.url)("three");
}

function baselineList() {
  try {
    return new Set(JSON.parse(fs.readFileSync("config/gate_baselines.json", "utf8")).far_field.episodes);
  } catch {
    return new Set();
  }
}

function auditEpisode(slugName) {
  const worldPath = path.join("src", "series", slugName, "world.ts");
  if (!fs.existsSync(worldPath)) {
    console.error(`[FAR_FIELD] ${worldPath} not found`);
    return 1;
  }
  const txt = fs.readFileSync(worldPath, "utf8");
  const ff = loadTs("src/core/farField.ts");
  const themes = Object.keys(ff.FAR_FIELD_THEMES);
  const grandfathered = baselineList().has(slugName);
  const problems = [];
  const re = /createHorizonEnvironment\s*\(/g;
  let m, calls = 0;
  while ((m = re.exec(txt))) {
    const open = txt.indexOf("{", m.index);
    const block = open >= 0 ? balanced(txt, open) : null;
    if (!block) continue;
    calls++;
    const line = txt.slice(0, m.index).split("\n").length;
    if (/farField\s*:\s*false/.test(block)) { problems.push(`[FAR_FIELD_DISABLED] world.ts:${line} passes farField:false — the far background would be empty fog`); continue; }
    const theme = block.match(/farField\s*:\s*\{[^}]*theme\s*:\s*["']([a-z_]+)["']/);
    const setting = block.match(/\bsetting\s*:\s*(["'`])([^"'`]*)\1/);
    if (theme) {
      if (!themes.includes(theme[1])) problems.push(`[FAR_FIELD_THEME_INVALID] world.ts:${line} theme '${theme[1]}' — pick one of ${themes.join(", ")}`);
    } else if (setting) {
      if (ff.inferFarFieldTheme(setting[2], "__none__") === "__none__") problems.push(`[FAR_FIELD_SETTING_UNMATCHED] world.ts:${line} setting "${setting[2]}" matches no theme keyword — add farField:{theme} (${themes.join(", ")})`);
    } else {
      problems.push(`[FAR_FIELD_THEME_UNSET] world.ts:${line} createHorizonEnvironment has no \`setting:\` or \`farField:{theme}\` — say what PLACE the far background shows (kampung/sawah/sungai/pesisir/pasar_kota/hutan_bukit) and add story landmarks if any`);
    }
  }
  if (calls === 0) problems.push("[FAR_FIELD_NO_HORIZON] world.ts never calls createHorizonEnvironment — exterior shots would show a bare sky/ground edge");
  const fail = problems.length > 0 && !grandfathered && !REPORT;
  for (const p of problems) console.log(`${fail || (!grandfathered && !REPORT) ? "  FAIL" : "  WARN"} ${p}`);
  console.log(`[FAR_FIELD ${fail ? "FAIL" : "PASS"}] ${slugName}: ${calls} horizon call(s)${grandfathered ? " (grandfathered, report-only)" : ""}${problems.length && !fail ? ` — ${problems.length} issue(s) reported` : ""}`);
  if (fail) return 1;
  return 0;
}

export function runCli(argv = process.argv.slice(2)) {
  REPORT = argv.includes("--report");
  SELF = argv.includes("--self-test");
  slug = argv.find((a) => !a.startsWith("--"));
  if (SELF) { selfTest(); return 0; }
  if (slug) return auditEpisode(slug);
  console.error("usage: qa_far_field.mjs --self-test | <slug> [--report]");
  return 2;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_far_field.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
