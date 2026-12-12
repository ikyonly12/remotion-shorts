# BLIND RATER — Kampung Ramadan Serial (adaptasi P0-3)

Penilai buta untuk video final serial kampung Ramadan kita. Diadaptasi dari pola
blind rater kit eksternal (agen segar, 8 baris, ambang GOOD eksplisit, perbaiki
di scene bukan cat) — baris, kriteria, dan batas revisinya diganti total dengan
aturan serial kita. Jangan salin asset/code/prompt eksternal; file ini berdiri
sendiri.

## Cara pakai (koordinator)

```bash
node scripts/rater/rate_prep.mjs out/final/<slug>/<slug>-1080p.mp4
# -> out/rater/<sha256-12>/report.json + report.md + frames/ (internal)
node scripts/rater/rate_prep.mjs --self-test   # tanpa MP4, uji parser+verdict
```

1. Serahkan ke rater HANYA: folder laporan hasil `rate_prep.mjs`, file MP4
   finalnya, dan file prompt ini.
2. JANGAN serahkan: nama pembuat/agen, script, pitch, blueprint, skor lama,
   daftar waiver, atau pembelaan ("itu memang disengaja"). Rater yang tahu
   niat pembuat bukan rater buta.
3. Rater = agen segar yang tidak ikut membangun episode ini. Kalau rater
   mengenali episodenya, ia wajib menyatakannya di laporan, lalu tetap menilai
   hanya dari yang terlihat/terdengar di video.
4. Rater TIDAK menggantikan Stage 6.5. Koordinator tetap wajib menonton video
   final utuh sebelum kirim. Skor rater adalah masukan independen, bukan
   vonis kirim/tidak kirim sendirian.

## Aturan bukti — still BUKAN bukti ke user

- Frame di `frames/` dan contact sheet adalah alat navigasi INTERNAL rater
  saja: untuk menunjuk timestamp dan memeriksa ulang momen. Frame diam tidak
  bisa membuktikan getar/shake, tembus saat bergerak, lip-sync, atau pacing.
- **Dilarang mengirim still/frame/contact sheet ke user sebagai bukti
  kualitas.** Bukti ke user adalah video finalnya, ditonton utuh (Stage 6.5).
  Larangan proof frame dari user tetap berlaku penuh; rater tidak
  menghidupkannya lagi lewat pintu belakang.
- Rating hanya sah kalau rater menonton + mendengar MP4 dari awal sampai akhir
  tanpa skip. Frame + angka `report.md` adalah pendukung, bukan pengganti.
  Kalau rater tidak bisa memutar video (hanya dapat frame), hasilnya wajib
  ditulis `INVALID — bukti tidak cukup`, bukan skor tebakan. Khususnya
  motion, pacing, dan voice-sound tidak boleh dinilai dari gambar diam.
- Angka mesin (loudness, black, frozen, silence, resolusi, durasi) diambil
  dari `report.json`/`report.md`. Angka itu bukti pendukung; telinga dan mata
  rater di video utuh yang menentukan skor. Kalau angka dan tontonan
  bertentangan, laporkan pertentangannya, jangan diam-diam pilih satu.

## Skor: 8 baris, 0–10, GOOD = semua ≥7 DAN total ≥60/80

Skor per baris 0–10, kelipatan 0,5. Jangkar umum:

| Skor | Arti |
|---|---|
| 9–10 | Setara tier atas Shorts serial; cacat hanya terlihat kalau dicari |
| 7–8 | Layak tayang; cacat kecil, tidak mengganggu cerita |
| 5–6 | Terlihat penonton awam; mengganggu tapi cerita masih jalan |
| 3–4 | Merusak kepercayaan/kejelasan; penonton sadar ini "video AI asal jadi" |
| 0–2 | Rusak: tidak terbaca, tidak terdengar, atau salah total |

**GOOD** hanya kalau **setiap baris ≥7 dan total ≥60/80**. Satu baris 6,5
dengan total 70 tetap **WEAK**. Semua baris tepat 7 (total 56) juga **WEAK** —
ambang total menuntut beberapa baris benar-benar di atas minimum.
`rate_prep.mjs` tidak memberi skor; ia hanya menyiapkan angka + frame.
Skor tanpa bukti timestamp = tidak sah.

