// relations.ts — Ep7 orang-asing-di-dapur-emak, season RUMAH EMAK
// DIJUAL KAKAKKU. Pekarangan belakang/sumur + dapur muka terbuka
// SIANG, groundY tunggal 0 (tanah/lantai satu level, nol undakan).
// Kontrak naskah ep07.md + fondasi core relasiKarakterObjek:
// - Pembeli BERDIRI groundY ukur dapur/kamar: meteran GRIP custom2d
//   dua tangan y~1,00, ujung pita SUPPORT lantai (tipToSole di kartu
//   + supportedProp ujung_meteran bottomY 0 di lantai dapur),
//   jarak Laras 1,07 (>=0,85 dialog), tidak merebut/tembus badan.
// - Emak DUDUK kursi kamar sit_chair seatTop 0,45=0,45*scale(1,0)
//   actorY=groundY=0 kaki lantai sandal Mint, terlihat+suara balik
//   PINTU LUBANG RIIL slab-cells x[-2,65,-1,75] h2,1 di dinding
//   z=-1,6; tongkat GRIP kanan y0,80 tipToSole support lantai;
//   kasur kamar topY 0,35 di samping kursi, tidak ditumpuki aktor.
// - Laras masuk lewat koridor muka terbuka/pintu dapur: posisi
//   koridor bebas collider, tidak menembus kusen/tiang (tiang
//   x+-3,3 tepi), tas obat GRIP kiri y0,85; akhir HP voice note
//   Hendra GRIP (Hendra tidak di set, suara HP saja).
// - Sumur pekarangan: bibir batu topY 0,70, ember SUPPORT tanah
//   groundY di samping bibir, tali SUPPORT tiang sumur (ujung tali
//   terikat tiang, ember tidak melayang di atas lubang sumur).
// - Meja dapur topY 0,72 SUPPORT gelas teh + teko, di sisi frame
//   tidak di antara wajah aktor dan kamera.
// - Kardus KETUJUH: 7 kardus stack tepi timur x2,85 luar acting
//   disc + corridor kamera-wajah, kardus atas belum ditutup lakban.
// - Bu Wati gang depan pintu tetangga lubang riil, buku posyandu
//   GRIP y0,90, jarak Laras 0,95, pembeli belakang 1,40 dari Laras.
// - Jarak aktor semua pasangan >=0,95 scene gang, >=1,07 dapur.
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  laras: [-0.75, 0, 0.45] as V3,
  pembeli: [0.2, 0, -0.05] as V3,
  emak: [-2.2, 0, -2.35] as V3,
  laras_gang: [-0.55, 0, 1.35] as V3,
  bu_wati: [0.4, 0, 1.35] as V3,
  pembeli_gang: [-1.95, 0, 1.35] as V3,
  hendra_voice: [2.6, 0, -0.7] as V3,
  meja: [0.95, 0, 0.6] as V3,
  gelas: [0.7, 0.72, 0.55] as V3,
  sumur: [-2.7, 0, 2.3] as V3,
  ember: [-2.05, 0, 2.75] as V3,
  kardus: [2.45, 0, 2.0] as V3,
  pintu_kamar: [-2.2, 0, -1.6] as V3,
  kasur: [-2.4, 0, -3.35] as V3,
};

