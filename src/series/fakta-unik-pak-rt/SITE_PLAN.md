# SITE PLAN — fakta-unik-pak-rt

**Perumahan klaster lama — Deretan rumah tipe seragam era 80-90an dengan carport dan pagar besi; sedikit demi sedikit dimodifikasi warga.**

- Typology: `perumahan_klaster_tua`
- Street: t_junction, 44 m, alley 4.8 m, edges **houses | houses**, hero lot on the **right** (a houses side) at z = **-9 m** (rolled bucket — never -4)
- Staging zone: **south** — the main action is staged there
- Vista: house at x = **-6 m**, z = **-27 m** (off-centre — never x=0)
- Light pair: warm **"lampu jalan oranye"** / cool **"cahaya bulan di aspal"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `tower_bts`, `baliho`, `menara_air`
- House DNA (dominant): roof `pelana_genteng`, wall `plaster`, facade `balkon`
- Plot rhythm: setback 1.1–2.5 m (85% of houses), side gaps 0.6–1.6 m
- Avoided (recent episodes): typologies [gang_padat_kota, kampung_jawa_pekarangan], layouts [variable_width, plaza], hero z [-13.5, -15], staging zones [south, mid]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_papan_iuran_warga`
- `sig_portal_satpam_portal`
- `sig_pos_satpam_kecil`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_fakta_unik_pak_rt",
  assets,
  archetype: "perumahan_lama_80an",
  seed: 120742,
  lengthM: 44,
  alleyWidthM: 4.8,
  layout: "t_junction",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -9, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "perumahan klaster tua", farField: { theme: "kampung", landmarks: ["tower_bts", "baliho", "menara_air"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-6, 0, -27); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-9` m; the other side is `houses`.
- Stage the main action in the `south` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
