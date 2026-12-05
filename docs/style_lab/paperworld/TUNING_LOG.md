# TUNING LOG: paperworld3d

Parameter file: `config/looks.json` -> `engine_looks.paper_diorama3d` (v0.1.0, lookdev) · Probe set: `lab.json` (7 probe, fixture `PaperLabFixture`, `src/lab/paperworld/`) · Reference frames: `ref_frames/01..07` (dipilih 2026-12-05)
Perintah satu iterasi: `python scripts/check_and_render.py --stage lab-stills --lab paperworld [--sweep <file>] --ref <branch>` lalu `look_compare.py --ref docs/style_lab/paperworld/ref_frames --ours <stills> --json ...`
Reference benchmark: `ref_bench_galeri.json` · Baseline 2,5D: `baseline_25d_bench.json`, `baseline_25d_look.json`

| id | date | dimension | hypothesis | parameter group (old -> new) | metrics before -> after | verdict | who |
|---|---|---|---|---|---|---|---|
| T000 | 2026-12-05 | baseline (2,5D, frame sampel merata, bukan probe berpasangan) | - | - | motion: flow 3,1 vs ref 29,7 %w/s (x0,11), kamera 2,0 vs 18,1; parallax 0,94 vs 0,93. look: luma_p99 231 vs 211 HIGH, contrast_std 51 vs 37 HIGH, sharpness 999 vs 180 HIGH, edge_density 0,074 vs 0,043 HIGH, vignette 0,83 vs 1,04 LOW, grain 4,2 vs 1,4 HIGH; saturasi, warmth, luma p50, depth_ratio OK | - | Claude |
| T001 | 2026-12-05 | baseline 3D berpasangan (engine v0.1.0, 7 probe, run 47543467327) | - | - | tone p1 16 vs 43 LOW, p50 110 vs 141 LOW, p99 201 vs 213 OK, kontras 53 vs 44 OK; saturasi 0,36 vs 0,46 LOW; warmth 0,10 vs 0,19 LOW; sharpness/edge OK; depth 3,9 vs 3,5 OK; vinyet 0,87 vs 1,11 LOW; grain 3,3 vs 1,8 HIGH | - | Claude |

| T002 | 2026-12-05 | tone | hitam terangkat + exposure naik membawa p1/p50 ke pita | grade.lift 0.05 -> 0.14 (exposure 1.25/1.4: MATI, lihat catatan) | p1 16 -> 38,9 (ref 43, OK); p50 110 -> 123 (ref 141, OK); kontras 52,9 -> 47,4 OK; saturasi 0,36 -> 0,27 (sudah LOW sebelumnya) | SIMPAN lift 0.14; exposure = bug | Claude |
| T003 | 2026-12-06 | colour | saturasi + tint hangat mengembalikan warna yang hilang karena lift | grade.saturation 1.0 -> 1.45; warm_shadows [0.015,0,-0.02] -> [0.03,0.01,-0.03]; warm_highlights [0.02,0.008,-0.03] -> [0.045,0.015,-0.055] | saturasi 0,27 -> 0,365 (ref 0,46, OK); warmth 0,087 -> 0,13 (ref 0,19, OK); tone tetap OK | SIMPAN (mata: lebih hangat, lebih dekat ref) | Claude |
| T004 | 2026-12-06 | light (vinyet) | ref sudutnya tidak lebih gelap dari tengah | vignette.strength 0.28 -> 0.0 | vinyet 0,864 -> 0,984 (ref 1,107, OK) | SIMPAN | Claude |
| T005 | 2026-12-06 | grain | grain kita = serat + film; kurangi film | grain.amount 0.010 -> 0.004 (0 juga diuji: 2,54 OK) | grain 3,01 -> 2,68 (ref 1,76, OK) | SIMPAN (0.004 = selera: sisa butir film) | Claude |
| T006 | 2026-12-06 | light (bloom) | threshold lebih rendah memunculkan highlight | bloom.threshold 0.85 -> 0.6, intensity 0.35 -> 0.6 | highlight_share 0 -> 0; saturasi 0,365 -> 0,359 (keluar pita) | BATALKAN | Claude |
| T007 | 2026-12-06 | tone | exposure (sekarang hidup) mengangkat nada tengah | grade.exposure 1.0 -> 1.15 | p50 123 -> 131 (ref 141); p99 206 -> 212; tidak ada yang keluar pita | SIMPAN | Claude |
| T008 | 2026-12-06 | material + dof (+ cek gabungan) | serat lebih kuat terbaca kertas; tepi tebal; DoF | base = gabungan T002-T007; fibre 0.10/0.010 -> 0.16/0.016; edge.depth_scale 1.6 (diuji); dof.c_inf 5/14 (diuji) | base gabungan: 13/13 metrik global DALAM pita; fibre16 palette_overlap 0,64 -> 0,68, lain tetap; edge16 menghapus WAJAH (bug); dof05 grain keluar pita | SIMPAN fibre16 (mata+angka); BATALKAN edge16 (bug -> cek baru), dof tetap | Claude |
Catatan:
- Baseline membandingkan frame sampel merata dari dua video berbeda isi; angka detail/grain dipengaruhi kompresi referensi (540x960, ~1 Mbps). Baseline berpasangan (probe vs frame referensi sejenis) dibuat saat set probe 3D ada.
- Urutan dimensi dari baseline: motion (9x terlalu lambat), light (vignette, kontras), tone, material, grain.

