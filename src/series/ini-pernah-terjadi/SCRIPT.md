# SCRIPT — ini-pernah-terjadi

- **Channel:** cerita.kampung (@cerita.kampung)
- **Format:** cold_open_rewind — cold open (Pak RT membeku di pintu warung, sekampung sudah memanggilnya dukun), lalu "Tiga jam sebelumnya" mundur ke rutinitas pagi + tiga ramalan yang meleset, lalu edu overlay, lalu twist: besok pagi ramalan keempatnya TERBUKTI di layar.
- **Hook:** cold_dialogue — langsung kalimat Pak RT, tanpa narator: "Ini... pernah terjadi."
- **Ending:** twist_reversal — ramalan terakhir ("Besok pagi, saya bakal berdiri di pintu warung ini lagi") terbukti benar di shot terakhir — tapi Mbak Rini membaliknya: itu bukan ramalan, itu rutinitas. Si dukun benar tepat satu kali, tentang hal paling membosankan.
- **Look:** fresh_green_daylight (pagi segar, hijau terang vs aksen hangat warung).
- **Durasi target:** 50–68 dtk (estimasi pra-voice ~62 dtk; retime wajib setelah TTS) · **Pacing target:** channel 2,9–3,3 kata/dtk — LIHAT CATATAN PACING di bawah, ini risiko yang dicatat jujur, bukan janji.
- **Jumlah line suara:** 14 (format 9–14) · **Shot:** 22 (format 14–22) · **Lokasi:** 2 non-cutaway (jalan klaster + pos satpam di gerbang, cutaway overlay "Alarm Familiaritas") · **Cutaway:** inline_overlay, 1 blok (4 slice S15–S18).
- **Satu ide per video:** deja vu — alarm familiaritas otak yang menyala tanpa ingatan pendukung.

## Cerita (disetujui user 2026-12-07 17:31 WIB)

Pak RT berhenti di depan pintu warung — "Ini... pernah terjadi." Tiga jam sebelumnya: rutinitas pagi yang sama persis (gerbang yang sama, lubang yang sama, kucing yang sama) memicu deja vu, Pak RT merasa bisa "meramal". Ramalan 1: Mbak Rini bakal jatuh dari motor — Mbak Rini tidak jatuh, yang jatuh Pak RT sendiri kesandung trotoar. Ramalan 2: ayam bakal lepas — ayamnya masuk kandang sendiri, pelan-pelan, kayak pulang kerja. Pak Udin menyebarkan kabar di pos satpam: Pak RT dukun. Ramalan 3: hujan bakal turun jam sepuluh — langit tetap cerah. Edu: deja vu itu alarm familiaritas, bukan ramalan. Twist: besok pagi Pak RT berdiri di pintu warung yang sama, membeku dengan kalimat yang sama — ramalan yang terbukti benar, karena itu rutinitas.

## Ilmu (terverifikasi — JANGAN diganti)

- **Deja vu = alarm familiaritas yang menyala tanpa memori pendukung.** Otak memberi sinyal "ini familiar" padahal tidak ada ingatan yang bisa ditunjuk sebagai sumbernya. Makin sering muncul di tempat rutinitas yang sama tiap hari.
- **Mekanismenya MASIH DIPERDEBATKAN ilmuwan** — yang paling diterima: sinyal familiaritas menyala tanpa ingatan pendukung. Ini BUKAN ramalan, BUKAN "ingatan kehidupan lalu". Edu beat (L11–L12) WAJIB jujur soal ini: katakan "ilmuwan masih memperdebatkan mekanismenya".
- Narasi edukasi ada di line 11–12 (narator, v2, tenang dan singkat). Nama efek + mekanisme + status debat disebut dalam dialog; caption "ALARM FAMILIARITAS" tampil di cutaway overlay S16.

## Naskah (14 line, 150 kata)

> Semua angka dieja penuh supaya hitungan kata = kata yang diucapkan. Tag audio `[...]` dan `[beat]` BUKAN kata yang diucapkan dan tidak dihitung.

