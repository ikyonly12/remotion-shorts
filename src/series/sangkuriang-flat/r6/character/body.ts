/**
 * KONSTRUKSI TUBUH RONDE 6 — basis ronde 4, perbaikan Bagian 8:
 * tangan dari hand.ts (telapak + jari 3 ruas + ibu jari sisi, 8 pose),
 * leher ±½ lebar kepala menyatu trapezius (bukan tabung), taper
 * lengan/kaki diperkuat, siku/lutut satu titik sendi, iket bisa
 * bergeser (iketShift) tanpa menggeser luka ruang lokal (scar.ts).
 * Dari skeleton jadi lapisan
 * siluet SDF menyatu per material, diurutkan berdasarkan kedalaman
 * proyeksi nyata (painter's algorithm) — lengan jauh di belakang torso,
 * lengan dekat di depan, tanpa transparansi sama sekali (opasitas 100%).
 *
 * Kepala–leher–bahu satu unit tumpang: kapsul leher berjalan dari dada
 * masuk ke dalam tengkorak (pivot pangkal tengkorak), kapsul trapezius
 * menyambung leher ke kedua bahu, kerah pakaian menutup pangkal leher.
 * Tidak ada transform terpisah yang bisa desinkron → tidak ada kepala
 * lepas / ghost seperti ronde 3.
 */
import {
  PROPORTIONS, computeJoints, isHumanoid, isJin, project, torsoRadius,
  type HumanKind, type Joints, type Kind, type Pose, type Side, type Vec2, type Vec3,
} from './skeleton';
import {capsule, ellipse, primBounds, type Bounds, type Prim} from './sdf';
import {buildHand, type HandPoseDef, type HandShape} from './hand';
import type {HeadFrame} from './scar';
import {buildCreature} from './creatures';
import {buildHeldProps, handPoseForProp, type HeldPropSpec} from './props';

export type {HeldPropSpec, HeldPropKind} from './props';

export type {HandShape};

export type LayerFill =
  | 'skin' | 'top' | 'bottom' | 'hair' | 'sash' | 'iket'
  // Makhluk ronde 6
  | 'mist' | 'scale' | 'feather' | 'featherDark' | 'hackle' | 'comb'
  | 'beak' | 'eye' | 'fur' | 'furDark' | 'tail'
  // Properti pegang ronde 6 (menyatu di kartu, bukan mesh 3D)
  | 'wood' | 'woodDark' | 'clothRed' | 'clothWhite' | 'stone'
  | 'bamboo' | 'flame' | 'flameCore' | 'petal' | 'leaf' | 'thread' | 'metal' | 'gold';

export type Layer = {
  id: string;
  prims: Prim[];
  fill: LayerFill;
  depth: number;
  /** Pita urutan pakaian: kaki 0 < sinjang 1 < torso 2 < kepala 3;
   *  lengan 1,5 (di belakang torso) atau 3,2 (di depan) menurut kedalaman. */
  band: number;
  /** Urutan dasar bila kedalaman seri (kecil = digambar dulu). */
  order: number;
  /** Tag detail painter (tekstur ruang objek: bulu/sisik/kayu/anyaman…). */
  detail?: string;
  /** Titik tulang detail (spine kain, garis serat) ruang kartu H. */
  detailPts?: Vec2[];
  /** Lapisan bercahaya sendiri (api obor, mata jin, boeh rarang). */
  glow?: boolean;
};

/** Sektor pandang kartu dari viewYaw — varian eksplisit, bukan tebakan. */
export type ViewSector = 'depan' | 'tiga-perempat' | 'profil' | 'belakang';
export const viewSector = (viewYaw: number): ViewSector => {
  const a = Math.abs(((viewYaw + 540) % 360) - 180);
  if (a <= 28) return 'depan';
  if (a <= 68) return 'tiga-perempat';
  if (a <= 118) return 'profil';
  return 'belakang';
};

/** Bercak AO kontak di dalam siluet (grip, dagu, ketiak, kaki). */
export type AoSpot = {c: Vec2; rx: number; ry: number; alpha: number};
/** Titik kontak terukur: socket tangan ↔ properti / kaki ↔ palang. */
export type ContactPoint = {
  id: string; at: Vec2; prop: string; hand?: Side;
};

