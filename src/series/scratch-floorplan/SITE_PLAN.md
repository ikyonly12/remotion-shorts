# SITE PLAN — scratch-floorplan

**Kampung pinggir rel + Kampung pasar tradisional — Rumah menempel tanggul rel kereta; jalan sempit, pagar kawat, rumah ditambal dan bersusun seadanya.**

- Typology: `kampung_pinggir_rel` + `kampung_pasar_tradisional`
- Street: dead_end, 48 m, alley 3.5 m, edges **houses | rel**, hero lot on the **left** (a houses side) at z = **-9.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-29 m** (off-centre — never x=0)
- Light pair: warm **"lampu warung kuning"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `pasar_kota`, landmarks `tower_bts`, `antena_tv`, `cerobong`
- House DNA (dominant): roof `pelana_seng`, wall `plaster`, facade `ruko_rolling`
- Plot rhythm: setback 0–0.9 m (20% of houses), side gaps 0–0.7 m
- Avoided (recent episodes): typologies [kampung_betawi_pinggir_kota], layouts [plaza, bend], hero z [-4]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_jemuran_di_pagar_rel`
- `sig_palang_perlintasan_kecil`
- `sig_lapak_terpal_biru`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_scratch_floorplan",
  assets,
  archetype: "ks_kampung_pinggir_rel_12188",
  seed: 112188,
  lengthM: 48,
  alleyWidthM: 3.5,
  layout: "dead_end",
  edgeLeft: "houses",
  edgeRight: "rel",
  reserveHeroLot: { side: "left", z: -9.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pinggir rel", farField: { theme: "pasar_kota", landmarks: ["tower_bts", "antena_tv", "cerobong"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -29); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-9.5` m; the other side is `rel`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
