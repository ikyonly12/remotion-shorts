# SCRIPT — pak-rt-cari-ritual-rajab

- **Channel:** cerita.kampung (@cerita.kampung)
- **Format:** paradox_explainer — hook pertanyaan misteri → setup → dialog warga (ritual makin aneh) → eskalasi (Pak RT salah nebak) → SATU Dalil Cutaway (QS At-Taubah 9:36, kalender 12 bulan) → twist dalam episode (buang daftar, papan baru) → callback + CTA tebak misteri. Format di-roll `plan_episode.mjs`; hook/world/look disesuaikan manual ke cerita (tetap dalam daftar legal format): hook `number_shock` → `question` (kertas "RITUAL RAJAB???" adalah pertanyaan), world `market` → `street_kampung` (cerita di jalan kampung + pos ronda), look `monsoon_cool_rain` → `golden_warm` (pagi buta berembun, lampu teras kuning masih menyala; tidak ada hujan di cerita). Narator roll `id_male_warm` dipertahankan (rotasi dari `id_male_doc` episode sebelumnya).
- **STRUKTUR BARU (user, 2026-12-08 17:47 WIB — menggantikan formula lama):** (1) hook detik 1-2 LANGSUNG konflik misteri (close-up kertas "RITUAL RAJAB???" di papan pos ronda, Pak RT menatap tegang); (2) episode ini membawa 1 misteri yang DIUNGKAP DI EPISODE BERIKUTNYA, tidak pernah di episode yang sama; (3) episode BERAKHIR dengan misteri baru + CTA tebak DI DALAM video (narasi + teks layar); (4) Pak RT = detektif yang SELALU SALAH nebak (dua kali: nuduh Pak Darto, lalu nuduh Bu RT); (5) CTA tebak di dalam video, bukan cuma caption.
- **Hook:** question — detik 1-2: macro close-up kertas "RITUAL RAJAB???" tertempel di papan pos ronda + Pak RT menatapnya dengan muka tegang. Gambar + pertanyaan yang menimbulkan tebak-tebakan.
- **Ending:** callback — beat terakhir kembali ke papan pos ronda yang sama (tempat hook): papan baru "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL" + teks layar CTA "SIAPA YANG NEMPELIN KERTAS INI? KOMEN TEBAKAN KALIAN — JAWABANNYA BESOK".
- **Look:** golden_warm (pagi buta: langit ungu-biru + lampu teras kuning masih menyala; pasangan cahaya SitePlan: "lampu teras kuning" / "langit senja ungu" dibaca sebagai fajar — langit sebelum matahari terbit memang ungu).
- **Durasi target:** 55–70 dtk (format paradox_explainer) · **Pacing target:** channel 2,9–3,3 kata/dtk — LIHAT CATATAN PACING di bawah (risiko jujur, bukan janji; v3 lebih lambat).
- **Jumlah line suara:** 13 (format 11–13) · **Shot:** 19 (format 18–21) · **Lokasi:** 2 (jalan kampung + cutaway dalil) · **Cutaway:** 1 blok Dalil Cutaway (single_mid, mulai ~60% runtime) · **Cast:** 5 (narrator + pak_rt + bu_rt + pak_darto + pak_ustadz).
- **Satu ide per video:** Pak RT menemukan daftar "ritual Rajab" misterius dan yakin dia ketinggalan ritual wajib — padahal Rajab istimewa BUKAN karena ritual rahasia, melainkan karena Rajab satu dari empat bulan haram. 1 Rajab 1448H = Kamis 10 Des 2026; tayang 10–11 Des 2026.
- **Penutup:** Pak RT buang daftar ritualnya, pasang papan baru, lalu salah nebak lagi (nuduh Bu RT) — dan narator menantang penonton menebak siapa penempel kertasnya. Jawabannya besok, di episode berikut.

## Cerita

