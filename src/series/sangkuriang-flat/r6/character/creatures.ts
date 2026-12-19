/**
 * MAKHLUK RONDE 6 — jin 3 arketipe folklor + ayam + Tumang + burung,
 * semuanya kartu 2,5D yang sama dengan manusia (kritik ronde 5: jin/
 * ayam tidak boleh 3D, properti pegang tidak boleh 3D).
 *
 * Jin memakai skeleton humanoid yang sama (pose preset, socket
 * pergelangan, sandwich jari berlaku persis) dengan proporsi arketipe
 * riset bentuk §6: guriang pekerja kurus lengan panjang pangkal kabut,
 * Buta Hejo raksasa hijau kusam, ipri ekor ular. Ayam/Tumang/burung
 * dibangun dari titik 3D lokal yang diproyeksikan viewYaw yang sama,
 * jadi depan/¾/profil/belakang konsisten dari satu konstruksi.
 *
 * Sektor belakang: tidak ada wajah/mata/paruh/detail depan — hanya
 * rambut/punggung/ekor. Cutout opak (painter alphaTest), rim hanya
 * kontur luar, AO kontak di grip/kaki/palang.
 */
import {
  PROPORTIONS, computeJoints, project,
  type JinKind, type Kind, type Pose, type Side, type Vec2, type Vec3,
} from './skeleton';
import {capsule, ellipse, type Prim} from './sdf';
import {buildHand} from './hand';
import {
  figureBounds, viewSector,
  type BodyOptions, type Figure, type Layer,
} from './body';

/* ---------------- util ---------------- */
const mid = (a: Vec2, b: Vec2, t = 0.5): Vec2 =>
  ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const norm2 = (a: Vec2): Vec2 => {
  const l = Math.hypot(a.x, a.y) || 1;
  return {x: a.x / l, y: a.y / l};
};
const off = (a: Vec2, d: Vec2, s: number): Vec2 =>
  ({x: a.x + d.x * s, y: a.y + d.y * s});
