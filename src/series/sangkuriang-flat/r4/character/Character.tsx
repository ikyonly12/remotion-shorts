/**
 * KARAKTER RONDE 4 (D3): siluet kuat + rim light + pakaian berwarna,
 * wajah fitur sederhana ekspresif yang muncul saat kena cahaya.
 * Semua bagian tubuh opasitas 100% (D2.6) — bayangan/tekstur adalah
 * lapisan di atas isian pekat, bukan transparansi tubuh.
 *
 * Penempatan: komponen adalah <svg> dengan tanah di y=0 satuan H.
 * Pakai characterBox(heightPx) untuk menaruh garis tanah persis.
 */
import React, {useId, useMemo} from 'react';
import {buildBody, type BodyOptions, type HandShape, type Layer} from './body';
import {contourPath} from './sdf';
import type {Kind, Pose, Vec2} from './skeleton';
import {
  EXPRESSIONS, VISEMES, presetPose,
  type Expression, type ExpressionName, type PoseName, type Viseme,
} from './poses';

export type Light = {
  /** Arah menuju sumber cahaya di layar (-1..1); default kanan-atas. */
  fromX?: number;
  fromY?: number;
  rim?: string;
  intensity?: number; // 0..1
};

export type CharacterProps = BodyOptions & {
  kind: Kind;
  pose: Pose | PoseName;
  poseT?: number;
  expression?: ExpressionName | Expression;
  viseme?: Viseme;
  /** Arah pandang -1..1 (x kanan layar, y bawah). */
  eyeline?: {x: number; y: number};
  blink?: number; // 0..1
  viewYaw?: number; // 0 depan, 45 ¾, 90 samping kanan, 180 belakang, negatif = cermin
  heightPx: number;
  light?: Light;
  silhouette?: boolean;
  style?: React.CSSProperties;
};

/** Kotak svg untuk tinggi tokoh tertentu; groundFromTop = garis tanah. */
export const characterBox = (heightPx: number) => ({
  width: heightPx * 1.35,
  height: heightPx * 1.18,
  groundFromTop: heightPx * 1.12,
  centerX: heightPx * 0.675,
});

type Palette = Record<'skin' | 'skinDark' | 'top' | 'bottom' | 'hair' | 'sash' | 'iket', string>;

/** Isi Sunda dari Production Bible §4 — bukan isi referensi. */
const PALETTES: Record<Kind, Palette> = {
  dayang: {
    skin: '#B87A52', skinDark: '#8A5636', top: '#E8DCC2',
    bottom: '#2E4057', hair: '#1E1712', sash: '#7A4E2C', iket: '#7A4E2C',
  },
  sangkuriang: {
    skin: '#9C5F3B', skinDark: '#6F4028', top: '#2B2E33',
    bottom: '#33302B', hair: '#1E1712', sash: '#4A3B2E', iket: '#7A4E2C',
  },
  anak: {
    skin: '#A96B44', skinDark: '#7C4A2C', top: '#5A4632',
    bottom: '#4A3B2E', hair: '#1E1712', sash: '#5A4632', iket: '#7A4E2C',
  },
};

const off = (a: Vec2, d: Vec2, s: number): Vec2 => ({x: a.x + d.x * s, y: a.y + d.y * s});

