/**
 * LEMBAR BUKTI KARAKTER RONDE 5 untuk still cloud koordinator
 * (proof-*.tsx koordinator mengimpor komponen ini):
 * - HandPoseSheet: 8 pose tangan + pembanding panjang wajah;
 * - ScarTurnSheet: putaran kepala -60..60° menunjukkan luka ruang
 *   lokal + landmark mata + urutan oklusi iket.
 * SVG deterministik dari primitif yang sama dengan painter kartu.
 */
import React from 'react';
import {buildHand, HAND_POSES, type HandPoseName} from './hand';
import {contourPath} from './sdf';
import {buildBody} from './body';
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
        const f = body.head.frame;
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
