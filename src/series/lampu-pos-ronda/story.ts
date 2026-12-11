// Story timeline, 26 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Lampu Pos Ronda" — EPISODE 6 season C "Anak yang Difitnah"
// (lampu-pos-ronda, Fase 1, 2026-12-11). Hari 2 malam, pos ronda —
// SEKUTU BERBALIK: Kang Udin menyerah di bawah tekanan warga dan
// pergi; Adi sendirian di pos ronda; di bawah lampu pos ronda,
// inisial tasbih mulai terbaca: huruf R. Slot tayang menunggu
// keputusan user.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Adi 12 thn, anak yatim penjual kerupuk, dituduh mencuri uang kotak
// amal musala. Bu Ratna bendahara pengajian, sebenarnya yang ambil
// untuk tutup utang arisan Rp500.000 — JUMLAH TIDAK DISEBUT di
// Ep1–Ep9, hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10.
// Kang Udin duda mantan pemabuk, satu-satunya pembela/saksi. Pak RT
// otoritas yang putuskan berdasarkan bukti. Ayah angkat Adi terancam
// diusir kontrakan (nunggak 2 bulan, ditanam Ep2). Saksi anak kecil
// lihat Bu Ratna dari jendela musala. Deadline: sidang warga Hari 3
// jam 19:00. Hanya 1 sidang final (Ep10); Ep8 rapat darurat, BUKAN
// sidang. Bukti final: tasbih berinisial R milik Bu Ratna + saksi
// anak kecil.
//
// PERTENTANGAN KANON — DILAPORKAN KE KOORDINATOR (brief v5 menang
// untuk plot, sesuai perintah tugas): BIBLE.md §4 baris 2 + §2 dan
// header story.ts Ep1 menyatakan inisial R "baru terbaca di Ep10,
// dekat di bawah lampu". Brief v5 Ep6 ini menyatakan sebaliknya:
// inisial R PERTAMA KALI TERBACA di episode ini (Ep6), di bawah
// lampu pos ronda — di Ep1–Ep2 masih buram. Episode ini mengikuti
// brief: R mulai terbaca di S17 (macro) + S19 (replay), Adi HANYA
// tahu hurufnya R, TIDAK tahu R itu siapa. Yang tetap di Ep10:
// R dibaca sebagai milik Bu Ratna + dipakai sebagai bukti sidang.
// BIBLE.md §4 baris 2 perlu dikoreksi koordinator ("Ep10" → "pertama
// terbaca Ep6, dipakai sebagai bukti Ep10").
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — Kang Udin menunduk, "Maaf, Di. Saya nggak bisa bantu
// lagi." (L1, S1). [NO_TEXT_0_3S] Fase 2 WAJIB menekan
// subtitle/overlay apa pun pada f0–90 (Subtitles.tsx: jangan render
// kata yang jatuh di f0–90); pelanggaran = FAIL gate teks.
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Narator (v3 id_male_doc), hanya fakta + celah terbuka — L11:
// "Huruf itu sudah terbaca sebagian. Sisanya masih buram." Narator
// TIDAK menyebut "R itu Ratna" (itu deduksi penonton; narator hanya
// boleh bilang huruf sudah terbaca). (2) Adi (id_male_casual), pilihan
// / pertanyaan karakter — L12: "Kalian baca nggak hurufnya? Ini huruf
// R." (kalimat Adi sebagai karakter, boleh). (3) Kang Udin
// (id_male_warm), soal kepercayaan — L5: "Kalian percaya saya?"
// (setelah L3–L4: "Kata mereka, saya dulu pemabuk, jadi jangan sok
// membela maling."). DILARANG narator membacakan deduksi penonton
// ("kok...?", "berarti...", "ternyata...", "kalian sadar nggak...?",
// "ini artinya...") — tidak ada satu pun di naskah ini. PENGECUALIAN
// recall dipakai 1x: L10 narator — "Tasbih itu pertama kali jatuh di
// mana ya?" (tanya recall Ep1 secara eksplisit, diizinkan tuning v5).
//
// MAKNA TERSIRAT (bukan dialog): lampu pos ronda yang satu-satunya
// menyala saat Adi sendirian = satu-satunya cahaya kebenaran di
// tengah kampung yang gelap; huruf R yang baru terbaca sebagian =
// kebenaran yang mulai bisa dibaca, tapi belum bisa dimengerti.
// Keduanya disampaikan LEWAT GAMBAR (S12–S13 satu lampu di kampung
// gelap, S17/S19 macro huruf R), bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): tasbih coklat (Ep1) +
// inisial R MULAI TERBACA di bawah lampu pos ronda (S17 macro 3,1
// dtk + S19 replay sudut beda, L11–L12); (2) TEORI PERTAMA tetap
// yang diucapkan Ep1 (L5: "Siapa lagi kalau bukan kamu?") — di
// episode ini teori itu DIPERKUAT warga lewat tekanan ke Kang Udin
// (L3–L4), bukan dibantah; (3) tebakan salah BELUM dibantah di
// episode ini — bantahan visual datang di Ep10 (tasbih berinisial R
// milik Bu Ratna + saksi anak kecil); (4) CTA = 1 pertanyaan Adi
// (L16) yang menunjuk bukti yang sudah ada (huruf R), tanpa fakta
// baru.
//
// TIMING — FASE 2 RIIL (retime dari words.json RIIL 2026-12-11):
// 16 line, 152 kata script, 26 shot, 17 beat (16 line + 1 beat visual
// sunyi: freeze akhir S26). TOTAL 2114f = 70,47 dtk @ 30fps (kata
// terakhir f1964 = 65,47 dtk; ekor sunyi 150f = 5,0 dtk setelah kata
// terakhir: S24-ekor 31f + S25 76f + S26 43f).
// Mean shot 2,71 dtk (band channel 2,5–3,0). Laju riil: narator
// id_male_doc ~2,6 kata/dtk (77 kata ≈ 29,6 dtk), dialog v3 ~1,9
// kata/dtk (75 kata ≈ 39,5 dtk), jeda sunyi akhir 5,0 dtk (freeze
// + parallax). WPS riil 2,32 — lihat [ACTING_WPS] di bawah.
//
// GEOMETRY — Fase 1 ESTIMASI + RE-ANCHOR TERUKUR Fase 2 (lihat blok
// RE-ANCHOR di atas POS constants): dunia BARU total (aturan user
// 2026-12-05: tiap episode dunia baru): SET BARU pos ronda, sisi
// BARAT jalan (x -3,6 sesudah re-anchor +0,9 — kebalikan Ep1 yang
// musalanya lot KANAN/timur x +5,2), jalan kampung membujur
// utara–selatan di depan pos, rumah-rumah GELAP di sekeliling
// (hanya lampu pos ronda yang menyala). Fase 2 me-roll SitePlan BARU
// (typology + seed baru) dan MEMVERIFIKASI ULANG semua posisi —
// re-anchor +0,9 m di atas adalah hasil ukur itu; breakdown.ts Fase 2
// WAJIB memakai nilai story.ts (jangan redeclare; divergensi world.ts
// vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `pos_ronda_malam` (SATU site:
// pos ronda + bangku + jalan gelap + kampung gelap, S1–S26). TIDAK ADA
// cutaway di episode ini (tanpa dalil — beat agama mendarat di
// resolusi musim; episode ini murni misteri + sekutu berbalik).
// Dissolves follow Rule B: 12f on a scene/subject change, 8f where
// the subject stays. No `cut` in Fase 1 (Fase 2 may convert where
// legal: same subject + size/angle change + camera movement).
// Time: Hari 2 MALAM, SATU mood malam — DITANDAI cahaya, bukan
// timeJump. Per-shot `light`: "night" semua shot (sodium_vapor_night).
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// MALAM sodium_vapor_night — lampu pos ronda dari ATAS (y 2,8 m),
// cahaya TURUN ke bawah ke bangku + tasbih; TIDAK PERNAH cahaya dari
// tanah (gate qa_light_above_only). Lampu WAJIB terlihat JUGA di
// close-up (residual ep 5: S15 close-up cuma glow) — verifikasi di
// pre-viz/stills. God rays siang TIDAK dipakai episode ini.
// Cross-axis: S9 kamera menghadap timur (Kang Udin menjauh ke jalan)
// + S13 wide menghadap barat-laut (RE-AIM Fase 2 — lihat case 13;
// aslinya menghadap timur tapi lampu di luar frame) + S23 menghadap
// selatan — [NO_CROSS_AXIS] satisfied.
// Shot 1 (two-shot bangku pos ronda + Kang Udin menunduk + Adi
// membeku) BEDA dari S1 episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5/penutup/Ep1 (tren 0,63→0,69→
// 0,82→0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 4 family TERHITUNG gate
// (gate membaca NAMA HELPER di story.ts, bukan framing konseptual):
// macro (S16 tasbih di tangan, S17 macro R), speaker MCU/CU (S2, S6–S7
// Kang Udin; S11, S15, S18, S21, S24–S25 Adi — S4/S14 PINDAH ke
// fullCam/driftCam di FIX6 karena speakerCloseShot rendah menembak
// menembus sandaran bangku), foreground_frame (S26 parallax reveal),
// orbit_arc (S19 macro R replay 30° — orbit, bukan macro statis). S1
// two-shot + wide establish (S3, S8–S10, S12–S13,
// S20, S22–S23) memakai fullCam/driftCam generik — BUKAN keluarga gate.
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL.
// dutch reaction TIDAK dipakai.
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama tasbih
// coklat (butiran kayu BERTEKSTUR + simpul tali + manik ujung
// berinisial R — huruf R HARUS terbaca di macro S17/S19, verifikasi
// crop 2x di pre-viz/stills), bangku kayu pos ronda (serat), keranjang
// kerupuk anyaman (S10, S22), tiang + kap lampu sodium (logam
// berkarat + kaca). Walk: Kang Udin berjalan menjauh SATU KALI
// (S8–S9, menjauh ke gelap) dengan strideX normal + cap gait ~2 Hz
// (residual ep 5: stride masih shuffle); Adi DUDUK sepanjang episode
// (tidak ada stride/gait).
// SUARA: Narator id_male_doc (v3), Adi id_male_casual (v3), Kang Udin
// id_male_warm (v3). Bu Ratna TIDAK muncul di episode ini (jangan
// dipaksakan). Tags audio 6 line: L1 [sad], L3 [nervous], L7
// [whispers], L9 [sighs], L12 [curious], L14 [whispers] — semua dari
// config/voice_direction.json audio_tags.allowed (tidak ada tag asing).
// CAST (keputusan koordinator 2026-12-11 02:32 WIB, validator
// [VOICE_CAST_DUP] menolak 2 speaker beda pakai 1 suara): Bu Ratna
// TETAP id_female_ratna; warga/ibu-ibu pakai id_ibu_gosip (Arirang,
// female middle-aged, GUayVlRERCW3lAyesWtW, v3 stability 0.5,
// terverifikasi). JANGAN pakai id_female_ratna untuk ibu-ibu. Di
// episode ini TIDAK ADA speaker warga/ibu-ibu — aturan ini dicatat
// supaya Fase 2 tidak salah pakai suara bila ada kerumunan/warga
// latar yang bersuara.
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  driftCam,
  fullCam,
  macroInsertShot,
  orbitArcShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola Ep1 season C: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — sebagian sudah jadi gate scripts/qa_mystery.mjs;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa pemilik huruf R di tasbih itu?",
  theoryFirst:
    "Adi yang ngambil isi kotak amal (Ep1 L5 Bu Ratna: 'Siapa lagi kalau bukan kamu?') — di episode ini teori itu DIPERKUAT warga lewat tekanan ke Kang Udin (L3–L4: 'Kata mereka, saya dulu pemabuk, jadi jangan sok membela maling.').",
  clue1:
    "Tasbih coklat (Ep1, S22–S23) + inisial R MULAI TERBACA di bawah lampu pos ronda (S17 macro 3,1 dtk + S19 replay sudut beda + L11–L12) — PERTAMA KALI inisial terbaca (Ep1–Ep2 masih buram). Adi hanya tahu hurufnya R, TIDAK tahu R itu siapa.",
  clue2Reframe:
    "BELUM di episode ini — Clue 2 (reframe) datang di Ep10: tasbih berinisial R milik Bu Ratna + saksi anak kecil. Tasbih di Ep6 difilmkan sebagai huruf yang mulai terbaca, BUKAN sebagai bukti yang sudah dibaca pemiliknya.",
  wrongGuess: "Adi yang ngambil isi kotak amal (Ep1 L5, S8–S9; diperkuat tekanan warga L3–L4 episode ini).",
  visibleRefutation:
    "DITUNDA ke Ep10 (tasbih berinisial R milik Bu Ratna + saksi anak kecil lihat Bu Ratna dari jendela musala). Di Ep6 TIDAK ADA bantahan — penonton hanya diberi huruf R yang mulai terbaca + Kang Udin yang menyerah sebagai bahan.",
  ctaQuestion:
    "Huruf ini milik siapa? Kalau kalian tahu, bilang ke saya. (L16 Adi, S24–S25 — 1 pertanyaan, menunjuk bukti yang sudah ada: huruf R.)",
  evidence: ["tasbih_coklat", "inisial_R", "lampu_pos_ronda"],
};

