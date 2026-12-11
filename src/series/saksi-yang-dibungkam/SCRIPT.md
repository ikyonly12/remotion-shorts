# SCRIPT — Saksi yang Dibungkam (Episode 4, season C "Anak yang Difitnah")

- **Channel:** cerita.kampung · **Format:** micro_series_cliffhanger
- **Slug:** `saksi-yang-dibungkam` · **Season:** C "Anak yang Difitnah", episode 4 dari 10
- **Set:** Gang depan rumah saksi, pagi (SET BARU — bukan jalan kampung/musala Ep1) · **Durasi:** 2190f = **73,00 dtk** @ 30fps (ESTIMASI Fase 1 v6 — retime dari words.json RIIL di Fase 2) · **18 line · 163 kata** · **29 shot · 20 beat** · mean shot **2,52 dtk** (band channel 2,5–3,0)
- **Look:** golden_warm pagi (god rays dari ATAS/langit, TIDAK PERNAH dari tanah) · **Hook:** cold_dialogue (Adi mengetuk pintu) · **Narator:** id_male_doc (v3) · **Ending:** pertanyaan Adi soal Kang Udin (celah kontribusi 3), freeze gang 4,0 dtk
- **Suara:** narator id_male_doc v3 (8 line), adi id_male_casual v3 (5 line), bu_ratna id_female_ratna v3 (3 line), ibu saksi id_female_ratna v3 (2 line, direction ibu — lihat catatan). Tags audio 7 line, SEMUA dari `config/audio_tags.allowed`: L1 [nervous], L2 [whispers], L8 [mischievously], L10 [shouts], L11 [sarcastic], L16 [angry], L18 [sad]. Stability 0.5, take 1 only.
- **Ibu saksi:** id_female_ratna — SATU-SATUNYA suara cewek di pool `config/channels.json` (narrator_pool cerita.kampung), jadi dipakai juga untuk Bu Ratna. Dibedakan lewat direction: ibu = pelan, protektif, [whispers], energy rendah, nada menahan anak; Bu Ratna = tegas/menekan, [mischievously]/[sarcastic]/[angry]. JANGAN pakai suara cowok untuk ibu.
- **Anak saksi + anak lain:** TIDAK bicara (tidak ada suara anak di pool — sesuai BIBLE §3). Kesaksian mereka lewat visual + narator saja.
- **Kang Udin:** MUNCUL di episode ini (BARU di v6) tapi TANPA line — dia hanya berdiri di ujung gang, menunduk, lalu pergi. Diamnya adalah beat cerita (usaha 1 gagal karena satu-satunya yang bisa membantah belum berani bersaksi).
- **TANPA penomoran episode di mana pun** (keputusan user 2026-12-05).
- **Detik 0–3 NOL tulisan di layar** (tuning v5): hook visual + suara saja. Fase 2 WAJIB menekan subtitle/overlay pada f0–90 ([NO_TEXT_0_3S] di story.ts).
- **Jumlah Rp500.000 TIDAK disebut di episode ini** (kanon v6 — hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10). Kotak amal disebut "kosong" saja (L11).
- **FIX PLOT HOLE BAJU v6 (user 08:06 WIB):** TIDAK ADA gambar bukti di dalam cerita — bukti gambar di HP warga DIHAPUS TOTAL (shot HP, line gambar, prop gambar). TIDAK ADA pertanyaan soal warna baju Adi — TIDAK ditanya di episode ini dalam bentuk apa pun. Saksi palsu JANGAN bohong soal warna baju — bohongnya soal WAKTU: dia bilang Adi di dekat kotak amal jam 17:30, padahal Adi jam itu masih jualan di warung. Bukti baju biru HANYA dari visual Ep1: di episode ini cukup flashback SUNYI 1 detik (S19) Adi berbaju biru di musala — TANPA narator ngomong, TANPA teks, TANPA pertanyaan, sekali saja, jangan diulang atau dijelaskan.

## Dialog lengkap

