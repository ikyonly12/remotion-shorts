// Story timeline, 19 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Bedug Bunyi Sendiri"
// (bedug-bunyi-sendiri, Fase 1, 2026-12-09, TIMED from the real
// ElevenLabs `voice/words.json` — id_male_doc take: 119 aligner words
// (114 per script), last word ends 52.65 s, 2.28 w/s).
//
// JAWABAN MISTERI EP 3 — DIUNGKAP DI EPISODE 4, JANGAN DIUNGKAP DI
// EPISODE INI: siapa yang mukul bedug jam 2 pagi? PAK SLAMET latihan
// tabuh bedug diam-diam tiap malam buat bangunin sahur pas Ramadan —
// dia malu ngaku, soalnya dulu ketukannya pernah diketawain warga
// berantakan. (Also recorded in SCRIPT.md and comms/muse.md.)
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
// Petunjuk ep 3: gembok berdebu tebal + GORESAN BARU di sampingnya.
//
// TIMING — REAL (from the real ElevenLabs `voice/words.json`,
// id_male_doc take). Words start at f15 (0.50 s) — f0-f15 is ONLY the
// [gasps] tag audio over the S1 bedug macro (no words in S1). Every shot
// starts on the first word of its phrase and ends on the next shot's
// first word, so inter-line pauses ride on the outgoing shot's tail
// (jamu-air-gula / fakta-unik / ep2 retime precedent). Split lines cut
// at the phrase boundary (L1 "pagi" f169 + "berhenti," f236, L6
// "kosong," f837, L7 "sahur." f983, L8 "menuai" f1198, L10 "baru" f1459
// + "ini." f1516). Longest shot S7 = 155f (5.17 s, under the 6.5 s
// shot-length cap); mean shot 83.2f (2.77 s, channel band 2.5-3.0 s).
// Shortest shot S1 = 15f (0.50 s, the gasp flash — by design). Re-hook
// L6 starts f791 (26.4 s, target ~25 s). Dalil Cutaway L8 starts f1071
// (35.7 s = 68% runtime, format window 40-80%).
//
// 19 SHOTS — BUKAN 17 (perubahan struktur Fase 1, 2026-12-09 malam):
// qa_story_variety FAIL [TEMPLATE_TOO_SIMILAR] 0.69 vs ep 2 pada
// 17 shot (beats/shots/runtime/cutawayPos nyaris identik). Dua split
// ASLI (bukan padding angka): (a) S12+S13 — Pak Ustadz jalan (walk,
// followTrack) lalu CU (pola yang sama dipakai ep 2 S10+S11; shot
// jalan 171f/5,7 dtk adalah shot terpanjang, split ini memperbaiki
// pacing); (b) S4+S5 — kedatangan Pak RT dipecah wide lalu medium
// (dua sudut pada satu kedatangan). Hasil: 19 shot, mean 2,77 dtk,
// variety 0,55 (PASS, masih WARN ≥0,5 — wajar, format serial yang
// sama). JANGAN kembalikan ke 17 shot tanpa mengecek variety lagi.
//
// [ACTING_WPS] WAIVED — keputusan user 2026-12-09 20:18 WIB
// ("iyaudah gas"). id_male take: 54.40 s, WPS 2.21. id_male_doc take
// (INI): 52.65 s, WPS 2.28 < 2.3 — gap 0,02. Keduanya di bawah lantai
// keras 2,3, tapi user menerima 2,28 demi artikulasi jelas. Pelan
// karena gasp + jeda dramatis yang SENGAJA di dialog v3 (~1,67
// kata/dtk, adegan horor-komedi malam), bukan narator lambat:
// id_male_doc sudah di ujung atas kalibrasi (2,84 kata/dtk);
// id_male juga dicoba (2,21). Gate (scripts/qa_voice_acting.py)
// melaporkan WAIVED dengan alasan ini, bukan PASS diam-diam;
// wps_min 2,3 di config/voice_direction.json TIDAK diubah. Preseden:
// ep 2 (user pilih waiver 2026-12-09 13:08 WIB untuk 2,10).
// Waiver ini hanya memaafkan sisi lambat (wps < wps_min).
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Musala di hero lot, bedug di serambi [4.0, 1.2, -21.0];
// Pak RT [3.0, 0, -20.0]; Pak Slamet [2.0, 0, -19.0]; Pak Ustadz
// [1.0, 0, -22.5]. VERIFIKASI AKURAT MENUNGGU Fase 2 (real
// createVillageStreet replay + qa_world_audit). Posisi aktor di bawah
// dideklarasikan SEKALI di sini sebagai const — breakdown.ts Fase 2
// WAJIB memakai nilai yang sama (jangan redeclare; divergensi
// world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` encodes the stagings — `jalan_musala_malam`
// (the ONE rolled site: musala + bedug + jalan kampung malam) plus
// `cutaway_kebun` (the isolated Dalil Cutaway diorama, S14-S15 only —
// NOT a second street, per-shot .visible group) plus
// `musala_interior` (the isolated musala interior + loteng, S16-S19
// only — built via createPBRRoomShell, NOT a second SitePlan roll,
// per-shot .visible group with LOCAL coordinates).
// Dissolves follow Rule B: 12f on a scene/subject change, 8f where the
// subject stays. No `cut` in Fase 1 (Fase 2 may convert where legal:
// same subject + size/angle change + camera movement).
// Time: ONE night (jam 2 pagi), ONE light mood (sodium_vapor_night).
// NO flashback, NO timeJump. The cutaway diorama is exempt from time
// continuity (scene contains "cutaway") and the musala interior uses
// atemporal light "indoor".
// Cross-axis: S12 camera north [1.0, 1.4, -26.0] looking SOUTH down
// the street — [NO_CROSS_AXIS] satisfied. Shot 1 (macro close-up of
// the bedug) targets the bedug face [3.85, 1.2, -21.0] with a MIRRORED
// offset (z -0.5, north side) vs episode 2's shot 1 (z -0.5 at a
// different board) at a different subject — not a copy-paste.
// DoF: cInf REDUCED ~15-20% vs episode 1 (which measured 0.63, ref
// 0.35-0.60): macro 8.5, faces 10.5, wides 11.5 — target ~0.45-0.55
// if the metric scales linearly with cInf; VERIFY at pre-viz/stills
// (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4): macro (S1/S8/S9/S11),
// speaker MCU (S2/S6), follow track (S12/S16), cutaway (S14/S15),
// foreground frame / parallax reveal (S18) — 5 families.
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

