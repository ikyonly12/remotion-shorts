# Serah terima: Paper-World Travel MASTER_PLAN, dari claude ke antigravity (2026-12-07)

> Baca juga `REPO_STATE_ANTIGRAVITY.md` (keadaan repo terkini + jebakan) dan `MISTAKES_CLAUDE.md`.

Dokumen ini adalah status pekerjaan `docs/style_lab/paperworld/travel/MASTER_PLAN.md` saat claude berhenti, ditulis
supaya antigravity bisa melanjutkan tanpa mengulang analisis. MASTER_PLAN tetap sumber kebenaran: baca §5 (tabel fase),
§6.1 (directing 3 tingkat), §6.2 (peta raksasa), §6.4 (Fase R), dan catatan progres di bagian atas.

## 0. Aturan main (wajib)
- Protokol multi-agen: baca `comms/README.md`. `AGENT_ID=antigravity`, trailer commit `Agent: antigravity`,
  `git fetch origin && git merge --ff-only origin/main` sebelum edit dan push. Jangan pernah `--force`/`--no-verify`.
- **Kepemilikan**: semua path paper-world (`src/core/paper*.ts`, `src/lab/paperworld/**`, `config/paper_*.json`,
  `scripts/qa_paper*`, `docs/style_lab/paperworld/**`) milik `claude` di `config/agent_ownership.json`. User
  menyerahkan pekerjaan ini ke antigravity, jadi setiap commit di area itu memakai trailer
  `Override: user handoff paper-world travel dari claude 2026-12-07`.
- **Semua lock claude SUDAH DILEPAS** (render-speed, core-site-plan, series-hihu-standar-alarm-palsu, series-lele-mati-hujan-pertama; 2026-12-07, permintaan user). Jangan klaim lock panjang untuk file bersama: pakai lock singkat per perubahan lalu lepas, supaya muse/agent lain tetap bisa paralel.
- **Tanpa render lokal** (renderStill/renderMedia/remotion render/studio dilarang). Still/klip hanya lewat
  `python scripts/check_and_render.py --stage lab-stills|clip|render-bench` di GitHub Actions. Cek T0 lokal saja.
- Kualitas dulu: optimasi render tidak boleh menurunkan gambar (`[PAPER_OPT_QUALITY_LOSS]`).
- Satu bug = satu gate + satu lesson (`experience/lessons.d/antigravity/L-ANT-nnn_*.json`, nomor dari
  `python scripts/agent_guard.py next-lesson`). Tidak membuat episode untuk menguji sistem: semua uji di fixture lab.
- Stage hanya path yang memang dikerjakan (`git add <path>`), jangan `-A`.

## 1. Posisi fase (MASTER_PLAN §5)
| fase | status |
|---|---|
| 0, 1, 2 | SELESAI (sudah di main) |
| 3 + 4 | SELESAI teknis (105b3dc, c18b7a9). **Menunggu persetujuan mata user** atas papan T1 PRINT (run 47705472930) dan RECIPES (run 47727287589), gambar di §5 |
| 5 | SELESAI (bf40b0c): paperDressing, probe kedalaman sadar lensa, gate `[PAPER_RENDER_BUDGET]` |
| 5a.1 | SELESAI (6ee23ee): 32 pin dongeng (Jawa 19), relief 30 gunung / 9 danau / 8 sungai, gate geografi |
| **R** | **Kode SUDAH di main** (779a798, c4c8a00); sisa: verifikasi + lesson + log (§2) |
| **5a.2/5a.3** | **WIP SUDAH di main** (0966341); T0 travel belum hijau, T-A harus dibangun ulang (§3a) |
| 5b, 6, 7, 7b, 8, 9, 10 | belum dimulai |

## 2. Fase R: kecepatan render (kode sudah di main)
**Hasil bench** (run 47725841872, `out/bench/47725841872/`), 4 vCPU, skala 1:

| config | PaperLabTravel s/frame | MauUdukGak s/frame |
|---|---|---|
| swangle-t2 (produksi sekarang) | 4.01 | 8.20 |
| swangle-t1 | 4.61 | 7.46 |
| angleegl-t1 (Mesa llvmpipe) | 1.52 | 4.32 |
| **angleegl-t2-mp** | **1.34 (3.0×)** | 4.57 |
| angleegl-t3-mp | 1.53 | 4.98 |

**Temuan penting:** baseline produksi `swangle-t2` sendiri tidak deterministik di MauUdukGak (p99 ΔE00 59 terhadap
render 1-tab, frame ~991). Akibatnya semua config terlihat "LOSS" karena dibandingkan dengan gambar yang salah.
Dibandingkan dengan referensi 1-tab yang bersih, angle-egl SETARA:
- angleegl-t1: SSIM 0.9955, ΔE 0.54
- angleegl-t2-mp: SSIM 0.991, ΔE 0.64

**Perubahan (sudah di-commit 779a798 + c4c8a00):**
- `scripts/render-ci.mjs`: env `GL`, `MULTIPROC`, `SHARD_CHUNK` (chunk round-robin), satu browser untuk semua job.
- `.github/workflows/render-sharded.yml`:
  - input `chunk`/`gl`/`multiproc`
  - langkah apt Mesa bila `gl` bukan swangle/swiftshader
  - `LP_NUM_THREADS=4`
- `config/render_bench.json`:
  - config angleegl-t1/t3-mp
  - `"quality_ref": "swangle-t1"`
  - `"adopted": {"lab": angleegl-t2-mp + bukti}`
- `scripts/check_and_render.py`: stage `clip` membaca `adopted.lab`, lalu mengirim `gl`/`multiproc`/`concurrency`.
- `scripts/qa_paper_opt_quality.py`:
  - kualitas dinilai terhadap `quality_ref` (1-tab), kecepatan terhadap `baseline`
  - kode baru `[PAPER_OPT_BASELINE_DRIFT]` bila baseline produksi berbeda dari referensi
  - self-test PASS 8

**Sisa Fase R:**
1. Jalankan `python scripts/qa_paper_opt_quality.py --bench out/bench/47725841872`. Yang diharapkan: angle-egl
   EQUAL di kedua comp, dan `[PAPER_OPT_BASELINE_DRIFT]` muncul untuk swangle-t2 MauUdukGak.
2. Lesson L-ANT: "bench baseline harus deterministik: kualitas dinilai terhadap render 1-tab"
   - `gate_change`: qa_paper_opt_quality.py + render_bench.json
   - `enforced_by_gate`: `[PAPER_OPT_QUALITY_LOSS] [PAPER_OPT_BASELINE_DRIFT]`
3. Kode sudah di-commit. `scripts/check_and_render.py` sekarang di-lock MUSE (`overhaul-b2`): jangan diedit sebelum lock itu dilepas.
   Tulis log di `comms/antigravity.md`.
4. Keputusan terbuka (tanya user): memakai angle-egl t2-mp juga untuk render episode produksi? Buktinya setara dan
   ~1.8–3× lebih cepat, dan produksi sekarang malah tidak deterministik. Sebelum itu, bench 2 episode lain dulu
   (`--stage render-bench`, izin user per job cloud).
5. Keluar fase R (MASTER_PLAN): ukur waktu dinding render 20 s video sebelum/sesudah, target ≥ 3×.

## 3. Fase 5a.2/5a.3: peta raksasa + chunk + rencana terbang (WIP di main, 0966341)

