/**
 * KONSTRUKSI TUBUH RONDE 4 (D2.3–D2.6, D3): dari skeleton jadi lapisan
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

export type HandShape = 'open' | 'grip' | 'point' | 'fist';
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
  handL?: HandShape;
  handR?: HandShape;
  sleeveRolled?: boolean;
  sarung?: boolean;
};

export type HeadInfo = {
  center: Vec2; pivot: Vec2; chin: Vec2; crown: Vec2;
  up: Vec2; lat: Vec2;
  /** Arah hadap: sinAz = komponen layar x (-1..1), cosAz = ke kamera. */
  sinAz: number; cosAz: number;
  rx: number; ry: number; tiltDeg: number;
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
};

const mid = (a: Vec2, b: Vec2, t = 0.5): Vec2 =>
  ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const norm2 = (a: Vec2): Vec2 => {
  const l = Math.hypot(a.x, a.y) || 1;
  return {x: a.x / l, y: a.y / l};
};
const perp = (a: Vec2): Vec2 => ({x: -a.y, y: a.x});
const off = (a: Vec2, d: Vec2, s: number): Vec2 => ({x: a.x + d.x * s, y: a.y + d.y * s});

/** Tangan terbaca: telapak + 4 jari + ibu jari, varian genggam/tunjuk. */
const handPrims = (
  wrist: Vec2, dirRaw: Vec2, shape: HandShape, handLen: number, side: Side,
): Prim[] => {
  const dir = norm2(dirRaw);
  const sideV = perp(dir);
  const palmEnd = off(wrist, dir, handLen * 0.52);
  const prims: Prim[] = [capsule(off(wrist, dir, -handLen * 0.12), palmEnd, 0.021, 0.02)];
  const fingerLen = [0.42, 0.48, 0.44, 0.34];
  for (let i = 0; i < 4; i++) {
    const spread = (i - 1.5) * 0.011;
    const base = off(palmEnd, sideV, spread);
    if (shape === 'grip' || shape === 'fist') {
      const knuckle = off(base, dir, handLen * 0.2);
      const tip = off(off(knuckle, dir, -handLen * 0.05), sideV, spread * -0.4);
      prims.push(capsule(base, knuckle, 0.0085, 0.0075));
      prims.push(capsule(knuckle, tip, 0.0075, 0.0065));
    } else if (shape === 'point' && i !== 1) {
      const knuckle = off(base, dir, handLen * 0.16);
      prims.push(capsule(base, knuckle, 0.0085, 0.007));
      prims.push(capsule(knuckle, off(knuckle, dir, -handLen * 0.04), 0.007, 0.006));
    } else {
      const fan = shape === 'open' ? spread * 1.5 : spread * 0.5;
      const tip = off(off(base, dir, handLen * fingerLen[i]), sideV, fan);
      const midJ = off(off(base, dir, handLen * fingerLen[i] * 0.55), sideV, fan * 0.5);
      prims.push(capsule(base, midJ, 0.0085, 0.0075));
      prims.push(capsule(midJ, tip, 0.0075, 0.0058));
    }
  }
  const thumbBase = off(off(wrist, dir, handLen * 0.22), sideV, (side === 'L' ? -1 : 1) * 0.016);
  const thumbTip = shape === 'grip' || shape === 'fist'
    ? off(off(thumbBase, dir, handLen * 0.3), sideV, (side === 'L' ? 1 : -1) * 0.012)
    : off(off(thumbBase, dir, handLen * 0.34), sideV, (side === 'L' ? -1 : 1) * 0.014);
  prims.push(capsule(thumbBase, thumbTip, 0.009, 0.007));
  return prims;
};

/** Telapak kaki: tumit → ujung jari + bantalan jari, menapak terbaca. */
const footPrims = (ankle: Vec2, heel: Vec2, toe: Vec2): Prim[] => [
  capsule(ankle, heel, 0.019, 0.015),
  capsule(heel, toe, 0.016, 0.011),
  ellipse(toe, 0.014, 0.01),
];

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
    add(`hand${s}`,
      handPrims(wrist, handDir2, (s === 'L' ? opts.handL : opts.handR) ?? 'open', p.hand, s),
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
    capsule(off(neckBase, {x: 0, y: 1}, 0.035), headPivot, p.r.neck * 1.18, p.r.neck),
    capsule(headPivot, headCenter, p.r.neck, p.r.neck * 0.9),
  ], 'skin', neckBase.depth + 0.004, 40, 2.6);

  /* ---- kepala: tengkorak + rahang menyatu ---- */
  const headHalf = p.head / 2;
  const up2 = norm2({x: crown.x - chin.x, y: crown.y - chin.y});
  const latRaw = P({
    x: j.headCenter.x + j.headLat.x * 0.1,
    y: j.headCenter.y + j.headLat.y * 0.1,
    z: j.headCenter.z + j.headLat.z * 0.1,
  });
  const lat2 = norm2({x: latRaw.x - headCenter.x, y: latRaw.y - headCenter.y});
  const yawCos = Math.abs(Math.cos(viewYaw * Math.PI / 180));
  const headRx = headHalf * (0.72 + 0.13 * yawCos) * (kind === 'dayang' ? 0.97 : 1.02);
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
    const bandC = off(headCenter, up2, headHalf * 0.6);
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
      capsule(knot, off(off(knot, up2, -headHalf * 0.58), lat2, headRx * 0.3), headHalf * 0.14, headHalf * 0.1),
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
  };
};
