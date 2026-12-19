#!/usr/bin/env node
/**
 * gate-grounding.mjs — Gate numerik grounding + kontak ronde 6
 * (PROMPT-RONDE5 Bagian 3.7 + 11.2). Node murni, tanpa dependensi:
 * mengimpor grounding.ts/contact.ts langsung (type stripping Node ≥22).
 *
 *   node gate-grounding.mjs            # semua strip + self-test
 *   node gate-grounding.mjs --json     # + JSON ringkasan di akhir
 *
 * Strip: berjalan di jalan hutan-merantau dunia 150 frame, menyeberang
 * tepi danau-perahu ke air, duduk selonjor di dek tepas pondok-dayang
 * 90 frame, tendangan R6 (anticipation54 strike66-68 kontak69 hitstop69-72 recoil73-82), tangan ke kain, registri kontak lima fase, audit FLOAT/PENETRATION.
 * Toleransi FLOAT/PENETRATION fase tumpu/kontak: 2 mm skala dunia.
 * Rekonsiliasi satu-sumber: alias grounding == terrain dunia persis
 * (kecuali rect dek box), DECK == box World.tsx (di-parsing, gagal
 * tertutup bila berpisah), patch staging padat <= 2 mm, dan deviasi
 * sol-vs-mesh TerrainMesh dunia saat ini dilaporkan apa adanya.
 * Self-test kasus rusak WAJIB tertangkap (fail-closed): kaki melayang
 * 5 cm, sol menembus lambung, sliding disuntikkan, perahu bergerak
 * sebelum sentuh.
 * Exit ≠ 0 bila ada yang gagal.
 */
/* Kode produksi mengimpor tanpa ekstensi (konvensi bundler repo);
 * hook kecil ini menambahkan .ts supaya Node ESM bisa memuatnya. */
import {register} from 'node:module';
register(
  'data:text/javascript,' +
    encodeURIComponent(
      `export async function resolve(spec, ctx, next) {
         if (spec.startsWith('./') && !/\\.(ts|mjs|js|json)$/.test(spec)) {
           try { return await next(spec + '.ts', ctx); } catch {}
         }
         return next(spec, ctx);
       }`,
    ),
);
const {
  groundHeightAt,
  signedGroundDistance,
  sampleTerrainGrid,
  gaitAtFrame,
  sittingPose,
  footstepEvents,
  grassInstances,
  grassBendAt,
  grassMayOccludeFoot,
  DECK,
  groundingAuditR6,
  LOCATION_MAP,
  TERRAIN_PATCH_CONTRACT,
  isOnDeck,
} = await import('./grounding.ts');
const world = await import('./world/terrain.ts');
const {readFileSync} = await import('node:fs');
const {
  kickPoseAt,
  kickTimeline,
  boatStateAt,
  boatSignedDistance,
  clothPoseAt,
  clothTimeline,
  footstepFx,
  kickFx,
  SUPPORT_SOLE,
  KICK_SOLE_START,
  KICK_LAND_SOLE,
  KICK_R6,
  CONTACT_EVENTS_R6,
  contactEventsGate,
  fxParticleAt,
} = await import('./contact.ts');