| Line | Pembawa (voice) | Shot | Detik | Teks (v3, tags hanya yang ditandai) | Kata |
|------|------|------|-------|--------------------------------------|------|
| L1 | ADI (id_male_casual) | S1 | 0,0–2,7 | [nervous] Kamu lihat kan kemarin sore? | 5 |
| L2 | IBU SAKSI (id_female_ratna, dir. ibu) | S2 | 2,7–5,8 | [whispers] Jangan ikut campur, Nak, nanti dimusuhi. | 6 |
| L3 | NARATOR (id_male_doc) | S3–S4 | 5,8–9,7 | Pagi hari kedua. Adi mengetuk pintu rumah saksi itu. | 9 |
| L4 | ADI (id_male_casual) | S5–S6 | 9,7–15,5 | Aku cuma mau kamu cerita apa yang kamu lihat. | 9 |
| L5 | IBU SAKSI (id_female_ratna, dir. ibu) | S7–S8 | 15,5–20,2 | Pulang, Nak. Urusan orang besar bukan urusan anak kecil. | 9 |
| L6 | NARATOR (id_male_doc) | S9 | 20,2–22,9 | Pintu itu tertutup sebelum Adi selesai bicara. | 7 |
| L7 | NARATOR (id_male_doc) | S10–S11 | 22,9–27,9 | Anak itu main petak umpet di balik jendela musala. Dia lihat semuanya. | 12 |
| L8 | BU RATNA (id_female_ratna) | S12–S13 | 27,9–32,7 | [mischievously] Nak, bilang saja kamu lihat Adi dekat kotak jam setengah enam sore. Nanti ibu kasih jajan. | 16 |
| L9 | NARATOR (id_male_doc) | S14 | 32,7–36,1 | Anak itu mengangguk. Uang jajan di tangannya. | 7 |
| L10 | ADI (id_male_casual) | S15–S16 | 36,1–40,9 | [shouts] Jam setengah enam aku masih jualan di warung! | 8 |
| L11 | BU RATNA (id_female_ratna) | S17–S18 | 40,9–45,6 | [sarcastic] Warung, musala, sama saja. Yang penting kotak itu kosong. | 9 |
| — | (sunyi — flashback visual) | S19 | 45,6–46,6 | FLASHBACK 1 detik, TANPA KATA: Adi berbaju BIRU di musala kemarin sore (replay visual Ep1). Tanpa narator, tanpa teks, tanpa pertanyaan. | 0 |
| L12 | NARATOR (id_male_doc) | S20 | 46,6–49,7 | Kang Udin di ujung gang. Dia lihat Adi di warung jam itu. Tapi dia diam. | 15 |
| L13 | NARATOR (id_male_doc) | S21 | 49,7–52,7 | Jam setengah enam. Adi di warung, atau di dekat kotak? | 10 |
| L14 | ADI (id_male_casual) | S22 | 52,7–55,8 | Kang Udin, bilang ke mereka. Kang lihat aku di warung, kan? | 11 |
| L15 | NARATOR (id_male_doc) | S23 | 55,8–57,6 | Kang Udin menunduk, lalu pergi. | 5 |
| L16 | BU RATNA (id_female_ratna) | S24–S25 | 57,6–61,3 | [angry] Kerupukmu ini yang bikin ribut. Buang saja! | 7 |
| L17 | NARATOR (id_male_doc) | S26 | 61,3–64,8 | Kerupuk Adi dibuang ke selokan, di depan matanya sendiri. | 9 |
| L18 | ADI (id_male_casual) | S27–S28 | 64,8–69,0 | [sad] Menurut kalian, Kang Udin harus bicara, atau diam saja? | 9 |
| — | (sunyi) | S29 | 69,0–73,0 | Freeze Adi di gang, TANPA KATA (4,03 dtk) | 0 |

**Total: 163 kata.** Narator 74 kata, dialog 89 kata.

## Estimasi durasi

- Narator (74 kata @ ~2,6 kata/dtk, id_male_doc): ≈ 28,5 dtk
- Dialog (89 kata @ ~1,9 kata/dtk, v3 emosional): ≈ 46,8 dtk
- Flashback sunyi (S19): 1,0 dtk
- Keheningan visual akhir (freeze, SENGAJA): 4,0 dtk
- **Total estimasi Fase 1 v6: 73,0 dtk (2190f)** — dalam band 60–90 dtk serial baru. Estimasi kasar di atas (±75 dtk bila dijumlah mentah) akan dikoreksi voice RIIL di Fase 2; TOTAL + shots WAJIB di-retime dari words.json RIIL (preseden Ep1–Ep10).
- WPS estimasi: 163 / 73,0 = **2,23** (waiver [ACTING_WPS] di story.ts, preseden Ep1–Ep10).

## Rantai but / therefore

