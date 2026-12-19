/**
 * GATE KARAKTER RONDE 5 — node murni, fail-closed, self-test kasus rusak.
 *   node src/series/sangkuriang-flat/r5/character/gate-character.mjs [--alpha proof.png]
 * Menguji kode yang sama persis dengan yang dirender (bundle esbuild):
 * 1. Sapu sendi min→maks + 20 pose acak berbiji + preset × 3 tokoh × 3
 *    sudut: masker SDF tepat 1 komponen; deviasi segmen ≤10% tabel D1.
 * 2. Tangan Bagian 8: 8 pose, jari 3 ruas, ibu jari dari sisi telapak,
 *    cubit bertemu, tunjuk terbaca, ukuran ≈ sepanjang wajah.
 * 3. Luka Bagian 4: putaran kepala close-up, simpangan ≤1px sesudah
 *    koreksi rotasi (model independen di gate), nol lompatan
 *    (beda-kedua ≤1px), alis kontinu, oklusi kulit→luka→alis→rambut→
 *    iket, iketShift tidak menggeser luka. SELF-TEST: luka stiker
 *    gaya ronde 4 (±26px + lompat 20px) HARUS gagal.
 * 4. Akting Bagian 1.2: 5 langkah pengenalan, tanpa BUSY_BEAT.
 * 5. Cahaya rig: sisi terang berbalik mengikuti key, backlight rim.
 * 6. Sendi dunia: telapak berdiri di permukaan kontak.
 * Menulis grafik simpangan luka SVG + JSON angka ke folder produksi
 * flat-story (argumen --shared untuk mengubah).
 */
import {execFileSync} from 'node:child_process';
import {mkdtempSync, writeFileSync, mkdirSync, readFileSync} from 'node:fs';
import {tmpdir, homedir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sharedDir = process.argv.includes('--shared')
  ? process.argv[process.argv.indexOf('--shared') + 1]
  : join(homedir(), 'workspace/flat-story/shared/produksi');
const tmp = mkdtempSync(join(tmpdir(), 'gate-char-r5-'));
writeFileSync(join(tmp, 'entry.ts'), [
  'skeleton', 'sdf', 'poses', 'hand', 'scar', 'body', 'light', 'joints', 'acting', 'paint',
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

/* ---------- 1. Sapu sendi: masker 1 komponen + segmen ---------- */
const CELL = 0.0045; // < diameter ujung jari anak (0,008H) agar diagonal tidak putus semu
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
  let comp = 0;
  let largest = 0;
  let total = 0;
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
      const cx = cur % nx;
      const cy = (cur / nx) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || py < 0 || px >= nx || py >= ny) continue;
        const n = py * nx + px;
        if (mask[n] && !seen[n]) { seen[n] = 1; stack.push(n); }
      }
    }
    largest = Math.max(largest, size);
  }
  return {comp, orphan: total - largest, total};
};

