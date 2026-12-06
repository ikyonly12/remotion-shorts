# MASTER PLAN: Dunia Kertas 3D setara video referensi (mesin SKILL lintas-LLM)

Status: RENCANA, belum dieksekusi. Ditulis 2026-12-06 oleh `claude` setelah T1/T2 travel pertama (run 47651591609, 47653691901)
dinilai user "kacau banget". Eksekusi di sesi baru, bertahap, setiap fase punya kriteria keluar yang terukur.

Prinsip yang mengikat semua fase:
1. **Tanpa hardcode.** Mesin = kode generik. Gaya, palet, motif, aset, dressing, kamera, cahaya, tokoh = DATA (JSON) yang
   dibaca mesin. LLM mana pun memproduksi video dengan menulis data + menjalankan perintah, tidak pernah mengedit kode inti.
2. **Ukur, jangan berdebat** (skill `style-lab`). Setiap keluhan jadi angka atau gate dengan kode `[...]` dan baris `FIX:`.
3. **Render cloud-only**, tier T0 → T1 → T2 → T3, setiap job cloud dengan izin user. Paralel aman (40 job, `dispatch_id`).
4. **Satu bug = satu gate + satu lesson** (`experience/lessons.d/<agent>/`).
5. Tidak membuat episode untuk menguji sistem: semua uji di fixture.

---

## 1. Hasil pemindaian referensi (`Downloads/paper contoh traveling.mp4`)

60 s, 1280×720, 30 fps, stereo 48 kHz. Isinya perjalanan Odyssey sebagai SATU diorama kertas yang menyambung:
Troya terbakar → kapal di laut → gua Cyclops → domba → Sirene → badai + Poseidon → Scylla → pusaran → dunia arwah → Ithaka.
Frame pindaian (tidak di-commit, repo publik + hak cipta): `out/ref_scan/odyssey/` (6 lembar kontak 1 fps + 4 frame penuh).

### 1.1 Angka (12 frame sampel, skala 640 px; `video_bench.py` untuk gerak)

| metrik | referensi | travel kita (T1) | rasio | arti |
|---|---|---|---|---|
| detail di pita tajam (high-pass) | 13,9 | 2,7 | 0,19× | permukaan kita polos, referensi penuh cetakan |
| gradien tekstur rata-rata | 6,7 | 0,9 | 0,13× | tidak ada motif/garis/serat yang terbaca |
| saturasi (HSV S, 0–255) | 117 | 64 | 0,55× | warna kita pucat |
| colourfulness | 39,6 | 22,9 | 0,58× | palet kita sempit |
| luma p5 (hitam) | 16 | 55 | 3,4× terlalu terang | kita "berkabut susu", referensi punya hitam dalam |
| luma p50 | 84 | 95 | ≈ | eksposur tengah sudah dekat |
| kamera %w/s (T2 klip) | 18,7 | 4,2 | 0,22× | kamera kita terlalu lambat |
| flow benda %w/s | 26,2 | 9,7 | 0,37× | dunia kita kurang bergerak |
| parallax | 0,64 | 0,98 | 1,5× | sudah cukup |
| shot rata-rata | 4,6 s (11 shot) | – | | |

### 1.2 Pengamatan mata (yang membuat referensi terlihat "mahal")

1. **Bukan peta datar dari atas.** Kamera oblik 20–45° ke bawah, DEKAT dengan subjek. Kapal mengisi 25–45 % frame, bukan
   10–15 %. Rencana awal kita (aturan repo papercraft: top-down, subjek 10–15 %) adalah gaya lain. Ini akar masalah #1.
2. **Setiap permukaan adalah ilustrasi cetak.** Laut = lapisan kertas biru dengan motif pusaran + garis tinta; ombak =
   potongan kartu berlapis dengan puncak krem; lantai = batu/bata bermotif; kain layar bergaris + lambang; tepi potong terlihat.
   Kita: warna rata + garis tipis. Akar masalah #2.
3. **Kepadatan berlapis.** Setiap frame punya 4–6 lapis kedalaman: benda latar depan blur (asap spiral, batu, tiang),
   subjek tajam di tengah, set padat di belakangnya, siluet jauh. Tidak ada area kosong. Kita: lapangan hijau kosong.
