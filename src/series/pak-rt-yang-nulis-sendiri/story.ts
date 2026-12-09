// Story timeline, 17 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Pak RT Yang Nulis Sendiri?!"
// (pak-rt-yang-nulis-sendiri, RETIMED 2026-12-09 from the real ElevenLabs
// `voice/words.json` TAKE 1 FINAL: 121 aligner words (117 per script —
// the 5 audio tags are filtered from the alignment; 3 em-dash tokens
// count in the aligner), last word ends 50.88 s, 2.38 w/s).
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
// `voice/words.json` take 1). Words start at f0 (NO leading silence —
// the hook is the mystery paper in seconds 1-2, narrated from the
// first frame). Every shot starts on the first word of its phrase and
// ends on the next shot's first word, so inter-line pauses ride on the
// outgoing shot's tail (jamu-air-gula / fakta-unik retime precedent).
// Shot starts are round(word.s * 30); split lines cut at the phrase
// boundary (L1 "Jawabannya", L3 "Semalam", L4 "jangan", L8 "Tapi", L9
// "tapi", L10 "bareng", L11 "Isinya"). Longest shot S2 = 170f (5.67 s,
// under the 6.5 s [CHECK SHOTS] cap); mean shot 89.8f (2.99 s,
// channel band 2.5-3.0 s + 0.2 tol = max 3.2 s).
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
// where the subject stays, `cut` ONLY on S5 (same subject Pak RT,
// flashback wide -> CU sleep-writing + push movement) and S11 (same
// subject Pak Ustadz, medium -> CU + push movement).
// Time: ONE morning + ONE FLASHBACK semalam (S4-S6, night). timeJump:
// true on shot S4 (day -> night, narrated "Semalam") AND shot S7
// (night -> day, return to the present) — G14 [TIME_JUMP_UNMARKED]
// requires the marker on BOTH jumps; the cutaway diorama is exempt
// from time continuity (scene contains "cutaway") and the musala
// interior uses atemporal light "indoor".
// Cross-axis: S10-S11 camera north [1.0, 1.6, -26.5] looking SOUTH
// down the street — [NO_CROSS_AXIS] satisfied. Shot 1 (macro close-up
// of the mystery paper on the pos ronda board) uses a MIRRORED offset
// (z -0.3, south side) vs episode 1's shot 1 (z +0.3) at a different
// board position — not a copy-paste.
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
  fullCam,
  lerp,
  macroInsertShot,
  shotAt,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  PAK_RT_BASE,
  PAK_RT_DENGAR,
  PAK_RT_TIDUR,
  PAK_USTADZ_BASE,
  PAPAN_DOA_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 1526; // 50.88s @ 30fps (RETIMED from real voice/words.json take 1 FINAL — last word ends 50.88 s; 121 aligner words, 2.38 w/s; words start at f0, no leading silence)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (11 beats = 11 voice lines, 17 shots).
