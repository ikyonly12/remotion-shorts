# MASTER PLAN v2: Dunia Kertas 3D setara video referensi (mesin SKILL lintas-LLM)

Status: RENCANA, belum dieksekusi. v1 2026-12-06; **v2 2026-12-07** (+ keputusan user §6 di hari yang sama) setelah user menolak v1 ("cuma segitu?") dan meminta
pemindaian ulang yang jauh lebih dalam. Dasar: T1/T2 travel pertama (run 47651591609, 47653691901) yang dinilai
"kacau banget". Eksekusi di sesi baru, bertahap; setiap fase punya kriteria keluar terukur.

Progres eksekusi (diperbarui tiap fase):
- **Fase 0.1 selesai 2026-12-07** (c296e3f): frame referensi keluar dari git → `local/ref/`, `[REF_FRAMES_COMMITTED]`.
- **Fase 0 selesai 2026-12-07**: `scripts/ref_scan.py` (+ `--self-test`, `--bench`, `--against`) mengulang angka §1.1;
  `ref_bench_odyssey.json` (angka saja); `REF_ANALYSIS.md` (17 shot + terjemahan Nusantara + 11 aturan turunan).
- **Fase 1 selesai 2026-12-07**: 41 temuan §2 kini GAGAL otomatis pada travel lama (target ≥ 30).
  - `scripts/qa_paper_media.py` (still/klip/audio vs bench; pita di `config/paper_quality.json`): A4 B5 B6 B7 C1 C2 C3
    E1 E2 E10 E11 E12 F3 F4 H4 I1 I2 I3 I4.
  - `src/core/paperFrameProbe.ts` + `qa_paper_travel.mjs --quality` (probe T0 bertag peran): A1 A2 A5 B2 B3 B4 B9 C8
    C9 C10 C11 D1 D2 D3 E4 E5 E6 F1 F3 F4 H1 H5 J2 J3.
  - `scripts/qa_paper_lint.mjs`: J1 J7 L5 (+ E11). Self-test: media 19, probe 18, lint 10.
  - Lab travel `lab.json quality_gate: true` → gate travel default ikut menjalankan probe kualitas + lint: travel
    lama sekarang FAIL (27 masalah) sebelum job cloud mana pun (prinsip 6).
  - Belum tertangkap otomatis (butuh fixture/data fase berikut): E3 (fixture tidak bermood malam; self-test membuktikan
    gate), D4, F5, F7, G1–G4, A3, A6, I5–I7, J5–J6, C4–C7, H2, H3. `qa_paper_media.py` kini dipanggil otomatis
    setelah unduh still/klip (M4 selesai 2026-12-07; J4 = aturan skala 1).
- **Fase 2 selesai 2026-12-07** (1d0ab2c, 5bb2f80 + commit C10): Style Pack `config/paper_style_nusantara.json` (palet per
  makna, lembar tokoh kirana/kancil, angka kamera + suara travel) dimuat dan divalidasi `src/core/paperStylePack.ts`.
  Satu berkas datar per paket (`config/paper_style_<id>.json`): folder `config/paper_style/` tidak termasuk glob milik
  claude. `[PAPER_HARDCODED_LITERAL]` 173 → **0**. Render terbukti identik: `scripts/qa_paper_snapshot.mjs --compare`
  29/29 state (scene graph + setiap panggilan gambar tekstur). Gate baru `[PAPER_STYLE_SCHEMA]` (lint, self-test 21).
  C10 diperbaiki di akarnya (M6), travel 27 → 25 masalah. Baseline snapshot pasca-C10: `out/snap_phase2_c10.json`
  (lokal; tulis ulang dengan `--write` sebelum refaktor berikutnya).
- **Fase 3 bagian 1 selesai 2026-12-07** (69f5f1f): `src/core/paperPrint.ts` = 13 primitif periodik generik + efek cetak
  (retak lilin, pendaran ikat, tinta tepi, grain); **25 motif Nusantara sebagai data** `config/paper_motifs.json`
  (6 wilayah: Jawa 8, Sumatra 6, Kalimantan 2, Sulawesi 3, Bali–NT 3, Papua–Maluku 3), palet di Style Pack
  `palette.print`. Gate `scripts/qa_paper_print.mjs` (nat diuji pasti satu periode, determinisme, kerataan pada peran
  tercetak, skema, pustaka ≥ 24 / 6 wilayah), self-test 9; L-CLA-012. Tile 1024 px per ulang (0,5 m = 2048 px/m).
  **Sisa fase 3:** papan motif T1 (komposisi lab baru → `src/Root.tsx`, dikunci muse `root-adu-sawer` s/d 2026-12-08
  23:06) lalu persetujuan user; motif dipakai bahan di fase 4 (resep). **Fase R** menunggu: R1/R2 mengubah
  `render-sharded.yml` / `render-ci.mjs` / `check_and_render.py` (yang terakhir dikunci muse s/d 2026-12-09 01:14) dan
  setiap langkah diukur dengan job benchmark cloud (izin user).
- **Fase 3 bagian 2 + Fase 4 selesai teknis 2026-12-07** (105b3dc, c18b7a9): `src/core/paperRecipe.ts` + 26 resep data
  `config/paper_recipes.json` (8 jenis), di-bake per material; papan T1 PRINT (25 motif) dan RECIPES (run 47705472930 /
  47705473790) bersih setelah perbaikan material bersama + warna bake (L-CLA-014). Papan memakai palet wilayah dunia
  (`boardRegion`, `[PAPER_BOARD_REGION_MISSING]`, L-CLA-020); rumah panggung melayu 4 → 16 bagian. **Menunggu: persetujuan
  mata user atas kedua papan** (kriteria keluar fase 3/4).
- **Fase 5 selesai 2026-12-07**: `src/core/paperDressing.ts` + `config/paper_dressing.json`: dressing peta (awan fg di
  pandangan lensa nyata, punggungan/ridge berukuran Hs, gunung pulau) dan set pendaratan dari pose kamera nyata (fg di
  garis pandang di tepi frame, mid di belakang subjek, far di ujung jangkauan baris atas; uji garis pandang 3D).
  Probe kedalaman sadar geometri (`far = 0,8 x reach`, top-down, per shot dengan pangsa frame; L-CLA-015), shot reveal
  dinilai terpisah, hash GPU tanpa sin (`[PAPER_GPU_SIN_HASH]`, L-CLA-016), aturan dressing di kerucut pandang
  (L-CLA-017), gate anggaran render J5 `[PAPER_RENDER_BUDGET]` (draw call per frame; map 307 / reveal 346 / set 727,
  plafon 800; L-CLA-018), hitungan bagian aset tahan bake (L-CLA-019). Hasil: depth/foreground/far/empty lolos di
  semua shot fixture; sisa kegagalan travel milik fase 6 (wajah/aksi), 7 (rim, texel, bayangan, dunia mati, AA,
  tone map) dan 8 (beat, arc, title card, pop-up kecil). Baseline snapshot `out/snap_phase5.json`.
- **Fase R (verifikasi bench + lesson) selesai 2026-12-07** (518a7c5, 779a798, c4c8a00, L-AGY-001): `angleegl-t2-mp` + Mesa
  llvmpipe (`LP_NUM_THREADS=4`, `MULTIPROC=1`) diadopsi untuk klip lab (`config/render_bench.json` `adopted.lab`).
  Verifikasi `qa_paper_opt_quality.py --bench out/bench/47725841872` (self-test 8 PASS): `angleegl-t2-mp` **3.00×**
  (1.34 vs 4.01 s/frame; wall 54.5s vs 125.6s untuk 24f) dan **EQUAL** (SSIM 0.9958, dE00 0.34, p99 1.42) pada
  `PaperLabTravel`; **1.80×** (4.57 vs 8.20 s/frame) dan **EQUAL** (SSIM 0.9910, dE00 0.64, p99 2.47) pada
  `MauUdukGak`, sedangkan baseline produksi `swangle-t2` memicu `[PAPER_OPT_BASELINE_DRIFT]` (SSIM 0.9466, p99 dE00
  59.50). Terbuka untuk user: apakah mau menerapkan `angle-egl` ke render episode produksi (setelah bench 2 episode
  lain via `--stage render-bench`), serta opsional R1 (prepare bundle sekali) + ukur wall-clock 20 s penuh.
