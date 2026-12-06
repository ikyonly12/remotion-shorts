# SCRIPT — mau-uduk-gak

- **Channel:** cerita.kampung (@cerita.kampung)
- **Format:** mockumentary_confessionals — tanpa narator dewa. Tiga warga bicara langsung ke kamera (confessional medium close-up, bangku warung / tepi jalan), diselingi reenactment B-roll telepon + kerumunan motor. Tiap pembicara punya versi sendiri atas kejadian yang sama.
- **Hook:** cold_dialogue — langsung masuk tengah percakapan telepon, tanpa narator.
- **Ending:** deadpan_button — beat terakhir (L16) adalah satu kalimat kering ke kamera + CTA, tanpa penjelasan. Callback (Pak RT mengeja "U-D-U-K!", L14–L15) adalah beat klimaks tepat SEBELUM button, bukan ending formal format ini.
- **Look:** golden_warm (pagi, matahari hangat vs bayangan sejuk gang).
- **Durasi target:** 55–74 dtk (estimasi pra-voice ~68 dtk; retime wajib setelah TTS) · **Pacing target:** ≥ 2,95 kata/dtk (channel 2,9–3,3) — LIHAT CATATAN PACING di bawah, ini risiko yang dicatat jujur, bukan janji.
- **Jumlah line suara:** 16 (format 10–16) · **Shot:** 22 (format 16–26) · **Lokasi:** 3 (jalan menikung + warung di tikungan, cutaway diorama "Lab Suara", teras rumah Pak RT) · **Cutaway:** interleaved, 3 blok.
- **Satu ide per video:** salah dengar — otak menebak kata yang paling familiar saat suara samar.

## Cerita (disetujui user)

Pak RT menelepon Bu Siti: "Mau uduk nggak?" Bu Siti yang sedang di atas motor mendengar "dijemput", menjawab "Enggak, kan bawa motor!" Pak RT mengulang, Bu Siti salah dengar kata baru tiap kali ("duduk", "wudhu"); Pak Udin ikut salah paham dan mengabarkan sekampung; lima menit kemudian sekampung datang bawa motor ke warung, semua mau "dijemput". Pak Udin menjelaskan mondegreen + phonemic restoration. Callback: besoknya Pak RT menelepon lagi sambil mengeja "U-D-U-K!"

## Ilmu (terverifikasi — JANGAN diganti)

- **Mondegreen** — Sylvia Wright, 1954. Otak menebak kata yang paling familiar saat suara samar/tidak jelas.
- **Phonemic restoration** — Warren, 1970, Science 167:392–393. Otak menambal suara (fonem) yang hilang/rusak dengan yang paling masuk akal.
- Narasi edukasi ada di line 12–13 (Pak Udin, confessional + cutaway diorama, tenang dan singkat). Nama efek + tahun + mekanisme disebut dalam dialog; sitasi Warren/Science tampil sebagai caption di cutaway S18.

## Naskah (16 line, 154 kata)

> Semua angka dieja penuh supaya hitungan kata = kata yang diucapkan. Tag audio `[...]` dan `[beat]` BUKAN kata yang diucapkan dan tidak dihitung. "U, D, U, K!" dihitung 4 kata (empat huruf yang dieja).

| # | Pembicara | Model | Teks |
| --- | --- | --- | --- |
| 1 | pak_rt | eleven_v3 | [excited] Mau uduk nggak? |
| 2 | bu_siti | eleven_v3 | Enggak, kan bawa motor! |
| 3 | pak_rt | eleven_v3 | Bukan dijemput, Bu! Uduk! Nasi uduk, yang hangat! |
| 4 | bu_siti | eleven_v3 | Duduk? Saya kan sudah duduk, di motor! |
| 5 | pak_rt | eleven_v3 | Bukan duduk! Uduk, yang dibungkus daun, pakai sambal! |
| 6 | bu_siti | eleven_v3 | Wudhu? Saya sudah wudhu dari tadi, Pak! |
| 7 | pak_udin | eleven_v3 | Loh, ada yang mau dijemput? Saya ikut, saya bawa motor! Helm saya mana? |
| 8 | pak_rt | eleven_v3 | Bukan dijemput! Saya cuma nawarin nasi uduk! |
| 9 | bu_siti | eleven_multilingual_v2 | Ya sudah, saya ke warung. Nanti saya duduk di sana, sekalian wudhu. |
| 10 | pak_udin | eleven_v3 | [excited] Lima menit kemudian, sekampung datang. Semua bawa motor, semua mau dijemput! |
| 11 | pak_rt | eleven_v3 | [sighs] Saya cuma mau beli nasi uduk. Sekarang saya harus antar jemput sekampung. |
| 12 | pak_udin | eleven_multilingual_v2 | Namanya mondegreen. Kuping dengar samar, otak menebak kata yang paling familiar. |
| 13 | pak_udin | eleven_multilingual_v2 | Sylvia Wright menamainya tahun sembilan belas lima empat. Itu phonemic restoration, otak menambal suara yang hilang. Warren membuktikannya tahun sembilan belas tujuh puluh. |
| 14 | pak_rt | eleven_v3 | [excited] Besoknya, saya telepon lagi. [beat 0.4] Sambil mengeja: U, D, U, K! |
| 15 | bu_siti | eleven_v3 | [laughs] Oh, uduk! Dari tadi kek! |
| 16 | pak_rt | eleven_multilingual_v2 | Coba telepon tetanggamu sekarang. Tanya: mau uduk nggak? Rekam jawabannya, kirim ke saya. |