4. **Konstruksi kartu berlapis.** Objek tersusun dari banyak potongan tipis bertebal, dengan detail kecil
   (dayung, tali, pendayung, jendela, ornamen). Kita: kotak + segitiga polos.
5. **Tokoh = boneka potong dengan wajah tercetak**, ekspresif, terbaca di ukuran frame. Kita: kepala cakram hitam.
6. **Cahaya sinematik per lokasi.** Lampu praktis (api, obor) menyinari sekitar, rim light, kabut/haze, partikel
   (bara, kilau, hujan), grade per suasana (ungu malam, biru badai, emas Ithaka). Hitam dalam, saturasi kaya.
7. **Dunia menyambung.** Pindah lokasi = kamera bergerak menyusuri meja diorama, lewat pusaran, atau badai.
   Tidak ada "potong ke panggung lain yang kosong".
8. **Gerak.** Dolly/track pelan dan mantap di samping subjek; benda latar depan lewat memberi parallax; air, layar,
   api, asap selalu bergerak; mulus 30 fps.
9. **Kedalaman lensa.** Tilt-shift kuat (pita tajam tipis), bokeh lembut, kilau partikel.

Terjemahan ke kita: Nusantara (bukan Yunani), 9:16 (bukan 16:9), pesawat kertas + Kirana/Kancil/Bangau (bukan kapal),
motif Indonesia (mega mendung, kawung, parang, truntum, tumpal, songket, ombak, ukir) menggantikan motif Yunani.

### 1.3 Diagnosis sistem kita (audit kode 2026-12-06)

| masalah | bukti | akar |
|---|---|---|
| hardcode | `TRAVEL` (30+ konstanta) di `src/core/paperTravel.ts`; set pendaratan = loop 16 rumah/pohon dengan warna hex dan ukuran literal; langit `#cfe0e8`; awan 12 buah posisi literal; 53 warna hex literal di 4 file inti | gaya ditanam di kode |
| permukaan polos | `printMaterial` hanya pensil→warna + garis; tidak ada pustaka motif | tidak ada sistem "cetak" |
| set kosong | dressing hanya ring 16 benda; tidak ada lapis depan/tengah/belakang | tidak ada mesin set dressing |
| kamera salah konsep | pitch 46–54°, dist 8,8–20, subjek 10–15 % | mengikuti repo papercraft, bukan referensi |
| tokoh placeholder | `paperPuppet` kepala cakram tanpa wajah; T6 membelakangi kamera | tidak ada sistem wajah/kostum cetak + aturan arah hadap |
| pucat | luma p5 55 vs 16; saturasi 0,55× | lensa/grade tidak diukur ke pita referensi |
| dunia terputus | map → wipe awan → panggung terpisah | model dunia dua skala |
| gate buta kualitas | semua gate T0 lolos padahal hasil jelek | gate memeriksa geometri, bukan kepadatan/detail/warna |

Catatan risiko lain: `docs/style_lab/paperworld/ref_frames/*.png` (frame referensi galeri) sudah ter-commit di repo PUBLIK;
pertimbangkan dipindah ke penyimpanan lokal (keputusan user).

---

## 2. Arsitektur sasaran: "Style Pack" berbasis data

```
config/paper_style/<style_id>/          <- SATU paket gaya (data saja), dipilih oleh scene/episode
  look.json        grade, lensa (DOF band), pita metrik target, partikel default
  lights.json      rig per mood: key/fill/rim, lampu praktis, kabut, volumetrik
  camera.json      grammar shot (track_alongside, push_in, orbit_reveal, crane_down, sweep_transition, ...)
                   dengan pita (fov, pitch, jarak, ukuran subjek, kecepatan %w/s) + aturan komposisi 9:16
  motifs.json      pustaka motif cetak (parameter generator, bukan gambar)
  materials.json   permukaan -> motif + palet + garis tinta + serat + tepi potong
  recipes/*.json   aset kit-of-parts (rumah gadang, joglo, honai, pinisi, perahu, candi, pohon, batu, ombak, awan...)
  dressing/*.json  aturan dressing per tipologi tempat (kepadatan per lapis kedalaman, klaster, props pahlawan, occluder depan)
  cast/*.json      lembar tokoh (proporsi, kostum bermotif, wajah: mata/alis/mulut/ekspresi, palet)
config/paper_map.json + paper_world_state.json   (sudah ada) peta Nusantara + posisi channel
src/lab/paperworld/*.json                         fixture uji (bukan episode)
```

