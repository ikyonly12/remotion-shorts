/**
 * Tumang (anjing kampung, anatomi meyakinkan, ekor gerak sekunder) dan
 * makhluk halus pekerja (5 varian siluet samar, mata titik cahaya,
 * rim obor, buyar jadi kabut) — Bible §4.5–4.6.
 */
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import {blinkAmount, breath, clamp, f, lerp, mix, shade, springLag} from './util';
import {limbPath, limbRimPath, limbShadowPath} from './shapes';
import type {JinProps, TumangProps} from './types';

/* ---------------- Tumang ---------------- */

export const Tumang: React.FC<TumangProps> = (props) => {
  const frameNow = useCurrentFrame();
  const frame = props.frame ?? frameNow;
  const fps = props.fps ?? 30;
  const t = frame / fps;
  const seed = props.seed ?? 41;
  const pose = props.pose ?? 'duduk';
  const heightPx = props.height ?? 420;
  const flip = props.flip ?? false;
  const light = props.light ?? {};
  const keyDir = (flip ? -(light.keyDir ?? 1) : light.keyDir ?? 1) as -1 | 0 | 1;
  const rimColor = light.rimColor ?? '#F2C078';
  const shadowColor = light.shadowColor ?? '#3A4A6B';
  const wind = props.wind ?? light.wind ?? {dir: 1 as const, strength: 0.25};
  const sil = props.silhouette ?? false;
  const coat = sil ? '#161210' : '#6E4A2F';
  const coatDark = sil ? coat : mix('#2E2119', shadowColor, 0.25);
  const cream = sil ? coat : '#D9C3A3';
  const rimSide = (keyDir === 0 ? 1 : keyDir) as 1 | -1;
  const shadowSide = (-rimSide) as 1 | -1;

  // lokal: tanah y=0, hadap +x, puncak kepala duduk ±-330
  const scale = heightPx / 340;
  const wag = springLag(t, 1.9, 0.22, seed) * (10 + wind.strength * 8);
  const breathe = breath(frame, fps, seed) * 2.4;
  const blink = blinkAmount(frame, fps, seed);
  const alert = pose === 'waspada';
  const headLift = alert ? -16 : pose === 'duduk' ? 0 : -6;
  const earLift = alert ? -10 : 0;

  const leg = (hip: {x: number; y: number}, knee: {x: number; y: number},
    ankle: {x: number; y: number}, far: boolean, key: string) => {
    const c = far ? shade(coat, -0.2) : coat;
    return (
      <g key={key}>
        <path d={limbPath(hip, knee, 44, 27, 0.3)} fill={c} />
        <path d={limbPath(knee, ankle, 27, 19, 0.22)} fill={c} />
        <path d={limbShadowPath(knee, ankle, 27, 19, shadowSide)} fill={coatDark} opacity={0.5} />
        {/* telapak + jari menapak */}
        <path d={`M ${f(ankle.x - 12)} ${f(ankle.y + 14)} Q ${f(ankle.x + 16)} ${f(ankle.y + 8)}, ${f(ankle.x + 30)} ${f(ankle.y + 13)}
                  Q ${f(ankle.x + 34)} ${f(ankle.y + 20)}, ${f(ankle.x + 24)} ${f(ankle.y + 21)}
                  L ${f(ankle.x - 10)} ${f(ankle.y + 21)} Q ${f(ankle.x - 16)} ${f(ankle.y + 18)}, ${f(ankle.x - 12)} ${f(ankle.y + 14)} Z`}
          fill={far ? shade(cream, -0.18) : cream} />
      </g>
    );
  };

  const head = (cx: number, cy: number) => (
    <g transform={`translate(${f(cx)} ${f(cy + headLift)}) rotate(${alert ? -6 : 3})`}>
      {/* telinga setengah tegak, ujung menekuk */}
      <path d={`M -26 -34 C -34 ${f(-72 + earLift)}, -16 ${f(-88 + earLift)}, -2 ${f(-76 + earLift)}
                C 6 ${f(-62 + earLift)}, 2 -44, -8 -34 Z`} fill={coatDark} />
      <path d={`M -20 -40 C -24 ${f(-64 + earLift)}, -14 ${f(-74 + earLift)}, -6 ${f(-66 + earLift)} C 0 -56, -4 -44, -10 -38 Z`}
        fill={sil ? coat : '#8A5A3E'} opacity={0.9} />
      {/* tengkorak + moncong berstruktur */}
      <path d={`M -38 -6 C -44 -40, -24 -62, 4 -62 C 30 -62, 44 -48, 52 -30
                C 72 -24, 88 -14, 90 -2 C 91 8, 82 14, 66 15
                C 52 16, 44 22, 36 30 C 20 44, -8 46, -24 32
                C -36 20, -36 8, -38 -6 Z`} fill={coat} />
      <path d={`M 34 26 C 48 18, 66 15, 82 12 C 76 26, 58 36, 42 36 C 34 36, 30 31, 34 26 Z`}
        fill={cream} opacity={0.92} />
      <path d={`M -38 -6 C -44 -40, -24 -62, 4 -62 C 18 -62, 30 -56, 38 -46
                C 18 -52, -6 -48, -20 -32 C -32 -18, -34 2, -30 18
                C -38 10, -37 2, -38 -6 Z`} fill={coatDark} opacity={0.85} />
      {/* hidung + mulut */}
      <ellipse cx={86} cy={-4} rx={10} ry={8} fill={sil ? coat : '#1E140E'} />
      <path d="M 84 4 Q 76 12 62 13" fill="none" stroke={coatDark} strokeWidth={3} strokeLinecap="round" />
      {/* mata terbuka + alis krem */}
      <ellipse cx={26} cy={-26} rx={9.5} ry={9.5 * (1 - blink * 0.92)} fill={sil ? coat : '#241408'} />
      <circle cx={29} cy={-30} r={2.8} fill="#FFF3E0" opacity={sil ? 0 : 0.95} />
      <ellipse cx={24} cy={-42} rx={8} ry={4.6} fill={cream} opacity={0.85} transform="rotate(-12 24 -42)" />
      {!sil && (
        <path d="M -30 -44 C -14 -60, 16 -62, 34 -50" fill="none" stroke={rimColor}
          strokeWidth={3.4} strokeLinecap="round" opacity={0.8} />
      )}
    </g>
  );

  const tail = (base: {x: number; y: number}) => (
    <path
      d={`M ${f(base.x)} ${f(base.y)}
          C ${f(base.x - 52)} ${f(base.y - 26 + wag * 0.5)}, ${f(base.x - 76)} ${f(base.y - 78 + wag)},
            ${f(base.x - 58)} ${f(base.y - 118 + wag * 1.4)}
          C ${f(base.x - 40)} ${f(base.y - 82 + wag)}, ${f(base.x - 26)} ${f(base.y - 40)}, ${f(base.x + 8)} ${f(base.y - 12)} Z`}
      fill={coatDark}
    />
  );

  let body: React.ReactNode;
  if (pose === 'duduk') {
    body = (
      <g>
        {tail({x: -118, y: -34})}
        {/* paha belakang terlipat duduk + kaki belakang menjulur */}
        <path d={`M -128 -118 C -152 -66, -140 -18, -96 -8 L -30 -6 C -58 -30, -66 -84, -52 -128
                  C -76 -146, -112 -140, -128 -118 Z`} fill={coat} />
        <path d="M -96 -16 Q -40 -26 6 -14 L 8 -2 L -92 -2 Z" fill={cream} opacity={0.9} />
        {/* dada tegak + punggung melengkung ke panggul */}
        <path d={`M 66 ${f(-238 + breathe)} C 96 ${f(-206 + breathe)}, 104 -140, 92 -74
                  C 84 -30, 62 -6, 26 -4 L -44 -4 C -70 -60, -72 -140, -46 -196
                  C -20 -238, 30 ${f(-252 + breathe)}, 66 ${f(-238 + breathe)} Z`} fill={coat} />
        <path d={`M 66 ${f(-238 + breathe)} C 96 ${f(-206 + breathe)}, 104 -140, 92 -74
                  C 86 -38, 70 -12, 44 -5 C 66 -70, 64 -170, 40 ${f(-226 + breathe)}
                  C 50 ${f(-236 + breathe)}, 58 ${f(-238 + breathe)}, 66 ${f(-238 + breathe)} Z`}
          fill={cream} opacity={0.92} />
        <path d={`M -46 -196 C -20 -238, 30 ${f(-252 + breathe)}, 66 ${f(-238 + breathe)}
                  C 40 ${f(-226 + breathe)}, -6 -214, -34 -178 C -44 -186, -48 -190, -46 -196 Z`}
          fill={coatDark} opacity={0.9} />
        {leg({x: 58, y: -128}, {x: 66, y: -66}, {x: 64, y: -22}, true, 'fl')}
        {leg({x: 82, y: -122}, {x: 92, y: -62}, {x: 90, y: -22}, false, 'fr')}
        {head(58, -262)}
      </g>
    );
  } else {
    const trot = pose === 'jalan';
    const ph = t * 3.4 * Math.PI;
    const sw = trot ? Math.sin(ph) * 34 : 0;
    const sw2 = trot ? Math.sin(ph + Math.PI) * 34 : 0;
    const bob = trot ? Math.abs(Math.sin(ph)) * -6 : breathe * 0.6;
    body = (
      <g transform={`translate(0 ${f(bob)})`}>
        {tail({x: -168, y: -196})}
        {leg({x: -128, y: -168}, {x: -138 + sw2 * 0.5, y: -92}, {x: -124 + sw2, y: -22}, true, 'bl')}
        {leg({x: 96, y: -172}, {x: 92 + sw2 * 0.4, y: -94}, {x: 100 + sw2, y: -22}, true, 'fl')}
        {/* badan: dada dalam, perut naik, punggung rata melengkung */}
        <path d={`M -172 -208 C -178 -158, -150 -128, -104 -120
                  C -40 -108, 40 -112, 92 -126 C 132 -138, 148 -172, 138 -208
                  C 128 -244, 84 -262, 26 -264 C -70 -266, -164 -252, -172 -208 Z`} fill={coat} />
        <path d={`M -172 -208 C -164 -252, -70 -266, 26 -264 C 84 -262, 128 -244, 138 -208
                  C 96 -232, 10 -240, -66 -234 C -122 -230, -158 -222, -172 -208 Z`}
          fill={coatDark} opacity={0.92} />
        <path d={`M 92 -126 C 132 -138, 148 -172, 138 -208 C 124 -196, 112 -158, 104 -128 Z`}
          fill={cream} opacity={0.9} />
        {/* leher berotot miring ke kepala */}
        <path d={`M 96 -238 C 124 -262, 150 -276, 172 -272 L 186 -216 C 160 -196, 128 -188, 104 -198 Z`}
          fill={coat} />
        {leg({x: -104, y: -164}, {x: -116 + sw * 0.5, y: -90}, {x: -100 + sw, y: -22}, false, 'br')}
        {leg({x: 118, y: -168}, {x: 114 + sw * 0.4, y: -92}, {x: 122 + sw, y: -22}, false, 'fr')}
        {head(176, -262)}
        {!sil && (
          <path d="M -160 -236 C -70 -262, 70 -262, 128 -228" fill="none" stroke={rimColor}
            strokeWidth={3.6} strokeLinecap="round" opacity={0.75} />
        )}
      </g>
    );
  }

  return (
    <svg width={560 * scale} height={400 * scale} viewBox="-280 -380 560 400"
      style={{display: 'block', overflow: 'visible', ...props.style}} className={props.className}
      role="img" aria-label="Tumang">
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        {(props.groundShadow ?? true) && (
          <g>
            <ellipse cx={keyDir * -34} cy={5} rx={168} ry={17} fill="rgba(10,14,20,0.32)" />
            <ellipse cx={0} cy={3} rx={122} ry={13} fill="rgba(8,10,16,0.48)" />
          </g>
        )}
        {body}
      </g>
    </svg>
  );
};

