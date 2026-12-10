// Story timeline, 28 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Saksi yang Dibungkam" — EPISODE 4 season C "Anak yang Difitnah"
// (saksi-yang-dibungkam, Fase 1, 2026-12-11). Hari 2 pagi: Adi mengetuk
// pintu rumah anak kecil saksi; ibunya menarik anak itu masuk dan
// melarang ikut campur; Bu Ratna menyuap anak lain untuk bersaksi
// palsu ("bajunya merah") — dibantah foto HP warga (baju Adi BIRU);
// kerupuk Adi dibuang ke selokan di depan matanya.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Bu Ratna bendahara pengajian, sebenarnya yang ambil untuk tutup utang
// arisan Rp500.000 — JUMLAH TIDAK DISEBUT di Ep1–Ep9, hanya Bu Ratna
// yang tahu, dia kepleset sebut di Ep10. Saksi anak kecil lihat Bu Ratna
// dari jendela musala (dia main petak umpet di balik jendela musala;
// ibunya melarang ikut campur). Saksi palsu bilang baju merah, padahal
// Adi pakai BIRU di Ep1 + foto warga. Bukti final: tasbih berinisial R
// milik Bu Ratna + saksi anak kecil. Deadline: sidang warga Hari 3 jam
// 19:00. Hanya 1 sidang final (Ep10); Ep8 rapat darurat, BUKAN sidang.
// Ayah angkat Adi terancam diusir kontrakan (nunggak 2 bulan, ditanam
// Ep2 — TIDAK disebut di episode ini). Kang Udin TIDAK muncul di
// episode ini (brief v5 menang atas outline BIBLE §5 — lihat
// script.md § Pertentangan).
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — Adi mengetuk pintu, "Kamu lihat kan kemarin sore?"
// (L1, S1). [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/overlay apa
// pun pada f0–90 (Subtitles.tsx: jangan render kata yang jatuh di
// f0–90); pelanggaran = FAIL gate teks.
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Narator (v3 id_male_doc), PENGECUALIAN RECALL eksplisit yang
// dianjurkan — L12: "Baju Adi di episode 1 warna apa ya?" (menyuruh
// penonton cek lagi Ep1 — bagus, bukan dilarang). (2) Adi
// (id_male_casual), kalimat karakter — L14: "Foto ini buktinya apa
// menurut kalian?" (3) Ibu saksi (id_female_ratna, direction ibu) —
// L2: "Jangan ikut campur, Nak, nanti dimusuhi." DILARANG narator
// membacakan deduksi penonton ("kok...?", "berarti...", "ternyata...",
// "kalian sadar nggak...?", "ini artinya...") — narator di episode ini
// HANYA fakta + celah terbuka; tidak ada satu pun kalimat deduksi.
//
// MAKNA TERSIRAT (bukan dialog): pintu yang ditutup di depan Adi =
// sistem yang menutup telinga sebelum mendengar; foto di HP warga =
// kebenaran kecil yang tersimpan di saku orang biasa. Keduanya
// disampaikan LEWAT GAMBAR (S8 pintu tertutup pelan, S20 macro foto
// HP), bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): pintu tertutup di depan
// Adi (S8–S9, L6) + anak saksi mengintip dari jendela (S10, L7 —
// dia main petak umpet di balik jendela musala kemarin, dia lihat
// semuanya); (2) TEORI PERTAMA / klaim palsu diucapkan eksplisit
// (L8 Bu Ratna menyuap anak lain: "bilang saja bajunya merah");
// (3) tebakan salah DIBANTAH gambar DI SHOT YANG SAMA: foto HP warga
// di S20 menunjukkan Adi berbaju BIRU — klaim "merah" (L8/L11)
// runtuh di depan mata, tanpa narator yang menjelaskan; (4) CTA = 1
// pertanyaan Adi (L18) yang menunjuk bukti yang sudah ada (foto HP),
// tanpa fakta baru.
//
// TIMING — RETIME FASE 2 (integrasi 2026-12-11, voice/retime.json):
// words.json DRAF diganti RIIL (faster-whisper word timestamps atas
// voice.wav take-1, 152 kata cocok 1:1 dgn lines.json), lalu voice
// di-RESTITCH (pola retime.json penutup): tiap line dijangkar ke start
// Fase 1-nya, timing intra-line dipertahankan, sisa jendela jadi jeda
// visual di dalam shot. TOTAL tetap 2160f = 72,00 dtk @ 30fps; SHOTS +
// DOF + BLUEPRINT matrix TIDAK BERUBAH. Voice riil 58,23 dtk, kata
// terakhir berakhir f2084 (69,48 dtk), freeze S28 76f (2,53 dtk).
// Mean shot 2,57 dtk (band channel 2,5–3,0). WPS riil 2,19 (span
// restitched) / 2,61 (voice-only) — lihat [ACTING_WPS] di bawah.
//
// GEOMETRY — KOREKSI TERUKUR Fase 2 (replay seed 717830, integrasi
// 2026-12-11): SitePlan roll Fase 2 (typology gang_padat_kota, seed
// 717830) membuktikan rumah saksi = rumah generated b3 (x -8,35..-3,78,
// z -14,69..-9,65, muka timur x=-3,94); posisi story mentah berada DI
// DALAM dinding b3. PINTU/RUMAH_SAKSI_POS, JENDELA_SAKSI_POS, IBU_POS,
// ANAK_SAKSI_POS + look S2/S8/S10 + sideOffset S5/S7 di atas SUDAH
// nilai terukur (world.ts memakai nilai yang sama). Dunia BARU total
// (aturan user 2026-12-05: tiap episode dunia baru): SET BARU — gang
// sempit depan rumah saksi, pagi; rumah saksi di lot BARAT (muka timur
// x -3,94, pintu menghadap timur ke gang), selokan di tepi TIMUR gang
// (x +2,8), ujung gang selatan terbuka (z -3,5).
//
// Scene taxonomy: `scene` = stagings — `gang_saksi` (SATU site:
// gang + rumah saksi + selokan pagi, S1–S28). TIDAK ADA cutaway di
// episode ini (tanpa dalil — beat agama mendarat di resolusi musim;
// episode ini murni misteri + bantahan visual). Dissolves follow
// Rule B: 12f on a scene/subject change, 8f where the subject stays.
// No `cut` in Fase 1 (Fase 2 may convert where legal: same subject +
// size/angle change + camera movement).
// Time: pagi, SATU mood golden pagi — DITANDAI cahaya, bukan timeJump.
// Per-shot `light`: "golden" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// pagi TAMBAH light ray (god rays/volumetric) dari ATAS lewat sela
// atap gang — god rays WAJIB dari atas/langit, TIDAK PERNAH dari
// tanah (gate qa_light_above_only). God rays WAJIB terlihat JUGA di
// close-up (residual ep 5: S15 close-up cuma glow) — verifikasi di
// pre-viz/stills.
// Cross-axis: S10/S11 kamera menghadap barat ke jendela/pintu +
// S28 freeze difilm DARI UTARA menghadap SELATAN ke Adi (kamera
// z -11,0, subjek z -8,5) — [NO_CROSS_AXIS] satisfied (koreksi terukur
// Fase 2: 140 sample lain menghadap utara; S28 satu-satunya selatan).
// Shot 1 (wide gang + Adi mengetuk pintu) BEDA dari S1 episode mana
// pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5/penutup/Ep1 (tren 0,63→0,69→
// 0,82→0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 4 family TERDETEKSI gate
// (v3.3 anti-laziness): macro (S13 uang jajan, S20 foto HP, S25 kerupuk
// di selokan), speaker MCU/CU (S4–S7, S9, S11, S14–S15, S17–S19, S21,
// S23, S26–S27 — speakerCloseShot + twoShotDialogue S12), over-shoulder
// (S2 pintu retak OTS Adi — overShoulderShot), foreground_frame /
// parallax reveal / freeze (S28 CTA — parallaxRevealShot). Wides S1/S3/
// S16/S22/S24 driftCam (bukan family gate, tapi variasi framing nyata).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL.
// dutch reaction TIDAK dipakai (tidak ada gasp dutch; pembungkaman
// dibaca lewat pintu yang tertutup pelan, bukan tilt).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama pintu
// rumah saksi (kayu bertekstur), gorden jendela, uang jajan, layar HP
// + foto di dalamnya (bukan bidang putih flat), kerupuk di selokan
// (tekstur renyah + air selokan bertekstur), keranjang anyaman Adi.
// Walk: Adi berjalan pendek dari pintu ke tengah gang (S14→S15,
// OFF-SCREEN selama dissolve) — tidak ada stride/gait panjang yang
// perlu di-cap.
// SUARA: Narator id_male_doc (v3), Adi id_male_casual (v3), Bu Ratna
// id_female_ratna (v3, voice_id ByhtTqAIWVBpr3VOqHjx, "Ratna –
// Striking and Assured", female middle-aged, eleven_v3, stability
// 0.5), Ibu saksi id_female_ratna (v3 — SATU-SATUNYA suara cewek di
// pool cerita.kampung, dipakai juga untuk Bu Ratna; dibedakan lewat
// direction: ibu = pelan/protektif/[whispers], energy rendah).
// Anak saksi + anak lain TIDAK bicara (tidak ada suara anak di pool).
// Tags audio 7 line, SEMUA dari config/audio_tags.allowed: L1
// [nervous], L2 [whispers], L8 [mischievously], L10 [shouts], L11
// [sarcastic], L16 [angry], L18 [sad]. TIDAK ADA tag di luar daftar
// allowed (catatan: Ep1 memakai [trembling]/[calm]/[scoffs]/[softly]
// yang TIDAK ada di allowed — deviasi Ep1, BUKAN preseden untuk
// episode ini).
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
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola Ep1/penutup Rajab: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — sebagian sudah jadi gate scripts/qa_mystery.mjs;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang mau bersaksi untuk Adi?",
  theoryFirst:
    "Bajunya merah — anak yang disuap Bu Ratna (L8, S12–S13: 'Nak, bilang saja bajunya merah. Nanti ibu kasih jajan.').",
  clue1:
    "Pintu rumah saksi tertutup pelan di depan Adi (S8–S9 + L6) + anak saksi mengintip dari jendela (S10 + L7: kemarin main petak umpet di balik jendela musala, dia lihat semuanya).",
  clue2Reframe:
    "Foto HP warga (S20 macro + L13): foto kemarin sore menunjukkan Adi berbaju BIRU di musala — klaim 'merah' dibaca ulang sebagai kesaksian yang dibeli, bukan yang dilihat.",
  wrongGuess: "Bajunya merah — Adi yang dekat kotak (L8, S12–S13).",
  visibleRefutation:
    "Di shot yang SAMA dengan klaim yang masih menggantung (S20, 3,5 dtk macro): layar HP menampilkan foto Adi berbaju BIRU di musala kemarin sore — penonton yang nonton Ep1 mengenali baju yang sama (Ep1 S10–S11); L12 narator sudah menyuruh penonton cek dulu ('Baju Adi di episode 1 warna apa ya?').",
  ctaQuestion:
    "Kalau foto ini hilang, siapa yang percaya aku? (L18 Adi, S26–S27 — 1 pertanyaan, menunjuk bukti yang sudah ada: foto HP.)",
  evidence: ["pintu_tertutup", "anak_di_jendela", "foto_hp_biru", "kerupuk_dibuang"],
};

