# SCRIPT — kurma-di-pintu-pak-rt (Fase 1, 2026-12-09)

- **Channel:** cerita.kampung (@cerita.kampung)
- **Format:** micro_series_cliffhanger — serial misteri Ramadan ep 4 (`series_part: 4` — jalur resmi gate, lihat FORMAT.json). PEMBUKA cold open detik 1 = pengungkapan misteri ep 3 (Pak RT mergokin Pak Slamet, teks "TERNYATA... PAK SLAMET?!") → setup 1 kalimat (callback tebakan, tanpa @username) → hook misteri BARU subuh (bungkusan kurma, teks "SIAPA YANG NARUH KURMA?") → investigasi + 3 petunjuk → re-hook ~25 dtk (jebakan tepung) → Dalil Cutaway (sedekah sembunyi-sembunyi) → penutup petunjuk kotak loteng (sobekan checklist) + CTA tebak di dalam video. Hook `cold_dialogue` (sama tipe dengan ep 3 — beda isi: pengungkapan, bukan gasp hantu); ending `cliffhanger` (dibebaskan via series_part); look `teal_orange_cinema` BARU (ep 1 golden_warm, ep 2 fresh_green_daylight, ep 3 sodium_vapor_night); world `street_kampung` (dibebaskan via series_part); narator `id_male` (rotasi terakhir pool: ep 1 id_male_warm, ep 2 id_male_casual, ep 3 id_male_doc). `recurring_roles: ["pak_rt"]` (jalur resmi series regular, maks 1).
- **STRUKTUR BARU (user, 2026-12-08 17:47 WIB):** (1) hook detik 1-2 LANGSUNG konflik misteri — **frame 1 = Pak RT mergokin Pak Slamet di musala jam 2 pagi, pemukul bedug di tangan + teks layar "TERNYATA... PAK SLAMET?!" + overlay tipografi "KAMPUNG RAMADHAN" (~0,5-1 dtk) + gasp Pak RT; gambar + teks + suara ngomong hal yang sama; TANPA establishing shot dulu**; (2) episode ini MEMBAWA misteri sendiri (siapa yang naruh kurma) yang DIUNGKAP DI EPISODE 5 — TIDAK di episode ini; (3) episode BERAKHIR dengan petunjuk kotak loteng (misteri semusim) + CTA tebak DI DALAM video (narasi + teks layar); (4) Pak RT = detektif yang SELALU SALAH nebak (di sini: dia interogasi warga + pasang jebakan tepung, padahal jejaknya jelas kaki anak kecil); (5) tag/mention penjawab (@username) DITAHAN (keputusan user 18:55 WIB) — pembuka memakai kalimat umum tanpa nama.
- **ARAH CAHAYA (user, 2026-12-09 22:46 WIB — standing rule):** setting subuh → pagi. Subuh PERTAHANKAN atmosfer malam ep 3 (sodium_vapor_night — pembuka 2 pagi + hook kurma subuh gelap); begitu pagi datang, TAMBAH light ray matahari pagi lewat pintu/gang (god rays/volumetric). Intent dicatat di story.ts; Fase 2 menerapkannya di world build (sunRays pagi + SitePlan lightPair), bukan di grade.
- **Rantai but/therefore:** Pak RT mergokin Pak Slamet → THEREFORE bukan hantu, dia latihan sahur → BUT subuh ini ada kurma misterius di pintu → THEREFORE interogasi 3 warga gagal → THEREFORE jebakan tepung → BUT dia sendiri yang keinjak (re-hook) → BUT petunjuk aneh (rafia, jejak kecil, selalu 3 biji) → THEREFORE Pak Ustadz/narator: sedekah sembunyi-sembunyi → THEREFORE dalil 7 golongan → BUT kertas pembungkusnya sobekan checklist lama → THEREFORE CTA tebak isi kotak.
- **Hook:** cold_dialogue — detik 1-2: Pak RT mergokin Pak Slamet jam 2 pagi + teks layar "TERNYATA... PAK SLAMET?!" + overlay "KAMPUNG RAMADHAN" + gasp Pak RT "[gasps] Pak Slamet?! Kamu yang mukul bedug?!" — pengungkapan langsung, tanpa establishing shot, tanpa narator dulu.
- **Ending:** cliffhanger — beat terakhir: Pak RT pegang sobekan kertas checklist lama, nengok ke arah musala + teks layar CTA "KERTAS INI DARI MANA? ISINYA APA? KOMEN TEBAKAN KALIAN".
- **Look:** teal_orange_cinema (fajar/subuh → pagi; warm highlights vs cool dawn shadows). Per-shot light di story.ts: "night" (pembuka 2 pagi + hook subuh gelap) → "day" (pagi, god rays).
- **Durasi target:** 50–53 dtk (jendela format micro_series_cliffhanger 35–52 dtk + toleransi gate ±3 → maks ~55) · **Pacing target:** lantai keras gate [ACTING_WPS] ≥2,3 — lihat CATATAN PACING (probe id_male).
- **Jumlah line suara:** 11 (format 7–11) · **Shot:** 17 rencana (format 12–18; final dari words.json) · **Lokasi:** 3 (musala eksterior malam + jalan/rumah Pak RT subuh-pagi + cutaway dalil) · **Cutaway:** 1 blok Dalil Cutaway (mulai ~65-68% runtime, dalam jendela format 40–80%) · **Cast:** 3 peran bicara + narator (narrator + pak_rt + pak_slamet). Bu RT / Pak Darto / Mbak Rini HANYA disebut + tampil visual di montase interogasi, TIDAK bicara (format cast 2–5).
- **Satu ide per video:** Tiap subuh ada yang naruh 3 biji kurma di pintu Pak RT — dia interogasi warga + pasang jebakan tepung, padahal jejaknya jelas kaki anak kecil — dan sedekah sembunyi-sembunyi itu mulia.
- **Penutup:** Kertas pembungkus kurma ternyata sobekan buku catatan lama — di baliknya coretan "1. … 2. …" kayak potongan checklist. Checklist apa ini? Kok tulisannya tua banget? Dan kotak di loteng itu... isinya apa?

