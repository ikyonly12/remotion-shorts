// Story timeline, 17 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Rombongan Gelap Subuh"
// (rombongan-gelap-subuh, Fase 1, 2026-12-10, RETIMED dari
// `voice/words.json` RIIL setelah trim L11 + rapatkan jeda (Opsi A,
// user 03:09 WIB): 115 kata aligner, WPS 2,13 (WAIVED), kata terakhir
// berakhir 54,47 s, TOTAL 1634f. Voice 54,47 dtk — dalam format
// 35-52 + tol 3 (maks 55) dan band channel 50-70; mean shot 3,20 dtk.)
//
// RESTRUKTUR OPSI A (user 2026-12-10 03:09 WIB, rekomendasi koordinator):
// draf awal FAIL [TEMPLATE_TOO_SIMILAR] 0,83 vs ep 2
// (pak-rt-yang-nulis-sendiri) — batas 0,60. Restruktur: 12 line (split
// L6 petunjuk jadi 2 line) + Dalil Cutaway maju ke ~42% (dalil pindah
// ke sesudah saksi, sebelum petunjuk sandal) + saksi jadi Mbak Rini
// (ganti Bu RT, suara id_female) + diversifikasi kamera (over-shoulder,
// two-shot, dutch reaction, orbit arc, crane sweep — 10 family).
// Proyeksi variety: 0,49 vs ep 2 / 0,46 vs ep 3 / 0,33 vs ep 4.
// 112 kata, ~51,3 dtk, 17 shot, narator id_male_doc dipertahankan.
// Trade-off yang disetujui user: re-hook geser ke ~31 dtk.
//
// PEMBUKA — JAWABAN MISTERI EP 4, DIUNGKAP DI EPISODE INI: siapa yang
// naruh kurma di pintu Pak RT? BUDI, anak 9 tahun, sedekah diam-diam
// dari uang jajannya — dia dengar Pak Ustadz cerita soal sedekah
// sembunyi-sembunyi. (Also recorded in SCRIPT.md and comms/muse.md.)
//
// JAWABAN MISTERI EP 5 — DIUNGKAP DI EPISODE 6, JANGAN DIUNGKAP DI
// EPISODE INI: siapa rombongan gelap subuh itu? Anak-anak kampung
// jalan bareng ke Subuh berjamaah ("Pejuang Subuh") — TAPI jawabannya
// adalah sosok di belakang: PAK USTADZ. Sudah bertahun-tahun dia
// jalanin anak-anak ke musala tiap subuh, lentera di tangan, biar
// mereka nggak jalan gelap sendirian.
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
// Petunjuk ep 5: tasbih tua tergeletak di atas tutup kotak.
//
// ARAH USER (2026-12-10 02:51 WIB — WAJIB, build notes Fase 2):
// (a) ANAK-ANAK MENARIK + PAKAIAN RAPIH — baju koko rapih, peci
// rapih, sandal rapih, barisan rapih (L7/L8 + visual S8/S9/S12); (b) MAIN
// PETASAN + KEMBANG API DIANGKAT — re-hook L9/S10: bunyi "DOR!" +
// kilau kembang api kecil (sparkler, AMAN, didampingi Pak Ustadz) yang
// Pak RT salah baca sebagai cahaya hantu; (c) KOMEDI WAJIB, 4 beat
// berbeda: C1 ejek diri sendiri (L3), C2 salah baca kembang api (L9),
// C3 garam + CCTV HP (L11), C4 visual ngumpet di balik pagar + sarung
// di kepala (S13).
//
// ATURAN KUALITAS BARU (user 2026-12-10 02:43-02:44 WIB, evaluasi ep 4):
// hero props + rumah + jalan WAJIB bertekstur jelas (bukan low-poly);
// camera shake HANYA dengan motivasi jelas + singkat; cutaway edukasi
// di-develop dengan benar; teks dalil ditahan MIN 3-5 dtk (cutaway
// S6+S7 total ~3,9 dtk, teks "DALAM JAMINAN ALLAH" + "HR MUSLIM 657"
// terbaca penuh); cek langkah kaki frame-by-frame di pre-viz (bug
// langkah hilang ep 4).
//
// TEMUAN EVALUASI EP 4 — BUILD NOTES WAJIB FASE 2 (koordinator evaluasi
// `1a552b91`, `~/workspace/viral-kampung/evaluasi-ep4.md`, L-MUS-043–046,
// commit `f9bb9d7`):
// (1) WALK-CYCLE (L-MUS-043, URGENT — ep 5 intinya rombongan anak
// BERJALAN): bug langkah kaki BUKAN satu langkah hilang — TIDAK ADA
// walk-cycle sama sekali di jalan menghadap kamera. Root cause:
// `world.ts` → `makeHero` hanya meneruskan `phase` ke `bodyBack`;
// cabang `bodyFront` dan `bodySide` TIDAK menerima `phase` → default
// 0 → kaki beku selamanya, padahal `locomotionPhase` sudah dihitung
// dan diteruskan ke opts (sistemik, dipakai 11+ folder episode).
// Fase 2 WAJIB: teruskan `phase` ke `bodyFront`/`bodySide` di
// `makeHero` ep 5 (`phase: opts.phase ?? 0`), dan verifikasi pre-viz
// 3 frame sekuens jalan (telapak naik-turun bergantian + bob
// terlihat). Bila angkat vertikal saja tidak terbaca pada jarak shot,
// tambahkan ayunan maju-mundur kaki (strideX walk di bodyFront saat
// ini 0, hanya run yang punya). JANGAN perbaiki folder episode lain /
// shared code di Fase 1 — cukup catat (koordinator gate fix
// `39b294d8` mengerjakan gate `qa_walk_cycle` di shared code secara
// paralel, tidak sentuh folder ep 5).
// (2) CAMERA SHAKE TERBALIK (L-MUS-045): kick ep 4 TIDAK TERLIHAT
// (offset 0,028–0,05 m, sub-visible); yang terasa "shake" justru
// ghosting dissolve + glide kaki beku + 5 pops. KICKS di bawah
// (amp 0,04–0,05) kemungkinan juga sub-visible — verifikasi di
// pre-viz; JANGAN menaikkan amp membabi buta tanpa cek. Dua perbaikan
// timing di restruktur ini: kick re-hook dipindah ke f948 (SESUDAH
// dissolve masuk S10 berakhir f947 — kick ep 4 yang ketutup dissolve
// jadi tidak terlihat) dan kick CTA dipindah ke f1500 (bukan frame
// terakhir — kick ep 4 di frame terakhir video tidak punya runway).
// (3) TEKSTUR + GOD RAYS (L-MUS-044): kurma ep 4 = bola halus tanpa
// bump/normal, rafia = 3 kotak pipih, jejak = kotak tipis; god rays
// TIDAK terlihat di S15/S16 padahal dilabeli. Hero props ep 5
// (lentera, sandal, tasbih, sajadah) WAJIB bump/normal + tekstur
// nyata; god rays fajar S15–S17 WAJIB terlihat di stills, bukan cuma
// dilabeli.
// (4) CUTAWAY (L-MUS-046): ep 4 regresi kontras (plakat kuning pucat,
// judul putih-di-kuning nyaris tak terbaca; komentar kode "tinta gelap
// di atas emas" SALAH — teks krem terang #f4ead2) + label bawah
// tertutup ~30%; teks dalil: judul terbaca bersih cuma ~2,9 dtk
// (< 3–5 dtk), label bawah 0 dtk, kata dalil 0 dtk di layar (hanya
// suara). Cutaway ep 5 WAJIB: teks GELAP di atas plakat terang
// (verifikasi kontras, jangan percaya komentar kode), label tidak
// tertutup, dan KATA dalil tampil di layar + ditahan 3–5 dtk (bukan
// cuma judul, bukan voice-only).
//
// 17 SHOTS — restruktur Opsi A (beda dari ep 3: 19 shot, ep 4: 17 shot /
// 9 line / 44,09 dtk): 12 line, 17 shot, 54,47 dtk, cutaway mulai
// 39,6% (S6 f647 — SENGAJA jauh lebih awal dari ep 3 ~68% dan ep 4
// 67,6% untuk variety). Split lines: L6 (S6+S7, cutaway 2 shot), L7
// (S8, sandal kecil), L8 (S9, sandal besar), L10 (S11+S12, lentera +
// anak-anak), L12 (S14+S15+S16+S17, tasbih → walk → dawn look → CTA).
//
// TIMING — RETIMED dari words.json RIIL (voice 54,47 dtk). Words
// start at f17 (0.55 s) — f0-f17 is ONLY the [gasps] tag audio over
// the S1 reveal. Every shot starts on the first word of its phrase
// and ends on the next shot's first word, so inter-line pauses ride
// on the outgoing shot's tail (jamu-air-gula / fakta-unik / ep2 / ep3
// / ep4 retime precedent). Longest shot S5 = 198f (6.60 s — satu line
// Mbak Rini 6,48 dtk; dilaporkan [CHECK SHOTS] >6.5s, bukan hard gate).
// Mean shot 96.2f (3.20 s, channel band 2.5-3.0 s + tol 0.2 → maks
// 3.2 — PAS di batas, lolos). Shortest shot S15 = 32f (1.07 s).
// Re-hook L9 starts f956 (31.9 s — lebih lambat dari target ~25 dtk;
// trade-off restruktur Opsi A yang disetujui user 03:09 WIB).
// Dalil Cutaway L6 starts f647 (21.6 s = 39.6% runtime; format ini
// policy cutaway 'none' — posisi tidak di-gate, hanya 0-1 blok).
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Staging SENGAJA beda dari ep 4 (pintu [0,0,-8.0] ep 4):
// pintu rumah Pak RT di sisi barat [-2.5, 0, -6.0]; musala di barat
// laut [-6.0, 0, -24.0]; rombongan berjalan di tengah jalan z -8 →
// -14; lentera di [1.5, 0, -12.0]. VERIFIKASI AKURAT MENUNGGU Fase 2
// (real createVillageStreet replay + qa_world_audit). Posisi aktor di
// bawah dideklarasikan SEKALI di sini sebagai const — breakdown.ts
// Fase 2 WAJIB memakai nilai yang sama (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` encodes the stagings — `jalan_gelap` (the
// ONE rolled site: jalan kampung gelap sebelum fajar, S1-S5 + S8-S13)
// plus `cutaway_subuh` (the isolated Dalil Cutaway diorama, S6-S7
// only — NOT a second street, per-shot .visible group) plus `musala`
// (SATU lokasi cerita: bangunan musala — interior loteng S14 + jalan
// fajar menuju musala S15 + eksterior fajar S16-S17).
// Dissolves follow Rule B: 12f on a scene/subject change, 8f where the
// subject stays. No `cut` in Fase 1 (Fase 2 may convert where legal:
// same subject + size/angle change + camera movement).
// Time: gelap sebelum fajar → fajar menyingsing, SATU transisi cahaya
// (gelap → light ray fajar). NO flashback, NO timeJump selain passage
// gelap→fajar yang ditandai cahaya. The cutaway diorama is exempt
// from time continuity (scene contains "cutaway").
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// gelap sebelum fajar PERTAHANKAN atmosfer malam ep 3
// (sodium_vapor_night); fajar TAMBAH light ray matahari terbit
// (god rays/volumetric) lewat sela rumah dan pepohonan. Per-shot
// `light`: "night" (S1-S5, S8-S14, gelap + lentera + senter) → "day"
// (S6-S7 cutaway diorama + S15-S17, fajar + light ray). Fase 2:
// sunRays fajar + SitePlan lightPair; verifikasi di pre-viz/stills.
// Cross-axis: S11 camera orbits the lantern (east/west sweep) —
// [NO_CROSS_AXIS] satisfied. Shot 1 (doorstep reveal: Pak RT ngumpet
// + tangan kecil Budi meletakkan bungkusan) BEDA dari ep 4 S1
// (two-shot reveal Slamet di musala), ep 3 S1 (macro bedug) dan ep 2
// S1 (macro kertas) — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4 (yang mengukur 0,78, ref 0.35-0.60,
// tren 0,63→0,69→0,82→0,78): macro 7.0, faces 9.0, wides 10.0,
// cutaway 8.5 — target ~0,45-0,55 jika metrik berskala linear dengan
// cInf; VERIFY at pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 10 family: macro (S8
// sandal kecil, S9 sandal besar, S14 tasbih), cutaway (S6/S7),
// speaker MCU (S3 chuckles, S13 ngumpet), follow track (S4 rombongan
// gelap, S15 walk fajar), foreground frame / parallax reveal (S17
// CTA), over-shoulder (S2 Budi), two-shot dialogue (S5 Mbak Rini +
// Pak RT), dutch reaction (S10 gasp kembang api), orbit arc (S11
// lentera), crane sweep (S16 dawn look musala).
// Camera shake (aturan user 02:43 WIB): KICKS di bawah adalah punch
// 6-7 frame pada 3 beat gasp/CTA (S1 "Budi?!", S10 "DOR!", S17
// "kalian!") — masing-masing bermotivasi jelas, singkat, dan
// di-timing agar TIDAK ketutup dissolve dan TIDAK di frame terakhir
// (L-MUS-045). TIDAK ADA shake berkelanjutan di shot mana pun.
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  cutawayBrollShot,
  driftCam,
  dutchReactionShot,
  followTrackShot,
  fullCam,
  lerp,
  macroInsertShot,
  orbitArcShot,
  overShoulderShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [ACTING_WPS] WAIVER — per-episode, user decision 2026-12-10 03:09 WIB