const seeded = (seed: number) => {
  let s = ((seed + 11) * 2654435761) >>> 0 || 1;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

type Adder = (
  id: string, prims: Prim[], fill: Layer['fill'], depth: number,
  order: number, band: number, detail?: string, glow?: boolean,
) => void;
const makeAdder = (layers: Layer[]): Adder =>
  (id, prims, fill, depth, order, band, detail, glow) =>
    layers.push({id, prims, fill, depth, order, band, detail, glow});

const emptyHands = (): Figure['handJoints'] => ({
  L: {fingers: [], thumb: []}, R: {fingers: [], thumb: []},
});

/* ================================================================== */
/* JIN — 3 arketipe di skeleton yang sama                              */
/* ================================================================== */

const buildJin = (
  kind: JinKind, pose: Pose, viewYaw: number, opts: BodyOptions,
): Figure => {
  const p = PROPORTIONS[kind];
  const j = computeJoints(kind, pose);
  const P = (pt: Vec3) => project(pt, viewYaw);
  const layers: Layer[] = [];
  const add = makeAdder(layers);
  const rnd = seeded(opts.seed ?? 3);
  const sector = viewSector(viewYaw);
  const back = sector === 'belakang';
  const eyeGlow = opts.eyeGlow ?? 0.65;

  const pelvis = P(j.pelvis);
  const waist = P(j.waist);
  const chest = P(j.chest);
  const shoulderC = P(j.shoulderC);
  const neckBase = P(j.neckBase);
  const headCenter = P(j.headCenter);
  const headHalf = p.head / 2;
  const yawCos = Math.cos(viewYaw * Math.PI / 180);
  const yawSin = Math.sin(viewYaw * Math.PI / 180);
  const headRx = Math.hypot(headHalf * 0.82 * yawCos, headHalf * 0.7 * yawSin);
  const fwdPt = P({
    x: j.headCenter.x + j.headFwd.x, y: j.headCenter.y,
    z: j.headCenter.z + j.headFwd.z,
  });
  const sinAz = Math.max(-1, Math.min(1, fwdPt.x - headCenter.x));
  const cosAz = Math.max(-1, Math.min(1, fwdPt.depth - headCenter.depth));

  const handTip = {} as Record<Side, Vec2>;
  const wrist2 = {} as Record<Side, Vec2>;
  const sockets = {} as Record<Side, Vec2>;
  const handDirs = {} as Record<Side, Vec2>;
  const armBands = {} as Record<Side, number>;
  const armDepths = {} as Record<Side, number>;
  const handJoints = emptyHands();

  /* ---- badan bawah per arketipe ---- */
  let fadeBaseH = 0;
  let tailSegments = 0;
  if (kind === 'jin-guriang') {
    // Pangkal kabut: torso meruncing lalu scallop kabut opak menurun
    // sampai menyentuh tanah — tanpa kaki jelas (lelembut).
    fadeBaseH = 0.3;
    const mist: Prim[] = [
      capsule(waist, {x: pelvis.x, y: -0.36}, p.r.waist * 1.1, p.r.pelvis * 0.95),
      capsule({x: pelvis.x, y: -0.36}, {x: pelvis.x, y: -0.05},
        p.r.pelvis * 0.95, p.r.pelvis * 0.72),
      ellipse({x: pelvis.x, y: -0.055}, p.r.pelvis * 1.05, 0.05),
    ];
    // Juntai kabut tidak beraturan ke tanah (kontak, bukan melayang,
    // bukan cincin scallop bertumpuk seperti balutan mumi).
    for (let i = -3; i <= 3; i++) {
      const sway = Math.sin(i * 1.9 + (opts.seed ?? 0)) * 0.03;
      mist.push(capsule(
        {x: pelvis.x + i * 0.02, y: -0.24 - Math.abs(i) * 0.01},
        {x: pelvis.x + i * 0.038 + sway, y: -0.012},
        0.034 - Math.abs(i) * 0.004, 0.014));
    }
    add('mistBase', mist, 'mist', pelvis.depth, 8, 0.4, 'kabut-pangkal');
  } else if (kind === 'jin-ipri') {
    // Ekor ular: rantai segmen meruncing S-curve dari pelvis ke
    // gulungan di tanah; sisik = detail painter ruang objek.
    const pts: Vec2[] = [];
    const N = 16;
    tailSegments = N;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const sway = Math.sin(t * 5.2 + (opts.seed ?? 0)) * 0.13 * t
        + (opts.action?.name === 'melata'
          ? Math.sin((opts.action.phase ?? 0) * Math.PI * 2 + t * 6) * 0.05 * t : 0);
      pts.push({
        x: pelvis.x + sway + t * t * 0.16 * (yawSin >= 0 ? 1 : -1),
        y: pelvis.y + (0 - pelvis.y) * Math.pow(t, 1.25) - 0.02,
      });
    }
    const tail: Prim[] = [];
    for (let i = 0; i < N; i++) {
      const r0 = 0.092 * (1 - i / N * 0.8);
      const r1 = 0.092 * (1 - (i + 1) / N * 0.8);
      tail.push(capsule(pts[i], pts[i + 1], r0, r1));
    }
    // Gulungan ujung ekor di tanah.
    tail.push(ellipse({x: pts[N].x + 0.06, y: -0.04}, 0.11, 0.042));
    tail.push(ellipse({x: pts[N].x + 0.03, y: -0.06}, 0.06, 0.028));
    layers.push({
      id: 'tail', prims: tail, fill: 'scale', depth: pelvis.depth,
      order: 8, band: 0.4, detail: 'sisik-ular', detailPts: pts,
    });
  } else {
    // Buta Hejo: kaki pendek kekar + telapak besar menapak.
    for (const s of ['L', 'R'] as Side[]) {
      const hip = P(j.hip[s]); const knee = P(j.knee[s]);
      const ankle = P(j.ankle[s]); const toe = P(j.toe[s]); const heel = P(j.heel[s]);
      add(`leg${s}`, [
        capsule(hip, knee, p.r.thigh, p.r.knee),
        capsule(knee, ankle, p.r.knee, p.r.calf),
        capsule(heel, toe, 0.032, 0.024),
        ellipse(toe, 0.03, 0.02),
      ], 'skin', hip.depth, 10, 0, 'kulit-buta');
    }
  }

  /* ---- lengan + tangan (socket sama seperti manusia) ---- */
  for (const s of ['L', 'R'] as Side[]) {
    const shoulder = P(j.shoulder[s]);
    const elbow = P(j.elbow[s]);
    const wrist = P(j.wrist[s]);
    const tip = P(j.fingertip[s]);
    handTip[s] = tip;
    wrist2[s] = wrist;
    const armDepth = (shoulder.depth + elbow.depth + wrist.depth) / 3;
    const armBand = armDepth < chest.depth - 0.025 ? 1.5 : 3.2;
    armBands[s] = armBand;
    armDepths[s] = armDepth;
    add(`arm${s}`, [
      ellipse(shoulder, p.r.deltoid, p.r.deltoid * 1.1),
      capsule(shoulder, elbow, p.r.upperArm, p.r.elbow),
      capsule(elbow, wrist, p.r.forearm, p.r.wrist),
    ], 'skin', armDepth + 0.015, 20, armBand,
    kind === 'jin-buta' ? 'kulit-buta' : 'kulit-jin');
    const hd = norm2({x: tip.x - wrist.x, y: tip.y - wrist.y});
    handDirs[s] = hd;
    sockets[s] = off(wrist, hd, p.hand * 0.3);
    const handBuilt = buildHand(wrist, {x: tip.x - wrist.x, y: tip.y - wrist.y},
      (s === 'L' ? opts.handL : opts.handR) ?? 'santai', p.hand, s);
    handJoints[s] = {fingers: handBuilt.fingerJoints, thumb: handBuilt.thumbJoints};
    add(`palm${s}`, handBuilt.palmPrims, 'skin', wrist.depth + 0.016, 22, armBand + 0.08);
    add(`fingers${s}`, handBuilt.fingerPrims, 'skin', wrist.depth + 0.018, 23, armBand + 0.14);
  }

  /* ---- torso per arketipe ---- */
  const shL = P(j.shoulder.L);
  const shR = P(j.shoulder.R);
  if (kind === 'jin-buta') {
    add('torso', [
      capsule(pelvis, waist, p.r.pelvis, p.r.waist),
      ellipse(mid(waist, chest, 0.35), p.r.waist * 1.12, 0.11), // perut masif
      capsule(waist, chest, p.r.waist * 1.05, p.r.chest),
      capsule(chest, shoulderC, p.r.chest, p.r.chest * 0.9),
      capsule(shoulderC, neckBase, p.r.chest * 0.8, p.r.neck * 1.7),
      capsule(neckBase, shL, p.r.neck * 1.9, p.r.deltoid),
      capsule(neckBase, shR, p.r.neck * 1.9, p.r.deltoid),
      capsule(shL, shR, p.r.deltoid * 0.85),
    ], 'top', chest.depth, 30, 2, 'kulit-buta');
    // Kain pinggang compang-camping.
    add('sash', [ellipse(off(waist, {x: 0, y: 1}, 0.05),
      p.r.waist * 1.18, 0.038)],
    'sash', chest.depth + 0.01, 31, 2.2, 'kain-compang');
  } else {
    add('torso', [
      capsule(off(pelvis, {x: 0, y: 1}, 0.01), waist, p.r.pelvis * 0.98, p.r.waist * 1.1),
      capsule(waist, chest, p.r.waist * 1.1, p.r.chest),
      capsule(chest, shoulderC, p.r.chest, p.r.chest * 0.88),
      capsule(shoulderC, neckBase, p.r.chest * 0.7, p.r.neck * 1.6),
      capsule(neckBase, shL, p.r.neck * 1.5, p.r.deltoid),
      capsule(neckBase, shR, p.r.neck * 1.5, p.r.deltoid),
      capsule(shL, shR, p.r.deltoid * 0.65),
    ], 'top', chest.depth, 30, 2, 'kulit-jin');
    add('sash', [ellipse(off(waist, {x: 0, y: 1}, 0.04),
      p.r.waist * 1.24, 0.03)],
    'sash', chest.depth + 0.01, 31, 2.2, 'kain-compang');
  }

  /* ---- leher + kepala (visual diperbesar: audit jin tanpa kepala) ---- */
  const headHalfV = headHalf * (kind === 'jin-buta' ? 1.5 : 1.32);
  const headRxV = headRx * (kind === 'jin-buta' ? 1.45 : 1.3);
  const headCV = {x: headCenter.x, y: headCenter.y - headHalf * 0.34};
  add('neck', [
    capsule(off(neckBase, {x: 0, y: 1}, 0.025), headCV,
      p.r.neck * 1.25, p.r.neck * 0.95),
  ], 'skin', neckBase.depth + 0.004, 40, 2.6);
  const jawC = off(headCV, {x: sinAz * headRxV * 0.32, y: headHalfV * 0.42}, 1);
  add('head', [
    ellipse(headCV, headRxV, headHalfV),
    ellipse(jawC, headRxV * 0.72, headHalfV * 0.52),
  ], 'skin', headCenter.depth + 0.006, 41, 3,
  kind === 'jin-buta' ? 'kulit-buta' : 'kulit-jin');

  /* ---- rambut / alis / mata (belakang: rambut menutup, nol wajah) ---- */
  let eyeCount = 0;
  if (kind === 'jin-buta') {
    add('hairCap', [
      ellipse(off(headCV, {x: 0, y: -1}, headHalfV * 0.8),
        headRxV * 0.82, headHalfV * 0.36),
      // Jambul kasar di puncak.
      capsule(off(headCV, {x: 0, y: -headHalfV * 0.95}, 1),
        off(headCV, {x: headRxV * 0.3, y: -headHalfV * 1.3}, 1),
        headHalfV * 0.16, headHalfV * 0.06),
    ], 'hair', headCenter.depth + 0.008, 44, 3.1, 'rambut-jin');
    if (!back) {
      // Alis menonjol + taring kecil terbaca.
      add('brow', [capsule(
        off(headCV, {x: -headRxV * 0.78, y: -headHalfV * 0.2}, 1),
        off(headCV, {x: headRxV * 0.78, y: -headHalfV * 0.2}, 1),
        headHalfV * 0.2)], 'hair', headCenter.depth + 0.009, 45, 3.12);
      add('fang', [
        capsule(off(jawC, {x: -headRxV * 0.42, y: headHalfV * 0.34}, 1),
          off(jawC, {x: -headRxV * 0.42, y: -headHalfV * 0.02}, 1), 0.007, 0.002),
        capsule(off(jawC, {x: headRxV * 0.42, y: headHalfV * 0.34}, 1),
          off(jawC, {x: headRxV * 0.42, y: -headHalfV * 0.02}, 1), 0.007, 0.002),
      ], 'clothWhite', headCenter.depth + 0.009, 46, 3.13);
    }
  } else {
    // Rambut panjang BELAH TENGAH: juntai di sisi kepala, wajah
    // (mata/hidung/mulut) bebas terbaca (audit kepala terpotong).
    const strands: Prim[] = [
      ellipse(off(headCV, {x: 0, y: -1}, headHalfV * 0.68),
        headRxV * 1.02, headHalfV * 0.48),
    ];
    const hairLen = (kind === 'jin-guriang' ? 0.3 : 0.24)
      * (0.85 + rnd() * 0.3);
    for (const i of [-3, -2, -1, 1, 2, 3]) {
      const x0 = headCV.x + i * headRxV * 0.34;
      const swayX = Math.sin(i * 1.7 + (opts.seed ?? 0)) * 0.02
        + (opts.clothSway ?? 0) * 0.05 + Math.sign(i) * 0.015;
      strands.push(capsule(
        {x: x0, y: headCV.y - headHalfV * 0.62},
        {x: x0 + swayX, y: headCV.y + hairLen * (1 - Math.abs(i) * 0.08)},
        headHalfV * 0.16, headHalfV * 0.05));
    }
    if (back) {
      // Belakang: massa rambut penuh menutup kepala+punggung atas.
      strands.push(ellipse(
        {x: headCV.x, y: headCV.y + hairLen * 0.32},
        headRxV * 1.15, hairLen * 0.55));
    }
    add('hairBack', strands, 'hair', headCenter.depth + 0.008, 44, 3.1, 'rambut-jin');
  }
  if (!back) {
    // Wajah makhluk terbaca: hidung + mulut gelap di bawah mata.
    const cx0 = headCV.x + sinAz * headRxV * 0.38;
    add('wajahJin', [
      capsule({x: cx0, y: headCV.y - headHalfV * 0.05},
        {x: cx0 + sinAz * headRxV * 0.22, y: headCV.y + headHalfV * 0.34},
        headHalfV * 0.09, headHalfV * 0.07),
      capsule({x: cx0 - headRxV * 0.3, y: headCV.y + headHalfV * 0.62},
        {x: cx0 + headRxV * 0.3, y: headCV.y + headHalfV * 0.62},
        headHalfV * 0.07, headHalfV * 0.07),
    ], 'sash', headCenter.depth + 0.0095, 46, 3.14);
  }
  if (!back && eyeGlow > 0.02) {
    // Dua mata pucat terbaca (bukan titik hilang); profil = satu.
    const eyes: Prim[] = [];
    const eyeY = headCV.y - headHalfV * 0.12;
    const spread = headRxV * 0.44 * Math.max(0.3, Math.abs(yawCos));
    const cx = headCV.x + sinAz * headRxV * 0.38;
    const sides = sector === 'profil' ? [0] : [-1, 1];
    for (const s of sides) {
      eyes.push(ellipse({x: cx + s * spread, y: eyeY},
        0.0095 + eyeGlow * 0.003, 0.007 + eyeGlow * 0.0025));
      eyeCount++;
    }
    add('eyes', eyes, 'eye', headCenter.depth + 0.01, 47, 3.2, 'mata-jin', true);
  }

  layers.sort((a, b) => (a.band - b.band) || (a.depth - b.depth) || (a.order - b.order));
  const maskPrims = layers.flatMap((l) => l.prims);
  return {
    kind, joints: j, layers, maskPrims,
    anchors: {pelvis, waist, chest, neckBase, head: headCenter},
    handTip, wrist: wrist2, sockets, handDir: handDirs,
    armBand: armBands, armDepth: armDepths, handJoints,
    aoSpots: [
      {c: off(neckBase, {x: 0, y: 1}, 0.01), rx: p.r.neck * 1.2, ry: 0.02, alpha: 0.22},
      {c: {x: pelvis.x, y: -0.03}, rx: 0.11, ry: 0.024, alpha: 0.18},
    ],
    contacts: [],
    faceVisible: !back && cosAz > -0.55,
    sector,
    meta: {
      sector, eyeCount, fadeBaseH, tailSegments,
      armReachH: p.upperArm + p.forearm + p.hand,
      headRatioH: p.head, shoulderWH: p.shoulderW,
      hasFeet: kind === 'jin-buta',
    },
    bounds: figureBounds(maskPrims),
  };
};