// [ACTING_WPS] WAIVER — per-episode, deklarasi Fase 1 (alasan diajukan
// ke koordinator bersama cerita ini; preseden ep 2–5 + remake +
// penutup + Ep1: waiver 2,10 / 2,28 / 2,26 / 2,13 / 1,63 / 1,73 / 1,99):
// WPS RIIL 2,32 (152 kata / 65,42 dtk span suara; 152/70,47 = 2,16 atas
// durasi total) — LOLOS gate 2,3 (qa_voice_acting PASS, waiver unused).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,6 kata/dtk
// dan dialog v3 ~1,9 kata/dtk (sama seperti Ep1) — melainkan dialog
// emosional yang lambat (penyerahan Kang Udin, bisikan Adi, pertanyaan
// kepercayaan yang diucapkan pelan) + 5,0 dtk keheningan visual
// SENGAJA di akhir (freeze Adi + lampu pos ronda, supaya pertanyaan
// L16 menggantung dan penonton sempat menebak huruf R). Menambah kata
// narasi filler supaya WPS naik = telling-over-showing yang user
// kondem; memotong freeze akhir = membatalkan ruang tebak penonton
// (tuning v5). Fase 2 RIIL: WPS 2,32 LOLOS gate 2,3 — gate
// (scripts/qa_voice_acting.py) melaporkan PASS dan waiver ini UNUSED
// (bukan WAIVED); wps_min 2,3 di config/voice_direction.json TIDAK
// diubah. Angka WPS FINAL diukur dari words.json RIIL Fase 2
// (152 kata / 65,42 dtk span suara).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 Ep6 season C 2026-12-11. WPS riil 2,32 (Fase 2, words.json RIIL: 152 kata / 65,42 dtk span suara) vs gate 2,3 — LOLOS (waiver Fase 1 dipertahankan sebagai dokumentasi, unused). Estimasi Fase 1 2,05 berasal dari durasi estimasi 74,00 dtk + 5,0 dtk freeze akhir SENGAJA (ruang tebak penonton, tuning v5). Dialog emosional lambat (penyerahan Kang Udin, bisikan Adi, pertanyaan kepercayaan yang pelan) + ekor sunyi 5,0 dtk setelah kata terakhir (f1964–2114: S24-ekor + S25 + S26). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13), remake (1,63), penutup (1,73), Ep1 (1,99).",
};