### Sudah ditulis
- `config/paper_map.json`: `deg_units` 0.35 → **6.0** (peta raksasa; 1 pulau = dunia).
- `src/core/paperWorldChunks.ts` (BARU):
  - kisi sel global (`cellHash` murmur3); chunk = 8×8 sel; build per chunk yang murni
  - satu pool instanced per (resep, wilayah) yang diisi ulang tiap frame
  - LOD berdasarkan ukuran di layar (full 0.014 / thin 0.006 / min 0.003, keep_far 0.3, fade 0.35)
  - kandidat = jejak frustum di tanah ∩ dmax
  - API: `createChunkWorld(kit,{ink,duration,stepFps,landY,m})` → `{root,update(cam,t),state,piecesAlong,dispose}`
- `config/paper_dressing.json` `map.chunks`: parameter di atas.
- `src/lab/paperworld/chunkProbe.ts` + `scripts/qa_paper_chunks.mjs` (BARU):
  - gate `[PAPER_CHUNK_EMPTY|SEAM|ORDER|LOD_POP]` + `[PAPER_RENDER_BUDGET]`
  - PASS: draws 47–71, pop 0.34 %; self-test PASS 6
  - pita di `config/paper_quality.json` → `chunks`
- `src/core/paperFrameProbe.ts`:
  - `FrameStats.draws`
  - **perbaikan bug** `meshSphere()`: InstancedMesh di-cull memakai bola semua instance-nya. Sebelumnya bola geometri di
    origin, jadi di peta raksasa semua ridge/chunk hilang dari ray kedalaman → DEPTH_LAYERS/FAR_EMPTY palsu.
  - Terbukti: far 0 → 0.063 pada scene uji di luar origin.
  - Self-test baru di travelProbe ("instanced far field off the origin is counted").
- `src/core/paperRecipe.ts`: `instanceRecipe` opsi `capacity` + `setCount`. `paper_recipes.json`: tangga rumah panggung
  `edge:"post"`.
- `src/core/paperMap.ts`: `mapPageHalf(m)` (ukuran lembar laut, dipakai juga oleh gate void).
- `config/paper_style_nusantara.json` travel:
  - `aspect` 0.5625, `pace_w_s` 0.17, `ratio_max` 40, `cruise_lead_s` 1.2, `cruise_tail_s` 1.4, `climb_min_s` 1.2
  - `zoom_ln_per_s` 1.0, `plane_dist_ratio_max` 1.6
  - `climb_s_per_ln` dihapus
- `src/core/paperTravel.ts`: **rencana terbang pace-locked**:
  - Kecepatan tanah: v = pace_w_s × lebar frame(G) × envelope.
  - Rasio cruise dicari dengan bisection, dibatasi laju zoom (`zoom_ln_per_s`). Ramp = 1.875·ln(ratio)/zoom.
  - G (lensa→halaman, skala pace/zoom) **dipisah** dari P (lensa→pesawat, ≤ 1.6× dist_low). Pesawat tetap terbaca
    saat cruise sementara peta menjauh (T-A §6.1). Tinggi pesawat = alt_low + (G−P)·sin(pitch).
  - `CamPose.ground` baru.
  - **Montase lompatan** (`spec.skip`, default aktif): bagian rute yang tidak terkejar pace dilompati di balik bank
    awan di puncak cruise, sebagai cut yang dideklarasikan. Field `skipS`, `cuts[]`, `paceOver`. `wipe()` menutup
    setiap cut.
  - Dunia: `buildScatter` hanya landmark; tanah diisi `createChunkWorld`, update tiap frame.
- `src/core/paperTravelSound.ts`: `events.skips` + whoosh/rustle di lompatan; gate SFX_CUT juga memeriksa lompatan.
- `src/lab/paperworld/travelProbe.ts`:
  - `[PAPER_CAMERA_JUMP]` sekarang diukur di layar: halaman (median langkah titik halaman), pesawat relatif terhadap
    lensa, dan zoom (Δln G ≤ 4 %/frame); melewati semua `plan.cuts`
  - `[PAPER_TRAVEL_TOO_LONG]` baru
  - void memakai `mapPageHalf()` (dulu literal 140×90 yang sudah basi)
  - CUT_VISIBLE memeriksa setiap cut

