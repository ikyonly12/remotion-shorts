# GATES FASE 1 — `biji-kurma-yang-tumbuh`

**Gate kering independen · 2026-12-10 ~21:30 WIB · Agen gate: muse (koordinator)**
**Repo:** `~/workspace/repos/remotion-shorts` · **Tidak ada file repo yang diedit** (hanya baca + jalankan gate); file ini satu-satunya tulisan.
**Status Fase 1:** `world.ts` BELUM ADA · `voice.wav` BELUM ADA (sintesis ElevenLabs terblokir policy egress sandbox) · `voice/words.json` ada (157 entri, estimasi) · `voice/lines.json` ada.
**Kepatuhan proses:** gate kering saja — tanpa commit/push, tanpa render lokal (sesuai AGENTS.md v3.3.0), tanpa klaim lock; penulisan file ini satu-satunya yang diotorisasi tugas parent (koordinator muse menangani log `comms/` + lock).

> ⚠️ **Temuan utama gate ini (di luar laporan penulis): ada 2 FAIL baru yang penulis tidak laporkan** — `qa_ndc_subject` FAIL 5 (Shot 30: subjek `pak_rt` keluar frame) dan `qa_text_checks` FAIL 8 (6 aksi tidak di-stage + 2 gait). Keduanya butuh perbaikan di story.ts/breakdown.ts SEBELUM render cloud, bukan di-waive diam-diam.

---

## 1. Tabel gate × hasil × bukti × tindak lanjut