- **Fase 5a.3 selesai teknis 2026-12-07** (`cd689e4`, `f981f83` + commit polesan visual, `L-AGY-002..006`): Peta Nusantara 3 tingkat (§6.1) + perbaikan §3a/§3b & temuan visual still pertama (`47798510817`):
  **T-A** terbang tinggi dari frame 1 (`ta_ground 165`, `ta_plane_dist 10.2`, `ta_pitch 42°`, `plane_h 0.18` wide, sapuan tinta
  pantai-ke-pantai, `falloff: 0` menghapus garis vertikal `uFallR`, awan tepi dimiringkan ke matahari agar krem cerah), armada
  `pinisi`/`jukung` + `config/paper_world_relief.json` (30 gunung `mountain_h 2.8` + asap aktif, 9 danau, 8 sungai),
  wipe awan `taCutS` (`f222`) ke **T-B** rendah (`tb_dist 7.8`, `tb_pitch 23°`, `plane_h 0.225` medium) + `ridge` lembah/horizon,
  lalu wipe awan (`f330`) ke **T-C** (`land`, `480` frame total); `moodToLens` sadar `ground` (`ta_depth_weight 0.0`, `maxBlur 5.5`,
  `ta_haze_mul 0.35`, `cam.far >= 800`), mood `hangat_kampung -> tenang_pagi`, `key` light di atas pesawat, hull `bangau` dipertebal.
  Seluruh gate 5a bersih (`tsc=0`, `eslint=0`, `chunks=0` [`52..71` draws, `lod_pop 0.0021`], `chunks/paperworld/recipe/travel/quality` self-test lulus semua,
  `framing=0`, `cues=0`, `mix/sound=0`; `qa_paper_travel` hanya menyisakan 15 temuan fase 6–8, **0** temuan 5a/§3a/§3b).
  `qa_paper_chunks.mjs` dipasang ke `check_and_render.py`. **Menunggu: T1 still 5a.3 terbaru disetujui mata user sebelum lanjut Fase 5b.**

- **Gate fase 2026-12-11 (claude, gate pra-render)**: putusan gate paper kini membaca fase dari katalog §2 ini
  (`scripts/lib/paper_phase.mjs`, `config/prerender_gates.json` `paper.current_phase` = `5a`): temuan fase <= sekarang
  memblokir, temuan fase berikut dicetak TODO dan tidak boleh bertambah dari `config/paper_gate_baseline.json`
  (`[PAPER_DEFERRED_GREW]`). Suite kini menjalankan gate travel asli (dulu hanya `--self-test`, sehingga regresi
  e44e72f 15 -> 21 lolos). Diperbaiki: `liftCloudMat` membungkus material tunggal jadi array (awan tak tergambar &
  tak kena ray), ukur texel per titik permukaan (dulu rasio lebar kotak membaca peta raksasa 0 texel/px), tekstur
  serat dari data `looks.json fibre.px = 2048` (C11/J2). Sisa blokir: `[PAPER_DEPTH_LAYERS]` land (set.fg.inner 0.62
  menghapus lapis depan; 0.35 menutup pesawat di still) -> butuh still + mata user. Naik fase = ubah `current_phase`.
- **Fase 5b selesai teknis 2026-12-11 (claude, dari kode, tanpa still)**: `config/paper_tiers.json` (tingkat A/B/C,
  pita pitch kamera, transisi sah per pasangan tingkat, benang merah + ambangnya) + `src/core/paperTiers.ts`:
  `tierTimeline` menandai tiap frame A/B/C dari rencana perjalanan dan memberi transisi di tiap ganti tingkat
  (fixture: A f0-221 -> sapuan awan f222 -> B peta f222-329 -> B set f330-479); `checkSceneTiers` memeriksa daftar shot.
  `[PAPER_TIER_HARD_CUT]` (G5) + `[PAPER_TIER_CONTINUITY]` (B12, raycast per segmen: stok kertas, motif tujuan, palet,
  spesifikasi tokoh + rasio penumpang/pesawat, landmark A -> B, sisi cahaya kunci), 10 kasus uji mandiri.
  Pesawat kini dicetak motif tujuan (`destinationMotif`: motif pin -> motif yang dicetak resep landmark wilayah tujuan
  -> motif pulau), mis. Sumatra Barat = kaluak paku, Jawa = parang rusak, Bali = endek; dulu selalu kawung.
  Gate travel: 0 temuan 5b. **Menunggu: board 3 tingkat (T-A ~f124, T-B peta ~f276, T-B set ~f405/f457, T-C dari
  PaperLab) dirender dan disetujui mata user**; `current_phase` tetap `5a` sampai still 5a & board 5b disetujui.
- **Fase 8 selesai teknis 2026-12-11 (claude, dari kode, tanpa still)**: `config/paper_shot_grammar.json` (ukuran
  shot, jangkar sepertiga, sudut tingkat low/mid/high, posisi lensa sekeliling subjek `views`, gerak + aturan satu gerak
  tegas, raksasa, transisi, ritme, dialog) + `src/core/paperShot.ts` (`shotCamera` membangkitkan lensa dari ShotSpec;
  `measureMove` mengurai jalur lensa nyata jadi dolly/truck/pedestal/pan/tilt/orbit; `[PAPER_SHOT_MOVE_MUDDY]`
  `[PAPER_SHOT_MOVE_WEAK]` F3, `[PAPER_SHOT_PAN_9X16]` F6, `[PAPER_COMPOSITION_OFF]`/`_CENTERED` F5, `[PAPER_GIANT_NOT_LOW]`
  F7) + `src/core/paperBeats.ts` (lembar beat = yang ditulis LLM: peran busur, kejadian, shot, baris dialog; board 1
  still per beat; `[PAPER_BEAT_SCHEMA]` `[PAPER_ARC_ORDER]` `[PAPER_SHOT_SIZE_FLAT]` `[PAPER_SHOT_RHYTHM_SLOW]`
  `[PAPER_TRANSITION_MISSING]`/`_UNKNOWN`/`_OFF_MAP`, `[PAPER_DIALOGUE_OVERFLOW]`/`_OVERLAP` D1). Dialog: tiap baris
  `{who, text, emotion}` jadi jendela mulut (kata / words_per_s) + ekspresi cetak (`expressionOf`, `faceAt` -> CharPose
  `{expression, talking}` paperCharacter). Travel ulang: kamera set dari shot beat (follow pesawat dari 3/4 depan, cut
  biasa `plan.hardCuts`, push-in ke sepertiga kanan); penumpang menoleh ke lensa shot terakhir (tanpa LAND_ORBIT);
  dressing jauh tidak ditumpuk per view (draw set ~1100 -> ~490). Gate travel PASS (blocker 5a DEPTH_LAYERS juga
  hilang, FACE_AWAY hilang). **Menunggu: board per beat (b1 f55, b2 f166, b3 f276, b4 f375, b5 f450) dirender dan
  disetujui mata user**; klip T2 kamera/flow 0,7–1,3x sesudahnya.
- **Fase 9 selesai teknis 2026-12-11 (claude, dari kode, tanpa still)**: satu linimasa perjalanan -> kartu judul ->
  dongeng. `config/paper_journey.json` (pita runtime/beat/jalur tingkat, kartu judul, subtitle, suara) +
  `src/core/paperJourney.ts` (`planJourney`: segmen travel + segmen dongeng per shot tingkat C, kata narator + tokoh jadi
  subtitle; `checkJourney`: `[PAPER_JOURNEY_SCHEMA/RUNTIME/BEATS/TIERS/SEAM/TALE]` K7, `[PAPER_NO_TITLE_CARD]` A5,
  `[PAPER_SUBTITLE_FLASH/FAST/LONG/TAIL]` + `[PAPER_NARRATION_THIN]` I7; 12 kasus uji mandiri). Kartu judul A5 =
  spanduk kertas dicetak di dalam set (`buildTitleCard`: jangkar dicari agar 4 sudut di bingkai aman, di belakang tokoh,
  lipat naik/turun) + `[PAPER_TITLE_CARD_TIMING/TEXT/OFFSCREEN/SMALL/BLOCKS_HERO]`. Mood per beat lewat `mood_keys`
  bertanda (`skip`, `ta_cut`, ...) -> bed suara ikut. Narator di tata bahasa dialog (`narrator_words_per_s`). Suara I7:
  `scripts/qa_paper_voice.py` (suara proxy dari kata -> mix -> tiap baris >= 8 dB di atas sisa, duck >= 2,5 dB);
  mixer kini menyetel level suara ke skor + `voice.over_score_db`. J6 `qa_paper_encode.py`, K8 `qa_paper_approved.py`.
  Komposisi `src/lab/paperworld/JourneyLab.tsx` (`PaperLabJourney`, 23 s, 690 frame) **belum terdaftar di Root.tsx
  (kunci muse)**. Fixture dongeng masih C generik (belum set Malin Kundang); narasi ElevenLabs asli menunggu izin user.
  **Menunggu: board perjalanan (PaperLabTravel scene_journey f36, f114, f234, f366, kartu judul f567; dongeng
  PaperLabFixture C f270) dirender dan disetujui mata user.**
