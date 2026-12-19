/**
 * grounding.ts — Ronde 5: grounding + kontak tanah terhitung di ruang 3D.
 * (PROMPT-RONDE5 Bagian 3 + 11.2; kontrak antar-worker di R5-BRIEF.)
 *
 * SATUAN: meter. Sumbu: +x kanan/timur, +y atas, +z ke arah kamera
 * (selatan). Semua fungsi murni & deterministik dari frame — tanpa clock,
 * tanpa Math.random (PRNG ber-seed eksplisit). Tanpa dependensi three
 * supaya gate node bisa menjalankannya langsung; renderer (worker
 * dunia/karakter) mengonversi data ini ke Three.js.
 *
 * KONTRAK TANAH — SATU SUMBER (rekonsiliasi 2026-12-19):
 * Tinggi tanah HANYA didefinisikan di world/terrain.ts
 * (`groundHeightAt(x, z, locationId)`, 11 lokasi). File ini MENGIMPOR
 * fungsi itu; tidak ada definisi tanah kedua di sini. Mesh tanah dunia,
 * IK kaki, dan gate menyampel fungsi yang sama persis.
 * API grounding tetap `groundHeightAt(location, x, z)` dengan location =
 * id dunia (11) ATAU alias strip lama yang dipetakan eksplisit:
 *   dataran       -> pertemuan-mata-air (clearing staging barat kolam)
 *   hutan         -> hutan-merantau      (jalan diagonal z = -0,35x)
 *   tepi-danau    -> danau-perahu        (air di utara, z < -6)
 *   pondok        -> pondok-dayang
 *   lereng-gunung -> gunung              (staging kaki selatan z >= 14;
 *                                         kerucutnya bukan panggung jalan)
 * SATU pengecualian permukaan kontak, bukan tanah kedua: dek tepas
 * pondok adalah BOX di World.tsx (PondokJolopong) di atas terrain.
 * Di dalam rect dek, permukaan kontak = permukaan atas box persis
 * (DECK.topYM, diturunkan dari angka box yang sama; gate-grounding
 * mem-parsing World.tsx dan gagal bila angka berubah tanpa rekonsiliasi).
 * Di luar rect dek, groundHeightAt == terrain dunia persis.
 *
 * KONTRAK MESH: vertex TerrainMesh dunia menyampel fungsi yang sama,
 * tapi segitiga antar-vertex (segments=110 atas extent lokasi) bisa
 * menyimpang > 2 mm dari fungsi di titik kaki (terukur gate: tepi
 * danau ~18 mm). Kontraknya TERRAIN_PATCH_CONTRACT di bawah: patch
 * staging padat (sampleTerrainGrid, step per lokasi) di area kaki
 * menapak, atau segments dunia dinaikkan setara. Sampai itu dipasang
 * worker dunia/scene, gate melaporkan deviasi sol-vs-mesh apa adanya.
 *
 * KONTRAK KARAKTER: worker karakter menempatkan kartu 2D di posisi dunia
 * dari gaitAtFrame()/sittingPose() dan menggambar kaki mengikuti
 * ankle/knee/sole + footFrame (telapak sejajar permukaan). Ekspor posisi
 * telapak/pinggul dunia per frame = objek hasil fungsi-fungsi ini;
 * gate FLOAT/PENETRATION membaca field yang sama.
 */

import {
  groundHeightAt as worldGroundHeightAt,
  groundNormalAt as worldGroundNormalAt,
  waterLevelAt as worldWaterLevelAt,
  type LocationId as WorldLocationId,
} from './world/terrain';

export type {WorldLocationId};

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const v3 = (x: number, y: number, z: number): Vec3 => ({x, y, z});
export const add = (a: Vec3, b: Vec3): Vec3 => v3(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: Vec3, b: Vec3): Vec3 => v3(a.x - b.x, a.y - b.y, a.z - b.z);
export const scale = (a: Vec3, s: number): Vec3 => v3(a.x * s, a.y * s, a.z * s);
export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec3, b: Vec3): Vec3 =>
  v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const length = (a: Vec3): number => Math.hypot(a.x, a.y, a.z);
export const normalize = (a: Vec3): Vec3 => {
  const l = length(a) || 1;
  return scale(a, 1 / l);
};
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));
export const smoothstep = (t: number): number => {
  const s = clamp(t, 0, 1);
  return s * s * (3 - 2 * s);
};
/** PRNG deterministik (mulberry32) — seed sama, urutan sama, selamanya. */
export const rng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ------------------------------------------------------------------ */
/* Tanah per lokasi                                                    */
/* ------------------------------------------------------------------ */

