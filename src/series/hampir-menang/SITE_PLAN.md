# SITE PLAN — hampir-menang

**Kampung campuran pinggir kota — Rumah lama berdampingan dengan rumah modern dan kontrakan; selokan terbuka, lapak kecil, tiang listrik penuh kabel.**

- Typology: `kampung_betawi_pinggir_kota`
- Street: bend, 44 m, alley 3.5 m, edges **houses | houses**, hero lot on the **right** (a houses side)
- Far field: theme `kampung`, landmarks `kelapa`, `minaret`, `tower_bts`
- House DNA (dominant): roof `perisai`, wall `bata_ekspos`, facade `jendela_nako`
- Plot rhythm: setback 0.2–2.1 m (51% of houses), side gaps 0.5–2.1 m
- Avoided (recent episodes): typologies [], layouts [straight, plaza]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_selokan_terbuka_papan`
- `sig_tiang_listrik_kabel_penuh`
- `sig_warung_rokok_pinggir`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_hampir_menang",
  assets,
  archetype: "ks_kampung_betawi_pinggir_kota_27945",
  seed: 527945,
  lengthM: 44,
  alleyWidthM: 3.5,
  layout: "bend",
  bendDir: "left",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: /* staging z, e.g. -4 */ -4, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung betawi pinggir kota", farField: { theme: "kampung", landmarks: ["kelapa", "minaret", "tower_bts"] } })
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side; the other side is `houses`.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
