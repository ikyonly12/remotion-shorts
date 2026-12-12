// relations.ts — Ep8 voting-di-balai-warga, season RUMAH EMAK
// DIJUAL KAKAKKU. Balai warga pagi muka terbuka + depan rumah
// Emak pagi, groundY tunggal 0. Kontrak naskah ep08.md:
// - Laras DUDUK kursi balai sit_chair seatTop 0,45=0,45*scale(1,0)
//   actorY=groundY kaki menapak lantai sendirian sisi kiri, tas
//   grip pangkuan; akhir BERDIRI groundY jalan pulang depan rumah.
// - Crowd keluarga arc terdaftar: Bibi/Bibi2/Nadia DUDUK kursi
//   balai seat 0,45 kaki lantai, jarak antar-aktor >=1,05 tidak
//   bertumpuk; lesehan tikar TIDAK dicampur shot balai (tikar
//   tergulung support lantai tepi barat, tidak diduduki).
// - Hendra BERDIRI groundY depan surat kuasa grip; Pak RT BERDIRI
//   groundY ujung arc. Emak tidak hadir balai (poin L4), kursi
//   teras kosong seat 0,45 akhir. Nadia visual arc tanpa voice.
// - Buku posyandu GRIP Bu Wati datang ambang -> SUPPORT meja
//   balai topY 0,72 bottom persis; rantang SUPPORT meja 0,72 ->
//   GRIP Bibi dua tangan komedi -> Laras terima sopan. Footprint
//   buku/rantang di meja tidak bertumpuk (celah 0,12).
// - Kardus kedelapan 8 stack tepi timur luar acting disc +
//   corridor wajah, terlihat tepi wide; rumah Emak latar akhir.
// - Tiang balai x+-3,4 z1,8 luar corridor wajah; dinding
//   belakang slab-cells lubang jendela riil, muka terbuka.
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang=FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  laras: [-1.9, 0, 0.25] as V3,
  hendra: [0.25, 0, 0.95] as V3,
  pak_rt: [2.35, 0, -0.15] as V3,
  bibi: [-0.75, 0, -0.85] as V3,
  bibi2: [0.3, 0, -1.0] as V3,
  nadia: [1.35, 0, -0.85] as V3,
  bu_wati: [-2.65, 0, 1.35] as V3,
  meja: [2.0, 0, 1.15] as V3,
  buku: [1.78, 0.72, 1.15] as V3,
  rantang: [2.24, 0.72, 1.15] as V3,
  kardus: [2.55, 0, 2.3] as V3,
  laras_rumah: [-0.6, 0, 0.9] as V3,
  kursi_teras: [1.6, 0, 0.4] as V3,
  kardus_rumah: [2.55, 0, 2.2] as V3,
};

const kursi = (id: string, x: number, z: number): RelasiScene["colliders"][number] => ({
  id, kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36,
  min: [x - 0.36, 0, z - 0.39], max: [x + 0.36, 0.95, z + 0.36],
});
const kardusStack = (cx: number): RelasiScene["colliders"] => {
  const out: RelasiScene["colliders"] = [];
  const cols = [1.7, 2.3, 2.9];
  let n = 0;
  for (let level = 0; level < 3; level++) {
    for (const z of cols) {
      if (n >= 8) break;
      n++;
      out.push({
        id: `kardus_${n}`, kind: "kardus", topY: 0.45 * (level + 1),
        min: [cx - 0.275, 0.45 * level, z - 0.275],
        max: [cx + 0.275, 0.45 * (level + 1), z + 0.275],
      });
    }
  }
  return out;
};

