// Story timeline, 21 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Pak RT Nyari Ritual Rajab"
// (pak-rt-cari-ritual-rajab, RETIMED 2026-12-08 from the real ElevenLabs
// `voice/words.json` TAKE 6 FINAL: 153 aligner words (150 per script —
// the 5 audio tags are filtered from the alignment; 3 em-dash tokens
// count in the aligner), last word ends 64.57 s, 2.37 w/s).
//
// MISTERI A — JANGAN DIUNGKAP DI EPISODE INI (jawaban untuk episode 2):
// siapa yang nempelin kertas "RITUAL RAJAB"? Ternyata PAK RT SENDIRI
// yang nulis waktu ketiduran di pos ronda malam sebelumnya. (Also
// recorded in SCRIPT.md, breakdown.ts and comms/muse.md.)
//
// TIMING — REAL (retimed 2026-12-08 from the real ElevenLabs
// `voice/words.json` take 6). Words start at f0 (NO leading silence —
// the hook is the mystery paper in seconds 1-2, narrated from the
// first frame). Every shot starts on the first word of its phrase and
// ends on the next shot's first word, so inter-line pauses ride on the
// outgoing shot's tail (jamu-air-gula / fakta-unik retime precedent).
// Shot starts are round(word.s * 30); split lines cut at the phrase
// boundary (L1 "ada", L2 "salat", L3 "Maka", L5 "Terus", L9 "Di",
// L11 "ganti", L13 "Petunjuk:"/"Komen"). Longest shot S11 = 150f
// (5.0 s, under the 6.5 s [CHECK SHOTS] cap); mean shot 92.2f (3.07 s,
// channel band 2.5-3.0 s + 0.2 tol = max 3.2 s — the take-2 voice
// (68.43 s) FAILED [CHANNEL_PACING] at 3.26 s/shot, which is why the
// script was cut to 150 words / 64.57 s).
//
// GEOMETRY — Fase 1 ESTIMASI from SitePlan v2 (seed 175414, straight,
// 48 m, alley 5.2 m, edges houses|houses): hero lot RIGHT pos
// [5.7, 0, -15.5]; the street leaves the lot EMPTY and world.ts builds
// the house. Pos ronda board [4.2, -21.5] on the east shoulder north;
// Pak RT reads it from [3.2, -21.0]. Lapak sayur [-4.2, -19.5] on the
// west shoulder; Pak Darto stands east of it [-2.4, -19.0], Pak RT
// beside him [-2.4, -18.2] (0.8 m apart — never the same spot).
// Portal satpam [0, -23.0] arches over the road at the north end.
// Vista house (-8, 0, -29) (off-centre). VERIFIKASI AKURAT MENUNGGU
// Fase 2 (real createVillageStreet replay + qa_world_audit).
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings —
// `jalan_kampung_klaster` (the ONE rolled site: board, street, lapak,
// portal) plus `cutaway_dalil` (the isolated Dalil Cutaway diorama,
// S13-S14 only — NOT a second street, per-shot .visible group).
// Dissolves follow Rule B: 12f on a scene/subject change, 8f where the
// subject stays, `cut` ONLY on S4 (same subject Pak RT, paper-read ->
// crash-zoom reaction + crash-zoom movement in the incoming shot) and
// S9 (same subject Pak Darto, CU -> medium + drift movement).
// Time: ONE morning (pagi buta, 05:30), NO timeJump anywhere — the
// cutaway diorama is exempt from time continuity.
// Cross-axis: S21 is north→south (camera just south of the portal
// [0.5, -22.6] looking south down the whole street) —
// [NO_CROSS_AXIS] satisfied. Shot 1 (macro close-up of the mystery
// paper on the pos ronda board) is not copied from any previous
// episode's shot 1.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  crashZoomShot,
  cutawayBrollShot,
  driftCam,
  dutchReactionShot,
  followTrackShot,
  fullCam,
  lerp,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BU_RT_BASE,
  KALENDER_DALIL_POS,
  PAK_DARTO_BASE,
  PAK_RT_BASE,
  PAK_RT_JALAN,
  PAK_RT_LAPAK,
  PAK_USTADZ_BASE,
  PAPAN_POS_RONDA_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 1937; // 64.57s @ 30fps (RETIMED from real voice/words.json take 6 FINAL — last word ends 64.57 s; 153 aligner words, 2.37 w/s; words start at f0, no leading silence)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (13 beats = 13 voice lines, 21 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6,
  11: 7, 12: 8, 13: 9, 14: 9, 15: 10, 16: 11, 17: 11, 18: 12,
  19: 13, 20: 13, 21: 13,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 48, light: "day", scene: "jalan_kampung_klaster", subject: "kertas_ritual_rajab" },
  { id: 2, a: 48, b: 105, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 105, b: 189, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 189, b: 257, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "cut" },
  { id: 5, a: 257, b: 328, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 328, b: 379, light: "day", scene: "jalan_kampung_klaster", subject: "bu_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 379, b: 451, light: "day", scene: "jalan_kampung_klaster", subject: "bu_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 451, b: 521, light: "day", scene: "jalan_kampung_klaster", subject: "pak_darto", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 521, b: 623, light: "day", scene: "jalan_kampung_klaster", subject: "pak_darto", transition: "cut" },
  { id: 10, a: 623, b: 738, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 738, b: 888, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 888, b: 1022, light: "day", scene: "jalan_kampung_klaster", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1022, b: 1164, light: "day", scene: "cutaway_dalil", subject: "kalender_dalil", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1164, b: 1256, light: "day", scene: "cutaway_dalil", subject: "kalender_dalil", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1256, b: 1386, light: "day", scene: "jalan_kampung_klaster", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1386, b: 1452, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1452, b: 1587, light: "day", scene: "jalan_kampung_klaster", subject: "papan_baru_rajab", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1587, b: 1727, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1727, b: 1780, light: "day", scene: "jalan_kampung_klaster", subject: "kertas_ritual_rajab", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1780, b: 1876, light: "day", scene: "jalan_kampung_klaster", subject: "kertas_ritual_rajab", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1876, b: TOTAL, light: "day", scene: "jalan_kampung_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 8.47, amp: 0.04, dur: 6 }, // Punch: "rakaat?!" — S4 (f254)
  { t: 17.31, amp: 0.04, dur: 6 }, // Punch: "pertama!" — S8 (f519)
  { t: 24.6, amp: 0.04, dur: 6 }, // Accusation punch: "Pasti!" — S11 (f738)
  { t: 52.09, amp: 0.05, dur: 7 }, // Twist button: "nakal!" — S17 (f1563)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.5, focus: () => [4.05, 1.6, -21.5] },
  { f: 48, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 105, cInf: 13.0, focus: () => [3.6, 1.5, -21.3] },
  { f: 189, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 257, cInf: 13.0, focus: () => [PAK_RT_JALAN[0], 1.4, PAK_RT_JALAN[2]] },
  { f: 328, cInf: 13.0, focus: () => [-2.9, 1.4, -17.6] },
  { f: 379, cInf: 12.0, focus: () => [BU_RT_BASE[0], 1.4, BU_RT_BASE[2]] },
  { f: 451, cInf: 12.0, focus: () => [PAK_DARTO_BASE[0], 1.4, PAK_DARTO_BASE[2]] },
  { f: 521, cInf: 13.0, focus: () => [-3.1, 1.3, -19.2] },
  { f: 623, cInf: 13.0, focus: () => [PAK_RT_LAPAK[0], 1.2, PAK_RT_LAPAK[2]] },
  { f: 738, cInf: 13.0, focus: () => [PAK_RT_LAPAK[0], 1.45, PAK_RT_LAPAK[2]] },
  { f: 888, cInf: 13.0, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1022, cInf: 12.0, focus: () => [KALENDER_DALIL_POS[0], 1.65, KALENDER_DALIL_POS[2]] },
  { f: 1164, cInf: 12.0, focus: () => [KALENDER_DALIL_POS[0], 1.65, KALENDER_DALIL_POS[2]] },
  { f: 1256, cInf: 13.0, focus: () => [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]] },
  { f: 1386, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.3, PAK_RT_BASE[2]] },
  { f: 1452, cInf: 12.0, focus: () => [4.05, 1.5, -20.8] },
  { f: 1587, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.4, PAK_RT_BASE[2]] },
  { f: 1727, cInf: 10.5, focus: () => [4.05, 1.6, -21.5] },
  { f: 1780, cInf: 12.0, focus: () => [4.1, 1.4, -21.5] },
  { f: 1876, cInf: 14.0, focus: () => [2.0, 1.4, -16.0] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-48, words from f0): macro close-up of the mystery
      // paper "RITUAL RAJAB???" on the pos ronda board — the paper
      // fills the frame; the jadwal ronda glimpses at the edge (CLUE 1).
      // Camera due WEST of the paper, target 0.15 m west of the paper
      // face so every gate ray clears the board's AABB (bedug-macro
      // precedent: never aim at a prop centre inside its own AABB).
      return driftCam(
        fullCam(macroInsertShot({ target: [4.05, 1.6, -21.5], offset: [-1.6, 0.1, 0.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 CU: "ada kertas yang tidak ada kemarin." — Pak RT at the
      // board, staring tensely at the paper; the paper reads at the
      // frame edge. Camera south-west on the road.
      // [FIX 2026-12-08 integrasi: fov 36→38 — papan_pos_ronda 93% in
      // frame ([BOARD_CLIPPED]); +2° muat tepi utara papan.]
      return driftCam(
        fullCam({ pos: [1.6, 1.5, -19.0], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3 paper read: "Ritual Rajab? Puasa sepuluh hari," — Pak RT
      // holds the paper, reading the list; the board behind him.
      // Camera south, both Pak RT and the paper in frame.
      // [FIX 2026-12-08 integrasi: fov 44→50 — cut 2→3 [SHOT_TOO_SIMILAR]
      // (size x1.24, perlu ≥1,35); S3 lebih lebar → rasio ukuran vs S2
      // naik ke ~1,41. Sudut kamera tidak berubah, jadi cut 3→4 (angle
      // 32°) tetap lolos.]
      return driftCam(
        fullCam({ pos: [2.0, 1.55, -19.3], look: [3.6, 1.5, -21.3], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 crash-zoom reaction: "salat dua belas rakaat?!" — camera
      // snaps from fov 54 to 38 on his gasp. CUT from S3 (same subject
      // Pak RT, size change + crash-zoom movement in the incoming shot).
      // [FIX 2026-12-08 integrasi: toFov 36→38 — papan_pos_ronda 94% in
      // frame ([BOARD_CLIPPED]); +2° muat tepi utara papan.]
      // [FIX 2026-12-08 integrasi #2: fromPos [1.8,-19.2]→[3.0,-19.2]
      // (hampir tepat di selatan Pak RT) — pre-viz f223 membuktikan
      // framing settle crash-zoom memotong teks kertas jadi "TUAL RAJ"
      // di tepi kanan (56% in frame): kertas 1 m di timur Pak RT
      // mustahil muat penuh dalam CU ketat, jadi kamera digeser ke
      // selatan supaya kertas/jadwal keluar frame penuh (≤5%).]
      return crashZoomShot({
        target: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fromPos: [3.0, 1.5, -19.2],
        fromFov: 54,
        toFov: 38,
        progress: u,
        t,
      });
    case 5: {
      // S5 follow-track walk: "Pak RT yakin dia ketinggalan ritual
      // wajib." — Pak RT walks north-west along the road from the
      // street spot [0.8, -18.0] toward Bu RT [-2.0, -17.9] (2.8 m in
      // 2.4 s — a purposeful walk). The tracked position is his TRUE
      // position each frame (L023 — no phantom drift on a fixed base).
      const px = lerp(PAK_RT_JALAN[0], -2.0, u);
      const pz = lerp(PAK_RT_JALAN[2], -17.9, u);
      // [FIX 2026-12-08 integrasi #3: fov 56 MENYEBABKAN [ROAD_FRACTION]
      // S5 f293 (tanah 58% frame, black void) — fov kembali 46. Sebagai
      // gantinya offset follow digeser timur (-1,4→-0,5): kamera lebih
      // di selatan Pak RT, papan_pos_ronda jatuh keluar frame penuh
      // (≤5%) sepanjang jalan, bukan 82% di awal.]
      return followTrackShot({
        actorPos: [px, 0, pz],
        offset: [-0.5, 1.4, 2.4],
        lookOffset: [0, 1.15, -0.3],
        fov: 46,
        t,
      });
    }
    case 6:
      // S6 arrival: "Maka dia keliling kampung bertanya." — Pak RT has
      // arrived at Bu RT's terrace (the last steps were covered
      // off-screen during the S5->S6 cut); two-shot, Bu RT + Pak RT,
      // the terrace + papan iuran in frame.
      // [FIX 2026-12-08 R1: camera 1.5 m further south + look at the
      // true 3D midpoint + fov 42→46 — R1 stills (s_331/s_353/s_375)
      // cut Pak RT's right cheek/eye at the frame edge; the two faces
      // (1.22 m apart) could not both fit whole at 2.5 m / fov 42.]
      return driftCam(
        fullCam({ pos: [-1.2, 1.5, -14.3], look: [-2.9, 1.4, -17.85], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 7:
      // S7 Bu RT CU: "Puasa sepuluh hari berturut-turut, Pak!" —
      // tighter fov than S6 + closer ray, so the cut is felt. Pak RT
      // listens at the frame edge, mouth closed (dash).
      // [FIX 2026-12-08 integrasi: fov 36→28 — cut 6→7 [SHOT_TOO_SIMILAR]
      // (size x1.15, perlu ≥1,35); CU Bu RT lebih ketat → rasio vs S6
      // naik ke ~1,48. Sudut/look tidak berubah, jadi cut 7→8 (aim
      // 1,50 fw) tetap lolos.]
      return driftCam(
        fullCam({ pos: [-1.6, 1.5, -15.9], look: [BU_RT_BASE[0], 1.4, BU_RT_BASE[2]], fov: 28 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 Pak Darto CU: "Salat dua belas rakaat malam pertama!" —
      // Pak Darto at his cart, excited; the lapak's vegetables read at
      // the frame bottom. Camera south-east on the road.
      return driftCam(
        fullCam({ pos: [-1.2, 1.5, -17.6], look: [PAK_DARTO_BASE[0], 1.4, PAK_DARTO_BASE[2]], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 Pak Darto medium: "Terus makan kurma tujuh biji tengah
      // malam!" — wider than S8 (Pak Darto + the cart's near side +
      // kurma basket read). CUT from S8 (same subject, size change
      // + drift movement in the incoming shot).
      // [FIX 2026-12-08 integrasi: look LAMA [-3.1, -19.2] (tengah antara
      // Darto dan lapak) TEPAT di tiang listrik jalan (pole [-3.02,
      // -19.2], garis tiang tiap 14 m dari createVillageStreet) — tiang
      // putih tebal membelah frame jadi dua di pre-viz f570 + preflight
      // qa_occlusion FAIL 10x [OCCLUSION_FACE]/[CHARACTER_VISIBILITY].
      // Look BARU ke kepala Darto (PAK_DARTO_BASE): tiang jatuh ke
      // sepertiga kiri frame DI BELAKANG bahu Darto (0,2 m di utara
      // Darto), bukan di tengah; fov 46→55 + kamera mundur 1,3 m ke
      // selatan supaya Pak RT (pendengar) + sisi timur lapak +
      // keranjang kurma tetap masuk frame — pre-viz f570 pertama
      // (kamera di -16.8) masih memotong wajah Pak RT di tepi kiri.]
      return driftCam(
        fullCam({ pos: [-0.6, 1.6, -15.5], look: [PAK_DARTO_BASE[0], 1.4, PAK_DARTO_BASE[2]], fov: 55 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 deadpan list gag: narrator VO "Dilarang potong kuku
      // sebulan? Daftarnya sudah sepanjang lengan!" — Pak RT unrolls
      // the long paper scroll (2D-welded HeldProp) at the lapak; his
      // mouth stays CLOSED (dash) — the narrator speaks, not him. The
      // scroll's far end drops toward the ground, a visual punchline.
      return driftCam(
        fullCam({ pos: [-0.8, 1.5, -17.2], look: [PAK_RT_LAPAK[0], 1.2, PAK_RT_LAPAK[2]], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 11:
      // S11 Dutch-tilt accusation: "[whispers] Pasti ini ulah Pak
      // Darto! Cuma dia yang hafal ritual aneh-aneh begini!" —
      // dutchReactionShot (recall device: Dutch tilt + squash) — Pak RT
      // points at Pak Darto, who stands beside him looking confused.
      return dutchReactionShot({
        subjectHead: [PAK_RT_LAPAK[0], 1.45, PAK_RT_LAPAK[2]],
        sideOffset: -1.8,
        dist: 2.2,
        fov: 42,
        rollDeg: 7,
        t,
      });
    case 12:
      // S12 Pak Ustadz enters: "[chuckles] Pak RT, Rajab istimewa
      // bukan karena ada ritual rahasia." — Pak Ustadz walks through
      // the portal arch (S12's actorMotions in breakdown.ts) and stops
      // on the road north; the portal frames him. Camera south, Pak RT
      // at the frame edge listening.
      return driftCam(
        fullCam({ pos: [0.2, 1.5, -20.0], look: [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 13:
      // S13 DALIL CUTAWAY part 1: "Dalam Al-Qur'an, Allah menyebut
      // empat bulan haram — Rajab salah satunya." — cutawayBrollShot,
      // first half of the orbit arc around the calendar rig; the 12
      // month tiles read, the 4 haram tiles start lighting up in
      // sequence. Diorama group only (jalan_kampung hidden this shot).
      // [FIX 2026-12-08 integrasi: radius 2.6→3.0 — iris lebih lebar
      // supaya judul "EMPAT BULAN HARAM" tidak terpotong (pre-viz).]
      return cutawayBrollShot({
        center: [KALENDER_DALIL_POS[0], 1.2, KALENDER_DALIL_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 14: {
      // S14 DALIL CUTAWAY part 2: "Di bulan haram, dosa lebih berat,
      // pahala lebih besar." — first half (u 0→0.5): second half of the
      // orbit arc; all 4 haram tiles glow, Rajab highlighted by the
      // rotating golden ring. Second half (u 0.5→1): smooth pan+dolly
      // to the ayat placard east of the calendar, so QS At-Taubah 9:36
      // actually READS on screen. [FIX 2026-12-08 integrasi: pre-viz
      // membuktikan orbit terkunci (radius 2.6) TIDAK PERNAH membingkai
      // papan ayat — komentar lama yang mengklaim ayat "terbaca" salah.
      // Radius 2.6→3.0 + pan ke pose face-on papan ayat (jarak 4,6 m,
      // iris 1,68 m muat placard 1,5 m). Ayat muncul pas narasi sampai
      // "dosa lebih berat". DoF: stop S14 tetap fokus tengah kalender —
      // jarak kamera→fokus ikut membesar saat dolly ke selatan, jadi
      // ayat tetap dekat bidang fokus di akhir pan (4,4 m vs 4,6 m).]
      const calCam = cutawayBrollShot({
        center: [KALENDER_DALIL_POS[0], 1.2, KALENDER_DALIL_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
      const ayatCam: Cam = {
        pos: [0.34, 1.5, 2.39],
        look: [2.05, 1.35, -1.88],
        fov: 36,
        roll: 0,
      };
      const sRaw = clamp01((u - 0.5) / 0.5);
      const s = sRaw * sRaw * (3 - 2 * sRaw);
      return {
        pos: [
          lerp(calCam.pos[0], ayatCam.pos[0], s),
          lerp(calCam.pos[1], ayatCam.pos[1], s),
          lerp(calCam.pos[2], ayatCam.pos[2], s),
        ],
        look: [
          lerp(calCam.look[0], ayatCam.look[0], s),
          lerp(calCam.look[1], ayatCam.look[1], s),
          lerp(calCam.look[2], ayatCam.look[2], s),
        ],
        fov: lerp(calCam.fov, ayatCam.fov, s),
        roll: 0,
      };
    }
    case 15:
      // S15 Pak Ustadz CU: "Cuma dua: perbanyak amal baik, jangan
      // zalimi diri sendiri." — tighter fov than S12 + closer ray, so
      // the cut is felt. Pak RT listens at the frame edge, mouth
      // closed (dash), the list still in his hand.
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -20.6], look: [PAK_USTADZ_BASE[0], 1.4, PAK_USTADZ_BASE[2]], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 twist, tear the list: "Baik! Daftar ritual saya buang —"
      // — Pak RT is BACK at the board (moved off-screen during the
      // S15->S16 dissolve); he tears the long list. Camera south-west,
      // board + Pak RT in frame.
      return driftCam(
        fullCam({ pos: [1.4, 1.5, -19.2], look: [PAK_RT_BASE[0], 1.3, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 17:
      // S17 parallax reveal of the NEW board: "ganti papan baru:
      // banyakin baik, kurangin nakal!" — the fresh paper
      // "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL" on the board, Pak RT
      // stepping back proudly. Callback to the S1 hook board.
      // [FIX 2026-12-08 integrasi: dolly mundur 1,0 m (z -18.6→-17.6)
      // + fov 50→52 — papan_pos_ronda 80% in frame ([BOARD_CLIPPED]);
      // kamera mengarah ke papan baru (ujung selatan papan, z -20.8)
      // sehingga tepi utara papan (kertas, z -21.5) keluar frame.]
      return parallaxRevealShot({
        subject: [PAPAN_POS_RONDA_POS[0], 1.5, -20.8],
        startPos: [-1.0, 1.6, -17.6],
        endPos: [1.8, 1.6, -17.6],
        progress: u,
        fov: 52,
        t,
      });
    case 18:
      // S18 wrong guess #2: "[laughs] Pasti Bu RT yang nempelin!
      // Tulisannya rapi, kayak tulisan Bu RT!" — Pak RT laughs,
      // pointing south toward Bu RT's house (she is off-frame). The
      // accusation is ALSO wrong — the handwriting clue points at
      // himself, but he cannot see it.
      return driftCam(
        fullCam({ pos: [1.8, 1.5, -19.4], look: [PAK_RT_BASE[0], 1.4, PAK_RT_BASE[2]], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 19:
      // S19 closing mystery, paper macro again: "Siapa yang nempelin
      // kertas itu?" — the kertas fills the frame once more, now a
      // question instead of a statement. Same macro rig as S1, mirrored
      // offset (south side) so the cut is felt.
      return driftCam(
        fullCam(macroInsertShot({ target: [4.05, 1.6, -21.5], offset: [-1.6, 0.1, -0.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 20:
      // S20 clue visual: "Petunjuk: semalam Pak RT ketiduran di pos
      // ronda." — the kertas + the jadwal ronda + the hanging spidol
      // side by side on the board; the viewer can compare the
      // handwritings. On-screen text: "PETUNJUK: SEMALAM PAK RT
      // KETIDURAN DI POS RONDA".
      return driftCam(
        fullCam({ pos: [2.2, 1.6, -19.6], look: [4.1, 1.4, -21.5], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 CROSS-AXIS wide CTA: "Komen tebakan kalian — jawabannya
      // besok!" — camera NORTH (just south of the portal [0.5, -22.6])
      // looking SOUTH down the whole street: the board + Pak RT + the
      // klaster street behind them. On-screen text: "SIAPA YANG
      // NEMPELIN KERTAS INI? KOMEN TEBAKAN KALIAN — JAWABANNYA BESOK".
      // Last frame = the street + the board, NO fade.
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -22.6], look: [2.0, 1.4, -16.0], fov: 52 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    default:
      return fullCam({ pos: [2.45, 1.7, -21.2], look: [4.05, 1.6, -21.5], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [2.45, 1.7, -21.2], look: [4.05, 1.6, -21.5], fov: 40 });
}
