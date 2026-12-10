# SITE PLAN — biji-kurma-yang-tumbuh

**Kampung Jawa berpekarangan — Rumah limasan/joglo kecil di pekarangan luas berpagar bambu, pohon buah, sumur, jarak antarrumah lega.**

- Typology: `kampung_jawa_pekarangan`
- Street: variable_width, 48 m, alley 4.3 m, edges **houses | kebun**, hero lot on the **left** (a houses side) at z = **-9.5 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **-6 m**, z = **-29 m** (off-centre — never x=0)
- Light pair: warm **"obor di gapura"** / cool **"cahaya bulan di halaman"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `kelapa`, `beringin`, `menara_air`
- House DNA (dominant): roof `limasan`, wall `papan_kayu`, facade `teras_terbuka`
- Plot rhythm: setback 1–3.3 m (94% of houses), side gaps 1.3–2.4 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_bale_bambu_depan`
- `sig_tanaman_toga_pagar`
- `sig_sumur_timba_warga`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_biji_kurma_yang_tumbuh",
  assets,
  archetype: "kampung_jawa_tradisional",
  seed: 190292,
  lengthM: 48,
  alleyWidthM: 4.3,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "kebun",
  reserveHeroLot: { side: "left", z: -9.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung jawa pekarangan", farField: { theme: "kampung", landmarks: ["kelapa", "beringin", "menara_air"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-6, 0, -29); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-9.5` m; the other side is `kebun`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