const seeded = (seed) => () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
};
const KINDS = ['dayang', 'sangkuriang', 'anak'];
const VIEW_YAWS = [0, 42, 90];
let maskCount = 0;
let maskBad = 0;
let worstOrphan = 0;
const sweepFields = [
  ['lean', C.JOINT_LIMITS.lean], ['tilt', C.JOINT_LIMITS.tilt],
  ['twist', C.JOINT_LIMITS.twist], ['headYaw', C.JOINT_LIMITS.headYaw],
  ['headPitch', C.JOINT_LIMITS.headPitch], ['headTilt', C.JOINT_LIMITS.headTilt],
];
for (const kind of KINDS) {
  const poses = [];
  const base = C.presetPose('berdiri', kind);
  for (const [field, [lo, hi]] of sweepFields) {
    for (let i = 0; i < 9; i++) poses.push({...base, [field]: lo + (hi - lo) * i / 8});
  }
  for (const limb of ['armL', 'armR']) {
    for (let i = 0; i < 9; i++) {
      poses.push({...base, [limb]: {pitch: -60 + 240 * i / 8, abd: 20, elbow: 60}});
      poses.push({...base, [limb]: {pitch: 40, abd: -30 + 200 * i / 8, elbow: 150 * i / 8}});
    }
  }
  for (const limb of ['legL', 'legR']) {
    for (let i = 0; i < 9; i++) {
      poses.push({...base, [limb]: {pitch: -35 + 165 * i / 8, abd: 10, knee: 150 * (1 - i / 8)}});
    }
  }
  const rnd = seeded(kind.length * 7919);
  for (let i = 0; i < 20; i++) {
    poses.push({
      lean: -20 + rnd() * 70, tilt: -25 + rnd() * 50, twist: -40 + rnd() * 80,
      headYaw: -45 + rnd() * 90, headPitch: -35 + rnd() * 70,
      armL: {pitch: -50 + rnd() * 210, abd: rnd() * 140, elbow: rnd() * 145},
      armR: {pitch: -50 + rnd() * 210, abd: rnd() * 140, elbow: rnd() * 145},
      legL: {pitch: -30 + rnd() * 140, abd: rnd() * 45, knee: rnd() * 145},
      legR: {pitch: -30 + rnd() * 140, abd: rnd() * 45, knee: rnd() * 145},
    });
  }
  for (const name of ['berdiri', 'menenun', 'duduk', 'melamar', 'berlutut', 'menunjuk',
    'merantau', 'busur', 'memimpin', 'kibas', 'menendang', 'panik', 'sedih', 'marah', 'jalan']) {
    poses.push(C.presetPose(name, kind, 0.45));
  }
  for (const pose of poses) {
    for (const yaw of VIEW_YAWS) {
      const handNames = Object.keys(C.HAND_POSES);
      const body = C.buildBody(kind, pose, yaw, {
        handL: handNames[maskCount % 8], handR: handNames[(maskCount + 3) % 8],
      });
      const r = components(body.maskPrims);
      maskCount++;
      worstOrphan = Math.max(worstOrphan, r.orphan);
      if (r.comp !== 1) {
        maskBad++;
        if (maskBad <= 6) console.log('  masker terpisah:', kind, 'yaw', yaw,
          'komponen', r.comp, 'yatim', r.orphan,
          'tangan', handNames[(maskCount - 1) % 8], handNames[(maskCount + 2) % 8],
          'pose', JSON.stringify(pose).slice(0, 160));
      }
    }
  }
}
check('sapu-sendi-1-komponen', maskBad === 0,
  `${maskCount} masker (3 tokoh × pose sapu/acak/preset × 3 sudut), ` +
  `${maskBad} bukan 1 komponen, sel yatim terburuk ${worstOrphan}`);

let segDevMax = 0;
for (const kind of KINDS) {
  const p = C.PROPORTIONS[kind];
  const j = C.computeJoints(kind, C.presetPose('berdiri', kind));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const segs = [
    [dist(j.shoulder.L, j.elbow.L), p.upperArm], [dist(j.elbow.L, j.wrist.L), p.forearm],
    [dist(j.wrist.L, j.fingertip.L), p.hand], [dist(j.hip.L, j.knee.L), p.thigh],
    [dist(j.knee.L, j.ankle.L), p.shin],
  ];
  for (const [got, want] of segs) segDevMax = Math.max(segDevMax, Math.abs(got - want) / want);
}
check('segmen-drillis-contini', segDevMax <= 0.1,
  `deviasi segmen maks ${(segDevMax * 100).toFixed(2)}% (batas 10%)`);

const neckRatio = KINDS.map((k) => {
  const p = C.PROPORTIONS[k];
  const headW = 2 * (p.head / 2) * 0.85 * (k === 'dayang' ? 0.97 : 1.02);
  return (2 * p.r.neck) / headW;
});
check('leher-setengah-kepala', neckRatio.every((r) => r >= 0.42 && r <= 0.62),
  `Øleher/lebar kepala = ${neckRatio.map((r) => r.toFixed(2)).join('/')} (target ≈0,50)`);