/** Aksi makhluk non-manusia; phase 0..1 digerakkan scene per frame. */
export type CreatureAction = {
  name: 'berkokok' | 'mencengkeram' | 'mengibas-sayap' | 'terbang'
    | 'duduk' | 'berdiri' | 'berlari' | 'melata';
  phase?: number;
};

export type BodyOptions = {
  handL?: HandShape | HandPoseDef;
  handR?: HandShape | HandPoseDef;
  sleeveRolled?: boolean;
  sarung?: boolean;
  /** Geser iket ke atas/belakang (H, + = luka makin terlihat). Luka TIDAK ikut. */
  iketShift?: number;
  /** Ayunan sekunder ujung iket/sarung (radian, dari acting.ts). */
  clothSway?: number;
  /** Variasi individu deterministik (rambut jin, bulu ayam, dsb). */
  seed?: number;
  /** Mata jin 0..1 (fase mencekam lebih terang). Default 0,65. */
  eyeGlow?: number;
  /** Aksi ayam/Tumang/burung/ipri (lihat CHARACTER-API.md). */
  action?: CreatureAction;
  /** Properti dipegang: digambar menyatu di kartu, socket pergelangan,
   *  sandwich jari. Bukan mesh 3D terpisah. */
  heldProps?: readonly HeldPropSpec[];
};

export type HeadInfo = {
  center: Vec2; pivot: Vec2; chin: Vec2; crown: Vec2;
  up: Vec2; lat: Vec2;
  /** Arah hadap: sinAz = komponen layar x (-1..1), cosAz = ke kamera. */
  sinAz: number; cosAz: number;
  rx: number; ry: number; tiltDeg: number;
  /** Kerangka ellipsoid kepala untuk landmark/luka ruang lokal (scar.ts). */
  frame: HeadFrame;
  neckBase: Vec2; shoulderL: Vec2; shoulderR: Vec2; chest: Vec2;
};

export type Figure = {
  kind: Kind;
  /** Skeleton humanoid (manusia/jin); hewan tidak punya. */
  joints?: Joints;
  layers: Layer[];
  /** Semua primitif gabungan — masker alfa untuk gate. */
  maskPrims: Prim[];
  /** Kepala manusia (landmark wajah/luka); makhluk lain tidak. */
  head?: HeadInfo;
  anchors: Record<string, Vec2>;
  handTip: Record<Side, Vec2>;
  wrist: Record<Side, Vec2>;
  /** Socket grip di tengah telapak/jari melingkar — jangkar properti. */
  sockets: Record<Side, Vec2>;
  /** Arah jari layar ternormalisasi per tangan. */
  handDir: Record<Side, Vec2>;
  /** Pita urutan lengan per sisi (sandwich properti mengikuti ini). */
  armBand: Record<Side, number>;
  armDepth: Record<Side, number>;
  /** Sendi jari/ibu jari layar untuk garis buku jari painter. */
  handJoints: Record<Side, {fingers: Vec2[][]; thumb: Vec2[]}>;
  aoSpots: AoSpot[];
  contacts: ContactPoint[];
  /** Wajah/detail depan hanya di sektor depan/¾/profil, tidak belakang. */
  faceVisible: boolean;
  sector: ViewSector;
  /** Metrik terukur untuk gate (jengger, jari kaki, arketipe, dsb). */
  meta: Record<string, number | string | boolean>;
  /** Batas kartu H yang benar-benar terpakai (dinamis, kain/papan muat). */
  bounds: Bounds;
};
/** Nama lama ronde 5 tetap diterima. */
export type Body = Figure;

/** Batas kartu minimum satuan H (x kanan, y bawah, tanah y=0). */
export const DEFAULT_CARD_BOUNDS: Bounds = {x0: -0.675, y0: -1.12, x1: 0.675, y1: 0.06};

export const figureBounds = (prims: Prim[]): Bounds => {
  const b = primBounds(prims, 0.035);
  return {
    x0: Math.max(-1.65, Math.min(DEFAULT_CARD_BOUNDS.x0, b.x0)),
    y0: Math.max(-1.95, Math.min(DEFAULT_CARD_BOUNDS.y0, b.y0)),
    x1: Math.min(1.65, Math.max(DEFAULT_CARD_BOUNDS.x1, b.x1)),
    y1: Math.min(0.4, Math.max(DEFAULT_CARD_BOUNDS.y1, b.y1)),
  };
};

