#!/usr/bin/env node
/**
 * Edu-cutaway visual gate (L152–L156).
 *
 * Static, no-render gate over an episode's cutaway rig source: the episode
 * `world.ts` plus every `src/core/*` module it imports that builds a
 * cutaway rig. It checks the five defect classes the 5-episode audit
 * (see the edu audit report) proved the old `[CUTAWAY_*]`
 * tokens + stills review kept missing:
 *
 *  [EDU_VOID_BACKDROP]    rig has no backdrop / sky / air-layer mesh — the
 *                          cutaway plays in an empty beige void (four of
 *                          the five audited episodes fail; the one with a
 *                          gradient sky + air bands passes).
 *  [EDU_LABEL_TOO_SMALL]  any cutaway label narrower than 0.5 m OR with
 *                          fontSize < 40. L047's 0.36 m value labels were
 *                          still unreadable in pixels (a shipped episode's
 *                          4,2/4,6/4,7 graph labels); title fontSize 34-38
 *                          is too small.
 *  [EDU_BELT_FLIPPED]     belt/ring text flipped (repeat.x = -1 or a
 *                          canvas mirror) — L060 restated as a gate.
 *  [EDU_BRAIN_FLAT_SPHERE] a brain rendered as a bare SphereGeometry, or
 *                          with gyri detail that cannot read in pixels
 *                          (tube radius < 0.05 m or gyri colour within
 *                          ΔRGB < 60 of the brain colour — one audited rig
 *                          has r=0.035 gyri in near-identical colour to
 *                          its brain: invisible in pixels).
 *  [EDU_MECHANISM_STATIC] update(t) moves no mechanism: no curve travel,
 *                          no continuous rotation, no rotation with
 *                          amplitude >= 0.05 rad, no stepped state change
 *                          on >= 1 mechanism material. One audited
 *                          balance-scale rig moves its beam ±0.012 rad
 *                          (invisible); a near-miss rig only pulses the
 *                          brain.
 *
 * Usage: node scripts/qa_edu_cutaway.mjs <slug>
 *        node scripts/qa_edu_cutaway.mjs --self-test
 * Exit 0 = all checks pass (or no cutaway rig found — legacy episodes
 * without a cutaway are skipped, not failed). Exit 1 = any FAIL token.
 *
 * A rig that has NO brain at all (gossip meter, inversion, Diderot chain)
 * skips [EDU_BRAIN_FLAT_SPHERE]; a rig with no belt skips
 * [EDU_BELT_FLIPPED]. Skips are reported, never failed.
 */
import fs from "node:fs";
import path from "node:path";

const TOKENS = [
  "EDU_VOID_BACKDROP",
  "EDU_LABEL_TOO_SMALL",
  "EDU_BELT_FLIPPED",
  "EDU_BRAIN_FLAT_SPHERE",
  "EDU_MECHANISM_STATIC",
];

const MIN_LABEL_W = 0.5; // m — L047's 0.36 m labels were unreadable in pixels
const MIN_LABEL_FONT = 40; // px in signBoardTex space
const MIN_GYRI_RADIUS = 0.05; // m
const MIN_GYRI_COLOR_DELTA = 60; // summed |ΔR|+|ΔG|+|ΔB| vs brain colour
const MIN_MECH_ROT_AMP = 0.05; // rad — a shipped beam's ±0.012 rad is invisible

