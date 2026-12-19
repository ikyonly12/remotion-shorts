/**
 * PAINTER KARTU KARAKTER RONDE 6 — menggambar tokoh 2D ke canvas
 * (texture kartu alpha di ruang 3D, lihat CharacterCard.tsx).
 *
 * Perbaikan dari ronde 4:
 * - wajah BER VOLUME: pipi, rahang, batang hidung menerima cahaya
 *   rig shot (sisi terang/gelap dari light.ts, bukan layar tetap),
 *   rim di kontur sisi key;
 * - semua fitur wajah + luka diproyeksikan dari ruang lokal kepala
 *   yang sama (scar.ts projectHeadPoint) — tidak ada stiker layar;
 * - urutan oklusi kulit → luka → alis → rambut → iket persis
 *   OCCLUSION_ORDER: wajah digambar sesudah lapisan kepala, sebelum
 *   lapisan rambut/iket, jadi iket menutup sebagian luka secara alami;
 * - alis tidak pop: visibilitas kontinu (browVisibility).
 *
 * Deterministik penuh: tanpa Math.random/Date. Semua isian opak
 * (PAINT_ALPHA=1); piksel semi hanya antialias tepi siluet.
 */
import {
  buildFigure, DEFAULT_CARD_BOUNDS,
  type BodyOptions, type Figure, type Layer, type LayerFill,
} from './body';
import {contourPath, primBounds} from './sdf';
import type {Kind, Pose, Vec2} from './skeleton';
import {VISEMES, type Expression, type Viseme} from './poses';
import {
  browVisibility, projectHeadPoint, scarOnScreen, FACE_LANDMARKS,
} from './scar';
import type {LightCardParams} from './light';

export const PAINT_ALPHA = 1;
/** Batas kartu minimum satuan H; figur boleh memperluas (kain/papan). */
export const CARD_BOUNDS = DEFAULT_CARD_BOUNDS;

export type PaintOptions = BodyOptions & {
  kind: Kind;
  pose: Pose;
  viewYaw: number;
  expression: Expression;
  viseme?: Viseme;
  eyeline?: {x: number; y: number};
  blink?: number;
  light: LightCardParams;
  silhouette?: boolean;
};

type Palette = Record<'skin' | 'skinDark' | 'skinLight' | 'top' | 'bottom' | 'hair' | 'sash' | 'iket', string>;
const PALETTES: Record<Kind, Palette> = {
  dayang: {
    skin: '#B87A52', skinDark: '#8A5636', skinLight: '#D69A6B',
    top: '#E8DCC2', bottom: '#2E4057', hair: '#1E1712', sash: '#7A4E2C', iket: '#7A4E2C',
  },
  sangkuriang: {
    skin: '#9C5F3B', skinDark: '#6F4028', skinLight: '#BE7F52',
    top: '#2B2E33', bottom: '#33302B', hair: '#1E1712', sash: '#4A3B2E', iket: '#7A4E2C',
  },
  anak: {
    skin: '#A96B44', skinDark: '#7C4A2C', skinLight: '#C98A5C',
    top: '#5A4632', bottom: '#4A3B2E', hair: '#1E1712', sash: '#5A4632', iket: '#7A4E2C',
  },
  // Jin: abu-biru pucat (pekerja/ipri), hijau gelap KUSAM hanya Buta Hejo.
  'jin-guriang': {
    skin: '#8FA0AC', skinDark: '#5E7180', skinLight: '#B9C8D2',
    top: '#4A5560', bottom: '#3A444E', hair: '#141A20', sash: '#3E4A44', iket: '#3E4A44',
  },
  'jin-buta': {
    skin: '#4E6B3A', skinDark: '#33482A', skinLight: '#6E8A4E',
    top: '#3A4A2E', bottom: '#2E3A26', hair: '#1A2412', sash: '#5A4632', iket: '#5A4632',
  },
  'jin-ipri': {
    skin: '#93A8A4', skinDark: '#61766F', skinLight: '#BCD0C8',
    top: '#42544E', bottom: '#33463F', hair: '#10181A', sash: '#3E4A44', iket: '#3E4A44',
  },
  ayam: {
    skin: '#C8A165', skinDark: '#8A5A33', skinLight: '#E8C88A',
    top: '#7A3B22', bottom: '#4A2A1A', hair: '#2A1A10', sash: '#7A4E2C', iket: '#7A4E2C',
  },
  tumang: {
    skin: '#8A6A48', skinDark: '#5E4630', skinLight: '#B08E62',
    top: '#6E5238', bottom: '#4A3826', hair: '#2E2118', sash: '#7A3B2E', iket: '#7A3B2E',
  },
  burung: {
    skin: '#A8845C', skinDark: '#6E5238', skinLight: '#C8A878',
    top: '#5E6E62', bottom: '#42544A', hair: '#2E2118', sash: '#7A4E2C', iket: '#7A4E2C',
  },
};

