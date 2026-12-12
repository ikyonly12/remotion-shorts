// Ep6 "listrik-ruang-jahit-mati" — season RUMAH EMAK DIJUAL KAKAKKU.
// Naskah ep06.md PERSIS: 161 kata naskah (158 aligner), 18 line,
// hook L1 Hendra matikan listrik ruang jahit, komedi ember bocor
// L5-L8, reversal Laras "Aku capek, Mak" L15, cliffhanger voice
// note Hendra pembeli besok L18. Voice v3 take1 riil 73,68 dtk.
// TOTAL 2285f = 76,17 dtk (voice + freeze wide 2,5 dtk Laras jahit
// lampu HP Emak ngaji). Shake 0 (KICKS=[] sway root mati), caption
// 1-3 kata maxChars 16, nol tulisan 0-3 dtk, dissolve 8f/calm 11f,
// angleDeg+padFrames 6, lighting_intent front malam hujan sodium
// jendela + lampu HP titik terdaftar (beam tidak tembus atap).
// Relasi: relations.ts RELASI_KARAKTER_OBJEK (sit_chair seat 0,45,
// mesin support meja 0,78, ember lantai, HP grip/support, gembok
// daun pintu, token dinding, kardus 6 tepi barat).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, macroInsertShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep6Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  teleport?: boolean;
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const STORY_CHAIN = { season: "rumah-emak", episode: 6 };
export const TOTAL = 2285;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep6: hook lampu ruang jahit padam + ember menetes gambar+suara saja, nol caption/tipografi/papan f0-90.",
};

// 3 celah voice naskah: L2 narator orientasi awal, L9 Laras dilema
// tengah, L10 Nadia suara anak muda tengah-akhir. Carrier character
// sementara taxonomy qa_story_v6 (integrator season rules).
export const CONTRIBUTION_GAPS = [
  { atFrac: 0.07, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.45, kind: "moral", carrier: "laras" },
  { atFrac: 0.5, kind: "tantangan", carrier: "nadia" },
  { atFrac: 0.85, kind: "moral", carrier: "emak" },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep6 voice v3 take1 riil 158 kata / 76,17 dtk episode = 2,07 WPS (voice-only 2,14) vs gate 2,3. Dialog whisper/sad + jeda tetesan ember + freeze akhir 2,5 dtk sengaja (Laras jahit lampu HP, Emak ngaji). Artikulasi > pace, take1 jangan retake. Preseden waiver WPS Ep1-Ep4.",
};

export const PENETRATION_ALLOW = [
  { a: "kursi_jahit_laras_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi createKursiTeras core (seatTop 0,45), gate ground tidak membaca kaki satu grup" },
  { a: "kursi_emak_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi createKursiTeras core (seatTop 0,45), gate ground tidak membaca kaki satu grup" },
  { a: "papan_gudang", b: "floor", reason: "Papan melintang menempel daun pintu gudang tertutup (support daun pintu, grup daun_pintu_gudang), bukan melayang bebas" },
  { a: "rak_kain", b: "floor", reason: "Shelf rak kain ditopang 4 kaki rak_kain_kaki sampai lantai dalam grup rak_kain, gate ground tidak membaca kaki satu grup" },
  { a: "kain_keranjang", b: "floor", reason: "Bola kain di dalam keranjang_kain (support keranjang top 0,34), gate ground tidak membaca support keranjang" },
  { a: "daun_pot", b: "floor", reason: "Daun tanaman di dalam pot_tanaman (support pot top 0,32), gate ground tidak membaca support pot" },
];