/* ================================================================== */
/* AYAM KAMPUNG JANTAN                                                 */
/* ================================================================== */

export type CrowPose = {
  /** Kepakan sayap 0..1 (puncak sebelum paruh membuka). */
  flap: number;
  /** Sudut sumbu leher dari horizontal: 45° diam → 100–115° berkokok. */
  neckAngleDeg: number;
  /** Bukaan paruh 0..50°. */
  beakOpenDeg: number;
  /** Dada membusung 0..1. */
  chestPuff: number;
  stage: 'diam' | 'kepak' | 'leher-naik' | 'paruh-terbuka' | 'turun';
};

/**
 * Urutan berkokok terukur: kepak sayap → dada membusung → leher
 * memanjang ke atas-belakang → paruh membuka lebar → tahan → turun.
 * Scene memicu lewat action {name:'berkokok', phase} (0..1 selama
 * kokok ±0,8 dtk); phase di luar rentang dijepit.
 */
export const crowPoseAt = (phase: number): CrowPose => {
  const t = clamp01(phase);
  const flap = Math.sin(clamp01(t / 0.24) * Math.PI);
  const neck = smooth((t - 0.18) / 0.32) * (1 - smooth((t - 0.82) / 0.18));
  const beak = smooth((t - 0.44) / 0.14) * (1 - smooth((t - 0.8) / 0.16));
  return {
    flap,
    neckAngleDeg: 48 + neck * 60, // 48 → 108°
    beakOpenDeg: beak * 44,
    chestPuff: smooth((t - 0.14) / 0.3) * (1 - smooth((t - 0.82) / 0.18)),
    stage: t < 0.18 ? 'kepak' : t < 0.44 ? 'leher-naik'
      : t < 0.8 ? 'paruh-terbuka' : 'turun',
  };
};

