# SCRIPT — Taruhan yang Naik (Episode 5, season C "Anak yang Difitnah")

- **Channel:** cerita.kampung · **Format:** micro_series_cliffhanger
- **Slug:** `taruhan-yang-naik` · **Season:** C "Anak yang Difitnah", episode 5 dari 10 (MIDPOINT)
- **Set:** Balai warga, siang — PEMAKAIAN PERTAMA balai (set baru; dipakai ulang Ep8 + Ep10) · **Durasi:** 2340f = **78,00 dtk** @ 30fps (ESTIMASI Fase 1 — retime dari words.json RIIL di Fase 2) · **16 line · 156 kata** · **26 shot · 17 beat** · mean shot **3,00 dtk** (band channel 2,5–3,0)
- **Look:** fresh_green_daylight / golden_warm siang (god rays dari ATAS lewat jendela tinggi balai — TIDAK PERNAH dari tanah) · **Hook:** cold_dialogue (ancaman pemilik kontrakan) · **Narator:** id_male_doc (v3) · **Ending:** pertanyaan moral Adi (celah kontribusi 4), CU tighter + push-in
- **Suara:** narator id_male_doc v3 (4 line), pemilik kontrakan id_male v3 (2 line), ayah angkat id_male v3 (1 line), ibu-ibu 1 + ibu-ibu 2 id_female_ratna v3 (1 line masing-masing, direction berbeda), bu_ratna id_female_ratna v3 (1 line), pak_rt id_bapak_tegas v3 (3 line), adi id_male_casual v3 (3 line). Tags audio 8 line: L1 [angry], L3 [nervous], L4 [angry], L6 [curious], L7 [angry], L8 [sighs], L9 [exhales], L12 [nervous]. Semua tag dari config/audio_tags.allowed (config/voice_direction.json) — TIDAK ada tag asing. Stability 0.5, take 1 only.
- **Pak RT = id_bapak_tegas** (cast lock config/voice_direction.json, kontinuitas Rajab) — BUKAN id_male.
- **Pemilik kontrakan = id_male** (direction tegas/marah — dibedakan dari Ayah angkat yang juga id_male tapi direction nervous/pelan; dua peran cowok dengan direction berlawanan).
- **Ibu-ibu = id_female_ratna** (direction berbeda per peran: Ibu 1 [curious]/ragu, Ibu 2 [angry]/membela) — JANGAN pakai suara cowok untuk ibu-ibu.
- **Bu Ratna:** id_female_ratna, voice_id `ByhtTqAIWVBpr3VOqHjx` ("Ratna – Striking and Assured", female middle-aged, eleven_v3, stability 0.5) — audisi selesai 2026-12-11 02:05 WIB, terdaftar di config/channels.json + scripts/tts_engine.py, qa_channels PASS.
- **TANPA penomoran episode di mana pun** (keputusan user 2026-12-05).
- **Detik 0–3 NOL tulisan di layar** (tuning v5): hook visual + suara saja. Fase 2 WAJIB menekan subtitle/overlay pada f0–90 ([NO_TEXT_0_3S] di story.ts).
- **Jumlah Rp500.000 TIDAK disebut di episode ini** (kanon v5 — hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10). Surat kontrakan difilmkan sebagai prop (tangan pemilik), jumlah tunggakan TIDAK dibacakan dan TIDAK ditulis di surat yang terbaca kamera.
- **Sidang TIDAK dimajukan** (kanon v5 — hook awal yang sempat tertulis "sidang dimajukan" SALAH dan sudah dikoreksi: yang benar pemilik kontrakan mengancam usir; Pak RT menegaskan sidang tetap Hari 3 jam 19:00).

## Dialog lengkap