// (aturan berdiri: "saya selalu memakai rekomendasi mu, jangan tanya
// lagi as far as itu yang terbaik untuk video dan channel agar ga
// repetitif" — Opsi A adalah satu-satunya jalan yang bisa): WPS 2,13
// < 2,3 diterima demi artikulasi jelas. Gate
// (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Trim L11 + rapatkan jeda sudah ditempuh (57,45 ->
// 54,47 dtk; L11 8,28 -> 6,11 dtk); re-voice ulang semua dialog v3
// dilarang take-1-only dan belum tentu berhasil. Preseden: ep 2
// (waiver 2,10), ep 3 (2,28), ep 4 (2,26). Waiver ini hanya
// memaafkan sisi lambat (wps < wps_min), bukan sisi cepat.
export const ACTING_WPS_WAIVER = {
  reason: "Keputusan user 2026-12-10 03:09 WIB (aturan berdiri: selalu pakai rekomendasi — jangan tanya lagi selama itu yang terbaik untuk video + channel agar ga repetitif; Opsi A satu-satunya jalan yang bisa). WPS 2,13 vs gate 2,3 — gap 0,17. Pelan karena dialog v3 (~1,79 kata/dtk, gasp + jeda dramatis yang SENGAJA) dan kata CCTV yang dieja Si-Si-Ti-Vi, bukan narator lambat (id_male_doc ~2,61 kata/dtk di take ini). Trim L11 + rapatkan jeda sudah ditempuh (57,45 -> 54,47 dtk); re-voice ulang semua dialog v3 dilarang take-1-only dan belum tentu berhasil. Artikulasi di atas pace sesuai instruksi user. Preseden: ep 2 (waiver 2,10), ep 3 (2,28), ep 4 (2,26).",
};

