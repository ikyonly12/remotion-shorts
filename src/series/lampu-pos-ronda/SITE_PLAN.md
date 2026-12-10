# SITE PLAN — lampu-pos-ronda

**Kampung pinggir kebun & hutan — Rumah kayu/bambu dengan kebun pisang-singkong-bambu rapat di sisi jalan; ayam berkeliaran, kayu bakar bertumpuk.**

- Typology: `kampung_pinggir_hutan_kebun`
- Street: bend, 48 m, alley 4 m, edges **houses | kebun**, hero lot on the **left** (a houses side) at z = **2 m** (rolled bucket — never -4)
- Staging zone: **north** — the main action is staged there
- Vista: house at x = **6 m**, z = **-29 m** (off-centre — never x=0)
- Light pair: warm **"lampu minyak di saung"** / cool **"cahaya bulan di antara pohon"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `hutan_bukit`, landmarks `antena_tv`, `bambu`, `beringin`
- House DNA (dominant): roof `pelana_seng`, wall `papan_kayu`, facade `teras_terbuka`
- Plot rhythm: setback 0.6–2.6 m (82% of houses), side gaps 1.1–2.4 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_lampu_teplok_gantung`
- `sig_pagar_bambu_miring`
- `sig_saung_istirahat_kebun`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_lampu_pos_ronda",
  assets,
  archetype: "ks_kampung_pinggir_hutan_kebun_2663",
  seed: 402663,
  lengthM: 48,
  alleyWidthM: 4,
  layout: "bend",
  bendDir: "left",
  edgeLeft: "houses",
  edgeRight: "kebun",
  reserveHeroLot: { side: "left", z: 2, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung pinggir hutan kebun", farField: { theme: "hutan_bukit", landmarks: ["antena_tv", "bambu", "beringin"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(6, 0, -29); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `2` m; the other side is `kebun`.
- Stage the main action in the `north` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