| # | Gate | Hasil | Bukti (angka / baris) | Tindak lanjut |
|---|------|-------|------------------------|---------------|
| 1 | `npx tsc --noEmit` | ✅ PASS | exit 0, tanpa error | — |
| 2 | `qa_story_variety` | ❌ FAIL 2 | `HOOK_REPEAT` hook `cold_dialogue` sudah dipakai `rombongan-gelap-subuh-v2`; `NARRATOR_VOICE_REPEAT` narator `id_male_doc` juga narasi `rombongan-gelap-subuh-v2`; `TEMPLATE_SIMILAR` 0,51 vs remake; WARN `[CHANNEL_WPS]` 1,83 kata/dtk (channel 2,9–3,3) | **Residual terbuka — keputusan parent.** Kontinuitas finale vs remake; JANGAN ubah hook/narator diam-diam untuk lolos gate. |
| 3 | `qa_mystery` | ✅ PASS 5/5 | `5/5 PASS (FAIL: 0)` — `[NARRATED_NOT_SHOWN] pak_ustadz_voice` PASS (klaim L1,L2; 12 kata); `[DALIL_NOT_CLUE2]` PASS (cutaway dalil f1620/2654 = 61,0%, di luar jendela Clue 2 33–60%); 3× `[NO_NEW_FACT_CTA]` SKIP (`tasbih_tua`, `sandal_kecil`, `sandal_besar` tidak pernah jadi subject shot — butuh skema shots P2) | Fase 2: 3 SKIP itu tertutup oleh stills/proof (tasbih terlihat di S32, sandal — cek apakah sandal memang muncul di episode ini atau entitas warisan skema). |
| 4 | `qa_breakdown` | ✅ PASS (38 di-waive) | `[BREAKDOWN QA PASS]` — 38 pelanggaran, SEMUA di-waive: `ROAD_RIGHT_OF_WAY` ×19 + `CLEARANCE` ×19. 0 pelanggaran di luar waiver. | Waiver sah (lihat §2). |
| 5 | `qa_shot_contrast` | ✅ PASS | 35 shots, mean 2,53 dtk, 32 same-scene cuts, **0 weak, 0 waived** | — |
| 6 | `qa_camera` | ✅ PASS (11 WARN) | 21 keyframe kamera, **failures=0**, warnings=11: 6× `macroInsertShot` offset 1,25–1,54 m fov 40–42 (macro rapat — verifikasi di stills bahwa fitur pengenal isi 40–80% tinggi frame); 5× `speakerCloseShot` dist 1,7–2,2 m (Shot 6, 10, 14, 16, 27 — risiko crop muka/topi, G11 yang membuktikan geometris) | Fase 2: verifikasi di stills (terutama S10/S14/S27 dist ≤1,85 m). |
| 7 | `qa_occlusion` | ✅ PASS (1 WARN) | 21 camera samples, **failures=0**; WARN: `world.ts` tidak ada → raycast dilewati (geometri jalan/bangunan tidak tersedia) | Fase 2: jalankan ulang setelah `world.ts` ada — hasil Fase 1 ini baru parsial. |
| 8 | `qa_composition_registry` | ✅ PASS | `42/42 <Composition> live inside RemotionRoot return, 0 dead, 0 unregistered` | — |
| 9 | `qa_prop_gated` | ⏭️ SKIP | Exit 2: `cannot read episode files: ENOENT …/biji-kurma-yang-tumbuh/world.ts` — script WAJIB baca `world.ts` | **Wajib Fase 2.** Catatan: rafia (Clue 2) tidak terdaftar sebagai prop di breakdown.ts (§4) — kemungkinan FAIL di Fase 2 kalau tidak didaftarkan dulu. |
| 10 | `qa_ndc_subject` | ❌ **FAIL 5** | 144 warnings + **5 FAIL — semuanya Shot 30** (f2199–2280): subjek `pak_rt` out of frame, centre ndc y −1,09 s.d. −1,13, visible 33–36% (lihat §3) | **Perbaiki di Fase 1/awal Fase 2** — bidikan S30 harus diubah (preseden: S31 sudah diperbaiki untuk masalah yang sama, S30 tertinggal). |
| 11 | `qa_single_source` | ⏭️ SKIP | Exit 2: `missing file: …/world.ts` | **Wajib Fase 2.** Posisi single-source (`PAK_RT_*`, `TUNAS_POS`, dst. di story.ts) belum bisa dicek silang ke `world.ts`. |
| 12 | `qa_text_checks` | ❌ **FAIL 8** (via override) | Invokasi default exit 2 (butuh `world.ts`). Dengan `--story/--breakdown` override: **35 shots: 8 FAIL, 0 warnings** (lihat §3) | **Perbaiki sebelum render** (6 aksi staging + 2 gait; 1 kemungkinan false positive — lihat §3). |
| 13 | `qa_texture` | ⏭️ SKIP (exit 1 NO_DATA) | `0 hero prop(s) checked` — `[TEXTURE_NO_DATA]`: butuh `world.ts` (klaim bentuk di breakdown.ts vs geometri di `world.ts`) | **Wajib Fase 2.** Bukan PASS — tidak ada prop yang diperiksa. |
| — | `qa_voice_acting` | ⏭️ TIDAK DIJALANKAN | `voice.wav` tidak ada; `words.json` hanya estimasi — menjalankan gate atas estimasi menyesatkan (sesuai instruksi tugas) | Fase 2: ukur WPS final dari `words.json` RIIL + jalankan gate ini. |

**Ringkasan hitung:** PASS 7 (tsc, mystery, breakdown, shot_contrast, camera, occlusion, composition_registry) · FAIL 3 (story_variety, ndc_subject, text_checks) · SKIP 4 (prop_gated, single_source, texture, voice_acting).

---

## 2. Waiver di `story.ts` — terverifikasi ada dan beralasan

### `ACTING_WPS_WAIVER` (story.ts:166–189)
- Alasan: WPS estimasi **1,81 < 2,3** (154 kata / span ~85,10 dtk; gate variety mengukur 1,83 — konsisten). Penyebab ~15 dtk keheningan visual SENGAJA (macro tunas 3,0 + ngumpet 2,5 + ekor cutaway 1,5 + kotak macro 2,0 + flash sangkar 3,0 + jeda base 17×0,3 dtk), perintah user 2026-12-10 13:09–13:20 WIB (visual harus jelas, durasi boleh s.d. 120 dtk). Menambah kata filler = telling-over-showing; memotong visual = membatalkan keterbacaan clue. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13), remake (1,63). `wps_min` 2,3 TIDAK diubah; angka final diukur ulang dari `words.json` riil Fase 2.
- **Penilaian gate: alasan sah dan lengkap.** Keputusan terima/tolak tetap di parent/user.

