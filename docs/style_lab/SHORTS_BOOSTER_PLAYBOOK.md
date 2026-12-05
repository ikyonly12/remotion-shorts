# Shorts Booster Playbook: retensi tinggi dan jalur monetisasi

Disusun 5 Desember 2026. Berlaku untuk gaya "Dunia Bungkus" (lihat `paperworld/UPGRADE_BACKLOG.md`, 5 upgrade visual disimpan terpisah) dan untuk channel lain di `config/channels.json`.

Status sumber:
- **[RESMI]**: halaman bantuan atau blog Google/YouTube.
- **[BLOG]**: blog kreator atau vendor. Angka mereka hanya arah, bukan patokan.

---

## 0. Realita monetisasi (baca dulu)

### Syarat saat ini [RESMI, support.google.com/youtube/answer/72851]
- 1.000 subscriber **dan** salah satu dari:
  - 4.000 jam tonton long-form dalam 12 bulan, **atau**
  - 10 juta *qualified Shorts views* dalam 90 hari.
- Jam tonton dari feed Shorts **tidak** dihitung ke 4.000 jam.
- Wajib: tanpa strike aktif, verifikasi 2 langkah, AdSense terhubung. Review biasanya sekitar 1 bulan.

### Mulai 1 Februari 2027 [RESMI, blog Google Indonesia 10 Agustus 2026]
- **Pendaftar baru:** 8.000 jam tonton dalam 365 hari, **atau 20 juta** Shorts views dalam 90 hari. Ambangnya naik dua kali lipat.
- **Anggota YPP yang sudah masuk** tidak terdampak ambang baru itu.
- **Bagi hasil Shorts:** channel harus menjaga 10 juta Shorts views per 90 hari bergulir. Kalau turun di bawahnya, tetap di YPP dan tetap dapat dari long-form, tapi bagi hasil Shorts berhenti sampai angkanya tercapai lagi.
- **Ketentuan baru:** harus diterima di YouTube Studio paling lambat 31 Januari 2027.
- **Catatan:** halaman bantuan YPP belum menampilkan angka 8.000/20 juta. Dokumen resminya belum sinkron, jadi cek ulang di YouTube Studio saat mendaftar.

### Arti praktisnya
- **Tidak ada jalur instan.** 10 juta views dalam 90 hari setara rata-rata **~111 ribu views per hari** selama 3 bulan. Setelah 1 Februari 2027, 20 juta berarti ~222 ribu per hari.
- **Jalur long-form** (4.000 → 8.000 jam) sering lebih realistis untuk channel animasi. Satu video 8–10 menit yang ditonton 3.000 kali dengan rata-rata 4 menit sudah menghasilkan 200 jam.
- **Strategi gabungan:** Shorts untuk penemuan, long-form untuk jam tonton dan RPM. Contohnya kompilasi musim dari episode buatan kita sendiri dengan penyambung baru, bukan sekadar disambung (lihat §M).

### Uang dari Shorts [RESMI, answer/12504220]
- **Bagi hasil:** kreator mendapat 45% dari alokasinya. Musik tidak mengurangi persentase itu, tapi musik berlisensi memecah porsi pool.
- **Musik buatan sendiri:** lebih aman dan tidak memicu klaim. Shorts lebih dari 1 menit yang berisi konten terklaim tidak dimonetisasi sama sekali.
- **RPM Indonesia:** rendah. Saya tidak menemukan angka Shorts Indonesia yang andal. Penonton berbahasa Inggris umumnya membayar lebih tinggi [BLOG].

---

## A. Hook: frame 0 sampai 1 detik

Sinyal pertama algoritma adalah **Viewed vs Swiped Away** [BLOG, konsisten antar sumber]. Target: >70% memilih menonton.