- **Fase 10 selesai teknis 2026-12-11 (claude, dari kode, tanpa still)**: SKILL lintas-LLM L1/L3.
  `.agents/skills/paper-world/SKILL.md` (aturan, loop T0, tabel kode -> perbaikan, kapan berhenti) +
  `references/DATA_CONTRACT.md` (setiap field lembar beat). `scripts/paper_contract.mjs` mencetak kosakata live dari
  config (pin, mood, tanda, tingkat, transisi, sudut, cast, emosi, pita). `qa_paper_journey.mjs --scene` /
  `qa_paper_voice.py --scene` untuk lembar mana pun; `journeyShape` menolak lembar rusak dengan pesan
  `[PAPER_JOURNEY_SCHEMA] ... FIX:` (bukan stack trace); kesalahan lembar selalu memblok di fase berapa pun
  (`SHEET_CODES`), temuan engine tetap ikut putusan fase; `--marks` mencetak tanda rute dalam detik; `--board`
  stdout = satu JSON. Uji agen baru: agen 1 (Bali) lolos gate biasa + suara, `--quality` terblok M12; agen 2
  (Sawerigading, hanya dari SKILL) lolos ketiga gate dalam 2 putaran -> `scene_journey_sawerigading.json` +
  gate suite `paper_journey_newagent`. **Menunggu: satu batch render semua frame yang menunggu mata user.**
- **Arahan user 2026-12-11 22:47 WIB (set dongeng)**: "set bangunan dalam dongen itu sebaiknya gausah di buating
  template set karena pasti relevansinya berantakan nantinya". Bangunan di set dongeng TIDAK dibuat sebagai template
  set umum (fixture C generik bukan pola produksi); set tiap dongeng dirancang menurut ceritanya sendiri. Belum ada
  pekerjaan set dongeng yang dimulai.

Prinsip yang mengikat semua fase:
1. **Tanpa hardcode.** Mesin = kode generik. Gaya, palet, motif, aset, dressing, kamera, cahaya, tokoh, musik = DATA (JSON)
   yang dibaca mesin. LLM mana pun memproduksi video dengan menulis data + menjalankan perintah, tanpa mengedit kode inti.
2. **Ukur, jangan berdebat** (skill `style-lab`). Setiap temuan di §2 punya cek: gate dengan kode `[...]` + `FIX:`,
   atau angka dengan pita, atau tanda eksplisit "selera, user yang menilai".
3. **Render cloud-only**, tier T0 → T1 → T2 → T3, setiap job cloud dengan izin user (paralel aman: 40 job, `dispatch_id`).
4. **Satu bug = satu gate + satu lesson** (`experience/lessons.d/<agent>/`).
5. Tidak membuat episode untuk menguji sistem; semua uji di fixture.
6. **Tidak ada placeholder yang lolos ke T1.** Aset/tokoh yang belum final dirender hanya di lembar katalog, bukan di adegan.

---

## 1. Cara pemindaian v2 (bisa diulang siapa pun)

- Referensi `Downloads/paper contoh traveling.mp4`: 60 s, 1280×720, 30 fps, AAC stereo 48 kHz.
- Deteksi cut (`ffmpeg select=gt(scene,0.18)`): cut di 4,7 / 7,2 / 17,2 / 22,2 / 24,7 / 27,2 / 29,7 / 32,2 / 34,7 /
  37,2 / 42,2 / 46,9 / 49,7 / 52,2 / 54,7 / 57,2 s → **17 shot, rata-rata 3,5 s**, ritme hampir tetap ~2,5 s (dipotong ke musik).
- Per shot 3 frame (awal/tengah/akhir), lembar kontak 1 fps, 4 frame penuh, crop 100 % ref vs kita, strip klip kita
  10 fps di sekitar cut: `out/ref_scan/odyssey/` + scratchpad sesi. **Frame referensi tidak di-commit** (repo publik, hak cipta).
- Angka: skrip numpy/OpenCV (detail high-pass, gradien, saturasi, colourfulness, luma pct, profil DOF per baris,
  k-means palet LAB, kadens gerak, audio LUFS/spektrum/flatness/onset/lebar stereo) + `video_bench.py`.
  Fase 0 meng-commit skrip ini sebagai `scripts/ref_scan.py` agar pemindaian berulang identik.

### 1.1 Tabel angka (referensi vs travel kita)

| dimensi | metrik | referensi | kita | rasio / arti |
|---|---|---|---|---|
| detail | energi high-pass di pita tajam | 13,9 | 2,7 | 0,19× permukaan polos |
| detail | gradien tekstur rata-rata | 6,7 | 0,9 | 0,13× tidak ada motif/garis/serat |
| warna | saturasi HSV | 117 | 64 | 0,55× pucat |
| warna | colourfulness | 39,6 | 22,9 | 0,58× palet sempit |
| warna | kroma palet 8 klaster (LAB) | 17,8 | 11,1 | 0,62× |
| tonal | rentang lightness palet | 175 | 134 | 0,77× kontras kurang |
| tonal | luma p5 (hitam) | 16 | 55 | 3,4× "kabut susu" |
| tonal | luma p50 | 84 | 95 | ≈ |
| lensa | porsi baris tajam (DOF) | 0,48 | 0,35 | kita terlalu blur, detail tenggelam |
| lensa | puncak/median ketajaman | 2,3 | 3,9 | blur kita terlalu kuat relatif |
| gerak | kamera %w/s (T2) | 18,7 | 4,2 | 0,22× terlalu lambat |
| gerak | flow benda %w/s | 26,2 | 9,7 | 0,37× dunia kurang hidup |
| gerak | parallax | 0,64 | 0,98 | OK |
| gerak | kadens (frame tertahan) | 0 % | 0 % | OK, mulus |
| ritme | shot rata-rata | 3,5 s (17) | 6 s (1) | |
| audio | LUFS terintegrasi | −14,1 | −14,8 | ≈ |
| audio | energi 20–80 Hz | 46 % | 19 % | kurang bobot sinematik |
| audio | spectral flatness | 0,023 (nada/musik) | 0,156 (noise) | kita tanpa musik |
| audio | lebar stereo (side/mid) | −2,8 dB | −4,4 dB | kita lebih sempit |
| audio | rentang dinamik per detik | 10,9 dB, lembah −34 dB di 42 s | datar | ref punya arc |

---

## 2. Katalog temuan (setiap baris = cek + fase). Total 92.

Kolom "cek": `G` = gate statis/probe T0, `S` = metrik still T1, `V` = metrik klip T2 (`video_bench`), `U` = selera user.

### A. Konsep dan penceritaan (yang membuat referensi terasa "film", bukan demo)
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| A1 | perjalanan = montase cerita, setiap shot punya KEJADIAN (kuda masuk, kapal kabur, mata ditusuk, domba lolos, sirene, petir, Scylla, pusaran, arwah, panahan, reuni) | 17 kejadian | 0 (pesawat cuma terbang) | G `[PAPER_SHOT_NO_BEAT]` | 1, 8 |
| A2 | arc perjalanan: berangkat → bahaya bertingkat → klimaks → tiba → resolusi + kartu judul | ada | tidak ada | G skema `beats[]` | 8 |
| A3 | kontras skala: makhluk raksasa (Cyclops, Poseidon) vs kapal kecil | sering | tidak | U + resep skala | 4, 8 |
| A4 | color script per lokasi (ungu malam → krem laut → ungu gua → teal → biru badai → violet arwah → emas Ithaka) | jelas | dua mood pudar | G `[PAPER_COLOR_SCRIPT_FLAT]` (jarak palet antar beat) | 7 |
| A5 | kartu judul dalam set (papan ODYSSEY) | ada | tidak | data `title_card` | 9 |
| A6 | ritme dipotong ke musik (~2,5 s) | ya | tidak ada musik | V onset vs cut | 7b |
| A7 | referensi 16:9 tanpa narasi; kita 9:16 + narasi + subtitle | – | – | keputusan desain: zona aman subtitle | 8 |