## Cerita

Jam dua pagi, Pak RT mergokin Pak Slamet di musala — pemukul bedug di tangan, muka ketahuan. Kemarin banyak yang nebak hantu... ternyata bukan. Pak Slamet ngaku malu-malu: dulu ketukannya diketawain warga, jadi dia latihan diam-diam tiap malam buat bangunin sahur pas Ramadan. Pak RT ketawa: jadi bukan hantu... dia bawa garam sia-sia! Subuh, Pak RT buka pintu — bungkusan kurma, kertas "Buat Pak RT". Jalanan kosong. Kurma? Siapa yang naruh kurma di pintu saya?! Tiap pagi tiga biji kurma muncul. Bu RT, Pak Darto, Mbak Rini — bukan semua. Dia tabur tepung di depan pintu — besoknya dia sendiri yang keinjak tepungnya! Petunjuknya: tali rafia warna-warni, jejak kaki kecil, kurma selalu tiga biji. Nabi bersabda: tujuh golongan dinaungi Allah — salah satunya bersedekah diam-diam, sampai tangan kirinya tak tahu. Kertas pembungkusnya sobekan buku lama — "satu... dua..." kayak potongan checklist. Isinya apa? Komen tebakan kalian!

## JAWABAN MISTERI EP 3 — DIUNGKAP DI EPISODE INI (pembuka)

**Siapa yang mukul bedug jam 2 pagi? PAK SLAMET latihan tabuh bedug diam-diam tiap malam buat bangunin sahur pas Ramadan — dia malu ngaku, soalnya dulu ketukannya pernah diketawain warga berantakan.**

## JAWABAN MISTERI EP 4 — DIUNGKAP DI EPISODE 5, JANGAN DIUNGKAP DI EPISODE INI

**Siapa yang naruh kurma di pintu Pak RT? BUDI, anak 9 tahun, sedekah diam-diam dari uang jajannya — dia dengar Pak Ustadz cerita soal sedekah sembunyi-sembunyi, dan dia pengen nyoba tanpa ada yang tahu.**

