# HERO PROPS — `biji-kurma-yang-tumbuh` (episode penutup Rajab)

**Peneliti:** agen riset Fase 1 (koordinator: muse) · **Tanggal:** 2026-12-10 21:00 WIB
**Sumber cerita:** `~/workspace/viral-kampung/ep-rajab-penutup-pitches.md` IDE #1
**Aturan yang mengikat:** semua yang terlihat di kamera HARUS bertekstur (user 2026-12-10 13:17–13:19 WIB);
repo hanya menerima aset **CC0** (bukan CC-BY); jangan ada klaim "sudah ada" yang belum diverifikasi.

## Ringkasan status (jujur)

| # | Prop | Status | Jalur |
|---|------|--------|-------|
| 1 | 3 tunas kurma | ✅ KANDIDAT CC0 TERVERIFIKASI, ⏳ file GLB **belum** di-download | Mint Green Seedling Sprout — butuh download via live browser (parent), lihat §1.3 |
| 2 | Tali rafia | ✅ TERSEDIA di library (dengan koreksi — lihat §2) | `createRaffiaStrand` di `src/core/texturedProps.ts` |
| 3 | Botol air mineral tutup dilubangi | ✅ KANDIDAT CC0 TERVERIFIKASI, ⏳ file GLB **belum** di-download + ⚠️ butuh HeldProp 2D baru | Mint Plastic Water Bottle — download via live browser, lihat §3 |
| 4 | Gembok mengkilap | ✅ REUSE geometri ep 2/3, ganti material jadi kuningan poles | Procedural in-repo, lihat §4.1 |
| 5 | Tulisan kapur "8 FEB" | ✅ RENCANA BENTUK JELAS (canvas chalk, preseden ep 4) | Procedural in-repo, verifikasi close-up di pre-viz, lihat §4.2 |
| 6 | Sangkar burung (flash 1–2 dtk) | ✅ TERSEDIA di library | `createDetailedBirdcage` di `src/core/architecture.ts` |

**Yang TIDAK dilakukan (dan kenapa):** `scripts/fetch_cc0_assets.py` **tidak dijalankan** — (a) tidak ada
kandidat Poly Haven yang cocok (lihat penolakan di tiap seksi: `seeding_tray_01` = nampan, bukan tunas di
tanah; 0 hasil `padlock`/`birdcage`; botol yang ada = galon/pembersih, bukan botol mineral 600 ml);
(b) `--fetch-model` otomatis me-regenerasi `src/core/glbRegistry.ts` (baris 729 script) — file bersama di
luar wewenang tugas ini. Aset Mint berada di luar sumber fetcher itu (hanya Poly Haven + AmbientCG).

**Anggaran tris (kasar):** 3× tunas 18.566 + botol 19.248 + sangkar ~3.000 + gembok procedural ~1.000
≈ **~79.000 tris** untuk semua hero prop — aman.

---

## 1. Tunas kurma (hero #1 — 3 tunas berbaris rapih)

### 1.1 Kandidat: Mint — Green Seedling Sprout ✅ TERVERIFIKASI (lisensi + spek)

- **Halaman:** https://mint.gg/free-3d-models/green-seedling-sprout
- **Lisensi:** **CC0 1.0 Universal** (dinyatakan di halaman model + halaman kategori; komersial OK, tanpa atribusi)
- **Format:** GLB (binary glTF 2.0), static, **3 texture embedded** (baseColor, metallicRoughness, normal — menurut file facts yang diukur dari GLB)
- **File:** 2,2 MB (2.218.896 byte) · **Tris:** 18.566 · **Mesh:** 1 · **Material:** 1 · **Style:** Realistic
- **Bounding box kirim:** 1,89 × 1,68 × 1,89 m (X × Y × Z, Y up) — skala kirim ngawur khas Mint, **WAJIB scale ulang** (lihat §1.2)
- **Isi (deskripsi halaman):** "A young green seedling with two smooth pale green leaves and a small bright bud, growing from a rounded mound of dark, rough, textured soil." — ada **gundukan tanah bertekstur** di bawahnya, cocok: tunas yang baru ditanam.
- **Preview:** `green-seedling-sprout.webp` di halaman (dua daun hijau pucat + kuncup terang + gundukan tanah gelap) — sudah dibaca deskripsinya; render preview belum diinspeksi piksel-per-piksel (file webp belum di tangan).

### 1.2 Skala + penempatan yang disarankan (untuk builder Fase 2)