/** Alias lokasi strip grounding lama; dipetakan ke id dunia di bawah. */
export type GroundingAlias = 'dataran' | 'hutan' | 'tepi-danau' | 'pondok' | 'lereng-gunung';
/** Location grounding = alias lama ATAU id lokasi dunia (11) langsung. */
export type LocationId = GroundingAlias | WorldLocationId;
export type SurfaceKind = 'rumput' | 'tanah' | 'pasir-basah' | 'air' | 'dek-kayu' | 'batu';

/** Pemetaan alias -> lokasi dunia (verifikasi terhadap LOCATIONS terrain.ts). */
export const LOCATION_MAP: Record<GroundingAlias, WorldLocationId> = {
  // Bukan lokasi cerita: clearing pertemuan adalah dataran staging-nya
  // (barat kolam x <= -1 tanah ~0; kolam mata air di timur x~4,2).
  dataran: 'pertemuan-mata-air',
  hutan: 'hutan-merantau',
  'tepi-danau': 'danau-perahu',
  pondok: 'pondok-dayang',
  'lereng-gunung': 'gunung',
};

const ALIASES = Object.keys(LOCATION_MAP) as GroundingAlias[];
export function worldLocationOf(location: LocationId): WorldLocationId {
  return (ALIASES as string[]).includes(location)
    ? LOCATION_MAP[location as GroundingAlias]
    : (location as WorldLocationId);
}

/** Tinggi permukaan air per alias — dibaca dari data dunia, bukan salinan. */
export const WATER_LEVEL: Record<GroundingAlias, number | null> = {
  dataran: worldWaterLevelAt(LOCATION_MAP.dataran),
  hutan: worldWaterLevelAt(LOCATION_MAP.hutan),
  'tepi-danau': worldWaterLevelAt(LOCATION_MAP['tepi-danau']),
  pondok: worldWaterLevelAt(LOCATION_MAP.pondok),
  'lereng-gunung': worldWaterLevelAt(LOCATION_MAP['lereng-gunung']),
};
export const waterLevelFor = (location: LocationId): number | null =>
  worldWaterLevelAt(worldLocationOf(location));

/**
 * Dek tepas pondok = BOX World.tsx PondokJolopong, angka persis sama:
 * group di (-0,6, terrain(-0,6,-4,6), -4,6) (LocationSet pondok-dayang),
 * PONDOK.floorTopM 0,57, box lantai center lokal (0, 0,535, 0,55)
 * ukuran (6,3 x 0,07 x 5,5). Permukaan atas box = groupY + 0,57. Terrain di bawah dek ~0,
 * jadi titik duduk di dek TIDAK rata dengan terrain — kontak memakai
 * permukaan atas box ini. Worker dunia/scene: bila box/posisi berubah,
 * ubah angka di sini + World.tsx bersamaan; gate mem-parsing World.tsx
 * dan gagal tertutup bila keduanya berpisah.
 */
const DECK_GROUP = {x: -0.6, z: -4.6} as const;
const DECK_GROUP_Y = worldGroundHeightAt(DECK_GROUP.x, DECK_GROUP.z, 'pondok-dayang');
export const DECK = {
  groupX: DECK_GROUP.x,
  groupZ: DECK_GROUP.z,
  groupY: DECK_GROUP_Y,
  // Pondok jolopong R6 world: PONDOK.floorTopM 0,57, box lantai
  // center lokal (0, 0,535, 0,55) ukuran (6,3 x 0,07 x 5,5).
  floorYM: 0.535,
  boxCenterLocal: {x: 0, y: 0.535, z: 0.55},
  boxSizeM: {x: 6.3, y: 0.07, z: 5.5},
  centerX: DECK_GROUP.x,
  centerZ: DECK_GROUP.z + 0.55,
  halfX: 3.15,
  halfZ: 2.75,
  /** Permukaan atas box persis (m, datum lokasi pondok-dayang). */
  topYM: DECK_GROUP_Y + 0.57,
  /** Alias lama: tinggi permukaan dek. */
  heightM: DECK_GROUP_Y + 0.57,
} as const;

export const isOnDeck = (x: number, z: number): boolean =>
  Math.abs(x - DECK.centerX) <= DECK.halfX && Math.abs(z - DECK.centerZ) <= DECK.halfZ;
/** Permukaan atas dek di (x,z), atau null di luar rect box. */
export const deckTopAt = (x: number, z: number): number | null =>
  isOnDeck(x, z) ? DECK.topYM : null;

/**
 * Tinggi permukaan kontak (m) di (x,z): terrain dunia
 * world/terrain.groundHeightAt — satu-satunya definisi tanah — kecuali
 * di rect dek pondok, di sana permukaan atas box tepas (DECK.topYM)
 * yang lebih tinggi dari terrain di bawahnya.
 */