### Langkah berikut 5a.3 (urut)
1. `npx tsc --noEmit -p .` (terakhir lolos sebelum edit sound; ulangi).
2. `node scripts/qa_paper_travel.mjs --quality-self-test` → semua harus ok (kasus off-origin sudah diperbaiki).
3. `node scripts/qa_paper_travel.mjs > out/tq42.log` (±2–5 menit). Run terakhir (`out/tq41.log`, sebelum skip dan
   sebelum perbaikan probe) gagal di:
   - TOO_LONG 13.6× → harus hilang karena skip
   - CAMERA_SPEED 133 %w/s → harus kembali ke pita 0.7–1.3× dari 19.4
   - DEPTH_LAYERS / FAR_EMPTY peta + reveal → cek ulang setelah perbaikan meshSphere
   - PROBES_DRIFT
   - sisa fase 6–8 (wajah, rim, texel, shadow, dead world, beat/arc/title, popup tiny) memang milik fase berikut
4. Bila VOID_VISIBLE muncul saat cruise (G besar): turunkan `ratio_max` atau `pitch_high`, atau perbesar lembar laut
   lewat `mapPageHalf`.
5. Perbarui probe di `docs/style_lab/paperworld/travel/lab.json` sesuai rencana (PROBES_DRIFT mencetak daftar yang
   benar). Tambahkan probe di frame lompatan.
6. Jalankan juga:
   - `node scripts/qa_paper_chunks.mjs` dan `--self-test`
   - `node scripts/qa_paperworld.mjs --self-test`
   - `node scripts/qa_paper_recipe.mjs --self-test`
   - `node scripts/qa_paperlab_framing.mjs`
   - `node scripts/qa_paper_snapshot.mjs --compare` (baseline `out/snap_phase5a.json` dibuat SEBELUM rescale, jadi
     perbedaan peta memang diharapkan; tulis ulang `--write` setelah lolos)
   - `npx eslint` file yang berubah
   - `python scripts/learn_from_episode.py --mode audit-gates`
7. Lessons yang belum ditulis (masing-masing 1 file):
   - **a.** LOD berdasarkan ukuran layar dan jejak frustum (`[PAPER_CHUNK_*]`).
   - **b.** Rencana pace-locked: G dipisah dari P, zoom dibatasi laju, montase lompatan (`[PAPER_CAMERA_JUMP]`
     versi layar, `[PAPER_TRAVEL_TOO_LONG]`).
   - **c.** Probe meng-cull InstancedMesh memakai bola instance (`[PAPER_DEPTH_LAYERS]`/`[PAPER_FAR_EMPTY]` + self-test
     off-origin).
   - **d.** Gate tidak boleh memakai ukuran peta literal (`mapPageHalf`, `[PAPER_VOID_VISIBLE]`).
8. Tambahkan `qa_paper_chunks.mjs` ke preflight/lab gate (`check_and_render.py` lab stage) bila sesuai.
9. Perbarui progres MASTER_PLAN (fase R + 5a) dan tabel temuan M. Commit. Lalu mirror template:
   `python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global --check`, dengan lock
   `skill-templates-paper` untuk file paper baru.
10. Kriteria keluar 5a: chunk/seam/budget lolos ✔ (gate chunk), satu pulau ≥ 10 pin ✔ (Jawa 19), dan travel T0 bersih
    untuk kode milik 5a. Lalu T1 still travel (izin user, cloud) untuk melihat peta raksasa.

## 3a. KOREKSI USER (2026-12-07) — still run 47737148757 BUKAN T-A
User: still itu (terbang rendah di atas desa, sawah, gunung terasering) adalah **T-B** (hampir sampai, world-building
dongeng). **T-A harus memakai peta super besar yang memperlihatkan BENTUK PULAU** (garis pantai Jawa/Sumatra terbaca,
laut di antaranya), oblik seperti referensi.

