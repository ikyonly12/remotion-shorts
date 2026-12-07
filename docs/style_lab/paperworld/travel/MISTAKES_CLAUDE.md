# Daftar kesalahan claude (sesi 2026-12-07, ±6 jam) — JANGAN DIULANG

Untuk antigravity (AGY). Setiap baris: apa yang salah → biaya → aturan pengganti. Baca bersama `HANDOFF_ANTIGRAVITY.md`.

## A. Kesalahan proses (paling mahal)
| # | kesalahan | biaya | aturan untukmu |
|---|---|---|---|
| A1 | **Bekerja buta berjam-jam tanpa melihat gambar.** Setelah peta diperbesar 17× (fase 5a) tidak ada satu still pun yang dilihat; semua keputusan dari angka gate | user tidak melihat hasil apa pun; bug visual bisa tersembunyi | Setiap fase/sub-fase: still T1 di cloud **di awal** (bukan hanya di akhir). Bila gate milik fase lain masih merah, pakai `--user-override "<kata user>"` di `--stage lab-stills` (tercatat) |
| A2 | **Mengubah skala global (`deg_units` 0.35 → 6) tanpa audit dulu.** Literal yang bergantung skala ketemu satu per satu lewat gate gagal (batas halaman 140×90 di probe void, culling instanced di origin, ukuran dressing) | ±1,5–2 jam | Sebelum mengubah skala/satuan: `grep` semua angka ukuran di `src/core/paper*.ts`, `src/lab/paperworld/*`, `scripts/qa_paper*`; ganti dengan nilai turunan (mis. `mapPageHalf()`); baru ubah skala |
| A3 | **Desain dihitung lewat gate lambat, bukan di kertas.** Rencana terbang pace-locked ditulis → gate 2–5 menit → ternyata rasio cruise 34 membuat pesawat 0,6 % frame → diubah → batas laju zoom membuat rute 13,6× terlalu panjang → diubah lagi (montase) | ±1 jam, 3 putaran gate | Sebelum menulis kode kamera: hitung di skrip kecil (detik, bukan menit): panjang rute, pace (frame/s), ukuran subjek di layar = panjang/(2·d·tan(fov/2)), laju zoom per frame vs gate (4 %), waktu yang dibutuhkan. Gate penuh hanya untuk verifikasi akhir |
| A4 | **Gate penuh sebagai satu-satunya loop umpan balik.** `qa_paper_travel.mjs` 2–5 menit, `tsc` hingga 2 menit, dijalankan berulang di foreground | puluhan menit menunggu | Jalankan gate lambat di background sambil mengerjakan hal lain; untuk cek cepat buat skrip debug esbuild kecil (contoh pola: `out/dbg/run.mjs` di handoff) yang hanya memanggil fungsi yang diubah |
| A5 | **Perbaikan pola hanya di satu tempat.** Fase 5: culling InstancedMesh diperbaiki untuk hitungan draw call, tetapi daftar mesh untuk ray kedalaman di fungsi YANG SAMA tetap memakai bola geometri → DEPTH_LAYERS/FAR_EMPTY palsu di peta raksasa | ±40 menit diagnosis | Setelah memperbaiki satu bug, `grep` pola yang sama di seluruh file/folder dan perbaiki semua sekaligus (satu helper, mis. `meshSphere()`) |
| A6 | **Pekerjaan dibiarkan tidak di-commit berjam-jam** (Fase R + 5a) | risiko hilang/konflik saat serah terima | Commit + push setiap langkah yang lolos T0 (WIP pun boleh, beri label `wip`) |
| A7 | **Mengerjakan dua fase sekaligus (bench R di background + 5a)** sampai konteks habis dan harus diringkas di tengah tugas | waktu baca ulang file besar | Selesaikan + commit satu fase, baru mulai yang berikut. Jangan buka banyak file besar sekaligus |
| A8 | **Tidak melapor ke user secara berkala dengan hasil yang bisa dilihat** | user merasa 6 jam tanpa hasil | Batasi waktu: setiap ±60–90 menit kirim laporan singkat + gambar/angka |

| A9 | **Salah memahami 3 tingkat (§6.1).** Membuat satu shot travel yang mencampur T-A dan T-B; still yang dikira "T-A" ternyata T-B (terbang rendah). T-A seharusnya peta super besar yang memperlihatkan bentuk pulau | satu putaran render + kepercayaan user | Sebelum membangun/merender: tulis per tingkat apa yang HARUS terlihat di frame (T-A: garis pantai pulau utuh; T-B: desa rendah; T-C: sejajar mata), hitung jarak kamera yang dibutuhkan, dan beri label tingkat di setiap still |

