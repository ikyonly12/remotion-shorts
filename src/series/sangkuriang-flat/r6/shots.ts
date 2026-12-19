/**
 * R6 data shot Sangkuriang — SATU sumber timing/kamera/transisi scene.
 * 21 shot, 1788 frame @30fps (59,61 dtk) persis tabel r6-shotlist.md.
 * Kolom penyutradaraan lengkap: ~/workspace/flat-story/shared/produksi/
 * r6-shotlist.md; file ini membawa bagian yang bisa dieksekusi/di-gate:
 * durasi, kamera awal/akhir, azimut kartu, ukuran shot, transisi/
 * jembatan, anggaran gerak rancangan.
 *
 * Kontrak dimensi R6: semua makhluk CharacterCard 2,5D + heldProps;
 * dunia/perahu 3D. Kamera aman kartu: CU az<=10, utama az<=15, arc<=12,
 * whip tepat sekali (7B->7C), dolly-zoom tepat sekali (8A).
 *
 * Gate numerik: node gate-grounding.mjs (grounding/kontak) dan
 * runR6CameraGate() di bawah (esbuild bundle entry sementara).
 */
import {
  cameraPoseAt,
  framingChange,
  orbitCam,
  parallaxResidualPx,
  probePoints,
  project,
  vLerp,
  FPS,
  FRAME_W,
  type CameraMoveKind,
  type CameraSpec,
  type ShotSize,
  type Vec3,
} from './camera';
import {
  isContinuing,
  transitionStats,
  type MotionBudget,
  type Transition,
} from './transitions';

export type Shot = {
  id: string;
  start: number;
  duration: number;
  label: string;
  /** Fase look bible: indah/mencekam/fajar-palsu/klimaks/megah. */
  phase: 'mencekam' | 'indah' | 'indah-retak' | 'fajar-palsu' | 'klimaks' | 'megah';
  camera: CameraSpec;
  probeDepths?: readonly number[];
  framingException?: string;
  transitionIn: Transition;
  motion: MotionBudget;
};

type CamArgs = {
  kind: CameraMoveKind;
  d: readonly [number, number];
  az: readonly [number, number];
  el: readonly [number, number];
  target: readonly [Vec3, Vec3];
  fov: readonly [number, number];
  size: ShotSize;
  cardAz: readonly [number, number];
  holdWindow?: readonly [number, number];
  gazeOmega?: number;
  handheld?: {ampPx: number; hz: number};
  impactFrames?: readonly number[];
  whip?: CameraSpec['whip'];
  dollyZoom?: CameraSpec['dollyZoom'];
  rackFocus?: CameraSpec['rackFocus'];
  impactShake?: CameraSpec['impactShake'];
};

const cam = (a: CamArgs): CameraSpec => {
  const camStart = orbitCam(a.target[0], a.d[0], a.az[0], a.el[0]);
  const camEnd = orbitCam(a.target[1], a.d[1], a.az[1], a.el[1]);
  const midTarget = vLerp(a.target[0], a.target[1], 0.5);
  const camMid = orbitCam(midTarget, (a.d[0] + a.d[1]) / 2, (a.az[0] + a.az[1]) / 2, (a.el[0] + a.el[1]) / 2);
  return {
    kind: a.kind, camStart, camEnd, camMid,
    targetStart: a.target[0], targetEnd: a.target[1],
    fovStart: a.fov[0], fovEnd: a.fov[1],
    holdWindow: a.holdWindow, gazeOmega: a.gazeOmega,
    handheld: a.handheld, impactFrames: a.impactFrames,
    cardAzimuthDeg: a.cardAz, shotSize: a.size,
    whip: a.whip, dollyZoom: a.dollyZoom, rackFocus: a.rackFocus,
    impactShake: a.impactShake,
  };
};

const MAP_DEPTHS = [0.9, 0.97, 1, 1.05, 1.12] as const;
const M = (subject: number, world: number, lowMotionPct: number, note: string): MotionBudget =>
  ({subject, world, lowMotionPct, note});