const buildAyam = (
  pose: Pose, viewYaw: number, opts: BodyOptions,
): Figure => {
  const layers: Layer[] = [];
  const add = makeAdder(layers);
  const sector = viewSector(viewYaw);
  const back = sector === 'belakang';
  const action = opts.action;
  const crow = action?.name === 'berkokok'
    ? crowPoseAt(action.phase ?? 0.55)
    : {flap: action?.name === 'mengibas-sayap'
        ? Math.sin(clamp01(action.phase ?? 0.5) * Math.PI) : 0,
      neckAngleDeg: 48, beakOpenDeg: 0, chestPuff: 0, stage: 'diam' as const};
  const grip = action?.name !== 'berdiri'; // default mencengkeram palang
  const rnd = seeded(opts.seed ?? 5);
  const combTeeth = 5 + Math.floor(rnd() * 3); // 5–7 gerigi

  // Titik 3D lokal: x lateral, y atas, z depan (arah hadap ayam).
  const P3 = (x: number, y: number, z: number) => project({x, y, z}, viewYaw);
  const breath = (pose.breath ?? 0.5) * 0.012;
  const chestPuff = crow.chestPuff * 0.045;
  const bodyC = P3(0, 0.5 + breath, -0.04);
  const chestPt = P3(0, 0.6 + breath, 0.17 + chestPuff);
  const tailBase = P3(0, 0.6, -0.3);
  const neckBase = P3(0, 0.64 + breath, 0.15 + chestPuff);
  const neckAng = crow.neckAngleDeg * Math.PI / 180;
  const neckLen = 0.27 + crow.chestPuff * 0.03;
  const head3 = {
    x: 0,
    y: neckBase.y * -1 + Math.sin(neckAng) * neckLen,
    z: 0.15 + chestPuff + Math.cos(neckAng) * neckLen,
  };
  const head = P3(head3.x, head3.y, head3.z);
  // Arah paruh: tegak lurus sumbu leher menghadap depan-atas saat kokok.
  const beakAng = neckAng - Math.PI / 2 + 0.25;
  const beakDir3 = {y: Math.sin(beakAng + Math.PI / 2) * 0.4 + 0.25,
    z: Math.cos(neckAng - 0.9)};
  const beakTip = P3(0, head3.y + beakDir3.y * 0.11, head3.z + beakDir3.z * 0.11);

  /* ---- ekor sickle: 2 bulu utama melengkung 120–160° + coverts ---- */
  const sickleArcDeg = 142;
  for (const sx of [-0.035, 0.035]) {
    const pts: Vec2[] = [];
    const N = 10;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const a = (30 + t * sickleArcDeg) * Math.PI / 180;
      const r = 0.44 * (0.3 + t * 0.7);
      pts.push(P3(sx, 0.58 + Math.sin(a) * r * 0.92, -0.34 - Math.cos(a) * r * 0.6));
    }
    const prims: Prim[] = [];
    for (let i = 0; i < N; i++) {
      prims.push(capsule(pts[i], pts[i + 1],
        0.042 * (1 - i / N * 0.5), 0.042 * (1 - (i + 1) / N * 0.5)));
    }
    layers.push({
      id: `sickle${sx < 0 ? 'L' : 'R'}`, prims, fill: 'featherDark',
      depth: tailBase.depth - 0.05, order: 5, band: 0.4,
      detail: 'bulu-sickle', detailPts: pts,
    });
  }
  add('tailCoverts', [
    ellipse(P3(0, 0.62, -0.34), 0.1, 0.13, 0.5),
    ellipse(P3(0, 0.56, -0.38), 0.085, 0.11, 0.7),
  ], 'feather', tailBase.depth - 0.04, 6, 0.45, 'bulu-ekor');

  /* ---- kaki + jari 3+1 mencengkeram palang ---- */
  let toeWrapDeg = 0;
  const toeContacts: Figure['contacts'] = [];
  for (const sx of [-0.085, 0.085]) {
    const hip = P3(sx, 0.42, 0.02);
    const hock = P3(sx, 0.24, -0.03);
    const foot = P3(sx, 0.075, 0.03);
    add(`leg${sx < 0 ? 'L' : 'R'}`, [
      capsule(hip, hock, 0.055, 0.032),
    ], 'feather', hip.depth, 10, 0.7, 'bulu-paha');
    add(`shank${sx < 0 ? 'L' : 'R'}`, [
      capsule(hock, foot, 0.02, 0.016),
      // Taji jantan di belakang kaki.
      capsule(P3(sx, 0.14, 0.005), P3(sx, 0.1, -0.07), 0.014, 0.003),
    ], 'beak', foot.depth, 11, 0.75, 'sisik-kaki-ayam');
    // Jari: 3 depan + 1 belakang, tiap jari 3 ruas melengkung
    // mengikuti palang Ø±0,09H (perchD riset) bila mencengkeram.
    const toes: Prim[] = [];
    const toeDirs = [0.5, 0, -0.5, Math.PI]; // sebar lateral + belakang
    for (const td of toeDirs) {
      const backToe = td === Math.PI;
      let prev: Vec2 = foot;
      const segs = 3;
      for (let sIdx = 0; sIdx < segs; sIdx++) {
        const t = (sIdx + 1) / segs;
        let pt: Vec2;
        if (grip) {
          // Melilit palang: sudut lilit total ±200° (depan) / 150° (belakang).
          const wrap = (backToe ? -150 : 205) * t * Math.PI / 180;
          toeWrapDeg = Math.max(toeWrapDeg, Math.abs(wrap) * 180 / Math.PI);
          const r = 0.052;
          pt = P3(
            sx + Math.sin(td) * 0.045 * t,
            0.028 + Math.cos(wrap) * r + r * 0.55,
            0.03 + Math.sin(wrap) * r * (backToe ? -1 : 1) * 0.9);
        } else {
          pt = P3(sx + Math.sin(td) * 0.1 * t, 0.012,
            0.03 + (backToe ? -0.09 : 0.13) * t);
        }
        toes.push(capsule(prev, pt, 0.015 - sIdx * 0.003, 0.0125 - sIdx * 0.003));
        prev = pt;
      }
      // Kuku.
      toes.push(ellipse(prev, 0.015, 0.01));
    }
    add(`toes${sx < 0 ? 'L' : 'R'}`, toes, 'beak', foot.depth + 0.005,
      12, 0.8, 'jari-ayam');
    toeContacts.push({
      id: `ayam:palang-${sx < 0 ? 'L' : 'R'}`, at: foot, prop: 'palang',
      hand: sx < 0 ? 'L' : 'R',
    });
  }

  /* ---- badan ramping miring 25–40° + sayap terlipat tetes ---- */
  add('body', [
    capsule(tailBase, bodyC, 0.13, 0.16),
    capsule(bodyC, chestPt, 0.16, 0.135 + chestPuff),
    ellipse(bodyC, 0.17, 0.15, -0.45),
  ], 'feather', bodyC.depth, 20, 1, 'bulu-badan');
  const flapRot = crow.flap * 0.9;
  for (const sx of [-0.13, 0.13]) {
    const near = sx > 0;
    const wingC = P3(sx, 0.52 + crow.flap * 0.1, -0.06);
    const wingTip = P3(sx * 1.25, 0.4 + crow.flap * 0.34, -0.3 - crow.flap * 0.08);
    layers.push({
      id: near ? 'wingNear' : 'wingFar',
      prims: [
        capsule(P3(sx, 0.62, 0.08), wingC, 0.085, 0.1),
        capsule(wingC, wingTip, 0.1, 0.035),
        ellipse(wingC, 0.075, 0.1, -0.5 - flapRot * (near ? 1 : 0.8)),
      ],
      fill: near ? 'featherDark' : 'feather',
      depth: wingC.depth + (near ? 0.02 : -0.02),
      order: near ? 24 : 15, band: near ? 1.4 : 0.85,
      detail: 'bulu-sayap', detailPts: [P3(sx, 0.62, 0.08), wingC, wingTip],
    });
  }

  /* ---- leher + hackle runcing ---- */
  const hackle: Prim[] = [capsule(neckBase, head, 0.085 + chestPuff, 0.055)];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const base = {
      x: neckBase.x + (head.x - neckBase.x) * t,
      y: neckBase.y + (head.y - neckBase.y) * t,
    };
    hackle.push(capsule(base,
      {x: base.x + (rnd() - 0.5) * 0.05, y: base.y + 0.13},
      0.026, 0.006));
  }
  add('neck', hackle, 'hackle', head.depth, 26, 1.6, 'hackle');

  /* ---- kepala: jengger gerigi, pial, paruh dua bagian, mata ring ---- */
  add('head', [ellipse(head, 0.075, 0.082)], 'feather', head.depth + 0.01,
    28, 1.7, 'bulu-kepala');
  const comb: Prim[] = [];
  const combBaseA = P3(0, head3.y + 0.055, head3.z - 0.07);
  const combBaseB = P3(0, head3.y + 0.06, head3.z + 0.075);
  comb.push(capsule(combBaseA, combBaseB, 0.028, 0.024));
  for (let i = 0; i < combTeeth; i++) {
    const t = combTeeth === 1 ? 0.5 : i / (combTeeth - 1);
    const toothH = 0.045 + Math.sin(t * Math.PI) * 0.04;
    const c = P3(0, head3.y + 0.075 + toothH * 0.5, head3.z - 0.065 + t * 0.13);
    comb.push(ellipse(c, 0.026, toothH * 0.62));
  }
  add('comb', comb, 'comb', head.depth + 0.012, 30, 1.85, 'jengger');
  if (!back) {
    const wattleBase = P3(0, head3.y - 0.07, head3.z + 0.06);
    add('wattle', [
      ellipse(off(wattleBase, {x: -0.028, y: 0.045}, 1), 0.026, 0.05),
      ellipse(off(wattleBase, {x: 0.028, y: 0.045}, 1), 0.026, 0.05),
    ], 'comb', head.depth + 0.011, 29, 1.8, 'pial');
    // Paruh atas tetap, paruh bawah membuka sesuai crowPoseAt.
    const beakBase = P3(0, head3.y + 0.01, head3.z + 0.06);
    add('beakUpper', [
      capsule(beakBase, beakTip, 0.032, 0.006),
      ellipse(beakBase, 0.036, 0.03),
    ], 'beak', head.depth + 0.013, 31, 1.86, 'paruh');
    const openRad = crow.beakOpenDeg * Math.PI / 180;
    const lowerTip = P3(0,
      head3.y - 0.035 + beakDir3.y * 0.085 - Math.sin(openRad) * 0.07,
      head3.z + 0.05 + beakDir3.z * 0.085);
    add('beakLower', [
      capsule(P3(0, head3.y - 0.045, head3.z + 0.05), lowerTip, 0.02, 0.005),
    ], 'beak', head.depth + 0.0125, 31, 1.855, 'paruh');
    // Mata bulat + ring, sisi yang menghadap kamera.
    const eyes: Prim[] = [];
    for (const sx of [-0.062, 0.062]) {
      const e = P3(sx, head3.y + 0.025, head3.z + 0.03);
      if (e.depth < head.depth - 0.02) continue;
      eyes.push(ellipse(e, 0.02, 0.02));
    }
    if (eyes.length) {
      add('eyes', eyes, 'eye', head.depth + 0.014, 32, 1.9, 'mata-ayam');
    }
  }

  layers.sort((a, b) => (a.band - b.band) || (a.depth - b.depth) || (a.order - b.order));
  const maskPrims = layers.flatMap((l) => l.prims);
  const footL = P3(-0.085, 0.03, 0.03);
  const footR = P3(0.085, 0.03, 0.03);
  return {
    kind: 'ayam', layers, maskPrims,
    anchors: {body: bodyC, head, chest: chestPt, tail: tailBase},
    handTip: {L: footL, R: footR}, wrist: {L: footL, R: footR},
    sockets: {L: footL, R: footR},
    handDir: {L: {x: 0, y: 1}, R: {x: 0, y: 1}},
    armBand: {L: 0.8, R: 0.8}, armDepth: {L: 0, R: 0},
    handJoints: emptyHands(),
    aoSpots: [
      {c: footL, rx: 0.07, ry: 0.03, alpha: 0.34},
      {c: footR, rx: 0.07, ry: 0.03, alpha: 0.34},
      {c: off(head, {x: 0, y: 1}, 0.09), rx: 0.06, ry: 0.04, alpha: 0.22},
    ],
    contacts: toeContacts,
    faceVisible: !back,
    sector,
    meta: {
      sector, combTeeth, sickleArcDeg, toeWrapDeg,
      toesPerFoot: 4, crowStage: crow.stage,
      neckAngleDeg: Math.round(crow.neckAngleDeg * 10) / 10,
      beakOpenDeg: Math.round(crow.beakOpenDeg * 10) / 10,
      gripPerch: grip,
    },
    bounds: figureBounds(maskPrims),
  };
};

