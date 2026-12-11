# SCRIPT — Saksi Kecil yang Bicara (Episode 9, season C "Anak yang Difitnah")

- **Channel:** cerita.kampung · **Format:** micro_series_cliffhanger
- **Slug:** `saksi-kecil-yang-bicara` · **Season:** C "Anak yang Difitnah", episode 9 dari 10
- **Set:** Jalan kampung, Hari 3 SIANG (SET BARU — belum pernah dipakai; 1 set, 6 zona, 24 shot) · **Durasi:** 2070f = **69,00 dtk** @ 30fps (ESTIMASI Fase 1 — voice ~64,2 dtk + freeze akhir SENGAJA 4,8 dtk; retime words.json RIIL Fase 2) · **19 line · 156 kata** · **24 shot · 20 beat** · mean shot **2,88 dtk** (dalam band channel 2,5–3,0)
- **Look:** fresh_green_daylight / golden_warm siang (god rays dari ATAS/langit, TIDAK PERNAH dari tanah) · **Hook:** Adi berjalan sendiri, pintu-pintu tertutup (visual + narator VO) · **Narator:** id_male_doc (v3) · **Ending:** pertanyaan prediksi sidang (celah kontribusi 3), trio berjalan ke balai, freeze wide 4,8 dtk
- **Suara:** narator id_male_doc v3 (7 line), adi id_male_casual v3 (4 line), kang_udin id_male_warm v3 (4 line), ibu_saksi id_female_ratna v3 (3 line, direction ibu — lihat catatan), ibu-ibu id_ibu_gosip v3 (1 line). SATU suara per speaker — tidak ada duplikasi ([VOICE_CAST_DUP]). **Anak kecil saksi TIDAK bicara dan TIDAK punya line** (tidak ada suara anak di pool — lihat "Solusi kesaksian tanpa suara anak" di bawah). Tags audio 6 line, SEMUA dari `config/audio_tags.allowed`: L3 [shouts], L5 [sad], L7 [nervous], L8 [nervous], L12 [sad], L17 [gasps]. Stability 0.5, take 1 only.
- **Ibu saksi:** id_female_ratna — suara yang SAMA dengan Ep4 (kontinuitas: Ep4 mengunci ibu saksi ke id_female_ratna; satu-satunya suara cewek yang dipakai untuk ibu di episode itu). Dibedakan dari Bu Ratna lewat direction: ibu saksi = pelan, protektif, [nervous]/[sad], energy rendah; Bu Ratna (tidak muncul di episode ini) = tegas/menekan. JANGAN pakai suara cowok untuk ibu.
- **Pak Haji:** muncul BISU sebagai cameo visual (lewat di jalan, tasbih di tangan) — TIDAK punya line. Suaranya tidak dipakai di episode ini.
- **Pak RT, Bu Ratna, Ayah angkat:** TIDAK muncul di episode ini (sidang sudah diumumkan Ep8; Bu Ratna tidak perlu hadir untuk pembalikan tasbih; ayah tetap di kontrakan).
- **TANPA penomoran episode di mana pun** (keputusan user 2026-12-05).
- **Detik 0–3 NOL tulisan di layar** (tuning v5): hook visual + suara saja. Fase 2 WAJIB menekan subtitle/overlay pada f0–90 ([NO_TEXT_0_3S] di story.ts).
- **Jumlah Rp500.000 TIDAK disebut di episode ini** (kanon v5 — hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10). Kotak amal bahkan tidak disebut sama sekali; yang disebut hanya "kertas itu" (lembar ledger yang dirobek Ep8).

## Dialog lengkap

