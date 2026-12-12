// World bersama season "RUMAH EMAK DIJUAL KAKAKKU" (arsitek world
// 2026-12-12). SATU rumah, geometri di-reuse antar-episode karena cerita
// mengharuskan; dressing/blocking/shot WAJIB beda tiap episode (kardus
// bertambah 1/episode di tepi set). Semua builder di sini mengembalikan
// ColliderBox riil untuk registry + deklarasi RELASI_KARAKTER_OBJEK —
// builder episode TIDAK boleh menaruh kursi/meja/kasur/kardus/tiang dari
// literal bebas tanpa collider (akar 210 temuan Season C).
//
// DENAH (meter, groundY TUNGGAL = 0 di semua set; sumbu: +z ke halaman/
// kamera selatan, -z ke dalam rumah):
//   halaman z 3,2..8 | teras z 1,4..3,2 (lantai teras topY=0,12 di atas
//   halaman? TIDAK — groundY tunggal: teras rata 0, beda material saja,
//   nol undakan yang membuat aktor tenggelam) | dinding depan z=1,4
//   (pintu x=-0,9 w0,90, jendela x=1,3 w1,20 sill0,90) | ruang tengah/
//   jahit z -1,6..1,4 | dapur x -4,2..-1,8, z -4,4..-1,6 | kamar Emak
//   x 0,2..3,4, z -4,4..-1,6 (kasur sumbu x, kepala di x=0,7) |
//   pekarangan belakang z -7..-4,4 (sumur x=-2,6,z=-5,6).
//   Tiang teras HANYA di x=+-3,1, z=3,0 (tepi luar frame, margin wajah
//   >0,35 dari semua posisi akting teras x -1,8..1,8).
//   Zona kardus: tepi timur teras x 2,35..2,95, z 1,7..2,9 (di luar disc
//   akting teras pusat (0,2,2) r1,0 dan di luar corridor pintu).
import * as THREE from "three";
import type { ColliderBox } from "./relasiKarakterObjek";

export const RUMAH_EMAK = {
  groundY: 0,
  denah: {
    dindingDepanZ: 1.4,
    pintuDepan: { x: -0.9, w: 0.9, h: 2.1 },
    jendelaDepan: { x: 1.3, w: 1.2, sillY: 0.9, h: 1.2 },
    tiangTeras: [{ x: -3.1, z: 3.0 }, { x: 3.1, z: 3.0 }],
    zonaKardus: { xMin: 2.35, xMax: 2.95, zMin: 1.7, zMax: 2.9 },
    actingDiscTeras: { x: 0, z: 2.2, r: 1.0 },
    kasurKamar: { x: 1.8, z: -3.4, axisDeg: 0 },
    sumur: { x: -2.6, z: -5.6 },
  },
  /** Dimensi baku furnitur season ini (kontrak relasiKarakterObjek). */
  furnitur: {
    kursiTeras: { seatTopY: 0.45, seatW: 0.72, seatD: 0.5, backTopY: 0.95, backDistM: 0.34, armrestLateralM: 0.36 },
    bangku: { seatTopY: 0.45, seatD: 0.35 },
    bale: { seatTopY: 0.1 },
    mejaTeras: { topY: 0.68 },
    mejaJahit: { topY: 0.75 },
    mejaPosyandu: { topY: 0.72 },
    tikar: { thicknessM: 0.02, w: 2.4, d: 1.8 },
    kasur: { topY: 0.35, w: 2.0, d: 0.95, pillowTopY: 0.47 },
    kardus: { w: 0.55, h: 0.45, d: 0.55 },
    ember: { r: 0.16, h: 0.28 },
    mesinJahit: { w: 0.42, h: 0.3, d: 0.2 },
  },
  sandal: "mint-rubber-flip-flops biru (targetHeight 0.033, pasangan di kaki aktor, bottom=groundY; BUKAN silver slide)",
} as const;

export const RUMAH_EMAK_SLUGS = [
  "kardus-pertama-di-teras", "meteran-di-kamar-emak", "amplop-di-meja-teras",
  "telepon-bibi-malam-itu", "cap-jempol-yang-ditolak", "listrik-ruang-jahit-mati",
  "orang-asing-di-dapur-emak", "voting-di-balai-warga",
  "mesin-jahitku-bukan-warisan", "jangan-jual-rumah-ibumu",
] as const;