const BALAI_COLLIDERS: RelasiScene["colliders"] = [
  { id: "lantai_balai", kind: "lantai", min: [-3.6, -0.12, -1.6], max: [3.6, 0, 1.8], topY: 0 },
  // Plafon interior balai (kind plafon belum di union core, pakai
  // prop; builder E tambah kind) — AABB = mesh plafon_balai.
  { id: "plafon_balai", kind: "prop", min: [-3.6, 3.04, -1.7], max: [3.6, 3.16, 1.7] },
  { id: "halaman_balai", kind: "lantai", min: [-5, -0.12, 1.8], max: [5, 0, 6], topY: 0 },
  // Dinding belakang slab-cells lubang jendela RIIL x[-1,3,0,1] +
  // x[1,2,2,4] sill0,95 h1,15; muka depan TERBUKA.
  { id: "dinding_balai_kiri", kind: "dinding", min: [-3.6, 0, -1.675], max: [-1.3, 3, -1.525] },
  { id: "dinding_balai_bawah_jendela1", kind: "dinding", min: [-1.3, 0, -1.675], max: [0.1, 0.95, -1.525] },
  { id: "dinding_balai_atas_jendela1", kind: "dinding", min: [-1.3, 2.1, -1.675], max: [0.1, 3, -1.525] },
  { id: "dinding_balai_tengah", kind: "dinding", min: [0.1, 0, -1.675], max: [1.2, 3, -1.525] },
  { id: "dinding_balai_bawah_jendela2", kind: "dinding", min: [1.2, 0, -1.675], max: [2.4, 0.95, -1.525] },
  { id: "dinding_balai_atas_jendela2", kind: "dinding", min: [1.2, 2.1, -1.675], max: [2.4, 3, -1.525] },
  { id: "dinding_balai_kanan", kind: "dinding", min: [2.4, 0, -1.675], max: [3.6, 3, -1.525] },
  kursi("kursi_laras", POS.laras[0], POS.laras[2]),
  kursi("kursi_bibi", POS.bibi[0], POS.bibi[2]),
  kursi("kursi_bibi2", POS.bibi2[0], POS.bibi2[2]),
  kursi("kursi_nadia", POS.nadia[0], POS.nadia[2]),
  // Meja balai createMejaBaku(2,0,1,15,w1,0,d0,55,topY0,72)
  { id: "meja_balai_voting", kind: "meja", topY: 0.72, min: [1.5, 0, 0.875], max: [2.5, 0.72, 1.425] },
  { id: "buku_posyandu", kind: "prop", topY: 0.76, min: [1.62, 0.72, 1.04], max: [1.94, 0.76, 1.26] },
  { id: "rantang", kind: "prop", topY: 0.9, min: [2.06, 0.72, 0.97], max: [2.42, 0.9, 1.33] },
  // Tikar tergulung tepi barat support lantai, TIDAK diduduki
  // (lesehan tidak dicampur kursi balai dalam shot mana pun).
  { id: "tikar_gulung", kind: "prop", topY: 0.18, min: [-3.35, 0, -1.3], max: [-3.05, 0.18, -0.2] },
  ...kardusStack(POS.kardus[0]),
  { id: "tiang_kiri", kind: "tiang", min: [-3.47, 0, 1.73], max: [-3.33, 2.8, 1.87] },
  { id: "tiang_kanan", kind: "tiang", min: [3.33, 0, 1.73], max: [3.47, 2.8, 1.87] },
];
const BALAI_OPENINGS: RelasiScene["openings"] = [
  { id: "jendela_balai_1", kind: "jendela", min: [-1.3, 0.95, -1.675], max: [0.1, 2.1, -1.525] },
  { id: "jendela_balai_2", kind: "jendela", min: [1.2, 0.95, -1.675], max: [2.4, 2.1, -1.525] },
];
const RANTANG_MEJA: RelasiScene["supportedProps"] = [
  { id: "rantang", kind: "rantang", x: POS.rantang[0], z: POS.rantang[2], bottomY: 0.72, supportId: "meja_balai_voting", halfW: 0.18, halfD: 0.18 },
];
const BUKU_MEJA: RelasiScene["supportedProps"] = [
  { id: "buku_posyandu", kind: "buku", x: POS.buku[0], z: POS.buku[2], bottomY: 0.72, supportId: "meja_balai_voting", halfW: 0.16, halfD: 0.11 },
];
const CAM = { x: 0.1, z: 6.2 };