| Line | Pembawa (voice) | Shot | Detik | Teks (v3, tags hanya yang ditandai) | Kata |
|------|------|------|-------|--------------------------------------|------|
| L1 | NARATOR (id_male_doc) | S1 | 0,0–2,9 | Siang hari ketiga. Tidak ada yang menyapa Adi. | 8 |
| L2 | NARATOR (id_male_doc) | S2 | 2,9–6,6 | Pagi tadi di balai, tidak ada tangan yang terangkat untuknya. | 10 |
| L3 | IBU-IBU (id_ibu_gosip) | S3 | 6,6–9,6 | [shouts] Itu dia anaknya! Tutup pintu, jangan didengar! | 7 |
| L4 | NARATOR (id_male_doc) | S4 | 9,6–12,2 | Pintu demi pintu tertutup. Adi jalan sendirian. | 7 |
| L5 | ADI (id_male_casual) | S5 | 12,2–16,1 | [sad] Kalau kalian jadi aku, kalian masih jalan, atau pulang? | 9 |
| L6 | NARATOR (id_male_doc) | S6 | 16,1–18,3 | Dari belakang, langkah kecil mengejar Adi. | 6 |
| L7 | ADI (id_male_casual) | S7 | 18,3–20,9 | [nervous] Kamu... kamu yang kemarin di musala? | 6 |
| L8 | IBU SAKSI (id_female_ratna, dir. ibu) | S8 | 20,9–24,3 | [nervous] Nak, pulang! Ibu sudah bilang jangan ikut campur! | 8 |
| L9 | NARATOR (id_male_doc) | S9 | 24,3–28,7 | Anak itu tidak bicara. Dia hanya menunjuk ke arah musala, lalu mengangguk. | 12 |
| L10 | IBU SAKSI (id_female_ratna, dir. ibu) | S10 | 28,7–32,6 | Dia bilang, dia lihat Bu Ratna di jendela musala. | 9 |
| L11 | KANG UDIN (id_male_warm) | S11 | 32,6–37,3 | Saya di tangga, dia di jendela. Kami lihat orang yang sama. | 11 |
| L12 | IBU SAKSI (id_female_ratna, dir. ibu) | S12–S14 | 37,3–43,4 | [sad] Semua orang diam waktu kertas itu dirobek. Hari ini ibu nggak mau diam lagi. | 14 |
| L13 | NARATOR (id_male_doc) | S15 | 43,4–45,6 | Lihat tasbih di tangan Pak Haji. | 6 |
| L14 | KANG UDIN (id_male_warm) | S16–S17 | 45,6–49,0 | Tasbih Pak Haji polos. Yang ini ada hurufnya. | 8 |
| L15 | ADI (id_male_casual) | S17 | 49,0–50,5 | R. Hurufnya R. | 3 |
| L16 | ADI (id_male_casual) | S18 | 50,5–54,4 | Kalau bukan Pak Haji... huruf R ini punya siapa? | 9 |
| L17 | KANG UDIN (id_male_warm) | S19 | 54,4–55,9 | [gasps] R... Ratna. | 2 |
| L18 | KANG UDIN (id_male_warm) | S20 | 55,9–60,2 | Sidang malam ini jam tujuh. Kita jalan ke balai, sama-sama. | 10 |
| L19 | NARATOR (id_male_doc) | S21 | 60,2–64,2 | Sidang malam ini, jam tujuh. Siapa yang pulang dengan nama bersih? | 11 |
| — | (sunyi) | S22–S24 | 64,2–69,0 | Trio berjalan ke arah balai, TANPA KATA (4,8 dtk) | 0 |

**Total: 156 kata.** Narator 60 kata, dialog 96 kata.

## Estimasi durasi

- Narator (60 kata @ ~2,7 kata/dtk, id_male_doc): ≈ 22,0 dtk
- Dialog (96 kata @ ~2,3 kata/dtk, v3 emosional): ≈ 42,2 dtk
- Keheningan visual akhir (trio berjalan + wide balai, SENGAJA): 4,8 dtk
- **Total ESTIMASI: 69,00 dtk (2070f)** — dalam band 60–90 dtk serial baru; retime words.json RIIL Fase 2.
- WPS ESTIMASI: 156 / 69,00 = **2,26** (di bawah gate 2,3 — lihat waiver [ACTING_WPS] di story.ts; preseden Ep1 2,15, Ep2 2,10, Ep8 2,21).

## Solusi kesaksian tanpa suara anak (WAJIB — tidak ada suara anak di pool)

Anak kecil saksi TIDAK punya satu pun line dialog bersuara di episode ini. Kesaksiannya tersampaikan lewat TIGA jalur yang semuanya tertulis eksplisit di naskah:

1. **Visual (S7, S9):** anak mengejar Adi dan menarik bajunya (S7); anak menunjuk ke arah musala lalu mengangguk kuat-kuat sambil menoleh takut ke arah ibunya (S9) — narator L9 hanya MENDESKRIPSIKAN gerakan yang terlihat ("Dia hanya menunjuk ke arah musala, lalu mengangguk"), bukan membacakan pikirannya.
2. **Ibu mengulang kata-katanya (S10, L10):** ibu saksi berkata, "Dia bilang, dia lihat Bu Ratna di jendela musala." — kalimat ini adalah RELAY: ibu mengucapkan apa yang anaknya sampaikan (tanpa suara), sambil anak di sampingnya mengangguk membenarkan. Inilah kesaksian yang didengar penonton — lewat suara ibu, bukan suara anak.
3. **Koroborasi Kang Udin (S11, L11):** Kang Udin menegaskan dia melihat orang yang sama dari tangga ("Saya di tangga, dia di jendela. Kami lihat orang yang sama.") — dua saksi, dua sudut, satu orang yang dilihat.

**Fase 2 WAJIB:** anak TIDAK PERNAH membuka mulut seolah bicara (mulut tertutup di semua shot; gerakan hanya menunjuk/mengangguk/menarik baju); tidak ada subtitle yang seolah-olah diucapkan anak; `voice/lines.json` TIDAK BOLEH berisi speaker anak.

## Rantai but / therefore

1. Siang hari ketiga, Adi berjalan sendirian di jalan kampung — **BUT** tidak ada warga yang menyapa; pagi tadi di balai tidak ada tangan yang terangkat untuknya (Ep8).
2. **BUT** pintu demi pintu tertutup di depannya; ibu-ibu menyuruh menutup pintu — **THEREFORE** Adi sudah kalah di mata warga, dan dia bertanya ke penonton: masih jalan, atau pulang?
3. **BUT** langkah kecil mengejar dari belakang: anak saksi menarik baju Adi — dia mau bicara, tapi takut ibu.
4. **BUT** ibunya datang menarik pulang ("jangan ikut campur", sama seperti Ep4) — **THEREFORE** anak itu tidak bicara; dia hanya menunjuk ke arah musala, lalu mengangguk.
5. **THEREFORE** ibunya sendiri yang mengulang kata-kata anak itu: dia lihat Bu Ratna di jendela musala — **BUT** kesaksian itu baru lengkap saat Kang Udin menambahkan: dia di tangga, anak di jendela, mereka lihat orang yang sama.
6. **BUT** ibu saksi akhirnya memutuskan tidak diam lagi — semua orang diam waktu kertas bukti dirobek (Ep8), hari ini dia tidak mau diam — **THEREFORE** pintu yang ditutup warga kini ada satu yang dibuka dari dalam: keberanian ibu + anak.
7. **BUT** tasbih di tangan Adi masih menyimpan huruf R — **THEREFORE** Pak Haji lewat dengan tasbihnya sendiri: macro membandingkan dua tasbih coklat, satu polos (Pak Haji), satu berhuruf R (Adi).
8. **BUT** kalau bukan Pak Haji, huruf R itu punya siapa? — **THEREFORE** Kang Udin yang menyebutnya: R... Ratna. Pembalikan tasbih selesai — bukan lewat narasi, melainkan lewat dua macro + satu nama yang diucapkan karakter.
9. **THEREFORE** ketiganya berjalan ke balai, sama-sama — sidang malam ini jam tujuh, dan narator bertanya ke penonton: siapa yang pulang dengan nama bersih?

## Pertanyaan misteri (satu kalimat)

**"Siapa yang ngambil isi kotak amal musala?"**