// [ACTING_WPS] WAIVER — per-episode, user decision 2026-12-09 20:18 WIB
// ("iyaudah gas"): WPS 2,28 < 2,3 diterima demi artikulasi jelas.
// Gate (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan
// ini, bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Preseden: ep 2 (waiver 2,10, 2026-12-09 13:08 WIB);
// SHOT_CONTRAST_WAIVERS (qa_shot_contrast.mjs, L-MUS-017). Waiver ini
// hanya memaafkan sisi lambat (wps < wps_min), bukan sisi cepat.
export const ACTING_WPS_WAIVER = {
  reason: "User approved 2026-12-09 20:18 WIB ('iyaudah gas'). WPS 2,28 vs gate 2,3 — gap 0,02. Pelan karena gasp + jeda dramatis yang SENGAJA di dialog v3 (~1,67 kata/dtk, adegan horor-komedi malam), bukan narator lambat (id_male_doc sudah 2,84, ujung atas kalibrasi; id_male juga dicoba: 2,21). Artikulasi di atas pace sesuai instruksi user.",
};

// [PROP_READABILITY] WAIVERS — per-episode, koordinator decision 2026-12-09
// ~21:10 WIB (bukan user — gate false positive terbukti, preseden ep 2
// commit 277ed21, L-MUS-017). Gate (scripts/qa_prop_readability.mjs)
// melaporkan WAIVED dengan alasan ini, bukan PASS diam-diam.
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "kotak_loteng_musala",
    check: "PROP_NEVER_VISIBLE",
    reason: "Koordinator decision 2026-12-09 ~21:10 WIB: kotak misteri loteng, subjek S17-S19 — terbaik 614 px di S19 f1577 (jauh di atas ambang 40 px) dan goresan baru terbaca jelas di pre-viz S18/S19; raycast gate menandainya occluded via diorama cutaway yang visible=false saat interior + Box3 hill longgar. Label sengaja faded/unreadable karena itu misterinya (sama seperti ep 2).",
  },
  {
    prop: "rak_sandal_santri",
    check: "PROP_NEVER_VISIBLE",
    reason: "Koordinator decision 2026-12-09 ~21:10 WIB: set-dressing di serambi musala, bukan subjek shot mana pun — terbaik 155 px di S13 f1067 tapi raycast gate menandainya occluded (limit diketahui, sama seperti ep 2 yang me-waive prop ini di 149 px). Defect nyata terkait SUDAH diperbaiki: rak sebelumnya tidak dibangun sama sekali di buildBedugMusalaProps, kini dibangun di world.ts.",
  },
];

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const PAK_RT_BASE: [number, number, number] = [3.0, 0, -20.0];
export const PAK_SLAMET_BASE: [number, number, number] = [2.0, 0, -19.0];
export const PAK_USTADZ_BASE: [number, number, number] = [1.0, 0, -22.5];
export const BEDUG_POS: [number, number, number] = [4.0, 1.2, -21.0];
export const PAPAN_KEBUN_POS: [number, number, number] = [0, 1.2, -1.9];

