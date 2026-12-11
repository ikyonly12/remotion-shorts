# SCRIPT — Adi Dituduh Maling (Episode 1, season C "Anak yang Difitnah")

- **Channel:** cerita.kampung · **Format:** micro_series_cliffhanger
- **Slug:** `adi-dituduh-maling` · **Season:** C "Anak yang Difitnah", episode 1 dari 10
- **Set:** Musala, siang · **Durasi:** 2161f = **72,03 dtk** @ 30fps (RETIME words.json RIIL 2026-12-11 — voice 66,82 dtk + freeze akhir 5,2 dtk) · **16 line · 155 kata** (156 entri aligner incl. 1 token "—" mandiri di L3, preseden penutup) · **30 shot · 17 beat** · mean shot **2,40 dtk** (di bawah band channel 2,5–3,0 — FLAG koordinator)
- **Look:** fresh_green_daylight / golden_warm siang (god rays dari ATAS lewat jendela — TIDAK PERNAH dari tanah) · **Hook:** cold_dialogue (teriakan Bu Ratna) · **Narator:** id_male_doc (v3) · **Ending:** pertanyaan moral Adi (celah kontribusi 2), freeze + wide musala sunyi 5,2 dtk
- **Suara:** narator id_male_doc v3 (5 line), bu_ratna id_female_ratna v3 (5 line), pak_rt id_bapak_tegas v3 (4 line), adi id_male_casual v3 (3 line). Tags audio 8 line: L1 [shouts], L2 [angry], L4 [nervous], L5 [angry], L7 [exhales], L8 [angry], L10 [sarcastic], L13 [whispers]. Stability 0.5, take 1 only.
- **Pak RT = id_bapak_tegas** (cast lock config/voice_direction.json, kontinuitas Rajab) — BUKAN id_male. Koreksi integrasi 2026-12-11 02:20 WIB.
- **Pemetaan tag script → lines.json** (tag script di luar kosakata config/voice_direction.json, dipetakan di lines.json; kata tidak berubah): [trembling]→[nervous] (L4), [calm]→[exhales] (L7), [scoffs]→[sarcastic] (L10), [softly]→[whispers] (L13); [angry] ditambah di L2/L5/L8 pasca-gate qa_voice_acting [ACTING_NO_VOCALIZATION].
- **Bu Ratna:** id_female_ratna, voice_id `ByhtTqAIWVBpr3VOqHjx` ("Ratna – Striking and Assured", female middle-aged, eleven_v3, stability 0.5) — audisi selesai 2026-12-11 02:05 WIB, terdaftar di config/channels.json + scripts/tts_engine.py, qa_channels PASS. JANGAN pakai suara cowok untuk Bu Ratna.
- **TANPA penomoran episode di mana pun** (keputusan user 2026-12-05).
- **Detik 0–3 NOL tulisan di layar** (tuning v5): hook visual + suara saja. Fase 2 WAJIB menekan subtitle/overlay pada f0–90 ([NO_TEXT_0_3S] di story.ts).
- **Jumlah Rp500.000 TIDAK disebut di episode ini** (kanon v5 — hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10).
- **FIX v6 2026-12-11:** bukti gambar warga DIHAPUS (tidak ada bukti gambar di dalam cerita); pertanyaan recall warna baju TIDAK ADA; baju BIRU Adi staging eksplisit S1/S5–S7/S10–S11/S23–S24/S26 (lihat catatan produksi) — SATU-SATUNYA bukti baju biru di serial, tanpa dialog/teks/pertanyaan. TIDAK ADA line dialog/narasi yang berubah — voice.wav + words.json RIIL tetap berlaku.

## Dialog lengkap