Mesin (kode generik, `src/core/paper*.ts`, milik `claude`):

| modul | tugas | baru/ubah |
|---|---|---|
| `paperStylePack.ts` | memuat + memvalidasi paket gaya, menggabungkan default ← paket ← override scene | baru |
| `paperPrint.ts` | generator motif prosedural (canvas 2D, deterministik per seed) → tekstur atlas: motif Nusantara, air pusaran, ombak, bata/batu/kayu/ijuk/genteng, cat air, arsir tinta, serat | baru |
| `paperRecipe.ts` | perakit aset dari resep JSON: lapisan kartu bertebal, tepi potong, bagian berulang (dayung, jendela), motif per bagian; instancing + atlas | baru |
| `paperDressing.ts` | mesin set dressing: tipologi → sebaran berlapis (depan/tengah/belakang/siluet), kepadatan target, jalur kosong untuk subjek, seed; tanpa tabrakan | baru |
| `paperCharacter.ts` | boneka potong dari lembar tokoh: wajah tercetak (ekspresi, kedip, mulut), kostum bermotif, sendi, arah hadap ke kamera | ganti `paperPuppet`/`paperAnimal` placeholder |
| `paperFx.ts` | air berlapis bergerak, api kertas on-twos, asap spiral, hujan, bara/kilau, angin pada layar/bendera | baru (pakai `paperCraftLife` vendor) |
| `paperLightRig.ts` | rig cahaya dari mood + lampu praktis dari resep (api, obor, jendela), kabut, grade filmic ke pita | ubah `paperMood`/`paperAtmos` |
| `paperShot.ts` | grammar kamera dari `camera.json`: lintasan mulus, komposisi 9:16, occluder depan yang lewat, transisi menyusuri dunia | ganti kamera di `paperTravel` |
| `paperTravel.ts` | perjalanan sebagai rangkaian shot di dunia diorama yang menyambung (tanpa panggung kosong terpisah) | refaktor besar |

Kontrak untuk LLM produksi: menulis `scene.json` (lokasi, rute, tokoh, mood, shot semantik) + memilih `style_id`.
Tidak menulis kode. Kalau butuh aset baru: menulis resep JSON baru (divalidasi gate), bukan kode.

---

## 3. Gate kualitas baru (keluhan → angka; semua dengan `--self-test`)

Pita = rasio terhadap referensi, disimpan di `config/paper_style/<style>/look.json` (bukan di kode gate).

| kode | mengukur | tempat | pita awal |
|---|---|---|---|
| `[PAPER_DETAIL_LOW]` | energi high-pass di pita tajam | still T1 | ≥ 0,7× ref |
| `[PAPER_FLAT_SURFACE]` | gradien tekstur rata-rata | still T1 | ≥ 0,6× ref |
| `[PAPER_PALE]` | saturasi + colourfulness | still T1 | 0,8–1,2× ref |
| `[PAPER_MILKY_BLACKS]` | luma p5 | still T1 | ≤ 1,5× ref |
| `[PAPER_EMPTY_FRAME]` | porsi area datar tanpa detail | still T1 | ≤ 0,3 |
| `[PAPER_SUBJECT_SIZE]` | tinggi subjek di frame per jenis shot | probe T0 (proyeksi bbox) | dari `camera.json` |
| `[PAPER_DEPTH_LAYERS]` | jumlah lapis kedalaman berisi benda di frustum | probe T0 | ≥ 4 |
| `[PAPER_NO_FOREGROUND]` | ada occluder depan di shot track | probe T0 | per jenis shot |
| `[PAPER_FACE_AWAY]` | wajah tokoh bicara/utama menghadap kamera (normal · arah kamera) | probe T0 | > 0,3 |
| `[PAPER_DEAD_WORLD]` | elemen bergerak di frame (air/api/asap/partikel) | probe T0 | ≥ 2 |
| `[PAPER_CAMERA_SPEED]` | kecepatan kamera %w/s | probe T0 + `video_bench` T2 | 0,7–1,3× pita shot |
| `[PAPER_HARDCODED_LITERAL]` | warna hex / angka gaya di `src/core/paper*.ts` non-vendor di luar file default | statis | 0 |
| `[PAPER_RECIPE_SCHEMA]` | resep/dressing/cast/motif valid + referensi motif ada | statis | – |
| `[PAPER_RENDER_BUDGET]` | ms per frame dari log render cloud (SwiftShader, CPU) | T1 | ≤ batas di `look.json` |