/** Warna isian lapisan makhluk/properti (di luar palet tokoh). */
const FILL_COLORS: Partial<Record<LayerFill, string>> = {
  mist: '#A8BCC6', scale: '#4E6E62', feather: '#8A4E2C',
  featherDark: '#2E3A34', hackle: '#C8862E', comb: '#C22E22',
  beak: '#D8A84E', eye: '#F2E8C8', fur: '#8A6A48', furDark: '#5E4630',
  tail: '#4E6E62', wood: '#9A6E42', woodDark: '#6E4A2C',
  clothRed: '#A62B1F', clothWhite: '#F4EAD2', stone: '#6E7276',
  bamboo: '#C2A55E', flame: '#E86A1E', flameCore: '#FFD76A',
  petal: '#E8E0F0', leaf: '#4E7A3A', thread: '#E8DCC2', metal: '#5A5E62',
};
const fillColor = (kind: Kind, fill: LayerFill): string =>
  (PALETTES[kind] as Partial<Record<LayerFill, string>>)[fill]
  ?? FILL_COLORS[fill] ?? '#888888';

const hexRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
const rgba = (hex: string, a: number): string => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
};

const off = (a: Vec2, d: Vec2, s: number): Vec2 => ({x: a.x + d.x * s, y: a.y + d.y * s});

export const paintCharacter = (
  ctx: CanvasRenderingContext2D, widthPx: number, heightPx: number,
  opts: PaintOptions,
): void => {
  paintFigure(ctx, widthPx, heightPx, opts,
    buildFigure(opts.kind, opts.pose, opts.viewYaw, opts));
};

/** Gambar figur yang sudah dibangun (CharacterCard memakai ini agar
 *  bounds kartu dan texture berasal dari konstruksi yang sama). */