export const SHOTS: Shot[] = [
  {id:'1A', start:0, duration:78, phase:'mencekam',
    label:'MS->WS low, lambung raksasa + Sangkuriang memimpin jin kartu',
    camera:cam({kind:'foreground-reveal', size:'MS', cardAz:[6,12], d:[6.5,7.15], az:[-16,-8], el:[5,11], target:[[0,1.18,-0.9],[0.3,1.32,-1.1]], fov:[55,55]}),
    transitionIn:{kind:'pembuka', bridge:'akibat', brightnessJump:0, bridgeNote:'frame 0 langsung gambar penuh, hook skala tanpa fade-in'},
    motion:M(1.6,1.0,0,'jin kartu mengangkut balok heldProps melintas, lengan komando, obor, air danau')},
  {id:'1B', start:78, duration:91, phase:'mencekam',
    label:'EWS bendungan + danau, timur memucat terlalu dini',
    camera:cam({kind:'crane', size:'EWS', cardAz:[10,14], d:[13.4,14.9], az:[12,4], el:[16,22], target:[[0,2.5,-9.6],[0.8,2.8,-9.6]], fov:[44,44], holdWindow:[0.68,0.92]}),
    transitionIn:{kind:'cut-on-action', bridge:'gerak', jlCutFrames:8, brightnessJump:15, bridgeNote:'balok terangkat 1A dipotong ke batu didorong bendungan 1B; ketukan kayu J-cut 8f'},
    motion:M(1.2,1.1,4,'jin mendorong batu heldProps, air naik, glint bulan, timur memucat')},
  {id:'2A', start:169, duration:60, phase:'indah',
    label:'Kartu peta relief tanah Sunda',
    camera:cam({kind:'dolly-in', size:'peta', cardAz:[0,0], d:[5.5,5.05], az:[-8,1], el:[17,11], target:[[0,1.56,0],[0.08,1.53,0]], fov:[50,50]}),
    probeDepths:MAP_DEPTHS,
    transitionIn:{kind:'dissolve-waktu', bridge:'bentuk', dissolveFrames:18, jlCutFrames:-10, brightnessJump:25, bridgeNote:'cakram bulan larut jadi titik emas peta (lanskap/grafis, nol wajah); ambience L-cut 10f'},
    motion:M(0.85,0.75,6,'rute sungai tergambar melintasi papan, titik pondok berdenyut, label muncul berurutan, daun melintas')},
  {id:'2B', start:229, duration:90, phase:'indah',
    label:'MS Dayang menenun toropong heldProps + Tumang kartu',
    camera:cam({kind:'truck', size:'MS', cardAz:[4,9], d:[4.15,3.78], az:[-15,-9], el:[11,15], target:[[-0.62,1.38,-1.45],[-0.55,1.44,-1.42]], fov:[44,44]}),
    transitionIn:{kind:'match-cut', bridge:'bentuk', jlCutFrames:10, brightnessJump:30, bridgeNote:'titik pondok peta membesar jadi clearing nyata; burung pagi J-cut 10f'},
    motion:M(1.5,0.9,0,'condong tenun, toropong menyelip kontak lima fase, Tumang kartu menatap, daun angin')},
  {id:'3A', start:319, duration:95, phase:'indah',
    label:'MS track hutan, anak tumbuh jadi pemuda, busur heldProps',
    camera:cam({kind:'truck', size:'MS', cardAz:[8,14], d:[3.95,3.6], az:[-18,-8], el:[4,6], target:[[-1.65,0.92,0.1],[1.65,1.14,-0.35]], fov:[52,52]}),
    transitionIn:{kind:'cut-on-action', bridge:'gerak', jlCutFrames:8, brightnessJump:18, bridgeNote:'fase condong tenun dipotong ke fase langkah anak; langkah hutan J-cut 8f'},
    motion:M(2.2,1.0,0,'langkah + tumbuh 1,25->1,70m, batang fg tepi blur, daun tersibak')},
  {id:'3B', start:414, duration:67, phase:'indah',
    label:'CU wajah, bekas luka ditanam, tangan menyibak iket lima fase',
    camera:cam({kind:'rack-focus', size:'CU', cardAz:[2,8], d:[2.5,2.3], az:[14,7], el:[2,4], target:[[-0.04,1.42,0],[-0.02,1.44,0]], fov:[32,32], holdWindow:[0.5,0.93], gazeOmega:5,
      rackFocus:{fromM:2.5,toM:1.4,startFrame:54,endFrame:66}}),
    transitionIn:{kind:'motion-continue', bridge:'gerak', brightnessJump:12, bridgeNote:'cut tengah langkah pemuda, kamera sudah bergerak menyempit ke dahi'},
    motion:M(0.85,0.65,14,'sibak iket f8-34, kedip, senyum memudar, daun latar angin')},
  {id:'3C', start:481, duration:83, phase:'indah',
    label:'WS senja merantau, buntelan heldProps, menoleh sekali',
    camera:cam({kind:'crane', size:'WS', cardAz:[12,6], d:[5.3,5.9], az:[-8,0], el:[5,11], target:[[-0.45,1.0,0.3],[1.45,1.32,-3.1]], fov:[46,46]}),
    transitionIn:{kind:'motion-continue', bridge:'gerak', jlCutFrames:8, brightnessJump:20, bridgeNote:'rack focus daun foreground wipe 3B membuka senja 3C, bukan dissolve wajah; angin J-cut 8f'},
    motion:M(1.4,0.9,2,'jalan menjauh mengecil, buntelan bergoyang, rumput angin, bayangan panjang')},
  {id:'4A', start:564, duration:115, phase:'indah',
    label:'WS->MS pulang bertemu Dayang tak berubah di mata air',
    camera:cam({kind:'foreground-reveal', size:'MS', cardAz:[10,5], d:[5.7,5.2], az:[-16,-7], el:[3,6], target:[[-0.3,1.24,0],[0.02,1.3,0]], fov:[46,46]}),
    transitionIn:{kind:'dissolve-waktu', bridge:'gerak', dissolveFrames:24, jlCutFrames:12, brightnessJump:22, bridgeNote:'figur jauh berjalan senja larut jadi figur dewasa masuk clearing posisi sama; wajah tak terbaca, nol hantu; suling J-cut 12f'},
    motion:M(1.7,0.9,0,'melangkah mendekat berhenti berhadapan, eyeline terkunci, mata air, bunga angin')},
  {id:'4B', start:679, duration:81, phase:'indah',
    label:'MCU OTS lamaran berlutut beranimasi, bunga heldProps, diam Dayang',
    camera:cam({kind:'push-in-hold', size:'MCU', cardAz:[3,8], d:[4.75,4.35], az:[10,3], el:[4,2], target:[[0.18,1.16,0],[0.22,1.22,0]], fov:[40,40], holdWindow:[0.78,0.99], gazeOmega:5}),
    transitionIn:{kind:'cut-on-action', bridge:'gerak', brightnessJump:8, bridgeNote:'lutut mulai turun akhir 4A dipotong ke lutut menyentuh tanah 4B, gerak berlanjut tanpa teleport'},
    motion:M(1.15,0.7,8,'berlutut kontak lutut-tanah, bunga bergetar, tangan Dayang ragu berhenti, diam 0,60dtk')},
  {id:'4C', start:760, duration:96, phase:'indah-retak',
    label:'CU dua bidang, pengenalan luka lima langkah',
    camera:cam({kind:'push-in-hold', size:'CU', cardAz:[2,7], d:[3.2,2.94], az:[-9,-2], el:[3,4], target:[[0.2,1.3,-0.2],[0.24,1.32,-0.2]], fov:[36,36], holdWindow:[0.25,0.94], gazeOmega:4.5}),
    transitionIn:{kind:'motion-continue', bridge:'tatapan', jlCutFrames:-12, brightnessJump:10, bridgeNote:'mata Dayang turun ke bunga lalu naik ke wajah berlanjut CU; musik berhenti L-cut 12f'},
    motion:M(0.8,0.6,18,'lima langkah pengenalan berjarak >=12f, napas tertahan, fog dingin pertama')},
  {id:'5A', start:856, duration:79, phase:'mencekam',
    label:'ECU mata Dayang rack focus ke luka, jari menyibak iket',
    camera:cam({kind:'rack-focus', size:'ECU', cardAz:[0,6], d:[3.0,2.76], az:[10,5], el:[2,3], target:[[0.08,1.32,-0.55],[0.05,1.35,-0.45]], fov:[34,34], holdWindow:[0.55,0.95], gazeOmega:5,
      rackFocus:{fromM:3.0,toM:2.65,startFrame:8,endFrame:32}}),
    transitionIn:{kind:'match-cut', bridge:'tatapan', brightnessJump:8, bridgeNote:'eyeline naik ke dahi akhir 4C dipotong ke mata yang sudah menatap dahi'},
    motion:M(0.95,0.5,12,'mata berhenti, jari sibak iket lima fase, tahan luka jeda 0,65dtk, tangan menunjuk timur')},
  {id:'5B', start:935, duration:97, phase:'mencekam',
    label:'Peta beranimasi syarat pertama, rute Citarum + genangan',
    camera:cam({kind:'truck', size:'peta', cardAz:[0,0], d:[5.5,5.05], az:[6,-2], el:[18,13], target:[[0.12,1.58,0],[-0.08,1.53,0]], fov:[50,50]}),
    probeDepths:MAP_DEPTHS,
    transitionIn:{kind:'match-cut', bridge:'gerak', jlCutFrames:8, brightnessJump:26, bridgeNote:'tangan menunjuk timur menjadi garis rute dari titik layar sama; sungai J-cut 8f'},
    motion:M(0.95,0.55,4,'rute hulu ke hilir, genangan terisi, titik bendungan menyala')},
  {id:'5C', start:1032, duration:88, phase:'mencekam',
    label:'WS->MS lembah, syarat kedua, dialog Sebelum fajar',
    camera:cam({kind:'crane', size:'MS', cardAz:[12,6], d:[5.3,4.85], az:[-14,-5], el:[2,6], target:[[0.3,1.28,0],[0.6,1.42,-0.5]], fov:[50,50], gazeOmega:3.5}),
    transitionIn:{kind:'match-cut', bridge:'bentuk', jlCutFrames:10, brightnessJump:24, bridgeNote:'alur sungai peta dipotong ke sungai lembah nyata bentuk sama; sungai J-cut 10f'},
    motion:M(1.25,0.95,0,'lengan menunjuk timur, anggukan menerima, sungai, bulan terbit, jeda syarat')},
  {id:'6A', start:1120, duration:92, phase:'mencekam',
    label:'MS track pembangunan malam, jin kartu tangan menyentuh beban',
    camera:cam({kind:'truck', size:'MS', cardAz:[7,13], d:[5.05,4.64], az:[12,5], el:[4,6], target:[[-0.5,1.02,0.3],[0.25,1.06,0.35]], fov:[50,50]}),
    transitionIn:{kind:'motion-continue', bridge:'bunyi', jlCutFrames:12, brightnessJump:35, bridgeNote:'lengan menunjuk timur dipotong ke lengan komando; ketukan kayu J-cut 12f, syarat langsung dibayar kerja'},
    motion:M(2.4,1.2,0,'jin kartu angkut balok/papan/batu heldProps, palu kontak, obor, kunang, air')},
  {id:'6B', start:1212, duration:111, phase:'mencekam',
    label:'WS perahu hampir selesai, danau terisi, lega palsu',
    camera:cam({kind:'crane', size:'WS', cardAz:[13,8], d:[13.6,15.2], az:[-10,-3], el:[15,21], target:[[0,2.6,-10.6],[0.5,2.9,-10.9]], fov:[46,46], holdWindow:[0.84,0.98]}),
    transitionIn:{kind:'cut-on-action', bridge:'gerak', brightnessJump:6, bridgeNote:'papan kartu diangkat dipotong ke papan 3D yang sama dipasang di lambung'},
    motion:M(1.8,1.1,6,'papan terakhir dipasang kontak, garis air naik riak, menoleh timur lega')},
  {id:'7A', start:1323, duration:69, phase:'fajar-palsu',
    label:'MS low bukit, panik, sinjang merah + boeh rarang putih dibentangkan',
    camera:cam({kind:'pedestal', size:'MS', cardAz:[5,11], d:[3.55,3.27], az:[-17,-9], el:[1,6], target:[[0.15,1.24,-0.55],[0.32,1.34,-0.55]], fov:[52,52], handheld:{ampPx:1.3,hz:2.0}}),
    transitionIn:{kind:'motion-continue', bridge:'bunyi', jlCutFrames:10, brightnessJump:20, bridgeNote:'menoleh timur 6B dipotong ke Dayang menghadap timur; whoosh kain J-cut 10f'},
    motion:M(2.6,1.0,0,'genggaman kain menekuk di jari, satu kibasan besar boeh rarang, semak angin naik')},
  {id:'7B', start:1392, duration:41, phase:'fajar-palsu',
    label:'EWS lembah langit menyala tanpa cakram, jin buyar, whip keluar',
    camera:cam({kind:'whip', size:'EWS', cardAz:[0,0], d:[7.9,8.75], az:[7,0], el:[6,11], target:[[-0.25,1.12,-0.7],[0,1.28,-0.85]], fov:[46,46],
      whip:{edge:'out', frames:8, panDeg:16}}),
    transitionIn:{kind:'light-flash', bridge:'warna', brightnessJump:55, shock:true, bridgeNote:'boeh rarang memenuhi frame, frame merah 3f, langit menyala merah sama: satu-satunya lompat >40 bertanda'},
    motion:M(1.3,1.25,0,'cahaya banjir kanan ke kiri, jin kartu membeku menoleh buyar, kain kecil sumber cahaya')},
  {id:'7C', start:1433, duration:24, phase:'fajar-palsu',
    label:'CU ayam kartu berkokok mencengkeram pagar, whip settle',
    camera:cam({kind:'whip', size:'CU', cardAz:[4,9], d:[1.66,1.52], az:[-10,-3], el:[1,4], target:[[0.08,1.16,-0.22],[0.08,1.19,-0.22]], fov:[34,34], gazeOmega:7,
      whip:{edge:'in', frames:6, panDeg:16}}),
    transitionIn:{kind:'motion-continue', bridge:'bunyi', jlCutFrames:9, brightnessJump:30, bridgeNote:'whip berlanjut menyeberang cut ke ayam; kokok J-cut 9f sebab-akibat'},
    motion:M(1.05,0.6,14,'leher mengembang paruh terbuka sinkron kokok, menoleh waspada, diam sesudah kokok')},
  {id:'8A', start:1457, duration:88, phase:'klimaks',
    label:'CU dolly-zoom sadar -> WS tendangan kontak f69 hitstop shake terarah',
    camera:cam({kind:'dolly-zoom', size:'CU', cardAz:[3,10], d:[2.3,6.1], az:[-14,-18], el:[0,6], target:[[0.12,1.42,0],[0.42,0.92,-0.1]], fov:[38,50], gazeOmega:4.5, impactFrames:[69],
      dollyZoom:{startFrame:0,endFrame:36,releaseFrame:54,bgScale:1.3},
      impactShake:{frame:69,peakPx:16,decayPx:[14,9,5,2]}}),
    framingException:'pull-back klimaks dinyatakan shotlist: CU sadar ke WS skala tendangan, framing 55% di luar pita 8-15',
    transitionIn:{kind:'hard-cut-kejutan', bridge:'sebab', brightnessJump:34, bridgeNote:'diam sesudah kokok dipotong keras ke wajah sadar: satu-satunya cut tak berlanjut, kejutan bertanda'},
    motion:M(3.2,1.2,4,'sadar, dialog, hening napas, anticipation f54-62, strike f66-68, kontak f69, hitstop 4f, recoil, perahu rigid terbalik')},
  {id:'8B', start:1545, duration:96, phase:'megah',
    label:'WS lambung mendarat riak debu getaran menjadi gunung pelana',
    camera:cam({kind:'crane', size:'WS', cardAz:[10,5], d:[12.6,13.95], az:[-7,-1], el:[7,12], target:[[0,3.1,-0.5],[0,3.4,-0.5]], fov:[44,44], holdWindow:[0.7,0.97]}),
    transitionIn:{kind:'match-cut', bridge:'bentuk', brightnessJump:18, bridgeNote:'siluet lambung terbalik dipotong ke profil gunung posisi skala orientasi sama'},
    motion:M(1.4,1.0,8,'landing rigid, debu riak getaran tanah, membatu lereng, uap kawah, siluet pergi kiri')},
  {id:'9A', start:1641, duration:147, phase:'megah',
    label:'Aerial EWS gunung masa kini + kartu judul CTA',
    camera:cam({kind:'aerial-drift', size:'EWS', cardAz:[0,0], d:[54,48.6], az:[-8,-2], el:[23,19], target:[[-0.4,5.6,-2],[0.4,5.6,-2]], fov:[46,46]}),
    transitionIn:{kind:'dissolve-waktu', bridge:'bentuk', dissolveFrames:24, jlCutFrames:-10, brightnessJump:12, bridgeNote:'profil gunung legenda larut ke gunung masa kini lanskap tanpa wajah; ambience L-cut 10f'},
    motion:M(0.5,1.15,4,'kabut kawah, awan melintas, burung pagi kartu, kartu judul tahan')},
];

