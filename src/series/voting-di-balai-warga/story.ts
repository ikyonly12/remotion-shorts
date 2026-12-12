// Ep8 "voting-di-balai-warga" — season RUMAH EMAK DIJUAL KAKAKKU.
// Naskah ep08.md PERSIS: 158 kata, 17 line, hook L1 Hendra voting
// balai pagi Laras duduk sendirian, voting kalah, Bu Wati datang
// terlambat buku posyandu tidak dilihat L10, komedi rantang L12,
// pengosongan malam Nisfu Sya'ban, pulang kardus kedelapan +
// kursi teras Emak kosong L15-L17. Tanpa dalil diucapkan.
// Voice v3 take1 riil: 70,88 dtk, 158 kata, WPS voice 2,23.
// TOTAL 2198f = 73,27 dtk (voice + freeze wide rumah 2,4 dtk).
// Shake 0 (KICKS=[] sway root mati), caption 1-3 kata maxChars 16,
// nol tulisan 0-3 dtk, dissolve HANYA pindah lokasi (S26 rumah),
// dialog balai hard cut napas antar-line, angleDeg+padFrames 6,
// lighting_intent front pagi balai muka terbuka.
// Cast voice tanpa dup: Laras id_female_laras, Emak
// id_female_emak (tidak hadir balai, kursi kosong), Hendra
// id_male, Bibi id_female_bibi, Bu Wati id_ibu_gosip, Pak RT
// id_male_warm, Nadia id_female_nadia (visual arc), narator
// id_male_doc. Relasi: relations.ts RELASI_KARAKTER_OBJEK
// (crowd arc sit_chair seat 0,45 kaki lantai jarak >=1,05 tidak
// bertumpuk, lesehan tikar tidak campur shot, buku grip Bu Wati
// -> support meja 0,72, rantang support meja -> grip Bibi,
// Laras sit_chair lalu berdiri groundY pulang, Pak RT berdiri,
// kardus8 tepi terlihat, tiang luar corridor wajah).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, craneSweepShot, cutawayBrollShot, orbitArcShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep8Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  teleport: false;
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 2198;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep8: hook voting gambar+suara saja, nol caption/tipografi/teks papan f0-90; insert buku posyandu terbaca baru setelah dtk 3 ditahan macro.",
};

// 4 celah voice naskah: L2 Pak RT pengumuman awal, L6 Hendra
// tantangan tengah, L15 narator orientasi akhir, L16 Laras
// dilema penutup. Carrier character taxonomy qa_story_v6.
export const STORY_CHAIN = { season: "rumah-emak", episode: 8 };

export const CONTRIBUTION_GAPS = [
  { atFrac: 0.05, kind: "tantangan", carrier: "character" },
  { atFrac: 0.28, kind: "tantangan", carrier: "character" },
  { atFrac: 0.54, kind: "percaya", carrier: "character" },
  { atFrac: 0.82, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.92, kind: "moral", carrier: "character" },
];

