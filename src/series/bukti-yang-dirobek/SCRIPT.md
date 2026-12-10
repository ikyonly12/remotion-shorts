# SCRIPT — Bukti yang Dirobek (Episode 8, season C "Anak yang Difitnah")

- **Channel:** cerita.kampung · **Format:** micro_series_cliffhanger
- **Slug:** `bukti-yang-dirobek` · **Season:** C "Anak yang Difitnah", episode 8 dari 10
- **Set:** Balai warga, Hari 3 PAGI (reuse set Ep5 `taruhan-yang-naik` — HANYA set/geometri/registry/props/rig/light pair; waktu/cahaya/staging/kamera/dressing SEMUA berubah) · **Durasi:** 2190f = **73,00 dtk** @ 30fps (ESTIMASI Fase 1 — voice ~66,5 dtk + jeda sunyi SENGAJA 2,0 dtk (anak kecil) + 5,4 dtk (freeze akhir); retime words.json RIIL Fase 2) · **17 line · 161 kata** · **29 shot · 19 beat** · mean shot **2,52 dtk** (dalam band channel 2,5–3,0)
- **Look:** fresh_green_daylight / golden_warm pagi (god rays dari ATAS lewat jendela — TIDAK PERNAH dari tanah) · **Hook:** cold_dialogue (Kang Udin mengangkat lembar ledger) · **Narator:** id_male_doc (v3) · **Ending:** pertanyaan moral Adi (celah kontribusi 2), freeze + wide balai kosong 5,4 dtk
- **Suara:** narator id_male_doc v3 (4 line), kang_udin id_male_warm v3 (3 line), adi id_male_casual v3 (3 line), bu_ratna id_female_ratna v3 (4 line), pak_rt id_bapak_tegas v3 (1 line), ayah id_male v3 (1 line), ibu-ibu id_ibu_gosip v3 (1 line), ibu kedua id_ibu_sepuh v3 (1 line). SATU suara per speaker — tidak ada duplikasi ([VOICE_CAST_DUP]). Anak kecil TIDAK bicara. Tags audio 6 line (hanya dari config/audio_tags.allowed): L1 [excited], L5 [angry], L8 [shouts], L9 [angry], L11 [sad], L14 [sad]. Stability 0.5, take 1 only.
- **Pak RT = id_bapak_tegas** (cast lock config/voice_direction.json, kontinuitas Rajab) — BUKAN id_male.
- **Bu Ratna:** id_female_ratna, voice_id `ByhtTqAIWVBpr3VOqHjx` ("Ratna – Striking and Assured", female middle-aged, eleven_v3, stability 0.5) — audisi selesai 2026-12-11 02:05 WIB, terdaftar di config/channels.json + scripts/tts_engine.py, qa_channels PASS. JANGAN pakai suara cowok untuk Bu Ratna.
- **TANPA penomoran episode di mana pun** (keputusan user 2026-12-05).
- **Detik 0–3 NOL tulisan di layar** (tuning v5): hook visual + suara saja. Fase 2 WAJIB menekan subtitle/overlay pada f0–90 ([NO_TEXT_0_3S] di story.ts).
- **Jumlah Rp500.000 TIDAK disebut di episode ini** (kanon v5 — hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10). **R = Ratna TIDAK diungkap** (itu Ep9). **TIDAK ADA putusan sidang** — hanya pengumuman jadwal sidang malam (L13).

## Dialog lengkap

