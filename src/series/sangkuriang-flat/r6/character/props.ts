/**
 * PROPERTI PEGANG RONDE 6 — menyatu di kartu karakter, BUKAN mesh 3D.
 *
 * Kritik ronde 5: properti yang dipegang karakter 2D dibuat 3D sehingga
 * tidak cocok. Di sini setiap properti digambar sebagai lapisan kartu
 * yang sama: berjangkar di SOCKET pergelangan (titik grip di dalam
 * lingkaran jari, weld ≤2px terukur gate), disisipkan di antara
 * lapisan telapak (bawah) dan jari (atas) — sandwich jari — dan
 * menerima shading rig yang sama dari painter.
 *
 * Kain dua fungsi (keputusan terkunci): sinjang merah = kain-merah
 * (dipakai/dipegang, ribbon dari socket), boeh rarang putih =
 * boeh-rarang (dibentangkan dua socket, mekanisme cahaya fajar).
 */
import type {Side, Vec2} from './skeleton';
import {capsule, ellipse, type Prim} from './sdf';
import type {AoSpot, BodyOptions, ContactPoint, Figure, Layer} from './body';
import type {HandPoseName} from './hand';

export type HeldPropKind =
  | 'bunga' | 'busur' | 'buntelan' | 'palu' | 'papan' | 'balok' | 'batu'
  | 'toropong' | 'kain-merah' | 'boeh-rarang' | 'obor-tangan';

export type HeldPropSpec = {
  kind: HeldPropKind;
  /** Tangan pemegang. Default per properti (kain/papan/balok/batu/busur: both). */
  hand?: Side | 'both';
  /**
   * Fase gerak 0..1 digerakkan scene:
   * busur = tarikan (0 istirahat, 1 tarik penuh ke pipi),
   * palu = ayunan, kain/boeh = kibasan, obor = kedip api,
   * buntelan/bunga = ayunan sekunder.
   */
  phase?: number;
  /** Sudut orientasi tambahan derajat (papan/balok/palu/toropong). */
  angleDeg?: number;
  /** Skala ukuran relatif default 1. */
  scale?: number;
  /** Benih variasi deterministik (serat kayu, lipatan kain, faset batu). */
  seed?: number;
};

export const HELD_PROP_KINDS: readonly HeldPropKind[] = [
  'bunga', 'busur', 'buntelan', 'palu', 'papan', 'balok', 'batu',
  'toropong', 'kain-merah', 'boeh-rarang', 'obor-tangan',
];

const DEFAULT_HAND: Record<HeldPropKind, Side | 'both'> = {
  bunga: 'R', busur: 'both', buntelan: 'R', palu: 'R', papan: 'both',
  balok: 'both', batu: 'both', toropong: 'R', 'kain-merah': 'both',
  'boeh-rarang': 'both', 'obor-tangan': 'R',
};

/** Pose tangan otomatis per properti (scene boleh menimpa handL/handR). */
export const handPoseForProp = (spec: HeldPropSpec, side: Side): HandPoseName => {
  switch (spec.kind) {
    case 'busur': return side === 'L' ? 'memegang-busur' : 'mencubit-kain';
    case 'kain-merah': case 'boeh-rarang': case 'bunga': return 'mencubit-kain';
    case 'toropong': return 'mencubit-kain';
    default: return 'menggenggam';
  }
};

