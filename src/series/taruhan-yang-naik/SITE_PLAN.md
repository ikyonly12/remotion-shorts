# SITE PLAN — taruhan-yang-naik

**Kampung campuran pinggir kota — Rumah lama berdampingan dengan rumah modern dan kontrakan; selokan terbuka, lapak kecil, tiang listrik penuh kabel.**

- Typology: `kampung_betawi_pinggir_kota`
- Street: variable_width, 50 m, alley 4.1 m, edges **houses | lapangan**, hero lot on the **left** (a houses side) at z = **2 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **6 m**, z = **-30 m** (off-centre — never x=0)
- Light pair: warm **"lampu minyak di teras"** / cool **"cahaya bulan di kali kecil"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `baliho`, `kelapa`, `tower_bts`
- House DNA (dominant): roof `pelana_genteng`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0–2.2 m (39% of houses), side gaps 0.6–2.4 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_selokan_terbuka_papan`
- `sig_tenda_hajatan_terpasang`
- `sig_spanduk_acara_warga`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_taruhan_yang_naik",
  assets,
  archetype: "ks_kampung_betawi_pinggir_kota_60426",
  seed: 560426,
  lengthM: 50,
  alleyWidthM: 4.1,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "lapangan",
  reserveHeroLot: { side: "left", z: 2, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung betawi pinggir kota", farField: { theme: "kampung", landmarks: ["baliho", "kelapa", "tower_bts"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(6, 0, -30); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `2` m; the other side is `lapangan`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