- **Jawaban (DIUNGKAP DI Ep10, bukan episode ini):** Bu Ratna — dia ambil untuk tutup utang arisan Rp500.000 yang jatuh tempo hari itu. Bukti final: tasbih berinisial R miliknya + saksi anak kecil yang lihat dia dari jendela musala + Kang Udin.
- **Yang DIUNGKAP di episode ini:** (1) anak kecil akhirnya bicara — lewat relay ibunya — dia lihat Bu Ratna di jendela musala; (2) huruf R di tasbih BUKAN milik Pak Haji (tasbih Pak Haji polos) — R itu Ratna (L17, diucapkan Kang Udin sebagai pikirannya sendiri, setelah dua macro membandingkan tasbih).
- **Teori pertama / klaim palsu (diperkuat Ep8, dibantah DI SINI secara visual):** Adi yang ngambil — warga makin yakin setelah lembar bukti dirobek dan tidak ada tangan terangkat. Bantahan visual DI EPISODE INI: dua saksi dari dua sudut (tangga + jendela) melihat orang yang sama, dan tasbih berhuruf R bukan milik Pak Haji.
- **Yang TIDAK dijawab episode ini:** apakah sidang malam ini memihak Adi; apa reaksi Bu Ratna saat tasbih + saksi dibawa ke balai; jumlah Rp500.000 (baru Ep10, Bu Ratna kepleset).

## Information ledger (siapa tahu apa, kapan)

| # | Informasi | Yang tahu | Kapan penonton tahu |
|---|-----------|-----------|---------------------|
| 1 | Siang hari ketiga; tidak ada warga menyapa Adi | Semua | S1 (0–2,9 dtk, hook) |
| 2 | Pagi tadi di balai, tidak ada tangan terangkat untuk Adi | Semua (recall Ep8) | S2 (2,9–6,6 dtk) |
| 3 | Ibu-ibu menyuruh tutup pintu, jangan dengar Adi | Semua | S3 (6,6–9,6 dtk) |
| 4 | Pintu demi pintu tertutup; Adi jalan sendirian | Semua | S4 (9,6–12,2 dtk) |
| 5 | Anak kecil mengejar Adi, menarik bajunya | Semua (visual, TANPA SUARA) | S7 (18,3–20,9 dtk) |
| 6 | Ibu saksi menarik anak pulang ("jangan ikut campur") | Semua | S8 (20,9–24,3 dtk) |
| 7 | Anak menunjuk musala + mengangguk (kesaksian visual) | Semua (visual + narator L9 mendeskripsikan gerakan) | S9 (24,3–28,7 dtk) |
| 8 | Anak lihat Bu Ratna di jendela musala (relay ibu) | Semua (L10 — ibu mengulang kata anak) | S10 (28,7–32,6 dtk) |
| 9 | Kang Udin lihat orang yang sama dari tangga | Semua (L11) | S11 (32,6–37,3 dtk) |
| 10 | Ibu saksi memutuskan tidak diam lagi (keputusan moral) | Semua (L12) | S12–S14 (37,3–43,4 dtk) |
| 11 | Tasbih Pak Haji polos (macro, tanpa huruf) | Semua (visual S16) | S16 (45,6–49,0 dtk) |
| 12 | Tasbih Adi berhuruf R di manik ujung (macro) | Semua (visual S17) | S17 (49,0–50,5 dtk) |
| 13 | R itu Ratna (diucapkan Kang Udin, pikirannya sendiri) | Semua (L17) | S19 (54,4–55,9 dtk) |
| 14 | Sidang malam ini jam tujuh; trio jalan ke balai | Semua | S20–S24 (55,9–69,0 dtk) |
| 15 | Jumlah Rp500.000 | HANYA Bu Ratna (TIDAK disebut) | — (baru Ep10) |

Aturan ledger: tidak ada fakta baru di CTA (L19 hanya menunjuk sidang yang sudah diumumkan Ep8 + trio yang sedang berjalan). Freeze S22–S24 bukan fakta baru — gambar tanpa kata setelah CTA.

## 3 celah kontribusi penonton (TUNING v5 — via VOICE, bukan teks)

