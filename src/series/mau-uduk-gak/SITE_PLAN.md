# SITE PLAN — mau-uduk-gak

**Kampung berlapangan — Lapangan terbuka (voli/bola) di satu sisi jadi pusat kegiatan warga; rumah menghadap lapangan.**

- Typology: `kampung_lapangan_voli`
- Street: bend, 54 m, alley 4.7 m, edges **houses | lapangan**, hero lot on the **left** (a houses side) at z = **-11 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **-8 m**, z = **-32 m** (off-centre — never x=0)
- Light pair: warm **"lampu sorot lapangan"** / cool **"cahaya bulan di lapangan"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `menara_air`, `tower_bts`, `kelapa`
- House DNA (dominant): roof `perisai`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0.3–1.8 m (67% of houses), side gaps 0.5–2.4 m
- Avoided (recent episodes): typologies [kampung_betawi_pinggir_kota, kampung_pasar_tradisional], layouts [bend, straight], hero z [-4, -14.5], staging zones [mid]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_bangku_penonton_papan`
- `sig_umbul_umbul_lomba`
- `sig_tiang_voli_net_lapangan`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_mau_uduk_gak",
  assets,
  archetype: "ks_kampung_lapangan_voli_95164",
  seed: 895164,
  lengthM: 54,
  alleyWidthM: 4.7,
  layout: "bend",
  bendDir: "left",
  edgeLeft: "houses",
  edgeRight: "lapangan",
  reserveHeroLot: { side: "left", z: -11, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung lapangan voli", farField: { theme: "kampung", landmarks: ["menara_air", "tower_bts", "kelapa"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(-8, 0, -32); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-11` m; the other side is `lapangan`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