- 2026-12-05 (Claude Opus 5.5): engine 3D v0.1.0 + fixture + probe + gate T0 (`qa_paperworld`, `qa_paperlab_framing`, `qa_continuity`) selesai dan hijau LOKAL. Belum ada satu frame 3D pun yang dirender: T001 (baseline berpasangan) menunggu job still cloud pertama, yang butuh kode ada di GitHub (lihat LLM_COMMS).
- Urutan dimensi DIUBAH atas aturan user ("jangan render video sampai grid sempurna"): dimensi still dulu (cahaya, nada, material, DoF, grain), gerak TERAKHIR lewat klip T2. Gate `[CLIP_GRID_NOT_GREEN]` menegakkannya.
- F001 (perbaikan fixture, bukan look): run pertama 47542716175 (engine mentah) memperlihatkan tokoh 97 % tinggi frame di close-up, portal tertutup kepala, kartu terpotong. Jadi cek `[PAPER_HERO_SCALE]` `[PAPER_SUBJECT_CROPPED]` `[PAPER_SUBJECT_OCCLUDED]` (qa_paperlab_framing) lalu kamera/posisi diperbaiki. Teks kartu meluber di font Linux: auto-fit `[PAPER_CARD_TEXT_FIT]`.
- Waktu nyata: job still 7 probe = 156-203 s dinding (~10 s/still di runner, sisanya npm ci + bundle).
- T002 (run 47544207977, 8 min dinding untuk 6 varian x 7 probe): `grade.exposure` tidak berefek (piksel identik) karena ToneMappingEffect postprocessing mengabaikan `toneMappingExposure`. Perbaikan: `PaperExposureEffect` (linear, sebelum tone map). Cek baru `[SWEEP_DEAD_PARAM]` (check_and_render lab stage) menangkap kasus ini pada data T002. Mata: varian lift 0.14 lebih pucat/susu; saturasi jadi iterasi berikut.
- T003 (run 47545581059, 9 min dinding): exposure terbukti hidup lagi (e115: p50 123 -> 130).
- T004-T007 satu job (run 47546557966, 13 min dinding), satu grup per varian, keputusan per dimensi. Kombinasi diverifikasi di T008 (varian base).
- T008 (run 47547917784, 8 min): angka tidak melihat wajah yang hilang; mata yang menemukan. Jadi cek `[PAPER_FACE_BURIED]` (qa_paperlab_framing, stres depth_scale 0.5/1/1.6/2/4); cek pertama mengukur salah (AABB dunia membengkak karena yaw), diperbaiki ke ruang kepala, lalu dibuktikan gagal pada kode lama dan lulus pada kode baru.
- Per-probe (base T004): malam terlalu terang dan hangat (p50 111 vs 74, warmth +0,16 vs -0,14), pintu transisi tidak menyala hangat. Selisih probe lebar/close-up kebanyakan isi set (kaleng biru vs kota krem), dinilai mata.