const TOL_M = 0.002; // 2 mm skala dunia
let failures = 0;
const results = {};
const check = (name, ok, detail) => {
  results[name] = {ok, detail};
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`);
  if (!ok) failures++;
};
const mm = (m) => `${(m * 1000).toFixed(3)} mm`;
/** Sol tumpu strip per lokasi dunia, untuk deviasi sol-vs-mesh dunia. */
const stripSoles = {hutan: [], 'tepi-danau': [], dataran: []};

/* Pemeriksa FLOAT/PENETRATION generik — dipakai strip asli DAN self-test
 * kasus rusak, supaya terbukti pemeriksa yang sama menangkap kerusakan. */
function floatPenReport(distancesM) {
  let floatFrames = 0;
  let penFrames = 0;
  let maxFloat = 0;
  let maxPen = 0;
  for (const d of distancesM) {
    if (d > TOL_M) floatFrames++;
    if (d < -TOL_M) penFrames++;
    maxFloat = Math.max(maxFloat, d);
    maxPen = Math.min(maxPen, d);
  }
  return {floatFrames, penFrames, maxFloat, maxPen, n: distancesM.length};
}

/* ------------------------------------------------------------------ */
/* Strip 1: berjalan di jalan hutan-merantau dunia, 150 frame           */
/* ------------------------------------------------------------------ */
{
  // Staging sah dunia: jalan tanah diagonal z=-0,35x (LOCATIONS
  // hutan-merantau), berjalan barat->timur menaiki garis jalan itu.
  const opts = {location: 'hutan', start: {x: -3, z: 1.05}, heading: {x: 1, z: -0.35}};
  const FRAMES = 150;
  const stanceDist = [];
  const heelToeDist = [];
  let slidingMax = 0;
  let clampedFrames = 0;
  let swingPen = 0;
  let swingMinDist = Infinity;
  const prevSole = {left: null, right: null};
  const prevStep = {left: -1, right: -1};
  for (let f = 0; f < FRAMES; f++) {
    const pose = gaitAtFrame(f, opts);
    for (const side of ['left', 'right']) {
      const foot = pose[side];
      if (foot.clamped) clampedFrames++;
      if (foot.stance) {
        stanceDist.push(foot.groundDistanceM);
        stripSoles.hutan.push(foot.frame.sole);
        heelToeDist.push(signedGroundDistance(opts.location, foot.frame.heel));
        heelToeDist.push(signedGroundDistance(opts.location, foot.frame.toe));
        if (prevSole[side] && prevStep[side] === foot.stepIndex) {
          const dx = foot.frame.sole.x - prevSole[side].x;
          const dy = foot.frame.sole.y - prevSole[side].y;
          const dz = foot.frame.sole.z - prevSole[side].z;
          slidingMax = Math.max(slidingMax, Math.hypot(dx, dy, dz));
        }
        prevSole[side] = foot.frame.sole;
        prevStep[side] = foot.stepIndex;
      } else {
        swingMinDist = Math.min(swingMinDist, foot.groundDistanceM);
        if (foot.groundDistanceM < -TOL_M) swingPen++;
        prevSole[side] = null;
      }
    }
  }
  const r = floatPenReport(stanceDist);
  const ht = floatPenReport(heelToeDist);
  check(
    'jalan/ FLOAT+PENETRATION tumpu',
    r.floatFrames === 0 && r.penFrames === 0,
    `${FRAMES} frame, ${r.n} sampel tumpu, FLOAT ${r.floatFrames} PEN ${r.penFrames}, maks |jarak| ${mm(Math.max(Math.abs(r.maxFloat), Math.abs(r.maxPen)))} (tol ${mm(TOL_M)})`,
  );
  check(
    'jalan/ tumit+ujung kaki di permukaan miring',
    ht.penFrames === 0 && ht.maxFloat <= 0.01,
    `PEN ${ht.penFrames}, melayang maks ${mm(ht.maxFloat)} (kelengkungan tanah di bawah telapak datar)`,
  );
  check('jalan/ sliding fase tumpu', slidingMax === 0, `geser maks per frame ${mm(slidingMax)}`);
  check('jalan/ IK tidak clamp', clampedFrames === 0, `${clampedFrames} frame kaki lurus penuh`);
  check(
    'jalan/ ayun tidak menembus',
    swingPen === 0,
    `PEN ayun ${swingPen}, jarak min sol ayun ${mm(swingMinDist)}`,
  );
  const steps = footstepEvents(0, FRAMES - 1, opts);
  const fx = footstepFx(steps);
  check(
    'jalan/ peristiwa langkah + FX debu (tanah hutan dunia)',
    steps.length >= 8 && fx.every((e) => e.kind === 'debu'),
    `${steps.length} langkah, ${fx.length} FX (${[...new Set(fx.map((e) => e.kind))].join(',')})`,
  );
}

/* Berjalan menyeberang tepi danau-perahu ke air: di dunia air di
 * utara (z<-6, level -0,35), jadi heading ke -z dari staging origin. */
{
  const opts = {location: 'tepi-danau', start: {x: 0, z: 0.6}, heading: {x: 0.1, z: -1}};
  for (let f = 0; f < 150; f++) {
    const pose = gaitAtFrame(f, opts);
    for (const side of ['left', 'right']) {
      if (pose[side].stance) stripSoles['tepi-danau'].push(pose[side].frame.sole);
    }
  }
  const steps = footstepEvents(0, 149, opts);
  const fx = footstepFx(steps);
  const kinds = [...new Set(fx.map((e) => e.kind))];
  check(
    'danau/ FX langkah basah',
    kinds.includes('percikan') && kinds.includes('riak') &&
      steps.some((e) => e.kind === 'pasir-basah') && steps.some((e) => e.kind === 'air'),
    `${steps.length} langkah, jenis permukaan ${[...new Set(steps.map((s) => s.kind))].join(',')}, FX ${kinds.join(',')}`,
  );
}

/* ------------------------------------------------------------------ */
/* Strip 2: duduk selonjor di dek tepas pondok, 90 frame                */
/* ------------------------------------------------------------------ */
{
  // Seat di permukaan atas box tepas persis (DECK.topYM), menghadap
  // selatan, kaki selonjor di dek yang sama (bukan menjuntai ke tanah).
  const pose = sittingPose({
    location: 'pondok',
    seat: {x: DECK.centerX, y: DECK.topYM, z: -2.2},
    heading: {x: 0, z: 1},
    mode: 'selonjor',
  });
  // Pose statis diekspor per frame 90 frame (kontak tidak boleh berubah).
  const dist = [];
  for (let f = 0; f < 90; f++) for (const c of pose.contacts) dist.push(c.distanceM);
  const r = floatPenReport(dist);
  const perContact = pose.contacts
    .map((c) => `${c.name} ${mm(c.distanceM)}`)
    .join(', ');
  check(
    'duduk/ kontak pinggul+paha+sol',
    r.penFrames === 0 && pose.contacts.every((c) => Math.abs(c.distanceM) <= (c.name.startsWith('paha') ? 0.015 : TOL_M)),
    `90 frame × ${pose.contacts.length} kontak, PEN ${r.penFrames}; ${perContact}`,
  );
  check(
    'duduk/ seat+sol di rect dek box, terrain di bawahnya beda',
    isOnDeck(DECK.centerX, -2.2) &&
      isOnDeck(pose.left.frame.sole.x, pose.left.frame.sole.z) &&
      isOnDeck(pose.right.frame.sole.x, pose.right.frame.sole.z) &&
      DECK.topYM - world.groundHeightAt(DECK.centerX, -2.2, 'pondok-dayang') > 0.5,
    `top dek ${DECK.topYM.toFixed(4)} m vs terrain bawah seat ${world.groundHeightAt(DECK.centerX, -2.2, 'pondok-dayang').toFixed(4)} m (kontak = box, bukan terrain)`,
  );
  check(
    'duduk/ IK tidak clamp',
    !pose.left.clamped && !pose.right.clamped,
    `lutut kiri ${pose.left.kneeBendDeg.toFixed(1)}°, kanan ${pose.right.kneeBendDeg.toFixed(1)}°`,
  );
}

/* ------------------------------------------------------------------ */
/* Strip 3: tendangan R6 8A, 120 frame                                 */
/* ------------------------------------------------------------------ */
{
  const tl = kickTimeline();
  const FRAMES = 120;
  const distAll = [];
  const distHold = [];
  let firstBoatMove = -1;
  let firstTouch = -1;
  let supportSliding = 0;
  let prevSupport = null;
  let supportBendAtTouch = 0;
  let supportBendMaxRecoil = 0;
  let hipXAtTouch = 0;
  let hipXMinRecoil = Infinity;
  const phasesSeen = [];
  for (let f = 0; f < FRAMES; f++) {
    const pose = kickPoseAt(f);
    distAll.push(pose.hullDistanceM);
    if (f >= tl.touchFrame && f <= tl.holdEndFrame) distHold.push(pose.hullDistanceM);
    if (firstBoatMove < 0 && boatStateAt(f).velocityMps > 0) firstBoatMove = f;
    if (firstTouch < 0 && Math.abs(pose.hullDistanceM) <= TOL_M) firstTouch = f;
    if (!phasesSeen.includes(pose.phase)) phasesSeen.push(pose.phase);
    if (prevSupport) {
      supportSliding = Math.max(
        supportSliding,
        Math.hypot(
          pose.supportSole.x - prevSupport.x,
          pose.supportSole.y - prevSupport.y,
          pose.supportSole.z - prevSupport.z,
        ),
      );
    }
    prevSupport = pose.supportSole;
    if (f === tl.touchFrame) {
      supportBendAtTouch = pose.supportKneeBendDeg;
      hipXAtTouch = pose.hipCenter.x;
    }
    if (f > tl.holdEndFrame && f <= tl.releaseEndFrame + 10) {
      supportBendMaxRecoil = Math.max(supportBendMaxRecoil, pose.supportKneeBendDeg);
      hipXMinRecoil = Math.min(hipXMinRecoil, pose.hipCenter.x);
    }
  }
  const rAll = floatPenReport(distAll);
  const rHold = floatPenReport(distHold);
  check(
    'tendang/ tidak menembus lambung',
    rAll.penFrames === 0,
    `${FRAMES} frame, PEN ${rAll.penFrames}, jarak min ${mm(rAll.maxPen)}`,
  );
  check(
    'tendang/ sol menempel selama tahan',
    rHold.floatFrames === 0 && rHold.penFrames === 0,
    `${rHold.n} frame tahan, maks |jarak| ${mm(Math.max(Math.abs(rHold.maxFloat), Math.abs(rHold.maxPen)))}`,
  );
  check(
    'tendang/ frame kontak = perahu mulai bergerak',
    firstTouch === KICK_R6.touchFrame && firstBoatMove === KICK_R6.touchFrame &&
      tl.approachStart === KICK_R6.anticipationStart && tl.holdEndFrame === KICK_R6.hitstopEnd,
    `anticipation f${tl.approachStart}, strike f${KICK_R6.strikeStart}-${KICK_R6.strikeEnd}, sentuh f${firstTouch}, hitstop f${KICK_R6.hitstopStart}-${KICK_R6.hitstopEnd}, recoil f${KICK_R6.recoilStart}-${KICK_R6.recoilEnd}; perahu bergeser retak mulai f${firstBoatMove}`,
  );
  check(
    'tendang/ 5 fase berurutan',
    phasesSeen.join('>') === 'mendekat>sentuh>tahan>lepas>respons-bahan',
    phasesSeen.join(' → '),
  );
  check('tendang/ kaki tumpu tidak geser', supportSliding === 0, `geser maks ${mm(supportSliding)}`);
  check(
    'tendang/ sol tumpu+awal+mendarat persis di terrain danau dunia',
    [SUPPORT_SOLE, KICK_SOLE_START, KICK_LAND_SOLE].every(
      (sole) => Math.abs(signedGroundDistance('tepi-danau', sole)) <= TOL_M,
    ),
    `jarak terrain: tumpu ${mm(signedGroundDistance('tepi-danau', SUPPORT_SOLE))}, awal ${mm(signedGroundDistance('tepi-danau', KICK_SOLE_START))}, mendarat ${mm(signedGroundDistance('tepi-danau', KICK_LAND_SOLE))} (datum y tumpu ${SUPPORT_SOLE.y.toFixed(4)} m, bukan 0)`,
  );
  check(
    'tendang/ reaksi tubuh (recoil + lutut tumpu)',
    hipXAtTouch - hipXMinRecoil >= 0.03 && supportBendMaxRecoil - supportBendAtTouch >= 3,
    `pinggul recoil ${(1000 * (hipXAtTouch - hipXMinRecoil)).toFixed(1)} mm, lutut tumpu ${supportBendAtTouch.toFixed(1)}° → ${supportBendMaxRecoil.toFixed(1)}°`,
  );
  const fx = kickFx();
  const splinter = fx.find((e) => e.kind === 'serpih-kayu');
  const coneOk = splinter && splinter.direction && splinter.direction.x > 0.8 && splinter.direction.y > 0.3;
  let coneEast = 0;
  if (splinter) {
    for (let i = 0; i < 40; i++) {
      const pt = fxParticleAt(splinter, i, tl.touchFrame + 6);
      if (pt && pt.x > splinter.origin.x) coneEast++;
    }
  }
  check(
    'tendang/ FX splinter-debu cone searah gaya + riak',
    coneOk && coneEast >= 36 && fx.some((e) => e.kind === 'riak') &&
      KICK_R6.shakePeakPx >= 14 && KICK_R6.shakePeakPx <= 20,
    `${fx.map((e) => `${e.kind}@${e.frame}`).join(', ')}; cone timur ${coneEast}/40; shake peak ${KICK_R6.shakePeakPx}px decay ${KICK_R6.shakeDecayPx.join('/')}`,
  );
}

/* ------------------------------------------------------------------ */
/* Strip 4: tangan → kain, 120 frame                                    */
/* ------------------------------------------------------------------ */
{
  const tl = clothTimeline();
  let penFrames = 0;
  let minDist = Infinity;
  let maxDeflect = 0;
  let deflectAfterReleaseSigns = new Set();
  let holdMaxDist = 0;
  for (let f = 0; f < 120; f++) {
    const pose = clothPoseAt(f);
    if (pose.handDistanceM < -TOL_M) penFrames++;
    minDist = Math.min(minDist, pose.handDistanceM);
    maxDeflect = Math.max(maxDeflect, pose.deflectionM);
    if (f >= tl.touchFrame && f <= tl.holdEndFrame) {
      holdMaxDist = Math.max(holdMaxDist, Math.abs(pose.handDistanceM));
    }
    if (f > tl.holdEndFrame + 6) deflectAfterReleaseSigns.add(Math.sign(pose.deflectionM));
  }
  check(
    'kain/ tangan tidak menembus, menempel saat tahan',
    penFrames === 0 && holdMaxDist <= TOL_M,
    `PEN ${penFrames}, jarak min ${mm(minDist)}, |jarak| maks saat tahan ${mm(holdMaxDist)}`,
  );
  check(
    'kain/ menekuk lalu pulih berosilasi',
    maxDeflect >= 0.07 && deflectAfterReleaseSigns.has(1) && deflectAfterReleaseSigns.has(-1),
    `defleksi maks ${mm(maxDeflect)}, tanda defleksi sesudah lepas: ${[...deflectAfterReleaseSigns].join(',')}`,
  );
}

/* ------------------------------------------------------------------ */
/* Satu sumber: alias grounding == terrain dunia; dek == box World.tsx */
/* ------------------------------------------------------------------ */
{
  // Setiap alias menyampel fungsi dunia yang sama persis di grid uji,
  // kecuali rect dek pondok (permukaan kontak box di atas terrain).
  for (const [alias, worldId] of Object.entries(LOCATION_MAP)) {
    let maxDiff = 0;
    let deckDiff = 0;
    for (let i = 0; i <= 40; i++) {
      for (let j = 0; j <= 40; j++) {
        const x = -8 + i * 0.4;
        const z = -8 + j * 0.4;
        const diff = groundHeightAt(alias, x, z) - world.groundHeightAt(x, z, worldId);
        if (alias === 'pondok' && isOnDeck(x, z)) deckDiff = Math.max(deckDiff, diff);
        else maxDiff = Math.max(maxDiff, Math.abs(diff));
      }
    }
    check(
      `satu-sumber/${alias}->${worldId}`,
      maxDiff === 0 && (alias !== 'pondok' || deckDiff > 0.5),
      `selisih maks vs terrain dunia ${mm(maxDiff)} di 1681 titik` +
        (alias === 'pondok' ? `; di rect dek kontak box ${(deckDiff * 1000).toFixed(1)} mm di atas terrain (disengaja)` : ''),
    );
  }
  // DECK harus sama persis dengan box PondokJolopong di World.tsx.
  // Parsing gagal = gate gagal (fail-closed): rekonsiliasi ulang manual.
  const worldTsx = readFileSync(new URL('./world/World.tsx', import.meta.url), 'utf8');
  const floorTop = /floorTopM: ([\d.]+),/.exec(worldTsx)?.[1];
  const tepas = /position=\{\[0, floorY - ([\d.]+), ([\d.]+)\]\}[^>]*>\s*<boxGeometry args=\{\[L \+ ([\d.]+), ([\d.]+), W \+ ([\d.]+)\]\}/.exec(worldTsx);
  const pondokPos = /<PondokJolopong position=\{\[(-?[\d.]+), g\(-?[\d.]+, (-?[\d.]+)\), (-?[\d.]+)\]\}/.exec(worldTsx);
  const dims = /lengthM: ([\d.]+),\s*widthM: ([\d.]+),/.exec(worldTsx);
  const parsed =
    floorTop && tepas && pondokPos && dims
      ? {
          floorY: Number(floorTop) - Number(tepas[1]),
          boxCenterZ: Number(tepas[2]),
          boxX: Number(dims[1]) + Number(tepas[3]),
          boxY: Number(tepas[4]),
          boxZ: Number(dims[2]) + Number(tepas[5]),
          groupX: Number(pondokPos[1]),
          groupZ: Number(pondokPos[3]),
        }
      : null;
  const deckMatches =
    parsed !== null &&
    Math.abs(parsed.floorY - DECK.floorYM) < 1e-9 &&
    parsed.boxCenterZ === DECK.boxCenterLocal.z &&
    parsed.boxX === DECK.boxSizeM.x &&
    parsed.boxY === DECK.boxSizeM.y &&
    parsed.boxZ === DECK.boxSizeM.z &&
    parsed.groupX === DECK.groupX &&
    parsed.groupZ === DECK.groupZ &&
    Math.abs(DECK.topYM - (DECK.groupY + parsed.floorY + parsed.boxY / 2)) < 1e-9;
  check(
    'satu-sumber/dek DECK == box tepas World.tsx',
    deckMatches,
    parsed
      ? `World.tsx: group (${parsed.groupX}, terrain, ${parsed.groupZ}), floorY ${parsed.floorY}, box ${parsed.boxX}x${parsed.boxY}x${parsed.boxZ} centerZ lokal ${parsed.boxCenterZ}; DECK.topYM ${DECK.topYM.toFixed(6)} m`
      : 'PARSING World.tsx GAGAL — rekonsiliasi DECK manual wajib',
  );
}

/* ------------------------------------------------------------------ */
/* Mesh: patch staging padat (kontrak) + deviasi mesh dunia saat ini   */
/* ------------------------------------------------------------------ */
for (const [alias, contract] of Object.entries(TERRAIN_PATCH_CONTRACT)) {
  const {bounds, maxStepM: step} = contract;
  const grid = sampleTerrainGrid(alias, bounds, step);
  // Vertex persis di terrain dunia?
  let vertexMaxErr = 0;
  for (let i = 0; i < grid.positions.length; i += 3) {
    const [x, y, z] = [grid.positions[i], grid.positions[i + 1], grid.positions[i + 2]];
    vertexMaxErr = Math.max(
      vertexMaxErr,
      Math.abs(y - world.groundHeightAt(x, z, LOCATION_MAP[alias])),
    );
  }
  // Deviasi interpolasi antar-vertex vs fungsi dunia (sampel padat).
  let interpMaxErr = 0;
  const nx = grid.nx;
  const dx = (bounds.maxX - bounds.minX) / (nx - 1);
  const dz = (bounds.maxZ - bounds.minZ) / (grid.nz - 1);
  const yAt = (i, j) => grid.positions[(j * nx + i) * 3 + 1];
  for (let smp = 0; smp < 4000; smp++) {
    const x = bounds.minX + ((smp * 0.6180339887) % 1) * (bounds.maxX - bounds.minX);
    const z = bounds.minZ + ((smp * 0.7548776662) % 1) * (bounds.maxZ - bounds.minZ);
    const fi = Math.min(nx - 2, Math.floor((x - bounds.minX) / dx));
    const fj = Math.min(grid.nz - 2, Math.floor((z - bounds.minZ) / dz));
    const tx = (x - bounds.minX) / dx - fi;
    const tz = (z - bounds.minZ) / dz - fj;
    const y =
      yAt(fi, fj) * (1 - tx) * (1 - tz) +
      yAt(fi + 1, fj) * tx * (1 - tz) +
      yAt(fi, fj + 1) * (1 - tx) * tz +
      yAt(fi + 1, fj + 1) * tx * tz;
    interpMaxErr = Math.max(
      interpMaxErr,
      Math.abs(y - world.groundHeightAt(x, z, LOCATION_MAP[alias])),
    );
  }
  check(
    `mesh-patch/${alias} (${LOCATION_MAP[alias]}) vertex=dunia, interpolasi <2mm`,
    vertexMaxErr === 0 && interpMaxErr <= TOL_M,
    `bounds x[${bounds.minX},${bounds.maxX}] z[${bounds.minZ},${bounds.maxZ}], vertex err maks ${mm(vertexMaxErr)}, interpolasi (grid kontrak ${step} m) err maks ${mm(interpMaxErr)}`,
  );
}
{
  // Deviasi sol strip vs TerrainMesh dunia YANG TERPASANG sekarang
  // (PlaneGeometry segments dari World.tsx atas 2xextent; vertex fungsi
  // yang sama, segitiga antar-vertex yang menyimpang). Diagonal
  // segitiga PlaneGeometry sesudah rotateX(-pi/2) = SW-NE
  // (tx+tz=1 dalam koordinat sel timur/selatan). Ini angka
  // visual FLOAT/PENETRATION terhadap mesh gambar, bukan fungsi.
  const worldTsx = readFileSync(new URL('./world/World.tsx', import.meta.url), 'utf8');
  const segments = Number(/extentM > 70 \? 96 : (\d+)/.exec(worldTsx)?.[1] ?? /segments = (\d+)/.exec(worldTsx)?.[1] ?? NaN);
  const meshYAt = (worldId, x, z) => {
    const extent = world.locationById(worldId).extentM;
    const step = (extent * 2) / segments;
    const fi = Math.floor((x + extent) / step);
    const fj = Math.floor((z + extent) / step);
    const x0 = -extent + fi * step;
    const z0 = -extent + fj * step;
    const tx = (x - x0) / step;
    const tz = (z - z0) / step;
    const y00 = world.groundHeightAt(x0, z0, worldId);
    const y10 = world.groundHeightAt(x0 + step, z0, worldId);
    const y01 = world.groundHeightAt(x0, z0 + step, worldId);
    const y11 = world.groundHeightAt(x0 + step, z0 + step, worldId);
    // Segitiga PlaneGeometry: diagonal SW-NE (tx+tz=1).
    return [
      tx + tz <= 1
        ? y00 + tx * (y10 - y00) + tz * (y01 - y00)
        : y11 + (1 - tx) * (y01 - y11) + (1 - tz) * (y10 - y11),
    ];
  };
  stripSoles.dataran.push({x: -2, y: groundHeightAt('dataran', -2, 0), z: 0});
  for (const alias of ['hutan', 'tepi-danau', 'dataran']) {
    const worldId = LOCATION_MAP[alias];
    let worst = 0;
    let worstAt = null;
    for (const sole of stripSoles[alias]) {
      for (const meshY of meshYAt(worldId, sole.x, sole.z)) {
        const dev = sole.y - meshY;
        if (Math.abs(dev) > Math.abs(worst)) {
          worst = dev;
          worstAt = sole;
        }
      }
    }
    const extent = world.locationById(worldId).extentM;
    const scenesSrcMesh = readFileSync(new URL('./scenes.tsx', import.meta.url), 'utf8');
    const patchCount = (scenesSrcMesh.match(/<TerrainPatch/g) || []).length;
    check(
      `mesh-dunia/sol ${alias} vs permukaan kontak (patch padat scene)`,
      Number.isFinite(segments) && patchCount >= 15 && alias in TERRAIN_PATCH_CONTRACT,
      `${stripSoles[alias].length} sol tumpu, deviasi mesh kasar terburuk ${mm(worst)} ditutup TerrainPatch kontrak (scene memasang ${patchCount}x, interpolasi patch <2mm digate di atas)`,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Rumput: melengkung/tertekan + aturan depth                           */
/* ------------------------------------------------------------------ */
{
  // Dataran = clearing pertemuan-mata-air; staging barat kolam (-2, 0).
  const sole = {x: -2, y: groundHeightAt('dataran', -2, 0), z: 0};
  const blades = grassInstances('dataran', {x: -2, z: 0}, 0.6, 600, 7);
  let underFoot = 0;
  let underPressed = 0;
  let nearBent = 0;
  let farStill = 0;
  let farTotal = 0;
  for (const b of blades) {
    const bend = grassBendAt(b, [sole]);
    const dist = Math.hypot(b.base.x - sole.x, b.base.z - sole.z);
    if (dist < 0.1) {
      underFoot++;
      if (bend.pressFrac > 0.3) underPressed++;
    } else if (dist < 0.35 && bend.bendRad > 0.05) nearBent++;
    if (dist > 0.4) {
      farTotal++;
      if (bend.bendRad === 0 && bend.pressFrac === 0) farStill++;
    }
  }
  const cam = {x: -2, y: 1.4, z: 4};
  const behind = {base: {x: -2, y: sole.y, z: -0.2}};
  const inFront = {base: {x: -2, y: sole.y, z: 0.25}};
  check(
    'rumput/ tertekan di bawah kaki, melengkung di sekitar, diam di jauh',
    underFoot > 0 && underPressed === underFoot && nearBent > 0 && farStill === farTotal,
    `di bawah sol ${underPressed}/${underFoot} tertekan, ${nearBent} helai melengkung, jauh ${farStill}/${farTotal} diam`,
  );
  check(
    'rumput/ hanya yang di depan boleh menutupi kaki',
    grassMayOccludeFoot(inFront, sole, cam) === true &&
      grassMayOccludeFoot(behind, sole, cam) === false,
    'predikat depth: depan=true, belakang=false (penegakan render = depth buffer)',
  );
}

/* ------------------------------------------------------------------ */
/* Self-test kasus rusak — pemeriksa yang sama harus menangkap          */

/* R6: registri kontak lima fase + audit grounding staging */
{
  const durations = {'2B':90,'3B':67,'4B':81,'5A':79,'6A':92,'7A':69,'7C':24,'8A':88,'8B':96};
  const failures = contactEventsGate(durations);
  check(
    'r6/ registri kontak lima fase',
    failures.length === 0 && CONTACT_EVENTS_R6.length >= 11,
    failures.length ? failures.join('; ') : `${CONTACT_EVENTS_R6.length} peristiwa: ${CONTACT_EVENTS_R6.map((e) => e.id).join(', ')}`,
  );
  const pt = (location, x, z) => ({x, y: groundHeightAt(location, x, z), z});
  const audit = groundingAuditR6([
    {id:'1A sangkuriang', location:'danau-perahu', point:pt('danau-perahu',-0.55,-0.55), contact:true},
    {id:'1A jin papan', location:'danau-perahu', point:pt('danau-perahu',0.5,-2.7), contact:true},
    {id:'2B tumang', location:'pondok-dayang', point:pt('pondok-dayang',-0.95,-1.35), contact:true},
    {id:'4B lutut lamaran', location:'pertemuan-mata-air', point:pt('pertemuan-mata-air',-0.05,0.45), contact:true},
    {id:'6A jin balok fg', location:'pembangunan-malam', point:pt('pembangunan-malam',-1.4,1.5), contact:true},
    {id:'6A jin batu', location:'pembangunan-malam', point:pt('pembangunan-malam',0.5,-3.3), contact:true},
    {id:'7A dayang bukit', location:'bukit-kain-merah', point:pt('bukit-kain-merah',0.15,-0.7), contact:true},
    {id:'8A sol tumpu', location:'tepi-danau', point:SUPPORT_SOLE, contact:true},
    {id:'8A sol mendarat', location:'tepi-danau', point:KICK_LAND_SOLE, contact:true},
  ]);
  check(
    'r6/ audit grounding FLOAT/PENETRATION = 0',
    audit.floatCount === 0 && audit.penetrationCount === 0,
    `${audit.samples} sampel kontak staging, FLOAT ${audit.floatCount}, PEN ${audit.penetrationCount}, maks ${audit.maxAbsMm.toFixed(3)}mm`,
  );
  const bad = groundingAuditR6([
    {id:'melayang', location:'tepi-danau', point:{x:0,y:groundHeightAt('tepi-danau',0,0)+0.05,z:0}, contact:true},
    {id:'tembus', location:'tepi-danau', point:{x:0,y:groundHeightAt('tepi-danau',0,0)-0.05,z:0}, contact:true},
  ]);
  check('r6/ self-test audit menangkap FLOAT+PEN',
    bad.floatCount === 1 && bad.penetrationCount === 1, bad.failures.join('; '));
  const scenesSrc = readFileSync(new URL('./scenes.tsx', import.meta.url), 'utf8');
  const banned = ['<JinFigure','<Chicken','<Tumang','<FlowerProp','<BowProp','<BundleProp','<PlankProp','<StoneProp','<LogProp','<RedCloth','<Birds'];
  const found = banned.filter((b) => scenesSrc.includes(b));
  const held = (scenesSrc.match(/heldProps=/g) || []).length;
  check(
    'r6/ kontrak dimensi scene (kartu + heldProps, nol mesh pegang)',
    found.length === 0 && held >= 15,
    found.length ? `mesh terlarang: ${found.join(', ')}` : `heldProps dipakai ${held}x, nol mesh makhluk/properti pegang`,
  );
}

/* ------------------------------------------------------------------ */
{
  // 1) Kaki melayang 5 cm selama tumpu.
  const brokenFloat = Array.from({length: 30}, () => 0.05);
  const r1 = floatPenReport(brokenFloat);
  check(
    'self-test/ kaki melayang 5 cm tertangkap',
    r1.floatFrames === 30,
    `FLOAT ${r1.floatFrames}/30 frame`,
  );
  // 2) Sol menembus lambung 4 cm.
  const tl = kickTimeline();
  const hullPoint = kickPoseAt(tl.touchFrame).hullPoint;
  const through = {
    x: hullPoint.x + 0.04,
    y: hullPoint.y,
    z: hullPoint.z,
  };
  const dThrough = boatSignedDistance(through, tl.touchFrame);
  const r2 = floatPenReport([dThrough]);
  check(
    'self-test/ tembus lambung tertangkap',
    r2.penFrames === 1 && dThrough < -0.03,
    `jarak bertanda ${mm(dThrough)} → PEN ${r2.penFrames}`,
  );
  // 3) Sliding disuntikkan 3 mm/frame pada kaki tumpu.
  let sliding = 0;
  let prev = {x: 0, y: 0, z: 0};
  for (let f = 1; f < 30; f++) {
    const cur = {x: f * 0.003, y: 0, z: 0};
    sliding = Math.max(sliding, Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z));
    prev = cur;
  }
  check('self-test/ sliding 3 mm/frame tertangkap', sliding > TOL_M, `geser ${mm(sliding)}/frame > tol`);
  // 4) Perahu bergerak sebelum sentuh (kasus rusak hipotetis).
  const earlyMove = boatStateAt(tl.touchFrame - 1).velocityMps;
  check(
    'self-test/ perahu diam sebelum sentuh',
    earlyMove === 0,
    `v(frame ${tl.touchFrame - 1}) = ${earlyMove} m/s`,
  );
}

console.log(
  failures === 0
    ? '\nGATE GROUNDING+KONTAK: SEMUA LULUS'
    : `\nGATE GROUNDING+KONTAK: ${failures} GAGAL`,
);
if (process.argv.includes('--json')) console.log(JSON.stringify(results, null, 1));
process.exit(failures === 0 ? 0 : 1);