export function groundHeightAt(location: LocationId, x: number, z: number): number {
  const worldId = worldLocationOf(location);
  const terrain = worldGroundHeightAt(x, z, worldId);
  if (worldId === 'pondok-dayang') {
    const deck = deckTopAt(x, z);
    if (deck !== null) return Math.max(terrain, deck);
  }
  return terrain;
}

/** Normal permukaan kontak: datar tegak di atas box dek, selain itu
 *  normal terrain dunia (beda hingga 1 cm untuk ketepatan telapak). */
export function groundNormalAt(location: LocationId, x: number, z: number): Vec3 {
  const worldId = worldLocationOf(location);
  if (worldId === 'pondok-dayang' && isOnDeck(x, z)) return v3(0, 1, 0);
  const n = worldGroundNormalAt(x, z, worldId, 0.01);
  return v3(n[0], n[1], n[2]);
}

export function surfaceKindAt(location: LocationId, x: number, z: number): SurfaceKind {
  const worldId = worldLocationOf(location);
  if (worldId === 'pondok-dayang' && isOnDeck(x, z)) return 'dek-kayu';
  const y = worldGroundHeightAt(x, z, worldId);
  const water = worldWaterLevelAt(worldId);
  // Air hanya di cekungan lokasinya: level air bendungan (y=1,1 utara
  // bendungan) tidak membuat staging selatan yang kering jadi "air".
  const inWaterBasin =
    worldId === 'bendungan-danau' ? z < -10 : true;
  if (water !== null && inWaterBasin) {
    if (y < water - 0.02) return 'air';
    if (y < water + 0.06) return 'pasir-basah';
  }
  if (worldId === 'hutan-merantau' || worldId === 'peta') return 'tanah';
  if (worldId === 'gunung' || worldId === 'aerial-gunung') return 'batu';
  if (worldId === 'bendungan-danau' && Math.abs(z + 8) < 2) return 'batu';
  return 'rumput';
}

/** Titik permukaan + normal + jenis di (x,z). */
export interface GroundSample {
  point: Vec3;
  normal: Vec3;
  kind: SurfaceKind;
}
export function sampleGround(location: LocationId, x: number, z: number): GroundSample {
  return {
    point: v3(x, groundHeightAt(location, x, z), z),
    normal: groundNormalAt(location, x, z),
    kind: surfaceKindAt(location, x, z),
  };
}

/**
 * Jarak bertanda titik ke permukaan kontak (m): positif = melayang
 * (FLOAT), negatif = menembus (PENETRATION). Diukur vertikal — konsisten
 * di gate; di dek permukaan kontaknya box, di tanah fungsi dunia.
 */
export const signedGroundDistance = (location: LocationId, p: Vec3): number =>
  p.y - groundHeightAt(location, p.x, p.z);

/**
 * Kontrak patch mesh staging padat untuk worker dunia/scene: di bounds
 * ini (area kaki menapak per lokasi strip), mesh tanah harus menyampel
 * terrain dunia dengan step <= maxStepM supaya deviasi interpolasi
 * segitiga vs fungsi <= 2 mm (diukur gate-grounding). TerrainMesh dunia
 * saat ini segments=110 atas 2xextent (step 0,82-1,64 m) — vertex-nya
 * fungsi yang sama, tapi interpolasinya di tepi danau menyimpang
 * ~18 mm di titik sol; patch ini (atau segments setara) yang menutupnya.
 */
export const TERRAIN_PATCH_CONTRACT: Record<
  GroundingAlias,
  {bounds: {minX: number; maxX: number; minZ: number; maxZ: number}; maxStepM: number}
> = {
  dataran: {bounds: {minX: -4, maxX: 1, minZ: -2, maxZ: 2}, maxStepM: 0.2},
  hutan: {bounds: {minX: -4, maxX: 4, minZ: -2, maxZ: 2}, maxStepM: 0.1},
  'tepi-danau': {bounds: {minX: -2, maxX: 2, minZ: -6, maxZ: 2}, maxStepM: 0.2},
  pondok: {bounds: {minX: -4, maxX: 3, minZ: -7, maxZ: 2}, maxStepM: 0.2},
  'lereng-gunung': {bounds: {minX: -8, maxX: 2, minZ: 14, maxZ: 18}, maxStepM: 0.1},
};

/* ------------------------------------------------------------------ */
/* Mesh tanah dari fungsi yang sama (kontrak worker dunia)             */
/* ------------------------------------------------------------------ */

export interface TerrainGrid {
  /** [x,y,z, ...] per vertex, y = groundHeightAt persis. */
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
  nx: number;
  nz: number;
  stepM: number;
}