**Hitungan kata:** 3+4+8+7+8+7+13+7+12+11+12+11+23+10+5+13 = **154 kata** (target tugas 150–165).
**Model:** eleven_v3 = 12 line (dialog karakter + hook + punchline + emosi), eleven_multilingual_v2 = 4 line (L9 deadpan, L12–L13 edukasi, L16 deadpan button). **Tag audio: 5 line** (L1 [excited], L10 [excited], L11 [sighs], L14 [excited], L15 [laughs]) — dalam batas 5–8. Semua line pemicu aturan [ACTING_NO_VOCALIZATION] (emosi amused/excited/panic/angry/hook_punchy ATAU energy 4–5) sudah bertag: L1, L10, L14, L15. Tidak ada line lain yang ber-energy ≥ 4 atau ber-emosi pemicu.
**Suara:** pak_rt → id_bapak_tegas, bu_siti → id_ibu_gosip (perempuan, cocok dengan outfit — gate qa_cast_gender), pak_udin → id_warga_heboh. Semua locked recurring cast. `voice_direction.py check` **PASS** (16 line, 10 emosi, 0 warn). `pronounce` di lines.json: mondegreen → "mondegrin", phonemic restoration → "fonemik restorésyen", Wright → "rait", Warren → "woren", U/D/K → "u/de/ka".

## CATATAN PACING (jujur, untuk koordinator + worker TTS)

- Target pacing tugas ≥ 2,95 kata/dtk **kemungkinan besar TIDAK tercapai** — ini matematika yang sama seperti harbolnas (L161): v3 terbukti lebih lambat per line dari v2 (uji A/B 2026-12-06: 5,9–8,1 dtk/line vs v2 2,68 dtk). Estimasi total ~68 dtk → ~2,26 kata/dtk bila dihitung dari durasi total. Prioritas user yang sudah diputuskan: **suara harus BENAR-BENAR NATURAL** — itu yang dibeli dengan v3, pacing adalah harga yang dibayar.
- Yang HARUS dijaga adalah lantai keras gate: `[ACTING_WPS]` gagal di bawah 2,3 kata/dtk dan `[ACTING_RUNTIME]` gagal di atas 72 dtk. 154 kata butuh total ≤ 66 dtk untuk 2,33 kata/dtk. **Worker TTS WAJIB verifikasi runtime + wps dari words.json begitu voice.wav jadi.** Bila total > 66 dtk: (1) trim jeda antar-line dulu (maks 0,3 dtk, kecuali pause_before yang dideklarasi L11 0,3 / L12 0,3 / L16 0,5); (2) bila masih over, potong kata dari L7 ("Helm saya mana?") lalu klausa Warren di L13 — JANGAN PERNAH mempercepat voice. Naskah ini final sekali tulis (tanpa retake); pemotongan kata darurat di atas adalah keputusan koordinator, bukan retake.
- Perkiraan frame di breakdown.md adalah ESTIMASI pra-voice; retime dilakukan setelah TTS oleh worker lain.

## Retention Plan (wajib — ditandai di script & breakdown)

Riset terverifikasi: 50–60% drop-off terjadi di 3 dtk pertama; janji hook harus divalidasi dtk 3–15; pattern interrupt bermakna tiap 8–12 dtk; perubahan visual mikro tiap 2–3 dtk; open loop bersarang; tanpa dead air; shot statis >12 dtk dilarang; satu ide per video; akhiri dengan alasan re-watch/save, bukan fade. Detail penuh di `retention-plan.md`.

### Hook + open loop 0–3 dtk