/** Set per episode: geometri reuse, dressing/blocking beda. */
export const RUMAH_EMAK_SETS: Record<string, { set: string; waktu: string; heroProp: string; kardus: number }> = {
  "kardus-pertama-di-teras": { set: "teras", waktu: "sore", heroProp: "kardus+lakban", kardus: 1 },
  "meteran-di-kamar-emak": { set: "dapur+kamar Emak", waktu: "pagi", heroProp: "meteran jahit", kardus: 2 },
  "amplop-di-meja-teras": { set: "halaman/meja teras", waktu: "siang", heroProp: "amplop di meja teras (support topY 0.68)", kardus: 3 },
  "telepon-bibi-malam-itu": { set: "kamar Emak (kasur+bantal)", waktu: "malam", heroProp: "mukena terlipat", kardus: 4 },
  "cap-jempol-yang-ditolak": { set: "posyandu/rumah Bu Wati", waktu: "pagi", heroProp: "buku posyandu di meja 0.72", kardus: 5 },
  "listrik-ruang-jahit-mati": { set: "ruang jahit", waktu: "malam hujan", heroProp: "mesin jahit di meja 0.75 + ember bocor", kardus: 6 },
  "orang-asing-di-dapur-emak": { set: "pekarangan belakang/dapur", waktu: "siang", heroProp: "ember/sumur", kardus: 7 },
  "voting-di-balai-warga": { set: "balai warga (bangku 0.45)", waktu: "pagi", heroProp: "buku posyandu", kardus: 8 },
  "mesin-jahitku-bukan-warisan": { set: "gang depan rumah", waktu: "sore", heroProp: "mesin jahit + tongkat Emak", kardus: 9 },
  "jangan-jual-rumah-ibumu": { set: "halaman malam (tikar megengan)", waktu: "malam Nisfu Sya'ban", heroProp: "tikar + mukena + tongkat", kardus: 9 },
};

/**
 * lighting_intent per episode (opsi2 §Pencegahan). Builder WAJIB menyalin
 * intent ini ke breakdown.ts/story.ts SHOTS (`lighting_intent: "front"`)
 * supaya qa_light_direction benar-benar memeriksa shot (checked>0);
 * gate itu BLOCKING untuk 10 slug ini sejak 2026-12-12.
 */
export const RUMAH_EMAK_LIGHTING: Record<string, { intent: "front"; deklarasi: string }> = {
  "kardus-pertama-di-teras": { intent: "front", deklarasi: "sore: cahaya atas-depan teras, god-ray cone terbuka dari celah atap teras ke lantai, opacity 0.06-0.14, debu hanya di beam" },
  "meteran-di-kamar-emak": { intent: "front", deklarasi: "pagi: beam jendela dapur riil ke meja, aperture terdaftar" },
  "amplop-di-meja-teras": { intent: "front", deklarasi: "siang eksterior: sunRays exterior opt-in saja, nol shaft kotak" },
  "telepon-bibi-malam-itu": { intent: "front", deklarasi: "malam: lampu kamar dari atas, nol cahaya dari bawah lantai" },
  "cap-jempol-yang-ditolak": { intent: "front", deklarasi: "pagi: posyandu muka terbuka, cahaya jendela samping-depan" },
  "listrik-ruang-jahit-mati": { intent: "front", deklarasi: "malam hujan: sodium-vapor lampu teras + lampu HP titik kecil terdaftar, beam tidak menembus atap" },
  "orang-asing-di-dapur-emak": { intent: "front", deklarasi: "siang pekarangan: bayangan pohon, cahaya dari atas" },
  "voting-di-balai-warga": { intent: "front", deklarasi: "pagi: balai muka terbuka, cahaya rata depan-atas" },
  "mesin-jahitku-bukan-warisan": { intent: "front", deklarasi: "sore gang: cahaya miring dari atas atap, cone tidak menembus genteng" },
  "jangan-jual-rumah-ibumu": { intent: "front", deklarasi: "malam: lampu teras + lampu gantung halaman dari atas, sodium-vapor, wajah Emak tidak backlit gelap" },
};

