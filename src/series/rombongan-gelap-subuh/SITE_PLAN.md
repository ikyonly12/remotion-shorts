# SITE PLAN — rombongan-gelap-subuh

**Kampung dekat pondok & masjid + Kampung tepi kali — Tembok pondok panjang bergerbang di satu sisi, rumah warga di sisi lain; menara masjid mendominasi langit.**

- Typology: `kampung_pesantren_masjid` + `kampung_tepi_kali`
- Street: straight, 46 m, alley 3.8 m, edges **houses | tembok**, hero lot on the **left** (a houses side) at z = **-9 m** (rolled bucket — never -4)
- Staging zone: **south** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-28 m** (off-centre — never x=0)
- Light pair: warm **"lampu gantung mushola"** / cool **"kabut pagi biru"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `minaret`, `pohon_rimbun`, `menara_air`
- House DNA (dominant): roof `pelana_genteng`, wall `plaster`, facade `kios`
- Plot rhythm: setback 0.3–2.5 m (70% of houses), side gaps 0.6–2.4 m
- Avoided (recent episodes): typologies [kampung_jawa_pekarangan, kampung_pinggir_hutan_kebun], layouts [plaza, straight, bend, dead_end], hero z [-15, -17], staging zones [mid, north]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_jemuran_sarung_panjang`
- `sig_rak_sandal_santri`
- `sig_tangga_cuci_kali`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_rombongan_gelap_subuh",
  assets,
  archetype: "ks_kampung_pesantren_masjid_32293",
  seed: 432293,
  lengthM: 46,
  alleyWidthM: 3.8,
  layout: "straight",
  edgeLeft: "houses",
  edgeRight: "tembok",
  reserveHeroLot: { side: "left", z: -9, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pesantren masjid", farField: { theme: "kampung", landmarks: ["minaret", "pohon_rimbun", "menara_air"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -28); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-9` m; the other side is `tembok`.
- Stage the main action in the `south` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