export const TOTAL = 1580; // 52.65s @ 30fps (REAL from voice/words.json — id_male_doc take: 119 aligner words, 2.28 w/s; first word starts f15 — f0-f15 is the [gasps] tag audio over the S1 bedug macro)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (11 beats = 11 voice lines, 19 shots).
// S1+S2 share beat 1 (the hook gasp line N1: S1 = gasp audio over the
// macro, S2 = the spoken words). Split lines share their beat across
// both shots (L1: S3+S4+S5, L6: S10+S11, L7: S12+S13, L8: S14+S15,
// L10: S17+S18+S19).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 9, 16: 10, 17: 11, 18: 11, 19: 11,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 15, light: "night", scene: "jalan_musala_malam", subject: "bedug_musala" },
  { id: 2, a: 15, b: 82, light: "night", scene: "jalan_musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 82, b: 169, light: "night", scene: "jalan_musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 169, b: 236, light: "night", scene: "jalan_musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 236, b: 296, light: "night", scene: "jalan_musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 296, b: 422, light: "night", scene: "jalan_musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 422, b: 577, light: "night", scene: "jalan_musala_malam", subject: "pak_slamet", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 577, b: 706, light: "night", scene: "jalan_musala_malam", subject: "sarung_bedug", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 706, b: 791, light: "night", scene: "jalan_musala_malam", subject: "jejak_sandal_basah", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 791, b: 837, light: "night", scene: "jalan_musala_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 837, b: 900, light: "night", scene: "jalan_musala_malam", subject: "bedug_musala", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 900, b: 983, light: "night", scene: "jalan_musala_malam", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 983, b: 1071, light: "night", scene: "jalan_musala_malam", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1071, b: 1198, light: "day", scene: "cutaway_kebun", subject: "papan_kebun", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1198, b: 1286, light: "day", scene: "cutaway_kebun", subject: "papan_kebun", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1286, b: 1383, light: "indoor", scene: "musala_interior", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1383, b: 1459, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1459, b: 1516, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1516, b: TOTAL, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 2.63, amp: 0.04, dur: 6 }, // Punch: "sendiri?!" — S2 (f79)
  { t: 29.5, amp: 0.05, dur: 7 }, // Re-hook punch: "bunyi!" — S11 (f885)
  { t: 52.5, amp: 0.05, dur: 7 }, // CTA button: "kalian!" — S19 (f1580)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 8.5, focus: () => [3.85, 1.2, -21.0] }, // S1 macro bedug
  { f: 15, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 82, cInf: 11.5, focus: () => [3.0, 1.3, -21.0] },
  { f: 169, cInf: 11.5, focus: () => [3.0, 1.3, -21.0] },
  { f: 236, cInf: 11.0, focus: () => [3.0, 1.35, -20.0] }, // S5 look on Pak RT (R1 fix)
  { f: 296, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.2, PAK_RT_BASE[2]] },
  { f: 422, cInf: 10.5, focus: () => [PAK_SLAMET_BASE[0], 1.42, PAK_SLAMET_BASE[2]] },
  { f: 577, cInf: 8.5, focus: () => [3.9, 0.25, -20.45] }, // S8 macro sarung (R1 fix: south face-on)
  { f: 706, cInf: 8.5, focus: () => [2.5, 0.3, -19.0] }, // S9 macro jejak sandal
  { f: 791, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.2, PAK_RT_BASE[2]] },
  { f: 837, cInf: 8.5, focus: () => [3.85, 1.2, -21.0] }, // S11 bedug berbunyi lagi
  { f: 900, cInf: 10.5, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 983, cInf: 10.5, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1071, cInf: 10.0, focus: () => [PAPAN_KEBUN_POS[0], 1.2, PAPAN_KEBUN_POS[2]] },
  { f: 1198, cInf: 10.0, focus: () => [PAPAN_KEBUN_POS[0], 1.2, PAPAN_KEBUN_POS[2]] },
  { f: 1286, cInf: 10.5, focus: () => [0, 1.8, -1.0] },
  { f: 1383, cInf: 10.5, focus: () => [0, 2.6, -3.0] },
  { f: 1459, cInf: 10.0, focus: () => [0, 2.6, -3.0] },
  { f: 1516, cInf: 10.0, focus: () => [0, 2.6, -3.0] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-15, gasp audio only, NO words): macro close-up of
      // the bedug in the dark serambi — plus on-screen text "SIAPA YANG
      // MUKUL BEDUG?" + "KAMPUNG RAMADHAN" overlay. Camera targets the
      // bedug face [3.85, 1.2, -21.0] so it fills the frame; due WEST
      // of the bedug, target 0.15 m west of the face so every gate ray
      // clears the bedug's AABB. L-035: NO actor in this shot — Pak RT
      // enters in S2.
      return driftCam(
        fullCam(macroInsertShot({ target: [3.85, 1.2, -21.0], offset: [-2.65, 0.17, -0.5], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 CU (f15-82): Pak RT "[gasps] Bedugnya... bunyi sendiri?!"
      // — Pak RT woken up, flashlight in hand, staring at the musala.
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -18.6], look: [3.0, 1.45, -20.0], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3 wide setup (f82-169): narrator "Tiga malam berturut-turut,
      // bedug musala bunyi jam dua pagi —" — wide of the musala at
      // night: Pak RT + the bedug + the dark kampung street.
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -17.5], look: [3.0, 1.3, -21.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 arrival wide (f169-236): narrator "tiap Pak RT sampai,
      // suaranya berhenti," — wider angle on Pak RT arriving at the
      // empty musala with his flashlight. (19-shot split: S4 wide
      // lalu S5 medium — dua sudut pada satu kedatangan.)
      return driftCam(
        fullCam({ pos: [0.0, 2.0, -16.0], look: [3.0, 1.3, -21.0], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 arrival medium (f236-296): narrator "musala kosong." —
      // medium on Pak RT at the empty musala. Tighter than the S4 wide
      // (size x1.44) so the S4->S5 dissolve is felt.
      // R1 FIX 2026-12-09 (stills f239/f266/f292): the old look
      // [3.0, 1.35, -21.0] sat 1 m NORTH of Pak RT (the bedug plane),
      // so from this pos Pak RT sat ~11 deg off-axis vs ~13 deg
      // horizontal half-FOV (fov 44) and his face was half-clipped at
      // the right frame edge in ALL 3 R1 stills. Look is now ON Pak RT
      // (PAK_RT_BASE z -20.0); pos/fov untouched so the S4->S5 size
      // step is unchanged.
      return driftCam(
        fullCam({ pos: [1.0, 1.6, -18.0], look: [3.0, 1.35, -20.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 salt + CCTV (f296-422): "[gasps] Pasti hantu penunggu
      // musala! Bawa garam, pasang CCTV!" — speaker MCU on Pak RT
      // holding the salt pouch + the old-phone CCTV.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, fov: 42, progress: u, t: f });
    case 7:
      // S7 two-shot (f422-577): Pak Slamet "[gasps] Saya paling takut,
      // Pak RT! Jangan tinggalin saya sendiri!" — Pak Slamet + Pak RT
      // (L-034: hitung angular separation SEBELUM kunci kamera di
      // Fase 2; kedua wajah + margin harus muat).
      return driftCam(
        fullCam({ pos: [-0.5, 1.5, -14.5], look: [2.5, 1.42, -19.5], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 8:
      // S8 clue macro 1 (f577-706): "Petunjuknya aneh: sarung
      // ketinggalan dekat bedug, ..." — MACRO close-up of the
      // forgotten sarong near the bedug (Pak Slamet's sarong — the
      // re-watch clue).
      // R1 FIX 2026-12-09 (stills f583/f641/f699): the old west-side
      // offset [-1.2, 0.3, -0.3] saw the sarung panels at a ~14 deg
      // grazing angle (the two 0.5x0.4 m cloth panels face +/-z) — the
      // cloth collapsed to a thin black diagonal sliver between the
      // blue stand posts and read as NOTHING in all 3 R1 stills. The
      // camera now stands SOUTH of the sarung looking north, face-on
      // to the south panel (as the props.ts header intended), so the
      // cloth + gold stripes fill the frame. Sightline clears the
      // platform south strip (top y 0.45) by ~0.05 m at z -19.45.
      return driftCam(
        fullCam(macroInsertShot({ target: [3.9, 0.25, -20.45], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 clue macro 2 (f706-791): "...jejak sandal basah di tangga."
      // — MACRO close-up of the wet sandal footprints on the musala
      // stairs.
      // R1 FIX 2026-12-09 (stills f710/f748/f786): the old offset
      // [-1.0, 0.4, -0.5] put the camera 0.7 m high looking down ~22
      // deg at the horizontal step tops, so the flat 0.27 m prints
      // foreshortened to slivers — blank beige floor in all 3 R1
      // stills (the prints exist, verified in props.ts/world.ts).
      // New offset [-0.7, 1.5, 1.1] looks down ~49 deg from the
      // south-west, so the step tops + all 5 prints face the lens.
      return driftCam(
        fullCam(macroInsertShot({ target: [2.5, 0.3, -19.0], offset: [-0.7, 1.5, 1.1], fov: 42 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 re-hook part 1 (f791-837): "HP ngerekam kosong, ..." —
      // MCU of Pak RT holding the old phone: his panicked face (top of
      // frame) + the phone in his hands (bottom) whose recording shows
      // NOTHING. (Fix 2026-12-09 koordinator: the Fase 1 camera was a
      // tight phone CU, look [3.0, 1.2, -20.0] — Pak RT's head-box crown
      // projected to ndc y 1.60, failing [SPEAKER_FRAMING_BOX] L131 for
      // the whole shot; the speaker's face must be visible while he
      // speaks the re-hook line. Look raised to head-chest midpoint so
      // the whole head box fits; phone stays prominent in the lower
      // frame. DOF focus stays on the phone.)
      // R1 FIX 2026-12-09 (stills f793/f814/f834): the reframe still
      // missed — camera 1.2 m from the face at fov 38 gave a frame
      // height of only ~0.83 m at the subject plane, so the hands +
      // phone (two_hand_hold, ~1.0-1.15 m) sat BELOW the frame in ALL
      // 3 R1 stills and the shot read as an ECU, not the intended MCU.
      // Pulled back (pos z -18.9 -> -18.4) + widened (fov 38 -> 42) +
      // look lowered (1.42 -> 1.32): frame now covers y ~0.68-1.96 at
      // the subject, face fully in frame AND the phone reads in the
      // lower frame. Peci-top clipping is acceptable (S2 ships so).
      return driftCam(
        fullCam({ pos: [2.5, 1.45, -18.4], look: [3.0, 1.32, -20.0], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 re-hook part 2 (f837-900): "...tapi bedugnya tetap
      // bunyi!" — the bedug sounds AGAIN, close-up, no one there.
      return driftCam(
        fullCam(macroInsertShot({ target: [3.85, 1.2, -21.0], offset: [-2.0, 0.2, -0.4], fov: 38 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12: {
      // S12 Pak Ustadz walk (f900-983): "[chuckles] Bedug itu tradisi
      // bangunin sahur." — Pak Ustadz walks in from the south
      // [1.0, -21.0] to [1.0, -22.5] while speaking (followTrackShot;
      // offset z NEGATIVE keeps the camera NORTH of him looking SOUTH
      // — cross-axis — he walks TOWARD the camera, face visible the
      // whole shot; ep 2 S10 lesson: never film a speaking walker from
      // behind). (19-shot split: S12 walk lalu S13 CU.)
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [1.0, 0, lerp(-21.0, -22.5, walkU)],
        offset: [-0.5, 1.4, -3.5],
        lookOffset: [0, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 13:
      // S13 Pak Ustadz CU (f983-1071): "Rajab ini waktunya latihan." —
      // tighter fov than S12 + closer ray, so the cut is felt (size
      // x2.58). Pak RT is NOT in frame here (measured 22.6 deg off-axis
      // vs 9.16 deg half-FOV) — CU of Pak Ustadz alone; the old comment
      // "listens at the frame edge" was wrong, corrected 2026-12-09.
      return driftCam(
        fullCam({ pos: [1.0, 1.5, -24.8], look: [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]], fov: 32 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 DALIL CUTAWAY part 1 (f1071-1198): "Kata ulama, Rajab bulan
      // menanam, Sya'ban menyiram, Ramadan menuai —" — cutawayBrollShot,
      // first half of the orbit arc around the three garden plots
      // (Rajab: bibit, Sya'ban: disiram, Ramadan: panen). Diorama group
      // only (street hidden).
      return cutawayBrollShot({
        center: [PAPAN_KEBUN_POS[0], 1.2, PAPAN_KEBUN_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 15:
      // S15 DALIL CUTAWAY part 2 (f1198-1286): "latihannya puasa
      // Senin-Kamis dan Ayyamul Bidh." — second half of the orbit arc;
      // the "KATA ULAMA — BUKAN HADITS" label + the Senin-Kamis /
      // Ayyamul Bidh text read on screen.
      return cutawayBrollShot({
        center: [PAPAN_KEBUN_POS[0], 1.2, PAPAN_KEBUN_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
    case 16:
      // S16 ladder climb (f1286-1383, MUSALA INTERIOR, local coords):
      // "Naik loteng cari hantunya, Pak RT malah nemu kotak terkunci."
      // — Pak RT climbs the attic ladder, flashlight in hand. Interior
      // group only (street hidden).
      return driftCam(
        fullCam({ pos: [0, 1.5, 1.5], look: [0, 1.8, -1.0], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 attic medium (f1383-1459, MUSALA INTERIOR): "Gembok
      // berdebu tebal, ..." — medium: Pak RT on the attic ladder
      // staring at the dusty locked box with the old rusty padlock.
      return driftCam(
        fullCam({ pos: [0, 2.0, 0.5], look: [0, 2.6, -3.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 18:
      // S18 box CU (f1459-1516, MUSALA INTERIOR): "...tapi ada goresan
      // baru —" — parallaxRevealShot (foreground_frame family):
      // lateral slide ±0.4 m, look locked on the box; the loft edge /
      // ladder sweep the foreground as the reveal. The padlock + the
      // FRESH SCRATCH beside it must READ (Fase 2: verify at stills).
      // (Fix 2026-12-09 koordinator: slide path was at z 0.5, as far as
      // the S17 medium — apparent size x1.07 vs S17, [SHOT_TOO_SIMILAR]
      // at the cut. Moved to z -0.7 so S18 is a TRUE CU: size step
      // S17->S18 ~1.44x and S18->S19 ~1.50x, both felt. z -0.7 is inside
      // space S19's camera already uses; verify foreground + scratch
      // in pre-viz/stills.)
      return parallaxRevealShot({
        subject: [0, 2.6, -3.0],
        startPos: [-0.4, 2.35, -0.7],
        endPos: [0.4, 2.35, -0.7],
        progress: u,
        fov: 46,
        t: f,
      });
    case 19:
      // S19 scratch + CTA (f1516-1580, MUSALA INTERIOR): "ada yang
      // nyoba buka kotak ini. Isinya apa? Komen tebakan kalian!" —
      // close on the locked box + rusty padlock + fresh scratch.
      // On-screen text: "ISINYA APA? KOMEN TEBAKAN KALIAN". Last frame
      // = the box, NO fade.
      return driftCam(
        fullCam({ pos: [0, 2.2, -1.0], look: [0, 2.6, -3.0], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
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