`look_compare.py` (skill style-lab) diperluas dengan metrik detail/gradien/flat-share agar sama untuk semua gaya.

---

## 4. Fase eksekusi (urut; setiap fase lolos T0 dulu)

### Fase 0: Kunci referensi menjadi data (1 sesi, tanpa cloud)
- `docs/style_lab/paperworld/travel/REF_ANALYSIS.md`: daftar 11 shot referensi (waktu, jenis, sudut, ukuran subjek,
  gerak, transisi, cahaya, lapis kedalaman) + terjemahan Nusantara per shot.
- `ref_bench_odyssey.json`: angka §1.1 (skrip yang menghitungnya ikut di-commit, frame tidak).
- Keluar: tabel shot lengkap + file bench + pita awal di `look.json`.

### Fase 1: Alat ukur dulu (1 sesi)
- Perluas `look_compare.py` + gate §3 (detail, flat, pale, blacks, empty) dengan self-test.
- Probe T0: subjek, lapis kedalaman, foreground, arah wajah, dunia hidup, kecepatan kamera.
- Gate `[PAPER_HARDCODED_LITERAL]` (mode laporan dulu, lalu blok setelah Fase 2).
- Jalankan pada still T1 lama → semua harus GAGAL (bukti alat ukurnya benar).
- Keluar: gate menangkap semua masalah yang dilihat user di run 47651591609.

### Fase 2: Style Pack + buang hardcode (1–2 sesi)
- Loader `paperStylePack.ts` + skema + gate `[PAPER_RECIPE_SCHEMA]`.
- Pindahkan semua konstanta/warna gaya dari `paperTravel`, `paperMap`, `paperPuppet`, `paperAnimal`, `paperWorld` ke
  paket `paperworld3d_nusantara` (nilai tetap sama dulu → render identik, dibuktikan T0).
- Keluar: `[PAPER_HARDCODED_LITERAL]` = 0 dan diaktifkan sebagai blok.

### Fase 3: Pustaka cetak (motif) (2 sesi)
- `paperPrint.ts`: ~20 generator (mega mendung, kawung, parang, truntum, ceplok, tumpal, songket, ombak pusaran,
  garis tinta laut, bata, batu kali, kayu serat, ijuk, genteng, anyaman bambu, cat air bergradasi, arsir, serat kertas,
  tepi potong). Parameter dari `motifs.json`, warna dari palet wilayah.
- Material dari `materials.json`; laut berlapis (dasar + motif + garis tinta + kilau).
- T1: papan uji motif (still) + still laut/darat.
- Keluar: `[PAPER_DETAIL_LOW]` dan `[PAPER_FLAT_SURFACE]` ≥ pita pada still papan uji.

### Fase 4: Resep aset kit-of-parts (2–3 sesi)
- `paperRecipe.ts` + resep awal: pesawat kertas (bertekstur, lipatan, tepi), rumah gadang, joglo, rumah panggung,
  honai, pinisi, perahu nelayan, candi, masjid kayu, pohon kelapa/beringin/bambu, batu karang, gunung berlapis,
  ombak berlapis, awan mega mendung, asap spiral, api kertas.
- Instancing + atlas tekstur (anggaran render CPU, `[PAPER_RENDER_BUDGET]`).
- T1: lembar katalog aset (satu still per 6 aset).
- Keluar: user menyetujui katalog; budget ms/frame aman.

### Fase 5: Mesin set dressing + dunia menyambung (2 sesi)
- `paperDressing.ts` + aturan per tipologi (pesisir, sawah, hutan, pasar, kampung, keraton, gunung, laut).
- Model dunia: satu meja diorama Nusantara; wilayah = blok diorama padat di atas cetakan laut/darat;
  ink-in tetap (pensil → warna → pop-up) tetapi DI ATAS diorama padat, bukan peta kosong.
- Keluar: `[PAPER_EMPTY_FRAME]`, `[PAPER_DEPTH_LAYERS]` lolos di semua probe fixture.