| Line | Pembawa (voice) | Shot | Detik | Teks (v3, tags hanya yang ditandai) | Kata |
|------|------|------|-------|--------------------------------------|------|
| L1 | KANG UDIN (id_male_warm) | S1–S2 | 0,0–4,0 | [excited] Lihat! Ini buktinya! Lembar ini kami temukan di musala semalam! | 10 |
| L2 | NARATOR (id_male_doc) | S3–S4 | 4,0–9,0 | Pagi ini, balai warga penuh. Adi sama Kang Udin bawa selembar kertas dari musala. | 14 |
| L3 | NARATOR (id_male_doc) | S5 | 9,0–13,3 | Kertas apa itu? Masih ingat apa yang mereka cari semalam di musala? | 12 |
| L4 | ADI (id_male_casual) | S6 | 13,3–16,3 | Ini catatan arisan, Pak. Tolong dibaca baik-baik. | 7 |
| L5 | BU RATNA (id_female_ratna) | S7–S8 | 16,3–21,1 | [angry] Bohong! Kertas itu palsu! Mana mungkin ada catatan begitu di musala! | 11 |
| L6 | IBU-IBU (id_ibu_gosip) | S9 | 21,1–25,0 | Iya, Bu Ratna benar! Anak ini memang suka mengada-ada! | 9 |
| L7 | KANG UDIN (id_male_warm) | S10–S11 | 25,0–29,8 | Saya lihat sendiri! Saya yang nemu lembar ini di lantai musala! | 11 |
| L8 | BU RATNA (id_female_ratna) | S12–S13 | 29,8–34,1 | [shouts] Cukup! Saya yang pegang kotak ini tiap hari, bukan kalian! | 10 |
| L9 | BU RATNA (id_female_ratna) | S14 | 34,1–37,6 | [angry] Kertas palsu tidak pantas dibaca di balai ini! | 8 |
| L10 | IBU KEDUA (id_ibu_sepuh) | S15 | 37,6–40,6 | Pemabuk memang begitu, ngomong apa saja bisa! | 7 |
| L11 | KANG UDIN (id_male_warm) | S16 | 40,6–44,5 | [sad] Saya sudah berhenti minum. Saya cuma mau yang benar. | 9 |
| L12 | BU RATNA (id_female_ratna) | S17–S18 | 44,5–47,5 | Siapa yang masih percaya anak ini? Angkat tangan! | 8 |
| L13 | PAK RT (id_bapak_tegas) | S19 | 47,5–51,4 | Cukup. Sidang putusan malam ini, jam tujuh. Semua datang. | 9 |
| L14 | AYAH (id_male) | S20 | 51,4–54,9 | [sad] Di, ayah percaya kamu. Ayah selalu percaya kamu. | 8 |
| — | (sunyi) | S21 | 54,9–56,9 | Anak kecil di ambang pintu menunduk, rasa bersalah (TANPA KATA) | 0 |
| L15 | NARATOR (id_male_doc) | S22–S23 | 56,9–60,1 | Warga pulang satu-satu. Pintu balai ditutup. Adi tinggal sendirian. | 9 |
| L16 | ADI (id_male_casual) | S24–S25 | 60,1–64,0 | Kalau kalian jadi aku, kalian masih berjuang, atau nyerah? | 9 |
| L17 | NARATOR (id_male_doc) | S26–S27 | 64,0–67,6 | Yang Adi pegang sekarang cuma tasbih. Malam ini, jam tujuh. | 10 |
| — | (sunyi) | S28–S29 | 67,6–73,0 | Freeze Adi + wide balai kosong, TANPA KATA (5,4 dtk) | 0 |

**Total: 161 kata.** Narator 45 kata, dialog 116 kata.

## Durasi ESTIMASI (Fase 1 — retime words.json RIIL Fase 2)

- Narator (45 kata @ ~2,8 kata/dtk, id_male_doc): 16,1 dtk
- Dialog (116 kata @ ~2,3 kata/dtk, v3 emosional): 50,4 dtk
- Keheningan visual SENGAJA (anak kecil 2,0 dtk + freeze akhir 5,4 dtk): 7,4 dtk
- **Total ESTIMASI: 73,00 dtk (2190f)** — dalam band 60–90 dtk serial baru.
- WPS ESTIMASI: 161 / 73,00 = **2,21** (di bawah gate 2,3 — lihat waiver [ACTING_WPS] di story.ts; preseden Ep1 2,15, Ep2 2,10, Ep5 2,13).

## Rantai but / therefore

1. Pagi Hari 3, balai warga penuh — **BUT** Kang Udin mengangkat lembar sobekan ledger dari musala semalam sebagai bukti Adi tidak bersalah.
2. **BUT** Bu Ratna berteriak kertas itu palsu — **THEREFORE** warga berpihak padanya: ibu-ibu membenarkan Bu Ratna, ibu kedua mencap Kang Udin pemabuk yang mengada-ada.
3. **BUT** Kang Udin bersikeras dia sendiri yang menemukan lembar itu di lantai musala — **THEREFORE** Bu Ratna merebut lembar itu dari tangannya dan merobeknya di depan semua orang.
4. **BUT** tidak ada satu pun warga yang berani menghentikan — **THEREFORE** saat Bu Ratna menantang "Siapa yang masih percaya anak ini?", tidak ada tangan yang terangkat.
5. **BUT** Pak RT menenangkan: sidang putusan malam ini jam tujuh, semua datang — **THEREFORE** ini rapat darurat, bukan sidang; tidak ada putusan di sini.
6. **BUT** ayah Adi berbisik dia selalu percaya Adi, dan anak kecil saksi menunduk di ambang pintu dengan rasa bersalah — **THEREFORE** Adi ditinggal sendirian di balai kosong, pintu ditutup.
7. **BUT** yang Adi pegang sekarang cuma tasbih — **THEREFORE** Adi bertanya ke penonton: "Kalau kalian jadi aku, kalian masih berjuang, atau nyerah?"