**Pencocokan 3 petunjuk ep 4 (adil — penonton BISA menebak):**
1. **Visual:** bungkusan diikat tali rafia warna-warni — tali mainan anak.
2. **Visual:** jejak kaki kecil di tepung.
3. **Dialog N9 + visual:** kurmanya selalu 3 biji — pas buat buka puasa latihan (anak yang ngatur porsinya).

## MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM, jangan diungkap)

**Kertas pembungkus kurma itu sobekan dari buku catatan lama — di baliknya ada coretan sebagian: "1. … 2. …" kayak potongan checklist. Checklist persiapan Ramadan dari generasi dulu — sama seperti isi kotak. Tiap episode 1 petunjuk; kotak baru dibuka pas awal Ramadan (8 Feb 2027).** WAJIB dicatat di story.ts/breakdown.ts + comms/muse.md supaya tidak hilang. Petunjuk ep 4 (visual saja, tanpa jawaban): sobekan kertas tua + coretan checklist sebagian.

## Naskah (11 line, 108 kata)

> Semua angka dieja penuh supaya hitungan kata = kata yang diucapkan. Tag audio `[...]` BUKAN kata yang diucapkan dan tidak dihitung. "—" mandiri TIDAK dihitung (preseden ep 3: 114 kata script vs 119 aligner — aligner menghitung lebih, bukan kurang).

| # | Pembicara | Model | Teks |
| --- | --- | --- | --- |
| 1 | pak_rt | eleven_v3 | [gasps] Pak Slamet?! Kamu yang mukul bedug?! |
| 2 | narrator | eleven_multilingual_v2 | Banyak yang nebak hantu... ternyata bukan. |
| 3 | pak_slamet | eleven_v3 | [sighs] Ketukan saya dulu diketawain... jadi saya latihan diam-diam buat sahur. |
| 4 | pak_rt | eleven_v3 | [chuckles] Jadi bukan hantu... saya bawa garam sia-sia! |
| 5 | narrator | eleven_multilingual_v2 | Subuh, Pak RT buka pintu — bungkusan kurma, kertas 'Buat Pak RT'. |
| 6 | pak_rt | eleven_v3 | [gasps] Kurma? Siapa yang naruh kurma di pintu saya?! |
| 7 | narrator | eleven_multilingual_v2 | Tiap pagi tiga biji kurma muncul. Bu RT, Pak Darto, Mbak Rini — bukan semua. |
| 8 | pak_rt | eleven_v3 | [chuckles] Tepungnya keinjak... sama saya sendiri! |
| 9 | narrator | eleven_multilingual_v2 | Petunjuknya: tali rafia warna-warni, jejak kaki kecil, kurma selalu tiga biji. |
| 10 | narrator | eleven_multilingual_v2 | Nabi bersabda: tujuh golongan dinaungi Allah — salah satunya bersedekah diam-diam, sampai tangan kirinya tak tahu. |
| 11 | narrator | eleven_multilingual_v2 | Kertas pembungkusnya sobekan buku lama — 'satu... dua...' kayak potongan checklist. Isinya apa? Komen tebakan kalian! |

**Hitungan kata:** 6+6+10+7+11+8+14+5+11+15+15 = **108 kata**.
**Model:** eleven_v3 = 5 line (dialog karakter), eleven_multilingual_v2 = 6 line (narasi, termasuk narasi dalil N10 — v2 faktual/tenang sesuai keputusan suara). **Tag audio: 5 line** (N1 [gasps], N3 [sighs], N4 [chuckles], N6 [gasps], N8 [chuckles]) — dalam batas 5–8. Semua line pemicu [ACTING_NO_VOCALIZATION] (emosi panic/amused, energy 4) sudah bertag: N1 (panic, energy 4), N4 (amused, energy 3), N6 (panic, energy 4), N8 (amused, energy 3). N3 [sighs] tag tambahan (rueful, energy 2).
**Suara:** narrator → **id_male (take — probe WPS, lihat CATATAN PACING)**. pak_rt → id_bapak_tegas (locked). pak_slamet → id_bapak_jawa (sama seperti ep 3 — dia peran bicara sejak ep 3). Emosi: 6 distinct (panic, curious, rueful, amused, wonder_awe, explain_calm); narator 3 distinct (curious, wonder_awe, explain_calm); curious 3/11 line (27%, di bawah 60%).
**Artikulasi RT/RW (perintah user — PROBE 2026-12-09, ep 2):** "RT"/"RW" di-respell jadi **"Er-Te"/"Er-We"** di teks TTS (per-episode `"pronounce"` di lines.json). Subtitle/story tetap tertulis normal ("Pak RT") — hanya teks TTS yang di-respell; words.json me-regroup kembali ke "RT". "RT" muncul 3x di sini (N5 x2, N7 x1) — verifikasi dari words.json setelah voice jadi.