// [ACTING_WPS] WAIVER — per-episode (alasan diajukan ke koordinator;
// preseden ep 2–5 + remake + penutup + Ep1: waiver 2,10 / 2,28 / 2,26 /
// 2,13 / 1,63 / 1,73 / 1,99). WPS RIIL 2,19 < 2,3 (152 kata / span
// restitched 69,41 dtk; voice-only 2,61). Penyebabnya BUKAN narator
// lambat — narator id_male_doc ~2,6 kata/dtk dan dialog v3 ~1,9
// kata/dtk (sama seperti Ep1) — melainkan dialog emosional yang lambat
// (ketukan gugup Adi, bisikan ibu yang menahan anak, pembelaan Adi yang
// diteriakkan, pertanyaan sedih penutup) + jeda visual SENGAJA hasil
// restitch (voice riil 58,23 dtk vs TOTAL 72,00 dtk — selisih dijembatani
// jeda visual di dalam shot, bukan filler) + 2,3 dtk freeze akhir SENGAJA
// (ruang tebak penonton, tuning v5). Menambah kata narasi filler supaya
// WPS naik = telling-over-showing yang user kondem; memotong freeze akhir
// = membatalkan ruang tebak penonton (tuning v5). Rekomendasi: TERIMA
// waiver ini. Gate (scripts/qa_voice_acting.py) melaporkan WAIVED
// dengan alasan ini, bukan PASS diam-diam; wps_min 2,3 di
// config/voice_direction.json TIDAK diubah. Angka WPS FINAL diukur
// dari words.json RIIL restitched (voice/retime.json).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 2 Ep4 season C 2026-12-11. WPS riil 2,19 vs gate 2,3 — gap 0,11 (152 kata / span restitched 69,41 dtk; voice-only 2,61). Bukan narator lambat (id_male_doc ~2,6 kata/dtk, dialog v3 ~1,9 kata/dtk, sama seperti Ep1): dialog emosional lambat (ketukan gugup Adi, bisikan ibu, pembelaan Adi, pertanyaan sedih penutup) + jeda visual SENGAJA hasil restitch (voice riil 58,23 dtk vs TOTAL 72,00 dtk) + 2,3 dtk freeze akhir SENGAJA (ruang tebak penonton, tuning v5). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13), remake (1,63), penutup (1,73), Ep1 (1,99).",
};