/* ---------------- util vektor layar H (y bawah) ---------------- */
const add = (a: Vec2, b: Vec2): Vec2 => ({x: a.x + b.x, y: a.y + b.y});
const sub = (a: Vec2, b: Vec2): Vec2 => ({x: a.x - b.x, y: a.y - b.y});
const mul = (a: Vec2, s: number): Vec2 => ({x: a.x * s, y: a.y * s});
const off = (a: Vec2, d: Vec2, s: number): Vec2 => add(a, mul(d, s));
const norm = (a: Vec2): Vec2 => {
  const l = Math.hypot(a.x, a.y) || 1;
  return {x: a.x / l, y: a.y / l};
};
const perp = (a: Vec2): Vec2 => ({x: -a.y, y: a.x});
const rot = (a: Vec2, deg: number): Vec2 => {
  const t = deg * Math.PI / 180;
  return {x: a.x * Math.cos(t) - a.y * Math.sin(t),
    y: a.x * Math.sin(t) + a.y * Math.cos(t)};
};
const lerpPt = (a: Vec2, b: Vec2, t: number): Vec2 =>
  ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const seeded = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
};
/** Rantai kapsul mengikuti titik spine dengan radius meruncing. */
const chain = (pts: Vec2[], r0: number, r1: number): Prim[] => {
  const out: Prim[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const t0 = i / (pts.length - 1);
    const t1 = (i + 1) / (pts.length - 1);
    out.push(capsule(pts[i], pts[i + 1],
      r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1));
  }
  return out;
};

export type HeldPropsBuild = {
  layers: Layer[];
  contacts: ContactPoint[];
  aoSpots: AoSpot[];
};