### B. Model dunia dan set
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| B1 | satu diorama menyambung; pindah lokasi lewat kamera/wipe, tanpa panggung kosong | ya | peta → wipe → panggung kosong terpisah | U + desain dunia | 5 |
| B2 | bukan peta datar top-down: oblik 20–45°, dekat | ya | pitch 46–54°, jauh | G pita kamera | 8 |
| B3 | 4–6 lapis kedalaman per frame (depan blur / subjek / set / siluet) | ya | 1–2 | G `[PAPER_DEPTH_LAYERS]` | 5 |
| B4 | benda depan (occluder) lewat di tepi frame | sering | tidak pernah | G `[PAPER_NO_FOREGROUND]` | 5, 8 |
| B5 | kepadatan: ratusan props kecil (kapak, meja, roti, amfora, obor) | ya | 16 benda | S `[PAPER_EMPTY_FRAME]` | 5 |
| B6 | set pendaratan kita: lapangan hijau kosong, langit abu datar `#cfe0e8` | – | ya | S + G | 5, 7 |
| B7 | darat peta kita: garis-garis sejajar seperti kardus, tidak terbaca sebagai pensil | – | ya | U papan motif | 3 |
| B8 | laut ref: beberapa lapis kartu ombak yang bergoyang + motif pusaran + garis tinta | ya | bidang teal + kurva gelap | S detail + G lapis air | 3, 7 |
| B9 | latar jauh berupa siluet berlapis (kota, tebing, gunung) | ya | kosong/fog | G `[PAPER_FAR_EMPTY]` | 5 |
| B10 | arsitektur interior terbuka (istana tanpa atap) untuk sudut oblik | ya | tidak ada | resep | 4 |
| B11 | latar depan membingkai subjek dari tepi frame, tidak menutupinya (still 5a.3: awan/prop depan sempat menutup pesawat saat mendarat) | ya | menutup | G `[PAPER_FG_COVERS_SUBJECT]` (aktif 2026-12-11: `subject_cover_max` 0,12 dari still f567 Sawerigading, awan di rumput menutup penumpang) | 5 |
| B12 | benang merah antar tingkat (§6.1): stok kertas, motif pulau tujuan, palet lokasi, spesifikasi tokoh + skala kendaraan/penumpang, landmark T-A muncul lagi di T-B, sisi cahaya kunci | ya | pesawat selalu batik kawung (Jawa) ke mana pun tujuannya | G `[PAPER_TIER_CONTINUITY]` (`config/paper_tiers.json` threads, `src/core/paperTiers.ts`) | 5b |
| B13 | awan kertas secukupnya: sedikit, besar, di tepi frame (still 2026-12-11: 12–27 awan per frame T-A, 10–20 % frame, menempel di peta seperti stiker) | ya | 12–27 | G `[PAPER_CLOUD_CLUTTER]` (pita `cloud_share_max`/`cloud_count_max` di paper_quality.json) | 5 |
| B14 | tiap awan punya siluet sendiri (still 2026-12-11: satu bentuk lengkung diulang puluhan kali) | ya | 1 siluet | G `[PAPER_CLOUD_CLONES]` + resep `puffs.jitter` | 5 |
| B15 | laut tetap terbaca air di setiap mood (still 2026-12-11 Sawerigading f195: cahaya `heroik` oranye membuat laut teal jadi hijau zaitun) | ya | hue 90–142° di mood hangat | G `[PAPER_SEA_HUE]` (pita `sea_hue_band`; perbaikan `sea.keep_hue` di paper_map.json) | 5a |
| B16 | tidak ada noda: kapal/kartu ombak yang hanya beberapa piksel di layar terbaca kotoran (still 2026-12-11 T-A: titik hitam di laut) | ya | 134 bintik < 14 px per frame | G `[PAPER_SEA_SPECKS]` (`speck_min_px`, `specks_max`; T-A menyembunyikan lapis laut, laut ukir yang membawa) | 5 |
| B17 | atap rumah peta tidak satu warna per pulau (still 2026-12-11 T-A f36: Jawa = ruam atap merah) | ya | 1 warna atap per region | G `[PAPER_ROOF_MONOTONE]` (`config/paper_map.json roof_mix`: >= 3 material, tak satu pun > 50 %) | 5 |

### C. Permukaan, material, konstruksi kertas
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| C1 | setiap permukaan bermotif cetak (meander, pusaran, bata, batu, kain) | ya | warna rata | S `[PAPER_FLAT_SURFACE]` | 3 |
| C2 | garis tinta (outline + arsir) pada benda dan tokoh | ya | tidak | S rasio tepi tinta | 3 |
| C3 | tekstur gigi kertas (cat air, felt, kardus, kraft) terlihat di 100 % | ya | serat samar, tekstur 512 px | S detail mikro | 3 |
| C4 | beberapa jenis stok kertas dalam satu frame | ya | satu | data `materials.json` | 3 |
| C5 | tepi potong bertebal + offset shadow antar lapis | ya | ada tapi tipis | S + U | 4 |
| C6 | kartu sedikit melengkung/tidak sempurna (buatan tangan) | ya | sempurna lurus | data `imperfection` | 4 |
| C7 | aset tersusun banyak potongan (dayung, tali, pendayung, jendela, ornamen) | ya | kotak + segitiga | U katalog + G jumlah part | 4 |
| C8 | kepala Kirana: silinder faset poligon terlihat, abu tanpa tekstur ("plastik") | – | ya | G segmen min + material wajib bertekstur | 6 |
| C9 | Bangau terbaca sebagai 3 lembar putih, bukan burung | – | ya | U katalog | 4, 6 |
| C10 | potongan putih tipis liar melayang di samping pesawat (T1, T5, strip klip) | – | ya | G `[PAPER_STRAY_CARD]` (kartu tanpa induk/terlalu tipis di frustum) | 2 |
| C11 | ukuran tekstur `TEX = 512` → buram di 1080×1920 | – | ya | G texel density px/px ≥ 1 | 3 |

### D. Tokoh dan akting
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| D1 | wajah tercetak ekspresif (mata ber-putih, alis, janggut, mulut) | ya | cakram hitam kosong | G `[PAPER_FACE_BLANK]` | 6 |
| D2 | tokoh menghadap/3⁄4 ke kamera di shot tokoh | ya | T6 membelakangi | G `[PAPER_FACE_AWAY]` | 6, 8 |
| D3 | akting anggota tubuh (mendayung, memanah, angkat tangan, menunjuk) | ya | duduk diam | G `[PAPER_CAST_STATIC]` | 6 |
| D4 | kerumunan dengan variasi (prajurit, arwah, pelamar) | ya | tidak ada | G anti-klon | 5, 6 |
| D5 | kostum bermotif + warna identitas tokoh | ya | blok warna | data `cast/*.json` | 6 |
| D6 | tokoh terbaca di ukuran frame (≥ 8 % tinggi untuk tokoh utama di shot medium) | ya | ~2 % di travel | G ukuran per jenis shot | 8 |
| D7 | makhluk/hewan khas (domba, sirene, Scylla) dengan siluet kuat | ya | Kancil kotak | U katalog | 4, 6 |
| D8 | desain final Kirana/Kancil/Bangau belum ada | – | – | keputusan user | 6 |
| D9 | teman perjalanan (Kancil, Bangau) terbaca di shot set, tidak tersembunyi di balik Kirana | ya | Kancil 9 % (di belakang punggung Kirana) | G `[PAPER_CAST_TINY]` (tinggi terlihat = kotak layar x bagian tak tertutup; `cast_min_h`) | 5 |

### E. Cahaya, grade, atmosfer, FX
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| E1 | hitam dalam (p5 16) | ya | p5 55 | S `[PAPER_MILKY_BLACKS]` | 7 |
| E2 | saturasi/kroma kaya | ya | 0,55× | S `[PAPER_PALE]` | 7 |
| E3 | lampu praktis (api, obor, jendela) menyinari sekitar + flicker | ya | tidak ada | G `[PAPER_NO_PRACTICAL]` di mood malam | 7 |
| E4 | rim/back light memisahkan subjek dari latar | ya | tidak | S kontras tepi subjek | 7 |
| E5 | bayangan kontak gelap + bayangan jatuh tegas | ya | lembut, kotak bayangan 2048 untuk area ±24 unit | S + G texel bayangan | 7 |
| E6 | partikel: bara, kilau, debu, hujan, daun, burung | ya | tidak | G `[PAPER_DEAD_WORLD]` | 7 |
| E7 | api kertas animasi on-twos, asap spiral kertas | ya | tidak | resep FX | 4, 7 |
| E8 | petir: flash frame + bentuk kertas | ya | ada flash di mood, tanpa bentuk | resep | 7 |
| E9 | haze/kabut kedalaman berwarna per mood | ya | haze hampir mati | S kontras jauh/dekat | 7 |
| E10 | grade per lokasi sesuai color script | ya | blend 2 mood → abu-biru suram | S jarak palet | 7 |
| E11 | renderer `NoToneMapping` + grade buatan; tanpa kurva filmic | – | ya | S rentang tonal | 7 |
| E12 | DOF: pita tajam ref 48 % frame, kita 35 % + blur lebih kuat → detail hilang | – | ya | S profil DOF | 7 |