const COLLIDERS: RelasiScene["colliders"] = [
  { id: "lantai_dapur", kind: "lantai", min: [-3.6, -0.12, -1.6], max: [3.6, 0, 1.6], topY: 0 },
  { id: "lantai_kamar", kind: "lantai", min: [-3.6, -0.12, -3.9], max: [-1.2, 0, -1.6], topY: 0 },
  { id: "tanah_pekarangan", kind: "lantai", min: [-4.8, -0.12, 1.6], max: [4.8, 0, 6.2], topY: 0 },
  // Dinding belakang slab-cells lubang RIIL (z -1,675..-1,525):
  // pintu kamar x[-2,65,-1,75] h2,1 (Emak suara+terlihat balik
  // pintu), jendela dapur x[1,0,2,2] sill0,95 h1,15
  { id: "dinding_belakang_kiri", kind: "dinding", min: [-3.6, 0, -1.675], max: [-2.65, 3, -1.525] },
  { id: "dinding_belakang_atas_pintu", kind: "dinding", min: [-2.65, 2.1, -1.675], max: [-1.75, 3, -1.525] },
  { id: "dinding_belakang_tengah", kind: "dinding", min: [-1.75, 0, -1.675], max: [1.0, 3, -1.525] },
  { id: "dinding_belakang_bawah_jendela", kind: "dinding", min: [1.0, 0, -1.675], max: [2.2, 0.95, -1.525] },
  { id: "dinding_belakang_atas_jendela", kind: "dinding", min: [1.0, 2.1, -1.675], max: [2.2, 3, -1.525] },
  { id: "dinding_belakang_kanan", kind: "dinding", min: [2.2, 0, -1.675], max: [3.6, 3, -1.525] },
  { id: "dinding_samping_kiri", kind: "dinding", min: [-3.675, 0, -1.525], max: [-3.525, 3, 1.6] },
  { id: "dinding_kamar_kiri", kind: "dinding", min: [-3.675, 0, -3.825], max: [-3.525, 3, -1.675] },
  { id: "dinding_samping_kanan", kind: "dinding", min: [3.525, 0, -1.525], max: [3.675, 3, 1.6] },
  { id: "dinding_kamar_belakang", kind: "dinding", min: [-3.525, 0, -3.975], max: [-1.275, 3, -3.825] },
  { id: "dinding_kamar_kanan", kind: "dinding", min: [-1.275, 0, -3.825], max: [-1.125, 3, -1.675] },
  // Meja dapur createMejaBaku(0.95,0.6,w1.3,d0.6,topY0.72)
  { id: "meja_dapur", kind: "meja", topY: 0.72, min: [0.3, 0, 0.3], max: [1.6, 0.72, 0.9] },
  // Kursi kamar Emak createKursiTeras(-2.2,-2.35): seat 0,45
  { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-2.56, 0, -2.74], max: [-1.84, 0.95, -1.99] },
  // Kasur kamar Emak topY 0,35 bantal 0,47 sumbu x, samping kursi
  { id: "kasur_emak", kind: "kasur", topY: 0.35, pillowTopY: 0.47, axisDeg: 0, min: [-3.4, 0, -3.82], max: [-1.4, 0.35, -2.88] },
  // Sumur pekarangan bibir batu + tiang tali + ember support tanah
  { id: "sumur", kind: "prop", topY: 0.7, min: [-3.15, 0, 1.85], max: [-2.25, 0.7, 2.75] },
  { id: "tiang_sumur", kind: "tiang", min: [-3.37, 0, 2.23], max: [-3.23, 1.9, 2.37] },
  { id: "ember_sumur", kind: "ember", topY: 0.34, min: [-2.22, 0, 2.58], max: [-1.88, 0.34, 2.92] },
  // Kardus ketujuh: 7 stack tepi timur (3+2+2) luar disc/corridor
  { id: "kardus_1", kind: "kardus", topY: 0.45, min: [2.175, 0, 1.075], max: [2.725, 0.45, 1.625] },
  { id: "kardus_2", kind: "kardus", topY: 0.45, min: [2.175, 0, 1.725], max: [2.725, 0.45, 2.275] },
  { id: "kardus_3", kind: "kardus", topY: 0.45, min: [2.175, 0, 2.375], max: [2.725, 0.45, 2.925] },
  { id: "kardus_4", kind: "kardus", topY: 0.9, min: [2.175, 0.45, 1.725], max: [2.725, 0.9, 2.275] },
  { id: "kardus_5", kind: "kardus", topY: 0.9, min: [2.175, 0.45, 2.375], max: [2.725, 0.9, 2.925] },
  { id: "kardus_6", kind: "kardus", topY: 1.35, min: [2.175, 0.9, 1.725], max: [2.725, 1.35, 2.275] },
  { id: "kardus_7", kind: "kardus", topY: 1.35, min: [2.175, 0.9, 2.375], max: [2.725, 1.35, 2.925] },
  { id: "tiang_kiri", kind: "tiang", min: [-3.37, 0, 1.53], max: [-3.23, 2.6, 1.67] },
  { id: "tiang_kanan", kind: "tiang", min: [3.23, 0, 1.53], max: [3.37, 2.6, 1.67] },
  // Plafon interior dapur+kamar (kind plafon belum di union core,
  // pakai prop; builder E tambah kind) — AABB = mesh plafon_dapur.
  { id: "plafon_dapur", kind: "prop", min: [-3.6, 3.04, -4.1], max: [3.6, 3.16, 1.5] },
];

const OPENINGS: RelasiScene["openings"] = [
  { id: "pintu_kamar", kind: "pintu", min: [-2.65, 0, -1.675], max: [-1.75, 2.1, -1.525] },
  { id: "jendela_dapur", kind: "jendela", min: [1.0, 0.95, -1.675], max: [2.2, 2.1, -1.525] },
];

// Support terdaftar: gelas+teko di meja topY 0,72 footprint dalam
// meja; ujung meteran bottomY 0 lantai dapur; ember bottomY 0
// tanah pekarangan; tali ember terikat tiang (bottomY = tanah di
// kaki tiang, ujung atas di tiang sumur).
const SUPPORTED: RelasiScene["supportedProps"] = [
  { id: "gelas_teh", kind: "gelas", x: 0.7, z: 0.55, bottomY: 0.72, supportId: "meja_dapur", halfW: 0.04, halfD: 0.04 },
  { id: "teko_dapur", kind: "teko", x: 1.25, z: 0.65, bottomY: 0.72, supportId: "meja_dapur", halfW: 0.09, halfD: 0.07 },
  { id: "ujung_meteran", kind: "meteran", x: 0.45, z: 0.25, bottomY: 0, supportId: "lantai_dapur", halfW: 0.03, halfD: 0.02 },
  { id: "ember_sumur", kind: "ember", x: -2.05, z: 2.75, bottomY: 0, supportId: "tanah_pekarangan", halfW: 0.17, halfD: 0.17 },
];