- **Tinggi target per tunas: 0,12 / 0,15 / 0,18 m** (tunas muda beberapa hari; variasi ±20% supaya tidak terasa clone — tapi jangan beda jauh, mereka ditanam di hari yang sama).
- **Scale uniform:** tinggi kirim 1,68 m → 0,15 m = **×0,089** (0,12 m → ×0,071; 0,18 m → ×0,107). JANGAN scale per-sumbu (model near-cubic, 1,89 × 1,68 × 1,89).
- **Barisan:** 3 tunas sejajar di depan musala, jarak antar tunas **~0,25 m**, masing-masing `rotation.y` beda ±15° (variasi anti-clone).
- **Penanda rafia:** satu warna per tunas (merah / kuning / hijau — lihat §2), diikat di pangkal batang / patok bambu kecil di samping tunas.
- **Ditanam di tanah, bukan di pot/nampan** — gundukan tanah bawaan GLB membantu; pastikan dasar gundukan menyentuh permukaan tanah (snap bbox ke lantai, `placeCC0Model` + `snapToFloor`).

### 1.3 Status akuisisi: ⏳ BELUM — butuh download via live browser (parent)

- Link download GLB langsung **tidak terekspos** di teks halaman yang bisa saya baca (tombol Download GLB adalah tombol JS; link FBX/OBJ/STL/USDZ yang terlihat adalah hasil konversi di browser). Saya TIDAK menebak URL download.
- **Preseden:** persis kasus sandal Mint (LAPORAN `~/workspace/viral-kampung/assets-cc0/sandal/LAPORAN.md` §5) — GLB Mint akhirnya didapat via live browser dan sekarang tersimpan di `mint-rubber-flip-flops/rubber-flip-flops.glb` (1.073.976 byte, terverifikasi: magic `glTF`, 3 images / 3 textures / 1 material / 1 mesh — saya parse ulang 2026-12-10).
- **Yang harus dilakukan parent (live browser):** buka https://mint.gg/free-3d-models/green-seedling-sprout → klik **Download GLB** (tanpa akun, tanpa atribusi) → simpan ke staging `~/workspace/viral-kampung/assets-cc0/tunas/green-seedling-sprout/green-seedling-sprout.glb` (+ `preview.webp` dari halaman) → lalu builder Fase 2 menaruhnya di **`public/models/mint/green-seedling-sprout/green-seedling-sprout.glb`** (pola yang dipakai sandal: `public/models/mint/<nama>/<file>.glb`, BUKAN `polyhaven/`).
- **Verifikasi setelah download (wajib sebelum dipakai):** parse GLB — pastikan `images == 3`, ada UV (`TEXCOORD_0` di primitive), bbox sesuai klaim. Snippet yang dipakai untuk verifikasi sandal:
  `python3 -c "import json,struct; d=open('...glb','rb').read(); ln,=struct.unpack('<I',d[12:16]); j=json.loads(d[20:20+ln]); print(len(j.get('images',[])), len(j.get('textures',[])))"` — kalau `images == 0`, **TOLAK** seperti kasus 3DAssets Flip Flop Pair.
- **Integrasi:** `preloadAssetPack({ glbs: { seedling: "models/mint/green-seedling-sprout/green-seedling-sprout.glb" } })` lalu `placeCC0Model()` (lihat LAPORAN sandal §4). **JANGAN edit `CC0_MODELS` di `glbRegistry.ts` manual** — file itu auto-generated; Mint tidak dikenal fetcher, jadi pakai path langsung seperti pola sandal.
- **Daftarkan** ke `experience/verified_props.json` setelah lolos stills (syarat: builder + checklist stills hijau + lesson yang menyebut bukti).

### 1.4 Kejujuran / risiko terbesar ⚠️

- **Ini tunas GENERIK, bukan tunas kurma.** Dua daun halus + kuncup ≠ daun kurma muda (daun kurma pertama berbentuk pita menyirip). Pada skala 0,15 m di frame vertikal 1080p, yang terbaca adalah "tunas hijau muda" — identitas "kurma"-nya dibawa oleh konteks (3 tunas + rafia warna-warni + narasi Budi + cutaway biji→tunas→pohon). **Tidak ada model CC0 "date palm seedling" yang ditemukan** (lihat §1.5). Kalau user/koordinator menuntut bentuk daun kurma yang akurat, satu-satunya jalan adalah Rencana B (§1.6).
- **Risiko tekstur:** klaim "3 textures" berasal dari file facts halaman, BUKAN dari file GLB di tangan saya. Verifikasi §1.3 wajib — kalau ternyata flat, tolak dan pakai Rencana B.