/* ================================================================== */
/* TUMANG — anjing setia                                               */
/* ================================================================== */

const buildTumang = (
  pose: Pose, viewYaw: number, opts: BodyOptions,
): Figure => {
  const layers: Layer[] = [];
  const add = makeAdder(layers);
  const sector = viewSector(viewYaw);
  const back = sector === 'belakang';
  const sitting = opts.action?.name === 'duduk';
  const runPh = opts.action?.name === 'berlari'
    ? (opts.action.phase ?? 0) * Math.PI * 2 : 0;
  const P3 = (x: number, y: number, z: number) => project({x, y, z}, viewYaw);
  const breath = (pose.breath ?? 0.5) * 0.01;

  const hipY = sitting ? 0.3 : 0.62;
  const chestY = sitting ? 0.62 : 0.64;
  const hip = P3(0, hipY, -0.3);
  const chest = P3(0, chestY + breath, 0.24);
  const bodyC = P3(0, (hipY + chestY) / 2 + breath, -0.03);
  const head = P3(0, chestY + 0.24, 0.42);
  const snout = P3(0, chestY + 0.17, 0.64);

  /* ekor melengkung ke atas */
  const tailPts: Vec2[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    tailPts.push(P3(0, hipY + 0.05 + Math.sin(t * 2.2) * 0.22,
      -0.38 - Math.cos(t * 1.6) * 0.16 + t * 0.1));
  }
  const tail: Prim[] = [];
  for (let i = 0; i < 8; i++) {
    tail.push(capsule(tailPts[i], tailPts[i + 1],
      0.045 * (1 - i / 8 * 0.4), 0.045 * (1 - (i + 1) / 8 * 0.4)));
  }
  layers.push({
    id: 'tail', prims: tail, fill: 'furDark', depth: hip.depth - 0.04,
    order: 5, band: 0.4, detail: 'bulu-ekor-anjing', detailPts: tailPts,
  });

  /* kaki */
  const pawContacts: Figure['contacts'] = [];
  const legDefs: {sx: number; front: boolean}[] = [
    {sx: -0.11, front: true}, {sx: 0.11, front: true},
    {sx: -0.12, front: false}, {sx: 0.12, front: false},
  ];
  for (const {sx, front} of legDefs) {
    const near = sx > 0;
    const swing = opts.action?.name === 'berlari'
      ? Math.sin(runPh + (front ? 0 : Math.PI) + (near ? 0.4 : 0)) * 0.16 : 0;
    let top: Vec2 & {depth: number}; let midPt: Vec2; let paw: Vec2;
    if (sitting && !front) {
      top = P3(sx, 0.32, -0.28);
      midPt = P3(sx * 1.15, 0.16, -0.05);
      paw = P3(sx * 1.15, 0.03, 0.16);
    } else if (sitting && front) {
      top = P3(sx, 0.58, 0.26);
      midPt = P3(sx, 0.3, 0.28);
      paw = P3(sx, 0.03, 0.32);
    } else {
      const z0 = front ? 0.24 : -0.3;
      top = P3(sx, 0.56, z0);
      midPt = P3(sx, 0.3, z0 + (front ? -0.03 : 0.06) + swing * 0.5);
      paw = P3(sx, 0.03, z0 + 0.05 + swing);
    }
    add(`leg${front ? 'F' : 'B'}${near ? 'R' : 'L'}`, [
      capsule(top, midPt, front ? 0.055 : 0.075, 0.04),
      capsule(midPt, paw, 0.04, 0.032),
      ellipse(off(paw, {x: 0, y: 0.012}, 1), 0.045, 0.028),
    ], near ? 'fur' : 'furDark', top.depth + (near ? 0.015 : -0.015),
    near ? 22 : 12, near ? 1.35 : 0.75, 'bulu-kaki');
    pawContacts.push({
      id: `tumang:telapak-${front ? 'depan' : 'belakang'}${near ? 'R' : 'L'}`,
      at: paw, prop: 'tanah', hand: near ? 'R' : 'L',
    });
  }

  /* badan + dada terang */
  add('body', [
    capsule(hip, bodyC, 0.17, 0.185),
    capsule(bodyC, chest, 0.185, 0.16),
    ellipse(bodyC, 0.19, 0.175, sitting ? -0.5 : 0),
  ], 'fur', bodyC.depth, 20, 1, 'bulu-badan-anjing');
  add('chestPatch', [
    ellipse(P3(0, chestY - 0.08, 0.3), 0.1, 0.14, 0.3),
  ], 'clothWhite', chest.depth + 0.008, 21, 1.15, 'dada-terang');

  /* kepala: moncong, telinga terkulai, mata, hidung */
  add('neck', [capsule(chest, head, 0.13, 0.1)], 'fur', head.depth, 25, 1.5, 'bulu-leher');
  add('head', [
    ellipse(head, 0.115, 0.11),
    capsule(head, snout, 0.075, 0.05),
    ellipse(snout, 0.055, 0.048),
  ], 'fur', head.depth + 0.01, 27, 1.65, 'bulu-kepala-anjing');
  for (const sx of [-0.09, 0.09]) {
    const earTop = P3(sx, chestY + 0.33, 0.36);
    const earTip = P3(sx * 1.25, chestY + 0.1, 0.34);
    add(`ear${sx < 0 ? 'L' : 'R'}`, [
      capsule(earTop, earTip, 0.05, 0.032),
      ellipse(mid(earTop, earTip), 0.052, 0.085, sx * 2),
    ], 'furDark', earTop.depth + 0.012, 28, 1.72, 'telinga-terkulai');
  }
  if (!back) {
    const eyes: Prim[] = [];
    for (const sx of [-0.062, 0.062]) {
      const e = P3(sx, chestY + 0.28, 0.5);
      if (e.depth < head.depth - 0.02) continue;
      eyes.push(ellipse(e, 0.018, 0.02));
    }
    if (eyes.length) {
      add('eyes', eyes, 'eye', head.depth + 0.014, 30, 1.85, 'mata-anjing');
    }
    add('nose', [ellipse(P3(0, chestY + 0.19, 0.68), 0.032, 0.026)],
      'eye', head.depth + 0.014, 30, 1.85, 'hidung');
    // Kalung tali sederhana.
    add('collar', [capsule(P3(-0.1, chestY + 0.12, 0.36),
      P3(0.1, chestY + 0.12, 0.36), 0.022)], 'sash',
    head.depth + 0.006, 26, 1.55, 'kalung-tali');
  }

  layers.sort((a, b) => (a.band - b.band) || (a.depth - b.depth) || (a.order - b.order));
  const maskPrims = layers.flatMap((l) => l.prims);
  const pawL = P3(-0.11, 0.03, 0.29);
  const pawR = P3(0.11, 0.03, 0.29);
  return {
    kind: 'tumang', layers, maskPrims,
    anchors: {body: bodyC, head, chest, hip},
    handTip: {L: pawL, R: pawR}, wrist: {L: pawL, R: pawR},
    sockets: {L: pawL, R: pawR},
    handDir: {L: {x: 0, y: 1}, R: {x: 0, y: 1}},
    armBand: {L: 1.35, R: 1.35}, armDepth: {L: 0, R: 0},
    handJoints: emptyHands(),
    aoSpots: pawContacts.map((c) => ({c: c.at, rx: 0.06, ry: 0.025, alpha: 0.3})),
    contacts: pawContacts,
    faceVisible: !back,
    sector,
    meta: {sector, sitting, earFlop: true, legs: 4},
    bounds: figureBounds(maskPrims),
  };
};