const votingActors = (shot: string): RelasiScene["actors"] => [
  { id: "laras", shot, mode: "sit_chair", x: POS.laras[0], z: POS.laras[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_laras", held: { kind: "tas", grip: "custom2d" }, camera: CAM },
  { id: "hendra", shot, mode: "stand", x: POS.hendra[0], z: POS.hendra[2], actorY: 0, groundY: 0, scale: 1, held: { kind: "surat_kuasa", grip: "custom2d" }, camera: CAM },
  { id: "pak_rt", shot, mode: "stand", x: POS.pak_rt[0], z: POS.pak_rt[2], actorY: 0, groundY: 0, scale: 1, camera: CAM },
  { id: "bibi", shot, mode: "sit_chair", x: POS.bibi[0], z: POS.bibi[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_bibi", camera: CAM },
  { id: "bibi2", shot, mode: "sit_chair", x: POS.bibi2[0], z: POS.bibi2[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_bibi2", camera: CAM },
  { id: "nadia", shot, mode: "sit_chair", x: POS.nadia[0], z: POS.nadia[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_nadia", camera: CAM },
];

const RUMAH_COLLIDERS: RelasiScene["colliders"] = [
  { id: "halaman_rumah", kind: "lantai", min: [-5, -0.12, -1.6], max: [5, 0, 6], topY: 0 },
  // Dinding depan rumah slab-cells lubang pintu x[-1,35,-0,45] +
  // jendela x[0,7,2,0] sill0,9 h1,2 riil.
  { id: "dinding_rumah_kiri", kind: "dinding", min: [-3.4, 0, -1.675], max: [-1.35, 3, -1.525] },
  { id: "dinding_rumah_atas_pintu", kind: "dinding", min: [-1.35, 2.1, -1.675], max: [-0.45, 3, -1.525] },
  { id: "dinding_rumah_tengah", kind: "dinding", min: [-0.45, 0, -1.675], max: [0.7, 3, -1.525] },
  { id: "dinding_rumah_bawah_jendela", kind: "dinding", min: [0.7, 0, -1.675], max: [2.0, 0.9, -1.525] },
  { id: "dinding_rumah_atas_jendela", kind: "dinding", min: [0.7, 2.1, -1.675], max: [2.0, 3, -1.525] },
  { id: "dinding_rumah_kanan", kind: "dinding", min: [2.0, 0, -1.675], max: [3.4, 3, -1.525] },
  kursi("kursi_teras_emak", POS.kursi_teras[0], POS.kursi_teras[2]),
  ...kardusStack(POS.kardus_rumah[0]).map((c) => ({ ...c, id: `${c.id}_rumah` })),
  { id: "tiang_teras_kiri", kind: "tiang", min: [-3.17, 0, 1.53], max: [-3.03, 2.6, 1.67] },
  { id: "tiang_teras_kanan", kind: "tiang", min: [3.03, 0, 1.53], max: [3.17, 2.6, 1.67] },
];

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "voting-di-balai-warga", groundY: 0,
    actingDisc: { x: 0.2, z: 0.1, r: 1.0 },
    discExemptIds: ["meja_balai_voting", "kursi_laras", "kursi_bibi", "kursi_bibi2", "kursi_nadia", "rantang", "buku_posyandu"],
    colliders: BALAI_COLLIDERS, openings: BALAI_OPENINGS,
    supportedProps: RANTANG_MEJA,
    // Voting L1-L8: Laras sit_chair sendirian, crowd arc sit_chair
    // jarak >=1,05, Hendra/Pak RT berdiri groundY, rantang support
    // meja 0,72, tikar tergulung tidak diduduki, kardus8 tepi.
    actors: votingActors("voting_L1-L8"),
  },
  {
    slug: "voting-di-balai-warga", groundY: 0,
    actingDisc: { x: 0.2, z: 0.1, r: 1.0 },
    discExemptIds: ["meja_balai_voting", "kursi_laras", "kursi_bibi", "kursi_bibi2", "kursi_nadia", "rantang", "buku_posyandu"],
    colliders: BALAI_COLLIDERS, openings: BALAI_OPENINGS,
    supportedProps: [],
    // Bu Wati datang L9-L11: buku GRIP dua tangan ambang balai,
    // Bibi berdiri GRIP rantang (lepas dari meja), Laras tetap
    // sit_chair, Hendra umumkan pengosongan berdiri groundY.
    actors: [
      ...votingActors("buwati_datang_L9-L11").map((a) =>
        a.id === "bibi"
          ? { ...a, mode: "stand" as const, z: 0.05, supportId: undefined, held: { kind: "rantang", grip: "custom2d" as const } }
          : a),
      { id: "bu_wati", shot: "buwati_datang_L9-L11", mode: "stand", x: POS.bu_wati[0], z: POS.bu_wati[2], actorY: 0, groundY: 0, scale: 0.95, held: { kind: "buku_posyandu", grip: "custom2d" }, camera: CAM },
    ],
  },
  {
    slug: "voting-di-balai-warga", groundY: 0,
    actingDisc: { x: 0.2, z: 0.1, r: 1.0 },
    discExemptIds: ["meja_balai_voting", "kursi_laras", "kursi_bibi", "kursi_bibi2", "kursi_nadia", "rantang", "buku_posyandu"],
    colliders: BALAI_COLLIDERS, openings: BALAI_OPENINGS,
    supportedProps: BUKU_MEJA,
    // Rantang komedi L12-L14: buku SUPPORT meja 0,72 tidak dilihat,
    // rantang GRIP Bibi bingung, Laras terima sopan sit_chair.
    actors: [
      ...votingActors("rantang_L12-L14").map((a) =>
        a.id === "bibi"
          ? { ...a, mode: "stand" as const, z: 0.05, supportId: undefined, held: { kind: "rantang", grip: "custom2d" as const } }
          : a),
      { id: "bu_wati", shot: "rantang_L12-L14", mode: "stand", x: POS.bu_wati[0], z: POS.bu_wati[2], actorY: 0, groundY: 0, scale: 0.95, camera: CAM },
    ],
  },
  {
    slug: "voting-di-balai-warga", groundY: 0,
    actingDisc: { x: -0.6, z: 0.9, r: 1.0 },
    discExemptIds: ["kursi_teras_emak"],
    colliders: RUMAH_COLLIDERS,
    openings: [
      { id: "pintu_rumah", kind: "pintu", min: [-1.35, 0, -1.675], max: [-0.45, 2.1, -1.525] },
      { id: "jendela_rumah", kind: "jendela", min: [0.7, 0.9, -1.675], max: [2.0, 2.1, -1.525] },
    ],
    supportedProps: [],
    // Pulang L15-L17 dissolve depan rumah: Laras BERDIRI groundY,
    // kardus kedelapan stack tepi halaman terlihat, kursi teras
    // Emak kosong seat 0,45, Emak tidak di frame, tiang luar
    // corridor wajah.
    actors: [
      { id: "laras", shot: "pulang_rumah_L15-L17", mode: "stand", x: POS.laras_rumah[0], z: POS.laras_rumah[2], actorY: 0, groundY: 0, scale: 1, held: { kind: "rantang", grip: "custom2d" }, camera: { x: 0, z: 6.4 } },
    ],
  },
];
