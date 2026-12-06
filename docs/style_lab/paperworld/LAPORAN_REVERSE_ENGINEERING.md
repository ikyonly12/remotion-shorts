# Reverse engineering: `galeri-motion-paperworld (1).mp4`

Tanggal analisis: 5 Desember 2026. Sumber: file lokal 30 detik yang diberikan user.

Tanda keyakinan di laporan ini:
- **[TERBUKTI]** dibaca langsung dari metadata atau diukur dari piksel/audio.
- **[SIMPULAN]** dideduksi dari bukti visual. Sangat mungkin benar, tapi bukan kode sumbernya.

---

## 1. Sidik jari file

| Item | Nilai | Status |
|---|---|---|
| Tool render | `comment=Made with Remotion 4.0.539` | TERBUKTI |
| Encoder | libx264 (Lavc 63.1.101), H.264 High, yuv420p | TERBUKTI |
| Resolusi / fps | 540×960 (9:16), **60 fps**, 1800 frame, 30,0 s | TERBUKTI |
| Bitrate | video ~1,0 Mbps, audio AAC-LC 48 kHz stereo ~98 kbps | TERBUKTI |
| Frame unik | 1705 dari 1800 (`mpdecimate`) | TERBUKTI |
| Loudness | **−19,6 LUFS** integrated, LRA 3,2 LU, tidak ada jeda hening | TERBUKTI |

Arti temuan:
- **Stack-nya sama dengan kita:** Remotion. Perspektif kamera sungguhan, paralaks, bayangan yang ikut berubah saat kamera bergerak, DoF, dan bloom menunjukkan scene 3D, hampir pasti `@remotion/three` (React Three Fiber). **[SIMPULAN]**
- **Tidak di-step ala stop-motion:** 95% frame unik di 60 fps berarti setiap frame diinterpolasi halus. Rasa "kerajinan tangan" datang dari **material dan desain**, bukan dari timing yang dipatah. **[TERBUKTI]**
- **Render ukuran preview:** 540×960 kemungkinan render dengan `scale: 0.5`. **[SIMPULAN]**
- **Audio terlalu pelan untuk Shorts:** −19,6 LUFS. Target pipeline kita −14,2 LUFS.

## 2. Struktur cerita (30 detik, satu take, berputar)

| Detik | Kejadian | Teknik |
|---|---|---|
| 0–1 | Anak bermantel merah di atas ponsel kertas raksasa, notifikasi "1" muncul | Ponsel = tumpukan lembar kertas (tepi berlapis terlihat) |
| 1–3 | Masuk ke tombol play → kartu **"5 MENIT"** | Kartu label kertas berputar 3D |
| 3–6 | Kota kertas, menara jam → **"1 JAM"** | Waktu naik = jarum jam berputar, kamera crane naik |
| 6–9 | Lorong deretan pintu lengkung | Dolly maju di koridor, lampu jalan kertas |
| 9,3 | **Daun pintu menyapu kamera** | Wipe di dalam kamera (objek foreground), bukan efek editing |
| 11–12,6 | Pintu biru → kartu **"SATU PINTU lagi"** | Kartu mengisi frame, lalu menyapu keluar |
| 12,6–14 | Ruang kucing keberuntungan (maneki-neko) | Ganti set lewat pintu |
| 14–16 | Panggung malam: bintang & ikan digantung benang, bayangan wayang di backdrop | Spotlight memproyeksikan bayangan potongan kertas |
| 16–17,2 | Pintu menyala → anak masuk ke cahaya | Emissive + bloom + flare, **push-through putih** sebagai transisi |
| 18–24 | Lorong → kamera naik → **labirin pintu** dari atas | Crane top-down, kamera "reveal" |
| 24–25 | Labirin ternyata **layout aplikasi di ponsel di meja** | Pull-back skala: dunia = ponsel |
| 25–30 | Anak kecil di samping ponsel & jam weker, close-up wajah kaget, notifikasi lagi | **Loop mulus**: frame 30 nyambung ke frame 1 |

Konsep: metafora *doomscrolling*. Setiap video = satu pintu, waktu bocor (5 menit → 1 jam), "satu lagi" tanpa ujung, dan ternyata semuanya labirin di dalam ponsel. Pesan tersampaikan tanpa perlu narasi panjang. Loop-nya mendorong penonton menonton ulang, dan replay rate adalah sinyal kuat di Shorts.

## 3. Bedah komponen

### 3.1 Geometri: "dunia kertas tebal"
- **Bentuk:** Semua objek adalah bentuk 2D yang diberi ketebalan tipis. Polanya `THREE.Shape` → `ExtrudeGeometry` dengan `depth` kecil dan tanpa bevel. Contohnya pintu lengkung, awan, bukit, pohon kota, bintang. **[SIMPULAN]**
- **Tepi potong:** Tepi selalu terlihat lebih terang atau krem seperti inti karton. Kemungkinan memakai material array `[wajah, sisi]` dengan warna sisi yang lebih pucat.
- **Tumpukan:** Ponsel dan pintu dibuat dari banyak lapisan bertumpuk, garis tepinya terlihat seperti tumpukan buku.
- **Sudut:** Semua sudut membulat (rounded rect) dan tidak ada sudut tajam. Proporsinya chunky ala mainan.
- **Arsitektur:** Bangunan berbentuk kotak, tapi permukaannya tetap dikasih tekstur kertas dan jendela tempel.