/** Hero prop bertekstur: wajib masuk asset manifest (hash+lisensi+tile_m). */
export const RUMAH_EMAK_HERO_PROPS = [
  { id: "kardus_lakban", dims: "0.55x0.45x0.55", relasi: "bottom=groundY/atas kardus, zona tepi timur teras, di luar acting disc" },
  { id: "meteran_jahit", dims: "pita 1.5m", relasi: "HeldProp custom2d welded wrist; melingkar pinggang = custom draw, bukan torus 3D" },
  { id: "amplop", dims: "0.23x0.01x0.11", relasi: "supportedProp bottomY=mejaTeras topY 0.68, footprint di dalam meja" },
  { id: "mukena_terlipat", dims: "0.30x0.08x0.22", relasi: "HeldProp custom2d two_hand_hold di pangkuan / supportedProp di kasur topY 0.35" },
  { id: "buku_posyandu", dims: "0.30x0.03x0.22", relasi: "supportedProp bottomY=mejaPosyandu 0.72; insert terbaca ditahan 3-5dtk" },
  { id: "mesin_jahit", dims: "0.42x0.30x0.20", relasi: "supportedProp bottomY=mejaJahit 0.75; Laras sit_chair di belakang meja" },
  { id: "tongkat_emak", dims: "panjang 0.95", relasi: "HeldProp custom2d grip wrist + tipToSole=true; atau bersandar dinding terdaftar, tidak melayang" },
  { id: "ember_bocor", dims: "r0.16 h0.28", relasi: "bottom=groundY di bawah titik tetes terdaftar, >=0.50m dari sumbu aktor, di luar acting disc" },
  { id: "kursi_teras_emak", dims: "seat 0.72x0.50 topY0.45 back0.95", relasi: "Emak sit_chair actorY=groundY, backDist 0.34, armrest lateral 0.36" },
  { id: "tikar_megengan", dims: "2.4x0.02x1.8", relasi: "topY=groundY+0.02; lesehan actorY=groundY=tikarTop, sumbu >=0.35 dari tepi" },
  { id: "kasur_emak", dims: "2.0x0.35x0.95 bantal top0.47", relasi: "sleep_lying actorY=kasurTop 0.35, groundY=0, kamera tegak lurus sumbu kasur +-25deg" },
] as const;

const box = (
  parent: THREE.Object3D, name: string, mat: THREE.Material,
  min: [number, number, number], max: [number, number, number],
) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]), mat);
  m.name = name;
  m.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
};

export interface WallOpening { id: string; kind: "pintu" | "jendela"; cx: number; w: number; sillY: number; h: number }

/**
 * Dinding slab-cells dengan lubang RIIL (bukan kotak padat + tempelan):
 * muka dinding dipecah jadi sel kiri/kanan/bawah/atas tiap opening.
 * Mengembalikan collider per sel + volume opening untuk validator.
 * Material WAJIB bertekstur dari builder (qa_material_map).
 */
// qa_scene_physics audits ONLY userData.collider-tagged objects; every
// furniture builder below tags its group so the gate checks real boxes
// instead of failing closed on 0 colliders (Rumah Emak Ep2/Ep3).
function tagCollider(group: THREE.Group, id: string, kind: string, mountedOn?: string): void {
  group.userData.collider = { role: "furniture", kind, id };
  if (mountedOn) group.userData.mountedOn = mountedOn;
}

export function createWallWithOpenings(opts: {
  id: string; mat: THREE.Material; xMin: number; xMax: number; z: number;
  thickness?: number; height?: number; openings: WallOpening[];
}): { group: THREE.Group; colliders: ColliderBox[]; openings: Array<{ id: string; kind: "pintu" | "jendela"; min: [number, number, number]; max: [number, number, number] }> } {
  const t = opts.thickness ?? 0.15, H = opts.height ?? 3.0;
  const zMin = opts.z - t / 2, zMax = opts.z + t / 2;
  const group = new THREE.Group(); group.name = opts.id;
  const colliders: ColliderBox[] = [];
  const sorted = [...opts.openings].sort((a, b) => a.cx - b.cx);
  let cursor = opts.xMin;
  const cell = (suffix: string, x0: number, x1: number, y0: number, y1: number) => {
    if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return;
    box(group, `${opts.id}_${suffix}`, opts.mat, [x0, y0, zMin], [x1, y1, zMax]);
    colliders.push({ id: `${opts.id}_${suffix}`, kind: "dinding", min: [x0, y0, zMin], max: [x1, y1, zMax] });
  };
  for (const o of sorted) {
    const ox0 = o.cx - o.w / 2, ox1 = o.cx + o.w / 2;
    cell(`kiri_${o.id}`, cursor, ox0, 0, H);
    cell(`bawah_${o.id}`, ox0, ox1, 0, o.sillY);
    cell(`atas_${o.id}`, ox0, ox1, o.sillY + o.h, H);
    cursor = ox1;
  }
  cell("kanan", cursor, opts.xMax, 0, H);
  return {
    group, colliders,
    openings: sorted.map((o) => ({
      id: o.id, kind: o.kind,
      min: [o.cx - o.w / 2, o.sillY, zMin] as [number, number, number],
      max: [o.cx + o.w / 2, o.sillY + o.h, zMax] as [number, number, number],
    })),
  };
}