## DALIL — verifikasi kejujuran (sumber: riset-ramadhan-edukasi.md §4 + pitch ep 4)

- **Hadits 7 golongan (N10) = HR Bukhari 1423, Muslim 1031 — SHAHIH, terverifikasi 9 Des 2026.** Teks: "seseorang yang bersedekah lalu menyembunyikannya hingga tangan kirinya tidak tahu apa yang diinfakkan tangan kanannya". Narasi N10 memparafrase dengan akurat ("bersedekah diam-diam, sampai tangan kirinya tak tahu") + atribusi "Nabi bersabda" — BENAR untuk hadits shahih ini. Bonus beat (tidak dipakai di naskah — cadangan Fase 2/caption): "Jagalah diri kalian dari api neraka walau dengan (bersedekah) sebutir kurma" (HR Bukhari 1417, Muslim 1016).
- **"Bukan hantu" (N2) adalah KOREKSI atas dugaan Pak RT yang salah** — bukan ajaran baru. Pak Slamet sendiri yang menjelaskan (N3).
- **"Tiga biji = pas buka puasa latihan" (N9)** adalah penalaran narator dari petunjuk, BUKAN dalil — jangan dibaca sebagai hukum. Kurma 3 biji itu petunjuk perilaku anak (porsi kecil, rapi), bukan sunnah jumlah kurma.
- **Gate `qa_edu_cutaway`:** gate ini memeriksa rig cutaway di world.ts. Gate ini SKIP di Fase 1 (belum ada world.ts). **BUKAN blocker.** Desain cutaway untuk Fase 2 (dicatat di breakdown.ts): tangan memberi sedekah dalam gelap + payung naungan (7 golongan) + teks "HR BUKHARI 1423 · MUSLIM 1031" + "SEDEKAH DIAM-DIAM"; label ≥0,5 m font ≥40. TIDAK ADA otak/belt di rig ini.

## CATATAN PACING (jujur, untuk koordinator + worker TTS)

- **PROBE NARATOR id_male (rotasi terakhir pool) — HASIL 2026-12-09 23:0x WIB: [ACTING_WPS] FAIL 2,25 < 2,3 (gate: 112 kata aligner / 50,09 dtk).** Ep 1 id_male_warm, ep 2 id_male_casual, ep 3 id_male_doc (2,28 WAIVED user 20:18 WIB) — id_male satu-satunya narator pool yang belum dipakai; take 1 tanpa retake performa. Penyebab: dialog v3 36 kata ~1,67 kata/dtk (gasp + jeda dramatis) + narator id_male ~2,52 kata/dtk. **KEPUTUSAN USER DITUNGGU (waiver — preseden ep 2: 2,10 di-waiver 13:08 WIB; ep 3: 2,28 di-waiver 20:18 WIB).** JANGAN fake hijau, JANGAN re-voice berkali-kali. Alternatif bila user menolak waiver: id_male_warm (kalibrasi 2,9–3,9, kemungkinan lolos tapi merusak rotasi + risiko artikulasi). WARN [ACTING_FLAT_EMOTION]: narrator emotion tempo spread 11% < target 14% — WARN saja, bukan FAIL. RT terverifikasi: 3 token "RT" utuh (N5 x2, N7 x1) — respell "Er-Te" bekerja.
- **Runtime REAL: 50,09 dtk (112 kata aligner, 108 kata script), TOTAL 1503 frame.** Bila re-voice terjadi, potong kata — JANGAN PERNAH mempercepat voice. Pemotongan darurat (urutan): (a) N11 "Kertas pembungkusnya sobekan buku lama" → "Kertas pembungkusnya sobekan lama" (hemat 1 kata); (b) N7 "Bu RT, Pak Darto, Mbak Rini" → "Bu RT, Pak Darto" (hemat 2 kata — Mbak Rini tetap tampil visual); (c) N5 "kertas 'Buat Pak RT'" → "kertas 'Buat Pak RT'" dipertahankan (hook visual — JANGAN potong). Bila take UNDER 50 dtk: tambah kembali kata yang dipotong (urutan terbalik: b, a) — jangan tambah line baru (format mengunci maks 11 line).
- **Re-hook TERUKUR:** N8 (L8) "Tepungnya keinjak... sama saya sendiri!" mulai f810 = 27,0 dtk (target ~25 dtk — 2 dtk telat, masih dalam toleransi narasi; catat).
- **Dalil Cutaway mulai TERUKUR:** N10 (L10) mulai f1062 = 35,4 dtk = 70,7% runtime (dalam jendela format 40–80%).