### F. Kamera dan komposisi
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| F1 | ukuran subjek 25–45 % frame | ya | 10–15 % (pesawat), Kirana tak terbaca | G `[PAPER_SUBJECT_SIZE]` | 8 |
| F2 | variasi ukuran shot (wide, medium, close-up tokoh) | ya | satu jenis | G sebaran ukuran shot | 8 |
| F3 | gerak: push-in pelan, track samping, orbit kecil, crane; satu gerak tegas per shot | ya | glide + crane turun lambat | V kamera %w/s per shot | 8 |
| F4 | kecepatan kamera 18,7 %w/s | ya | 4,2 | V | 8 |
| F5 | komposisi: subjek di sepertiga, bingkai depan di tepi, latar padat di atas | ya | subjek kecil di tengah, kosong | G heuristik komposisi 9:16 | 8 |
| F6 | adaptasi 9:16: gerak vertikal (crane/tilt) menggantikan pan horizontal; zona aman subtitle bawah 22 % | – | belum | G `[PAPER_SUBTITLE_ZONE_BUSY]` | 8 |
| F7 | sudut rendah dramatis untuk makhluk raksasa | ya | tidak | data grammar | 8 |

### G. Transisi
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| G1 | wipe = kartu kertas penuh layar yang MENYAPU (awan, ombak, asap ungu), parallax berlapis, ±0,5 s | ya | blok awan bergerak vertikal | V + U | 8 |
| G2 | tepi wipe kita: pita persegi panjang navy lurus terlihat di frame awal | – | ya | S `[PAPER_WIPE_HARD_EDGE]` | 8 |
| G3 | transisi sambung gerak (kamera menyusuri meja ke lokasi berikut) | ya | tidak | data `transition: travel_sweep` | 8 |
| G4 | pusaran sebagai transisi ke dunia lain | ya | tidak | resep FX | 7, 8 |
| G5 | setiap ganti tingkat = transisi bertanda `tier_out`/`tier_in` (awan menyapu, crane, gapura, kartu judul), tidak pernah potong keras; berlaku juga untuk daftar shot | ya | – | G `[PAPER_TIER_HARD_CUT]` (`config/paper_tiers.json` transitions) | 5b |

### H. Gerak dunia (mikro-animasi)
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| H1 | air selalu bergerak (lapis ombak bobbing, motif bergeser) | ya | statis | G `[PAPER_DEAD_WORLD]` | 7 |
| H2 | kain/layar/bendera berkibar | ya | tidak | resep FX angin | 7 |
| H3 | kawanan (burung, domba, ikan) | ya | tidak | resep `flock` | 7 |
| H4 | flow benda 26 %w/s | ya | 9,7 | V | 7, 8 |
| H5 | pop-up/ink-in kita terjadi tapi kecil dan jauh → tidak terbaca | – | ya | U + G ukuran pop-up di frame | 5 |

### I. Audio
| # | temuan | ref | kita | cek | fase |
|---|---|---|---|---|---|
| I1 | digerakkan musik orkestral (flatness 0,023), bukan ambience | ya | hanya bed + SFX | G `[PAPER_NO_SCORE]` | 7b |
| I2 | bobot sub-bass 46 % energi | ya | 19 % | V spektrum | 7b |
| I3 | arc dinamik (lembah −34 dB di dunia arwah, puncak di klimaks) | ya | datar | V kurva loudness vs beat | 7b |
| I4 | stereo lebar (−2,8 dB) | ya | −4,4 dB | V | 7b |
| I5 | SFX disinkron ke kejadian (petir, panah, ombak) | ya | sinkron ke ink/pop-up saja | G sinkron kejadian | 7b |
| I6 | cut di ketukan musik | ya | – | V | 7b |
| I7 | narasi kita (ElevenLabs) + ducking + subtitle harus menyatu dengan skor | – | belum diuji di travel | G ducking | 9 |

### J. Teknis render dan encode
| # | temuan | bukti | cek | fase |
|---|---|---|---|---|
| J1 | `antialias: false` tanpa FXAA/SMAA/TAA → tepi bergerigi + kilau di tepi tipis | `TravelLab.tsx:88`, `PaperLab.tsx:452` | S aliasing tepi | 7 |
| J2 | `TEX = 512` untuk tekstur kertas | `paperWorld.ts:61` | G texel density | 3 |
| J3 | shadow map 2048 untuk kotak ±(dist×1,2) → bayangan lembek/terputus | `paperTravel.ts` | G texel bayangan | 7 |
| J4 | klip T2 skala 0,5 → detail tidak bisa dinilai; T1 skala 1 tapi DOF menutupi | – | aturan tier: probe detail di skala 1 | 1 |
| J5 | anggaran render CPU (SwiftShader): 2–3 s/frame di skala 0,5 sekarang; scene padat akan berat | run 47653691901 | G `[PAPER_RENDER_BUDGET]` | 4 |
| J6 | encode final 7 Mbps: tekstur padat + grain bisa pecah blok | belum diuji | V tes encode | 9 |
| J7 | 53 warna hex + 30+ konstanta gaya di kode inti | audit | G `[PAPER_HARDCODED_LITERAL]` | 2 |

### K. Proses (mengapa hasil jelek bisa sampai ke cloud)
| # | temuan | cek | fase |
|---|---|---|---|
| K1 | target diambil dari aturan repo papercraft, bukan dari analisis referensi (tahap S0 dilewati) | fase 0 wajib sebelum kode | 0 |
| K2 | gate T0 hanya geometri → "PASS" untuk hasil sampah | gate kualitas §3 | 1 |
| K3 | tidak ada storyboard/animatik: langsung kode → render | tahap `board` (still per beat dari data) | 8 |
| K4 | aset tidak pernah direview sendiri (katalog) sebelum dipakai di adegan | lembar katalog T1 | 4 |
| K5 | lembar review tanpa frame referensi berdampingan (travel belum punya ref_frames) | ref lokal berdampingan di sheet (tidak di-commit) | 0, 1 |
| K6 | placeholder ikut T1/T2 | aturan prinsip 6 + G | 6 |
| K7 | fixture tanpa shot list/beat; rute dipilih bebas | fixture v2 dari beat sheet | 9 |
| K8 | tidak ada snapshot still yang disetujui untuk regresi | `approved/` + `look_compare` drift | 9 |
| K9 | satu agen menebak sendiri; tidak ada checklist referensi tertulis sebelum membangun | REF_ANALYSIS + checklist 92 temuan ini | 0 |
| K10 | tulang punggung episode (user 2026-12-12): episode 1 dibuka di studio Kirana (sekali saja), episode berikutnya berangkat dari dongeng terakhir (world state) lalu A > B > C | ya | tidak ada | G `[PAPER_OPENING_MISSING]` `[PAPER_OPENING_STUDIO_REUSE]` `[PAPER_OPENING_DEPART_MISMATCH]` (sheet `opening`) | 9 |

### L. Kesiapan SKILL lintas-LLM
| # | temuan | cek | fase |
|---|---|---|---|
| L1 | belum ada kontrak data (scene/style/resep/cast/musik) yang terdokumentasi | skema JSON + contoh | 10 |
| L2 | belum ada pustaka aset/motif/tipologi yang bisa ditambah lewat JSON | `[PAPER_RECIPE_SCHEMA]` | 2–5 |
| L3 | belum ada uji "agen baru" (LLM lain membuat fixture hanya dari SKILL.md) | uji penerimaan | 10 |
| L4 | gate harus punya `--self-test` dan pesan `FIX:` yang bisa diikuti model lemah | konvensi | semua |
| L5 | determinisme: seed per scene, tanpa `Math.random`/jam dinding | G yang sudah ada + lint | 2 |

