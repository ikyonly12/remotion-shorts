// Ep4 "telepon-bibi-malam-itu" — season RUMAH EMAK DIJUAL KAKAKKU.
// Naskah ep04.md PERSIS: 165 kata, 17 line, hook L1 bibi [shouts]
// dari speaker HP, Emak pura-pura tidur di kasur, reversal tangan
// Emak mencari tangan Laras L14-L16, cliffhanger voice note Hendra
// surat kuasa posyandu L17. Nol tulisan 0-3 dtk, shake 0 (KICKS=[]
// + sway root mati di core), caption 1-3 kata maxChars 16, dissolve
// 8f/calm 11f, angleDeg+padFrames 6, lighting_intent front malam
// lampu kamar dari atas (nol cahaya bawah lantai).
// Voice v3 take1 riil: 73,96 dtk, 163 kata aligner, WPS 2,21 ->
// ACTING_WPS_WAIVER (artikulasi > pace, naskah README). TOTAL
// 2265f = 75,5 dtk (voice + freeze wide 1,54 dtk kamar malam).
// Relasi kasur/kursi/meja/HP/mukena: relations.ts
// RELASI_KARAKTER_OBJEK (kasur fondasi topY 0,35 bantal 0,47,
// Laras sit_chair seat 0,414 skala 0,92). Render shard 20 saja,
// paralel 20+20 pool 40, hanya setelah semua gate PASS. Builder
// TIDAK render: lapor siap render ke koordinator.
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, macroInsertShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep4Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
  teleport: false; // Emak di kasur + Laras di kursi semua shot, nol pindah zona
};

export const STORY_CHAIN = { season: "rumah-emak", episode: 4 };
export const TOTAL = 2265;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep4: hook suara bibi dari speaker HP + Laras samping kasur Emak, gambar+suara saja, nol caption/tipografi/teks f0-90.",
};

// 3 celah voice naskah: L2 narator orientasi (awal), L8 Laras
// dilema moral (tengah), L14 Emak pilihan hati (akhir). Carrier
// character sementara: taxonomy qa_story_v6 belum kenal laras/emak
// (temuan Ep2 di sync, koordinator update taxonomy season baru).
export const CONTRIBUTION_GAPS = [
  { atFrac: 0.07, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.42, kind: "moral", carrier: "laras" },
  { atFrac: 0.78, kind: "moral", carrier: "emak" },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep4 voice v3 take1 riil 163 kata / 73,96 dtk = 2,21 WPS vs gate 2,3. Dialog malam whisper/sad + jeda emosional telepon keluarga; artikulasi > pace, take1 jangan retake (naskah README rekonsiliasi WPS + preseden waiver season C).",
};


export const PENETRATION_ALLOW = [
  { a: "actor:emak", b: "floor-slab", reason: "Emak sleep_lying actorY 0,35 = kasurTop fondasi 0,35, kepala bantal 0,47 (relations.ts); gate PEN_GROUND bandingkan ke lantai, support kasur tidak terbaca" },
  { a: "kursi_laras_seat", b: "floor-slab", reason: "Seat kursi ditopang 4 kaki di sudut (seatTop 0,414 relations.ts); gate PEN_GROUND cek support di pusat seat, kaki sudut tidak terbaca" },
  { a: "kursi_laras_arm", b: "floor-slab", reason: "Armrest lateral 0,36 menyatu sandaran+kaki kursi; gate cek pusat armrest, joinery furnitur tidak terbaca" },
  { a: "meja_samping_top", b: "floor-slab", reason: "Top meja samping 0,60 ditopang 4 kaki createMejaBaku di sudut; gate cek pusat top, kaki sudut tidak terbaca" },
];

// Macro insert S9/S16/S21/S24: wajah cropped = framing insert,
// gate face_probe melewati FACE_CROPPED di shot insert/macro.

// Malam: lampu gantung kamar dari atas (1,8,2,55,-2,9), intent
// front = wajah terbaca dari atas-depan, nol cahaya bawah lantai,
// nol beam kotak. qa_light_direction BLOCKING slug baru.
export const LIGHTING_EP4 = {
  intent: "front",
  timeOfDay: "malam",
  lampAbove: [1.8, 2.55, -2.9],
  noFloorLight: true,
} as const;