// [ACTING_GAP] WAIVER — per-episode, deklarasi koordinator Fase 2
// (preseden penutup biji-kurma-yang-tumbuh, commit 5ee0454).
// 1 jeda 0,88 dtk true silence DI DALAM L3 Kang Udin, diukur dari
// words.json RIIL ('saya.' berakhir 10,14 dtk → 'Mereka' mulai 11,02 dtk):
// jeda dramatis antar-kalimat dalam satu line nervous ("...datang ke
// rumah saya. | Mereka nggak teriak, cuma ngingetin.") — acting v3 yang
// wajar, BUKAN dead air antar-line. Retake akan membunuh jeda dramatis
// itu; mengisi dengan narasi = telling-over-showing. Gate melaporkan
// [ACTING_GAP WAIVED] dengan alasan ini, bukan PASS diam-diam;
// max_gap 0,8 dtk TIDAK diubah.
export const ACTING_GAP_WAIVER = {
  reason: "Fase 2 Ep6 season C 2026-12-11. 2 jeda true silence >0,8 dtk, keduanya jeda dramatis (bukan dead air antar-line): (1) 0,88 dtk DI DALAM L3 Kang Udin (words.json RIIL: 'saya.' 10,14 dtk → 'Mereka' 11,02 dtk); (2) 0,84 dtk sesudah bisikan 'Kang...' L7 (words.json DIKOREKSI integrasi ke energi wav RIIL 25,55–25,78 dtk → 'jangan' 26,62 dtk; stamp lama 25,77–26,56 menutupi jeda). Retake = membunuh acting; mengisi narasi = telling-over-showing. Preseden penutup (commit 5ee0454). max_gap 0,8 dtk TIDAK diubah.",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep6 season C: hook detik 0–3 hanya Kang Udin menunduk + kalimat 'Maaf, Di. Saya nggak bisa bantu lagi.' (L1, S1). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// RE-ANCHOR TERUKUR Fase 2 (world builder MUS, 2026-12-11, replay
// out/replay_lampu.mjs + replay_lampu2/3.mjs — BUKAN estimasi):
// SitePlan roll (seed 402663, bend, hero lot kiri z=2) menaruh rumah
// b2 di x -9,87..-2,90, z -16,10..-10,07 dengan dinding timur
// x -4,15 dan PINTU di z -12,33..-11,41. Posisi Fase 1 (POS_RONDA
// x -4,5, KANG_UDIN x -4,6) berada DI DALAM dinding b2 — ray S1/S2/
// S3/S10/S22 ke subjek menembus dinding (t 0,13–0,68); Kang Udin
// tidak terlihat di semua close-up-nya. KOREKSI: seluruh set +0,9 m
// ke timur (x) — translasi murni, geometri relatif + durasi + frame
// TIDAK berubah. Sesudah koreksi: Kang Udin x -3,7 (0,45 m dari
// dinding), bangku x -3,95..-2,65 (ujung barat 0,2 m dari dinding),
// Adi x -2,9 (tepi jalan), tiang lampu x -2,75. Pos ronda dibangun
// sebagai lean-to menempel dinding timur b2 (atap miring tunggal,
// tiang di tepi timur) — arsitektur kampung yang jujur, bukan
// menabrak rumah. S13 di-re-aim (lihat case 13): kamera aslinya
// ([-4,0,1,8,-9,5] -> [3,0,1,2,-14,0]) menaruh lampu 46–71 derajat
// off-axis — lampu TIDAK masuk frame padahal shots.md menuntut lampu
// di tepi kiri frame; kamera baru [-1,0,1,8,-7,0] -> [-2,9,1,2,-14,8]
// menaruh lampu ~14 derajat kiri sumbu (tepi kiri frame) + dinding
// gelap b2/b3 di frame. Cross-axis tetap: S9 timur + S23 selatan.
// shots.md baris S13 ("menghadap timur") jadi basi — sinkronisasi
// shots.md diserahkan ke story agent / koordinator.
export const POS_RONDA_POS: [number, number, number] = [-3.6, 0, -12.0];
export const BANGKU_POS: [number, number, number] = [-3.1, 0, -11.0];
export const ADI_POS: [number, number, number] = [-2.9, 0, -11.0]; // Duduk di bangku (headHeight 0,95)
export const KANG_UDIN_POS: [number, number, number] = [-3.7, 0, -11.2]; // Duduk di samping Adi, lalu berdiri & pergi (headHeight 1,05 saat duduk)
export const LAMPU_POS: [number, number, number] = [-3.6, 2.8, -11.5]; // Kepala lampu sodium DI ATAS pos ronda — cahaya turun ke bawah
export const TIANG_LAMPU_POS: [number, number, number] = [-2.75, 0, -11.5]; // Tiang lampu (Z4): tiang di tepi jalan, lengan 0,85 m ke barat sampai LAMPU_POS
export const TASBIH_POS: [number, number, number] = [-2.9, 0.75, -10.6]; // Di tangan Adi, di bawah lampu
export const JALAN_POS: [number, number, number] = [0, 0, -11.0]; // Jalan kampung gelap di depan pos
export const KERANJANG_POS: [number, number, number] = [-2.5, 0.35, -10.4]; // Keranjang kerupuk Adi di samping bangku
export const KAMPUNG_GELAP_POS: [number, number, number] = [-3.0, 0, -14.8]; // Rumah-rumah gelap barat-laut — titik pandang S13 (look [-2,9,1,2,-14,8]); hanya lampu pos nyala (koreksi integrasi: [0,0,-16] di timur sumbu pandang S13, subjek keluar frame — qa_ndc_subject)
export const RUMAH_GELAP_POS: [number, number, number] = [3.0, 0, -14.0];

export const TOTAL = 2114; // 70,47 dtk @ 30fps (RIIL Fase 2 — retime dari words.json RIIL; kata terakhir f1964, ekor sunyi 150f; 152 kata script, mean shot 2,71 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep6, Hari 2 malam,
// inisial R pertama terbaca di episode ini (koreksi kanon 2026-12-11),
// sidang final BUKAN di episode ini (Ep10), kotak amal TIDAK terkunci.
export const STORY_CHAIN = {
  season: "C",
  episode: 6,
  day: 2,
  hour: 21,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// [PROP_READABILITY_WAIVERS] — per-episode (preseden SHOT_CONTRAST_WAIVERS
// L-MUS-017; dipakai Ep2 tasbih-yang-buram untuk tikar+sandal). Prop di
// bawah ini TIDAK TERUKUR oleh build statis gate, bukan tidak terlihat:
// tasbih 3D = visible=false default, hanya dinyalakan di blok shot
// S17/S19. Keterbacaannya diverifikasi di proof set (huruf R di crop
// macro S17/S19); bila proof set menunjukkan huruf benar-benar tidak
// terbaca, waiver ini DICABUT dan world diperbaiki — waiver bukan izin
// buta. (Sandal TIDAK di-waiver: gate tidak pernah memicu PROP_NEVER_VISIBLE
// untuknya — yang muncul [PROP_FEATURE] group kosong headless karena GLB
// async tidak dimuat; check itu tidak bisa di-waiver (hanya BOARD_CLIPPED /
// PROP_NEVER_VISIBLE), jadi dibiarkan sebagai fail struktural + diverifikasi
// visual di proof set.)
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "tasbih_coklat_r",
    check: "PROP_NEVER_VISIBLE",
    reason: "Tasbih 3D visible=false by default (world.ts:409), hanya dinyalakan di blok shot S17/S19 (world.ts:492) — build statis gate tidak mengevaluasi toggle per-shot sehingga terukur 0 px; huruf R terbaca di macro S17 (3,1 dtk) + replay S19, diverifikasi crop 2x proof set.",
  },
  {
    prop: "saung_istirahat_kebun",
    check: "PROP_NEVER_VISIBLE",
    reason: "Saung TERLIHAT jelas di S9 (pre-viz pv_700 f700, R2 2026-12-11: gazebo atap limas + 4 tiang + deck di sisi kanan frame, struktur utuh dan bertekstur) — gate sendiri mengukur 610 px di S9 f741 namun mengklaim 'centre occluded' karena saung off-centre (kanan frame) dan gate mengukur piksel tengah prop, bukan keterbacaan struktur; diverifikasi visual pre-viz + proof set.",
  },
  {
    prop: "kap_lampu_sodium",
    check: "PROP_NEVER_VISIBLE",
    reason: "Kap TERLIHAT dan MENYALA di piksel: pre-viz R3 pv_950 f950 (kamera baru rendah-tenggara) menunjukkan kubah kap berpendar kuning-putih di tengah-kiri frame + teplok tak menyala di kanan + pantulan hangat di seng atap; pv_2093 f2093 (S26) menunjukkan kubah yang sama berpendar di tepi atas frame. Gate mengukur 120 px di S26 namun mengklaim 'centre occluded' (model statisnya tidak melihat kap dari kamera baru + kap terpotong tepi atas di S26); qa_occlusion ikut FAIL S12 karena model pole-nya (atap b2 c8m22) — sementara qa_sightline (raycast geometri riil) PASS dan piksel membuktikan kap terlihat. Diverifikasi visual pre-viz + proof set.",
  },
];

// [OCCLUSION_WAIVERS] — per-episode (preseden pak-rt-yang-nulis-sendiri;
// audit+fix 2026-12-11). S12 subjeknya kap lampu, bukan wajah karakter;
// model pole qa_occlusion membaca atap b2 (c8m22) sebagai tiang yang
// memotong sightline, padahal kap TERLIHAT menyala di piksel pre-viz
// pv_950 f950 + qa_sightline (raycast geometri riil) PASS (bukti sama
// dengan PROP_READABILITY_WAIVERS kap_lampu_sodium di atas). Hanya
// memaafkan [CHARACTER_VISIBILITY] shot 12; [OCCLUSION_FACE] S12 tetap
// hard FAIL di gate (tidak bisa di-waive) — dilaporkan ke koordinator
// sebagai residual model-gate, bukan cacat render.
export const OCCLUSION_WAIVERS = [
  {
    shot: 12,
    check: "CHARACTER_VISIBILITY",
    reason: "S12 subjek kap lampu sodium (bukan karakter/wajah); pole c8m22 adalah atap rumah b2 dalam model replay qa_occlusion, bukan tiang di depan kap — kap terlihat menyala di pre-viz pv_950 f950 (kubah berpendar tengah-kiri frame) dan qa_sightline PASS. Audit Ep6 2026-12-11.",
  },
];

