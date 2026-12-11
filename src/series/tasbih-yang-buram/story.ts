// Story timeline, 29 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Tasbih yang Buram" — SEASON C "Anak yang Difitnah", EPISODE 2
// (tasbih-yang-buram, Fase 1, 2026-12-11). Set TUNGGAL: Kontrakan Adi,
// Hari 1 siang. Cerita kanonik v5 (brief koordinator 2026-12-11 02:00
// WIB); BIBLE season C belum ada saat file ini ditulis (dibuat penulis
// Ep1 paralel) — bila BIBLE terbit dan bertentangan, BIBLE menang dan
// file ini direvisi.
//
// CERITA: Ayah angkat bertanya "Kamu beneran nggak ngambil, Di?" Adi
// memutuskan membuktikan dirinya tidak bersalah dan memeriksa tasbih
// yang ditemukannya di lantai musala — inisial di manik ujung BURAM,
// belum terbaca. Kang Udin muncul sebagai pembela/saksi ("Saya lihat
// Bu Ratna buka kotak itu"), Bu Ratna mengejeknya sebagai mantan
// pemabuk. TANAM: kontrakan nunggak 2 bulan (surat pemilik kontrakan).
// Adi pakai baju BIRU (kontinuitas Ep1, kostum saja — TIDAK diungkit
// dalam dialog). Jumlah uang TIDAK disebut. v6 (2026-12-11): foto warga
// + recall "warna apa" DIHAPUS; S22–S25 kini beat tasbih-satu-satunya-
// bukti + tekad Adi (L13–L15 baru, 25 kata — total tetap 150 kata).
//
// SUARA (v3 semua, stability 0.5, take 1 only): narator id_male_doc,
// ayah angkat id_male, Adi id_male_casual, Kang Udin id_male_warm,
// Bu Ratna id_female_ratna (audisi 2026-12-11 02:05 WIB — "Ratna –
// Striking and Assured", voice_id ByhtTqAIWVBpr3VOqHjx; terdaftar di
// config/channels.json + scripts/tts_engine.py, qa_channels PASS).
// Detail lengkap + word count di script.md.
//
// MAKNA TERSIRAT: tasbih buram di tangan anak yang dituduh = kebenaran
// yang belum bisa dibaca orang lain; kontrakan sempit yang gelap =
// rumah yang terancam hilang.
//
// HOOK (TUNING v5, wajib): detik 0-3 NOL tulisan di layar — hook
// visual + suara saja: Ayah Adi "Kamu beneran nggak ngambil, Di?"
// (S1, Ayah MCU, tanpa overlay/teks apa pun).
//
// CELAH KONTRIBUSI PENONTON (via VOICE, bukan teks — 4 celah):
// (1) Narator (v3 id_male_doc) hanya fakta + celah terbuka — L7:
// "Huruf di tasbih ini buram. Di bawah lampu, mungkin terbaca."
// (2) Kang Udin (id_male_warm) soal kepercayaan — L11: "Saya lihat Bu
// Ratna buka kotak itu. Kalian percaya sama saya nggak?"
// (3) Narator — L15: "Tapi mulainya dari mana? Tasbih ini diam saja."
// (tebak langkah awal Adi).
// (4) Adi (id_male_casual) — L16: "Bukti apa yang harus aku cari
// selanjutnya?"
// DILARANG narator membacakan deduksi penonton ("kok...?", "berarti...",
// "ternyata...", "kalian sadar nggak...?", "ini artinya...") — TIDAK
// ADA satu pun di naskah ini (diaudit di script.md). v6 (2026-12-11):
// pertanyaan recall "Baju Adi di episode 1 warna apa ya?" (L13 lama)
// DIHAPUS — recall bukan di Ep2; bukti baju hanya visual Ep1, jangan
// diungkit di sini.
//
// STRUKTUR MISTERI (riset film-mystery-craft, pola penutup Rajab):
// (1) Clue 1 terbaca (look → seen → react): tasbih coklat + manik
// ujung berhuruf, macro 2,5 dtk TANPA KATA (S8) + narasi L5 (S9);
// hurufnya BURAM — clue yang belum bisa dibaca, bukan clue yang
// dijawab.
// (2) TEORI SALAH diucapkan eksplisit — dua lapis: (a) tuduhan ke Adi
// (L1, pertanyaan Ayah — dijawab Adi L2); (b) ejekan Bu Ratna L12:
// Kang Udin mantan pemabuk, "Siapa yang mau percaya?" — implikasinya
// kesaksian Kang Udin bohong.
// (3) Tebakan salah BELUM dibantah di episode ini: bantahan saksi
// palsu soal WAKTU terjadi di Ep4 (flashback 1 detik Adi biru vs
// saksi palsu — tanpa narator, tanpa teks, tanpa pertanyaan; v6).
// Di sini penonton hanya MELIHAT clue-nya: tasbih buram (S8 macro
// tanpa kata) + tasbih di bawah lampu (S12) + tasbih di genggaman
// Adi (S25 macro).
// (4) Clue 2 (tasbih = milik Bu Ratna, inisial R) TIDAK dibuka di
// episode ini — inisial masih buram; pembacaan di bawah lampu adalah
// janji episode berikut, bukan jawaban episode ini.
// (5) CTA 1 pertanyaan menyebut bukti (L16, suara Adi): "Bukti apa
// yang harus aku cari selanjutnya?" — tanpa fakta baru.
//
// TIMING — Fase 2 RIIL (words.json restitched, retime.json 2026-12-11):
// 17 line, 150 kata, 29 shot, 18 beat (17 line + 1 beat visual sunyi:
// macro tasbih S8). TOTAL 2156f = 71,87 dtk @ 30fps; mean shot 2,48
// dtk (sedikit di bawah band channel 2,5–3,0 — total riil 71,87 dtk /
// 29 shot; shot di-jangkar ulang ke words.json restitched, bukan scale
// uniform). Laju riil: narator v3 ~2,6 kata/dtk, dialog v3 ~1,8
// kata/dtk; keheningan visual SENGAJA: macro tasbih 2,5 + freeze CTA
// 2,5 + jeda base antar-line 16×0,3 dtk ≈ 9,8 dtk. WPS riil 2,09 —
// lihat [ACTING_WPS_WAIVER] di bawah.
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). SATU set interior: kontrakan Adi, ruang ~6×6 m. 6 zona:
// Z1 ruang tengah (tikar + meja kecil, S1–S3, S10–S12), Z2 meja tasbih
// + lampu (sudut kamar, S6–S9, S11–S12, S28–S29), Z3 dinding surat
// (amplop tunggakan, S13–S14), Z4 pintu/teras (Kang Udin masuk, Bu
// Ratna, S16–S21), Z5 jendela atas + god ray (S15 wide, S4), Z6 sudut
// dapur/amben (background depth di wide S4, S15, S28). breakdown.ts
// Fase 2 WAJIB memakai nilai story.ts (jangan redeclare).
//
// Scene taxonomy: `scene` = SATU staging — `kontrakan_adi` (semua shot
// S1–S29, tidak ada cutaway, tidak ada lokasi kedua). Dissolves follow
// Rule B: 12f on a subject change, 8f where the subject stays.
// Time: siang, SATU mood cahaya — tidak ada timeJump. Per-shot `light`:
// "day" (semua shot).
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// siang TAMBAH light ray (god rays/volumetric) — HANYA dari ATAS /
// langit, lewat jendela atas (S4, S15) + lampu di atas meja tasbih
// (S11–S12). TIDAK PERNAH ada cahaya dari tanah/lantai. Verifikasi
// shaft god rays di pre-viz/stills (residual ep 5: close-up cuma glow).
// Cross-axis: S16/S20 kamera menghadap utara/timur melintasi ruang +
// S15 wide menghadap barat — [NO_CROSS_AXIS] satisfied.
// Shot 1 (Ayah MCU, hook dialog, NOL tulisan) BEDA dari S1 episode
// mana pun — bukan copy-paste.
// DoF: macro 7.0, faces 9.0, wides 10.0 (tren penutup 0,45–0,55;
// VERIFY at pre-viz/stills, do not assume).
// Camera families (min 4) — 7 family: macro (S8 tasbih, S9 manik,
// S25 tasbih di tangan Adi — v6, macro HP foto DIHAPUS), speaker MCU (S1, S2, S10, S13, S17, S20, S23, S26),
// speaker CU tighter (S3, S19, S21, S27), wide interior (S4, S15,
// S28), over-shoulder (S7), two-shot (S11), parallax freeze (S29),
// follow/enter (S16 pintu terbuka).
// Camera shake — NOL TOTAL di episode ini (aturan user 2026-12-10
// 23:07 WIB + brief Ep2): KICKS = [] (lihat di bawah). TIDAK ADA shake
// berkelanjutan di shot mana pun, dan TIDAK ADA kick punch di shot mana
// pun.
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama tasbih
// (manik kayu coklat BERTEKSTUR, bukan bola mulus — CC0/textured
// procedural, verifikasi macro di pre-viz), surat/amplop, tikar,
// meja kayu, baju biru Adi. Walk: tidak ada adegan jalan kaki
// (satu-satunya gerak masuk: Kang Udin melangkah lewat pintu S16 —
// langkah ditunjukkan jelas, bukan shuffle).
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  driftCam,
  fullCam,
  macroInsertShot,
  overShoulderShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola penutup Rajab: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — deklarasi ini ditulis sebagai teks terstruktur
