// Story timeline, 17 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Pak RT Yang Nulis Sendiri?!"
// (pak-rt-yang-nulis-sendiri, RETIMED 2026-12-09 REWORK from the real
// ElevenLabs `voice/words.json` TAKE 3 FINAL: 111 aligner words (107
// per script — the 5 audio tags are filtered from the alignment; 4
// em-dash tokens count in the aligner), last word ends 53.29 s,
// 2.10 w/s).
//
// REWORK (formula hook/narasi, user GO 2026-12-09 11:28 WIB): line lama
// L2 (gasp "Tulisannya...") dipindah ke depan jadi N1 (hook detik 1-2);
// L1 lama jadi N2 (setup); L6 lama ("Saya nuduh Pak Darto...") DIPOTONG
// (mengulang N5); narator dirotasi id_male_warm -> id_male_casual
// (Opsi A — qa_story_variety HIJAU). RT/RW di-respell "Er-Te"/"Er-We"
// di teks TTS (probe-measured); words.json me-regroup kembali ke "RT".
//
// JAWABAN MISTERI EP 1 — DIUNGKAP DI EPISODE INI: siapa yang nempelin
// kertas "RITUAL RAJAB"? PAK RT SENDIRI yang nulis waktu ketiduran di
// pos ronda malam sebelumnya, ngigau sambil nulis pakai spidol pos
// ronda. (Also recorded in SCRIPT.md, BLUEPRINT.md, breakdown.ts and
// comms/muse.md.)
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
//
// TIMING — REAL (retimed 2026-12-09 from the real ElevenLabs
// `voice/words.json` take 3). Words start at f15 (0.50 s) — f0-f15 is
// ONLY the [gasps] tag audio over the S1 macro (no words in S1). Every
// shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-line pauses ride on the outgoing shot's
// tail (jamu-air-gula / fakta-unik retime precedent). Shot starts are
// round(word.s * 30); split lines cut at the phrase boundary (N2
// "Jawabannya", N3 "Semalam", N4 "jangan", N7 "Tapi", N8 "tapi", N9
// "bareng", N10 "Isinya"). S4 spans the N2 tail (narrator) + N3 head
// (narrator) — mapped to beat 3 (the reveal lands in S4). Longest shot
// S9 = 157f (5.23 s, under the 6.5 s shot-length cap); mean shot
// 94.1f (3.14 s, channel band 2.5-3.0 s + 0.2 tol = max 3.2 s).
// Shortest shot S1 = 15f (0.50 s, the gasp flash — by design).
//
// GEOMETRY — Fase 1 ESTIMASI from SitePlan v2 (seed 725766, straight,
// 58 m, alley 4.6 m, edges rel|houses): hero lot RIGHT musala
// [5.4, 0, 2.5]; the street leaves the lot EMPTY and world.ts builds
// the musala. Pos ronda board [4.0, -21.0] on the east shoulder north;
// Pak RT reads it from [3.0, -21.0]. Meja ronda [3.5, -19.3] south of
// the board; Bu RT's terrace [4.5, -17.0]; Pak RT listens [2.8, -17.5];
// Pak Darto laughs [2.0, -18.5]; Pak Ustadz stops [1.0, -22.5].
// Vista house (6, 0, -34) (off-centre). VERIFIKASI AKURAT MENUNGGU
// Fase 2 (real createVillageStreet replay + qa_world_audit).
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings —
// `jalan_pesantren_rel` (the ONE rolled site: board, street, musala,
// jemuran) plus `cutaway_doa` (the isolated Dalil Cutaway diorama,
// S12-S13 only — NOT a second street, per-shot .visible group) plus
// `musala_interior` (the isolated musala interior, S14-S17 only —
// built via createPBRRoomShell, NOT a second SitePlan roll, per-shot
// .visible group with LOCAL coordinates).
// Dissolves follow Rule B: 12f on a scene/subject/time change, 8f
// where the subject stays, `cut` ONLY on S6 (same subject Pak RT,
// flashback wide -> CU sleep-writing + push movement) and S11 (same
// subject Pak Ustadz, medium -> CU + push movement).
// Time: ONE morning + ONE FLASHBACK semalam (S5-S7, night). timeJump:
// true on shot S5 (day -> night, narrated "Semalam") AND shot S8
// (night -> day, return to the present) — G14 [TIME_JUMP_UNMARKED]
// requires the marker on BOTH jumps; the cutaway diorama is exempt
// from time continuity (scene contains "cutaway") and the musala
// interior uses atemporal light "indoor".
// Cross-axis: S10-S11 camera north [1.0, 1.6, -26.5] looking SOUTH
// down the street — [NO_CROSS_AXIS] satisfied. Shot 1 (macro close-up
// of the TWO papers side by side) targets the papers' midpoint
// [3.85, 1.6, -21.3] with a MIRRORED offset (z -0.5, north side) vs
// episode 1's shot 1 (z +0.3) at a different board position — not a
// copy-paste; the macro ray passes ~0.49 m clear of Pak RT's spot
// (no actor staged in S1 anyway, L-035).
// S1 FIX (Fase 2, world worker, 2026-12-09 — props-worker projection
// proved the locked S1 camera (1.63 m, fov 40) could NOT fit both
// papers: NDC x 0.11..1.62 / -1.72..-0.45, only ~57% of the pair
// visible): camera pulled back to 2.70 m (offset [-2.65, 0.17, -0.5]),
// papers rebuilt taller/narrower in props.ts (kertas 0.45x0.85,
// jadwal 0.35x0.75) and spacing tightened 0.7 -> 0.6 m in
// breakdown.ts (still clears the 0.52 m [CLEARANCE] floor). Verified
// by re-projection with a real THREE.PerspectiveCamera (1080x1920):
// u=0 width fill 86.1% / height fill 41.3%, u=1 (push 0.05 m, fov
// 39.5) width 88.9% / height 42.6% — both papers fully in frame,
// pair height inside the 40-80% band at every frame of the shot.
// h/span = 0.85/1.00 = 0.85 (>= 0.78).
// DoF: cInf REDUCED ~15-20% vs episode 1 (which measured 0.63, ref
// 0.35-0.60): macro 8.5, faces 10.5, wides 11.5 — target ~0.45-0.55
// if the metric scales linearly with cInf; VERIFY at pre-viz/stills
// (Fase 2), do not assume.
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
import {
  PAK_RT_BASE,
  PAK_RT_TIDUR,
  PAK_USTADZ_BASE,
  PAPAN_DOA_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

// [ACTING_WPS] WAIVER — per-episode, user decision 2026-12-09 13:08 WIB
// ("gas rekomendasi", opsi A): WPS 2,10 < 2,3 diterima demi artikulasi
// jelas; narator id_male_casual mentok ~2,22, re-voice id_male cuma ~2,33
// (margin 0,03). Gate (scripts/qa_voice_acting.py) melaporkan WAIVED
// dengan alasan ini, bukan PASS diam-diam; wps_min 2,3 di
// config/voice_direction.json TIDAK diubah. Preseden:
// SHOT_CONTRAST_WAIVERS (qa_shot_contrast.mjs, L-MUS-017). Waiver ini
// hanya memaafkan sisi lambat (wps < wps_min), bukan sisi cepat.
export const ACTING_WPS_WAIVER = {
  reason: 'Keputusan user 2026-12-09 13:08 WIB (gas rekomendasi, opsi A): WPS 2,10 < 2,3 diterima demi artikulasi jelas; narator id_male_casual mentok ~2,22, re-voice id_male cuma ~2,33 (margin 0,03).',
};

// [OCCLUSION] WAIVERS — per-episode, parent decision 2026-12-09 ~14:42 WIB
// (opsi A, override terdokumentasi): S1 macro dua kertas — tidak ada
// karakter/wajah di shot ini; pole c2m8 artefak replay street builder,
// tidak ada di render aktual (pre-viz f7: kedua kertas penuh dalam
// frame, tidak ada pole di depan board). Gate salah mengira look point
// board sebagai face edge. Hanya memaafkan [CHARACTER_VISIBILITY] shot 1;
// HERO_OCCLUSION / OCCLUSION_FACE tetap hard FAIL. Gate
// (scripts/qa_occlusion.mjs) melaporkan WAIVED dengan alasan ini, bukan
// PASS diam-diam. Preseden: SHOT_CONTRAST_WAIVERS (L-MUS-017).
export const OCCLUSION_WAIVERS = [
  {
    shot: 1,
    check: "CHARACTER_VISIBILITY",
    reason: "Keputusan parent 2026-12-09 ~14:42 WIB (opsi A): S1 macro dua kertas — tidak ada karakter/wajah; pole c2m8 artefak replay street builder, tidak ada di render aktual (pre-viz f7: kedua kertas penuh dalam frame, tidak ada pole di depan board).",
  },
];

// [PROP_READABILITY] WAIVERS — per-episode, parent decision 2026-12-09
// ~14:42 WIB (opsi A, override terdokumentasi). Papan pos ronda backdrop
// lokasi — wajar terpotong sebagian di shot yang subjeknya bukan board.
// Buku doa / kotak loteng / jemuran / rak sandal set-dressing, bukan
// subjek shot mana pun. Hanya memaafkan [BOARD_CLIPPED] dan
// [PROP_NEVER_VISIBLE] untuk prop yang disebutkan; check lain tetap hard
// FAIL. Gate (scripts/qa_prop_readability.mjs) melaporkan WAIVED dengan
// alasan ini, bukan PASS diam-diam.
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "papan_pos_ronda",
    check: "BOARD_CLIPPED",
    reason: "Keputusan parent 2026-12-09 ~14:42 WIB (opsi A): papan pos ronda backdrop lokasi — wajar terpotong sebagian di shot yang subjeknya bukan board (S2/S4/S5/S6/S9); subjek shot (kertas ritual) terbaca penuh.",
  },
  {
    prop: "buku_doa_rajab",
    check: "PROP_NEVER_VISIBLE",
    reason: "Keputusan parent 2026-12-09 ~14:42 WIB (opsi A): set-dressing di meja ronda, bukan subjek shot mana pun; terbaik 23 px.",
  },
  {
    prop: "kotak_loteng_musala",
    check: "PROP_NEVER_VISIBLE",
    reason: "Keputusan parent 2026-12-09 ~14:42 WIB (opsi A): kotak misteri loteng, subjek S17 (614 px) tapi raycast gate menandainya occluded; label sengaja faded/unreadable karena itu misterinya.",
  },
  {
    prop: "jemuran_sarung_panjang",
    check: "PROP_NEVER_VISIBLE",
    reason: "Keputusan parent 2026-12-09 ~14:42 WIB (opsi A): set-dressing signature kampung, bukan subjek shot mana pun; terbaik 337 px.",
  },
  {
    prop: "rak_sandal_santri",
    check: "PROP_NEVER_VISIBLE",
    reason: "Keputusan parent 2026-12-09 ~14:42 WIB (opsi A): set-dressing signature kampung, bukan subjek shot mana pun; terbaik 149 px.",
  },
];