1. **Adi (karakter, pilihan moral — AWAL) — L5:** "[sad] Kalau kalian jadi aku, kalian masih jalan, atau pulang?" — Penonton diposisikan sebagai Adi setelah semua pintu tertutup: berjuang terus atau menyerah? (Kelanjutan langsung pertanyaan Ep8 L16 "masih berjuang, atau nyerah?" — kali ini dalam bentuk aksi: jalan vs pulang.)
2. **Narator (spot clue visual — TENGAH) — L13:** "Lihat tasbih di tangan Pak Haji." — Narator HANYA mengarahkan mata penonton ke benda yang terlihat (bukan deduksi, bukan teori). Penonton yang memperhatikan macro S16–S17 akan melihat sendiri: tasbih Pak Haji polos, tasbih Adi berhuruf R — SEBELUM Kang Udin mengucapkannya di L14.
3. **Narator (prediksi netral — AKHIR) — L19:** "Sidang malam ini, jam tujuh. Siapa yang pulang dengan nama bersih?" — Prediksi sidang: penonton menebak hasil sidang Ep10 dari bukti yang sudah ada (saksi anak + tasbih R), tanpa fakta baru.

**Larangan yang dipatuhi:** narator TIDAK membacakan deduksi penonton — tidak ada "kok...?", "berarti...", "ternyata...", "kalian sadar nggak...?", "ini artinya..." di naskah mana pun. Narator hanya fakta + celah terbuka (L1, L2, L4, L6, L9, L13, L19). L13 adalah arahan pandang ke clue visual (spot clue), bukan deduksi. Penyebutan "R... Ratna" (L17) dilakukan KANG UDIN sebagai karakter yang mengucapkan pikirannya sendiri — yang dibolehkan tuning v5 — bukan oleh narator.

## Makna tersirat (satu kalimat)

Jalan kampung yang menutup semua pintunya akhirnya dibuka oleh satu pintu kecil — keberanian seorang anak dan ibunya — dan tasbih yang tadinya buram kini terbaca sebagai sebuah nama.

## Catatan produksi (Fase 2)

- **Baju Adi BIRU** (kemeja biru, sama seperti Ep1 S10–S11 + Ep4) — jangan ubah warna. Keranjang kerupuk anyaman bertekstur tetap di tangan Adi saat berjalan (S1–S6); kerupuk TIDAK jatuh lagi di episode ini.
- **Pintu tertutup (S2–S4):** pintu-pintu kayu BERTEKSTUR menutup satu-satu di depan Adi — penutupannya PELAN (bukan dibanting), yang pelan justru menyakitkan (preseden Ep4 S9). Tangan warga di gagang pintu terlihat; wajah warga TIDAK perlu ditampilkan jelas — yang penting gerakannya.
- **Anak kecil (S7, S9–S10):** anak berlari kecil mengejar Adi, menarik ujung baju Adi (S7); menunjuk ke arah musala dengan tangan terulur, lalu mengangguk kuat-kuat sambil menoleh takut ke ibu (S9). Mulut anak TERTUTUP di semua shot. Jangan buat dia bicara; jangan beri dia subtitle.
- **Ibu saksi (S8, S10, S12–S14):** tangan ibu di bahu anak saat menarik pulang (S8); di S10 ibu bicara sambil anak mengangguk di sampingnya — relay L10 HARUS difilmkan sebagai ibu bicara + anak mengangguk dalam satu frame. Di S12–S14 wajah ibu berubah malu → tegas (keputusan moral).
- **Dua macro tasbih (S16–S17) — PEMBALIKAN HARUS LEWAT VISUAL:** S16 macro tasbih Pak Haji: butiran kayu coklat BERTEKSTUR, manik ujung POLOS tanpa huruf (kamera cukup dekat sampai polosnya terbaca, bukan buram); S17 macro tasbih Adi: manik ujung yang SAMA persis bentuknya, dengan huruf R kecil terukir — R HARUS terbaca di stills (verifikasi crop 2x, preseden Ep6). Jangan sampai satu pun macro buram/tidak terbaca; kalau R tidak terbaca, pembalikan gagal.
- **Pak Haji (S15):** lewat di jalan dengan tasbih di tangan, mengangguk pelan ke arah Adi — BISU, tanpa line. Pakaian + tasbihnya coklat, mirip tasbih Adi (red herring visual) — yang membedakan HANYA manik ujung (S16 vs S17).
- **Kang Udin (S11, S20):** di S11 dia masuk frame dari arah musala (dia baru dari tangga — konsisten kanon: dia yang perbaiki lampu); di S20 dia berjalan di sisi Adi menuju balai.
- **Trio berjalan (S22–S24):** Adi di tengah, Kang Udin di satu sisi, anak + ibu di sisi lain — berjalan ke arah balai di ujung jalan (balai terlihat kecil di kejauhan, S24). God rays siang dari ATAS jatuh di jalan. TIDAK ADA shake.
- **God rays:** siang, HANYA dari atas/langit lewat sela atap + dahan pohon — TIDAK PERNAH dari tanah (gate qa_light_above_only). Wajib terlihat juga di close-up.
- **Zero shake:** KICKS=[] — tidak ada shake di shot mana pun.
- **Subtitle f0–90:** DITEKAN (hook 0–3 dtk nol tulisan di layar).
- **Tidak ada dalil cutaway** di episode ini — beat agama mendarat di resolusi musim (Ep10), bukan di tengah misteri.
- **Jalan Adi:** Adi berjalan dari ujung barat jalan (S1) ke tengah (S5–S14) lalu ke arah balai di timur (S22–S24) — SATU arah, tanpa teleport; perpindahan antar zona terjadi OFF-SCREEN selama dissolve (preseden Ep1 S12). Tidak ada stride/gait panjang yang perlu di-cap; langkah Adi pelan, bukan lari.
- **voice/words.json:** dibuat Fase 2 dari voice generation (take 1 only); story.ts mengimpor `./voice/words.json` mengikuti pola Ep1/Ep7/Ep8 — tsc akan gagal sampai file itu ada (sama seperti Ep1 Fase 1). `voice/words.stub.json` adalah estimasi Fase 1 (156 kata, timing per-line sesuai tabel di atas).

