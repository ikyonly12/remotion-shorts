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
  projectHeadPoint, scarOnScreen, FACE_LANDMARKS,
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
    top: '#2B2E33', bottom: '#33302B', hair: '#1E1712', sash: '#4A3B2E', iket: '#4A3018',
  },
  anak: {
    skin: '#A96B44', skinDark: '#7C4A2C', skinLight: '#C98A5C',
    top: '#5A4632', bottom: '#4A3B2E', hair: '#1E1712', sash: '#5A4632', iket: '#7A4E2C',
  },
  // Jin: abu-biru pucat (pekerja/ipri), hijau gelap KUSAM hanya Buta Hejo.
  // Jin kusam GELAP (audit: guriang putih berbercak seperti mumi).
  'jin-guriang': {
    skin: '#49575F', skinDark: '#303C42', skinLight: '#677982',
    top: '#26313A', bottom: '#232B31', hair: '#10161B', sash: '#3A3428', iket: '#3A3428',
  },
  'jin-buta': {
    skin: '#354E28', skinDark: '#24361B', skinLight: '#4C6838',
    top: '#273A1E', bottom: '#22301A', hair: '#141F0E', sash: '#4A3826', iket: '#4A3826',
  },
  'jin-ipri': {
    skin: '#46564F', skinDark: '#2F3D36', skinLight: '#5F7268',
    top: '#2C3A35', bottom: '#212E29', hair: '#0E1514', sash: '#3A3428', iket: '#3A3428',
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
  mist: '#4E6068', scale: '#4E6E62', feather: '#8A4E2C',
  featherDark: '#2E3A34', hackle: '#C8862E', comb: '#C22E22',
  beak: '#D8A84E', eye: '#F2E8C8', fur: '#8A6A48', furDark: '#5E4630',
  tail: '#4E6E62', wood: '#7A5636', woodDark: '#54381F',
  clothRed: '#93301F', clothWhite: '#F4EAD2', stone: '#6E7276',
  bamboo: '#C2A55E', flame: '#E86A1E', flameCore: '#FFD76A',
  petal: '#EFE6F2', leaf: '#3F6B32', gold: '#C9A227', thread: '#E8DCC2', metal: '#5A5E62',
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
  // Terminator gradien arah cahaya: transisi lebar mengikuti arah
  // key, TANPA bentuk diskret (audit bercak lingkaran Klaus).
  const shadeGradient = (alphaScale: number): CanvasGradient => {
    const cx = (B.x0 + B.x1) / 2;
    const cy = (B.y0 + B.y1) / 2;
    const r = Math.max(B.x1 - B.x0, B.y1 - B.y0) * 0.62;
    const g = ctx.createLinearGradient(
      cx + light.fromX * r, cy + light.fromY * r,
      cx - light.fromX * r, cy - light.fromY * r,
    );
    const c = light.contrast * alphaScale;
    const shadowAlpha = Math.min(0.34, Math.max(0.04,
      (0.26 * c + light.faceShade * 0.4) * (1 - light.ambient * 0.7)));
    g.addColorStop(0, rgba(light.keyColor, 0.13 * c * light.keyIntensity + 0.02 * c));
    g.addColorStop(0.38, rgba(light.keyColor, 0));
    g.addColorStop(0.62, rgba(light.shadowColor, shadowAlpha * 0.45));
    g.addColorStop(1, rgba(light.shadowColor, shadowAlpha));
    return g;
  };

  const ellipsePath = (c: Vec2, rx: number, ry: number, rot = 0) => {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, Math.max(rx, 0.0001), Math.max(ry, 0.0001), rot, 0, Math.PI * 2);
  };

  /* ---------------- wajah bervolume + luka + fitur ---------------- */
  // AUDIT R6: wajah 3/4 satu mata, profil kosong total. Akar: proyeksi
  // ellipsoid mentah menumpuk semua fitur di tepi kontur lalu clip
  // kepala memotong hidung/bibir. Perbaikan konvensi gambar 2,5D:
  // fitur diproyeksikan dari ruang lokal yang sama, lalu komponen
  // lateral dikompresi halus mengikuti |sinAz| (depan 1 → profil 0,58)
  // sehingga dua mata/alis/hidung/bibir selalu di dalam wajah sampai
  // profil sejati; hidung menonjol melewati kontur di 3/4-profil.
  // Luka memakai remap yang sama persis (tetap menempel landmark).
  const paintFace = (headPath: Path2D): void => {
    if (!body.head || !body.faceVisible) return;
    const h = body.head;
    const f = h.frame;
    if (f.cosAz < -0.55) return; // benar-benar membelakangi: tanpa wajah
    const absSin = Math.abs(f.sinAz);
    const fs = Math.sign(f.sinAz) || 1; // arah hadap di layar
    const compress = 1 - 0.3 * Math.pow(absSin, 1.4);
    const remap = <T extends Vec2>(pt: T): T => {
      const dx = pt.x - f.center.x;
      const dy = pt.y - f.center.y;
      const latC = (dx * h.lat.x + dy * h.lat.y) * compress;
      const upC = dx * h.up.x + dy * h.up.y;
      return {...pt,
        x: f.center.x + h.lat.x * latC + h.up.x * upC,
        y: f.center.y + h.lat.y * latC + h.up.y * upC};
    };
    const P = (a: number, b: number) => remap(projectHeadPoint(f, a, b));
    const ink = '#241610';
    const clamp = (v: number, lo: number, hi: number) =>
      Math.max(lo, Math.min(hi, v));

    // Volume wajah: terminator gradien arah key + bayangan rahang
    // gradien vertikal. TANPA elips diskret (bercak audit).
    ctx.save();
    ctx.clip(headPath);
    const ld = {x: light.fromX, y: light.fromY};
    const ll = Math.hypot(ld.x, ld.y) || 1;
    const ldx = ld.x / ll; const ldy = ld.y / ll;
    const fr = f.ry * 1.25;
    const term = ctx.createLinearGradient(
      f.center.x + ldx * fr, f.center.y + ldy * fr,
      f.center.x - ldx * fr, f.center.y - ldy * fr);
    term.addColorStop(0, `rgba(255,224,186,${0.15 * light.contrast})`);
    term.addColorStop(0.45, 'rgba(255,224,186,0)');
    term.addColorStop(0.72, `rgba(74,40,22,${0.1 + light.faceShade * 0.22})`);
    term.addColorStop(1, `rgba(74,40,22,${0.2 + light.faceShade * 0.3})`);
    ctx.fillStyle = term;
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    const jawG = ctx.createLinearGradient(0, f.center.y + f.ry * 0.35,
      0, f.center.y + f.ry * 1.05);
    jawG.addColorStop(0, 'rgba(60,30,14,0)');
    jawG.addColorStop(1, `rgba(60,30,14,${0.16 + light.faceShade * 0.18})`);
    ctx.fillStyle = jawG;
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    // Pipi senyum: radial gradient memudar penuh (bukan bercak).
    if (expr.cheek > 0.05) {
      for (const sgn of [-1, 1] as const) {
        const c = P(sgn * 0.5, -0.3);
        const rr = f.rx * 0.42;
        const blush = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, rr);
        blush.addColorStop(0, `rgba(196,106,68,${0.2 * expr.cheek})`);
        blush.addColorStop(1, 'rgba(196,106,68,0)');
        ctx.fillStyle = blush;
        ctx.fillRect(c.x - rr, c.y - rr, rr * 2, rr * 2);
      }
    }
    ctx.restore();

    // Fitur TIDAK di-clip kontur kepala: hidung/bibir profil menonjol.
    // LUKA — sesudah kulit, sebelum alis/rambut/iket (OCCLUSION_ORDER).
    if (kind === 'sangkuriang') {
      const scar = scarOnScreen(f);
      if (scar.visible > 0.01) {
        const top = remap(scar.top);
        const bot = remap(scar.bottom);
        ctx.globalAlpha = scar.visible;
        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(bot.x, bot.y);
        ctx.strokeStyle = 'rgba(96,44,26,0.6)';
        ctx.lineWidth = scar.widthH * 2.1;
        ctx.stroke();
        ctx.strokeStyle = '#EBC09A'; // pucat terbaca di dahi CU
        ctx.lineWidth = scar.widthH;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // Hidung: batang + ujung menonjol ke arah hadap + sayap lubang.
    const bridgeTop = P(0, 0.3);
    const noseBase = P(0, -0.2);
    const tip = off(noseBase, h.lat, fs * absSin * f.rx * 0.36);
    const wing = P(-fs * 0.2, -0.3);
    ctx.beginPath();
    ctx.moveTo(bridgeTop.x, bridgeTop.y);
    ctx.quadraticCurveTo(
      off(noseBase, h.lat, fs * absSin * f.rx * 0.2).x,
      off(noseBase, h.lat, fs * absSin * f.rx * 0.2).y, tip.x, tip.y);
    ctx.quadraticCurveTo(
      off(tip, h.up, -f.ry * 0.1).x, off(tip, h.up, -f.ry * 0.1).y,
      wing.x, wing.y);
    ctx.strokeStyle = 'rgba(96,52,28,0.75)';
    ctx.lineWidth = f.ry * 0.055;
    ctx.stroke();
    // Sisi terang batang hidung mengikuti key.
    const hlOff = (light.fromX >= 0 ? 1 : -1) * f.rx * 0.06;
    ctx.beginPath();
    ctx.moveTo(off(bridgeTop, h.lat, hlOff).x, off(bridgeTop, h.lat, hlOff).y);
    ctx.lineTo(off(tip, h.lat, hlOff * 0.6).x, off(tip, h.lat, hlOff * 0.6).y);
    ctx.strokeStyle = pal.skinLight;
    ctx.lineWidth = f.ry * 0.04;
    ctx.globalAlpha = 0.75 * light.contrast;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ellipsePath(off(tip, h.up, -f.ry * 0.1), f.rx * 0.09, f.ry * 0.04);
    ctx.fillStyle = 'rgba(70,36,18,0.65)';
    ctx.fill();

    // Mata + alis DUA sisi sampai profil sejati; mata jauh lebih
    // kecil (0,8×) dan memudar hanya |sinAz|>0,83.
    const open = Math.max(0.04, expr.eyeOpen * (1 - blink * 0.96));
    const farAlpha = clamp((0.99 - absSin) / 0.16, 0, 1);
    for (const sgn of [1, -1] as const) {
      const far = absSin > 0.15 && sgn * fs > 0;
      const alpha = far ? farAlpha : 1;
      if (alpha <= 0.02) continue;
      const eyeC = P(sgn * FACE_LANDMARKS.eyeCenterL.a, FACE_LANDMARKS.eyeCenterL.b);
      const w = f.rx * 0.26 * clamp(eyeC.foreshorten, 0.52, 1) * (far ? 0.8 : 1);
      const eh = f.ry * 0.14 * open;
      ctx.globalAlpha = alpha;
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
      const irisR = Math.min(w * 0.46, f.ry * 0.09);
      const iris = {
        x: eyeC.x + eyeline.x * w * 0.34,
        y: eyeC.y + eyeline.y * eh * 0.5,
      };
      ellipsePath(iris, irisR, irisR);
      ctx.fillStyle = '#2A1A10';
      ctx.fill();
      ellipsePath({x: iris.x + irisR * 0.32, y: iris.y - irisR * 0.32},
        irisR * 0.3, irisR * 0.3);
      ctx.fillStyle = '#FFF6E0';
      ctx.fill();
      // Garis mata atas (+ sayap bulu mata Dayang = feminin terbaca).
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.quadraticCurveTo(top.x, top.y, r.x, r.y);
      ctx.strokeStyle = ink;
      ctx.lineWidth = f.ry * (kind === 'dayang' ? 0.06 : 0.05);
      ctx.stroke();
      if (kind === 'dayang') {
        const outer = sgn > 0 ? r : l;
        const wingTip = off(off(outer, h.lat, sgn * w * 0.42), h.up, eh * 0.55);
        ctx.beginPath();
        ctx.moveTo(outer.x, outer.y);
        ctx.lineTo(wingTip.x, wingTip.y);
        ctx.lineWidth = f.ry * 0.045;
        ctx.stroke();
      }
      // Alis melengkung; Dayang lebih tipis + lengkung tinggi.
      const browC = P(sgn * FACE_LANDMARKS.browL.a,
        FACE_LANDMARKS.browL.b + expr.browRaise * 0.1);
      const bw = f.rx * 0.34 * clamp(browC.foreshorten, 0.52, 1) * (far ? 0.82 : 1);
      const inner = off(browC, h.lat, -sgn * bw * 0.85);
      const outer = off(browC, h.lat, sgn * bw * 0.85);
      inner.y += expr.browAngle * f.ry * 0.1;
      outer.y -= expr.browAngle * f.ry * 0.03;
      const midB = off({x: (inner.x + outer.x) / 2, y: (inner.y + outer.y) / 2},
        h.up, f.ry * (kind === 'dayang' ? 0.085 : 0.05));
      ctx.beginPath();
      ctx.moveTo(inner.x, inner.y);
      ctx.quadraticCurveTo(midB.x, midB.y, outer.x, outer.y);
      ctx.strokeStyle = ink;
      ctx.lineWidth = f.ry * (kind === 'dayang' ? 0.05 : 0.075);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Bibir dua lapis terbaca (Dayang lebih penuh); viseme menang.
    const mouthC = P(FACE_LANDMARKS.mouth.a, FACE_LANDMARKS.mouth.b);
    const vis = opts.viseme ? VISEMES[opts.viseme] : null;
    const mw = f.rx * 0.36 * (vis ? vis.w : 0.9)
      * clamp(mouthC.foreshorten, 0.55, 1);
    const mh = f.ry * 0.17 * (vis ? vis.h : expr.mouthOpen);
    const curve = expr.mouthCurve * f.ry * 0.13;
    const lipColor = kind === 'dayang' ? '#9A4A38' : '#7C4030';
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
      ctx.beginPath();
      ctx.moveTo(mL.x, mL.y);
      ctx.quadraticCurveTo(off(mouthC, h.up, mh * 0.75).x,
        off(mouthC, h.up, mh * 0.75).y, mR.x, mR.y);
      ctx.strokeStyle = lipColor;
      ctx.lineWidth = f.ry * 0.045;
      ctx.stroke();
    } else {
      const lipH = f.ry * (kind === 'dayang' ? 0.075 : 0.055);
      // Bibir atas + bawah sebagai dua busur terisi.
      ctx.beginPath();
      ctx.moveTo(off(mL, h.up, curve * 0.55).x, off(mL, h.up, curve * 0.55).y);
      ctx.quadraticCurveTo(off(mouthC, h.up, lipH).x,
        off(mouthC, h.up, lipH).y,
        off(mR, h.up, curve * 0.55).x, off(mR, h.up, curve * 0.55).y);
      ctx.quadraticCurveTo(off(mouthC, h.up, -curve - lipH * 0.4).x,
        off(mouthC, h.up, -curve - lipH * 0.4).y,
        off(mL, h.up, curve * 0.55).x, off(mL, h.up, curve * 0.55).y);
      ctx.fillStyle = lipColor;
      ctx.fill();
      ctx.beginPath();
      const a = off(mL, h.up, curve * 0.55);
      const b = off(mouthC, h.up, -curve);
      const c2 = off(mR, h.up, curve * 0.55);
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(b.x, b.y, c2.x, c2.y);
      ctx.strokeStyle = 'rgba(70,28,18,0.8)';
      ctx.lineWidth = f.ry * 0.035;
      ctx.stroke();
    }

    // Telinga + giwang Dayang: tetes emas terbaca di sisi terlihat.
    if (kind === 'dayang') {
      const sides = absSin > 0.2 ? [-fs] : [1, -1];
      for (const sgn of sides) {
        const earRaw = projectHeadPoint(f, sgn * 0.92, -0.06);
        const ear = {x: f.center.x + (earRaw.x - f.center.x) * 0.92,
          y: earRaw.y};
        ellipsePath(ear, f.rx * 0.14, f.ry * 0.18);
        ctx.fillStyle = pal.skinDark;
        ctx.fill();
        const drop = off(ear, h.up, -f.ry * 0.2);
        ellipsePath(off(ear, h.up, -f.ry * 0.15), f.ry * 0.045, f.ry * 0.045);
        ctx.fillStyle = '#C9A227';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(off(drop, h.up, f.ry * 0.09).x, off(drop, h.up, f.ry * 0.09).y);
        ctx.quadraticCurveTo(off(drop, h.lat, f.ry * 0.07).x,
          off(drop, h.lat, f.ry * 0.07).y, drop.x,
          off(drop, h.up, -f.ry * 0.1).y);
        ctx.quadraticCurveTo(off(drop, h.lat, -f.ry * 0.07).x,
          off(drop, h.lat, -f.ry * 0.07).y,
          off(drop, h.up, f.ry * 0.09).x, off(drop, h.up, f.ry * 0.09).y);
        ctx.fillStyle = '#C9A227';
        ctx.fill();
      }
    }

    // Shading kulit yang sama di atas fitur (bukan stiker terang).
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
      ctx.strokeStyle = 'rgba(70,36,16,0.75)';
      ctx.lineWidth = 0.0036;
      // Alur tengah jari: pemisah jari terbaca, bukan gumpal cokelat.
      for (const joints of [...hj.fingers, hj.thumb]) {
        ctx.beginPath();
        ctx.moveTo(joints[0].x, joints[0].y);
        for (let i = 1; i < joints.length; i++) ctx.lineTo(joints[i].x, joints[i].y);
        ctx.strokeStyle = 'rgba(70,36,16,0.28)';
        ctx.lineWidth = 0.0026;
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(70,36,16,0.75)';
      ctx.lineWidth = 0.0036;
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
        ctx.strokeStyle = '#6E4E2A';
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
      const raw = layer.detailPts ?? [{x: b.x0, y: (b.y0 + b.y1) / 2},
        {x: b.x1, y: (b.y0 + b.y1) / 2}];
      // Interpolasi spine + offset TEGAK LURUS arah objek: serat papan
      // diagonal tetap sejajar papan (bukan garis layar).
      const spine: Vec2[] = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10 * (raw.length - 1);
        const j = Math.min(raw.length - 2, Math.floor(t));
        const u = t - j;
        spine.push({x: raw[j].x + (raw[j + 1].x - raw[j].x) * u,
          y: raw[j].y + (raw[j + 1].y - raw[j].y) * u});
      }
      const sd = {x: spine[10].x - spine[0].x, y: spine[10].y - spine[0].y};
      const sl = Math.hypot(sd.x, sd.y) || 1;
      const perp = {x: -sd.y / sl, y: sd.x / sl};
      const halfW = Math.min(0.055, Math.max(0.012,
        Math.min(b.x1 - b.x0, b.y1 - b.y0) * 0.34));
      for (const k of [-0.85, -0.45, 0, 0.45, 0.85]) {
        line(spine.map((p, i) => ({
          x: p.x + perp.x * k * halfW + Math.sin(i * 1.7 + k * 5) * 0.003,
          y: p.y + perp.y * k * halfW + Math.cos(i * 1.7 + k * 5) * 0.003,
        })), Math.abs(k) > 0.8 ? 'rgba(40,24,10,0.55)'
          : k === 0 ? 'rgba(255,230,190,0.28)' : 'rgba(40,24,10,0.38)',
        Math.abs(k) > 0.8 ? 0.005 : 0.0035);
      }
      // Mata kayu sesekali (busur kecil, bukan bercak).
      for (let i = 0; i < 3; i++) {
        const p = spine[2 + i * 3];
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 0.014, 0.007,
          Math.atan2(sd.y, sd.x), 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(40,24,10,0.5)';
        ctx.lineWidth = 0.003;
        ctx.stroke();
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
      // Juntai vertikal memudar ke tanah (bukan balutan horizontal).
      for (let i = 0; i < 16; i++) {
        const x = b.x0 + (i / 15) * (b.x1 - b.x0);
        const sway = Math.sin(i * 2.3) * 0.02;
        line([{x, y: b.y0 + 0.02},
          {x: x + sway, y: (b.y0 + b.y1) / 2},
          {x: x + sway * 1.6, y: b.y1 - 0.01}],
          i % 2 ? 'rgba(200,216,224,0.28)' : 'rgba(24,34,40,0.3)', 0.006);
      }
    } else if (d.startsWith('kulit-')) {
      // Kerut/urat goresan pendek searah tubuh — TANPA bercak elips.
      for (let i = 0; i < 30; i++) {
        const x = b.x0 + rnd() * (b.x1 - b.x0);
        const y = b.y0 + rnd() * (b.y1 - b.y0);
        const len = 0.025 + rnd() * 0.045;
        const bend = (rnd() - 0.5) * 0.02;
        line([{x, y}, {x: x + bend, y: y + len * 0.55},
          {x: x + bend * 0.4, y: y + len}],
          i % 2 ? 'rgba(10,14,10,0.22)' : 'rgba(230,238,230,0.14)', 0.0032);
      }
    } else if (d === 'lipatan-buntelan') {
      // Kain terikat: lipatan mengipas dari simpul ke dasar buntelan
      // + pita ikat melintang — terbaca kain, bukan balon.
      const knot = layer.detailPts?.[1] ?? {x: (b.x0 + b.x1) / 2, y: b.y0};
      const sack = layer.detailPts?.[2] ?? {x: knot.x, y: b.y1};
      for (let i = -3; i <= 3; i++) {
        const bx = sack.x + i * 0.024;
        line([knot, {x: (knot.x + bx) / 2 + i * 0.008,
          y: (knot.y + sack.y) / 2 + 0.03},
          {x: bx, y: sack.y + 0.075 - Math.abs(i) * 0.012}],
          i % 2 ? 'rgba(40,12,8,0.45)' : 'rgba(255,214,180,0.3)', 0.004);
      }
      line([{x: knot.x - 0.045, y: knot.y + 0.035},
        {x: knot.x, y: knot.y + 0.05},
        {x: knot.x + 0.045, y: knot.y + 0.035}],
        'rgba(40,12,8,0.55)', 0.007);
      // Tambalan kain kotak kecil.
      ctx.strokeStyle = 'rgba(255,224,190,0.5)';
      ctx.lineWidth = 0.003;
      ctx.strokeRect(sack.x - 0.045, sack.y + 0.01, 0.034, 0.03);
    } else if (d === 'border-sinjang' || d === 'anyaman-boeh'
      || d === 'kain-compang') {
      const spine = layer.detailPts ?? [];
      // Lipatan jatuh dari titik genggam + border tepi terbaca arah kain.
      for (let k = -2; k <= 2; k++) {
        line(spine.map((p, i) => ({
          x: p.x + k * 0.055 + Math.sin(i * 1.3 + k) * 0.012, y: p.y,
        })), k === -2 || k === 2
          ? (d === 'anyaman-boeh' ? 'rgba(168,120,52,0.6)' : 'rgba(255,214,150,0.65)')
          : 'rgba(30,10,6,0.22)', k === -2 || k === 2 ? 0.007 : 0.005);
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
          const gr = p.rx * 2.2;
          const glow = ctx.createRadialGradient(p.c.x, p.c.y, 0, p.c.x, p.c.y, gr);
          glow.addColorStop(0, 'rgba(220,238,248,0.32)');
          glow.addColorStop(1, 'rgba(230,245,255,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(p.c.x - gr, p.c.y - gr, gr * 2, gr * 2);
          ellipsePath(p.c, p.rx, p.ry);
          ctx.fillStyle = '#B9CBD2';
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
        const rot = p.rot ?? 0;
        const dx = Math.cos(rot) * p.rx * 0.8;
        const dy = Math.sin(rot) * p.rx * 0.8;
        line([{x: p.c.x - dx, y: p.c.y - dy}, {x: p.c.x + dx, y: p.c.y + dy}],
          d === 'daun' ? 'rgba(20,40,16,0.5)' : 'rgba(150,130,170,0.45)', 0.0028);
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
      // AO kontak radial memudar penuh — bukan oval diskret di dada.
      const rr = Math.max(spot.rx, spot.ry);
      ctx.save();
      ctx.translate(spot.c.x, spot.c.y);
      ctx.scale(spot.rx / rr, spot.ry / rr);
      const ao = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
      ao.addColorStop(0, `rgba(12,8,6,${spot.alpha})`);
      ao.addColorStop(1, 'rgba(12,8,6,0)');
      ctx.fillStyle = ao;
      ctx.fillRect(-rr, -rr, rr * 2, rr * 2);
      ctx.restore();
    }
    // Ambient floor + bounce tanah (komponen Klaus terpisah).
    ctx.fillStyle = rgba(light.ambientColor, light.ambient * 0.1);
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    const bounceG = ctx.createLinearGradient(0, B.y1, 0, B.y1 - (B.y1 - B.y0) * 0.45);
    bounceG.addColorStop(0, rgba(light.bounceColor, light.bounce * 0.34));
    bounceG.addColorStop(1, rgba(light.bounceColor, 0));
    ctx.fillStyle = bounceG;
    ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    // Rim HANYA siluet luar sisi berlawanan key (audit stiker krem):
    // stroke tipis digeser sejauh lebarnya melawan key sehingga sisi
    // key jatuh di luar clip dan tidak tampil sama sekali.
    const rimLen = Math.hypot(light.fromX, light.fromY * 0.6) || 1;
    const rimW = 0.0048;
    ctx.translate(-light.fromX / rimLen * rimW * 1.15,
      -light.fromY * 0.6 / rimLen * rimW * 1.15);
    ctx.strokeStyle = light.rimColor;
    ctx.globalAlpha = 0.75 * light.rimStrength
      * (0.4 + 0.6 * (1 - light.facing));
    ctx.lineWidth = rimW;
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