### Cap keras (skor baris tidak boleh melewati cap, seberapa pun bagusnya sisanya)

Cap ada karena cacat kelas ini historis lolos dan membuat user marah. Rater
wajib menyebut cap yang kena, dengan timestamp.

- Tulisan/teks apa pun tampil di detik 0–3 → **hook ≤4, captions ≤4**.
- Shake/getar kamera terasa berkelanjutan (sway halus pun dihitung) →
  **motion ≤4**. Shake sesaat di satu punch line saja → **motion ≤5**
  (serial baru: target nol shake).
- Objek/aktor tembus dinding, lantai, furnitur, atau objek lain; melayang
  tanpa tumpuan; kaki menembus tanah → **sets ≤5**, dan **motion ≤5** kalau
  tembusnya terjadi saat bergerak. Tembus pada hero prop/subjek utama →
  **sets ≤4**.
- Light ray berbentuk kotak/plane, menembus atap/dinding, atau cahaya datang
  dari bawah tanah → **sets ≤5**.
- Wajah/subjek yang sedang bicara terhalang tiang, papan, dinding, atau
  karakter lain (occlusion) → **people ≤5**; kalau subjek utama hilang dari
  framing saat line pentingnya → **people ≤4**.
- Prop hero/topik episode flat tanpa tekstur (low-poly polos) → **sets ≤4**.
  Objek pendukung flat tanpa tekstur → **sets ≤6**.
- Narator mengucapkan deduksi/teori penonton ("berarti…", "ternyata…",
  "kok dia tahu…?") → **story ≤5**.
- Suara karakter tidak cocok gender/peran, atau suara robotik/tidak natural
  jelas → **voice-sound ≤5**. Dialog tidak bisa dipahami di speaker HP →
  **voice-sound ≤4**.
- Black/frozen/silence tak disengaja >1,5 detik di tengah cerita →
  **pacing ≤5** (cek segmen di laporan mesin, konfirmasi di tontonan).

## Delapan baris

### 1. hook — 3 detik pertama menghentikan scroll?

- Detik 0–2 langsung konflik: ancaman, penghinaan, tuduhan, kehilangan —
  bukan logo, bukan judul, bukan narasi pembuka generik, bukan establishing
  shot kosong.
- Di detik ke-3 penonton tahu: siapa tokohnya, dia mau apa / terancam apa,
  dan kenapa harus lanjut nonton.
- Nol tulisan di detik 0–3. Hook bekerja lewat gambar + suara.
- Janji hook dibayar di episode ini (atau sengaja digantung sebagai misteri
  antar-episode dengan petunjuk nyata, bukan clickbait kosong).

### 2. story — cerita nyambung, misteri kerasa, penonton bisa ikut?

- Underdog punya keinginan mendesak; antagonis aktif dengan taruhannya
  sendiri; otoritas (Pak RT) memutuskan dari bukti, bukan senioritas.
- Eskalasi nyata: tiap beat menaikkan taruhan atau mengubah posisi tokoh.
  Tidak ada beat pengisi yang bisa dibuang tanpa mengubah apa-apa.
- Misteri ditanam dengan petunjuk yang terlihat, lalu dibayar; penonton
  diberi celah untuk menebak sebelum jawaban dibuka. Satu clue muncul sekali,
  tidak diseret/ditanyakan berulang antar-episode.
- Minimal 3 celah kontribusi penonton (awal, tengah, akhir): spot clue,
  pilih moral, tebak, teori — lewat VOICE narator/karakter, bukan teks layar.
  Narator hanya fakta terlihat + celah terbuka, tidak pernah deduksi penonton.
- Ajaran Ramadan/Rajab/agama menyatu dengan konflik, bukan ceramah tempelan
  yang menghentikan cerita. Teks hadits/dalil yang harus dibaca ditahan
  3–5 detik.
- Akhir episode: keputusan/pertanyaan baru yang membuat episode berikut
  ditunggu. Tidak ada plot hole yang terlihat penonton awam.

### 3. sets — dunia kampung hidup, bertekstur, tidak tembus?