| # | Pembicara | Model | Teks |
| --- | --- | --- | --- |
| 1 | pak_rt | eleven_v3 | [gasps] Ini... pernah terjadi. |
| 2 | narrator | eleven_multilingual_v2 | Tiga jam sebelumnya, Pak RT cuma mau beli kopi. Rute yang sama, persis tiap pagi: gerbang yang sama, lubang yang sama, kucing yang sama. |
| 3 | pak_rt | eleven_v3 | Tunggu. Ini... sudah pernah terjadi, kan? |
| 4 | narrator | eleven_v3 | Pak RT merasa dia bisa melihat masa depan. Dia coba meramal. |
| 5 | pak_rt | eleven_v3 | [excited] Mbak Rini bakal jatuh dari motor! |
| 6 | narrator | eleven_multilingual_v2 | Mbak Rini tidak jatuh. Yang jatuh... Pak RT sendiri, kesandung trotoar depan warung. |
| 7 | pak_rt | eleven_v3 | [excited] Ayam itu bakal lepas dari kandang! |
| 8 | narrator | eleven_multilingual_v2 | Ayamnya tidak lepas. Ayamnya masuk kandang sendiri, pelan-pelan, kayak pulang kerja. |
| 9 | pak_udin | eleven_v3 | [excited] Pak RT dukun! Ramal saya, Pak! Saya bakal kaya nggak? |
| 10 | pak_rt | eleven_v3 | [shouts] Hujan bakal turun jam sepuluh! |
| 11 | narrator | eleven_multilingual_v2 | Tidak ada hujan. Dan tidak ada ramalan. Yang ada cuma deja vu: alarm familiaritas otak menyala, tanpa ingatan yang bisa ditunjuk. |
| 12 | narrator | eleven_multilingual_v2 | Ilmuwan masih memperdebatkan mekanismenya. Yang pasti, ini bukan ramalan, dan bukan ingatan kehidupan lalu. |
| 13 | pak_rt | eleven_v3 | Besok pagi, saya bakal berdiri di pintu warung ini lagi. [beat 0.4] Bilang kalimat yang sama. |
| 14 | mbak_rini | eleven_v3 | [laughs] Itu bukan ramalan, Pak. Itu rutinitas. |

**Hitungan kata:** 3+24+6+11+6+13+6+11+10+5+21+14+14+6 = **150 kata** (target tugas 150–165).
**Model:** eleven_v3 = 9 line (dialog karakter + hook + punchline + L4 narasi pendek), eleven_multilingual_v2 = 5 line (L2/L6/L8 narasi cerita + L11–L12 edukasi). **Tag audio: 6 line** (L1 [gasps], L5 [excited], L7 [excited], L9 [excited], L10 [shouts], L14 [laughs]) — dalam batas 5–8. Semua line pemicu aturan [ACTING_NO_VOCALIZATION] (emosi amused/excited/panic/angry/hook_punchy ATAU energy 4–5) sudah bertag: L1, L5, L7, L9, L10, L14. Tidak ada line lain yang ber-energy ≥ 4 atau ber-emosi pemicu.
**Suara:** narrator → id_male_warm (ROTASI — lihat catatan di bawah), pak_rt → id_bapak_tegas, mbak_rini → id_female (Anjani — Calm Young Female, muda; BARU di OPSI A 2026-12-07, menggantikan id_ibu_gosip — gate qa_cast_gender), pak_udin → id_warga_heboh. pak_rt/pak_udin locked recurring cast; mbak_rini karakter baru. `voice_direction.py check` **PASS** (14 line, 11 emosi, 1 warn pre-existing [VOICE_EMOTION_TEXT] L1, advisory — diverifikasi sebelum generate).

## CATATAN PACING (jujur, untuk koordinator + worker TTS)

- Target pacing tugas ≥ 2,9 kata/dtk **kemungkinan besar TIDAK tercapai** — matematika yang sama seperti mau-uduk-gak (L161): v3 terbukti lebih lambat per line dari v2 (uji A/B 2026-12-06: 5,9–8,1 dtk/line vs v2 2,68 dtk). Estimasi total ~62 dtk → ~2,42 kata/dtk. Prioritas user yang sudah diputuskan: **suara harus BENAR-BENAR NATURAL** — itu yang dibeli dengan v3, pacing adalah harga yang dibayar.
- Yang HARUS dijaga adalah lantai keras gate: `[ACTING_WPS]` gagal di bawah 2,3 kata/dtk dan `[ACTING_RUNTIME]` gagal di atas 72 dtk. 150 kata butuh total ≤ 65 dtk untuk 2,31 kata/dtk. **Worker TTS WAJIB verifikasi runtime + wps dari words.json begitu voice.wav jadi.** Bila total > 65 dtk: (1) trim jeda antar-line dulu (maks 0,3 dtk, kecuali pause_before yang dideklarasi L11 0,3); (2) bila masih over, potong kata dari L2 ("persis tiap pagi: gerbang yang sama, lubang yang sama, kucing yang sama" → hapus "lubang yang sama,") lalu klausa L12 ("dan bukan ingatan kehidupan lalu") — JANGAN PERNAH mempercepat voice. Naskah ini final sekali tulis (tanpa retake); pemotongan kata darurat di atas adalah keputusan koordinator, bukan retake.
- Perkiraan frame di breakdown.md adalah ESTIMASI pra-voice; retime dilakukan setelah TTS oleh worker story.

