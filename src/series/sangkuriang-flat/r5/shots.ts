/**
 * R5 data shot Sangkuriang — SATU sumber untuk scene koordinator.
 * 21 shot, timing sama dengan ronde 4 (1800 frame @30fps, timing.ts).
 * Kolom penyutradaraan lengkap ada di
 * ~/workspace/flat-story/shared/produksi/r5-shotlist.md; file ini membawa
 * bagian yang bisa dieksekusi/di-gate: durasi, kamera awal/akhir, target,
 * FOV, transisi/jembatan, anggaran gerak rancangan.
 *
 * Koordinat = jangkar staging lokal per shot (meter, y ke atas, tanah y=0,
 * timur = +x = kanan frame). Scene menggeser dunia lokasi ke jangkar ini.
 *
 * Gate numerik (node, tanpa render):
 *   cd ~/workspace/repos/remotion-shorts
 *   printf "import {runR5CameraGate} from '%s/src/series/sangkuriang-flat/r5/shots';\nconst r=runR5CameraGate();\nconsole.log(r.report);\nprocess.exit(r.pass?0:1);\n" "$PWD" > /tmp/r5-gate-entry.ts
 *   npx esbuild /tmp/r5-gate-entry.ts --bundle --platform=node --outfile=/tmp/r5-gate.mjs && node /tmp/r5-gate.mjs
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
  /** Frame mulai absolut komposisi. */
  start: number;
  duration: number;
  /** Ukuran shot + subjek (ringkas; detail di r5-shotlist.md). */
  label: string;
  camera: CameraSpec;
  /** Faktor kedalaman probe parallax; peta = relief rapat. */
  probeDepths?: readonly number[];
  /** Pengecualian besaran framing yang dinyatakan (mis. pull-back akibat). */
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
  holdWindow?: readonly [number, number];
  gazeOmega?: number;
  handheld?: {ampPx: number; hz: number};
  impactFrames?: readonly number[];
};

const cam = (a: CamArgs): CameraSpec => {
  const camStart = orbitCam(a.target[0], a.d[0], a.az[0], a.el[0]);
  const camEnd = orbitCam(a.target[1], a.d[1], a.az[1], a.el[1]);
  const midTarget = vLerp(a.target[0], a.target[1], 0.5);
  const camMid = orbitCam(
    midTarget,
    (a.d[0] + a.d[1]) / 2,
    (a.az[0] + a.az[1]) / 2,
    (a.el[0] + a.el[1]) / 2,
  );
  return {
    kind: a.kind,
    camStart,
    camEnd,
    camMid,
    targetStart: a.target[0],
    targetEnd: a.target[1],
    fovStart: a.fov[0],
    fovEnd: a.fov[1],
    holdWindow: a.holdWindow,
    gazeOmega: a.gazeOmega,
    handheld: a.handheld,
    impactFrames: a.impactFrames,
  };
};

const MAP_DEPTHS = [0.9, 0.97, 1, 1.05, 1.12] as const;