- Kampung Ramadan Indonesia yang spesifik (musala, warung, gang, pos ronda,
  kontrakan), layout terasa baru, bukan template episode sebelumnya.
- **Semua** yang terlihat bertekstur, tanpa kecuali — rumah, tanah, prop
  hero, sandal. Flat polos = cacat, bukan gaya.
- **Bug tembus**: tidak ada aktor/prop menembus dinding, lantai, meja,
  kendaraan, atau satu sama lain; tidak ada benda melayang; bangunan bukan
  kotak padat dengan pintu/jendela tempelan yang tidak masuk akal; tanah
  bukan satu permukaan polos tanpa detail.
- **Cahaya dari atas**: siang/sore light ray fisik — cone terbuka dari celah
  nyata (jendela/pintu), debu hanya di dalam beam, berakhir di lantai, tidak
  menembus atap/dinding, tidak berbentuk kotak. Malam: atmosfer sodium-vapor
  terjaga, sumber cahaya masuk akal.
- Kedalaman berlapis: foreground, subjek, background terbaca; set terasa
  dihuni (density), bukan panggung kosong. Papan/tulisan utuh atau di luar
  frame, tidak terpotong separuh tanpa alasan.
- **Occlusion set**: tiang/papan/dinding tidak memotong wajah subjek atau
  menyembunyikan prop yang sedang dibicarakan.

### 4. people — tokoh terbaca, berakting, konsisten?

- Tiap tokoh bisa dibedakan di ukuran layar HP: siluet, baju, rambut/peci/
  kerudung, postur. Tidak ada klon kembar tak disengaja.
- Wajah terlihat saat bicara, tidak terhalang apa pun; ekspresi/pose
  terbaca dan termotivasi (pose berubah karena beat, bukan patung).
- Lip-sync masuk akal; mulut diam saat tidak bicara.
- Tangan dan prop yang dipegang berkontak nyata — tidak melayang, tidak
  tembus badan/meja. Kaki menapak: langkah tidak hilang, tidak meluncur,
  tidak menembus tanah. Sandal terbaca sebagai sandal bertekstur.
- Konsistensi dalam episode: baju, properti, posisi tidak berubah tanpa
  sebab yang terlihat.

### 5. motion — kamera dan gerak bersih?

- **Nol shake.** Sway handheld halus yang terus-menerus tetap shake dan
  kena cap. Kamera bergerak karena alasan cerita (mengikuti, mengungkap,
  mendekat untuk bukti), bukan drift asal.
- Pindah lokasi / ganti shot penuh = cross dissolve. Tidak ada jump cut
  antar-lokasi. Dissolve tidak menampilkan orang yang sama dobel, tidak ada
  teleport di tengah dissolve, yang masuk/keluar lewat dissolve terlihat
  cukup lama di kedua sisi.
- Tidak ada pop/ghosting, subjek tidak keluar frame saat line penting,
  kepala tidak terpotong tanpa alasan, kamera tidak menyapu masuk dinding.
- **Tembus saat bergerak** (aktor jalan menembus tiang/pintu/orang lain,
  prop menembus furnitur) dan **occlusion saat bergerak** (subjek hilang di
  balik tiang/papan di tengah shot) dinilai di baris ini juga.
- Adegan aksi ditunjukkan jelas sampai selesai, tidak dikebut/dipotong demi
  durasi. Gerak karakter punya bobot; tidak ada frozen tak disengaja.

### 6. captions — teks hanya yang harus dibaca, dan terbaca?

- Nol tulisan detik 0–3 (cap di atas). Ajakan kontribusi bukan teks.
- Teks layar hanya untuk bukti yang memang harus dibaca penonton (surat,
  ledger, hadits, papan penting) — ditahan cukup lama untuk dibaca
  (hadits/dalil 3–5 detik), ejaan benar, tidak menutupi wajah/subjek/bukti
  yang sedang ditunjuk.
- Kalau subtitle dialog dipakai sesudah detik 3: sinkron dengan suara,
  terbaca di HP, chunk pendek (bukan dinding teks), tidak menutupi aksi.