export const paintFigure = (
  ctx: CanvasRenderingContext2D, widthPx: number, heightPx: number,
  opts: PaintOptions, body: Figure,
): void => {
  const {kind, light, silhouette = false} = opts;
  const expr = opts.expression;
  const blink = opts.blink ?? 0;
  const eyeline = opts.eyeline ?? {x: 0, y: 0};
  const pal = PALETTES[kind];
  const B = body.bounds;
  const heightEquiv = heightPx / (B.y1 - B.y0);
  const cell = Math.max(0.0035, Math.min(0.008, 4.6 / heightEquiv));

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, widthPx, heightPx);
  const sx = widthPx / (B.x1 - B.x0);
  const sy = heightPx / (B.y1 - B.y0);
  ctx.setTransform(sx, 0, 0, sy, -B.x0 * sx, -B.y0 * sy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Komponen Klaus: KEY terang sisi key, SHADOW berwarna sisi lawan
  // dengan lantai AMBIENT (tidak hitam pekat, fill < key dijepit di
  // light.ts), BOUNCE tanah dari bawah terpisah di akhir.
  const shadeGradient = (alphaScale: number): CanvasGradient => {
    const cx = (B.x0 + B.x1) / 2;
    const cy = (B.y0 + B.y1) / 2;
    const r = Math.max(B.x1 - B.x0, B.y1 - B.y0) * 0.62;
    const g = ctx.createLinearGradient(
      cx + light.fromX * r, cy + light.fromY * r,
      cx - light.fromX * r, cy - light.fromY * r,
    );
    const c = light.contrast * alphaScale;
    const shadowAlpha = Math.max(0.06,
      (0.34 * c + light.faceShade * 0.55) * (1 - light.ambient * 0.75));
    g.addColorStop(0, rgba(light.keyColor, 0.22 * c * light.keyIntensity + 0.04 * c));
    g.addColorStop(0.42, rgba(light.keyColor, 0));
    g.addColorStop(0.78, rgba(light.shadowColor, shadowAlpha * 0.72));
    g.addColorStop(1, rgba(light.shadowColor, shadowAlpha));
    return g;
  };

  const ellipsePath = (c: Vec2, rx: number, ry: number, rot = 0) => {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, Math.max(rx, 0.0001), Math.max(ry, 0.0001), rot, 0, Math.PI * 2);
  };

  /* ---------------- wajah bervolume + luka + fitur ---------------- */
  const paintFace = (headPath: Path2D): void => {
    if (!body.head || !body.faceVisible) return;
    const h = body.head;
    const f = h.frame;
    if (f.cosAz < -0.25) return; // membelakangi kamera: tidak ada wajah
    const P = (a: number, b: number) => projectHeadPoint(f, a, b);
    const ink = '#241610';
    ctx.save();
    ctx.clip(headPath);

    // Volume: pipi sisi gelap, rahang bawah, pelipis — semua mengikuti
    // sisi key rig, bukan tetap di layar.
    const darkSide = light.fromX >= 0 ? -1 : 1;
    const cheekDark = P(darkSide * 0.55, -0.28);
    ellipsePath(cheekDark, f.rx * 0.52, f.ry * 0.42);
    ctx.fillStyle = `rgba(70,36,18,${0.28 * light.contrast + light.faceShade * 0.3})`;
    ctx.fill();
    const cheekLight = P(-darkSide * 0.45, -0.18);
    ellipsePath(cheekLight, f.rx * 0.44, f.ry * 0.34);
    ctx.fillStyle = `rgba(255,220,180,${0.16 * light.contrast})`;
    ctx.fill();
    // Bayangan rahang/leher di bawah dagu.
    const jaw = P(0, -0.92);
    ellipsePath(jaw, f.rx * 0.72, f.ry * 0.3);
    ctx.fillStyle = `rgba(60,30,14,${0.3 + light.faceShade * 0.3})`;
    ctx.fill();
    // Pipi naik saat senyum (ekspresi) — volume, bukan stiker merah saja.
    if (expr.cheek > 0.05) {
      for (const s of [-1, 1] as const) {
        const c = P(s * 0.52, -0.3);
        ellipsePath(c, f.rx * 0.3 * c.foreshorten + 0.004, f.ry * 0.15);
        ctx.fillStyle = `rgba(196,106,68,${0.3 * expr.cheek})`;
        ctx.fill();
      }
    }

    // LUKA — sesudah kulit, sebelum alis/rambut/iket (OCCLUSION_ORDER).
    if (kind === 'sangkuriang') {
      const scar = scarOnScreen(f);
      if (scar.visible > 0.01) {
        ctx.globalAlpha = scar.visible;
        ctx.beginPath();
        ctx.moveTo(scar.top.x, scar.top.y);
        ctx.lineTo(scar.bottom.x, scar.bottom.y);
        ctx.strokeStyle = 'rgba(226,164,120,0.4)';
        ctx.lineWidth = scar.widthH * 2.4;
        ctx.stroke();
        ctx.strokeStyle = '#E4B088'; // merah muda pucat, bukan putih polos
        ctx.lineWidth = scar.widthH;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // Batang hidung menerima cahaya: sisi terang + sisi bayangan.
    const bridgeTop = P(0, 0.3);
    const noseTipP = P(FACE_LANDMARKS.noseTip.a, FACE_LANDMARKS.noseTip.b);
    const noseOut = Math.abs(f.sinAz) * f.rx * 0.34;
    const noseTip = off(noseTipP, {x: Math.sign(f.sinAz) || 0, y: 0}, noseOut);
    ctx.beginPath();
    ctx.moveTo(bridgeTop.x, bridgeTop.y);
    ctx.lineTo(noseTip.x, noseTip.y);
    ctx.strokeStyle = pal.skinDark;
    ctx.lineWidth = f.ry * 0.05;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    const bridgeLight = off(bridgeTop, h.lat, (light.fromX >= 0 ? 1 : -1) * f.rx * 0.07);
    ctx.moveTo(bridgeLight.x, bridgeLight.y);
    ctx.lineTo(off(noseTip, h.lat, (light.fromX >= 0 ? 1 : -1) * f.rx * 0.05).x,
      off(noseTip, h.lat, (light.fromX >= 0 ? 1 : -1) * f.rx * 0.05).y);
    ctx.strokeStyle = pal.skinLight;
    ctx.lineWidth = f.ry * 0.045;
    ctx.globalAlpha = 0.8 * light.contrast;
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Lubang hidung bayangan kecil.
    ellipsePath(off(noseTip, h.up, -f.ry * 0.09), f.rx * 0.13, f.ry * 0.05);
    ctx.fillStyle = 'rgba(70,36,18,0.5)';
    ctx.fill();

    // Mata + alis dari landmark yang sama; alis tidak pop.
    const open = Math.max(0.04, expr.eyeOpen * (1 - blink * 0.96));
    for (const s of [1, -1] as const) {
      const eyeC = P(s * FACE_LANDMARKS.eyeCenterL.a, FACE_LANDMARKS.eyeCenterL.b);
      const vis = Math.max(0, Math.min(1, (eyeC.depth + 0.18) / 0.34));
      if (vis <= 0.01) continue;
      const w = f.rx * 0.3 * Math.max(0.12, eyeC.foreshorten);
      const eh = f.ry * 0.13 * open;
      ctx.globalAlpha = vis;
      const l = off(eyeC, h.lat, -w);
      const r = off(eyeC, h.lat, w);
      const top = off(eyeC, h.up, eh);
      const bot = off(eyeC, h.up, -eh * 0.72);
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.quadraticCurveTo(top.x, top.y, r.x, r.y);
      ctx.quadraticCurveTo(bot.x, bot.y, l.x, l.y);
      ctx.fillStyle = '#F6EFE2';
      ctx.fill();
      const irisR = Math.min(w * 0.42, f.ry * 0.085);
      const iris = {
        x: eyeC.x + eyeline.x * w * 0.34,
        y: eyeC.y + eyeline.y * eh * 0.5,
      };
      ellipsePath(iris, irisR, irisR);
      ctx.fillStyle = '#2A1A10';
      ctx.fill();
      ellipsePath({x: iris.x + irisR * 0.32, y: iris.y - irisR * 0.32}, irisR * 0.3, irisR * 0.3);
      ctx.fillStyle = '#FFF6E0';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.quadraticCurveTo(top.x, top.y, r.x, r.y);
      ctx.strokeStyle = ink;
      ctx.lineWidth = f.ry * 0.045;
      ctx.stroke();

      // Alis: posisi landmark, lebar foreshorten, alpha kontinu.
      const browC = P(s * FACE_LANDMARKS.browL.a,
        FACE_LANDMARKS.browL.b + expr.browRaise * 0.1);
      const bw = f.rx * 0.34 * Math.max(0.12, browC.foreshorten);
      const inner = off(browC, h.lat, -s * bw * 0.85);
      const outer = off(browC, h.lat, s * bw * 0.85);
      inner.y += expr.browAngle * f.ry * 0.1; // dalam turun = marah
      outer.y -= expr.browAngle * f.ry * 0.03;
      const midB = off({x: (inner.x + outer.x) / 2, y: (inner.y + outer.y) / 2},
        h.up, f.ry * 0.05);
      ctx.globalAlpha = browVisibility(f, s);
      ctx.beginPath();
      ctx.moveTo(inner.x, inner.y);
      ctx.quadraticCurveTo(midB.x, midB.y, outer.x, outer.y);
      ctx.strokeStyle = ink;
      ctx.lineWidth = f.ry * (kind === 'dayang' ? 0.055 : 0.075);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Mulut: viseme menang atas kurva ekspresi.
    const mouthC = P(FACE_LANDMARKS.mouth.a, FACE_LANDMARKS.mouth.b);
    const vis = opts.viseme ? VISEMES[opts.viseme] : null;
    const mw = f.rx * 0.34 * (vis ? vis.w : 0.85) * Math.max(0.25, mouthC.foreshorten);
    const mh = f.ry * 0.16 * (vis ? vis.h : expr.mouthOpen);
    const curve = expr.mouthCurve * f.ry * 0.13;
    const mL = off(mouthC, h.lat, -mw);
    const mR = off(mouthC, h.lat, mw);
    if (mh > f.ry * 0.035) {
      ellipsePath(off(mouthC, h.up, -mh * 0.24), mw * (vis?.round ? 0.82 : 1), mh);
      ctx.fillStyle = '#5E2A20';
      ctx.fill();
      if (opts.viseme === 'E' || opts.viseme === 'I') {
        ellipsePath(off(mouthC, h.up, mh * 0.32), mw * 0.8, mh * 0.34);
        ctx.fillStyle = '#F2E8D0';
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      const a = off(mL, h.up, curve * 0.55);
      const b = off(mouthC, h.up, -curve);
      const c2 = off(mR, h.up, curve * 0.55);
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(b.x, b.y, c2.x, c2.y);
      ctx.strokeStyle = '#7C3B2A';
      ctx.lineWidth = f.ry * 0.05;
      ctx.stroke();
    }

    // Giwang Dayang di telinga yang terlihat.
    if (kind === 'dayang') {
      for (const s of [1, -1] as const) {
        const ear = P(s * 0.92, -0.08);
        if (ear.depth < -0.05) continue;
        ellipsePath(ear, f.rx * 0.13, f.ry * 0.17);
        ctx.fillStyle = pal.skinDark;
        ctx.fill();
        ellipsePath(off(ear, h.up, -f.ry * 0.16), f.ry * 0.055, f.ry * 0.055);
        ctx.fillStyle = '#C9A227';
        ctx.fill();
      }
    }
    ctx.restore();

    // Shading kulit yang sama di atas luka/fitur (bukan stiker terang).
    // Wajah dilindungi: gradient hanya separuh kekuatan badan.
    ctx.save();
    ctx.clip(headPath);
    ctx.fillStyle = shadeGradient(0.5);
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    ctx.restore();
  };

  /* ---------------- detail pakaian ---------------- */
  const paintDetail = (layer: Layer, path: Path2D): void => {
    const a = body.anchors;
    ctx.save();
    ctx.clip(path);
    if (layer.id === 'sinjang') {
      for (let i = -14; i < 15; i++) {
        const x = a.waist.x + i * 0.021;
        ctx.beginPath();
        ctx.moveTo(x, a.waist.y - 0.05);
        ctx.lineTo(x - 0.16, a.waist.y + 0.62);
        ctx.strokeStyle = i % 3 === 0 ? '#8A5A33' : i % 3 === 1 ? '#C8B98A' : '#22344A';
        ctx.lineWidth = i % 3 === 1 ? 0.0035 : 0.009;
        ctx.stroke();
      }
      for (const dx of [-0.09, -0.045, 0.01, 0.06, 0.105]) {
        ctx.beginPath();
        ctx.moveTo(a.waist.x + dx * 0.4, a.waist.y + 0.02);
        ctx.quadraticCurveTo(a.waist.x + dx, a.waist.y + 0.3,
          a.waist.x + dx * 1.35, a.waist.y + 0.58);
        ctx.strokeStyle = 'rgba(10,16,26,0.35)';
        ctx.lineWidth = 0.012;
        ctx.stroke();
      }
    } else if (layer.id === 'fingersL' || layer.id === 'fingersR') {
      // Garis buku jari + lipatan telapak: genggaman/cubit terbaca
      // sebagai jari menekuk, bukan mitten (kritik ronde 4).
      const hj = body.handJoints[layer.id === 'fingersL' ? 'L' : 'R'];
      ctx.strokeStyle = 'rgba(80,42,20,0.55)';
      ctx.lineWidth = 0.0028;
      for (const joints of [...hj.fingers, hj.thumb]) {
        for (let i = 1; i < joints.length - 1; i++) {
          const a = joints[i - 1];
          const b = joints[i];
          const c = joints[i + 1];
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const l = Math.hypot(dx, dy) || 1;
          const px = -dy / l;
          const py = dx / l;
          ctx.beginPath();
          ctx.moveTo(b.x - px * 0.007, b.y - py * 0.007);
          ctx.lineTo(b.x + px * 0.007, b.y + py * 0.007);
          ctx.stroke();
        }
      }
      // Celah antar jari pangkal.
      for (let i = 0; i < 3; i++) {
        const a = hj.fingers[i][0];
        const b = hj.fingers[i + 1][0];
        ctx.beginPath();
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.012);
        ctx.stroke();
      }
    } else if (layer.id === 'iket' && body.head) {
      for (let i = -6; i < 7; i++) {
        const x = body.head.center.x + i * 0.016;
        ctx.beginPath();
        ctx.moveTo(x, body.head!.center.y - 0.16);
        ctx.lineTo(x - 0.05, body.head!.center.y + 0.02);
        ctx.strokeStyle = '#A67F4A';
        ctx.lineWidth = 0.0035;
        ctx.stroke();
      }
    } else if (layer.id === 'sarung') {
      for (let i = -8; i < 9; i++) {
        ctx.beginPath();
        ctx.moveTo(a.chest.x + i * 0.02, a.chest.y - 0.25);
        ctx.lineTo(a.chest.x + i * 0.02, a.chest.y + 0.25);
        ctx.strokeStyle = 'rgba(200,161,101,0.5)';
        ctx.lineWidth = 0.005;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(a.chest.x - 0.25, a.chest.y + i * 0.02);
        ctx.lineTo(a.chest.x + 0.25, a.chest.y + i * 0.02);
        ctx.strokeStyle = 'rgba(46,64,87,0.55)';
        ctx.stroke();
      }
    } else if (layer.id === 'torso' && (kind === 'sangkuriang' || kind === 'anak') && body.sector !== 'belakang') {
      const top = off(a.chest, {x: 0, y: -1}, 0.055);
      const bot = off(a.waist, {x: 0, y: 1}, 0.07);
      ctx.beginPath();
      ctx.moveTo(top.x, top.y + 0.02);
      ctx.lineTo(bot.x, bot.y);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 0.005;
      ctx.stroke();
      for (const t of [0.18, 0.42, 0.66, 0.88]) {
        ellipsePath(off(top, {x: bot.x - top.x, y: bot.y - top.y}, t), 0.0075, 0.0075);
        ctx.fillStyle = '#C8A165';
        ctx.fill();
      }
    } else if (layer.id === 'torso' && kind === 'dayang' && body.sector !== 'belakang') {
      const nb = body.head?.neckBase ?? body.anchors.neckBase;
      const u = 0.042;
      ctx.beginPath();
      ctx.moveTo(nb.x - u, nb.y - 0.012);
      ctx.quadraticCurveTo(nb.x, nb.y + 0.026, nb.x + u, nb.y - 0.012);
      ctx.strokeStyle = '#C9B98F';
      ctx.lineWidth = 0.006;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(nb.x - u * 0.72, nb.y - 0.004);
      ctx.quadraticCurveTo(nb.x, nb.y + 0.024, nb.x + u * 0.72, nb.y - 0.004);
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = 0.0035;
      ctx.stroke();
    }
    ctx.restore();
  };


  /* -------- detail tekstur ruang objek per lapisan (ronde 6) -------- */
  const hashSeed = (str: string) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = (h ^ str.charCodeAt(i)) * 16777619;
    return () => {
      h = (h * 1103515245 + 12345) & 0x7fffffff;
      return h / 0x7fffffff;
    };
  };
  const paintLayerDetail = (layer: Layer, path: Path2D): void => {
    if (!layer.detail) return;
    const d = layer.detail;
    const b = primBounds(layer.prims, 0);
    const rnd = hashSeed(layer.id + d);
    ctx.save();
    ctx.clip(path);
    const line = (pts: Vec2[], style: string, w: number, alpha = 1) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = style;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = w;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    if (d.startsWith('serat') || d.startsWith('kulit-balok')
      || d.startsWith('bambu') || d === 'tali-busur') {
      // Serat mengikuti spine objek (bergerak bersama objek).
      const spine = layer.detailPts ?? [{x: b.x0, y: (b.y0 + b.y1) / 2},
        {x: b.x1, y: (b.y0 + b.y1) / 2}];
      for (let k = -2; k <= 2; k++) {
        line(spine.map((p, i) => ({
          x: p.x + Math.sin(i * 2.1 + k) * 0.004,
          y: p.y + k * (b.y1 - b.y0) * 0.13,
        })), k % 2 ? 'rgba(40,24,10,0.4)' : 'rgba(255,230,190,0.3)', 0.0035);
      }
    } else if (d.startsWith('bulu') || d === 'hackle' || d === 'rambut-jin') {
      // Baris bulu/rambut: goresan pendek searah tumbuh, berlapis.
      const gold = d === 'hackle';
      for (let i = 0; i < 46; i++) {
        const x = b.x0 + rnd() * (b.x1 - b.x0);
        const y = b.y0 + rnd() * (b.y1 - b.y0);
        const len = 0.035 + rnd() * 0.05;
        line([{x, y}, {x: x + (rnd() - 0.5) * 0.03, y: y + len}],
          gold ? 'rgba(90,48,8,0.45)' : 'rgba(20,12,6,0.35)', 0.0038);
        line([{x: x + 0.006, y}, {x: x + 0.006, y: y + len * 0.8}],
          'rgba(255,235,200,0.22)', 0.0028);
      }
    } else if (d === 'sisik-ular' || d === 'sisik-kaki-ayam') {
      // Busur sisik berbaris mengikuti spine ekor/kaki.
      const spine = layer.detailPts ?? [];
      for (let i = 0; i < spine.length; i++) {
        const p = spine[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.045, Math.PI * 0.15, Math.PI * 0.85);
        ctx.strokeStyle = 'rgba(16,32,26,0.5)';
        ctx.lineWidth = 0.004;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y - 0.012, 0.04, Math.PI * 0.2, Math.PI * 0.8);
        ctx.strokeStyle = 'rgba(220,240,225,0.3)';
        ctx.stroke();
      }
      if (!spine.length) {
        for (let i = 0; i < 18; i++) {
          const x = b.x0 + rnd() * (b.x1 - b.x0);
          const y = b.y0 + rnd() * (b.y1 - b.y0);
          ctx.beginPath();
          ctx.arc(x, y, 0.016, 0, Math.PI);
          ctx.strokeStyle = 'rgba(90,58,20,0.5)';
          ctx.lineWidth = 0.003;
          ctx.stroke();
        }
      }
    } else if (d === 'kabut-pangkal') {
      for (let i = 0; i < 22; i++) {
        const y = b.y0 + (i / 22) * (b.y1 - b.y0);
        const x = (b.x0 + b.x1) / 2 + Math.sin(i * 1.8) * (b.x1 - b.x0) * 0.18;
        line([{x: x - 0.07, y}, {x, y: y + 0.012}, {x: x + 0.07, y}],
          i % 2 ? 'rgba(240,248,252,0.4)' : 'rgba(70,95,110,0.35)', 0.007);
      }
    } else if (d.startsWith('kulit-')) {
      for (let i = 0; i < 26; i++) {
        const x = b.x0 + rnd() * (b.x1 - b.x0);
        const y = b.y0 + rnd() * (b.y1 - b.y0);
        ellipsePath({x, y}, 0.02 + rnd() * 0.045, 0.014 + rnd() * 0.03);
        ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.1)';
        ctx.fill();
      }
    } else if (d === 'border-sinjang' || d === 'anyaman-boeh'
      || d === 'lipatan-buntelan' || d === 'kain-compang') {
      const spine = layer.detailPts ?? [];
      // Lipatan jatuh dari titik genggam + border tepi terbaca arah kain.
      for (let k = -2; k <= 2; k++) {
        line(spine.map((p, i) => ({
          x: p.x + k * 0.055 + Math.sin(i * 1.3 + k) * 0.012, y: p.y,
        })), k === -2 || k === 2
          ? (d === 'anyaman-boeh' ? 'rgba(168,120,52,0.75)' : 'rgba(255,214,150,0.8)')
          : 'rgba(30,10,6,0.3)', k === -2 || k === 2 ? 0.009 : 0.006);
      }
      if (d === 'anyaman-boeh') {
        for (let i = 0; i < 26; i++) {
          const y = b.y0 + (i / 26) * (b.y1 - b.y0);
          line([{x: b.x0, y}, {x: b.x1, y}], 'rgba(190,165,120,0.35)', 0.0028);
        }
      }
    } else if (d === 'faset-batu') {
      const c = layer.detailPts?.[0] ?? {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2};
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + rnd() * 0.5;
        line([c, {x: c.x + Math.cos(a) * (b.x1 - b.x0) * 0.55,
          y: c.y + Math.sin(a) * (b.y1 - b.y0) * 0.55}],
        i % 2 ? 'rgba(20,24,28,0.45)' : 'rgba(235,240,245,0.35)', 0.005);
      }
    } else if (d.startsWith('mata-') || d === 'hidung') {
      for (const p of layer.prims) {
        if (p.k !== 'ellipse') continue;
        if (d === 'mata-jin') {
          ellipsePath(p.c, p.rx * 1.9, p.ry * 1.9);
          ctx.fillStyle = 'rgba(230,245,255,0.35)';
          ctx.fill();
        } else {
          ellipsePath(p.c, p.rx * 0.72, p.ry * 0.72);
          ctx.fillStyle = '#241610';
          ctx.fill();
          ellipsePath({x: p.c.x + p.rx * 0.3, y: p.c.y - p.ry * 0.3},
            p.rx * 0.24, p.ry * 0.24);
          ctx.fillStyle = '#FFF6E0';
          ctx.fill();
          // Ring mata ayam.
          if (d === 'mata-ayam') {
            ctx.beginPath();
            ctx.ellipse(p.c.x, p.c.y, p.rx * 1.05, p.ry * 1.05, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(194,46,34,0.8)';
            ctx.lineWidth = 0.005;
            ctx.stroke();
          }
        }
      }
    } else if (d === 'jengger' || d === 'pial') {
      for (let i = 0; i < 16; i++) {
        const x = b.x0 + rnd() * (b.x1 - b.x0);
        const y = b.y0 + rnd() * (b.y1 - b.y0);
        ellipsePath({x, y}, 0.014, 0.01);
        ctx.fillStyle = i % 2 ? 'rgba(255,150,130,0.35)' : 'rgba(110,10,8,0.3)';
        ctx.fill();
      }
    } else if (d === 'api-obor' || d === 'inti-api') {
      const spine = layer.detailPts ?? [];
      line(spine, 'rgba(255,240,190,0.65)', 0.012);
    } else if (d === 'kelopak' || d === 'daun' || d === 'inti-bunga') {
      for (const p of layer.prims) {
        if (p.k !== 'ellipse') continue;
        ellipsePath({x: p.c.x - p.rx * 0.25, y: p.c.y - p.ry * 0.25},
          p.rx * 0.45, p.ry * 0.45);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fill();
      }
    }
    ctx.restore();
  };

  /* ---------------- lapisan tubuh berurutan kedalaman ---------------- */
  for (const layer of body.layers) {
    const path = new Path2D(contourPath(layer.prims, cell));
    ctx.fillStyle = silhouette ? '#0A0A0A' : fillColor(kind, layer.fill);
    ctx.fill(path);
    if (silhouette) continue;
    ctx.save();
    ctx.clip(path);
    ctx.fillStyle = shadeGradient(layer.glow ? 0.25 : 1);
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    ctx.restore();
    paintDetail(layer, path);
    paintLayerDetail(layer, path);
    // Wajah sesudah kulit kepala, sebelum rambut/iket (lapisan berikut).
    if (layer.id === 'head') paintFace(path);
    if (layer.id === 'torso' && kind === 'dayang' && body.sector !== 'belakang') {
      const w = body.anchors.waist;
      const half = 0.074;
      ctx.beginPath();
      ctx.moveTo(w.x - half, w.y - 0.012);
      ctx.quadraticCurveTo(w.x, w.y + 0.014, w.x + half, w.y - 0.012);
      ctx.lineTo(w.x + half, w.y + 0.02);
      ctx.quadraticCurveTo(w.x, w.y + 0.045, w.x - half, w.y + 0.02);
      ctx.closePath();
      ctx.fillStyle = '#22344A';
      ctx.fill();
    }
  }
  if (!silhouette) {
    const union = new Path2D(contourPath(body.maskPrims, cell));
    // AO kontak: grip jari, dagu, ketiak, kaki/palang — di dalam siluet.
    ctx.save();
    ctx.clip(union);
    for (const spot of body.aoSpots) {
      ellipsePath(spot.c, spot.rx, spot.ry);
      ctx.fillStyle = `rgba(12,8,6,${spot.alpha})`;
      ctx.fill();
    }
    // Ambient floor + bounce tanah (komponen Klaus terpisah).
    ctx.fillStyle = rgba(light.ambientColor, light.ambient * 0.16);
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    const bounceG = ctx.createLinearGradient(0, B.y1, 0, B.y1 - (B.y1 - B.y0) * 0.45);
    bounceG.addColorStop(0, rgba(light.bounceColor, light.bounce * 0.5));
    bounceG.addColorStop(1, rgba(light.bounceColor, 0));
    ctx.fillStyle = bounceG;
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    // Rim HANYA siluet luar sisi key (bukan tiap lapisan): stroke
    // kontur union digeser melawan key, terpotong di dalam siluet.
    ctx.translate(-light.fromX * 0.006, -light.fromY * 0.006);
    ctx.strokeStyle = light.rimColor;
    ctx.globalAlpha = 0.8 * light.rimStrength;
    ctx.lineWidth = 0.013;
    ctx.stroke(union);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};