| Line | Pembawa (voice) | Shot | Detik | Teks (v3, tags hanya yang ditandai) | Kata |
|------|------|------|-------|--------------------------------------|------|
| L1 | PEMILIK KONTRAKAN (id_male) | S1 | 0,0–3,7 | [angry] Kalau tidak terbukti, keluar dari kontrakan saya! | 7 |
| L2 | NARATOR (id_male_doc) | S2 | 3,7–7,9 | Hari kedua, siang. Balai warga penuh sesak, tapi pengajian terancam bubar. | 11 |
| L3 | AYAH ANGKAT (id_male) | S3–S4 | 7,9–13,7 | [nervous] Pak, saya sudah nunggak dua bulan. Anak saya nggak salah, Pak. | 11 |
| L4 | PEMILIK KONTRAKAN (id_male) | S5–S6 | 13,7–19,5 | [angry] Saya tidak peduli. Besok malam, kalau dia salah, kalian berdua keluar! | 11 |
| L5 | NARATOR (id_male_doc) | S7 | 19,5–23,0 | Sidang tinggal satu hari lagi. Besok jam tujuh malam. | 9 |
| L6 | IBU-IBU 1 (id_female_ratna) | S8–S9 | 23,0–28,3 | [curious] Tapi kok Bu Ratna buru-buru bubarin pengajian, padahal dia bendahara? | 10 |
| L7 | IBU-IBU 2 (id_female_ratna) | S10–S11 | 28,3–33,5 | [angry] Jangan asal tuduh! Bu Ratna itu dermawan, tiap minggu sedekah! | 10 |
| L8 | BU RATNA (id_female_ratna) | S12–S13 | 33,5–42,0 | [sighs] Saya juga sedih. Tapi kotak amal itu yang pegang saya tiap hari. Saya yang paling tahu. | 16 |
| L9 | PAK RT (id_bapak_tegas) | S14–S15 | 42,0–47,8 | [exhales] Tenang semua. Sidang tidak dimajukan. Besok jam tujuh, di balai ini. | 11 |
| L10 | PAK RT (id_bapak_tegas) | S16–S17 | 47,8–52,5 | Putusan saya nanti berdasarkan bukti. Bukan teriakan, bukan gosip. | 9 |
| L11 | NARATOR (id_male_doc) | S18 | 52,5–57,1 | Warga mulai terbelah. Sebagian mulai ragu pada Bu Ratna, sebagian masih percaya. | 12 |
| L12 | ADI (id_male_casual) | S19 | 57,1–60,3 | [nervous] Yah... aku nggak ngambil. Aku janji. | 6 |
| L13 | ADI (id_male_casual) | S20 | 60,3–61,9 | Aku buktikan, Yah. | 3 |
| — | (sunyi) | S21 | 61,9–63,9 | Wide balai sunyi, TANPA KATA (2,0 dtk) — semua menatap Adi | 0 |
| L14 | NARATOR (id_male_doc) | S22–S23 | 63,9–68,5 | Adi cuma punya satu hari. Bukti apa yang bisa dia bawa besok? | 12 |
| L15 | PAK RT (id_bapak_tegas) | S24 | 68,5–72,2 | Besok jam tujuh, sidang final. Bawa bukti. | 7 |
| L16 | ADI (id_male_casual) | S25–S26 | 72,2–78,0 | Kalau kalian jadi aku, kalian percaya siapa? Aku, atau Bu Ratna? | 11 |

**Total: 156 kata.** Narator 44 kata, dialog 112 kata.

## Estimasi durasi

- Narator (44 kata @ ~2,6 kata/dtk, id_male_doc): ≈ 16,9 dtk
- Dialog (112 kata @ ~1,9 kata/dtk, v3 emosional): ≈ 58,9 dtk
- Keheningan visual tengah (wide balai sunyi S21, SENGAJA): 2,0 dtk
- **Total estimasi: ≈ 78,0 dtk (2340f)** — dalam band 60–90 dtk serial baru; dekat target ~72 dtk.
- WPS estimasi: 156 / 78,0 = **2,00** (di bawah gate 2,3 — lihat waiver [ACTING_WPS] di story.ts; angka FINAL diukur dari words.json RIIL Fase 2, preseden Ep1 1,99, penutup 1,73).

## Rantai but / therefore

1. Hari kedua siang, balai warga penuh sesak — **BUT** pemilik kontrakan datang mengancam: kalau Adi tidak terbukti tidak bersalah, ayah angkatnya keluar dari kontrakan.
2. **BUT** ayah angkat sudah nunggak dua bulan dan bersumpah anaknya nggak salah — **THEREFORE** taruhannya bukan lagi sekadar nama baik Adi, melainkan rumah mereka.
3. **BUT** pengajian terancam bubar dan warga mulai terbelah: sebagian mulai ragu pada Bu Ratna ("kok buru-buru bubarin pengajian?"), sebagian masih percaya ("Bu Ratna itu dermawan, tiap minggu sedekah!").
4. **BUT** Bu Ratna menegaskan dialah yang pegang kotak amal tiap hari — **THEREFORE** Pak RT harus memotong keributan: sidang TIDAK dimajukan, tetap besok jam tujuh, putusan berdasarkan bukti, bukan teriakan dan bukan gosip.
5. **BUT** di tengah balai yang penuh, Adi berjanji di depan ayahnya: "Aku buktikan, Yah." — **THEREFORE** balai mendadak sunyi: seluruh kampung menahan napas menunggu bukti.
6. **THEREFORE** narator membuka celah tebak: Adi cuma punya satu hari — bukti apa yang bisa dia bawa besok? — dan Pak RT menutup dengan perintah: besok jam tujuh, sidang final, bawa bukti — **BUT** Adi bertanya ke penonton: percaya siapa, aku atau Bu Ratna?

