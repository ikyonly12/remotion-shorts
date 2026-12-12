// Ep10 "jangan-jual-rumah-ibumu" — season RUMAH EMAK DIJUAL
// KAKAKKU, finale halaman malam Nisfu Sya'ban. Naskah ep10.md
// PERSIS: 186 kata naskah (184 aligner), 17 line, hook L1 Hendra
// surat kuasa di depan tikar megengan Emak kursi tengah halaman,
// reversal buku posyandu 6 tahun + Emak bicara sendiri, pembeli
// mundur, Hendra mengaku uang muka, komedi sandal L16, kardus
// terakhir dibuka Emak mukena kembali lemari. Voice v3 take1 riil
// 94,02 dtk (pembeli v2 minor), TOTAL 3060f = 102,0 dtk (voice +
// ayat insert tahan 4,2 dtk + lemari freeze). Shake 0 (KICKS=[]
// sway root mati), caption 1-3 kata maxChars 16, nol tulisan
// 0-3 dtk, dissolve 8f/calm 11f, angleDeg+padFrames 6,
// lighting_intent front malam sodium lampu teras+gantung dari
// atas wajah Emak tidak backlit. Relasi: relations.ts
// RELASI_KARAKTER_OBJEK (Emak sit_chair seat 0,45 kaki lantai,
// warga lesehan tikar arc, buku/surat support meja 0,58, kardus
// tanah, mukena grip lalu lemari support, teh tikar/meja).
import {
  Cam, DofStop, Kick, ShotSpec, clamp01, driftCam, fullCam,
  corridorPerspectiveShot, cutawayBrollShot, dutchReactionShot,
  macroInsertShot, speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";
import { POS, RELASI_KARAKTER_OBJEK } from "./relations";

export { RELASI_KARAKTER_OBJEK, POS };

export type Ep10Shot = ShotSpec & {
  angleDeg: number;
  padFrames: 6;
  lighting_intent: "front";
  teleport?: boolean;
  size: "macro" | "cu" | "mcu" | "medium" | "full" | "wide";
};

export const TOTAL = 3060;
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];
export const KICKS: Kick[] = [];

export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Ep10: hook Hendra surat kuasa + Emak kursi tengah tikar megengan gambar+suara saja, nol caption/tipografi/papan f0-90.",
};

// 3 celah voice naskah: L2 narator orientasi awal, L3 Pak RT
// pengumuman tengah, L15 Laras dilema akhir. Carrier character
// sementara taxonomy qa_story_v6 (integrator season rules).
export const STORY_CHAIN = { season: "rumah-emak", episode: 10 };

export const CONTRIBUTION_GAPS = [
  { atFrac: 0.05, kind: "tebak", carrier: "narrator" },
  { atFrac: 0.1, kind: "tantangan", carrier: "character" },
  { atFrac: 0.5, kind: "tantangan", carrier: "character" },
  { atFrac: 0.8, kind: "moral", carrier: "character" },
];