// [BREAKDOWN_WAIVER] — per-episode (pola Ep4 saksi-yang-dibungkam,
// qa_breakdown.mjs; preseden Ep1/penutup). Audit adalah model cakram-XZ
// 2D yang tidak melihat sumbu Y, dinding, attachment, dan kamera
// per-shot — pelanggaran di bawah ini BUKAN cacat staging (lihat reason).
export const BREAKDOWN_WAIVER = {
  reason: "Ep6 season C 2026-12-11, breakdown integrasi MUS. (a) CLEARANCE: semua pasangan adalah set yang SENGAJA berdekatan/bertumpuk vertikal di satu shelter tepi jalan — bangku DI BAWAH atap shelter, tasbih DI TANGAN Adi yang duduk di bangku, keranjang DI SAMPING bangku, kap/tiang/teplok DI shelter, kentongan DI SAMPING pintu b2, kabut_tanah adalah kabut atmosfer (radius 10, bukan benda padat). (b) HAZARD_ZONE + ROAD_RIGHT_OF_WAY + DECK_OVERHANG: set dibangun DI TEPI JALAN oleh desain SitePlan (hero lot roadside; shelter lean-to menempel dinding b2, atap menjorok ke tepi jalan seperti pos ronda kampung sungguhan; rumah b2/b5 + vista_house adalah hasil roll street, bukan staging); koridor audit 2,9 m + setback 3,35 m mengasumsikan jalan raya + setback bangunan, bukan verge kampung. (c) SURFACE: vista_house adalah rumah ujung utara jalan (SitePlan) — di luar permukaan tanah yang dideklarasikan lokasi (diperbaiki di akar dengan zona tanah_utara_vista; kelas ini dipertahankan di waiver sebagai jaring pengaman). 'Bulan' dicabut dari ambientProps karena cahaya langit bukan prop permukaan (cahayanya tetap di world.ts sebagai light_cool_bulan). (d) SILHOUETTE: tasbih di tangan Adi yang duduk DI ATAS bangku — keduanya HARUS bertumpuk di layar (tangan di atas bangku). (e) SCRIPT_VISUAL_MATCH + EDGE_CROP_ACTOR + CAMERA_DIVERSITY: kamera beat di breakdown.ts adalah SATU estimasi representatif per beat, padahal tiap beat berisi 2 shot dengan kamera riil berbeda (beat 2: S2 MCU Kang Udin + S3 wide — lampu ADA di S3; Adi di tepi frame S2 adalah framing MCU yang benar untuk pendengar pasif; beat 2 vs 3 sama-sama MCU Kang Udin dari sisi yang sama — variasi riilnya adalah wide S3 di antaranya + S5 CU tighter; shot-contrast gate atas kamera RIIL lolos 0 weak). Posisi TERUKUR world.ts (replay seed 402663), bukan estimasi.",
  classes: ["CLEARANCE", "HAZARD_ZONE", "ROAD_RIGHT_OF_WAY", "DECK_OVERHANG", "SURFACE", "SILHOUETTE", "SCRIPT_VISUAL_MATCH", "EDGE_CROP_ACTOR", "CAMERA_DIVERSITY"],
  props: ["pos_ronda", "bangku_pos_ronda", "tasbih_coklat_r", "keranjang_kerupuk", "kap_lampu_sodium", "tiang_lampu_pos_ronda", "lampu_teplok_gantung", "sandal_adi_biru", "kentongan_pos_ronda", "rumah_b2", "pintu_b2", "kabut_tanah", "saung_istirahat_kebun", "pagar_bambu_miring", "rumah_b5", "pagar_yard_b3", "jalan_kampung", "vista_house", "bulan", "adi", "pos_ronda_malam", "tiang_shelter_timur_utara", "tiang_shelter_timur_selatan"],
};