- Papan/spanduk di dalam dunia terbaca atau sengaja di luar fokus — bukan
  teks rusak/gibberish yang menarik mata.

### 7. voice-sound — suara natural, jelas, seimbang?

- Suara benar-benar natural dan beremosi sesuai beat, bukan datar robotik
  dan bukan overacting. Artikulasi jelas walau cepat; penonton tidak perlu
  mengulang untuk paham.
- Cast terbaca dari suara: narator orientasi netral, tokoh anak/dewasa/
  perempuan/laki-laki cocok peran dan konsisten sepanjang episode.
- Loudness sekitar −14 LUFS, true peak aman (cek angka laporan), dialog di
  atas musik/SFX, tidak clipping, tidak ada silence janggal di tengah line.
- SFX termotivasi dan sinkron dengan aksi; musik mendukung emosi, tidak
  menenggelamkan kata. Jeda hening hanya kalau beat-nya memang hening.

### 8. pacing — 60–90 detik yang padat tapi bernapas?

- Durasi serial 60–90 detik; isi jelas, tidak dikompres paksa dan tidak
  molor. (Di luar rentang bukan otomatis gagal — jelaskan apakah isinya
  membenarkan durasinya, lalu skor dari rasa tontonnya.)
- Perubahan visual/beat terasa tiap ±3 detik: gerak kamera, angle, prop,
  reaksi, bukti baru. Tidak ada rentang mati >3 detik tanpa informasi baru.
- Celah kontribusi tersebar awal–tengah–akhir, bukan menumpuk di ujung.
- Beat emosi dan bukti penting diberi napas; punch line tidak tertimpa
  shot berikutnya. Akhir ditahan cukup lama untuk terasa, lalu berhenti —
  tidak ada ekor kosong/frozen berlarut.

## Top fix — wajib, selalu, tepat satu

Setiap laporan rater wajib menutup dengan **satu** top fix, termasuk saat
GOOD (saat GOOD: perbaikan opsional berdaya ungkit tertinggi, bukan alasan
menahan kirim). Formatnya:

- **Apa**: satu perubahan konkret, dengan timestamp momen yang diperbaiki.
- **Kenapa**: baris mana yang naik dan cacat apa yang hilang.
- **Di mana diperbaiki**: di akar — story/scene/world/voice — tidak pernah
  dengan mengecat menutupi frame hasil render.
- **Bukan daftar**: cacat lain boleh dicatat sebagai residual, tapi top fix
  hanya satu. Rater yang memberi 10 prioritas tidak memberi prioritas.

Kalau WEAK: koordinator mengerjakan top fix itu dalam **maksimal 1 putaran
revisi** (aturan QA user — bukan loop 3 putaran ala kit eksternal), lalu
render ulang dan nilai lagi, idealnya rater segar lain dengan prompt yang
sama. Masih WEAK sesudah 1 putaran: laporkan residual apa adanya ke
koordinator/user untuk keputusan, jangan loop revisi diam-diam dan jangan
mengarang skor naik.

## Format laporan rater

```markdown
# Blind rating — <sha256-12 dari laporan prep>
Ditonton utuh: ya/tidak (tidak = INVALID, berhenti di sini)
Mengenali episode/pembuat: ya/tidak (sebutkan kalau ya)

| Baris | Skor | Bukti (timestamp) | Cap kena? |
|---|---|---|---|
| hook |  | 0:00–0:03 … |  |
| story |  |  |  |
| sets |  |  |  |
| people |  |  |  |
| motion |  |  |  |
| captions |  |  |  |
| voice-sound |  |  |  |
| pacing |  |  |  |

Total: X/80 · Baris terendah: <baris> <skor> · Verdict: GOOD / WEAK
( GOOD hanya jika semua baris ≥7 DAN total ≥60 )

Blocker (cap keras yang kena, dengan timestamp): …
Residual lain (bukan top fix): …
Top fix (tepat satu): …
```

Nilai yang di layar, bukan niat pembuatnya, bukan tingkat kesulitannya,
bukan anggarannya. Penonton yang scroll tidak tahu dan tidak peduli berapa
lama video ini dibuat — rater juga tidak boleh peduli.