export const R6_TOTAL_FRAMES = 1788;

export const shotById = (id: string): Shot => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`shot tidak dikenal: ${id}`);
  return s;
};

/** Tiga pasangan bukti ber-cut R6: dissolve waktu, flash kain, kokok->tendangan. */
export const PROOF_PAIRS: readonly {pair: readonly [string, string]; reason: string}[] = [
  {pair:['3C','4A'], reason:'Dissolve lompat waktu figur jauh berjalan berlanjut, nol hantu wajah, lalu foreground reveal pertemuan.'},
  {pair:['7A','7B'], reason:'Kibasan boeh rarang menjadi langit menyala: light-flash kejutan satu-satunya + jin buyar + whip keluar.'},
  {pair:['7C','8A'], reason:'Ayam kartu berkokok, hard cut sadar, dolly-zoom, tendangan kontak f69 hitstop shake terarah.'},
];

// ---------- gate numerik ----------
export type ShotGateRow = {
  id: string;
  parallaxPx: number;
  jitterPx: number;
  framingPct: number;
  scalePct: number;
  angleDeg: number;
  maxScreenWidthsPerSec: number;
  designedDiff: number;
  edgeDiffIn: number;
  pass: boolean;
  failures: string[];
};

const probeScreens = (shot: Shot, frame: number): {x: number; y: number}[] => {
  const pts = probePoints(shot.camera, shot.probeDepths);
  const pose = cameraPoseAt(shot.camera, frame, shot.duration);
  return pts.map((p) => project(pose, p));
};

