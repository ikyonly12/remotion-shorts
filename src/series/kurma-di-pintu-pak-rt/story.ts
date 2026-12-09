// Story timeline, 17 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Kurma di Pintu Pak RT"
// (kurma-di-pintu-pak-rt, Fase 1 RESTRUKTUR Opsi A, 2026-12-09, TIMED from
// the stitched `voice/words.json` — id_male_warm narrator take (5 lines,
// single take) + kept dialog audio (Pak RT / Pak Slamet, id_male take):
// 99 aligner words (95 per script), last word ends 44.09 s, 2.26 w/s gate).
//
// PEMBUKA — JAWABAN MISTERI EP 3, DIUNGKAP DI EPISODE INI: siapa yang
// mukul bedug jam 2 pagi? PAK SLAMET latihan tabuh bedug diam-diam
// tiap malam buat bangunin sahur pas Ramadan — dia malu ngaku, soalnya
// dulu ketukannya pernah diketawain warga berantakan. (Also recorded
// in SCRIPT.md and comms/muse.md.)
//
// JAWABAN MISTERI EP 4 — DIUNGKAP DI EPISODE 5, JANGAN DIUNGKAP DI
// EPISODE INI: siapa yang naruh kurma di pintu Pak RT? BUDI, anak
// 9 tahun, sedekah diam-diam dari uang jajannya.
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
// Petunjuk ep 4: kertas pembungkus kurma = SOBEKAN buku catatan lama
// + coretan "1. … 2. …" kayak potongan checklist.
//
// [ACTING_WPS] FAIL 2026-12-09 — Gate (scripts/qa_voice_acting.py):
// 2.26 < 2.3 (99 kata / 44.09 dtk, span 43.74 dtk). Re-voice SEKALI
// narator id_male_warm (take 1, tanpa retake) TIDAK cukup: warm ~2,67
// kata/dtk di line narator vs id_male ~2,71 — proyeksi 2,44 di tugas
// ternyata keliru (kalibrasi 2,9–3,9 tidak terbukti di take ini);
// dialog v3 yang dipertahankan tetap pelan (29 kata, gasp/sighs/
// chuckles + jeda dramatis). SESUAI TUGAS: BERHENTI setelah satu
// re-voice — JANGAN loop re-voice, JANGAN fake hijau, JANGAN waive
// diam-diam, TIDAK ADA deklarasi ACTING_WPS_WAIVER di sini. Keputusan
// (waiver preseden ep 2/3, potong kata lagi, atau opsi lain) menunggu
// parent/user. Checks lain gate ini LOLOS: narrator emotion tempo
// spread 15,4% (target ≥14%), max gap 0,73 dtk (gasp, bukan dead air),
// pauses + pace + vocalization OK. RT terverifikasi dari words.json
// baru: 3 token "RT" utuh ("RT", "RT'.", "RT," — sama seperti take
// lama) — respell "Er-Te" bekerja. Mix PENDING (menunggu keputusan
// suara final).
//
// KEPUTUSAN 2026-12-09 23:27 WIB (user, "gas yang terbaik aja bos"):
// DUAL WAIVER Opsi A — ACTING_WPS_WAIVER (2,26) + CHANNEL_RUNTIME_WAIVER
// (44,1 dtk) dideklarasikan di bawah; mekanisme waiver runtime dibangun
// seperti WPS (scripts/lib/variety_rules.mjs, preseden commit 85fcda4).
//
// 17 SHOTS — RESTRUKTUR Opsi A (user approved 2026-12-09 23:10 WIB):
// potong L2 (narrator callback "Banyak yang nebak hantu...") + L4
// (Pak RT garam sia-sia) → 9 line, 95 kata. Shot yang dihapus HANYA
// yang melayani line itu: old S2 (wide musala, L2) + old S5 (garam MCU,
// L4). Dua split variety Fase 1 DIPERTAHANKAN: pengakuan Slamet (S2+S3)
// dan jalan Pak RT (S15+S16). Hasil variety: VERIFIKASI dengan
// qa_story_variety setelah file ini (lihat bawah).
//
// TIMING — REAL (from the stitched `voice/words.json`, warm take +
// kept dialog). Words start at f11 (0.35 s) — f0-f11 is ONLY the
// [gasps] tag audio over the S1 reveal (no words in S1's first 11f).
// Every shot starts on the first word of its phrase and ends on the
// next shot's first word, so inter-line pauses ride on the outgoing
// shot's tail (jamu-air-gula / fakta-unik / ep2 / ep3 retime
// precedent). Split lines cut at the phrase boundary (L2 "jadi" f175,
// L3 "bungkusan" f331, L5 "Bu" f568, L7 "jejak" f827, L8 "salah" f991,
// L9 "'satu..." f1176 + "kayak" f1226 + "Isinya" f1264). Longest shot
// S13 = 117f (3.90 s, under the 6.5 s shot-length cap); mean shot
// 77.8f (2.59 s, channel band 2.5-3.0 s). Shortest shot S16 = 38f
// (1.27 s). Re-hook L6 starts f648 (21.6 s, target ~25 s — 3,4 dtk
// LEBIH AWAL karena 2 line dipotong; catat). Dalil Cutaway L8 starts
// f894 (29.8 s = 67.6% runtime, format window 40-80%).
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Musala di hero lot (pembuka 2 pagi — staging SAMA dengan
// ep 3 secara cerita, TAPI SitePlan + layout + seed BARU total);
// pintu rumah Pak RT di jalan kampung [0, 0, -8.0]; bungkusan kurma
// di anak tangga pintu [0.5, 0.15, -8.3]. VERIFIKASI AKURAT MENUNGGU
// Fase 2 (real createVillageStreet replay + qa_world_audit). Posisi
// aktor di bawah dideklarasikan SEKALI di sini sebagai const —
// breakdown.ts Fase 2 WAJIB memakai nilai yang sama (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` encodes the stagings — `musala_malam` (the
// ONE rolled site: musala + jalan kampung malam, S1-S3) plus
// `jalan_pagi` (the SAME rolled site di pagi hari: pintu rumah Pak RT
// + jalan kampung subuh→pagi, S4-S11 + S14-S17 — BUKAN seed kedua,
// time passage subuh→pagi ditandai cahaya) plus `cutaway_sedekah`
// (the isolated Dalil Cutaway diorama, S12-S13 only — NOT a second
// street, per-shot .visible group).
// Dissolves follow Rule B: 12f on a scene/subject change, 8f where the
// subject stays. No `cut` in Fase 1 (Fase 2 may convert where legal:
// same subject + size/angle change + camera movement).
// Time: subuh → pagi, SATU transisi cahaya (gelap → light ray pagi).
// NO flashback, NO timeJump selain passage subuh→pagi yang ditandai
// cahaya. The cutaway diorama is exempt from time continuity (scene
// contains "cutaway").
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// subuh PERTAHANKAN atmosfer malam ep 3 (sodium_vapor_night);
// pagi TAMBAH light ray matahari pagi (god rays/volumetric) lewat
// pintu/gang. Per-shot `light`: "night" (S1-S6, 2 pagi + subuh gelap)
// → "day" (S7-S17, pagi + light ray). Fase 2: sunRays pagi +
// SitePlan lightPair; verifikasi di pre-viz/stills.
// Cross-axis: S7 camera north looking SOUTH down the street —
// [NO_CROSS_AXIS] satisfied. Shot 1 (reveal CU: Pak Slamet ketahuan,
// pemukul di tangan) BEDA dari ep 3 S1 (macro bedug) dan ep 2 S1
// (macro kertas) — bukan copy-paste.
// DoF: cInf DIKURANGI ~15% vs episode 3 (yang mengukur 0,82, ref
// 0.35-0.60, tren naik 0,63→0,69→0,82): macro 7.0, faces 9.0,
// wides 10.0, cutaway 8.5 — target ~0,45-0,55 jika metrik berskala
// linear dengan cInf; VERIFY at pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4): macro (S5 kurma, S10 rafia,
// S11 jejak+kurma, S14 sobekan), cutaway (S12/S13), speaker MCU
// (S6 gasp, S9 tepung), follow track (S7 montase, S15 walk),
// foreground frame / parallax reveal (S17 CTA) — 5 families.
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  cutawayBrollShot,
  driftCam,
  followTrackShot,
  fullCam,
  lerp,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [ACTING_WPS] WAIVER — per-episode, user decision 2026-12-09 23:27 WIB
// ("gas yang terbaik aja bos"): WPS 2,26 < 2,3 diterima demi artikulasi jelas.
// Gate (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan
// ini, bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Preseden: ep 2 (waiver 2,10, 2026-12-09 13:08 WIB);
// ep 3 (waiver 2,28, 2026-12-09 20:18 WIB). Waiver ini hanya
// memaafkan sisi lambat (wps < wps_min), bukan sisi cepat.
export const ACTING_WPS_WAIVER = {
  reason: "User approved 2026-12-09 23:27 WIB ('gas yang terbaik aja bos'). WPS 2,26 vs gate 2,3 — gap 0,04. Pelan karena gasp + jeda dramatis yang SENGAJA di dialog v3 (~1,67 kata/dtk), bukan narator lambat (id_male_warm sudah di-probe: ~2,67 kata/dtk di take ini, kalibrasi 2,9-3,9 tidak terbukti; id_male juga dicoba: 2,25). Artikulasi di atas pace sesuai instruksi user.",
};

// [CHANNEL_RUNTIME] WAIVER — per-episode, user decision 2026-12-09 23:27 WIB
// ("gas yang terbaik aja bos"): runtime 44,1 dtk diterima meski di bawah
// band channel 50-70 dtk. Gate (scripts/lib/variety_rules.mjs) melaporkan
// WAIVED dengan alasan ini, bukan PASS diam-diam; band channel 50-70 dtk
// di config/channels.json TIDAK diubah. Alasan: masih di dalam jendela
// format micro_series_cliffhanger (35-52 dtk); riset hook tidak menemukan
// bukti 50-65 dtk mengalahkan 30-45 dtk; similarity — cacat nyata yang
// user minta dijaga — sudah benar-benar diperbaiki (0,73 → 0,37 vs ep 3).
// Waiver ini hanya memaafkan sisi pendek (runtime di bawah band), bukan
// sisi panjang. Mekanisme dibangun seperti WPS (preseden commit 85fcda4).
export const CHANNEL_RUNTIME_WAIVER = {
  reason: "User approved 2026-12-09 23:27 WIB ('gas yang terbaik aja bos'). Runtime 44,1 dtk vs band channel 50-70 dtk — masih di dalam jendela format 35-52 dtk; riset hook tidak menemukan bukti 50-65 dtk mengalahkan 30-45 dtk; similarity sudah diperbaiki 0,73 → 0,37 vs ep 3 (cacat nyata sudah beres); cerita tetap persis yang user approve (9 line, restruktur Opsi A).",
};

// [BREAKDOWN] WAIVER — per-episode, koordinator 2026-12-10 01:20 WIB.
// Mekanisme waiver dibangun mengikuti preseden [CHANNEL_RUNTIME]
// commit bf71b4d / [ACTING_WPS] commit 85fcda4 (lesson L-MUS-042):
// gate (scripts/qa_breakdown.mjs) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; model/threshold gate TIDAK diubah. Scope ketat:
// hanya 4 class di klaster pintu + 6 prop doorstep — pelanggaran di luar
// set itu tetap FAIL. Alasan: 60 pelanggaran = 6 beat (3, 4, 5, 6, 7, 9)
// x 10 pelanggaran IDENTIK, semuanya klaster pintu story-locked
// [0.5,-8.0] (anak tangga = inti cerita yang user approve, restage =
// mengubah cerita). Gate XZ-only buta pemisahan vertikal 1 m (sobekan
// di daun pintu 1,2 m vs tepung di 0,2 m; jarak XZ 0,00 itu BENAR);
// koridor abstrak 3,7 m menutupi anak tangga padahal geometri nyata
// (Box3) lolos semua gate geometri (qa_site_plan, qa_floor_plan,
// qa_world_audit, qa_scene_physics, qa_geometry); pre-viz S4/S5/S9/S14
// terverifikasi area pintu terbaca benar. Perbaikan model gate penuh
// (height-aware clearance + terrace exemption) dicatat sebagai hutang
// root-fix, bukan dikerjakan sekarang (bedah besar, risiko melemahkan
// gate untuk episode lain).
export const BREAKDOWN_WAIVER = {
  reason: "Koordinator 2026-12-10 01:20 WIB: 60 pelanggaran = 6 beat (3, 4, 5, 6, 7, 9) x 10 IDENTIK, klaster pintu story-locked [0.5,-8.0] (anak tangga = inti cerita yang user approve; restage = mengubah cerita). Gate XZ-only buta pemisahan vertikal 1 m (sobekan di daun pintu 1,2 m vs tepung 0,2 m); koridor abstrak 3,7 m vs geometri nyata (Box3) yang lolos semua gate geometri; pre-viz S4/S5/S9/S14 terverifikasi pintu terbaca benar. Root-fix gate (height-aware clearance + terrace exemption) dicatat sebagai hutang, bukan dikerjakan sekarang.",
  classes: ["DECK_OVERHANG", "ROAD_RIGHT_OF_WAY", "HAZARD_ZONE", "CLEARANCE"],
  props: ["pintu_rumah_pak_rt", "bungkus_kurma", "tepung_jejak", "sobekan_checklist", "keset_pintu", "tempayan_air_pintu"],
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const PAK_RT_BASE: [number, number, number] = [3.0, 0, -20.0];
export const PAK_SLAMET_BASE: [number, number, number] = [2.0, 0, -19.0];
export const BEDUG_POS: [number, number, number] = [4.0, 1.2, -21.0];
export const DOOR_POS: [number, number, number] = [0, 0, -8.0];
export const PAK_RT_DOOR: [number, number, number] = [0.5, 0, -8.0];
export const BUNGKUS_POS: [number, number, number] = [0.5, 0.15, -8.3];
export const PAPAN_SEDEKAH_POS: [number, number, number] = [0, 1.2, -1.9];

export const TOTAL = 1323; // 44.10s @ 30fps (REAL from stitched voice/words.json — id_male_warm narrator take + kept id_male/id_bapak dialog: 99 aligner words, 95 script words, 2.26 w/s gate — see header)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (9 beats = 9 voice lines, 17 shots).
// Split lines share their beat across both shots (L2: S2+S3, L3: S4+S5,
// L5: S7+S8, L7: S10+S11, L8: S12+S13, L9: S14+S15+S16+S17).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 5, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 9, 16: 9, 17: 9,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 106, light: "night", scene: "musala_malam", subject: "pak_rt" },
  { id: 2, a: 106, b: 175, light: "night", scene: "musala_malam", subject: "pak_slamet", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 175, b: 271, light: "night", scene: "musala_malam", subject: "pak_slamet", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 271, b: 331, light: "night", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 331, b: 424, light: "night", scene: "jalan_pagi", subject: "bungkus_kurma", transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 424, b: 506, light: "night", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 506, b: 568, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 568, b: 648, light: "day", scene: "jalan_pagi", subject: "bu_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 648, b: 759, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 759, b: 827, light: "day", scene: "jalan_pagi", subject: "tali_rafia", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 827, b: 894, light: "day", scene: "jalan_pagi", subject: "jejak_kaki_kecil", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 894, b: 991, light: "day", scene: "cutaway_sedekah", subject: "papan_sedekah", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 991, b: 1108, light: "day", scene: "cutaway_sedekah", subject: "papan_sedekah", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1108, b: 1176, light: "day", scene: "jalan_pagi", subject: "sobekan_checklist", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1176, b: 1226, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1226, b: 1264, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1264, b: TOTAL, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 3.27, amp: 0.04, dur: 6 }, // Punch: "bedug?!" — S1 (f98)
  { t: 25.18, amp: 0.05, dur: 7 }, // Re-hook punch: "sendiri!" — S9 (f755)
  { t: 44.09, amp: 0.05, dur: 7 }, // CTA button: "kalian!" — S17 (f1323)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 9.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] }, // S1 reveal CU
  { f: 106, cInf: 9.0, focus: () => [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]] }, // S2 Slamet CU
  { f: 175, cInf: 9.0, focus: () => [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]] }, // S3 two-shot ngaku
  { f: 271, cInf: 10.0, focus: () => [PAK_RT_DOOR[0], 1.3, PAK_RT_DOOR[2]] }, // S4 door wide subuh
  { f: 331, cInf: 7.0, focus: () => [BUNGKUS_POS[0], 0.15, BUNGKUS_POS[2]] }, // S5 macro bungkusan kurma
  { f: 424, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.2, PAK_RT_DOOR[2]] }, // S6 gasp CU
  { f: 506, cInf: 10.0, focus: () => [PAK_RT_DOOR[0], 1.3, PAK_RT_DOOR[2]] }, // S7 montase interogasi wide
  { f: 568, cInf: 9.0, focus: () => [0, 1.4, -8.0] }, // S8 CU Bu RT geleng
  { f: 648, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.2, PAK_RT_DOOR[2]] }, // S9 tepung
  { f: 759, cInf: 7.0, focus: () => [0.5, 0.2, -8.3] }, // S10 macro tali rafia
  { f: 827, cInf: 7.0, focus: () => [0.5, 0.2, -8.3] }, // S11 macro jejak + 3 kurma
  { f: 894, cInf: 8.5, focus: () => [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]] }, // S12 cutaway 1
  { f: 991, cInf: 8.5, focus: () => [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]] }, // S13 cutaway 2
  { f: 1108, cInf: 7.0, focus: () => [0.5, 1.2, -8.0] }, // S14 macro sobekan kertas
  { f: 1176, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S15 walk "'satu... dua...'"
  { f: 1226, cInf: 10.0, focus: () => [0.5, 1.35, -10.0] }, // S16 RT menengok musala — FOKUS DI KEPALA PAK RT [0.5, 1.35, -10.0] (fix 2026-12-10): fokus lama [1.5, 2.2, -18.0] ~11,5 m dari kamera sementara RT berhenti ~3,5 m — RT blur, tidak ada subjek tajam (pre-viz pv_1263). Literal (bukan PAK_RT_WALK_END): const itu hidup di breakdown.ts, yang import DARI story.ts — import balik = circular.
  { f: 1264, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S17 CTA
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK REVEAL (f0-106, gasp audio f0-11, words f11-98):
      // two-shot — Pak RT foreground gasping, Pak Slamet behind caught
      // with the bedug mallet in hand, musala dark behind. On-screen
      // text "TERNYATA... PAK SLAMET?!" + "KAMPUNG RAMADHAN" overlay.
      // L-034 DIHITUNG (fix 2026-12-10, bukan tebak): kamera lama
      // [1.2, 1.5, -18.6] fov 44 hanya 0.89 m dari Slamet — kepala
      // Slamet ±15.7° vs half-FOV 12.8° (pre-viz pv_60: satu wajah
      // raksasa memenuhi frame, two-shot tidak terbaca). Kamera baru
      // ditarik ke barat jalan [-0.5, 1.5, -19.0] + fov 54: separasi
      // angular kedua kepala 15.9°, wajah RT 13% / Slamet 20% tinggi
      // frame (gap badan ~6°), bedug center ndc 0.93 (drum kanan
      // sedikit terpotong tepi — konteks, bukan subjek), kontras
      // S1→S2 size x2.04 + angle 54° (gate butuh salah satu).
      return driftCam(
        fullCam({ pos: [-0.5, 1.5, -19.0], look: [2.5, 1.45, -19.5], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Slamet CU (f106-175): "Ketukan saya dulu diketawain..." —
      // CU of Pak Slamet, caught and embarrassed, mallet still in hand.
      // (split: S2 CU lalu S3 two-shot — dua sudut pada satu
      // pengakuan.)
      return driftCam(
        fullCam({ pos: [1.0, 1.5, -17.0], look: [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 two-shot ngaku (f175-271): "...jadi saya latihan diam-diam
      // buat sahur." — Pak Slamet center, Pak RT listening at the
      // frame edge. Wider than the S2 CU (size step felt).
      return driftCam(
        fullCam({ pos: [-0.5, 1.5, -14.5], look: [2.5, 1.42, -19.5], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 4:
      // S4 door wide subuh (f271-331): narrator "Subuh, Pak RT buka
      // pintu —" — wide of Pak RT's door in the pre-dawn dark: the
      // door opens, morning light not yet in. sodium_vapor_night.
      return driftCam(
        fullCam({ pos: [-1.5, 1.8, -5.5], look: [PAK_RT_DOOR[0], 1.3, PAK_RT_DOOR[2]], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 macro bungkusan kurma (f331-424): "...bungkusan kurma,
      // kertas 'Buat Pak RT'." — MACRO close-up of the package on the
      // doorstep: 3 dates, the paper, the colourful raffia string.
      // L-035: NO actor in this shot — Pak RT enters in S8.
      return driftCam(
        fullCam(macroInsertShot({ target: [BUNGKUS_POS[0], 0.15, BUNGKUS_POS[2]], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 gasp CU (f424-506): "[gasps] Kurma? Siapa yang naruh kurma
      // di pintu saya?!" — CU of Pak RT at the door, morning light
      // starting to break. On-screen text "SIAPA YANG NARUH KURMA?"
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -6.0], look: [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]], fov: 40 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 7: {
      // S7 montase interogasi wide (f506-568): narrator "Tiap pagi
      // tiga biji kurma muncul." — follow-track wide: Pak RT walks
      // down the morning street (god rays breaking through the gang)
      // toward the neighbours. Face visible (walks TOWARD camera).
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [0.5, 0, lerp(-6.0, -8.0, walkU)],
        offset: [-0.5, 1.4, -3.5],
        // lookOffset.x +0.15*walkU (fix 2026-12-10, DIHITUNG): pan the look
        // toward the neighbours (+x = camera-left, mbak_rini side) as the
        // track ends — mbak_rini's head-box corner was ndc -1.06 at u=1
        // ([PASSIVE_FRAMING_BOX] L131, masked until the audit waiver let
        // the framing checks run); +0.15 puts her corner at -0.89, u=0
        // unchanged. Pak RT (subject) shifts ~0.1 NDC right at the end.
        lookOffset: [0.15 * walkU, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 8:
      // S8 CU interogasi (f568-648): narrator "Bu RT, Pak Darto, Mbak
      // Rini — bukan semua." — CU of Bu RT shaking her head (Pak RT
      // at the frame edge, out of focus). Non-speaking role.
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -6.5], look: [0, 1.4, -8.0], fov: 38 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 tepung (f648-759): "[chuckles] Tepungnya keinjak... sama
      // saya sendiri!" — MCU of Pak RT looking down at his own
      // flour-covered foot on the doorstep + the small footprints in
      // the flour. Re-hook (f648 = 21.6 s). NUDGE 2026-12-10: dist
      // 2.65 -> 3.2 + fov 42 -> 46 — pre-viz pv_700: tepung + jejak
      // TIDAK terlihat (hanya bungkus mengintip di tepi bawah; tepung
      // 25° di bawah sumbu pandang vs half-FOV 21°). Dengan dist 3.2 /
      // fov 46 tepung di ndc.y -0.77 (u=0) / -0.88 (u=1) — masuk frame
      // bawah, wajah tetap di tengah (ndc.y ~0.11).
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, dist: 3.2, fov: 46, progress: u, t: f });
    case 10:
      // S10 clue macro 1 (f759-827): "Petunjuknya: tali rafia
      // warna-warni, ..." — MACRO close-up of the colourful raffia
      // string (a child's toy string — the re-watch clue).
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.2, -8.3], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 clue macro 2 (f827-894): "...jejak kaki kecil, kurma
      // selalu tiga biji." — MACRO close-up of the small footprints
      // in the flour + the 3 dates, morning light rays across.
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.2, -8.3], offset: [-0.7, 1.5, 1.1], fov: 42 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 DALIL CUTAWAY part 1 (f894-991): "Nabi bersabda: tujuh
      // golongan dinaungi Allah —" — cutawayBrollShot, first half of
      // the orbit arc around the giving hand + shade canopy diorama.
      // Diorama group only (street hidden).
      return cutawayBrollShot({
        center: [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 13:
      // S13 DALIL CUTAWAY part 2 (f991-1108): "salah satunya
      // bersedekah diam-diam, sampai tangan kirinya tak tahu." —
      // second half of the orbit arc; the "HR BUKHARI 1423 · MUSLIM
      // 1031" label + "SEDEKAH DIAM-DIAM" text read on screen.
      return cutawayBrollShot({
        center: [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
    case 14:
      // S14 macro sobekan kertas (f1108-1176): "Kertas pembungkusnya
      // sobekan buku lama —" — MACRO close-up of the torn old paper:
      // aged handwriting, the partial checklist "1. … 2. …".
      // offset z 1.2 -> 1.8 (fix 2026-12-10, DIHITUNG): pull the macro
      // back 0.6 m — Pak RT's crown was ndc y 1.32-1.40 ([PASSIVE_FRAMING_BOX]
      // L131, masked until the audit waiver let the framing checks run;
      // head centre 0.64-0.67, macro only 1.24 m from the paper, crown
      // 0.55 m above the look point); z=1.8 puts the worst corner at 0.90.
      // Paper still fills ~27% of frame height, "1. … 2. …" legible —
      // verify at pre-viz (pv_1150) + cloud stills.
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 1.2, -8.0], offset: [0.1, 0.3, 1.8], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15: {
      // S15 walk "'satu... dua...'" (f1176-1226): follow-track — Pak RT
      // walks holding the torn paper, morning light (god rays).
      // (split: S15 walk lalu S16 medium menengok musala.)
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [0.5, 0, lerp(-8.0, -10.0, walkU)],
        offset: [-0.5, 1.4, -3.5],
        lookOffset: [0, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 16:
      // S16 RT menengok musala (f1226-1264): "kayak potongan
      // checklist." — medium: Pak RT stops, looks up the street
      // toward the musala in the morning light.
      return driftCam(
        fullCam({ pos: [0.5, 1.6, -6.5], look: [1.5, 2.2, -18.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 CTA (f1264-1323): "Isinya apa? Komen tebakan kalian!" —
      // parallaxRevealShot (foreground_frame family): lateral slide
      // ±0.4 m, look locked on Pak RT holding the torn paper; the
      // morning street + musala sweep the foreground as the reveal.
      // On-screen text: "KERTAS INI DARI MANA? ISINYA APA? KOMEN
      // TEBAKAN KALIAN". Last frame = Pak RT + paper, NO fade.
      return parallaxRevealShot({
        subject: [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]],
        startPos: [0.1, 1.5, -6.4],
        endPos: [0.9, 1.5, -6.4],
        progress: u,
        fov: 46,
        t: f,
      });
    default:
      return fullCam({ pos: [1.2, 1.77, -21.8], look: [3.85, 1.2, -21.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.77, -21.8], look: [3.85, 1.2, -21.0], fov: 40 });
}
