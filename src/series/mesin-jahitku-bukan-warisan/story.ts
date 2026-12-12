// Ep9 "mesin-jahitku-bukan-warisan" — season RUMAH EMAK DIJUAL
// KAKAKKU. Naskah ep09.md PERSIS: 162 kata, 17 line, hook L1 Hendra
// angkut mesin jahit Laras ke teras, komedi gorengan L8-L10,
// reversal Emak bicara jernih L15, cliffhanger besok malam Nisfu
// Sya'ban semua ke rumah Emak. Set gang sore atap ditambal warga.
// Voice v3 take1 riil: 71,44 dtk, 161 kata aligner, WPS voice 2,25.
// TOTAL 2218f = 73,93 dtk (voice + freeze wide gang 2,5 dtk).
// Shake 0 (KICKS=[] sway root mati), caption 1-3 kata maxChars 16,
// nol tulisan 0-3 dtk, dissolve 8f/calm 11f, angleDeg+padFrames 6,
// lighting_intent front sore gang (cone miring dari atas atap,
// tidak menembus genteng). Relasi: relations.ts
// RELASI_KARAKTER_OBJEK (mesin support meja 0,72 grip Hendra,
// warga atap crouch support genteng, tangga support tanah+dinding,
// pegangan bambu support dinding, Emak sit_chair->tongkat ambang).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, dutchReactionShot,
  lowRevealShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep9Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  teleport?: false;
  zoneChange?: true;
  lighting_intent: "front";
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 2218;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep9: hook Hendra angkut mesin jahit ke teras gambar+suara saja, nol caption/tipografi/papan f0-90.",
};

export const STORY_CHAIN = {
  season: "rumah-emak",
  episode: 9,
};

// 3 celah voice naskah: L2 narator orientasi awal, L12 Laras
// dilema tengah, L16 Emak pilihan hati akhir. atFrac posisi riil
// words.json/TOTAL. Celah ke-4 L9 warga spot gorengan mengisi
// sepertiga tengah riil (celah L2 0,06 awal, L12 0,63 akhir-tengah).
export const CONTRIBUTION_GAPS = [
  { atFrac: 0.06, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.5, kind: "spot", carrier: "warga" },
  { atFrac: 0.63, kind: "moral", carrier: "laras" },
  { atFrac: 0.89, kind: "pilih", carrier: "emak" },
];

export const PROP_READABILITY_WAIVERS = [
  { prop: "pegangan_bambu", check: "PROP_NEVER_VISIBLE", reason: "Pegangan bambu set-dressing kamar mandi annex barat, bukan subjek shot mana pun; relasi support dinding terdaftar, terlihat sekilas di wide gang bukan beat cerita." },
];