// [ACTING_GAP] WAIVER — per-episode (preseden penutup). Jeda sunyi
// SENGAJA hasil restitch voice RIIL (voice/retime.json — tiap line
// dijangkar ke start Fase 1-nya; sisa jendela = jeda visual di dalam
// shot, gambar memegang beat): L1->L2 33f Adi menunggu di pintu;
// L4->L5 68f (2,27 dtk, terpanjang) Adi memohon, ibu masuk frame;
// L5->L6 60f pintu menutup pelan (S8); L8->L9 41f macro uang menahan;
// L14->L15 40f HP di tangan Adi menahan; L16->L17 39f keranjang
// direbut; + freeze akhir S28 76f (2,53 dtk, Adi di gang, HP di
// genggaman, keranjang kosong di kaki) — beat VISUAL supaya pertanyaan
// L18 menggantung dan penonton sempat menilai foto bukti (tuning v5;
// user 2026-12-10 13:09-13:20 WIB: visual yang bener, adegan jelas,
// durasi boleh sampai 120 dtk). Mengisi jeda dengan narasi =
// telling-over-showing yang user kondem. Gate melaporkan
// [ACTING_GAP WAIVED] dengan alasan ini, bukan PASS diam-diam;
// max_gap 0,8 dtk TIDAK diubah.
export const ACTING_GAP_WAIVER = {
  reason: "Jeda sunyi SENGAJA hasil restitch voice RIIL (voice/retime.json): L1->L2 33f Adi menunggu di pintu; L4->L5 68f (2,27 dtk) Adi memohon, ibu masuk frame; L5->L6 60f pintu menutup pelan (S8); L8->L9 41f macro uang menahan; L14->L15 40f HP di tangan Adi menahan; L16->L17 39f keranjang direbut; + freeze akhir S28 76f (2,53 dtk, Adi di gang, HP di genggaman, keranjang kosong di kaki) — beat VISUAL supaya pertanyaan L18 menggantung dan penonton sempat menilai foto bukti (tuning v5; user 2026-12-10 13:09-13:20 WIB: visual yang bener, adegan jelas, durasi boleh sampai 120 dtk). Mengisi jeda dengan narasi = telling-over-showing yang user kondem. max_gap 0,8 dtk TIDAK diubah.",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep4 season C: hook detik 0–3 hanya ketukan pintu + suara Adi (L1) + gambar (Adi di depan pintu rumah saksi). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs, preseden Ep1/Ep2):