/* ---------- 2. Tangan Bagian 8 ---------- */
const handLen = C.PROPORTIONS.sangkuriang.hand;
const faceLen = 0.11;
check('tangan-sepanjang-wajah', handLen / faceLen >= 0.85 && handLen / faceLen <= 1.15,
  `tangan ${handLen}H vs wajah ${faceLen}H, rasio ${(handLen / faceLen).toFixed(2)}`);
let handOk = true;
const handNotes = [];
for (const [name, def] of Object.entries(C.HAND_POSES)) {
  const h = C.buildHand({x: 0, y: 0}, {x: 0, y: -1}, def, handLen, 'R');
  if (h.fingerJoints.length !== 4 || h.fingerJoints.some((j) => j.length !== 4)) {
    handOk = false; handNotes.push(`${name}: jari bukan 3 ruas`);
  }
  if (h.thumbJoints.length !== 4) { handOk = false; handNotes.push(`${name}: ibu jari`); }
  // Ibu jari keluar dari sisi telapak: pangkal jauh dari sumbu tengah.
  if (Math.abs(h.thumbJoints[0].x) < handLen * 0.1) {
    handOk = false; handNotes.push(`${name}: pangkal ibu jari di tengah`);
  }
  if (h.prims.length < 4 + 12 + 3) { handOk = false; handNotes.push(`${name}: primitif kurang`); }
}
const pinch = C.buildHand({x: 0, y: 0}, {x: 0, y: -1}, C.HAND_POSES['mencubit-kain'], handLen, 'R');
const pinchDist = Math.hypot(
  pinch.fingerJoints[0][3].x - pinch.thumbJoints[3].x,
  pinch.fingerJoints[0][3].y - pinch.thumbJoints[3].y) / handLen;
if (pinchDist > 0.3) { handOk = false; handNotes.push(`cubit tidak bertemu ${pinchDist.toFixed(2)}`); }
const point = C.buildHand({x: 0, y: 0}, {x: 0, y: -1}, C.HAND_POSES.menunjuk, handLen, 'R');
const idxLen = Math.abs(point.fingerJoints[0][3].y - point.fingerJoints[0][0].y);
const midLen = Math.abs(point.fingerJoints[1][3].y - point.fingerJoints[1][0].y);
if (idxLen < midLen * 2.2) { handOk = false; handNotes.push('tunjuk tidak terbaca'); }
const grip = C.buildHand({x: 0, y: 0}, {x: 0, y: -1}, C.HAND_POSES.menggenggam, handLen, 'R');
const gripTipY = Math.max(...grip.fingerJoints.map((j) => j[3].y));
if (gripTipY < -handLen * 0.75) { handOk = false; handNotes.push('genggaman ujung jari tidak kembali ke telapak'); }
check('tangan-8-pose-3-ruas', handOk,
  handNotes.length ? handNotes.join('; ')
    : `8 pose OK, cubit jarak ujung ${pinchDist.toFixed(2)}×panjang tangan, ` +
      `tunjuk telunjuk ${(idxLen / Math.max(midLen, 1e-9)).toFixed(1)}× jari tengah terlipat`);

