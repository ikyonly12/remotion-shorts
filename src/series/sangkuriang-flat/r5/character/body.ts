/**
 * KONSTRUKSI TUBUH RONDE 5 — basis ronde 4, perbaikan Bagian 8:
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
  PROPORTIONS, computeJoints, project, torsoRadius,
  type Joints, type Kind, type Pose, type Side, type Vec2, type Vec3,
} from './skeleton';
import {capsule, ellipse, type Prim} from './sdf';
import {buildHand, type HandPoseDef, type HandShape} from './hand';
import type {HeadFrame} from './scar';

export type {HandShape};

export type LayerFill = 'skin' | 'top' | 'bottom' | 'hair' | 'sash' | 'iket';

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

export type Body = {
  joints: Joints;
  layers: Layer[];
  /** Semua primitif gabungan — masker alfa untuk gate D5. */
  maskPrims: Prim[];
  head: HeadInfo;
  anchors: Record<string, Vec2>;
  handTip: Record<Side, Vec2>;
  wrist: Record<Side, Vec2>;
  /** Sendi jari/ibu jari layar untuk garis buku jari painter. */
  handJoints: Record<Side, {fingers: Vec2[][]; thumb: Vec2[]}>;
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
  kind: Kind, pose: Pose, viewYaw: number, opts: BodyOptions = {},
): Body => {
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
  const tR = (r: number) => torsoRadius(r, viewYaw);

  /* ---- kaki + lengan per sisi (kedalaman menentukan urutan) ---- */
  const handTip = {} as Record<Side, Vec2>;
  const wrist2 = {} as Record<Side, Vec2>;
  const handJoints = {} as Body['handJoints'];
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
    const longSleeve = kind === 'sangkuriang' && !opts.sleeveRolled;
    add(`sleeve${s}`, longSleeve
      ? [
          ellipse(shoulder, p.r.deltoid * 1.02, p.r.deltoid * 1.12),
          capsule(shoulder, elbow, p.r.upperArm * 1.16, p.r.elbow * 1.24),
          capsule(elbow, wrist, p.r.forearm * 1.24, p.r.wrist * 1.55),
        ]
      : [
          ellipse(shoulder, p.r.deltoid * 1.02, p.r.deltoid * 1.12),
          capsule(shoulder, elbow, p.r.upperArm * 1.16, p.r.elbow * 1.26),
          capsule(elbow, foreMid, p.r.forearm * 1.3, p.r.forearm * 1.34),
          ellipse(foreMid, p.r.forearm * 1.34, p.r.forearm * 0.85),
        ], 'top', armDepth + 0.015, 20, armBand);
    if (!longSleeve) {
      add(`forearm${s}`, [
        capsule(mid(elbow, wrist, 0.42), wrist, p.r.forearm, p.r.wrist),
      ], 'skin', armDepth + 0.016, 21, armBand + 0.05);
    }
    const handDir2 = {x: tip.x - wrist.x, y: tip.y - wrist.y};
    const handBuilt = buildHand(wrist, handDir2,
      (s === 'L' ? opts.handL : opts.handR) ?? 'santai', p.hand, s);
    handJoints[s] = {fingers: handBuilt.fingerJoints, thumb: handBuilt.thumbJoints};
    add(`hand${s}`, handBuilt.prims,
      'skin', wrist.depth + 0.017, 22, armBand + 0.1);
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
    capsule(off(neckBase, {x: 0, y: 1}, 0.03), neckBase, p.r.neck * 1.38, p.r.neck * 1.12),
    capsule(neckBase, headPivot, p.r.neck * 1.12, p.r.neck * 1.0),
    capsule(headPivot, headCenter, p.r.neck * 1.0, p.r.neck * 0.92),
    // Trapezius ke bahu adalah lapisan pakaian (torso), bukan kulit —
    // kapsul kulit ke bahu membuat dada tampak terbuka (cek raster QA).
  ], 'skin', neckBase.depth + 0.004, 40, 2.6);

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
    ellipse(jawC, headRx * (kind === 'dayang' ? 0.74 : 0.82), headHalf * 0.56, tiltDeg * Math.PI / 180),
    capsule(headPivot, jawC, p.r.neck * 1.05, headRx * 0.62),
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
    const bunC = off(off(headCenter, up2, headHalf * 0.3), backDir, -headRx * 1.02);
    add('hairBack', [
      ellipse(bunC, headHalf * 0.5, headHalf * 0.54),
      capsule(off(headCenter, up2, headHalf * 0.4), bunC, headHalf * 0.3),
    ], 'hair', headCenter.depth + 0.005, 42, 2.9);
    add('hairCap', [
      ellipse(off(headCenter, up2, headHalf * 0.7), headRx * 0.99, headHalf * 0.42, tiltDeg * Math.PI / 180),
      capsule(
        off(off(headCenter, up2, headHalf * 0.72), lat2, -headRx * 0.9),
        off(off(headCenter, up2, headHalf * 0.72), lat2, headRx * 0.9),
        headHalf * 0.22,
      ),
      // Rambut sisi ditarik ke sanggul (bukan beret datar).
      capsule(
        off(off(headCenter, up2, headHalf * 0.55), lat2, -headRx * 1.0),
        off(off(headCenter, up2, headHalf * 0.14), lat2, -headRx * 0.96),
        headHalf * 0.13,
      ),
      capsule(
        off(off(headCenter, up2, headHalf * 0.55), lat2, headRx * 1.0),
        off(off(headCenter, up2, headHalf * 0.14), lat2, headRx * 0.96),
        headHalf * 0.13,
      ),
    ], 'hair', headCenter.depth + 0.0075, 44, 3.1);
  } else if (kind === 'sangkuriang') {
    const iketShift = opts.iketShift ?? 0;
    const bandC = off(headCenter, up2, headHalf * (0.6 + iketShift));
    const knot = off(off(bandC, lat2, headRx * 0.98), up2, headHalf * 0.08);
    add('hairCap', [
      ellipse(off(headCenter, up2, headHalf * 0.8), headRx * 1.03, headHalf * 0.28, tiltDeg * Math.PI / 180),
    ], 'hair', headCenter.depth + 0.0075, 44, 3.1);
    add('iket', [
      capsule(
        off(off(bandC, up2, -headHalf * 0.1), lat2, -headRx * 1.02),
        off(bandC, up2, headHalf * 0.1), headHalf * 0.3),
      capsule(
        off(bandC, up2, headHalf * 0.1),
        off(off(bandC, up2, -headHalf * 0.1), lat2, headRx * 1.02), headHalf * 0.3),
      ellipse(knot, headHalf * 0.34, headHalf * 0.27),
      capsule(knot, off(off(knot, up2, -headHalf * 0.58),
        lat2, headRx * 0.3 + Math.sin(opts.clothSway ?? 0) * headHalf * 0.35),
        headHalf * 0.14, headHalf * 0.1),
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
    joints: j,
    layers,
    maskPrims,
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