1. **Frame pertama sudah bergerak dan sudah bercerita.** Jangan pakai logo, intro, atau set yang diam. Pop-up opener (upgrade 4) harus sudah berdiri sebagian di frame 0, tidak dimulai dari kertas rata kosong.
2. **Pertanyaan atau konflik terlihat tanpa suara.** Contoh: bakwan ditarik benang dari tangan tokoh, atau bayangan tokoh lari duluan (upgrade 1). Viewer harus bertanya "kenapa?" dalam 1 detik.
3. **Bunyi di frame 0.** Bunyi signature (sret kertas atau gunting) ditambah kalimat pertama yang langsung ke konflik. Tanpa "Halo guys".
4. **Kartu hook 3–5 kata** sebagai benda kertas di dunia, terbaca di detik 0,3.
5. **Uji hook antar episode.** Jangan upload ulang video yang sama, karena itu melanggar kebijakan reused content. Catat hasilnya di ledger eksperimen.

## B. Retensi di tengah: jangan beri alasan untuk swipe

1. **Re-hook tiap 3–5 detik:**
   - Tiap beat membuka pertanyaan baru sebelum pertanyaan lama dijawab (open loop berantai).
   - Perubahan keadaan visual tiap ~2,5–3 detik, sesuai pace channel kita.
2. **Eskalasi bertahap.** Contoh: "5 menit → 1 jam → satu pintu lagi" di video referensi. Pakai pola "satu gorengan lagi → dua → seplastik".
3. **Payoff di 80–90% durasi, bukan di akhir.** Detik-detik terakhir dipakai untuk loop.
4. **Buang semua ruang mati:** jeda tanpa informasi, napas, atau gerak kamera kosong. Ingat, viewer sekarang bisa menonton 2x [RESMI, update Juni/Juli 2026].
5. **Cerita harus terbaca tanpa teks.** Viewer bisa menyalakan Clear Screen yang menyembunyikan UI dan teks. Teks tetap membantu viewer yang menonton tanpa suara, tapi gambar harus bisa bercerita sendiri.

## C. Loop: penggandaan views gratis

1. **Frame terakhir = frame pertama.** Video referensi melakukan ini (detik 30 → detik 1).
2. **Kalimat melingkar:** narasi terakhir terputus di tengah dan disambung oleh kalimat pembuka.
3. **Wadah ditutup lalu dibuka lagi** (upgrade 3). Kaleng menutup di akhir dan membuka di awal, jadi loopnya alami.
4. **Visual sedikit berubah saat loop**, supaya terasa seperti "temuan" dan bukan trik [BLOG CapCut].

## D. Durasi

- **Sumber [BLOG] berbeda-beda:** retensi terkuat di 15–40 detik, menurun setelah ~45 detik di banyak niche. Shorts boleh sampai 3 menit, tapi tidak ada bukti durasi panjang lebih baik.
- **Temuan untuk kita:** `cerita.kampung` saat ini disetel **50–70 detik** di `config/channels.json`. Rekomendasi: uji **25–40 detik** untuk channel baru Dunia Bungkus. Pertahankan durasi panjang hanya kalau data retensi kita sendiri membuktikannya.
- **Patokan [BLOG]:** di bawah 30 detik, average percentage viewed di atas 100% (karena loop) itu umum. Di 60 detik ke atas butuh 80–90%.

## E. Audio

1. **Master −14,2 LUFS** (video referensi hanya −19,6, terlalu pelan di feed).
2. **Logo suara:** satu bunyi kertas yang sama di setiap pembuka.
3. **Musik buatan sendiri** atau CC0. Hindari lagu berlisensi agar tidak terklaim dan pool tidak terpecah.
4. **Foley material** (kresek, kertas minyak, gunting): kepuasan ASMR membuat orang betah.
5. **Suara sudah cocok dengan visual di frame 0.**

## F. Teks dan safe zone