### 1.5 Kandidat yang DITOLAK (dicari, tidak dipakai)

| Kandidat | Sumber | Alasan |
|---|---|---|
| `seeding_tray_01` | Poly Haven (indeks lokal repo, `--search seedling`) | **Bentuk nampan plastik** berisi sprout kecil di sel-sel tanah — bukan tunas yang ditanam di tanah depan musala. Tidak diakuisisi. |
| Quaternius (semua pack) | quaternius.com | Low-poly polos by design (preseden penolakan sandal); melanggar aturan tekstur user. |
| Sketchfab CC0 "seedling/sprout" | pencarian umum | Nol CC0 yang cocok di hasil pertama (dominan CC-BY); download Sketchfab juga butuh akun + OAuth. Tidak dikejar. |
| 3DAssets "Spruce seedling group" / "Birch sapling group" | 3dassets.dev | Spesies salah (cemara/birch, bukan palem); PLUS klaim tekstur 3DAssets sudah terbukti palsu sekali (Flip Flop Pair: 0 texture — LAPORAN sandal §2). Tidak dikejar. |
| Polyfork "Sprouting Seedling" | polyfork.dev | Lisensi campuran (mesh CC BY 4.0 — bukan CC0); bentuk "growth knob + seed coat" terlalu botanis/aneh untuk tunas kampung. Ditolak. |

### 1.6 Rencana B — textured procedural `createDateSeedling` (kalau Mint gagal)

Builder baru di `src/core/texturedProps.ts` (pola `createTexturedDate` / `createRaffiaStrand`), JANGAN di `world.ts` episode supaya bisa dipakai ulang:

- **Batang:** silinder meruncing (radius 0,004 → 0,002, tinggi 0,05–0,08 m), hijau muda `#7fae4e`, tekstur `ctex` serat vertikal halus + `canvasToPBRMaps` (normal/roughness).
- **Daun (4–6 helai per tunas):** BUKAN kotak — bidang melengkung (`PlaneGeometry` 0,10 × 0,018 m, 6 segmen, ditekuk ke atas ~35° + twist ringan), tekstur daun via `ctex`: hijau `#4e8f3a` → `#7cbf5a` gradient + urat tengah gelap + bintik halus; `side: DoubleSide`. Daun pertama kurma = pita sempit menyirip: tambahkan 3–5 torehan tipis di tiap sisi helai (alpha cutout atau geometri) supaya siluetnya menyirip, bukan daun oval generik.
- **Kuncup:** kerucut kecil (r 0,008, h 0,02) hijau terang `#a8d878` di pucuk.
- **Gundukan tanah:** setengah bola pipih (r 0,05, scale y 0,35), tekstur tanah `ctex` (cokelat gelap + butiran + kerikil kecil), roughness 1,0.
- **Biji (opsional, untuk cutaway biji→tunas):** pakai `createTexturedDate` yang sudah ada (kulit berkerut) — biji kurma ≈ kurma kering tanpa daging.
- **Verifikasi Rencana B:** macro pre-viz wajib — daun harus terbaca sebagai "daun bertekstur", bukan bidang hijau flat; gate `[PROP_ORGANIC_BOX]` akan FAIL kalau ada kotak.

---

## 2. Tali rafia (penanda tunas — reuse ep 4, DENGAN KOREKSI)

### 2.1 Temuan penting — ep 4 TIDAK punya tekstur rafia

`src/series/kurma-di-pintu-pak-rt/world.ts:754-760` — rafia ep 4 dibuat sebagai **3 kotak datar** (`box(0.36, 0.008, 0.02, ...)`) warna solid `#c63d28` (merah), `#f0b429` (kuning), `#3a7a4a` (hijau), `roughness: 0.9`, **tanpa tekstur apa pun**. Itu pola yang justru dilarang aturan user sekarang. **JANGAN copy-paste mentah.**

### 2.2 Reuse yang benar — `createRaffiaStrand` (sudah ada di library)