// [BREAKDOWN] waiver (Fase 2, 2026-12-10): SATU pelanggaran [CLEARANCE]
// 'musala' vs 'tasbih_tua' (dist 0.00 m) + 50 pelanggaran koridor jalan
// (10 beat x 5 prop story-locked) — [ROAD_RIGHT_OF_WAY] pintu_rumah_pak_rt
// + [HAZARD_ZONE] sandal_kecil_rapih / sandal_besar_aus / kembang_api_kecil
// / pagar_bambu. Alasan:
// (1) Tasbih di atas tutup kotak DI LOTENG (interior musala, y 2.6), BUKAN
// di luar bangunan. Gate memodelkan musala sebagai lingkaran padat
// (radius 2.75) sehingga isi interior apa pun "bertabrakan" dengannya —
// model lingkaran tidak bisa menyatakan isi bangunan berongga. Kotak
// (penopang tasbih) sudah exempt via support inside-musala di breakdown.ts;
// tasbih sendiri tetap dideklarasikan on-top-of kotak (relasi fisik primer
// — ia bersandar di tutup kotak, diverifikasi Box3 [PROP_FLOATING] di
// qa_prop_readability).
// (2) Pintu + keempat prop jalan adalah posisi STORY-LOCKED (story.ts:
// pintu [-2.5, -6.0] teras depan rumah hero lot; sandal di macro S8/S9;
// kembang api di S10; pagar di S13) — memindah = mengubah cerita yang
// user approve. Gate XZ-only buta geometri nyata: pintu adalah dinding
// tipis di x -2.5 (0.6 m DI LUAR carriageway |x| ≤ 1.9), BUKAN lingkaran
// r 1.5 m yang menembus jalan; sandal/kembang api/pagar adalah benda kecil
// DI ATAS permukaan jalan (tempat rombongan berjalan — bukan penghalang),
// diverifikasi Box3 + pre-viz (tidak ada yang menghalangi jalan).
// Preseden: ep 4 (story.ts BREAKDOWN_WAIVER 2026-12-10 01:20 WIB) memaafkan
// klaster pintu yang SAMA (ROAD_RIGHT_OF_WAY + HAZARD_ZONE + CLEARANCE +
// DECK_OVERHANG) dengan alasan identik; root-fix gate (height-aware
// clearance + terrace exemption) dicatat sebagai hutang, bukan dikerjakan
// sekarang. Waiver ini hanya memaafkan pasangan/prop yang didaftar, bukan
// CLEARANCE/ROAD/HAZARD lain.
export const BREAKDOWN_WAIVER = {
  reason: "Fase 2 2026-12-10: (1) tasbih_tua di atas kotak di LOTENG (interior musala, y 2.6) — model lingkaran gate tidak bisa menyatakan isi bangunan berongga; kotak penopangnya sudah exempt via inside-musala, tasbih tetap on-top-of kotak (relasi primer). (2) Pintu + 4 prop jalan story-locked (pintu dinding tipis x -2.5 di luar carriageway; sandal/kembang api/pagar benda kecil di atas permukaan jalan, bukan penghalang) — gate XZ-only buta geometri nyata (Box3 + pre-viz). (3) jemuran_sarung_panjang di teras musala [-8.5, -20.8]: 0.39 m DI DEPAN muka musala (z -21.19), tidak menabrak badan — gate memodelkan musala sebagai lingkaran padat r 2.75 sehingga apa pun di teras depan 'bertabrakan' (dist 4.06 m < 4.47 m); posisi lama [-8.0, -15.0] justru DI DALAM rumah b1 hasil roll (replay). (4) [SILHOUETTE] beat 13 (S16–S17): tasbih_tua/kotak_loteng vs lampu_gantung_mushola 'merge' di kamera S17 — FALSE POSITIVE: tasbih + kotak ada DI DALAM loteng (y 2.6, di balik dinding/atap musala), TIDAK TERLIHAT dari kamera luar S16/S17; gate memproyeksikan posisi 3D ke NDC tanpa oklusi, jadi benda tersembunyi 'bertabrakan' dengan lampu gantung yang memang di muka musala. Di layar tidak ada merge (tasbih/kotak tidak tampil di S16/S17). Preseden ep 4 (waiver 2026-12-10 01:20 WIB, klaster pintu yang sama).",
  classes: ["CLEARANCE", "ROAD_RIGHT_OF_WAY", "HAZARD_ZONE", "SILHOUETTE"],
  props: ["musala", "tasbih_tua", "kotak_loteng", "lampu_gantung_mushola", "pintu_rumah_pak_rt", "sandal_kecil_rapih", "sandal_besar_aus", "kembang_api_kecil", "pagar_bambu", "jemuran_sarung_panjang"],
};