function hexRgb(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function colorDelta(a, b) {
  const ra = hexRgb(a);
  const rb = hexRgb(b);
  if (!ra || !rb) return null;
  return Math.abs(ra[0] - rb[0]) + Math.abs(ra[1] - rb[1]) + Math.abs(ra[2] - rb[2]);
}

/** Collect cutaway rig sources for a slug: world.ts + imported core rig modules. */
function rigSourcesForSlug(slug) {
  const epDir = path.join("src", "series", slug);
  const worldTs = path.join(epDir, "world.ts");
  if (!fs.existsSync(worldTs)) {
    throw new Error(`no world.ts for slug ${slug} (looked at ${worldTs})`);
  }
  const worldSrc = fs.readFileSync(worldTs, "utf8");
  const sources = [{ file: worldTs, src: worldSrc }];
  const importRe = /from\s+["'](\.\.\/\.\.\/core\/[^"']+)["']/g;
  let m;
  const seen = new Set([worldTs]);
  while ((m = importRe.exec(worldSrc)) !== null) {
    const rel = m[1];
    const abs = path.resolve(epDir, rel + (rel.endsWith(".ts") ? "" : ".ts"));
    if (seen.has(abs) || !fs.existsSync(abs)) continue;
    seen.add(abs);
    const src = fs.readFileSync(abs, "utf8");
    // Keep only modules that build a cutaway rig (not every core import).
    if (/cutaway/i.test(src) || /create\w*Rig/.test(src)) {
      sources.push({ file: abs, src });
    }
  }
  // Episode-local rig modules (e.g. ./cutaway.ts): world.ts imports them
  // as siblings, not via ../../core — scan them too, or a rig built in
  // an episode-local file is invisible to the gate (Rajab 2026-12-08:
  // rig in cutaway.ts failed EDU_VOID_BACKDROP + EDU_MECHANISM_STATIC
  // although the rig itself passes all five tokens). Only files whose
  // name says rig/cutaway are admitted, so story.ts / breakdown.ts
  // (which merely mention "cutaway" in prose) stay out.
  const localRe = /from\s+["'](\.\/[^"']+)["']/g;
  while ((m = localRe.exec(worldSrc)) !== null) {
    const rel = m[1];
    if (!/cutaway|rig/i.test(path.basename(rel))) continue;
    const abs = path.resolve(epDir, rel + (rel.endsWith(".ts") || rel.endsWith(".tsx") ? "" : ".ts"));
    if (seen.has(abs) || !fs.existsSync(abs)) continue;
    seen.add(abs);
    const src = fs.readFileSync(abs, "utf8");
    if (/cutaway/i.test(src) || /create\w*Rig/.test(src)) {
      sources.push({ file: abs, src });
    }
  }
  return sources;
}

/**
 * Does this episode actually build a cutaway rig? Test ONLY the episode's
 * own world.ts code (comments stripped) — NOT every imported core module.
 * The rig collector pulls in sceneBlueprint.ts / camera.ts because they
 * merely mention "cutaway" in prose, so the old some()-over-all-sources
 * test was true for every episode and a cutaway-free episode (adu-sawer,
 * one_take_chase, cutaway 0) failed EDU_VOID_BACKDROP + EDU_MECHANISM_STATIC
 * instead of skipping. Episodes with a real rig still trigger: their
 * world.ts code imports a *Cutaway rig module (e.g. labSuaraCutaway).
 * (Fix 2026-12-06, agent muse.)
 */
function hasCutaway(sources) {
  const worldCode = codeOnly(sources[0]?.src ?? "");
  return /cutaway/i.test(worldCode);
}

/** Strip block comments and line comments so prose about a fix cannot trip a check. */
function codeOnly(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'])\/\/.*$/gm, "$1");
}

/** 1. Backdrop: a wide (>= 2 m) sky/backdrop/band mesh behind the rig. */
function checkBackdrop(sources) {
  const meshRe =
    /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.(?:PlaneGeometry|BoxGeometry)\(\s*([\d.]+)/g;
  for (const { src: rawSrc } of sources) {
    const src = codeOnly(rawSrc);
    let m;
    while ((m = meshRe.exec(src)) !== null) {
      const [, name, w] = m;
      if (parseFloat(w) >= 2.0 && /sky|backdrop|back\s?wall|back\s?panel|band|layer/i.test(name)) {
        return { pass: true, detail: `backdrop mesh '${name}' (${w} m wide)` };
      }
    }
  }
  return { pass: false, detail: "no sky/backdrop/band mesh >= 2 m wide in any rig source" };
}

/**
 * 2. Labels: every makeLabel/mkLabel call must be >= 0.5 m wide with
 * fontSize >= 40 (explicit opt, or the file's makeLabel default / the
 * mkLabel body's hardcoded fontSize).
 */
function checkLabels(sources) {
  const problems = [];
  for (const { file, src } of sources) {
    // Default fontSize of this file's makeLabel helper, if any.
    const defMatch = /fontSize:\s*opts\.fontSize\s*\?\?\s*(\d+)/.exec(src);
    const defaultFont = defMatch ? parseInt(defMatch[1], 10) : null;
    // Hardcoded fontSize inside an mkLabel-style helper body.
    const mkBodyMatch = /const mkLabel[\s\S]{0,600}?fontSize:\s*(\d+)/.exec(src);
    const mkFont = mkBodyMatch ? parseInt(mkBodyMatch[1], 10) : null;
    // Each label call: capture from the call start to its closing `);`
    // (multi-line makeLabel with an opts object, or single-line mkLabel).
    const callRe = /((?:makeLabel|mkLabel)\([\s\S]{0,900}?\);)/g;
    let m;
    while ((m = callRe.exec(src)) !== null) {
      const call = m[1];
      const isMk = call.startsWith("mkLabel");
      // Width: number after the style string (makeLabel) or after the
      // lines array (mkLabel: key, lines, w, ...).
      let w = null;
      const styleW = /"(?:papan_kayu_cat|poster_kertas|neon_box)"\s*,\s*([\d.]+)/.exec(call);
      if (styleW) w = parseFloat(styleW[1]);
      else {
        const arrW = /\],\s*([\d.]+)/.exec(call);
        if (arrW) w = parseFloat(arrW[1]);
      }
      let font = null;
      const fontMatch = /fontSize:\s*(\d+)/.exec(call);
      if (fontMatch) font = parseInt(fontMatch[1], 10);
      else if (isMk) font = mkFont;
      else font = defaultFont;
      const keyMatch = /[`"']([^`"'${]+)/.exec(call);
      const key = keyMatch ? keyMatch[1] : "?";
      if (w !== null && w < MIN_LABEL_W) {
        problems.push(`label '${key}' width ${w} m < ${MIN_LABEL_W} m (${path.basename(file)})`);
      }
      if (font !== null && font < MIN_LABEL_FONT) {
        problems.push(`label '${key}' fontSize ${font} < ${MIN_LABEL_FONT} (${path.basename(file)})`);
      }
    }
  }
  return problems.length === 0
    ? { pass: true, detail: "all cutaway labels >= 0.5 m wide, fontSize >= 40" }
    : { pass: false, detail: problems.join("; ") };
}

/** 3. Belt text must never be flipped (L060). */
function checkBelt(sources) {
  const flipped = sources.some(({ src }) =>
    /repeat\.x\s*=\s*-1/.test(codeOnly(src)) || /scale\(\s*-1\s*,/.test(codeOnly(src)),
  );
  if (!flipped) return { pass: true, detail: "no belt/ring flip (repeat.x = -1) found" };
  return { pass: false, detail: "belt/ring text flipped (repeat.x = -1 or scale(-1,…))" };
}

/** 4. A brain must not be a bare sphere, nor one with invisible gyri. */
function checkBrain(sources) {
  const joined = sources.map((s) => s.src).join("\n");
  const brainMatch = /const\s+(\w*[Bb]rain\w*)\s*=\s*new THREE\.Mesh\(\s*new THREE\.SphereGeometry\(/.exec(joined);
  if (!brainMatch) return { pass: true, skipped: true, detail: "no brain mesh in rig" };
  // Gyri: TubeGeometry meshes on a variable named *gyr*.
  const gyriRe = /TubeGeometry\(\s*\w+\s*,\s*\d+\s*,\s*([\d.]+)/g;
  const gyriRadii = [];
  let m;
  while ((m = gyriRe.exec(joined)) !== null) gyriRadii.push(parseFloat(m[1]));
  const hasGyriVar = /gyr\w*\s*=|gyri/i.test(joined);
  if (!hasGyriVar || gyriRadii.length === 0) {
    return { pass: false, detail: "brain is a bare SphereGeometry (no gyri detail)" };
  }
  const maxR = Math.max(...gyriRadii);
  if (maxR < MIN_GYRI_RADIUS) {
    return { pass: false, detail: `gyri tube radius ${maxR} m < ${MIN_GYRI_RADIUS} m (invisible in pixels)` };
  }
  // Colour contrast between brain and gyri materials.
  const brainCol = /brainMat\s*=\s*new THREE\.MeshStandardMaterial\(\{[^}]*color:\s*"(#[0-9a-f]{6})"/i.exec(joined);
  const gyriCol = /gyriMat\s*=\s*new THREE\.MeshStandardMaterial\(\{[^}]*color:\s*"(#[0-9a-f]{6})"/i.exec(joined);
  if (brainCol && gyriCol) {
    const d = colorDelta(brainCol[1], gyriCol[1]);
    if (d !== null && d < MIN_GYRI_COLOR_DELTA) {
      return { pass: false, detail: `gyri colour ${gyriCol[1]} vs brain ${brainCol[1]}: ΔRGB ${d} < ${MIN_GYRI_COLOR_DELTA} (no contrast)` };
    }
  }
  return { pass: true, detail: `brain has gyri detail (max tube r=${maxR} m)` };
}

/** Extract the update(t) body of a rig source (brace-matched). */
function updateBodies(sources) {
  const bodies = [];
  for (const { src } of sources) {
    const start = src.search(/const update = \(t: number\): void => \{/);
    if (start < 0) continue;
    const open = src.indexOf("{", start);
    let depth = 0;
    for (let i = open; i < src.length; i++) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}") {
        depth--;
        if (depth === 0) {
          bodies.push(src.slice(open, i + 1));
          break;
        }
      }
    }
  }
  return bodies;
}

/**
 * 5. The mechanism must MOVE visibly: curve travel on a non-brain target,
 * continuous rotation, a rotation with amplitude >= 0.05 rad, or a stepped
 * state change on >= 1 mechanism material (meter/bar/ring/bass).
 * Brain-only pulsing (emissive/scale) does NOT count.
 */
function checkMechanism(sources) {
  const bodies = updateBodies(sources);
  if (bodies.length === 0) {
    return { pass: false, detail: "no update(t) in any rig source" };
  }
  const body = bodies.join("\n");
  const nonBrain = (id) => !/brain/i.test(id);
  let detail = "";
  // (a) Curve travel: getPoint/getPointAt + a position assignment on a
  // non-brain target (bubbles docking, pulses travelling a wave path).
  if (/getPoint(At)?\(/.test(body)) {
    const posAssign = [...body.matchAll(/(\w+)(?:\[\w+\])?\.position\.(?:copy|set)\(/g)];
    if (posAssign.some((m) => nonBrain(m[1]))) {
      detail = "curve travel on a non-brain target";
    }
  }
  // (b/c) Rotation: continuous (t * k) or amplitude >= 0.05 rad.
  if (!detail) {
    const rotRe = /(\w+)\.rotation\.\w\s*=\s*([^;\n]+)/g;
    let m;
    while ((m = rotRe.exec(body)) !== null) {
      const [, id, expr] = m;
      if (!nonBrain(id)) continue;
      if (/t\s*\*/.test(expr) && !/Math\.sin/.test(expr)) {
        detail = `continuous rotation on '${id}'`;
        break;
      }
      const amp = /Math\.sin\([^)]*\)\s*\*\s*([\d.]+)/.exec(expr);
      if (amp && parseFloat(amp[1]) >= MIN_MECH_ROT_AMP) {
        detail = `rotation amplitude ${amp[1]} rad on '${id}'`;
        break;
      }
    }
  }
  // (d) Stepped state change on a mechanism material.
  if (!detail && /(meter|bar|ring|bass)[A-Za-z]*\.(emissiveIntensity|color)/.test(body)) {
    detail = "stepped state change on a mechanism material (meter/bar/ring/bass)";
  }
  if (detail) return { pass: true, detail };
  return {
    pass: false,
    detail: "update(t) moves no mechanism (brain-only pulse / sub-visible ±<0.05 rad motion)",
  };
}

function runChecks(sources) {
  const checks = [
    { token: "EDU_VOID_BACKDROP", ...checkBackdrop(sources) },
    { token: "EDU_LABEL_TOO_SMALL", ...checkLabels(sources) },
    { token: "EDU_BELT_FLIPPED", ...checkBelt(sources) },
    { token: "EDU_BRAIN_FLAT_SPHERE", ...checkBrain(sources) },
    { token: "EDU_MECHANISM_STATIC", ...checkMechanism(sources) },
  ];
  return checks;
}

function report(slug, checks) {
  let failed = 0;
  for (const c of checks) {
    const status = c.pass ? (c.skipped ? "SKIP" : "PASS") : "FAIL";
    if (!c.pass) failed++;
    console.log(`[${status}] [${c.token}] ${c.detail}`);
  }
  console.log(
    failed === 0
      ? `qa_edu_cutaway: PASS (${slug}) — all edu-cutaway checks green`
      : `qa_edu_cutaway: FAIL (${slug}) — ${failed} token(s) failed`,
  );
  return failed === 0;
}

function selfTest() {
  // Positive control: backdrop sky, big labels, visible mechanism, good brain.
  const good = `
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), skyMat);
    sky.position.set(0, 1.85, -0.5);
    const titleLabel = makeLabel("t", ["SATU BARANG BARU"], "papan_kayu_cat", 1.7, 0.34, { fontSize: 50 });
    const brainMat = new THREE.MeshStandardMaterial({ color: "#e07856", emissive: "#ff9a3c" });
    const brain = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), brainMat);
    const gyriMat = new THREE.MeshStandardMaterial({ color: "#3a2a6e", roughness: 0.6 });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.06, 8), gyriMat);
    const update = (t: number): void => {
      beamGroup.rotation.z = tilt + Math.sin(t * 0.8) * 0.12;
      bubble.position.copy(flowCurve.getPoint(ph));
    };
  `;
  // Negative controls, one per token.
  const noBackdrop = good.replace(/const sky[\s\S]*?sky\.position\.set[^\n]*\n/, "");
  const smallLabel = good.replace('1.7, 0.34, { fontSize: 50 }', '0.42, 0.15, { fontSize: 44 }');
  const flipped = good + "\n  beltTex.repeat.x = -1;\n";
  const flatBrain = good.replace(/const gyriMat[\s\S]*?gyriMat\);\n/, "").replace(/const tube[\s\S]*?\n/, "");
  const staticMech = good.replace(
    /const update[\s\S]*$/,
    "const update = (t: number): void => { brainMat.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2.0); };",
  );
  const cases = [
    { name: "positive control", src: good, expectFail: [] },
    { name: "no backdrop", src: noBackdrop, expectFail: ["EDU_VOID_BACKDROP"] },
    { name: "small label", src: smallLabel, expectFail: ["EDU_LABEL_TOO_SMALL"] },
    { name: "flipped belt", src: flipped, expectFail: ["EDU_BELT_FLIPPED"] },
    { name: "flat brain", src: flatBrain, expectFail: ["EDU_BRAIN_FLAT_SPHERE"] },
    { name: "static mechanism", src: staticMech, expectFail: ["EDU_MECHANISM_STATIC"] },
  ];
  let ok = true;
  for (const c of cases) {
    const failed = runChecks([{ file: "self-test", src: c.src }])
      .filter((x) => !x.pass)
      .map((x) => x.token);
    const want = [...c.expectFail].sort();
    const got = [...failed].sort();
    const match = JSON.stringify(want) === JSON.stringify(got);
    console.log(`[self-test] ${match ? "PASS" : "FAIL"} ${c.name}: want [${want}] got [${got}]`);
    if (!match) ok = false;
  }
  // No-brain rig must SKIP the brain token, not fail it.
  const noBrain = runChecks([{ file: "self-test", src: good.replace(/const brain[\s\S]*?brainMat\);\n/, "").replace(/const brain =[\s\S]*?\n/, "") }]);
  const brainCheck = noBrain.find((x) => x.token === "EDU_BRAIN_FLAT_SPHERE");
  console.log(`[self-test] ${brainCheck.skipped ? "PASS" : "FAIL"} no-brain rig skips EDU_BRAIN_FLAT_SPHERE`);
  if (!brainCheck.skipped) ok = false;
  // Skip decision: prose-only "cutaway" mentions (a comment in world.ts,
  // or an imported core module's docs) must NOT trigger the gate; a real
  // rig import in world.ts code must.
  const proseOnly = [
    { file: "world.ts", src: "// dusk senja, all shots, no cutaway\nconst x = 1;" },
    { file: "sceneBlueprint.ts", src: "// cutaway rig docs and validation" },
  ];
  const realRig = [
    { file: "world.ts", src: "import { createLabSuaraRig } from \"../../core/labSuaraCutaway\";" },
  ];
  const skipOk = !hasCutaway(proseOnly) && hasCutaway(realRig);
  console.log(`[self-test] ${skipOk ? "PASS" : "FAIL"} hasCutaway: prose-only skips, real rig import triggers`);
  if (!skipOk) ok = false;
  process.exit(ok ? 0 : 1);
}

export function runCli(argv = process.argv.slice(2)) {
  const arg = argv[0];
  if (arg === "--self-test") { selfTest(); return 0; }
  if (!arg || arg.startsWith("-")) {
    console.error("usage: node scripts/qa_edu_cutaway.mjs <slug> | --self-test");
    return 2;
  }
  const sources = rigSourcesForSlug(arg);
  if (!hasCutaway(sources)) {
    console.log(`qa_edu_cutaway: SKIP (${arg}) — no cutaway rig found`);
    return 0;
  }
  const ok = report(arg, runChecks(sources));
  return ok ? 0 : 1;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_edu_cutaway.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
