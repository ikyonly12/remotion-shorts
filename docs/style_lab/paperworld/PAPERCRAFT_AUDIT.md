# Paper world: template audit (papercraft method, tahap 1)

Claude, 2026-12-13. Pertanyaan: konten apa yang tertanam di kode / config bersama sehingga LLM berikutnya memakai
ulang aset dan set alih-alih membangun dunia dari naskahnya sendiri? Tiap temuan mendapat nasib: **primitif**
(jadi blok struktur engine), **aturan** (jadi angka / gate), atau **pindah** (milik satu dongeng) / **hapus**.

Referensi metode: github.com/xikhar/papercraft (skills/papercraft: SKILL.md hukum 1-12, structures.md, palettes.md,
worlds.md, process.md). Metodenya mengajarkan cara, bukan isi: aset hanya plumbing, galeri hanya batas kualitas.

| # | Temuan | Di mana | Kenapa template | Nasib |
|---|---|---|---|---|
| A1 | Bangunan budaya siap pakai (`rumah_gadang`, `rumah_bola_bugis`, `joglo`, `tongkonan`, ...) dipilih dongeng lewat id | `config/paper_recipes.json`, `tale.json set[].recipe` | Dongeng berikutnya dari suku yang sama mengambil rumah yang sama; isi cerita tidak membentuk bangunan | **Pindah**: tiap dongeng memiliki bangunannya di `tale.json world.pieces`, dirakit dari primitif. Pustaka tetap ada untuk T-A/T-B (peta, set pendaratan), tidak boleh dipakai T-C (gate `TALE_LIBRARY_PIECE`) |
| A2 | Kapal yang sama di dua dongeng: `pinisi` = kapal Malin = Welenreng Sawerigading | kedua `tale.json` | Dua cerita berbeda, satu aset | **Pindah**: kapal tiap dongeng dirancang dari ceritanya |
| A3 | Flora/batu/ombak bersama (`kelapa`, `pisang`, `batu_karang`, `ombak`, `bambu`, `beringin`, `padi`) dipakai sebagai isi set dan isi biome | `paper_recipes.json`, `biomes.*.fill` | Semua pantai Nusantara akan berisi kelapa + pisang yang sama | **Pindah**: dressing milik dongeng; seed variasi tetap dari engine |
| A4 | Biome jadi (`pesisir` "pesisir barat Sumatra", `pesisir_sawah` "Luwu", `hutan_sungai`) dengan warna hex tetap dan daftar `allow` yang menyebut bangunan budaya | `config/paper_tale_world.json biomes` | Biome = set bernama tempat; warna tanah tidak turun dari naskah | **Pindah** ke `tale.json world.biomes` (warna lewat peran palet dongeng). Config hanya menyimpan aturan (`biome_required`, horizon, skala) |
| A5 | Warna bangunan dari palet Style Pack per landmark (`pal:landmarks.rumah_gadang.body`, `pal:landmarks.pinisi.sail`) | `paper_recipes.json mats`, `paperStylePack` | Palet tidak diturunkan dari naskah; uji buta papercraft: model menyalin hex contoh | **Aturan**: palet dongeng (`world.palette`, peran ground/lead/accent/ink/shadow/haze) diturunkan dari naskah; potongan dongeng hanya boleh `tale:<peran>` atau `print:<motif>` (gate `TALE_PIECE_FOREIGN_COLOUR`, `TALE_PALETTE_*`) |
| A6 | Tinggi nyata per id resep (`scale.real_h.rumah_gadang: 13`, `pinisi: 28`, ...) | `paper_tale_world.json scale.real_h` | Ukuran terikat ke aset pustaka | **Aturan**: tiap potongan dongeng membawa `real_h` sendiri; `real_h` config tinggal untuk pustaka T-A/T-B |
| A7 | Engine memeriksa api lewat id resep (`x.recipe === "api_unggun"` di `TALE_AIR_MISFIT`) | `src/core/paperTale.ts` | Logika engine bergantung pada satu aset bernama | **Aturan**: potongan menandai diri `tags: ["fire"]` |
| A8 | Ikon peta T-A digambar di kode per budaya (`LandmarkKind = rumah_gadang | joglo | tongkonan | pinisi ...` + `LMK` palet) | `src/core/paperMap.ts` | Ikon rumah per wilayah ada di kode | **Dicatat, belum diubah**: ini ikonografi peta T-A (bukan set dongeng). Langkah berikut: ikon peta sebagai resep data. Gate anti-template memeriksa nama dongeng/tempat/tokoh/potongan, jadi tidak memblokir ini |
| A9 | Set C generik (`PaperLabFixtureC`, fixture C) dipakai sebagai "dongeng" pengujian | `src/lab/paperworld` | Fixture uji, bukan dongeng; sudah diganti `PaperLabTale` (tale:<id>) di ronde 3b | **Dibiarkan sebagai fixture lab**, tidak dipakai produksi |
| A10 | Bagian bangunan pustaka (`part_tangga`, `part_tiang_panggung`, `part_atap_pelana`) dengan warna pustaka | `paper_recipes.json` | Bagian siap pakai = setengah template | **Primitif**: tangga, panggung/dek, layar bertingkat, lipatan-V menjadi op engine (`stairs`, `deck`, `layers`, `vfold`) yang mengambil ukuran + peran warna dari dongeng |
| A11 | `culture_family`, `region_family` (tabel suku -> keluarga motif / pulau) | `paper_tale_world.json` | Tabel kosakata, bukan isi set | **Aturan, tetap**: suku baru = satu baris data |
| A12 | Nama tempat / dongeng di kode engine | `src/core/paper*.ts` | Hanya di komentar dan kasus self-test | **Gate** `PAPER_TEMPLATE_IN_CODE`: nama dongeng, tempat, tokoh, potongan, biome milik dongeng tidak boleh muncul di kode engine di luar komentar |

Hasil: setelah tahap 2-5 tidak ada lagi resep, biome, atau warna milik satu dongeng di config bersama, dan tidak ada
dongeng yang meminjam aset pustaka. Yang tersisa di config bersama: aturan (angka hukum papercraft, ambang gate,
kosakata mood/aksi/transformasi) dan pustaka T-A/T-B.