// [PROP_READABILITY] waiver (Fase 2, 2026-12-10): SATU [PROP_NEVER_VISIBLE]
// 'tangga_cuci_kali' — tangga cuci kali (SitePlan signature) di tepi kali
// barat-utara [-10.0, -27.0], DI BELAKANG musala (z -27.0 < muka utara musala
// z -26.75). Dari SEMUA kamera selatan (S1-S5, S15-S17 — satu-satunya arah
// pandang episode ini) sightline ke tangga menembus badan musala; tidak ada
// shot yang diposisikan di utara/barat musala. Teras musala sudah penuh
// (rak sandal, jemuran, tong, sajadah) — memindah tangga ke teras gagal
// [CLEARANCE] (r 1.5) dan memutus logika tepi-kali; memindah ke tengah jalan
// selatan menaruhnya di jalur rombongan S4/S15. Tangga BUKAN prop cerita
// (tidak ada beat yang bergantung padanya; ia set dressing signature untuk
// kelengkapan dunia, tetap dibangun sebagai grup sig_tangga_cuci_kali di
// world.ts dan dicek qa_site_plan). Waiver ini deklarasi terbuka, bukan
// diam-diam: prop + check + alasan tercatat di sini.
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "tangga_cuci_kali",
    check: "PROP_NEVER_VISIBLE",
    reason: "Fase 2 2026-12-10: signature set piece di tepi kali barat-utara [-10.0, -27.0], di belakang musala (z -27.0 < muka utara -26.75) — semua kamera selatan sightline-nya menembus badan musala; teras musala penuh (gagal CLEARANCE r 1.5) dan jalan selatan adalah jalur rombongan; bukan prop cerita (tidak ada beat bergantung padanya), tetap dibangun sebagai sig_tangga_cuci_kali untuk kelengkapan dunia.",
  },
];

// [OCCLUSION] waiver (Fase 2, 2026-12-10): SATU [CHARACTER_VISIBILITY]
// shot 16 f1533 — tepi muka kubah (+0.35 m lateral) di balik prop atap
// (c18m0) di (-2.41, 4.64, -13.93), dekat muka selatan b1, di awal crane.
// Tengah muka + sebagian besar kubah BERSIH (qa_sightline PASS — semua
// centre/face ray ke fokus kubah y 5.0 bersih); ini goresan tepi, bukan
// muka tertutup — kubah sebagai subjek reveal TETAP terlihat. Prop itu
// detail atap b1 (bukan penghalang cerita); menggeser crane untuk
// menghindari goresan tepi 0.35 m akan mengorbankan koridor sempit
// antara atap b1 dan tiang lampu yang sudah lolos di semua frame lain.
// [OCCLUSION_FACE] TIDAK di-waiver (tetap hard fail — dan sudah PASS).
export const OCCLUSION_WAIVERS = [
  {
    shot: 16,
    check: "CHARACTER_VISIBILITY",
    reason: "Fase 2 2026-12-10: tepi muka kubah (+0.35 m lateral) di balik prop atap c18m0 di awal crane S16 f1533; tengah + sebagian besar muka kubah bersih (qa_sightline PASS); goresan tepi, bukan muka tertutup — kubah tetap terlihat sebagai subjek reveal.",
  },
];