- **Sumber:** `src/core/texturedProps.ts:154` — `createRaffiaStrand({ key, length, colors, strands, radius, twists })`.
- **Cara kerja:** 3 strand `TubeGeometry` melintir helix (radius 0,0028, 3 twist) + tekstur serat kanvas diagonal (`raffiaFiberTex`) — ini rafia bertekstur yang sesungguhnya, bukan kotak.
- **Default `colors` persis warna ep 4:** `["#c63d28", "#f0b429", "#3a7a4a"]` — jadi kontinuitas visual dengan bungkusan kurma ep 4 terjaga (penonton mengenali rafia itu) sambil geometrinya naik kelas.
- **Pemakaian episode ini (beda dari ep 4 — anti-repetisi):** ep 4 = 3 pita melintang di atas bungkusan; ep 6 = **satu warna per tunas**, diikat sebagai simpul/pita pendek di pangkal batang (atau di patok bambu kecil di samping tunas): tunas 1 merah, tunas 2 kuning, tunas 3 hijau. Panggil 3× dengan `key` unik (`biji_kurma_rafia_1/2/3`), `colors: [satu warna]`, `length: 0,12–0,15`, `strands: 2–3`, lalu putar simpulnya menghadap kamera macro.
- **Path tekstur:** tidak ada file tekstur eksternal — tekstur digambar prosedural di `raffiaFiberTex` (kanvas 64×256, garis diagonal abu-abu) dan di-cache per `key` via `ctex`. Tidak ada yang perlu di-download.
- **Gate relevan:** `[TEXTURE_ENFORCEMENT]` (rafia wajib lolos sebagai bertekstur — `createRaffiaStrand` lolos by construction), `[PROP_GATED]` (rafia = petunjuk Clue 2, butuh jendela visibilitas di shot macro).

---

## 3. Botol air mineral bekas, tutup dilubangi (alat siram Budi)

### 3.1 Kandidat: Mint — Plastic Water Bottle ✅ TERVERIFIKASI (lisensi + spek)

- **Halaman:** https://mint.gg/free-3d-models/plastic-water-bottle
- **Lisensi:** **CC0 1.0 Universal** · **Format:** GLB, static, **3 texture embedded**
- **File:** 1,6 MB (1.587.156 byte) · **Tris:** 19.248 · **Mesh:** 1 · **Material:** 1 · **Style:** Realistic
- **Bounding box kirim:** 0,67 × 1,89 × 0,67 m — scale ulang ke **tinggi 0,21 m** (botol 600 ml Aqua) = **×0,111** uniform.
- **Status akuisisi:** sama seperti tunas (§1.3) — ⏳ **belum di-download**, butuh live browser parent. Target staging `~/workspace/viral-kampung/assets-cc0/tunas/plastic-water-bottle/` → repo **`public/models/mint/plastic-water-bottle/plastic-water-bottle.glb`**. Verifikasi GLB yang sama (images == 3, ada UV) sebelum dipakai.

### 3.2 Yang belum terverifikasi — cek setelah download

- **Tutup biru + label:** deskripsi halaman tidak menyebut tutup/label secara eksplisit. Cek `preview.webp` setelah download: kalau botolnya polos tanpa label/tanpa tutup biru, tambahkan (a) label: bidang silinder pendek bertekstur kanvas ("AIR MINERAL" generik — **JANGAN pakai merek Aqua**), (b) tutup: silinder biru `#1e6fd9` roughness 0,5 di mulut botol. Kalau sudah ada tutup+label, tidak perlu.
- **"Tutup dilubangi" tidak bisa datang dari GLB** (lubang sub-mm). Tunjukkan lewat **aliran air**: 3–4 aliran tipis dari tutup saat Budi menyiram — pakai `createWaterSplashRig` (`setPour`, `src/core/streetFeatures.ts`, sudah ada: ember/selang + busur air animasi) atau silinder transparan tipis + partikel cipratan di tanah. Macro shot: aliran keluar dari tutup = bukti visual "tutup dilubangi".
- **Botol "bekas":** sedikit penyok/lecet — kalau GLB terlalu mulus, tambahkan decal debu/tanah di bagian bawah atau tint sedikit kusam; bukan blocker.

### 3.3 ⚠️ Aturan 2D — Budi MEMBAWA botol = wajib HeldProp 2D