### Fase 6: Tokoh (2 sesi, butuh desain dari user)
- `paperCharacter.ts`: wajah tercetak (ekspresi, kedip, mulut), kostum bermotif, sendi, aturan hadap kamera.
- Lembar tokoh Kirana, Kancil, Bangau di `cast/*.json` (desain final diajukan sebagai still untuk disetujui).
- Keluar: `[PAPER_FACE_AWAY]` = 0; user menyetujui still close-up tiap tokoh.

### Fase 7: Cahaya, grade, FX (1–2 sesi)
- Rig cahaya per mood + lampu praktis + kabut/volumetrik; grade ke pita (hitam dalam, saturasi kaya).
- `paperFx.ts`: air bergerak, api, asap, hujan, bara/kilau, angin pada kain.
- Keluar: `[PAPER_PALE]`, `[PAPER_MILKY_BLACKS]`, `[PAPER_DEAD_WORLD]` lolos di 3 mood (hangat, malam, badai).

### Fase 8: Kamera + perjalanan ulang (2 sesi)
- `camera.json` + `paperShot.ts`: track_alongside (subjek 25–40 %), push_in, orbit_reveal, crane_down,
  sweep_transition menyusuri dunia; komposisi 9:16 (depan bawah, subjek tengah, cakrawala/latar atas).
- `paperTravel.ts` jadi rangkaian shot di dunia menyambung; reveal tinggi tetap oblik; tanpa panggung kosong.
- Keluar: T2 klip `video_bench`: kamera dan flow 0,7–1,3× referensi, `static_share` 0.

### Fase 9: Fixture akhir + T3 + kunci gaya (1 sesi)
- Fixture travel v2: Jawa → laut → Sumatra, 3 mood, 1 kota tujuan, ~20 s.
- T2 per bagian tersulit, lalu T3 penuh (lewat `check_and_render.py`).
- Kunci gaya: style card v1.0, bench, pita, lessons.
- Keluar: user menilai "setara referensi"; semua gate hijau.

### Fase 10: Paket SKILL lintas-LLM (1 sesi)
- `.agents/skills/<paperworld skill>/SKILL.md`: kontrak data (scene/style/resep/cast), perintah, tier, gate, contoh,
  cara menambah aset/motif/tipologi lewat JSON; sinkron template (`sync_skill.py`), tanpa slug privat.
- Uji "LLM baru": satu agen lain (muse/agy) membuat fixture baru hanya dari SKILL.md → gate hijau tanpa bantuan.

Perkiraan: 15–20 sesi kerja. Fase 3, 4, 5, 6 bisa paralel antar agen setelah Fase 2 (file terpisah, lock per area).

---

## 5. Keputusan yang dibutuhkan dari user sebelum Fase 5/8

1. **Sudut kamera perjalanan**: ikuti referensi (oblik 20–45°, dekat, subjek 25–40 %) dan tinggalkan aturan
   top-down 10–15 % dari repo papercraft? Rekomendasi: YA, karena itulah yang membuat referensi terlihat mahal.
2. **Dunia menyambung** (satu meja diorama Nusantara) menggantikan "peta + panggung pendaratan terpisah"? Rekomendasi: YA.
3. **Desain tokoh final** Kirana/Kancil/Bangau: user memberi arahan/gambar, atau sistem mengusulkan 2–3 varian still?
4. **Anggaran render**: scene padat lebih berat (runner CI tanpa GPU, WebGL di CPU). Terukur sekarang (T2 run 47653691901):
   45 frame per shard pada skala 0,5 = 2,5–4 menit per job termasuk ~1,5 menit setup (≈ 2–3 s/frame). Batas yang
   diusulkan: ≤ 2× itu per frame pada skala 1, dengan instancing + atlas. Setuju?
5. **Frame referensi galeri** yang sudah ter-commit di repo publik: dipindah ke lokal?

## 6. Aturan kerja di sesi baru
- Baca: `AGENTS.md`, `comms/README.md`, skill `style-lab`, file ini, `STYLE_CARD_paperworld3d.md`.
- `AGENT_ID=claude`; lock area bersama sebelum menyentuh; log di `comms/claude.md`; stage path sendiri saja.
- Setiap job cloud: izin user, lewat `check_and_render.py` (paralel aman).
- Satu fase per putaran review user; bukti = angka + still, bukan klaim.