/**
 * Kursi teras Emak: seat topY PERSIS 0,45 (kontrak sit_chair), sandaran
 * dalam 0,34 di belakang sumbu aktor, armrest lateral 0,36. Aktor duduk
 * di (x,z) menghadap +z; seat membentang z-0,34..z+0,16.
 */
export function createKursiTeras(opts: {
  id: string; x: number; z: number; groundY?: number;
  matKayu: THREE.Material; matAnyaman: THREE.Material;
  // Kursi dapur sederhana tanpa sandaran tangan (armrest menembus bidang
  // aktor yang berdiri di samping kursi, Ep2 pintu kamar).
  armrests?: boolean;
}): { group: THREE.Group; collider: ColliderBox } {
  const g = opts.groundY ?? 0, F = RUMAH_EMAK.furnitur.kursiTeras;
  const group = new THREE.Group(); group.name = opts.id;
  const seatY = g + F.seatTopY;
  box(group, `${opts.id}_seat`, opts.matAnyaman,
    [opts.x - F.seatW / 2, seatY - 0.04, opts.z - F.backDistM],
    [opts.x + F.seatW / 2, seatY, opts.z - F.backDistM + F.seatD]);
  box(group, `${opts.id}_back`, opts.matAnyaman,
    [opts.x - F.seatW / 2, seatY, opts.z - F.backDistM - 0.05],
    [opts.x + F.seatW / 2, g + F.backTopY, opts.z - F.backDistM]);
  for (const sx of [-1, 1]) for (const sz of [0, 1])
    box(group, `${opts.id}_leg`, opts.matKayu,
      [opts.x + sx * (F.seatW / 2 - 0.03) - 0.025, g, opts.z - F.backDistM + 0.03 + sz * (F.seatD - 0.11)],
      [opts.x + sx * (F.seatW / 2 - 0.03) + 0.025, seatY - 0.04, opts.z - F.backDistM + 0.08 + sz * (F.seatD - 0.11)]);
  for (const sx of opts.armrests === false ? [] : [-1, 1])
    box(group, `${opts.id}_arm`, opts.matKayu,
      [opts.x + sx * F.armrestLateralM - 0.025, seatY + 0.18, opts.z - F.backDistM],
      [opts.x + sx * F.armrestLateralM + 0.025, seatY + 0.22, opts.z - F.backDistM + F.seatD]);
  tagCollider(group, opts.id, "kursi");
  return {
    group,
    collider: {
      id: opts.id, kind: "kursi", topY: seatY, backDistM: F.backDistM,
      ...(opts.armrests === false ? {} : { armrestLateralM: F.armrestLateralM }),
      min: [opts.x - F.seatW / 2, g, opts.z - F.backDistM - 0.05],
      max: [opts.x + F.seatW / 2, g + F.backTopY, opts.z - F.backDistM + F.seatD],
    },
  };
}

