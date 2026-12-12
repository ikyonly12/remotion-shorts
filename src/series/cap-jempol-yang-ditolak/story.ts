// Ep5 "cap-jempol-yang-ditolak" — season RUMAH EMAK DIJUAL KAKAKKU.
// Naskah ep05.md PERSIS: 158 kata, 17 line, hook L1 Hendra sodorkan
// surat kuasa di posyandu pagi, komedi Emak cap jempol di buku
// Bu Wati L12-L14 ("Yang itu tidak"), reversal Pak RT tolak saksi
// paksa L10/L15, cliffhanger kardus kelima + surat belum
// ditandatangani L16-L17. Dalil ibu tiga kali L8 (HR Bukhari 5971 /
// Muslim 2548, nomor tidak diucapkan).
// Voice v3 take1 riil: 75,14 dtk, 158 kata, WPS voice 2,10.
// TOTAL 2344f = 78,13 dtk (voice + hold reaksi 1,0 dtk; ekor freeze dipangkas fix rater).
// Shake 0 (KICKS=[] sway root mati), caption 1-3 kata maxChars 16,
// nol tulisan 0-3 dtk, dissolve 8f/calm 11f, angleDeg+padFrames 6,
// lighting_intent front pagi posyandu muka terbuka.
// Relasi: relations.ts RELASI_KARAKTER_OBJEK (Emak sit_chair 0,45
// kaki lantai, buku/surat/bantalan/tensimeter support meja topY
// 0,75 terpisah, cap jempol ke buku top 0,79 bukan surat, Pak RT
// groundY, kardus kelima tepi timur luar corridor, aktor >=0,94).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, dutchReactionShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep5Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  teleport: false;
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const STORY_CHAIN = { season: "rumah-emak", episode: 5 };
export const TOTAL = 2344; // ekor dipangkas: kata terakhir selesai 77,14 dtk, hold reaksi 1,0 dtk (bukan freeze 2,4 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep5: hook surat kuasa disodorkan gambar+suara saja, nol caption/tipografi/teks surat f0-90; insert buku/surat terbaca baru setelah dtk 3 ditahan 2,4-3,2 dtk.",
};

// 4 celah voice naskah: L2 Bu Wati kepercayaan awal, L6 Hendra
// tantangan tengah, L15 Pak RT pengumuman akhir, L17 Laras dilema
// penutup. Carrier character taxonomy qa_story_v6 (integrator
// menambah carrier season rumah-emak; character sah sementara).
export const CONTRIBUTION_GAPS = [
  { atFrac: 0.1, kind: "percaya", carrier: "bu_wati" },
  { atFrac: 0.5, kind: "percaya", carrier: "pak_rt" },
  { atFrac: 0.8, kind: "tantangan", carrier: "pak_rt" },
  { atFrac: 0.93, kind: "moral", carrier: "laras" },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep5 voice v3 take1 riil 158 kata / 78,13 dtk episode = 2,02 WPS (voice-only 75,14 dtk = 2,10) vs gate 2,3. Dialog posyandu emosional whisper/sad/deadpan + freeze akhir 2,4 dtk sengaja (surat belum ditandatangani, ruang tebak). Artikulasi > pace, take1 jangan retake. Preseden waiver WPS season C + Ep1/Ep3.",
};

export const ACTING_NO_VOCALIZATION_WAIVER = {
  reason: "line #13 hendra panic e3 tanpa tag: frustrasi menunjuk surat setelah cap buku, tag v3 tambahan akan menaikkan line komedi Emak L14 yang harus deadpan jernih; 6 line lain sudah bertag (batas 5-8/ep), take-1 only jangan retake. Dilaporkan WAIVED bukan PASS diam, preseden Ep2 integrator.",
};