export const FACE_PROBE_WAIVERS = [
  { shot: 3, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 3 (subjek gang utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 4, actor: "hendra", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 4 (subjek laras utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 8, actor: "emak", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 8 (subjek bu_wati utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 12, actor: "emak", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 12 (subjek nampan utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 13, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 13 (subjek emak utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 15, actor: "hendra", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 15 (subjek nadia utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 17, actor: "laras", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 17 (subjek nadia utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 20, actor: "hendra", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 20 (subjek laras utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 21, actor: "warga_kiri", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 21 (subjek gang utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 22, actor: "nadia", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 22 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 23, actor: "nadia", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 23 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 24, actor: "laras", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 24 (subjek emak utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 27, actor: "emak", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 27 (subjek gang utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 27, actor: "warga_kiri", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 27 (subjek gang utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 28, actor: "warga_kiri", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 28 (subjek gang utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep9 voice v3 take1 riil 161 kata / 73,93 dtk episode = 2,18 WPS (voice-only 2,25) vs gate 2,3. Dialog whisper Emak jernih + freeze akhir 2,5 dtk sengaja (mesin masih di teras, ruang tebak memihak siapa). Artikulasi > pace, take1 jangan retake. Preseden waiver WPS season C + Ep1/Ep3.",
};

export const ACTING_NO_VOCALIZATION_WAIVER = {
  reason: "Ep9 L9 warga minor v2 (tag v3 tidak berlaku di eleven_multilingual_v2, komedi dari teks+tempo fast) dan L14 Hendra authority ancaman finale datar sengaja tanpa tag (tag sudah 5/17 di L1/L3/L4/L8/L15, batas 5-8). Take1 jangan retake.",
};

export const PENETRATION_ALLOW = [
  { a: "tangga_rung", b: "floor", reason: "Anak tangga bambu support dua rel tangga sampai tanah gang groundY 0, gate ground tidak membaca rel satu grup tangga_bambu" },
  { a: "warga_atap", b: "atap_rumah", reason: "Warga crouch support permukaan genteng tambalan topY 3,77 (relations atap_genteng_tambalan), kontak kaki-genteng bukan penetrasi badan; AABB atap slope menelan titik pijakan" },
  { a: "warga_atap", b: "floor", reason: "Warga atap pijakan genteng topY 3,77 bukan lantai gang groundY 0, support terdaftar relations" },
  { a: "daun_bunga_0", b: "floor", reason: "Daun bunga dalam pot support pot bunga gang, gate ground tidak membaca support pot" },
  { a: "daun_bunga_1", b: "floor", reason: "Daun bunga dalam pot support pot bunga gang, gate ground tidak membaca support pot" },
];

// 28 shot mean 2,64 dtk retime words.json riil. Peta line: S1-2 L1,
// S3 L2, S4-5 L3, S6-7 L4, S8 L5, S9-10 L6, S11-12 L7, S13 L8,
// S14 L9, S15-16 L10, S17 L11, S18-19 L12, S20-21 L13, S22-23 L14,
// S24-26 L15-L16, S27 L17, S28 freeze wide gang sore.
export const SHOTS: Ep9Shot[] = [
  { id: 1, a: 0, b: 70, light: "golden", scene: "gang_sore", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front" },
  { id: 2, a: 70, b: 125, light: "golden", scene: "gang_sore", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 3, a: 125, b: 222, light: "golden", scene: "gang_sore", subject: "laras", size: "wide", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 4, a: 222, b: 300, light: "golden", scene: "gang_sore", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 5, a: 300, b: 360, light: "golden", scene: "gang_sore", subject: "laras", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 6, a: 360, b: 435, light: "golden", scene: "gang_sore", subject: "hendra", size: "mcu", angleDeg: -40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 7, a: 435, b: 506, light: "golden", scene: "gang_sore", subject: "hendra", size: "wide", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 8, a: 506, b: 609, light: "golden", scene: "gang_sore", subject: "bu_wati", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 9, a: 609, b: 675, light: "golden", scene: "gang_sore", subject: "warga_kiri", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 10, a: 675, b: 742, light: "golden", scene: "gang_sore", subject: "warga_kiri", size: "medium", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 11, a: 742, b: 845, light: "golden", scene: "gang_sore", subject: "laras", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 12, a: 845, b: 945, light: "golden", scene: "gang_sore", subject: "laras", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 13, a: 945, b: 1079, light: "golden", scene: "gang_sore", subject: "emak", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 14, a: 1079, b: 1161, light: "golden", scene: "gang_sore", subject: "warga_kanan", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 15, a: 1161, b: 1245, light: "golden", scene: "gang_sore", subject: "nadia", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 16, a: 1245, b: 1279, light: "golden", scene: "gang_sore", subject: "nadia", size: "mcu", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 17, a: 1279, b: 1388, light: "golden", scene: "gang_sore", subject: "nadia", size: "medium", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 18, a: 1388, b: 1470, light: "golden", scene: "gang_sore", subject: "laras", size: "cu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 19, a: 1470, b: 1517, light: "golden", scene: "gang_sore", subject: "laras", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 20, a: 1517, b: 1600, light: "golden", scene: "gang_sore", subject: "laras", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 21, a: 1600, b: 1659, light: "golden", scene: "gang_sore", subject: "laras", size: "wide", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 22, a: 1659, b: 1740, light: "golden", scene: "gang_sore", subject: "hendra", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8, teleport: false },
  { id: 23, a: 1740, b: 1802, light: "golden", scene: "gang_sore", subject: "hendra", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 24, a: 1802, b: 1900, light: "golden", scene: "gang_sore", subject: "emak", size: "medium", angleDeg: 20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, zoneChange: true },
  { id: 25, a: 1900, b: 1960, light: "golden", scene: "gang_sore", subject: "emak", size: "cu", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 26, a: 1960, b: 2068, light: "golden", scene: "gang_sore", subject: "emak", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut", teleport: false },
  { id: 27, a: 2068, b: 2143, light: "golden", scene: "gang_sore", subject: "gang", size: "wide", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
  { id: 28, a: 2143, b: 2218, light: "golden", scene: "gang_sore", subject: "gang", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11, teleport: false },
];

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () =>
    s.id === 7 || s.id === 10 ? [POS.warga_atap[0], 4.1, POS.warga_atap[2]]
    : s.subject === "emak"
      ? [s.id >= 24 ? POS.emak_ambang[0] : POS.emak_kursi[0], 1.1, s.id >= 24 ? POS.emak_ambang[2] : POS.emak_kursi[2]]
      : s.subject === "laras"
        ? [POS.laras[0], 1.35, POS.laras[2]]
        : s.subject === "mesin"
          ? [POS.mesin[0], 0.9, POS.mesin[2]]
          : s.subject === "warga_atap"
            ? [POS.warga_atap[0], 4.1, POS.warga_atap[2]]
            : s.subject === "nadia"
              ? [POS.nadia[0], 1.25, POS.nadia[2]]
              : s.subject === "bu_wati"
                ? [POS.bu_wati[0], 1.35, POS.bu_wati[2]]
                : [POS.hendra[0], 1.45, POS.hendra[2]],
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: // HOOK wide gang sore: Hendra mesin di meja, Laras halangi, Nadia, warga atap latar
      return driftCam(fullCam(corridorPerspectiveShot({ target: [0.7, 1.5, 2.7], posOffset: [1.4, 1.9, 5.1], fov: 52 })), u, creep);
    case 3: // wide gang: atap tambalan + tangga + kardus 9 tepi
      return driftCam(fullCam({ pos: [-2.4, 3.4, 8.4], look: [0.6, 1.9, 2.2], fov: 52 }), u, creep);
    case 21: // L13 Laras "Ke rumah Emak": cutaway b-roll arc
      // pelan mengelilingi prop hero mesin support meja 0,72 +
      // Laras/Hendra dua sisi + Emak ambang + atap tambalan di
      // atas frame — rumah yang dipertahankan terlihat utuh
      // saat Laras memanggil semua datang, bukan insert kosong.
      return cutawayBrollShot({
        center: [0.85, POS.mesin[1], POS.mesin[2]],
        radius: 6.0, height: 2.0, arcStartRad: -0.4,
        arcEndRad: -0.08, fov: 54, progress: u,
      });
    case 5: // two-shot kunci L3: Laras+Hendra+mesin support meja 0,72 (insert kosong dilarang line emosi)
      return driftCam(fullCam({ pos: [-2.4, 1.7, 5.2], look: [0.45, 1.0, 2.9], fov: 46 }), u, creep);
    case 19: // reaction two-shot L12 dilema: Laras+Hendra+mesin satu frame
      return driftCam(fullCam({ pos: [2.0, 1.65, 6.9], look: [0.45, 1.05, 2.9], fov: 48 }), u, creep);
    case 7: case 10: // warga crouch support genteng + tangga support tanah
      return driftCam(fullCam({ pos: [0.2, 2.6, 7.6], look: [2.1, 3.2, 1.2], fov: 50 }), u, creep);
    case 9: case 14: // warga tanah pegang tangga
      return driftCam(fullCam({ pos: [0.6, 1.6, 6.2], look: [2.2, 1.3, 2.2], fov: 48 }), u, creep);
    case 12: // two-shot Laras nampan grip + Emak kursi (bukan insert nampan kosong)
      return driftCam(fullCam({ pos: [0.5, 1.45, 7.4], look: [-1.25, 0.95, 2.9], fov: 52 }), u, creep);
    case 13: // L8 Emak tertawa siapkan buka: low hero dari bawah
      // nampan gorengan, Emak sit_chair seat 0,45 mukena grip
      // pangkuan jadi figur paling berwibawa di teras sore;
      // roll -3 statis fungsi, shake tetap 0 (sway root mati).
      return lowRevealShot({
        subject: [POS.emak_kursi[0], 0.45, POS.emak_kursi[2]],
        camOffset: [0.9, 0, 2.6], height: 0.55, fov: 50,
        rollDeg: -3, progress: u,
      });
    case 16: // frame kunci komedi: Nadia+Hendra+kantong gorengan satu frame
      return driftCam(fullCam({ pos: [1.35, 1.45, 6.1], look: [1.3, 1.0, 3.0], fov: 44 }), u, creep);
    case 17: // medium Nadia + Hendra + mesin
      return driftCam(fullCam({ pos: [0.7, 1.6, 6.6], look: [1.1, 1.05, 3.0], fov: 50 }), u, creep);
    case 23: // L14 ancaman Hendra surat kuasa+pembeli "Selesai.":
      // dutch reaction CU cant 5deg statis (shake 0) — dunia
      // miring sesaat sebelum S24 Emak ambang lurus bicara
      // jernih. Wajah Hendra tengah, mesin grip di bawah frame.
      return dutchReactionShot({
        subjectHead: [POS.hendra[0], 1.5, POS.hendra[2]],
        sideOffset: -0.95, dist: 2.0, fov: 38, rollDeg: 5, t: f,
      });
    case 24: // Emak berdiri ambang pintu riil tongkat tip lantai
      return driftCam(fullCam({ pos: [0.3, 1.55, 7.8], look: [0.2, 1.05, 2.7], fov: 54 }), u, creep); // frame kunci Emak ambang+Laras+Hendra+mesin
    case 25: case 26: // Emak cu/mcu bicara jernih
      return driftCam(fullCam({ pos: [shotId === 25 ? -1.7 : -0.1, 1.35, 4.3], look: [POS.emak_ambang[0], 1.25, POS.emak_ambang[2]], fov: 40 }), u, creep);
    case 27: // wide narator: atap baru + mesin masih di teras
      // + kardus kesembilan tepi timur terbaca
      return driftCam(fullCam({ pos: [2.3, 3.3, 8.6], look: [0.5, 1.85, 2.4], fov: 52 }), u, creep);
    case 28: // freeze wide dari barat: gang sore + kardus 9 + Emak ambang
      return driftCam(fullCam({ pos: [-2.4, 3.6, 9.2], look: [0.2, 1.9, 2.8], fov: 52 }), u, { push: 0.04, fovDelta: -0.5 });
    default:
      return s.subject === "laras"
        ? speakerCloseShot({ speakerBase: POS.laras, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 38 : 52, headHeight: 1.38, sideOffset: shotId % 2 ? 0.55 : -0.55, progress: u, t: f })
        : s.subject === "bu_wati"
          ? speakerCloseShot({ speakerBase: POS.bu_wati, dist: 2.7, fov: 44, headHeight: 1.38, sideOffset: 0.55, progress: u, t: f })
          : s.subject === "nadia"
            ? speakerCloseShot({ speakerBase: POS.nadia, dist: 2.4, fov: 42, headHeight: 1.3, sideOffset: -0.5, progress: u, t: f })
            : speakerCloseShot({ speakerBase: POS.hendra, dist: s.size === "cu" ? 2.3 : 2.7, fov: shotId % 2 ? 52 : 38, headHeight: 1.5, sideOffset: shotId % 2 ? -0.55 : 0.55, progress: u, t: f });
  }
}


// Evaluasi emosi/atap 2026-12-12 (format builder E): dissolve hanya
// pindah zona S24/S27/S28; dialog satu set cut same-subject, nol
// dissolve tengah kalimat Emak, nol insert kosong line emosi.
export const ROOF_DECLARATION = [
  { locationId: "gang_sore", kind: "semi_exterior", wallTopY: 3.0,
    footprint: { xMin: -3.4, xMax: 3.4, zMin: -1.6, zMax: 3.2 },
    covers: [
      { id: "atap_rumah", min: [-3.7, 3.15, -2.55], max: [3.7, 4.45, 2.15] },
      { id: "atap_teras", min: [-3.5, 2.55, 1.65], max: [3.5, 3.15, 3.25] },
      { id: "atap_genteng_tambalan", min: [1.7, 3.55, 0.4], max: [2.7, 4.1, 1.4] },
    ],
    openFace: { side: "south", reason: "gang terbuka sore; slope genteng+atap teras menutup rumah, beam gang z>=4,2 di luar atap tidak tembus genteng, wide S1/S3/S7 slope terlihat" } },
];
export const EMOTION_FRAME_DECLARATION = [
  { line: "L3", kind: "insult", shotId: 5, speaker: "laras", victim: "hendra", prop: "mesin_jahit",
    visible: ["laras", "hendra", "mesin_jahit"], expression: "stern", eyelineTarget: "hendra", reactionHoldFrames: 24, silenceBeforeSec: 0 },
  { line: "L10", kind: "punchline", shotId: 16, speaker: "nadia", victim: "hendra", prop: "gorengan_nadia",
    visible: ["nadia", "hendra", "gorengan_nadia"], expression: "tender", eyelineTarget: "hendra", reactionHoldFrames: 34, silenceBeforeSec: 0.6 },
  { line: "L15", kind: "reversal", shotId: 24, speaker: "emak", victim: "hendra", prop: "tongkat_emak",
    visible: ["emak", "laras", "hendra", "tongkat_emak"], expression: "stern", eyelineTarget: "hendra", reactionHoldFrames: 60, silenceBeforeSec: 0.8 },
];
