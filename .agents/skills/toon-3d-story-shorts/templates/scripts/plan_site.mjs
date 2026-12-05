#!/usr/bin/env node
/**
 * plan_site.mjs (L124) — roll the SITE PLAN of a new episode: what kind of place is this story in?
 *
 *   node scripts/plan_site.mjs --slug <slug> --brief "<lokasi / kejadian dalam 1-2 kalimat>" [options]
 *
 * Options:
 *   --typology <id>          force a place type (see --list)
 *   --secondary <id>         blend a second FLAT typology (edges / houses / landmarks)
 *   --hero left|right|auto   side of the hero lot (always a houses side)
 *   --avoid-typology a,b     extra typologies to avoid (the last 2 episodes' are avoided automatically)
 *   --avoid-layout a,b       extra layouts to avoid (the last 2 episodes' are avoided automatically)
 *   --tag <text>             entropy tag (default: the slug)
 *   --list                   print every typology with its summary and exit
 *   --print                  print the plan, write nothing
 *   --force                  overwrite an existing site.ts
 *
 * Writes  src/series/<slug>/site.ts       (export const SITE_PLAN — generated, never hand-edit)
 *         src/series/<slug>/SITE_PLAN.md  (the plan in words + the createVillageStreet literals to paste)
 * Then: paste the literals into world.ts, build every `signatures[]` item as an object named `sig_<id>`, and run
 *       node scripts/qa_site_plan.mjs <slug>
 * The last episodes' typologies / layouts / hero z / staging zones are avoided automatically (ledger + site.ts);
 * the plan is SitePlan v2: hero lot z is a rolled bucket (never -4), the vista sits off-centre (or the north end
 * stays open), the staging zone moves with the layout, and a warm/cool light pair must be built as visible objects.
 * Per-episode isolation holds: this only ever writes inside the new episode's folder.
 */
import fs from "node:fs";
import path from "node:path";
import { loadTs } from "./lib/load_ts.mjs";

const argv = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : def;
};
const flag = (name) => argv.includes(`--${name}`);

const ty = loadTs("src/core/typologies.ts");
const sp = loadTs("src/core/sitePlan.ts");

if (flag("list")) {
  for (const id of ty.TYPOLOGY_IDS) console.log(`${id.padEnd(30)} ${ty.TYPOLOGIES[id].summary}`);
  process.exit(0);
}

const slug = opt("slug");
if (!slug) {
  console.error('Usage: node scripts/plan_site.mjs --slug <slug> --brief "<lokasi / kejadian>" [--typology id] [--secondary id] [--hero left|right|auto] [--list] [--print] [--force]');
  process.exit(2);
}

function recentFromLedger() {
  try {
    const ledger = JSON.parse(fs.readFileSync("experience/anti_repetition_ledger.json", "utf8"));
    const rows = (ledger.used_village_archetypes ?? []).filter((e) => e.episode !== slug);
    const withSite = rows.filter((e) => e.site?.typology).slice(-2);
    const last2 = rows.slice(-2);
    const heroZ = [...new Set(last2.map((e) => e.hero_lot?.z).filter((z) => typeof z === "number"))];
    // Staging zones are not in the ledger — read them from the last episodes' generated site.ts (v2 plans carry
    // them in street.staging.zone); hero z likewise, as a fallback when the ledger entry predates hero_lot.
    const staging = [];
    for (const e of last2) {
      try {
        const site = fs.readFileSync(path.join("src", "series", e.episode, "site.ts"), "utf8");
        const sm = site.match(/"staging":\s*\{\s*"zone":\s*"([^"]+)"/);
        if (sm && !staging.includes(sm[1])) staging.push(sm[1]);
        const hz = site.match(/"heroLotZ":\s*(-?[\d.]+)/);
        if (hz && !heroZ.includes(Number(hz[1]))) heroZ.push(Number(hz[1]));
      } catch { /* episode folder lives on another LLM's machine — skip it */ }
    }
    // Last resort for hero z: the reserveHeroLot literal in the last episode's world.ts.
    if (!heroZ.length && last2.length) {
      try {
        const world = fs.readFileSync(path.join("src", "series", last2[last2.length - 1].episode, "world.ts"), "utf8");
        const lm = world.match(/reserveHeroLot:\s*\{[^}]*z:\s*(-?[\d.]+)/);
        if (lm) heroZ.push(Number(lm[1]));
      } catch { /* same as above */ }
    }
    return {
      typologies: withSite.map((e) => e.site.typology),
      layouts: rows.slice(-2).map((e) => e.street_layout).filter(Boolean),
      heroZ,
      staging,
    };
  } catch {
    return { typologies: [], layouts: [], heroZ: [], staging: [] };
  }
}

const recent = recentFromLedger();
const split = (v) => (v ? v.split(",").map((x) => x.trim()).filter(Boolean) : []);
const input = {
  tag: opt("tag", slug),
  brief: opt("brief", ""),
  ...(opt("typology") ? { typology: opt("typology") } : {}),
  ...(opt("secondary") ? { secondary: opt("secondary") } : {}),
  avoidTypologies: [...new Set([...recent.typologies, ...split(opt("avoid-typology"))])],
  avoidLayouts: [...new Set([...recent.layouts, ...split(opt("avoid-layout"))])],
  ...(recent.heroZ.length ? { avoidHeroZ: recent.heroZ } : {}),
  ...(recent.staging.length ? { avoidStaging: recent.staging } : {}),
  heroSide: opt("hero", "auto"),
};
const plan = sp.planSite(input);
const st = plan.street;