- **Aturan repo (AGENTS.md):** SEMUA prop yang dipegang/dibawa karakter WAJIB 2D di `src/core/toon.ts` (`HeldProp`, welded ke pergelangan tangan). **JANGAN** pakai `attachPropToActorSocket` 3D (deprecated).
- **Fakta:** union `HeldProp` saat ini (`src/core/toon.ts:50-72`) **TIDAK punya `bottle`** (yang ada: `bucket` (+`pouring`), `hose` (+`spraying`), `coffee`, `lantern`, dst.). Jadi Fase 2 butuh **kind baru** `{ kind: "bottle"; col?: string; tilt?: number; pouring?: boolean }` di `toon.ts` (file bersama — butuh lock + builder yang pegang) ATAU pakai `{ kind: "custom", draw }` sekali pakai.
- **Pembagian kerja yang disarankan:** botol **2D HeldProp** saat Budi berjalan/membawa; botol **3D GLB Mint** hanya untuk shot diam (botol diletakkan di tanah / macro tutup saat menyiram) + busur air 3D. Keduanya harus konsisten (botol plastik bening + tutup biru + label di kedua versi).

### 3.4 Rencana B — procedural (kalau Mint gagal)

- **Badan:** `LatheGeometry` profil botol 600 ml (dasar r 0,033 → badan r 0,033 → bahu → leher r 0,011, tinggi 0,21 m), `MeshPhysicalMaterial` (`transmission: 0,9`, `roughness: 0,15`, `thickness: 0,01`, `ior: 1,4`) + air di dalam (silinder kedua, warna `#bcd8e8`, opacity 0,55, tinggi 80%).
- **Label:** silinder terbuka (r 0,0335, h 0,07) + tekstur kanvas (putih-biru, teks "AIR MINERAL" + garis gelombang).
- **Tutup:** silinder biru (r 0,012, h 0,025) + 4 titik gelap kecil di permukaan atas (lubang) + 3 aliran air tipis saat menyiram.
- **Catatan:** transmisi butuh `transparent` + env map yang benar; verifikasi di pre-viz (botol plastik transparan gampang terlihat "kosong"/hilang di render). GLB Mint tetap pilihan utama.

---

## 4. Gembok mengkilap + tulisan kapur "8 FEB" (petunjuk kotak loteng)

### 4.1 Gembok — REUSE geometri ep 2/3, ganti material (TIDAK perlu CC0)

- **Preseden (kontinuitas!):** kotak loteng + gembok SUDAH dibangun di ep 2 (`src/series/pak-rt-yang-nulis-sendiri/props.ts:742-800`) dan dipakai ulang di ep 3 (`src/series/bedug-bunyi-sendiri/props.ts:753+`, "kotak keeps the EXACT geometry of episode 2"). Kotak ini properti semusim — **bentuknya harus SAMA**, yang berubah hanya kondisinya.
- **Geometri yang dipakai ulang:** `lockBody` box 0,09 × 0,11 × 0,035 + `shackle` setengah torus (r 0,035, tube 0,008) + hasp box 0,08 × 0,12 — **shackle TERTUTUP** (kotak tetap terkunci, sesuai cerita).
- **Yang berubah (cerita: "gembok kini MENGKILAP, baru diminyaki, ada yang merawatnya"):**
  - Material karat (`makeToonMat("#7a5230")` flat) → **kuningan poles**: `MeshStandardMaterial({ color: "#c9a227", metalness: 1,0, roughness: 0,15–0,22, envMapIntensity: 1,2 })` + tekstur roughness kanvas halus (kilap minyak + sedikit bekas sidik jari, bukan karat).
  - Debu di tutup (`dust` plane opacity 0,5 di ep 2) → **opacity 0,15** + satu area lap bersih (kotak "dirawat").
  - Noda karat (`rustDark` patches) → **dihapus / diganti kilap**.
