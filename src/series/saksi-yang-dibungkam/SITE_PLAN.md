# SITE PLAN — saksi-yang-dibungkam

**Gang padat kota — Gang sempit di antara rumah dua lantai dan kontrakan; kabel semrawut, warung kecil, motor parkir.**

- Typology: `gang_padat_kota`
- Street: variable_width, 52 m, alley 2.7 m, edges **houses | houses**, hero lot on the **left** (a houses side) at z = **-3.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **-6 m**, z = **-31 m** (off-centre — never x=0)
- Light pair: warm **"lampu neon warung"** / cool **"cahaya bulan di sela atap"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `pasar_kota`, landmarks `ruko`, `tower_bts`, `baliho`
- House DNA (dominant): roof `miring_tunggal`, wall `plaster`, facade `kopel`
- Plot rhythm: setback 0.1–0.5 m (28% of houses), side gaps 0.1–0.8 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_warung_pojok_gang`
- `sig_cermin_cembung_tikungan`
- `sig_kabel_semrawut_persimpangan`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_saksi_yang_dibungkam",
  assets,
  archetype: "gang_padat_kota",
  seed: 717830,
  lengthM: 52,
  alleyWidthM: 2.7,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "gang padat kota", farField: { theme: "pasar_kota", landmarks: ["ruko", "tower_bts", "baliho"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-6, 0, -31); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-3.5` m; the other side is `houses`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