/* ================================================================== */
/* BURUNG PAGI                                                         */
/* ================================================================== */

const buildBurung = (
  pose: Pose, viewYaw: number, opts: BodyOptions,
): Figure => {
  const layers: Layer[] = [];
  const add = makeAdder(layers);
  const sector = viewSector(viewYaw);
  const back = sector === 'belakang';
  const flying = opts.action?.name === 'terbang';
  const flapPh = flying ? (opts.action?.phase ?? 0) * Math.PI * 2 : 0;
  const flap = flying ? Math.sin(flapPh) : 0;
  const P3 = (x: number, y: number, z: number) => project({x, y, z}, viewYaw);
  const breath = (pose.breath ?? 0.5) * 0.01;
  const bodyC = P3(0, 0.52 + breath, 0);
  const chest = P3(0, 0.58 + breath, 0.2);
  const head = P3(0, 0.78 + breath, 0.3);

  /* ekor kipas */
  const tail: Prim[] = [];
  for (let i = -2; i <= 2; i++) {
    tail.push(capsule(P3(i * 0.03, 0.48, -0.22),
      P3(i * 0.09, 0.34 - Math.abs(i) * 0.02, -0.52), 0.035, 0.02));
  }
  add('tail', tail, 'featherDark', bodyC.depth - 0.04, 5, 0.4, 'bulu-ekor-burung');

  /* sayap: terbang mengepak, diam terlipat */
  let wingAngleDeg = 0;
  for (const sx of [-1, 1]) {
    const near = sx > 0;
    const lift = flying ? flap * 0.42 : -0.06;
    wingAngleDeg = Math.round(Math.atan2(lift, 0.55) * 180 / Math.PI);
    const shoulder = P3(sx * 0.09, 0.62 + breath, 0.08);
    const tip = flying
      ? P3(sx * 0.62, 0.62 + lift, -0.05)
      : P3(sx * 0.16, 0.42, -0.28);
    const midW = flying
      ? P3(sx * 0.36, 0.66 + lift * 0.75, 0.02)
      : P3(sx * 0.15, 0.52, -0.1);
    layers.push({
      id: near ? 'wingNear' : 'wingFar',
      prims: [
        capsule(shoulder, midW, 0.065, 0.052),
        capsule(midW, tip, 0.052, 0.02),
        ellipse(midW, 0.085, 0.055, sx * (flying ? -flap * 0.5 : 0.6)),
      ],
      fill: near ? 'featherDark' : 'feather',
      depth: midW.depth + (near ? 0.02 : -0.02),
      order: near ? 24 : 12, band: near ? 1.4 : 0.8,
      detail: 'bulu-sayap-burung', detailPts: [shoulder, midW, tip],
    });
  }

  /* badan + perut terang */
  add('body', [
    capsule(P3(0, 0.46, -0.24), bodyC, 0.13, 0.155),
    capsule(bodyC, chest, 0.155, 0.125),
    ellipse(bodyC, 0.16, 0.15, -0.35),
  ], 'feather', bodyC.depth, 20, 1, 'bulu-badan-burung');
  add('belly', [ellipse(P3(0, 0.48, 0.14), 0.1, 0.12, 0.3)],
    'hackle', chest.depth + 0.008, 21, 1.15, 'perut-terang');

  /* kaki: terbang terlipat, bertengger mencengkeram */
  const contacts: Figure['contacts'] = [];
  for (const sx of [-0.06, 0.06]) {
    if (flying) {
      add(`leg${sx < 0 ? 'L' : 'R'}`, [
        capsule(P3(sx, 0.4, 0.05), P3(sx, 0.34, -0.12), 0.018, 0.012),
      ], 'beak', bodyC.depth, 15, 0.9, 'kaki-burung');
    } else {
      const foot = P3(sx, 0.1, 0.08);
      const toes: Prim[] = [capsule(P3(sx, 0.38, 0.06), foot, 0.02, 0.015)];
      for (const td of [-0.5, 0, 0.5, Math.PI]) {
        const backToe = td === Math.PI;
        toes.push(capsule(foot,
          P3(sx + Math.sin(td) * 0.07, 0.035, 0.08 + (backToe ? -0.08 : 0.1)),
          0.011, 0.006));
      }
      add(`leg${sx < 0 ? 'L' : 'R'}`, toes, 'beak', foot.depth, 15, 0.9, 'jari-burung');
      contacts.push({
        id: `burung:palang-${sx < 0 ? 'L' : 'R'}`, at: foot, prop: 'palang',
        hand: sx < 0 ? 'L' : 'R',
      });
    }
  }

  /* kepala + paruh + mata */
  add('head', [ellipse(head, 0.105, 0.1)], 'feather', head.depth + 0.01,
    27, 1.65, 'bulu-kepala-burung');
  if (!back) {
    add('beak', [
      capsule(P3(0, 0.76, 0.38), P3(0, 0.73, 0.54), 0.032, 0.006),
    ], 'beak', head.depth + 0.013, 29, 1.8, 'paruh-burung');
    const eyes: Prim[] = [];
    for (const sx of [-0.07, 0.07]) {
      const e = P3(sx, 0.82, 0.36);
      if (e.depth < head.depth - 0.02) continue;
      eyes.push(ellipse(e, 0.02, 0.02));
    }
    if (eyes.length) {
      add('eyes', eyes, 'eye', head.depth + 0.014, 30, 1.85, 'mata-burung');
    }
  }

  layers.sort((a, b) => (a.band - b.band) || (a.depth - b.depth) || (a.order - b.order));
  const maskPrims = layers.flatMap((l) => l.prims);
  const footL = P3(-0.06, 0.08, 0.08);
  const footR = P3(0.06, 0.08, 0.08);
  return {
    kind: 'burung', layers, maskPrims,
    anchors: {body: bodyC, head, chest},
    handTip: {L: footL, R: footR}, wrist: {L: footL, R: footR},
    sockets: {L: footL, R: footR},
    handDir: {L: {x: 0, y: 1}, R: {x: 0, y: 1}},
    armBand: {L: 1.4, R: 1.4}, armDepth: {L: 0, R: 0},
    handJoints: emptyHands(),
    aoSpots: contacts.map((c) => ({c: c.at, rx: 0.05, ry: 0.025, alpha: 0.3})),
    contacts,
    faceVisible: !back,
    sector,
    meta: {sector, flying, wingAngleDeg},
    bounds: figureBounds(maskPrims),
  };
};

/* ---------------- pintu masuk makhluk ---------------- */
export const buildCreature = (
  kind: Kind, pose: Pose, viewYaw: number, opts: BodyOptions = {},
): Figure => {
  switch (kind) {
    case 'jin-guriang': case 'jin-buta': case 'jin-ipri':
      return buildJin(kind, pose, viewYaw, opts);
    case 'ayam': return buildAyam(pose, viewYaw, opts);
    case 'tumang': return buildTumang(pose, viewYaw, opts);
    case 'burung': return buildBurung(pose, viewYaw, opts);
    default:
      throw new Error(`buildCreature: kind manusia ${kind} pakai buildBody`);
  }
};