// 26 shot mean 2,91 dtk, retime words.json riil. Peta line:
// S1-2 L1, S3 L2, S4-5 L3, S6-7 L4, S8-9 L5, S10 L6, S11 L7,
// S12-13 L8, S14 L9, S15 L10, S16 L11, S17-18 L12, S19 L13,
// S20-21 L14, S22-23 L15, S24 L16, S25 L17, S26 freeze wide.
export const SHOTS: Ep4Shot[] = [
  { id: 1, a: 0, b: 62, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "wide", angleDeg: -10, padFrames: 6, lighting_intent: "front", teleport: false },
  { id: 2, a: 62, b: 124, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 124, b: 190, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "medium", angleDeg: -10, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 190, b: 270, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "cu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 270, b: 340, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "mcu", angleDeg: 12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 340, b: 400, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "cu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 400, b: 455, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "cu", angleDeg: -12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 455, b: 545, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "mcu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 545, b: 640, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "macro", insert: true, angleDeg: 15, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 10, a: 640, b: 760, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 11, a: 760, b: 890, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "cu", angleDeg: -12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 11 },
  { id: 12, a: 890, b: 965, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "cu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 965, b: 1040, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "cu", angleDeg: 12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1040, b: 1160, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "mcu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 11 },
  { id: 15, a: 1160, b: 1270, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "medium", angleDeg: 10, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 11 },
  { id: 16, a: 1270, b: 1385, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "macro", insert: true, angleDeg: -15, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 17, a: 1385, b: 1465, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "cu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 18, a: 1465, b: 1545, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "mcu", angleDeg: -12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1545, b: 1685, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "mcu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1685, b: 1760, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "cu", angleDeg: 12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 11 },
  { id: 21, a: 1760, b: 1835, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "macro", insert: true, angleDeg: -15, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 22, a: 1835, b: 1910, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 23, a: 1910, b: 1985, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "mcu", angleDeg: -12, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 1985, b: 2070, light: "night", scene: "kamar_emak_malam", subject: "emak", size: "macro", insert: true, angleDeg: 15, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 25, a: 2070, b: 2165, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "macro", insert: true, angleDeg: -15, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 26, a: 2165, b: 2265, light: "night", scene: "kamar_emak_malam", subject: "laras", size: "wide", angleDeg: 5, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },];

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () =>
    s.subject === "emak" || s.subject === "tangan"
      ? [POS.emak_kepala[0], POS.emak_kepala[1], POS.emak_kepala[2]]
      : s.subject === "hp"
        ? [POS.hp_meja[0], 0.62, POS.hp_meja[2]]
        : [POS.laras_kursi[0], 1.1, POS.laras_kursi[2]],
}));

// Kamera semua dari selatan muka terbuka, tegak lurus sumbu kasur
// +-25deg untuk shot Emak (kartu berbaring), creep push 0,08/shot
// ~2,8%/dtk, roll 0, sway 0. Laras headHeight sit_chair 1,12.
export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  const laras = (dist: number, side: number) =>
    speakerCloseShot({ speakerBase: POS.laras_kursi, dist, fov: 42, headHeight: 1.12, sideOffset: side, progress: u, t: f });
  const emak = (side: number, dist = 1.95) =>
    driftCam(fullCam({ pos: [POS.emak_kepala[0] + side, 1.05, POS.emak_kepala[2] + dist], look: [POS.emak_kepala[0], 0.67, POS.emak_kepala[2]], fov: 42 }), u, creep);
  switch (shotId) {
    case 1: // HOOK wide kamar malam: Laras HP telinga + Emak di kasur
      return driftCam(fullCam(corridorPerspectiveShot({ target: [1.7, 0.65, -3.0], posOffset: [-0.15, 0.95, 3.55], fov: 52 })), u, creep);
    case 2: return laras(2.2, -0.85);
    case 3: // narator two-shot kasur+kursi
      return driftCam(fullCam({ pos: [1.4, 1.65, 0.75], look: [1.7, 0.65, -3.0], fov: 52 }), u, creep);
    case 4: return laras(1.7, -1.25);
    case 5: return emak(0.4);
    case 6: return laras(1.8, -1.1);
    case 7: return emak(-0.4);
    case 8: return laras(2.1, -0.95);
    case 9: // macro mukena pangkuan Laras
      return driftCam(fullCam(macroInsertShot({ target: [POS.laras_kursi[0], 0.55, POS.laras_kursi[2] + 0.08], offset: [0.35, 0.4, 1.3], fov: 40 })), u, creep);
    case 10: return laras(2.3, -0.8);
    case 11: return emak(-0.4, 1.85);
    case 12: return laras(1.95, -0.9);
    case 13: return emak(0.4, 1.85);
    case 14: return laras(2.1, -0.95);
    case 15: // Laras minta maaf ke Emak, two-shot tenang
      return driftCam(fullCam({ pos: [1.45, 1.5, 0.35], look: [1.7, 0.65, -3.0], fov: 50 }), u, creep);
    case 16: // macro HP speaker di meja samping topY 0,60
      return driftCam(fullCam(macroInsertShot({ target: [POS.hp_meja[0], 0.62, POS.hp_meja[2]], offset: [-0.1, 0.45, 1.55], fov: 40 })), u, creep);
    case 17: return laras(1.85, -1.05);
    case 18: return emak(-0.4);
    case 19: return laras(2.1, -0.95);
    case 20: return emak(0.4, 1.85);
    case 21: // macro tangan Emak mencari di atas selimut
      return driftCam(fullCam(macroInsertShot({ target: POS.tangan, offset: [-0.5, 0.5, 1.4], fov: 38 })), u, creep);
    case 22: return laras(2.25, -0.85);
    case 23: return emak(-0.4);
    case 24: // macro genggaman tangan di atas selimut
      return driftCam(fullCam(macroInsertShot({ target: POS.tangan, offset: [0.35, 0.45, 1.25], fov: 40 })), u, creep);
    case 25: // macro HP voice note Hendra di meja
      return cutawayBrollShot({ center: [POS.hp_meja[0], 0.17, POS.hp_meja[2]], radius: Math.hypot(0.3, 1.35), height: 0.9, arcStartRad: Math.atan2(0.3, 1.35), arcEndRad: Math.atan2(0.3, 1.35), fov: 41, progress: u });
    default: // freeze wide kamar malam, kardus keempat tepi set
      return driftCam(fullCam({ pos: [1.6, 1.65, 0.6], look: [1.7, 0.65, -3.0], fov: 52 }), u, { push: 0.04, fovDelta: -0.5 });
  }
}
