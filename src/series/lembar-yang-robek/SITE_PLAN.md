# SITE PLAN — lembar-yang-robek

**Kampung tepi sawah + Kampung campuran pinggir kota — Jalan desa dengan rumah di satu sisi dan petak sawah terbuka di sisi lain; pekarangan luas, lumbung dan gubuk jaga.**

- Typology: `kampung_sawah_pematang` + `kampung_betawi_pinggir_kota`
- Street: variable_width, 58 m, alley 3.6 m, edges **houses | sawah**, hero lot on the **left** (a houses side) at z = **-11.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: **open** — no vista house, north end stays open to the sawah far field
- Light pair: warm **"lampu petromak di gubuk"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `sawah`, landmarks `teras_sawah`, `kelapa`, `minaret`
- House DNA (dominant): roof `perisai`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0.7–3.3 m (89% of houses), side gaps 0.9–2.4 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_gubuk_jaga_sawah`
- `sig_saluran_irigasi_kecil`
- `sig_warung_rokok_pinggir`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_lembar_yang_robek",
  assets,
  archetype: "ks_kampung_sawah_pematang_76998",
  seed: 876998,
  lengthM: 58,
  alleyWidthM: 3.6,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "sawah",
  reserveHeroLot: { side: "left", z: -11.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung sawah pematang", farField: { theme: "sawah", landmarks: ["teras_sawah", "kelapa", "minaret"] } })
```

## Vista (north end of the street)
```ts
// vista: open — NO vista house; the north end stays open to the far field (sawah)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-11.5` m; the other side is `sawah`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