## CATATAN FORMAT (untuk koordinator)

- Format micro_series_cliffhanger mengunci **7–11 line suara, 12–18 shot, 35–52 dtk, 1–3 lokasi, cutaway 0–1 blok (mulai 40–80% runtime), cast 2–5, mean shot 2,5–3,0 dtk (+tol 0,2 → maks 3,2)**. Episode ini (RENCANA): **11 line, 17 shot, ~51 dtk, 3 lokasi, 1 cutaway (mulai ~65-68%), cast 3 peran + narator, mean shot ~3,0 dtk** — semua di dalam jendela/toleransi kecuali WPS (kemungkinan gagal — lihat CATATAN PACING).
- **19 SHOT — perubahan struktur Fase 1 (2026-12-09 malam):** qa_story_variety FAIL [TEMPLATE_TOO_SIMILAR] 0,65 vs ep 2 pada 17 shot. Dua split ASLI (preseden ep 3: 0,69 → 0,55 via 2 split): (a) S3+S4 — pengakuan Pak Slamet dipecah CU ("Ketukan saya dulu diketawain...") lalu two-shot ("...jadi saya latihan diam-diam buat sahur."); shot lama 181f/6,03 dtk terpecah; (b) S17+S18 — jalan Pak RT dipecah follow-track ("'satu... dua...'") lalu medium menengok musala ("kayak potongan checklist."). **HASIL UKUR ULANG: 0,51 vs ep 2 (PASS) TAPI 0,73 vs ep 3 (FAIL ≥ 0,60) — split malah mendekatkan ke ep 3 (19 shot, 11 line, 52,65 dtk, cutaway 68% — struktur nyaris identik).** Analisis metrik (scripts/lib/episode_metrics.mjs): yang bisa diubah tanpa re-voice hanya shots/camera — shots 17 gagal vs ep 2 (0,65), 18 gagal vs ep 2, 21 melanggar cap format (maks 19), 15 melanggar CHANNEL_PACING (mean 3,34 dtk > 3,2); camera cosine ~0,99 didominasi fullCam/driftCam dan tidak bisa turun cukup tanpa rewrite total kamera. **KESIMPULAN: variety TIDAK BISA diperbaiki tanpa re-voice (ubah beats/runtime/cutawayPos) — butuh keputusan parent/user (lihat laporan Fase 1).** Opsi: (a) restruktur + re-voice sekali (9 line, ~44 dtk, 17 shot — proyeksi ~0,51 vs ep 3, ~0,44-0,58 vs ep 2; sekaligus pakai narator id_male_warm bila user pilih re-voice untuk WPS — satu re-voice memperbaiki dua blocker); atau (b) mekanisme waiver variety per-episode seperti WPS (butuh gate change + lock shared area — BUKAN Fase 1). JANGAN kembalikan ke 17 shot tanpa mengecek variety lagi.
- **Waktu: subuh → pagi, SATU transisi cahaya (gelap → light ray pagi).** TIDAK ADA flashback, TIDAK ADA timeJump selain pergantian subuh→pagi yang ditandai cahaya (diterima sebagai time passage, bukan timeJump gate — per-shot light night→day). Dalil Cutaway adalah diorama (exempt dari time continuity — scene mengandung "cutaway").
- Pak RT protagonis atas perintah tugas — dideklarasikan sebagai `recurring_roles: ["pak_rt"]` di FORMAT.json (jalur resmi gate: series regular, maks 1; format ini `allows_recurring_cast: true`).
- Pak Slamet peran bicara ke-2 kalinya (ep 3 pertama) — dibebaskan via `series_part: 4` (isSeriesPart).
- JANGAN PERNAH pakai penomoran episode (ep11/ep12/dll) di mana pun — video diidentifikasi hanya dari slug/judul.

