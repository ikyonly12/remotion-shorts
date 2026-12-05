# SITE PLAN — hihu-standar-alarm-palsu

**Kampung tepi sawah + Kampung pinggir kebun & hutan — Jalan desa dengan rumah di satu sisi dan petak sawah terbuka di sisi lain; pekarangan luas, lumbung dan gubuk jaga.**

- Typology: `kampung_sawah_pematang` + `kampung_pinggir_hutan_kebun`
- Street: variable_width, 52 m, alley 4.4 m, edges **sawah | houses**, hero lot on the **right** (a houses side)
- Far field: theme `sawah`, landmarks `bambu`, `beringin`, `pohon_rimbun`
- House DNA (dominant): roof `limasan`, wall `papan_kayu`, facade `jendela_nako`
- Plot rhythm: setback 0.6–3.1 m (89% of houses), side gaps 0.7–2.4 m
- Avoided (recent episodes): typologies [], layouts [straight, plaza]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_saluran_irigasi_kecil`
- `sig_orang_orangan_sawah`
- `sig_tumpukan_kayu_bakar_tinggi`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_hihu_standar_alarm_palsu",
  assets,
  archetype: "ks_kampung_sawah_pematang_62402",
  seed: 262402,
  lengthM: 52,
  alleyWidthM: 4.4,
  layout: "variable_width",
  edgeLeft: "sawah",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: /* staging z, e.g. -4 */ -4, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung sawah pematang", farField: { theme: "sawah", landmarks: ["bambu", "beringin", "pohon_rimbun"] } })
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side; the other side is `sawah`.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
