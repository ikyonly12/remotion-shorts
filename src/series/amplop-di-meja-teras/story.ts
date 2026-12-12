// Ep3 "amplop-di-meja-teras" — season RUMAH EMAK DIJUAL KAKAKKU.
// Naskah ep03.md PERSIS: 162 kata, 17 line, hook L1 Hendra amplop
// uang pindah, komedi Nadia video call L10, reversal panggilan Emak
// L12, cliffhanger amplop tetap di meja + keluarga besar L17.
// Voice v3 take1 riil: 70,23 dtk, 161 kata aligner, WPS voice 2,29.
// TOTAL 2182f = 72,73 dtk (voice + freeze wide 2,5 dtk amplop di
// meja belum diambil). Shake 0 (KICKS=[] sway root mati), caption
// 1-3 kata maxChars 16, nol tulisan 0-3 dtk, dissolve 8f/calm 11f,
// angleDeg+padFrames 6, lighting_intent front siang halaman.
// Relasi: relations.ts RELASI_KARAKTER_OBJEK (amplop grip->support
// meja topY 0,72, HP grip, Emak sit_chair 0,45 lubang pintu riil).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, macroInsertShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep3Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  teleport?: false;
  zoneChange?: true;
  lighting_intent: "front";
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 2182;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep3: hook amplop diletakkan di meja teras gambar+suara saja, nol caption/tipografi/papan f0-90.",
};

export const STORY_CHAIN = {
  season: "rumah-emak",
  episode: 3,
};

// 3 celah voice naskah: L2 Hendra tantangan awal, L6 Laras dilema
// tengah, L16 narator fakta+celah akhir. Carrier taxonomy qa_story_v6
// kini kenal hendra/laras (integrator 2026-12-12).
// atFrac = posisi riil words.json/TOTAL. Celah ke-4 L10 Nadia
// (spot: Hendra latihan kalimat di mobil) mengisi sepertiga tengah
// riil — celah L6 jatuh di 0,29 (awal), bukan tengah.
export const CONTRIBUTION_GAPS = [
  { atFrac: 0.06, kind: "tantangan", carrier: "hendra" },
  { atFrac: 0.29, kind: "moral", carrier: "laras" },
  { atFrac: 0.55, kind: "spot", carrier: "nadia" },
  { atFrac: 0.88, kind: "tebak", carrier: "narrator" },
];

export const ACTING_NO_VOCALIZATION_WAIVER = {
  reason: "L15 Hendra authority energy4 v3 tanpa tag: ancaman dingin terkendali di ambang pintu, vocalization tag merusak otoritas pelan; 5 line lain sudah bertag, take1 jangan retake.",
};
export const ACTING_WPS_WAIVER = {
  reason: "Ep3 voice v3 take1 riil 161 kata / 72,73 dtk episode = 2,21 WPS (voice-only 2,29) vs gate 2,3. Dialog whisper/sad emosional + freeze akhir 2,5 dtk sengaja (amplop belum diambil, ruang tebak). Artikulasi > pace, take1 jangan retake. Preseden waiver WPS season C + Ep1.",
};