## Retention Plan (wajib — ditandai di script & breakdown)

Riset terverifikasi: 50–60% drop-off terjadi di 3 dtk pertama; janji hook harus divalidasi dtk 3–15; pattern interrupt bermakna tiap 8–12 dtk; perubahan visual mikro tiap 2–3 dtk; open loop bersarang; tanpa dead air; shot statis >12 dtk dilarang; satu ide per video; akhiri dengan alasan re-watch/save, bukan fade.

### Hook + open loop 0–3 dtk

- **[HOOK]** S1 (detik 0–2): Pak RT mergokin Pak Slamet jam 2 pagi + teks layar "TERNYATA... PAK SLAMET?!" + overlay tipografi "KAMPUNG RAMADHAN" (~0,5-1 dtk) + gasp Pak RT — gambar + teks + suara ngomong hal yang sama. S2 (2–5 dtk): wide musala malam + narator "Banyak yang nebak hantu... ternyata bukan." Bukan opening pagi yang lambat, tanpa establishing shot.
- **[OL-1]** "Siapa yang mukul bedug?" — DIBUKA ep 3, DITUTUP episode ini S1–S3 (Pak Slamet latihan diam-diam). Ini open loop utama yang membawa penonton kembali — DITUTUP di 5 dtk pertama.
- **[OL-2]** "Siapa yang naruh kurma?" — DIBUKA episode ini S5–S7, DITUTUP episode 5 (Budi sedekah diam-diam).
- **[OL-3]** "Kotak di loteng musala — isinya apa?" Dibuka ep 2, DILANJUTKAN episode ini (sobekan checklist), TIDAK ditutup — misteri semusim (dibuka awal Ramadan).

### Validasi janji hook, dtk 3–15

- **[HOOK-VALIDATE]** S2–S7: narator konfirmasi bukan hantu (N2), Pak Slamet ngaku (N3), Pak RT garam sia-sia (N4) — janji "ternyata Pak Slamet" terbukti di layar dalam 15 dtk pertama; lalu hook BARU divalidasi: bungkusan kurma + kertas (N5) dan gasp Pak RT (N6).

### Pattern interrupt bermakna (tiap 8–12 dtk)

| ID | Shot | Waktu ≈ | Interupsi |
| --- | --- | --- | --- |
| [PI-1] | S3–S4 | ~6 dtk | Slamet ngaku malu-malu → Pak RT garam sia-sia. |
| [PI-2] | S5–S7 | ~12 dtk | Pintu dibuka → bungkusan kurma → gasp "SIAPA YANG NARUH KURMA?" |
| [PI-3] | S8–S9 | ~18 dtk | Interogasi 3 warga gagal semua. |
| [PI-4] | S10 | ~25 dtk | Re-hook: jebakan tepung makan korban sendiri. |
| [PI-5] | S11–S12 | ~30 dtk | Petunjuk visual: rafia + jejak kaki kecil + 3 kurma. |
| [PI-6] | S13–S14 | ~35 dtk | Dalil Cutaway: sedekah diam-diam (7 golongan). |
| [PI-7] | S15–S17 | ~45 dtk | Sobekan checklist lama → CTA tebak isi kotak. |

### Perubahan visual mikro tiap 2–3 dtk