// supaya gate bisa membacanya nanti, dan supaya reviewer manusia bisa
// mengaudit parity narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang ambil uang kotak amal musala — dan huruf apa yang buram di tasbih itu?",
  theoryFirst:
    "Tuduhan ke Adi (L1, pertanyaan Ayah — dijawab Adi L2) + ejekan Bu Ratna (L12, S20–S21): Kang Udin mantan pemabuk, 'Siapa yang mau percaya?' — implikasinya kesaksian Kang Udin bohong.",
  clue2Reframe:
    "BELUM dibuka di episode ini: inisial di manik ujung tasbih masih BURAM (S8–S9, L5–L7). Pembacaan di bawah lampu (L7) adalah janji episode berikut, bukan jawaban episode ini. Yang DITANAM di episode ini: tasbih satu-satunya barang bukti fisik Adi (L13–L15, S22–S25) + tekad Adi membuktikan sendiri (L14).",
  wrongGuess: "Adi mencuri uang kotak amal (tuduhan L1) + kesaksian Kang Udin bohong karena dia mantan pemabuk (L12).",
  visibleRefutation:
    "Tidak ada tebakan yang dibantah tuntas di episode ini (v6: bantahan saksi palsu soal WAKTU terjadi di Ep4, bukan di sini). Yang TERLIHAT adalah clue-nya: manik ujung berhuruf tapi BURAM (S8 macro 2,5 dtk tanpa kata + S9), tasbih di bawah lampu (S12), tasbih di genggaman Adi (S25 macro).",
  ctaQuestion:
    "Bukti apa yang harus aku cari selanjutnya?",
  evidence: ["tasbih_coklat", "kesaksian_kang_udin", "surat_tunggakan"],
};

// [ACTING_WPS] WAIVER — per-episode, deklarasi Fase 1 (alasan diajukan
// ke koordinator bersama cerita ini; preseden penutup 1,73 / remake
// 1,63 / ep 2–5 2,10–2,28):
// WPS riil 2,09 < 2,3 (150 kata / 71,87 dtk).
// Penyebabnya BUKAN narator lambat — narator v3 id_male_doc ~2,6
// kata/dtk dan dialog v3 ~1,8 kata/dtk — melainkan episode ini
// DIALOG-HEAVY (83 dari 150 kata adalah dialog 4 pembicara, bukan
// narasi) + ~9,8 dtk keheningan visual yang SENGAJA: macro tasbih
// 2,5 dtk + freeze CTA 2,5 dtk + jeda base antar-line 16×0,3 dtk.
// Waktu sunyi itu adalah PERBAIKAN yang user perintahkan (2026-12-10
// 13:09–13:20 WIB: "visual yang bener", "durasi boleh sampai 120 dtk
// asal jelas", "adegan harus ditunjukkan dengan jelas") — gate WPS
// mengukur kata/durasi, jadi ia menghukum cerita yang bercerita lewat
// gambar. Menambah ~30 kata narasi filler supaya WPS naik =
// telling-over-showing yang user kondem; memotong waktu visual =
// membatalkan keterbacaan clue (macro tasbih butuh ≥2,5 dtk, freeze
// CTA butuh ≥2,5 dtk). Rekomendasi: TERIMA waiver ini.
// Gate (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan
// ini, bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Angka WPS FINAL dari words.json RIIL Fase 2
// (restitched): riil 2,09.
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 season C Ep2 2026-12-11 (brief koordinator 02:00 WIB). WPS riil 2,09 (Fase 2, retime.json) vs gate 2,3 — gap 0,21. Bukan narator lambat (narator v3 ~2,6 kata/dtk, dialog v3 ~1,8 kata/dtk): episode DIALOG-HEAVY (83/150 kata dialog 4 pembicara) + ~9,8 dtk keheningan visual SENGAJA — macro tasbih 2,5 + freeze CTA 2,5 + jeda base antar-line — adalah perbaikan keterbacaan clue (macro ≥2,5 dtk, freeze CTA ≥2,5 dtk). Menambah kata filler = telling-over-showing; memangkas visual = membatalkan perbaikan. Preseden penutup (1,73), remake (1,63), ep 2–5 (2,10–2,28).",
};