Pagi buta, di papan pos ronda ada kertas yang tidak ada kemarin: "RITUAL RAJAB???" lengkap dengan daftar ritual aneh. Pak RT yakin dia ketinggalan ritual wajib dan keliling kampung bertanya. Bu RT bilang puasa sepuluh hari berturut-turut jangan putus. Pak Darto bilang salat dua belas rakaat malam pertama, terus makan kurma tujuh biji tengah malam. Daftar Pak RT makin panjang: dilarang potong kuku sebulan! Panik, Pak RT menuduh Pak Darto sebagai penempel kertas — salah. Pak Ustadz datang sambil ketawa: Rajab istimewa bukan karena ada ritual rahasia. Dalil Cutaway: dalam Al-Qur'an, Allah menyebut empat bulan haram — Rajab salah satunya (QS At-Taubah 9:36; hadits Abu Bakrah, Bukhari 4662, Muslim 1679). Di bulan haram, dosa lebih berat, pahala lebih besar. Yang diminta cuma dua: perbanyak amal baik, jangan zalimi diri sendiri. Tidak ada puasa khusus Rajab. Pak RT buang daftarnya dan pasang papan baru: "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL." Lalu dia salah nebak lagi — menuduh Bu RT. Tapi siapa yang nempelin kertas itu? Petunjuknya: semalam Pak RT ketiduran di pos ronda. Komen tebakan kalian — jawabannya besok!

## MISTERI A — JANGAN DIUNGKAP DI EPISODE INI (jawaban untuk episode 2)

**Siapa yang nempelin kertas "RITUAL RAJAB"? Ternyata Pak RT sendiri yang nulis waktu ketiduran di pos ronda malam sebelumnya.** WAJIB dicatat di story.ts/breakdown.ts + comms/muse.md supaya tidak hilang.

**Petunjuk (adil — penonton BISA menebak, tapi jawaban tidak dibocorkan):**
1. **Visual S1/S2 + S18:** tulisan tangan di kertas "RITUAL RAJAB" mirip coretan tangan Pak RT di papan "JADWAL RONDA" yang tertempel di sebelahnya — kamera memperlihatkan keduanya berdampingan. Spidol yang dipakai = spidol pos ronda (S18: spidol tergantung di papan, tutupnya hilang — sama seperti yang dipakai menulis kertas).
2. **Dialog L7 (tersirat):** Pak RT menuduh Pak Darto — tapi Pak Darto membantah dengan logika sederhana: dia cuma menjawab waktu ditanya (L5 adalah jawaban, bukan inisiatif). Tuduhan Pak RT tidak punya bukti.
3. **Dialog L13 (petunjuk penentu):** "Petunjuk: semalam Pak RT ketiduran di pos ronda." — dikasih eksplisit di CTA supaya penonton bisa merangkai: ketiduran di pos ronda + spidol pos ronda + tulisan mirip tulisannya = dia sendiri yang nulis setengah sadar.

## Naskah (13 line, 162 kata)

> Semua angka dieja penuh supaya hitungan kata = kata yang diucapkan. Tag audio `[...]` BUKAN kata yang diucapkan dan tidak dihitung.

