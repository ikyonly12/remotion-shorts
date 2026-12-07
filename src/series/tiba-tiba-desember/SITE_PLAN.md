# SITE PLAN — tiba-tiba-desember

**Kampung Jawa berpekarangan — Rumah limasan/joglo kecil di pekarangan luas berpagar bambu, pohon buah, sumur, jarak antarrumah lega.**

- Typology: `kampung_jawa_pekarangan`
- Street: plaza, 46 m, alley 4.2 m, edges **houses | houses**, hero lot on the **right** (a houses side) at z = **-15 m** (rolled bucket — never -4)
- Staging zone: **mid** — the main action is staged there
- Vista: house at x = **8 m**, z = **-28 m** (off-centre — never x=0)
- Light pair: warm **"lampu minyak di pendapa"** / cool **"kabut pagi biru"** — build both as visible objects named `light_warm_*` / `light_cool_*`
- Far field: theme `kampung`, landmarks `menara_air`, `beringin`, `kelapa`
- House DNA (dominant): roof `limasan`, wall `plaster`, facade `teras_terbuka`
- Plot rhythm: setback 0.8–3.4 m (100% of houses), side gaps 1.6–4 m
- Avoided (recent episodes): typologies [gang_padat_kota], layouts [variable_width], hero z [-13.5], staging zones [south]

## Signatures — "only here" features (build each; name the object `sig_<id>`)
- `sig_bale_bambu_depan`
- `sig_tanaman_toga_pagar`
- `sig_pos_ronda_bambu`

## Paste into world.ts (geometry literals are replayed by the gates — keep them verbatim)
```ts
import { SITE_PLAN } from "./site";
const street = createVillageStreet({
  key: "street_tiba_tiba_desember",
  assets,
  archetype: "kampung_jawa_tradisional",
  seed: 875162,
  lengthM: 46,
  alleyWidthM: 4.2,
  layout: "plaza",
  edgeLeft: "houses",
  edgeRight: "houses",
  reserveHeroLot: { side: "right", z: -15, width: 6.2 },
  site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
});
horizon: createHorizonEnvironment({ ..., setting: "kampung jawa pekarangan", farField: { theme: "kampung", landmarks: ["menara_air", "beringin", "kelapa"] } })
```

## Vista (north end of the street)
```ts
vistaHouse.position.set(8, 0, -28); // vista house closing the north end (off-centre by design — never x=0)
```

## Rules
- Do NOT edit site.ts by hand (`qa_site_plan.mjs` re-rolls it from `input` and fails on drift). Different place? re-run plan_site with another `--typology`/`--tag`.
- The hero lot (warung / key house) goes on the `right` side at z = `-15` m; the other side is `houses`.
- Stage the main action in the `mid` zone; build the light pair as visible `light_warm_*` / `light_cool_*` objects.
- Build the 3 signatures as real, visible set pieces and put them in shots (a signature nobody sees is not a signature).
- A story with a 2nd location is a 2nd `plan_site` roll (another typology, another seed) — never reuse the street for two places.
