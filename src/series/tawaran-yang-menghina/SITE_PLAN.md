# SITE PLAN — tawaran-yang-menghina

**Kampung pasar tradisional + Kampung campuran pinggir kota — Ruko berjajar dengan lapak, terpal, dan gerobak; jalan sibuk dan lebar di bagian tengah.**

- Typology: `kampung_pasar_tradisional` + `kampung_betawi_pinggir_kota`
- Street: variable_width, 46 m, alley 5 m, edges **houses | kali**, hero lot on the **left** (a houses side) at z = **-3.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **8 m**, z = **-28 m** (off-centre — never x=0)
- Light pair: warm **"lampu petromak los pasar"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `pasar_kota`, landmarks `ruko`, `minaret`, `kelapa`
- House DNA (dominant): roof `dak_datar`, wall `plaster`, facade `kios`
- Plot rhythm: setback 0–0.4 m (10% of houses), side gaps 0.1–0.4 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_gerobak_dorong_parkir`
- `sig_lapak_terpal_biru`
- `sig_spanduk_acara_warga`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_tawaran_yang_menghina",
  assets,
  archetype: "ks_kampung_pasar_tradisional_73977",
  seed: 173977,
  lengthM: 46,
  alleyWidthM: 5,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "kali",
  reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pasar tradisional", farField: { theme: "pasar_kota", landmarks: ["ruko", "minaret", "kelapa"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(8, 0, -28); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-3.5` m; the other side is `kali`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