1. **Safe zone:** jaga teks dan wajah dari area UI Shorts (judul dan tombol di bawah, kolom tombol di kanan).
2. **Maksimal 3–5 kartu teks per video.** Kartu menjadi benda di dunia, bukan stiker di layar.
3. **Subtitle untuk penonton tanpa suara** tetap ada di channel yang memakai narasi, dengan preset channel.

## G. Seri, karakter, dan IP

1. **Tokoh tetap.** Penonton kembali karena tokoh, bukan karena gaya. 61% penggemar animasi usia 14–24 menyukai serial indie sama atau lebih dari studio [RESMI, laporan YouTube 2026].
2. **Fitur Shorts series:** kelompokkan episode menjadi musim dengan putar berurutan [RESMI, Made on YouTube 2026].
3. **Nomor episode di kartu.** Cliffhanger kecil hanya di episode bersambung, jangan semuanya.
4. **Lapisan meme:** buat versi tokoh menari atau bereaksi pada audio tetap. 66% penggemar animasi 14–24 menonton meme animasi tiap minggu [RESMI].

## H. Engagement: share mengalahkan like

1. **Relatable spesifik Indonesia** ("bapak-bapak di warung", "emak lihat kresek") memancing **share ke WhatsApp**.
2. **Pertanyaan pilihan di dalam cerita:** "Kamu tim bakwan atau tahu isi?" sebagai kartu di akhir. Ini memancing komentar.
3. **Balas komentar pertama dengan heart dan reply** di jam pertama. Komentar terbaik bisa dijadikan ide episode berikutnya.
4. **Jangan meminta subscribe secara verbal di tengah cerita.** Biarkan outro channel (`outro_text`) yang mengerjakannya.

## I. Kemasan dan jadwal

1. **Judul Shorts** pendek dan memancing rasa ingin tahu, tidak mengulang kartu hook.
2. **Frame sampul** dipilih manual karena tampil di halaman channel dan pencarian.
3. **Jadwal konsisten** (slot di `config/channels.json`). Jangan hapus video yang performanya kurang.
4. **Volume tidak boleh mengorbankan keunikan** (lihat §M). Lebih aman 3–5 episode per minggu yang benar-benar berbeda daripada 3 per hari yang mirip.

## J. Lingkaran data (otomatisasi)

Metrik yang dipantau per video:
- Viewed vs Swiped (target >70%)
- Retensi 3 detik
- Average percentage viewed (target >90%, idealnya >100%)
- Rewatch
- Share dan subscriber per 1.000 views

Usulan teknis:
- Tarik data dengan YouTube Analytics API lewat uploader yang sudah ada (`uploader/`).
- Masukkan ke `experience/` sebagai pelajaran per pola hook, durasi, dan format, bukan per slug privat. Isinya: hook mana yang paling sedikit di-swipe, durasi mana yang tertinggi APV-nya.

## K. Bahasa: upgrade RPM

- Pipeline kita sudah mendukung Bahasa Indonesia dan Inggris.
- Dunia Bungkus sangat visual dengan teks minim, jadi **versi Inggris** murah dibuat: ganti kartu dan suara.
- Sebaiknya channel terpisah, supaya algoritma tidak bingung soal audiens.

## L. Pendapatan di luar iklan

- **Fan funding dan Shopping.** Batas di tier lebih rendah tidak berubah [RESMI], tapi angkanya tidak tercantum di halaman yang saya baca.
- **Integrasi brand di dunia kertas:** papan warung, bungkus, atau kaleng bisa menjadi slot sponsor yang alami. Wajib ditandai sebagai paid promotion.
- **Lisensi IP tokoh:** stiker WhatsApp/LINE, merchandise, dan konten anak.

## M. Keamanan kebijakan: syarat agar bisa dimonetisasi

Isi kebijakan resmi *inauthentic content* (answer/1311392, perubahan 15 Juli 2025):
- **Tidak boleh:** konten AI dengan template generik yang terkesan diproduksi massal tanpa wawasan orisinal, alur cerita bertemplate, dan klip AI yang tidak berhubungan disambung-sambung.
- **Boleh:** "menggunakan AI untuk memvisualisasikan karakter dan narasi unik yang Anda ciptakan".

