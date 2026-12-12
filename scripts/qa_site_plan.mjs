#!/usr/bin/env node
/**
 * Site-plan gate (L124) — every kampung must be its OWN place, not the same street in a new colour.
 *
 *   node scripts/qa_site_plan.mjs --self-test          system guarantee: typologies build, vary, and stay valid
 *   node scripts/qa_site_plan.mjs <slug> [--report]    audit src/series/<slug>/{site.ts,world.ts}
 *
 * Self-test (the SYSTEM guarantee, headless — no rendering):
 *   1. planSite is deterministic and honours avoidTypologies / avoidLayouts / heroSide rules.
 *   2. Every one of the typologies builds a real street (3 seeds each) without throwing; the house rows hold >= 6
 *      DISTINCT (roof, wall, facade, floors) combinations, setbacks vary, edges are built, and no house enters the road.
 *   3. 80 random story tags roll >= 78 distinct plans, cover >= 12 typologies, and the mean pairwise morphology
 *      similarity stays < 0.30 (the library cannot collapse into one template).
 *   4. Canal water never overlaps road / ground / terrace zones (decks may span it, by design).
 *   5. Negative controls: a hero lot on an edge side, and an edge + plaza layout, are REJECTED by the builder.
 *   6. SitePlan v2: plans are deterministic and carry heroLotZ / vista / staging / lightPair; re-rolling EVERY
 *      stored v1 site.ts in the repo and downgrading gives back the stored v1 plan byte-for-byte (no TAMPERED);
 *      over 80 random tags no hero z is ever -4 and no vista x is ever 0.
 *
 * Episode audit (new episodes must PASS; slugs in config/gate_baselines.json `site_plan` are report-only):
 *   [SITE_PLAN_MISSING]      no src/series/<slug>/site.ts exporting SITE_PLAN (run scripts/plan_site.mjs)
 *   [SITE_PLAN_TAMPERED]     re-rolling SITE_PLAN.input gives a different plan (hand-edited site.ts)
 *                             — v1 plans are re-rolled then downgraded with `downgradeToV1` first, so the v2
 *                               upgrade itself can never trip TAMPERED on a legacy episode
 *   [SITE_PLAN_NOT_USED]     world.ts does not pass `site: SITE_PLAN` to createVillageStreet
 *   [SITE_PLAN_DRIFT]        a pasted street literal (archetype/seed/lengthM/alleyWidthM/layout/edgeLeft/edgeRight/hero side)
 *                             differs from SITE_PLAN.street; v2 only: reserveHeroLot.z and the vista position too
 *   [SITE_SIGNATURE_MISSING] a signature id has no `sig_<id>` object name in world.ts
 *   [SITE_LIGHT_MISSING]     (v2 only) world.ts builds no `light_warm_*` / `light_cool_*` object for the plan's lightPair
 *   [SIGN_EMPTY_TEXT]        a signBoardTex lines array is empty or has a blank line (P5 — general rule, baseline report-only)
 *   [SIGN_PLACEHOLDER_TEXT]  `lorem` in world.ts, or a placeholder sign line such as "xxx"/"TODO" (P5)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { loadTs } from "./lib/load_ts.mjs";

// The world audit installs the full canvas stub (getImageData / createImageData / gradients) on import.
import "./qa_world_audit.mjs";

let REPORT = false;
let SELF = false;
let slug = null;

const THREE = createRequire(import.meta.url)("three");

function fakeAssets() {
  const g = () => new THREE.Group();
  return { pbr: {}, glbs: { anthurium_botany_01: g(), fern_02: g(), exterior_aircon_unit: g(), utility_box_01: g(), metal_trash_can: g(), woodenchair_01: g(), water_manhole_cover: g() } };
}

function balanced(txt, open) {
  let d = 0;
  for (let i = open; i < txt.length; i++) {
    if (txt[i] === "{") d++;
    else if (txt[i] === "}" && --d === 0) return txt.slice(open, i + 1);
  }
  return null;
}

function baseline() {
  try {
    return new Set(JSON.parse(fs.readFileSync("config/gate_baselines.json", "utf8")).site_plan?.episodes ?? []);
  } catch {
    return new Set();
  }
}

// ---- P5 (Tahap 3) — hero props must carry real content, never placeholder/empty text ----
// Lintable surface in world.ts: `signBoardTex(key, lines, opts)`.
// Episode call sites pass literal string arrays, either directly
// (`signBoardTex("kiosk", ["WARUNG ROKOK"], ...)`) or through a same-file
// wrapper (`const mkLabel = (key, lines, ...) => { signBoardTex(key, lines, ...) }`,
// `function makeNeonBoxSign(key, lines, ...)` — called as
// `mkLabel("...", ["REAL TEXT"], ...)`). The lint resolves both shapes and
// checks the literals it can see.
// SCOPE DECISION (written reasoning): this is a GENERAL rule, not v2-only —
// sign text is not a v2 field, it is a content rule for every NEW episode.
// Episodes in the `site_plan` baseline stay report-only through the existing
// grandfathered mechanism (they predate the rule); nothing here is v2-gated.
// HONEST LIMIT (not a paper gate): a 2nd argument that is an identifier
// which resolves to neither a same-file literal nor a wrapper call site
// (a computed/imported title) is SKIPPED, never failed. `createPBRSignPost`
// titles are NOT linted here (different call shape, out of scope).
// Tokens: [SIGN_EMPTY_TEXT] (empty array or a blank line),
// [SIGN_PLACEHOLDER_TEXT] (`lorem` anywhere in world.ts, case-insensitive,
// or a placeholder sign line such as "xxx" / "TODO" / "TEXT HERE").

function splitCallArgs(txt, openIdx) {
  // txt[openIdx] must be "(". Returns { args: string[], end } or null.
  let depth = 0;
  let cur = "";
  const args = [];
  let quote = null;
  let esc = false;
  for (let i = openIdx; i < txt.length; i++) {
    const ch = txt[i];
    if (quote) {
      cur += ch;
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") { quote = ch; cur += ch; continue; }
    if (ch === "(" || ch === "[" || ch === "{") { depth++; cur += ch; continue; }
    if (ch === ")" || ch === "]" || ch === "}") {
      depth--;
      if (depth === 0) { args.push(cur); return { args, end: i }; }
      cur += ch;
      continue;
    }
    if (ch === "," && depth === 1) { args.push(cur); cur = ""; continue; }
    cur += ch;
  }
  return null;
}

/** If `arg` is an array literal of string literals, return the strings; else null. */
function arrayStringLiterals(arg) {
  const t = String(arg ?? "").trim();
  if (!t.startsWith("[")) return null;
  const stripped = t.replace(/"[^"]*"|'[^']*'|`[^`]*`/g, "").replace(/[[,\]\s]/g, "");
  if (stripped.length) return null;
  return [...t.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].map((m) => m[1] ?? m[2] ?? m[3]);
}