/**
 * Grid TANAH siap BufferGeometry: vertex menyampel terrain dunia
 * langsung (bukan permukaan kontak dek — dek adalah box terpisah).
 * Worker dunia/scene: pakai ini untuk patch staging padat
 * TERRAIN_PATCH_CONTRACT (step per lokasi di sana), vertex di fungsi
 * yang sama dengan IK sehingga kaki tidak melayang di atas mesh.
 */
export function sampleTerrainGrid(
  location: LocationId,
  bounds: {minX: number; maxX: number; minZ: number; maxZ: number},
  stepM = 0.2,
): TerrainGrid {
  const nx = Math.max(2, Math.round((bounds.maxX - bounds.minX) / stepM) + 1);
  const nz = Math.max(2, Math.round((bounds.maxZ - bounds.minZ) / stepM) + 1);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = bounds.minX + (i / (nx - 1)) * (bounds.maxX - bounds.minX);
      const z = bounds.minZ + (j / (nz - 1)) * (bounds.maxZ - bounds.minZ);
      const worldId = worldLocationOf(location);
      const n = worldGroundNormalAt(x, z, worldId, 0.01);
      positions.push(x, worldGroundHeightAt(x, z, worldId), z);
      normals.push(n[0], n[1], n[2]);
      uvs.push(x, z); // uv = meter dunia: tekstur menempel di dunia, bukan layar
    }
  }
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  return {positions, normals, uvs, indices, nx, nz, stepM};
}

/* ------------------------------------------------------------------ */
/* IK kaki dua tulang 3D                                               */
/* ------------------------------------------------------------------ */

export interface LegSolution {
  knee: Vec3;
  /** true bila pinggul–pergelangan melebihi panjang kaki (lurus penuh). */
  clamped: boolean;
  /** Sudut tekuk lutut (derajat, 0 = lurus). */
  kneeBendDeg: number;
}

/**
 * IK dua tulang: pergelangan TERKUNCI di titik kontak, pinggul bebas,
 * lutut dihitung (hukum kosinus, bidang tekuk menghadap poleDir).
 * Solver tidak pernah menggeser pergelangan → sliding fase tumpu = 0
 * selama titik tanam tidak diubah pemanggil.
 */
export function solveLeg(
  hip: Vec3,
  ankle: Vec3,
  thighM: number,
  shinM: number,
  poleDir: Vec3,
): LegSolution {
  const toAnkle = sub(ankle, hip);
  const dist = length(toAnkle);
  const maxReach = (thighM + shinM) * 0.999;
  const minReach = Math.abs(thighM - shinM) * 1.001 + 1e-6;
  const reach = clamp(dist, minReach, maxReach);
  const clamped = dist > maxReach;
  const axis = dist > 1e-9 ? scale(toAnkle, 1 / dist) : v3(0, -1, 0);
  const a = (thighM * thighM - shinM * shinM + reach * reach) / (2 * reach);
  const h = Math.sqrt(Math.max(0, thighM * thighM - a * a));
  // Arah tekuk: komponen poleDir tegak lurus sumbu pinggul–pergelangan.
  let bendDir = sub(poleDir, scale(axis, dot(poleDir, axis)));
  if (length(bendDir) < 1e-6) bendDir = cross(axis, v3(0, 0, 1));
  bendDir = normalize(bendDir);
  const knee = add(add(hip, scale(axis, a)), scale(bendDir, h));
  const cosBend = clamp(
    (thighM * thighM + shinM * shinM - reach * reach) / (2 * thighM * shinM),
    -1,
    1,
  );
  return {knee, clamped, kneeBendDeg: 180 - (Math.acos(cosBend) * 180) / Math.PI};
}

/** Kerangka telapak: asal di titik kontak sol, up = normal permukaan. */
export interface FootFrame {
  /** Titik kontak sol (tengah telapak) — persis di permukaan saat tumpu. */
  sole: Vec3;
  /** Pergelangan = sole + up * ankleHeightM. */
  ankle: Vec3;
  /** Arah jari kaki (satuan, sejajar permukaan). */
  toeDir: Vec3;
  /** Normal permukaan = arah atas telapak. Telapak sejajar permukaan. */
  up: Vec3;
  heel: Vec3;
  toe: Vec3;
}

export const ANKLE_HEIGHT_M = 0.07;
export const FOOT_LENGTH_M = 0.25;

export function footFrameAt(
  location: LocationId,
  x: number,
  z: number,
  heading: Vec3,
  liftM = 0,
): FootFrame {
  const s = sampleGround(location, x, z);
  const sole = add(s.point, scale(s.normal, liftM));
  // Toe = heading diproyeksikan ke bidang permukaan.
  const toeDir = normalize(sub(heading, scale(s.normal, dot(heading, s.normal))));
  return {
    sole,
    ankle: add(sole, scale(s.normal, ANKLE_HEIGHT_M)),
    toeDir,
    up: s.normal,
    heel: add(sole, scale(toeDir, -FOOT_LENGTH_M * 0.32)),
    toe: add(sole, scale(toeDir, FOOT_LENGTH_M * 0.68)),
  };
}