const snippet = `createVillageStreet({
  key: "street_${slug.replace(/[^a-z0-9]+/gi, "_")}",
  assets,
  archetype: "${st.archetype}",
  seed: ${st.seed},
  lengthM: ${st.lengthM},
  alleyWidthM: ${st.alleyWidthM},
  layout: "${st.layout}",${st.bendDir ? `\n  bendDir: "${st.bendDir}",` : ""}
  edgeLeft: "${st.edgeLeft}",
  edgeRight: "${st.edgeRight}",
  reserveHeroLot: { side: "${st.heroLotSide}", z: ${st.heroLotZ}, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});`;

const vistaSnippet =
  st.vista.mode === "open"
    ? `// vista: open — NO vista house; the north end stays open to the far field (${plan.farField.theme})`
    : `vistaHouse.position.set(${st.vista.x}, 0, ${st.vista.z}); // vista house closing the north end (off-centre by design — never x=0)`;

const md = `# SITE PLAN — ${slug}

**${plan.summary}**

- Typology: \`${plan.typology}\`${plan.secondary ? ` + \`${plan.secondary}\`` : ""}
- Street: ${st.layout}, ${st.lengthM} m, alley ${st.alleyWidthM} m, edges **${st.edgeLeft} | ${st.edgeRight}**, hero lot on the **${st.heroLotSide}** (a houses side) at z = **${st.heroLotZ} m** (rolled bucket — never -4)
- Staging zone: **${st.staging.zone}** — the main action is staged there
- Vista: ${st.vista.mode === "open" ? `**open** — no vista house, north end stays open to the ${plan.farField.theme} far field` : `house at x = **${st.vista.x} m**, z = **${st.vista.z} m** (off-centre — never x=0)`}
- Light pair: warm **"${st.lightPair.warm}"** / cool **"${st.lightPair.cool}"** — build both as visible objects named \`light_warm_*\` / \`light_cool_*\`
- Far field: theme \`${plan.farField.theme}\`, landmarks ${plan.farField.landmarks.map((l) => `\`${l}\``).join(", ")}
- House DNA (dominant): roof \`${plan.morphology.find((m) => m.startsWith("roof:"))?.slice(5)}\`, wall \`${plan.morphology.find((m) => m.startsWith("wall:"))?.slice(5)}\`, facade \`${plan.morphology.find((m) => m.startsWith("facade:"))?.slice(7)}\`
- Plot rhythm: setback ${plan.parcel.setback[0]}–${plan.parcel.setback[1]} m (${Math.round(plan.parcel.setbackChance * 100)}% of houses), side gaps ${plan.parcel.gap[0]}–${plan.parcel.gap[1]} m
- Avoided (recent episodes): typologies [${input.avoidTypologies.join(", ")}], layouts [${input.avoidLayouts.join(", ")}]${input.avoidHeroZ ? `, hero z [${input.avoidHeroZ.join(", ")}]` : ""}${input.avoidStaging ? `, staging zones [${input.avoidStaging.join(", ")}]` : ""}

## Signatures — "only here" features (build each; name the object \`sig_<id>\`)
${plan.signatures.map((s) => `- \`sig_${s}\``).join("\n")}

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
\`\`\`ts
import { SITE_PLAN } from "./site";
const street = ${snippet}
horizon: createHorizonEnvironment({ ..., setting: "${plan.typology.replace(/_/g, " ")}", farField: { theme: "${plan.farField.theme}", landmarks: [${plan.farField.landmarks.map((l) => `"${l}"`).join(", ")}] } })
\`\`\`

## Vista (north end of the street)
\`\`\`ts
${vistaSnippet}
\`\`\`

## Rules
- Do NOT edit site.ts by hand (\`qa_site_plan.mjs\` re-rolls it from \`input\` and fails on drift). Different place? re-run plan_site with another \`--typology\`/\`--tag\`.
- The hero lot (warung / key house) goes on the \`${st.heroLotSide}\` side at z = \`${st.heroLotZ}\` m; the other side is \`${st.heroLotSide === "left" ? st.edgeRight : st.edgeLeft}\`.
- Stage the main action in the \`${st.staging.zone}\` zone; build the light pair as visible \`light_warm_*\` / \`light_cool_*\` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd \`plan_site\` roll (another typology, another seed) — never reuse the street for two places.
`;

if (flag("print")) {
  console.log(md);
  process.exit(0);
}
const dir = path.join("src", "series", slug);
fs.mkdirSync(dir, { recursive: true });
const sitePath = path.join(dir, "site.ts");
if (fs.existsSync(sitePath) && !flag("force")) {
  console.error(`[plan_site] ${sitePath} already exists — pass --force to re-roll it`);
  process.exit(1);
}
fs.writeFileSync(
  sitePath,
  `// GENERATED by scripts/plan_site.mjs — do not hand-edit (qa_site_plan.mjs re-rolls SITE_PLAN.input and fails on drift).\nimport type { SitePlan } from "../../core/sitePlan";\n\nexport const SITE_PLAN: SitePlan = ${JSON.stringify(plan, null, 2)};\n`,
);
fs.writeFileSync(path.join(dir, "SITE_PLAN.md"), md);
console.log(`[plan_site] ${slug}: ${plan.typology}${plan.secondary ? "+" + plan.secondary : ""} · ${st.layout} · edges ${st.edgeLeft}|${st.edgeRight} · hero ${st.heroLotSide} z=${st.heroLotZ} · staging ${st.staging.zone} · vista ${st.vista.mode === "open" ? "open" : `x=${st.vista.x}`} · light "${st.lightPair.warm}" / "${st.lightPair.cool}" · signatures ${plan.signatures.join(", ")}`);
console.log(`[plan_site] wrote ${sitePath} and ${path.join(dir, "SITE_PLAN.md")}`);
