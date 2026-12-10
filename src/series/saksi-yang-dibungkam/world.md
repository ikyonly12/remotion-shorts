# World — Episode 4 season C "Saksi yang Dibungkam"

**Set:** gang depan rumah saksi, pagi (SET BARU — SitePlan roll seed 717830,
typology `gang_padat_kota`, layout `variable_width`, 52 m, alley 2,7 m).
**1 set, 6 zona, 28 shot, 19 beat, 2160f = 72,00 dtk, mean shot 2,57 dtk.**

## Zona (6)

| Zona | Isi | Shot |
|---|---|---|
| Z1 Pintu rumah saksi | Pintu kayu + ambang + sandal Mint + jemuran (halaman) | S1–S9, S11 |
| Z2 Jendela rumah saksi | Jendela + gorden + wajah anak mengintip (S10) | S10–S11 |
| Z3 Gang tengah | Adi/Bu Ratna/anak lain/warga, cermin cembung | S12–S19, S21–S23, S26–S28 |
| Z4 Selokan timur | Selokan + kerupuk mengambang + tuangan S24 | S24–S25 |
| Z5 Warung pojok | Warung + lampu neon (warm light pair) | S12 (latar) |
| Z6 Gang ujung / vista | Vista house x=-6, z=-31 + horizon pasar_kota | S28 freeze |

## Posisi terukur (world.ts, bukan story mentah)

- Rumah saksi = rumah generated b3: x -8,35..-3,78, z -14,69..-9,65,
  muka timur x=-3,94, plinth y 0..0,30. Pintu di muka x=-3,94, z=-12,17
  (door keepout b3); ibu/anak saksi di ambang x=-3,5.
- Jendela di muka x=-3,78, z=-10,6 (frame depan), gorden di dalam.
- Selokan x 2,56..2,96, z -12,5..-3,5 (tepi timur 2,96 bersih 0,03 m
  dari muka b6 x=2,99). `withDrainGutter` = false.
- Warung [2,2, 0, -5,5]; cermin [-1,7, 0, -8,67]; kabel y 3,05–3,45,
  z=-11,5 / -6,5; sandal Mint [-2,85, 0, -11,2].
- Vista house [-6, 0, -31]; horizon `urban_district`, farField
  `pasar_kota` (ruko, tower_bts, baliho).

## Koreksi story.ts yang HARUS diterapkan koordinator/story-writer

(world.ts sudah memakai posisi terukur; story.ts masih berisi nilai lama —
sampai dikoreksi, gate kamera/DoF bisa flag offset 0,45–0,7 m)

1. `PINTU_SAKSI_POS` [-4,2,0,-12,0] → [-3,94,0,-12,17]
2. `RUMAH_SAKSI_POS` [-4,2,0,-12,0] → [-3,94,0,-12,17]
3. `JENDELA_SAKSI_POS` [-4,2,1,5,-10,6] → [-3,9,1,5,-10,6]
4. `IBU_POS` [-4,0,0,-12,0] → [-3,5,0,-12,0]
5. `ANAK_SAKSI_POS` [-4,0,0,-11,6] → [-3,5,0,-11,6]
6. S5 `sideOffset` -0,8 → -0,3 (kamera keluar dari dinding utara b3)
7. S7 `sideOffset` -0,8 → +0,8 (kamera x -2,7)
8. S2/S8 `look` [-4,2,1,3,-12,0] → [-3,94,1,3,-12,17];
   S10 `look` [-4,2,1,5,-10,6] → [-3,9,1,5,-10,6]

## Gates (hasil nyata, 2026-12-11 ~02:55 WIB)

- **tsc --noEmit:** file episode ini BERSIH (0 error). Repo-wide masih ada
  error di episode lain (taruhan-yang-naik, lampu-pos-ronda — bukan milikku).
- **qa_site_plan:** PASS.
- **qa_blueprint:** PASS (28 shot).
- **qa_shake_zero:** PASS (KICKS=0).
- **qa_light_above_only:** PASS (2 declarations, 0 FAIL).
- **qa_camera:** 0 failures, 11 warnings (MCU rapat S18/S19/S26/S27
  dist 1,85–2,2 m — story-side; G11 skipped: butuh breakdown.ts).
- **qa_floor_plan:** FAIL 1 — [NO_CROSS_AXIS]: semua 140 sample kamera
  menghadap utara; butuh ≥1 shot menghadap selatan/timur-barat.
  Story-side (kamera di story.ts): saran — S28 freeze difilm dari utara
  menghadap selatan ke Adi, atau S19 dari utara. Bukan scope world.
- **qa_occlusion:** FAIL 40 — SEMUA di S2/S5/S7/S8/S10 (kamera/posisi
  story di dalam dinding b3). Hilang begitu 8 koreksi story.ts di bawah
  diterapkan (posisi + look + sideOffset).
- **qa_sightline:** FAIL 52 — sama, S2/S7/S8/S10, blocker `gh_..._b3`.

## Catatan

- `voice/words.json` saat ini DRAF estimasi Fase 1 (152 kata, even-split
  dari script.md) — WAJIB diganti voice engineer dengan take-1 riil,
  lalu retime + lip-sync diverifikasi ulang.
- `experience/verified_props.json` TIDAK ditambah entri sandal: prosedur
  butuh builder `src/core/` + stills checklist hijau + lesson — belum ada.
- Registrasi di `src/Root.tsx` + audio mix = Fase 2 / integrator
  (bukan bagian lock world ini).