export const PENETRATION_ALLOW = [
  { a: "daun_toga_0", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_toga_1", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_toga_2", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_toga_3", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
];

// 26 shot mean 2,80 dtk retime words.json riil. Peta line: S1-2 L1,
// S3 L2, S4 L3, S5-6 L4, S7 L5, S8-9 L6, S10-11 L7, S12-13 L8,
// S14-15 L9, S16-17 L10, S18 L11, S19-20 L12, S21 L13, S22 L14,
// S23 L15, S24 L16, S25 L17, S26 freeze wide amplop di meja.
export const SHOTS: Ep3Shot[] = [
  { id: 1, a: 0, b: 70, light: "day", scene: "halaman_siang", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front" },
  { id: 2, a: 70, b: 140, light: "day", scene: "halaman_siang", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 3, a: 140, b: 245, light: "day", scene: "halaman_siang", subject: "hendra", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 4, a: 245, b: 335, light: "day", scene: "halaman_siang", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 5, a: 335, b: 425, light: "day", scene: "halaman_siang", subject: "hendra", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 6, a: 425, b: 510, light: "day", scene: "halaman_siang", subject: "amplop", size: "macro", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "cut", insert: true, teleport: false },
  { id: 7, a: 510, b: 640, light: "day", scene: "halaman_siang", subject: "hendra", size: "cu", angleDeg: -40, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 8, a: 640, b: 715, light: "day", scene: "halaman_siang", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
  { id: 9, a: 715, b: 790, light: "day", scene: "halaman_siang", subject: "amplop", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut", insert: true, teleport: false },
  { id: 10, a: 790, b: 875, light: "day", scene: "halaman_siang", subject: "hendra", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 11, a: 875, b: 930, light: "day", scene: "halaman_siang", subject: "laras", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 12, a: 930, b: 1010, light: "day", scene: "halaman_siang", subject: "laras", size: "cu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 13, a: 1010, b: 1070, light: "day", scene: "halaman_siang", subject: "amplop", size: "macro", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut", insert: true, teleport: false },
  { id: 14, a: 1070, b: 1155, light: "day", scene: "halaman_siang", subject: "laras", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 15, a: 1155, b: 1210, light: "day", scene: "halaman_siang", subject: "hendra", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 16, a: 1210, b: 1290, light: "day", scene: "halaman_siang", subject: "hendra", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 17, a: 1290, b: 1370, light: "day", scene: "halaman_siang", subject: "amplop", size: "macro", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut", insert: true, teleport: false },
  { id: 18, a: 1370, b: 1455, light: "day", scene: "halaman_siang", subject: "hendra", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 19, a: 1455, b: 1540, light: "day", scene: "halaman_siang", subject: "emak", size: "medium", angleDeg: 20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, zoneChange: true },
  { id: 20, a: 1540, b: 1590, light: "day", scene: "halaman_siang", subject: "emak", size: "cu", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 21, a: 1590, b: 1705, light: "day", scene: "halaman_siang", subject: "hendra", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 22, a: 1705, b: 1810, light: "day", scene: "halaman_siang", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 23, a: 1810, b: 1925, light: "day", scene: "halaman_siang", subject: "hendra", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 24, a: 1925, b: 1995, light: "day", scene: "halaman_siang", subject: "amplop", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut", insert: true, teleport: false },
  { id: 25, a: 1995, b: 2107, light: "day", scene: "halaman_siang", subject: "hendra", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 26, a: 2107, b: 2182, light: "day", scene: "halaman_siang", subject: "halaman", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
];

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () =>
    s.subject === "emak"
      ? [POS.emak[0], 1.1, POS.emak[2]]
      : s.subject === "laras"
        ? [s.id >= 22 ? POS.laras_ambang[0] : POS.laras[0], 1.35, s.id >= 22 ? POS.laras_ambang[2] : POS.laras[2]]
        : s.subject === "amplop"
          ? [POS.amplop[0], 0.78, POS.amplop[2]]
          : [POS.hendra[0], 1.45, POS.hendra[2]],
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: // HOOK wide halaman: Hendra amplop, Laras daster, meja teras
      return driftCam(fullCam(corridorPerspectiveShot({ target: [0.45, 0.95, 2.7], posOffset: [0.45, 0.75, 4.7], fov: 54 })), u, creep);
    case 13: // cutaway b-roll amplop di meja, arc pelan
      return cutawayBrollShot({ center: [POS.amplop[0], 0.78, POS.amplop[2]], radius: 1.1, height: 0.35, arcStartRad: 0.2, arcEndRad: 0.5, fov: 40, progress: u });
    case 6: case 9: case 17: case 24: // macro amplop meja topY 0,72
      return driftCam(fullCam(macroInsertShot({ target: [POS.amplop[0], 0.78, POS.amplop[2]], offset: [0.27, 0.3, 0.82], fov: 40 })), u, creep);
    case 11: case 15: // medium dua aktor + meja
      return driftCam(fullCam({ pos: [0.45, 1.6, 7.0], look: [0.45, 1.0, 2.9], fov: 50 }), u, creep);
    case 19: // Emak lewat lubang pintu riil + Laras ambang
      return driftCam(fullCam({ pos: [-0.55, 1.45, 5.4], look: [-0.9, 1.0, 1.1], fov: 46 }), u, creep);
    case 20: // Emak sit_chair tongkat, sumbu pintu x=-0,9
      return driftCam(fullCam({ pos: [-0.9, 1.25, 3.55], look: [-0.9, 1.0, 0.7], fov: 42 }), u, creep);
    case 4: case 8: // Laras dari barat (kontras sudut >30 vs Hendra selatan)
      return driftCam(fullCam({ pos: [-1.35, 1.45, 4.85], look: [POS.laras[0], 1.3, POS.laras[2]], fov: 34 }), u, creep);
    case 22: // Laras ambang pintu dari timur
      return driftCam(fullCam({ pos: [1.7, 1.5, 4.9], look: [POS.laras_ambang[0], 1.3, POS.laras_ambang[2]], fov: 40 }), u, creep);
    case 26: // freeze wide: amplop sendirian di meja, Hendra halaman
      return driftCam(fullCam(corridorPerspectiveShot({ target: [1.2, 0.9, 2.4], posOffset: [0.8, 0.85, 5.4], fov: 56 })), u, { push: 0.04, fovDelta: -0.5 });
    default:
      return s.subject === "laras"
        ? speakerCloseShot({ speakerBase: POS.laras, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 38 : 52, headHeight: 1.38, sideOffset: shotId % 2 ? 0.55 : -0.55, progress: u, t: f })
        : speakerCloseShot({ speakerBase: POS.hendra, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 52 : 38, headHeight: 1.5, sideOffset: shotId % 2 ? -0.55 : 0.55, progress: u, t: f });
  }
}