- **Kenapa TIDAK pakai CC0:** (a) Innerscene "Padlock 40 mm, solid body" (CC0, skala nyata 44 × 36 × 72 mm, https://www.innerscene.com/tools/library/3d-parts/padlock-40-mm-solid-body-d059ed5b) — **shackle-nya TERBUKA** ("shown open with its toe lifted out") = kotak terbaca TIDAK terkunci, salah secara cerita; (b) Vinish Brass Padlock — **CC BY 4.0, ditolak** (repo butuh CC0); (c) 3DAssets Combination Padlock — gembok kombinasi modern (bukan gembok kampung) + klaim tekstur 3DAssets sudah terbukti palsu sekali; (d) Poly Haven — 0 hasil `padlock`.
- **Gate:** `[PROP_GATED]` (gembok = petunjuk kotak, butuh jendela visibilitas di shot loteng); `[TEXTURE_ENFORCEMENT]` (logam poles wajib punya variasi roughness — jangan `metalness: 1, roughness: 0` polos yang jadi cermin hitam di render).

### 4.2 Tulisan kapur "8 FEB" — teks 3D di atas tutup kotak, di samping tasbih

- **Mekanisme:** bidang kecil bertekstur kanvas dengan **background transparan**, teks kapur putih (`#f4ecd4`) dengan jitter/double-stroke supaya berbutir seperti kapur (bukan font vektor yang terlalu bersih). Ukuran bidang **~0,12 × 0,05 m**, diletakkan **datar di atas tutup kotak** (`rotation.x = -π/2`, 0,002 m di atas permukaan tutup supaya tidak z-fight), **di samping tasbih** (tasbih ditinggalkan ep 5 di atas tutup — JANGAN menutupi tasbih, JANGAN menutupi "8 FEB" dengan tasbih).
- **Preseden teks di repo (risiko glyph):**
  - ✅ ep 4 "BUAT PAK RT": `signBoardTex("kdppr_buat_pak_rt", ["BUAT PAK RT"], { style: "poster_kertas", fontSize: 64, w: 256, h: 128 })` → bidang 0,2 × 0,1 m di `world.ts:745-752`. **Pelajaran pre-viz ep 4:** teks di permukaan ATAS tidak terbaca (ketutup kurma + rafia) → dipindah ke permukaan selatan. Pelajaran untuk "8 FEB": posisi + sudut kamera macro harus direncanakan bersama (teks datar di tutup hanya terbaca dari kamera atas/miring — pastikan shot loteng mengambil sudut itu).
  - ⚠️ `signBoardTex` style **`papan_kapur`** (`src/core/textures.ts:257`) TIDAK cocok di sini — style itu menggambar papan tulis lengkap (bingkai kayu + bingkai kapur putus-putus + latar gelap), bukan tulisan kapur lepas di atas kayu. Pakai tekstur kanvas kapur kustom (transparan), bukan `papan_kapur`.
  - ✅ ep 2 label kotak SENGAJA tanpa glyph (`fadedLabelTex` — coretan bergelombang) karena misteri; "8 FEB" adalah KEBALIKANNYA — teksnya HARUS terbaca (ini petunjuk tanggal buka kotak). Jadi glyph-nya wajib diverifikasi, bukan disembunyikan.
- **Risiko glyph: RENDAH** (canvas `fillText`, mekanisme yang sama dengan "BUAT PAK RT" yang lolos stills) — tapi **verifikasi close-up di pre-viz Fase 2 wajib** (proof shot macro tutup kotak: "8 FEB" terbaca penuh, tidak terpotong tasbih/gembok, tidak miring tak terbaca). Kalau gagal: naikkan `fontSize`, perbesar bidang, atau geser posisi.
- **Isi teks:** persis `"8 FEB"` (satu baris). Bukan narasi suara — visual saja.

---

## 5. Sangkar burung (flash jembatan serial, 1–2 dtk di akhir)

- **Status: ✅ TERSEDIA — tidak perlu download.**
- **Sumber:** `createDetailedBirdcage(key)` di `src/core/architecture.ts:216` — dipakai juga oleh `createGrammarHouse` (sangkar digantung di rumah, `architecture.ts:832`).
- **Isi:** alas kayu + 2 cincin + kubah + kait gantung, 10 jeruji, tenggeran, burung kuning (bola). Tinggi total ~0,57 m (kait sampai y 0,50); untuk flash gantung, scale ke **~0,35–0,45 m**.
- **Penempatan:** digantung (kait di atas) di lokasi flash — ranting/serambi, di luar fokus utama; burung di dalam sangkar, menghadap kamera sekilas. Suara kicau jam 3 pagi = urusan agen audio (Freesound/SFX, bukan prop ini).
- **⚠️ Catatan tekstur (jujur):** material sangkar saat ini `makePBRMat` warna flat + roughness saja (`bc_w #9c7242`, `bc_b #b68c54`, `bc_bd #d9b438`) — **tanpa tekstur kanvas**. Untuk flash 1–2 dtk di background, risikonya RENDAH, tapi `[TEXTURE_ENFORCEMENT]` bisa menandainya. Rekomendasi Fase 2: tambahkan tekstur serat kayu `ctex` ke builder (pola yang sama dengan plakat kentongan `papan_kayu_cat`/`papan_kapur` di `kentonganProps.ts`) — kerja kecil, atau verifikasi di proof still dan catat waiver kalau di-flag.
- **CC0 tidak dicari lebih jauh:** Poly Haven indeks 0 hasil `birdcage`; builder library sudah memenuhi. (Opsional stretch goal: cek `mint.gg` "birdcage" kalau builder mau varian CC0 — bukan prioritas.)
- **Gate:** `[PROP_GATED]` (sangkar muncul hanya di flash — daftarkan jendela visibilitasnya supaya tidak kena `[PROP_NEVER_VISIBLE]`); `[NDC_SUBJECT_SIZE]` tidak kritis (bukan subjek macro).

---

## 6. Gate + proof set (untuk builder Fase 2)

| Gate | Berlaku untuk | Catatan |
|---|---|---|
| `[PROP_GATED]` | tunas, rafia, gembok, sangkar, botol | Tiap hero prop butuh jendela visibilitas di `shots:` — tunas tampil S-awal s.d. S-akhir (bukan cuma 1 shot); sangkar HANYA di flash akhir (daftar eksplisit supaya tidak kena `[PROP_NEVER_VISIBLE]`). |
| `[TEXTURE_ENFORCEMENT]` | tunas, rafia, botol, gembok, sangkar | Tunas GLB: verifikasi `images == 3` (§1.3). Rafia: pakai `createRaffiaStrand`, JANGAN kotak ep 4. Gembok: roughness bervariasi, bukan cermin polos. Sangkar: tambah serat kayu atau waiver tercatat. |
| `[NDC_SUBJECT_SIZE]` + `[SUBJECT_OCCLUDED_NDC]` | tunas (macro), "8 FEB" (macro tutup kotak) | Tunas 0,15 m: macro WAJIB close-up (jarak kamera ≤ ~0,6 m, DoF target tunas). "8 FEB": kamera loteng harus dari sudut atas/miring. Cek oklusi: rafia/patok tidak boleh menutup tunas; tasbih tidak boleh menutup "8 FEB". |
| `[PROP_HERO_UNTEXTURED]` / `[PROP_ORGANIC_BOX]` (`qa_prop_readability.mjs`) | tunas, rafia | Daun kotak hijau flat = FAIL. Rencana B §1.6 dirancang lolos gate ini. |
| `[COMPOSITION_REGISTRY]` | semua komposisi baru | Daftarkan komposisi macro tunas + macro tutup kotak. |
| `[CHECKLIST_COMPLETE]` | proof set | Proof set wajib: (1) macro tunas + rafia, (2) replay reveal Pak Ustadz, (3) Clue 2 (rafia = tali bungkusan ep 4), (4) bantahan tebakan salah (Budi + botol), (5) cutaway dalil Muslim 1631 (visual biji→tunas→pohon kurma), (6) flash sangkar, (7) macro tutup kotak ("8 FEB" + gembok mengkilap + tasbih). |

**Catatan cutaway dalil (bukan hero prop, tapi butuh aset):** visual "biji → tunas → pohon kurma".
Biji = `createTexturedDate` (ada). Tunas = GLB §1 (scale menengah). Pohon kurma dewasa = belum ada di
repo — opsi: `createTropicalFrondCluster` (`src/core/foliage.ts`) + batang palem prosedural, atau GLB palem
Mint CC0 (stretch goal, bukan blocker episode ini).

---

## 7. Daftar akuisisi untuk parent (live browser)

| Aset | URL halaman | Target staging | Target repo (Fase 2) |
|---|---|---|---|
| Green Seedling Sprout | https://mint.gg/free-3d-models/green-seedling-sprout | `~/workspace/viral-kampung/assets-cc0/tunas/green-seedling-sprout/` (`green-seedling-sprout.glb` + `preview.webp`) | `public/models/mint/green-seedling-sprout/green-seedling-sprout.glb` |
| Plastic Water Bottle | https://mint.gg/free-3d-models/plastic-water-bottle | `~/workspace/viral-kampung/assets-cc0/tunas/plastic-water-bottle/` (`plastic-water-bottle.glb` + `preview.webp`) | `public/models/mint/plastic-water-bottle/plastic-water-bottle.glb` |

Keduanya CC0 1.0, tanpa akun. Setelah download, verifikasi GLB (§1.3) lalu catat lisensi di
`public/pbr/LICENSES.md` (pencatatan manual — fetcher tidak mengenal Mint).