const mid = (a: Vec2, b: Vec2, t = 0.5): Vec2 =>
  ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const norm2 = (a: Vec2): Vec2 => {
  const l = Math.hypot(a.x, a.y) || 1;
  return {x: a.x / l, y: a.y / l};
};
const off = (a: Vec2, d: Vec2, s: number): Vec2 => ({x: a.x + d.x * s, y: a.y + d.y * s});


/** Telapak kaki: tumit → ujung jari + bantalan jari, menapak terbaca. */
const footPrims = (ankle: Vec2, heel: Vec2, toe: Vec2): Prim[] => {
  const len = Math.hypot(toe.x - heel.x, toe.y - heel.y);
  if (len < 0.035) {
    // Menghadap kamera: telapak terforeshorten jadi bantalan lebar,
    // bukan garis vertikal seperti sepatu bot.
    return [
      capsule(ankle, toe, 0.018, 0.014),
      ellipse({x: toe.x, y: toe.y + 0.006}, 0.021, 0.011),
    ];
  }
  return [
    capsule(ankle, heel, 0.019, 0.015),
    capsule(heel, toe, 0.016, 0.011),
    ellipse(toe, 0.014, 0.01),
  ];
};

export const buildBody = (
  kind: HumanKind, pose: Pose, viewYaw: number, opts: BodyOptions = {},
): Figure => {
  const p = PROPORTIONS[kind];
  const j = computeJoints(kind, pose);
  const P = (pt: Vec3) => project(pt, viewYaw);
  const layers: Layer[] = [];
  const add = (id: string, prims: Prim[], fill: LayerFill, depth: number, order: number, band = 0) =>
    layers.push({id, prims, fill, depth, order, band});

  const pelvis = P(j.pelvis);
  const waist = P(j.waist);
  const chest = P(j.chest);
  const shoulderC = P(j.shoulderC);
  const neckBase = P(j.neckBase);
  const breath = 1 + (pose.breath ?? 0) * 0.025;
  const sector = viewSector(viewYaw);
  const tR = (r: number) => torsoRadius(r, viewYaw);

  /* ---- kaki + lengan per sisi (kedalaman menentukan urutan) ---- */
  const handTip = {} as Record<Side, Vec2>;
  const wrist2 = {} as Record<Side, Vec2>;
  const sockets = {} as Record<Side, Vec2>;
  const handDirs = {} as Record<Side, Vec2>;
  const armBands = {} as Record<Side, number>;
  const armDepths = {} as Record<Side, number>;
  const handJoints = {} as Figure['handJoints'];
  for (const s of ['L', 'R'] as Side[]) {
    const hip = P(j.hip[s]);
    const knee = P(j.knee[s]);
    const ankle = P(j.ankle[s]);
    const heel = P(j.heel[s]);
    const toe = P(j.toe[s]);
    const legDepth = (hip.depth + knee.depth + ankle.depth) / 3;
    const calfMid = mid(knee, ankle, 0.32);
    if (kind === 'dayang') {
      add(`leg${s}`, [
        capsule(hip, knee, p.r.thigh, p.r.knee),
        capsule(knee, calfMid, p.r.knee, p.r.calf),
        capsule(calfMid, ankle, p.r.calf, p.r.ankle),
      ], 'skin', legDepth, 10, 0);
    } else {
      // Celana komprang sebetis: longgar, hem melebar di tengah betis.
      const hem = mid(knee, ankle, 0.66);
      add(`pants${s}`, [
        capsule(hip, knee, p.r.thigh * 1.14, p.r.knee * 1.2),
        capsule(knee, hem, p.r.knee * 1.2, p.r.calf * 1.3),
        ellipse(hem, p.r.calf * 1.3, p.r.calf * 0.75),
      ], 'bottom', legDepth, 10, 0);
      add(`shin${s}`, [
        capsule(mid(knee, ankle, 0.45), calfMid, p.r.calf * 0.98, p.r.calf * 0.92),
        capsule(calfMid, ankle, p.r.calf * 0.92, p.r.ankle),
      ], 'skin', legDepth + 0.001, 11, 0.1);
    }
    add(`foot${s}`, footPrims(ankle, heel, toe), 'skin', ankle.depth + 0.002, 12, 0.5);

    const shoulder = P(j.shoulder[s]);
    const elbow = P(j.elbow[s]);
    const wrist = P(j.wrist[s]);
    const tip = P(j.fingertip[s]);
    handTip[s] = tip;
    wrist2[s] = wrist;
    const armDepth = (shoulder.depth + elbow.depth + wrist.depth) / 3;
    const armBand = armDepth < chest.depth - 0.025 ? 1.5 : 3.2;
    const foreMid = mid(elbow, wrist, 0.52);
    // Lengan baju 3/4 untuk semua: manset di lengan bawah, kulit
    // pergelangan terlihat menyambung tangan (bukan selang penuh).
    add(`sleeve${s}`, [
      ellipse(shoulder, p.r.deltoid * 0.96, p.r.deltoid * 1.05),
      capsule(shoulder, elbow, p.r.upperArm * 1.08, p.r.elbow * 1.14),
      capsule(elbow, foreMid, p.r.forearm * 1.16, p.r.forearm * 1.2),
      ellipse(foreMid, p.r.forearm * 1.2, p.r.forearm * 0.78),
    ], 'top', armDepth + 0.015, 20, armBand);
    add(`forearm${s}`, [
      capsule(mid(elbow, wrist, 0.4), wrist, p.r.forearm * 0.96, p.r.wrist),
    ], 'skin', armDepth + 0.016, 21, armBand + 0.05);
    const handDir2 = {x: tip.x - wrist.x, y: tip.y - wrist.y};
    const handBuilt = buildHand(wrist, handDir2,
      (s === 'L' ? opts.handL : opts.handR) ?? 'santai', p.hand, s);
    handJoints[s] = {fingers: handBuilt.fingerJoints, thumb: handBuilt.thumbJoints};
    const hd = norm2(handDir2);
    handDirs[s] = hd;
    armBands[s] = armBand;
    armDepths[s] = armDepth;
    // Socket grip: di dalam lingkaran jari melingkar (0,30 panjang tangan
    // dari pergelangan) — properti berjangkar persis di sini (weld).
    sockets[s] = off(wrist, hd, p.hand * 0.3);
    // Sandwich: telapak di bawah properti (band +0,08), jari di atasnya
    // (+0,14); properti disisipkan di +0,11 oleh props.ts.
    add(`palm${s}`, handBuilt.palmPrims,
      'skin', wrist.depth + 0.016, 22, armBand + 0.08);
    add(`fingers${s}`, handBuilt.fingerPrims,
      'skin', wrist.depth + 0.018, 23, armBand + 0.14);
  }

  /* ---- torso pakaian: satu siluet pelvis→leher + trapezius ---- */
  const shL = P(j.shoulder.L);
  const shR = P(j.shoulder.R);
  add('torso', [
    // Dayang: hem atasan di pinggang (sinjang menutup pelvis).
    // Sangkuriang/anak: kapsul pelvis menyambung torso ke kedua paha
    // celana — tanpa ini torso bisa lepas dari kaki saat puntir/miring.
    ...(kind === 'dayang'
      ? [capsule(off(waist, {x: 0, y: 1}, 0.032), waist, tR(p.r.waist * 1.2), tR(p.r.waist * 1.1))]
      : [capsule(off(pelvis, {x: 0, y: 1}, 0.005), waist, tR(p.r.pelvis * 0.96), tR(p.r.waist * 1.12))]),
    capsule(waist, chest, tR(p.r.waist * 1.1), tR(p.r.chest * 1.06 * breath)),
    capsule(chest, shoulderC, tR(p.r.chest * 1.06 * breath), tR(p.r.chest * 0.94)),
    capsule(shoulderC, neckBase, tR(p.r.chest * 0.72), p.r.neck * 1.6),
    capsule(neckBase, shL, p.r.neck * 1.55, p.r.deltoid * 1.05),
    capsule(neckBase, shR, p.r.neck * 1.55, p.r.deltoid * 1.05),
    capsule(shL, shR, p.r.deltoid * 0.68),
  ], 'top', chest.depth, 30, 2);

  /* ---- sinjang Dayang: mengikuti kaki, hem melebar ---- */
  if (kind === 'dayang') {
    const kneeL = P(j.knee.L); const kneeR = P(j.knee.R);
    const ankL = P(j.ankle.L); const ankR = P(j.ankle.R);
    const hipL = P(j.hip.L); const hipR = P(j.hip.R);
    const hemC = mid(ankL, ankR, 0.5);
    const midKnee = mid(kneeL, kneeR, 0.5);
    add('sinjang', [
      capsule(waist, pelvis, tR(p.r.waist * 1.12), tR(p.r.pelvis * 1.08)),
      capsule(pelvis, midKnee, tR(p.r.pelvis * 1.1), p.r.thigh * 1.78),
      capsule(midKnee, off(hemC, {x: 0, y: -1}, 0.06), p.r.thigh * 1.78, p.r.calf * 2.6),
      capsule(hipL, kneeL, p.r.thigh * 1.18, p.r.knee * 1.3),
      capsule(hipR, kneeR, p.r.thigh * 1.18, p.r.knee * 1.3),
      capsule(kneeL, off(ankL, {x: 0, y: -1}, 0.09), p.r.knee * 1.3, p.r.calf * 1.3),
      capsule(kneeR, off(ankR, {x: 0, y: -1}, 0.09), p.r.knee * 1.3, p.r.calf * 1.3),
      ellipse(off(hemC, {x: 0, y: -1}, 0.065), p.r.calf * 2.6, 0.03),
    ], 'bottom', pelvis.depth + 0.012, 31, 1);
  }

  /* ---- sarung selempang (merantau/pulang) ---- */
  if (opts.sarung) {
    const a = off(shR, {x: 0, y: 1}, 0.02);
    const b = off(waist, {x: 0, y: 1}, 0.05);
    add('sarung', [capsule(a, b, 0.045, 0.05)], 'sash', chest.depth + 0.014, 32, 2.5);
  }

  /* ---- leher kulit: dada → masuk tengkorak (tumpang 20%+) ---- */
  const headPivot = P(j.headPivot);
  const headCenter = P(j.headCenter);
  const chin = P(j.chin);
  const crown = P(j.crown);
  add('neck', [
    // Pangkal melebar ke trapezius, menyempit halus ke rahang —
    // siluet leher trapesium, bukan tabung sejajar (Bagian 8).
    capsule(off(neckBase, {x: 0, y: 1}, 0.02), neckBase, p.r.neck * 1.08, p.r.neck * 0.98),
    capsule(neckBase, headPivot, p.r.neck * 0.98, p.r.neck * 0.92),
    capsule(headPivot, headCenter, p.r.neck * 0.92, p.r.neck * 0.86),
    // Trapezius ke bahu adalah lapisan pakaian (torso), bukan kulit —
    // kapsul kulit ke bahu membuat dada tampak terbuka (cek raster QA).
  ], 'skin', neckBase.depth + 0.004, 40, 2.6);

  // Kerah: pangkal leher tertutup pakaian, bukan scoop kulit dada.
  add('collar', [
    ellipse(off(neckBase, {x: 0, y: 1}, 0.018),
      Math.max(p.r.neck * 1.7, Math.abs(shL.x - shR.x) * 0.3), 0.03),
    capsule(off(neckBase, {x: 0, y: 1}, 0.03),
      off(shoulderC, {x: 0, y: 1}, 0.01), p.r.neck * 1.55, p.r.chest * 0.62),
  ], 'top', neckBase.depth + 0.005, 41, 2.7);

  /* ---- kepala: tengkorak + rahang menyatu ---- */
  const headHalf = p.head / 2;
  const up2 = norm2({x: crown.x - chin.x, y: crown.y - chin.y});
  // Sumbu lateral layar = tegak lurus sumbu atas kepala. (Proyeksi
  // headLat mentah degenerat di profil — panjangnya nol — dan itulah
  // yang membuat fitur wajah/luka r4 melompat; foreshortening kini
  // dihitung eksplisit di scar.ts projectHeadPoint.)
  const lat2 = {x: -up2.y, y: up2.x};
  const headRx0 = headHalf * 0.85 * (kind === 'dayang' ? 0.97 : 1.02); // semi lateral
  const headRz = headHalf * 0.74; // semi kedalaman
  const yawCos = Math.cos(viewYaw * Math.PI / 180);
  const yawSin = Math.sin(viewYaw * Math.PI / 180);
  const headRx = Math.hypot(headRx0 * yawCos, headRz * yawSin); // setengah lebar layar
  const tiltDeg = Math.atan2(up2.x, -up2.y) * 180 / Math.PI;
  const jawC = off(headCenter, up2, -headHalf * 0.34);
  add('head', [
    ellipse(headCenter, headRx, headHalf, tiltDeg * Math.PI / 180),
    ellipse(jawC, headRx * (kind === 'dayang' ? 0.66 : 0.76), headHalf * 0.54, tiltDeg * Math.PI / 180),
    capsule(headPivot, jawC, p.r.neck * 1.0, headRx * 0.52),
  ], 'skin', headCenter.depth + 0.006, 41, 3);

  /* ---- rambut / sanggul / iket ---- */
  const fwdPt = P({
    x: j.headCenter.x + j.headFwd.x,
    y: j.headCenter.y + j.headFwd.y,
    z: j.headCenter.z + j.headFwd.z,
  });
  const sinAz = Math.max(-1, Math.min(1, fwdPt.x - headCenter.x));
  const cosAz = Math.max(-1, Math.min(1, fwdPt.depth - headCenter.depth));
  const backDir = Math.abs(sinAz) < 0.08
    ? {x: 0, y: 0}
    : norm2({x: sinAz, y: 0});

  if (kind === 'dayang') {
    const bunC = sector === 'belakang'
      ? off(headCenter, up2, headHalf * 0.5)
      : off(off(headCenter, up2, headHalf * 0.42), backDir, -headRx * 1.12);
    add('hairBack', [
      ellipse(bunC, headHalf * 0.62, headHalf * 0.66),
      capsule(off(headCenter, up2, headHalf * 0.45), bunC, headHalf * 0.34),
    ], 'hair', headCenter.depth + 0.005, 42, 2.9);
    // Tusuk konde emas menembus sanggul (penanda perempuan terbaca).
    add('konde', [
      capsule(off(off(bunC, up2, headHalf * 0.34), lat2, -headHalf * 0.5),
        off(off(bunC, up2, -headHalf * 0.1), lat2, headHalf * 0.42),
        headHalf * 0.055, headHalf * 0.04),
      ellipse(off(off(bunC, up2, headHalf * 0.4), lat2, -headHalf * 0.56),
        headHalf * 0.13, headHalf * 0.13),
    ], 'gold', headCenter.depth + 0.009, 46, 3.16);
    add('hairCap', [
      ellipse(off(headCenter, up2, headHalf * 0.78), headRx * 0.97, headHalf * 0.36, tiltDeg * Math.PI / 180),
      capsule(
        off(off(headCenter, up2, headHalf * 0.8), lat2, -headRx * 0.88),
        off(off(headCenter, up2, headHalf * 0.8), lat2, headRx * 0.88),
        headHalf * 0.18,
      ),
      // Rambut sisi tipis ditarik ke sanggul; telinga/giwang bebas.
      capsule(
        off(off(headCenter, up2, headHalf * 0.6), lat2, -headRx * 0.98),
        off(off(headCenter, up2, headHalf * 0.3), lat2, -headRx * 0.94),
        headHalf * 0.1,
      ),
      capsule(
        off(off(headCenter, up2, headHalf * 0.6), lat2, headRx * 0.98),
        off(off(headCenter, up2, headHalf * 0.3), lat2, headRx * 0.94),
        headHalf * 0.1,
      ),
    ], 'hair', headCenter.depth + 0.0075, 44, 3.1);
  } else if (kind === 'sangkuriang') {
    const iketShift = opts.iketShift ?? 0;
    // Pita iket di atas garis rambut: dahi + luka (b=0,46) bebas.
    const bandC = off(headCenter, up2, headHalf * (0.82 + iketShift));
    const knot = off(off(bandC, lat2, headRx * 0.98), up2, headHalf * 0.06);
    add('hairCap', [
      ellipse(off(headCenter, up2, headHalf * 0.92), headRx * 1.0, headHalf * 0.2, tiltDeg * Math.PI / 180),
    ], 'hair', headCenter.depth + 0.0075, 44, 3.1);
    add('iket', [
      capsule(
        off(off(bandC, up2, -headHalf * 0.08), lat2, -headRx * 1.0),
        off(bandC, up2, headHalf * 0.08), headHalf * 0.21),
      capsule(
        off(bandC, up2, headHalf * 0.08),
        off(off(bandC, up2, -headHalf * 0.08), lat2, headRx * 1.0), headHalf * 0.21),
      ellipse(knot, headHalf * 0.28, headHalf * 0.22),
      capsule(knot, off(off(knot, up2, -headHalf * 0.5),
        lat2, headRx * 0.3 + Math.sin(opts.clothSway ?? 0) * headHalf * 0.35),
        headHalf * 0.11, headHalf * 0.08),
    ], 'iket', headCenter.depth + 0.0085, 45, 3.15);
  } else {
    const tuft = off(headCenter, up2, headHalf * 1.04);
    add('hairCap', [
      ellipse(off(headCenter, up2, headHalf * 0.72), headRx * 1.05, headHalf * 0.36, tiltDeg * Math.PI / 180),
      ellipse(tuft, headHalf * 0.27, headHalf * 0.31),
      capsule(off(headCenter, up2, headHalf * 0.85), tuft, headHalf * 0.16),
    ], 'hair', headCenter.depth + 0.0075, 44, 3.1);
  }

  layers.sort((a, b) => (a.band - b.band) || (a.depth - b.depth) || (a.order - b.order));
  const maskPrims = layers.flatMap((l) => l.prims);

  return {
    kind,
    joints: j,
    layers,
    maskPrims,
    sockets,
    handDir: handDirs,
    armBand: armBands,
    armDepth: armDepths,
    aoSpots: [
      // Bayangan dagu ke leher + ketiak + pergelangan kaki (kontak).
      {c: off(neckBase, {x: 0, y: 1}, 0.01), rx: p.r.neck * 1.15, ry: 0.02, alpha: 0.24},
      {c: off(shL, {x: 0, y: 1}, 0.04), rx: 0.026, ry: 0.038, alpha: 0.1},
      {c: off(shR, {x: 0, y: 1}, 0.04), rx: 0.026, ry: 0.038, alpha: 0.1},
      {c: P(j.ankle.L), rx: 0.026, ry: 0.016, alpha: 0.16},
      {c: P(j.ankle.R), rx: 0.026, ry: 0.016, alpha: 0.16},
    ],
    contacts: [],
    // Profil sejati (cosAz sampai -0,55) wajah sisi tetap tampil;
    // ambang lama -0,25 mengosongkan wajah 3A/3C/8A (audit).
    faceVisible: cosAz > -0.55 && sector !== 'belakang',
    sector,
    meta: {sector},
    bounds: figureBounds(maskPrims),
    head: {
      center: headCenter, pivot: headPivot, chin, crown,
      up: up2, lat: lat2, sinAz, cosAz,
      rx: headRx, ry: headHalf, tiltDeg,
      frame: {
        center: headCenter, up: up2, lat: lat2,
        rx: headRx0, rz: headRz, ry: headHalf, sinAz, cosAz,
      },
      neckBase, shoulderL: shL, shoulderR: shR, chest,
    },
    anchors: {
      pelvis, waist, chest, shoulderC, neckBase,
      hipL: P(j.hip.L), hipR: P(j.hip.R),
      kneeL: P(j.knee.L), kneeR: P(j.knee.R),
      ankleL: P(j.ankle.L), ankleR: P(j.ankle.R),
      elbowL: P(j.elbow.L), elbowR: P(j.elbow.R),
    },
    handTip,
    wrist: wrist2,
    handJoints,
  };
};


