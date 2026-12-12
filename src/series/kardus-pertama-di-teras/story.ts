// Ep1 "kardus-pertama-di-teras" — season RUMAH EMAK DIJUAL KAKAKKU.
// Naskah ep01.md PERSIS: 166 kata, 18 line, hook L1 Hendra ultimatum,
// nol tulisan 0-3 dtk, komedi gorengan L6-L8, reversal Emak L18,
// celah voice L3 Hendra tantangan / L12 narator fakta / L17 Laras
// dilema. Voice v3 take1: 71,55 dtk, 164 kata aligner, WPS 2,29.
// TOTAL 2222f = 74,07 dtk (voice + freeze wide 2,5 dtk kardus belum
// ditutup). Shake 0, caption 1-3 kata, dissolve 8f/calm 11f,
// angleDeg+padFrames 6, lighting_intent front sore teras.
// Relasi: relations.ts RELASI_KARAKTER_OBJEK (sit_chair Emak seat
// 0,45 kaki lantai, mukena pangkuan, nampan grip, kardus lantai).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, macroInsertShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep1Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 2222;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep1: hook ultimatum Hendra gambar+suara saja, nol caption/tipografi/papan f0-90.",
};

// 3 celah voice naskah: L3 Hendra tantangan (awal), L12 narator
// orientasi hitung mundur (tengah), L17 Laras dilema moral (akhir).
// Carrier character sementara: taxonomy qa_story_v6 belum kenal
// hendra/laras (temuan Ep2 di sync).
export const STORY_CHAIN = { season: "rumah-emak", episode: 1 };

export const CONTRIBUTION_GAPS = [
  { atFrac: 0.1, kind: "tantangan", carrier: "hendra" },
  { atFrac: 0.62, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.89, kind: "moral", carrier: "laras" },
];

export const PROP_READABILITY_WAIVERS = [
  { prop: "sandal_mint", check: "PROP_NEVER_VISIBLE", reason: "Sandal Mint flat 0,03 m di tepi teras: tinggi vertikal proyeksi maks 39px (<40) walau terbaca dari atas di wide S1/S18/S26; prop dressing, bukan hero cerita." },
];

export const PENETRATION_ALLOW = [];

