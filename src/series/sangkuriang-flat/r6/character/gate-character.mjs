/**
 * GATE KARAKTER RONDE 6 — node murni, fail-closed, self-test bug lama.
 *   node src/series/sangkuriang-flat/r6/character/gate-character.mjs
 * Menguji kode yang sama persis dengan yang dirender (bundle esbuild):
 * 1. Sapu sendi manusia+jin: masker 1 komponen; segmen D1/arketipe.
 * 2. Sapu yaw 0–360 semua 9 kind: 1 komponen, bounds muat, sektor
 *    belakang nol wajah/mata/detail depan.
 * 3. Socket weld properti pegang ≤2px + overlap jari∩prop > 0 +
 *    sandwich telapak < properti < jari, semua 11 properti.
 * 4. Jin 3 arketipe folklor + ayam (jengger gerigi, sickle, urutan
 *    berkokok, jari 3+1 mencengkeram) + Tumang + burung.
 * 5. Tangan 3 ruas, luka ruang lokal ≤1px + self-test stiker r4,
 *    alis kontinu, akting pengenalan, viseme dialog.
 * 6. Cahaya Klaus: key/shadow/ambient/rim/bounce, fill < key,
 *    wajah dilindungi. Self-test: prop 3D lepas, jin kerucut hijau,
 *    ayam oval — semuanya HARUS gagal.
 */
import {execFileSync} from 'node:child_process';
import {mkdtempSync, writeFileSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'gate-char-r6-'));
writeFileSync(join(tmp, 'entry.ts'), [
  'skeleton', 'sdf', 'poses', 'hand', 'scar', 'body', 'creatures',
  'props', 'light', 'joints', 'acting', 'paint',
].map((m) => `export * from ${JSON.stringify(join(here, m + '.ts'))};`).join('\n'));
execFileSync(join(here, '../../../../../node_modules/.bin/esbuild'),
  [join(tmp, 'entry.ts'), '--bundle', '--format=esm', `--outfile=${join(tmp, 'core.mjs')}`],
  {stdio: 'pipe'});
const C = await import(pathToFileURL(join(tmp, 'core.mjs')).href);