const median = (xs: number[]): number => {
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

/** Jitter + kecepatan layar median antar-probe (px/frame), di luar benturan. */
const jitterAndSpeed = (shot: Shot): {jitterPx: number; maxSpeedPx: number} => {
  const frames: {x: number; y: number}[][] = [];
  for (let f = 0; f < shot.duration; f++) frames.push(probeScreens(shot, f));
  const impact = new Set(shot.camera.impactFrames ?? []);
  // frame shake terarah dinyatakan (peak+decay) bukan jitter
  if (shot.camera.impactShake)
    for (let f = shot.camera.impactShake.frame; f <= shot.camera.impactShake.frame + shot.camera.impactShake.decayPx.length + 1; f++) impact.add(f);
  const whipFrames = new Set<number>();
  if (shot.camera.whip?.edge === 'out')
    for (let f = shot.duration - shot.camera.whip.frames; f < shot.duration; f++) whipFrames.add(f);
  if (shot.camera.whip?.edge === 'in')
    for (let f = 0; f < shot.camera.whip.frames; f++) whipFrames.add(f);
  let jitterPx = 0;
  let maxSpeedPx = 0;
  for (let f = 1; f < shot.duration; f++) {
    const speeds = frames[f].map((p, i) =>
      Math.hypot(p.x - frames[f - 1][i].x, p.y - frames[f - 1][i].y),
    );
    if (!whipFrames.has(f) && !impact.has(f)) maxSpeedPx = Math.max(maxSpeedPx, median(speeds));
    if (f >= 4 && f + 2 < shot.duration && ![f - 4, f - 3, f - 2, f - 1, f, f + 1, f + 2].some((x) => impact.has(x) || whipFrames.has(x))) {
      // Jitter = komponen frekuensi-tinggi: deviasi beda-kedua frame ini
      // dari median beda-kedua tetangganya. Akselerasi mulus yang
      // disengaja (pull-back tendangan) bukan jitter; tersendat ronde 4
      // (2,3-4,0) adalah deviasi dari kurva mulus seperti ini.
      const secondAt = (g: number, i: number) => ({
        x: frames[g][i].x - 2 * frames[g - 1][i].x + frames[g - 2][i].x,
        y: frames[g][i].y - 2 * frames[g - 1][i].y + frames[g - 2][i].y,
      });
      const deviations = frames[f].map((_, i) => {
        const c = secondAt(f, i);
        const neigh = [f - 2, f - 1, f + 1, f + 2].map((g) => secondAt(g, i));
        const mx = median(neigh.map((n) => n.x));
        const my = median(neigh.map((n) => n.y));
        return Math.hypot(c.x - mx, c.y - my);
      });
      jitterPx = Math.max(jitterPx, median(deviations));
    }
  }
  return {jitterPx, maxSpeedPx};
};

/**
 * Estimasi frame-diff rancangan (luma lebar 320, metode Bagian 0):
 * kontribusi kamera dari kecepatan layar rata-rata probe + anggaran
 * subjek/dunia yang dinyatakan. Estimasi, bukan ukur piksel.
 */
const cameraDiffEstimate = (shot: Shot): number => {
  let speed = 0;
  const steps = Math.min(shot.duration - 1, 30);
  for (let i = 0; i < steps; i++) {
    const f = Math.floor((i / steps) * (shot.duration - 2));
    const a = probeScreens(shot, f);
    const b = probeScreens(shot, f + 1);
    speed += median(
      b.map((p, j) => Math.hypot(p.x - a[j].x, p.y - a[j].y)),
    );
  }
  const meanPxPerFrame1080 = speed / steps;
  // ke lebar 320 lalu ke satuan luma: gradien tekstur rata-rata ~1,1/px
  // gerak, jenuh di 2,2 (diff luma tidak naik linear pada gerak cepat)
  return Math.min(2.2, (meanPxPerFrame1080 / (FRAME_W / 320)) * 1.1);
};

export const runR6CameraGate = (): {pass: boolean; report: string} => {
  const lines: string[] = [];
  const rows: ShotGateRow[] = [];
  let allPass = true;

  for (const shot of SHOTS) {
    const failures: string[] = [];
    const parallaxPx = parallaxResidualPx(shot.camera, shot.duration, shot.probeDepths);
    if (parallaxPx <= 2) failures.push(`parallax ${parallaxPx.toFixed(2)}px <= 2`);

    const {jitterPx, maxSpeedPx} = jitterAndSpeed(shot);
    if (jitterPx > 0.5) failures.push(`jitter ${jitterPx.toFixed(3)}px > 0,5`);
    const maxScreenWidthsPerSec = (maxSpeedPx * FPS) / FRAME_W;
    if (maxScreenWidthsPerSec > 2)
      failures.push(`kecepatan layar ${maxScreenWidthsPerSec.toFixed(2)} lebar/dtk > 2`);

    const fr = framingChange(shot.camera);
    if (shot.framingException) {
      if (fr.combinedPct < 8) failures.push(`framing ${fr.combinedPct.toFixed(1)}% < 8`);
    } else if (fr.combinedPct < 8 || fr.combinedPct > 15) {
      failures.push(`framing ${fr.combinedPct.toFixed(1)}% di luar 8-15`);
    }

    // R6 azimut kartu + arc kamera
    const cardAz = shot.camera.cardAzimuthDeg ?? [0, 0];
    const cardLimit = shot.camera.shotSize === 'CU' || shot.camera.shotSize === 'ECU' ? 10 : 15;
    if (Math.max(...cardAz) > cardLimit)
      failures.push(`azimut kartu ${Math.max(...cardAz)}deg > ${cardLimit} (${shot.camera.shotSize})`);
    const arcDeg = fr.angleDeg;
    if (arcDeg > 12.5) failures.push(`arc/sapuan sudut ${arcDeg.toFixed(1)}deg > 12`);

    const designedDiff = cameraDiffEstimate(shot) + shot.motion.subject + shot.motion.world;
    const edgeFactor = isContinuing(shot.transitionIn) ? 1 : 0.55;
    const edgeDiffIn =
      (shot.motion.subject + shot.motion.world) * edgeFactor +
      cameraDiffEstimate(shot) * 0.45;
    if (isContinuing(shot.transitionIn) && edgeDiffIn < 1.5)
      failures.push(`frame-diff sisi cut rancangan ${edgeDiffIn.toFixed(2)} < 1,5`);

    const pass = failures.length === 0;
    allPass = allPass && pass;
    rows.push({
      id: shot.id, parallaxPx, jitterPx,
      framingPct: fr.combinedPct, scalePct: fr.scalePct, angleDeg: fr.angleDeg,
      maxScreenWidthsPerSec, designedDiff, edgeDiffIn, pass, failures,
    });
  }

  lines.push('shot | parallaxPx | jitterPx | framing% (skala%+sudut) | maksLebar/dtk | diffRancangan | diffSisiCut | hasil');
  for (const r of rows) {
    lines.push(
      `${r.id} | ${r.parallaxPx.toFixed(1)} | ${r.jitterPx.toFixed(3)} | ${r.framingPct.toFixed(1)} (${r.scalePct.toFixed(1)}% + ${r.angleDeg.toFixed(1)}deg) | ${r.maxScreenWidthsPerSec.toFixed(2)} | ${r.designedDiff.toFixed(2)} | ${r.edgeDiffIn.toFixed(2)} | ${r.pass ? 'PASS' : 'FAIL ' + r.failures.join('; ')}`,
    );
  }

  const totalFrames = SHOTS.reduce((s, x) => s + x.duration, 0);
  const weightedDiff =
    SHOTS.reduce((s, x, i) => s + rows[i].designedDiff * x.duration, 0) / totalFrames;
  const weightedLow =
    SHOTS.reduce((s, x) => s + x.motion.lowMotionPct * x.duration, 0) / totalFrames;
  lines.push(`total frame ${totalFrames} (target 1788)`);
  if (totalFrames !== 1788) allPass = false;
  lines.push(
    `frame-diff rancangan rata-rata tertimbang ${weightedDiff.toFixed(2)} (gate render final >=3; estimasi, bukan ukur piksel)`,
  );
  if (weightedDiff < 3) allPass = false;
  lines.push(
    `frame nyaris diam rancangan ${weightedLow.toFixed(1)}% (gate render final maks 25% <1)`,
  );
  if (weightedLow > 25) allPass = false;

  const stats = transitionStats(SHOTS.map((s) => ({shotId: s.id, transition: s.transitionIn})));
  lines.push(
    `transisi: ${stats.continuing}/${stats.total} berlanjut = ${stats.continuingPct.toFixed(0)}% (gate >=95%)`,
  );
  for (const v of [
    ...stats.jlViolations,
    ...stats.dissolveViolations,
    ...stats.brightnessViolations,
    ...stats.missingBridge,
    ...stats.faceGhostViolations,
  ]) {
    lines.push(`FAIL transisi: ${v}`);
    allPass = false;
  }
  if (stats.continuingPct < 95) allPass = false;

  const whipOut = SHOTS.filter((s) => s.camera.whip?.edge === 'out').length;
  const whipIn = SHOTS.filter((s) => s.camera.whip?.edge === 'in').length;
  const dollyZooms = SHOTS.filter((s) => s.camera.dollyZoom).length;
  lines.push(`whip keluar ${whipOut} + settle masuk ${whipIn} (satu peristiwa 7B->7C), dolly-zoom ${dollyZooms} (gate tepat 1), shock kecerahan ${stats.shockCount} (gate tepat 1)`);
  if (whipOut !== 1 || whipIn !== 1 || dollyZooms !== 1 || stats.shockCount !== 1) allPass = false;
  const startsOk = SHOTS.every((s, i) => s.start === SHOTS.slice(0, i).reduce((a, x) => a + x.duration, 0));
  lines.push(`start berurutan tanpa celah: ${startsOk ? 'ya' : 'TIDAK'}, shot ${SHOTS.length}/21`);
  if (!startsOk || SHOTS.length !== 21) allPass = false;

  // ---- self-test kasus rusak (wajib gagal) ----
  const selfTests: {name: string; ok: boolean; detail: string}[] = [];
  // 1) geser/dolly 2D murni: semua probe satu bidang -> residual ~0
  const flatSpec: CameraSpec = {
    kind: 'dolly-in',
    camStart: orbitCam([0, 1.5, 0], 3, 0, 0),
    camEnd: orbitCam([0, 1.5, 0], 2.7, 0, 0),
    targetStart: [0, 1.5, 0],
    targetEnd: [0, 1.5, 0],
    fovStart: 46,
    fovEnd: 46,
  };
  const flatResidual = parallaxResidualPx(flatSpec, 60, [1, 1, 1]);
  selfTests.push({
    name: 'geser 2D murni ditolak parallax',
    ok: flatResidual <= 2,
    detail: `residual ${flatResidual.toFixed(3)}px (gate >2)`,
  });
  // 2) push-in 3% gaya ronde 4 ditolak framing
  const push3: CameraSpec = {
    ...flatSpec,
    camEnd: orbitCam([0, 1.5, 0], 2.91, 0, 0),
  };
  const push3Framing = framingChange(push3).combinedPct;
  selfTests.push({
    name: 'push-in 3% ditolak framing',
    ok: push3Framing < 8,
    detail: `framing ${push3Framing.toFixed(1)}% (gate 8-15)`,
  });
  // 3) handheld kasar ditolak jitter
  const shaky: Shot = {
    ...SHOTS[0],
    camera: {...SHOTS[0].camera, handheld: {ampPx: 9, hz: 3}},
  };
  const shakyJitter = jitterAndSpeed(shaky).jitterPx;
  selfTests.push({
    name: 'handheld kasar ditolak jitter',
    ok: shakyJitter > 0.5,
    detail: `jitter ${shakyJitter.toFixed(2)}px (gate <=0,5)`,
  });
  // 4) lompat kecerahan tanpa tanda + dissolve pendek ditolak
  const badStats = transitionStats([
    {shotId: 'X1', transition: {kind: 'hard-cut-kejutan', bridge: 'sebab', bridgeNote: 'tanpa tanda kejutan', brightnessJump: 62}},
    {shotId: 'X2', transition: {kind: 'dissolve-waktu', bridge: 'warna', bridgeNote: 'dissolve terlalu pendek', dissolveFrames: 6, brightnessJump: 10}},
    {shotId: 'X3', transition: {kind: 'hard-cut-kejutan', bridge: 'sebab', bridgeNote: 'jembatan ada tapi diam', brightnessJump: 10, jlCutFrames: 3}},
  ]);
  selfTests.push({
    name: 'kecerahan/dissolve/J-L rusak ditolak',
    ok:
      badStats.brightnessViolations.length === 1 &&
      badStats.dissolveViolations.length === 1 &&
      badStats.jlViolations.length === 1 &&
      badStats.continuingPct < 50,
    detail: `brightness ${badStats.brightnessViolations.length}, dissolve ${badStats.dissolveViolations.length}, jl ${badStats.jlViolations.length}, berlanjut ${badStats.continuingPct.toFixed(0)}%`,
  });
  for (const t of selfTests) {
    lines.push(`self-test ${t.ok ? 'PASS' : 'FAIL'}: ${t.name} (${t.detail})`);
    allPass = allPass && t.ok;
  }

  lines.push(allPass ? 'GATE KAMERA R6: PASS' : 'GATE KAMERA R6: FAIL');
  return {pass: allPass, report: lines.join('\n')};
};

/** Alias kompatibilitas nama lama. */
export const runR5CameraGate = runR6CameraGate;