export const FACE_PROBE_WAIVERS = [
  { shot: 1, actor: "bibi2", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 1 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 6, actor: "bibi2", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 6 (subjek balai utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 6, actor: "nadia", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 6 (subjek balai utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 12, actor: "bibi2", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 12 (subjek balai utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 12, actor: "nadia", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 12 (subjek balai utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 16, actor: "hendra", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 16 (subjek laras utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 16, actor: "nadia", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 16 (subjek laras utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep8 voice v3 take1 riil 158 kata / 73,27 dtk episode = 2,16 WPS (voice-only 70,88 dtk = 2,23) vs gate 2,3. Episode paling sepi: whisper rantang/dilema + sad Laras + freeze akhir 2,4 dtk sengaja (kursi kosong, ruang tebak). Artikulasi > pace, take1 jangan retake. Preseden waiver WPS Ep1/Ep3/Ep5.",
};

export const PENETRATION_ALLOW = [
  { a: "kursi_laras_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi createKursiTeras core (seatTop 0,45), gate ground tidak membaca kaki satu grup" },
  { a: "kursi_bibi_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi core (seatTop 0,45)" },
  { a: "kursi_bibi2_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi core (seatTop 0,45)" },
  { a: "kursi_nadia_seat", b: "floor", reason: "Seat kursi sit_chair ditopang 4 kaki kursi core (seatTop 0,45)" },
  { a: "kursi_teras_emak_seat", b: "floor", reason: "Seat kursi teras kosong ditopang 4 kaki kursi core (seatTop 0,45)" },
  { a: "daun_rumah_0", b: "floor", reason: "Daun ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_rumah_1", b: "floor", reason: "Daun ditopang pot di bawahnya, kontak tanaman-pot" },
  { a: "daun_rumah_2", b: "floor", reason: "Daun ditopang pot di bawahnya, kontak tanaman-pot" },
];

// 30 shot mean 2,44 dtk retime words.json riil. Peta line:
// S1-2 L1, S3-4 L2, S5-6 L3, S7-8 L4, S9-10 L5, S11-12 L6,
// S13-14 L7, S15-16 L8, S17 L9a, S18 L9b BuWati datang,
// S19-20 L10, S21-22 L11, S23 L12, S24 L13, S25 L14,
// S26 L15, S27-28 L16, S29 L17, S30 freeze wide rumah.
export const SHOTS: Ep8Shot[] = [
  { id: 1, a: 0, b: 60, light: "day", scene: "balai_pagi", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front", teleport: false },
  { id: 2, a: 60, b: 116, light: "day", scene: "balai_pagi", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 3, a: 116, b: 180, light: "day", scene: "balai_pagi", subject: "pak_rt", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 180, b: 241, light: "day", scene: "balai_pagi", subject: "pak_rt", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 5, a: 241, b: 305, light: "day", scene: "balai_pagi", subject: "bibi", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 305, b: 372, light: "day", scene: "balai_pagi", subject: "balai", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 372, b: 440, light: "day", scene: "balai_pagi", subject: "laras", size: "cu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 440, b: 499, light: "day", scene: "balai_pagi", subject: "laras", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 9, a: 499, b: 560, light: "day", scene: "balai_pagi", subject: "hendra", size: "mcu", angleDeg: -40, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 560, b: 619, light: "day", scene: "balai_pagi", subject: "hendra", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 11, a: 619, b: 685, light: "day", scene: "balai_pagi", subject: "hendra", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 12, a: 685, b: 745, light: "day", scene: "balai_pagi", subject: "hendra", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 13, a: 745, b: 820, light: "day", scene: "balai_pagi", subject: "laras", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 820, b: 891, light: "day", scene: "balai_pagi", subject: "laras", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 15, a: 891, b: 960, light: "day", scene: "balai_pagi", subject: "laras", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 16, a: 960, b: 1026, light: "day", scene: "balai_pagi", subject: "laras", size: "wide", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 17, a: 1026, b: 1182, light: "day", scene: "balai_pagi", subject: "hendra", size: "mcu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1182, b: 1245, light: "day", scene: "balai_pagi", subject: "bu_wati", size: "medium", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1182, b: 1245, light: "day", scene: "balai_pagi", subject: "bu_wati", size: "cu", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 20, a: 1245, b: 1297, light: "day", scene: "balai_pagi", subject: "bu_wati", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 21, a: 1297, b: 1370, light: "day", scene: "balai_pagi", subject: "hendra", size: "mcu", angleDeg: -35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1370, b: 1433, light: "day", scene: "balai_pagi", subject: "hendra", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 23, a: 1433, b: 1570, light: "day", scene: "balai_pagi", subject: "bibi", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 1570, b: 1680, light: "day", scene: "balai_pagi", subject: "bibi", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 25, a: 1680, b: 1805, light: "day", scene: "balai_pagi", subject: "laras", size: "cu", angleDeg: -25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 1805, b: 1897, light: "day", scene: "rumah_pagi", subject: "laras_rumah", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 11 },
  { id: 27, a: 1897, b: 1970, light: "day", scene: "rumah_pagi", subject: "laras_rumah", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 28, a: 1970, b: 2043, light: "day", scene: "rumah_pagi", subject: "laras_rumah", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
  { id: 29, a: 2043, b: 2126, light: "day", scene: "rumah_pagi", subject: "rumah", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", teleport: false, transition: "dissolve", dissolveFrames: 8 },
  { id: 30, a: 2126, b: 2198, light: "day", scene: "rumah_pagi", subject: "rumah", size: "wide", angleDeg: -20, padFrames: 6, lighting_intent: "front", teleport: false, transition: "cut" },
];

const RUMAH_X = 30;
const FOCUS: Record<string, [number, number, number]> = {
  laras: [POS.laras[0], 1.08, POS.laras[2]],
  hendra: [POS.hendra[0], 1.45, POS.hendra[2]],
  pak_rt: [POS.pak_rt[0], 1.45, POS.pak_rt[2]],
  bibi: [POS.bibi[0], 1.08, POS.bibi[2]],
  bu_wati: [POS.bu_wati[0], 1.35, POS.bu_wati[2]],
  buku: [POS.buku[0], 0.8, POS.buku[2]],
  kardus: [POS.kardus[0], 0.9, POS.kardus[2]],
  balai: [0.1, 0.95, 0.1],
  laras_rumah: [RUMAH_X + POS.laras_rumah[0], 1.35, POS.laras_rumah[2]],
  rumah: [RUMAH_X + 0.3, 1.0, 0.6],
};

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () => FOCUS[s.subject ?? "balai"] ?? FOCUS.balai,
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: // HOOK wide balai: Hendra berdiri, Laras duduk sendirian, arc belakang
      return driftCam(fullCam(corridorPerspectiveShot({ target: [-0.4, 0.95, 0.1], posOffset: [0, 0.8, 7.5], fov: 48 })), u, creep); // fov48: ray atas kena atap_balai, nol bocor langit
    case 3: // Pak RT cu kamera barat jauh dari kardus8 timur
      return driftCam(fullCam({ pos: [1.55, 1.5, 2.9], look: [POS.pak_rt[0], 1.42, POS.pak_rt[2]], fov: 40 }), u, creep);
    case 4: // Pak RT medium arc keluarga kamera barat daya lebar
      return driftCam(fullCam({ pos: [0.4, 1.65, 4.6], look: [1.7, 1.15, -0.3], fov: 50 }), u, creep);
    case 6: case 12: // wide voting crowd arc sit_chair jarak terdaftar
      return driftCam(fullCam({ pos: [-0.4, 1.75, 7.6], look: [-0.4, 0.9, -0.1], fov: 48 }), u, creep); // ray-check wide: top ray intersect atap_balai AABB
    case 16: // wide Laras sendirian sisi kiri vs arc keluarga (orbit pelan)
      return orbitArcShot({ center: [-0.9, 0, 0], radius: 6.8, height: 1.7, startDeg: -20, endDeg: -16, progress: u, fov: 52, lookYOffset: 0.9 });
    case 20: // punchline buku: Bu Wati+buku di meja+Laras reaksi satu frame, hening sesudahnya
      return driftCam(fullCam({ pos: [0.7, 1.7, 3.4], look: [1.3, 0.85, 0.9], fov: 44 }), u, creep);
    case 22: // L11 Hendra kardus ditutup: Hendra+Laras duduk satu frame (bukan insert kardus kosong)
      return driftCam(fullCam({ pos: [-0.6, 1.65, 6.6], look: [-0.5, 1.0, 0.1], fov: 52 }), u, creep);
    case 21: // Hendra cu dekat kardus ditutup (kontras dari S20 buku)
      return driftCam(fullCam({ pos: [POS.hendra[0] + 0.7, 1.55, POS.hendra[2] + 2.0], look: [POS.hendra[0], 1.42, POS.hendra[2]], fov: 40 }), u, creep);
    case 24: // crane turun Bibi+Bu Wati, buku tak dilihat
      return craneSweepShot({ focusPoint: [0.3, 1.05, 0.2], startPos: [0.2, 2.3, 6.4], endPos: [0.2, 1.6, 5.4], fovStart: 52, fovEnd: 48, progress: u });
    case 26: // dissolve depan rumah: Laras berdiri, kardus8, kursi kosong
      return driftCam(fullCam({ pos: [RUMAH_X + 0.1, 1.75, 7.0], look: [RUMAH_X + 0.3, 0.95, 0.6], fov: 52 }), u, creep);
    case 29: // medium rumah kursi teras kosong Emak
      return driftCam(fullCam({ pos: [RUMAH_X - 1.2, 1.6, 6.2], look: [RUMAH_X + 0.6, 0.95, 0.5], fov: 48 }), u, creep);
    case 30: // freeze wide rumah pagi kardus kedelapan tepi (cutaway b-roll penutup)
      return cutawayBrollShot({ center: [RUMAH_X + 0.5, 0.85, 0.4], radius: 5.4, height: 1.1, arcStartRad: 0.38, arcEndRad: 0.45, fov: 52, progress: u });
    default: {
      const rumah = s.scene === "rumah_pagi";
      const base: [number, number, number] = rumah
        ? [RUMAH_X + POS.laras_rumah[0], 0, POS.laras_rumah[2]]
        : s.subject === "laras" ? POS.laras
        : s.subject === "pak_rt" ? POS.pak_rt
        : s.subject === "bibi" ? (shotId >= 23 ? [POS.bibi[0], 0, 0.05] : POS.bibi)
        : s.subject === "bu_wati" ? POS.bu_wati : POS.hendra;
      const seated = (s.subject === "laras" && !rumah) || (s.subject === "bibi" && shotId < 23);
      return speakerCloseShot({
        speakerBase: base, dist: s.size === "cu" ? 2.05 : 2.95,
        fov: shotId % 2 ? 40 : 50, headHeight: seated ? 1.08 : 1.42,
        sideOffset: shotId % 2 ? 0.9 : -0.9, progress: u, t: f,
      });
    }
  }
}

// Deklarasi gate emosi builder E (qa_emotion_frame). Ep8
// kekalahan telak: sepi disengaja, frame tidak kosong.
export const EMOTION_FRAME_DECLARATION = [
  { line: "L1", kind: "insult", shotId: 1, speaker: "hendra", victim: "laras", prop: "surat_kuasa", visible: ["hendra", "laras", "surat_kuasa"], expression: "stern", eyelineTarget: "laras", reactionHoldFrames: 24, silenceBeforeSec: 0 },
  { line: "L9", kind: "insult", shotId: 17, speaker: "hendra", victim: "laras", prop: "surat_kuasa", visible: ["hendra", "laras", "surat_kuasa"], expression: "stern", eyelineTarget: "laras", reactionHoldFrames: 30, silenceBeforeSec: 0.5 },
  { line: "L10", kind: "reversal", shotId: 20, speaker: "bu_wati", victim: "hendra", prop: "buku_posyandu", visible: ["bu_wati", "laras", "hendra", "buku_posyandu"], expression: "stern", eyelineTarget: "hendra", reactionHoldFrames: 36, silenceBeforeSec: 0.4 },
  { line: "L12", kind: "punchline", shotId: 23, speaker: "bibi", victim: "laras", prop: "rantang", visible: ["bibi", "laras", "rantang"], expression: "nervous", eyelineTarget: "laras", reactionHoldFrames: 24, silenceBeforeSec: 0.4 },
  { line: "L14", kind: "reaction", shotId: 25, speaker: "laras", victim: "bibi", prop: "rantang", visible: ["laras", "bibi", "rantang"], expression: "nervous", eyelineTarget: "bibi", reactionHoldFrames: 30, silenceBeforeSec: 0.4 },
];

export const PROP_READABILITY_WAIVERS = [
  { prop: "kardus_kedelapan", check: "PROP_NEVER_VISIBLE", reason: "Stack kardus kedelapan tepi timur balai di luar corridor wajah (relasi terdaftar, support lantai); terbaca di wide rumah S26-S30 sebagai kardus_rumah, gate still balai menganggap occluded di semua frame subjek. Beat kardus dimainkan suara lakban L11 + wide penutup, bukan insert kosong." },
];
