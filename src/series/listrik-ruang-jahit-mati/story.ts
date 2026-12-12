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
export const TOTAL = 2351;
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
  { id: 2, a: 70, b: 130, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 3, a: 130, b: 210, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hendra", size: "wide", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 4, a: 210, b: 290, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 290, b: 340, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "mesin", size: "macro", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 6, a: 340, b: 420, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hendra", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 7, a: 420, b: 475, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "gembok", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 8, a: 475, b: 575, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 9, a: 575, b: 650, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 10, a: 650, b: 720, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "kain", size: "macro", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 11, a: 720, b: 805, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 805, b: 845, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 13, a: 845, b: 975, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 14, a: 975, b: 1108, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
  { id: 15, a: 1108, b: 1228, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hp", size: "macro", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 16, a: 1228, b: 1363, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1363, b: 1453, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1453, b: 1528, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hp", size: "macro", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 19, a: 1528, b: 1603, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1603, b: 1643, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 21, a: 1643, b: 1768, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "cu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 22, a: 1768, b: 1903, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 23, a: 1903, b: 2036, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "laras", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 24, a: 2036, b: 2111, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "emak", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 2111, b: 2161, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "ruang", size: "wide", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 2161, b: 2281, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "hp", size: "macro", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 27, a: 2281, b: 2351, teleport: false, light: "night", scene: "ruang_jahit_malam_hujan", subject: "ruang", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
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
    case 25: // wide penutup kardus keenam tepi barat + ruang lampu mati
      return driftCam(fullCam({ pos: [-1.65, 1.65, 5.7], look: [-1.25, 0.9, 0.1], fov: 52 }), u, creep);
    case 1: // hook wide timur: Hendra ambang gudang + Laras mesin + Emak
      return driftCam(fullCam(corridorPerspectiveShot({ target: [0.55, 0.95, 0.3], posOffset: [0.1, 0.8, 7.5], fov: 52 })), u, creep);
    case 3: // wide narator Laras+Emak+ember tengah
      return driftCam(fullCam(corridorPerspectiveShot({ target: [-0.05, 0.95, 0.3], posOffset: [0.1, 0.75, 6.3], fov: 52 })), u, creep);
    case 22: // PUNCHLINE two-shot Laras+Emak+mesin/ember "Aku capek, Mak" hening 1,0dtk sebelum
      return driftCam(fullCam({ pos: [-0.05, 1.5, 5.95], look: [-0.05, 0.95, 0.55], fov: 50 }), u, creep);
    case 23: // reaction Emak cu sisi + Laras tepi frame (kontras angle dari two-shot S22)
      return driftCam(fullCam({ pos: [1.95, 1.45, 2.85], look: [0.75, 1.08, 0.7], fov: 38 }), u, creep);
    case 27: // reaction hold Laras lampu HP + Emak, bukan freeze wide kosong
      return driftCam(fullCam({ pos: [-0.05, 1.55, 5.5], look: [-0.05, 0.95, 0.55], fov: 48 }), u, { push: 0.05, fovDelta: -0.5 });
    case 5: // macro mesin dekat dari tenggara (kontras vs mcu Laras)
      return driftCam(fullCam(macroInsertShot({ target: [POS.mesin[0], 0.9, POS.mesin[2]], offset: [-0.1 - POS.mesin[0], 0.22, 1.3 - POS.mesin[2]], fov: 34 })), u, creep);
    case 10: // macro kain/mesin dari barat daya
      return driftCam(fullCam({ pos: [-1.0, 1.95, 1.02], look: [POS.kain[0], 0.82, POS.kain[2]], fov: 34 }), u, creep);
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
    case 2: case 6: // Hendra ambang gudang kunci grip
      return driftCam(fullCam({ pos: [2.2, 1.55, 2.7], look: [POS.hendra[0], 1.35, POS.hendra[2]], fov: 42 }), u, creep);
    case 9: // Laras cu pesanan lebaran dari barat (subjek label emak reaksi di frame)
      return driftCam(fullCam({ pos: [-2.15, 1.45, 3.3], look: [POS.laras[0], 1.18, POS.laras[2]], fov: 40 }), u, creep);
    case 13: // Emak cu hafal bunyi dari timur
      return driftCam(fullCam({ pos: [2.05, 1.45, 3.25], look: [POS.emak[0], 1.18, POS.emak[2]], fov: 40 }), u, creep);
    case 21: // Laras mcu keputusan minta tolong dari barat
      return driftCam(fullCam({ pos: [-2.05, 1.45, 3.05], look: [POS.laras[0], 1.18, POS.laras[2]], fov: 38 }), u, creep);
    case 24: // reaction hold Emak mcu timur
      return driftCam(fullCam({ pos: [1.95, 1.5, 3.9], look: [POS.emak[0], 1.12, POS.emak[2]], fov: 44 }), u, creep);
    default:
      return s.subject === "emak"
        ? speakerCloseShot({ speakerBase: POS.emak, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 38 : 52, headHeight: 1.2, sideOffset: shotId % 2 ? 0.55 : -0.55, progress: u, t: f })
        : speakerCloseShot({ speakerBase: POS.laras, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 52 : 38, headHeight: 1.2, sideOffset: shotId % 2 ? -0.55 : 0.55, progress: u, t: f });
  }
}