export const SHOTS: Shot[] = [
  {
    id: '1A', start: 0, duration: 91,
    label: 'MS->WS low, lambung raksasa + Sangkuriang memimpin jin',
    camera: cam({kind: 'dolly-out', d: [4.8, 5.3], az: [-16, -8], el: [2, 8],
      target: [[-0.35, 0.82, -0.7], [0.15, 1.05, -1.0]], fov: [55, 55]}),
    transitionIn: {kind: 'pembuka', bridge: 'akibat', brightnessJump: 0,
      bridgeNote: 'frame 0 langsung gambar penuh, hook skala tanpa fade-in'},
    motion: {subject: 1.6, world: 1.0, lowMotionPct: 0,
      note: 'jin mengangkut papan melintas, lengan komando, api obor berkedip, air danau beriak'},
  },
  {
    id: '1B', start: 91, duration: 78,
    label: 'EWS bendungan + danau, timur memucat',
    camera: cam({kind: 'crane-up', d: [10.5, 11.7], az: [12, 4], el: [5, 11],
      target: [[0.1, 3.55, -8], [1.0, 3.8, -8]], fov: [42, 42], holdWindow: [0.68, 0.92]}),
    transitionIn: {kind: 'cut-on-action', bridge: 'gerak', jlCutFrames: 8, brightnessJump: 6,
      bridgeNote: 'papan jin terangkat di 1A dilanjutkan batu didorong di bendungan 1B, arah layar sama; ketukan kayu mendahului 8f'},
    motion: {subject: 1.2, world: 1.1, lowMotionPct: 4,
      note: 'jin mendorong batu, air naik mengalir, glint bulan di air, timur memucat perlahan'},
  },
  {
    id: '2A', start: 169, duration: 59,
    label: 'Kartu peta relief tanah Sunda',
    camera: cam({kind: 'dolly-in', d: [3.2, 2.9], az: [-6, 0], el: [16, 11],
      target: [[-0.2, 1.6, 0], [0.25, 1.55, 0]], fov: [42, 42]}),
    probeDepths: MAP_DEPTHS,
    transitionIn: {kind: 'dissolve-waktu', bridge: 'bentuk', dissolveFrames: 18, jlCutFrames: -10, brightnessJump: 28,
      bridgeNote: 'cakram bulan 1B larut jadi titik emas lokasi di peta, posisi layar sama; ambience malam berlanjut 10f (L-cut)'},
    motion: {subject: 0.7, world: 0.5, lowMotionPct: 6,
      note: 'rute sungai tergambar, titik lokasi berdenyut, label muncul mengikuti narasi; relief peta memberi parallax nyata'},
  },
  {
    id: '2B', start: 228, duration: 118,
    label: 'MS Dayang menenun + Tumang, insert toropong membuka',
    // Fix still: kamera dari barat-daya + el tinggi, target digeser barat
    // supaya trio Tumang-Dayang-gedogan muat portrait; gedogan di kanan
    // Dayang, tidak lagi menutup badan (proyeksi di scenes.tsx Shot2B).
    camera: cam({kind: 'truck-track', d: [4.35, 3.96], az: [-12, -6], el: [12, 16],
      target: [[-0.45, 1.4, -1.45], [-0.38, 1.46, -1.42]], fov: [44, 44]}),
    transitionIn: {kind: 'match-cut', bridge: 'bentuk', jlCutFrames: 10, brightnessJump: 34,
      bridgeNote: 'titik pondok di peta membesar jadi clearing pondok nyata di posisi layar sama; burung hutan masuk 10f lebih dulu (J-cut)'},
    motion: {subject: 1.5, world: 0.9, lowMotionPct: 0,
      note: 'badan condong berirama tenun, toropong menyelip, ekor/telinga Tumang, daun kanopi bergoyang angin global'},
  },
  {
    id: '3A', start: 346, duration: 91,
    label: 'MS track hutan, anak tumbuh jadi pemuda sambil melangkah',
    camera: cam({kind: 'truck-track', d: [5.2, 4.7], az: [-18, -8], el: [5, 7],
      target: [[-1.6, 0.95, 0], [1.6, 1.28, 0]], fov: [52, 52]}),
    transitionIn: {kind: 'cut-on-action', bridge: 'gerak', jlCutFrames: 8, brightnessJump: 18,
      bridgeNote: 'irama gerak tenun 2B dipotong ke langkah anak 3A pada fase gerak yang sama; burung pagi mendahului 8f'},
    motion: {subject: 2.2, world: 1.0, lowMotionPct: 0,
      note: 'langkah nyata + figur membesar fase demi fase, batang/pakis foreground melintas, daun tersibak'},
  },
  {
    id: '3B', start: 437, duration: 65,
    label: 'CU wajah 3/4, bekas luka dahi ditanam',
    camera: cam({kind: 'push-in-hold', d: [1.68, 1.54], az: [14, 7], el: [2, 4],
      target: [[-0.1, 1.46, 0], [-0.08, 1.48, 0]], fov: [30, 30],
      holdWindow: [0.55, 0.95], gazeOmega: 5}),
    transitionIn: {kind: 'motion-continue', bridge: 'gerak', brightnessJump: 12,
      bridgeNote: 'cut di tengah langkah pemuda 3A, kamera 3B sudah bergerak searah dan menyempit ke dahi'},
    motion: {subject: 0.85, world: 0.65, lowMotionPct: 14,
      note: 'tangan menyibak tepi iket lalu turun, kedip, senyum memudar; daun latar + cahaya pagi bergeser di kulit'},
  },
  {
    id: '3C', start: 502, duration: 85,
    label: 'WS senja, Sangkuriang merantau menjauh, Dayang di pintu',
    camera: cam({kind: 'crane-up', d: [6.9, 7.7], az: [-8, 0], el: [8, 15],
      target: [[-0.25, 0.85, 0.1], [1.85, 1.72, -3.4]], fov: [44, 44]}),
    transitionIn: {kind: 'dissolve-waktu', bridge: 'warna', dissolveFrames: 16, jlCutFrames: -8, brightnessJump: 30,
      bridgeNote: 'pagi emas 3B larut ke senja jalan 3C, figur tetap melangkah menjauh melewati dissolve; suling berhenti, angin masuk'},
    motion: {subject: 1.4, world: 0.9, lowMotionPct: 2,
      note: 'walk cycle menjauh mengecil, buntelan bergoyang, rumput/ranting angin, bayangan panjang bergeser'},
  },
  {
    id: '4A', start: 587, duration: 115,
    label: 'WS->MS pertemuan di mata air, Dayang tak berubah',
    camera: cam({kind: 'dolly-in', d: [7.2, 6.55], az: [-16, -7], el: [4, 7],
      target: [[-0.5, 1.4, 0], [0.3, 1.45, 0]], fov: [46, 46]}),
    transitionIn: {kind: 'dissolve-waktu', bridge: 'gerak', dissolveFrames: 24, jlCutFrames: 12, brightnessJump: 22,
      bridgeNote: 'figur berjalan senja 3C larut jadi figur dewasa masuk clearing sore di posisi layar sama; tema suling Dayang masuk 12f lebih dulu'},
    motion: {subject: 1.7, world: 0.9, lowMotionPct: 0,
      note: 'keduanya melangkah mendekat lalu berhenti, selendang/iket sekunder, mata air mengalir, bunga liar angin'},
  },
  {
    id: '4B', start: 702, duration: 62,
    label: 'MCU OTS lamaran, bunga di antara keduanya',
    camera: cam({kind: 'orbit', d: [3.4, 3.1], az: [10, 3], el: [8, 6],
      target: [[0.2, 1.25, 0], [0.25, 1.35, 0]], fov: [38, 38],
      holdWindow: [0.62, 0.96], gazeOmega: 5}),
    transitionIn: {kind: 'cut-on-action', bridge: 'gerak', brightnessJump: 8,
      bridgeNote: 'berhenti berhadapan 4A dipotong ke gerakan berlutut 4B yang sudah berjalan'},
    motion: {subject: 1.15, world: 0.7, lowMotionPct: 8,
      note: 'berlutut, bunga terulur dan bergetar halus, tangan Dayang terangkat ragu, daun/mata air latar'},
  },
  {
    id: '4C', start: 764, duration: 90,
    label: 'CU dua wajah beda bidang, ironi ibunya sendiri',
    camera: cam({kind: 'push-in-hold', d: [2.2, 2.02], az: [-9, -2], el: [3, 4],
      target: [[0.16, 1.36, -0.2], [0.2, 1.38, -0.2]], fov: [34, 34],
      holdWindow: [0.45, 0.9], gazeOmega: 4.5}),
    transitionIn: {kind: 'motion-continue', bridge: 'tatapan', jlCutFrames: -12, brightnessJump: 10,
      bridgeNote: 'tatapan Dayang turun ke bunga lalu naik ke wajah 4B berlanjut ke CU 4C; musik berhenti 12f sebelum gambar berganti (L-cut hening)'},
    motion: {subject: 0.8, world: 0.6, lowMotionPct: 18,
      note: 'urutan wajah Dayang terkejut-ragu-sadar, napas, rambut/selendang sekunder; latar clearing blur bergerak angin'},
  },
  {
    id: '5A', start: 854, duration: 64,
    label: 'ECU mata Dayang -> ECU luka, pengenalan',
    camera: cam({kind: 'rack-orbit', d: [1.95, 1.8], az: [10, 5], el: [2, 3],
      target: [[0.1, 1.36, -0.55], [0.04, 1.4, -0.4]], fov: [32, 32],
      holdWindow: [0.55, 0.92], gazeOmega: 5}),
    transitionIn: {kind: 'match-cut', bridge: 'tatapan', brightnessJump: 8,
      bridgeNote: 'eyeline Dayang naik ke dahi di akhir 4C dipotong ke matanya yang sudah menatap dahi di 5A, arah tatapan dipertahankan'},
    motion: {subject: 0.95, world: 0.5, lowMotionPct: 12,
      note: 'mata berhenti, napas tertahan, jari menyibak iket lima fase kontak, catchlight bergerak'},
  },
  {
    id: '5B', start: 918, duration: 97,
    label: 'Peta beranimasi syarat, rute Citarum + genangan',
    camera: cam({kind: 'truck-track', d: [3.4, 3.1], az: [6, -2], el: [20, 14],
      target: [[0.5, 1.7, 0], [-0.4, 1.5, 0]], fov: [42, 42]}),
    probeDepths: MAP_DEPTHS,
    transitionIn: {kind: 'match-cut', bridge: 'gerak', jlCutFrames: 8, brightnessJump: 26,
      bridgeNote: 'tangan Dayang menunjuk timur di akhir 5A menjadi garis rute yang mulai tergambar dari titik layar sama; bunyi sungai masuk 8f lebih dulu'},
    motion: {subject: 0.95, world: 0.55, lowMotionPct: 4,
      note: 'rute tergambar hulu ke hilir, genangan cekungan terisi warna, titik bendungan menyala'},
  },
  {
    id: '5C', start: 1015, duration: 73,
    label: 'WS lembah senja, Dayang menunjuk timur memberi syarat',
    camera: cam({kind: 'crane-up', d: [6.5, 5.9], az: [-14, -5], el: [2, 8],
      target: [[0.6, 1.5, 0], [1.6, 2.1, -2]], fov: [52, 52], gazeOmega: 3.5}),
    transitionIn: {kind: 'match-cut', bridge: 'bentuk', jlCutFrames: 10, brightnessJump: 24,
      bridgeNote: 'alur sungai di peta 5B dipotong ke sungai lembah nyata dengan bentuk dan posisi layar sama; sungai menguat 10f lebih dulu'},
    motion: {subject: 1.25, world: 0.95, lowMotionPct: 0,
      note: 'lengan menunjuk lurus, anggukan menerima, sungai mengalir, bulan terbit, bintang pertama, pakis angin'},
  },
  {
    id: '6A', start: 1088, duration: 95,
    label: 'MS track tepi danau, jin mengangkut, Sangkuriang memimpin',
    camera: cam({kind: 'truck-track', d: [4.55, 4.18], az: [12, 5], el: [4, 6],
      target: [[-0.6, 0.88, 0.45], [0.2, 0.92, 0.5]], fov: [50, 50]}),
    transitionIn: {kind: 'motion-continue', bridge: 'bunyi', jlCutFrames: 12, brightnessJump: 38,
      bridgeNote: 'ketukan kayu kerja malam terdengar 12f sebelum gambar 6A (J-cut): syarat 5C langsung dibayar kerja, senja ke malam dijembatani bunyi'},
    motion: {subject: 2.4, world: 1.2, lowMotionPct: 0,
      note: 'lima jin mengangkut balok/papan/batu berirama, lengan komando, obor berkedip, kunang-kunang, air berkecipak'},
  },
  {
    id: '6B', start: 1183, duration: 113,
    label: 'WS perahu hampir selesai, danau terisi, bulan berlari',
    camera: cam({kind: 'dolly-out', d: [8.6, 9.6], az: [-10, -3], el: [4, 10],
      target: [[0.45, 3.6, -9.2], [0.8, 3.85, -9.6]], fov: [46, 46], holdWindow: [0.84, 0.98]}),
    transitionIn: {kind: 'cut-on-action', bridge: 'gerak', brightnessJump: 6,
      bridgeNote: 'papan diangkat jin di 6A dipotong ke papan yang sama dipasang di lambung 6B'},
    motion: {subject: 1.8, world: 1.1, lowMotionPct: 6,
      note: 'papan dipasang, gelondongan didorong, garis air naik dengan riak, bulan bergerak ke barat, obor berkedip'},
  },
  {
    id: '7A', start: 1296, duration: 86,
    label: 'MS low bukit timur, Dayang mengibaskan kain merah',
    camera: cam({kind: 'orbit', d: [4.0, 3.68], az: [-17, -9], el: [-2, 4],
      target: [[0, 1.02, -0.35], [0.3, 1.14, -0.35]], fov: [56, 56],
      handheld: {ampPx: 1.3, hz: 2.0}}),
    transitionIn: {kind: 'motion-continue', bridge: 'bunyi', jlCutFrames: 10, brightnessJump: 20,
      bridgeNote: 'whoosh kain mendahului gambar 10f (J-cut) dari diam tegang akhir 6B: kepanikan terdengar sebelum terlihat'},
    motion: {subject: 2.6, world: 1.0, lowMotionPct: 0,
      note: 'dua kibasan kain penuh badan, kain bergelombang dan memantulkan merah, semak cantigi angin naik'},
  },
  {
    id: '7B', start: 1382, duration: 48,
    label: 'EWS lembah, fajar buatan membanjiri dari timur',
    camera: cam({kind: 'crane-up', d: [11, 12.2], az: [8, 1], el: [3, 9],
      target: [[0.05, 0.72, -0.6], [0.35, 0.95, -0.9]], fov: [44, 44]}),
    transitionIn: {kind: 'light-flash', bridge: 'warna', brightnessJump: 55, shock: true,
      bridgeNote: 'kain merah memenuhi frame di kibasan terakhir 7A, frame merah penuh 3f, lalu langit timur menyala merah yang sama: kejutan bertanda'},
    motion: {subject: 1.3, world: 1.25, lowMotionPct: 0,
      note: 'cahaya merah membanjiri lembah kanan ke kiri, jin buyar ke hutan, kain kecil tetap berkibar, air memantulkan merah'},
  },
  {
    id: '7C', start: 1430, duration: 52,
    label: 'CU ayam di pagar berkokok, pengesah tipuan',
    camera: cam({kind: 'orbit', d: [1.66, 1.52], az: [-10, -3], el: [1, 4],
      target: [[0.08, 1.16, -0.22], [0.08, 1.19, -0.22]], fov: [34, 34],
      holdWindow: [0.62, 0.98], gazeOmega: 5}),
    transitionIn: {kind: 'motion-continue', bridge: 'bunyi', jlCutFrames: 9, brightnessJump: 30,
      bridgeNote: 'kokok mulai terdengar 9f sebelum gambar ayam (J-cut), sebab di 7B (fajar buatan) dibayar akibat di 7C'},
    motion: {subject: 1.05, world: 0.6, lowMotionPct: 14,
      note: 'leher mengembang, kepala-paruh berkokok sinkron kata, bulu sekunder, lalu menoleh waspada; langit merah berdenyut tipis'},
  },
  {
    id: '8A', start: 1482, duration: 94,
    label: 'CU reaction marah -> pull-back WS tendangan perahu terbalik',
    // Fix still: pull-back tetap CU->WS, tapi azimuth akhir ke barat
    // (-18, bukan -6) + target akhir lebih barat supaya di frame kontak
    // f46 wajah/badan/kaki Sangkuriang + titik kontak + lambung diagonal
    // (scenes.tsx Shot8A) terlihat bersamaan, tidak tertutup lambung.
    camera: cam({kind: 'pull-back-crane', d: [1.95, 8.4], az: [-14, -18], el: [0, 9],
      target: [[0.05, 1.44, 0], [0.9, 0.55, -0.7]], fov: [38, 52],
      gazeOmega: 4.5, impactFrames: [46]}),
    framingException:
      'pull-back akibat Bagian 5.2: CU wajah marah ke WS skala tendangan dalam satu shot, perubahan framing jauh di atas pita 8-15% memang disengaja',
    transitionIn: {kind: 'hard-cut-kejutan', bridge: 'sebab', brightnessJump: 34,
      bridgeNote: 'diam hening sesudah kokok 7C dipotong keras ke wajah marah 8A: tarik napas lalu hentak, sebab-akibat tanpa jembatan lembut'},
    motion: {subject: 3.2, world: 1.2, lowMotionPct: 4,
      note: 'anticipation, kontak kaki-lambung, perahu berputar terbalik parabola, debu, recoil badan, sisa merah memudar'},
  },
  {
    id: '8B', start: 1576, duration: 73,
    label: 'WS lambung terbalik menjadi gunung',
    camera: cam({kind: 'dolly-out', d: [15, 16.6], az: [-7, -1], el: [6, 11],
      target: [[0, 4, 0], [0, 4.4, 0]], fov: [44, 44], holdWindow: [0.7, 0.97]}),
    transitionIn: {kind: 'match-cut', bridge: 'bentuk', brightnessJump: 18,
      bridgeNote: 'siluet lambung terbalik di udara 8A dipotong ke profil gunung 8B pada posisi, skala, dan orientasi layar yang sama'},
    motion: {subject: 1.4, world: 1.0, lowMotionPct: 8,
      note: 'papan berubah lereng berhutan bertahap, uap kawah naik, danau surut, siluet Sangkuriang berjalan keluar'},
  },
  {
    id: '9A', start: 1649, duration: 151,
    label: 'Aerial EWS Tangkuban Parahu masa kini + title card',
    camera: cam({kind: 'aerial-drift', d: [36, 32.4], az: [-8, -2], el: [40, 35],
      target: [[-0.6, 7.6, 0], [0.4, 7.6, 0]], fov: [46, 46]}),
    transitionIn: {kind: 'dissolve-waktu', bridge: 'bentuk', dissolveFrames: 24, jlCutFrames: -10, brightnessJump: 12,
      bridgeNote: 'profil gunung legenda 8B larut ke gunung masa kini 9A dengan profil sama; ambience pagi berlanjut 10f (L-cut)'},
    motion: {subject: 0.5, world: 1.15, lowMotionPct: 4,
      note: 'kabut kawah bergerak, awan melintas, burung pagi sekali melintas, title card masuk di akhir'},
  },
];