| A10 | **Lock panjang di file bersama.** Lock `render-speed` (check_and_render.py, workflow render, render-ci.mjs) dipegang s/d 9 Desember untuk seluruh fase R, padahal file itu dipakai setiap render semua agent dan jarang disentuh. Muse terblokir | kerja paralel macet; melanggar protokol | Lock singkat per perubahan: klaim → edit → commit → push → lepas (menit, bukan hari). Jangan pernah lock file bersama untuk "menjaga bench"; bench mencatat commit-nya sendiri. Sebelum mengakhiri sesi: `python scripts/agent_guard.py status`, lepas semua lock milikmu |

## B. Kesalahan teknis spesifik (sudah diperbaiki, jangan diulang)
| # | kesalahan | aturan |
|---|---|---|
| B1 | **Referensi kualitas bench tidak deterministik**: `swangle-t2` (produksi, 2 tab) sendiri berbeda dari render 1-tab di MauUdukGak (p99 ΔE00 59) → angle-egl yang setara dan 3× lebih cepat hampir ditolak | Selalu cek dulu bahwa referensi stabil (`quality_ref` 1-tab, `[PAPER_OPT_BASELINE_DRIFT]`) sebelum menilai optimasi |
| B2 | **Memformat ulang JSON yang ditulis tangan** (`json.dump` atas `paper_style_nusantara.json`) → diff raksasa, harus `git checkout` | Edit JSON yang diformat tangan dengan sisipan teks (replace string), bukan dump ulang. `paper_quality.json` memang indent 2 |
| B3 | **Lesson menyebut token gate fiktif** (L-CLA-017) → `audit-gates` gagal | Hanya kutip kode `[...]` yang benar-benar ada (`grep` dulu); jalankan `AGENT_ID=<id> python scripts/learn_from_episode.py --mode audit-gates` sebelum commit lesson |
| B4 | **Scene self-test salah dibangun**: grid kartu di luar frustum (uji budget), lalu kotak "far" di balik cakrawala tanah (uji off-origin) → self-test gagal karena scene, bukan karena kode | Sebelum memakai self-test, cetak dulu nilai probe untuk scene "baik" dan "rusak"; hitung bahwa geometri uji memang terlihat (sudut sinar atas vs jarak) |
| B5 | Pencarian region papan: spread `{...a, ...b}` menimpa daftar flora | Gabung per kunci (merge per region), jangan spread objek berisi array |
| B6 | Papan T1 merender frame probe lab, bukan halaman papan (1 job cloud terbuang) | Sweep papan membawa `frames` sendiri (`[PAPER_BOARD_PAGES]`) |
| B7 | Tabrakan "far vs far" memblokir gunung | Lapisan yang sama boleh di-skip (`free(..., skip)`) |
| B8 | Data geografi salah: Tambora di luar outline Sumbawa, Mandalika di region tanpa pulau Lombok | Data dicek terhadap geografi peta (`[PAPER_PIN_WRONG_ISLAND]`), perbaiki outline, jangan memindah tempat nyata |
| B9 | Sisi ekstrusi tangga berwarna krem (baru terlihat di still cloud) | Bagian tipis/ekstrusi diberi `edge` material yang benar; cek di still T1 |
| B10 | Kode gate dinamai beda dari rencana (`_DRAW_BUDGET` vs `[PAPER_RENDER_BUDGET]`) | Pakai nama kode persis seperti di MASTER_PLAN §4 |
| B11 | Klaim "peta sudah bagus" hanya dari gate statis; gate travel memblokir still sehingga peta raksasa belum pernah dilihat | Lihat A1 |

## C. Cara cepat yang terbukti (pakai ini)
1. Baca `HANDOFF_ANTIGRAVITY.md` §3 → kerjakan urut; satu commit per langkah yang lolos.
2. Hitung dulu (skrip kecil), kode kemudian, gate penuh terakhir (background).
3. Still T1 awal + akhir setiap fase; kirim ke user.
4. Satu bug = satu gate + satu lesson, tetapi **cari semua kemunculan pola sekali jalan**.
5. Lock hanya saat menyentuh file bersama, lepas segera setelah push; akhir sesi = 0 lock.
6. Parameter = data JSON (`config/paper_*.json`), kode generik; tidak ada angka ukuran literal di gate.
