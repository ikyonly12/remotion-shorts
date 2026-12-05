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
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { loadTs } from "./lib/load_ts.mjs";

// The world audit installs the full canvas stub (getImageData / createImageData / gradients) on import.
import "./qa_world_audit.mjs";

const args = process.argv.slice(2);
const SELF = args.includes("--self-test");
const REPORT = args.includes("--report");
const slug = args.find((a) => !a.startsWith("--"));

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

  for (const m of note) console.log(`  ${m}`);
  if (fails.length) {
    console.error(fails.map((f) => `  FAIL ${f}`).join("\n"));
    console.error(`[SITE PLAN SELF-TEST FAIL] ${fails.length} problem(s)`);
    process.exit(1);
  }
  console.log("[SITE PLAN SELF-TEST PASS] typologies build, vary, and reject contradictory edge setups.");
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
  if (!fs.existsSync(sitePath)) {
    problems.push(`[SITE_PLAN_MISSING] ${dir}/site.ts not found — run: node scripts/plan_site.mjs --slug ${slugName} --brief "<lokasi/cerita>"`);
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
    process.exit(1);
  }
  console.log(`[SITE PLAN PASS] ${slugName}`);
}

if (SELF) selfTest();
else if (slug) auditEpisode(slug);
else {
  console.error("Usage: node scripts/qa_site_plan.mjs --self-test | <slug> [--report]");
  process.exit(2);
}