/* ---------------- Makhluk halus ---------------- */

const JIN_SHAPES = {
  1: {h: 700, w: 62, horn: false, tail: false, hunch: 4, armLen: 1.05},   // tinggi ramping
  2: {h: 520, w: 108, horn: false, tail: false, hunch: 8, armLen: 0.85},  // pendek gempal
  3: {h: 640, w: 76, horn: true, tail: false, hunch: 6, armLen: 1.0},     // bertanduk kecil
  4: {h: 620, w: 72, horn: false, tail: true, hunch: 10, armLen: 0.98},   // berekor
  5: {h: 600, w: 84, horn: false, tail: false, hunch: 30, armLen: 1.38},  // membungkuk lengan panjang
} as const;

export const Jin: React.FC<JinProps> = (props) => {
  const frameNow = useCurrentFrame();
  const frame = props.frame ?? frameNow;
  const fps = props.fps ?? 30;
  const t = frame / fps;
  const seed = props.seed ?? 53;
  const variant = props.variant ?? 1;
  const shape = JIN_SHAPES[variant];
  const pose = props.pose ?? 'angkut';
  const heightPx = props.height ?? 900;
  const flip = props.flip ?? false;
  const light = props.light ?? {};
  const rimColor = light.rimColor ?? '#F0A24A';
  const wind = props.wind ?? light.wind ?? {dir: 1 as const, strength: 0.3};
  const sil = props.silhouette ?? false;
  const dissolve = clamp(props.dissolve ?? (pose === 'buyat' ? 0.65 : 0), 0, 1);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const scale = heightPx / shape.h;

  const body = sil ? '#161210' : '#2A4A52';
  const bodyDark = sil ? body : '#16282E';
  const eyeCol = sil ? body : '#CFE4DC';
  const bob = Math.sin(t * 2.1 + seed) * 7;
  const sway = springLag(t, 0.5, 0.3, seed) * (5 + wind.strength * 12) * wind.dir;
  const stepPh = t * 2.6 * Math.PI + seed;
  const walking = pose === 'jalan' || pose === 'angkut';
  const legSwing = walking ? Math.sin(stepPh) * 30 : 8;
  const opacity = (sil ? 1 : 0.88) * (1 - dissolve * 0.72);

  const H = shape.h;
  const headY = -H + 56 + bob;
  const shoulderY = -H + 128 + bob;
  const hipY = -H * 0.46 + bob * 0.5;
  const leanX = shape.hunch + (pose === 'angkut' ? 10 : 0);
  const cx = leanX;

  const arm = (side: 1 | -1, raise: number, bend: number, key: string) => {
    const sh = {x: cx + side * shape.w * 0.72, y: shoulderY + 8};
    const a1 = (raise * Math.PI) / 180;
    const upper = 128 * shape.armLen * (H / 640);
    const fore = 116 * shape.armLen * (H / 640);
    const el = {x: sh.x + Math.sin(a1) * upper + side * 14, y: sh.y + Math.cos(a1) * upper};
    const a2 = ((raise + bend) * Math.PI) / 180;
    const wr = {x: el.x + Math.sin(a2) * fore, y: el.y + Math.cos(a2) * fore};
    const far = side < 0;
    return (
      <g key={key} opacity={far && !sil ? 0.75 : 1}>
        <path d={limbPath(sh, el, 34, 24, 0.12)} fill={far ? bodyDark : body} />
        <path d={limbPath(el, wr, 24, 17, 0.14)} fill={far ? bodyDark : body} />
        {/* jari panjang samar */}
        {[-9, -3, 3, 9].map((dx, i) => (
          <path key={i} d={`M ${f(wr.x + dx)} ${f(wr.y + 4)} q ${f(dx * 0.5)} 20 ${f(dx * 0.8)} ${30 + (i % 2) * 7}`}
            fill="none" stroke={far ? bodyDark : body} strokeWidth={6.4} strokeLinecap="round" />
        ))}
        {!sil && <path d={limbRimPath(sh, wr, 30, 17, 1)} fill="none" stroke={rimColor}
          strokeWidth={2.8} opacity={0.65} strokeLinecap="round" />}
      </g>
    );
  };

  const leg = (side: 1 | -1, swing: number, key: string) => {
    const hip = {x: side * shape.w * 0.34, y: hipY};
    const knee = {x: hip.x + swing * 0.55, y: hipY + H * 0.24};
    const ankle = {x: hip.x + swing, y: -26 - Math.max(0, swing) * 0.22};
    return (
      <g key={key} opacity={side < 0 && !sil ? 0.78 : 1}>
        <path d={limbPath(hip, knee, 50, 32, 0.16)} fill={side < 0 ? bodyDark : body} />
        <path d={limbPath(knee, ankle, 32, 21, 0.18)} fill={side < 0 ? bodyDark : body} />
        <path d={`M ${f(ankle.x - 10)} ${f(ankle.y + 16)} Q ${f(ankle.x + 26)} ${f(ankle.y + 10)}, ${f(ankle.x + 40)} ${f(ankle.y + 18)}
                  Q ${f(ankle.x + 42)} ${f(ankle.y + 25)}, ${f(ankle.x + 30)} ${f(ankle.y + 26)} L ${f(ankle.x - 8)} ${f(ankle.y + 26)} Z`}
          fill={side < 0 ? bodyDark : body} />
      </g>
    );
  };

  const torso = (
    <path
      d={`M ${f(cx - shape.w)} ${f(shoulderY + 16)}
          C ${f(cx - shape.w - 8)} ${f(lerp(shoulderY, hipY, 0.45))}, ${f(cx - shape.w * 0.78)} ${f(hipY - 30)}, ${f(cx - shape.w * 0.72)} ${f(hipY + 42)}
          Q ${f(cx + sway * 0.4)} ${f(hipY + 74)}, ${f(cx + shape.w * 0.72)} ${f(hipY + 42)}
          C ${f(cx + shape.w * 0.8)} ${f(hipY - 34)}, ${f(cx + shape.w + 6)} ${f(lerp(shoulderY, hipY, 0.42))}, ${f(cx + shape.w)} ${f(shoulderY + 14)}
          Q ${f(cx + shape.w * 0.4)} ${f(shoulderY - 16)}, ${f(cx)} ${f(shoulderY - 12)}
          Q ${f(cx - shape.w * 0.45)} ${f(shoulderY - 16)}, ${f(cx - shape.w)} ${f(shoulderY + 16)} Z`}
      fill={body}
    />
  );

  const headShape = (
    <g transform={`translate(${f(cx + shape.hunch * 0.7)} ${f(headY)})`}>
      {shape.horn && (
        <g fill={bodyDark}>
          <path d="M -30 -34 C -46 -62, -44 -88, -30 -104 C -22 -80, -16 -58, -12 -40 Z" />
          <path d="M 30 -34 C 46 -62, 44 -88, 30 -104 C 22 -80, 16 -58, 12 -40 Z" />
        </g>
      )}
      <path d={`M 0 -58 C 34 -58, 48 -34, 46 -4 C 44 28, 30 52, 8 62
                C -2 66, -14 62, -24 50 C -40 32, -46 6, -42 -18
                C -38 -44, -22 -58, 0 -58 Z`} fill={body} />
      {/* mata titik cahaya redup, tanpa wajah/mulut */}
      {!sil && (
        <g>
          <circle cx={13} cy={-8} r={9} fill={eyeCol} opacity={0.22} />
          <circle cx={-15} cy={-8} r={7.5} fill={eyeCol} opacity={0.18} />
          <circle cx={13} cy={-8} r={3.6} fill={eyeCol} />
          <circle cx={-15} cy={-8} r={3} fill={eyeCol} />
          <path d="M 40 -38 C 48 -16, 46 14, 34 38" fill="none" stroke={rimColor}
            strokeWidth={3.4} strokeLinecap="round" opacity={0.8} />
        </g>
      )}
    </g>
  );

  const balok = pose === 'angkut' ? (
    <g transform={`rotate(-7 ${f(cx)} ${f(shoulderY - 58)})`}>
      <rect x={cx - 150} y={shoulderY - 56} width={300} height={42} rx={13}
        fill={sil ? body : '#5A4632'} />
      {!sil && (
        <g stroke="#3E2F20" strokeWidth={3.4} opacity={0.8}>
          <path d={`M ${f(cx - 158)} ${f(shoulderY - 42)} Q ${f(cx)} ${f(shoulderY - 49)}, ${f(cx + 158)} ${f(shoulderY - 40)}`} fill="none" />
          <path d={`M ${f(cx - 158)} ${f(shoulderY - 27)} Q ${f(cx)} ${f(shoulderY - 33)}, ${f(cx + 158)} ${f(shoulderY - 25)}`} fill="none" />
        </g>
      )}
      <ellipse cx={cx + 150} cy={shoulderY - 35} rx={13} ry={21} fill={sil ? body : '#8A6F4A'} />
      <ellipse cx={cx + 150} cy={shoulderY - 35} rx={7} ry={12} fill="none"
        stroke={sil ? body : '#5A4632'} strokeWidth={2.6} />
    </g>
  ) : null;

  const tailShape = shape.tail ? (
    <path
      d={`M ${f(-shape.w * 0.6)} ${f(hipY + 26)}
          C ${f(-shape.w * 1.7)} ${f(hipY + 66)}, ${f(-shape.w * 2.1 + sway)} ${f(hipY - 30)},
            ${f(-shape.w * 1.75 + sway * 1.5)} ${f(hipY - 108)}
          C ${f(-shape.w * 1.45 + sway)} ${f(hipY - 44)}, ${f(-shape.w * 1.15)} ${f(hipY + 6)},
            ${f(-shape.w * 0.35)} ${f(hipY + 44)} Z`}
      fill={bodyDark}
    />
  ) : null;

  // tepi berasap: salinan blur + titik kabut buyar
  const smoke = !sil ? (
    <g opacity={0.35 + dissolve * 0.4}>
      <g filter={`url(#smoke-${uid})`} opacity={0.55}>
        {torso}
        {headShape}
      </g>
      {Array.from({length: 14}).map((_, i) => {
        const px = cx + Math.sin(seed * 7 + i * 2.4) * shape.w * (1.1 + dissolve * 1.6)
          + wind.dir * dissolve * i * 9;
        const py = -H + (i / 14) * H * 0.92 + Math.cos(seed + i * 3.1) * 22 - dissolve * i * 7;
        return <circle key={i} cx={px} cy={py} r={5 + (i % 4) * 3.4 + dissolve * 7}
          fill="#9FC4BC" opacity={0.1 + dissolve * 0.3} />;
      })}
    </g>
  ) : null;

  return (
    <svg width={620 * scale} height={820 * scale} viewBox="-310 -790 620 820"
      style={{display: 'block', overflow: 'visible', ...props.style}} className={props.className}
      role="img" aria-label="Makhluk halus">
      <defs>
        <filter id={`smoke-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g transform={flip ? 'scale(-1 1)' : undefined} opacity={opacity}>
        {(props.groundShadow ?? true) && dissolve < 0.4 && (
          <ellipse cx={0} cy={4} rx={110} ry={14} fill="rgba(6,12,16,0.42)" />
        )}
        {smoke}
        {tailShape}
        {leg(-1, -legSwing, 'll')}
        {arm(-1, pose === 'angkut' ? 130 : -legSwing * 0.7, pose === 'angkut' ? -26 : 18, 'al')}
        {torso}
        {leg(1, legSwing, 'lr')}
        {headShape}
        {balok}
        {arm(1, pose === 'angkut' ? 120 : legSwing * 0.7, pose === 'angkut' ? -20 : 22, 'ar')}
        {!sil && (
          <path d={`M ${f(cx + shape.w + 2)} ${f(shoulderY + 20)} C ${f(cx + shape.w + 8)} ${f(lerp(shoulderY, hipY, 0.45))}, ${f(cx + shape.w * 0.8)} ${f(hipY - 20)}, ${f(cx + shape.w * 0.72)} ${f(hipY + 40)}`}
            fill="none" stroke={rimColor} strokeWidth={3.6} strokeLinecap="round" opacity={0.8} />
        )}
      </g>
    </svg>
  );
};