/**
 * Kunci cache texture: pose/ekspresi/cahaya terkuantisasi supaya
 * frame berurutan yang nyaris sama memakai texture yang sama
 * (deterministik; kuantisasi sudut 1° menjaga luka tidak melompat
 * relatif landmark — keduanya di texture yang sama).
 */
export const paintCacheKey = (opts: PaintOptions): string => {
  const q = (v: number, step: number) => Math.round(v / step);
  const p = opts.pose;
  const arm = (a: Pose['armL']) =>
    `${q(a.pitch, 1)},${q(a.abd, 1)},${q(a.elbow, 1)},${q(a.wrist ?? 0, 2)}`;
  const leg = (l: Pose['legL']) =>
    `${q(l.pitch, 1)},${q(l.abd, 1)},${q(l.knee, 1)},${q(l.ankle ?? 0, 2)}`;
  const hand = (h: PaintOptions['handL']) =>
    typeof h === 'string' || !h ? (h ?? 'santai')
      : JSON.stringify(h, (_k, v) => (typeof v === 'number' ? Math.round(v * 2) / 2 : v));
  const e = opts.expression;
  return [
    opts.kind, q(opts.viewYaw, 1),
    q(p.pelvis?.x ?? 0, 0.004), q(p.pelvis?.y ?? 0, 0.004), q(p.pelvis?.z ?? 0, 0.004),
    q(p.pelvisYaw ?? 0, 1), q(p.lean ?? 0, 1), q(p.tilt ?? 0, 1), q(p.twist ?? 0, 1),
    q(p.headYaw ?? 0, 1), q(p.headPitch ?? 0, 1), q(p.headTilt ?? 0, 1),
    arm(p.armL), arm(p.armR), leg(p.legL), leg(p.legR), q(p.breath ?? 0, 0.08),
    q(e.browRaise, 0.05), q(e.browAngle, 0.05), q(e.eyeOpen, 0.05),
    q(e.mouthCurve, 0.05), q(e.mouthOpen, 0.05), q(e.cheek, 0.05),
    opts.viseme ?? '-', q(opts.eyeline?.x ?? 0, 0.08), q(opts.eyeline?.y ?? 0, 0.08),
    q(opts.blink ?? 0, 0.08), hand(opts.handL), hand(opts.handR),
    opts.sleeveRolled ? 1 : 0, opts.sarung ? 1 : 0,
    q(opts.iketShift ?? 0, 0.02), q(opts.clothSway ?? 0, 0.02),
    q(opts.light.fromX, 0.05), q(opts.light.fromY, 0.05),
    q(opts.light.contrast, 0.05), q(opts.light.rimStrength, 0.05),
    q(opts.light.faceShade, 0.05), opts.light.rimColor,
    q(opts.light.ambient, 0.05), q(opts.light.bounce, 0.05),
    q(opts.light.fillIntensity, 0.05), opts.light.shadowColor,
    opts.silhouette ? 1 : 0,
    opts.seed ?? 0, q(opts.eyeGlow ?? 0.65, 0.05),
    opts.action ? `${opts.action.name}:${q(opts.action.phase ?? 0, 0.02)}` : '-',
    (opts.heldProps ?? []).map((p) =>
      `${p.kind}:${p.hand ?? ''}:${q(p.phase ?? 0, 0.02)}:` +
      `${q(p.angleDeg ?? 0, 2)}:${q(p.scale ?? 1, 0.05)}:${p.seed ?? 0}`).join(','),
  ].join('|');
};