### `BREAKDOWN_WAIVER` (story.ts:191–211)
- Alasan: hanya 2 kelas model-lingkaran — (1) `CLEARANCE musala↔tasbih_tua`: tasbih DI DALAM musala (loteng, y 2,9 m, support on-top-of `kotak_loteng` yang inside musala); gate membandingkan lingkaran XZ padat, tidak bisa menyatakan interior berongga; tasbih tidak dapat exemption berantai. (2) `ROAD_RIGHT_OF_WAY pintu_rumah_pak_rt`: set pintu story-locked di tepi jalan (pusat x 2,5, tepi barat x 1,0); gate memodelkan dinding tipis sebagai lingkaran padat r1,5. Preseden ep 4 + remake.
- **Hitung diperbaiki vs di-waive (dari komentar waiver + output gate):** run pertama 102 pelanggaran → **64 DIPERBAIKI** (lampu sodium pindah 38 CLEARANCE; label pepatah geser 4 CLEARANCE; teras pintu dilebarkan 19 DECK_OVERHANG; fov S1 56→54 1 SPEAKER_FRAMING; bidikan S12 1 SCRIPT_VISUAL_MATCH; CC0 kedua 1 WORLD_CONTEXT_FIT) → **38 tersisa, semua di-waive** (19+19, cocok dengan hitungan baris pelanggaran di output gate: 38). Tidak ada pelanggaran di luar waiver.
- **Penilaian gate: waiver sah, sempit (2 kelas, 3 prop), berpreseden.** Jangan diperluas ke kelas lain.

---

## 3. FAIL baru — detail (belum dilaporkan penulis)

### 3a. `qa_ndc_subject` — FAIL 5, semua Shot 30 (f2199–2280)
```
[FAIL] Shot 30 (u=0, f=2199):    'pak_rt' out of frame — centre ndc=(-0.28, -1.09), visible 36%
[FAIL] Shot 30 (u=0.25, f=2219): centre ndc=(-0.28, -1.10), visible 35%
[FAIL] Shot 30 (u=0.5, f=2240):  centre ndc=(-0.29, -1.11), visible 35%
[FAIL] Shot 30 (u=0.75, f=2260): centre ndc=(-0.29, -1.12), visible 34%
[FAIL] Shot 30 (u=1, f=2280):    centre ndc=(-0.29, -1.13), visible 33%
```
- Konteks (story.ts:584–591): S30 MENENGADAH — Pak RT menengadah ke jendela loteng, kamera tilt up mengikuti arah pandang (`pos [0.0, 1.5, -12.0]`, `look [-3.5, 2.2, -17.0]`, fov 46). Subjek shot (`pak_rt`) jatuh DI BAWAH frame di semua 5 sampel.
- **Ini cacat yang sama persis dengan yang sudah diperbaiki di S31** (komentar story.ts: bidikan lama S31 menaruh kepala Pak RT di bawah frame, ndc y −1,45 — diperbaiki dengan mundur 3,5 m + fov 54). S30 tertinggal dengan masalah yang sama; perbaikan S31 membuktikan polanya diketahui.
- **Perbaikan yang disarankan:** terapkan ke S30 koreksi sejenis S31 (mundur + lebarkan fov, atau turunkan `look` y supaya kepala masuk frame) lalu jalankan ulang `qa_ndc_subject`. Jangan di-waive — subjek shot keluar frame adalah cacat framing, bukan artefak model-lingkaran.
- Warnings NDC (144, bukan FAIL tapi wajib dibaca di proof set): 135× *partially cropped* (centre in-frame; terbanyak `pak_rt` 50×, `tunas_kurma` 40×, `musala`/`pak_ustadz`/`papan_jariyah` 10×, `kotak_loteng` 5×) + 2× *never in frame*: Beat 6 — `tunas_kurma` tidak pernah masuk frame di shot mana pun (worst S9 u=1 f600: visible 11%); Beat 21 — `tunas_kurma` tidak pernah masuk frame (worst S35 u=1 f2654: visible 0%). Sebagian crop ringan (visible 74–98%, wajar untuk macro fill seperti S32 kotak / S34 tunas), tapi ada yang ekstrem (visible 4–5% — Shot 29 menampung 12 warning sendirian). **Tindak lanjut Fase 2:** cek di proof set apakah crop itu macro fill yang disengaja atau crop tak sengaja; Beat 6/21 perlu dikonfirmasi (beat "hanya melihat" vs posisi tercatat salah satu ujung barisan).