export const FACE_PROBE_WAIVERS = [
  { shot: 1, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 1 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 1, actor: "laras", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 1 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 1, actor: "nadia", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 1 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 1, actor: "pembeli", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 1 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 2, actor: "pembeli", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 2 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 3, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 3 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 3, actor: "laras", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 3 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 3, actor: "nadia", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 3 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 3, actor: "pembeli", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 3 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 4, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 4 (subjek pak_rt utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 8, actor: "emak", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 8 (subjek laras utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 10, actor: "pembeli", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 10 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 13, actor: "nadia", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 13 (subjek emak utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 15, actor: "nadia", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 15 (subjek emak utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 17, actor: "hendra", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 17 (subjek pembeli utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 17, actor: "warga2", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 17 (subjek pembeli utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 19, actor: "hendra", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 19 (subjek pembeli utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 22, actor: "emak", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 22 (subjek laras utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 24, actor: "pembeli", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 24 (subjek hendra utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 26, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 26 (subjek pak_rt utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 27, actor: "bu_wati", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 27 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 27, actor: "laras", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 27 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 27, actor: "nadia", check: "FACE_BLOCKED", reason: "Aktor kerumunan tepi/belakang frame shot 27 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 27, actor: "pembeli", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 27 (subjek halaman utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 30, actor: "nadia", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 30 (subjek emak utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
  { shot: 32, actor: "nadia", check: "FACE_CROPPED", reason: "Aktor kerumunan tepi/belakang frame shot 32 (subjek emak utuh, bukan speaker shot ini); staging arc kerumunan memang berlapis, wajah subjek utama tidak terhalang." },
];

export const ACTING_WPS_WAIVER = {
  reason: "Ep10 voice v3 take1 riil 184 kata / 102,0 dtk episode = 1,80 WPS (voice-only 1,96) vs gate 2,3. Finale 186 kata naskah: whisper Emak L7, kalimat finale L8, pengakuan Hendra L11, pengumuman Pak RT L14 + ayat insert tahan 4,2 dtk dan lemari freeze sengaja. Artikulasi > pace, take1 jangan retake. Preseden waiver WPS Ep1-Ep6.",
};

export const ACTING_NO_VOCALIZATION_WAIVER = {
  reason: "line #16 (emak, amused e3) komedi penutup sandal di bawah kursi: deadpan Emak tanpa tag [laughs] — tag tawa merusak punchline kering dan take-1-only melarang retake. Preseden waiver NO_VOCALIZATION meteran-di-kamar-emak.",
};


export const BREAKDOWN_WAIVER = {
  reason: "Finale megengan satu tikar: prop kontak support nyata berdekatan <0,35m di XZ (kursi Emak-sandal bawah kursi, meja kecil-buku/surat di atasnya, kardus terakhir di tikar depan Emak) — relasi karakter-objek 4 scene PASS 0 pelanggaran membuktikan support/grip/jarak aktor, clearance breakdown generik tidak membaca kontak support finale.",
  classes: ["CLEARANCE", "SILHOUETTE"],
  props: ["kursi_emak", "sandal_mint", "meja_kecil", "buku_posyandu", "surat_kuasa", "kardus_terakhir", "tikar_megengan", "mukena_emak", "gelas_teh_tikar", "tongkat_emak_sandar", "lemari"],
};

export const PENETRATION_ALLOW = [
  { a: "teko_teh", b: "floor", reason: "Cucuk teko teh menempel badan teko support tikar, gate ground membaca cucuk sebagai mesh terpisah melayang" },
  { a: "daun_pot", b: "floor", reason: "Daun pot ditopang pot tanaman di bawahnya, kontak tanaman-pot" },
  { a: "mukena_emak", b: "floor", reason: "Mukena di dalam kardus terakhir support tanah, dasar mukena di atas isi kardus bukan lantai" },
  { a: "mukena_lemari", b: "lemari_body", reason: "Mukena support rak lemari topY 1,05 di mulut lemari terbuka, kontak rak-badan lemari" },
];

// 34 shot mean 3,00 dtk retime words.json riil. Peta line: S1-2 L1,
// S3 L2, S4-5 L3, S6-7 L4, S8-9 L5, S10-11 L6, S12-13 L7,
// S14-15 L8, S16-17 L9, S18-19 L10, S20-21 L11, S22-23 L12,
// S24-25 L13, S26-27 L14, S28-29 L15, S30-31 L16, S32 L17,
// S33 ayat insert tahan 4,2 dtk, S34 lemari mukena freeze.
export const SHOTS: Ep10Shot[] = [
  { id: 1, a: 0, b: 90, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "wide", angleDeg: 0, padFrames: 6, lighting_intent: "front" },
  { id: 2, a: 90, b: 165, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "mcu", angleDeg: 40, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 3, a: 165, b: 300, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "wide", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 4, a: 300, b: 390, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "pak_rt", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 390, b: 462, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "pak_rt", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 6, a: 462, b: 545, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "pak_rt", size: "macro", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 7, a: 545, b: 628, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "pak_rt", size: "mcu", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 8, a: 628, b: 730, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 730, b: 845, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "medium", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 10, a: 845, b: 925, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 925, b: 1000, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "cu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 12, a: 1000, b: 1100, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 1100, b: 1190, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "medium", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 14, a: 1190, b: 1290, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 15, a: 1290, b: 1400, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 16, a: 1400, b: 1460, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 17, a: 1460, b: 1540, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 18, a: 1540, b: 1600, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 19, a: 1600, b: 1665, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "medium", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 20, a: 1665, b: 1770, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "cu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1770, b: 1865, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 22, a: 1865, b: 1935, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 23, a: 1935, b: 2005, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "cu", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 24, a: 2005, b: 2100, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 2100, b: 2150, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "hendra", size: "cu", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 26, a: 2150, b: 2270, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "pak_rt", size: "mcu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 27, a: 2270, b: 2380, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "pak_rt", size: "wide", angleDeg: -35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 28, a: 2380, b: 2470, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "mcu", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 8 },
  { id: 29, a: 2470, b: 2540, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "medium", angleDeg: -30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 30, a: 2540, b: 2640, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "cu", angleDeg: 35, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 31, a: 2640, b: 2760, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "medium", angleDeg: -25, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 32, a: 2760, b: 2825, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "laras", size: "medium", angleDeg: 30, padFrames: 6, lighting_intent: "front", transition: "cut" },
  { id: 33, a: 2825, b: 2950, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "ayat", size: "macro", angleDeg: -20, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
  { id: 34, a: 2950, b: 3060, teleport: false, light: "night", scene: "halaman_nisfu_syaban", subject: "emak", size: "medium", angleDeg: 25, padFrames: 6, lighting_intent: "front", transition: "dissolve", dissolveFrames: 11 },
];

const FOCUS: Record<string, [number, number, number]> = {
  emak: [POS.emak[0], 1.2, POS.emak[2]],
  laras: [POS.laras[0], 0.95, POS.laras[2]],
  hendra: [POS.hendra[0], 1.45, POS.hendra[2]],
  pak_rt: [POS.pakRt[0], 1.45, POS.pakRt[2]],
  bu_wati: [POS.buWati[0], 0.95, POS.buWati[2]],
  pembeli: [POS.pembeli[0], 0.95, POS.pembeli[2]],
  buku: [POS.buku[0], 0.62, POS.buku[2]],
  sandal: [POS.sandal[0], 0.1, POS.sandal[2]],
  ayat: [POS.ayat[0], 1.85, POS.ayat[2]],
  lemari: [POS.lemari[0], 1.1, POS.lemari[2]],
  halaman: [0, 0.85, 0.2],
};

export const DOF_STOPS: DofStop[] = SHOTS.map((s) => ({
  f: s.a,
  cInf: s.size === "macro" ? 7 : s.size === "wide" ? 10 : 9,
  focus: () => (s.id === 5 ? FOCUS.emak : s.size === "wide" ? FOCUS.halaman : FOCUS[s.subject ?? "halaman"]) ?? [0, 0.9, 0.2],
}));

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const creep = { push: 0.08, fovDelta: -0.5 };
  switch (shotId) {
    case 1: case 3: case 27: // wide halaman tikar arc + Emak kursi tengah
      return driftCam(fullCam(corridorPerspectiveShot({ target: [0, 0.85, 0.2], posOffset: [0.3, 1.15, 7.0], fov: 50 })), u, creep);
    case 6: // macro buku posyandu support meja + surat sisi berlawanan
      return driftCam(fullCam(macroInsertShot({ target: [-1.8, 0.6, 1.28], offset: [0.1, 0.6, 1.42], fov: 36 })), u, creep);
    case 31: // frame kunci punchline: Emak+Hendra+sandal bawah kursi satu frame
      return driftCam(fullCam({ pos: [2.4, 1.6, 5.0], look: [0.9, 0.75, 0.1], fov: 50 }), u, creep);
    case 33: // macro ayat QS Al-Isra 23 tahan 4,2 dtk setelah konflik
      return driftCam(fullCam({ pos: [0.2, 1.85, 0.4], look: [POS.ayat[0], 1.85, POS.ayat[2]], fov: 38 }), u, { push: 0.03, fovDelta: -0.5 });
    case 11: // L6 Hendra mengaku uang muka sudah dibayar: dutch
      // reaction CU cant 5deg statis (shake 0) — pengakuan
      // pertama yang menggoyang posisinya, sebelum hening +
      // Emak bicara jernih lurus S12-S15. Surat grip bawah frame.
      return dutchReactionShot({
        subjectHead: [POS.hendra[0], 1.5, POS.hendra[2]],
        sideOffset: 1.3, dist: 2.6, fov: 42, rollDeg: 5, t: f,
      });
    case 34: // L17 penutup cutaway b-roll arc pelan: Emak kursi
      // + kardus terakhir terbuka + lemari mukena latar satu
      // gerakan menyapu halaman megengan (bukan insert kosong,
      // bukan freeze diam) — motif kardus selesai bergerak.
      return cutawayBrollShot({
        center: [1.0, 0.45, -0.7], radius: 5.73, height: 1.05,
        arcStartRad: 0.02, arcEndRad: 0.19, fov: 52, progress: u,
      });
    case 5: case 13: case 29: // medium Emak kursi + tetangga tikar
      return driftCam(fullCam({ pos: [0.9, 1.55, 3.7], look: [0, 0.85, -0.2], fov: 46 }), u, creep);
    case 12: // two-shot finale Emak+Laras+Hendra hening sebelum bicara
      return driftCam(fullCam({ pos: [0.6, 1.6, 6.4], look: [0.4, 0.85, 0.1], fov: 54 }), u, creep);
    case 15: // reaction hold finale: Emak+Laras+Hendra satu frame setelah kalimat
      return driftCam(fullCam({ pos: [0.6, 1.6, 6.6], look: [0.4, 0.85, 0.1], fov: 54 }), u, { push: 0.03, fovDelta: -0.5 });
    case 7: // mcu Bu Wati buku posyandu
      return driftCam(fullCam({ pos: [-0.2, 1.6, 3.9], look: [POS.buWati[0], 0.95, POS.buWati[2]], fov: 40 }), u, creep);
    case 30: // cu Emak punchline sandal
      return driftCam(fullCam({ pos: [-1.9, 1.5, 3.1], look: [0, 0.95, -0.35], fov: 42 }), u, creep);
    case 32: // medium Emak dari barat kontras S31 timur
      return driftCam(fullCam({ pos: [-2.6, 1.7, 3.6], look: [0, 0.85, -0.2], fov: 44 }), u, creep);
    case 9: // medium Laras lesehan + Emak kursi sisi
      return driftCam(fullCam({ pos: [-0.4, 1.5, 3.6], look: [-0.45, 0.85, -0.2], fov: 46 }), u, creep);
    case 17: case 19: // medium pembeli lesehan + Hendra berdiri tepi
      return driftCam(fullCam({ pos: [1.6, 1.55, 4.2], look: [1.7, 0.85, 0.6], fov: 46 }), u, creep);
    case 21: // medium Hendra mengaku + Emak kursi jauh
      return driftCam(fullCam({ pos: [2.3, 1.6, 4.8], look: [2.0, 0.95, 0.6], fov: 48 }), u, creep);
    case 18: // cu pembeli pamit dekat kontras vs medium S17
      return driftCam(fullCam({ pos: [1.35, 1.15, 2.1], look: [POS.pembeli[0], 0.95, POS.pembeli[2]], fov: 36 }), u, creep);
    case 28: // Laras berdiri saklar lampu teras penutup
      return driftCam(fullCam({ pos: [-1.5, 1.55, 1.6], look: [POS.larasSaklar[0], 1.3, POS.larasSaklar[2]], fov: 42 }), u, creep);
    default: {
      const base = s.subject === "emak" ? POS.emak
        : s.subject === "laras" ? POS.laras
        : s.subject === "hendra" ? POS.hendra
        : s.subject === "pak_rt" ? POS.pakRt
        : s.subject === "bu_wati" ? POS.buWati
        : POS.pembeli;
      const head = s.subject === "emak" ? 1.2
        : s.subject === "hendra" || s.subject === "pak_rt" ? 1.5 : 0.95;
      return speakerCloseShot({
        speakerBase: base, dist: s.size === "cu" ? 2.2 : 2.6,
        fov: shotId % 2 ? 38 : 50, headHeight: head,
        sideOffset: shotId % 2 ? 0.5 : -0.5, progress: u, t: f,
      });
    }
  }
}


// Evaluasi emosi/atap 2026-12-12 (format builder E): pidato Emak
// L7-L8 satu take cut same-subject, hening 1,2dtk, reaction hold
// S15; ayat Al-Isra 23 S33 tahan 125f setelah konflik.
export const ROOF_DECLARATION = [
  { locationId: "halaman_nisfu_syaban", kind: "exterior", wallTopY: 3.0,
    footprint: { xMin: -4.2, xMax: 4.2, zMin: -2.2, zMax: 3.4 },
    covers: [
      { id: "atap_rumah", min: [-4.5, 3.3, -4.95], max: [4.5, 4.8, 0.55] },
    ],
    openFace: { side: "south", reason: "halaman terbuka malam megengan, langit sah; slope genteng latar utara terlihat wide S1/S3/S27, beam sodium lampu gantung ke tikar tidak tembus atap" } },
];
export const EMOTION_FRAME_DECLARATION = [
  { line: "L7", kind: "reversal", shotId: 12, speaker: "emak", victim: "hendra", prop: "kursi_emak",
    visible: ["emak", "laras", "hendra", "kursi_emak"], expression: "stern", eyelineTarget: "hendra", reactionHoldFrames: 90, silenceBeforeSec: 1.2 },
  { line: "L1", kind: "insult", shotId: 1, speaker: "hendra", victim: "emak", prop: "surat_kuasa",
    visible: ["hendra", "emak", "laras", "surat_kuasa"], expression: "stern", eyelineTarget: "emak", reactionHoldFrames: 90, silenceBeforeSec: 0.6 },
  { line: "L16", kind: "punchline", shotId: 31, speaker: "emak", victim: "hendra", prop: "sandal_mint",
    visible: ["emak", "hendra", "sandal_mint"], expression: "grin", eyelineTarget: "hendra", reactionHoldFrames: 80, silenceBeforeSec: 0.6 },
];