export const buildHeldProps = (
  fig: Figure,
  specs: readonly HeldPropSpec[],
  viewYaw: number,
  _opts: BodyOptions = {},
): HeldPropsBuild => {
  const layers: Layer[] = [];
  const contacts: ContactPoint[] = [];
  const aoSpots: AoSpot[] = [];
  const facing = Math.cos(viewYaw * Math.PI / 180); // + depan, - belakang

  specs.forEach((spec, idx) => {
    const hand = spec.hand ?? DEFAULT_HAND[spec.kind];
    const sides: Side[] = hand === 'both' ? ['L', 'R'] : [hand];
    const primary = sides.includes('R') && spec.kind !== 'busur' ? 'R' : sides[0];
    const grip = fig.sockets[primary];
    const gripL = fig.sockets.L;
    const gripR = fig.sockets.R;
    const dir = fig.handDir[primary];
    const phase = spec.phase ?? 0;
    const sc = spec.scale ?? 1;
    const rnd = seeded((spec.seed ?? 7) + idx * 131);
    // Pita sandwich: di atas telapak (+0,08), di bawah jari (+0,14)
    // dari pita lengan tangan pemegang terdepan.
    const band = Math.max(...sides.map((s) => fig.armBand[s])) + 0.11;
    const depth = Math.max(...sides.map((s) => fig.armDepth[s])) + 0.017;
    let order = 60 + idx * 4;
    const addLayer = (
      suffix: string, prims: Prim[], fill: Layer['fill'],
      detail?: string, detailPts?: Vec2[], bandOff = 0, glow = false,
    ) => {
      layers.push({
        id: `prop-${spec.kind}-${suffix}`, prims, fill, depth,
        order: order++, band: band + bandOff, detail, detailPts, glow,
      });
    };
    const contact = (id: string, at: Vec2, side?: Side) =>
      contacts.push({id: `${spec.kind}:${id}`, at, prop: spec.kind, hand: side});
    // AO grip: bayangan kontak jari↔properti di setiap socket pemegang.
    for (const s of sides) {
      aoSpots.push({c: fig.sockets[s], rx: 0.022, ry: 0.019, alpha: 0.22});
      contact('socket', fig.sockets[s], s);
    }

    switch (spec.kind) {
      case 'bunga': {
        // Bunga liar lamaran: tangkai dari grip, 5 kelopak + daun.
        const sway = Math.sin(phase * Math.PI * 2) * 0.015;
        const up = norm(add(mul(dir, 0.45), {x: sway, y: -1}));
        const head = off(grip, up, 0.135 * sc);
        const midStem = off(grip, up, 0.068 * sc);
        addLayer('tangkai', [
          capsule(off(grip, up, -0.025), midStem, 0.0045, 0.004),
          capsule(midStem, head, 0.004, 0.0032),
          ellipse(off(midStem, perp(up), 0.02), 0.023, 0.008,
            Math.atan2(up.y, up.x) + 0.7),
          ellipse(off(midStem, perp(up), -0.017), 0.019, 0.007,
            Math.atan2(up.y, up.x) - 0.8),
        ], 'leaf', 'daun');
        const petals: Prim[] = [];
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * Math.PI * 2 + 0.4;
          petals.push(ellipse(
            {x: head.x + Math.cos(a) * 0.019 * sc, y: head.y + Math.sin(a) * 0.019 * sc},
            0.021 * sc, 0.013 * sc, a));
        }
        addLayer('kelopak', petals, 'petal', 'kelopak');
        addLayer('inti', [ellipse(head, 0.011 * sc, 0.011 * sc)], 'thread', 'inti-bunga');
        contact('tangkai', grip, primary);
        break;
      }
      case 'busur': {
        // Busur bambu 1,25–1,45 m ≈ 0,82H: cengkolak di socket kiri,
        // tali segitiga ke jari tarik kanan, panah nock di socket kanan.
        // Tiga titik kontak: grip, tali∩jari, nock∩jari.
        const bowGrip = gripL;
        const drawHand = gripR;
        const draw = Math.max(0, Math.min(1, phase));
        const bowDir = norm(add(mul(fig.handDir.L, 0.35), {x: 0, y: -1}));
        const bowPerp = perp(bowDir);
        // Arah tembak: dari tangan tarik ke grip busur, diteruskan.
        const aim = norm(sub(bowGrip, drawHand));
        const half = 0.41 * sc;
        const brace = 0.085 * sc; // brace height istirahat
        const bend = brace + draw * 0.16 * sc;
        const spine: Vec2[] = [];
        const N = 12;
        for (let i = 0; i <= N; i++) {
          const t = i / N * 2 - 1; // -1 bawah .. 1 atas
          const curve = Math.cos(t * Math.PI / 2);
          spine.push(add(
            off(bowGrip, bowDir, t * half),
            mul(aim, -bend * curve * curve + brace * 0.35)));
        }
        const tipTop = spine[N];
        const tipBot = spine[0];
        // Titik tarik tali: istirahat di brace, penuh di socket kanan.
        const bracePt = off(bowGrip, aim, -brace);
        const nock = lerpPt(bracePt, drawHand, draw);
        addLayer('lar', chain(spine, 0.011 * sc, 0.011 * sc), 'wood', 'serat-bambu', spine);
        addLayer('cengkolak', [
          capsule(off(bowGrip, bowDir, -0.045 * sc), off(bowGrip, bowDir, 0.045 * sc),
            0.017 * sc, 0.017 * sc),
        ], 'woodDark', 'balutan-rotan');
        addLayer('tali', [
          capsule(tipTop, nock, 0.0035, 0.0035),
          capsule(tipBot, nock, 0.0035, 0.0035),
          ellipse(tipTop, 0.012, 0.012), ellipse(tipBot, 0.012, 0.012),
        ], 'thread', 'tali-busur');
        // Panah: nock di titik tarik, mata melewati grip busur.
        const arrowTip = off(bowGrip, aim, 0.16 * sc);
        const arrowTail = off(nock, aim, -0.05 * sc);
        addLayer('panah', [
          capsule(arrowTail, arrowTip, 0.0045, 0.0035),
          ellipse(off(arrowTip, aim, 0.018), 0.02, 0.007, Math.atan2(aim.y, aim.x)),
        ], 'wood', 'panah');
        const fletch: Prim[] = [];
        for (let i = 0; i < 3; i++) {
          const a = Math.atan2(aim.y, aim.x) + (i - 1) * 0.55;
          fletch.push(ellipse(
            off(off(nock, aim, -0.035), {x: Math.cos(a + Math.PI / 2), y: Math.sin(a + Math.PI / 2)}, 0.014),
            0.03, 0.009, a));
        }
        addLayer('wulu', fletch, 'feather', 'wulu');
        contact('grip', bowGrip, 'L');
        contact('tali-jari', nock, 'R');
        contact('nock', nock, 'R');
        void bowPerp;
        break;
      }
      case 'buntelan': {
        // Buntelan merantau: tongkat di bahu, kain buntelan tergantung
        // di ujung belakang, berayun tertinggal (phase).
        const sway = Math.sin(phase * Math.PI * 2) * 0.05;
        const stickDir = rot(norm(add(mul(dir, 0.3), {x: 0.55, y: -0.85})),
          spec.angleDeg ?? 0);
        const far = off(grip, stickDir, 0.52 * sc);
        const near = off(grip, stickDir, -0.16 * sc);
        addLayer('tongkat', [capsule(near, far, 0.011, 0.009)], 'wood', 'serat-kayu',
          [near, grip, far]);
        const hang = rot({x: sway, y: 1}, 0);
        const knot = off(far, hang, 0.045);
        const sackC = off(far, hang, 0.165 * sc);
        // Leher kain terpilin dari tongkat ke simpul, badan kain
        // menggantung berat (bawah lebar), dua ekor kain bebas.
        addLayer('kain', [
          capsule(far, knot, 0.012, 0.018),
          capsule(knot, off(sackC, {x: 0, y: -1}, 0.055 * sc), 0.02, 0.045 * sc),
          ellipse(sackC, 0.082 * sc, 0.088 * sc, sway * 0.6),
          ellipse(off(sackC, {x: 0, y: 1}, 0.045 * sc), 0.068 * sc, 0.05 * sc),
          ellipse({x: sackC.x - 0.045 * sc, y: sackC.y + 0.01}, 0.045 * sc, 0.06 * sc),
          ellipse({x: sackC.x + 0.045 * sc, y: sackC.y + 0.01}, 0.045 * sc, 0.06 * sc),
          // Ekor kain dari simpul menjuntai di dua sisi.
          capsule(knot, {x: knot.x - 0.085, y: knot.y + 0.13}, 0.014, 0.007),
          capsule(knot, {x: knot.x + 0.08, y: knot.y + 0.11}, 0.013, 0.007),
        ], 'clothRed', 'lipatan-buntelan', [far, knot, sackC]);
        addLayer('simpul', [
          ellipse(knot, 0.028, 0.022),
          capsule({x: knot.x - 0.03, y: knot.y - 0.012}, {x: knot.x + 0.03, y: knot.y + 0.012},
            0.009, 0.009),
        ], 'sash', 'simpul-buntelan');
        contact('tongkat', grip, primary);
        break;
      }
      case 'palu': {
        // Palu jin sungguhan: gagang kayu + kepala silinder besar
        // tegak lurus gagang, muka palu rata, cincin pengikat.
        const swing = (phase - 0.5) * 70 + (spec.angleDeg ?? 0);
        const handleDir = rot(norm(add(mul(dir, 0.75), {x: 0, y: -0.65})), swing);
        const butt = off(grip, handleDir, -0.1 * sc);
        const headC = off(grip, handleDir, 0.32 * sc);
        addLayer('gagang', [capsule(butt, headC, 0.013 * sc, 0.011 * sc)],
          'wood', 'serat-kayu', [butt, grip, headC]);
        const headAxis = perp(handleDir);
        const hA = off(headC, headAxis, -0.078 * sc);
        const hB = off(headC, headAxis, 0.078 * sc);
        // Kepala silinder pendek berwajah rata (bukan tong/lollipop).
        addLayer('kepala', [
          capsule(hA, hB, 0.052 * sc, 0.052 * sc),
          ellipse(hA, 0.03 * sc, 0.052 * sc, Math.atan2(handleDir.y, handleDir.x)),
          ellipse(hB, 0.03 * sc, 0.052 * sc, Math.atan2(handleDir.y, handleDir.x)),
        ], 'woodDark', 'serat-kepala-palu', [hA, headC, hB]);
        addLayer('cincin', [-0.05, 0.05].map((o) => {
          const c = off(headC, headAxis, o * sc);
          return capsule(off(c, handleDir, -0.052 * sc),
            off(c, handleDir, 0.052 * sc), 0.007 * sc, 0.007 * sc);
        }), 'metal', 'cincin-palu');
        contact('gagang', grip, primary);
        contact('muka-palu', hB, primary);
        break;
      }
      case 'papan': case 'balok': {
        // Dipikul dua socket: garis papan/balok melewati kedua grip,
        // memanjang ke dua sisi. Satu tangan: sudut dari angleDeg.
        const isPlank = spec.kind === 'papan';
        const gripDist = hand === 'both'
          ? Math.hypot(gripR.x - gripL.x, gripR.y - gripL.y) : 0;
        const len = Math.max((isPlank ? 0.98 : 0.92) * sc, gripDist + 0.3);
        const rad = (isPlank ? 0.032 : 0.068) * sc;
        let axis: Vec2;
        let center: Vec2;
        if (hand === 'both') {
          axis = norm(sub(gripR, gripL));
          if (Math.hypot(gripR.x - gripL.x, gripR.y - gripL.y) < 0.05) {
            axis = rot({x: 1, y: -0.12}, spec.angleDeg ?? 0);
          }
          center = lerpPt(gripL, gripR, 0.5);
        } else {
          axis = rot({x: 1, y: -0.1}, spec.angleDeg ?? 0);
          center = grip;
        }
        const a = off(center, axis, -len / 2);
        const b = off(center, axis, len / 2);
        const axisPerp = perp(axis);
        const prims: Prim[] = isPlank
          // Papan pipih: tiga kapsul sejajar = sisi rata, ujung potong
          // rata; lebar ±0,13H, tebal terbaca dari serat + tepi gelap.
          ? [-0.034, 0, 0.034].map((o) => capsule(
              off(a, axisPerp, o * sc), off(b, axisPerp, o * sc), rad, rad))
            .concat([
              ellipse(a, rad * 0.8, 0.062 * sc, Math.atan2(axis.y, axis.x)),
              ellipse(b, rad * 0.8, 0.062 * sc, Math.atan2(axis.y, axis.x)),
            ])
          : [capsule(a, b, rad, rad * 0.92),
             ellipse(a, rad * 0.92, rad), ellipse(b, rad * 0.85, rad * 0.92)];
        addLayer('badan', prims, isPlank ? 'wood' : 'woodDark',
          isPlank ? 'serat-papan' : 'kulit-balok', [a, center, b]);
        contact('pikul', gripL, 'L');
        if (hand === 'both') contact('pikul', gripR, 'R');
        break;
      }
      case 'batu': {
        // Batu dipikul dua tangan dari bawah: dasar batu menyentuh
        // kedua socket, faset tidak beraturan berbiji.
        const center = hand === 'both'
          ? off(lerpPt(gripL, gripR, 0.5), {x: 0, y: -1}, 0.105 * sc)
          : off(grip, {x: 0, y: -1}, 0.105 * sc);
        const prims: Prim[] = [ellipse(center, 0.105 * sc, 0.086 * sc)];
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2 + rnd() * 0.4;
          const rr = 0.055 + rnd() * 0.035;
          prims.push(ellipse(
            {x: center.x + Math.cos(a) * rr * sc, y: center.y + Math.sin(a) * rr * 0.8 * sc},
            (0.052 + rnd() * 0.036) * sc, (0.045 + rnd() * 0.03) * sc, a));
        }
        // Jembatan dasar ke kedua socket supaya kontak tidak melayang.
        prims.push(capsule(center, gripL, 0.055 * sc, 0.04 * sc));
        if (hand === 'both') prims.push(capsule(center, gripR, 0.055 * sc, 0.04 * sc));
        addLayer('badan', prims, 'stone', 'faset-batu', [center]);
        contact('dasar', gripL, 'L');
        if (hand === 'both') contact('dasar', gripR, 'R');
        break;
      }
      case 'toropong': {
        // Toropong tenun: bambu runcing dua ujung, benang pakan melilit.
        const axis = rot(norm(add(mul(dir, 0.85), {x: 0.35, y: 0.1})),
          spec.angleDeg ?? 0);
        const a = off(grip, axis, -0.15 * sc);
        const b = off(grip, axis, 0.15 * sc);
        addLayer('bambu', [
          capsule(a, grip, 0.004, 0.016 * sc),
          capsule(grip, b, 0.016 * sc, 0.004),
        ], 'bamboo', 'bambu-toropong', [a, grip, b]);
        const wraps: Prim[] = [];
        for (let i = -3; i <= 3; i++) {
          const c = off(grip, axis, i * 0.02 * sc);
          wraps.push(capsule(off(c, perp(axis), -0.017 * sc),
            off(c, perp(axis), 0.017 * sc), 0.006, 0.006));
        }
        addLayer('benang', wraps, 'thread', 'lilitan-benang');
        contact('pegang', grip, primary);
        break;
      }
      case 'kain-merah': case 'boeh-rarang': {
        // Kain ribbon dua socket: sudut atas kain = kedua grip persis,
        // gelombang berjalan dari tangan ke ujung bebas (phase kibasan).
        // Satu tangan: streamer mengalir dari grip melawan arah jari.
        const isBoeh = spec.kind === 'boeh-rarang';
        const wave = phase * Math.PI * 2;
        const amp = (0.05 + Math.abs(Math.sin(wave)) * 0.09) * sc;
        const spine: Vec2[] = [];
        const N = 14;
        if (hand === 'both') {
          const topL = gripL;
          const topR = gripR;
          const drop = (isBoeh ? 0.35 : 0.39) * sc;
          // Spine = garis tengah kain dari tengah dua grip ke bawah,
          // melebar; sudut-sudut atas tetap menempel socket.
          for (let i = 0; i <= N; i++) {
            const t = i / N;
            const cx = (topL.x + topR.x) / 2
              + Math.sin(wave + t * 4.2) * amp * t
              + t * t * 0.14; // berkibar ke samping, wajah bebas
            const cy = (topL.y + topR.y) / 2 + drop * t
              - Math.sin(t * Math.PI) * 0.05 * Math.cos(wave);
            spine.push({x: cx, y: cy});
          }
          const halfW = Math.min(0.19, Math.max(0.12,
            Math.hypot(topR.x - topL.x, topR.y - topL.y) / 2)) * sc;
          const prims: Prim[] = [
            // Bahu kain menyambung kedua socket (tidak melayang).
            capsule(topL, spine[1], 0.04, halfW * 0.42),
            capsule(topR, spine[1], 0.04, halfW * 0.42),
            ...chain(spine, halfW * 0.52, halfW * 0.44),
          ];
          // Rumbai ujung bebas.
          for (let i = -3; i <= 3; i++) {
            const base = {x: spine[N].x + i * halfW * 0.12, y: spine[N].y + halfW * 0.15};
            prims.push(capsule(base,
              {x: base.x + Math.sin(wave + i) * 0.012, y: base.y + 0.06 * sc},
              0.006, 0.003));
          }
          addLayer('lembar', prims, isBoeh ? 'clothWhite' : 'clothRed',
            isBoeh ? 'anyaman-boeh' : 'border-sinjang', spine, 0, isBoeh);
          contact('sudut', topL, 'L');
          contact('sudut', topR, 'R');
        } else {
          const flow = norm(add(mul(dir, -0.3), {x: facing >= 0 ? 1 : -1, y: -0.05}));
          for (let i = 0; i <= N; i++) {
            const t = i / N;
            const p = off(grip, flow, t * 0.6 * sc);
            p.y += Math.sin(wave + t * 5) * amp * t + t * t * 0.12;
            spine.push(p);
          }
          addLayer('lembar', chain(spine, 0.066 * sc, 0.048 * sc),
            isBoeh ? 'clothWhite' : 'clothRed',
            isBoeh ? 'anyaman-boeh' : 'border-sinjang', spine, 0, isBoeh);
          contact('sudut', grip, primary);
        }
        break;
      }
      case 'obor-tangan': {
        // Obor tangan: gagang bambu, kepala balutan, api berlapis
        // berkedip (phase), percik. Api = lapisan glow kartu.
        const flick = Math.sin(phase * Math.PI * 2 * 3) * 0.012;
        const axis = norm(add(mul(dir, 0.4), {x: flick, y: -1}));
        const butt = off(grip, axis, -0.14 * sc);
        const headC = off(grip, axis, 0.17 * sc);
        addLayer('gagang', [capsule(butt, headC, 0.014 * sc, 0.017 * sc)],
          'bamboo', 'bambu-obor', [butt, grip, headC]);
        addLayer('balutan', [
          capsule(off(headC, axis, -0.05 * sc), off(headC, axis, 0.045 * sc),
            0.032 * sc, 0.038 * sc),
        ], 'woodDark', 'balutan-obor');
        const flameBase = off(headC, axis, 0.05 * sc);
        const flameTip = off(flameBase, {x: flick * 2.2, y: -1}, 0.19 * sc);
        const flameMid = lerpPt(flameBase, flameTip, 0.45);
        addLayer('api', [
          capsule(flameBase, flameMid, 0.045 * sc, 0.034 * sc),
          capsule(flameMid, flameTip, 0.034 * sc, 0.006),
        ], 'flame', 'api-obor', [flameBase, flameMid, flameTip], 0.005, true);
        addLayer('inti-api', [
          capsule(flameBase, lerpPt(flameBase, flameTip, 0.55),
            0.024 * sc, 0.008),
        ], 'flameCore', 'inti-api', undefined, 0.006, true);
        const sparks: Prim[] = [];
        for (let i = 0; i < 5; i++) {
          const sp = {
            x: flameMid.x + (rnd() - 0.5) * 0.07,
            y: flameMid.y - rnd() * 0.11 * sc,
          };
          // Jejak percik menyambung ke api (masker tetap 1 komponen).
          sparks.push(capsule(flameMid, sp, 0.004, 0.007));
          sparks.push(ellipse(sp, 0.008, 0.008));
        }
        addLayer('percik', sparks, 'flameCore', 'percik', undefined, 0.006, true);
        contact('gagang', grip, primary);
        break;
      }
    }
    // Patch grip per tangan pada pita sandwich tangan itu sendiri:
    // properti dua tangan tetap di antara telapak dan jari KEDUA
    // tangan, walau badan properti mengikuti tangan terdepan.
    const fillOf: Record<HeldPropKind, Layer['fill']> = {
      bunga: 'leaf', busur: 'woodDark', buntelan: 'wood', palu: 'wood',
      papan: 'wood', balok: 'woodDark', batu: 'stone', toropong: 'bamboo',
      'kain-merah': 'clothRed', 'boeh-rarang': 'clothWhite',
      'obor-tangan': 'bamboo',
    };
    for (const s of sides) {
      const g = fig.sockets[s];
      const d = fig.handDir[s];
      layers.push({
        id: `prop-${spec.kind}-grip${s}`,
        prims: [capsule(off(g, d, -0.03), off(g, d, 0.03), 0.013, 0.013)],
        fill: fillOf[spec.kind],
        depth: fig.armDepth[s] + 0.017,
        order: order++,
        band: fig.armBand[s] + 0.11,
        detail: 'grip-properti',
      });
    }
  });

  return {layers, contacts, aoSpots};
};