## Pertentangan dengan BIBLE.md (brief v5 menang — dilaporkan ke koordinator)

1. **BIBLE §5 (timeline Hari 3 siang, Ep9 outline):** "Adi menuju sidang, pintu balai ditutup dari dalam." — Kalimat "pintu balai ditutup dari dalam" SUDAH terjadi di Ep8 (L15: "Pintu balai ditutup. Adi tinggal sendirian."). Brief v5 Ep9: episode BERAKHIR dengan Adi + Kang Udin + saksi kecil BERJALAN ke balai (sidang jam 19:00 malam ini), bukan dengan pintu balai yang ditutup. Brief menang: tidak ada pintu balai yang ditutup di episode ini; balai hanya terlihat dari kejauhan di S24.
2. **BIBLE §3 / §7 (tabel episode):** slug Ep9 "belum ditentukan". Brief v5 menetapkan slug kerja `saksi-kecil-yang-bicara` + judul "Saksi Kecil yang Bicara". Brief menang.
3. **Brief v5 (voice cast):** "ibu kedua id_ibu_sepuh" — di Ep8, id_ibu_sepuh adalah ibu KEDUA (warga lain, bukan ibu saksi). Di Ep9, satu-satunya ibu yang bicara selain ibu-ibu gosip adalah IBU SAKSI, yang suaranya dikunci Ep4 ke id_female_ratna (kontinuitas karakter). id_ibu_sepuh TIDAK dipakai di episode ini karena tidak ada karakter ibu kedua — menciptakan karakter baru hanya untuk memakai suara itu akan menambah kebisingan. Keputusan: ibu saksi = id_female_ratna (Ep4), ibu-ibu gosip = id_ibu_gosip (Ep8). Dilaporkan ke koordinator.
4. **BIBLE §5 (Ep9 outline):** "kebenaran kedua: tasbih milik Bu Ratna" — SESUAI dengan brief (L17 "R... Ratna", diucapkan Kang Udin setelah dua macro); Ep8 SCRIPT.md juga menegaskan "R = Ratna baru Ep9". Tidak ada pertentangan — hanya dicatat bahwa pengungkapannya dilakukan karakter (Kang Udin), bukan narator, sesuai tuning v5.
5. **BIBLE §4 rantai bukti #9:** "Tasbih mirip punya Pak Haji (red herring) — dibedakan oleh inisial R, Ep9–Ep10." — SESUAI; pembedaan dilakukan di episode ini lewat dua macro (S16 polos vs S17 berhuruf R).
