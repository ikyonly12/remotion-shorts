# SITE PLAN — bukti-di-depan-warga

**Kampung tepi kali — Gang di sepanjang kali kecil; satu sisi rumah, sisi lain tanggul + jembatan papan, belakang rumah warga menghadap air.**

- Typology: `kampung_tepi_kali`
- Street: variable_width, 54 m, alley 3.3 m, edges **kali | houses**, hero lot on the **right** (a houses side) at z = **-3.5 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **-6 m**, z = **-32 m** (off-centre — never x=0)
- Light pair: warm **"obor bambu di tepi kali"** / cool **"cahaya bulan di air kali"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `sungai`, landmarks `pohon_rimbun`, `jembatan`, `bambu`
- House DNA (dominant): roof `pelana_seng`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0–2.2 m (63% of houses), side gaps 0.1–1.9 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight, bend, plaza, dead_end, t_junction], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_tali_jemuran_menyebrang`
- `sig_keramba_ikan_kecil`
- `sig_pompa_air_tangan`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_bukti_di_depan_warga",
  assets,
  archetype: "ks_kampung_tepi_kali_28590",
  seed: 628590,
  lengthM: 54,
  alleyWidthM: 3.3,
  layout: "variable_width",
  edgeLeft: "kali",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -3.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung tepi kali", farField: { theme: "sungai", landmarks: ["pohon_rimbun", "jembatan", "bambu"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-6, 0, -32); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-3.5` m; the other side is `kali`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