export const CharacterR4: React.FC<CharacterProps> = (props) => {
  const {
    kind, heightPx, viewYaw = 0, blink = 0, silhouette = false,
    eyeline = {x: 0, y: 0},
  } = props;
  const uid = useId().replace(/[:]/g, '');
  const pose: Pose = typeof props.pose === 'string'
    ? presetPose(props.pose, kind, props.poseT ?? 0)
    : props.pose;
  const expr: Expression = typeof props.expression === 'string' || !props.expression
    ? EXPRESSIONS[(props.expression as ExpressionName) ?? 'netral']
    : props.expression;
  const light = {
    fromX: props.light?.fromX ?? 0.72,
    fromY: props.light?.fromY ?? -0.7,
    rim: props.light?.rim ?? '#FFD9A0',
    intensity: props.light?.intensity ?? 0.85,
  };
  const pal = PALETTES[kind];

  const body = useMemo(
    () => buildBody(kind, pose, viewYaw, props),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, viewYaw, JSON.stringify(pose), props.handL, props.handR, props.sleeveRolled, props.sarung],
  );
  const cell = Math.max(0.004, Math.min(0.009, 5.2 / heightPx));
  const paths = useMemo(
    () => body.layers.map((l) => ({layer: l, d: contourPath(l.prims, cell)})),
    [body, cell],
  );

  const box = characterBox(heightPx);
  const fillOf = (l: Layer): string => (silhouette ? '#0A0A0A' : pal[l.fill]);

  /* ---------------- wajah ---------------- */
  const renderFace = (): React.ReactNode => {
    if (silhouette) return null;
    const h = body.head;
    if (h.cosAz < -0.12) return null; // membelakangi kamera
    const {center: C, up: U, lat: L, rx, ry} = h;
    const faceShift = h.sinAz * rx * 0.52;
    const pitchShift = Math.sin(((pose.headPitch ?? 0) * Math.PI) / 180) * ry * 0.34;
    const at = (latOff: number, upOff: number): Vec2 =>
      off(off(C, L, latOff + faceShift), U, upOff - pitchShift);
    const compress = Math.max(0.18, Math.abs(h.cosAz));
    const eyeY = ry * 0.04;
    const eyeDX = rx * 0.42 * compress;
    const eyeW = rx * 0.3 * (0.55 + 0.45 * compress);
    const open = Math.max(0.04, expr.eyeOpen * (1 - blink * 0.96));
    const eyeH = ry * 0.13 * open;
    const browY = eyeY + ry * (0.26 + expr.browRaise * 0.13);
    const ink = '#241610';

    const eye = (sideSign: number, key: string) => {
      const c = at(sideSign * eyeDX, eyeY);
      const far = sideSign * h.sinAz > 0.55; // mata jauh saat hampir profil
      if (far && h.cosAz < 0.3) return null;
      const w = eyeW * (far ? 0.62 : 1);
      const irisR = Math.min(w * 0.42, ry * 0.085);
      const iris = off(c, {x: eyeline.x * w * 0.34, y: eyeline.y * eyeH * 0.5}, 1);
      const l = off(c, L, -w);
      const r = off(c, L, w);
      const top = off(c, U, eyeH);
      const bot = off(c, U, -eyeH * 0.72);
      return (
        <g key={key}>
          <path d={`M${l.x},${l.y} Q${top.x},${top.y} ${r.x},${r.y} Q${bot.x},${bot.y} ${l.x},${l.y}Z`}
            fill="#F6EFE2" />
          <circle cx={iris.x} cy={iris.y} r={irisR} fill="#2A1A10" />
          <circle cx={iris.x + irisR * 0.32} cy={iris.y - irisR * 0.32} r={irisR * 0.3} fill="#FFF6E0" />
          <path d={`M${l.x},${l.y} Q${top.x},${top.y} ${r.x},${r.y}`}
            fill="none" stroke={ink} strokeWidth={ry * 0.045} strokeLinecap="round" />
        </g>
      );
    };

    const brow = (sideSign: number, key: string) => {
      const inner = at(sideSign * eyeDX * 0.32,
        browY - expr.browAngle * ry * 0.13 + (sideSign * h.sinAz > 0.55 ? ry * 0.02 : 0));
      const outer = at(sideSign * (eyeDX + eyeW * 1.05),
        browY + expr.browAngle * ry * 0.05 + ry * 0.045);
      const midB = {x: (inner.x + outer.x) / 2 + U.x * ry * 0.05, y: (inner.y + outer.y) / 2 + U.y * ry * 0.05};
      return (
        <path key={key}
          d={`M${inner.x},${inner.y} Q${midB.x},${midB.y} ${outer.x},${outer.y}`}
          fill="none" stroke={ink} strokeWidth={ry * (kind === 'dayang' ? 0.055 : 0.075)}
          strokeLinecap="round" />
      );
    };

    // Hidung: bayangan lembut depan, tonjolan profil saat menyamping.
    const noseBase = at(0, -ry * 0.22);
    const noseTip = off(noseBase, {x: h.sinAz * rx * 0.34, y: 0}, 1);
    const nose = Math.abs(h.sinAz) > 0.45 ? (
      <path d={`M${at(0, ry * 0.02).x},${at(0, ry * 0.02).y} L${noseTip.x},${noseTip.y} L${noseBase.x},${noseBase.y}`}
        fill="none" stroke={pal.skinDark} strokeWidth={ry * 0.04} strokeLinecap="round" />
    ) : (
      <path d={`M${off(noseBase, L, -rx * 0.1).x},${off(noseBase, L, -rx * 0.1).y} Q${off(noseBase, U, -ry * 0.07).x},${off(noseBase, U, -ry * 0.07).y} ${off(noseBase, L, rx * 0.1).x},${off(noseBase, L, rx * 0.1).y}`}
        fill="none" stroke={pal.skinDark} strokeWidth={ry * 0.035} strokeLinecap="round" />
    );

    // Mulut: viseme lip-sync menang atas kurva ekspresi.
    const mouthC = at(0, -ry * 0.47);
    const vis = props.viseme ? VISEMES[props.viseme] : null;
    const mw = rx * 0.34 * (vis ? vis.w : 0.85) * (0.6 + 0.4 * compress);
    const mh = ry * 0.16 * (vis ? vis.h : expr.mouthOpen);
    const curve = expr.mouthCurve * ry * 0.13;
    const mL = off(mouthC, L, -mw);
    const mR = off(mouthC, L, mw);
    const mouth = mh > ry * 0.035 ? (
      <g>
        <ellipse cx={mouthC.x} cy={mouthC.y + mh * 0.24} rx={mw * (vis?.round ? 0.82 : 1)}
          ry={mh} fill="#5E2A20"
          transform={`rotate(${h.tiltDeg} ${mouthC.x} ${mouthC.y})`} />
        {(props.viseme === 'E' || props.viseme === 'I') && (
          <ellipse cx={mouthC.x} cy={mouthC.y - mh * 0.32} rx={mw * 0.8} ry={mh * 0.34} fill="#F2E8D0" />
        )}
        <path d={`M${mL.x},${mL.y} Q${off(mouthC, U, ry * 0.045).x},${off(mouthC, U, ry * 0.045).y} ${mR.x},${mR.y}`}
          fill="none" stroke="#7C3B2A" strokeWidth={ry * 0.04} strokeLinecap="round" />
      </g>
    ) : (
      <path d={`M${off(mL, U, curve * 0.55).x},${off(mL, U, curve * 0.55).y} Q${off(mouthC, U, -curve).x},${off(mouthC, U, -curve).y} ${off(mR, U, curve * 0.55).x},${off(mR, U, curve * 0.55).y}`}
        fill="none" stroke="#7C3B2A" strokeWidth={ry * 0.05} strokeLinecap="round" />
    );

    const cheek = expr.cheek > 0.05 && h.cosAz > 0.2 ? (
      <>
        {[-1, 1].map((s) => {
          const c = at(s * rx * 0.52 * compress, -ry * 0.3);
          return <ellipse key={s} cx={c.x} cy={c.y} rx={rx * 0.3} ry={ry * 0.15}
            fill="#C46A44" opacity={0.32 * expr.cheek}
            transform={`rotate(${h.tiltDeg} ${c.x} ${c.y})`} />;
        })}
      </>
    ) : null;

    // Luka dahi Sangkuriang (alat cerita pengenalan) + giwang Dayang.
    const scar = kind === 'sangkuriang' && h.cosAz > 0.15 ? (() => {
      const a = at(-rx * 0.3 * compress, ry * 0.42);
      const b = off(a, U, -ry * 0.2);
      return <path d={`M${a.x},${a.y} L${b.x},${b.y}`} stroke="#E8C39A"
        strokeWidth={ry * 0.045} strokeLinecap="round" />;
    })() : null;
    const giwang = kind === 'dayang' && h.cosAz > -0.1 ? (() => {
      const ear = off(off(C, U, -ry * 0.08), {x: -h.sinAz * rx * 0.8, y: 0}, 1);
      const earLat = off(ear, L, (h.sinAz >= 0 ? -1 : 1) * rx * 0.82 * compress);
      return (
        <g>
          <ellipse cx={earLat.x} cy={earLat.y} rx={rx * 0.13} ry={ry * 0.17} fill={pal.skinDark} />
          <circle cx={earLat.x} cy={earLat.y + ry * 0.15} r={ry * 0.055} fill="#C9A227" />
        </g>
      );
    })() : null;

    // Tusuk konde Dayang menembus sanggul.
    const konde = kind === 'dayang' && Math.abs(h.sinAz) > 0.35 ? (() => {
      const bun = off(off(C, U, ry * 0.3), {x: -h.sinAz * rx * 1.25, y: 0}, 1);
      const a = off(bun, {x: -0.75, y: -0.4}, ry * 0.42);
      const b = off(bun, {x: 0.75, y: 0.4}, ry * 0.42);
      return (
        <g>
          <path d={`M${a.x},${a.y} L${b.x},${b.y}`} stroke="#C9A227" strokeWidth={ry * 0.05} strokeLinecap="round" />
          <circle cx={b.x} cy={b.y} r={ry * 0.07} fill="#C9A227" />
        </g>
      );
    })() : null;

    return (
      <g>
        {cheek}
        {eye(-1, 'eyeR')}
        {eye(1, 'eyeL')}
        {brow(-1, 'browR')}
        {brow(1, 'browL')}
        {nose}
        {mouth}
        {scar}
        {giwang}
        {konde}
      </g>
    );
  };

  /* ---------------- detail pakaian ---------------- */
  const renderDetail = (layer: Layer, d: string): React.ReactNode => {
    if (silhouette) return null;
    const a = body.anchors;
    const clipId = `clip-${uid}-${layer.id}`;
    const clipped = (children: React.ReactNode) => (
      <g key={`det-${layer.id}`}>
        <clipPath id={clipId}><path d={d} /></clipPath>
        <g clipPath={`url(#${clipId})`}>{children}</g>
      </g>
    );
    if (layer.id === 'sinjang') {
      // Rereng diagonal indigo–sogan–gading + lipatan dari titik ikatan.
      const stripes = [];
      for (let i = -14; i < 15; i++) {
        const x = a.waist.x + i * 0.021;
        stripes.push(
          <path key={i} d={`M${x},${a.waist.y - 0.05} L${x - 0.16},${a.waist.y + 0.62}`}
            stroke={i % 3 === 0 ? '#8A5A33' : i % 3 === 1 ? '#C8B98A' : '#22344A'}
            strokeWidth={i % 3 === 1 ? 0.0035 : 0.009} fill="none" />,
        );
      }
      const folds = [-0.09, -0.045, 0.01, 0.06, 0.105].map((dx, i) => (
        <path key={`f${i}`}
          d={`M${a.waist.x + dx * 0.4},${a.waist.y + 0.02} Q${a.waist.x + dx},${a.waist.y + 0.3} ${a.waist.x + dx * 1.35},${a.waist.y + 0.58}`}
          stroke="rgba(10,16,26,0.35)" strokeWidth={0.012} fill="none" />
      ));
      return clipped(<>{stripes}{folds}</>);
    }
    if (layer.id === 'torso' && kind === 'dayang') {
      // Kerah U + kulit dada + kalung tipis.
      const nb = body.head.neckBase;
      const u = 0.042;
      return (
        <g key="det-torso">
          <path d={`M${nb.x - u},${nb.y - 0.012} Q${nb.x},${nb.y + 0.026} ${nb.x + u},${nb.y - 0.012} L${nb.x + u * 0.7},${nb.y - 0.05} Q${nb.x},${nb.y - 0.01} ${nb.x - u * 0.7},${nb.y - 0.05}Z`}
            fill={pal.skin} />
          <path d={`M${nb.x - u},${nb.y - 0.012} Q${nb.x},${nb.y + 0.026} ${nb.x + u},${nb.y - 0.012}`}
            fill="none" stroke="#C9B98F" strokeWidth={0.006} />
          <path d={`M${nb.x - u * 0.72},${nb.y - 0.004} Q${nb.x},${nb.y + 0.024} ${nb.x + u * 0.72},${nb.y - 0.004}`}
            fill="none" stroke="#C9A227" strokeWidth={0.0035} />
        </g>
      );
    }
    if (layer.id === 'torso' && kind !== 'dayang') {
      // Pangsi/kampret: belahan depan + kancing + kerah V kecil.
      const top = off(a.chest, {x: 0, y: -1}, 0.055);
      const bot = off(a.waist, {x: 0, y: 1}, 0.07);
      const buttons = [0.18, 0.42, 0.66, 0.88].map((t, i) => {
        const c = off(top, {x: bot.x - top.x, y: bot.y - top.y}, t);
        return <circle key={i} cx={c.x} cy={c.y} r={0.0075} fill="#C8A165" />;
      });
      return clipped(
        <>
          <path d={`M${top.x - 0.028},${top.y - 0.02} L${top.x},${top.y + 0.014} L${top.x + 0.028},${top.y - 0.02} L${top.x + 0.011},${top.y - 0.032} L${top.x},${top.y - 0.002} L${top.x - 0.011},${top.y - 0.032}Z`}
            fill={pal.skin} />
          <path d={`M${top.x},${top.y + 0.02} L${bot.x},${bot.y}`}
            stroke="rgba(0,0,0,0.45)" strokeWidth={0.005} fill="none" />
          {buttons}
        </>,
      );
    }
    if (layer.id === 'iket') {
      const stripes = [];
      for (let i = -6; i < 7; i++) {
        const x = body.head.center.x + i * 0.016;
        stripes.push(<path key={i}
          d={`M${x},${body.head.center.y - 0.14} L${x - 0.05},${body.head.center.y + 0.02}`}
          stroke="#A67F4A" strokeWidth={0.0035} fill="none" />);
      }
      return clipped(<>{stripes}</>);
    }
    if (layer.id === 'sarung') {
      const checks = [];
      for (let i = -8; i < 9; i++) {
        checks.push(<path key={`a${i}`}
          d={`M${a.chest.x + i * 0.02},${a.chest.y - 0.25} L${a.chest.x + i * 0.02},${a.chest.y + 0.25}`}
          stroke="rgba(200,161,101,0.5)" strokeWidth={0.005} fill="none" />);
        checks.push(<path key={`b${i}`}
          d={`M${a.chest.x - 0.25},${a.chest.y + i * 0.02} L${a.chest.x + 0.25},${a.chest.y + i * 0.02}`}
          stroke="rgba(46,64,87,0.55)" strokeWidth={0.005} fill="none" />);
      }
      return clipped(<>{checks}</>);
    }
    return null;
  };

  /* ---------------- ikat pinggang sinjang ---------------- */
  const sash = kind === 'dayang' && !silhouette ? (() => {
    const w = body.anchors.waist;
    const half = 0.074;
    return (
      <g>
        <path d={`M${w.x - half},${w.y - 0.012} Q${w.x},${w.y + 0.014} ${w.x + half},${w.y - 0.012} L${w.x + half},${w.y + 0.02} Q${w.x},${w.y + 0.045} ${w.x - half},${w.y + 0.02}Z`}
          fill="#22344A" />
        <path d={`M${w.x - 0.018},${w.y + 0.02} L${w.x - 0.032},${w.y + 0.17} L${w.x - 0.002},${w.y + 0.185} L${w.x + 0.012},${w.y + 0.025}Z`}
          fill="#2E4057" />
      </g>
    );
  })() : null;

  const shadeX1 = light.fromX >= 0 ? 1 : 0;
  return (
    <svg
      width={box.width}
      height={box.height}
      viewBox="-0.675 -1.12 1.35 1.18"
      style={{display: 'block', overflow: 'visible', ...props.style}}
    >
      <defs>
        <linearGradient id={`shade-${uid}`} x1={shadeX1} y1={0} x2={1 - shadeX1} y2={0.25}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.13 * light.intensity} />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="78%" stopColor="#140B06" stopOpacity={0.16 * light.intensity} />
          <stop offset="100%" stopColor="#140B06" stopOpacity={0.26 * light.intensity} />
        </linearGradient>
        <pattern id={`weave-${uid}`} width="0.01" height="0.01" patternUnits="userSpaceOnUse">
          <path d="M0,0.005 H0.01 M0.005,0 V0.01" stroke="rgba(0,0,0,0.07)" strokeWidth="0.0018" />
        </pattern>
      </defs>
      {paths.map(({layer, d}) => {
        const clipId = `lc-${uid}-${layer.id}`;
        const isCloth = layer.fill === 'top' || layer.fill === 'bottom' || layer.fill === 'sash';
        return (
          <React.Fragment key={layer.id}>
            <clipPath id={clipId}><path d={d} /></clipPath>
            <path d={d} fill={fillOf(layer)} />
            {!silhouette && (
              <g clipPath={`url(#${clipId})`}>
                {isCloth && <path d={d} fill={`url(#weave-${uid})`} />}
                <path d={d} fill={`url(#shade-${uid})`} />
                {/* Rim light tegas di tepi sisi cahaya (D3). */}
                <path d={d} fill="none" stroke={light.rim}
                  strokeWidth={0.008}
                  opacity={0.55 * light.intensity}
                  transform={`translate(${-light.fromX * 0.0045},${-light.fromY * 0.0045})`} />
              </g>
            )}
            {renderDetail(layer, d)}
            {layer.id === 'torso' && sash}
            {layer.id === 'hairCap' && renderFace()}
          </React.Fragment>
        );
      })}
    </svg>
  );
};

export type {HandShape};
