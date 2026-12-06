# SITE PLAN — harbolnas-duabelas-duabelas

**Kampung pasar tradisional + Kampung tepi kali — Ruko berjajar dengan lapak, terpal, dan gerobak; jalan sibuk dan lebar di bagian tengah.**

- Typology: `kampung_pasar_tradisional` + `kampung_tepi_kali`
- Street: straight, 44 m, alley 4.5 m, edges **kali | houses**, hero lot on the **right** (a houses side) at z = **-14.5 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-27 m** (off-centre — never x=0)
- Light pair: warm **"lampu warung kuning"** / cool **"kabut pagi biru"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `pasar_kota`, landmarks `jembatan`, `pohon_rimbun`, `tower_bts`
- House DNA (dominant): roof `dak_datar`, wall `plaster`, facade `ruko_rolling`
- Plot rhythm: setback 0–0.3 m (14% of houses), side gaps 0.1–0.5 m
- Avoided (recent episodes): typologies [kampung_betawi_pinggir_kota], layouts [plaza, bend], hero z [-4]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_tumpukan_peti_kayu`
- `sig_timbangan_gantung_gede`
- `sig_keramba_ikan_kecil`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_harbolnas_duabelas_duabelas",
  assets,
  archetype: "ks_kampung_pasar_tradisional_38172",
  seed: 238172,
  lengthM: 44,
  alleyWidthM: 4.5,
  layout: "straight",
  edgeLeft: "kali",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -14.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pasar tradisional", farField: { theme: "pasar_kota", landmarks: ["jembatan", "pohon_rimbun", "tower_bts"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -27); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-14.5` m; the other side is `kali`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