- **[HOOK]** S1: macro layar HP, chat "MAU UDUK NGGAK?" + suara Pak RT lewat telepon. Potong langsung ke S2: Bu Siti di atas motor, "Enggak, kan bawa motor!"
- **[OL-1]** "Dia dengar apa, sih?" Dibuka S1–S2, ditutup S4–S6 (tiga salah dengar beruntun).

### Validasi janji hook, dtk 3–15

- **[HOOK-VALIDATE]** S3–S6: Pak RT mengulang dua kali dan Bu Siti salah dengar DUA kata berbeda ("duduk", "wudhu"). Janji "salah dengar" terbukti di layar dalam 15 dtk pertama, bukan cuma klaim.

### Pattern interrupt bermakna (tiap 8–12 dtk)

| ID | Shot | Waktu ≈ | Interupsi |
| --- | --- | --- | --- |
| [PI-1] | S7–S8 | ~18 dtk | Orang ketiga masuk: Pak Udin ikut salah paham + cari helm (skala konflik naik). |
| [PI-2] | S11–S12 | ~32 dtk | Wide tikungan: sekampung datang bawa motor (visual massal pertama). |
| [PI-3] | S14 | ~41 dtk | Cutaway diorama "Lab Suara" — lompat dunia, kartu kata UDUK/DUDUK/WUDHU. |
| [PI-4] | S16 | ~47 dtk | Cutaway slice kedua: gelombang suara putus + keping fonem ditambal. |
| [PI-5] | S19–S20 | ~56 dtk | Lompat waktu "Besoknya": telepon + ejaan huruf (callback). |

### Perubahan visual mikro tiap 2–3 dtk

22 shot / ~68 dtk = rata-rata ~3,1 dtk per shot. Tiap pergantian shot mengubah ukuran shot, sudut kamera, atau framing (macro HP ↔ MCU motor ↔ confessional bangku ↔ wide tikungan ↔ cutaway diorama). Tidak ada shot statis >12 dtk; shot terpanjang ≤ ~4,5 dtk.

### Open loop bersarang (buka pertanyaan baru sebelum menutup yang lama)

| ID | Pertanyaan | Dibuka | Ditutup |
| --- | --- | --- | --- |
| [OL-1] | Dia dengar apa, sih? | S1–S2 | S4–S6 (duduk, wudhu) |
| [OL-2] | Sampai mana salah paham ini menular? | S7 | S11–S12 (sekampung datang) |
| [OL-3] | Kenapa kuping bisa salah begitu? | S13 | S14–S18 (mondegreen + phonemic restoration) |
| [OL-4] | Besok Pak RT telepon lagi — didengar apa? | S19 | S20–S21 (dieja U-D-U-K, Bu Siti sadar) |

### Tanpa dead air & akhir re-watch

- Dialog mengalir terus; jeda antar-line ≤0,3 dtk kecuali pause_before yang dideklarasi (L11 0,3 / L12 0,3 / L16 0,5); satu [beat 0.4] di L14 sebelum ejaan.
- **[REWATCH]** S22 (callback + CTA): "Coba telepon tetanggamu sekarang. Tanya: mau uduk nggak? Rekam jawabannya, kirim ke saya." — penonton disuruh mencoba sendiri + merekam = alasan re-watch/save/komentar, bukan fade.

## Blok edukasi (narasi + visual)

- **Narasi (line 12–13, Pak Udin):** tajam, singkat, dua kalimat fakta + satu kalimat mekanisme per line. Mondegreen dulu (nama + mekanisme), lalu sumber (Wright 1954) + mekanisme kedua (phonemic restoration) + bukti (Warren 1970).
- **Visual — diorama BARU "Lab Suara" (bukan rig lama; tanpa plinth jati + belt + bola otak + plakat kayu):** meja warung kayu di ruang gelap hangat; (S14) tiga kartu kata raksasa "UDUK / DUDUK / WUDHU" berdiri di atas meja, gelombang suara (cincin beranimasi) berjalan dari corong telepon tua ke kartu — kartu "DUDUK" menyala salah; (S16) slice gelombang: pita gelombang suara dengan satu celah kosong (fonem hilang), tangan tukang tambal (2D) meletakkan keping huruf "U" ke celah — mekanisme BERGERAK di layar, bukan plakat; (S18) slice grafik: dua bar stepped "YANG DIUCAPKAN: UDUK" vs "YANG DIDENGAR: DUDUK" + caption "Warren 1970 · Science 167:392–393". Backdrop: panel gradien biru-malam + satu lampu gantung hangat (pasangan cahaya hangat-vs-dingin); label ≥ 0,5 m, fontSize ≥ 40, maks 2 label besar ("MONDEGREEN", "OTAK MENAMBAL SUARA HILANG"); tidak ada label di band subtitle (25% bawah) atau tepi frame. Detail penuh di breakdown.md S14/S16/S18 — world worker membangun rig dari breakdown itu.