const SIGN_PLACEHOLDER_RE = /lorem|placeholder|\bxxx+\b|\btodo\b|text here|dummy text/i;

function checkSignLines(lines, where, problems) {
  if (!lines.length) {
    problems.push(`[SIGN_EMPTY_TEXT] ${where}: signBoardTex lines array is empty — a hero prop sign must carry real story text`);
    return;
  }
  for (const line of lines) {
    if (!line.trim()) problems.push(`[SIGN_EMPTY_TEXT] ${where}: signBoardTex has an empty/blank line — write the real text (score, note, price) instead`);
    else if (SIGN_PLACEHOLDER_RE.test(line)) problems.push(`[SIGN_PLACEHOLDER_TEXT] ${where}: sign line ${JSON.stringify(line)} is placeholder text — a hero prop must carry real story content`);
  }
}

/** Lint sign text in one episode world.ts. Returns problem strings (may be empty). */
export function lintSignContent(world) {
  const problems = [];
  if (/lorem/i.test(world)) problems.push("[SIGN_PLACEHOLDER_TEXT] world.ts contains 'lorem' (case-insensitive) — placeholder text is forbidden on signs/props");
  const callRe = /signBoardTex\s*\(/g;
  let m;
  while ((m = callRe.exec(world)) !== null) {
    const openIdx = world.indexOf("(", m.index);
    const parsed = splitCallArgs(world, openIdx);
    if (!parsed || parsed.args.length < 2) continue;
    const where = `signBoardTex call at offset ${m.index}`;
    const arg2 = parsed.args[1].trim();
    const direct = arrayStringLiterals(arg2);
    if (direct) { checkSignLines(direct, where, problems); continue; }
    // Identifier 2nd arg: resolve through the enclosing wrapper, if any.
    // (a) wrapper = nearest `const name = (params) =>` (a `: Ret` annotation
    //     between `)` and `=>` is allowed) or `function name(params)` before
    //     the call whose param list contains the identifier;
    // (b) check every `name(` call site's 2nd-argument literal.
    // (c) else: a same-file `const id = [...]` literal.
    // Anything else is unresolvable and skipped, never failed.
    if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(arg2)) {
      const before = world.slice(0, m.index);
      let wrapper = null;
      for (const wm of before.matchAll(/const\s+(\w+)\s*=\s*\(([^)]*)\)\s*(?::[^=]+)?=>|function\s+(\w+)\s*\(([^)]*)\)/g)) {
        const name = wm[1] ?? wm[3];
        const params = (wm[2] ?? wm[4] ?? "").split(",").map((p) => p.trim().split(/[:=]/)[0].trim());
        if (params.includes(arg2)) wrapper = name;
      }
      if (wrapper) {
        let checked = 0;
        const siteRe = new RegExp(`${wrapper}\\s*\\(`, "g");
        let sm;
        while ((sm = siteRe.exec(world)) !== null) {
          // Skip the definition itself (`function makeNeonBoxSign(`).
          const pre = world.slice(Math.max(0, sm.index - 40), sm.index);
          if (/function\s+$/.test(pre)) continue;
          const siteOpen = world.indexOf("(", sm.index);
          const siteParsed = splitCallArgs(world, siteOpen);
          if (!siteParsed || siteParsed.args.length < 2) continue;
          const siteLines = arrayStringLiterals(siteParsed.args[1]);
          if (!siteLines) continue;
          checked++;
          checkSignLines(siteLines, `${wrapper}() call at offset ${sm.index}`, problems);
        }
        if (checked) continue;
      }
      const constM = world.match(new RegExp(`(?:const|let)\\s+${arg2}\\s*=\\s*(\\[[^\\]]*\\])`));
      if (constM) {
        const lits = arrayStringLiterals(constM[1]);
        if (lits) { checkSignLines(lits, `const ${arg2} at offset ${constM.index}`, problems); continue; }
      }
      // Unresolvable (computed/imported title): skip, never fail.
    }
  }
  return problems;
}

