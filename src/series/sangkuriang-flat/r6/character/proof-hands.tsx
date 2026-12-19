/**
 * LEMBAR BUKTI KARAKTER RONDE 6 untuk still cloud koordinator
 * (proof-*.tsx koordinator mengimpor komponen ini):
 * - HandPoseSheet: 8 pose tangan + pembanding panjang wajah;
 * - ScarTurnSheet: putaran kepala -60..60° menunjukkan luka ruang
 *   lokal + landmark mata + urutan oklusi iket.
 * SVG deterministik dari primitif yang sama dengan painter kartu.
 */
import React from 'react';
import {buildHand, HAND_POSES, type HandPoseName} from './hand';
import {contourPath} from './sdf';
import {buildBody, buildFigure, type Figure} from './body';
import type {Kind} from './skeleton';
import type {HeldPropSpec} from './props';
import {presetPose, EXPRESSIONS} from './poses';
import {projectHeadPoint, scarOnScreen, FACE_LANDMARKS} from './scar';

const POSE_LABELS: [HandPoseName, string][] = [
  ['santai', 'Santai'], ['menggenggam', 'Menggenggam'],
  ['menunjuk', 'Menunjuk'], ['membuka', 'Membuka'],
  ['mencubit-kain', 'Mencubit kain'], ['memegang-busur', 'Memegang busur'],
  ['menyentuh-wajah', 'Menyentuh wajah'], ['mendorong', 'Mendorong'],
];

export const HandPoseSheet: React.FC<{width?: number}> = ({width = 1080}) => {
  const handLen = 0.108; // H dewasa
  const faceLen = 0.11;  // dagu → garis rambut ≈ 0,11H
  const cellW = 1;
  const cellH = 1.25;
  return (
    <svg width={width} height={width * (cellH * 2 + 0.5) / (cellW * 4)}
      viewBox={`0 0 ${cellW * 4} ${cellH * 2 + 0.5}`}
      style={{background: '#EFE6D4', display: 'block'}}>
      {POSE_LABELS.map(([name, label], i) => {
        const cx = (i % 4) * cellW + 0.5;
        const cy = Math.floor(i / 4) * cellH + 0.95;
        const scale = 5.2;
        const hand = buildHand({x: 0, y: 0}, {x: 0, y: -1}, HAND_POSES[name], handLen, 'R');
        const d = contourPath(hand.prims, 0.0022);
        return (
          <g key={name} transform={`translate(${cx} ${cy}) scale(${scale})`}>
            <path d={d} fill="#9C5F3B" stroke="#6F4028" strokeWidth={0.0016} />
            {hand.fingerJoints.map((joints, fi) => (
              <polyline key={fi} fill="none" stroke="#F2D8B0" strokeWidth={0.0012}
                points={joints.map((p) => `${p.x},${p.y}`).join(' ')} />
            ))}
            <polyline fill="none" stroke="#F2D8B0" strokeWidth={0.0012}
              points={hand.thumbJoints.map((p) => `${p.x},${p.y}`).join(' ')} />
            <text x={0} y={0.055} textAnchor="middle" fontSize={0.021}
              fill="#33241A" fontFamily="sans-serif">{label}</text>
          </g>
        );
      })}
      {/* Pembanding ukuran: panjang tangan vs panjang wajah */}
      <g transform={`translate(0.5 ${cellH * 2 + 0.28})`} fontFamily="sans-serif">
        <rect x={-0.28} y={-0.035} width={handLen * 5.2} height={0.045} fill="#9C5F3B" />
        <text x={-0.28} y={-0.055} fontSize={0.04} fill="#33241A">
          panjang tangan 0,108H
        </text>
        <rect x={0.55} y={-0.035} width={faceLen * 5.2} height={0.045} fill="#B87A52" />
        <text x={0.55} y={-0.055} fontSize={0.04} fill="#33241A">
          panjang wajah ≈0,110H
        </text>
      </g>
    </svg>
  );
};