## CATATAN NARATOR (deviasi dari brief tugas — untuk koordinator)

- Brief tugas menyebut narrator default `id_male_doc`. **Dipakai `id_male_warm` sebagai gantinya**, karena `plan_episode.mjs` + `qa_story_variety` menolak `id_male_doc`: dia juga menarasikan tiba-tiba-desember (episode sebelumnya) — `[NARRATOR_VOICE_REPEAT]` adalah hard fail di variety gate. Rotasi narator adalah aturan repo, bukan pilihan. Bila user/koordinator tetap mau `id_male_doc`, itu butuh override eksplisit — jangan diam-diam diganti di lines.json karena preflight akan gagal.
- Jumlah shot 22 (bukan "~25" di brief tugas): format cold_open_rewind mengunci jendela 14–22 shot di `config/story_formats.json`; 25 shot akan gagal `[STRUCTURE_SHOTS]` di preflight. 22 adalah angka legal tertinggi.

## Retention Plan (wajib — ditandai di script & breakdown)

Riset terverifikasi: 50–60% drop-off terjadi di 3 dtk pertama; janji hook harus divalidasi dtk 3–15; pattern interrupt bermakna tiap 8–12 dtk; perubahan visual mikro tiap 2–3 dtk; open loop bersarang; tanpa dead air; shot statis >12 dtk dilarang; satu ide per video; akhiri dengan alasan re-watch/save, bukan fade.

### Hook + open loop 0–3 dtk

- **[HOOK]** S1: Pak RT membeku di pintu warung, tangan di kusen pintu, "Ini... pernah terjadi." — tanpa narator, tanpa penjelasan. Potong langsung ke S2: "Tiga jam sebelumnya."
- **[OL-1]** "Kenapa dia berhenti?" Dibuka S1, ditutup S5–S6 (deja vu + dia merasa bisa meramal).

### Validasi janji hook, dtk 3–15

- **[HOOK-VALIDATE]** S2–S6: rewind menunjukkan rutinitas yang SAMA PERSIS (gerbang, lubang, kucing) lalu Pak RT berhenti di tengah langkah dengan kalimat yang sama. Janji "pernah terjadi" terbukti di layar dalam 15 dtk pertama.

### Pattern interrupt bermakna (tiap 8–12 dtk)

| ID | Shot | Waktu ≈ | Interupsi |
| --- | --- | --- | --- |
| [PI-1] | S7–S9 | ~20 dtk | Ramalan 1 gagal kebalikannya: yang jatuh Pak RT sendiri. |
| [PI-2] | S10–S11 | ~27 dtk | Ramalan 2 gagal: ayam masuk kandang sendiri. |
| [PI-3] | S12–S14 | ~33 dtk | Orang ketiga masuk: Pak Udin + kerumunan di pos satpam, gelar "dukun", ramalan hujan ke langit. |
| [PI-4] | S15–S18 | ~41 dtk | Lompat dunia: overlay diorama "Alarm Familiaritas" — mekanisme bergerak di layar. |
| [PI-5] | S19–S22 | ~56 dtk | Lompat waktu "Besok pagi": pintu yang sama, kalimat yang sama — twist. |

### Perubahan visual mikro tiap 2–3 dtk

22 shot / ~64 dtk = rata-rata ~2,9 dtk per shot. Tiap pergantian shot mengubah ukuran shot, sudut kamera, atau framing (MCU pintu ↔ wide jalan ↔ tracking motor ↔ close ayam ↔ wide kerumunan ↔ overlay diorama ↔ two-shot). Tidak ada shot statis >12 dtk; shot terpanjang ≤ ~5,7 dtk.

### Open loop bersarang (buka pertanyaan baru sebelum menutup yang lama)

| ID | Pertanyaan | Dibuka | Ditutup |
| --- | --- | --- | --- |
| [OL-1] | Kenapa dia berhenti di pintu? | S1 | S5–S6 (deja vu + merasa bisa meramal) |
| [OL-2] | Ramalan mana yang benar? | S7 | S9/S11/S14 (ketiganya meleset kebalikannya) |
| [OL-3] | Kalau bukan ramalan, lalu apa? | S15 | S17–S18 (alarm familiaritas + debat ilmuwan) |
| [OL-4] | Besok pagi beneran terjadi? | S19 | S21–S22 (pintu yang sama, kalimat yang sama) |

### Tanpa dead air & akhir re-watch