Kesesuaian dengan kita:
- Tokoh orisinal, cerita bespoke, `qa_story_variety` (template similarity <0,60), dan setting unik per episode sudah sesuai arah kebijakan. **Pertahankan gate ini sebagai pelindung monetisasi**, bukan sekadar QA.
- Simpan bukti arahan kreatif manusia (SCRIPT, BLUEPRINT, revisi) per episode. Ini berguna kalau ada review.
- **Kompilasi long-form** dari Shorts kita sendiri: tambahkan narasi penyambung, adegan baru, atau komentar, supaya tidak terbaca sebagai re-upload tanpa nilai tambah.

**⚠ Risiko spesifik: channel `duit.santai`.** Kebijakan resmi: persona AI yang tampil sebagai ahli manusia untuk topik **keuangan**, kesehatan, hukum, atau politik **tidak bisa dimonetisasi**. Narator duit.santai harus tidak tampil sebagai "pakar keuangan". Lebih aman memakai tokoh fiksi warga biasa yang berbagi pengalaman, plus disclaimer "bukan nasihat keuangan" yang sudah ada.

**Label AI:** konfigurasi channel kita sudah `ai_disclosure: true`. Halaman yang saya baca tidak memuat aturan label konten sintetis. Aturan itu ada di artikel bantuan terpisah yang belum saya periksa.

---

## Prioritas eksekusi

1. **Sekarang:** putuskan jalur monetisasi. Kejar 10 juta Shorts views sebelum 1 Februari 2027 (berat), atau bangun jalur long-form 4.000 → 8.000 jam berdampingan dengan Shorts.
2. **Episode pertama Dunia Bungkus:** durasi 25–40 detik, hook bergerak di frame 0, loop sempurna, master −14,2 LUFS, maksimal 3 kartu teks, tokoh tetap.
3. **Lingkaran data:** tarik Analytics API ke `experience/`.
4. **Versi Inggris** setelah format terbukti.
5. **Audit kebijakan duit.santai** sebelum channel itu upload.

## Sumber
- [YouTube Help: YPP overview & eligibility](https://support.google.com/youtube/answer/72851)
- [YouTube Help: Shorts monetization policies](https://support.google.com/youtube/answer/12504220?hl=en)
- [YouTube Help: channel monetization policies](https://support.google.com/youtube/answer/1311392)
- [Google Indonesia: Peluang Monetisasi Baru dan Perubahan pada YPP](https://blog.google/intl/id-id/products/platforms/peluang-monetisasi-baru-dan-perubahan-pada-youtube-partner-program/)
- [YouTube Culture & Trends: independent animation](https://blog.youtube/culture-and-trends/independent-animation-trends-report/)
- [Made on YouTube 2026 (9to5Google)](https://9to5google.com/2026/09/23/made-on-youtube-2026/)
- [Shorts update: hearts & 2x speed (Metricool)](https://metricool.com/youtube-shorts-update-hearts-2x-playback-speed-and-a-cleaner-viewer-experience/)
- [Shorts algorithm 2026 (gyre.pro)](https://gyre.pro/blog/understanding-the-youtube-shorts-algorithm-a--guide)
- [Shorts algorithm signals (veefly)](https://veefly.com/youtube-shorts-algorithm/)
- [Shorts length study (Adobe)](https://www.adobe.com/express/learn/blog/youtube-shorts-length-study)
- [Ideal Shorts length (Opus)](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention)
- [Looping narrative hooks (CapCut)](https://www.capcut.com/create/looping-narrative-hooks-watch-time)
- [Shorts RPM 2026 (AIR Media-Tech)](https://air.io/en/monetization/what-rpm-can-you-expect-from-shorts-in-2026)