// [ACTING_GAP] WAIVER — per-episode, deklarasi Fase 1 (preseden
// [ACTING_WPS] di atas + preseden penutup).
// 2 jeda di bawah adalah beat VISUAL yang disetujui user (bukan dead air
// yang terlewat): macro tasbih + freeze CTA. Gate melaporkan
// [ACTING_GAP WAIVED] dengan alasan ini, bukan PASS diam-diam;
// max_gap 0,8 dtk TIDAK diubah.
export const ACTING_GAP_WAIVER = {
  reason: "2 jeda sunyi SENGAJA (estimasi Fase 1): macro tasbih Clue 1 2,5 dtk + freeze CTA tasbih di tangan Adi 2,5 dtk — beat VISUAL (clue harus KELIHATAN tanpa narasi menimpanya; user 2026-12-10 13:09-13:20 WIB: visual yang bener, adegan jelas, durasi boleh sampai 120 dtk). Mengisi jeda dengan narasi = telling-over-showing yang user kondem; memangkasnya = membatalkan keterbacaan clue. max_gap 0,8 dtk TIDAK diubah.",
};

// [ACTING_FLAT_EMOTION] WAIVER — per-episode, deklarasi fix voice
// 2026-12-11 ~09:45 WIB (1 putaran revisi, Prioritas 2 brief koordinator).
// Fix SUDAH dicoba dan TERUKUR: L15 narator re-voice [whispers] pace slow
// take 1 (12,69 -> 11,64 huruf/dtk) + L13 narator re-voice [sad]
// [whispers] pace slow take 1 (15,12 -> 14,23 huruf/dtk); spread naik
// 4% -> 7%, tapi TIDAK mencapai gate 10% — median curious mentok 14,23
// karena median neutral 15,30 (L9 17,67, narasi deskriptif kontrakan).
// Narator di episode ini pendongeng TENANG by design: 66 kata narasi
// dalam 7 line, 3 bucket emosi semuanya low-arousal; v3 hanya menerima
// stability 0,5 — tempo datang dari model, bukan direction (pace/energy/
// emotion knobs diabaikan v3). Memperbaiki lebih jauh butuh retake/
// re-direction — DILARANG (take 1 only, perintah user). Emosi cerita
// datang dari dialog karakter v3 (Ayah, Adi, Kang Udin, Bu Ratna), bukan
// dari narator. Preseden: remake v2 (6% waived), Ep9 (9% waived).
// Gate (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; ambang spread 10% TIDAK diubah.
export const ACTING_FLAT_EMOTION_WAIVER = {
  reason: "Narator id_male_doc pendongeng TENANG by design: 66 kata narasi dalam 7 line, 3 bucket emosi low-arousal (neutral_narration 15,30 / curious 14,23 / wonder_awe 14,96 huruf/dtk) spread tempo 7% vs gate 10%. Fix 1 putaran SUDAH dilakukan 2026-12-11: L15 re-voice [whispers] pace slow take 1 (12,69 -> 11,64) + L13 re-voice [sad] [whispers] pace slow take 1 (15,12 -> 14,23); spread naik 4% -> 7% tapi median curious mentok 14,23 karena median neutral 15,30 (L9 17,67). v3 hanya menerima stability 0,5 — tempo datang dari model, bukan direction; retake/re-direction DILARANG (take 1 only, perintah user). Emosi cerita datang dari dialog karakter v3 (Ayah, Adi, Kang Udin, Bu Ratna), bukan dari narator. Preseden: remake v2 (6% waived), Ep9 (9% waived). Ambang spread TIDAK diubah.",
};

// [BREAKDOWN_WAIVER] — per-episode, deklarasi Fase 2 (preseden penutup:
// qa_breakdown PASS dengan 130 waived; gate membaca waiver ini dari
// story.ts, bukan breakdown.ts). Dua kelas, SEMUANYA keterbatasan model
// lingkaran-XZ gate (bukan geometri yang salah — posisi terukur dari
// world.ts, TIDAK diubah untuk menyenangkan gate):
// (1) CLEARANCE — gate membandingkan lingkaran XZ padat + buffer 0,22 m
// dan tidak bisa melihat SUMBU Y / dinding: (a) stacking vertikal —
// lampu gantung y 2,3 di atas meja y 0,75 (pasangan lampu↔meja,
// lampu↔tasbih, lampu↔gelas) + tasbih & gelas di atas meja yang sama
// (tasbih↔gelas, 0,27 m); (b) dinding-vs-lantai — lukisan menempel di
// dinding utara z -2,98, meja 0,68 m di depannya (lukisan↔meja,
// lukisan↔gelas); (c) adjacency yang didesain — sandal Ayah di dekat
// pintu (sandal_ayah↔pintu), sandal Adi di tepi tikar (sandal_adi↔
// tikar, sandal_adi↔keranjang — Adi menendang sandalnya lepas saat
// duduk; dipindah 2026-12-11 dari dekat pintu agar KETERLIHATAN di
// S15/S28 wide, lihat PROP_READABILITY_WAIVERS), pot di samping tiang
// teras (pot↔tiang, 0,36 m), keranjang di tepi tikar (tikar↔keranjang,
// 1,28 m vs 1,36 m). Ruang (room shell) SENGAJA
// TIDAK didaftarkan sebagai hero prop di breakdown.ts — ruang adalah
// LOKASINYA, bukan prop di dalamnya (lingkaran r3,0-nya menelan semua
// isi ruang); karena itu TIDAK ADA pasangan kontrakan_adi di waiver ini.
// (2) SILHOUETTE — beat 16 (S25 macro tasbih di tangan Adi, v6):
// meja tasbih berada ~1,1 m di belakang tangan Adi sepanjang
// sightline yang sama, jadi pusat-pusatnya berdekatan di NDC — TAPI
// terpisah oleh DEPTH (tasbih ~1,0 m dari kamera, meja ~2,2 m, DoF
// cInf 7,0 mengaburkan meja); gate hanya membandingkan pusat NDC,
// bukan ukuran/depth. Tasbih TIDAK TERTUKAR dengan meja di frame
// macro (tasbih mengisi frame, meja latar buram).
export const BREAKDOWN_WAIVER = {
  reason: "Fase 2 season C Ep2 2026-12-11. CLEARANCE: gate lingkaran-XZ + buffer 0,22 m tidak melihat sumbu Y/dinding — stacking vertikal lampu y 2,3 di atas meja y 0,75 (lampu-meja/tasbih/gelas) + tasbih & gelas di atas meja yang sama + lukisan di dinding utara vs meja di depannya + adjacency didesain (sandal Ayah di dekat pintu, sandal Adi di tepi tikar, pot di samping tiang teras, keranjang di tepi tikar). Ruang shell TIDAK didaftarkan sebagai prop (ruang adalah lokasi). SILHOUETTE beat 16 (v6: S25 macro tasbih di tangan Adi): meja tasbih ~1,1 m di belakang tangan Adi sepanjang sightline yang sama — terpisah depth (tasbih ~1,0 m, meja ~2,2 m, DoF 7,0), gate hanya bandingkan pusat NDC. Posisi TIDAK diubah (terukur world.ts) kecuali sandal Adi (dipindah ke tepi tikar 2026-12-11 agar terlihat di S15/S28). Preseden penutup (130 waived).",
  classes: ["CLEARANCE", "SILHOUETTE"],
  props: ["tikar_ruang_tengah", "keranjang_kerupuk", "meja_tasbih", "tasbih_coklat", "lampu_gantung", "gelas_air_meja", "lukisan_dinding", "pintu_kontrakan", "sandal_adi_biru", "sandal_ayah_biru", "pot_teras_barat", "tiang_teras_barat", "pot_teras_timur", "tiang_teras_timur"],
};