Akar masalahnya: claude membuat SATU shot travel yang mencampur keduanya. Lepas landas rendah → naik → cruise → turun
rendah. Batas laju zoom membatasi cruise hanya ~4× dist_low, jadi kamera tidak pernah cukup tinggi untuk melihat pulau.

Arah perbaikan (fase 5a.3 + 5b):
1. **Pisahkan tingkat.** Shot T-A tidak terbang rendah sama sekali. Kamera sudah tinggi dari frame pertama.
   - Agar Jawa (lon 105,2–114,6 = ±56 unit pada `deg_units` 6) masuk frame, lebar frame di tanah ±70–90 unit, yaitu
     G ≈ 250–320 unit (fov 28, aspect 0,5625).
   - Pitch oblik 35–45°.
   - Pesawat tetap terbaca lewat P kecil (sudah ada: G dipisah dari P).
2. **Peta T-A:** ridge per rute DIMATIKAN (mereka yang memenuhi frame). Kedalaman T-A datang dari:
   - garis pantai + lapisan laut dangkal/dalam;
   - relief nyata berskala pulau (`paper_world_relief.json`: gunung api sebagai siluet besar);
   - awan fg di lensa;
   - laut berisi (perahu/pinisi, pulau kecil, ombak instanced).
   Detail desa (chunk LOD) cukup sebagai tekstur, bukan rumah besar.
3. **T-B** (tiba di pulau, oblik 10–25°, rendah, menyusuri desa/sawah/hutan) = kira-kira still 06 yang sekarang, setelah
   ridge dirapikan.
4. **KEPUTUSAN USER (2026-12-07): setiap transisi antar tingkat (T-A ↔ T-B ↔ T-C) = WIPE AWAN KERTAS.** Jangan pakai
   zoom kontinu atau gaya lain. Mesinnya sudah ada: `plan.wipe(t)` + bank `travel:clouds` di `createTravelWorld`
   (dipakai untuk cut peta→set dan lompatan montase), dengan gate `[PAPER_TRAVEL_CUT_VISIBLE]` dan SFX `whoosh_soft` +
   `paper_rustle`. Setiap pergantian tingkat = cut bertanda (`tier_in`/`tier_out`) di balik bank awan itu. Gate
   `[PAPER_TIER_CONTINUITY]` (fase 5b) memeriksa bahwa setiap pergantian tingkat punya wipe awan.
5. Pace T-A: `pace_w_s` diukur terhadap lebar frame di tanah (G), jadi pada G 250+ rute antar-pulau terbang beberapa
   detik tanpa lompatan montase. Cek ulang `[PAPER_TRAVEL_TOO_LONG]` per tingkat.
6. Still T1 yang wajib sebelum lanjut:
   - T-A: pulau utuh terlihat;
   - T-B: desa rendah;
   - T-C: sejajar mata;
   - satu lembar per tingkat, user menilai.

## 3b. Still peta raksasa pertama (run 47737148757, skala 0.5, `handoff_img/06_...jpg`) — sebenarnya T-B (lihat 3a)
Frame 20 / 60 / 100 / 135 / 175 / 215 / 300. Dirender dengan `--user-override` karena gate travel masih merah.
Ini yang dilihat mata (lebih penting daripada angka gate):
1. **Ridge/punggungan terlalu besar dan terlalu rapat.** Ukurannya diambil dari Hs penerbangan rendah lalu dipasang
   sepanjang rute 71,6 unit. Akibatnya:
   - f20/f60: gunung terasering raksasa menjadi tembok.
   - f100 (cruise): ratusan kartu krem/biru menutup peta. Peta raksasa justru tidak terlihat.
   - Ridge `sea` (ombak/batu biru gelap) terbaca sebagai pecahan kaca.
   FIX: ridge hanya di jendela terbang rendah, bukan cruise (u di luar `reveals`); tinggi dibatasi ≤ ~0,3 Hs;
   jarak ridge sea diperlebar atau dihapus. Saat cruise, kedalaman datang dari awan fg + relief gunung nyata
   (`paper_world_relief.json`) berskala peta.
