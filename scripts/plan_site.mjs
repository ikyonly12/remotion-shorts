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
    return {
      typologies: withSite.map((e) => e.site.typology),
      layouts: rows.slice(-2).map((e) => e.street_layout).filter(Boolean),
    };
  } catch {
    return { typologies: [], layouts: [] };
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
  reserveHeroLot: { side: "${st.heroLotSide}", z: /* staging z, e.g. -4 */ -4, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});`;

const md = `# SITE PLAN — ${slug}

**${plan.summary}**

- Typology: \`${plan.typology}\`${plan.secondary ? ` + \`${plan.secondary}\`` : ""}
- Street: ${st.layout}, ${st.lengthM} m, alley ${st.alleyWidthM} m, edges **${st.edgeLeft} | ${st.edgeRight}**, hero lot on the **${st.heroLotSide}** (a houses side)
- Far field: theme \`${plan.farField.theme}\`, landmarks ${plan.farField.landmarks.map((l) => `\`${l}\``).join(", ")}
- House DNA (dominant): roof \`${plan.morphology.find((m) => m.startsWith("roof:"))?.slice(5)}\`, wall \`${plan.morphology.find((m) => m.startsWith("wall:"))?.slice(5)}\`, facade \`${plan.morphology.find((m) => m.startsWith("facade:"))?.slice(7)}\`
- Plot rhythm: setback ${plan.parcel.setback[0]}–${plan.parcel.setback[1]} m (${Math.round(plan.parcel.setbackChance * 100)}% of houses), side gaps ${plan.parcel.gap[0]}–${plan.parcel.gap[1]} m
- Avoided (recent episodes): typologies [${input.avoidTypologies.join(", ")}], layouts [${input.avoidLayouts.join(", ")}]

## Signatures — "only here" features (build each; name the object \`sig_<id>\`)
${plan.signatures.map((s) => `- \`sig_${s}\``).join("\n")}

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
\`\`\`ts
import { SITE_PLAN } from "./site";
const street = ${snippet}
horizon: createHorizonEnvironment({ ..., setting: "${plan.typology.replace(/_/g, " ")}", farField: { theme: "${plan.farField.theme}", landmarks: [${plan.farField.landmarks.map((l) => `"${l}"`).join(", ")}] } })
\`\`\`

## Rules
- Do NOT edit site.ts by hand (\`qa_site_plan.mjs\` re-rolls it from \`input\` and fails on drift). Different place? re-run plan_site with another \`--typology\`/\`--tag\`.
- The hero lot (warung / key house) goes on the \`${st.heroLotSide}\` side; the other side is \`${st.heroLotSide === "left" ? st.edgeRight : st.edgeLeft}\`.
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
console.log(`[plan_site] ${slug}: ${plan.typology}${plan.secondary ? "+" + plan.secondary : ""} · ${st.layout} · edges ${st.edgeLeft}|${st.edgeRight} · hero ${st.heroLotSide} · signatures ${plan.signatures.join(", ")}`);
console.log(`[plan_site] wrote ${sitePath} and ${path.join(dir, "SITE_PLAN.md")}`);