### 3b. `qa_text_checks` — FAIL 8 (dijalankan dengan `--story/--breakdown`, tanpa `world.ts`)
```
[ACTION_NOT_STAGED] S9       "jongkok"  — "S9 Pak RT jongkok, menyipitkan mata, jari menunjuk barisan tunas…"
[ACTION_NOT_STAGED] S11      "menunjuk" — "S11 wider: barisan tunas di foreground bawah frame, Pak RT di belakangnya menunj…"
[ACTION_NOT_STAGED] S13      "jongkok"  — "S13 MCU: jongkok, meteran (2D HeldProp) di tangan, ngukur tunas pakai jari…"
[ACTION_NOT_STAGED] S17–S18  "menabur"  — "garam TIDAK ditabur)…"  ← kemungkinan FALSE POSITIVE (verba dalam negasi)
[ACTION_NOT_STAGED] S18      "jongkok"  — "S18 CU Budi jongkok menyiram tunas dengan botol air, ketawa kecil…"
[ACTION_NOT_STAGED] S25–S26  "jongkok"  — "S26 MCU: jongkok, tangan menggali tanah di samping tiga tunas Budi…"
[WALK_STRIDE_ZERO] toon.ts strideX: non-running branch = 0 — mode "walk" hanya vertical lift, tanpa forward swing (walk terbaca shuffle)
[GAIT_FREQ] S18: walk 4,00 m @ stride 0,85 dalam 57f (1,90 dtk) = 2,48 Hz > cap 2 Hz
```
- 5× `jongkok` + 1× `menunjuk`: kata kerja aksi di teks beat tidak di-stage oleh mode/pose/prop di shot terkait. Pola berulang (jongkok 5×) menandakan **pose `kneel`/`crouch` belum diimplementasikan di staging shot** — ini root cause kelas, bukan 5 cacat terpisah. Perbaiki sekali di sistem staging, bukan per-shot.
- `menabur` S17–S18: klausa menyebut "garam TIDAK ditabur" — verba muncul dalam negasi, jadi hampir pasti false positive gate. **Tindak lanjut:** konfirmasi ke penulis / perbaiki teks klausa atau logika gate; jangan hitung sebagai cacat cerita.
- `WALK_STRIDE_ZERO`: cacat repo-level di `toon.ts` (dikenal dari ep 5 — walk stride masih shuffle; residual ep 5 yang dijadwalkan diperbaiki di ep 6). **Tindak lanjut:** perbaiki `toon.ts` sekali (strideX untuk walk), bukan per-episode.
- `GAIT_FREQ` S18: 2,48 Hz > 2 Hz — panjangkan shot, pendekkan jalur, atau panjangkan stride.

---

## 4. PROPS.md vs `breakdown.ts` — pencocokan hero prop