### 3.2 Material
- **Tekstur serat:** Matte penuh, roughness ~1, tanpa specular. Serat kertas terlihat di dinding, lantai, dan pakaian, jadi ada texture map serat atau noise.
- **Warna:** Rata per potongan, tanpa gradien yang dilukis. Gradien hanya datang dari cahaya.
- **Palet (k-means dari 6 frame):** `#e8e3ca` krem, `#c2b195` pasir, `#ddc5a4`, `#c28b5f` kayu, `#8d977f` sage, `#2d4987` biru tua, `#401b04` coklat rambut, `#bc5e2c` bata, `#3e5d57` teal tua.

### 3.3 Tokoh: boneka kertas berengsel
- **Rig:** Tokoh dirakit dari potongan datar yang diberi ketebalan: kepala bulat, topi-rambut bob dengan ikal, mantel dengan kancing emas, syal kuning terpisah, kaki biru, sepatu coklat. Setiap potongan di-parent secara hierarkis dan diputar di sendi. **[SIMPULAN]**
- **Gambar depan dan belakang terpisah:** Saat membelakangi kamera, kepala sepenuhnya ditutup rambut. Ini sama dengan konsep `bodyBack()` kita.
- **Ekspresi:** Ganti potongan wajah (senyum, cemas, mulut "o"). Mata titik hitam dengan highlight, pipi merah oval.
- **Gerak:** Jalan dengan rotasi kaki, berdiri dengan sedikit napas. Tidak ada lip-sync, dan memang tidak dibutuhkan.

### 3.4 Pencahayaan
- **Key light:** Satu directional hangat dari sudut rendah memberi bayangan panjang dan lembut (soft shadow map, PCF atau VSM). Bayangan ada di semua objek, termasuk bayangan pintu di lantai dan bayangan tokoh di dinding.
- **Fill:** Hemisphere atau ambient sejuk, jadi bayangan tidak pernah hitam pekat.
- **Panggung malam:** Spotlight dari depan memproyeksikan **bayangan potongan ikan dan bintang ke backdrop biru**. Kesan teater bayangan ini datang dari geometri dan cahaya sungguhan.
- **Pintu cahaya:** Material emissive, bloom besar, dan sprite flare. Overexposure dipakai sebagai transisi.

### 3.5 Kamera
- **Satu take panjang:** Kamera tidak memakai cut keras. Detektor scene hanya mendeteksi 4 lonjakan di 9,28 s, 12,65 s, 14,8 s, dan 17,2 s, dan keempatnya transisi di dalam kamera, bukan cut editing. **[TERBUKTI]**
- **Gerakan:** Dolly maju, crane naik, orbit pelan, top-down reveal, dan pull-back skala.
- **Lensa:** Agak lebar dengan perspektif kuat. DoF tipis di close-up, misalnya pensil di depan dan jam weker di belakang tampak blur.

### 3.6 Transisi (kunci gaya ini)
1. **Wipe oleh objek:** Daun pintu atau dinding melintas di depan lensa.
2. **Push-through cahaya:** Kamera masuk ke pintu yang menyala, layar menjadi putih, lalu set baru muncul.
3. **Kartu label:** Kartu kertas memenuhi frame lalu berputar keluar.
4. **Ganti skala:** Labirin menjadi layout aplikasi, lalu menjadi ponsel di meja.
5. **Loop:** Shot akhir sama dengan shot pembuka.

### 3.7 Tipografi
- **Kartu label:** Kartu kertas putih tulang dengan garis merah tipis di atas, mengambang di dunia 3D sebagai objek (bukan overlay 2D), dan ikut berputar.
- **Kombinasi huruf:** Angka atau kata kunci **serif italik merah** ("5", "1", "lagi") digabung dengan **sans kapital dengan tracking lebar** ("MENIT", "JAM", "SATU PINTU").
- **Tidak ada subtitle kata per kata.** Teks dibatasi 3 kartu sepanjang 30 detik.

### 3.8 Post-processing dan grade
- **Hitam diangkat dan putih ditahan:** luma p1 ≈ 21–40, p99 ≈ 177–237. Ini kurva filmic, bukan clipping. **[TERBUKTI]**
- **Saturasi sedang:** 0,40 untuk siang, sampai 0,60 untuk panggung malam. **[TERBUKTI]**
- **Grade:** Hangat ala sepia di semua scene, termasuk scene "putih". Ada bloom di sumber cahaya, vignette tipis, dan sedikit noise.