const CAM = { x: -0.2, z: 5.8 };

const dapurActors = (shot: string): RelasiScene["actors"] => [
  { id: "laras", shot, mode: "stand", x: POS.laras[0], z: POS.laras[2], actorY: 0, groundY: 0, scale: 0.92, held: { kind: "tas_obat", grip: "custom2d" }, camera: CAM },
  { id: "pembeli", shot, mode: "stand", x: POS.pembeli[0], z: POS.pembeli[2], actorY: 0, groundY: 0, scale: 1, mejaId: "meja_dapur", mejaEdgeDistM: 0.5, held: { kind: "meteran", grip: "custom2d", tipToSole: true }, camera: CAM },
  { id: "emak", shot, mode: "sit_chair", x: POS.emak[0], z: POS.emak[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "tongkat", grip: "custom2d", tipToSole: true }, camera: CAM },
  { id: "bu_wati", shot, mode: "stand", x: POS.bu_wati[0], z: POS.bu_wati[2], actorY: 0, groundY: 0, scale: 0.95, held: { kind: "buku_posyandu", grip: "custom2d" }, camera: CAM },
];

const gangActors = (shot: string): RelasiScene["actors"] => [
  { id: "laras", shot, mode: "stand", x: POS.laras_gang[0], z: POS.laras_gang[2], actorY: 0, groundY: 0, scale: 0.92, camera: CAM },
  { id: "bu_wati", shot, mode: "stand", x: POS.bu_wati[0], z: POS.bu_wati[2], actorY: 0, groundY: 0, scale: 0.95, held: { kind: "buku_posyandu", grip: "custom2d" }, camera: CAM },
  { id: "pembeli", shot, mode: "stand", x: POS.pembeli_gang[0], z: POS.pembeli_gang[2], actorY: 0, groundY: 0, scale: 1, held: { kind: "meteran", grip: "custom2d", tipToSole: true }, camera: CAM },
  { id: "emak", shot, mode: "sit_chair", x: POS.emak[0], z: POS.emak[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "tongkat", grip: "custom2d", tipToSole: true }, camera: CAM },
  // Hendra TIDAK di set: voice note HP Laras L17. Posisi deklarasi
  // = titik suara di koridor gang tepi timur groundY, tidak
  // di-stage sebagai aktor (nol teleport, nol badan tembus).
  { id: "hendra", shot, mode: "stand", x: POS.hendra_voice[0], z: POS.hendra_voice[2], actorY: 0, groundY: 0, scale: 1, camera: CAM },
];

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "orang-asing-di-dapur-emak", groundY: 0,
    actingDisc: { x: -0.25, z: 0.2, r: 1.0 },
    discExemptIds: ["meja_dapur", "kursi_emak"],
    colliders: COLLIDERS, openings: OPENINGS,
    supportedProps: SUPPORTED,
    // Hook dapur L1-L6: Laras masuk koridor tas obat grip, pembeli
    // meteran ujung support lantai, Emak sit_chair balik pintu
    // lubang riil, gelas teh support meja sisi frame.
    actors: dapurActors("hook_dapur_L1-L6"),
  },
  {
    slug: "orang-asing-di-dapur-emak", groundY: 0,
    actingDisc: { x: -0.25, z: 0.2, r: 1.0 },
    discExemptIds: ["meja_dapur", "kursi_emak"],
    colliders: COLLIDERS, openings: OPENINGS,
    supportedProps: SUPPORTED,
    // Reversal L8-L10: Laras minta maaf jarak 1,07 tidak merebut
    // meteran, pembeli ragu meteran turun ujung tetap support.
    actors: dapurActors("reversal_L8-L10"),
  },
  {
    slug: "orang-asing-di-dapur-emak", groundY: 0,
    actingDisc: { x: -0.55, z: 1.35, r: 1.0 },
    discExemptIds: ["meja_dapur", "kursi_emak"],
    colliders: COLLIDERS, openings: OPENINGS,
    supportedProps: SUPPORTED,
    // Gang/pekarangan L7+L11-L17 (dissolve antar-zona): Laras depan
    // pintu tetangga, Bu Wati 0,95 buku grip, pembeli belakang
    // 1,40 meteran turun, sumur+ember+tali support, kardus ketujuh
    // tepi timur, Hendra voice note HP saja.
    actors: gangActors("gang_L7_L11-L17"),
  },
];
