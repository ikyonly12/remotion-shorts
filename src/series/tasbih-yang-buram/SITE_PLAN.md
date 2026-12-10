# SITE PLAN — tasbih-yang-buram

**Desa lereng berundak — Rumah berundak mengikuti lereng, tangga batu dan tembok penahan; pemandangan lembah di kejauhan.**

- Typology: `desa_lereng_terasering`
- Street: bend, 54 m, alley 4.3 m, edges **houses | houses**, hero lot on the **left** (a houses side) at z = **-17.5 m** (rolled bucket — never -4)
- Staging zone: **bend** — the main action is staged there
- Vista: house at x = **6 m**, z = **-32 m** (off-centre — never x=0)
- Light pair: warm **"obor bambu di pematang"** / cool **"cahaya bulan di terasering"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `hutan_bukit`, landmarks `antena_tv`, `pohon_rimbun`, `bambu`
- House DNA (dominant): roof `pelana_seng`, wall `batu_kali`, facade `jendela_nako`
- Plot rhythm: setback 0.1–1.4 m (37% of houses), side gaps 0.9–2.8 m
- Avoided (recent episodes): typologies [kampung_pesantren_masjid], layouts [straight], hero z [-9], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_tangga_batu_antar_rumah`
- `sig_pagar_batu_tumpuk`
- `sig_tungku_kayu_bakar`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_tasbih_yang_buram",
  assets,
  archetype: "desa_lereng_gunung",
  seed: 283418,
  lengthM: 54,
  alleyWidthM: 4.3,
  layout: "bend",
  bendDir: "right",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "left", z: -17.5, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "desa lereng terasering", farField: { theme: "hutan_bukit", landmarks: ["antena_tv", "pohon_rimbun", "bambu"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(6, 0, -32); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `left` side at z = `-17.5` m; the other side is `houses`.
- Stage the main action in the `bend` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
