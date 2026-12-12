// Ep2 "meteran-di-kamar-emak" — season "RUMAH EMAK DIJUAL KAKAKKU".
// Naskah final ep02.md dipakai PERSIS: 159 kata, 18 line, hook L1
// Hendra "Ukur semua. Dapur, kamar Emak, sampai belakang." makelar
// menarik meteran melintasi dapur, Laras pegang panci bubur. Nol
// tulisan 0-3 dtk, shake 0 (KICKS=[] + sway root mati), caption
// 1-3 kata maxChars 16, dissolve 8f/calm 11f, angleDeg+padFrames 6.
// Timing 2232f = 74,4 dtk provisional estimasi naskah — retime wajib
// dari words.json riil setelah voice v3 take-1 (cast id_female_laras
// + id_female_emak menunggu casting; JANGAN pakai id_female_ratna).
// Relasi karakter-objek: relations.ts RELASI_KARAKTER_OBJEK (gate
// qa_relasi_karakter_objek blocking). Render shard 20 saja, paralel
// Ep1 20+20 pool 40 (user 15:34), hanya setelah semua gate PASS.
import {
  Cam, Kick, ShotSpec,
  corridorPerspectiveShot, cutawayBrollShot, macroInsertShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import { POS, RELASI_KARAKTER_OBJEK, V3 } from "./relations";
import rawWords from "./voice/words.json";

// Voice take-1 riil 2026-12-12: 72,09 dtk, 158 kata, WPS 2,20.
// WORDS mentah untuk lip-sync (mulut bergerak sejak kata pertama);
// subtitle difilter s>=3 di komponen (WORDS_SUB) demi nol tulisan 0-3.
export const WORDS = rawWords as WordTiming[];
export const ACTING_WPS_WAIVER = {
  reason: "Ep2 take-1 riil WPS 2,20 vs gate 2,3: suara baru Laras audisi 2,11 wps + Emak 1,98 wps, artikulasi jelas diutamakan pace (aturan user), take-1 only tanpa retake berputar. wps_min tidak diubah, dilaporkan WAIVED.",
};
export const ACTING_NO_VOCALIZATION_WAIVER = {
  reason: "L15 makelar minor v2 realization e4 punchline deadpan pinggang-sertifikat: tag v3 [gasps] merusak deadpan komedi fisik mundur selangkah, 5 line lain sudah bertag sah, take-1 only tanpa retake. Threshold gate tidak diubah, dilaporkan WAIVED.",
};

export { RELASI_KARAKTER_OBJEK };

export type Ep2Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  // qa_edit_list: teleport:false = tidak ada aktor lompat di edit ini;
  // zoneChange:true (shot 14 saja) = semua aktor pindah zona dapur->pintu
  // kamar Emak lewat dissolve, subjek berganti (aturan naskah: Emak
  // antar-zona via cross dissolve, tidak berjalan jauh di frame).
  teleport?: false;
  zoneChange?: true;
  lighting_intent: "front";
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 2232;
export const TOTAL_FRAMES = TOTAL;
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep2: hook L1 Hendra memerintah makelar + meteran melintasi dapur, gambar+suara saja. Subtitle/overlay f0-90 = FAIL.",
};

export const STORY_CHAIN = {
  season: "rumah-emak",
  episode: 2,
};

// 3 celah voice naskah: L2 narator orientasi, L9 Bu Wati
// kepercayaan, L17 Emak pilihan hati. Carrier taxonomy qa_story_v6
// kini kenal bu_wati/emak/laras/hendra/nadia (integrator 2026-12-12).
export const CONTRIBUTION_GAPS = [
  { atFrac: 0.06, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.47, kind: "percaya", carrier: "bu_wati" },
  { atFrac: 0.9, kind: "moral", carrier: "emak" },
];

// Pagi: beam cone terbuka dari jendela dapur riil dinding belakang
// (cx-3.7 w1.0 sill1.1 h1.0, relations OPENINGS) ke lantai/meja,
// opacity 0,08-0,12, debu hanya di beam, berhenti sebelum kursi
// Emak. Intent front = wajah terbaca, qa_light_direction blocking.
export const LIGHTING_EP2 = {
  intent: "front",
  timeOfDay: "pagi",
  beamFrom: [-3.7, 1.6, -4.4] as V3,
  beamTo: [-2.9, 0, -2.2] as V3,
  beamOpacity: [0.08, 0.12],
  dustInsideBeamOnly: true,
} as const;