/**
 * SATU PINTU figur ronde 6: manusia/jin/ayam/Tumang/burung + properti
 * pegang menyatu. Pose tangan otomatis menyesuaikan properti bila
 * scene tidak menentukan handL/handR sendiri.
 */
export const buildFigure = (
  kind: Kind, pose: Pose, viewYaw: number, opts: BodyOptions = {},
): Figure => {
  const resolved: BodyOptions = {...opts};
  for (const spec of opts.heldProps ?? []) {
    const sides: Side[] = spec.hand === 'both' ? ['L', 'R']
      : [spec.hand ?? 'R'];
    for (const s of sides) {
      const key = s === 'L' ? 'handL' : 'handR';
      if (resolved[key] === undefined) resolved[key] = handPoseForProp(spec, s);
    }
  }
  const base = isHumanoid(kind) && !isJin(kind)
    ? buildBody(kind, pose, viewYaw, resolved)
    : buildCreature(kind, pose, viewYaw, resolved);
  if (!opts.heldProps?.length) return base;
  const props = buildHeldProps(base, opts.heldProps, viewYaw, resolved);
  const layers = [...base.layers, ...props.layers]
    .sort((a, b) => (a.band - b.band) || (a.depth - b.depth) || (a.order - b.order));
  const maskPrims = layers.flatMap((l) => l.prims);
  return {
    ...base,
    layers,
    maskPrims,
    aoSpots: [...base.aoSpots, ...props.aoSpots],
    contacts: [...base.contacts, ...props.contacts],
    meta: {...base.meta, heldProps: opts.heldProps.map((p) => p.kind).join(',')},
    bounds: figureBounds(maskPrims),
  };
};