// Ep4, Hari 2 pagi (BIBLE.md timeline: Hari 2 Pagi — gang depan rumah
// saksi; Ep5 Hari 2 siang, Ep6 Hari 2 malam), sidang final BUKAN di
// episode ini (Ep10 Hari 3 jam 19:00), kotak amal TIDAK terkunci
// (kanon v5), tasbih dikenalkan Ep1 (firstEp 1), inisial R pertama
// terbaca Ep6.
export const STORY_CHAIN = {
  season: "C",
  episode: 4,
  day: 2,
  hour: 8,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// [BREAKDOWN_WAIVER] — per-episode (pola Ep1/Ep2, qa_breakdown.mjs):
// audit clearance/hazard adalah model cakram-XZ 2D yang tidak melihat
// sumbu Y, dinding, dan attachment — pelanggaran di bawah ini BUKAN
// cacat staging: (a) pintu/jendela MENEMPEL di muka rumah b3 (dibangun
// menempel, bukan prop berdiri bebas); (b) kerupuk DI DALAM selokan
// + uang/sandal di tangan/di lantai + kabel di atas kepala (semua
// disengaja menempel/tergantung); (c) HP/keranjang/uang/sandal adalah
// prop DIBAWA/DIPEGANGl aktor yang berjalan DI DALAM gang (koridor =
// gang itu sendiri — prop yang dibawa TIDAK BISA di luar koridor);
// (d) kabel_semrawut adalah kawat gantung (radius 0,15 m, bentang
// 6,85 m — cakram audit menabrak semua yang dilewatinya). Audit tetap
// mengukur + melaporkan semua pelanggaran; waiver hanya menandai
// kelas+prop ini sebagai model-artifact, bukan PASS diam-diam.
// Preseden: Ep1 (461 pelanggaran kelas sama, shipped), penutup.
export const BREAKDOWN_WAIVER = {
  reason: "Ep4 season C 2026-12-11, breakdown integrasi MUS. Audit XZ 2D tidak bisa menyatakan prop menempel di muka rumah b3, prop di dalam selokan, prop dibawa aktor di dalam gang (koridor = gang itu sendiri), kabel gantung di atas kepala, dan klaster halaman (jemuran + pot-pot sengaja berdekatan di halaman). Posisi TERUKUR world.ts (replay seed 717830), bukan estimasi. Preseden Ep1/penutup.",
  classes: ["CLEARANCE", "HAZARD_ZONE"],
  props: ["pintu_rumah_saksi", "jendela_rumah_saksi", "rumah_saksi_b3", "kerupuk_di_selokan", "selokan_timur", "keranjang_kerupuk", "hp_foto_warga", "uang_jajan", "sandal_adi_biru", "warung_pojok_gang", "cermin_cembung", "kabel_semrawut", "kerupuk_jatuh", "jemuran_halaman", "pot_tanaman_1", "pot_tanaman_2", "keset_pintu_saksi"],
};

// [PROP_READABILITY_WAIVERS] — per-episode (preseden SHOT_CONTRAST_WAIVERS
// L-MUS-017; dipakai Ep2 tasbih-yang-buram). Keempat prop di bawah ini
// TIDAK PERNAH bisa lolos metrik gate (40 px + tak terhalang di stills
// sampel) apa pun stagingnya — alasannya struktural, bukan staging:
// gang_saksi = jalan itu sendiri (ground plane, bukan objek); sandal =
// prop DATAR 0,033 m (metrik vertikal gate, preseden Ep2); warung =
// signature SitePlan yang berdiri di ujung selatan gang (x 3,9 —
// SEMUA kamera menengok utara/barat, tidak ada shot yang memuatnya;
// lokasinya ditegakkan staging S23, bukan frame); kerupuk_jatuh =
// 5 cakram 0,11 m yang HANYA ada di udara selama S24 (transien,
// terbaca di motion S24, bukan di stills sampel). Yang memverifikasi
// model + teksturnya adalah proof set 12 frame + Stage 6.5 (tonton
// video final). Uang jajan + keranjang TIDAK di-waive — diperbaiki
// (uang pindah ke titik serah [1,2, 0,9, -6,8]; keranjang S28
// digeser x 0,3 -> 0,55 keluar dari balik badan Adi).
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "gang_saksi",
    check: "PROP_NEVER_VISIBLE",
    reason: "Jalan itu sendiri (ground plane SitePlan, bukan objek diskret) — metrik gate (proyeksi bbox vertikal) tidak bisa mengukur jalan; jalan TERLIHAT sebagai lantai di semua wide S1/S3/S16/S22/S28, diverifikasi proof set.",
  },
  {
    prop: "sandal_adi_biru",
    check: "PROP_NEVER_VISIBLE",
    reason: "Sandal jepit datar 0,033 m (Mint GLB biru, keputusan FINAL user 2026-12-10) — metrik vertikal gate tidak bisa mencapai 40 px untuk prop datar; sandal TERLIHAT di depan pintu (best 9 px S22, posisi terukur [-2,85, 0, -11,2]), diverifikasi proof set (model + tekstur Mint). Preseden Ep2.",
  },
  {
    prop: "warung_pojok_gang",
    check: "PROP_NEVER_VISIBLE",
    reason: "Signature SitePlan di ujung selatan gang (x 3,9, z -4,3) — semua 28 kamera menengok utara/barat; tidak ada shot yang memuatnya tanpa reframing wide yang merusak staging S23 (MCU Bu Ratna). Lokasi ditegakkan staging S23 ('di depan warung pojok'), bukan frame; memotong signature melanggar qa_site_plan, jadi di-waive, bukan dipotong.",
  },
  {
    prop: "kerupuk_jatuh",
    check: "PROP_NEVER_VISIBLE",
    reason: "5 cakram 0,11 m transien — HANYA ada di udara selama S24 (animasi jatuh uShot 0..1, 55 frame); stills sampel tidak menangkap momen jatuhnya. Aksi dituang DITUNJUKKAN JELAS di S24 (motion, bukan stills) + kerupuk di selokan terbaca di S25 macro; diverifikasi proof set + Stage 6.5.",
  },
];

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// KOREKSI TERUKUR Fase 2 (replay seed 717830; diterapkan integrasi
// 2026-12-11): rumah saksi = rumah generated b3 (x -8,35..-3,78,
// z -14,69..-9,65, muka timur x=-3,94); posisi story mentah berada DI
// DALAM dinding b3 — pintu/jendela/ibu/anak dipindah ke muka timur.
export const RUMAH_SAKSI_POS: [number, number, number] = [-3.94, 0, -12.17];
export const PINTU_SAKSI_POS: [number, number, number] = [-3.94, 0, -12.17];
export const JENDELA_SAKSI_POS: [number, number, number] = [-3.9, 1.5, -10.6];
export const ADI_PINTU_POS: [number, number, number] = [-3.2, 0, -12.0];
export const IBU_POS: [number, number, number] = [-3.5, 0, -12.0];
export const ANAK_SAKSI_POS: [number, number, number] = [-3.5, 0, -11.6];
export const GANG_TENGAH_POS: [number, number, number] = [0, 0, -9.0];
export const ADI_GANG_POS: [number, number, number] = [0.0, 0, -8.5];
export const BU_RATNA_POS: [number, number, number] = [0.8, 0, -6.5];
export const ANAK_LAIN_POS: [number, number, number] = [1.6, 0, -7.0];
export const WARGA_POS: [number, number, number] = [-1.6, 0, -8.5];
export const HP_POS: [number, number, number] = [-1.6, 1.2, -8.5];
export const SELOKAN_POS: [number, number, number] = [2.8, 0, -8.0];
// FIX S25 (2026-12-11, MUS): x 2,6 -> 2,76 = tengah kanal selokan
// (interior kanal x 2,59..2,93); target macro + fokus DoF S24/S25 ikut.
export const KERUPUK_POS: [number, number, number] = [2.76, 0.05, -8.0];
export const GANG_UJUNG_POS: [number, number, number] = [0, 0, -3.5];

