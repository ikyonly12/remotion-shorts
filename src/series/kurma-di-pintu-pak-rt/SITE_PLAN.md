# SITE PLAN — kurma-di-pintu-pak-rt

**Kampung pinggir kebun & hutan + Kampung pasar tradisional — Rumah kayu/bambu dengan kebun pisang-singkong-bambu rapat di sisi jalan; ayam berkeliaran, kayu bakar bertumpuk.**

- Typology: `kampung_pinggir_hutan_kebun` + `kampung_pasar_tradisional`
- Street: straight, 52 m, alley 3.7 m, edges **kebun | houses**, hero lot on the **right** (a houses side) at z = **-17 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-31 m** (off-centre — never x=0)
- Light pair: warm **"lampu minyak di saung"** / cool **"cahaya bulan di antara pohon"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `hutan_bukit`, landmarks `beringin`, `pohon_rimbun`, `tower_bts`
- House DNA (dominant): roof `miring_tunggal`, wall `plaster`, facade `kios`
- Plot rhythm: setback 0.5–2.9 m (82% of houses), side gaps 0.9–2.4 m
- Avoided (recent episodes): typologies [gang_padat_kota, kampung_jawa_pekarangan], layouts [variable_width, plaza, bend, dead_end], hero z [-13.5, -15], staging zones [south, mid]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_lampu_teplok_gantung`
- `sig_saung_istirahat_kebun`
- `sig_gerobak_dorong_parkir`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_kurma_di_pintu_pak_rt",
  assets,
  archetype: "ks_kampung_pinggir_hutan_kebun_60497",
  seed: 660497,
  lengthM: 52,
  alleyWidthM: 3.7,
  layout: "straight",
  edgeLeft: "kebun",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -17, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pinggir hutan kebun", farField: { theme: "hutan_bukit", landmarks: ["beringin", "pohon_rimbun", "tower_bts"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -31); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-17` m; the other side is `kebun`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