/* ------------------------------------------------------------------ */
/* Gait jalan di tanah miring — fase tumpu terkunci di dunia           */
/* ------------------------------------------------------------------ */

export interface GaitOptions {
  location: LocationId;
  /** Titik awal badan (x,z); y dari tanah. */
  start: {x: number; z: number};
  /** Arah jalan di bidang xz (tidak harus satuan). */
  heading: {x: number; z: number};
  speedMps?: number;
  /** Panjang satu langkah (m); satu siklus kaki = 2 langkah. */
  stepLenM?: number;
  liftM?: number;
  thighM?: number;
  shinM?: number;
  /** Lebar langkah lateral (jarak antar telapak, m). */
  stanceWidthM?: number;
  fps?: number;
}

export interface FootState {
  frame: FootFrame;
  knee: Vec3;
  kneeBendDeg: number;
  clamped: boolean;
  /** true = fase tumpu: sole terkunci di titik tanam dunia. */
  stance: boolean;
  /** Indeks langkah kaki ini (bertambah tiap tanam baru). */
  stepIndex: number;
  /** Jarak bertanda sole ke tanah (0 saat tumpu). */
  groundDistanceM: number;
}

export interface GaitPose {
  frame: number;
  /** Pusat pinggul dunia. */
  hipCenter: Vec3;
  hipLeft: Vec3;
  hipRight: Vec3;
  left: FootState;
  right: FootState;
  heading: Vec3;
  /** Kemiringan badan mengikuti lereng (rad, + = condong ke depan). */
  bodyPitchRad: number;
}

const GAIT_DEFAULTS = {
  speedMps: 1.25,
  stepLenM: 0.54,
  liftM: 0.09,
  thighM: 0.44,
  shinM: 0.42,
  stanceWidthM: 0.22,
  fps: 30,
};

/**
 * Pose jalan deterministik per frame. Tiap kaki: fase tumpu 60% siklus
 * terkunci di titik tanam dunia (sliding persis 0), fase ayun 40%
 * berpindah ke titik tanam berikutnya mengikuti tinggi tanah + angkatan.
 * Pinggul mengikuti tanah di bawah badan + bob; di lereng badan condong
 * mengikuti gradien. Kaki tidak pernah menembus: sole ayun = interpolasi
 * tinggi tanah kedua titik tanam + lift·sin ≥ tanah setempat di jalur
 * lurus antar-tanam di staging strip (diukur gate per frame).
 */
export function gaitAtFrame(frame: number, o: GaitOptions): GaitPose {
  const d = {...GAIT_DEFAULTS, ...o};
  const heading = normalize(v3(o.heading.x, 0, o.heading.z));
  const perp = v3(-heading.z, 0, heading.x);
  const t = frame / d.fps;
  const cycleSec = (2 * d.stepLenM) / d.speedMps; // satu siklus penuh per kaki
  const bodyDist = d.speedMps * t;
  const bodyXZ = {
    x: o.start.x + heading.x * bodyDist,
    z: o.start.z + heading.z * bodyDist,
  };
  const groundUnderBody = groundHeightAt(o.location, bodyXZ.x, bodyXZ.z);
  const legLen = d.thighM + d.shinM;
  const bob = 0.018 * Math.sin((2 * Math.PI * t) / (cycleSec / 2) + Math.PI / 2) - 0.018;
  const hipHeight = legLen * 0.865 + ANKLE_HEIGHT_M + bob;
  const hipCenter = v3(bodyXZ.x, groundUnderBody + hipHeight, bodyXZ.z);
  // Condong badan mengikuti lereng searah jalan (setengah gradien).
  const ahead = groundHeightAt(o.location, bodyXZ.x + heading.x * 0.5, bodyXZ.z + heading.z * 0.5);
  const behind = groundHeightAt(o.location, bodyXZ.x - heading.x * 0.5, bodyXZ.z - heading.z * 0.5);
  const bodyPitchRad = Math.atan2(ahead - behind, 1) * 0.5;

  const foot = (side: 1 | -1, phaseOffset: number): FootState => {
    const phase = t / cycleSec + phaseOffset;
    const stepIndex = Math.floor(phase);
    const frac = phase - stepIndex;
    // Tanam k terjadi saat phase bulat: badan sudah menempuh
    // (k - phaseOffset) siklus = (k - phaseOffset)·2·stepLen; telapak
    // menanam 0,6·stepLen di depan badan dan badan melewatinya selama
    // fase tumpu (60% siklus = 1,2·stepLen perjalanan badan).
    const plantDist = (k: number) => (k - phaseOffset) * 2 * d.stepLenM + d.stepLenM * 0.6;
    const plantXZ = (k: number) => {
      const along = plantDist(k);
      return {
        x: o.start.x + heading.x * along + perp.x * side * (d.stanceWidthM / 2),
        z: o.start.z + heading.z * along + perp.z * side * (d.stanceWidthM / 2),
      };
    };
    const STANCE = 0.6;
    let xz: {x: number; z: number};
    let lift = 0;
    let stance: boolean;
    if (frac < STANCE) {
      xz = plantXZ(stepIndex);
      stance = true;
    } else {
      const s = (frac - STANCE) / (1 - STANCE);
      const e = smoothstep(s);
      const from = plantXZ(stepIndex);
      const to = plantXZ(stepIndex + 1);
      xz = {x: lerp(from.x, to.x, e), z: lerp(from.z, to.z, e)};
      lift = d.liftM * Math.sin(Math.PI * s);
      stance = false;
    }
    const ff = footFrameAt(o.location, xz.x, xz.z, heading, lift);
    const hip = add(hipCenter, scale(perp, side * 0.09));
    const leg = solveLeg(hip, ff.ankle, d.thighM, d.shinM, heading);
    return {
      frame: ff,
      knee: leg.knee,
      kneeBendDeg: leg.kneeBendDeg,
      clamped: leg.clamped,
      stance,
      stepIndex,
      groundDistanceM: signedGroundDistance(o.location, ff.sole),
    };
  };

  return {
    frame,
    hipCenter,
    hipLeft: add(hipCenter, scale(perp, -0.09)),
    hipRight: add(hipCenter, scale(perp, 0.09)),
    left: foot(-1, 0),
    right: foot(1, 0.5),
    heading,
    bodyPitchRad,
  };
}