// 27 shot mean 2,82 dtk retime words.json riil. Peta line: S1-2 L1,
// S3 L2, S4-5 L3, S6-7 L4, S8 L5, S9-10 L6, S11-12 L7, S13 L8,
// S14 L9, S15 L10, S16 L11, S17-18 L12, S19-20 L13, S21 L14,
// S22 L15, S23 L16, S24-25 L17, S26 L18, S27 freeze wide.
export const SHOTS: Ep6Shot[] = [
  { id: 1, a: 0, b: 70, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front" },
  { id: 2, a: 70, b: 130, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 130, b: 210, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "ruang", size: "wide", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 210, b: 290, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 290, b: 340, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "mesin", size: "macro", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 6, a: 340, b: 420, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hendra", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 7, a: 420, b: 475, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "gembok", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 475, b: 575, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 575, b: 650, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 650, b: 720, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "mesin", size: "macro", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 720, b: 805, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 805, b: 845, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "ember", size: "macro", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 845, b: 975, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 975, b: 1090, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
  { id: 15, a: 1090, b: 1210, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hp", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1210, b: 1345, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1345, b: 1435, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1435, b: 1510, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hp", size: "macro", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1510, b: 1585, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1585, b: 1625, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1625, b: 1750, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1750, b: 1855, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 23, a: 1855, b: 1970, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
  { id: 24, a: 1970, b: 2045, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "kardus", size: "macro", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 2045, b: 2095, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "ruang", size: "wide", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 2095, b: 2215, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hp", size: "macro", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 27, a: 2215, b: 2285, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "ruang", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
];

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () =>
    s.size === "wide"
      ? [-0.1, 0.95, 0.2]
      : s.subject === "emak"
      ? [POS.emak[0], 1.15, POS.emak[2]]
      : s.subject === "laras"
        ? [POS.laras[0], 1.15, POS.laras[2]]
        : s.subject === "hendra"
          ? [POS.hendra[0], 1.45, POS.hendra[2]]
          : s.subject === "mesin"
            ? [POS.mesin[0], 0.95, POS.mesin[2]]
            : s.subject === "gembok"
              ? [POS.gembok[0], 1.05, POS.gembok[2]]
              : s.subject === "ember"
                ? [POS.emberGeser[0], 0.35, POS.emberGeser[2]]
                : s.subject === "kardus"
                  ? [POS.kardus[0], 0.6, POS.kardus[2]]
                  : s.subject === "hp"
                    ? [POS.hpMeja[0], 0.85, POS.hpMeja[2]]
                    : [0, 1.0, 0.4],
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: case 3: case 25: // wide ruang jahit muka terbuka selatan
      return driftCam(fullCam(corridorPerspectiveShot({ target: [-0.1, 0.95, 0.2], posOffset: [0.2, 0.8, 5.5], fov: 52 })), u, creep);
    case 27: // freeze wide Laras lampu HP + Emak ngaji + ember
      return driftCam(fullCam({ pos: [0.1, 1.7, 6.1], look: [0, 0.9, 0.4], fov: 52 }), u, { push: 0.04, fovDelta: -0.5 });
    case 5: // macro mesin dekat dari tenggara (kontras vs mcu Laras)
      return driftCam(fullCam(macroInsertShot({ target: [POS.mesin[0], 0.9, POS.mesin[2]], offset: [-0.1 - POS.mesin[0], 0.22, 1.3 - POS.mesin[2]], fov: 34 })), u, creep);
    case 10: // macro kain/mesin dari barat daya
      return driftCam(fullCam({ pos: [-1.75, 1.3, 1.7], look: [POS.kain[0], 0.85, POS.kain[2]], fov: 36 }), u, creep);
    case 7: // macro gembok gudang + token dinding
      return driftCam(fullCam({ pos: [1.55, 1.35, 0.4], look: [POS.gembok[0], 1.1, POS.gembok[2]], fov: 40 }), u, creep);
    case 11: // medium Laras + ember geser komedi
      return driftCam(fullCam({ pos: [-0.55, 1.55, 4.4], look: [-0.65, 0.85, 0.85], fov: 48 }), u, creep);
    case 12: // macro ember tetesan masuk mulut ember
      return cutawayBrollShot({ center: [POS.emberGeser[0], -0.1, POS.emberGeser[2]], radius: Math.hypot(0.35 - POS.emberGeser[0], 2.5 - POS.emberGeser[2]), height: 1.1, arcStartRad: Math.atan2(0.35 - POS.emberGeser[0], 2.5 - POS.emberGeser[2]), arcEndRad: Math.atan2(0.35 - POS.emberGeser[0], 2.5 - POS.emberGeser[2]), fov: 41, progress: u });
    case 15: // macro HP support meja voice note Nadia dari tenggara dekat
      return driftCam(fullCam({ pos: [0.2, 1.08, 1.25], look: [POS.hpMeja[0], 0.83, POS.hpMeja[2]], fov: 34 }), u, creep);
    case 18: case 26: // macro HP lampu grip Laras ke kain
      return driftCam(fullCam({ pos: [-0.35, 1.4, 2.2], look: [-0.85, 0.95, 0.6], fov: 40 }), u, creep);
    case 19: // medium Emak ngaji + Laras tepi frame
      return driftCam(fullCam({ pos: [0.45, 1.6, 4.6], look: [0.35, 0.95, 0.7], fov: 48 }), u, creep);
    case 24: // macro kardus keenam tepi barat
      return driftCam(fullCam({ pos: [-1.5, 1.25, 1.9], look: [POS.kardus[0], 0.6, POS.kardus[2]], fov: 42 }), u, creep);
    case 2: case 6: // Hendra ambang gudang kunci grip
      return driftCam(fullCam({ pos: [2.2, 1.55, 2.7], look: [POS.hendra[0], 1.35, POS.hendra[2]], fov: 42 }), u, creep);
    default:
      return s.subject === "emak"
        ? speakerCloseShot({ speakerBase: POS.emak, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 38 : 52, headHeight: 1.2, sideOffset: shotId % 2 ? 0.55 : -0.55, progress: u, t: f })
        : speakerCloseShot({ speakerBase: POS.laras, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 52 : 38, headHeight: 1.2, sideOffset: shotId % 2 ? -0.55 : 0.55, progress: u, t: f });
  }
}