1. Hari kedua pagi, Adi mengetuk pintu rumah anak kecil saksi — **BUT** ibunya menarik anak itu masuk dan melarang ikut campur ("nanti dimusuhi").
2. **BUT** pintu tertutup sebelum Adi selesai bicara — **THEREFORE** satu-satunya yang mau bicara justru dibungkam di rumahnya sendiri.
3. **BUT** anak itu kemarin main petak umpet di balik jendela musala — dia lihat semuanya, tapi tidak boleh cerita.
4. **THEREFORE** Bu Ratna datang dengan anak LAIN dan menyuapnya: bilang saja Adi di dekat kotak amal jam setengah enam sore, nanti dikasih jajan — **BUT** anak itu mengangguk, uang jajan di tangannya.
5. **BUT** Adi membela diri: jam setengah enam dia masih jualan di warung — **THEREFORE** Bu Ratna meremehkan: warung, musala, sama saja.
6. **BUT** satu detik sunyi menunjukkan Adi berbaju biru di musala kemarin sore (flashback S19, tanpa kata) — penonton connect sendiri, sekali saja.
7. **BUT** Kang Udin berdiri di ujung gang — dia lihat Adi di warung jam itu, tapi dia diam; Adi memohon dia bicara — **THEREFORE** Kang Udin menunduk, lalu pergi. Satu-satunya yang bisa membantah kesaksian palsu itu belum berani bersaksi.
8. **BUT** Bu Ratna membuang kerupuk Adi ke selokan di depan matanya — **THEREFORE** Adi bertanya ke penonton: Kang Udin harus bicara, atau diam saja?

## Pertanyaan misteri (satu kalimat)

**"Siapa yang mau bersaksi untuk Adi?"**

- **Jawaban (DIUNGKAP DI Ep10, bukan episode ini):** saksi anak kecil + Kang Udin — keduanya akhirnya bicara di sidang, bersama tasbih berinisial R.
- **Teori pertama / klaim palsu (diucapkan eksplisit, L8):** "Adi di dekat kotak jam setengah enam sore" — anak yang disuap Bu Ratna.
- **Bantahan yang BELUM terjadi di episode ini:** Adi bilang dia masih jualan di warung jam itu (L10), dan Kang Udin melihatnya (L12) — tapi Kang Udin diam, jadi warga percaya anak yang disuap dulu. Usaha 1 GAGAL.
- **Bantahan visual sunyi (S19, 1 detik):** flashback Adi berbaju biru di musala kemarin sore — BUKAN bantahan klaim waktu, melainkan clue visual sekali jalan dari Ep1; tidak dijelaskan, tidak diulang.
- **Yang TIDAK dijawab episode ini:** kenapa ibu saksi takut, siapa pemilik tasbih, kenapa Kang Udin tidak berani bicara, dan apakah ada yang percaya Adi.

## Information ledger (siapa tahu apa, kapan)

| # | Informasi | Yang tahu | Kapan penonton tahu |
|---|-----------|-----------|---------------------|
| 1 | Adi mengetuk pintu rumah saksi, pagi hari kedua | Semua | S1 (0–2,7 dtk, hook) |
| 2 | Ibu saksi melarang ikut campur ("nanti dimusuhi") | Semua | S2 (2,7–5,8 dtk) |
| 3 | Pintu tertutup sebelum Adi selesai bicara | Semua | S9 (20,2–22,9 dtk) |
| 4 | Anak saksi kemarin main petak umpet di balik jendela musala, dia lihat semuanya | Penonton (narator) + Adi (mengetuk karena tahu) | S10–S11 (22,9–27,9 dtk) |
| 5 | Bu Ratna menyuap anak lain: bilang Adi dekat kotak jam setengah enam sore, dikasih jajan | Semua | S12–S13 (27,9–32,7 dtk) |
| 6 | Anak yang disuap mengangguk, uang jajan di tangannya | Semua | S14 (32,7–36,1 dtk) |
| 7 | Adi jam setengah enam masih jualan di warung (bantahan Adi atas klaim waktu) | Adi + penonton | S15–S16 (36,1–40,9 dtk) |
| 8 | Flashback sunyi 1 detik: Adi berbaju BIRU di musala kemarin sore | Penonton (visual saja, tanpa penjelasan) | S19 (45,6–46,6 dtk) |
| 9 | Kang Udin lihat Adi di warung jam itu, tapi dia diam | Penonton (narator) + Adi | S20 (46,6–49,7 dtk) |
| 10 | Kang Udin menunduk, lalu pergi — tidak berani bersaksi | Semua | S23 (55,8–57,6 dtk) |
| 11 | Kerupuk Adi dibuang ke selokan di depan matanya | Semua | S24–S26 (57,6–64,8 dtk) |
| 12 | Jumlah Rp500.000 | HANYA Bu Ratna (TIDAK disebut) | — (baru Ep10) |
| 13 | Inisial R di manik ujung tasbih | TIDAK ADA yang tahu di Ep4 | — (baru Ep10) |
| 14 | Kang Udin lihat dari jendela atas musala (saat perbaiki lampu) | TIDAK muncul di Ep4 | — (Ep9–Ep10) |