/** Frame-frame telapak menyentuh tanah (awal fase tumpu) dalam rentang. */
export interface FootstepEvent {
  frame: number;
  side: 'left' | 'right';
  sole: Vec3;
  kind: SurfaceKind;
  /** Kecepatan turun telapak saat sentuh (m/s, untuk kekuatan debu/riak). */
  impactMps: number;
}
export function footstepEvents(fromFrame: number, toFrame: number, o: GaitOptions): FootstepEvent[] {
  const events: FootstepEvent[] = [];
  let prev = gaitAtFrame(fromFrame, o);
  for (let f = fromFrame + 1; f <= toFrame; f++) {
    const pose = gaitAtFrame(f, o);
    for (const side of ['left', 'right'] as const) {
      if (!prev[side].stance && pose[side].stance) {
        const dy = prev[side].frame.sole.y - pose[side].frame.sole.y;
        events.push({
          frame: f,
          side,
          sole: pose[side].frame.sole,
          kind: surfaceKindAt(o.location, pose[side].frame.sole.x, pose[side].frame.sole.z),
          impactMps: Math.max(0.2, dy * (o.fps ?? GAIT_DEFAULTS.fps)),
        });
      }
    }
    prev = pose;
  }
  return events;
}

/* ------------------------------------------------------------------ */
/* Pose duduk menempel permukaan                                       */
/* ------------------------------------------------------------------ */

export interface SittingOptions {
  location: LocationId;
  /** Titik tengah permukaan duduk (di permukaan, mis. dek/bangku). */
  seat: Vec3;
  /** Normal permukaan duduk (bawaan tegak). */
  seatNormal?: Vec3;
  heading: {x: number; z: number};
  thighM?: number;
  shinM?: number;
  /** Jarak vertikal permukaan duduk ke tanah di titik kaki (m). */
  footDropM?: number;
  /**
   * 'menjuntai' (bawaan): telapak menanam di permukaan di bawah tepi
   * duduk. 'selonjor': kaki lurus ke depan di permukaan duduk yang sama
   * (Dayang di tepas pondok, LOCATIONS pondok-dayang) — tumit/sol dan
   * paha bawah menempel permukaan dek.
   */
  mode?: 'menjuntai' | 'selonjor';
}

export interface ContactPoint {
  name: string;
  point: Vec3;
  /** Jarak bertanda ke permukaannya: 0 = menempel, <0 menembus. */
  distanceM: number;
}

export interface SittingPose {
  hipCenter: Vec3;
  hipLeft: Vec3;
  hipRight: Vec3;
  left: FootState;
  right: FootState;
  contacts: ContactPoint[];
}

/** Tebal jaringan bokong/paha di titik kontak (m). */
export const BUTTOCK_THICKNESS_M = 0.09;
export const THIGH_RADIUS_M = 0.07;