export const PENETRATION_ALLOW = [
  { a: "kursi_emak_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi createKursiTeras core (seatTop 0,45), gate ground tidak membaca kaki satu grup" },
  { a: "daun_toga_0", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_toga_1", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_toga_2", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_toga_3", b: "floor", reason: "Daun toga ditopang pot di bawahnya, kontak tanaman-pot" },
];

// 26 shot mean 2,98 dtk retime words.json riil. Peta line:
// S1-2 L1, S3-4 L2, S5-6 L3, S7 L4, S8 L5, S9 L6, S10 L7,
// S11-12 L8, S13 L9, S14-15 L10, S16-17 L11, S18 L12, S19 L13,
// S20 L14, S21-22 L15, S23 L16, S24-25 L17, S26 freeze wide.
export const SHOTS: Ep5Shot[] = [
  { id: 1, a: 0, b: 75, light: "day", scene: "posyandu_pagi", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front", teleport: false },
  { id: 2, a: 75, b: 144, light: "day", scene: "posyandu_pagi", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 3, a: 144, b: 220, light: "day", scene: "posyandu_pagi", subject: "bu_wati", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 220, b: 292, light: "day", scene: "posyandu_pagi", subject: "buku", size: "macro", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 5, a: 292, b: 350, light: "day", scene: "posyandu_pagi", subject: "bu_wati", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 6, a: 350, b: 430, light: "day", scene: "posyandu_pagi", subject: "bu_wati", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 7, a: 430, b: 522, light: "day", scene: "posyandu_pagi", subject: "bu_wati", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 8, a: 522, b: 613, light: "day", scene: "posyandu_pagi", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 613, b: 708, light: "day", scene: "posyandu_pagi", subject: "hendra", size: "cu", angleDeg: -40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 708, b: 810, light: "day", scene: "posyandu_pagi", subject: "laras", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 810, b: 905, light: "day", scene: "posyandu_pagi", subject: "bu_wati", size: "cu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 4 }, // dissolve 4f di jeda senyap batas line L7 (selesai 27,0) -> L8 (mulai 27,55): hantu Laras 8f lama dipangkas separuh, Rule B subject-change tetap dissolve
  { id: 12, a: 905, b: 997, light: "day", scene: "posyandu_pagi", subject: "bu_wati", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 13, a: 997, b: 1134, light: "day", scene: "posyandu_pagi", subject: "hendra", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1134, b: 1258, light: "day", scene: "posyandu_pagi", subject: "pak_rt", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1258, b: 1359, light: "day", scene: "posyandu_pagi", subject: "pak_rt", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 16, a: 1359, b: 1448, light: "day", scene: "posyandu_pagi", subject: "laras", size: "cu", angleDeg: 40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1448, b: 1532, light: "day", scene: "posyandu_pagi", subject: "laras", size: "cu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 18, a: 1532, b: 1636, light: "day", scene: "posyandu_pagi", subject: "emak", size: "cu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1636, b: 1782, light: "day", scene: "posyandu_pagi", subject: "hendra", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1782, b: 1837, light: "day", scene: "posyandu_pagi", subject: "emak", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1837, b: 1927, light: "day", scene: "posyandu_pagi", subject: "emak", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 22, a: 1927, b: 2008, light: "day", scene: "posyandu_pagi", subject: "emak", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 23, a: 2008, b: 2119, light: "day", scene: "posyandu_pagi", subject: "pak_rt", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 4 }, // reaction two-shot Pak RT+Hendra+kardus, bukan insert kardus kosong saat celah Pak RT
  { id: 24, a: 2119, b: 2225, light: "day", scene: "posyandu_pagi", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 2225, b: 2314, light: "day", scene: "posyandu_pagi", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 26, a: 2314, b: 2344, light: "day", scene: "posyandu_pagi", subject: "laras", size: "mcu", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
];

const FOCUS: Record<string, [number, number, number]> = {
  emak: [POS.emak[0], 1.05, POS.emak[2]],
  bu_wati: [POS.bu_wati[0], 1.35, POS.bu_wati[2]],
  laras: [POS.laras[0], 1.3, POS.laras[2]],
  hendra: [POS.hendra[0], 1.45, POS.hendra[2]],
  pak_rt: [POS.pak_rt[0], 1.45, POS.pak_rt[2]],
  buku: [POS.buku[0], 0.82, POS.buku[2]],
  surat: [POS.surat[0], 0.8, POS.surat[2]],
  kardus: [POS.kardus[0], 0.9, POS.kardus[2]],
  posyandu: [0.1, 0.95, 0.6],
};

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () => FOCUS[s.subject ?? "posyandu"] ?? FOCUS.posyandu,
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: // HOOK dekat: Hendra grip surat disodorkan (point mirror ke Emak) + Emak sit_chair + meja buku satu frame
      return driftCam(fullCam(corridorPerspectiveShot({ target: [0.12, 0.98, 0.35], posOffset: [0.1, 0.52, 4.75], fov: 48 })), u, creep);
    case 2: // hook lanjut CU Hendra grip surat disodorkan, kontras jelas dari S1 two-shot
      return speakerCloseShot({ speakerBase: POS.hendra, dist: 2.25, fov: 40, headHeight: 1.48, sideOffset: 0.9, progress: u, t: f });
    case 4: // macro meja bukti: buku+surat kuasa+bantalan cap support topY 0,75 terbaca satu frame
      return driftCam(fullCam({ pos: [0.6, 1.2, 1.78], look: [0.34, 0.79, 0.85], fov: 36 }), u, creep);
    case 11: // L8 hadits ibu tiga kali: wajah Bu Wati mcu, surat di meja latar (bukan insert kosong)
      return driftCam(fullCam({ pos: [-2.35, 1.35, 2.15], look: [POS.bu_wati[0], 1.28, POS.bu_wati[2]], fov: 38 }), u, creep);
    case 7: // Emak sit_chair manset tensi + Bu Wati sisi kursi
      return driftCam(fullCam({ pos: [-2.6, 1.7, 5.2], look: [-1.0, 0.95, 0.1], fov: 54 }), u, creep);
    case 15: case 22: // medium Pak RT ujung meja + Emak/Hendra
      return driftCam(fullCam({ pos: [1.2, 1.6, 6.4], look: [1.15, 1.0, 0.55], fov: 50 }), u, creep);
    case 23: // reaction two-shot narator L16: Pak RT+Hendra grip surat + kardus kelima tepi kanan frame (bukan insert kosong)
      return cutawayBrollShot({ center: [2.0, 0.5, 1.1], radius: 3.4, height: 1.0, arcStartRad: 0.16, arcEndRad: 0.24, fov: 44, progress: u });
    case 20: // PUNCHLINE two-shot Emak+Hendra+buku/surat meja satu frame "yang itu tidak"
      return driftCam(fullCam({ pos: [0.15, 1.5, 5.9], look: [0.15, 0.95, 0.4], fov: 50 }), u, creep);
    case 18: // cap jempol buku: Emak+Hendra+meja buku/surat
      return driftCam(fullCam({ pos: [0.15, 1.45, 5.7], look: [0.15, 0.92, 0.4], fov: 50 }), u, creep);
    case 19: // L13 Hendra panik cap nyasar ke buku: dutch reaction CU
      // cant 5deg statis (shake tetap 0, sway root mati) — dunia
      // Hendra miring sesaat sebelum punchline S20 two-shot lurus
      // Emak+Hendra+buku. Kamera depan muka terbuka, wajah Hendra
      // tengah frame, surat grip terangkat hands_up_shock (world).
      return dutchReactionShot({
        subjectHead: [POS.hendra[0], 1.48, POS.hendra[2]],
        sideOffset: -0.65, dist: 2.45, fov: 42, rollDeg: 5, t: f,
      });
    case 26: // reaction hold Laras+Emak penutup, bukan freeze wide kosong
      return driftCam(fullCam({ pos: [-1.15, 1.4, 3.9], look: [-1.25, 1.05, 0.45], fov: 44 }), u, { push: 0.05, fovDelta: -0.5 });
    default: {
      const base = s.subject === "emak" ? POS.emak
        : s.subject === "bu_wati" ? POS.bu_wati
        : s.subject === "laras" ? POS.laras
        : s.subject === "pak_rt" ? POS.pak_rt : POS.hendra;
      const head = s.subject === "emak" ? 1.08 : s.subject === "laras" || s.subject === "bu_wati" ? 1.32 : 1.48;
      return speakerCloseShot({
        speakerBase: base, dist: s.size === "cu" ? 2.05 : 2.95,
        fov: shotId % 2 ? 40 : 50, headHeight: head,
        sideOffset: shotId % 2 ? 0.9 : -0.9, progress: u, t: f,
      });
    }
  }
}

// EMOSI/ATAP deklarasi builder B 2026-12-12 (evaluasi Ep1-2):
// aksi hook surat disodorkan f0 + foley kertas 0,15dtk; punchline
// S20 two-shot Emak(pembicara)+Hendra(korban)+buku/surat(prop);
// S14 Pak RT tolak saksi + Hendra; S18 cap buku + Hendra; insert
// kosong beat emosi dilarang (S11/S17 jadi wajah); dissolve hanya
// di jeda antar-line, tengah kalimat cut; jeda drop 0,8dtk sebelum
// L14 + reaction hold S20/S21; caption 1-3 kata nol tulisan 0-3.
export const EMOTION_FRAME_DECLARATION = [
  { line: "L1", kind: "insult", shotId: 1, speaker: "hendra", victim: "emak", prop: "surat_kuasa", visible: ["hendra", "emak", "surat_kuasa"], expression: "stern", eyelineTarget: "emak", reactionHoldFrames: 12, silenceBeforeSec: 0 },
  { line: "L10", kind: "reversal", shotId: 14, speaker: "pak_rt", victim: "hendra", prop: "surat_kuasa", visible: ["pak_rt", "hendra", "surat_kuasa"], expression: "stern", eyelineTarget: "hendra", reactionHoldFrames: 24, silenceBeforeSec: 0.4 },
  { line: "L12", kind: "reaction", shotId: 18, speaker: "emak", victim: "hendra", prop: "buku_posyandu", visible: ["emak", "hendra", "buku_posyandu"], expression: "relief", eyelineTarget: "hendra", reactionHoldFrames: 12, silenceBeforeSec: 0 },
  { line: "L14", kind: "punchline", shotId: 20, speaker: "emak", victim: "hendra", prop: "buku_posyandu", visible: ["emak", "hendra", "buku_posyandu"], expression: "deadpan", eyelineTarget: "hendra", reactionHoldFrames: 30, silenceBeforeSec: 0.8 },
  { line: "L17", kind: "dilemma", shotId: 25, speaker: "laras", victim: "emak", prop: "tas_emak", visible: ["laras", "emak", "tas_emak"], expression: "pained", eyelineTarget: "penonton", reactionHoldFrames: 24, silenceBeforeSec: 0 },
];
export const ROOF_DECLARATION = [
  { locationId: "posyandu_pagi", kind: "interior", wallTopY: 3.0,
    footprint: { xMin: -3.4, xMax: 3.4, zMin: -1.6, zMax: 1.6 },
    covers: [
      { id: "plafon_posyandu", min: [-3.4, 3.04, -1.7], max: [3.4, 3.16, 1.5] },
      { id: "atap_rumah", min: [-3.7, 3.1, -1.9], max: [3.7, 3.9, 1.6] },
      { id: "atap_depan", min: [-3.5, 2.55, 1.35], max: [3.5, 3.05, 2.35] },
    ],
    openFace: { side: "south", reason: "kamera muka terbuka posyandu; plafon+atap tetap menutup footprint, wide hook dekat fov48" } },
];