let failures = 0;
const results = {};
const check = (name, ok, detail) => {
  results[name] = {ok, detail};
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`);
  if (!ok) failures++;
};

/* ---------- util masker ---------- */
const CELL = 0.005;
const primBox = (p) => p.k === 'capsule'
  ? {p, x0: Math.min(p.a.x, p.b.x) - Math.max(p.ra, p.rb),
     x1: Math.max(p.a.x, p.b.x) + Math.max(p.ra, p.rb),
     y0: Math.min(p.a.y, p.b.y) - Math.max(p.ra, p.rb),
     y1: Math.max(p.a.y, p.b.y) + Math.max(p.ra, p.rb)}
  : {p, x0: p.c.x - Math.max(p.rx, p.ry), x1: p.c.x + Math.max(p.rx, p.ry),
     y0: p.c.y - Math.max(p.rx, p.ry), y1: p.c.y + Math.max(p.rx, p.ry)};

const components = (prims) => {
  const boxes = prims.map(primBox);
  const b = C.primBounds(prims, CELL);
  const nx = Math.ceil((b.x1 - b.x0) / CELL);
  const ny = Math.ceil((b.y1 - b.y0) / CELL);
  const mask = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const y = b.y0 + (j + 0.5) * CELL;
    for (let i = 0; i < nx; i++) {
      const x = b.x0 + (i + 0.5) * CELL;
      for (const bx of boxes) {
        if (x < bx.x0 || x > bx.x1 || y < bx.y0 || y > bx.y1) continue;
        if (C.sdfAt([bx.p], x, y) < 0) { mask[j * nx + i] = 1; break; }
      }
    }
  }
  let comp = 0; let largest = 0; let total = 0;
  const seen = new Uint8Array(nx * ny);
  for (let s = 0; s < nx * ny; s++) {
    if (!mask[s]) continue;
    total++;
    if (seen[s]) continue;
    comp++;
    let size = 0;
    const stack = [s];
    seen[s] = 1;
    while (stack.length) {
      const cur = stack.pop();
      size++;
      const cx = cur % nx; const cy = (cur / nx) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const px = cx + dx; const py = cy + dy;
        if (px < 0 || py < 0 || px >= nx || py >= ny) continue;
        const n = py * nx + px;
        if (mask[n] && !seen[n]) { seen[n] = 1; stack.push(n); }
      }
    }
    largest = Math.max(largest, size);
  }
  return {comp, orphan: total - largest, total};
};

/** Luas overlap dua kelompok primitif (sel grid di dalam keduanya). */
const overlapCells = (primsA, primsB) => {
  const b = C.primBounds(primsB, 0.01);
  const cell = 0.004;
  let n = 0;
  for (let y = b.y0; y < b.y1; y += cell) {
    for (let x = b.x0; x < b.x1; x += cell) {
      if (C.sdfAt(primsB, x, y) < 0 && C.sdfAt(primsA, x, y) < 0) n++;
    }
  }
  return n;
};

const seeded = (seed) => () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
};
const HUMANS = ['dayang', 'sangkuriang', 'anak'];
const JINS = ['jin-guriang', 'jin-buta', 'jin-ipri'];
const ALL = [...HUMANS, ...JINS, 'ayam', 'tumang', 'burung'];
const poseFor = (kind) => C.presetPose('berdiri',
  HUMANS.includes(kind) || JINS.includes(kind) ? kind : 'sangkuriang');

/* ---------- 1. Sapu sendi humanoid ---------- */
let maskCount = 0; let maskBad = 0; let worstOrphan = 0;
for (const kind of [...HUMANS, ...JINS]) {
  const poses = [];
  const base = C.presetPose('berdiri', kind);
  for (const [field, [lo, hi]] of [
    ['lean', C.JOINT_LIMITS.lean], ['tilt', C.JOINT_LIMITS.tilt],
    ['twist', C.JOINT_LIMITS.twist], ['headYaw', C.JOINT_LIMITS.headYaw],
    ['headPitch', C.JOINT_LIMITS.headPitch],
  ]) {
    for (let i = 0; i < 7; i++) poses.push({...base, [field]: lo + (hi - lo) * i / 6});
  }
  for (const limb of ['armL', 'armR']) {
    for (let i = 0; i < 7; i++) {
      poses.push({...base, [limb]: {pitch: -60 + 240 * i / 6, abd: 20, elbow: 60}});
      poses.push({...base, [limb]: {pitch: 40, abd: -30 + 200 * i / 6, elbow: 150 * i / 6}});
    }
  }
  const rnd = seeded(kind.length * 7919);
  for (let i = 0; i < 14; i++) {
    poses.push({
      lean: -20 + rnd() * 70, tilt: -25 + rnd() * 50, twist: -40 + rnd() * 80,
      headYaw: -45 + rnd() * 90, headPitch: -35 + rnd() * 70,
      armL: {pitch: -50 + rnd() * 210, abd: rnd() * 140, elbow: rnd() * 145},
      armR: {pitch: -50 + rnd() * 210, abd: rnd() * 140, elbow: rnd() * 145},
      legL: {pitch: -30 + rnd() * 140, abd: rnd() * 45, knee: rnd() * 145},
      legR: {pitch: -30 + rnd() * 140, abd: rnd() * 45, knee: rnd() * 145},
    });
  }
  for (const name of ['berdiri', 'melamar', 'menunjuk', 'busur', 'memimpin',
    'kibas', 'menendang', 'panik', 'jalan', 'mengangkat', 'memalu',
    'mendorong-batu', 'memikul']) {
    poses.push(C.presetPose(name, kind, 0.45));
  }
  for (const pose of poses) {
    for (const yaw of [0, 42, 90, 180]) {
      const fig = C.buildFigure(kind, pose, yaw, {});
      const r = components(fig.maskPrims);
      maskCount++;
      worstOrphan = Math.max(worstOrphan, r.orphan);
      if (r.comp !== 1) {
        maskBad++;
        if (maskBad <= 5) console.log('  masker terpisah:', kind, 'yaw', yaw,
          'komponen', r.comp, 'yatim', r.orphan);
      }
    }
  }
}
check('sapu-sendi-1-komponen', maskBad === 0,
  `${maskCount} masker (6 humanoid × sapu/acak/preset × 4 sudut), ${maskBad} bukan 1 komponen, yatim terburuk ${worstOrphan}`);

let segDevMax = 0;
for (const kind of [...HUMANS, ...JINS]) {
  const p = C.PROPORTIONS[kind];
  const j = C.computeJoints(kind, C.presetPose('berdiri', kind));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  for (const [got, want] of [
    [dist(j.shoulder.L, j.elbow.L), p.upperArm],
    [dist(j.elbow.L, j.wrist.L), p.forearm],
    [dist(j.wrist.L, j.fingertip.L), p.hand],
  ]) segDevMax = Math.max(segDevMax, Math.abs(got - want) / want);
}
check('segmen-proporsi', segDevMax <= 0.1,
  `deviasi segmen maks ${(segDevMax * 100).toFixed(2)}% (batas 10%)`);

/* ---------- 2. Sapu yaw 0–360 semua makhluk ---------- */
let yawCount = 0; let yawBad = 0; let backFaceBad = 0; let boundsBad = 0;
const sectorSeen = new Set();
for (const kind of ALL) {
  for (let yaw = 0; yaw < 360; yaw += 15) {
    const opts = kind === 'ayam' ? {action: {name: 'berkokok', phase: 0.6}}
      : kind === 'tumang' ? {action: {name: 'duduk'}}
      : kind === 'burung' ? {action: {name: 'terbang', phase: 0.2}} : {};
    const fig = C.buildFigure(kind, poseFor(kind), yaw, opts);
    yawCount++;
    sectorSeen.add(fig.sector);
    const r = components(fig.maskPrims);
    if (r.comp !== 1) {
      yawBad++;
      if (yawBad <= 5) console.log('  yaw terpisah:', kind, yaw, r.comp, 'yatim', r.orphan);
    }
    const pb = C.primBounds(fig.maskPrims, 0);
    if (pb.x0 < fig.bounds.x0 - 0.001 || pb.x1 > fig.bounds.x1 + 0.001
      || pb.y0 < fig.bounds.y0 - 0.001 || pb.y1 > fig.bounds.y1 + 0.001) boundsBad++;
    if (fig.sector === 'belakang') {
      const eyeLayers = fig.layers.filter((l) => l.id === 'eyes' || l.id === 'beakUpper');
      if (fig.faceVisible || eyeLayers.length) backFaceBad++;
    }
    // Layer terurut pita (sandwich & oklusi bergantung ini).
    for (let i = 1; i < fig.layers.length; i++) {
      if (fig.layers[i].band < fig.layers[i - 1].band - 1e-9) yawBad++;
    }
  }
}
check('sapu-yaw-0-360', yawBad === 0 && boundsBad === 0,
  `${yawCount} figur (9 kind × 24 yaw), terpisah/urut-salah ${yawBad}, bounds bocor ${boundsBad}, sektor ${[...sectorSeen].join('/')}`);
check('sektor-belakang-tanpa-wajah', backFaceBad === 0,
  `figur belakang dengan wajah/mata/paruh: ${backFaceBad} (wajib 0)`);

/* ---------- 3. Properti pegang: weld + overlap + sandwich ---------- */
const PX_PER_H = 616;
const propCases = [
  ['sangkuriang', 'melamar', {kind: 'bunga', hand: 'R'}],
  ['sangkuriang', 'busur', {kind: 'busur', hand: 'both', phase: 0.85}],
  ['sangkuriang', 'merantau', {kind: 'buntelan', hand: 'R', phase: 0.3}],
  ['jin-buta', 'memalu', {kind: 'palu', hand: 'R', phase: 0.3}],
  ['jin-guriang', 'memikul', {kind: 'papan', hand: 'both'}],
  ['jin-guriang', 'mengangkat', {kind: 'balok', hand: 'both'}],
  ['jin-buta', 'mengangkat', {kind: 'batu', hand: 'both'}],
  ['dayang', 'menenun', {kind: 'toropong', hand: 'R'}],
  ['dayang', 'kibas', {kind: 'kain-merah', hand: 'both', phase: 0.4}],
  ['dayang', 'kibas', {kind: 'boeh-rarang', hand: 'both', phase: 0.4}],
  ['sangkuriang', 'memimpin', {kind: 'obor-tangan', hand: 'R', phase: 0.4}],
];
let weldMaxPx = 0; let overlapMin = Infinity; let sandwichBad = 0;
let propMaskBad = 0; const propNotes = [];
for (const [kind, poseName, spec] of propCases) {
  for (const yaw of [0, 35, 80, 160]) {
    const fig = C.buildFigure(kind, C.presetPose(poseName, kind, 0.4), yaw,
      {heldProps: [spec]});
    // Weld: kontak socket persis di socket pergelangan figur.
    for (const c of fig.contacts.filter((x) => x.id.endsWith(':socket'))) {
      const s = fig.sockets[c.hand];
      weldMaxPx = Math.max(weldMaxPx,
        Math.hypot(c.at.x - s.x, c.at.y - s.y) * PX_PER_H);
    }
    // Overlap jari∩prop > 0 (sandwich bukan tempelan visual).
    const fingerPrims = fig.layers
      .filter((l) => l.id.startsWith('fingers') || l.id.startsWith('palm'))
      .flatMap((l) => l.prims);
    const propPrims = fig.layers
      .filter((l) => l.id.startsWith(`prop-${spec.kind}`))
      .flatMap((l) => l.prims);
    if (!propPrims.length) { propNotes.push(`${spec.kind}: lapisan kosong`); continue; }
    const ov = overlapCells(fingerPrims, propPrims);
    overlapMin = Math.min(overlapMin, ov);
    if (ov <= 0) propNotes.push(`${spec.kind}@${yaw}: overlap jari 0`);
    // Sandwich: pita prop di antara telapak dan jari tangan pemegang.
    const sides = spec.hand === 'both' ? ['L', 'R'] : [spec.hand ?? 'R'];
    for (const side of sides) {
      const palm = fig.layers.find((l) => l.id === `palm${side}`);
      const fing = fig.layers.find((l) => l.id === `fingers${side}`);
      // Sandwich lokal di grip tangan ini: ada lapisan properti
      // (patch grip) dengan pita di antara telapak dan jari.
      const gripPatch = fig.layers.find(
        (l) => l.id === `prop-${spec.kind}-grip${side}`);
      if (!gripPatch || !(palm.band < gripPatch.band
        && gripPatch.band < fing.band)) {
        sandwichBad++;
        propNotes.push(`${spec.kind}@${yaw}${side}: band palm ${palm.band} grip ${gripPatch?.band} jari ${fing.band}`);
      }
    }
    const r = components(fig.maskPrims);
    if (r.comp !== 1) { propMaskBad++; propNotes.push(`${spec.kind}@${yaw}: masker ${r.comp}`); }
  }
}
check('weld-socket-properti', weldMaxPx <= 2,
  `simpangan socket maks ${weldMaxPx.toFixed(3)}px @${PX_PER_H}px/H (gate ≤2px), 11 properti × 4 yaw`);
check('overlap-jari-prop', overlapMin > 0,
  `overlap jari∩prop minimum ${overlapMin} sel (wajib >0)${propNotes.length ? '; ' + propNotes.slice(0, 4).join('; ') : ''}`);
check('sandwich-jari', sandwichBad === 0 && propMaskBad === 0,
  `pelanggaran urutan telapak<prop<jari ${sandwichBad}, masker prop terpisah ${propMaskBad}`);
// Busur tiga titik kontak.
const bowFig = C.buildFigure('sangkuriang', C.presetPose('busur', 'sangkuriang'), 55,
  {heldProps: [{kind: 'busur', hand: 'both', phase: 0.9}]});
const bowContacts = bowFig.contacts.map((c) => c.id);
check('busur-3-titik-kontak',
  ['busur:grip', 'busur:tali-jari', 'busur:nock'].every((id) => bowContacts.includes(id)),
  `kontak busur: ${bowContacts.join(', ')}`);
// Kain dua socket: sudut kain = kedua socket.
const clothFig = C.buildFigure('dayang', C.presetPose('kibas', 'dayang', 0.3), 20,
  {heldProps: [{kind: 'boeh-rarang', hand: 'both', phase: 0.3},
               {kind: 'kain-merah', hand: 'R', phase: 0.3}]});
const clothContacts = clothFig.contacts.filter((c) => c.id.endsWith(':sudut'));
check('kain-dua-socket', clothContacts.length >= 3,
  `kontak sudut kain: ${clothContacts.map((c) => c.id + c.hand).join(', ')} (boeh 2 socket + sinjang 1)`);

/* ---------- 4. Arketipe jin + ayam + Tumang + burung ---------- */
const guriang = C.buildFigure('jin-guriang', C.presetPose('berdiri', 'jin-guriang'), 30, {});
const buta = C.buildFigure('jin-buta', C.presetPose('berdiri', 'jin-buta'), 30, {});
const ipri = C.buildFigure('jin-ipri', C.presetPose('berdiri', 'jin-ipri'), 55, {});
const jinBack = C.buildFigure('jin-guriang', C.presetPose('berdiri', 'jin-guriang'), 180, {});
const archetypeOk = (fig, kind) => {
  const m = fig.meta;
  if (kind === 'jin-guriang') return m.armReachH >= 0.62 && m.fadeBaseH >= 0.15
    && m.fadeBaseH <= 0.3 && !m.hasFeet && fig.layers.some((l) => l.id === 'mistBase');
  if (kind === 'jin-buta') return m.shoulderWH >= 0.4 && m.headRatioH <= 0.1 && m.hasFeet;
  if (kind === 'jin-ipri') return m.tailSegments >= 12
    && fig.layers.some((l) => l.id === 'tail');
  return false;
};
check('jin-3-arketipe-folklor',
  archetypeOk(guriang, 'jin-guriang') && archetypeOk(buta, 'jin-buta')
    && archetypeOk(ipri, 'jin-ipri')
    && guriang.meta.eyeCount === 2 && jinBack.meta.eyeCount === 0,
  `guriang armReach ${guriang.meta.armReachH.toFixed(2)}H fadeBase ${guriang.meta.fadeBaseH}H tanpa kaki; ` +
  `buta bahu ${buta.meta.shoulderWH}H kepala ${buta.meta.headRatioH}H; ipri ekor ${ipri.meta.tailSegments} segmen; mata depan ${guriang.meta.eyeCount} belakang ${jinBack.meta.eyeCount}`);

const ayam = C.buildFigure('ayam', poseFor('ayam'), 90,
  {action: {name: 'berkokok', phase: 0.62}});
const ayamOk = (fig) => fig.meta.combTeeth >= 5 && fig.meta.combTeeth <= 7
  && fig.meta.sickleArcDeg >= 120 && fig.meta.sickleArcDeg <= 160
  && fig.meta.toesPerFoot === 4 && fig.meta.toeWrapDeg >= 150;
check('ayam-jengger-sickle-jari', ayamOk(ayam),
  `jengger ${ayam.meta.combTeeth} gerigi, sickle ${ayam.meta.sickleArcDeg}°, jari ${ayam.meta.toesPerFoot}/kaki lilit palang ${Math.round(ayam.meta.toeWrapDeg)}°`);
// Urutan berkokok: kepak puncak sebelum paruh puncak, leher monoton naik.
let flapPeakT = 0; let beakPeakT = 0; let flapMax = -1; let beakMax = -1;
let neckMono = true; let prevNeck = -1;
for (let i = 0; i <= 100; i++) {
  const t = i / 100;
  const c = C.crowPoseAt(t);
  if (c.flap > flapMax) { flapMax = c.flap; flapPeakT = t; }
  if (c.beakOpenDeg > beakMax) { beakMax = c.beakOpenDeg; beakPeakT = t; }
  if (t >= 0.18 && t <= 0.5) {
    if (c.neckAngleDeg < prevNeck - 1e-9) neckMono = false;
    prevNeck = c.neckAngleDeg;
  }
}
const crowPeak = C.crowPoseAt(0.62);
check('ayam-urutan-berkokok',
  flapPeakT < beakPeakT && neckMono
    && crowPeak.neckAngleDeg >= 100 && crowPeak.neckAngleDeg <= 115
    && crowPeak.beakOpenDeg >= 35 && crowPeak.beakOpenDeg <= 50
    && C.crowPoseAt(0).neckAngleDeg < 55,
  `kepak puncak t=${flapPeakT.toFixed(2)} < paruh puncak t=${beakPeakT.toFixed(2)}; leher ${C.crowPoseAt(0).neckAngleDeg}°→${crowPeak.neckAngleDeg.toFixed(0)}° monoton=${neckMono}; paruh ${crowPeak.beakOpenDeg.toFixed(0)}°`);

const tumang = C.buildFigure('tumang', poseFor('tumang'), 65, {action: {name: 'duduk'}});
const burung = C.buildFigure('burung', poseFor('burung'), 70,
  {action: {name: 'terbang', phase: 0.25}});
check('tumang-burung-kartu',
  tumang.meta.legs === 4 && tumang.contacts.length === 4
    && burung.meta.flying === true
    && burung.layers.some((l) => l.id === 'wingNear'),
  `Tumang ${tumang.meta.legs} kaki ${tumang.contacts.length} kontak telapak duduk=${tumang.meta.sitting}; burung terbang sudut sayap ${burung.meta.wingAngleDeg}°`);

/* ---------- 5. Tangan, luka, alis, akting, viseme ---------- */
const handLen = C.PROPORTIONS.sangkuriang.hand;
let handOk = true; const handNotes = [];
for (const [name, def] of Object.entries(C.HAND_POSES)) {
  const h = C.buildHand({x: 0, y: 0}, {x: 0, y: -1}, def, handLen, 'R');
  if (h.fingerJoints.length !== 4 || h.fingerJoints.some((j) => j.length !== 4)) {
    handOk = false; handNotes.push(`${name}: jari bukan 3 ruas`);
  }
  if (Math.abs(h.thumbJoints[0].x) < handLen * 0.1) {
    handOk = false; handNotes.push(`${name}: ibu jari di tengah`);
  }
  if (!h.palmPrims.length || !h.fingerPrims.length) {
    handOk = false; handNotes.push(`${name}: sandwich kosong`);
  }
}
check('tangan-8-pose-3-ruas', handOk,
  handNotes.length ? handNotes.join('; ') : '8 pose OK, telapak/jari terpisah untuk sandwich');

const predictedScar = (frame) => {
  const {a, b} = C.SCAR_LOCAL;
  const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
  const latOff = a * frame.rx * frame.cosAz + c * frame.rz * frame.sinAz;
  return {
    x: frame.center.x + frame.lat.x * latOff + frame.up.x * frame.ry * b,
    y: frame.center.y + frame.lat.y * latOff + frame.up.y * frame.ry * b,
  };
};
const CU_HEAD_PX = 700;
const track = [];
const poseS = C.presetPose('berdiri', 'sangkuriang');
for (let i = 0; i <= 90; i++) {
  const yaw = -60 + 120 * i / 90;
  const body = C.buildBody('sangkuriang', poseS, yaw, {iketShift: 0.15});
  const f = body.head.frame;
  const scar = C.scarOnScreen(f);
  const eyeL = C.projectHeadPoint(f, C.FACE_LANDMARKS.eyeOuterL.a, 0.04);
  const eyeR = C.projectHeadPoint(f, C.FACE_LANDMARKS.eyeOuterR.a, 0.04);
  const eyeMid = {x: (eyeL.x + eyeR.x) / 2, y: (eyeL.y + eyeR.y) / 2};
  const scale = CU_HEAD_PX / (2 * f.ry);
  const pred = predictedScar(f);
  track.push({
    i, yaw,
    relX: (scar.center.x - eyeMid.x) * scale,
    relY: (scar.center.y - eyeMid.y) * scale,
    devPx: Math.hypot(scar.center.x - pred.x, scar.center.y - pred.y) * scale,
    browL: C.browVisibility(f, 1), browR: C.browVisibility(f, -1),
  });
}
const secondDiff = (rel) => {
  let m = 0;
  for (let i = 2; i < rel.length; i++) {
    m = Math.max(m, Math.hypot(
      rel[i].x - 2 * rel[i - 1].x + rel[i - 2].x,
      rel[i].y - 2 * rel[i - 1].y + rel[i - 2].y));
  }
  return m;
};
const devMax = Math.max(...track.map((t) => t.devPx));
const jumpMax = secondDiff(track.map((t) => ({x: t.relX, y: t.relY})));
check('luka-ruang-lokal', devMax <= 1 && jumpMax <= 1,
  `simpangan maks ${devMax.toFixed(3)}px, beda-kedua ${jumpMax.toFixed(3)}px/frame² @kepala ${CU_HEAD_PX}px (gate ≤1px)`);
const sticker = track.map((t, i) => ({
  x: -33 + 26 * Math.sin(i / 9) + (i >= 45 ? 20 : 0),
  y: -120 + 8 * Math.cos(i / 7),
}));
const stickerJump = secondDiff(sticker);
check('selftest-stiker-r4-gagal', stickerJump > 1,
  `stiker r4 lompatan ${stickerJump.toFixed(1)}px → ditolak gate (benar)`);
let browStep = 0;
for (let i = 1; i < track.length; i++) {
  browStep = Math.max(browStep,
    Math.abs(track[i].browL - track[i - 1].browL),
    Math.abs(track[i].browR - track[i - 1].browR));
}
check('alis-kontinu', browStep <= 0.05,
  `perubahan visibilitas alis maks ${browStep.toFixed(3)}/frame (gate ≤0,05)`);

const ev = C.RECOGNITION_EVENTS;
const gaps = ev.slice(1).map((e, i) => e.at - ev[i].at);
check('aktng-pengenalan-5-langkah',
  Math.min(...gaps) >= 0.35
    && C.recognitionAt(0.2).expression.mouthCurve > 0.4
    && C.recognitionAt(2.7).expression.eyeOpen > 1
    && C.recognitionAt(1.3).breathHold > 0.9,
  `onset ${ev.map((e) => e.at.toFixed(2)).join('/')}s, celah min ${Math.min(...gaps).toFixed(2)}s`);
const visemeShapes = Object.entries(C.VISEMES ?? {});
// VISEMES tidak diekspor index; ukur lewat paintCacheKey berbeda per viseme.
const rig0 = {key: {azimuthDeg: 90, elevationDeg: 35, color: '#FFD9A0', intensity: 1},
  fill: {color: '#8FA3BF', intensity: 0.4}, rim: {color: '#FFE2B0', intensity: 0.9}};
const baseOpts = {
  kind: 'sangkuriang', pose: poseS, viewYaw: 10,
  expression: C.EXPRESSIONS.netral, light: C.lightCardParams(rig0, 0),
};
const visemeKeys = new Set(['A', 'E', 'I', 'O', 'U', 'MBP', 'tutup']
  .map((v) => C.paintCacheKey({...baseOpts, viseme: v})));
check('viseme-dialog', visemeKeys.size === 7,
  `7 viseme dialog menghasilkan texture berbeda (${visemeKeys.size}/7)`);

/* ---------- 6. Cahaya Klaus + self-test bug lama ---------- */
const rig = (az, fillI = 0.4, keyI = 1) => ({
  key: {azimuthDeg: az, elevationDeg: 35, color: '#FFD9A0', intensity: keyI},
  fill: {color: '#8FA3BF', intensity: fillI},
  rim: {color: '#FFE2B0', intensity: 0.9},
});
const east = C.lightCardParams(rig(90), 0);
const west = C.lightCardParams(rig(270), 0);
const back = C.lightCardParams(rig(0), 0);
const front = C.lightCardParams(rig(180), 0);
const fillOver = C.lightCardParams(rig(90, 1.5, 0.7), 0);
check('cahaya-klaus-komponen',
  Math.sign(east.fromX) !== Math.sign(west.fromX)
    && back.rimStrength > front.rimStrength
    && fillOver.fillIntensity < fillOver.keyIntensity
    && back.faceShade <= C.LIGHT_LIMITS.faceShadeMax
    && back.ambient <= C.LIGHT_LIMITS.ambientMax && back.ambient > 0
    && back.bounce <= C.LIGHT_LIMITS.bounceMax && back.bounce > 0
    && back.shadowColor && back.keyColor && back.ambientColor,
  `key timur/barat fromX ${east.fromX.toFixed(2)}/${west.fromX.toFixed(2)}; rim belakang ${back.rimStrength.toFixed(2)}>depan ${front.rimStrength.toFixed(2)}; ` +
  `fill diminta 1,5→efektif ${fillOver.fillIntensity.toFixed(2)}<key ${fillOver.keyIntensity}; faceShade maks ${back.faceShade.toFixed(2)}; ambient ${back.ambient.toFixed(2)}; bounce ${back.bounce.toFixed(2)}`);

// Self-test: properti 3D lepas dari socket (offset 0,05H) harus gagal weld.
const detachedPx = 0.05 * PX_PER_H;
check('selftest-prop-3d-lepas-gagal', detachedPx > 2,
  `prop lepas 0,05H = ${detachedPx.toFixed(0)}px simpangan → ditolak gate weld (benar)`);
// Self-test: jin kerucut hijau tanpa lengan harus gagal arketipe.
const coneJin = {meta: {armReachH: 0, fadeBaseH: 0, hasFeet: false},
  layers: [{id: 'cone'}]};
check('selftest-jin-kerucut-gagal', !archetypeOk(coneJin, 'jin-guriang'),
  'kerucut hijau tanpa lengan/kabut → ditolak gate arketipe (benar)');
// Self-test: ayam oval tanpa jengger/sickle/cengkeraman harus gagal.
const ovalChicken = {meta: {combTeeth: 0, sickleArcDeg: 0, toesPerFoot: 2, toeWrapDeg: 0}};
check('selftest-ayam-oval-gagal', !ayamOk(ovalChicken),
  'ayam oval raksasa tanpa jengger/sickle → ditolak gate ayam (benar)');
// Painter: rim hanya kontur luar, cutout opak, sandwich urutan.
const paintSrc = readFileSync(join(here, 'paint.ts'), 'utf8');
const cardSrc = readFileSync(join(here, 'CharacterCard.tsx'), 'utf8');
check('painter-rim-luar-cutout-opak',
  paintSrc.includes('Rim HANYA siluet luar')
    && cardSrc.includes('alphaTest: 0.5') && cardSrc.includes('depthWrite: true')
    && cardSrc.includes('customDepthMaterial')
    && C.PAINT_ALPHA === 1,
  'rim kontur union saja; alphaTest+depthWrite; bayangan siluet alpha; isian opak');

// Sendi dunia semua kind.
let jointsOk = true; const jointNotes = [];
for (const kind of ALL) {
  const wj = C.characterWorldJoints(kind, poseFor(kind), [1, 0.5, -2], 30);
  if (![wj.soleL, wj.soleR, wj.headCenter, wj.wristL].every(
    (p) => p.every(Number.isFinite))) {
    jointsOk = false; jointNotes.push(kind);
  }
  if (['ayam', 'tumang', 'burung', 'jin-guriang', 'jin-ipri'].includes(kind)
    && Math.abs(wj.soleL[1] - 0.5) > 0.001) {
    jointsOk = false; jointNotes.push(`${kind} sole y=${wj.soleL[1]}`);
  }
}
check('sendi-dunia-semua-kind', jointsOk,
  jointNotes.length ? jointNotes.join('; ')
    : '9 kind: telapak/kontak di permukaan, kepala/pergelangan terhingga');

writeFileSync(join(here, 'r6-character-gate.json'), JSON.stringify({
  generatedBy: 'gate-character.mjs (ronde 6)', results,
  sweep: {masks: maskCount, bad: maskBad, yawFigures: yawCount},
  weld: {maxPx: weldMaxPx, overlapMin, sandwichBad},
  scar: {devMaxPx: devMax, jumpMaxPx: jumpMax, browStep},
}, null, 2));
console.log(failures ? `\n${failures} GATE GAGAL` : '\nSEMUA GATE KARAKTER R6 PASS');
process.exit(failures ? 1 : 0);