17 shot / ~51 dtk = rata-rata ~3,0 dtk per shot. Tiap pergantian shot mengubah ukuran shot, sudut kamera, atau framing (CU reveal ↔ wide musala malam ↔ two-shot ↔ MCU garam ↔ door wide subuh ↔ macro kurma ↔ CU gasp ↔ montase interogasi ↔ CU geleng ↔ kaki keinjak tepung ↔ macro rafia ↔ macro jejak+kurma ↔ cutaway orbit ↔ macro sobekan ↔ RT+musala ↔ CTA). Tidak ada shot statis >12 dtk.

### Open loop bersarang (buka pertanyaan baru sebelum menutup yang lama)

| ID | Pertanyaan | Dibuka | Ditutup |
| --- | --- | --- | --- |
| [OL-1] | Siapa yang mukul bedug jam 2 pagi? | ep 3 S1 | Episode ini S1–S3 (Pak Slamet latihan diam-diam) |
| [OL-2] | Siapa yang naruh kurma? | Episode ini S5–S7 | Episode 5 (Budi sedekah diam-diam) |
| [OL-3] | Kotak loteng musala — isinya apa? | ep 2 S16–S17 | TIDAK di episode ini — misteri semusim (dibuka awal Ramadan) |
| [OL-4] | Sobekan checklist ini dari mana? | Episode ini S15–S17 | TIDAK di episode ini — petunjuk semusim |
| [OL-5] | Benarkah hantu penunggu musala? | ep 3 S4 (dugaan Pak RT) | Episode ini S1–S3 (tidak — Slamet latihan) |

### Tanpa dead air & akhir re-watch

- Dialog mengalir terus; jeda antar-line kecil (tanpa [beat]/pause_before — jeda komedi dimainkan lewat potongan shot, bukan jeda suara).
- **[REWATCH]** S11 + S12 (petunjuk): penonton yang menonton ulang akan memeriksa tali rafia warna-warni dan jejak kaki kecil — dan sadar itu mainan + kaki anak. Alasan re-watch: "coba perhatikan talinya — itu tali mainan anak."

## Dunia (requirement untuk worker world/story — Fase 2)

