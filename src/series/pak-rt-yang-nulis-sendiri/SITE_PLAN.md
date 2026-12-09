# SITE PLAN — pak-rt-yang-nulis-sendiri

**Kampung dekat pondok & masjid + Kampung pinggir rel — Tembok pondok panjang bergerbang di satu sisi, rumah warga di sisi lain; menara masjid mendominasi langit.**

- Typology: `kampung_pesantren_masjid` + `kampung_pinggir_rel`
- Street: straight, 58 m, alley 4.6 m, edges **rel | houses**, hero lot on the **right** (a houses side) at z = **2.5 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **6 m**, z = **-34 m** (off-centre — never x=0)
- Light pair: warm **"lampu gantung mushola"** / cool **"kabut pagi biru"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `baliho`, `minaret`, `cerobong`
- House DNA (dominant): roof `pelana_genteng`, wall `plaster`, facade `jendela_nako`
- Plot rhythm: setback 0.3–2.3 m (74% of houses), side gaps 1.1–2.4 m
- Avoided (recent episodes): typologies [gang_padat_kota, kampung_jawa_pekarangan], layouts [variable_width, plaza], hero z [-13.5, -15], staging zones [south, mid]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_jemuran_sarung_panjang`
- `sig_rak_sandal_santri`
- `sig_pos_jaga_penjaga`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_pak_rt_yang_nulis_sendiri",
  assets,
  archetype: "ks_kampung_pesantren_masjid_25766",
  seed: 725766,
  lengthM: 58,
  alleyWidthM: 4.6,
  layout: "straight",
  edgeLeft: "rel",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: 2.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pesantren masjid", farField: { theme: "kampung", landmarks: ["baliho", "minaret", "cerobong"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(6, 0, -34); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `2.5` m; the other side is `rel`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