- Dialog mengalir terus; jeda antar-line ≤0,3 dtk kecuali pause_before yang dideklarasi (L11 0,3) dan jeda tawa L13→L14 (0,89 dtk, berisi audio tawa [laughs], bukan dead air); satu [beat 0.4] di L13 sebelum "Bilang kalimat yang sama."
- **[REWATCH]** S21–S22 (twist + punchline): penonton yang menonton ulang akan melihat rutinitas yang sama persis di S2–S5 (gerbang, lubang, kucing) — S1 dan S21 adalah frame yang sama di dua pagi berbeda. Alasan re-watch: "coba perhatikan, semua detailnya sama".

## Blok edukasi (narasi + visual)

- **Narasi (line 11–12, narator, v2):** tajam, singkat, dua kalimat fakta + satu kalimat mekanisme per line. Deja vu dulu (nama + mekanisme alarm familiaritas), lalu status debat (ilmuwan masih memperdebatkan) + penegasan negatif (bukan ramalan, bukan ingatan kehidupan lalu).
- **Visual — diorama BARU "Alarm Familiaritas" (bukan rig lama; tanpa plinth jati + belt + bola otak + plakat kayu):** overlay diorama di ruang hangat hijau — (S15) bel alarm dinding mulai berayun; (S16) bel BERBUNYI + lampu "FAMILIAR" menyala hijau + laci bergeser terbuka KOSONG + label "ALARM FAMILIARITAS"; (S17) close laci kosong + label "INGATAN: KOSONG"; (S18) slice lebar — bel + kedua lampu + laci kosong bersama + caption "Mekanisme masih diperdebatkan". Mekanisme BERGERAK di layar, bukan plakat. Backdrop: panel gradien hijau-hangat + satu lampu gantung hangat (pasangan cahaya hangat-vs-dingin); label ≥ 0,5 m, fontSize ≥ 40, maks 2 label besar ("ALARM FAMILIARITAS", "INGATAN: KOSONG"); tidak ada label di band subtitle (25% bawah) atau tepi frame. Detail penuh di breakdown S15–S18 — world worker membangun rig dari breakdown itu.

## Dunia (requirement untuk worker world/story)

- Perumahan klaster tua pagi hari (fresh_green_daylight), warung kopi di lot kanan — **SitePlan v2 (seed 893837, tag ini-pernah-terjadi)**: typology `perumahan_klaster_tua`, layout `straight` 48 m, alley 4,8 m, hero lot **RIGHT z=-9.5** (lot x 2,4..8,6, z -12,6..-6,4), staging **north**, vista house (-8, 0, -29), light pair warm "lampu teras kuning" (lampu teras warung, objek terlihat) / cool "langit senja ungu" (label di-override brief: ini PAGI — cool source dibangun sebagai **cahaya langit pagi yang cerah**, BUKAN senja ungu, BUKAN bulan).
- World building HARUS baru total (SitePlan v2): typology + seed + komponen rumah + props baru, tidak reuse layout/seed episode lama. Hero lot + vista + staging zone dari SitePlan, bukan dari episode lama.
- Lokasi 2 (non-cutaway): (A) jalan klaster + warung kopi (pintu warung = hero spot), (A2) pos satpam di gerbang klaster, ujung utara jalan yang sama — beat dukun S12–S14 pindah ke sini (scene `pos_satpam` di story.ts; preseden mau-uduk-gak: dua label scene dalam satu site — warung_front/street_bend — dengan satu SitePlan; lokasi kedua yang benar-benar jalan lain TIDAK BISA dibangun tanpa ubah gate, karena `qa_site_plan` memvalidasi SEMUA `createVillageStreet` terhadap satu SITE_PLAN dan `qa_world_collapse` menolak seed ganda — lihat laporan OPSI A), (B) cutaway overlay diorama Alarm Familiaritas (dunia lain, terisolasi, visible switch). "Besok pagi" (S21–S22) adalah lokasi yang SAMA dengan (A), pagi berikutnya — timeJump, bukan lokasi baru.
- Signatures SitePlan (wajib dibangun + difilmkan): `pos_satpam_kecil`, `tiang_bendera_klaster`, `portal_satpam_portal` — ketiganya terlihat di S2–S4 (rewind wide + tracking gerbang).
- Caption faktual di layar (bukan dialog): S1 tidak ada caption (hook murni dialog); S16 "ALARM FAMILIARITAS"; S17 "INGATAN: KOSONG"; S18 caption "Mekanisme masih diperdebatkan".
- Aturan framing: karakter pembicara TIDAK PERNAH terhalang (Rule A); jangan frame tembok samping rumah yang kosong; tiap shot punya foreground + ≥3 lapis; transisi Rule B (dissolve 12f saat ganti lokasi/subjek, cut hanya saat subjek sama + ukuran/sudut berubah). TimeJump: S2 ("Tiga jam sebelumnya", mundur) dan S21 ("Besok pagi", maju) — keduanya ditandai `timeJump: true` di story.ts DAN diucapkan di narasi.

