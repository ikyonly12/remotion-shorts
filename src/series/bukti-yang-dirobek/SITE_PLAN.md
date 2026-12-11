# SITE PLAN — bukti-yang-dirobek

**Kampung pinggir rel + Kampung pinggir kebun & hutan — Rumah menempel tanggul rel kereta; jalan sempit, pagar kawat, rumah ditambal dan bersusun seadanya.**

- Typology: `kampung_pinggir_rel` + `kampung_pinggir_hutan_kebun`
- Street: straight, 56 m, alley 2.8 m, edges **rel | houses**, hero lot on the **right** (a houses side) at z = **-3.5 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **8 m**, z = **-33 m** (off-centre — never x=0)
- Light pair: warm **"lampu warung kuning"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `pasar_kota`, landmarks `antena_tv`, `tower_bts`, `baliho`
- House DNA (dominant): roof `pelana_seng`, wall `papan_kayu`, facade `kopel`
- Plot rhythm: setback 0–0.9 m (29% of houses), side gaps 0–0.8 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight, bend, plaza, dead_end, t_junction], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_pos_jaga_penjaga`
- `sig_lapak_dagang_dekat_rel`
- `sig_saung_istirahat_kebun`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_bukti_yang_dirobek",
  assets,
  archetype: "ks_kampung_pinggir_rel_58058",
  seed: 258058,
  lengthM: 56,
  alleyWidthM: 2.8,
  layout: "straight",
  edgeLeft: "rel",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -3.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pinggir rel", farField: { theme: "pasar_kota", landmarks: ["antena_tv", "tower_bts", "baliho"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(8, 0, -33); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-3.5` m; the other side is `rel`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