## Pertanyaan misteri (satu kalimat)

**"Siapa yang ngambil isi kotak amal musala — dan apa bukti yang bisa Adi bawa besok jam tujuh?"**

- **Jawaban (DIUNGKAP DI EP10, bukan episode ini):** Bu Ratna — dia ambil untuk tutup utang arisan Rp500.000 yang jatuh tempo hari itu. Bukti final: tasbih berinisial R miliknya + saksi anak kecil yang lihat dia dari jendela musala.
- **Teori pertama (masih hidup di episode ini):** Adi yang ngambil — didukung pemilik kontrakan yang sudah mengancam usir.
- **Yang TIDAK dijawab episode ini:** siapa pemilik tasbih, kenapa Bu Ratna buru-buru bubarin pengajian, dan bukti apa yang akan Adi bawa ke sidang.

## Information ledger (siapa tahu apa, kapan)

| # | Informasi | Yang tahu | Kapan penonton tahu |
|---|-----------|-----------|---------------------|
| 1 | Pemilik kontrakan ancam usir ayah angkat Adi kalau Adi tidak terbukti tidak bersalah | Semua | S1 (0–3,7 dtk, hook) |
| 2 | Pengajian terancam bubar; balai warga penuh sesak | Semua | S2 (3,7–7,9 dtk) |
| 3 | Ayah angkat nunggak kontrakan 2 bulan | Semua (ditanam Ep2, ditegaskan di sini) | S3–S4 (7,9–13,7 dtk) |
| 4 | Warga mulai terbelah: sebagian ragu pada Bu Ratna, sebagian masih percaya | Semua | S8–S11 (23,0–33,5 dtk) |
| 5 | Bu Ratna yang pegang kotak amal tiap hari | Semua (diucapkan Bu Ratna sendiri) | S12–S13 (33,5–42,0 dtk) |
| 6 | Sidang TIDAK dimajukan; tetap Hari 3 jam 19:00; putusan berdasarkan bukti | Semua | S14–S17 (42,0–52,5 dtk) |
| 7 | Adi berjanji di depan ayahnya: "Aku buktikan, Yah." | Semua | S19–S20 (57,1–61,9 dtk) |
| 8 | Adi cuma punya satu hari lagi — bukti apa yang bisa dia bawa ke sidang (celah tebak, pertanyaan terbuka) | Semua (sebagai pertanyaan) | S22–S23 (63,9–68,5 dtk) |
| 9 | Jumlah Rp500.000 | HANYA Bu Ratna (TIDAK disebut) | — (baru Ep10) |
| 10 | Inisial R di manik ujung tasbih | TIDAK ADA yang tahu di Ep5 | — (terbaca Ep6 di bawah lampu pos ronda; dipakai Ep10) |
| 11 | Saksi anak kecil lihat Bu Ratna dari jendela | TIDAK ADA yang tahu di Ep5 | — (bicara Ep9; saksi Ep10) |

Aturan ledger: tidak ada fakta baru di CTA (L16 hanya menunjuk pihak yang sudah ada: Adi vs Bu Ratna). Beat sunyi S21 bukan fakta baru — gambar tanpa kata setelah janji Adi.

## 4 celah kontribusi penonton (TUNING v5 — via VOICE, bukan teks)

1. **Narator (awal/tengah, fakta + celah terbuka) — L5:** "Sidang tinggal satu hari lagi. Besok jam tujuh malam." — Penonton diajak menghitung mundur: apa yang masih bisa Adi lakukan dalam satu hari?
2. **Narator (tengah/akhir, tebak) — L14:** "Adi cuma punya satu hari. Bukti apa yang bisa dia bawa besok?" — Penonton diajak menebak: bukti apa yang bisa dibawa anak yang tangannya kosong?
3. **Pak RT (perintah + deadline) — L15:** "Besok jam tujuh, sidang final. Bawa bukti." — Penonton diajak jadi saksi: siapa yang benar-benar lihat? Bukti apa yang bisa dibawa?
4. **Adi (pilihan moral) — L13 + L16:** "Aku buktikan, Yah." + "Kalau kalian jadi aku, kalian percaya siapa? Aku, atau Bu Ratna?" — Penonton diajak memihak: membela Adi yang berjanji, atau Bu Ratna yang selama ini dermawan? (CTA episode — vote pihak.)