| Line | Pembawa (voice) | Shot | Detik | Teks (v3, tags hanya yang ditandai) | Kata |
|------|------|------|-------|--------------------------------------|------|
| L1 | BU RATNA (id_female_ratna) | S1 | 0,0–1,7 | [shouts] MALING! Tangkap anak itu! | 4 |
| L2 | BU RATNA (id_female_ratna) | S2–S3 | 1,9–7,1 | [angry] Kotak amal musala kosong! Saya baru hitung tadi, terus saya tinggal wudhu sebentar! | 13 |
| L3 | NARATOR (id_male_doc) | S4–S5 | 7,4–12,3 | Pagi ini, pengajian bubar jadi kerumunan. Semua mata ke satu anak — Adi. | 12 |
| L4 | ADI (id_male_casual) | S6–S7 | 12,4–15,7 | [nervous] Saya cuma jualan kerupuk, Bu. Saya nggak nyuri. | 8 |
| L5 | BU RATNA (id_female_ratna) | S8–S9 | 16,0–21,0 | [angry] Kerupukmu berserakan di mana-mana, tapi kotak amal kosong! Siapa lagi kalau bukan kamu? | 13 |
| L6 | NARATOR (id_male_doc) | S10–S11 | 21,2–25,3 | Adi, dua belas tahun, anak yatim. Tiap pagi jualan kerupuk keliling kampung. | 12 |
| L7 | PAK RT (id_bapak_tegas) | S12 | 26,1–28,7 | [exhales] Tenang semua. Ini musala, bukan pasar. | 6 |
| L8 | BU RATNA (id_female_ratna) | S13–S14 | 28,7–33,6 | [angry] Pak RT, saya bendahara pengajian. Saya yang pegang kotak ini tiap hari! | 12 |
| L9 | PAK RT (id_bapak_tegas) | S15–S16 | 33,9–37,6 | Sidang tiga hari lagi, jam tujuh malam. Adi, bawa bukti. | 10 |
| L10 | BU RATNA (id_female_ratna) | S17 | 38,0–40,8 | [sarcastic] Bukti? Anak ini buktinya cuma kerupuk! | 6 |
| L11 | PAK RT (id_bapak_tegas) | S18–S19 | 41,1–45,2 | Semua yang lihat, datang. Yang tidak lihat, jangan tambah-tambah cerita. | 10 |
| L12 | NARATOR (id_male_doc) | S20–S21 | 45,6–49,1 | Di atas tangga, Kang Udin memperbaiki lampu musala. Dia tidak bicara. | 11 |
| L13 | ADI (id_male_casual) | S22 | 49,4–51,6 | [whispers] Ini... tasbih siapa? | 3 |
| L14 | NARATOR (id_male_doc) | S23–S24 | 52,5–58,0 | Tasbih coklat, jatuh di lantai, di samping kerupuk yang berserakan. Adi memungutnya pelan-pelan. | 13 |
| L15 | NARATOR (id_male_doc) | S25–S26 | 58,1–62,2 | Tiga hari lagi, Adi harus bawa sesuatu. Yang dia pegang sekarang cuma tasbih. | 13 |
| L16 | ADI (id_male_casual) | S27–S28 | 62,4–66,8 | Kalau kalian jadi aku, kalian ngapain? Aku nggak nyuri. | 9 |
| — | (sunyi) | S29–S30 | 66,8–72,0 | Freeze Adi + wide musala, TANPA KATA (5,2 dtk) | 0 |

**Total: 155 kata** (156 entri aligner incl. 1 token "—" mandiri). Narator 61 kata, dialog 94 kata.

## Durasi RIIL (retime words.json 2026-12-11)

- Narator (61 kata @ ~2,8 kata/dtk, id_male_doc): 22,1 dtk
- Dialog (94 kata @ ~2,3 kata/dtk, v3 emosional): 40,1 dtk
- Keheningan visual akhir (freeze + wide, SENGAJA): 5,2 dtk
- **Total RIIL: 72,03 dtk (2161f)** — dalam band 60–90 dtk serial baru.
- WPS RIIL: 155 / 72,03 = **2,15** (di bawah gate 2,3 — lihat waiver [ACTING_WPS] di story.ts; voice-only 2,33 lolos gate; preseden penutup 1,73).

## Rantai but / therefore

1. Pagi di musala, pengajian sedang berlangsung — **BUT** Bu Ratna berteriak "MALING!" dan menunjuk Adi; kerupuk Adi jatuh berserakan.
2. **BUT** kotak amal kosong, dan Bu Ratna sendiri yang bilang dia baru hitung lalu tinggal wudhu sebentar — kotak itu tidak terkunci saat ditinggal.
3. **THEREFORE** semua mata ke Adi: anak yatim 12 tahun yang tiap pagi jualan kerupuk keliling kampung.
4. **BUT** Pak RT datang dan menenangkan: ini musala, bukan tempat jualan — **THEREFORE** sidang hari ketiga, jam tujuh malam; Adi harus bawa bukti.
5. **BUT** Bu Ratna menyindir: bukti Adi cuma kerupuk — **THEREFORE** Pak RT menegaskan: semua yang lihat, datang; yang tidak lihat, jangan tambah-tambah cerita.
6. **BUT** di atas tangga, Kang Udin memperbaiki lampu musala dan tidak bicara — dia ada di sana, tapi diam.
7. **THEREFORE** Adi menemukan tasbih coklat jatuh di lantai, di samping kerupuk yang berserakan — dia memungutnya pelan-pelan dan memasukkannya ke saku.
8. **BUT** tiga hari lagi Adi harus bawa sesuatu, dan yang dia pegang sekarang cuma tasbih — **THEREFORE** Adi bertanya ke penonton: "Kalau kalian jadi aku, kalian ngapain? Aku nggak nyuri."