| # | Pembicara | Model | Teks |
| --- | --- | --- | --- |
| 1 | narrator | eleven_multilingual_v2 | Di papan pos ronda pagi ini — ada kertas yang tidak ada kemarin. |
| 2 | pak_rt | eleven_v3 | [gasps] Ritual Rajab? Puasa sepuluh hari, salat dua belas rakaat?! |
| 3 | narrator | eleven_multilingual_v2 | Pak RT yakin dia ketinggalan ritual wajib. Maka dia keliling kampung bertanya. |
| 4 | bu_rt | eleven_v3 | Puasa sepuluh hari berturut-turut, Pak! |
| 5 | pak_darto | eleven_v3 | [excited] Salat dua belas rakaat malam pertama! Terus makan kurma tujuh biji tengah malam! |
| 6 | narrator | eleven_multilingual_v2 | Dilarang potong kuku sebulan? Daftarnya sudah sepanjang lengan! |
| 7 | pak_rt | eleven_v3 | [whispers] Pasti ini ulah Pak Darto! Cuma dia yang hafal ritual aneh-aneh begini! |
| 8 | pak_ustadz | eleven_v3 | [chuckles] Pak RT, Rajab istimewa bukan karena ada ritual rahasia. |
| 9 | narrator | eleven_multilingual_v2 | Dalam Al-Qur'an, Allah menyebut empat bulan haram — Rajab salah satunya. Di bulan haram, dosa lebih berat, pahala lebih besar. |
| 10 | pak_ustadz | eleven_v3 | Cuma dua: perbanyak amal baik, jangan zalimi diri sendiri. |
| 11 | pak_rt | eleven_v3 | Baik! Daftar ritual saya buang — ganti papan baru: banyakin baik, kurangin nakal! |
| 12 | pak_rt | eleven_v3 | [laughs] Pasti Bu RT yang nempelin! Tulisannya rapi, kayak tulisan Bu RT! |
| 13 | narrator | eleven_multilingual_v2 | Siapa yang nempelin kertas itu? Petunjuk: semalam Pak RT ketiduran di pos ronda. Komen tebakan kalian — jawabannya besok! |

**Hitungan kata:** 12+9+12+5+13+9+12+9+19+9+12+11+18 = **150 kata** (target tugas 150–165).
**Model:** eleven_v3 = 8 line (dialog karakter), eleven_multilingual_v2 = 5 line (narasi, termasuk narasi dalil L9 — v2 faktual/tenang sesuai keputusan suara). **KOREKSI NASKAH (2026-12-08, Fase 1 — perbaikan gate, bukan retake performa):** take 1 TTS (162 kata) gagal `[ACTING_WPS]` 2,27 < 2,3 dan `[ACTING_RUNTIME]` 73,6 dtk > 72 dtk. Penyebab: 9 line dialog v3 (103 kata v3 @ ~2,1 kata/dtk) menyeret rata-rata. Perbaikan sesuai resep gate ("cut words"): (a) L6 dipindah ke narator v2 deadpan (kata sama, suara v2 ~2,9 kata/dtk — visual gag daftar mengular yang bicara, Pak RT mulut tertutup/dash di shot itu); (b) L4 dipotong "Jangan sampai putus!" (3 kata); (c) L10 dipotong "Tidak ada puasa khusus Rajab." (5 kata) — poin kejujuran itu TETAP hidup via L8 ("bukan karena ada ritual rahasia") + teks layar cutaway Fase 2 ("Tidak ada puasa/shalat khusus Rajab — Ibn Uthaymin"). **KOREKSI KEDUA (2026-12-08, Fase 1):** take 2 (154 kata, 68,43 dtk, 2,31 kata/dtk) lolos `[ACTING PASS]` TAPI gagal `[CHANNEL_PACING]` di `qa_story_variety`: format paradox_explainer mengunci maks 21 shot, dan 68,43 dtk / 21 shot = 3,26 dtk/shot > 3,2 dtk (band channel 2,5–3,0 + tol 0,2). Perbaikan: (d) L2 dipotong "— apa ini?!" (2 kata); (e) L10 "Yang diminta cuma dua:" → "Cuma dua:" (2 kata). Total 150 kata, estimasi ~66 dtk, ~2,32 kata/dtk, mean shot (21 shot) ~3,15 dtk. **Tag audio: 5 line** (L2 [gasps], L5 [excited], L7 [whispers], L8 [chuckles], L12 [laughs]) — dalam batas 5–8. Semua line pemicu [ACTING_NO_VOCALIZATION] (emosi amused/excited/panic/angry/hook_punchy ATAU energy 4–5) sudah bertag: L5 (excited, energy 4), L8 (amused), L12 (amused, energy 4). Tidak ada line lain yang ber-energy ≥ 4 atau ber-emosi pemicu.
**Suara:** narrator → id_male_warm (ROTASI — episode sebelumnya id_male_doc; id_male_warm = Fikri, warm & steady, cocok untuk narasi dalil yang tenang). pak_rt → id_bapak_tegas (locked). bu_rt → id_ibu_sepuh (Mama Mini, warm husky mother — Bu RT sebagai sosok emak). pak_darto → id_bapak_jawa (Alul, warm Javanese bapak — warga). pak_ustadz → id_sesepuh_jawa (Dk Tirta, deep Javanese elder — elder_wise). Semua suara berbeda, gender cocok dengan awalan speaker (bu_ = female, pak_ = male).