## Pertanyaan misteri (satu kalimat)

**"Siapa yang ngambil isi kotak amal musala?"**

- **Jawaban (DIUNGKAP DI EP10, bukan episode ini):** Bu Ratna — dia ambil untuk tutup utang arisan Rp500.000 yang jatuh tempo hari itu. Bukti final: tasbih berinisial R miliknya + saksi anak kecil yang lihat dia dari jendela musala.
- **Teori pertama (diperkuat di episode ini, L6 + L10):** Adi yang ngambil — warga makin yakin setelah lembar bukti dirobek dan Kang Udin dicap pemabuk.
- **Yang TIDAK dijawab episode ini:** siapa pemilik tasbih (R = Ratna baru Ep9), kenapa Bu Ratna merobek lembar itu, kenapa tidak ada warga yang menghentikan, dan apa yang akan dibawa Adi ke sidang malam ini.

## Information ledger (siapa tahu apa, kapan)

| # | Informasi | Yang tahu | Kapan penonton tahu |
|---|-----------|-----------|---------------------|
| 1 | Lembar sobekan ledger arisan dibawa dari musala semalam | Adi + Kang Udin + penonton | S1–S2 (0–4,0 dtk, hook) |
| 2 | Lembar itu "catatan arisan" | Adi (ucap sendiri) + penonton | S6 (13,3–16,3 dtk) |
| 3 | Bu Ratna bilang kertas itu palsu | Semua | S7–S8 (16,3–21,1 dtk) |
| 4 | Warga berpihak ke Bu Ratna; Kang Udin dicap pemabuk | Semua | S9 + S15 (21,1–25,0 + 37,6–40,6 dtk) |
| 5 | Bu Ratna MEREBUT dan MEROBEK lembar di depan warga | Semua (visual) | S13–S14 (32,2–37,6 dtk) |
| 6 | Tidak ada tangan terangkat saat ditantang | Semua (visual) | S18 (46,0–47,5 dtk) |
| 7 | Sidang putusan MALAM INI jam 19:00; semua datang | Semua | S19 (47,5–51,4 dtk) |
| 8 | Ayah percaya Adi | Ayah + Adi + penonton | S20 (51,4–54,9 dtk) |
| 9 | Anak kecil saksi menunduk di pintu, rasa bersalah | Penonton (visual, TANPA SUARA) | S21 (54,9–56,9 dtk) |
| 10 | Adi sendirian di balai kosong; yang dia pegang cuma tasbih | Penonton + Adi | S22–S27 (56,9–67,6 dtk) |
| 11 | Jumlah Rp500.000 | HANYA Bu Ratna (TIDAK disebut) | — (baru Ep10) |
| 12 | Inisial R = milik Bu Ratna | TIDAK ADA yang tahu di Ep8 | — (Ep9 dibaca artinya, Ep10 dibuktikan) |

Aturan ledger: tidak ada fakta baru di CTA (L16 hanya menunjuk bukti yang sudah ada: tasbih). Freeze S28–S29 bukan fakta baru — gambar tanpa kata setelah CTA. Tidak ada backup lembar: HP Kang Udin mati (Ep7) — tidak disebut di dialog, tapi dicatat di sini supaya Fase 2 tidak "menyelamatkan" bukti lewat foto HP.

## 3 celah kontribusi penonton (TUNING v5 — via VOICE, bukan teks)

1. **Narator (awal, recall + spot clue visual) — L3:** "Kertas apa itu? Masih ingat apa yang mereka cari semalam di musala?" — Penonton diajak mengingat Ep7 (lembar ledger dari musala semalam) + memperhatikan macro lembar S5 (tulisan tangan, tepi sobekan). Pengecualian recall episode lalu yang diizinkan tuning v5.
2. **Adi (pilihan moral) — L16:** "Kalau kalian jadi aku, kalian masih berjuang, atau nyerah?" — Penonton diajak memposisikan diri di titik terendah Adi: bukti musnah, warga melawan, sidang tinggal hitungan jam. (CTA episode.)
3. **Bu Ratna (tantangan / vote pihak) — L12 + visual S18:** "Siapa yang masih percaya anak ini? Angkat tangan!" — Penonton diajak memilih pihak (percaya Adi atau Bu Ratna) sambil melihat gambarnya: TIDAK ADA tangan yang terangkat — warga diam, bukan setuju, tapi takut.

**Larangan yang dipatuhi:** narator TIDAK membacakan deduksi penonton — tidak ada "kok...?", "berarti...", "ternyata...", "kalian sadar nggak...?", "ini artinya..." di naskah mana pun. Narator hanya fakta + celah terbuka. Recall episode lalu (L3) adalah pengecualian yang diizinkan dan dianjurkan.