### M. Temuan baru selama eksekusi (2026-12-07)
| # | temuan | bukti | tindakan |
|---|---|---|---|
| M1 | literal warna di engine 140 + 2 blok konstanta (audit lama bilang 53) | `qa_paper_lint.mjs` | fase 2 harus menurunkan ke 0 |
| M2 | lock dengan `--paths "a b c"` (satu string) tersimpan sebagai satu path → tidak memblok siapa pun | lock `prop-readability-gate` | diperbaiki `agent_guard.py` `[LOCK_PATHS_JOINED]`, L-CLA-009 |
| M3 | kecepatan kamera T0 (43 %w/s, kamera rendah) vs klip T2 (4,2 %w/s) berbeda jauh: T0 mengukur di jarak subjek, tanah lebih jauh | `qa_paper_travel --quality` vs `video_bench` | **SELESAI 2026-12-07**: T0 = aliran grid bidang laut yang diproyeksikan (28,4 %w/s); `video_bench` `camera_tex_pct_w_s` = median aliran di 30 % piksel bertekstur (klip 13,4, ref 19,37); gate `PAPER_CAMERA_SPEED` memakai metrik itu. Sisa temuan nyata F4 → fase 8: T0 rendah 1,47× ref, klip lama 0,69× |
| M4 | media gate belum otomatis setelah unduh still/klip | `check_and_render.py` dikunci muse | **SELESAI 2026-12-07**: `lab.json media_gate: true` → `check_and_render` `lab_media_gate()` menjalankan `qa_paper_media.py` setelah unduh still/klip, putusan dicatat di `lab_trigger.json`/`clip_trigger.json` (`media_gate.json`); aturan detail bertanda `needs_scale_1` di `paper_quality.json` dilewati di bawah skala 1 dan dilaporkan `[PAPER_MEDIA_DETAIL_SKIPPED]` (J4) |
| M5 | gambar referensi lain sempat ter-commit (9 file) | §6.5 | selesai fase 0.1, guard `[REF_FRAMES_COMMITTED]` |
| M6 | C10 ternyata bug perakitan, bukan sudut: Bangau = 4 kartu lepas (leher 0,45 di depan badan, sayap 0,2 di luar badan); pesawat = 3 potong (winglet 0,4 dari sayap) dan **terbang mundur** (ujung runcing di −z, gerak +z); "dihedral" memutar sayap di bidangnya sendiri | `checkRigParts` pada kode lama: 4 / 3 potong | diperbaiki (`buildPlaneRig`/`buildBangau`), gate `[PAPER_PART_DETACHED]`, L-CLA-011 |
| M7 | `[PAPER_STRAY_CARD]` mengukur kotak seluruh mesh: keel di bawah sayap ikut terhitung, dua ujung kecil yang terlihat dianggap satu irisan panjang | probe | ukur bagian yang TERLIHAT (sampel luas, oklusi rig sendiri, sisi pendek ≤ 2 % tinggi frame) |
| M8 | aturan "far ≥ 3 x jarak subjek" mustahil dipenuhi kamera oblique 26°: baris atas frame menyentuh tanah di ~2,7 x | `--hits`, self-test oblique | probe memakai jangkauan lensa (L-CLA-015) |
| M9 | J5 menjanjikan `[PAPER_RENDER_BUDGET]` tetapi gatenya tidak ada; set pendaratan tumbuh ke 727 draw | probe draws | gate + plafon di `paper_quality.json` (L-CLA-018); instancing set → fase R/8 bila bench membuktikan draw mahal |
| M10 | `[PAPER_ASSET_SIMPLE]` menghitung mesh setelah bake (= jumlah warna) → tidak akan pernah lolos | rumah 16 bagian terbaca 3 | `userData.paperParts` (L-CLA-019) |
| M11 | papan resep T1 memakai warna kertas polos untuk peran `region:` (atap krem yang tak muncul di shot mana pun) | run 47705473790 | `boardRegion` + `[PAPER_BOARD_REGION_MISSING]` (L-CLA-020) |
| M12 | uji agen baru fase 10: tujuan Bali (manik_angkeran) dan batu_menangis gagal `[PAPER_FAR_EMPTY]` (bagian jauh 0,014–0,024 < 0,03) dari lembar mana pun; toba/sawerigading/malin_kundang lolos | sapuan tujuan `--quality` | celah dressing B9 per tempat (fase 5), bukan lembar; dicoba siluet cakrawala di atas laut dan baris cakrawala berparameter, keduanya memperburuk -> dibatalkan. SKILL.md menyebutnya sebagai kode tanpa perbaikan lembar |

---

## 3. Arsitektur sasaran: "Style Pack" berbasis data

```
config/paper_style/<style_id>/          <- SATU paket gaya (data saja), dipilih oleh scene/episode
  look.json        grade (kurva filmic), lensa/DOF, pita metrik target (§1.1), partikel default, AA
  lights.json      rig per mood: key/fill/rim, lampu praktis, kabut, volumetrik
  color_script.json  palet per jenis lokasi/beat + aturan transisi warna
  camera.json      grammar shot (track_alongside, push_in, orbit_reveal, crane_down, low_hero, close_face,
                   sweep_transition) + pita (fov, pitch, jarak, ukuran subjek, %w/s) + komposisi 9:16 + zona subtitle
  transitions.json wipe kartu (awan, ombak, asap, pusaran), sweep dunia, dissolve; durasi + lapis parallax
  motifs.json      pustaka motif cetak (parameter generator, bukan gambar)
  materials.json   permukaan -> motif + palet + tinta + stok kertas + serat + tepi potong + ketidaksempurnaan
  recipes/*.json   aset kit-of-parts (arsitektur, kendaraan, flora, batu, air, langit, FX, makhluk)
  dressing/*.json  aturan dressing per tipologi (kepadatan per lapis, klaster, props pahlawan, occluder, siluet jauh)
  cast/*.json      lembar tokoh (proporsi, kostum bermotif, wajah + ekspresi, rig sendi, pose/aksi)
  score.json       skor musik: tema, instrumen (gamelan + orkestra sintetis CC0), arc per beat, ketukan cut
config/paper_map.json + paper_world_state.json   (ada) peta Nusantara + posisi channel
src/lab/paperworld/*.json                         fixture uji (bukan episode)
```

Mesin (kode generik, `src/core/paper*.ts`, milik `claude`):

| modul | tugas | status |
|---|---|---|
| `paperStylePack.ts` | muat + validasi paket, gabung default ← paket ← override scene | baru |
| `paperPrint.ts` | generator motif prosedural deterministik → atlas tekstur resolusi tinggi (≥ 2048, mip) | baru |
| `paperRecipe.ts` | perakit aset dari resep: lapis kartu bertebal, tepi potong, offset shadow, lengkung, bagian berulang, instancing | baru |
| `paperDressing.ts` | dressing berlapis + siluet jauh + occluder depan + jalur kosong subjek, seed, tanpa tabrakan | baru |
| `paperCharacter.ts` | boneka potong: wajah cetak + ekspresi + kedip/mulut, kostum, sendi, aksi, hadap kamera | ganti `paperPuppet`/`paperAnimal` |
| `paperFx.ts` | air berlapis, api, asap, hujan, petir, bara/kilau, angin kain, kawanan, pusaran | baru (pakai vendor `paperCraftLife`) |
| `paperLightRig.ts` | rig per mood + praktis + rim + kabut; kurva filmic; AA (SMAA/FXAA) | ubah `paperMood`/`paperAtmos`/lensa |
| `paperShot.ts` | grammar kamera + komposisi 9:16 + transisi | ganti kamera `paperTravel` |
| `paperBeats.ts` | beat sheet → shot list → kejadian per shot (aksi tokoh, FX, SFX, musik) | baru |
| `paperScore.ts` + `scripts/paper_score.py` | skor dari `score.json` (synth CC0), cut di ketukan, arc dinamik | baru |
| `paperTravel.ts` | perjalanan = rangkaian beat di dunia menyambung | refaktor besar |

Kontrak untuk LLM produksi: menulis `scene.json` (beat, lokasi, rute, tokoh, aksi, mood, shot semantik) + memilih
`style_id`. Aset baru = resep JSON baru (divalidasi). Tidak menulis kode.

## 4. Gate kualitas (pita = rasio terhadap referensi, disimpan di `look.json`, bukan di kode)

