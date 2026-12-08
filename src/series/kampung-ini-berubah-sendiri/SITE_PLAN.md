# SITE PLAN — kampung-ini-berubah-sendiri

**Kampung dekat pondok & masjid + Kampung tepi sawah — Tembok pondok panjang bergerbang di satu sisi, rumah warga di sisi lain; menara masjid mendominasi langit.**

- Typology: `kampung_pesantren_masjid` + `kampung_sawah_pematang`
- Street: straight, 50 m, alley 4.4 m, edges **tembok | houses**, hero lot on the **right** (a houses side) at z = **-16 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **8 m**, z = **-30 m** (off-centre — never x=0)
- Light pair: warm **"lampu minyak di serambi masjid"** / cool **"cahaya bulan di kubah"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `pohon_rimbun`, `minaret`, `kelapa`
- House DNA (dominant): roof `limasan`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0.2–2.4 m (82% of houses), side gaps 1–2.4 m
- Avoided (recent episodes): typologies [gang_padat_kota, kampung_jawa_pekarangan], layouts [variable_width, plaza], hero z [-13.5, -15], staging zones [south, mid]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_tempat_wudu_luar`
- `sig_gerbang_pondok_lengkung`
- `sig_jemur_gabah_halaman`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_kampung_ini_berubah_sendiri",
  assets,
  archetype: "ks_kampung_pesantren_masjid_66353",
  seed: 366353,
  lengthM: 50,
  alleyWidthM: 4.4,
  layout: "straight",
  edgeLeft: "tembok",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -16, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pesantren masjid", farField: { theme: "kampung", landmarks: ["pohon_rimbun", "minaret", "kelapa"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(8, 0, -30); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-16` m; the other side is `tembok`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