## Pertanyaan misteri (satu kalimat)

**"Siapa yang ngambil isi kotak amal musala?"**

- **Jawaban (DIUNGKAP DI EP10, bukan episode ini):** Bu Ratna — dia ambil untuk tutup utang arisan Rp500.000 yang jatuh tempo hari itu. Bukti final: tasbih berinisial R miliknya + saksi anak kecil yang lihat dia dari jendela musala.
- **Teori pertama (diucapkan eksplisit, L5):** Adi yang ngambil — "Siapa lagi kalau bukan kamu?"
- **Yang TIDAK dijawab episode ini:** siapa pemilik tasbih, kenapa kotak tidak terkunci, kenapa Kang Udin diam, dan apa yang harus Adi bawa ke sidang.

## Information ledger (siapa tahu apa, kapan)

| # | Informasi | Yang tahu | Kapan penonton tahu |
|---|-----------|-----------|---------------------|
| 1 | Bu Ratna teriak "MALING!" menunjuk Adi | Semua | S1 (0–1,7 dtk, hook) |
| 2 | Kotak amal kosong + tidak terkunci (Bu Ratna baru hitung, tinggal wudhu) | Bu Ratna (ucap sendiri) + penonton | S2–S3 (1,9–7,1 dtk) |
| 3 | Adi anak yatim 12 thn, penjual kerupuk | Semua | S10–S11 (21,2–25,3 dtk) |
| 4 | Bu Ratna bendahara pengajian, pegang kotak tiap hari | Semua | S13–S14 (28,7–33,6 dtk) |
| 5 | Sidang Hari 3 jam 19:00; Adi harus bawa bukti | Semua | S15–S16 (33,9–37,6 dtk) |
| 6 | Kang Udin di tangga perbaiki lampu, tidak bicara | Penonton (visual) | S20–S21 (45,6–49,1 dtk) |
| 7 | Tasbih coklat jatuh di lantai, dipungut Adi, masuk saku | Penonton + Adi | S22–S26 (49,4–62,3 dtk) |
| 8 | Jumlah Rp500.000 | HANYA Bu Ratna (TIDAK disebut) | — (baru Ep10) |
| 9 | Inisial R di manik ujung tasbih | TIDAK ADA yang tahu di Ep1 | — (pertama TERBACA Ep6 di bawah lampu pos ronda; dibaca sebagai milik Bu Ratna + bukti di Ep10) |
| 10 | Saksi anak kecil lihat Bu Ratna dari jendela | TIDAK ADA yang tahu di Ep1 | — (baru Ep10) |
| 11 | Ayah angkat Adi nunggak kontrakan 2 bulan, terancam diusir | TIDAK ADA yang tahu di Ep1 | — (ditanam Ep2) |
| 12 | Baju Adi BIRU (visual saja — tanpa dialog/teks/pertanyaan) | Penonton (melihat, bukan diberi tahu) | S1 hook, S5–S7, S10–S11, S23–S24, S26 — SATU-SATUNYA bukti baju biru di serial (v6: bukti gambar warga DIHAPUS) |

Aturan ledger: tidak ada fakta baru di CTA (L16 hanya menunjuk bukti yang sudah ada: tasbih). Freeze S29–S30 bukan fakta baru — gambar tanpa kata setelah CTA.

## 3 celah kontribusi penonton (TUNING v5 — via VOICE, bukan teks)