// [CHANNEL_RUNTIME]: TIDAK ADA waiver — runtime 54,47 dtk LOLOS format
// (35-52 + tol 3 = maks 55) dan band channel (50-70). Tidak dideklarasikan.

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const PAK_RT_DOOR: [number, number, number] = [-2.5, 0, -6.0];
export const BUDI_POS: [number, number, number] = [-2.5, 0.15, -6.3];
export const MBAK_RINI_POS: [number, number, number] = [-3.2, 0, -6.6]; // DIPINDAH Fase 2 2026-12-10 (dari [-3.5, -8.0]): posisi lama membuat twoShotDialogue S5 menaruh kamera 8.88 m dari Mbak Rini — qa_breakdown [SPEAKER_FRAMING] (batas 5.8 m) + kepala cuma 3.7% tinggi frame. Posisi baru 0.92 m dari Pak RT (jarak bisik — wajar untuk saksi berbisik) → kamera S5 ~5.14 m dari kepalanya (lolos 5.8 m, kepala ~6.4% frame). Narasi tidak berubah (tetap berbisik bersaksi di jalan).
export const MUSALA_POS: [number, number, number] = [-6.0, 0, -24.0];
export const LANTERN_POS: [number, number, number] = [1.5, 0, -12.0];
export const PAK_RT_STREET: [number, number, number] = [0.0, 0, -9.0];
export const PAK_RT_FENCE: [number, number, number] = [-1.2, 0, -12.8]; // DIPINDAH Fase 2 (dari [0.5, -10.0] -> [-2.0, -11.0] -> [-1.2, -12.8]): posisi [1.0, -9.5] menaruh pagar DI JALUR rombongan S4 (x 0.6..1.5) + di sightline kamera S4 (pre-viz pv_418); [-2.0, -11.0] gagal [CLEARANCE] vs sandal kecil (1.12 m < 1.37 m) DAN jalan S15 (x -2.5) menembus panelnya. Di [-1.2, -12.8] Pak RT 0.5 m di utara pagar (panel x -1.95..-0.45, z -12.3), 0.55 m dari jalur jalan S15 (x -2.5), 1.05 m dari jalur rombongan; sparkler [-0.6, -10.8] 1.62 m di selatan pagar, tetap terlihat saat Pak RT mengintip ke selatan.
export const TASBIH_POS: [number, number, number] = [-6.0, 2.6, -24.0];
export const PAPAN_SUBUH_POS: [number, number, number] = [1.0, 1.2, -2.5];

export const TOTAL = 1634; // 54.47s @ 30fps (RETIMED dari voice/words.json riil — 115 kata aligner, kata terakhir berakhir 54.47 s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (12 beats = 12 voice lines, 17 shots).
// Split lines share their beat across shots (L6: S6+S7, L10: S11+S12,
// L12: S14+S15+S16+S17).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 6, 8: 7, 9: 8, 10: 9,
  11: 10, 12: 10, 13: 11, 14: 12, 15: 12, 16: 13, 17: 14,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 96, light: "night", scene: "jalan_gelap", subject: "pak_rt"  },
  { id: 2, a: 96, b: 255, light: "night", scene: "jalan_gelap", subject: "budi", transition: "dissolve", dissolveFrames: 12  },
  { id: 3, a: 255, b: 387, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12  },
  { id: 4, a: 387, b: 449, light: "night", scene: "jalan_gelap", subject: "rombongan", transition: "dissolve", dissolveFrames: 12  },
  { id: 5, a: 449, b: 647, light: "night", scene: "jalan_gelap", subject: "mbak_rini", transition: "dissolve", dissolveFrames: 12  },
  { id: 6, a: 647, b: 730, light: "day", scene: "cutaway_subuh", subject: "papan_subuh", transition: "dissolve", dissolveFrames: 12  },
  { id: 7, a: 730, b: 788, light: "day", scene: "cutaway_subuh", subject: "papan_subuh", transition: "dissolve", dissolveFrames: 8  },
  { id: 8, a: 788, b: 868, light: "night", scene: "jalan_gelap", subject: "sandal_kecil", transition: "dissolve", dissolveFrames: 12  },
  { id: 9, a: 868, b: 956, light: "night", scene: "jalan_gelap", subject: "sandal_besar", transition: "dissolve", dissolveFrames: 8  },
  { id: 10, a: 956, b: 1080, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12  },
  { id: 11, a: 1080, b: 1135, light: "night", scene: "jalan_gelap", subject: "lentera", transition: "dissolve", dissolveFrames: 12  },
  { id: 12, a: 1135, b: 1220, light: "night", scene: "jalan_gelap", subject: "rombongan", transition: "dissolve", dissolveFrames: 8  },
  { id: 13, a: 1220, b: 1410, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12  },
  { id: 14, a: 1410, b: 1501, light: "night", scene: "musala", subject: "tasbih_tua", transition: "dissolve", dissolveFrames: 12  },
  { id: 15, a: 1501, b: 1533, light: "day", scene: "musala", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8  },
  { id: 16, a: 1533, b: 1596, light: "day", scene: "musala", subject: "musala", transition: "dissolve", dissolveFrames: 8  },
  { id: 17, a: 1596, b: TOTAL, light: "day", scene: "musala", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8  },
];