function buildStreet(arch, plan, opts = {}) {
  const hero = { side: plan.street.heroLotSide, z: plan.street.heroLotZ ?? -4.0, width: 6.0 };
  return arch.createVillageStreet({
    key: opts.key ?? "t_site",
    archetype: plan.street.archetype,
    assets: fakeAssets(),
    seed: plan.street.seed,
    lengthM: plan.street.lengthM,
    alleyWidthM: plan.street.alleyWidthM,
    layout: opts.layout ?? plan.street.layout,
    bendDir: plan.street.bendDir,
    edgeLeft: plan.street.edgeLeft,
    edgeRight: plan.street.edgeRight,
    reserveHeroLot: opts.hero === undefined ? hero : opts.hero,
    site: plan,
  });
}

const overlap = (a, b) => Math.min(a.xMax, b.xMax) - Math.max(a.xMin, b.xMin) > 1e-6 && Math.min(a.zMax, b.zMax) - Math.max(a.zMin, b.zMin) > 1e-6;

function selfTest() {
  const sp = loadTs("src/core/sitePlan.ts");
  const ty = loadTs("src/core/typologies.ts");
  const arch = loadTs("src/core/architecture.ts");
  const fails = [];
  const note = [];

  // 1. determinism + rules
  const a = sp.planSite({ tag: "uji-satu", brief: "banjir kali meluap" });
  const b = sp.planSite({ tag: "uji-satu", brief: "banjir kali meluap" });
  if (a.fingerprint !== b.fingerprint) fails.push("planSite is not deterministic for the same input");
  if (a.typology !== "kampung_tepi_kali") fails.push(`brief 'banjir kali meluap' should infer kampung_tepi_kali, got ${a.typology}`);
  const c = sp.planSite({ tag: "uji-satu", brief: "banjir kali meluap", avoidTypologies: ["kampung_tepi_kali"] });
  if (c.typology === "kampung_tepi_kali") fails.push("avoidTypologies was ignored by inference");
  let threw = false;
  try { sp.planSite({ tag: "x", typology: "kampung_tepi_kali", avoidTypologies: ["kampung_tepi_kali"] }); } catch { threw = true; }
  if (!threw) fails.push("forcing an avoided typology must throw");
  const d1 = sp.planSite({ tag: "uji-layout", typology: "kampung_jawa_pekarangan" });
  const d2 = sp.planSite({ tag: "uji-layout", typology: "kampung_jawa_pekarangan", avoidLayouts: [d1.street.layout] });
  if (d2.street.layout === d1.street.layout) fails.push("avoidLayouts was ignored although alternatives exist");

  // 1a. v2 floor plan: deterministic, fields present, downgrade strips them cleanly
  if (a.version !== 2) fails.push(`planSite must now roll version 2, got ${a.version}`);
  const st2 = a.street;
  if (st2.heroLotZ === undefined || st2.vista === undefined || st2.staging === undefined || st2.lightPair === undefined) {
    fails.push("v2 plan is missing a floor-plan field (heroLotZ / vista / staging / lightPair)");
  }
  if (st2.vista && st2.vista.x === 0) fails.push("vista.x must never be 0");
  if (st2.vista && Math.abs(st2.vista.z + (st2.lengthM / 2 + 5)) > 0.01) fails.push(`vista.z must be -(lengthM/2 + 5), got ${st2.vista.z}`);
  if (st2.heroLotZ === -4) fails.push("heroLotZ must never be the legacy -4 hardcode");
  const downA = sp.downgradeToV1(a);
  if (downA.version !== 1 || downA.street.heroLotZ !== undefined || downA.street.vista !== undefined || downA.street.staging !== undefined || downA.street.lightPair !== undefined) {
    fails.push("downgradeToV1 did not strip every v2 street field");
  }
  if (downA.morphology.some((t) => /^(hero|vista|staging|light):/.test(t))) fails.push("downgradeToV1 left v2 morphology tags behind");
  const av = sp.planSite({ tag: "uji-satu", brief: "banjir kali meluap", avoidHeroZ: [a.street.heroLotZ], avoidStaging: [a.street.staging.zone] });
  if (av.street.heroLotZ === a.street.heroLotZ) fails.push("avoidHeroZ was ignored");
  if (av.street.staging.zone === a.street.staging.zone) fails.push("avoidStaging was ignored");

  // 1b. v1 compatibility: EVERY stored v1 site.ts in the repo re-rolls to the stored v1 plan after downgrade
  let v1checked = 0;
  for (const slugDir of fs.readdirSync("src/series")) {
    const siteFile = path.join("src", "series", slugDir, "site.ts");
    if (!fs.existsSync(siteFile)) continue;
    const stored = loadTs(siteFile).SITE_PLAN;
    if (!stored || stored.version !== 1) continue;
    if (stored.library !== ty.typologyLibraryHash()) {
      note.push(`v1-compat: ${slugDir} skipped (rolled with library ${stored.library}, current is ${ty.typologyLibraryHash()})`);
      continue;
    }
    v1checked++;
    const down = sp.downgradeToV1(sp.planSite(stored.input));
    if (down.fingerprint !== stored.fingerprint) fails.push(`[V1-COMPAT] ${slugDir}: re-roll + downgrade fingerprint differs (stored ${stored.fingerprint}, got ${down.fingerprint}) — legacy episode would fail [SITE_PLAN_TAMPERED]`);
  }
  if (!v1checked) fails.push("[V1-COMPAT] no stored v1 site.ts found to check");
  else note.push(`v1-compat: ${v1checked} stored v1 site.ts re-roll + downgrade byte-identical (no TAMPERED)`);

  // 2. every typology builds, with several seeds
  const per = [];
  for (const id of ty.TYPOLOGY_IDS) {
    for (let k = 0; k < 3; k++) {
      const plan = sp.planSite({ tag: `bangun-${id}-${k}`, typology: id });
      let built;
      try {
        built = buildStreet(arch, plan, { key: `t_${id}_${k}` });
      } catch (e) {
        fails.push(`[BUILD] ${id}#${k} (${plan.street.layout}, ${plan.street.edgeLeft}|${plan.street.edgeRight}) threw: ${e.message.split("\n")[0]}`);
        continue;
      }
      const rep = built.group.userData.siteReport;
      const houses = rep.houses;
      const combos = new Set(houses.map((h) => `${h.roof}|${h.wall}|${h.facade}|${h.floors}`));
      const bothRows = plan.street.edgeLeft === "houses" && plan.street.edgeRight === "houses";
      const need = bothRows ? 6 : 3;
      if (houses.length < need) fails.push(`[SPARSE] ${id}#${k}: only ${houses.length} grammar houses (need >= ${need})`);
      if (combos.size < Math.min(6, Math.floor(houses.length * 0.6))) fails.push(`[SAMEY] ${id}#${k}: ${combos.size} distinct house combos in ${houses.length} houses`);
      const sbs = new Set(houses.map((h) => h.setback));
      if (plan.parcel.setbackChance >= 0.5 && houses.length >= 8 && sbs.size < 3) fails.push(`[RIGID] ${id}#${k}: setbacks barely vary (${[...sbs].join(",")})`);
      const expectEdges = (plan.street.edgeLeft !== "houses" ? 1 : 0) + (plan.street.edgeRight !== "houses" ? 1 : 0);
      if (rep.edges.length < expectEdges) fails.push(`[EDGE] ${id}#${k}: expected ${expectEdges} built edge(s), got ${rep.edges.length}`);
      // zones: canal water must not overlap road/ground/terrace
      const zones = built.surfaces;
      for (const w of zones.filter((z) => z.kind === "water" && z.id.includes("_kali"))) {
        for (const o of zones) if (o !== w && ["road", "ground", "terrace"].includes(o.kind) && overlap(w, o)) fails.push(`[SURFACE_OVERLAP] ${id}#${k}: canal '${w.id}' overlaps ${o.kind} '${o.id}'`);
      }
      if (plan.street.layout === "straight") {
        const hw = plan.street.alleyWidthM / 2;
        for (const ch of built.group.children) {
          if (ch.userData?.collider?.role !== "building" || !ch.userData?.houseSpec) continue;
          const box = new THREE.Box3().setFromObject(ch);
          if (box.max.x > -hw - 0.3 && box.min.x < hw + 0.3) fails.push(`[ROW] ${id}#${k}: a house box x[${box.min.x.toFixed(2)},${box.max.x.toFixed(2)}] enters the carriageway (hw ${hw})`);
          if (Math.abs(box.min.x) > 14.2 || Math.abs(box.max.x) > 14.2) fails.push(`[GROUND] ${id}#${k}: a house reaches x ${box.min.x.toFixed(1)}..${box.max.x.toFixed(1)} beyond the 13 m ground`);
        }
      }
      per.push({ id, houses: houses.length, combos: combos.size, edges: `${plan.street.edgeLeft}|${plan.street.edgeRight}`, layout: plan.street.layout });
    }
  }
  note.push(`built ${per.length} streets over ${ty.TYPOLOGY_IDS.length} typologies; combos/street min=${Math.min(...per.map((p) => p.combos))} max=${Math.max(...per.map((p) => p.combos))}`);

  // 3. random tags diversify
  const plans = [];
  for (let i = 0; i < 80; i++) plans.push(sp.planSite({ tag: `cerita-acak-${i * 7919}` }));
  const fps = new Set(plans.map((p) => p.fingerprint));
  const types = new Set(plans.map((p) => p.typology));
  if (fps.size < 78) fails.push(`only ${fps.size}/80 distinct plans from 80 tags`);
  if (types.size < 12) fails.push(`80 random tags cover only ${types.size} typologies (need >= 12)`);
  let sum = 0;
  let n = 0;
  for (let i = 0; i < plans.length; i++) for (let j = i + 1; j < plans.length; j++) { sum += sp.siteSimilarity(plans[i].morphology, plans[j].morphology).score; n++; }
  const mean = sum / n;
  if (mean >= 0.3) fails.push(`mean pairwise morphology similarity ${mean.toFixed(3)} >= 0.30 — the library collapses into one template`);
  const hero4 = plans.filter((p) => p.street.heroLotZ === -4).length;
  if (hero4) fails.push(`${hero4}/80 plans rolled heroLotZ -4 (the legacy hardcode must never reappear)`);
  const vista0 = plans.filter((p) => p.street.vista.x === 0).length;
  if (vista0) fails.push(`${vista0}/80 plans rolled vista.x 0 (the vista must never sit centred)`);
  note.push(`80 tags -> ${fps.size} distinct plans, ${types.size} typologies, mean similarity ${mean.toFixed(3)}, heroLotZ -4 in ${hero4}/80, vista.x 0 in ${vista0}/80`);

  // 4. grammar produces real variety on its own
  const gr = loadTs("src/core/houseGrammar.ts");
  const mix = ty.TYPOLOGIES.kampung_betawi_pinggir_kota.grammar;
  const pal = ty.TYPOLOGIES.kampung_betawi_pinggir_kota.palettes[0];
  const set = new Set();
  for (let i = 0; i < 200; i++) {
    const s = gr.rollHouseSpec({ mix, pal, seed: 1000 + i * 31, idx: i });
    set.add(`${s.floors}|${s.roof}|${s.wall}|${s.facade}`);
  }
  if (set.size < 40) fails.push(`grammar: only ${set.size} distinct (floors,roof,wall,facade) over 200 houses (need >= 40)`);
  note.push(`grammar: ${set.size} distinct (floors,roof,wall,facade) combos in 200 houses`);

  // 5. negative controls
  const kali = sp.planSite({ tag: "neg-kali", typology: "kampung_tepi_kali" });
  const wrong = { ...kali, street: { ...kali.street, edgeLeft: "kali", edgeRight: "houses", layout: "straight" } };
  let t1 = "";
  try { buildStreet(arch, wrong, { hero: { side: "left", z: -4, width: 6 } }); } catch (e) { t1 = e.message; }
  if (!t1.includes("[EDGE_HERO_LOT]")) fails.push("hero lot on a kali edge must throw [EDGE_HERO_LOT]");
  let t2 = "";
  try { buildStreet(arch, wrong, { layout: "plaza", hero: { side: "right", z: -4, width: 6 } }); } catch (e) { t2 = e.message; }
  if (!t2.includes("[EDGE_LAYOUT]")) fails.push("edge + plaza layout must throw [EDGE_LAYOUT]");

  // 6. P5 (Tahap 3) — sign-content lint: direct literals, wrapper call sites, and the honest skip.
  const cleanWorld = `
    import { signBoardTex } from "../../core/textures";
    const kioskSignTex = signBoardTex("kiosk", ["WARUNG ROKOK"], { style: "papan_kayu_cat" });
    const mkLabel = (key: string, lines: string[], w: number): void => {
      const tex = signBoardTex(key, lines, { style: "papan_kayu_cat" });
    };
    mkLabel("lbl_a", ["HAMPIR MENANG"], 1.3);
    mkLabel("lbl_b", ["RUGI Rp500", "UNTUNG Rp500"], 1.5);
    function makeNeonBoxSign(key: string, lines: string[]): void {
      const tex = signBoardTex(key, lines, { style: "neon_box" });
    }
    makeNeonBoxSign("neon", ["KOPI NEON", "BUKA 24 JAM"]);
  `;
  if (lintSignContent(cleanWorld).length) fails.push(`P5 lint false-positived on clean sign text: ${lintSignContent(cleanWorld).join(" | ")}`);
  const loremWorld = `const t = signBoardTex("x", ["Lorem ipsum dolor"], {});`;
  if (!lintSignContent(loremWorld).some((p) => p.includes("[SIGN_PLACEHOLDER_TEXT]"))) fails.push("P5 lint missed 'Lorem ipsum' in a sign line");
  if (!lintSignContent(`// lorem placeholder left in a comment`).some((p) => p.includes("[SIGN_PLACEHOLDER_TEXT]"))) fails.push("P5 lint missed bare 'lorem' in world.ts");
  const emptyWorld = `const t = signBoardTex("x", ["HARGA", ""], {}); const u = signBoardTex("y", [], {});`;
  const emptyFound = lintSignContent(emptyWorld).filter((p) => p.includes("[SIGN_EMPTY_TEXT]"));
  if (emptyFound.length !== 2) fails.push(`P5 lint found ${emptyFound.length}/2 empty-text violations (blank line + empty array)`);
  const wrapperEmpty = `
    const mkLabel = (key: string, lines: string[]): void => { const tex = signBoardTex(key, lines, {}); };
    mkLabel("lbl_ok", ["WARUNG KOPI"], 1.3);
    mkLabel("lbl_bad", [""], 1.3);
  `;
  if (!lintSignContent(wrapperEmpty).some((p) => p.includes("[SIGN_EMPTY_TEXT]"))) fails.push("P5 lint missed an empty line passed through a mkLabel wrapper call site");
  const unresolvable = `const tex = signBoardTex(key, pickedTitle, {});`;
  if (lintSignContent(unresolvable).length) fails.push("P5 lint failed an unresolvable computed title instead of skipping it");
  const placeholderWorld = `const t = signBoardTex("x", ["XXX"], {});`;
  if (!lintSignContent(placeholderWorld).some((p) => p.includes("[SIGN_PLACEHOLDER_TEXT]"))) fails.push("P5 lint missed placeholder sign line 'XXX'");
  note.push("P5 lint: clean/direct/wrapper/neon worlds pass; lorem, empty line, empty array, wrapper empty line, 'XXX' all caught; computed title skipped (not failed)");

  // 7. P6 (Tahap 3) — no raw cloning in the crowd builder: generate villagers
  // via `createVillageCrowd` (cast.ts) and assert (outfit+hair+pose) combos
  // are distinct. The combo is read off the builder's own ActorPlace key
  // (`crowd_<id>_<outfit>_<facing>_<mode>_<expr>_<armPose>_<prop>_b.._p.._r..`
  // — hair lives inside the outfit entry, blink/phase/breath buckets are
  // stripped because they vary with `t`, not with the villager's look).
  // MEASURED thresholds (not guessed — see the Tahap 3 report):
  //   (a) varied-18: 18/18 distinct — the 18-entry outfit bank alone
  //       guarantees distinctness up to 18 villagers.
  //   (b) varied-20 (facing/mode/expr/armPose round-robin + a 5-cycle prop):
  //       20/20 distinct. Bar set at >= 18/20 (>= 90%, stricter than the
  //       design's >= 80% example): a systematically varied crowd scores
  //       100% with prop variation and 90% even without it, so 90% allows
  //       one twin pair in a hand-varied real crowd and nothing more.
  //   (c) cloned-24 (24 villagers, IDENTICAL pose/facing/expr, no props):
  //       18/24 (75%) — the bank caps at 18. This is the SENSITIVITY
  //       control, asserted as <= 19: it proves the metric DOES detect
  //       cloning, and it would fail if anyone ever "fixed" uniqueness by
  //       salting the key with the index (then cloned-24 would read 24/24
  //       and this assertion would catch the vacuous fix).
  // Honest limit: beyond 18 villagers distinctness depends on the episode
  // author varying pose/facing/prop — the builder's bank alone cannot do
  // it. That is why there is NO per-episode clone gate (too fragile);
  // enforcement is this self-test + the skill rule + the stills checklist.
  {
    const cast = loadTs("src/core/cast.ts");
    const comboOf = (key) => {
      const mm = key.match(/^crowd_[^_]+_(.+)_b[\d.]+_p-?\d+_r-?\d+$/);
      return mm ? mm[1] : `UNPARSED:${key}`;
    };
    const distinctCombos = (specs) => new Set(cast.createVillageCrowd(specs, 0, 0).map((p) => comboOf(p.key))).size;
    const facings = ["front", "back", "side"];
    const modes = ["stand", "walk"];
    const exprs = ["neutral", "happy", "surprised"];
    const arms = ["idle", "wave", "point"];
    const props = [undefined, undefined, undefined, { kind: "phone" }, { kind: "basket", col: "#8a6d3b" }];
    const variedSpecs = (n) => Array.from({ length: n }, (_, i) => ({
      id: `q${i}`, x: i * 0.9, z: -2,
      facing: facings[i % 3], mode: modes[i % 2], expr: exprs[i % 3], armPose: arms[i % 3],
      prop: props[i % props.length] ?? undefined,
    }));
    const varied18 = distinctCombos(variedSpecs(18));
    if (varied18 !== 18) fails.push(`[CLONE] varied-18 crowd: ${varied18}/18 distinct combos (the outfit bank must deliver 18 distinct outfits)`);
    const varied20 = distinctCombos(variedSpecs(20));
    if (varied20 < 18) fails.push(`[CLONE] varied-20 crowd: only ${varied20}/20 distinct (outfit+hair+pose) combos (need >= 18, i.e. >= 90% unique)`);
    const cloned24 = distinctCombos(Array.from({ length: 24 }, (_, i) => ({ id: `q${i}`, x: i * 0.9, z: -2, facing: "front", mode: "stand", expr: "neutral", armPose: "idle" })));
    if (cloned24 > 19) fails.push(`[CLONE] cloned-24 control: ${cloned24}/24 distinct combos — the metric stopped detecting raw cloning (bank cap is 18; a higher number means the key was salted, not the crowd varied)`);
    note.push(`P6 crowd: varied-18 ${varied18}/18, varied-20 ${varied20}/20 (>= 18 required), cloned-24 ${cloned24}/24 (<= 19 required — sensitivity control)`);
  }

  for (const m of note) console.log(`  ${m}`);
  if (fails.length) {
    console.error(fails.map((f) => `  FAIL ${f}`).join("\n"));
    console.error(`[SITE PLAN SELF-TEST FAIL] ${fails.length} problem(s)`);
    process.exit(1);
  }
  console.log("[SITE PLAN SELF-TEST PASS] typologies build, vary, and reject contradictory edge setups.");
}