/**
 * Duduk: pinggul di permukaan + tebal bokong, paha ke depan, telapak
 * menanam di permukaan kontak (IK; di dek pondok permukaan itu box
 * tepas DECK.topYM, seat.y = DECK.topYM), titik kontak pinggul
 * (ischial L/R), pangkal paha bawah L/R, dan kedua sol diekspor dengan
 * jarak bertanda ke permukaannya. Mode selonjor untuk tepas: kaki
 * lurus di dek, bukan menjuntai 0,97 m ke tanah (melebihi panjang kaki).
 */
export function sittingPose(o: SittingOptions): SittingPose {
  const thighM = o.thighM ?? GAIT_DEFAULTS.thighM;
  const shinM = o.shinM ?? GAIT_DEFAULTS.shinM;
  const seatNormal = normalize(o.seatNormal ?? v3(0, 1, 0));
  const heading = normalize(v3(o.heading.x, 0, o.heading.z));
  const perp = v3(-heading.z, 0, heading.x);
  const hipCenter = add(add(o.seat, scale(seatNormal, BUTTOCK_THICKNESS_M)), scale(heading, -0.04));
  const contacts: ContactPoint[] = [];

  const side = (s: 1 | -1, label: string): FootState => {
    const hip = add(hipCenter, scale(perp, s * 0.09));
    const selonjor = o.mode === 'selonjor';
    // Telapak di depan tepi duduk (menjuntai) atau lurus sejauh hampir
    // panjang kaki penuh di permukaan yang sama (selonjor), menanam di
    // permukaan kontak lokasi (dek box / terrain dunia).
    const reachM = selonjor ? thighM + shinM - 0.045 : thighM * 0.68;
    const footXZ = {
      x: o.seat.x + heading.x * reachM + perp.x * s * 0.13,
      z: o.seat.z + heading.z * reachM + perp.z * s * 0.13,
    };
    const ff = footFrameAt(o.location, footXZ.x, footXZ.z, heading);
    // Selonjor: kutub tekuk ke depan (lutut hampir lurus di permukaan),
    // bukan ke atas — paha bawah tetap menempel dek.
    const leg = solveLeg(
      hip,
      ff.ankle,
      thighM,
      shinM,
      selonjor ? heading : add(heading, v3(0, 0.6, 0)),
    );
    const ischial = add(add(o.seat, scale(perp, s * 0.09)), scale(heading, -0.04));
    contacts.push({
      name: `ischial-${label}`,
      point: ischial,
      distanceM: dot(sub(ischial, o.seat), seatNormal),
    });
    // Pangkal paha bawah: titik 30% pinggul→lutut, turun sejauh radius
    // pangkal paha (lebih tebal dari tengah paha; selonjor 8,5 cm).
    const rootRadiusM = o.mode === 'selonjor' ? 0.085 : THIGH_RADIUS_M;
    const thighRoot = add(lerpVec(hip, leg.knee, 0.3), v3(0, -rootRadiusM, 0));
    contacts.push({
      name: `paha-${label}`,
      point: thighRoot,
      distanceM: dot(sub(thighRoot, o.seat), seatNormal),
    });
    contacts.push({
      name: `sol-${label}`,
      point: ff.sole,
      distanceM: signedGroundDistance(o.location, ff.sole),
    });
    return {
      frame: ff,
      knee: leg.knee,
      kneeBendDeg: leg.kneeBendDeg,
      clamped: leg.clamped,
      stance: true,
      stepIndex: 0,
      groundDistanceM: signedGroundDistance(o.location, ff.sole),
    };
  };

  const left = side(-1, 'kiri');
  const right = side(1, 'kanan');
  return {
    hipCenter,
    hipLeft: add(hipCenter, scale(perp, -0.09)),
    hipRight: add(hipCenter, scale(perp, 0.09)),
    left,
    right,
    contacts,
  };
}

export const lerpVec = (a: Vec3, b: Vec3, t: number): Vec3 =>
  v3(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));

/* ------------------------------------------------------------------ */
/* Rumput melengkung/tertekan + aturan depth                           */
/* ------------------------------------------------------------------ */

export interface GrassBlade {
  base: Vec3;
  heightM: number;
  /** Arah condong alami (xz satuan) + besar condong (rad). */
  leanDir: {x: number; z: number};
  leanRad: number;
  seed: number;
}

/** Data instans rumput deterministik di cakram sekitar pusat. */
export function grassInstances(
  location: LocationId,
  center: {x: number; z: number},
  radiusM: number,
  count: number,
  seed = 7,
): GrassBlade[] {
  const rand = rng(seed);
  const blades: GrassBlade[] = [];
  for (let i = 0; i < count; i++) {
    const r = radiusM * Math.sqrt(rand());
    const a = rand() * Math.PI * 2;
    const x = center.x + r * Math.cos(a);
    const z = center.z + r * Math.sin(a);
    const leanA = rand() * Math.PI * 2;
    blades.push({
      base: v3(x, groundHeightAt(location, x, z), z),
      heightM: 0.16 + rand() * 0.2,
      leanDir: {x: Math.cos(leanA), z: Math.sin(leanA)},
      leanRad: 0.08 + rand() * 0.22,
      seed: Math.floor(rand() * 1e9),
    });
  }
  return blades;
}