Aturan ledger: tidak ada fakta baru di CTA (L18 hanya menunjuk dilema yang sudah ada: Kang Udin diam). Freeze S29 bukan fakta baru — gambar tanpa kata setelah CTA.

## 3 celah kontribusi penonton (TUNING v5 — via VOICE, bukan teks)

1. **Ibu saksi (karakter, awal) — L2:** "Jangan ikut campur, Nak, nanti dimusuhi." — Penonton diajak memposisikan diri: kalau jadi ibu itu, berani membiarkan anak bersaksi atau ikut takut dimusuhi kampung?
2. **Narator (tebak, tengah) — L13:** "Jam setengah enam. Adi di warung, atau di dekat kotak?" — Penonton disuruh menebak: siapa yang bohong soal waktu — anak yang disuap, atau Adi? Narator hanya menyodorkan dua klaim yang bertabrakan, tanpa deduksi.
3. **Adi (karakter, pilih, akhir) — L18:** "Menurut kalian, Kang Udin harus bicara, atau diam saja?" — Penonton diajak memilih: Kang Udin harus berani bicara (dan menanggung tidak dipercaya) atau tetap diam (dan Adi kalah)?

**Larangan yang dipatuhi:** narator TIDAK membacakan deduksi penonton — tidak ada "kok...?", "berarti...", "ternyata...", "kalian sadar nggak...?", "ini artinya..." di naskah mana pun. Narator hanya fakta + celah terbuka (L3, L6, L7, L9, L12, L13, L15, L17). TIDAK ADA recall soal warna baju Adi — pertanyaan itu DIHAPUS di v6.

## Makna tersirat (satu kalimat)

Pintu yang ditutup di depan Adi adalah sistem yang menutup telinga sebelum mendengar, dan diamnya Kang Udin adalah kebenaran yang sudah melihat tapi belum berani bersuara.

## Catatan produksi (Fase 2 v6)

- **Baju Adi BIRU** (kemeja biru, sama seperti Ep1 S10–S11) — fakta visual yang penonton lihat di S16 dan di flashback S19. Jangan ubah warna; jangan sebut warna baju di dialog mana pun.
- **TIDAK ADA gambar bukti di episode ini (v6):** shot macro HP (dulu S20), line gambar (dulu L12–L15, L18), dan prop HP/gambar DIHAPUS. Shot yang dihapus dari naskah/shots: S20 macro gambar HP, S21 Adi + HP, S22 Adi + HP + warga (diganti beat Kang Udin S20–S23). World agent: bersihkan prop HP/gambar dari world.ts. Story.ts: konstanta HP_POS/WARGA_POS dipertahankan sebagai penanda usang (world agent hapus) — story sudah tidak memakainya.
- **Flashback S19 (1 detik, sunyi):** replay visual Ep1 — Adi berbaju biru di musala kemarin sore, di dekat kotak amal. TANPA narator, TANPA teks, TANPA pertanyaan, TANPA penjelasan. Sekali saja, jangan diulang. World agent: staging flashback (grup visual musala Ep1) + posisi focus DOF; story.ts memakai FLASHBACK_ADI_POS placeholder sampai world agent menetapkan staging final.
- **Kang Udin (BARU di v6, tanpa line):** berdiri di ujung gang selatan (KANG_UDIN_POS [0, 0, -3,5]), menunduk, lalu pergi (S20–S23). Dia TIDAK bersaksi di episode ini — diamnya adalah beat gagalnya usaha 1. Jangan buat dia bicara (tidak ada line Kang Udin di naskah).
- **Pintu rumah saksi (S2/S8/S9):** pintu kayu bertekstur, tertutup PELAN di depan Adi (bukan dibanting) — penutupannya yang pelan justru yang menyakitkan. Tangan ibu di bahu anak terlihat saat menarik masuk (S2).
- **Anak saksi di jendela (S10):** anak mengintip dari balik gorden jendela rumahnya, hanya mata + sebagian wajah — dia MAU bicara, tapi tidak boleh. Jangan buat dia bicara (tidak ada suara anak di pool).
- **Uang jajan / suap (S13–S14):** uang kertas + jajan di tangan anak lain, macro tangan 2,4 dtk — suapnya kecil (jajan), tapi cukup untuk membeli kesaksian anak. Bu Ratna dermawan dengan uang orang lain — konsisten dengan kanon.
- **Kerupuk dibuang (S24–S26):** keranjang anyaman Adi direbut, kerupuk dituang ke selokan (bukan sekadar jatuh) — aksi ditunjukkan JELAS, bukan dipotong. Kerupuk di selokan: tekstur renyah + air selokan bertekstur, bukan bidang cokelat flat. Adi TIDAK melawan (membeku, konsisten Ep1).
- **God rays:** pagi, HANYA dari atas/langit lewat sela atap gang — TIDAK PERNAH dari tanah (gate qa_light_above_only). Wajib terlihat juga di close-up.
- **Zero shake:** KICKS=[] — tidak ada shake di shot mana pun.
- **Subtitle f0–90:** DITEKAN (hook 0–3 dtk nol tulisan di layar).
- **Tidak ada dalil cutaway** di episode ini — beat agama mendarat di resolusi musim, bukan di tengah misteri.
- **Tidak ada adegan jalan / stride panjang** — Adi berjalan pendek dari pintu ke tengah gang (S14→S15, off-screen selama dissolve); Kang Udin pergi dari ujung gang (S23, off-screen selama dissolve); tidak ada gait yang perlu di-cap.
- **voice/words.json:** dibuat Fase 2 dari voice generation (take 1 only); story.ts mengimpor `./voice/words.json` mengikuti pola Ep1/penutup — words.json LAMA (152 kata v5) SUDAH TIDAK COCOK dengan naskah v6 (163 kata); voice engineer WAJIB regenerate penuh dari lines.json v6 + retime TOTAL/shots. words.stub.json v6 (163 kata) adalah template timing estimasi.

