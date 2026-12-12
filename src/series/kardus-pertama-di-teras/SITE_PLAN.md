# SITE PLAN — kardus-pertama-di-teras

**Kampung tepi sawah — Jalan desa dengan rumah di satu sisi dan petak sawah terbuka di sisi lain; pekarangan luas, lumbung dan gubuk jaga.**

- Typology: `kampung_sawah_pematang`
- Street: variable_width, 58 m, alley 3.7 m, edges **sawah | houses**, hero lot on the **right** (a houses side) at z = **-4.5 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **6 m**, z = **-34 m** (off-centre — never x=0)
- Light pair: warm **"lampu petromak di gubuk"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `sawah`, landmarks `lumbung`, `teras_sawah`, `pohon_rimbun`
- House DNA (dominant): roof `limasan`, wall `gedek`, facade `teras_terbuka`
- Plot rhythm: setback 0.8–2.8 m (71% of houses), side gaps 0.8–2.4 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_jemur_gabah_halaman`
- `sig_orang_orangan_sawah`
- `sig_gubuk_jaga_sawah`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_kardus_pertama_di_teras",
  assets,
  archetype: "ks_kampung_sawah_pematang_67361",
  seed: 167361,
  lengthM: 58,
  alleyWidthM: 3.7,
  layout: "variable_width",
  edgeLeft: "sawah",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -4.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung sawah pematang", farField: { theme: "sawah", landmarks: ["lumbung", "teras_sawah", "pohon_rimbun"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(6, 0, -34); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-4.5` m; the other side is `sawah`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
