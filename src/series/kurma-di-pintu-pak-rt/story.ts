// Story timeline, 19 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Kurma di Pintu Pak RT"
// (kurma-di-pintu-pak-rt, Fase 1, 2026-12-09, TIMED from the real
// ElevenLabs `voice/words.json` — id_male take: 112 aligner words
// (108 per script), last word ends 50.09 s, 2.25 w/s gate).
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
// [ACTING_WPS] PENDING — KEPUTUSAN USER DITUNGGU. Gate
// (scripts/qa_voice_acting.py) FAIL: 2.25 < 2.3 (id_male take,
// 112 kata / 50.09 dtk). Proyeksi sudah diperkirakan di SCRIPT.md
// (dialog v3 36 kata ~1,67 kata/dtk + narator id_male ~2,52).
// JANGAN tambah deklarasi ACTING_WPS_WAIVER di sini sebelum user
// menyetujui — preseden: ep 2 (waiver 2,10, user 2026-12-09 13:08 WIB),
// ep 3 (waiver 2,28, user 2026-12-09 20:18 WIB). Mix PENDING
// (menunggu suara final). WARN [ACTING_FLAT_EMOTION]: narrator emotion
// tempo spread 11% < target 14% — WARN saja, bukan FAIL.
// RT terverifikasi dari words.json: 3 token "RT" utuh (N5 x2, N7 x1)
// — respell "Er-Te" bekerja + regroup kembali ke "RT".
//
// 19 SHOTS — BUKAN 17 (perubahan struktur Fase 1, 2026-12-09 malam):
// qa_story_variety FAIL [TEMPLATE_TOO_SIMILAR] 0.65 vs ep 2
// (pak-rt-yang-nulis-sendiri) pada 17 shot. Dua split ASLI (bukan
// padding angka), preseden ep 3 (0.69 → 0.55 via 2 split): (a) S3+S4
// — pengakuan Pak Slamet dipecah CU ("Ketukan saya dulu diketawain...")
// lalu two-shot ("...jadi saya latihan diam-diam buat sahur."); shot
// S3 lama 181f/6,03 dtk juga terpecah, memperbaiki pacing; (b) S17+S18
// — jalan Pak RT dipecah follow-track ("'satu... dua...'") lalu
// medium menengok musala ("kayak potongan checklist."). Hasil yang
// diharapkan: variety < 0,60 — VERIFIKASI dengan qa_story_variety
// setelah file ini (lihat bawah).
//
// TIMING — REAL (from the real ElevenLabs `voice/words.json`,
// id_male take). Words start at f11 (0.35 s) — f0-f11 is ONLY the
// [gasps] tag audio over the S1 reveal (no words in S1's first 11f).
// Every shot starts on the first word of its phrase and ends on the
// next shot's first word, so inter-line pauses ride on the outgoing
// shot's tail (jamu-air-gula / fakta-unik / ep2 / ep3 retime
// precedent). Split lines cut at the phrase boundary (L3 "jadi" f238,
// L5 "bungkusan" f507, L7 "Bu" f731, L9 "jejak" f994, L10 "—" f1154,
// L11 "—" f1343 + "kayak" f1402 + "Isinya" f1438). Longest shot S15 =
// 125f (4.17 s, under the 6.5 s shot-length cap); mean shot 79.1f
// (2.64 s, channel band 2.5-3.0 s). Shortest shot S17 = 53f (1.77 s).
// Re-hook L8 starts f810 (27.0 s, target ~25 s — 2 dtk telat, masih
// dalam toleransi narasi; catat). Dalil Cutaway L10 starts f1062
// (35.4 s = 70.7% runtime, format window 40-80%).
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
// ONE rolled site: musala + jalan kampung malam, S1-S5) plus
// `jalan_pagi` (the SAME rolled site di pagi hari: pintu rumah Pak RT
// + jalan kampung subuh→pagi, S6-S13 + S16-S19 — BUKAN seed kedua,
// time passage subuh→pagi ditandai cahaya) plus `cutaway_sedekah`
// (the isolated Dalil Cutaway diorama, S14-S15 only — NOT a second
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
// pintu/gang. Per-shot `light`: "night" (S1-S8, 2 pagi + subuh gelap)
// → "day" (S9-S19, pagi + light ray). Fase 2: sunRays pagi +
// SitePlan lightPair; verifikasi di pre-viz/stills.
// Cross-axis: S9 camera north looking SOUTH down the street —
// [NO_CROSS_AXIS] satisfied. Shot 1 (reveal CU: Pak Slamet ketahuan,
// pemukul di tangan) BEDA dari ep 3 S1 (macro bedug) dan ep 2 S1
// (macro kertas) — bukan copy-paste.
// DoF: cInf DIKURANGI ~15% vs episode 3 (yang mengukur 0,82, ref
// 0.35-0.60, tren naik 0,63→0,69→0,82): macro 7.0, faces 9.0,
// wides 10.0, cutaway 8.5 — target ~0,45-0,55 jika metrik berskala
// linear dengan cInf; VERIFY at pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4): macro (S7 kurma, S12 rafia,
// S13 jejak+kurma, S16 sobekan), cutaway (S14/S15), speaker MCU
// (S5 garam, S8 gasp, S11 tepung), follow track (S9 montase, S17
// walk), foreground frame / parallax reveal (S19 CTA) — 5 families.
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

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const PAK_RT_BASE: [number, number, number] = [3.0, 0, -20.0];
export const PAK_SLAMET_BASE: [number, number, number] = [2.0, 0, -19.0];
export const BEDUG_POS: [number, number, number] = [4.0, 1.2, -21.0];
export const DOOR_POS: [number, number, number] = [0, 0, -8.0];
export const PAK_RT_DOOR: [number, number, number] = [0.5, 0, -8.0];
export const BUNGKUS_POS: [number, number, number] = [0.5, 0.15, -8.3];
export const PAPAN_SEDEKAH_POS: [number, number, number] = [0, 1.2, -1.9];