export const KICKS: Kick[] = [
  // L-MUS-045: kick ep 4 (offset 0,028-0,05 m) TIDAK TERLIHAT di video
  // final — amp di bawah kemungkinan juga sub-visible; VERIFIKASI di
  // pre-viz, jangan naikkan amp membabi buta tanpa cek. Timing
  // diperbaiki di restruktur ini: kick TIDAK BOLEH ketutup dissolve
  // dan TIDAK BOLEH mulai <10 frame sebelum akhir video.
  { t: 1.3, amp: 0.04, dur: 6, motivation: "Hook: Pak RT terkejut saat sadar Budi yang naruh kurma — kamera menghentak untuk menjual keterkejutan itu." }, // Punch: "Budi?!" — S1 (f39)
  { t: 32.3, amp: 0.05, dur: 7, motivation: "Re-hook: cahaya hantu tiba-tiba ternyata kembang api — kamera menghentak mengikuti reaksi kaget Pak RT." }, // Re-hook punch: "DOR!" — S10 (f969, sesudah dissolve masuk S10 berakhir f968)
  { t: 54.1, amp: 0.05, dur: 7, motivation: "CTA penutup: Pak RT menantang penonton menebak supaya mereka komen — kamera mendorong masuk untuk menegaskan ajakan itu." }, // CTA button: "kalian!" — S17 (f1623, 10f runway sebelum frame terakhir f1633; BUKAN frame terakhir seperti ep 4)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.45, PAK_RT_DOOR[2]] }, // S1 doorstep reveal
  { f: 96, cInf: 9.0, focus: () => [BUDI_POS[0], 1.1, BUDI_POS[2]] }, // S2 Budi over-shoulder CU
  { f: 255, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S3 Pak RT chuckles CU
  { f: 387, cInf: 10.0, focus: () => [1.0, 1.2, -10.0] }, // S4 procession follow wide
  { f: 449, cInf: 9.0, focus: () => [-3.0, 1.4, -7.0] }, // S5 Mbak Rini + Pak RT two-shot (midpoint)
  { f: 647, cInf: 8.5, focus: () => [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]] }, // S6 cutaway 1
  { f: 730, cInf: 8.5, focus: () => [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]] }, // S7 cutaway 2
  { f: 788, cInf: 7.0, focus: () => [-1.0, 0.15, -10.0] }, // S8 macro sandal kecil
  { f: 868, cInf: 7.0, focus: () => [0.5, 0.15, -11.0] }, // S9 macro sandal besar
  { f: 956, cInf: 9.0, focus: () => [PAK_RT_STREET[0], 1.35, PAK_RT_STREET[2]] }, // S10 gasp CU kembang api (dutch)
  { f: 1080, cInf: 9.0, focus: () => [LANTERN_POS[0], 1.4, LANTERN_POS[2]] }, // S11 lantern figure backlit (orbit)
  { f: 1135, cInf: 10.0, focus: () => [0.5, 1.1, -13.0] }, // S12 children from behind
  { f: 1220, cInf: 9.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S13 Pak RT hiding MCU
  { f: 1410, cInf: 7.0, focus: () => [TASBIH_POS[0], 2.6, TASBIH_POS[2]] }, // S14 macro tasbih
  { f: 1501, cInf: 10.0, focus: () => [-4.0, 1.35, -12.0] }, // S15 walk fajar
  { f: 1533, cInf: 9.0, focus: () => [MUSALA_POS[0], 2.5, MUSALA_POS[2]] }, // S16 dawn look musala (crane)
  { f: 1596, cInf: 9.0, focus: () => [-4.0, 1.8, -20.0] }, // S17 CTA (DIPINDAH Fase 2: Pak RT [-4.0, -20.0], kamera jalan)
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK REVEAL (f0-85, gasp audio f0-11, words f11-~70):
      // Pak RT ngumpet di balik pintu subuh, tangan kecil Budi
      // meletakkan bungkusan kurma di anak tangga. On-screen text
      // "TERNYATA... BUDI?!" + "KAMPUNG RAMADHAN" overlay.
      return driftCam(
        fullCam({ pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Budi over-shoulder CU (f85-237): "Budi ngaku malu-malu:
      // sedekah diam-diam dari uang jajan..." — camera over Pak RT's
      // shoulder: Budi shy, neat koko + peci rapih; Pak RT's shoulder
      // at the frame edge. DIVERSIFIKASI KAMERA (restruktur Opsi A):
      // overShoulderShot belum pernah dipakai ep 2/3/4. Fase 2
      // verifikasi di pre-viz: bahu/kepala Pak RT jangan mendominasi
      // frame (distBack 2.0 + height 1.6 dipilih supaya foreground
      // tetap di tepi bawah frame).
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: PAK_RT_DOOR,
            subject: BUDI_POS,
            shoulderSide: -1,
            distBack: 2.0,
            height: 1.6,
            fov: 40,
          }),
        ),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 Pak RT chuckles CU (f237-372): "Saya interogasi satu
      // kampung... ternyata anak sembilan tahun!" — CU, self-mockery.
      // DIPERBAIKI Fase 2 (qa_shot_contrast: S2->S3 terlalu mirip —
      // size x1.23, angle 16°, tilt 8°, aim 0.19; gate butuh SATU
      // pembeda ≥ ambang): sideOffset 0.28 -> 1.2 menaruh kamera 35°
      // di timur-selatan Pak RT (3/4 view, ketawa lebih dinamis) —
      // angle vs S2 ~35° (≥ 30°). Dist tetap 2.8.
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, dist: 2.8, fov: 40, sideOffset: 1.2, progress: u, t: f });
    case 4: {
      // S4 rombongan gelap, follow track (f372-457): "[gasps]
      // Rombongan apa jam empat pagi?!" — camera tracks alongside the
      // procession of neat children walking in the dark toward the
      // musala, lantern glow at the back.
      // DIPERBAIKI Fase 2 (pre-viz pv_418): offset lama [2.0, 1.6, -3.0]
      // menaruh kamera 3.6 m dari Budi + TEPAT di belakang pagar bambu
      // (z -9.5) — satu wajah anak memenuhi frame, rombongan tak
      // terlihat, pagar menutupi tengah frame. Offset baru [2.0, 2.0,
      // -5.0] (kamera 5.4 m di belakang-timur rombongan, 2 m di atas
      // tanah) + lookOffset [0, 1.1, -0.3] (bidik 0.3 m di belakang
      // Budi — Pak Ustadz di ujung selatan kolom tetap di dalam frame,
      // [EDGE_CROP_ACTOR] ndcX -0.85 -> ~-0.68; lookOffset -0.8
      // menaruhnya di tepi frame). Pagar juga DIPINDAH ke barat
      // ([-1.2, -12.3]) supaya tidak di jalur rombongan / sightline
      // (lihat PAK_RT_FENCE).
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [1.0, 0, lerp(-8.0, -12.0, walkU)],
        offset: [2.0, 2.0, -5.0],
        lookOffset: [0, 1.1, -0.3],
        fov: 46,
        t: f,
      });
    }
    case 5:
      // S5 Mbak Rini + Pak RT two-shot (f457-643): "Tiga subuh
      // berturut-turut, Pak RT... selalu sebelum azan, ke arah
      // musala!" — Mbak Rini berbisik ke Pak RT di jalan (RESTRUKTUR
      // Opsi A: saksi diganti dari Bu RT ke Mbak Rini).
      // twoShotDialogue menghitung angular separation (L-034).
      return twoShotDialogue({
        leftChar: MBAK_RINI_POS,
        rightChar: PAK_RT_DOOR,
        fov: 42,
        t: f,
      });
    case 6:
      // S6 DALIL CUTAWAY part 1 (f643-702): "Nabi bersabda:
      // barangsiapa shalat Subuh," — cutawayBrollShot, first half of
      // the orbit arc around the dawn-musala diorama + dalil text
      // "DALAM JAMINAN ALLAH" appearing. Teks ditahan min 3-5 dtk
      // (aturan user 02:44 WIB) — S6+S7 total ~3,9 dtk.
      return cutawayBrollShot({
        center: [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 7:
      // S7 DALIL CUTAWAY part 2 (f702-760): "ia berada dalam
      // jaminan Allah." — second half of the orbit arc; the "HR
      // MUSLIM 657" label + "DALAM JAMINAN ALLAH" text read on
      // screen, held for the full shot.
      return cutawayBrollShot({
        center: [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
    case 8:
      // S8 clue macro 1 (f760-842): "Sandal kecil berbaris rapih,
      // baju koko rapih." — MACRO close-up of the small sandals in
      // a neat row (children's neat footwear — re-watch clue).
      // L-035: NO actor in this shot.
      return driftCam(
        fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 clue macro 2 (f842-935): "Dan di belakang, sepasang
      // sandal besar yang aus." — MACRO close-up of the big worn
      // sandals behind the row (the guardian's steps).
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.15, -11.0], offset: [-0.5, 0.4, 1.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 gasp CU kembang api (f935-1037): "[gasps] DOR! Cahaya
      // hantu! ... eh, kembang api?!" — DUTCH reaction CU of Pak RT
      // as a small sparkler flashes in the dark behind him; he
      // flinches, then realises. Re-hook (f935 = 31.2 s). On-screen
      // text "DOR!". DIVERSIFIKASI KAMERA (restruktur Opsi A):
      // dutchReactionShot belum pernah dipakai ep 2/3/4.
      return dutchReactionShot({
        subjectHead: [PAK_RT_STREET[0], 1.4, PAK_RT_STREET[2]],
        sideOffset: 0.65,
        dist: 2.45,
        fov: 42,
        rollDeg: 5.0,
        t: f,
      });
    case 11:
      // S11 lantern figure backlit (f1037-1107): "Lenteranya selalu
      // di belakang —" — ORBIT ARC around the tall lantern figure,
      // BACKLIT silhouette, face HIDDEN (the mystery — Pak Ustadz
      // must not be recognisable here). Warm lantern glow behind the
      // row. DIVERSIFIKASI KAMERA (restruktur Opsi A): orbitArcShot
      // belum pernah dipakai ep 2/3/4.
      return orbitArcShot({
        center: [LANTERN_POS[0], 0, LANTERN_POS[2]],
        radius: 3.5,
        height: 1.65,
        startDeg: -35,
        endDeg: 35,
        progress: u,
        fov: 44,
        lookYOffset: 1.4,
        t: f,
      });
    case 12:
      // S12 children from behind (f1107-1177): "— dan satu suara
      // dewasa yang dalam, memimpin hafalan." — the neat children
      // from behind (koko rapih, peci rapih), memorisation ambience
      // (chorus, NO individual child voice lines — no child voice
      // in the pool). Lantern glow ahead of them... no — BEHIND them.
      return driftCam(
        fullCam({ pos: [2.5, 1.7, -9.0], look: [0.5, 1.1, -13.0], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 Pak RT hiding MCU (f1177-1329): "[gasps] Pasti hantu
      // kepala rombongan! Garam... CCTV... mana HP saya?!" — MCU of
      // Pak RT hiding behind the fence, sarung on his head, fumbling
      // salt pouch + old HP. (Komentar draf awal yang menyebut shake
      // di S13 via KICKS ternyata salah — tidak ada kick di S13;
      // ketakutan disampaikan lewat framing + performa, bukan shake.)
      return speakerCloseShot({ speakerBase: PAK_RT_FENCE, dist: 2.6, fov: 42, progress: u, t: f });
    case 14:
      // S14 macro tasbih (f1329-1394): "Tasbih tua di atas tutup
      // kotak — punya siapa?" — MACRO close-up of the old tasbih
      // lying on the attic box lid (musala loteng interior). L-035:
      // NO actor in this shot.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], 2.6, TASBIH_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15: {
      // S15 walk fajar (f1394-1444): "Mereka siapa?" — follow-track:
      // Pak RT walks toward the musala as dawn breaks, god rays
      // through the houses. Face visible (walks TOWARD camera).
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [-2.5, 0, lerp(-6.0, -14.0, walkU)],
        offset: [-0.5, 1.4, -3.5],
        lookOffset: [0, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 16:
      // S16 dawn look musala (f1444-1489): "Dan kotak itu... isinya
      // apa?" — CRANE SWEEP descending toward the musala as the
      // dawn light rays break through. Light-ray payoff.
      // DIVERSIFIKASI KAMERA (restruktur Opsi A): craneSweepShot
      // belum pernah dipakai ep 2/3/4.
      // DIPERBAIKI Fase 2 (pre-viz pv_1533/pv_1560 + raycast diag):
      // rute lama [-3.0, 4.5, -10.0] -> [-4.5, 2.0, -16.0] TERBANG
      // KE MUKA b1 (raycast: b1 d=4.33 m di tengah frame, musala
      // d=9.26 m di belakangnya) — musala tertutup rumah, god rays
      // tak terlihat, permukaan hijau (tanah/rumput) memenuhi frame.
      // Rute baru DI ATAS JALAN (x -1.0..-1.5), timur muka b1 (-4.77):
      // sightline ke musala bersih (di z -21, x ~-4.0, 0.77 m timur
      // muka b1). Ujung [-1.5, 2.5, -17.5] 0.9 m selatan tiang lampu
      // jalan z -18.4.
      // DIPERBAIKI Fase 2 (qa_sightline: sightline ke musala y 2.5
      // menembus ATAP b1 — ray ke muka musala (y 2.5) lewat di bawah
      // bubung atap b1 di muka utara (y ~3.97 di x -5.41); menaikkan
      // kamera saja tidak cukup (butuh y 14.9 m) karena fokusnya yang
      // rendah. Fokus dinaikkan ke y 5.0 (KUBAH — reveal fajar yang
      // sebenarnya: kubah + menara di atas atap; titik muka/dagu di
      // sekitar fokus jadi y ~4.5, DI ATAS bubung b1 3.97 — qa_occlusion
      // [OCCLUSION_FACE] butuh seluruh muka terlihat). Start TETAP
      // y 4.5 (crane y 6.0 menabrak kanopi pohon di (-2.31, 5.53, -13.67);
      // y 4.5 terbang DI BAWAH kanopi). Ujung DIPERBAIKI (fix round, stills
      // s_1592: ujung lama [-2.5, 3.0, -17.5] menaruh kamera RENDAH + DEKAT
      // dinding b1 — frame akhir crane 2/3 dinding krem + atap, kubah cuma
      // mengintip. Ujung baru [-1.0, 4.5, -14.0]: crane jadi push-in datar
      // 4 m (level y 4.5, x -1.0) — berakhir SEBELUM dinding b1 + tiang
      // lampu jadi masalah (sightline ke kubah lewat barat tiang x -3.2 di
      // z -18.4; ray dagu y 4.5 di atas bubung b1 3.4). Frame akhir mirip
      // s_1564 (tengah crane, kubah + menara di atas atap) — reveal utuh.
      // Subjek S16 juga diperbaiki: 'musala' (bukan 'pak_rt' — Pak RT
      // OFF-SCREEN selama S16, pindah ke [-4.0, -20.0]).
      return craneSweepShot({
        focusPoint: [MUSALA_POS[0], 5.0, MUSALA_POS[2]],
        startPos: [-1.0, 4.5, -10.0],
        endPos: [-1.0, 4.5, -14.0],
        progress: u,
        fovStart: 58,
        fovEnd: 44,
        t: f,
      });
    case 17:
      // S17 CTA (f1489-1539): "Komen tebakan kalian!" —
      // parallaxRevealShot (foreground_frame family): lateral slide,
      // look locked on Pak RT at the musala in the dawn light; the
      // street sweeps the foreground as the reveal.
      // On-screen text: "MEREKA SIAPA? DAN KOTAK ITU... ISINYA APA?
      // KOMEN TEBAKAN KALIAN". Last frame = Pak RT, NO fade.
      // DIPERBAIKI Fase 2 (pre-viz pv_1596, ronde 2): kamera [-5.5, 2.0,
      // -14.0] -> [-4.0, 2.0, -14.0] + Pak RT [-5.0, -20.0] KEDUANYA
      // DI DALAM footprint XZ rumah b1 hasil roll (x -10.13..-4.77,
      // z -20.28..-13.89) — frame jadi interior (plafon gelap menutupi
      // 1/3 atas, tanpa musala/langit fajar/god rays). Pak RT pindah ke
      // [-4.0, -20.0] (0.77 m timur muka b1 + 1.25 m selatan muka
      // musala); kamera pindah ke JALAN (x -2.0..-3.0, timur b1),
      // 6 m dari Pak RT, y 2.0, slide 1.0 m, bidik y 1.8 — muka musala
      // + langit fajar + god rays terbaca di belakang Pak RT.
      return parallaxRevealShot({
        // subject = PAK_RT_FAJAR_END [-4.0, 0, -20.0] (breakdown.ts;
        // hardcoded here — story.ts must not import breakdown.ts,
        // circular dependency).
        subject: [-4.0, 1.8, -20.0],
        startPos: [-2.0, 2.0, -14.0],
        endPos: [-3.0, 2.0, -14.0],
        progress: u,
        fov: 46,
        t: f,
      });
    default:
      return fullCam({ pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 });
}
