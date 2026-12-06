# SITE PLAN — adu-sawer

**Gang padat kota — Gang sempit di antara rumah dua lantai dan kontrakan; kabel semrawut, warung kecil, motor parkir.**

- Typology: `gang_padat_kota`
- Street: variable_width, 42 m, alley 3.2 m, edges **houses | houses**, hero lot on the **left** (a houses side) at z = **-13.5 m** (rolled bucket — never -4)
- Staging zone: **south** — the main action is staged there
- Vista: house at x = **6 m**, z = **-26 m** (off-centre — never x=0)
- Light pair: warm **"lampu warung kuning"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `pasar_kota`, landmarks `baliho`, `tower_bts`, `ruko`
- House DNA (dominant): roof `pelana_silang`, wall `plaster`, facade `balkon`
- Plot rhythm: setback 0–0.5 m (30% of houses), side gaps 0.2–0.8 m
- Avoided (recent episodes): typologies [kampung_pasar_tradisional, kampung_lapangan_voli], layouts [straight, bend], hero z [-14.5, -11], staging zones [mid, north]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_kabel_semrawut_persimpangan`
- `sig_papan_info_rt`
- `sig_warung_pojok_gang`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_adu_sawer",
  assets,
  archetype: "gang_padat_kota",
  seed: 781344,
  lengthM: 42,
  alleyWidthM: 3.2,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "left", z: -13.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "gang padat kota", farField: { theme: "pasar_kota", landmarks: ["baliho", "tower_bts", "ruko"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(6, 0, -26); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-13.5` m; the other side is `houses`.
- Stage the main action in the `south` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