## Dunia (requirement untuk worker world/story)

- Jalan menikung kampung pagi (golden_warm), warung nasi uduk di tikungan — **tikungan HARUS difilmkan** (S11–S12 wide dari dalam kaki tikungan + cross-axis S12), sesuai janji riset ("bend akhirnya difilmkan").
- World building HARUS baru total (SitePlan v2): typology + seed + komponen rumah + props baru, tidak reuse layout/seed episode lama. Hero lot + vista + staging zone dari SitePlan, bukan dari episode lama.
- Lokasi 3: (A) jalan menikung + warung, (B) cutaway diorama Lab Suara (dunia lain, terisolasi, visible switch), (C) teras rumah Pak RT pagi berikutnya (callback, timeJump "Besoknya" diucapkan di L14).
- Caption faktual di layar (bukan dialog): S1 chat HP "MAU UDUK NGGAK?"; S11 spanduk warung "WARUNG NASI UDUK — BUKA 05.30"; S18 "Warren 1970 · Science 167:392–393".
- Aturan framing: karakter pembicara TIDAK PERNAH terhalang (Rule A); jangan frame tembok samping rumah yang kosong; tiap shot punya foreground + ≥3 lapis; transisi Rule B (dissolve 12f saat ganti lokasi/subjek, cut hanya saat subjek sama + ukuran/sudut berubah).

## Catatan anti-repetisi

- Tidak memakai ulang topik/motif episode lama (dangdut, gosip, jamu, gorengan, hampir-menang, harbolnas/Diderot, dll). "Salah dengar telepon" adalah motif baru di channel.
- Pak RT tampil lagi sebagai protagonis atas cerita yang disetujui user — dideklarasikan sebagai `recurring_roles: ["pak_rt"]` di FORMAT.json (jalur resmi gate: series regular, maks 1; pak_rt sudah ≥2 dari 5 episode terakhir).
- Peran lain: bu_siti (id_ibu_gosip — terakhir di gorengan, di luar jendela 5 terakhir untuk ROLE_OVERUSED), pak_udin (id_warga_heboh — terakhir di jamu/gosip, di luar jendela). Tidak ada bagas / bu_ratna / bang_jali.
- Format mockumentary_confessionals SAMA dengan harbolnas (format_window = 2, jadi legal), tapi dibedakan di: look golden_warm (harbolnas teal_orange_cinema), world street_kampung (harbolnas market), ending deadpan_button (harbolnas juga deadpan_button — tapi ending_window = 2 dan 2 ending terakhir adalah open_question + twist_reversal, jadi legal; bedakan lewat isi button: CTA partisipatif "rekam jawabannya" vs harbolnas "cek lemari"), cast bu_siti+pak_udin (harbolnas bu_ratna+bang_jali), 16 line (harbolnas 14), 22 shot (harbolnas 24), 3 blok cutaway interleaved (harbolnas 2). Callback "U-D-U-K!" (L14–L15) adalah beat klimaks sebelum button, bukan ending formal.
- Template similarity baru bisa diukur setelah story.ts ada — worker story WAJIB menjaga skor < 0,60 vs harbolnas (beda jumlah shot/line, posisi cutaway, dan pemakaian kamera).

## Catatan pipeline suara (untuk koordinator)

- Tahap 1 pipeline v3 (worker paralel) mendarat di working tree saat naskah ini ditulis — belum ter-commit: `config/voice_direction.json` + `scripts/voice_direction.py` + `config/gate_baselines.json` (uncommitted, 2026-12-06 07:07–07:08 UTC). Naskah ini ditulis MENGIKUTI aturan Tahap 1 yang baru: field per-line `model` + audio tag + `[VOICE_TAG_MODEL]` + batas 5–8 line bertag + `[ACTING_NO_VOCALIZATION]` (semua line pemicu sudah bertag — lihat atas). Worker TTS harus memastikan Tahap 1 sudah ter-commit sebelum generate (terutama filter tag dari alignment di `tts_engine.py` — cek apakah sudah ada; bila belum, subtitle/lip-sync akan menampilkan "[laughs]").
- JANGAN PERNAH pakai penomoran episode (ep11/ep12/dll) di mana pun — video diidentifikasi hanya dari slug/judul.