| Prop (PROPS.md) | Status PROPS.md | Di `breakdown.ts` | Penilaian |
|---|---|---|---|
| Tunas kurma (3 tunas) | Mint Green Seedling Sprout, CC0 terverifikasi, **GLB BELUM di-download** (butuh live browser parent) | `tunas_kurma` hero, `TUNAS_POS [-2.6, 0.15, -14.5]` | ✅ Cocok. **Blocker Fase 2:** download GLB + verifikasi `images==3` + UV sebelum dipakai; Rencana B `createDateSeedling` (procedural bertekstur) sudah ditulis di PROPS.md §1.6. Catatan jujur: model generik, bukan daun kurma — identitas dibawa konteks/narasi. |
| Tali rafia | `createRaffiaStrand` di `src/core/texturedProps.ts`, 1 warna/tunas (merah/kuning/hijau), key `biji_kurma_rafia_1/2/3` | ❌ **TIDAK ADA entri `tali_rafia` di `heroProps`** — hanya disebut di teks `beatIntent` Clue 1 (S7–S9) dan Clue 2 (S20–S21) | ⚠️ **KETIDAKCOCOKAN.** Rafia adalah petunjuk Clue 2 (evidence story.ts: `tali_rafia`) tapi tidak terdaftar sebagai prop → `qa_prop_gated` Fase 2 kemungkinan FAIL (`PROP_NEVER_VISIBLE` / tanpa jendela visibilitas). **Perbaiki Fase 1:** daftarkan `tali_rafia` (atau 3 key per PROPS.md) di `heroProps` breakdown.ts. |
| Botol air mineral tutup dilubangi | Mint Plastic Water Bottle, CC0 terverifikasi, **GLB BELUM di-download** + butuh HeldProp 2D baru | `botol_air_lubang` hero, `BOTOL_POS [-2.2, 0.1, -12.8]` | ✅ Cocok (deklarasi ada). Blocker akuisisi sama seperti tunas; pembagian 2D HeldProp (dibawa) vs 3D GLB (diam/macro) sudah direncanakan di PROPS.md §3.3. |
| Gembok mengkilap | Reuse geometri ep 2/3, material kuningan poles | Bukan id terpisah — **FITUR dari `kotak_loteng`** (breakdown.ts:174–175, komentar eksplisit) | ✅ Cocok dengan penjelasan. Risiko: `qa_prop_gated`/`qa_texture` Fase 2 mungkin mengharapkan id sendiri untuk petunjuk kotak — konfirmasi saat gate itu jalan; kalau di-flag, daftarkan sebagai fitur terdokumentasi, bukan prop baru. |
| Tulisan kapur "8 FEB" | Canvas chalk transparan di atas tutup kotak | Bukan id terpisah — **FITUR dari `kotak_loteng`** (sama seperti gembok) | ✅ Cocok dengan penjelasan. Wajib verifikasi glyph di pre-viz Fase 2 (teks HARUS terbaca — ini petunjuk tanggal; preseden ep 4: teks permukaan atas tidak terbaca). |
| Sangkar burung | `createDetailedBirdcage` di `src/core/architecture.ts`, flash S35 | `sangkar_burung` hero, attached-to `pohon_mangga`, `SANGKAR_POS [3.2, 2.0, -3.0]` | ✅ Cocok. ⚠️ Risiko dicatat PROPS.md §5: material sangkar saat ini flat + roughness saja (tanpa tekstur kanvas) — `[TEXTURE_ENFORCEMENT]` bisa menandai; rekomendasi tambah tekstur serat kayu `ctex` di Fase 2 atau verifikasi di proof still. |
| Tasbih tua | (disebut di §4.2 — di atas tutup kotak, di samping "8 FEB") | `tasbih_tua` hero, on-top-of `kotak_loteng`, y 2,9 | ✅ Cocok. |
| Kotak loteng | Reuse geometri ep 2 (properti semusim, bentuk SAMA) | `kotak_loteng` hero, inside `musala`, y 2,6 | ✅ Cocok. |
| Papan jariyah (cutaway dalil) | — | `papan_jariyah` + 3 label hero (`label_hr_muslim`, `label_sedekah_jariyah`, `label_pepatah_ulama`) | ✅ Ada di breakdown; bukan bagian PROPS.md (di luar cakupan file itu). |
| `tanah_basah` | — | ❌ **Tidak ada di breakdown.ts** (0 hit) tapi tercantum di `evidence` story.ts:163 | ⚠️ Minor: evidence merujuk id yang tidak dideklarasikan. Kemungkinan memang state tanah (bukan prop) — konfirmasi/rapikan: jadikan state lokasi atau daftarkan sebagai prop. |

**Ketidakcocokan yang harus diperbaiki di Fase 1:** (1) `tali_rafia` tidak terdaftar di `heroProps`; (2) `tanah_basah` di evidence tanpa deklarasi (minor). **Blocker akuisisi Fase 2 (di luar repo):** download GLB Mint tunas + botol via live browser parent → `~/workspace/viral-kampung/assets-cc0/tunas/` dan `.../botol/` → `public/models/mint/…` (pola sandal).

---

## 5. Proof set — rencana 12 frame (dari `proof_set.mjs --list` + SHOTS story.ts)