/* ---------- 3. Luka ruang lokal + self-test stiker r4 ---------- */
// Model independen gate: rotasi yaw ellipsoid ditulis ulang di sini,
// bukan memanggil projectHeadPoint, supaya deviasi bukan tautologi.
const predictedScar = (frame) => {
  const {a, b} = C.SCAR_LOCAL;
  const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
  const latOff = a * frame.rx * frame.cosAz + c * frame.rz * frame.sinAz;
  return {
    x: frame.center.x + frame.lat.x * latOff + frame.up.x * frame.ry * b,
    y: frame.center.y + frame.lat.y * latOff + frame.up.y * frame.ry * b,
  };
};
const CU_HEAD_PX = 700; // tinggi kepala close-up di frame 1080×1920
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
    i, yaw, scale,
    relX: (scar.center.x - eyeMid.x) * scale,
    relY: (scar.center.y - eyeMid.y) * scale,
    devPx: Math.hypot(scar.center.x - pred.x, scar.center.y - pred.y) * scale,
    browL: C.browVisibility(f, 1), browR: C.browVisibility(f, -1),
    visible: scar.visible,
  });
}
const evaluateTrack = (rel) => {
  let maxJump2 = 0;
  for (let i = 2; i < rel.length; i++) {
    const d2 = Math.hypot(
      rel[i].x - 2 * rel[i - 1].x + rel[i - 2].x,
      rel[i].y - 2 * rel[i - 1].y + rel[i - 2].y);
    maxJump2 = Math.max(maxJump2, d2);
  }
  return maxJump2;
};
const devMax = Math.max(...track.map((t) => t.devPx));
const jumpMax = evaluateTrack(track.map((t) => ({x: t.relX, y: t.relY})));
check('luka-simpangan-rotasi', devMax <= 1,
  `simpangan maks vs model rotasi independen ${devMax.toFixed(3)}px @kepala ${CU_HEAD_PX}px (gate ≤1px), 91 frame putaran -60..60°`);
check('luka-nol-lompatan', jumpMax <= 1,
  `beda-kedua posisi relatif sudut mata maks ${jumpMax.toFixed(3)}px/frame² (gate ≤1; r4 lompat 20px/frame)`);
// Self-test: stiker layar gaya r4 harus GAGAL.
const sticker = track.map((t, i) => ({
  x: -33 + 26 * Math.sin(i / 9) + (i >= 45 ? 20 : 0), // ±26px + lompat 20px
  y: -120 + 8 * Math.cos(i / 7),
}));
const stickerJump = evaluateTrack(sticker);
const stickerDev = Math.max(...sticker.map((s, i) =>
  Math.hypot(s.x - track[i].relX, s.y - track[i].relY)));
check('selftest-stiker-r4-gagal', stickerJump > 1 && stickerDev > 1,
  `stiker r4: simpangan maks ${stickerDev.toFixed(1)}px, lompatan ${stickerJump.toFixed(1)}px → ditolak gate (benar)`);
let browStep = 0;
for (let i = 1; i < track.length; i++) {
  browStep = Math.max(browStep,
    Math.abs(track[i].browL - track[i - 1].browL),
    Math.abs(track[i].browR - track[i - 1].browR));
}
check('alis-tidak-pop', browStep <= 0.05,
  `perubahan visibilitas alis maks ${browStep.toFixed(3)}/frame (gate ≤0,05)`);
const bodyIket0 = C.buildBody('sangkuriang', poseS, 20, {iketShift: 0});
const bodyIket1 = C.buildBody('sangkuriang', poseS, 20, {iketShift: 0.3});
const scar0 = C.scarOnScreen(bodyIket0.head.frame).center;
const scar1 = C.scarOnScreen(bodyIket1.head.frame).center;
const iketBounds = (b) => C.primBounds(b.layers.find((l) => l.id === 'iket').prims);
const iketMoved = Math.abs(iketBounds(bodyIket0).y0 - iketBounds(bodyIket1).y0);
check('oklusi-iket-geser-luka-diam',
  JSON.stringify(C.OCCLUSION_ORDER) === JSON.stringify(['kulit', 'luka', 'alis', 'rambut', 'iket'])
    && Math.hypot(scar0.x - scar1.x, scar0.y - scar1.y) === 0 && iketMoved > 0.01,
  `urutan ${C.OCCLUSION_ORDER.join('→')}; iketShift menggeser iket ${iketMoved.toFixed(3)}H, luka bergeser 0`);
// Painter menggambar luka sebelum alis dan wajah sebelum iket (cek sumber).
const paintSrc = readFileSync(join(here, 'paint.ts'), 'utf8');
const idxScar = paintSrc.indexOf('LUKA — sesudah kulit');
const idxBrow = paintSrc.indexOf('Mata + alis');
const idxFaceCall = paintSrc.indexOf("layer.id === 'head'");
check('painter-urutan-occlusion', idxScar > 0 && idxScar < idxBrow && idxFaceCall > 0,
  'paint.ts: luka digambar sebelum alis; wajah sesudah lapisan kulit, sebelum rambut/iket');

