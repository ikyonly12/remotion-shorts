# SITE PLAN — saksi-kecil-yang-bicara

**Kampung Jawa berpekarangan — Rumah limasan/joglo kecil di pekarangan luas berpagar bambu, pohon buah, sumur, jarak antarrumah lega.**

- Typology: `kampung_jawa_pekarangan`
- Street: plaza, 58 m, alley 4.8 m, edges **houses | houses**, hero lot on the **left** (a houses side) at z = **2.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **-6 m**, z = **-34 m** (off-centre — never x=0)
- Light pair: warm **"obor di gapura"** / cool **"cahaya bulan di halaman"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `beringin`, `menara_air`, `minaret`
- House DNA (dominant): roof `pelana_genteng`, wall `papan_kayu`, facade `jendela_nako`
- Plot rhythm: setback 1.2–2.9 m (92% of houses), side gaps 1.6–4.1 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_sumur_timba_warga`
- `sig_gerbang_gapura_rt`
- `sig_tanaman_toga_pagar`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_saksi_kecil_yang_bicara",
  assets,
  archetype: "kampung_jawa_tradisional",
  seed: 576516,
  lengthM: 58,
  alleyWidthM: 4.8,
  layout: "plaza",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "left", z: 2.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung jawa pekarangan", farField: { theme: "kampung", landmarks: ["beringin", "menara_air", "minaret"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-6, 0, -34); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `2.5` m; the other side is `houses`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
