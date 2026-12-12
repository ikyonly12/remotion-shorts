// Ep7 "orang-asing-di-dapur-emak" — season RUMAH EMAK DIJUAL
// KAKAKKU. Naskah ep07.md PERSIS: 162 kata, 17 line, hook L1 Laras
// pulang posyandu orang asing mengukur dapur Emak, komedi Emak
// balik pintu kamar L5, reversal pembeli juga dibohongi Hendra
// L6-L10, Laras minta tolong tetangga L11-L15, cliffhanger
// musyawarah balai L17. Nol dalil diucapkan; amalan dimainkan.
// Voice v3 take1 riil 70,80 dtk 160 kata teralign WPS 2,26,
// pembeli id_male_casual v2 minor. TOTAL 2196f = 73,20 dtk
// (voice + freeze wide pekarangan 2,4 dtk kardus ketujuh).
// Shake 0 (KICKS=[] sway root mati), caption 1-3 kata maxChars 16,
// nol tulisan 0-3 dtk, dissolve HANYA pindah zona (S11 gang),
// dialog satu set hard cut di napas antar-line (evaluasi emosi
// 2026-12-12: dissolve antar-single = wajah hantu), angleDeg+pad 6,
// lighting_intent front SIANG pekarangan bayangan pohon dari atas.
// Relasi: relations.ts RELASI_KARAKTER_OBJEK (pembeli meteran ujung
// support lantai, Emak sit_chair 0,45 balik pintu lubang riil,
// Laras koridor masuk tidak tembus kusen, sumur ember tali support,
// kardus ketujuh tepi timur, jarak aktor >=0,95).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, orbitArcShot, overShoulderShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep7Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  teleport: false;
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 2211; // +15f voice_gap reaction hold L6
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep7: hook orang asing di dapur gambar+suara saja, nol caption/tipografi/teks f0-90; celah kontribusi hanya lewat VOICE.",
};

// 3 celah voice naskah: L2 narator orientasi awal, L7 Bu Wati
// kepercayaan tengah, L11 Laras dilema akhir. Carrier character
// taxonomy qa_story_v6 (integrator carrier season rumah-emak).
export const STORY_CHAIN = { season: "rumah-emak", episode: 7 };

export const CONTRIBUTION_GAPS = [
  { atFrac: 0.05, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.34, kind: "percaya", carrier: "character" },
  { atFrac: 0.57, kind: "moral", carrier: "character" },
  { atFrac: 0.88, kind: "tebak", carrier: "narrator" },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep7 voice v3 take1 riil 160 kata teralign / 73,20 dtk episode = 2,19 WPS (voice-only 70,80 dtk = 2,26) vs gate 2,3. Dialog siang emosional whisper/chuckles + pembeli v2 rueful + freeze akhir 2,4 dtk sengaja (kardus ketujuh belum ditutup, ruang tebak musyawarah). Artikulasi > pace, take1 jangan retake. Preseden waiver WPS Ep1/Ep3/Ep5.",
};

