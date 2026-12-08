# SITE PLAN — pak-rt-cari-ritual-rajab

**Perumahan klaster lama — Deretan rumah tipe seragam era 80-90an dengan carport dan pagar besi; sedikit demi sedikit dimodifikasi warga.**

- Typology: `perumahan_klaster_tua`
- Street: straight, 48 m, alley 5.2 m, edges **houses | houses**, hero lot on the **right** (a houses side) at z = **-15.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-29 m** (off-centre — never x=0)
- Light pair: warm **"lampu teras kuning"** / cool **"langit senja ungu"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `menara_air`, `tower_bts`, `baliho`
- House DNA (dominant): roof `pelana_genteng`, wall `plaster`, facade `teras_tertutup`
- Plot rhythm: setback 1.3–2.8 m (100% of houses), side gaps 0.5–1.5 m
- Avoided (recent episodes): typologies [gang_padat_kota, kampung_jawa_pekarangan], layouts [variable_width, plaza], hero z [-13.5, -15], staging zones [south, mid]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_lapak_sayur_keliling`
- `sig_portal_satpam_portal`
- `sig_papan_iuran_warga`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_pak_rt_cari_ritual_rajab",
  assets,
  archetype: "perumahan_lama_80an",
  seed: 175414,
  lengthM: 48,
  alleyWidthM: 5.2,
  layout: "straight",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -15.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "perumahan klaster tua", farField: { theme: "kampung", landmarks: ["menara_air", "tower_bts", "baliho"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -29); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-15.5` m; the other side is `houses`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