## Makna tersirat (satu kalimat)

Lembar yang dirobek di depan warga adalah kebenaran yang dihancurkan di depan mata semua orang tapi tidak ada yang berani menghentikan, dan pintu balai yang ditutup dengan Adi ditinggal sendirian di dalamnya adalah sistem yang menutup telinga.

## Catatan produksi (Fase 2)

- **Reuse set Ep5 (balai warga):** HANYA set/geometri/registry/props/rig/light pair. Berubah 5 dari 5: waktu PAGI (Ep5 siang), cahaya god rays pagi dari jendela atas (Ep5 siang terang), staging Adi + Kang Udin tengah bawa ledger / Bu Ratna merebut / pintu ditutup (Ep5: pemilik kontrakan + surat), kamera shot list baru + cross-axis selatan (S22–S23) & barat (S18), dressing lembar ledger + sobekan + tasbih (Ep5: surat kontrakan). Scene baru `balai_pagi` (bukan `balai_siang` Ep5). Posisi BALAI/PINTU/PAK_RT/BU_RATNA/ADI/IBU1/IBU2/WARGA/JENDELA diwarisi Ep5; KANG_UDIN/AYAH/LEDGER/SOBEKAN/ANAK_KECIL/TASBIH staging baru.
- **Lembar ledger:** tulisan tangan + tepi sobekan BERTEKSTUR (S5 macro 4,3 dtk — durasi panjang SENGAJA, spot clue). Isi lembar KONSISTEN Ep7 (`lembar-yang-robek`): kop "BUKU ARISAN", nama "RATNA", lingkaran merah di tanggal jatuh tempo — TIDAK ADA angka/jumlah rupiah di lembar (jumlah Rp500.000 hanya Bu Ratna yang tahu). Nama RATNA di lembar TIDAK menghubungkannya dengan tasbih (itu Ep9) — di sini lembar hanya membuktikan ada utang arisan jatuh tempo, dan Bu Ratna merobeknya karena takut dibaca.
- **Robekan (S13–S14):** tangan Bu Ratna merebut lembar dari tangan Kang Udin (S13 CU), lalu macro dua tangan merobek jadi dua + potongan jatuh ke lantai (S14). Tepi robekan bertekstur. Potongan sobekan TETAP di lantai sampai freeze akhir S28 (bukti yang musnah, terlihat di sekeliling Adi).
- **Vote S18:** TIDAK ADA tangan yang terangkat — verifikasi di pre-viz/stills. Ayah berdiri di samping Adi, tangan di bahu Adi (tidak terangkat — dia percaya, tapi tidak berani melawan kerumunan di depan umum). Jangan buat ada yang angkat tangan.
- **Anak kecil (S21):** di ambang pintu, menunduk, rasa bersalah, tangan ibu di bahunya. TANPA SUARA — jangan beri dia line. Visual saja, 2,0 dtk.
- **Tasbih coklat (S26):** butiran kayu BERTEKSTUR + simpul tali di genggaman Adi. Inisial R di manik ujung TIDAK terbaca di sini — jangan paksa close-up inisial (R pertama terbaca Ep6; artinya sebagai milik Bu Ratna baru Ep9).
- **Baju Adi BIRU** (konsisten Ep1) — jangan ganti warna.
- **God rays:** HANYA dari atas lewat jendela (pagi). TIDAK PERNAH dari tanah (gate qa_light_above_only). Wajib terlihat juga di close-up.
- **Zero shake:** KICKS=[] — tidak ada shake di shot mana pun.
- **Subtitle f0–90:** DITEKAN (hook 0–3 dtk nol tulisan di layar).
- **Tidak ada dalil cutaway** di episode ini — beat agama mendarat di resolusi musim, bukan di rapat darurat.
- **Tidak ada adegan jalan / stride** — warga pulang OFF-SCREEN selama dissolve S21→S22; Adi membeku/duduk di tempat di akhir.
- **voice/words.json:** dibuat voice engineer Fase 2 (JANGAN buat di Fase 1). story.ts mengimpornya mengikuti pola Ep1; tsc --noEmit error TS2307 sampai words.json ada — ekspektasi, bukan cacat. Retime TOTAL + WPS FINAL dari words.json RIIL Fase 2.
- **FORMAT.json:** belum dibuat Fase 1 — koordinator/Fase 2 menjalankan `node scripts/plan_episode.mjs --channel cerita.kampung --slug bukti-yang-dirobek` (format micro_series_cliffhanger, series_part 8, look fresh_green_daylight, hook cold_dialogue).