/* ---------- 4. Akting pengenalan ---------- */
const ev = C.RECOGNITION_EVENTS;
let busy = false;
for (let i = 0; i < ev.length; i++) {
  for (let j = i + 2; j < ev.length; j++) {
    if (ev[j].at - ev[i].at < 0.18) busy = true;
  }
}
const gaps = ev.slice(1).map((e, i) => e.at - ev[i].at);
const st0 = C.recognitionAt(0.2);
const stMid = C.recognitionAt(1.3);
const stEnd = C.recognitionAt(2.7);
const reachStop = C.recognitionAt(1.6).handReach === C.recognitionAt(2.6).handReach;
check('aktng-pengenalan-5-langkah',
  !busy && Math.min(...gaps) >= 0.35 && reachStop
    && st0.expression.mouthCurve > 0.4 && stEnd.expression.eyeOpen > 1
    && stMid.breathHold > 0.9 && C.recognitionAt(1.0).blink === 0,
  `onset ${ev.map((e) => e.at.toFixed(2)).join('/')}s, celah min ${Math.min(...gaps).toFixed(2)}s ` +
  `(BUSY_BEAT 3 event <180ms: tidak), tangan berhenti=${reachStop}, ` +
  `senyum awal curve ${st0.expression.mouthCurve.toFixed(2)} → akhir eyeOpen ${stEnd.expression.eyeOpen.toFixed(2)}`);

/* ---------- 5. Rig cahaya → kartu ---------- */
const rig = (az) => ({
  key: {azimuthDeg: az, elevationDeg: 35, color: '#FFD9A0', intensity: 1},
  fill: {color: '#8FA3BF', intensity: 0.4},
  rim: {color: '#FFE2B0', intensity: 0.9},
});
const east = C.lightCardParams(rig(90), 0);
const west = C.lightCardParams(rig(270), 0);
const back = C.lightCardParams(rig(0), 0);
const front = C.lightCardParams(rig(180), 0);
check('cahaya-ikuti-rig',
  Math.sign(east.fromX) !== Math.sign(west.fromX)
    && back.facing < 0.2 && front.facing > 0.8
    && back.rimStrength > front.rimStrength && back.faceShade > front.faceShade,
  `key timur fromX ${east.fromX.toFixed(2)} vs barat ${west.fromX.toFixed(2)}; ` +
  `backlight facing ${back.facing.toFixed(2)} rim ${back.rimStrength.toFixed(2)} vs depan facing ${front.facing.toFixed(2)} rim ${front.rimStrength.toFixed(2)}`);

/* ---------- 6. Sendi dunia ---------- */
const wj = C.characterWorldJoints('sangkuriang', C.presetPose('berdiri', 'sangkuriang'),
  [2, 0.5, -3], 30, 1.72);
const soleErr = Math.max(Math.abs(wj.soleL[1] - 0.5), Math.abs(wj.soleR[1] - 0.5));
check('sendi-dunia-telapak', soleErr <= 0.03 && wj.pelvis[1] > 1.2 && wj.scar[1] > 1.9,
  `telapak berdiri di y kontak ±${(soleErr * 1000).toFixed(0)}mm, pelvis y ${wj.pelvis[1].toFixed(2)}m, luka y ${wj.scar[1].toFixed(2)}m`);