// 26 shot mean 2,85 dtk. Peta line: S1-2 L1, S3 L2, S4-5 L3, S6-7 L4,
// S8-9 L5, S10 L6, S11 L7, S12 L8, S13 L9, S14-15 L10, S16-17 L11,
// S18 L12, S19 L13, S20 L14, S21 L15, S22 L16, S23 L17, S24-25 L18,
// S26 freeze wide.
export const SHOTS: Ep1Shot[] = [
  { id: 1, a: 0, b: 56, light: "day", scene: "teras_sore", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front" },
  { id: 2, a: 56, b: 121, light: "day", scene: "teras_sore", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 121, b: 188, light: "day", scene: "teras_sore", subject: "laras", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 188, b: 260, light: "day", scene: "teras_sore", subject: "hendra", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 260, b: 335, light: "day", scene: "teras_sore", subject: "emak", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 335, b: 400, light: "day", scene: "teras_sore", subject: "laras", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 400, b: 457, light: "day", scene: "teras_sore", subject: "emak", size: "cu", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 457, b: 540, light: "day", scene: "teras_sore", subject: "hendra", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 540, b: 624, light: "day", scene: "teras_sore", subject: "laras", size: "cu", angleDeg: -40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 624, b: 690, light: "day", scene: "teras_sore", subject: "emak", size: "mcu", angleDeg: 20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 690, b: 801, light: "day", scene: "teras_sore", subject: "hendra", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 801, b: 892, light: "day", scene: "teras_sore", subject: "emak", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 892, b: 996, light: "day", scene: "teras_sore", subject: "laras", size: "mcu", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 996, b: 1075, light: "day", scene: "teras_sore", subject: "laras", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1075, b: 1155, light: "day", scene: "teras_sore", subject: "mukena", size: "macro", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut", insert: true },
  { id: 16, a: 1155, b: 1245, light: "day", scene: "teras_sore", subject: "hendra", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 17, a: 1245, b: 1333, light: "day", scene: "teras_sore", subject: "kardus", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1333, b: 1415, light: "day", scene: "teras_sore", subject: "kardus", size: "wide", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1415, b: 1530, light: "day", scene: "teras_sore", subject: "hendra", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1530, b: 1655, light: "day", scene: "teras_sore", subject: "hendra", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1655, b: 1803, light: "day", scene: "teras_sore", subject: "laras", size: "mcu", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1803, b: 1926, light: "day", scene: "teras_sore", subject: "hendra", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 23, a: 1926, b: 2024, light: "day", scene: "teras_sore", subject: "laras", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 2024, b: 2090, light: "day", scene: "teras_sore", subject: "emak", size: "cu", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 2090, b: 2147, light: "day", scene: "teras_sore", subject: "kardus", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 2147, b: 2222, light: "day", scene: "teras_sore", subject: "teras", size: "wide", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
];

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () =>
    s.subject === "emak" || s.subject === "mukena"
      ? [POS.emak[0], 1.15, POS.emak[2]]
      : s.subject === "laras"
        ? [POS.laras_samping[0], 1.35, POS.laras_samping[2]]
        : s.subject === "kardus"
          ? [POS.kardus[0], 0.35, POS.kardus[2]]
          : [POS.hendra_hook[0], 1.45, POS.hendra_hook[2]],
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: // HOOK wide teras: Hendra+kardus depan Emak, Laras ambang pintu
      return driftCam(fullCam(corridorPerspectiveShot({ target: [-0.2, 1.0, 2.0], posOffset: [1.1, 0.7, 4.9], fov: 52 })), u, creep);
    case 2:
      return speakerCloseShot({ speakerBase: POS.hendra_hook, dist: 2.6, fov: 38, headHeight: 1.5, sideOffset: 0.22, progress: u, t: f });
    case 3: // Laras ambang pintu nampan
      return speakerCloseShot({ speakerBase: POS.laras_pintu, dist: 2.95, fov: 52, headHeight: 1.38, sideOffset: -0.22, progress: u, t: f });
    case 4:
      return speakerCloseShot({ speakerBase: POS.hendra_hook, dist: 2.6, fov: 38, headHeight: 1.5, sideOffset: -0.22, progress: u, t: f });
    case 5: // Emak medium kursi+mukena
      return driftCam(fullCam({ pos: [0.2, 1.4, 6.1], look: [0.25, 0.95, 1.95], fov: 50 }), u, creep);
    case 6:
      return speakerCloseShot({ speakerBase: POS.laras_samping, dist: 2.6, fov: 38, headHeight: 1.38, sideOffset: 0.22, progress: u, t: f });
    case 7:
      return speakerCloseShot({ speakerBase: POS.emak, dist: 2.95, fov: 52, headHeight: 1.22, sideOffset: -0.22, progress: u, t: f });
    case 8:
      return speakerCloseShot({ speakerBase: POS.hendra_hook, dist: 2.6, fov: 38, headHeight: 1.5, sideOffset: 0.22, progress: u, t: f });
    case 9:
      return speakerCloseShot({ speakerBase: POS.laras_samping, dist: 2.95, fov: 52, headHeight: 1.38, sideOffset: -0.22, progress: u, t: f });
    case 10: // Emak gorengan menoleh
      return speakerCloseShot({ speakerBase: POS.emak, dist: 2.6, fov: 38, headHeight: 1.22, sideOffset: 0.22, progress: u, t: f });
    case 11:
      return speakerCloseShot({ speakerBase: POS.hendra_hook, dist: 2.95, fov: 52, headHeight: 1.5, sideOffset: -0.22, progress: u, t: f });
    case 12:
      return speakerCloseShot({ speakerBase: POS.emak, dist: 2.6, fov: 38, headHeight: 1.22, sideOffset: 0.22, progress: u, t: f });
    case 13: // Laras nampan obat
      return driftCam(fullCam({ pos: [-2.6, 1.6, 5.6], look: [-0.2, 0.9, 2.1], fov: 46 }), u, creep);
    case 14:
      return speakerCloseShot({ speakerBase: POS.laras_samping, dist: 2.6, fov: 38, headHeight: 1.38, sideOffset: 0.22, progress: u, t: f });
    case 15: // macro mukena pangkuan
      return driftCam(fullCam(macroInsertShot({ target: [POS.emak[0], 0.62, POS.emak[2]], offset: [0.25, 0.35, 1.5], fov: 40 })), u, creep);
    case 16:
      return speakerCloseShot({ speakerBase: POS.hendra_tepi, dist: 2.6, fov: 38, headHeight: 1.5, sideOffset: -0.22, progress: u, t: f });
    case 17: // macro kardus+lakban lantai
      return cutawayBrollShot({ center: [POS.kardus[0], 0.3, POS.kardus[2]], radius: 1.5, height: 0.45, arcStartRad: -0.2, arcEndRad: 0.1, fov: 40, progress: u });
    case 18: // narator wide kardus di teras
      return driftCam(fullCam(corridorPerspectiveShot({ target: [-0.2, 0.7, 2.5], posOffset: [5.8, 1.0, -0.3], fov: 50 })), u, creep);
    case 19:
      return speakerCloseShot({ speakerBase: POS.hendra_tepi, dist: 2.95, fov: 52, headHeight: 1.5, sideOffset: 0.22, progress: u, t: f });
    case 20:
      return speakerCloseShot({ speakerBase: POS.hendra_tepi, dist: 2.6, fov: 38, headHeight: 1.5, sideOffset: -0.22, progress: u, t: f });
    case 21:
      return speakerCloseShot({ speakerBase: POS.laras_samping, dist: 2.95, fov: 52, headHeight: 1.38, sideOffset: -0.22, progress: u, t: f });
    case 22:
      return speakerCloseShot({ speakerBase: POS.hendra_tepi, dist: 2.6, fov: 38, headHeight: 1.5, sideOffset: 0.22, progress: u, t: f });
    case 23: // celah Laras ke penonton
      return speakerCloseShot({ speakerBase: POS.laras_samping, dist: 2.95, fov: 52, headHeight: 1.38, sideOffset: 0.22, progress: u, t: f });
    case 24: // reversal Emak
      return speakerCloseShot({ speakerBase: POS.emak, dist: 2.6, fov: 38, headHeight: 1.22, sideOffset: -0.22, progress: u, t: f });
    case 25: // Emak+kardus medium
      return driftCam(fullCam({ pos: [0.55, 1.3, 5.6], look: [0.55, 0.75, 2.3], fov: 46 }), u, creep);
    default: // freeze wide teras sore
      return driftCam(fullCam({ pos: [0, 1.75, 6.8], look: [0.1, 0.95, 2.0], fov: 52 }), u, { push: 0.04, fovDelta: -0.5 });
  }
}