export const ScarTurnSheet: React.FC<{width?: number}> = ({width = 1080}) => {
  const yaws = [-60, -40, -20, 0, 20, 40, 60];
  const pose = presetPose('berdiri', 'sangkuriang');
  void EXPRESSIONS;
  return (
    <svg width={width} height={width * 0.34} viewBox="0 0 7 2.38"
      style={{background: '#EFE6D4', display: 'block'}}>
      {yaws.map((yaw, i) => {
        const body = buildBody('sangkuriang', pose, yaw, {iketShift: 0.15});
        const headLayers = body.layers.filter(
          (l) => ['head', 'hairCap', 'iket'].includes(l.id));
        const f = body.head!.frame;
        const scar = scarOnScreen(f);
        const eyeL = projectHeadPoint(f, FACE_LANDMARKS.eyeCenterL.a, FACE_LANDMARKS.eyeCenterL.b);
        const eyeR = projectHeadPoint(f, FACE_LANDMARKS.eyeCenterR.a, FACE_LANDMARKS.eyeCenterR.b);
        const cx = i + 0.5;
        const cy = 1.55;
        const scale = 5.4;
        const fills: Record<string, string> = {
          head: '#9C5F3B', hairCap: '#1E1712', iket: '#7A4E2C',
        };
        return (
          <g key={yaw} transform={`translate(${cx} ${cy}) scale(${scale})`}>
            {headLayers.map((l) => (
              <React.Fragment key={l.id}>
                <path d={contourPath(l.prims, 0.0028)} fill={fills[l.id]} />
                {l.id === 'head' && (
                  <g>
                    <line x1={scar.top.x} y1={scar.top.y} x2={scar.bottom.x} y2={scar.bottom.y}
                      stroke="#E4B088" strokeWidth={scar.widthH}
                      strokeLinecap="round" opacity={scar.visible} />
                    <circle cx={eyeL.x} cy={eyeL.y} r={0.006} fill="#241610" />
                    <circle cx={eyeR.x} cy={eyeR.y} r={0.006} fill="#241610" />
                  </g>
                )}
              </React.Fragment>
            ))}
            <text x={0} y={0.09} textAnchor="middle" fontSize={0.024}
              fill="#33241A" fontFamily="sans-serif">{`${yaw}°`}</text>
          </g>
        );
      })}
      <text x={3.5} y={0.16} textAnchor="middle" fontSize={0.09}
        fill="#33241A" fontFamily="sans-serif">
        Luka ruang lokal kepala — kulit → luka → alis → rambut → iket
      </text>
    </svg>
  );
};


/* Warna aproksimasi lapisan untuk lembar bukti SVG. */
const LAYER_FILL: Record<string, string> = {
  skin: '#9C5F3B', top: '#2B2E33', bottom: '#33302B', hair: '#1E1712',
  sash: '#4A3B2E', iket: '#7A4E2C', mist: '#A8BCC6', scale: '#4E6E62',
  feather: '#8A4E2C', featherDark: '#3E2E3E', hackle: '#C8862E',
  comb: '#C22E22', beak: '#D8A84E', eye: '#F2E8C8', fur: '#8A6A48',
  furDark: '#5E4630', tail: '#4E6E62', wood: '#9A6E42', woodDark: '#6E4A2C',
  clothRed: '#A62B1F', clothWhite: '#F4EAD2', stone: '#6E7276',
  bamboo: '#C2A55E', flame: '#E86A1E', flameCore: '#FFD76A',
  petal: '#E8E0F0', leaf: '#4E7A3A', thread: '#E8DCC2', metal: '#5A5E62',
};
const SKIN_FILL: Partial<Record<Kind, string>> = {
  dayang: '#B87A52', 'jin-guriang': '#8FA0AC', 'jin-buta': '#4E6B3A',
  'jin-ipri': '#93A8A4',
};

const FigureSvg: React.FC<{fig: Figure; label: string; x: number; y: number;
  scale?: number}> = ({fig, label, x, y, scale = 0.92}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {fig.layers.map((l) => (
      <path key={l.id} d={contourPath(l.prims, 0.006)}
        fill={l.fill === 'skin'
          ? (SKIN_FILL[fig.kind] ?? LAYER_FILL.skin)
          : (LAYER_FILL[l.fill] ?? '#888')} />
    ))}
    <text x={0} y={0.14} textAnchor="middle" fontSize={0.055}
      fill="#33241A" fontFamily="sans-serif">{label}</text>
  </g>
);