Still T1 (`look_compare.py` diperluas, skala 1): `[PAPER_DETAIL_LOW]` ≥ 0,7× · `[PAPER_FLAT_SURFACE]` ≥ 0,6× ·
`[PAPER_PALE]` 0,8–1,2× · `[PAPER_MILKY_BLACKS]` p5 ≤ 1,5× · `[PAPER_EMPTY_FRAME]` ≤ 0,3 · profil DOF pita tajam
0,8–1,2× · `[PAPER_WIPE_HARD_EDGE]` · `[PAPER_COLOR_SCRIPT_FLAT]` · aliasing tepi.

Probe T0 (tanpa WebGL): `[PAPER_SUBJECT_SIZE]` · `[PAPER_DEPTH_LAYERS]` ≥ 4 · `[PAPER_NO_FOREGROUND]` ·
`[PAPER_FAR_EMPTY]` · `[PAPER_FACE_AWAY]` · `[PAPER_FACE_BLANK]` · `[PAPER_CAST_STATIC]` · `[PAPER_DEAD_WORLD]` ≥ 2 ·
`[PAPER_NO_PRACTICAL]` · `[PAPER_STRAY_CARD]` · `[PAPER_SHOT_NO_BEAT]` · `[PAPER_SUBTITLE_ZONE_BUSY]` ·
`[PAPER_CAMERA_SPEED]` · texel density tekstur/bayangan.

Statis: `[PAPER_HARDCODED_LITERAL]` · `[PAPER_RECIPE_SCHEMA]` · `[PAPER_NO_SCORE]` · determinisme.

Klip T2 (`video_bench` + audio): kamera/flow 0,7–1,3× · cut-di-ketukan · spektrum (sub-bass ≥ 0,7×) · arc loudness ·
lebar stereo · `[PAPER_RENDER_BUDGET]` (ms/frame dari log cloud).

---

## 5. Fase eksekusi

| fase | isi | keluar (terukur) | sesi |
|---|---|---|---|
| 0 | 0.1 amankan frame referensi (§6.5); `scripts/ref_scan.py` + `REF_ANALYSIS.md` (17 shot: waktu, kejadian, sudut, ukuran subjek, gerak, transisi, cahaya, palet, lapis) + `ref_bench_odyssey.json` + terjemahan Nusantara per shot | tabel 17 shot lengkap; skrip mengulang angka §1.1 | 1 |
| 1 | gate kualitas §4 (still + probe) dengan self-test; jalankan pada T1/T2 lama → harus GAGAL di semua temuan yang relevan | ≥ 30 temuan §2 tertangkap otomatis | 1–2 |
| 2 | Style Pack loader + skema; pindahkan semua literal; perbaiki C10 (kartu liar) | `[PAPER_HARDCODED_LITERAL]` = 0 (blok); render identik | 1–2 |
| 3 | `paperPrint` ~24 motif Nusantara + material berlapis + atlas ≥ 2048 | papan motif T1 lolos detail/flat; user setuju | 2 |
| R | kecepatan render R1–R6 (§6.4), diukur dengan job benchmark yang sama | ≥ 3× lebih cepat, gratis | 1–2 |
| 4 | `paperRecipe` + katalog aset (≥ 20 resep: arsitektur 6 wilayah, pesawat kertas, perahu, pinisi, flora, batu, ombak, awan, asap, api, makhluk) + anggaran render | lembar katalog T1 disetujui; budget aman | 2–3 |
| 5 | `paperDressing` + dunia diorama menyambung + ink-in di atas diorama padat | empty/depth/foreground/far lolos di semua probe | 2 |
| 5a | peta Nusantara raksasa berbasis chunk (§6.2): data pulau/wilayah/pin, `paperWorldChunks`, LOD, ink-in per chunk | chunk/seam/budget lolos; satu pulau memuat ≥ 10 pin | 2–3 |
| 5b | directing 3 tingkat (§6.1): transisi `tier_in/tier_out`, benang merah antar tingkat | `[PAPER_TIER_CONTINUITY]` lolos; board 3 tingkat disetujui | 1–2 |
| 6 | `paperCharacter` + sistem mengusulkan 3 varian per tokoh (Kirana, Kancil, Bangau) dari data → still → user memilih → aksi | face/away/static lolos; close-up disetujui | 2 |
| 7 | cahaya/grade/AA/FX (air, api, asap, hujan, petir, partikel, angin, kawanan, pusaran) | pale/blacks/dead-world/DOF/aliasing lolos di 4 mood | 2 |
| 7b | skor musik per dongeng/wilayah (§6.3) + SFX kejadian + arc + stereo | no-score/spektrum/arc/stereo lolos | 1–2 |
| 8 | `paperBeats` + `paperShot` + transisi + travel ulang; tahap board (still per beat) sebelum klip | board disetujui; T2 kamera/flow 0,7–1,3× | 2–3 |
| 9 | fixture v2 tiga tingkat (Jawa T-A → laut → Sumatra T-A → tiba T-B → masuk dongeng T-C, 6–8 beat, ~20–30 s, narasi + subtitle + skor) → T2 per bagian → T3; tes encode; snapshot `approved/` | user menilai "setara referensi"; semua gate hijau | 1–2 |
| 10 | SKILL lintas-LLM + uji agen baru | agen lain membuat fixture baru hanya dari SKILL.md, gate hijau | 1 |

Perkiraan 24–32 sesi. Setelah fase 2, fase R/3/4/6/7b bisa paralel antar agen (file terpisah, lock per area).

## 6. Keputusan user (dijawab 2026-12-07) dan akibatnya ke rencana

| # | keputusan user | akibat ke rencana |
|---|---|---|
| 1 | Oblik seperti referensi, boleh dicampur dengan benang merah | **Directing 3 tingkat** §6.1; kamera oblik di tingkat 1 |
| 2 | Ikut rekomendasi | dunia diorama menyambung; tidak ada panggung kosong terpisah |
| 3 | Montase bercerita YA; peta harus SANGAT besar seperti peta dunia, satu pulau memuat banyak dongeng dan kaya elemen | **Peta raksasa berbasis chunk** §6.2 (fase 5a) |
| 4 | Sistem yang mengusulkan desain tokoh | fase 6: sistem membuat 3 varian per tokoh dari data → still → user memilih |
| 5 | Musik dibuat sistem, sangat sesuai dengan cerita/dongengnya | **Skor per dongeng** §6.3 (fase 7b) |
| 6 | Cari cara paling cepat di GitHub Actions, lebih cepat dari shard | **Fase R kecepatan render** §6.4, sebelum aset padat (fase 4) |
| 7 | Frame referensi yang bermasalah: amankan | fase 0 langkah 0.1 §6.5 |

### 6.1 Directing 3 tingkat (benang merah antar gaya)

| tingkat | kapan | gaya kamera | dunia | transisi keluar |
|---|---|---|---|---|
| T-A Antar-pulau / jarak jauh | pindah pulau atau pindah jauh di satu pulau | oblik 20–45°, subjek 25–45 %, track/push seperti referensi; reveal tinggi tetap oblik | peta diorama raksasa (laut berlapis, pulau padat) | kartu kertas menyapu (awan/ombak/kabut) saat tiba di titik tujuan |
| T-B Tiba di pulau / world-building | sampai di titik dongeng | lebih dekat dan lebih rendah (oblik 10–25°), wide → medium, kamera menyusuri lanskap pulau (desa, sawah, hutan, pantai, gunung) | chunk pulau resolusi tinggi di sekitar pin dongeng | "masuk" ke dunia dongeng: dolly menembus gapura/pintu/rumpun, atau kartu judul dongeng |
| T-C Dunia dongeng | adegan cerita | dunia 3D paperworld yang sudah dituning (sejajar mata, `STYLE_CARD_paperworld3d`) | set dongeng | keluar kembali ke T-B/T-A saat cerita pindah jauh |

Benang merah yang wajib sama di ketiga tingkat (gate `[PAPER_TIER_CONTINUITY]`): stok kertas + motif wilayah,
palet color-script lokasi, kostum/wajah tokoh, landmark yang terlihat di T-A muncul lagi di T-B, arah cahaya,
dan kendaraan (pesawat kertas) yang sama skalanya relatif terhadap tokoh. Setiap pergantian tingkat = transisi bertanda
(`transition: tier_in | tier_out`), tidak pernah potong keras.

### 6.2 Peta Nusantara raksasa (keputusan #3)

- Skala: setiap pulau besar adalah dunia sendiri. Jawa/Sumatra/Kalimantan/Sulawesi/Papua masing-masing memuat
  puluhan pin dongeng + wilayah budaya (bukan satu titik per pulau). Contoh Jawa: Timun Mas, Sangkuriang, Roro Jonggrang,
  Lutung Kasarung, Jaka Tarub, Ande-Ande Lumut, Keong Mas, Baru Klinting... (daftar diverifikasi di fase 5a).
