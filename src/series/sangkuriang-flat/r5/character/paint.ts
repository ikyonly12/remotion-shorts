/**
 * PAINTER KARTU KARAKTER RONDE 5 — menggambar tokoh 2D ke canvas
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
import {buildBody, type BodyOptions, type Layer} from './body';
import {contourPath} from './sdf';
import type {Kind, Pose, Vec2} from './skeleton';
import {VISEMES, type Expression, type Viseme} from './poses';
import {
  browVisibility, projectHeadPoint, scarOnScreen, FACE_LANDMARKS,
} from './scar';
import type {LightCardParams} from './light';

export const PAINT_ALPHA = 1;
/** Batas kartu satuan H (x kanan, y bawah, tanah y=0). */
export const CARD_BOUNDS = {x0: -0.675, y0: -1.12, x1: 0.675, y1: 0.06} as const;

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
};

const off = (a: Vec2, d: Vec2, s: number): Vec2 => ({x: a.x + d.x * s, y: a.y + d.y * s});

export const paintCharacter = (
  ctx: CanvasRenderingContext2D, widthPx: number, heightPx: number,
  opts: PaintOptions,
): void => {
  const {kind, pose, viewYaw, light, silhouette = false} = opts;
  const expr = opts.expression;
  const blink = opts.blink ?? 0;
  const eyeline = opts.eyeline ?? {x: 0, y: 0};
  const pal = PALETTES[kind];
  const body = buildBody(kind, pose, viewYaw, opts);
  const heightEquiv = heightPx / (CARD_BOUNDS.y1 - CARD_BOUNDS.y0);
  const cell = Math.max(0.0035, Math.min(0.008, 4.6 / heightEquiv));

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, widthPx, heightPx);
  const sx = widthPx / (CARD_BOUNDS.x1 - CARD_BOUNDS.x0);
  const sy = heightPx / (CARD_BOUNDS.y1 - CARD_BOUNDS.y0);
  ctx.setTransform(sx, 0, 0, sy, -CARD_BOUNDS.x0 * sx, -CARD_BOUNDS.y0 * sy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Gradient cahaya shot: terang di sisi key → gelap di sisi lawan.
  const shadeGradient = (alphaScale: number): CanvasGradient => {
    const cx = 0;
    const cy = -0.55;
    const r = 0.85;
    const g = ctx.createLinearGradient(
      cx + light.fromX * r, cy + light.fromY * r,
      cx - light.fromX * r, cy - light.fromY * r,
    );
    const c = light.contrast * alphaScale;
    g.addColorStop(0, `rgba(255,244,220,${0.2 * c})`);
    g.addColorStop(0.42, 'rgba(255,244,220,0)');
    g.addColorStop(0.78, `rgba(16,8,4,${(0.2 * c + light.faceShade * 0.5) * alphaScale})`);
    g.addColorStop(1, `rgba(16,8,4,${(0.34 * c + light.faceShade * 0.7) * alphaScale})`);
    return g;
  };

  const ellipsePath = (c: Vec2, rx: number, ry: number, rot = 0) => {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, Math.max(rx, 0.0001), Math.max(ry, 0.0001), rot, 0, Math.PI * 2);
  };

  /* ---------------- wajah bervolume + luka + fitur ---------------- */
  const paintFace = (headPath: Path2D): void => {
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
    ctx.save();
    ctx.clip(headPath);
    ctx.fillStyle = shadeGradient(0.85);
    ctx.fillRect(CARD_BOUNDS.x0, CARD_BOUNDS.y0,
      CARD_BOUNDS.x1 - CARD_BOUNDS.x0, CARD_BOUNDS.y1 - CARD_BOUNDS.y0);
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
    } else if (layer.id === 'handL' || layer.id === 'handR') {
      // Garis buku jari + lipatan telapak: genggaman/cubit terbaca
      // sebagai jari menekuk, bukan mitten (kritik ronde 4).
      const hj = body.handJoints[layer.id === 'handL' ? 'L' : 'R'];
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
    } else if (layer.id === 'iket') {
      for (let i = -6; i < 7; i++) {
        const x = body.head.center.x + i * 0.016;
        ctx.beginPath();
        ctx.moveTo(x, body.head.center.y - 0.16);
        ctx.lineTo(x - 0.05, body.head.center.y + 0.02);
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
    } else if (layer.id === 'torso' && kind !== 'dayang') {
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
    } else if (layer.id === 'torso' && kind === 'dayang') {
      const nb = body.head.neckBase;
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

  /* ---------------- lapisan tubuh berurutan kedalaman ---------------- */
  for (const layer of body.layers) {
    const path = new Path2D(contourPath(layer.prims, cell));
    ctx.fillStyle = silhouette ? '#0A0A0A' : pal[layer.fill];
    ctx.fill(path);
    if (silhouette) continue;
    ctx.save();
    ctx.clip(path);
    ctx.fillStyle = shadeGradient(1);
    ctx.fillRect(CARD_BOUNDS.x0, CARD_BOUNDS.y0,
      CARD_BOUNDS.x1 - CARD_BOUNDS.x0, CARD_BOUNDS.y1 - CARD_BOUNDS.y0);
    // Rim tegas di kontur sisi key (kuat saat backlight).
    ctx.translate(-light.fromX * 0.0045, -light.fromY * 0.0045);
    ctx.strokeStyle = light.rimColor;
    ctx.globalAlpha = 0.65 * light.rimStrength;
    ctx.lineWidth = 0.009;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
    ctx.restore();
    paintDetail(layer, path);
    // Wajah sesudah kulit kepala, sebelum rambut/iket (lapisan berikut).
    if (layer.id === 'head') paintFace(path);
    if (layer.id === 'torso' && kind === 'dayang') {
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
    opts.silhouette ? 1 : 0,
  ].join('|');
};