2. **f135–f215 kusam abu-abu** (sesudah lompatan montase). Penyebabnya mood blend, haze, atau sisa bank awan. Gate
   media: `[PAPER_PALE]` sat 0.59×, `[PAPER_PALETTE_CHROMA]` 0.50×, `[PAPER_MILKY_BLACKS]` 1.52×,
   `[PAPER_COLOR_SCRIPT_FLAT]`.
   FIX: cek `plan.mood(t)` dan `wipe` di sekitar `skipS`, lalu haze terhadap jarak G yang besar (fog/haze mungkin
   memakai skala lama).
3. **`[PAPER_EMPTY_FRAME]` 0,73**: halaman laut kosong saat cruise. Chunk hanya ada di darat, laut tidak punya dressing
   berskala peta (perahu, pulau kecil, ombak instanced per chunk).
4. **Yang sudah benar:**
   - pesawat terbaca di setiap frame (keputusan G/P berhasil);
   - desa/pohon chunk muncul di f20/f60;
   - bangau ikut terbang;
   - set pendaratan f300 tampil.
5. **Masih milik fase 6:** kepala Kirana terlihat dari belakang sebagai blob hitam (wajah/aksi).

## 4. Fase sesudahnya (belum dimulai, lihat MASTER_PLAN §5 untuk kriteria keluar)
- **5b** directing 3 tingkat:
  - `tier_in/tier_out`, `[PAPER_TIER_CONTINUITY]`
  - montase lompatan 5a bisa jadi bahan transisi T-A
  - T-B = chunk pulau resolusi tinggi di sekitar pin
- **6** `paperCharacter`: 3 varian Kirana / Kancil / Bangau dari data → still → user memilih (face/away/static).
- **7** cahaya/grade/AA/FX:
  - gagal sekarang: NO_RIM, SHADOW_SOFT, TEXEL_LOW (peta 0.01–0.06 texel/px: perlu cetak tile tanah per chunk),
    DEAD_WORLD, NO_AA/NO_TONEMAP (lint)
  - **7b** skor musik per wilayah (CC0/prosedural)
- **8** `paperBeats` + `paperShot`: beat event per shot, arc depart→danger→climax→arrive→resolve, title card, pop-up
  dekat kamera; board dulu sebelum klip.
- **9** fixture v2 tiga tingkat (~20–30 s) → T2 → T3.
- **10** SKILL lintas-LLM.

## 5. Gambar hasil kerja (ada di repo)
Folder `docs/style_lab/paperworld/travel/handoff_img/` (hasil render milik kita, bukan frame referensi):
- `01_T1_papan_PRINT_25motif_run47705472930.jpg`: papan 25 motif Nusantara (fase 3), menunggu persetujuan user
- `02_T1_papan_RECIPES_terbaru_run47727287589.jpg`: papan resep terbaru (rumah panggung 16 bagian), menunggu
  persetujuan user
- `03_T1_papan_RECIPES_lama_run47705473790.jpg`: papan resep sebelum perbaikan, untuk pembanding
- `04_T2_klip_travel_strip_run47653691901.jpg`: strip klip travel lama (sebelum fase 5/5a)
- `06_T1_peta_raksasa_travel_run47737148757.jpg`: still pertama peta raksasa (lihat §3b)

Still per frame lengkap dan bench (`out/lab/...`, `out/bench/47725841872/`) hanya ada di mesin lokal; bisa diunduh ulang dari artifact GitHub Actions run yang sama (`gh run download <run>`) selama retensi artifact masih berlaku.

## 6. File scratch yang boleh dihapus
`out/_print_sheet.jpg`, `out/_recipe_sheet.jpg`, `out/dbg/`, `out/tq4*.log`, `out/cmp_t2mp.log`, `out/optq2.log`.