export const TOTAL = 2160; // 72,00 dtk @ 30fps (ESTIMASI Fase 1 — retime dari words.json RIIL di Fase 2; 152 kata script, mean shot 2,57 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (19 beats = 18 voice lines + 1 silent
// visual beat: 19 = freeze akhir S28; 28 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 10, 16: 10, 17: 11, 18: 11, 19: 12, 20: 13,
  21: 14, 22: 15, 23: 16, 24: 16, 25: 17, 26: 18, 27: 18, 28: 19,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 80, light: "golden", scene: "gang_saksi", subject: "adi" },
  { id: 2, a: 80, b: 175, light: "golden", scene: "gang_saksi", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 175, b: 232, light: "golden", scene: "gang_saksi", subject: "gang", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 232, b: 290, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 290, b: 377, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 377, b: 465, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 465, b: 536, light: "golden", scene: "gang_saksi", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 536, b: 607, light: "golden", scene: "gang_saksi", subject: "pintu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 607, b: 688, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 688, b: 763, light: "golden", scene: "gang_saksi", subject: "anak_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 763, b: 838, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 838, b: 909, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 909, b: 980, light: "golden", scene: "gang_saksi", subject: "uang_jajan", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 980, b: 1084, light: "golden", scene: "gang_saksi", subject: "anak_lain", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1084, b: 1155, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1155, b: 1226, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1226, b: 1297, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1297, b: 1368, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1368, b: 1460, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1460, b: 1564, light: "golden", scene: "gang_saksi", subject: "foto_hp", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1564, b: 1659, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1659, b: 1751, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 23, a: 1751, b: 1806, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1806, b: 1861, light: "golden", scene: "gang_saksi", subject: "kerupuk", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1861, b: 1965, light: "golden", scene: "gang_saksi", subject: "kerupuk", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 1965, b: 2028, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 2028, b: 2091, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 28, a: 2091, b: 2160, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (pembungkaman dibaca lewat pintu
// yang tertutup pelan dan kerupuk yang dibuang, bukan lewat guncangan
// kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S1 wide gang + pintu
  { f: 80, cInf: 9.0, focus: () => [IBU_POS[0], 1.35, IBU_POS[2]] }, // S2 ibu + anak di celah pintu
  { f: 175, cInf: 10.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S3 wide gang — fokus Adi di pintu (bukan GANG_TENGAH: [FOCUS_TARGET_MISMATCH] f175, Adi soft 6,59 px — fix integrasi 2026-12-11)
  { f: 232, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S4 Adi CU pintu
  { f: 290, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S5 Adi MCU memohon
  { f: 377, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S6 Adi CU tighter
  { f: 465, cInf: 9.0, focus: () => [IBU_POS[0], 1.35, IBU_POS[2]] }, // S7 Ibu MCU
  { f: 536, cInf: 9.0, focus: () => [PINTU_SAKSI_POS[0], 1.2, PINTU_SAKSI_POS[2]] }, // S8 pintu tertutup
  { f: 607, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.1, ADI_PINTU_POS[2]] }, // S9 Adi di depan pintu tertutup
  { f: 688, cInf: 9.0, focus: () => [JENDELA_SAKSI_POS[0], 1.5, JENDELA_SAKSI_POS[2]] }, // S10 anak di jendela
  { f: 763, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.25, ADI_PINTU_POS[2]] }, // S11 Adi menengadah
  { f: 838, cInf: 10.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S12 Bu Ratna + anak lain
  { f: 909, cInf: 7.0, focus: () => [1.2, 0.9, -6.8] }, // S13 macro uang jajan
  { f: 980, cInf: 9.0, focus: () => [ANAK_LAIN_POS[0], 1.0, ANAK_LAIN_POS[2]] }, // S14 anak lain CU
  { f: 1084, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S15 Adi CU membela diri
  { f: 1155, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.0, ADI_GANG_POS[2]] }, // S16 Adi MS baju BIRU
  { f: 1226, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S17 Bu Ratna MCU
  { f: 1297, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S18 Bu Ratna CU tighter
  { f: 1368, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S19 Adi CU baju BIRU (recall)
  { f: 1460, cInf: 7.0, focus: () => [HP_POS[0], 1.2, HP_POS[2]] }, // S20 macro foto HP
  { f: 1564, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S21 Adi + HP
  { f: 1659, cInf: 10.0, focus: () => [ADI_GANG_POS[0], 1.1, ADI_GANG_POS[2]] }, // S22 Adi + HP + warga
  { f: 1751, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S23 Bu Ratna merebut keranjang
  { f: 1806, cInf: 9.0, focus: () => [KERUPUK_POS[0], 0.3, KERUPUK_POS[2]] }, // S24 kerupuk dituang ke selokan
  { f: 1861, cInf: 7.0, focus: () => [KERUPUK_POS[0], 0.05, KERUPUK_POS[2]] }, // S25 macro kerupuk di selokan
  { f: 1965, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S26 Adi CU
  { f: 2028, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S27 Adi CU tighter + HP
  { f: 2091, cInf: 10.0, focus: () => [ADI_GANG_POS[0], 1.0, ADI_GANG_POS[2]] }, // S28 freeze gang
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-80, 2,7 dtk): wide gang dari ujung selatan — Adi
      // di depan pintu rumah saksi (barat gang), tangan mengetuk
      // pintu. L1: "[nervous] Kamu lihat kan kemarin sore?" — NOL
      // tulisan di layar f0–90 ([NO_TEXT_0_3S]). God rays pagi dari
      // atas jatuh di gang.
      return driftCam(
        fullCam({ pos: [1.5, 1.6, -6.0], look: [-3.2, 1.2, -12.0], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 PINTU RETAK OTS (f80-175): L2 ibu — "[whispers] Jangan
      // ikut campur, Nak, nanti dimusuhi." — over-shoulder Adi
      // (overShoulderShot: bahu Adi di [ADI_PINTU_POS], subjek muka
      // pintu [-3,94, 0,25, -12,17] → look [-3,94, 1,3, -12,17]):
      // pintu hanya terbuka seretak, wajah ibu + sebagian wajah anak di
      // celah, tangan ibu di bahu anak. Anak MAU bicara (mata ke Adi),
      // ibu yang menariknya masuk. Kamera [-2,17, 1,48, -11,33] di
      // timur Adi (di gang, bersih dari dinding b3) — sightline melewati
      // atas bahu Adi; jangan turunkan di bawah 1,4 m.
      return driftCam(
        fullCam(overShoulderShot({ anchor: ADI_PINTU_POS, subject: [-3.94, 0.25, -12.17], fov: 46 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 WIDE GANG (f175-232): L3 narator VO mulai — "Pagi hari
      // kedua. Adi mengetuk pintu rumah saksi kecil itu." — wide gang
      // pagi, pintu rumah saksi + Adi di ujung barat, god rays dari
      // atas lewat sela atap.
      return driftCam(
        fullCam({ pos: [1.0, 1.6, -7.0], look: [-2.0, 1.2, -11.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 ADI CU PINTU (f232-290): L3 berlanjut — Adi CU di depan
      // pintu, tangan masih terangkat mengetuk, wajah berharap.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 2.4, fov: 42, headHeight: 1.25, progress: u, t: f });
    case 5:
      // S5 ADI MS MEMOHON (f290-377): L4 mulai — "Aku cuma mau kamu
      // cerita apa yang kamu lihat kemarin sore." — MS (dist 3,5, BUKAN
      // MCU 2,6: [SHOT_TOO_SIMILAR] S4->S5 size x1,27 < 1,35 — fix
      // integrasi 2026-12-11; MS memberi konteks pintu di belakang Adi
      // + mengurangi crop NDC Adi), sisi berlawanan dari S4
      // (sideOffset -0,3 terukur: kamera x -3,5, timur muka rumah —
      // -0,8 menaruh kamera di dalam dinding b3), suara memohon.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 3.5, fov: 42, headHeight: 1.25, sideOffset: -0.3, progress: u, t: f });
    case 6:
      // S6 ADI CU TIGHTER (f377-465): L4 berlanjut (ekor line) —
      // tighter CU, sisi berlawanan dari S5 (sideOffset 1,0) — Adi
      // menatap celah pintu, menunggu jawaban anak itu.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: 1.0, progress: u, t: f });
    case 7:
      // S7 IBU MCU (f465-536): L5 mulai — "Pulang, Nak. Urusan orang
      // besar bukan urusan anak kecil." — ibu MCU di ambang pintu,
      // tegas tapi bukan marah — takut. Anak di belakangnya, setengah
      // tertutup badannya.
      return speakerCloseShot({ speakerBase: IBU_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 0.8, progress: u, t: f });
    case 8:
      // S8 PINTU TERTUTUP (f536-607): L5 berlanjut (ekor line) —
      // CU pintu kayu bertekstur tertutup PELAN di depan Adi (bukan
      // dibanting); tangan Adi yang tadi mengetuk turun perlahan.
      // Makna tersirat episode ini: sistem menutup telinga sebelum
      // mendengar.
      return driftCam(
        fullCam({ pos: [-1.5, 1.5, -10.5], look: [-3.94, 1.3, -12.17], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 ADI DI DEPAN PINTU TERTUTUP (f607-688): L6 narator VO —
      // "Pintu itu tertutup sebelum Adi selesai bicara." — MS Adi
      // berdiri di depan pintu yang sudah tertutup, kepala tertunduk,
      // keranjang kerupuk di tangan.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 3.0, fov: 46, headHeight: 1.15, progress: u, t: f });
    case 10:
      // S10 ANAK DI JENDELA (f688-763): L7 narator VO mulai — "Anak
      // itu kemarin main petak umpet di balik jendela musala." —
      // jendela rumah saksi: anak mengintip dari balik gorden
      // bertekstur, hanya mata + sebagian wajah. Dia MAU bicara, tapi
      // tidak boleh. Kamera menghadap barat — [NO_CROSS_AXIS].
      return driftCam(
        fullCam({ pos: [-1.5, 1.5, -8.5], look: [-3.9, 1.5, -10.6], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 ADI CU MENENGADAH (f763-838): L7 berlanjut — "Dia lihat
      // semuanya." — CU tighter (dist 2,0, BUKAN MCU 2,6:
      // [SHOT_TOO_SIMILAR] S10->S11 size x1,16 < 1,35 — fix integrasi
      // 2026-12-11), sisi berlawanan (sideOffset 1,2) — dia tahu anak
      // itu melihat, dan anak itu tahu Adi tahu.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 2.0, fov: 42, headHeight: 1.25, sideOffset: 1.2, progress: u, t: f });
    case 12:
      // S12 BU RATNA + ANAK LAIN MASUK (f838-909): L8 mulai —
      // "[mischievously] Nak, bilang saja bajunya merah." — two-shot:
      // Bu Ratna masuk dari ujung gang selatan bersama anak lain,
      // tangan di bahu anak itu (cerminan S2 — tapi tangan ini
      // menyuap, bukan melindungi).
      return twoShotDialogue({ leftChar: BU_RATNA_POS, rightChar: ANAK_LAIN_POS, fov: 46, heightOffset: 1.25, t: f });
    case 13:
      // S13 MACRO SUAP (f909-980, 2,4 dtk): L8 berlanjut — "Nanti ibu
      // kasih jajan." — macro tangan: Bu Ratna menyelipkan uang jajan
      // ke tangan anak lain. Uang kertas bertekstur, bukan bidang
      // hijau flat. Suapnya kecil — tapi cukup membeli kesaksian anak.
      return driftCam(
        fullCam(macroInsertShot({ target: [1.2, 0.9, -6.8], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 ANAK LAIN MENGANGGUK (f980-1084): L9 narator VO — "Anak
      // itu mengangguk. Di tangannya, uang jajan Bu Ratna." — CU anak
      // lain (headHeight 1,05 — anak lebih pendek dari Adi),
      // mengangguk pelan, uang + jajan di genggaman.
      return speakerCloseShot({ speakerBase: ANAK_LAIN_POS, dist: 2.4, fov: 42, headHeight: 1.05, progress: u, t: f });
    case 15:
      // S15 ADI MEMBELA DIRI (f1084-1155): L10 mulai — "[shouts]
      // Bajuku biru!" — CU Adi di tengah gang (Adi pindah dari pintu
      // ke tengah gang OFF-SCREEN selama dissolve S14→S15). Suara
      // diteriakkan — pertama kalinya Adi tidak membeku.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 16:
      // S16 ADI MS BAJU BIRU (f1155-1226): L10 berlanjut — "Kalian
      // semua lihat di musala kemarin sore!" — MS Adi + keranjang
      // kerupuk anyaman (bertekstur), kemeja BIRU terbaca jelas —
      // fakta visual untuk bantahan S20. Jangan ganti warna.
      return driftCam(
        fullCam({ pos: [1.5, 1.5, -6.0], look: [0.0, 1.0, -8.5], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 BU RATNA MCU (f1226-1297): L11 mulai — "[sarcastic]
      // Biru, merah, sama saja." — MCU, sisi berlawanan dari S12
      // (sideOffset -0,8) — meremehkan, tangan berkacak pinggang.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -0.8, progress: u, t: f });
    case 18:
      // S18 BU RATNA CU TIGHTER (f1297-1368): L11 berlanjut — "Yang
      // penting kotak itu kosong." — tighter CU, sisi berlawanan dari
      // S17 (sideOffset 1,0). Kotak disebut "kosong" saja — JUMLAH
      // TIDAK disebut (kanon v5).
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: 1.0, progress: u, t: f });
    case 19:
      // S19 ADI CU — RECALL (f1368-1460): L12 narator VO (CELAH 1,
      // PENGECUALIAN RECALL) — "Baju Adi di episode 1 warna apa ya?"
      // — kamera TINGGAL di kemeja BIRU Adi; penonton yang ingat Ep1
      // menjawab sendiri SEBELUM foto muncul di S20. Narator hanya
      // bertanya, tidak membacakan deduksi.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 20:
      // S20 MACRO FOTO HP (f1460-1564, 3,5 dtk): L13 narator VO —
      // "Foto kemarin sore masih tersimpan di HP seorang warga." —
      // macro layar HP: foto Adi berbaju BIRU di musala kemarin sore
      // HARUS terbaca (bantahan visual klaim "merah" L8/L11 DI SHOT
      // YANG SAMA dengan klaimnya masih menggantung). Layar HP +
      // foto bertekstur, bukan bidang putih flat. Verifikasi crop 2x.
      return driftCam(
        fullCam(macroInsertShot({ target: [HP_POS[0], 1.2, HP_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 ADI + HP (f1564-1659): L14 (CELAH 2) — "Foto ini buktinya
      // apa menurut kalian?" — MCU Adi mengangkat HP ke arah kamera
      // (HP 2D HeldProp, welded ke pergelangan). Kalimat Adi sebagai
      // karakter — boleh; bukan narator membacakan deduksi.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.4, fov: 42, headHeight: 1.25, sideOffset: -0.8, progress: u, t: f });
    case 22:
      // S22 ADI + HP + WARGA (f1659-1751): L15 narator VO — "Foto itu
      // satu-satunya yang tersisa dari kemarin sore." — drift: Adi +
      // HP + warga pemilik HP dalam satu frame. Foto itu kebenaran
      // kecil yang tersimpan di saku orang biasa.
      return driftCam(
        fullCam({ pos: [0.5, 1.4, -6.5], look: [-1.0, 1.2, -8.5], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S23 BU RATNA MEREBUT KERANJANG (f1751-1806): L16 mulai —
      // "[angry] Kerupukmu ini yang bikin ribut." — MCU Bu Ratna
      // merebut keranjang anyaman Adi, sisi berlawanan dari S17
      // (sideOffset 1,2). Amarahnya bukan soal kerupuk — soal foto.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 1.2, progress: u, t: f });
    case 24:
      // S24 KERUPUK DITUANG (f1806-1861): L16 berlanjut — "Buang
      // saja!" — kerupuk DITUANG dari keranjang ke selokan (aksi
      // ditunjukkan JELAS, bukan dipotong); tangan Bu Ratna +
      // keranjang masuk dari kiri frame, kerupuk jatuh ke air selokan
      // di kanan bawah. Adi TIDAK melawan (membeku, konsisten Ep1).
      return driftCam(
        fullCam({ pos: [1.5, 1.2, -6.0], look: [2.6, 0.3, -8.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 25:
      // S25 MACRO KERUPUK DI SELOKAN (f1861-1965, 3,5 dtk): L17
      // narator VO — "Kerupuk Adi dibuang ke selokan, di depan
      // matanya sendiri." — macro kerupuk di air selokan: tekstur
      // renyah + air selokan bertekstur, bukan bidang cokelat flat.
      return driftCam(
        fullCam(macroInsertShot({ target: [KERUPUK_POS[0], 0.05, KERUPUK_POS[2]], offset: [0.1, 0.4, 1.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 26:
      // S26 ADI CU (f1965-2028): L18 mulai (CTA) — "[sad] Kalau foto
      // ini hilang, siapa yang percaya aku?" — CU Adi, mata berkaca
      // (bukan menangis — menahan), HP masih di genggaman.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 27:
      // S27 ADI CU TIGHTER + HP (f2028-2091): L18 berlanjut (ekor
      // line) — tighter CU, sisi berlawanan (sideOffset -1,0) — HP di
      // genggaman Adi masuk tepi bawah frame: satu-satunya bukti yang
      // tersisa, dipegang erat.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 28:
      // S28 FREEZE GANG (f2091-2160, 2,3 dtk, TANPA KATA): freeze Adi
      // di tengah gang, HP di tangan, keranjang kosong di kaki, god
      // rays pagi dari atas jatuh di gang. Difilm DARI UTARA menghadap
      // SELATAN ke Adi (kamera z -11,0, subjek z -8,5) — cross-axis
      // [NO_CROSS_AXIS]: satu-satunya shot menghadap selatan di episode
      // ini (140 sample lain menghadap utara/barat). Pertanyaan L18
      // menggantung — ruang tebak penonton (tuning v5). Gambar penutup
      // episode: saksi yang dibungkam, bukti yang tersisa.
      return parallaxRevealShot({
        subject: [ADI_GANG_POS[0], 1.0, ADI_GANG_POS[2]],
        startPos: [0.1, 1.5, -11.0],
        endPos: [0.9, 1.5, -11.0],
        progress: u,
        fov: 46,
        t: f,
      });
    default:
      return fullCam({ pos: [1.2, 1.77, -6.0], look: [-1.0, 1.2, -10.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.77, -6.0], look: [-1.0, 1.2, -10.0], fov: 40 });
}