// EMOSI/ATAP deklarasi builder B 2026-12-12 (evaluasi Ep1-2):
// hook lampu padam+mesin berhenti f0-1dtk foley klik; ember geser
// komedi dimainkan S11/S12; punchline S22 two-shot Laras+Emak+
// mesin/ember, hening 1,0dtk sebelum L15 nol sting; S23 reaction
// Emak+Laras; dissolve hanya jeda antar-line, tengah kalimat cut;
// grade malam hujan sodium+HP beda nyata dari pagi Ep5.
export const EMOTION_FRAME_DECLARATION = [
  { line: "L1", kind: "insult", shotId: 1, speaker: "hendra", victim: "laras", prop: "mesin_jahit", visible: ["hendra", "laras", "mesin_jahit"], expression: "stern", eyelineTarget: "laras", reactionHoldFrames: 12, silenceBeforeSec: 0 },
  { line: "L7", kind: "reaction", shotId: 11, speaker: "laras", victim: "emak", prop: "ember_bocor", visible: ["laras", "emak", "ember_bocor"], expression: "smile", eyelineTarget: "emak", reactionHoldFrames: 12, silenceBeforeSec: 0 },
  { line: "L15", kind: "punchline", shotId: 22, speaker: "laras", victim: "emak", prop: "mesin_jahit", visible: ["laras", "emak", "mesin_jahit"], expression: "pained", eyelineTarget: "emak", reactionHoldFrames: 30, silenceBeforeSec: 1.0 },
  { line: "L16", kind: "reversal", shotId: 23, speaker: "emak", victim: "laras", prop: "mesin_jahit", visible: ["emak", "laras", "mesin_jahit"], expression: "neutral", eyelineTarget: "laras", reactionHoldFrames: 24, silenceBeforeSec: 0.4 },
];
export const ROOF_DECLARATION = [
  { locationId: "ruang_jahit_malam_hujan", kind: "interior", wallTopY: 3.0,
    footprint: { xMin: -3.4, xMax: 3.4, zMin: -1.6, zMax: 1.6 },
    covers: [
      { id: "plafon_ruang_jahit", min: [-3.4, 3.04, -1.8], max: [3.4, 3.16, 1.9] },
      { id: "atap_rumah", min: [-3.7, 3.1, -2.0], max: [3.7, 3.95, 1.8] },
      { id: "balok_plafon", min: [-3.4, 2.89, -1.47], max: [3.4, 3.01, 1.67] },
    ],
    openFace: { side: "south", reason: "kamera muka terbuka ruang jahit; plafon solid di atas balok + atap genteng menutup footprint, wide dekat fov48" } },
];