// S2 spans the L1 tail (narrator) + L2 (Pak RT dialogue) — mapped to
// beat 2 because Pak RT speaks for most of the shot (mouth gate).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6, 9: 7, 10: 8,
  11: 8, 12: 9, 13: 9, 14: 10, 15: 10, 16: 11, 17: 11,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 78, light: "day", scene: "jalan_pesantren_rel", subject: "kertas_ritual_rajab" },
  { id: 2, a: 78, b: 248, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 248, b: 312, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 312, b: 362, light: "night", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 5, a: 362, b: 474, light: "night", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "cut" },
  { id: 6, a: 474, b: 543, light: "night", scene: "jalan_pesantren_rel", subject: "kertas_ritual_rajab", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 543, b: 684, light: "day", scene: "jalan_pesantren_rel", subject: "bu_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 8, a: 684, b: 808, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 808, b: 964, light: "day", scene: "jalan_pesantren_rel", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 964, b: 1079, light: "day", scene: "jalan_pesantren_rel", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 1079, b: 1151, light: "day", scene: "jalan_pesantren_rel", subject: "pak_ustadz", transition: "cut" },
  { id: 12, a: 1151, b: 1207, light: "day", scene: "cutaway_doa", subject: "papan_doa", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1207, b: 1270, light: "day", scene: "cutaway_doa", subject: "papan_doa", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1270, b: 1337, light: "indoor", scene: "musala_interior", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1337, b: 1394, light: "indoor", scene: "musala_interior", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1394, b: 1467, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1467, b: TOTAL, light: "indoor", scene: "musala_interior", subject: "kotak_loteng_musala", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 4.11, amp: 0.04, dur: 6 }, // Punch: "kaget." — S2 (f123)
  { t: 9.87, amp: 0.04, dur: 6 }, // Punch: "bener!" — S3 (f296)
  { t: 31.41, amp: 0.05, dur: 7 }, // Panic button: "sah!" — S9 (f942)
  { t: 50.54, amp: 0.05, dur: 7 }, // CTA button: "kalian!" — S17 (f1516)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 8.5, focus: () => [3.85, 1.6, -21.0] },
  { f: 78, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 248, cInf: 11.5, focus: () => [3.5, 1.3, -21.0] },
  { f: 312, cInf: 11.0, focus: () => [PAK_RT_TIDUR[0], 1.0, PAK_RT_TIDUR[2]] },
  { f: 362, cInf: 10.5, focus: () => [3.2, 1.0, -19.3] },
  { f: 474, cInf: 10.5, focus: () => [3.3, 0.9, -19.3] },
  { f: 543, cInf: 11.0, focus: () => [3.65, 1.42, -17.25] },
  { f: 684, cInf: 10.5, focus: () => [PAK_RT_DENGAR[0], 1.4, PAK_RT_DENGAR[2]] },
  { f: 808, cInf: 10.5, focus: () => [PAK_RT_BASE[0], 1.2, PAK_RT_BASE[2]] },
  { f: 964, cInf: 10.5, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1079, cInf: 10.5, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1151, cInf: 10.0, focus: () => [PAPAN_DOA_POS[0], 1.2, PAPAN_DOA_POS[2]] },
  { f: 1207, cInf: 10.0, focus: () => [PAPAN_DOA_POS[0], 1.2, PAPAN_DOA_POS[2]] },
  { f: 1270, cInf: 10.5, focus: () => [0, 1.2, -1.0] },
  { f: 1337, cInf: 11.5, focus: () => [0, 1.0, -1.0] },
  { f: 1394, cInf: 10.5, focus: () => [0, 2.6, -3.0] },
  { f: 1467, cInf: 10.0, focus: () => [0, 2.6, -3.0] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-78, words from f0): macro close-up of the mystery
      // paper "RITUAL RAJAB" on the pos ronda board — the paper fills
      // the frame; the jadwal ronda glimpses at the edge (CLUE 1).
      // Camera due WEST of the paper, target 0.15 m west of the paper
      // face so every gate ray clears the board's AABB (bedug-macro
      // precedent: never aim at a prop centre inside its own AABB).
      // L-035: NO actor in this shot — Pak RT enters in S2. Offset z
      // MIRRORED (-0.3, south side) vs episode 1's shot 1 (+0.3) so
      // [S1_COPY_PASTE] does not fire on the same hook concept.
      return driftCam(
        fullCam(macroInsertShot({ target: [3.85, 1.6, -21.0], offset: [-1.6, 0.1, -0.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 CU (f78-248): ekor narasi L1 "Jawabannya bikin Pak RT
      // sendiri kaget." (f78-f157, mulut Pak RT TERTUTUP) lalu L2
      // "[gasps] Tulisannya... sama persis kayak tulisan saya?!"
      // (f157-f248, dia bicara). Pak RT at the board, staring tensely
      // at the jadwal ronda beside the kertas; the paper reads at the
      // frame edge. Camera south-west on the road (look between his
      // face and the paper so both read: him NDC x ~-0.27, paper
      // ~+0.87), slow push-in across the narration->dialogue gap.
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -18.6], look: [3.2, 1.45, -21.0], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3 wide reveal (f248-312): "Banyak yang nebak Pak RT sendiri
      // — bener!" — wide of the pos ronda in the morning: Pak RT + the
      // board + jemuran sarung + the pesantren street. The answer lands.
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -17.5], look: [3.0, 1.3, -21.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 FLASHBACK (f312-362, NIGHT): "Semalam dia ketiduran di pos
      // ronda." — the word "Semalam" triggers the jump: pos ronda at
      // night, Pak RT slumped asleep over the ronda table, marker in
      // hand, the pos lamp glowing warm. timeJump: true on this shot
      // (G14 — day -> night skips whole times of day).
      return driftCam(
        fullCam({ pos: [1.0, 1.7, -18.0], look: [PAK_RT_TIDUR[0], 1.0, PAK_RT_TIDUR[2]], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 sleep-writing CU (f362-474, NIGHT): "[whispers] Puasa
      // sepuluh hari... salat dua belas rakaat..." — close on his hand
      // writing the list with the pos ronda marker, eyes closed. CUT
      // from S4 (same subject Pak RT, size change x2.01 + push
      // movement in the incoming shot).
      return driftCam(
        fullCam({ pos: [1.8, 1.4, -18.6], look: [3.2, 1.0, -19.3], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 paper clue (f474-543, NIGHT): "jangan potong kuku..." —
      // MACRO close-up of the paper on the table + the marker (cap
      // lost) — the SAME paper as S1, being written. The whisper
      // continues over this shot (Pak RT's face off-frame). Tighter
      // than S5 (size x2.35) so the S5->S6 dissolve is felt
      // ([SHOT_TOO_SIMILAR] fix 2026-12-09: fov 40->28 + camera
      // closer, 1.7 m -> 0.9 m).
      return driftCam(
        fullCam({ pos: [2.6, 1.3, -18.9], look: [3.3, 0.9, -19.3], fov: 28 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7:
      // S7 two-shot (f543-684, back to DAY): Bu RT "[laughs] Pak RT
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
    case 8:
      // S8 ashamed CU (f684-808): "Saya nuduh Pak Darto, nuduh Bu
      // RT... ternyata saya sendiri?" — Pak RT CU, head bowed in
      // shame; Bu RT at the frame edge listening (mouth closed, dash).
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -15.8], look: [PAK_RT_DENGAR[0], 1.4, PAK_RT_DENGAR[2]], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 doa book find (f808-964): "[gasps] Nah! Ini ritualnya!
      // Harus dibaca tujuh kali, kalau salah nggak sah!" — Pak RT
      // finds the small doa book on the ronda table and holds it up,
      // panicking — treating the doa like a password. The "seven
      // times" rule is HIS panicked invention, corrected by L8+L9.
      return driftCam(
        fullCam({ pos: [1.4, 1.5, -19.0], look: [PAK_RT_BASE[0], 1.2, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 10:
      // S10 Pak Ustadz enters (f964-1079): "[chuckles] Doa ini
      // terkenal, isinya baik — boleh dibaca." — Pak Ustadz walks in
      // from the north [1.0, -24.0] to [1.0, -22.5] (breakdown
      // actorMotion, 3.8 s) while speaking. Camera NORTH of him
      // looking SOUTH down the street (cross-axis): Pak Ustadz + the
      // road + the pos ronda behind him. He walks AWAY from the camera
      // into his mark, never across its ray.
      return driftCam(
        fullCam({ pos: [1.0, 1.6, -26.5], look: [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 11:
      // S11 Pak Ustadz CU (f1079-1151): "Tapi sanadnya lemah." —
      // tighter fov than S10 + closer ray, so the cut is felt (size
      // x2.58). Pak RT listens at the frame edge, mouth closed (dash).
      // CUT from S10 (same subject, size change + push movement).
      return driftCam(
        fullCam({ pos: [1.0, 1.5, -24.8], look: [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]], fov: 32 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 DALIL CUTAWAY part 1 (f1151-1207): "Doa ini dhaif kata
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
      // S13 DALIL CUTAWAY part 2 (f1207-1270): "tapi isinya baik, jadi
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
      // S14 calm reading (f1270-1337, MUSALA INTERIOR, local coords):
      // "Baik... saya baca pelan-pelan saja," — Pak RT reads the doa
      // slowly and calmly, warga around him; the rak sandal santri
      // reads in frame. Interior group only (street hidden).
      return driftCam(
        fullCam({ pos: [0, 1.5, 1.5], look: [0, 1.2, -1.0], fov: 38 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 bersih-bersih wide (f1337-1394, MUSALA INTERIOR): "bareng
      // warga di musala." — wide: warga cleaning the musala (brooms,
      // bucket), Pak RT cleaning with them; the mimbar + rak sandal
      // read. Same subject Pak RT, CU -> wide (dissolve 8f).
      return driftCam(
        fullCam({ pos: [2.5, 1.8, 2.5], look: [0, 1.0, -1.0], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 16:
      // S16 loteng discovery (f1394-1467, MUSALA INTERIOR): "Pak RT
      // nemu kotak terkunci di loteng musala." — look-up medium: Pak RT
      // on the attic ladder staring at the dusty locked box with the
      // old rusty padlock. He climbed up off-screen during the S15->S16
      // dissolve.
      return driftCam(
        fullCam({ pos: [0, 1.2, 0.5], look: [0, 2.6, -3.0], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 box CU + CTA (f1467-1526, MUSALA INTERIOR): "Isinya apa?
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
      return fullCam({ pos: [2.25, 1.7, -20.7], look: [3.85, 1.6, -21.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [2.25, 1.7, -20.7], look: [3.85, 1.6, -21.0], fov: 40 });
}