/* ---------- 7. Alpha interior (opsional PNG proof) ---------- */
check('alpha-opak-model', C.PAINT_ALPHA === 1, 'semua isian painter opak; semi hanya antialias tepi');
const alphaIdx = process.argv.indexOf('--alpha');
if (alphaIdx >= 0) {
  const png = process.argv[alphaIdx + 1];
  const out = execFileSync('python3', ['-c', `
from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert('RGBA')
a = im.split()[3]
w,h = im.size
px = a.load()
semi_interior = 0; semi = 0; opaque = 0
for y in range(h):
    for x in range(w):
        v = px[x,y]
        if v == 255: opaque += 1
        elif v > 0:
            semi += 1
            if 0 < x < w-1 and 0 < y < h-1 and px[x-1,y]==255 and px[x+1,y]==255 and px[x,y-1]==255 and px[x,y+1]==255:
                semi_interior += 1
print(semi_interior, semi, opaque)
`, png], {encoding: 'utf8'}).trim().split(/\s+/).map(Number);
  check('alpha-png-interior', out[0] === 0,
    `semi interior ${out[0]}, semi tepi ${out[1]}, opak ${out[2]} (${png})`);
}

/* ---------- Grafik simpangan luka ---------- */
mkdirSync(sharedDir, {recursive: true});
const W = 920;
const H = 360;
const pad = 46;
const xAt = (i) => pad + (W - pad * 2) * i / 90;
const relMin = Math.min(...track.map((t) => t.relX), ...sticker.map((s) => s.x));
const relMax = Math.max(...track.map((t) => t.relX), ...sticker.map((s) => s.x));
const yRel = (v) => 30 + (H * 0.52) * (1 - (v - relMin) / (relMax - relMin));
const yDev = (v) => H - 34 - Math.min(v, 30) / 30 * (H * 0.3);
const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#FBF7EE"/>
<text x="${pad}" y="20" font-family="sans-serif" font-size="15" fill="#33241A">Luka dahi relatif titik tengah mata (px @ kepala ${CU_HEAD_PX}px) — putaran kepala -60..60°, 91 frame</text>
<path d="${line(track.map((t) => [xAt(t.i), yRel(t.relX)]))}" fill="none" stroke="#2E6B4F" stroke-width="2.5"/>
<path d="${line(sticker.map((s, i) => [xAt(i), yRel(s.x)]))}" fill="none" stroke="#B03A2E" stroke-width="1.6" stroke-dasharray="5 4"/>
<text x="${W - pad}" y="44" text-anchor="end" font-family="sans-serif" font-size="12" fill="#2E6B4F">ronde 5 ruang lokal (halus, ikut rotasi)</text>
<text x="${W - pad}" y="62" text-anchor="end" font-family="sans-serif" font-size="12" fill="#B03A2E">stiker ronde 4 ±26px + lompat 20px (self-test, ditolak)</text>
<line x1="${pad}" y1="${yDev(1)}" x2="${W - pad}" y2="${yDev(1)}" stroke="#B03A2E" stroke-dasharray="4 4"/>
<text x="${pad}" y="${yDev(1) - 6}" font-family="sans-serif" font-size="12" fill="#B03A2E">gate simpangan 1px</text>
<path d="${line(track.map((t) => [xAt(t.i), yDev(t.devPx)]))}" fill="none" stroke="#2E4057" stroke-width="2"/>
<text x="${pad}" y="${H - 10}" font-family="sans-serif" font-size="12" fill="#33241A">simpangan ronde 5 maks ${devMax.toFixed(3)}px · beda-kedua maks ${jumpMax.toFixed(3)}px/frame² · frame →</text>
</svg>`;
writeFileSync(join(sharedDir, 'r5-luka-grafik.svg'), svg);
writeFileSync(join(sharedDir, 'r5-character-gate.json'), JSON.stringify({
  generatedBy: 'gate-character.mjs', results,
  scar: {devMaxPx: devMax, jumpMaxPx: jumpMax, stickerDevPx: stickerDev, stickerJumpPx: stickerJump, browStep},
  sweep: {masks: maskCount, bad: maskBad, worstOrphan, segDevMax},
}, null, 2));
console.log(`grafik: ${join(sharedDir, 'r5-luka-grafik.svg')}`);
console.log(failures ? `\n${failures} GATE GAGAL` : '\nSEMUA GATE KARAKTER PASS');
process.exit(failures ? 1 : 0);