export const PENETRATION_ALLOW = [
  { a: "daun_cabai_0", b: "floor", reason: "Daun cabai ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_cabai_1", b: "floor", reason: "Daun cabai ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "tali_segmen", b: "bibir_sumur", reason: "Tali melintas DI ATAS bibir sumur lingkaran dari palang ke ember di tanah; AABB bibir mengisi lubang lingkaran, tali riil tidak menembus batu" },
  { a: "tali_segmen", b: "bibir_top_sumur", reason: "Tali melintas di atas torus bibir sumur; AABB torus mengisi lubang, tali riil di atas permukaan" },
];

// 26 shot mean 2,81 dtk retime words.json riil. Peta line:
// S1-2 L1, S3 L2, S4-5 L3, S6-7 L4, S8 L5, S9-10 L6, S11 L7,
// S12-13 L8, S14-15 L9, S16 L10, S17 L11, S18-19 L12, S20 L13,
// S21-22 L14, S23 L15, S24 L16, S25 L17, S26 freeze wide.
export const SHOTS: Ep7Shot[] = [
  { id: 1, a: 0, b: 55, light: "day", scene: "pekarangan_siang", subject: "laras", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front", teleport: false },
  { id: 2, a: 55, b: 102, light: "day", scene: "pekarangan_siang", subject: "laras", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 3, a: 102, b: 179, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "wide", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 179, b: 242, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 5, a: 242, b: 310, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 6, a: 310, b: 380, light: "day", scene: "pekarangan_siang", subject: "laras", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 380, b: 459, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: -40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 8, a: 459, b: 568, light: "day", scene: "pekarangan_siang", subject: "emak", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 568, b: 736, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 736, b: 756, light: "day", scene: "pekarangan_siang", subject: "emak", size: "cu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 756, b: 855, light: "day", scene: "pekarangan_siang", subject: "bu_wati", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 11 },
  { id: 12, a: 855, b: 925, light: "day", scene: "pekarangan_siang", subject: "laras", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 925, b: 995, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 14, a: 995, b: 1070, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1070, b: 1148, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "medium", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 16, a: 1148, b: 1270, light: "day", scene: "pekarangan_siang", subject: "pembeli", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 17, a: 1270, b: 1384, light: "day", scene: "pekarangan_siang", subject: "laras", size: "mcu", angleDeg: -40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1384, b: 1470, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 19, a: 1470, b: 1552, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 20, a: 1552, b: 1679, light: "day", scene: "pekarangan_siang", subject: "bu_wati", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1679, b: 1760, light: "day", scene: "pekarangan_siang", subject: "laras", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1760, b: 1831, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  // Fix blind-rater 1 ronde: S23 two-shot Laras+Bu Wati subject laras
  // (sama dgn S22) -> CUT di batas line L14->L15 legal Rule B, nol
  // dissolve hantu ~t61; speaker Bu Wati + Laras satu frame.
  { id: 23, a: 1831, b: 1937, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 24, a: 1937, b: 2021, light: "day", scene: "pekarangan_siang", subject: "laras", size: "medium", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 2021, b: 2139, light: "day", scene: "pekarangan_siang", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 26, a: 2139, b: 2211, light: "day", scene: "pekarangan_siang", subject: "pekarangan", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
];

const FOCUS: Record<string, [number, number, number]> = {
  laras: [POS.laras[0], 1.3, POS.laras[2]],
  pembeli: [POS.pembeli[0], 1.45, POS.pembeli[2]],
  emak: [POS.emak[0], 1.05, POS.emak[2]],
  bu_wati: [POS.bu_wati[0], 1.35, POS.bu_wati[2]],
  meteran: [POS.pembeli[0] + 0.25, 0.85, POS.pembeli[2] + 0.3],
  pintu: [POS.pintu_kamar[0], 1.1, POS.pintu_kamar[2]],
  sumur: [POS.sumur[0], 0.75, POS.sumur[2]],
  kardus: [POS.kardus[0], 0.9, POS.kardus[2]],
  pekarangan: [-0.2, 0.95, 0.8],
};

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () => s.id >= 11 && s.subject === "pembeli"
    ? [POS.pembeli_gang[0], 1.45, POS.pembeli_gang[2]] as [number, number, number]
    : s.id >= 11 && s.subject === "laras"
      ? [POS.laras_gang[0], 1.3, POS.laras_gang[2]] as [number, number, number]
      : FOCUS[s.subject ?? "pekarangan"] ?? FOCUS.pekarangan,
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: // HOOK wide: kamera lebih dekat+look naik, foreground tanah coklat menyusut
      return driftCam(fullCam(corridorPerspectiveShot({ target: [-0.25, 1.05, 0.2], posOffset: [0.05, 0.65, 5.7], fov: 48 })), u, creep);
    case 3: // wide dapur muka terbuka narator, reframing foreground sama
      return driftCam(fullCam({ pos: [0.4, 1.7, 6.0], look: [0.0, 1.0, 0.3], fov: 48 }), u, creep);
    case 5: // two-shot punchline L3: pembeli+meteran grip+Laras satu frame (insert kosong dilarang)
      return driftCam(fullCam({ pos: [-0.3, 1.6, 4.6], look: [-0.25, 1.05, 0.2], fov: 48 }), u, creep);
    case 7: // medium pintu kamar lubang riil Laras mencari Emak
      return driftCam(fullCam({ pos: [0.3, 1.9, 6.4], look: [-1.7, 1.0, -1.0], fov: 54 }), u, creep);
    case 8: case 10: // Emak sit_chair balik pintu kamar, kasur samping
      return driftCam(fullCam({ pos: [-1.05, 1.5, 3.3], look: [POS.emak[0], 1.0, POS.emak[2]], fov: 46 }), u, creep);
    case 6: // Laras mcu sisi berlawanan S5 (shot contrast >=30deg)
      return driftCam(fullCam({ pos: [0.6, 1.55, 3.2], look: [POS.laras[0], 1.3, POS.laras[2]], fov: 42 }), u, creep);
    case 13: case 19: // medium gang Laras-Bu Wati/pembeli
      return driftCam(fullCam({ pos: [-0.4, 1.65, 5.6], look: [-0.45, 1.05, 1.0], fov: 50 }), u, creep);
    case 14: // L9 mcu pembeli dari TIMUR: ray ke wajah x=-1,64 di z2,3,
      // palang sumur ujung timur x=-2,325 -> 0,68m di luar koridor wajah
      return driftCam(fullCam({ pos: [-1.0, 1.5, 4.3], look: [POS.pembeli_gang[0], 1.32, POS.pembeli_gang[2]], fov: 44 }), u, creep);
    case 16: // L10 uang muka cu pembeli dari TIMUR: ray x=-1,56 di z2,3,
      // 0,76m dari ujung palang; tiang sumur x=-3,3 jauh di luar frame wajah
      return driftCam(fullCam({ pos: [-1.15, 1.48, 3.3], look: [POS.pembeli_gang[0], 1.32, POS.pembeli_gang[2]], fov: 40 }), u, creep);
    case 15: // two-shot L9 dari timur: ray wajah pembeli x=-1,53 di z2,3 (0,79m dari palang)
      return driftCam(fullCam({ pos: [0.2, 1.65, 6.2], look: [-1.25, 1.05, 1.35], fov: 54 }), u, creep);
    case 22: // medium gang dari barat (kontras vs two-shot S23 frontal)
      return driftCam(fullCam({ pos: [-2.3, 1.65, 4.2], look: [-0.45, 1.1, 1.35], fov: 48 }), u, creep);
    case 23: // two-shot L15 Bu Wati bicara + Laras reaksi, cut batas line
      return driftCam(fullCam({ pos: [-0.05, 1.6, 5.4], look: [-0.05, 1.05, 1.35], fov: 50 }), u, creep);
    case 24: // L16 narator: Laras reaksi + kardus ketujuh tepi timur satu frame
      return orbitArcShot({ center: [1.0, 0, 1.7], radius: 6.2, height: 1.6, startDeg: -4, endDeg: 4, progress: u, fov: 54, lookYOffset: 1.0 });
    case 12: // OTS Bu Wati -> Laras minta maaf (eyeline lawan)
      return driftCam(fullCam(overShoulderShot({ anchor: POS.bu_wati, subject: POS.laras_gang, shoulderSide: 1, distBack: 1.6, height: 1.55, fov: 46 })), u, creep);
    case 26: // ekor TERISI: arc lebih dekat/tinggi, trio reaksi + flap kardus
      // ketujuh terangkat angin (world), foreground coklat menyusut
      return cutawayBrollShot({ center: [0.0, 0.95, 1.0], radius: 5.6, height: 1.35, arcStartRad: -0.05, arcEndRad: 0.05, fov: 48, progress: u });
    default: {
      const gang = shotId >= 11;
      const base = s.subject === "emak" ? POS.emak
        : s.subject === "bu_wati" ? POS.bu_wati
        : s.subject === "laras" ? (gang ? POS.laras_gang : POS.laras)
        : (gang ? POS.pembeli_gang : POS.pembeli);
      const head = s.subject === "emak" ? 1.08 : s.subject === "laras" || s.subject === "bu_wati" ? 1.32 : 1.48;
      return speakerCloseShot({
        speakerBase: base, dist: s.size === "cu" ? 2.05 : 2.95,
        fov: shotId % 2 ? 40 : 50, headHeight: head,
        sideOffset: shotId % 2 ? 0.9 : -0.9, progress: u, t: f,
      });
    }
  }
}

// Deklarasi gate emosi builder E (qa_emotion_frame).
export const EMOTION_FRAME_DECLARATION = [
  { line: "L1", kind: "insult", shotId: 1, speaker: "laras", victim: "pembeli", prop: "meteran_pembeli", visible: ["laras", "pembeli", "meteran_pembeli"], expression: "stern", eyelineTarget: "pembeli", reactionHoldFrames: 24, silenceBeforeSec: 0 },
  { line: "L5", kind: "punchline", shotId: 8, speaker: "emak", victim: "pembeli", prop: "kursi_emak", visible: ["emak", "pembeli", "kursi_emak"], expression: "deadpan", eyelineTarget: "pembeli", reactionHoldFrames: 30, silenceBeforeSec: 0.55 },
  { line: "L6", kind: "reversal", shotId: 9, speaker: "pembeli", victim: "emak", prop: "meteran_pembeli", visible: ["pembeli", "emak", "meteran_pembeli"], expression: "shock", eyelineTarget: "emak", reactionHoldFrames: 24, silenceBeforeSec: 0.6 },
  { line: "L11", kind: "dilemma", shotId: 17, speaker: "laras", victim: "bu_wati", prop: "buku_posyandu", visible: ["laras", "bu_wati", "buku_posyandu"], expression: "nervous", eyelineTarget: "penonton", reactionHoldFrames: 24, silenceBeforeSec: 0.4 },
  { line: "L14", kind: "desire", shotId: 21, speaker: "laras", victim: "bu_wati", prop: "buku_posyandu", visible: ["laras", "bu_wati", "buku_posyandu"], expression: "stern", eyelineTarget: "bu_wati", reactionHoldFrames: 24, silenceBeforeSec: 0.4 },
];