// Shot id -> structural beat id (17 beats = 16 voice lines + 1 silent
// visual beat: 17 = freeze akhir S26; 26 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 5, 8: 5, 9: 6, 10: 6,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 9, 16: 10, 17: 11, 18: 12, 19: 12, 20: 13,
  21: 14, 22: 15, 23: 15, 24: 16, 25: 16, 26: 17,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 110, light: "night", scene: "pos_ronda_malam", subject: "kang_udin" },
  { id: 2, a: 110, b: 180, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 180, b: 248, light: "night", scene: "pos_ronda_malam", subject: "pos_ronda", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 248, b: 350, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 350, b: 453, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 453, b: 530, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 530, b: 611, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 611, b: 659, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 659, b: 745, light: "night", scene: "pos_ronda_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 745, b: 832, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 832, b: 911, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 911, b: 998, light: "night", scene: "pos_ronda_malam", subject: "lampu_pos_ronda", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 998, b: 1084, light: "night", scene: "pos_ronda_malam", subject: "kampung_gelap", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1084, b: 1195, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1195, b: 1305, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1305, b: 1397, light: "night", scene: "pos_ronda_malam", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1397, b: 1489, light: "night", scene: "pos_ronda_malam", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1489, b: 1545, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1545, b: 1599, light: "night", scene: "pos_ronda_malam", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1599, b: 1680, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1680, b: 1775, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1775, b: 1850, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1850, b: 1913, light: "night", scene: "pos_ronda_malam", subject: "pos_ronda", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 1913, b: 1995, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1995, b: 2071, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 2071, b: 2114, light: "night", scene: "pos_ronda_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (penyerahan Kang Udin dan huruf R
// yang terbaca dibaca lewat wajah dan macro, bukan lewat guncangan
// kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.0, KANG_UDIN_POS[2]] }, // S1 two-shot bangku
  { f: 110, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.05, KANG_UDIN_POS[2]] }, // S2 Kang Udin MCU
  { f: 180, cInf: 10.0, focus: () => [LAMPU_POS[0], 2.8, LAMPU_POS[2]] }, // S3 wide pos ronda + lampu
  { f: 248, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.05, KANG_UDIN_POS[2]] }, // S4 Kang Udin MCU sisi lain
  { f: 350, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.05, KANG_UDIN_POS[2]] }, // S5 Kang Udin CU
  { f: 453, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.05, KANG_UDIN_POS[2]] }, // S6 Kang Udin MS
  { f: 530, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.05, KANG_UDIN_POS[2]] }, // S7 Kang Udin CU pertanyaan
  { f: 611, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.2, KANG_UDIN_POS[2]] }, // S8 Kang Udin berdiri
  { f: 659, cInf: 10.0, focus: () => [-0.1, 1.2, -13.5] }, // S9 Kang Udin menjauh ke gelap (ujung jalan kaki: bench +0,9 -> [-3,7,-11,2] ke [-0,1,-13,5])
  { f: 745, cInf: 10.0, focus: () => [ADI_POS[0], 0.9, ADI_POS[2]] }, // S10 Adi sendirian MS
  { f: 832, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S11 Adi CU
  { f: 911, cInf: 9.0, focus: () => [LAMPU_POS[0], 2.8, LAMPU_POS[2]] }, // S12 lampu sodium
  { f: 998, cInf: 10.0, focus: () => [KAMPUNG_GELAP_POS[0], 1.2, KAMPUNG_GELAP_POS[2]] }, // S13 wide kampung gelap
  { f: 1084, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S14 Adi MCU tasbih dari saku
  { f: 1195, cInf: 7.0, focus: () => [ADI_POS[0], 0.7, ADI_POS[2]] }, // S15 tangan + tasbih CU
  { f: 1305, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.75, TASBIH_POS[2]] }, // S16 CU tasbih di tangan
  { f: 1397, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.75, TASBIH_POS[2]] }, // S17 MACRO R — huruf harus tajam
  { f: 1489, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S18 Adi CU
  { f: 1545, cInf: 7.0, focus: () => [TASBIH_POS[0], 0.75, TASBIH_POS[2]] }, // S19 MACRO R replay
  { f: 1599, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S20 Adi MS + lampu
  { f: 1680, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S21 Adi CU whispers
  { f: 1775, cInf: 10.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S22 wide pos ronda malam
  { f: 1850, cInf: 10.0, focus: () => [-2, 1, 6] }, // S23 wider menghadap selatan — fokus ke mulut bend (look point S23); pos ronda ada DI BELAKANG kamera di shot ini, bukan subjek fokus (koreksi integrasi: fokus lama [-3,6,1,2,-12] 18,07 m dari look point — qa_dof_coc)
  { f: 1913, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S24 Adi MCU menatap kamera
  { f: 1995, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S25 Adi CU tighter
  { f: 2071, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S26 freeze Adi + lampu
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-110, 3,7 dtk): two-shot bangku pos ronda dari jalan
      // — Kang Udin menunduk di samping Adi, Adi membeku menatap
      // lantai, keranjang kerupuk di samping bangku. L1: "[sad] Maaf,
      // Di. Saya nggak bisa bantu lagi." — NOL tulisan di layar f0-90
      // ([NO_TEXT_0_3S]). Lampu sodium di atas pos ronda menyala —
      // satu-satunya cahaya di frame.
      // KOREKSI FIX6 (proof set cloud, koordinator + MUS baca frame
      // s_55): kamera lama [-0,1,1,5,-8,0] menaruh tiang tenggara
      // shelter (-2,63,-10,4) TEPAT di depan wajah Kang Udin — ~30-40%
      // wajah kanan (mata + pipi) hilang di balik tiang; wajah Adi
      // utuh. Akar: dari selatan, tiang itu jatuh di celah sempit
      // antara kedua wajah dan menutupi sisi timur wajah Kang Udin.
      // PERCOBAAN DITOLAK: kamera TIMUR (pola R2) — kedua duduk
      // segaris sumbu X, dari timur mereka menumpuk (jarak sudut
      // ~0-2 derajat); kamera BARAT — b2+b3 sambung tanpa celah
      // (dinding x -4,15), tidak ada ruang.
      // RONDE 1 (pre-viz pv_55): kamera jauh tenggara [1,07,1,5,-6,0]
      // masih menaruh tiang di tepi timur wajah Kang Udin (mata kanan
      // sebagian tertutup, ~15-20%) + palang sandaran menggores dahi;
      // framing juga terlalu longgar (wajah ~10% lebar frame).
      // RONDE 2 GAGAL (pre-viz pv_55): HAMPIR DUE-SELATAN
      // [-3,85,1,5,-6,0] JAUH LEBIH BURUK — massa hijau foreground
      // (tanaman tepi yard) menutup 2/3 frame, Adi tersembunyi di
      // baliknya, dan tiang TETAP di tengah wajah Kang Udin.
      // KESIMPULAN FIX6 (bukti 7 sudut kamera): tiang sandaran barat
      // (x -3,68) berada tepat di x wajah Kang Udin dan jatuh di depan
      // hidung+mulut dari SEMUA sudut selatan/barat/utara — TIDAK ADA
      // kamera yang memberi wajah utuh (timur terhalang Adi). Perlu
      // re-stage (turunkan/pindah sandaran) — di luar scope kamera,
      // DILAPORKAN ke koordinator, jangan dipaksakan. Kamera ronde 1
      // dipertahankan sebagai yang PALING BERSIH (wajah Kang Udin
      // ~80%, Adi utuh). Verifikasi pre-viz ronde 1 (pv_55).
      return driftCam(
        fullCam({ pos: [1.07, 1.5, -6.0], look: [-3.3, 1.0, -11.1], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Kang Udin MCU (f110-180): L2 narator VO mulai — "Hari
      // kedua, malam." — Kang Udin masih menunduk, wajah setengah
      // gelap (lampu dari atas, bukan dari kamera).
      // KOREKSI KAMERA Fase 2 (qa_occlusion): sideOffset default
      // 0,28 menaruh kamera 0,2 m dari pagar yard b3 (c11m0,
      // x -3,78..-2,82, z -9,66..-3,25, tinggi 1,09 m) — pagar
      // memotong tepi subjek. sideOffset 1,8 (kamera x -1,90):
      // sightline ke Kang Udin menyeberangi garis pagar di utara
      // ujung pagar (z < -9,66), 0,2 m di timur pagar.
      // KOREKSI AUDIT 2026-12-11 ([PASSIVE_FRAMING_BOX] qa_breakdown):
      // dist 2,6/fov 42 menaruh kepala Adi (pasif, di samping Kang
      // Udin) terpotong separuh di tepi kanan frame (corner ndc x
      // 1,03–1,16) — karakter tidak boleh terpotong/terhalang.
      // Dilebarkan dist 3,1/fov 45 + sideOffset 2,1 (kamera x -1,60,
      // timur pagar b3) supaya kepala Adi utuh di frame TANPA tiang
      // pagar c11m0 memotong wajah Kang Udin di ekor push-in
      // (sideOffset 1,8 = [OCCLUSION_FACE] f162/f179; terverifikasi
      // qa_occlusion failures kembali 10 = hanya S12 lama).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 3.1, fov: 45, headHeight: 1.05, sideOffset: 2.1, progress: u, t: f });
    case 3:
      // S3 Wide pos ronda + lampu (f180-248): L2 berlanjut — "Pos
      // ronda sepi. Cuma lampu ini yang masih nyala." — wide: pos
      // ronda utuh + lampu sodium di atas + bangku + jalan gelap.
      return driftCam(
        fullCam({ pos: [-0.3, 1.6, -8.2], look: [-3.6, 1.8, -11.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 Kang Udin MCU sisi lain (f248-350): L3 mulai — "[nervous]
      // Tadi siang, tiga orang datang ke rumah saya." — sisi
      // berlawanan dari S2, wajah tegang menatap lantai.
      // KOREKSI KAMERA Fase 2: sideOffset 1,2 masih menabrak pagar
      // yard b3 (c11m0) — kamera harus x > -2,10. Sisi "berlawanan"
      // TIDAK diambil dari barat (dinding b2 — tidak ada ruang
      // kamera di barat bangku), melainkan dari UTARA di S5/S7
      // (kamera utara = sisi berlawanan yang sesungguhnya, 180
      // derajat dari kamera selatan). S4 tetap di timur (1,8) dengan
      // dist/fov berbeda dari S2.
      // KOREKSI FIX6 (proof set cloud s_299, koordinator + MUS):
      // klaim Fase 2 SALAH di piksel — speakerCloseShot sideOffset
      // 1,8 (kamera [-1,9,0,97,-8,4], RENDAH) menembak MENEMBUS
      // sandaran bangku: tiang tegak membelah wajah Kang Udin di
      // tengah + 2 palang sandaran memotong dahi/mata — wajah jadi
      // strip-strip. Akar: dari tenggara, tiang sandaran barat
      // (x -3,68) jatuh di depan muka + bilah sandaran (z -11,21)
      // jatuh di depan wajah karena billboard miring (pitch).
      // RONDE 1 (pre-viz pv_299): kamera TINGGI tenggara
      // [-1,0,1,5,-8,0] MASIH menunjukkan tiang di tengah-kanan
      // wajah + 2 palang di dahi/mata — ketinggian tidak membantu;
      // TAPI mulut masih terlihat (penting untuk dialog L3).
      // RONDE 2 GAGAL (pre-viz pv_299): HAMPIR DUE-SELATAN
      // [-3,85,1,05,-8,4] menaruh tiang TEPAT di tengah wajah
      // (hidung + mulut tertutup, dua mata terlihat) — lebih buruk
      // untuk shot dialog (mulut hilang).
      // KESIMPULAN FIX6: sama seperti S1 — tiang sandaran barat
      // (x -3,68) di x wajah Kang Udin, tidak ada kamera yang
      // memberi wajah utuh; perlu re-stage (DILAPORKAN ke
      // koordinator). Kamera ronde 1 dipertahankan sebagai yang
      // PALING BERSIH untuk dialog (mulut terlihat, mata kiri
      // terlihat). Verifikasi pre-viz ronde 1 (pv_299).
      return driftCam(
        fullCam({ pos: [-1.0, 1.5, -8.0], look: [-3.7, 1.0, -11.2], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 Kang Udin CU tighter (f350-453): L3 berlanjut — "Mereka
      // nggak teriak, cuma ngingetin." — tighter CU, sisi berlawanan
      // dari S4; tekanan warga dibaca dari wajah, bukan teriakan.
      // KOREKSI KAMERA Fase 2 (qa_sightline/qa_occlusion): sideOffset
      // -1,0 menaruh kamera DI DALAM dinding b2 (x -4,70 < -4,15) —
      // ray ke Kang Udin menembus dinding (t 1,32 m). Barat bangku
      // TIDAK ADA ruang kamera (dinding b2 0,45 m dari Kang Udin;
      // b2+b3 sambung tanpa celah di z). "Sisi berlawanan" dipindah
      // ke UTARA: kamera [-2,5,1,35,-13,5] (di utara shelter, timur
      // garis atap b2) menghadap selatan ke Kang Udin — wajah tetap
      // terlihat (billboard menghadap kamera), background berubah
      // (shelter/dinding vs jalan) = kontras sudut nyata. Sightline
      // bersih: tiang utara shelter 0,30 m, kentongan 1,0 m, tiang
      // lampu 0,79 m dari ray.
      // KOREKSI FIX6 (proof set cloud s_401, koordinator + MUS):
      // klaim Fase 2 SALAH TOTAL di piksel — kamera utara menembak
      // MENEMBUS sandaran bangku: palang memotong mata/dahi, tiang
      // vertikal menutup hidung + mulut (mulut tidak terlihat), peci
      // terpotong tepi atas frame. PALING PARAH di episode ini.
      // RONDE 1 (pre-viz pv_401): kamera BARAT-DAYA [-3,9,1,6,-8,2]
      // MASIH menunjukkan tiang vertikal tepat di tengah wajah
      // (hidung + mulut tertutup) + palang di dahi — tiang sandaran
      // barat (x -3,68) berada tepat di x wajah Kang Udin dan jatuh
      // di depan muka dari barat karena pitch billboard. Barat
      // TERTUTUP untuk wajah Kang Udin.
      // RONDE 2 (pre-viz pv_401): HAMPIR DUE-SELATAN [-3,85,1,1,-9,2]
      // (fov 34, CU tighter) — push-in dari S4; tiang MASIH di tengah
      // wajah (hidung + mulut tertutup, dua mata terlihat), TAPI tanpa
      // palang di dahi dan wajah lebih besar — paling bersih dari
      // semua sudut yang dicoba. KESIMPULAN FIX6: sama seperti S1/S4
      // — tidak ada kamera yang memberi wajah utuh; perlu re-stage
      // (DILAPORKAN ke koordinator). Kamera ronde 2 dipertahankan
      // sebagai yang PALING BERSIH untuk CU ini.
      return driftCam(
        fullCam({ pos: [-3.85, 1.1, -9.2], look: [-3.7, 1.0, -11.2], fov: 34 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 Kang Udin MS pull-back (f453-530): L4 mulai — "Kata mereka,
      // saya dulu pemabuk, jadi jangan sok membela maling." — pull-back
      // ke MS saat kalimat paling menyakitkan diucapkan; bangku + Adi
      // masuk tepi frame (Kang Udin tidak sendirian di frame — Adi
      // mendengarkan).
      // KOREKSI KAMERA Fase 2: sideOffset default 0,28 (kamera
      // x -3,42) menabrak pagar yard b3 (c11m0) — kamera harus
      // x > -2,07. sideOffset 1,8 (kamera x -1,90).
      // KOREKSI Fase 2c (qa_occlusion): 1,8 masih gagal — eye ray
      // (0,1 m barat center) menyerempet sudut timur-laut pagar
      // (z -9,65, 0,01 m di dalam garis pagar) di akhir shot
      // (dist 3,0 = kamera paling selatan). sideOffset 2,0
      // (kamera x -1,70): eye ray menyeberangi garis pagar di
      // z -9,83 (0,17 m di utara ujung pagar).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 3.0, fov: 46, headHeight: 1.05, sideOffset: 2.0, progress: u, t: f });
    case 7:
      // S7 Kang Udin CU pertanyaan (f530-611): L5 (CELAH 3) — "Kalian
      // percaya saya?" — CU ketat, Kang Udin menatap LANGSUNG ke
      // kamera (breaking fourth wall, menantang penonton memilih
      // percaya atau tidak). L5 diucapkan di awal S7; sisa S7 + S8
      // adalah jeda sunyi SENGAJA (tatapan + berdiri) sebelum pergi —
      // punch-nya di tatapan, bukan durasi.
      // KOREKSI KAMERA Fase 2: sideOffset -1,4 menaruh kamera
      // x -5,10 — ray ke Kang Udin masuk lewat dinding selatan b2
      // (z -10,07). Sama seperti S5: "sisi berlawanan" = kamera
      // UTARA [-2,5,1,35,-13,5], fov 34 (lebih ketat dari S5) —
      // menatap kamera tetap terbaca (billboard menghadap kamera).
      return driftCam(
        fullCam({ pos: [-2.5, 1.35, -13.5], look: [-3.7, 1.0, -11.2], fov: 34 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 Kang Udin berdiri (f611-659, 1,6 dtk): L5 ekor (sunyi di
      // akhir pertanyaan) — Kang Udin berdiri dari bangku, menepuk
      // lutut, berbalik ke arah jalan. Gerakan berdiri = keputusan
      // menyerah yang difilmkan, bukan dinarasikan.
      return driftCam(
        fullCam({ pos: [-0.6, 1.6, -8.5], look: [-2.6, 1.0, -11.0], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 Kang Udin menjauh ke gelap (f659-745): L6 narator VO mulai
      // — "Kang Udin pergi, langkahnya menjauh ke gelap." — wide dari
      // belakang (staging intent "back"): Kang Udin berjalan menjauh
      // ke jalan gelap, kamera menghadap TIMUR (cross-axis). Satu
      // langkah per ~0,5 dtk, gait ~2 Hz, strideX normal.
      return driftCam(
        fullCam({ pos: [-2.1, 1.6, -9.0], look: [-0.1, 1.2, -13.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 Adi sendirian MS (f745-832): L6 berlanjut — "Adi tinggal
      // sendirian, di bawah lampu pos ronda." — MS Adi duduk sendirian
      // di bangku, keranjang kerupuk di sampingnya; pos ronda kosong
      // di sebelahnya (kursi Kang Udin yang ditinggalkan terlihat).
      return driftCam(
        fullCam({ pos: [-0.3, 1.5, -8.3], look: [-2.9, 0.9, -11.0], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 Adi CU (f832-911): L7 — "[whispers] Kang... jangan pergi.
      // Saya sendirian." — CU Adi, suara pelan ke arah jalan (bukan
      // ke kamera); mata mengikuti Kang Udin yang sudah hilang di
      // gelap.
      // KOREKSI KAMERA Fase 2 (qa_occlusion): sideOffset default
      // 0,28 (kamera x -2,62) hanya 0,2 m dari pagar yard b3 (c11m0)
      // — tepi subjek (-0,7 m lateral) terpotong pagar. sideOffset
      // 1,0 (kamera x -1,90): 0,54 m di timur pagar.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: 1.0, progress: u, t: f });
    case 12:
      // S12 Lampu sodium (f911-998): L8 narator VO mulai — "Lampu pos
      // ronda itu satu-satunya yang nyala di kampung malam ini." —
      // kamera tilt-up ke kap lampu sodium di ATAS pos ronda; cahaya
      // kuning turun ke bawah (bukan dari tanah). Lampu + kap HARUS
      // bertekstur (logam berkarat + kaca), bukan bola cahaya polos.
      // KOREKSI KAMERA Fase 2 (qa_sightline): kamera lama
      // ([-2,1,1,4,-9,0]) ray-nya menembus atap b2 (c8m22,
      // y 2,37..2,57) — kepala lampu (y 2,8) hanya 0,23 m di atas
      // atap, jadi sightline dari bawah SELALU menyerempet atap.
      // Kamera Fase 2 [2,2,2,0,-6,5] (tinggi, di timur jalan): ray
      // 0,13 m di atas atap, 0,32 m di timur tiang shelter, di atas
      // pagar (y 2,0–2,8 > 1,09) — klaim "lampu bersih di frame".
      // KOREKSI Fase 2c (qa_occlusion): center ray lolos tapi chin
      // ray model gate (0,15 m di bawah look point, y 2,65)
      // menyentuh sudut atas atap (2,57). Kamera naik ke y 2,2 +
      // look ke y 2,9 (tepi atas kap lampu): chin ray 0,11 m di
      // atas atap.
      // KOREKSI INTEGRASI pre-viz R2 (pv_950, 2026-12-11, MUS):
      // klaim Fase 2/2c SALAH di piksel — kap lampu TIDAK terlihat
      // dari [2,2,2,2,-6,5]: kap (y 2,8) tergantung 0,04 m DI
      // BAWAH bidang atap shelter (2,84 di x -3,6) dan ray dari
      // tenggara menyerempet tepi timur atap; yang terlihat hanya
      // teplok (tak menyala) + pantulan hangat di seng. Gate
      // (raycast titik) tidak menangkap ini — mata menangkapnya.
      // PERCOBAAN GAGAL: kamera tepat di selatan [-3,6,2,0,-8,5]
      // — ray DITABRAK geometri rumah b2 di 2,08 m (qa_occlusion /
      // qa_sightline FAIL, preflight 36 -> 34). Jadi selatan lurus
      // TERTUTUP b2.
      // Kamera baru RENDAH dari tenggara [0,0,1,3,-7,0], look
      // LAMPU_POS: ray naik CURAM (1,5 m per 5,9 m) — lewat 0,31 m
      // di BAWAH tepi selatan atap (z -10,225, y 2,37 vs atap 2,68)
      // dan 0,26 m di bawah bidang atap sampai ke kap; kap
      // terlihat dari BAWAH (sesuai brief "tilt-up"), bukan dari
      // samping atap. Tiang (x -2,75) 1,06 m di utara ray — bersih.
      return driftCam(
        fullCam({ pos: [0.0, 1.3, -7.0], look: [-3.6, 2.8, -11.5], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 Wide kampung gelap (f998-1084): L8 berlanjut — "Yang lain
      // gelap semua." — RE-AIM TERUKUR Fase 2 (lihat header re-anchor):
      // kamera asli ([-4,0,1,8,-9,5] -> [3,0,1,2,-14,0], menghadap
      // timur) menaruh lampu sodium 46–71 derajat off-axis — lampu
      // TIDAK masuk frame, padahal shot ini menuntut "hanya lampu pos
      // ronda yang menyala di tepi kiri frame". Kamera baru di jalan
      // ([-1,0,1,8,-7,0]) menghadap barat-laut ([-2,9,1,2,-14,8]):
      // lampu ~14 derajat kiri sumbu (tepi kiri frame), dinding gelap
      // b2/b3 + kebun gelap di frame, vista jauh di utara. Cross-axis
      // tetap terpenuhi S9 (timur) + S23 (selatan); shots.md "S13
      // menghadap timur" jadi basi — sinkronisasi ke story agent.
      return driftCam(
        fullCam({ pos: [-1.0, 1.8, -7.0], look: [-2.9, 1.2, -14.8], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 Adi MCU tasbih dari saku (f1084-1195): L9 mulai — "[sighs]
      // Tasbih ini dari kemarin di saku saya." — Adi mengeluarkan
      // tasbih coklat dari saku kemeja BIRU; tangan + saku di tepi
      // bawah frame, kepala Adi tetap di frame.
      // KOREKSI KAMERA Fase 2c (qa_occlusion WARN): kamera default
      // (x -2,62) lolos hard gate tapi tepi subjek (-0,7 m lateral)
      // terpotong pagar yard b3 di frame akhir (f1194, kamera
      // terdekat setelah push). sideOffset 1,0 (kamera x -1,90) —
      // sama seperti S11/S18/S24, deterministik bersih.
      // KOREKSI FIX6 (proof set cloud s_1139, koordinator + MUS):
      // klaim Fase 2c SALAH di piksel — speakerCloseShot sideOffset
      // 1,0 (kamera [-1,9,0,87,-8,54], RENDAH) menaruh tiang
      // tenggara shelter (-2,63,-10,4) TEPAT di tengah wajah Adi —
      // wajah DIBELAH tiang (mata kiri + senyum di kiri tiang, pipi
      // kanan di kanan tiang); bilah sandaran lewat di garis rambut.
      // Kamera baru TINGGI dari tenggara [0,0,1,6,-8,6] (fov 42,
      // MCU): ray ke wajah lewat 0,41 m di timur tiang; dari
      // ketinggian ini sandaran jatuh di bawah/di belakang wajah
      // seperti di S1 (s_55: wajah Adi utuh); tangan + saku tetap di
      // tepi bawah frame (kamera menunduk). Sudut ~40 derajat dari
      // S15 (timur) = kontras nyata.
      return driftCam(
        fullCam({ pos: [0.0, 1.6, -8.6], look: [-2.9, 0.95, -11.0], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 Adi CU tangan + tasbih (f1195-1305): L9 berlanjut — "Saya
      // simpan terus, nggak berani lihat lagi." — tighter CU tangan
      // Adi memegang tasbih, sisi berlawanan dari S14; butiran kayu
      // BERTEKSTUR mulai terbaca.
      // KOREKSI KAMERA Fase 2: sideOffset -1,0 (kamera x -3,90)
      // menempel pagar yard b3 (c11m0) — ray menembus pagar 0,16 m
      // dari lensa. Barat TIDAK ADA ruang kamera (dinding b2).
      // "Sisi berlawanan" = kamera UTARA [-2,8,1,25,-13,4] (di utara
      // shelter, timur garis atap b2): ray ke Adi 0,13 m di barat
      // tiang lampu, 0,21 m di barat tiang shelter — klaim "wajah +
      // tasbih tetap terbaca (billboard menghadap kamera)".
      // KOREKSI INTEGRASI pre-viz R2 (pv_1250, 2026-12-11, MUS):
      // klaim Fase 2 SALAH di piksel — kamera utara menembak
      // MENEMBUS sandaran bangku (sisi UTARA, tinggi 0,98 m;
      // mata Adi duduk 0,95 m): mata + alis + tangan + tasbih
      // TERSEMBUNYI di balik bilah sandaran, hanya mulut + rambut
      // yang terlihat lewat celah. Gate (raycast titik tengah
      // kepala) lolos karena ray tengah lewat celah — mata tidak
      // diukur gate.
      // PERCOBAAN GAGAL: "sisi berlawanan" BARAT-DAYA via
      // speakerCloseShot sideOffset -1,0 (kamera [-3,9,0,87,-8,8])
      // — barat TIDAK ADA ruang kamera (peringatan Fase 2 itu
      // BENAR): kamera berjalan MASUK ke AABB pagar yard b3
      // (c11m0, x -3,78..-2,82) dan sightline ditabrak pagar
      // 0,33 m dari lensa (qa_occlusion / qa_sightline FAIL,
      // preflight 36 -> 34). Barat-daya TERTUTUP pagar.
      // Kamera baru sisi TIMUR (jalan timur, x +0,3): ray ke Adi
      // lurus ke barat (z -11,0) — pagar b3 di selatan ray (ujung
      // utara z -9,66), tiang lampu 0,5 m di utara ray, sandaran
      // 0,2 m di utara ray (di BELAKANG Adi dari sisi ini),
      // keranjang 0,6 m di selatan ray. "Sisi berlawanan" dari S14
      // (tenggara) = timur: ayunan sudut ~70°, kontras kuat.
      // Wajah + dua tangan + tasbih bersih, latar dinding shelter.
      return driftCam(
        fullCam({ pos: [0.3, 1.05, -11.0], look: [-2.9, 0.85, -11.0], fov: 38 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 CU tasbih di tangan (f1305-1397): L10 narator VO (RECALL)
      // — "Tasbih itu pertama kali jatuh di mana ya?" — CU tasbih di
      // genggaman Adi yang terangkat ke arah lampu; butiran + simpul
      // tali terbaca. Pengecualian recall tuning v5 (tanya episode
      // lalu secara eksplisit — diizinkan).
      // KOREKSI KAMERA Fase 2 (qa_occlusion): offset [0,1,0,3,1,2]
      // menaruh kamera x -2,80 — 0,02 m dari pagar yard b3 (c11m0),
      // tepi frame terpotong pagar. Offset [0,5,0,3,1,2] (kamera
      // x -2,40): 0,42 m di timur pagar, ray ke tasbih menyeberangi
      // garis pagar di utara ujung pagar (z -10,41 < -9,66).
      // KOREKSI FIX6 (proof set cloud s_1351, koordinator + MUS):
      // klaim Fase 2 SALAH di piksel — kamera [-2,4,1,05,-9,4]
      // menaruh tiang/pintu gelap di tepi kanan frame yang memakan
      // ~40% kanan wajah Adi (mata kanan tidak terlihat) DAN tasbih
      // (subjek shot ini) TIDAK TERLIHAT sama sekali di mid-frame.
      // Akar tasbih: tasbih 3D visible=false di S16 (hanya S17/S19);
      // yang ada di S16 adalah HeldProp 2D di tangan kanan Adi (cabang
      // sit toon.ts: tangan terangkat ke depan setinggi dada, di sisi
      // kanan badan) — dari kamera tenggara-rendah, tangan itu jatuh
      // DI BELAKANG tiang tepi kanan frame. Kamera baru TIMUR (pola
      // R2 S15/S21): offset [3,4,0,2,0,3] dari target dada/tangan
      // [-2,9,0,85,-10,9] → kamera [0,5,1,05,-10,6], look ke dada —
      // tiang shelter + tiang lampu jatuh 0,5 m di utara/selatan ray,
      // sandaran di belakang Adi; wajah utuh + tangan + tasbih 2D
      // masuk frame (verifikasi pre-viz). AUDIT 2026-12-11: offset
      // timur 3,4 → 2,0 (kamera [-0,9,1,05,-10,6], sudut timur FIX6
      // sama, lebih dekat) — S15→S16 tadinya [SHOT_TOO_SIMILAR]
      // (size x1.04, angle 5°); kini qa_shot_contrast 0 weak PASS,
      // qa_occlusion tidak bertambah, qa_breakdown PASS.
      // macroInsertShot
      // dipertahankan (keluarga macro untuk CAMERA_ENTROPY).
      return driftCam(
        fullCam(macroInsertShot({ target: [-2.9, 0.85, -10.9], offset: [2.0, 0.2, 0.3], fov: 36 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 MACRO manik ujung — HURUF R (f1397-1489, 3,1 dtk, TANPA
      // KATA di 1 dtk pertama macro): L11 narator VO — "Huruf itu
      // sudah terbaca sebagian. Sisanya masih buram." — macro manik
      // ujung tasbih DI BAWAH LAMPU: inisial R kecil mulai terbaca
      // (PERTAMA KALI di serial ini — Ep1–Ep2 masih buram). Huruf R
      // HARUS terbaca di crop 2x (verifikasi pre-viz/stills); fokus
      // DoF 7.0 tepat di manik (bukan di belakangnya — residual R1-4
      // penutup: fokus 1,55 m di belakang subjek).
      // KOREKSI KAMERA Fase 2: offset [-0,3,0,25,1,0] menaruh kamera
      // [-3,2,1,0,-9,6] DI DALAM garis pagar yard b3 (c11m0) — lensa
      // di antara tiang pagar (gate lolos karena origin-inside, tapi
      // tiang bisa jadi blur besar di tepi frame render). Offset
      // [-0,3,0,25,0,8]: kamera z -9,8 (0,14 m di UTARA ujung pagar),
      // sudut barat dipertahankan (beda dari S19 yang dari timur).
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], 0.75, TASBIH_POS[2]], offset: [-0.3, 0.25, 0.8], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 18:
      // S18 Adi CU (f1489-1545): L12 (CELAH 2) mulai — "Kalian baca
      // nggak hurufnya?" — Adi menatap kamera, tasbih terangkat di
      // tangan; pertanyaan ke penonton (karakter boleh bertanya —
      // bukan narator yang membacakan deduksi).
      // KOREKSI KAMERA Fase 2 (qa_occlusion): kamera S11 yang sama
      // (sideOffset default) gagal di S11 — S18 lolos hanya karena
      // fase sway. sideOffset 1,0 untuk deterministik lolos.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: 1.0, progress: u, t: f });
    case 19:
      // S19 MACRO R replay (f1545-1599): L12 berlanjut — "Ini huruf
      // R." — macro replay dari sudut BERBEDA (komposisi S17 diputar
      // ~30°): manik ujung + huruf R, cahaya lampu dari atas. Replay
      // supaya penonton MENGENALI huruf yang sama dari dua sudut
      // (clue readability — bukan satu frame kebetulan).
      // FIX 2026-12-11 (MUS, anti-laziness [CAMERA_ENTROPY] + mystery
      // [CLUE_2_REFRAMES]): shot ini memang orbit sejak Fase 2
      // ("komposisi S17 diputar ~30°") tapi kameranya macro statis —
      // keluarga ke-4 (orbit_arc) TIDAK terhitung karena gate membaca
      // nama fungsi di story.ts, dan reframe S17→S19 tidak terhitung
      // beda keluarga. orbitArcShot() adalah gerakan yang sama: start
      // = posisi macro S19 lama (offset [0,35,0,2,1,1] → radius 1,15,
      // startDeg 17,6°) — frame awal IDENTIK — lalu berputar +30° ke
      // TIMUR (menjauhi pagar barat) selama shot. drift/push dipertahankan.
      // (CATATAN: jangan tulis nama helper macro di blok case ini —
      // cameraFamily qa_mystery membaca blok case mentah termasuk
      // komentar, dan macro dicek SEBELUM orbit.)
      return driftCam(
        fullCam(orbitArcShot({ center: [TASBIH_POS[0], 0.75, TASBIH_POS[2]], radius: 1.15, height: 0.2, startDeg: 17.6, endDeg: 47.6, progress: u, fov: 42 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 20:
      // S20 Adi MS + lampu (f1599-1680): L13 narator VO — "Satu huruf
      // sudah kebaca. Pemiliknya belum ketemu." — MS: Adi di bawah,
      // lampu sodium di atas dalam satu frame (dua elemen makna
      // tersirat: anak + cahaya). Narator TIDAK menyebut "R itu
      // Ratna" — hanya fakta + celah terbuka.
      return driftCam(
        fullCam({ pos: [-0.1, 1.5, -8.0], look: [-3.1, 1.6, -11.2], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 Adi CU whispers (f1680-1775): L14 — "[whispers] R...
      // siapa yang punya huruf ini?" — CU ketat, Adi berbisik ke
      // tasbih (bukan ke kamera); dia TIDAK tahu R itu siapa — hanya
      // tahu hurufnya R. Sisi berlawanan dari S18.
      // KOREKSI KAMERA Fase 2: sideOffset -1,4 (kamera x -4,30)
      // menaruh kamera di barat pagar/dinding — sama seperti S15:
      // "sisi berlawanan" = kamera UTARA [-2,8,1,25,-13,4], fov 36.
      // KOREKSI INTEGRASI pre-viz R2 (pv_1727, 2026-12-11, MUS):
      // sama seperti S15 — kamera utara menembak menembus sandaran
      // bangku: mata Adi tersembunyi di balik bilah, hanya mulut
      // yang terlihat; shrug + tasbih tidak terbaca. Barat-daya
      // juga TERTUTUP (pagar b3, lihat S15). Kamera baru sisi
      // TIMUR [0,6,1,0,-10,6] (sedikit selatan-timur dari S15 —
      // beda sudut + fov 36): sandaran di belakang Adi, wajah +
      // shrug + tasbih bersih.
      return driftCam(
        fullCam({ pos: [0.6, 1.0, -10.6], look: [-2.9, 0.9, -11.0], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 22:
      // S22 Wide pos ronda malam (f1775-1850): L15 narator VO mulai —
      // "Besok jam tujuh malam, sidang warga." — wide: Adi kecil di
      // bawah lampu pos ronda, bangku kosong Kang Udin, jalan gelap.
      // Deadline Hari 3 jam 19:00 diingatkan (fakta lama dari Ep1,
      // bukan fakta baru).
      return driftCam(
        fullCam({ pos: [0.4, 1.7, -7.0], look: [-3.3, 1.2, -11.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S23 Wider menghadap selatan (f1850-1913): L15 berlanjut —
      // "Yang Adi pegang cuma satu huruf." — wider dari utara
      // menghadap SELATAN (cross-axis): pos ronda + Adi + jalan gelap
      // memanjang; satu lampu melawan gelap.
      // RE-AIM TERUKUR Fase 2 — [BEND_UNFILMED] (qa_floor_plan):
      // kamera lama ([-1,1,1,7,-13,5] -> [-2,1,1,2,-8,0]) look
      // point-nya berhenti di z -8,0 — bend (z 6,1) memang masuk
      // frame secara geometris, tapi gate menuntut look point mencapai
      // bend (look.z >= bendAt-2 = 4,1) atau berdiri di side leg.
      // Kamera baru mundur ke ujung utara jalan ([0,1,7,-20]) dan
      // look point diarahkan KE MULUT TIKUNGAN ([-5,1,0,6,0] — di atas
      // side leg, x -15,47..-1,5): look.z 6,0 >= 4,1, disjunct 2
      // gate terpenuhi. Adi tetap di frame (7 derajat off-axis),
      // lampu 12 derajat off-axis (tepi kiri — "satu lampu melawan
      // gelap"), mulut tikungan x -1,5..-8 di frame (8/6 derajat).
      // Sightline ke Adi/lampu bersih dari atap b2 (ray lewat
      // x -1,26/-1,65 di z -16,1; eave b2 sampai x -2,90).
      // KOREKSI Fase 2b (qa_sightline): look [-5,1,0,6,0] ray-nya
      // menembus badan b5 (gh_..._b5, x -8,18..-2,97, z -3,71..1,24)
      // di 16,58 m. Kamera digeser barat ke [-1,5,1,7,-20] + look ke
      // [-2,0,1,0,6,0] (mulut tikungan timur): ray lewat 0,54–0,67 m
      // di TIMUR dinding b5 (x -2,48 full-box); disjunct 3 gate
      // tetap terpenuhi (look.z 6,0 >= 4,1). Adi 7,7 derajat
      // off-axis, lampu 12,8 derajat — tetap di frame.
      return driftCam(
        fullCam({ pos: [-1.5, 1.7, -20], look: [-2.0, 1.0, 6.0], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 24:
      // S24 Adi MCU menatap kamera (f1913-1995): L16 (CTA) mulai —
      // "Huruf ini milik siapa?" — Adi menatap LANGSUNG ke kamera
      // (fourth wall); tasbih di tangan terangkat ke arah lampu.
      // KOREKSI KAMERA Fase 2 (qa_occlusion): kamera S11 yang sama
      // (sideOffset default) gagal di S11 — S24 lolos hanya karena
      // fase sway. sideOffset 1,0 untuk deterministik lolos.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: 1.0, progress: u, t: f });
    case 25:
      // S25 Adi CU tighter (f1995-2071): L16 berlanjut — "Kalau kalian
      // tahu, bilang ke saya." — tighter CU, sisi berlawanan; kalimat
      // terakhir berdialog. 1 pertanyaan, menunjuk bukti yang sudah
      // ada (huruf R), tanpa fakta baru.
      // KOREKSI KAMERA Fase 2: sideOffset -1,0 (kamera x -3,90)
      // menempel pagar yard b3 (c11m0) — ray menembus pagar 0,16 m
      // dari lensa + tiang c11m0 memotong wajah. Sama seperti S15:
      // "sisi berlawanan" = kamera UTARA [-2,8,1,25,-13,4], fov 34
      // (lebih ketat — CU tighter penutup sebelum freeze).
      // KOREKSI INTEGRASI pre-viz R2 (pv_2033, 2026-12-11, MUS):
      // sama seperti S15/S21 — kamera utara menembak menembus
      // sandaran bangku: mata Adi tersembunyi di balik bilah, hanya
      // mulut yang terlihat; tasbih di tangan tidak terbaca.
      // Barat-daya juga TERTUTUP (pagar b3, lihat S15). Kamera baru
      // sisi TIMUR [0,2,1,1,-11,3] (fov 34 — CU tighter tetap):
      // sandaran di belakang Adi, wajah + tasbih bersih.
      return driftCam(
        fullCam({ pos: [0.2, 1.1, -11.3], look: [-2.9, 0.9, -11.0], fov: 34 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 26:
      // S26 FREEZE Adi + lampu (f2071-2114, 1,4 dtk, TANPA KATA —
      // ekor sunyi 5,0 dtk setelah kata terakhir f1964: S24-ekor 31f +
      // S25 76f + S26 43f):
      // freeze Adi duduk di bangku di bawah lampu pos ronda, tasbih
      // di tangan, kampung gelap di sekeliling. Pertanyaan L16
      // menggantung — ruang tebak penonton (tuning v5). Last frame
      // SEBELUM episode berikutnya = anak + satu lampu (tesis episode
      // dalam satu shot).
      return parallaxRevealShot({
        subject: [ADI_POS[0], 1.0, ADI_POS[2]],
        startPos: [-0.3, 1.5, -8.3],
        endPos: [0.5, 1.5, -8.3],
        progress: u,
        fov: 46,
        t: f,
      });
    default:
      return fullCam({ pos: [-0.3, 1.77, -8.0], look: [-3.1, 1.2, -11.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-0.3, 1.77, -8.0], look: [-3.1, 1.2, -11.0], fov: 40 });
}