### 3.9 Audio
- **Musik:** Ada musik dasar yang terus berjalan tanpa jeda hening. Spektrogram memperlihatkan nada harmonik bertingkat, kemungkinan musik tema mainan atau kotak musik, ditambah transien SFX pendek.
- **Dinamika:** Sangat terkompresi (LRA 3,2). Frekuensi atas terpotong di ~16 kHz.
- **Batasan:** Tidak ada modul speech-to-text di mesin ini, jadi saya **tidak bisa memastikan** apakah ada narasi. Dari pola spektrumnya, kesan yang dominan adalah musik dan SFX, tapi ini belum terbukti.

## 4. Bukti kloning: grabstill

File di folder ini:
- `grabstill_kloning_paperworld.png` (1080×1920): adegan orisinal kita, bukan salinan shot mereka. Isinya anak berpeci memegang bakwan di depan warung kertas, kartu **"SATU GORENGAN *lagi*"**, pintu lengkung bercahaya, lampion, dan lantai kayu.
- `perbandingan_asli_vs_kloning.png`: dua frame asli dan kloning kita berdampingan. Sejak 2026-12-07 berkas ini hanya ada di `local/ref/paperworld/` (gitignored), karena berisi frame pihak ketiga.
- `paperworld_still.py`: kode compositor yang menghasilkan still ini.

### Komponen gaya yang dikloning dan cara membuatnya
| Komponen | Implementasi di still |
|---|---|
| Lapisan kertas tebal | Setiap elemen adalah lapisan. Ada pita tepi potong krem yang digeser ke bawah sebagai ketebalan |
| Serat kertas | Noise multiskala + 2 arah serat anisotropik, offset berbeda per lapisan |
| Kelengkungan dan tepi terang | Penggelapan tepi dalam (inner AO) + rim terang di sisi yang terkena cahaya |
| Bayangan antar lapisan | Bayangan lembut yang offset dan blur-nya sebanding dengan "tinggi" lapisan |
| Bayangan tokoh di lantai | Siluet tokoh diproyeksikan dengan shear ke lantai, ditambah bayangan kontak di kaki |
| Pintu bercahaya | Isi emissive + cahaya yang tumpah ke lantai + bloom dua radius + flare |
| DoF | Set belakang di-blur, tokoh dan kartu tetap tajam |
| Grade | Alur linear → ACES → kontras filmic → hitam diangkat → saturasi naik → tint hangat → vignette → grain |
| Kartu label | Kartu kertas miring −2,5°, garis atas merah, sans tebal + serif italik merah |

### Angka tonal, asli vs kloning
| | luma p1 / p50 / p99 | std kontras | saturasi |
|---|---|---|---|
| Asli, frame 2 s (siang) | 40 / 175 / 237 | 57,6 | 0,40 |
| **Kloning v3** | **35 / 178 / 232** | **51,0** | **0,43** |

### Yang belum sama (jujur)
- **Perspektif:** Still ini compositing 2.5D frontal, bukan scene 3D. Perspektif kamera, paralaks, dan bayangan yang bereaksi terhadap kamera belum ada. Untuk itu perlu R3F.
- **Kehalusan tokoh:** Tokoh aslinya lebih halus. Potongan lebih tipis, ada syal sebagai lapisan terpisah, dan ikal rambut. Tokoh kita lebih kotak.
- **Proses pembuatan:** Still dibuat dengan Python (numpy/OpenCV), **bukan** render Remotion atau Three.js, karena aturan workspace melarang render WebGL lokal.

## 5. Jalan ke versi video di pipeline kita

Karena mereka memakai Remotion seperti kita, gaya ini **bisa dibangun dengan stack kita sendiri**. Komponen yang perlu ada:
1. `src/core/paperWorld.ts`:
   - `paperMaterial(color, seed)`: tekstur serat dari canvas, roughness 1, sisi krem.
   - `extrudePaper(shape, depth)`.
   - `stackSheets()`.
2. **Rig boneka kertas:** Potongan datar dengan ketebalan dan pivot sendi. Ini varian dari 2D-welded `toon.ts`, jadi tetap cocok dengan aturan `[V3.3_HANDHELD_2D_ONLY]`.
3. **Look baru `paper_diorama`** di `config/looks.json`: angka grade di atas, bloom sedang, DoF tipis.
4. **Grammar transisi baru:** Wipe oleh objek dan push-through cahaya. Keduanya sesuai Rule B. Push-through berfungsi sebagai dissolve ke lokasi baru, sedangkan wipe oleh objek mempertahankan kamera di subjek yang sama.
5. **Kartu label 3D** sebagai pengganti subtitle kata per kata untuk format visual-first. Kalau ada narasi, subtitle tetap memakai preset channel.
6. **Audio** dimaster ke −14,2 LUFS, bukan −19,6 seperti aslinya.

**Catatan etika:** Gaya (material kertas, grammar transisi, kurva grade) boleh kita adopsi. Tokoh anak bermantel merah, cerita pintu doomscrolling, dan kartu "5 MENIT / 1 JAM / SATU PINTU lagi" milik pembuat aslinya, jadi jangan disalin.