## Catatan anti-repetisi

- Tidak memakai ulang topik/motif episode lama (dangdut, gosip, jamu, gorengan, hampir-menang, harbolnas/Diderot, mau-uduk-gak, adu-sawer, tiba-tiba-desember). "Deja vu / dukun yang ramalannya selalu salah" adalah motif baru di channel.
- Format cold_open_rewind BARU di channel (terakhir: countdown_vignettes, one_take_chase, mockumentary_confessionals, live_experiment). Hook cold_dialogue terakhir dipakai mau-uduk-gak (2 episode lalu — window hook = 1, legal). Ending twist_reversal terakhir dipakai... di luar jendela 2. Look fresh_green_daylight BARU. World street_kampung (episode terakhir interior — window = 1, legal). Narator id_male_warm (rotasi dari id_male_doc).
- Pak RT tampil lagi sebagai protagonis atas cerita yang disetujui user — dideklarasikan sebagai `recurring_roles: ["pak_rt"]` di FORMAT.json (jalur resmi gate: series regular, maks 1).
- **FIX OPSI A (user, 2026-12-07 20:18 WIB — preflight Fase 2 gagal 3 item variety):** (1) `bu_siti` → karakter baru `mbak_rini` (suara `id_female`, bukan `id_ibu_gosip`) — `[ROLE_OVERUSED]` hilang karena `mbak_rini` 0/5 episode terakhir; (2) beat dukun S12–S14 pindah ke pos satpam (scene `pos_satpam`) — `[STRUCTURE_LOCATIONS]` 1 → 2, dominantShare jalan utama 0,77 → ~0,66; (3) peran + suara baru memotong similaritas template vs mau-uduk-gak (roles Jaccard 1,0 → 0,5; roleVoices 1,0 → 0,5) — `[TEMPLATE_TOO_SIMILAR]` 0,64 → ~0,55. Re-voice hanya 3 line yang kata-katanya berubah (L5/L6/L14 penomoran 1-based); total kata tetap 150.
- Template similarity baru bisa diukur setelah story.ts ada — worker story WAJIB menjaga skor < 0,60 vs 3 episode terakhir (beda format cold_open_rewind, 22 shot, cutaway inline_overlay di 68–82%, timeJump ganda).

## Catatan pipeline suara (untuk koordinator)

- **KOREKSI MODEL (take 1 pertama GAGAL gate, 2026-12-07):** generate pertama (12 line v3) menghasilkan span 76,29 dtk, 1,97 kata/dtk — gagal `[ACTING_RUNTIME]` (>72 dtk), `[ACTING_WPS]` (<2,3), `[ACTING_GAP]` (jeda sunyi 1,59 dtk), dan `[ACTING_NO_VOCALIZATION]` (L6 emosi amused tanpa tag). Akar: line narasi v3 yang panjang dibaca SANGAT lambat (L2 24 kata = 1,75 kata/dtk; L8 = 1,30 kata/dtk), sementara dialog v3 yang pendek justru cepat (2,4–3,2 kata/dtk). Perbaikan — BUKAN retake performa, melainkan koreksi arah: (1) tiga line narasi panjang pindah ke v2 (L2, L6, L8) — v2 adalah mesin untuk narasi faktual, dan preseden mau-uduk-gak memakai v2 untuk 11 dari 16 line; (2) emosi L6 amused → sarcastic (v2 tidak bisa membawa tag vokalisasi, dan amused adalah emosi pemicu); (3) tag [curious] di L3 dihapus (diduga penyebab jeda sunyi 1,59 dtk — model v3 merender "curious" sebagai jeda panjang sebelum kata pertama). Kata-kata yang diucapkan TIDAK berubah (150 kata tetap). Regenerasi penuh setelah koreksi ini adalah satu-satunya jalan — gate tidak bisa hijau tanpa itu.
- Tahap 1 pipeline v3 sudah ter-commit di main (voice_direction.py + tts_engine filter tag). Naskah ini ditulis mengikuti aturan Tahap 1: field per-line `model` + audio tag + batas 5–8 line bertag + `[ACTING_NO_VOCALIZATION]` (semua line pemicu sudah bertag — lihat atas).
- JANGAN PERNAH pakai penomoran episode (ep11/ep12/dll) di mana pun — video diidentifikasi hanya dari slug/judul.