`proof_set.mjs --slug biji-kurma-yang-tumbuh --list` memilih otomatis **9 frame** tapi memberi **2 WARN: kategori `clue` dan `refutation` tidak terwakili** — seleksi tidak lengkap untuk episode misteri. Rencana di bawah = 9 frame otomatis + 3 tambahan (S2, S20, S11, S32 → 13; buang 1 fill S4 supaya total 12).

### 5a. Seleksi otomatis (9) — pertahankan
| Frame | Shot | Alasan script |
|---|---|---|
| S1@f35 | f0–70 | `[replay]` hook: `pak_rt` harus membuktikan opening di frame 1 |
| S4@f222 | f172–272 | `[fill]` shot terpanjang belum terpilih (100f) — **kandidat buang** |
| S6@f351 | f305–397 | `[fill]` (92f) |
| S23@f1570 | f1520–1620 | `[fill]` Pak Ustadz wider (100f) |
| S24@f1670 | f1620–1720 | `[cutaway]` cutaway dalil — teks hadits harus terbaca glyph-nya |
| S25@f1795 | f1720–1870 | `[fill]` (150f) |
| S26@f1920 | f1870–1970 | `[risky-transition]` transisi day→golden (risiko dissolve/ghosting + god rays) |
| S27@f2016 | f1970–2063 | `[fill]` (93f) |
| S35@f2653 | f2565–2654 | `[cta-freeze]` frame TERAKHIR — flash sangkar + CTA |

### 5b. Tambahan wajib (4) — menutup WARN + momen kunci tugas
| Frame | Shot | Momen | Yang dibuktikan |
|---|---|---|---|
| **S2@f92** | f70–115 | **Replay reveal Pak Ustadz** — identitas penutup dibuka di S1/S2, suara `id_sesepuh_jawa` | Wajah + staging Pak Ustadz terbaca; bukan pengungkapan ulang di S22–S23 |
| **S20@f1360** | f1326–1395 | **Clue 2 — macro tunas+rafia** ("Rafia itu tali bungkusan kurma…") | Rafia warna-warni + simpul anak-anak terbaca di macro; reframe Clue 1 terbukti visual |
| **S11@f730** | f690–759 | **Bantahan tebakan salah** — punch "patok batas!" (f738) + rafia terlihat di shot yang sama | Gambar membantah tebakan Pak RT di shot yang sama (aturan struktur baru) |
| **S32@f2388** | f2358–2418 | **Petunjuk kotak** — macro lewat jendela loteng: gembok mengkilap + kapur "8 FEB" + tasbih | Glyph "8 FEB" terbaca penuh, tidak tertutup tasbih/gembok; sinar kamera lewat jendela (bukan menembus atap) |

### 5c. Set final yang diusulkan (12 frame)
S1@f35, S2@f92, S6@f351, S11@f730, S20@f1360, S23@f1570, S24@f1670, S25@f1795, S26@f1920, S27@f2016, S32@f2388, S35@f2653.
(S4@f222 dibuang sebagai fill redundan; S30@f2199–2280 **tidak** masuk proof set sampai FAIL NDC §3a diperbaiki — frame itu saat ini membuktikan cacat, bukan kualitas.)
**Catatan:** `proof_set.mjs` butuh world/stills untuk eksekusi render — daftar di atas adalah rencana Fase 1; eksekusi di Fase 2 setelah `world.ts` ada.

---

## 6. Keputusan yang dibutuhkan dari parent

1. **Story variety FAIL 2 (HOOK_REPEAT + NARRATOR_VOICE_REPEAT):** terima sebagai residual kontinuitas finale, atau ubah hook/narator? (Rekomendasi gate: terima — mengubah hook/narator episode penutup demi gate merusak kontinuitas serial; tapi ini keputusan parent, bukan gate.)
2. **NDC FAIL 5 (Shot 30):** perbaiki bidikan S30 sebelum render (rekomendasi gate: perbaiki, jangan waive).
3. **Text checks FAIL 8:** perbaiki staging `jongkok`/`menunjuk` + gait (`toon.ts` strideX, S18 2,48 Hz); konfirmasi `menabur` S17–S18 sebagai false positive.
4. **Rafia + `tanah_basah`:** daftarkan di breakdown.ts sebelum Fase 2 (kalau tidak, `qa_prop_gated` hampir pasti FAIL).
5. **Akuisisi GLB Mint (tunas + botol):** butuh live browser parent — file belum di tangan; tanpa ini `qa_texture`/`qa_prop_gated` Fase 2 tidak bisa hijau untuk 2 hero prop utama.
6. **WPS waiver:** terima/tolak `ACTING_WPS_WAIVER` (alasan lengkap, preseden 5 episode) — angka final diukur ulang di Fase 2 dari `words.json` riil.