export const shotById = (id: string): Shot => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`shot tidak dikenal: ${id}`);
  return s;
};

/** Tiga pasangan shot berurutan untuk bukti ber-cut ke user (Bagian 11.6). */
export const PROOF_PAIRS: readonly {pair: readonly [string, string]; reason: string}[] = [
  {
    pair: ['4C', '5A'],
    reason:
      'Pengenalan luka: membuktikan tahan kamera di wajah (4C), eyeline match ke ECU mata->luka (5A), luka menempel di ruang kepala, dan urutan tindakan Dayang tanpa BUSY_BEAT. Ini cut paling menentukan cerita.',
  },
  {
    pair: ['7C', '8A'],
    reason:
      'Ayam ke tendangan (ujung rantai kain merah): membuktikan J-cut kokok, tahan kamera sesudah kokok, hard cut kejutan tarik-napas-hentak, pull-back CU ke WS mengikuti tendangan, dan hentakan benturan yang dinyatakan. Cadangan pertama bila koordinator menambah pasangan: 7A->7B untuk light-flash kain menjadi langit.',
  },
  {
    pair: ['3C', '4A'],
    reason:
      'Pasangan ruang merantau-pulang: membuktikan dissolve lompat waktu 24f dengan figur berjalan yang berlanjut, crane mengungkap jarak di 3C, lalu dolly-in pertemuan 4A dengan parallax foreground/background dan Dayang yang tak berubah.',
  },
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
  let jitterPx = 0;
  let maxSpeedPx = 0;
  for (let f = 1; f < shot.duration; f++) {
    const speeds = frames[f].map((p, i) =>
      Math.hypot(p.x - frames[f - 1][i].x, p.y - frames[f - 1][i].y),
    );
    maxSpeedPx = Math.max(maxSpeedPx, median(speeds));
    if (f >= 4 && f + 2 < shot.duration && ![f - 4, f - 3, f - 2, f - 1, f, f + 1, f + 2].some((x) => impact.has(x))) {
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

export const runR5CameraGate = (): {pass: boolean; report: string} => {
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
  lines.push(`total frame ${totalFrames} (target 1800)`);
  if (totalFrames !== 1800) allPass = false;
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
    `transisi: ${stats.continuing}/${stats.total} berlanjut = ${stats.continuingPct.toFixed(0)}% (gate >=50%)`,
  );
  for (const v of [
    ...stats.jlViolations,
    ...stats.dissolveViolations,
    ...stats.brightnessViolations,
    ...stats.missingBridge,
  ]) {
    lines.push(`FAIL transisi: ${v}`);
    allPass = false;
  }
  if (stats.continuingPct < 50) allPass = false;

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

  lines.push(allPass ? 'GATE KAMERA R5: PASS' : 'GATE KAMERA R5: FAIL');
  return {pass: allPass, report: lines.join('\n')};
};