// Bespoke-house episodes (serial Rumah Emak, 2026-12-12): the set is ONE
// house interior/teras built from a declared denah (core rumahEmakWorld
// slab-cells + relations.ts RELASI_KARAKTER_OBJEK colliders), not a
// createVillageStreet street — a street SitePlan roll would be a lie.
// Declaration: FORMAT.json `site_kind: "bespoke_rumah"`. Fail-closed
// evidence, all required: no createVillageStreet call in world.ts,
// relations.ts exports RELASI_KARAKTER_OBJEK, world.ts builds real
// openings (createWallWithOpenings) or imports rumahEmakWorld. A false
// declaration (street present / evidence missing) FAILs, never skips.
function bespokeRumahEvidence(slugName) {
  const dir = path.join("src", "series", slugName);
  let fmt = null;
  try { fmt = JSON.parse(fs.readFileSync(path.join(dir, "FORMAT.json"), "utf8")); } catch { return null; }
  if (fmt?.site_kind !== "bespoke_rumah") return null;
  const read = (f) => { try { return fs.readFileSync(path.join(dir, f), "utf8"); } catch { return ""; } };
  const world = read("world.ts");
  const relations = read("relations.ts") + read("story.ts");
  const problems = [];
  if (/createVillageStreet\s*\(/.test(world)) problems.push("[SITE_BESPOKE_FALSE] FORMAT declares site_kind bespoke_rumah but world.ts calls createVillageStreet — declare a real SitePlan instead");
  if (!/RELASI_KARAKTER_OBJEK/.test(relations)) problems.push("[SITE_BESPOKE_NO_RELASI] bespoke_rumah needs relations.ts/story.ts exporting RELASI_KARAKTER_OBJEK (denah + collider registry) — declaration without a denah is not evidence");
  if (!/createWallWithOpenings|rumahEmakWorld/.test(world)) problems.push("[SITE_BESPOKE_NO_DENAH] bespoke_rumah world.ts must build the declared denah (createWallWithOpenings slab-cells / rumahEmakWorld) — no denah builder found");
  return { problems };
}

function auditEpisode(slugName) {
  const dir = path.join("src", "series", slugName);
  const grandfathered = baseline().has(slugName);
  const problems = [];
  const sitePath = path.join(dir, "site.ts");
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(worldPath)) {
    console.error(`[SITE PLAN] ${slugName}: no world.ts`);
    process.exit(1);
  }
  const bespoke = bespokeRumahEvidence(slugName);
  if (bespoke && !bespoke.problems.length) {
    console.log(`[SITE PLAN BESPOKE] ${slugName}: site_kind bespoke_rumah — denah rumah terdeklarasi (RELASI_KARAKTER_OBJEK + slab-cells), bukan street; dilaporkan, bukan PASS diam`);
    return 0;
  }
  if (bespoke) problems.push(...bespoke.problems);
  if (!fs.existsSync(sitePath)) {
    if (!bespoke) problems.push(`[SITE_PLAN_MISSING] ${dir}/site.ts not found — run: node scripts/plan_site.mjs --slug ${slugName} --brief "<lokasi/cerita>"`);
  } else {
    const sp = loadTs("src/core/sitePlan.ts");
    const mod = loadTs(sitePath);
    const plan = mod.SITE_PLAN;
    if (!plan) problems.push("[SITE_PLAN_MISSING] site.ts must export SITE_PLAN");
    else {
      const world = fs.readFileSync(worldPath, "utf8");
      const lib = loadTs("src/core/typologies.ts").typologyLibraryHash();
      if (plan.library === lib) {
        const again = sp.planSite(plan.input);
        // v1 plans: downgrade the v2 re-roll before comparing, so the v2 upgrade itself can never
        // trip [SITE_PLAN_TAMPERED] on a legacy episode. v2 plans compare the full fingerprint.
        const compare = plan.version === 1 ? sp.downgradeToV1(again) : again;
        if (compare.fingerprint !== plan.fingerprint) problems.push("[SITE_PLAN_TAMPERED] re-rolling SITE_PLAN.input gives a different plan — site.ts was edited by hand; regenerate it with scripts/plan_site.mjs");
      } else {
        console.log(`  WARN site.ts was rolled with typology library ${plan.library}, current is ${lib} (re-roll check skipped)`);
      }
      const calls = [...world.matchAll(/createVillageStreet\s*\(/g)];
      if (!calls.length) problems.push("[SITE_PLAN_NOT_USED] world.ts has no createVillageStreet call");
      const st = plan.street;
      for (const m of calls) {
        const open = world.indexOf("{", m.index);
        const block = open >= 0 ? balanced(world, open) : null;
        if (!block) continue;
        if (!/site:\s*SITE_PLAN/.test(block)) problems.push("[SITE_PLAN_NOT_USED] createVillageStreet({...}) must pass `site: SITE_PLAN`");
        const str = (k) => (block.match(new RegExp(`${k}:\\s*"([^"]+)"`)) ?? [])[1] ?? null;
        const num = (k) => { const mm = block.match(new RegExp(`${k}:\\s*(-?[\\d.]+)`)); return mm ? Number(mm[1]) : null; };
        const want = { archetype: st.archetype, layout: st.layout, edgeLeft: st.edgeLeft, edgeRight: st.edgeRight, ...(st.bendDir ? { bendDir: st.bendDir } : {}) };
        for (const [k, v] of Object.entries(want)) if (str(k) !== v) problems.push(`[SITE_PLAN_DRIFT] ${k}: world.ts has ${JSON.stringify(str(k))}, SITE_PLAN.street says ${JSON.stringify(v)}`);
        for (const k of ["seed", "lengthM", "alleyWidthM"]) if (num(k) !== st[k]) problems.push(`[SITE_PLAN_DRIFT] ${k}: world.ts has ${num(k)}, SITE_PLAN.street says ${st[k]}`);
        const lot = block.match(/reserveHeroLot:\s*\{([^}]*)\}/);
        const lotSide = lot ? (lot[1].match(/side:\s*"(\w+)"/) ?? [])[1] : null;
        if (lotSide && lotSide !== "t_junction" && lotSide !== st.heroLotSide) problems.push(`[SITE_PLAN_DRIFT] reserveHeroLot.side '${lotSide}' must be '${st.heroLotSide}' (the houses side of this site)`);
        // v2-only drift: hero lot z must match the rolled bucket.
        if (plan.version === 2 && st.heroLotZ !== undefined && lot) {
          const lotZ = (lot[1].match(/z:\s*(-?[\d.]+)/) ?? [])[1];
          if (lotZ !== undefined && Math.abs(Number(lotZ) - st.heroLotZ) > 0.01) problems.push(`[SITE_PLAN_DRIFT] reserveHeroLot.z: world.ts has ${lotZ}, SITE_PLAN.street says ${st.heroLotZ}`);
        }
      }
      // v2-only drift: vista position + motivated light pair (v1 episodes are skipped — they predate these fields).
      if (plan.version === 2 && st.vista) {
        const vistaSets = [...world.matchAll(/(\w*[Vv]ista\w*)\.position\.set\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/g)];
        if (st.vista.mode === "open") {
          if (vistaSets.length) problems.push(`[SITE_PLAN_DRIFT] vista mode is "open" but world.ts places a vista object (${vistaSets[0][0]}) — the north end must stay open to the far field`);
        } else if (!vistaSets.length) {
          problems.push(`[SITE_PLAN_DRIFT] vista: no *ista*.position.set(...) in world.ts — place the vista house at x=${st.vista.x}, z=${st.vista.z}`);
        } else {
          const [vx, vz] = [Number(vistaSets[0][2]), Number(vistaSets[0][4])];
          if (Math.abs(vx - st.vista.x) > 0.01 || Math.abs(vz - st.vista.z) > 0.01) problems.push(`[SITE_PLAN_DRIFT] vista: world.ts has (${vx}, ${vz}), SITE_PLAN.street says (${st.vista.x}, ${st.vista.z})`);
        }
        if (!world.includes("light_warm_") || !world.includes("light_cool_")) problems.push(`[SITE_LIGHT_MISSING] world.ts builds no light_warm_* / light_cool_* object for the plan's light pair ("${st.lightPair?.warm}" / "${st.lightPair?.cool}") — build both as visible objects`);
      }
      for (const sig of plan.signatures) if (!world.includes(`sig_${sig}`)) problems.push(`[SITE_SIGNATURE_MISSING] no object named "sig_${sig}" in world.ts — build this "only here" feature (name the group/mesh exactly that)`);
      // P5: hero props must carry real content (general rule; baseline episodes report-only via `grandfathered`).
      problems.push(...lintSignContent(world));
      console.log(`[SITE PLAN] ${slugName}: typology=${plan.typology}${plan.secondary ? `+${plan.secondary}` : ""} layout=${plan.street.layout} edges=${plan.street.edgeLeft}|${plan.street.edgeRight} signatures=${plan.signatures.join(",")}`);
    }
  }
  if (problems.length) {
    console.error(problems.map((p) => `  ${p}`).join("\n"));
    if (grandfathered || REPORT) {
      console.log(`[SITE PLAN REPORT-ONLY] ${slugName}: ${problems.length} finding(s) ${grandfathered ? "(episode predates L124 — baseline)" : "(--report)"}`);
      return;
    }
    console.error(`[SITE PLAN FAIL] ${slugName}: ${problems.length} violation(s)`);
    return 1;
  }
  console.log(`[SITE PLAN PASS] ${slugName}`);
  return 0;
}

export function runCli(argv = process.argv.slice(2)) {
  SELF = argv.includes("--self-test");
  REPORT = argv.includes("--report");
  slug = argv.find((a) => !a.startsWith("--"));
  if (SELF) { selfTest(); return 0; }
  if (slug) return auditEpisode(slug);
  console.error("Usage: node scripts/qa_site_plan.mjs --self-test | <slug> [--report]");
  return 2;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_site_plan.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