/** Meja baku: topY deklarasi, kaki di sudut inset 0,05. */
export function createMejaBaku(opts: {
  id: string; x: number; z: number; w: number; d: number; topY: number;
  groundY?: number; mat: THREE.Material;
}): { group: THREE.Group; collider: ColliderBox } {
  const g = opts.groundY ?? 0;
  const group = new THREE.Group(); group.name = opts.id;
  box(group, `${opts.id}_top`, opts.mat,
    [opts.x - opts.w / 2, opts.topY - 0.04, opts.z - opts.d / 2],
    [opts.x + opts.w / 2, opts.topY, opts.z + opts.d / 2]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    box(group, `${opts.id}_leg`, opts.mat,
      [opts.x + sx * (opts.w / 2 - 0.07) - 0.03, g, opts.z + sz * (opts.d / 2 - 0.07) - 0.03],
      [opts.x + sx * (opts.w / 2 - 0.07) + 0.03, opts.topY - 0.04, opts.z + sz * (opts.d / 2 - 0.07) + 0.03]);
  tagCollider(group, opts.id, "meja");
  return {
    group,
    collider: {
      id: opts.id, kind: "meja", topY: opts.topY,
      min: [opts.x - opts.w / 2, g, opts.z - opts.d / 2],
      max: [opts.x + opts.w / 2, opts.topY, opts.z + opts.d / 2],
    },
  };
}

/** Tikar: tebal 0,02, topY = groundY+0,02 (lesehan actorY = topY). */
export function createTikar(opts: {
  id: string; x: number; z: number; groundY?: number; mat: THREE.Material;
}): { group: THREE.Group; collider: ColliderBox } {
  const g = opts.groundY ?? 0, F = RUMAH_EMAK.furnitur.tikar;
  const group = new THREE.Group(); group.name = opts.id;
  box(group, opts.id, opts.mat,
    [opts.x - F.w / 2, g, opts.z - F.d / 2], [opts.x + F.w / 2, g + F.thicknessM, opts.z + F.d / 2]);
  tagCollider(group, opts.id, "tikar");
  return {
    group,
    collider: {
      id: opts.id, kind: "tikar", topY: g + F.thicknessM, thicknessM: F.thicknessM,
      min: [opts.x - F.w / 2, g, opts.z - F.d / 2], max: [opts.x + F.w / 2, g + F.thicknessM, opts.z + F.d / 2],
    },
  };
}

/** Kasur Emak: topY 0,35, bantal top 0,47 di ujung kepala (x-0,73). */
export function createKasurEmak(opts: {
  id: string; x: number; z: number; groundY?: number;
  matKasur: THREE.Material; matBantal: THREE.Material; matRangka: THREE.Material;
}): { group: THREE.Group; collider: ColliderBox } {
  const g = opts.groundY ?? 0, F = RUMAH_EMAK.furnitur.kasur;
  const group = new THREE.Group(); group.name = opts.id;
  box(group, `${opts.id}_rangka`, opts.matRangka,
    [opts.x - F.w / 2, g, opts.z - F.d / 2], [opts.x + F.w / 2, g + 0.18, opts.z + F.d / 2]);
  box(group, `${opts.id}_matras`, opts.matKasur,
    [opts.x - F.w / 2 + 0.03, g + 0.18, opts.z - F.d / 2 + 0.03],
    [opts.x + F.w / 2 - 0.03, g + F.topY, opts.z + F.d / 2 - 0.03]);
  box(group, `${opts.id}_bantal`, opts.matBantal,
    [opts.x - F.w / 2 + 0.08, g + F.topY, opts.z - 0.28],
    [opts.x - F.w / 2 + 0.62, g + F.pillowTopY, opts.z + 0.28]);
  tagCollider(group, opts.id, "kasur");
  return {
    group,
    collider: {
      id: opts.id, kind: "kasur", topY: g + F.topY, pillowTopY: g + F.pillowTopY, axisDeg: 0,
      min: [opts.x - F.w / 2, g, opts.z - F.d / 2], max: [opts.x + F.w / 2, g + F.topY, opts.z + F.d / 2],
    },
  };
}

/** Kardus hitung mundur: stackLevel 0 = lantai, 1 = atas kardus pertama. */
export function createKardus(opts: {
  id: string; x: number; z: number; stackLevel?: number; groundY?: number;
  matKardus: THREE.Material; matLakban: THREE.Material;
}): { group: THREE.Group; collider: ColliderBox } {
  const g = opts.groundY ?? 0, F = RUMAH_EMAK.furnitur.kardus;
  const y0 = g + (opts.stackLevel ?? 0) * F.h;
  const group = new THREE.Group(); group.name = opts.id;
  box(group, opts.id, opts.matKardus,
    [opts.x - F.w / 2, y0, opts.z - F.d / 2], [opts.x + F.w / 2, y0 + F.h, opts.z + F.d / 2]);
  box(group, `${opts.id}_lakban`, opts.matLakban,
    [opts.x - 0.04, y0 + F.h, opts.z - F.d / 2], [opts.x + 0.04, y0 + F.h + 0.008, opts.z + F.d / 2]);
  tagCollider(group, opts.id, "kardus", (opts.stackLevel ?? 0) > 0 ? "kardus_bawah" : undefined);
  return {
    group,
    collider: {
      id: opts.id, kind: "kardus", topY: y0 + F.h,
      min: [opts.x - F.w / 2, y0, opts.z - F.d / 2], max: [opts.x + F.w / 2, y0 + F.h, opts.z + F.d / 2],
    },
  };
}