- Data: `config/paper_world/` → `islands/<pulau>.json` (garis pantai detail, relief, sungai, danau, gunung)
  + `regions/<wilayah>.json` (budaya, arsitektur, motif, flora, palet, mood dasar) + `pins/<dongeng>.json`
  (lokasi, landmark khas, set dongeng, musik tema, warna) + `chunks/` dibangkitkan, tidak ditulis tangan.
- Mesin `paperWorldChunks.ts`: dunia dibagi chunk; hanya chunk dalam frustum (+ margin) dibangun, LOD 3 tingkat
  (siluet jauh / instanced menengah / resep penuh dekat), seed per chunk = id chunk → deterministik dan reprodusibel.
  Kepadatan dari `dressing/*.json` per wilayah, jadi pulau "kaya elemen seperti referensi" tanpa kerja manual.
- `paper_world_state.json` menyimpan posisi dalam koordinat dunia raksasa + chunk yang sudah "bertinta" (ink-in tetap).
- Gate: `[PAPER_PIN_UNKNOWN]`, `[PAPER_CHUNK_EMPTY]` (kepadatan chunk < pita), `[PAPER_CHUNK_SEAM]` (sambungan antar
  chunk terlihat), budget objek per frame.

### 6.3 Skor musik per dongeng (keputusan #5)

- `config/paper_score/` → palet instrumen per wilayah (gamelan Jawa/Bali, talempong Minang, sasando NTT, kolintang
  Minahasa, sape' Dayak, tifa Papua, angklung Sunda, suling...) + motif tema per dongeng + arc per beat (tenang → tegang →
  klimaks → lega) + tempo yang menentukan ketukan cut.
- Sumber: synth prosedural (`scripts/audio_core/gamelan_synth.py` diperluas, CC0 karena dibuat sendiri) + sampel
  CC0 Freesound bila ada; NIHIL lisensi selain CC0.
- Pemilihan otomatis: dongeng → wilayah → palet instrumen + tema; mood beat → intensitas/orkestrasi; durasi shot
  diselaraskan ke ketukan.
- Gate: `[PAPER_NO_SCORE]`, `[PAPER_SCORE_REGION_MISMATCH]` (instrumen bukan dari wilayah dongeng tanpa alasan di data),
  `[PAPER_CUT_OFF_BEAT]`, spektrum/arc/stereo §4.

### 6.4 Fase R: kecepatan render di GitHub Actions (keputusan #6)

Fakta terukur/terverifikasi:
- Run 47653691901: job shard 2,5–4 menit untuk 45 frame skala 0,5; ~1,5 menit di antaranya SETUP (`npm ci`, cache browser,
  **`bundle()` webpack dijalankan ulang di SETIAP shard**: `scripts/render-ci.mjs:100`).
- Render memakai `gl: "swangle"` (SwiftShader, CPU) karena runner standar tanpa GPU.
- Runner GPU GitHub (Linux 4-core, $0,07/menit) hanya untuk organisasi paket Team/Enterprise, berbayar per menit,
  kuota menit gratis tidak berlaku ([docs](https://docs.github.com/en/billing/reference/actions-runner-pricing),
  [larger runners](https://docs.github.com/en/actions/concepts/runners/larger-runners)).

Langkah, urut dari yang paling murah (setiap langkah diukur dengan job benchmark yang sama, `scripts/render_bench`):
| R# | cara | perkiraan hasil | biaya |
|---|---|---|---|
| R1 | **Bundle sekali**: job `prepare` membuat bundle Remotion + `node_modules` cache → artefak; shard hanya unduh + render | setup per shard 1,5 menit → ~0,3 menit | gratis |
| R2 | **Isi seluruh kolam**: shard adaptif sampai jumlah slot kosong (hingga 38), bukan dibatasi 20 | ~1,9× lebih cepat saat kolam kosong | gratis |
| R3 | **Benchmark backend GL** di runner: `swangle` vs `swiftshader` vs ANGLE→Mesa llvmpipe (multi-thread; laporan pihak ketiga 24 s → 6 s untuk satu frame three.js, perlu display virtual) | belum diketahui, diukur | gratis |
| R4 | **Biaya per frame**: profil per pass (bayangan, DOF taps 40, AO, partikel); instancing, atlas tekstur, bayangan statis dipanggang, LOD chunk, DOF/AO setengah resolusi | target ≤ 2× biaya sekarang walau scene padat | gratis |
| R5 | **Concurrency tab per runner**: ukur 1/2/3/4 tab Chromium per runner 4 vCPU | mungkin +20–50 % | gratis |
| R6 | **Tier pratinjau**: T1 tata letak di skala 0,5 tanpa DOF; detail hanya di probe skala 1 | T1 jauh lebih murah | gratis |
| R7 | (opsional, keputusan user) organisasi Team + runner GPU | GPU nyata, kemungkinan 5–20× per frame | berbayar |

**Aturan kualitas-dulu (user 2026-12-07: "jangan dipangkas sampai level jelek"):** setiap optimasi R3–R6 hanya
diterima kalau frame hasilnya setara frame tanpa optimasi pada probe yang sama: `look_compare` semua dimensi dalam pita,
SSIM ≥ 0,98 dan ΔE00 rata-rata ≤ 1,5 terhadap still acuan skala 1 (gate `[PAPER_OPT_QUALITY_LOSS]`). Optimasi yang
menurunkan detail, DOF, bayangan, AA atau partikel di bawah pita DITOLAK walaupun lebih cepat. R1/R2/R5 tidak
menyentuh gambar (hanya setup/paralelisme). R6 (pratinjau murah) hanya untuk tata letak T1, tidak pernah untuk penilaian
kualitas atau render final.

Keluar fase R: waktu dinding render 20 s video 1080×1920 diukur sebelum/sesudah; target ≥ 3× lebih cepat dari sekarang
tanpa biaya. Fase R dikerjakan sebelum fase 4 agar scene padat tidak memperlambat semua agen (muse/agy ikut untung:
R1/R2/R5 berlaku untuk semua render repo).

### 6.5 Mengamankan frame referensi (keputusan #7)

- 0.1 `git rm --cached` folder `docs/style_lab/paperworld/ref_frames/` + gambar/referensi pihak ketiga lain yang
  ter-commit (audit `git ls-files` untuk png/jpg/mp4 dari referensi), pindahkan ke folder lokal yang di-ignore
  (`local/ref/`), ubah `lab.json`/gate agar membaca jalur lokal lewat env `PAPER_REF_DIR` dan melewati cek frame
  referensi dengan pesan jelas bila folder tidak ada (agen lain tidak rusak).
- Gate `[REF_FRAMES_COMMITTED]` di pre-push: menolak file di `ref_frames/` atau `ref_scan/`.
- **Status 2026-12-07: SELESAI.** 9 file (7 `ref_frames/*.png`, `asli_contact_sheet_30s.png`,
  `perbandingan_asli_vs_kloning.png`) dipindah ke `local/ref/paperworld/` (gitignored `local/`); `lab.json ref_frames`
  menunjuk ke sana (jalur di config, bukan env); `qa_paperworld` `[PAPER_REF_COMMITTED]` + `[PAPER_REF_LOCAL_MISSING]`
  (report-only); `agent_guard.py` `[REF_FRAMES_COMMITTED]` di commit-msg/pre-push/CI untuk `local/**`, `**/ref_frames/**`,
  `**/ref_media/**`, `**/ref_scan/**` (+ daftar tambahan `third_party_media` di config); lesson L-CLA-008.
- Catatan jujur: file lama tetap ada di riwayat git publik. Menghapusnya dari riwayat butuh tulis-ulang riwayat +
  force push, yang dilarang aturan repo; hanya dilakukan bila user memutuskan secara eksplisit.

## 7. Aturan kerja di sesi eksekusi
- Baca: `AGENTS.md`, `comms/README.md`, skill `style-lab`, file ini, `STYLE_CARD_paperworld3d.md`.
- `AGENT_ID=claude`; lock area bersama; log `comms/claude.md`; stage path sendiri.
- Job cloud: izin user, lewat `check_and_render.py`.
- Satu fase per putaran review; bukti = angka + still berdampingan dengan referensi lokal.
- Katalog §2 adalah checklist hidup: setiap temuan ditandai `gate:`, `angka:` atau `selera:` saat ditutup.