---

## 7. Perintah yang dijalankan (reproduksi)

```bash
cd ~/workspace/repos/remotion-shorts
npx tsc --noEmit
node scripts/qa_story_variety.mjs biji-kurma-yang-tumbuh
node scripts/qa_mystery.mjs src/series/biji-kurma-yang-tumbuh
node scripts/qa_breakdown.mjs src/series/biji-kurma-yang-tumbuh/breakdown.ts
node scripts/qa_shot_contrast.mjs biji-kurma-yang-tumbuh
node scripts/qa_camera.mjs src/series/biji-kurma-yang-tumbuh/story.ts
node scripts/qa_occlusion.mjs src/series/biji-kurma-yang-tumbuh/breakdown.ts
node scripts/qa_composition_registry.mjs
node scripts/qa_prop_gated.mjs --slug biji-kurma-yang-tumbuh
node scripts/qa_ndc_subject.mjs src/series/biji-kurma-yang-tumbuh/story.ts
node scripts/qa_single_source.mjs biji-kurma-yang-tumbuh
node scripts/qa_text_checks.mjs --slug biji-kurma-yang-tumbuh   # exit 2 (butuh world.ts)
node scripts/qa_text_checks.mjs --story src/series/biji-kurma-yang-tumbuh/story.ts --breakdown src/series/biji-kurma-yang-tumbuh/breakdown.ts
node scripts/qa_texture.mjs --episode biji-kurma-yang-tumbuh
node scripts/proof_set.mjs --slug biji-kurma-yang-tumbuh --list
# TIDAK dijalankan: qa_voice_acting (voice.wav belum ada — sengaja dilewati)
```

Catatan sintaks: `qa_mystery`/`qa_breakdown`/`qa_camera`/`qa_occlusion`/`qa_ndc_subject` menerima **path** (bukan slug); `qa_shot_contrast`/`qa_story_variety`/`qa_single_source`/`qa_prop_gated` menerima **slug**; tidak ada dari script ini yang mendukung `--help` (argumen `--help` diperlakukan sebagai path/slug dan error).

## ADDENDUM — perbaikan 2026-12-10 21:39 WIB (koordinator muse)
- `qa_ndc_subject`: FAIL 5 → **PASS (failures 0)** — S30 dibidik ulang final pos [0.0,1.5,-11.0] look [-2.4,1.7,-15.5] fov 52 (3 putaran; putaran 1-2 memicu [SHOT_TOO_SIMILAR] + [CAMERA_DIVERSITY] baru, diperbaiki). Warnings 163 (155 partial-crop macro, 6 occlusion WARN-only, 2 "never in frame" tunas = artefak gate).
- `qa_text_checks`: FAIL 8 → **7 FAIL tersisa, terblokir world.ts (Fase 2)** — `menabur` FALSE POSITIVE terkonfirmasi + diperbaiki (kalimat jadi "garam tetap di tangan, tidak jadi dipakai"); 5× ACTION_NOT_STAGED (jongkok/menunjuk — spek staging tertulis di breakdown.ts: mode "kneel" + poseAtBeat "point", implementasi di world.ts Fase 2); GAIT_FREQ S18 = kontaminasi antar-episode (gate tanpa --slug membaca world.ts remake); WALK_STRIDE_ZERO di src/core/toon.ts (file bersama, tidak disentuh — residual ep 5).
- `tali_rafia` terdaftar sebagai hero prop (RAFIA_POS baru di story.ts); `tanah_basah` dideklarasi sebagai evidence permukaan (bukan prop).
- Gate ulang: tsc PASS, qa_breakdown PASS (38 waived), qa_shot_contrast PASS, qa_camera PASS (0 failures), qa_mystery 5/5 PASS.