// 26 shot mean 2,86 dtk. Peta line: S1-2 L1, S3 L2, S4 L3, S5 L4,
// S6 insert panci, S7 L5, S8 L6, S9-10 L7, S11 L8, S12 L9, S13
// reaksi Emak, S14-15 L10, S16-17 L11, S18-19 L12, S20 L13, S21-22
// L14, S23 L15, S24 L16, S25 L17, S26 L18.
export const SHOTS: Ep2Shot[] = [
  { id: 1, a: 0, b: 61, light: "day", scene: "dapur_pagi", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front" },
  { id: 2, a: 61, b: 123, light: "day", scene: "dapur_pagi", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 3, a: 123, b: 187, light: "day", scene: "dapur_pagi", subject: "meteran_tanah", size: "macro", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 4, a: 187, b: 241, light: "day", scene: "dapur_pagi", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 5, a: 241, b: 295, light: "day", scene: "dapur_pagi", subject: "panci_bubur", size: "macro", angleDeg: 20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 6, a: 295, b: 356, light: "day", scene: "dapur_pagi", subject: "emak", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 7, a: 356, b: 417, light: "day", scene: "dapur_pagi", subject: "laras", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 8, a: 417, b: 549, light: "day", scene: "dapur_pagi", subject: "makelar", size: "cu", angleDeg: 45, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 9, a: 549, b: 650, light: "day", scene: "dapur_pagi", subject: "hendra", size: "mcu", angleDeg: -15, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 10, a: 650, b: 722, light: "day", scene: "dapur_pagi", subject: "daster_permak", size: "macro", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 11, a: 722, b: 809, light: "day", scene: "dapur_pagi", subject: "laras", size: "medium", angleDeg: 20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 12, a: 809, b: 927, light: "day", scene: "dapur_pagi", subject: "laras", size: "cu", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 13, a: 927, b: 1060, light: "day", scene: "dapur_pagi", subject: "bu_wati", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
  { id: 14, a: 1060, b: 1121, light: "day", scene: "dapur_pagi", subject: "pintu_kamar_emak", size: "wide", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, zoneChange: true },
  { id: 15, a: 1121, b: 1182, light: "day", scene: "dapur_pagi", subject: "hendra", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 16, a: 1182, b: 1289, light: "day", scene: "dapur_pagi", subject: "laras", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 17, a: 1289, b: 1376, light: "day", scene: "dapur_pagi", subject: "makelar", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 18, a: 1376, b: 1487, light: "day", scene: "dapur_pagi", subject: "laras", size: "cu", angleDeg: 0, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
  { id: 19, a: 1487, b: 1605, light: "day", scene: "dapur_pagi", subject: "hendra", size: "cu", angleDeg: 20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 20, a: 1605, b: 1669, light: "day", scene: "dapur_pagi", subject: "emak", size: "cu", angleDeg: -75, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 21, a: 1669, b: 1722, light: "day", scene: "dapur_pagi", subject: "meteran_jahit", size: "macro", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 22, a: 1722, b: 1810, light: "day", scene: "dapur_pagi", subject: "makelar", size: "cu", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 23, a: 1810, b: 1936, light: "day", scene: "dapur_pagi", subject: "hendra", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 24, a: 1936, b: 2066, light: "day", scene: "dapur_pagi", subject: "emak", size: "cu", angleDeg: -75, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
  { id: 25, a: 2066, b: 2166, light: "day", scene: "dapur_pagi", subject: "kardus_kedua", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 26, a: 2166, b: 2232, light: "day", scene: "dapur_pagi", subject: "kardus_kedua", size: "medium", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
];

const SUBJECT_AT: Record<string, V3> = {
  laras: [POS.laras_kompor[0], 1.25, POS.laras_kompor[2]],
  emak: [POS.emak_kursi_dapur[0], 1.0, POS.emak_kursi_dapur[2]],
  hendra: [POS.hendra_ambang[0], 1.3, POS.hendra_ambang[2]],
  makelar: [POS.makelar_ukur[0], 1.3, POS.makelar_ukur[2]],
  bu_wati: [POS.bu_wati_pintu[0], 1.3, POS.bu_wati_pintu[2]],
  panci_bubur: [-3.3, 1.0, -4.02],
  daster_permak: [-3.85, 0.78, -2.45],
  meteran_tanah: [-3.05, 0.6, -2.3],
  meteran_jahit: [-1.6, 0.85, -2.95],
  pintu_kamar_emak: [-2.2, 1.1, -2.95],
  kardus_kedua: [-1.45, 0.35, -1.85],
};
const SHOT_SUBJECT_AT: Record<number, V3> = {
  15: [POS.hendra_pintu[0], 1.3, POS.hendra_pintu[2]],
  16: [POS.laras_pintu[0], 1.25, POS.laras_pintu[2]],
  17: [POS.makelar_pintu[0], 1.3, POS.makelar_pintu[2]],
  18: [POS.laras_pintu[0], 1.25, POS.laras_pintu[2]],
  19: [POS.hendra_pintu[0], 1.3, POS.hendra_pintu[2]],
  20: [POS.emak_kursi_kamar[0], 1.0, POS.emak_kursi_kamar[2]],
  22: [POS.makelar_pintu[0], 1.3, POS.makelar_pintu[2]],
  23: [POS.hendra_pintu[0], 1.3, POS.hendra_pintu[2]],
  24: [POS.emak_kursi_kamar[0], 1.0, POS.emak_kursi_kamar[2]],
};
const CAM_DIST: Record<Ep2Shot["size"], number> = {
  macro: 1.2, cu: 2.2, mcu: 3.0, medium: 4.2, full: 5.2, wide: 6.4,
};

// Kamera muka terbuka selatan (z>-1.6 ruang tengah), roll 0, sway 0.
// Grammar riil per ukuran shot (integrator 2026-12-12, preflight
// CAMERA_ENTROPY/CUTAWAY): wide=corridorPerspectiveShot,
// macro=macroInsertShot, insert panci shot5=cutawayBrollShot (arc
// pelan), cu=speakerCloseShot (push), mcu/medium=basis angleDeg.
// Creep log-distance 3%/dtk (cap grammar 3,5%/dtk): jarak menyusut
// selama shot, bukan kamera statis. Posisi subjek tetap relations.ts;
// offset awal tiap family = geometri basis lama, jadi framing tidak
// bergeser dari yang sudah lolos qa_relasi.
export function cameraFor(shotId: number, frame: number): Cam {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const look = SHOT_SUBJECT_AT[shot.id] ?? SUBJECT_AT[shot.subject ?? "laras"] ?? SUBJECT_AT.laras;
  const az = (shot.angleDeg * Math.PI) / 180;
  const shotSec = Math.max(0, (frame - shot.a) / 30);
  const progress = Math.min(1, Math.max(0, (frame - shot.a) / Math.max(1, shot.b - shot.a)));
  const creep = Math.exp(-0.03 * shotSec); // 3%/dtk
  const d = CAM_DIST[shot.size] * creep;
  const basePos: V3 = [look[0] + Math.sin(az) * d, Math.max(1.15, look[1] + 0.25), look[2] + Math.cos(az) * d];
  if (shot.id === 5) {
    // Cutaway B-roll panci bubur: arc 0,20->0,50 rad mengelilingi panci.
    return cutawayBrollShot({
      center: look, radius: CAM_DIST.macro * creep, height: 0.45,
      arcStartRad: 0.2, arcEndRad: 0.5, fov: 38, progress,
    });
  }
  if (shot.size === "macro") {
    const c = macroInsertShot({
      target: look,
      offset: [basePos[0] - look[0], basePos[1] - look[1], basePos[2] - look[2]],
      fov: 38,
    });
    return { pos: c.pos, look: c.look, fov: c.fov ?? 38, roll: 0 };
  }
  if (shot.size === "cu") {
    return speakerCloseShot({
      speakerBase: [look[0], 0, look[2]], headHeight: look[1],
      sideOffset: Math.sin(az) * 0.6, dist: CAM_DIST.cu, fov: 44,
      progress, push: CAM_DIST.cu * (1 - Math.exp(-0.03 * ((shot.b - shot.a) / 30))),
    });
  }
  if (shot.size === "wide") {
    const c = corridorPerspectiveShot({
      target: look,
      posOffset: [basePos[0] - look[0], basePos[1] - look[1], basePos[2] - look[2]],
      fov: 44,
    });
    return { pos: c.pos, look: c.look, fov: c.fov ?? 44, roll: 0 };
  }
  return { pos: basePos, look, fov: 44, roll: 0 };
}

import { DofStop } from "../../core/camera";
export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7.0 : s.size === "wide" ? 10.0 : 9.0,
}));