/** Lembar makhluk ronde 6: jin 3 arketipe + ayam kokok + Tumang + burung. */
export const CreatureSheet: React.FC<{width?: number}> = ({width = 1080}) => {
  const cells: {kind: Kind; label: string; yaw: number;
    pose: ReturnType<typeof presetPose>; opts?: object}[] = [
    {kind: 'jin-guriang', label: 'Guriang pekerja', yaw: 35,
      pose: presetPose('mengangkat', 'jin-guriang', 0.5),
      opts: {heldProps: [{kind: 'batu', hand: 'both'}]}},
    {kind: 'jin-buta', label: 'Buta Hejo', yaw: 20,
      pose: presetPose('memalu', 'jin-buta', 0.2),
      opts: {heldProps: [{kind: 'palu', hand: 'R', phase: 0.3}]}},
    {kind: 'jin-ipri', label: 'Ipri ekor ular', yaw: 55,
      pose: presetPose('berdiri', 'jin-ipri'),
      opts: {action: {name: 'melata', phase: 0.3}}},
    {kind: 'ayam', label: 'Ayam berkokok', yaw: 90,
      pose: presetPose('berdiri', 'sangkuriang'),
      opts: {action: {name: 'berkokok', phase: 0.62}}},
    {kind: 'tumang', label: 'Tumang duduk', yaw: 65,
      pose: presetPose('berdiri', 'sangkuriang'),
      opts: {action: {name: 'duduk'}}},
    {kind: 'burung', label: 'Burung pagi', yaw: 70,
      pose: presetPose('berdiri', 'sangkuriang'),
      opts: {action: {name: 'terbang', phase: 0.15}}},
  ];
  return (
    <svg width={width} height={width * 0.72} viewBox="0 0 4.5 3.24"
      style={{background: '#EFE6D4', display: 'block'}}>
      {cells.map((c, i) => (
        <FigureSvg key={c.kind} label={c.label}
          x={0.75 + (i % 3) * 1.5} y={1.25 + Math.floor(i / 3) * 1.62}
          fig={buildFigure(c.kind, c.pose, c.yaw, c.opts ?? {})} />
      ))}
    </svg>
  );
};

/** Lembar properti pegang: sandwich jari + socket weld terbaca. */
export const HeldPropSheet: React.FC<{width?: number}> = ({width = 1080}) => {
  const cells: {label: string; kind: Kind; yaw: number;
    pose: ReturnType<typeof presetPose>; props: HeldPropSpec[]}[] = [
    {label: 'Busur 3 kontak', kind: 'sangkuriang', yaw: 55,
      pose: presetPose('busur', 'sangkuriang'),
      props: [{kind: 'busur', hand: 'both', phase: 0.85}]},
    {label: 'Boeh rarang', kind: 'dayang', yaw: 15,
      pose: presetPose('kibas', 'dayang', 0.25),
      props: [{kind: 'boeh-rarang', hand: 'both', phase: 0.3}]},
    {label: 'Kain merah', kind: 'dayang', yaw: 30,
      pose: presetPose('kibas', 'dayang', 0.6),
      props: [{kind: 'kain-merah', hand: 'both', phase: 0.6}]},
    {label: 'Bunga lamaran', kind: 'sangkuriang', yaw: 25,
      pose: presetPose('melamar', 'sangkuriang'),
      props: [{kind: 'bunga', hand: 'R'}]},
    {label: 'Papan dipikul jin', kind: 'jin-guriang', yaw: 40,
      pose: presetPose('memikul', 'jin-guriang', 0.3),
      props: [{kind: 'papan', hand: 'both'}]},
    {label: 'Obor tangan', kind: 'sangkuriang', yaw: 20,
      pose: presetPose('memimpin', 'sangkuriang'),
      props: [{kind: 'obor-tangan', hand: 'R', phase: 0.4}]},
  ];
  return (
    <svg width={width} height={width * 0.72} viewBox="0 0 4.5 3.24"
      style={{background: '#EFE6D4', display: 'block'}}>
      {cells.map((c, i) => (
        <FigureSvg key={c.label} label={c.label}
          x={0.75 + (i % 3) * 1.5} y={1.25 + Math.floor(i / 3) * 1.62}
          fig={buildFigure(c.kind, c.pose, c.yaw, {heldProps: c.props})} />
      ))}
    </svg>
  );
};