export interface GrassBend {
  /** Tambahan condong akibat kaki (rad), menjauhi telapak. */
  bendRad: number;
  bendDir: {x: number; z: number};
  /** Fraksi tinggi tertekan di bawah telapak (0..0,75). */
  pressFrac: number;
}

/**
 * Respons rumput terhadap telapak-telapak di dekatnya: di bawah sol
 * tertekan (press), di sekelilingnya melengkung menjauh, meluruh halus
 * sampai radius pengaruh 0,35 m. Renderer menerapkan bend/press ini per
 * instans (matriks instans / shader) — data, bukan gambar bebas.
 */
export function grassBendAt(blade: GrassBlade, soles: Vec3[]): GrassBend {
  let bendRad = 0;
  let pressFrac = 0;
  let dir = {x: blade.leanDir.x, z: blade.leanDir.z};
  for (const sole of soles) {
    const dx = blade.base.x - sole.x;
    const dz = blade.base.z - sole.z;
    const dist = Math.hypot(dx, dz);
    const R = 0.35;
    if (dist >= R) continue;
    const fall = 1 - dist / R;
    const press = dist < 0.12 ? 0.75 * (1 - 0.4 * (dist / 0.12)) : dist < 0.2 ? 0.45 * (1 - (dist - 0.12) / 0.08) : 0;
    pressFrac = Math.max(pressFrac, press);
    const bend = 0.9 * fall * fall;
    if (bend > bendRad) {
      bendRad = bend;
      dir = dist > 1e-6 ? {x: dx / dist, z: dz / dist} : dir;
    }
  }
  return {bendRad, bendDir: dir, pressFrac};
}

/**
 * Aturan depth rumput (Bagian 3.5): rumput hanya boleh menutupi kaki
 * bila benar-benar di depan kaki terhadap kamera. Penegakan di render =
 * depth buffer 3D sungguhan: rumput instans digambar opaque/alphaTest
 * dengan depthTest+depthWrite menyala, karakter kartu alphaTest juga
 * menulis depth (customDepthMaterial) — tidak ada layer 2D yang memotong
 * tokoh secara acak. Fungsi ini predikat datanya untuk gate/penataan:
 * true hanya bila helai lebih dekat ke kamera daripada telapak DAN
 * tumpang-tindih lateral dengan telapak.
 */
export function grassMayOccludeFoot(blade: GrassBlade, sole: Vec3, cameraPos: Vec3): boolean {
  const bladeDist = length(sub(blade.base, cameraPos));
  const footDist = length(sub(sole, cameraPos));
  if (bladeDist >= footDist - 0.02) return false;
  const lateral = Math.hypot(blade.base.x - sole.x, blade.base.z - sole.z);
  return lateral < 0.3;
}

/* ------------------------------------------------------------------ */
/* Audit grounding R6: FLOAT/PENETRATION target 0                      */
/* ------------------------------------------------------------------ */

export interface GroundingSampleR6 {
  id: string;
  location: LocationId;
  /** Titik kontak dunia (sol/lutut/jari cengkeram) meter. */
  point: Vec3;
  /** true bila fase tumpu/kontak (wajib menempel <=2mm). */
  contact: boolean;
}

export interface GroundingAuditR6 {
  samples: number;
  floatCount: number;
  penetrationCount: number;
  maxAbsMm: number;
  failures: string[];
}

/**
 * Sampel kontak wajib |jarak tanah| <= 2 mm; sampel non-kontak tidak
 * boleh menembus (<-2mm). Dipakai gate dengan posisi staging scene.
 */
export function groundingAuditR6(samples: readonly GroundingSampleR6[]): GroundingAuditR6 {
  const failures: string[] = [];
  let floatCount = 0;
  let penetrationCount = 0;
  let maxAbsMm = 0;
  for (const s of samples) {
    const d = signedGroundDistance(s.location, s.point);
    maxAbsMm = Math.max(maxAbsMm, Math.abs(d) * 1000);
    if (s.contact && d > 0.002) {
      floatCount++;
      failures.push(`${s.id}: FLOAT ${(d * 1000).toFixed(1)}mm`);
    }
    if (d < -0.002) {
      penetrationCount++;
      failures.push(`${s.id}: PENETRATION ${(-d * 1000).toFixed(1)}mm`);
    }
  }
  return {samples: samples.length, floatCount, penetrationCount, maxAbsMm, failures};
}