1. **Bu Ratna (awal, tebak/spot) — L1 + S1 hook:** "[shouts] MALING! Tangkap anak itu!" + jari menunjuk Adi yang membeku — penonton diajak menebak SEBELUM nama disebut: siapa anak yang ditunjuk? Apa yang dia curi? (Pembawa tantangan = Bu Ratna; ajakan via suara + gambar, tanpa teks.)
2. **Pak RT (tengah, perintah + deadline) — L9:** "Sidang tiga hari lagi, jam tujuh malam. Adi, bawa bukti." — Penonton diajak jadi saksi: siapa yang benar-benar lihat? Apa bukti yang bisa dibawa?
3. **Narator (akhir, tebak bukti) — L15:** "Tiga hari lagi, Adi harus bawa sesuatu. Yang dia pegang sekarang cuma tasbih." — Penonton diajak menebak: apa yang harus Adi bawa? Apakah tasbih itu cukup jadi bukti?
4. **Adi (akhir, pilihan moral) — L16:** "Kalau kalian jadi aku, kalian ngapain? Aku nggak nyuri." — Penonton diajak memposisikan diri: membela diri, diam, atau cari bukti? (CTA episode.)

**Larangan yang dipatuhi:** narator TIDAK membacakan deduksi penonton di naskah mana pun. Narator hanya fakta + celah terbuka. Pengecualian recall episode lalu tidak relevan di Ep1 — tidak dipaksakan.

## Makna tersirat (satu kalimat)

Kerupuk yang jatuh berserakan adalah harga diri Adi yang jatuh di depan pengajian, dan tasbih yang dimasukkan diam-diam ke saku adalah bukti yang dia bawa pulang tanpa sadar.

## Catatan produksi (Fase 2)

- **Baju Adi BIRU — staging eksplisit v6 (SATU-SATUNYA bukti baju biru di serial):** kemeja BIRU terbaca jelas sejak S1 hook (wide serambi, Adi membeku di tengah lantai), S5 CU membeku (biru mengisi dada/bahu frame), S6 MCU, S7 macro kerupuk (ujung kemeja BIRU di tepi atas frame), S10 CU + S11 MS + keranjang, S23 macro tasbih (lengan BIRU menunjuk), S24 CU tangan memungut (lengan BIRU), S26 tasbih masuk saku kemeja BIRU. Penonton HARUS bisa melihat biru tanpa ada yang memberi tahu — JANGAN sebut warna baju di dialog/narasi, JANGAN ada teks, JANGAN ada pertanyaan recall warna baju. Bukti gambar warga sebagai bukti DIHAPUS v6 — tidak ada bukti gambar di dalam cerita. Jangan ubah warna; world agent WAJIB verifikasi biru terbaca di pre-viz/stills tiap shot di atas.
- **Tasbih coklat:** butiran kayu BERTEKSTUR + simpul tali (S23 macro 2,6 dtk). Inisial R di manik ujung TIDAK terbaca di Ep1 — jangan paksa close-up inisial; R pertama terbaca di Ep6 dekat di bawah lampu pos ronda, dibaca sebagai milik Bu Ratna + bukti di Ep10 (koreksi kanon 2026-12-11 02:31 WIB).
- **Kotak amal:** kayu bertekstur, TERBUKA dan KOSONG terlihat jelas di S3/S14 (foreground). Jangan isi, jangan tutup.
- **Kang Udin:** di tangga sisi timur (y 0,9), obeng di tangan, lampu di atasnya. Dia TIDAK bicara di episode ini — tanam visual saja; bahasa tubuh menghindar (takut tidak dipercaya).
- **Kerupuk:** tekstur renyah terbaca di macro S7 — bukan bidang krem flat. Keranjang anyaman bertekstur (S11).
- **God rays:** HANYA dari atas lewat jendela (siang). TIDAK PERNAH dari tanah (gate qa_light_above_only). Wajib terlihat juga di close-up.
- **Zero shake:** KICKS=[] — tidak ada shake di shot mana pun.
- **Subtitle f0–90:** DITEKAN (hook 0–3 dtk nol tulisan di layar).
- **Tidak ada dalil cutaway** di episode ini — beat agama mendarat di resolusi musim, bukan di pembuka misteri.
- **Tidak ada adegan jalan / stride** — Adi membeku di tempat; Pak RT masuk satu langkah pendek (S12).
- **voice/words.json:** DIREKONSTRUKSI Fase 2 (2026-12-11 02:26 WIB, Whisper word-timestamps atas voice.wav riil + koreksi silence — file asli voice engineer hilang dari disk; JANGAN regenerate voice, take 1 dipertahankan). 156 entri, kata terakhir 66,82 dtk, qa_voice_acting PASS (WPS 2,33).