**Recall "Baju Adi warna apa?" DIHAPUS (fix v6, 2026-12-11):** bukti baju biru hanya muncul 1x di Ep4 (flashback 1 dtk Adi biru vs saksi palsu, tanpa narator ngomong, tanpa teks, tanpa pertanyaan) — JANGAN diulang di Ep5. Saksi palsu Ep4 bohong soal WAKTU (bilang Adi di dekat kotak jam 17:30, padahal Adi jam itu masih jualan di warung), BUKAN soal warna baju — dan bantahan soal waktu itu pun TIDAK dibahas di Ep5.

**Larangan yang dipatuhi:** narator TIDAK membacakan deduksi penonton — tidak ada "kok...?", "berarti...", "ternyata...", "kalian sadar nggak...?", "ini artinya..." di line narator mana pun (L2/L5/L11/L14). Kata "kok" di L6 diucapkan IBU-IBU 1 sebagai karakter (keraguan warga, bukan deduksi narator) — dibolehkan: karakter BOLEH ucapkan pikirannya sendiri.

## Makna tersirat (satu kalimat)

Balai warga yang penuh tapi sunyi saat Adi berjanji adalah seluruh kampung yang menahan napas menunggu bukti, dan surat kontrakan di tangan pemilik adalah rumah Adi yang sudah di ujung tanduk.

## Catatan produksi (Fase 2)

- **Set BARU — balai warga, pemakaian pertama** (dipakai ulang Ep8 + Ep10): 6 zona — Z1 pintu/teras · Z2 tengah balai (Adi + ayah + pemilik) · Z3 podium depan (Pak RT) · Z4 deret ibu-ibu kiri (Ibu 1) · Z5 deret ibu-ibu kanan (Ibu 2 + Bu Ratna) · Z6 jendela tinggi (god rays dari atas). Denah/seed BARU total — jangan reuse denah musala Ep1 atau kontrakan Ep2.
- **Surat kontrakan (hero prop):** kertas BERTEKSTUR (kop + stempel + lipatan), dipegang pemilik di S1 + macro S4 (2,9 dtk). Jumlah tunggakan TIDAK terbaca di kamera — jangan tulis angka di surat.
- **Tangan Adi KOSONG (S22 macro):** kedua tangan Adi terkatup di depan dada — kosong, belum ada bukti yang bisa dia bawa; pasangan visual L14 baru ("Bukti apa yang bisa dia bawa besok?"). JANGAN jadikan S22 macro baju — bukti baju biru hanya muncul 1x di Ep4 (flashback 1 dtk), jangan diulang di sini (fix v6). Baju Adi tetap BIRU (kontinuitas Ep1), tapi bukan clue di episode ini.
- **Warga terbelah (visual, bukan cuma dialog):** S18 wide — dua kelompok terpisah jelas (kiri: yang ragu, menatap Bu Ratna; kanan: yang percaya, mengangguk ke Bu Ratna). Jangan campur jadi satu kerumunan netral.
- **Beat sunyi S21 (2,0 dtk, TANPA KATA):** wide balai dari timur menghadap barat — semua kepala menatap Adi, tidak ada yang bergerak. Ini makna tersirat episode ini; jangan isi dengan narasi.
- **God rays:** HANYA dari atas lewat jendela tinggi balai (siang). TIDAK PERNAH dari tanah (gate qa_light_above_only). Wajib terlihat juga di close-up.
- **Zero shake:** KICKS=[] — tidak ada shake di shot mana pun.
- **Subtitle f0–90:** DITEKAN (hook 0–3 dtk nol tulisan di layar).
- **Tidak ada dalil cutaway** di episode ini — beat agama mendarat di resolusi musim, bukan di midpoint misteri.
- **Tidak ada adegan jalan / stride panjang** — pemilik kontrakan masuk satu langkah pendek (S1); Adi berdiri di tempat saat berjanji (S19–S20).
- **voice/words.json:** dibuat Fase 2 dari voice generation (take 1 only); story.ts mengimpor `./voice/words.json` mengikuti pola Ep1 — tsc akan gagal sampai file itu ada (sama seperti Ep1 Fase 1).