## Pertentangan dengan BIBLE.md (brief v6 menang — dilaporkan ke koordinator)

1. **BIBLE §5 (timeline Hari 2 pagi, Ep4 outline):** "Adi + Kang Udin cari bukti; saksi anak kecil ditanam sebagai figur latar; tasbih mirip Pak Haji (red herring) mulai muncul." — Brief v5/v6 Ep4 TIDAK memuat tasbih/red herring Pak Haji; saksi anak kecil bukan figur latar melainkan pusat beat (pintu ditutup + jendela). Brief menang: tasbih/Pak Haji TIDAK ada di episode ini. Kang Udin MUNCUL di v6 (baru) tapi TANPA line dan TANPA bersaksi — dia hanya diam di ujung gang.
2. **BIBLE §5 (Hari 2 sore, Ep5 outline):** saksi palsu soal warna baju dijadwalkan di Ep5. Brief v5 menarik beat itu ke Ep4, dan brief v6 mengubah isi bohongnya dari WARNA menjadi WAKTU (jam 17:30) + menghapus gambar HP sebagai bantahan. Brief menang: saksi palsu + bantahannya terjadi di Ep4 sebagai bohong waktu; Ep5 outline perlu direvisi koordinator.
3. **BIBLE §6 (tuning v5, 3 celah):** celah (3) adalah "perintah/deadline dari otoritas (Pak RT)". Brief v5/v6 Ep4: celah (3) adalah pertanyaan Adi ke penonton soal Kang Udin (L18) dan Pak RT TIDAK muncul di episode ini. Brief menang: tanpa Pak RT di Ep4.
4. **BIBLE §2 (detail v2):** "Saksi anak kecil lihat Bu Ratna dari jendela musala (dia main petak umpet di balik jendela musala; ibunya melarang ikut campur)" — SESUAI dengan brief; ditanam di sini sebagai L7 (narator) + S10 (anak di jendela rumahnya). Tidak ada pertentangan.
5. **FIX v6 vs naskah tayang v5:** gambar di HP warga (S20–S22 v5) + pertanyaan recall soal warna baju Adi (L12 v5) + klaim warna baju (L8/L11 v5) SEMUA DIHAPUS. Yang menggantikan: bohong waktu jam setengah enam sore (L8), bantahan Adi soal warung (L10), diamnya Kang Udin (L12/L15), flashback sunyi 1 detik Adi biru (S19), tebak waktu (L13), pilih bicara/diam (L18).
