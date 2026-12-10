# SITE PLAN — rombongan-gelap-subuh-v2

**Kampung tepi kali — Gang di sepanjang kali kecil; satu sisi rumah, sisi lain tanggul + jembatan papan, belakang rumah warga menghadap air.**

- Typology: `kampung_tepi_kali`
- Street: variable_width, 46 m, alley 4.1 m, edges **houses | kali**, hero lot on the **left** (a houses side) at z = **-3.5 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-28 m** (off-centre — never x=0)
- Light pair: warm **"lampu minyak di saung"** / cool **"kabut pagi di atas kali"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `sungai`, landmarks `bambu`, `jembatan`, `pohon_rimbun`
- House DNA (dominant): roof `pelana_seng`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0.3–2.3 m (47% of houses), side gaps 0.1–1.9 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight, bend, dead_end], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_keramba_ikan_kecil`
- `sig_tali_jemuran_menyebrang`
- `sig_pompa_air_tangan`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_rombongan_gelap_subuh_v2",
  assets,
  archetype: "ks_kampung_tepi_kali_33263",
  seed: 833263,
  lengthM: 46,
  alleyWidthM: 4.1,
  layout: "variable_width",
  edgeLeft: "houses",
  edgeRight: "kali",
  reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung tepi kali", farField: { theme: "sungai", landmarks: ["bambu", "jembatan", "pohon_rimbun"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -28); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-3.5` m; the other side is `kali`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