export const TOTAL = 1503; // 50.09s @ 30fps (REAL from voice/words.json — id_male take: 112 aligner words, 2.25 w/s gate; first word starts f11 — f0-f11 is the [gasps] tag audio over the S1 reveal)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (11 beats = 11 voice lines, 19 shots).
// S1+S2 share nothing (S1 = L1 reveal, S2 = L2 callback). Split lines
// share their beat across both shots (L3: S3+S4, L5: S6+S7, L7: S9+S10,
// L9: S12+S13, L10: S14+S15, L11: S16+S17+S18+S19).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 5, 8: 6, 9: 7, 10: 7,
  11: 8, 12: 9, 13: 9, 14: 10, 15: 10, 16: 11, 17: 11, 18: 11, 19: 11,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 102, light: "night", scene: "musala_malam", subject: "pak_rt" },
  { id: 2, a: 102, b: 169, light: "night", scene: "musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 169, b: 238, light: "night", scene: "musala_malam", subject: "pak_slamet", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 238, b: 350, light: "night", scene: "musala_malam", subject: "pak_slamet", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 350, b: 446, light: "night", scene: "musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 446, b: 507, light: "night", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 507, b: 594, light: "night", scene: "jalan_pagi", subject: "bungkus_kurma", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 594, b: 677, light: "night", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 677, b: 731, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 731, b: 810, light: "day", scene: "jalan_pagi", subject: "bu_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 810, b: 921, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 921, b: 994, light: "day", scene: "jalan_pagi", subject: "tali_rafia", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 994, b: 1062, light: "day", scene: "jalan_pagi", subject: "jejak_kaki_kecil", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1062, b: 1154, light: "day", scene: "cutaway_sedekah", subject: "papan_sedekah", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1154, b: 1279, light: "day", scene: "cutaway_sedekah", subject: "papan_sedekah", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1279, b: 1343, light: "day", scene: "jalan_pagi", subject: "sobekan_checklist", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1343, b: 1396, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1396, b: 1438, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1438, b: TOTAL, light: "day", scene: "jalan_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 3.27, amp: 0.04, dur: 6 }, // Punch: "bedug?!" — S1 (f98)
  { t: 30.57, amp: 0.05, dur: 7 }, // Re-hook punch: "sendiri!" — S11 (f917)
  { t: 50.09, amp: 0.05, dur: 7 }, // CTA button: "kalian!" — S19 (f1503)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 9.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] }, // S1 reveal CU
  { f: 102, cInf: 10.0, focus: () => [3.0, 1.3, -21.0] }, // S2 wide musala malam
  { f: 169, cInf: 9.0, focus: () => [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]] }, // S3 Slamet CU
  { f: 238, cInf: 9.0, focus: () => [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]] }, // S4 two-shot ngaku
  { f: 350, cInf: 9.0, focus: () => [PAK_RT_BASE[0], 1.2, PAK_RT_BASE[2]] }, // S5 garam MCU
  { f: 446, cInf: 10.0, focus: () => [PAK_RT_DOOR[0], 1.3, PAK_RT_DOOR[2]] }, // S6 door wide subuh
  { f: 507, cInf: 7.0, focus: () => [BUNGKUS_POS[0], 0.15, BUNGKUS_POS[2]] }, // S7 macro bungkusan kurma
  { f: 594, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.2, PAK_RT_DOOR[2]] }, // S8 gasp CU
  { f: 677, cInf: 10.0, focus: () => [PAK_RT_DOOR[0], 1.3, PAK_RT_DOOR[2]] }, // S9 montase interogasi wide
  { f: 731, cInf: 9.0, focus: () => [0, 1.4, -8.0] }, // S10 CU Bu RT geleng
  { f: 810, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.2, PAK_RT_DOOR[2]] }, // S11 tepung
  { f: 921, cInf: 7.0, focus: () => [0.5, 0.2, -8.3] }, // S12 macro tali rafia
  { f: 994, cInf: 7.0, focus: () => [0.5, 0.2, -8.3] }, // S13 macro jejak + 3 kurma
  { f: 1062, cInf: 8.5, focus: () => [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]] }, // S14 cutaway 1
  { f: 1154, cInf: 8.5, focus: () => [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]] }, // S15 cutaway 2
  { f: 1279, cInf: 7.0, focus: () => [0.5, 1.2, -8.0] }, // S16 macro sobekan kertas
  { f: 1343, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S17 walk "'satu... dua...'"
  { f: 1396, cInf: 10.0, focus: () => [1.5, 2.2, -18.0] }, // S18 RT menengok musala
  { f: 1438, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S19 CTA
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK REVEAL (f0-102, gasp audio f0-11, words f11-98):
      // two-shot — Pak RT foreground gasping, Pak Slamet behind caught
      // with the bedug mallet in hand, musala dark behind. On-screen
      // text "TERNYATA... PAK SLAMET?!" + "KAMPUNG RAMADHAN" overlay.
      // L-034: hitung angular separation SEBELUM kunci kamera di Fase 2;
      // kedua wajah + margin harus muat.
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -18.6], look: [2.5, 1.45, -19.5], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 wide musala malam (f102-169): narrator "Banyak yang nebak
      // hantu... ternyata bukan." — wide of the musala at night: Pak RT
      // + Pak Slamet + the bedug + the dark kampung street.
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -17.5], look: [3.0, 1.3, -21.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 Slamet CU (f169-238): "Ketukan saya dulu diketawain..." —
      // CU of Pak Slamet, caught and embarrassed, mallet still in hand.
      // (19-shot split: S3 CU lalu S4 two-shot — dua sudut pada satu
      // pengakuan.)
      return driftCam(
        fullCam({ pos: [1.0, 1.5, -17.0], look: [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 two-shot ngaku (f238-350): "...jadi saya latihan diam-diam
      // buat sahur." — Pak Slamet center, Pak RT listening at the
      // frame edge. Wider than the S3 CU (size step felt).
      return driftCam(
        fullCam({ pos: [-0.5, 1.5, -14.5], look: [2.5, 1.42, -19.5], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 5:
      // S5 garam MCU (f350-446): "[chuckles] Jadi bukan hantu... saya
      // bawa garam sia-sia!" — speaker MCU on Pak RT (salt pouch in
      // hand, 2D-welded held prop).
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, fov: 42, progress: u, t: f });
    case 6:
      // S6 door wide subuh (f446-507): narrator "Subuh, Pak RT buka
      // pintu —" — wide of Pak RT's door in the pre-dawn dark: the
      // door opens, morning light not yet in. sodium_vapor_night.
      return driftCam(
        fullCam({ pos: [-1.5, 1.8, -5.5], look: [PAK_RT_DOOR[0], 1.3, PAK_RT_DOOR[2]], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7:
      // S7 macro bungkusan kurma (f507-594): "...bungkusan kurma,
      // kertas 'Buat Pak RT'." — MACRO close-up of the package on the
      // doorstep: 3 dates, the paper, the colourful raffia string.
      // L-035: NO actor in this shot — Pak RT enters in S8.
      return driftCam(
        fullCam(macroInsertShot({ target: [BUNGKUS_POS[0], 0.15, BUNGKUS_POS[2]], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 gasp CU (f594-677): "[gasps] Kurma? Siapa yang naruh kurma
      // di pintu saya?!" — CU of Pak RT at the door, morning light
      // starting to break. On-screen text "SIAPA YANG NARUH KURMA?"
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -6.0], look: [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]], fov: 40 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 9: {
      // S9 montase interogasi wide (f677-731): narrator "Tiap pagi
      // tiga biji kurma muncul." — follow-track wide: Pak RT walks
      // down the morning street (god rays breaking through the gang)
      // toward the neighbours. Face visible (walks TOWARD camera).
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [0.5, 0, lerp(-6.0, -8.0, walkU)],
        offset: [-0.5, 1.4, -3.5],
        lookOffset: [0, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 10:
      // S10 CU interogasi (f731-810): narrator "Bu RT, Pak Darto, Mbak
      // Rini — bukan semua." — CU of Bu RT shaking her head (Pak RT
      // at the frame edge, out of focus). Non-speaking role.
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -6.5], look: [0, 1.4, -8.0], fov: 38 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 tepung (f810-921): "[chuckles] Tepungnya keinjak... sama
      // saya sendiri!" — MCU of Pak RT looking down at his own
      // flour-covered foot on the doorstep + the small footprints in
      // the flour. Re-hook (f810 = 27.0 s).
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, fov: 42, progress: u, t: f });
    case 12:
      // S12 clue macro 1 (f921-994): "Petunjuknya: tali rafia
      // warna-warni, ..." — MACRO close-up of the colourful raffia
      // string (a child's toy string — the re-watch clue).
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.2, -8.3], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 clue macro 2 (f994-1062): "...jejak kaki kecil, kurma
      // selalu tiga biji." — MACRO close-up of the small footprints
      // in the flour + the 3 dates, morning light rays across.
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.2, -8.3], offset: [-0.7, 1.5, 1.1], fov: 42 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 DALIL CUTAWAY part 1 (f1062-1154): "Nabi bersabda: tujuh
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
    case 15:
      // S15 DALIL CUTAWAY part 2 (f1154-1279): "salah satunya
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
    case 16:
      // S16 macro sobekan kertas (f1279-1343): "Kertas pembungkusnya
      // sobekan buku lama —" — MACRO close-up of the torn old paper:
      // aged handwriting, the partial checklist "1. … 2. …".
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 1.2, -8.0], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17: {
      // S17 walk "'satu... dua...'" (f1343-1396): follow-track — Pak RT
      // walks holding the torn paper, morning light (god rays).
      // (19-shot split: S17 walk lalu S18 medium menengok musala.)
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [0.5, 0, lerp(-8.0, -10.0, walkU)],
        offset: [-0.5, 1.4, -3.5],
        lookOffset: [0, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 18:
      // S18 RT menengok musala (f1396-1438): "kayak potongan
      // checklist." — medium: Pak RT stops, looks up the street
      // toward the musala in the morning light.
      return driftCam(
        fullCam({ pos: [0.5, 1.6, -6.5], look: [1.5, 2.2, -18.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 19:
      // S19 CTA (f1438-1503): "Isinya apa? Komen tebakan kalian!" —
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