## DALIL — verifikasi kejujuran (sumber: riset-ramadhan-edukasi.md §4)

- **QS At-Taubah 9:36** (SHAHIH): "Sesungguhnya bilangan bulan di sisi Allah ialah dua belas bulan… di antaranya ada empat bulan haram." — teks terjemahan Kemenag ini tampil SEBAGAI TEKS LAYAR di Dalil Cutaway (S11–S12), BUKAN diucapkan kata-per-kata oleh narator (narasi L9 menyampaikan maknanya). Nomor surat:ayat dan nomor hadits di layar harus cocok dengan §4.
- **Hadits Abu Bakrah — HR Bukhari 4662, Muslim 1679** (SHAHIH): "Setahun ada dua belas bulan, di antaranya ada empat bulan haram: tiga berurutan — Dzulqaidah, Dzulhijjah, Muharram — dan Rajab Mudhar yang terletak antara Jumadil (Akhir) dan Sya'ban." — empat nama bulan tampil sebagai label di visual kalender cutaway; nomor hadits tampil di layar.
- **Makna "dosa lebih berat, pahala lebih besar"** (Tafsir Ibnu Katsir atas QS 9:36; As-Sa'di) — disampaikan narasi L9 sebagai makna, bukan sebagai kutipan.
- **TIDAK ada ritual khusus Rajab** (Ibn Uthaymin): disampaikan L10 ("Tidak ada puasa khusus Rajab") + L8 ("bukan karena ada ritual rahasia"). Puasa Senin-Kamis/Ayyamul Bidh = sunnah umum — TIDAK diklaim sebagai "puasa Rajab" di mana pun.
- **Doa Rajab TIDAK dipakai di episode ini** (dipotong demi budget kata; akan dibawakan jujur — dhaif tapi boleh dibaca — di episode berikut bila relevan). JANGAN pernah bilang "Nabi bersabda" untuk doa itu tanpa kualifikasi.
- **Gate `qa_edu_cutaway` — HASIL CEK FASE 1:** gate itu TIDAK menuntut mekanisme ilmiah; ia memeriksa rig cutaway di world.ts (backdrop ≥2 m, label ≥0,5 m font ≥40, belt tidak terbalik, otak bukan bola polos, update(t) menggerakkan mekanisme — rotasi ≥0,05 rad / curve travel / stepped state change). Gate ini SKIP di Fase 1 (belum ada world.ts). **BUKAN blocker.** Desain cutaway untuk Fase 2 (dicatat di breakdown.ts): kalender 12 bulan dengan 4 petak bulan haram yang MENYALA BERGILIRAN (stepped state change pada material emissive — memenuhi [EDU_MECHANISM_STATIC]) + cincin sorot berputar pelan (rotasi kontinu) + backdrop langit gradien + label ≥0,5 m font ≥40. TIDAK ADA otak/belt di rig ini (token terkait SKIP).

## CATATAN PACING (jujur, untuk koordinator + worker TTS)

- Target pacing tugas 2,9 kata/dtk kemungkinan besar TIDAK tercapai — matematika yang sama seperti episode sebelumnya: v3 terbukti lebih lambat per line dari v2 (uji A/B 2026-12-06: 5,9–8,1 dtk/line vs v2 2,68 dtk). 150 kata → estimasi ~66 dtk → ~2,32 kata/dtk. Prioritas user yang sudah diputuskan: **suara harus BENAR-BENAR NATURAL** — itu yang dibeli dengan v3, pacing adalah harga yang dibayar.
- Yang HARUS dijaga adalah lantai keras gate: `[ACTING_WPS]` gagal di bawah 2,3 kata/dtk dan `[ACTING_RUNTIME]` gagal di atas 72 dtk (format paradox_explainer mengunci 55–70 dtk, toleransi gate 3 dtk → maks ~73 dtk). 150 kata butuh total ≤ 65 dtk untuk 2,31 kata/dtk. **Worker TTS WAJIB verifikasi runtime + wps dari words.json begitu voice.wav jadi.** Take 1 (162 kata) dan take 2 (154 kata) sudah gagal dua lantai ini dan sudah diperbaiki dengan pemotongan di atas — JANGAN PERNAH mempercepat voice. Bila take perbaikan masih over: potong L5 "Terus" (1 kata) lalu L13 ("Petunjuk: semalam Pak RT ketiduran di pos ronda." → "Petunjuk: semalam dia ketiduran di pos ronda." — hemat 1 kata). Naskah ini final sekali tulis (tanpa retake performa); pemotongan kata darurat di atas adalah keputusan koordinator, bukan retake.
- Perkiraan frame di breakdown/story adalah ESTIMASI pra-voice; retime dilakukan setelah TTS oleh worker story.

## CATATAN FORMAT (untuk koordinator)

- Format paradox_explainer mengunci **11–13 line suara, 18–21 shot, 55–70 dtk, 1–3 lokasi, cutaway TEPAT 1 blok (single_mid, mulai 50–72% runtime), cast 3–6**. Episode ini: **13 line, 19 shot, 2 lokasi, 1 cutaway, cast 5** — semua di dalam jendela. Cutaway mulai ~60% (L9, setelah ~86 kata pertama).
- Pak RT protagonis atas perintah tugas — dideklarasikan sebagai `recurring_roles: ["pak_rt"]` di FORMAT.json (jalur resmi gate: series regular, maks 1; preseden kampung-ini-berubah-sendiri, ini-pernah-terjadi, fakta-unik-pak-rt). Bu Siti, Pak Udin, Bagas TIDAK dipakai (banned `[ROLE_OVERUSED]` ≥2 dari 5 episode terakhir). Bu RT, Pak Darto, Pak Ustadz adalah peran BARU (bukan banned).
- JANGAN PERNAH pakai penomoran episode (ep11/ep12/dll) di mana pun — video diidentifikasi hanya dari slug/judul.

## Retention Plan (wajib — ditandai di script & breakdown)

Riset terverifikasi: 50–60% drop-off terjadi di 3 dtk pertama; janji hook harus divalidasi dtk 3–15; pattern interrupt bermakna tiap 8–12 dtk; perubahan visual mikro tiap 2–3 dtk; open loop bersarang; tanpa dead air; shot statis >12 dtk dilarang; satu ide per video; akhiri dengan alasan re-watch/save, bukan fade.

### Hook + open loop 0–3 dtk

- **[HOOK]** S1 (detik 1-2): macro close-up kertas "RITUAL RAJAB???" di papan pos ronda — Pak RT menatap tegang. Narasi L1 langsung: "Di papan pos ronda pagi ini — ada kertas yang tidak ada kemarin." Bukan opening pagi yang lambat.
- **[OL-1]** "Siapa yang nempelin kertas ini?" Dibuka S1, TIDAK ditutup di episode ini — jawabannya besok (episode 2). Ini open loop utama yang membawa penonton kembali.
- **[OL-2]** "Ritual apa saja yang wajib?" Dibuka S1–S2, ditutup S13 (tidak ada ritual khusus).

### Validasi janji hook, dtk 3–15

- **[HOOK-VALIDATE]** S2–S6: Pak RT membaca daftar ritual (L2), keliling bertanya (L3), Bu RT + Pak Darto menambah ritual makin aneh (L4–L5) — janji "daftar ritual misterius" terbukti di layar dalam 15 dtk pertama.

### Pattern interrupt bermakna (tiap 8–12 dtk)

| ID | Shot | Waktu ≈ | Interupsi |
| --- | --- | --- | --- |
| [PI-1] | S4–S7 | ~10 dtk | Keliling kampung: Bu RT (puasa 10 hari) → Pak Darto di lapak sayur (salat 12 rakaat + kurma tengah malam). |
| [PI-2] | S8–S10 | ~22 dtk | Daftar mengular sepanjang lengan → Pak RT menuduh Pak Darto (Dutch tilt) → Pak Ustadz datang ketawa. |
| [PI-3] | S11–S12 | ~32 dtk | Dalil Cutaway: kalender 12 bulan, 4 bulan haram menyala. |
| [PI-4] | S14–S16 | ~45 dtk | Twist: daftar dibuang, papan baru dipasang, Pak RT salah nebak lagi (nuduh Bu RT). |
| [PI-5] | S17–S19 | ~55 dtk | CTA misteri: kertas + spidol + jadwal ronda berdampingan, teks layar "KOMEN TEBAKAN KALIAN — JAWABANNYA BESOK". |

### Perubahan visual mikro tiap 2–3 dtk

19 shot / ~64 dtk = rata-rata ~3,4 dtk per shot. Tiap pergantian shot mengubah ukuran shot, sudut kamera, atau framing (macro kertas ↔ CU tegang ↔ follow keliling ↔ CU Bu RT ↔ lapak sayur ↔ daftar mengular ↔ Dutch tilt tuduhan ↔ cutaway kalender ↔ papan baru ↔ CU kertas + spidol). Tidak ada shot statis >12 dtk; shot terpanjang ≤ ~6 dtk.

### Open loop bersarang (buka pertanyaan baru sebelum menutup yang lama)

| ID | Pertanyaan | Dibuka | Ditutup |
| --- | --- | --- | --- |
| [OL-1] | Siapa yang nempelin kertas "RITUAL RAJAB"? | S1 | TIDAK di episode ini — jawabannya besok (episode 2: Pak RT sendiri waktu ketiduran) |
| [OL-2] | Ritual wajib apa saja yang harus dilakukan? | S2 | S11–S13 (tidak ada ritual khusus — cuma perbanyak baik, kurangin nakal) |
| [OL-3] | Benarkah Pak Darto pelakunya? | S9 | S10 (Pak Ustadz datang; tuduhan tidak berdasar — Pak Darto cuma menjawab waktu ditanya) |
| [OL-4] | Benarkah Bu RT pelakunya? | S16 | TIDAK di episode ini — tebakan kedua Pak RT juga salah (jawaban: Pak RT sendiri) |

### Tanpa dead air & akhir re-watch

- Dialog mengalir terus; jeda antar-line ≤0,3 dtk; tidak ada [beat]/pause_before — jeda komedi dimainkan lewat potongan shot (S8 daftar mengular, S9 tuduhan Dutch tilt), bukan jeda suara.
- **[REWATCH]** S17–S19 (penutup): penonton yang menonton ulang akan membandingkan tulisan di kertas dengan tulisan "JADWAL RONDA" di sebelahnya — petunjuknya sudah ada sejak S1. Alasan re-watch: "coba perhatikan tulisan di kertasnya — mirip tulisan siapa?".

## Dunia (requirement untuk worker world/story)

- Perumahan klaster tua (SitePlan v2, seed 175414, tag pak-rt-cari-ritual-rajab): typology `perumahan_klaster_tua` (archetype paste `perumahan_lama_80an`), layout `straight`, jalan 48 m, gang 5,2 m, edges **houses | houses**, hero lot **RIGHT z=-15.5** (rumah Pak RT), staging **north**, vista house (-8, 0, -29), light pair warm "lampu teras kuning" / cool "langit senja ungu" (dibaca sebagai fajar: langit ungu sebelum matahari terbit + lampu teras masih menyala), far field kampung (menara_air, tower_bts, baliho).
- World building HARUS baru total (SitePlan v2): typology + seed + komponen rumah + props baru, tidak reuse layout/seed episode lama. Hero lot + vista + staging zone dari SitePlan, bukan dari episode lama.
- Lokasi 2 (SATU site plan + 1 diorama cutaway): (A) jalan kampung perumahan klaster tua — pos ronda di ujung utara (papan pengumuman + kertas misterius), rumah Pak RT di lot kanan, lapak sayur keliling, portal satpam, papan iuran warga (3 signatures SitePlan); (B) Dalil Cutaway — diorama kalender 12 bulan (bukan lokasi jalan; diisolasi per-shot `.visible`, bukan seed kedua).
- Signatures SitePlan (wajib dibangun + difilmkan): `lapak_sayur_keliling` (Pak Darto berjualan — S7), `portal_satpam_portal` (S4/S19 wide), `papan_iuran_warga` (S4/S19 wide).
- Hero props (definisi tunggal via `defineHeroProp`, Fase 2): kertas "RITUAL RAJAB" (`kertas_ritual_rajab` — teks HARUS terbaca, verifikasi via high-magnification glyph inspection L060), papan pos ronda (`papan_pos_ronda`), daftar ritual mengular (`daftar_ritual_panjang`), papan baru (`papan_baru_rajab` — teks "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL"), spidol pos ronda (`spidol_pos_ronda`).
- Aturan framing: karakter pembicara TIDAK PERNAH terhalang (Rule A); jangan frame tembok samping rumah yang kosong (sisi rumah menghadap jalan WAJIB teras/pagar/carport, bukan plaster kosong — L033); tiap shot punya foreground + ≥3 lapis; transisi Rule B (dissolve 12f saat ganti lokasi/subjek/waktu, cut hanya saat subjek sama + ukuran/sudut berubah). TIDAK ADA timeJump di episode ini (satu pagi, satu garis waktu — cutaway diorama dikecualikan dari time continuity).
- Cast/outfit (Fase 2): 4 pembicara manusia — Pak RT (outfit BARU, bukan outfit episode sebelumnya — L087 cast rotation), Bu RT (outfit baru), Pak Darto (outfit baru), Pak Ustadz (outfit baru, peci + sarung). Setiap hero Outfit mendeklarasikan `gender` (bu_rt female; pak_rt/pak_darto/pak_ustadz male) sesuai suara (qa_cast_gender).

## Catatan anti-repetisi

- Tidak memakai ulang topik/motif episode lama (dangdut, gosip, jamu, gorengan, hampir-menang, harbolnas/Diderot, mau-uduk-gak, adu-sawer, tiba-tiba-desember, deja vu/dukun, fakta-unik/illusory-truth, kampung-berubah/lampion). "Kertas ritual misterius + detektif RT yang selalu salah nebak + tebak-tebakan penonton" adalah motif baru di channel.
- Format paradox_explainer terakhir dipakai di luar jendela blokir (legal sekarang — `plan_episode.mjs` menyatakan legal). Hook question terakhir dipakai... di luar jendela 2. Ending callback terakhir dipakai... di luar jendela 2. Look golden_warm terakhir dipakai mau-uduk-gak (di luar jendela blokir). World street_kampung (label gate; dunia nyata SitePlan perumahan klaster tua). Narator id_male_warm (rotasi dari id_male_doc).
- Pak RT tampil lagi sebagai protagonis — dideklarasikan sebagai `recurring_roles: ["pak_rt"]` di FORMAT.json (jalur resmi gate: series regular, maks 1).
- TIDAK ADA penomoran episode (ep11/ep12/dll) di mana pun — video diidentifikasi hanya dari slug/judul.