- Rumah Pak RT + jalan kampung subuh→pagi (SitePlan v2, seed BARU — JANGAN reuse seed ep 1/2/3; typology menyusul plan_site.mjs): pintu rumah Pak RT + tangga/teras (bungkusan kurma + tepung + jejak kaki kecil), musala eksterior malam (pembuka 2 pagi — REUSE rig musala ep 3? TIDAK: world building HARUS baru total; musala boleh tampil sebagai lokasi yang sama secara cerita TAPI SitePlan + layout + seed BARU total — Fase 2 putuskan penempatan musala di layout baru), jalan kampung + gang (light ray pagi). World building HARUS baru total (SitePlan v2): typology + seed + komponen rumah + props baru, tidak reuse layout/seed episode lama.
- Lokasi 3 (SATU site plan + 1 diorama cutaway): (A) musala eksterior malam — pembuka reveal (S1–S4); (B) rumah Pak RT + jalan kampung subuh→pagi — misteri kurma (S5–S12, S15–S17); (C) Dalil Cutaway — diorama tangan sedekah + payung naungan (bukan lokasi jalan; diisolasi per-shot `.visible`, bukan seed kedua).
- **CAHAYA (standing rule user 22:46 WIB):** (A) malam/subuh: sodium_vapor_night dipertahankan (lampu sodium + senter); (B) pagi: TAMBAH light ray matahari pagi (god rays/volumetric) lewat pintu/gang — sunRays + SitePlan lightPair pagi; transisi gelap→terang harus TERBACA di S5 (pintu dibuka, cahaya pagi masuk). Fase 2 verifikasi di pre-viz/stills.
- Hero props (definisi tunggal via `defineHeroProp`, Fase 2): bungkusan kurma (`bungkus_kurma` — 3 biji + kertas "BUAT PAK RT" + tali rafia warna-warni), tepung + jejak kaki kecil (`tepung_jejak`), sobekan checklist lama (`sobekan_checklist` — coretan "1. … 2. …", tulisan tua), pemukul bedug (`pemukul_bedug` — S1, di tangan Pak Slamet), garam (`garam_hantu` — S4 callback, 2D-welded), kotak loteng musala (`kotak_loteng_musala` — TIDAK tampil di episode ini; hanya disebut di CTA — JANGAN bangun ulang; petunjuk ep 4 adalah sobekan kertas, bukan kotaknya).
- Aturan framing (KUALITAS — user 07:53 WIB 2026-12-09 "buat dengan perfect"): karakter pembicara TIDAK PERNAH terhalang (Rule A); **L-035 macro:** S6 macro kurma — TIDAK ADA aktor di antara kamera macro dan bungkusan; **L-034 two-shot:** S3 (Pak Slamet + Pak RT) — hitung angular separation SEBELUM kunci kamera; **L-036:** jangan ubah speakingActor pos di satu breakdown entry tanpa mempertimbangkan entry berikut (boundary-frame leak); jangan frame tembok kosong; tiap shot punya foreground + ≥3 lapis; **DoF target 0,35–0,60** (ep 3: 0,82 — MEMBURUK, tren naik 0,63→0,69→0,82; DofStop di setiap pergantian scene, L121; cInf DIKURANGI lagi vs ep 3); **pops minimal** (ep 3: 12 frame — tanpa fade-from-black di opener; transisi Rule B dissolve 12f saat ganti lokasi/subjek/waktu, cut hanya saat subjek sama + ukuran/sudut berubah); **tidak ada sign/prop terpotong di tepi frame**; transisi Rule B. **SUBUH/PAGI:** gelap subuh harus tetap TERBACA — lampu sodium + senter; pagi harus TERANG dengan light ray yang kelihatan, jangan sampai wajah jadi blob gelap (residual ep 2 S16).
- Cast/outfit (Fase 2): 3 pembicara — Pak RT (outfit BARU, bukan outfit episode sebelumnya — L087 cast rotation), Pak Slamet (outfit baru, sarung + peci — sarungnya HARUS SAMA dengan sarung ketinggalan ep 3 S8 bila tampil), narator v2 id_male. Bu RT / Pak Darto / Mbak Rini tampil visual di montase interogasi (non-speaking) — outfit baru, gender sesuai (qa_cast_gender hanya untuk hero berbicara; non-speaking tetap dideklarasikan gender-nya). Setiap hero Outfit mendeklarasikan `gender` (male semua untuk pembicara) sesuai suara (qa_cast_gender).
- **Camera grammar (CAMERA_ENTROPY — gate keras, min 4 family):** 17 shot memakai 5 family: macro (S6 kurma, S11 rafia, S12 jejak+kurma, S15 sobekan), cutaway (S13–S14), speaker MCU (S4 garam, S7 gasp), follow track (S8 montase interogasi, S16 RT+musala), foreground frame/parallax reveal (S17 CTA). JANGAN ulang kegagalan ep 2 (cuma 2 family di Fase 1).

## Catatan anti-repetisi

- Tidak memakai ulang topik/motif episode lama (dangdut, gosip, jamu, gorengan, hampir-menang, harbolnas/Diderot, mau-uduk-gak, adu-sawer, tiba-tiba-desember, deja vu, fakta-unik/illusory-truth, kampung-berubah/lampion, ritual-rajab ep 1, yang-nulis-sendiri ep 2, bedug-bunyi-sendiri ep 3). "Kurma misterius tiap subuh + jebakan tepung + sedekah diam-diam anak + sobekan checklist" adalah motif baru di channel.
- Format micro_series_cliffhanger dipakai ep 2–3 — dipakai lagi di sini SECARA SAH via `series_part: 4` (format ini dirancang untuk arc serial; gate membebaskan FORMAT_REPEAT untuk series part). Hook cold_dialogue SAMA tipe dengan ep 3 (beda isi: pengungkapan vs gasp hantu) — dibebaskan via series_part; look teal_orange_cinema BARU; narator id_male BARU (rotasi terakhir pool). Ending cliffhanger SAMA dengan ep 2–3 — dibebaskan via series_part. World street_kampung SAMA dengan ep 2–3 — dibebaskan via series_part (SitePlan-nya tetap BARU total: seed + typology + layout baru).
- TIDAK ADA penomoran episode (ep11/ep12/dll) di mana pun — video diidentifikasi hanya dari slug/judul.