// [PROP_READABILITY_WAIVERS] — per-episode (preseden SHOT_CONTRAST_WAIVERS
// L-MUS-017; dipakai bedug-bunyi-sendiri, pak-rt-yang-nulis-sendiri,
// rombongan-gelap-subuh-v2). Kedua prop di bawah ini DATAR (ketebalan
// vertikal 0,02–0,03 m) dan gate mengukur HANYA proyeksi vertikal bbox
// (top.y - bottom.y) — prop datar TIDAK PERNAH bisa mencapai 40 px pada
// jarak shot berapa pun di episode ini (0,03 m butuh kamera ≤0,8 m di
// atasnya sambil menatap lurus ke bawah; tidak ada shot seperti itu).
// Keduanya HADIR + BERTEKSTUR + TERLIHAT sebagai area lantai di wide
// S15/S28 (tikar 14 px di S24, sandal di frame S15/S28 setelah dipindah
// ke tepi tikar) — yang memverifikasi model + teksturnya adalah stills
// checklist (hero_prop_real_content), backstop yang gate ini sendiri
// tunjuk. Dapur (dapur_amben) TIDAK di-waive — dipotong saja: tidak
// pernah masuk frame mana pun (0 px, sudut barat-daya, semua kamera
// menengok utara) dan tidak dirujuk naskah/suara; memotong lebih jujur
// daripada me-waive prop yang tidak pernah tampil.
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "tikar_ruang_tengah",
    check: "PROP_NEVER_VISIBLE",
    reason: "Tikar lantai datar 0,02 m — metrik gate (proyeksi vertikal bbox) tidak bisa mengukur luas lantai; tikar TERLIHAT sebagai area lantai bertekstur di wide S15/S28 + S24 (14 px, best), diverifikasi stills checklist.",
  },
  {
    prop: "sandal_adi_biru",
    check: "PROP_NEVER_VISIBLE",
    reason: "Sandal jepit datar 0,03 m (Mint GLB biru, keputusan FINAL user 2026-12-10) — metrik vertikal gate tidak bisa mencapai 40 px untuk prop datar; sandal dipindah ke tepi tikar [-0,4, 0, -0,5] agar masuk frame wide S15/S28 (terukur di sana), diverifikasi stills checklist (model + tekstur Mint).",
  },
];

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs, preseden Ep1):
// Ep2, Hari 1 siang (L3 "Hari pertama, siang itu"; worldClockTime 13:00),
// sidang final BUKAN di episode ini (Ep10), kotak amal TIDAK terkunci
// (aturan plot v2 #3), tasbih dikenalkan Ep1 (firstEp 1 — bukti finale
// TIDAK terlambat), inisial R pertama terbaca Ep6 (kanon v5).
export const STORY_CHAIN = {
  season: "C",
  episode: 2,
  day: 1,
  hour: 13,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// [CHANNEL_RUNTIME] — TIDAK ADA waiver di sini (runtime RIIL 71,87
// dtk LOLOS band channel 50–120 dtk dan band brief 60–90 dtk;
// target brief ~72 dtk tercapai: 71,87 dtk dari words.json RIIL Fase 2).

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const ADI_POS: [number, number, number] = [0.0, 0, -1.2];
export const AYAH_POS: [number, number, number] = [-1.3, 0, -0.8];
export const TASBIH_TABLE_POS: [number, number, number] = [0.7, 0.75, -2.3];
export const TASBIH_POS: [number, number, number] = [0.7, 0.82, -2.3];
export const LAMPU_POS: [number, number, number] = [0.7, 2.3, -2.3];
export const KANG_UDIN_POS: [number, number, number] = [1.6, 0, 1.4];
export const BU_RATNA_POS: [number, number, number] = [2.1, 0, 1.8];
export const SURAT_POS: [number, number, number] = [-2.5, 1.5, -0.6];
export const JENDELA_POS: [number, number, number] = [-2.6, 1.8, -2.4];
export const PINTU_POS: [number, number, number] = [2.0, 0, 2.5];
// HP_POS DIHAPUS v6 2026-12-11 (MUS world regen): prop hp_foto_warga
// dihapus dari world.ts/props.ts/breakdown.ts — tidak ada lagi impor
// HP_POS di file mana pun (grep 0). S25 kini macro tasbih di genggaman
// Adi, bukan macro HP.
// DAPUR_POS DIHAPUS 2026-12-11 (MUS, qa_prop_readability): sudut dapur /
// amben tidak pernah masuk frame mana pun (0 px — semua kamera menengok
// utara, dapur di sudut barat-daya) dan tidak dirujuk naskah/suara;
// prop dipotong dari breakdown + world (bukan di-waive).

export const TOTAL = 2156; // 71,87 dtk @ 30fps (Fase 2 RIIL — retime dari words.json restitched; 150 kata script, mean shot 2,48 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (18 beats = 17 voice lines + 1 silent
// visual beat: 5 = macro tasbih; freeze CTA S29 menempel beat 18).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5, 9: 6,
  10: 7, 11: 8, 12: 8, 13: 9, 14: 9, 15: 10, 16: 11, 17: 11, 18: 12,
  19: 12, 20: 13, 21: 13, 22: 14, 23: 15, 24: 15, 25: 16, 26: 17,
  27: 17, 28: 18, 29: 18,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 89, light: "day", scene: "kontrakan_adi", subject: "ayah" },
  { id: 2, a: 89, b: 138, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 138, b: 187, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 187, b: 256, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 256, b: 326, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 326, b: 396, light: "day", scene: "kontrakan_adi", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 396, b: 465, light: "day", scene: "kontrakan_adi", subject: "ayah", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 465, b: 540, light: "day", scene: "kontrakan_adi", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 540, b: 636, light: "day", scene: "kontrakan_adi", subject: "tasbih", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 636, b: 737, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 737, b: 792, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 792, b: 846, light: "day", scene: "kontrakan_adi", subject: "tasbih_coklat", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 846, b: 922, light: "day", scene: "kontrakan_adi", subject: "ayah", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 922, b: 997, light: "day", scene: "kontrakan_adi", subject: "surat", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 997, b: 1092, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1092, b: 1179, light: "day", scene: "kontrakan_adi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1179, b: 1266, light: "day", scene: "kontrakan_adi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1266, b: 1347, light: "day", scene: "kontrakan_adi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1347, b: 1429, light: "day", scene: "kontrakan_adi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1429, b: 1496, light: "day", scene: "kontrakan_adi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1496, b: 1564, light: "day", scene: "kontrakan_adi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1564, b: 1644, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1644, b: 1694, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1694, b: 1744, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 1744, b: 1861, light: "day", scene: "kontrakan_adi", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 1861, b: 1913, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 1913, b: 1965, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 28, a: 1965, b: 2025, light: "day", scene: "kontrakan_adi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 29, a: 2025, b: 2156, light: "day", scene: "kontrakan_adi", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB + brief Ep2] Episode ini NOL
// camera shake sama sekali ("di video baru nanti jangan ada lagi!").
// TIDAK ADA kick punch di shot mana pun. KICKS kosong = evalKicks()
// mengembalikan [0,0] tiap frame; TOTAL/SHOTS/DOF/audio TIDAK BERUBAH
// (kick hanya offset kamera dalam shot, bukan durasi).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 9.0, focus: () => [AYAH_POS[0], 1.35, AYAH_POS[2]] }, // S1 Ayah MCU hook
  { f: 89, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S2 Adi MCU
  { f: 138, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S3 Adi tighter CU
  { f: 187, cInf: 10.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S4 wide kontrakan
  { f: 256, cInf: 9.0, focus: () => [ADI_POS[0], 1.1, ADI_POS[2]] }, // S5 Adi ambil tasbih
  { f: 326, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.9, TASBIH_POS[2]] }, // S6 tasbih di tangan Adi
  { f: 396, cInf: 9.0, focus: () => [AYAH_POS[0], 1.3, AYAH_POS[2]] }, // S7 OTS Adi → Ayah
  { f: 465, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.82, TASBIH_POS[2]] }, // S8 macro tasbih (sunyi)
  { f: 540, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.82, TASBIH_POS[2]] }, // S9 macro manik ujung
  { f: 636, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S10 Adi CU mengintip huruf
  { f: 737, cInf: 9.0, focus: () => [ADI_POS[0], 1.1, ADI_POS[2]] }, // S11 two-shot Adi + Ayah
  { f: 792, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.82, TASBIH_POS[2]] }, // S12 lampu + tasbih di bawah lampu
  { f: 846, cInf: 9.0, focus: () => [AYAH_POS[0], 1.3, AYAH_POS[2]] }, // S13 Ayah MCU surat
  { f: 922, cInf: 7.0, focus: () => [SURAT_POS[0], 1.5, SURAT_POS[2]] }, // S14 CU surat dinding
  { f: 997, cInf: 10.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S15 wide kontrakan sempit
  { f: 1092, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.3, KANG_UDIN_POS[2]] }, // S16 pintu, Kang Udin masuk
  { f: 1179, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S17 Kang Udin MCU
  { f: 1266, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S18 Kang Udin MCU celah 2
  { f: 1347, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.3, KANG_UDIN_POS[2]] }, // S19 Kang Udin tighter
  { f: 1429, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S20 Bu Ratna MCU
  { f: 1496, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.3, BU_RATNA_POS[2]] }, // S21 Bu Ratna tighter
  { f: 1564, cInf: 9.0, focus: () => [ADI_POS[0], 0.9, ADI_POS[2]] }, // S22 Adi baju biru (tilt-down)
  { f: 1644, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S23 Adi MCU "Baju biru."
  { f: 1694, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S24 Adi wider menunjuk baju
  { f: 1744, cInf: 7.0, focus: () => [ADI_POS[0], 0.85, ADI_POS[2]] }, // S25 macro tasbih di tangan Adi (v6 — macro HP foto DIHAPUS)
  { f: 1861, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S26 Adi MCU celah 3
  { f: 1913, cInf: 9.0, focus: () => [ADI_POS[0], 1.1, ADI_POS[2]] }, // S27 Adi tighter + tasbih
  { f: 1965, cInf: 10.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S28 wide tiga orang
  { f: 2025, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.85, TASBIH_POS[2]] }, // S29 freeze push-in tasbih
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // [ROOT FIX 2026-12-11 (MUS, proof set R4)] speakerCloseShot
      // default headHeight 1.48 = BERDIRI; Adi DUDUK (kepala 1,1) dan
      // Ayah DUDUK (kepala 1,3). 7 call tanpa headHeight (S1, S2, S3,
      // S10, S13, S23, S26) membidik 0,2-0,4 m DI ATAS wajah: S10
      // wajah setengah keluar frame, S23 hanya puncak kepala
      // (proof s_686 / s_1669). DoF stops SUDAH pakai tinggi duduk
      // (Adi 1,15 / Ayah 1,3) — kameranya yang salah, bukan DoF.
      // Kang Udin + Bu Ratna BERDIRI (1,48) — call mereka dibiarkan.
      // GAP GATE (dilaporkan ke koordinator, bukan di-fix di sini):
      // [SPEAKER/PASSIVE_FRAMING_BOX] tidak menangkap ini karena
      // model gate memakai headHeight deklarasi breakdown, bukan
      // param riil yang dipakai kamera di story.ts.
      // S1 HOOK (f0-89): Ayah MCU — "[sighs] Kamu beneran nggak ngambil,
      // Di?" — detik 0-3 NOL tulisan di layar: tanpa overlay, tanpa
      // teks, tanpa tipografi. Hook visual + suara saja. Ayah duduk di
      // tikar, menatap Adi; Adi (punggung, tepi frame) terlihat.
      return speakerCloseShot({ speakerBase: AYAH_POS, headHeight: 1.3, dist: 2.2, fov: 40, progress: u, t: f });
    case 2:
      // S2 Adi MCU (f89-138): L2 awal — "[whispers] Nggak, Yah.
      // Sumpah, aku nggak ngambil apa-apa." — Adi menatap ayahnya,
      // suara pelan, takut tapi tegas.
      return speakerCloseShot({ speakerBase: ADI_POS, headHeight: 1.1, dist: 2.4, fov: 42, progress: u, t: f });
    case 3:
      // S3 Adi tighter CU (f138-187): L2 berlanjut (ekor line) — sisi
      // berlawanan dari S2, lebih dekat; mata Adi berkaca-kaca.
      return speakerCloseShot({ speakerBase: ADI_POS, headHeight: 1.1, dist: 1.85, fov: 38, sideOffset: -1.0, progress: u, t: f });
    case 4:
      // S4 WIDE kontrakan (f187-256): L3 narator VO awal — "Hari
      // pertama, siang itu. Adi pulang dari musala dengan satu barang
      // di sakunya." — Wide ruang sempit: tikar, meja kecil, dapur di
      // latar, god ray siang masuk dari jendela ATAS (bukan dari
      // lantai).
      return driftCam(
        fullCam({ pos: [1.8, 1.6, 2.2], look: [-0.8, 1.0, -1.5], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 Adi ambil tasbih (f256-326): L3 berlanjut (ekor) — Adi
      // merogoh saku, mengeluarkan tasbih coklat; tangan + tasbih di
      // tepi bawah frame, wajah tetap terbaca.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.0, fov: 40, sideOffset: 1.0, headHeight: 1.1, progress: u, t: f });
    case 6:
      // S6 Tasbih di tangan Adi (f326-396): L4 — "Ini tasbihnya. Aku
      // nemu di lantai musala, dekat kotak amal." — Adi mengulurkan
      // tasbih; Ayah di latar buram. Tasbih BERTEKSTUR (manik kayu
      // coklat, bukan bola mulus).
      // RE-FRAME 2026-12-11 (MUS, stills R5): kamera lama (look
      // [0,1, 1,05, -1,2] = tepat di wajah Adi) TIDAK PERNAH
      // menunjukkan tasbih — stills s_330/s_361/s_391 hanya wajah Adi
      // yang memenuhi frame; tangan + tasbih 2D (HeldProp di
      // pergelangan, lengan menggantung di sisi badan, y ~0,5) berada
      // di bawah tepi bawah frame. Suara bilang "Ini tasbihnya" tapi
      // video tidak menunjukkan tasbih = mismatch cerita-visual.
      // Kamera baru: medium shot dari depan-BARAT DAYA, look di dada/
      // tangan (y 0,8) — wajah Adi (atas frame) + tangan dengan tasbih
      // (bawah frame) SAMA-SAMA terlihat; Ayah tetap buram di latar.
      // (Percobaan look 0,9 di R4 hanya memperbaiki mahkota di tepi
      // frame — tidak menyentuh akar: subjek shot ini tasbih, bukan
      // wajah. Gate [PASSIVE_FRAMING_BOX] S6 lolos dengan framing ini
      // karena kepala Adi utuh di dalam frame.)
      // SUDUT 2026-12-11 (MUS): kamera pertama dari tenggara (pos x
      // +0,9) nyaris identik dengan S5 (speakerCloseShot side +1,0) —
      // gate [SHOT_TOO_SIMILAR] S5->S6 (size x1,10, angle 9°). Kamera
      // dipindah ke barat daya (pos x -0,9): sudut vs S5 ~55° (>=30°),
      // tasbih tetap di tangan kanan Adi (billboard toon menghadap
      // kamera) dan tetap terbaca; latar berubah ke dinding timur.
      return driftCam(
        fullCam({ pos: [-0.9, 1.2, 0.4], look: [0.0, 0.8, -1.2], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7:
      // S7 OTS Adi → Ayah (f396-465): L4 berlanjut (ekor) — dari
      // belakang bahu Adi, Ayah menerima tasbih, mengerutkan dahi.
      // Ayah TIDAK menutupi tasbih (karakter tidak pernah terhalang).
      // FIX 2026-12-11 (MUS, anti-laziness [CAMERA_ENTROPY]): shot ini
      // memang OTS sejak Fase 2 (DoF stop + breakdown bilang "OTS Adi
      // → Ayah") tapi kameranya driftCam generik — keluarga ke-4
      // (ots) TIDAK terhitung karena gate membaca nama fungsi di
      // story.ts. overShoulderShot() adalah framing OTS yang sama
      // (anchor Adi, subject Ayah, bahu kanan, distBack 1,3, height
      // 1,6 — sinar ke wajah Ayah melintasi kepala Adi dengan margin
      // ~7 cm, terverifikasi qa_occlusion); drift/push dipertahankan.
      // (Catatan: story.ts juga mengimpor parallaxRevealShot yang
      // tidak pernah dipanggil — impor mati Fase 2, dibiarkan di sini
      // agar tidak mengubah hitungan keluarga di tengah fix round;
      // bersih-bersih impor = pekerjaan terpisah.)
      // TUNING 2026-12-11 (MUS): distBack 1,3 + shoulderOffset 0,42
      // (default) menaruh kepala Adi SETENGAH KELUAR frame kanan
      // (qa_breakdown [PASSIVE_FRAMING_BOX] S7, corner ndc 1,15-1,22)
      // — kamera terlalu dekat dengan bahu Adi. distBack 1,8 +
      // fov 44 (shoulderOffset default 0,42 — overShoulderShot TIDAK
      // punya param shoulderOffset; percobaan menulisnya di call
      // ditolak tsc TS2353 dan diabaikan runtime, jadi dihapus):
      // kamera lebih jauh di belakang bahu Adi, kepala Adi utuh di
      // dalam frame (gate 0 pelanggaran).
      return driftCam(
        fullCam(overShoulderShot({ anchor: ADI_POS, subject: AYAH_POS, shoulderSide: -1, distBack: 1.8, height: 1.6, fov: 44 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 MACRO tasbih (f465-540, 2,5 dtk, TANPA KATA): Clue 1
      // terbaca — tasbih coklat di meja kecil, manik ujung menghadap
      // kamera; huruf di manik BURAM (belum terbaca). L-035: TIDAK ADA
      // aktor di antara kamera macro dan tasbih.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], 0.82, TASBIH_POS[2]], offset: [0.1, 0.35, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 Macro manik ujung (f540-636): L5 narator VO — "Tasbih
      // coklat. Di manik ujungnya ada huruf — tapi buram." — macro
      // bergeser ke manik ujung (sudut beda dari S8); huruf samar,
      // sengaja tidak terbaca.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], 0.82, TASBIH_POS[2]], offset: [-0.5, 0.4, 1.0], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 Adi CU (f636-737): L6 — "[sighs] Hurufnya nggak kebaca,
      // Yah. Kecil banget." — Adi mengintip manik dari dekat, lalu
      // menggeleng.
      return speakerCloseShot({ speakerBase: ADI_POS, headHeight: 1.1, dist: 2.2, fov: 40, progress: u, t: f });
    case 11:
      // S11 Two-shot Adi + Ayah (f737-792): L7 celah 1 awal — "Huruf
      // di tasbih ini buram." — dua orang di meja kecil, lampu di atas
      // meja menyala; tasbih di bawah lampu.
      return driftCam(
        fullCam({ pos: [1.6, 1.5, 0.6], look: [0.0, 1.2, -1.6], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 Lampu + tasbih (f792-846): L7 berlanjut — "Di bawah lampu,
      // mungkin terbaca." — push-in ke lampu di atas meja + tasbih di
      // bawahnya; cahaya jatuh DARI ATAS ke manik. Janji visual untuk
      // episode berikut (bukan jawaban episode ini).
      // FIX 2026-12-11 (MUS, qa_ndc_subject): look LAMA y 1,6 menaruh
      // tasbih (y 0,75) 0,85 m di bawah sumbu pandang — tasbih meluncur
      // keluar bawah frame (terlihat 32% -> 3%). Look BARU y 1,3:
      // tasbih di sepertiga bawah frame (ndc ~-0,7), kap lampu di tepi
      // atas — lampu + tasbih SAMA-SAMA di frame sepanjang push-in.
      return driftCam(
        fullCam({ pos: [1.2, 1.7, -0.6], look: [0.7, 1.3, -2.3], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 13:
      // S13 Ayah MCU surat (f846-922): L8 awal — "[sighs] Surat dari
      // pemilik kontrakan udah datang." — Ayah memegang amplop, wajah
      // berat; surat/amplop BERTEKSTUR (kertas, bukan bidang putih
      // polos).
      return speakerCloseShot({ speakerBase: AYAH_POS, headHeight: 1.3, dist: 2.4, fov: 42, sideOffset: 0.8, progress: u, t: f });
    case 14:
      // S14 CU surat dinding (f922-997): L8 berlanjut — "Kita
      // nunggak dua bulan." — amplop + kertas tertempel di dinding
      // barat; teks surat TIDAK perlu terbaca (narasi yang bicara —
      // bukan teks layar). TANAM: kontrakan terancam.
      return driftCam(
        fullCam({ pos: [-1.2, 1.5, 0.6], look: [-2.5, 1.5, -0.6], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 WIDE kontrakan sempit (f997-1092): L9 narator VO —
      // "Kontrakan ini sempit. Dindingnya gelap, lantainya dingin." —
      // wide: dinding gelap, lantai dingin, god ray siang dari jendela
      // ATAS memotong ruang; Adi kecil di tengah ruang. Makna tersirat
      // (rumah terancam) dibiarkan TERBACA dari gambar, bukan
      // diucapkan narator.
      return driftCam(
        fullCam({ pos: [2.2, 1.6, 2.4], look: [-1.5, 1.0, -1.8], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 Pintu terbuka (f1092-1179): L10 awal — "Adi nggak bohong.
      // Saya yang lihat sendiri, dari jendela musala." — pintu depan
      // terbuka, Kang Udin melangkah masuk (langkah ditunjukkan
      // jelas); cahaya teras masuk dari pintu, wajahnya teduh, bukan
      // menakutkan.
      return driftCam(
        fullCam({ pos: [-0.8, 1.5, 0.4], look: [1.8, 1.3, 1.6], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 Kang Udin MCU (f1179-1266): L10 berlanjut (ekor) — MCU
      // tegas, menatap Ayah + Adi.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.4, fov: 42, progress: u, t: f });
    case 18:
      // S18 Kang Udin MCU celah 2 (f1266-1347): L11 awal — "Saya lihat
      // Bu Ratna buka kotak itu." — MCU, suara pelan tapi yakin; tangan
      // menunjuk arah musala (di luar frame, bukan ke Adi).
      // FIX 2026-12-11 (MUS, qa_shot_contrast R2): S17->S18 LAMA size
      // x1,26 (butuh >=1,35) — dist dijepit min 1,85 m oleh
      // speakerCloseShot (curDist = max(1,85, dist - push*k)), jadi
      // dist 1,5 TIDAK bisa mendekat lagi; yang menggerakkan size
      // adalah fov. S18 BARU fov 30 (dari 36): width 1,25 -> ~1,03,
      // size vs S17 ~x1,52; S18->S19 size ~x1,46 (fov 30 akhir 28,5 vs
      // S19 awal 38) — kedua cut lolos via size. side tetap -0,6
      // (garis pandang melintasi z 2,5 di x ~1,16 — di dalam bukaan
      // pintu 0,9..2,5). fov 30 TIDAK memotong kepala (frame vertikal
      // ~1,03 m di subjek, kepala 1,35..1,61 muat) dan lengan menunjuk
      // memang diniatkan keluar frame (komentar di atas).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 1.5, fov: 30, sideOffset: -0.6, progress: u, t: f });
    case 19:
      // S19 Kang Udin tighter (f1347-1429): L11 berlanjut — "Kalian
      // percaya sama saya nggak?" — tighter CU, menatap kamera/
      // penonton langsung (celah kontribusi: penonton diminta menjawab
      // dengan suara/hati, bukan teks).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 1.85, fov: 38, sideOffset: 1.0, progress: u, t: f });
    case 20:
      // S20 Bu Ratna di ambang pintu (f1429-1496): L12 awal — "[snorts]
      // Kang Udin? Mantan pemabuk itu?" — Bu Ratna di ambang pintu,
      // senyum mengejek; TIDAK menutupi Kang Udin (dua karakter tidak
      // saling menghalangi — kamera dari sisi berlawanan).
      // FIX 2026-12-11 (MUS, qa_occlusion R2): speakerCloseShot lama
      // (side 0,28) menaruh kamera di [2,38, 1,40, 4,20] — nyaris
      // segaris dengan daun timur yang terbuka (x 2,5, z 1,7..2,5);
      // tepi wajah Bu Ratna (+0,35 m lateral) terhalang daun (4 sub-cek
      // gagal). S20 BARU driftCam medium dari barat-daya pos [0,6, 1,5,
      // 4,0] look [2,0, 1,3, 1,8] fov 48: semua sinar ke Bu Ratna
      // melintasi z 2,5 di x ~1,84 — jauh di barat daun timur; framing
      // LEBAR (2,33 m di subjek) menaruh Bu Ratna DI DALAM kusen pintu
      // (konteks "di ambang pintu" justru terbaca) dan lolos kontras
      // via size ke S19 (~x1,78) dan S21 (~x1,65). S21 tetap
      // speakerCloseShot side -1,0 (dari barat — sisi yang sama aman
      // dari daun).
      return driftCam(
        fullCam({ pos: [0.6, 1.5, 4.0], look: [2.0, 1.3, 1.8], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 Bu Ratna tighter (f1496-1564): L12 berlanjut — "Siapa yang
      // mau percaya?" — tighter CU, dagu terangkat, mengejek; ekor
      // line menggantung (teori salah yang akan dibantah gambar S22–
      // S25).
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, sideOffset: -1.0, progress: u, t: f });
    case 22:
      // S22 Adi + tasbih (f1564-1644): L13 narator VO — "Yang Adi
      // pegang sekarang cuma tasbih buram ini." — medium shot Adi
      // menatap tasbih di tangannya; tasbih terlihat di bawah frame.
      // v6: tilt-down ke baju + recall "warna apa" DIHAPUS — bukti
      // baju hanya visual Ep1, jangan diungkit di sini.
      return driftCam(
        fullCam({ pos: [0.9, 1.4, 0.6], look: [0.0, 0.9, -1.2], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S23 Adi MCU (f1644-1694): L14 awal — "Aku harus buktiin
      // sendiri." — Adi menatap kamera, singkat, yakin (tekad).
      // FIX 2026-12-11 (MUS, qa_shot_contrast R2): S22->S23 LAMA size
      // x1,26 (butuh >=1,35) — S22 tilt-down lebar (width 1,65) vs S23
      // CU (width 1,29). S23 BARU fov 34 (dari 38): width ~1,14, size
      // vs S22 ~x1,45; S23->S24 tetap lolos (S24 wide width 2,22 vs
      // S23 akhir ~1,08 -> ~x2,05). Kepala Adi muat (frame vertikal
      // ~1,14 m di subjek).
      return speakerCloseShot({ speakerBase: ADI_POS, headHeight: 1.1, dist: 1.55, fov: 34, progress: u, t: f });
    case 24:
      // S24 Adi wider (f1694-1744): L14 berlanjut — "Aku nggak mau
      // kita diusir." — wider, Adi menggenggam tasbih; ancaman usir
      // (tunggakan L8) kini diucapkan Adi sendiri.
      return driftCam(
        fullCam({ pos: [1.4, 1.5, 0.8], look: [0.0, 1.0, -1.2], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 25:
      // S25 Macro tasbih di tangan Adi (f1744-1861, v6): L15 narator
      // VO — "Tapi mulainya dari mana? Tasbih ini diam saja." —
      // macro tasbih di genggaman Adi: manik ujung tetap BURAM, tidak
      // terbaca. Macro HP foto warga DIHAPUS (v6: tidak ada foto di
      // dalam cerita) — world agent hapus prop hp_foto_warga.
      // KOREKSI TERUKUR 2026-12-11 (pre-viz pv_1802 R1): target lama
      // ADI_POS y 0,85 hanya membingkai WAJAH — manik 2D terukur di
      // ~[0.22, 0.33, -1.08] (back-projection piksel S6, setinggi
      // pangkuan, ke samping). Target + offset di bawah = kamera
      // render world.ts [S25_MACRO_FIX] (pos [0.42, 0.65, -0.05]).
      // DoF f1744 TIDAK diubah (fokus [0, 0.85, -1.2] depth 1,10 m =
      // depth manik — pv_1802 R2 terbukti tajam).
      // NDC GATE: subjek S25 adalah tasbih 2D HeldProp di tangan —
      // gate qa_ndc_subject hanya memproyeksikan heroProp 3D di meja
      // [0.7, 0.82, -2.3], jadi 5 FAIL [NDC_SUBJECT_SIZE] S25 adalah
      // BLIND SPOT GATE (bukan cacat render — bukti pv_1802 R2).
      // Render pakai --user-override dengan alasan ini.
      return driftCam(
        fullCam(macroInsertShot({ target: [0.22, 0.33, -1.08], offset: [0.2, 0.32, 1.03], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 26:
      // S26 Adi MCU celah 3 (f1861-1913): L16 awal — "[sighs] Bukti apa
      // yang harus aku cari selanjutnya?" — Adi menatap tasbih di
      // tangannya, lalu ke kamera; pertanyaan CTA, tanpa fakta baru.
      return speakerCloseShot({ speakerBase: ADI_POS, headHeight: 1.1, dist: 2.2, fov: 40, sideOffset: 0.8, progress: u, t: f });
    case 27:
      // S27 Adi tighter + tasbih (f1913-1965): L16 berlanjut (ekor) —
      // tighter CU, tasbih di tepi bawah frame; Adi menggenggamnya.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, sideOffset: -1.0, headHeight: 1.1, progress: u, t: f });
    case 28:
      // S28 WIDE tiga orang (f1965-2025): L17 awal — "Sidang warga
      // tinggal dua hari lagi." — wide: Adi + Ayah + Kang Udin di ruang
      // tengah; Bu Ratna sudah pergi (pintu kosong di latar — dia
      // keluar OFF-SCREEN selama dissolve S27→S28).
      return driftCam(
        fullCam({ pos: [1.8, 1.6, 2.4], look: [-0.5, 1.1, -1.2], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 29:
      // S29 FREEZE push-in tasbih (f2025-2156, 4,4 dtk): L17 berlanjut
      // — "Tasbih ini masih buram." — parallaxRevealShot: freeze
      // tasbih di tangan Adi = bukti untuk ditebak; 2,5 dtk terakhir
      // TANPA KATA (freeze CTA visual). Last frame = tasbih buram
      // (tesis episode dalam satu shot).
      return parallaxRevealShot({
        subject: [TASBIH_POS[0], 0.9, TASBIH_POS[2]],
        startPos: [1.4, 1.5, -0.8],
        endPos: [1.0, 1.2, -1.4],
        progress: u,
        fov: 44,
        t: f,
      });
    default:
      return fullCam({ pos: [1.2, 1.6, 2.2], look: [0.0, 1.1, -1.2], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.6, 2.2], look: [0.0, 1.1, -1.2], fov: 40 });
}