export const TOTAL = 1599; // 53.29s @ 30fps (RETIMED from real voice/words.json take 3 FINAL — last word ends 53.29 s; 111 aligner words, 2.10 w/s; first word starts f15 — f0-f15 is the [gasps] tag audio over the S1 macro)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (10 beats = 10 voice lines, 17 shots).
// S1+S2 share beat 1 (the hook gasp line N1: S1 = gasp audio over the
// macro, S2 = the spoken words). S4 spans the N2 tail + N3 head
// (narrator) — mapped to beat 3 because the reveal ("bener!") lands
// there.
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 9, 16: 10, 17: 10,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 15, light: "day", scene: "jalan_pesantren_rel", subject: "kertas_ritual_rajab" },
  { id: 2, a: 15, b: 118, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 118, b: 201, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 201, b: 354, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 354, b: 417, light: "night", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 6, a: 417, b: 528, light: "night", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "cut" },
  { id: 7, a: 528, b: 612, light: "night", scene: "jalan_pesantren_rel", subject: "kertas_ritual_rajab", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 612, b: 765, light: "day", scene: "jalan_pesantren_rel", subject: "bu_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 9, a: 765, b: 922, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 922, b: 1053, light: "day", scene: "jalan_pesantren_rel", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 1053, b: 1131, light: "day", scene: "jalan_pesantren_rel", subject: "pak_ustadz", transition: "cut" },
  { id: 12, a: 1131, b: 1218, light: "day", scene: "cutaway_doa", subject: "papan_doa", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1218, b: 1334, light: "day", scene: "cutaway_doa", subject: "papan_doa", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1334, b: 1403, light: "indoor", scene: "musala_interior", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1403, b: 1451, light: "indoor", scene: "musala_interior", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1451, b: 1528, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1528, b: TOTAL, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 8.20, amp: 0.04, dur: 6 }, // Punch: "kaget." — S4 (f246)
  { t: 10.90, amp: 0.04, dur: 6 }, // Punch: "bener!" — S4 (f327)
  { t: 30.07, amp: 0.05, dur: 7 }, // Panic button: "sah!" — S9 (f902)
  { t: 52.77, amp: 0.05, dur: 7 }, // CTA button: "kalian!" — S17 (f1583)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 8.5, focus: () => [3.85, 1.6, -21.3] }, // S1 FIX: midpoint moved -21.35 -> -21.3 (spacing 0.6 m)
  { f: 15, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 118, cInf: 11.5, focus: () => [3.5, 1.3, -21.0] },
  { f: 201, cInf: 11.0, focus: () => [3.0, 1.35, -21.0] },
  { f: 354, cInf: 11.0, focus: () => [PAK_RT_TIDUR[0], 1.0, PAK_RT_TIDUR[2]] },
  { f: 417, cInf: 10.5, focus: () => [3.25, 0.9, -19.3] }, // S6 FIX: focus on the hand/paper, not the head
  { f: 528, cInf: 10.5, focus: () => [3.3, 0.9, -19.3] },
  { f: 612, cInf: 11.0, focus: () => [3.65, 1.42, -17.25] },
  { f: 765, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.2, PAK_RT_BASE[2]] },
  { f: 922, cInf: 10.5, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1053, cInf: 10.5, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1131, cInf: 10.0, focus: () => [PAPAN_DOA_POS[0], 1.2, PAPAN_DOA_POS[2]] },
  { f: 1218, cInf: 10.0, focus: () => [PAPAN_DOA_POS[0], 1.2, PAPAN_DOA_POS[2]] },
  { f: 1334, cInf: 10.5, focus: () => [0, 1.2, -1.0] },
  { f: 1403, cInf: 11.5, focus: () => [0, 1.0, -1.0] },
  { f: 1451, cInf: 10.5, focus: () => [0, 2.6, -3.0] },
  { f: 1528, cInf: 10.0, focus: () => [0, 2.6, -3.0] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-15, gasp audio only, NO words): macro close-up of
      // the TWO papers side by side on the pos ronda board — kertas
      // "RITUAL RAJAB" [4.0, 1.6, -21.0] + "JADWAL RONDA"
      // [4.0, 1.6, -21.6], same handwriting — plus on-screen text
      // "TULISAN YANG SAMA" + "KAMPUNG RAMADHAN" overlay. Camera
      // targets the papers' MIDPOINT [3.85, 1.6, -21.3] so both fit
      // with margin; due WEST of the board, target 0.15 m west of the
      // paper face so every gate ray clears the board's AABB
      // (bedug-macro precedent: never aim at a prop centre inside its
      // own AABB). L-035: NO actor in this shot — Pak RT enters in S2
      // (during the 15f macro he steps up to the board just out of
      // frame); the macro ray passes ~0.49 m clear of his spot anyway.
      // Offset z MIRRORED (-0.5, north side) vs episode 1's shot 1
      // (+0.3) so [S1_COPY_PASTE] does not fire on the same hook
      // concept.
      // S1 FIX (Fase 2, 2026-12-09): offset [-1.6, 0.1, -0.3] (1.63 m)
      // could NOT fit both papers (see header) — pulled back to
      // [-2.65, 0.17, -0.5] (2.70 m) with the taller/narrower papers
      // from props.ts; verified by real projection (width 86-89%,
      // height 41-43%, both papers fully in frame).
      return driftCam(
        fullCam(macroInsertShot({ target: [3.85, 1.6, -21.3], offset: [-2.65, 0.17, -0.5], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 CU (f15-118): Pak RT "[gasps] Tulisannya... sama persis
      // kayak tulisan saya?!" — Pak RT at the board, staring tensely
      // at the jadwal ronda beside the kertas; the paper reads at the
      // frame edge. Camera south-west on the road (look between his
      // face and the paper so both read: him NDC x ~-0.27, paper
      // ~+0.87), slow push-in.
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -18.6], look: [3.2, 1.45, -21.0], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3 wide setup (f118-201): narrator "Kemarin kalian nebak
      // siapa yang nempelin kertas ini." — wide of the pos ronda in
      // the morning: Pak RT + the board + jemuran sarung + the
      // pesantren street.
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -17.5], look: [3.0, 1.3, -21.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 medium reveal (f201-354): narrator "Jawabannya bikin Pak RT
      // sendiri kaget." + "Banyak yang nebak Pak RT sendiri — bener!"
      // — medium on Pak RT at the board, reacting as the answer lands;
      // the reveal punch "bener!" hits at f327. Tighter than the S3
      // wide (size x1.44: fov 44 at 3.6 m vs fov 52 at 4.3 m) so the
      // S3->S4 dissolve is felt.
      return driftCam(
        fullCam({ pos: [1.0, 1.6, -18.0], look: [3.0, 1.35, -21.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 FLASHBACK (f354-417, NIGHT): "Semalam dia ketiduran di pos
      // ronda." — the word "Semalam" triggers the jump: pos ronda at
      // night, Pak RT slumped asleep over the ronda table, marker in
      // hand, the pos lamp glowing warm. timeJump: true on this shot
      // (G14 — day -> night skips whole times of day).
      return driftCam(
        fullCam({ pos: [1.0, 1.7, -18.0], look: [PAK_RT_TIDUR[0], 1.0, PAK_RT_TIDUR[2]], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 sleep-writing CU (f417-528, NIGHT): "[whispers] Puasa
      // sepuluh hari... salat dua belas rakaat..." — close on his hand
      // writing the list with the pos ronda marker, eyes closed. CUT
      // from S5 (same subject Pak RT, size change + push movement in
      // the incoming shot).
      // S6 FIX (Fase 2, 2026-12-09, pre-viz f472): the old camera
      // ([1.8, 1.4, -18.6] look [3.2, 1.0, -19.3]) put the sleeping
      // head exactly on the look target, so the face filled the whole
      // frame and the hand/paper never filmed. New camera due SOUTH of
      // the table ([3.3, 1.45, -17.5], look [3.25, 0.9, -19.3]) —
      // the sightline to the paper no longer passes through the head:
      // head at the left third, hand + paper centred. S5->S6 cut is
      // felt via ~58° angle change (SW -> S).
      return driftCam(
        fullCam({ pos: [3.3, 1.45, -17.5], look: [3.25, 0.9, -19.3], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7:
      // S7 paper clue (f528-612, NIGHT): "jangan potong kuku..." —
      // MACRO close-up of the paper on the table + the marker (cap
      // lost) — the SAME paper as S1, being written. The whisper
      // continues over this shot (Pak RT's face off-frame). Tighter
      // than S6 (size x1.48) so the S6->S7 dissolve is felt.
      // S7 FIX (Fase 2, 2026-12-09, pre-viz f570 x5): paper rotated so
      // the text reads horizontally (was ~90° sideways); pull-back to
      // 1.8 m FAILED — a dark foreground wall slab south of the table
      // occludes the paper's right lines from that spot; widening fov
      // to 60-62 at 0.9 m STILL clipped the last "M"/"KU" of lines 3-4
      // — the flat paper's near edge is much closer than its far edge,
      // so the frame is narrowest exactly at the bottom lines; raising
      // the camera to 1.9 m evened the near/far distance but the slab
      // (left edge ~19° right of view) still covers the line ends.
      // Camera shifted 0.2 m NORTH so the view rotates ~16° away from
      // the slab (slab now ~35° right, outside the 27° half-fov);
      // text reads at a slight ~16° slant, natural for a desk paper.
      return driftCam(
        fullCam({ pos: [2.6, 1.9, -19.1], look: [3.3, 0.9, -19.3], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 two-shot (f612-765, back to DAY): Bu RT "[laughs] Pak RT
      // nuduh saya, nuduh Pak Darto — ternyata dia sendiri!" — Bu RT
      // + Pak RT (L-034: angular separation 15.71° vs horizontal FOV
      // 26.86° at fov 46 — both faces + margins fit, computed not
      // guessed; camera 5.59 m from Bu RT, under the 5.8 m
      // [SPEAKER_FRAMING] limit), Pak Darto laughing visually at the
      // frame edge.
      // timeJump: true on this shot (G14 — night -> day steps
      // backwards; the flashback ends and we are back in the present).
      return driftCam(
        fullCam({ pos: [-0.5, 1.5, -14.5], look: [3.65, 1.42, -17.25], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 9:
      // S9 doa book find (f765-922): "[gasps] Nah! Ini ritualnya!
      // Harus dibaca tujuh kali, kalau salah nggak sah!" — Pak RT
      // finds the small doa book on the ronda table and holds it up,
      // panicking — treating the doa like a password. The "seven
      // times" rule is HIS panicked invention, corrected by N7+N8.
      // CAMERA_ENTROPY fix (2026-12-09): speakerCloseShot
      // (speaker_mcu family) — a proper MCU on the panicking speaker;
      // camera due south of him (pos ronda yard, between the two
      // pre-viz-verified spots S6 [3.3,-17.5] / S7 [2.6,-19.1]),
      // viewing direction still north like the old camera, so no new
      // cross-axis flip vs S8/S10.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, fov: 42, progress: u, t: f });
    case 10: {
      // S10 Pak Ustadz enters (f922-1053): "[chuckles] Doa ini
      // terkenal, isinya baik — boleh dibaca." — Pak Ustadz walks in
      // from the south [1.0, -21.0] to [1.0, -22.5] (breakdown
      // actorMotion, 3.8 s) while speaking.
      // CAMERA_ENTROPY fix (2026-12-09): followTrackShot
      // (follow_track family) tracking his walk. Offset z NEGATIVE
      // keeps the camera NORTH of him looking SOUTH (cross-axis,
      // same side as the old camera and as S11) — he walks TOWARD
      // the camera into his mark, face visible the whole shot
      // (R1 fix 2026-12-09: the north-to-south walk showed only his
      // back while speaking, failing hero_visible). Offset -3.5 m
      // (not -2.4): the framing gate evaluates the head at the
      // STATIC mark, so the camera must stay >= ~1.7 m north of the
      // mark at u=0 — at -2.4 the head box corner hit ndc -1.97.
      // Walk spans 114f of the 131f shot (3.8 s), so actorPos
      // interpolates on walkU, not u.
      const walkU = clamp01((f - s.a) / 114);
      return followTrackShot({
        actorPos: [1.0, 0, lerp(-21.0, -22.5, walkU)],
        offset: [-0.5, 1.4, -3.5],
        lookOffset: [0, 1.15, 0.3],
        fov: 46,
        t: f,
      });
    }
    case 11:
      // S11 Pak Ustadz CU (f1053-1131): "Tapi sanadnya lemah." —
      // tighter fov than S10 + closer ray, so the cut is felt (size
      // x2.58). Pak RT listens at the frame edge, mouth closed (dash).
      // CUT from S10 (same subject, size change + push movement).
      return driftCam(
        fullCam({ pos: [1.0, 1.5, -24.8], look: [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]], fov: 32 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 DALIL CUTAWAY part 1 (f1131-1218): "Doa ini dhaif kata
      // ulama —" — cutawayBrollShot, first half of the orbit arc
      // around the doa board; the full doa text reads, the DHAIF label
      // starts lighting up. Diorama group only (street hidden).
      return cutawayBrollShot({
        center: [PAPAN_DOA_POS[0], 1.2, PAPAN_DOA_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 13: {
      // S13 DALIL CUTAWAY part 2 (f1218-1334): "tapi isinya baik, jadi
      // boleh dibaca." — first half (u 0→0.5): second half of the
      // orbit arc; the DHAIF label glows fully. Second half (u 0.5→1):
      // smooth pan+dolly to the DHAIF status label east of the board,
      // so "DHAIF — kata para ulama" actually READS on screen (same
      // verified face-on pose as episode 1's ayat placard — identical
      // local geometry: label at [1.8, 0.3, -1.9], camera 4.6 m away,
      // iris 1.68 m fits the 1.5 m placard).
      const boardCam = cutawayBrollShot({
        center: [PAPAN_DOA_POS[0], 1.2, PAPAN_DOA_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
      const labelCam: Cam = {
        pos: [0.34, 1.5, 2.39],
        look: [2.05, 1.35, -1.88],
        fov: 36,
        roll: 0,
      };
      const sRaw = clamp01((u - 0.5) / 0.5);
      const s = sRaw * sRaw * (3 - 2 * sRaw);
      return {
        pos: [
          lerp(boardCam.pos[0], labelCam.pos[0], s),
          lerp(boardCam.pos[1], labelCam.pos[1], s),
          lerp(boardCam.pos[2], labelCam.pos[2], s),
        ],
        look: [
          lerp(boardCam.look[0], labelCam.look[0], s),
          lerp(boardCam.look[1], labelCam.look[1], s),
          lerp(boardCam.look[2], labelCam.look[2], s),
        ],
        fov: lerp(boardCam.fov, labelCam.fov, s),
        roll: 0,
      };
    }
    case 14:
      // S14 calm reading (f1334-1403, MUSALA INTERIOR, local coords):
      // "Baik... saya baca pelan-pelan saja," — Pak RT reads the doa
      // slowly and calmly, warga around him; the rak sandal santri
      // reads in frame. Interior group only (street hidden).
      return driftCam(
        fullCam({ pos: [0, 1.5, 1.5], look: [0, 1.2, -1.0], fov: 38 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 bersih-bersih wide (f1403-1451, MUSALA INTERIOR): "bareng
      // warga di musala." — wide: warga cleaning the musala (brooms,
      // bucket), Pak RT cleaning with them; the mimbar + rak sandal
      // read. Same subject Pak RT, CU -> wide (dissolve 8f).
      return driftCam(
        fullCam({ pos: [2.5, 1.8, 2.5], look: [0, 1.0, -1.0], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 16:
      // S16 loteng discovery (f1451-1528, MUSALA INTERIOR): "Pak RT
      // nemu kotak terkunci di loteng musala." — medium: Pak RT on the
      // attic ladder staring at the dusty locked box with the old rusty
      // padlock. He climbed up off-screen during the S15->S16 dissolve.
      // S16 FIX (Fase 2, 2026-12-09, pre-viz f1490): the old camera
      // (y 1.2, look-up) hid the box behind the loft edge (y 2.40) —
      // only the ladder + Pak RT's back filmed. Raised to y 2.35 so
      // the sightline clears the loft edge (2.51 at the notch) and the
      // box reads with Pak RT below it.
      // CAMERA_ENTROPY fix (2026-12-09): parallaxRevealShot
      // (foreground_frame family) — lateral slide ±0.4 m at y 2.35,
      // symmetric around the verified camera, look locked on the box;
      // the loft edge / ladder sweep the foreground as the reveal.
      // Sightline height at the loft edge is unchanged by the slide
      // (y 2.35 -> 2.6), only the crossing x shifts. Slide CAPPED at
      // ±0.4 m: pre-viz proved the box reads at camera x +0.50 (f1510)
      // but vanishes at +0.60 (f1527, blank wall) — something occludes
      // past +0.5; ±0.4 keeps margin. Re-verify at f1527 after any change.
      return parallaxRevealShot({
        subject: [0, 2.6, -3.0],
        startPos: [-0.4, 2.35, 0.5],
        endPos: [0.4, 2.35, 0.5],
        progress: u,
        fov: 46,
        t: f,
      });
    case 17:
      // S17 box CU + CTA (f1528-1599, MUSALA INTERIOR): "Isinya apa?
      // Komen tebakan kalian!" — close on the locked box + rusty
      // padlock + faded UNREADABLE label (deliberate — a clue, not an
      // answer). On-screen text: "KOTAK LOTENG MUSALA — ISINYA APA?
      // KOMEN TEBAKAN KALIAN". Last frame = the box, NO fade.
      return driftCam(
        fullCam({ pos: [0, 2.2, -1.0], look: [0, 2.6, -3.0], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    default:
      return fullCam({ pos: [1.2, 1.77, -21.8], look: [3.85, 1.6, -21.3], fov: 40 }); // S1 FIX: 2.70 m macro (was [2.25, 1.7, -21.65] -> [3.85, 1.6, -21.35])
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.77, -21.8], look: [3.85, 1.6, -21.3], fov: 40 }); // S1 FIX: 2.70 m macro
}
