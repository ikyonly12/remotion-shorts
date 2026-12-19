/**
 * Renderer tokoh manusia ronde 3 (§2 utuh): torso dua massa + trapezius,
 * pakaian kain berlapis dengan lipatan dari titik tegangan, pola rereng
 * terdistorsi mengikuti tubuh, shading 3 nada + rim dari key adegan,
 * terminator melengkung, AO, idle hidup, gerak sekunder spring + angin.
 */
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import {
  ADULT_FEMALE, ADULT_MALE, CHILD, YAW, solveSkeleton,
  type BodySpec, type PoseDef, type Skeleton,
} from './anatomy';
import {POSES, POSE_EXPRESSION, walkPose} from './poses';
import {Hand, footPath, foldLines, limbPath, limbRimPath, limbShadowPath} from './shapes';
import {Head, type HairKind} from './head';
import {
  ANAK_PALETTE, DAYANG_PALETTE, SANGKURIANG_PALETTE, SILHOUETTE_PALETTE,
  tintedShadow, type CharPalette,
} from './palette';
import {blinkAmount, breath, clamp, f, lerp, mix, shade, springLag, type Pt} from './util';
import type {CharacterProps} from './types';

export type CharKind = 'dayang' | 'sangkuriang' | 'anak';

/** Kotak pandang SVG lokal (unit H=100): tanah y=0, kepala dewasa ±-670. */
export const CHAR_VIEWBOX = {x: -350, y: -790, w: 700, h: 870};

const SPECS: Record<CharKind, BodySpec> = {
  dayang: ADULT_FEMALE, sangkuriang: ADULT_MALE, anak: CHILD,
};
const PALETTES: Record<CharKind, CharPalette> = {
  dayang: DAYANG_PALETTE, sangkuriang: SANGKURIANG_PALETTE, anak: ANAK_PALETTE,
};
const HAIR: Record<CharKind, HairKind> = {
  dayang: 'sanggul', sangkuriang: 'iket', anak: 'anak',
};

/** Path tertutup mulus melalui titik-titik (kurva kuadratik titik tengah). */
const smoothClosed = (pts: Pt[]): string => {
  const n = pts.length;
  const mid = (a: Pt, b: Pt): Pt => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
  let d = `M ${f(mid(pts[n - 1], pts[0]).x)} ${f(mid(pts[n - 1], pts[0]).y)}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += ` Q ${f(pts[i].x)} ${f(pts[i].y)}, ${f(m.x)} ${f(m.y)}`;
  }
  return d + ' Z';
};

export const Character: React.FC<CharacterProps & {kind: CharKind}> = (props) => {
  const kind = props.kind;
  const spec = SPECS[kind];
  const frameNow = useCurrentFrame();
  const frame = props.frame ?? frameNow;
  const fps = props.fps ?? 30;
  const t = frame / fps;
  const seed = props.seed ?? (kind === 'dayang' ? 11 : kind === 'sangkuriang' ? 23 : 37);
  const poseName = props.pose ?? 'berdiri';
  const angle = props.angle ?? 'tiga-perempat';
  const expression = props.expression ?? POSE_EXPRESSION[poseName] ?? 'netral';
  const flip = props.flip ?? false;
  const heightPx = props.height ?? 900;
  const scale = heightPx / spec.totalH;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  const light = props.light ?? {};
  const keyDirScreen = light.keyDir ?? 1;
  const keyDir = (flip ? -keyDirScreen : keyDirScreen) as -1 | 0 | 1;
  const keyColor = light.keyColor ?? '#FFE3B0';
  const rimColor = light.rimColor ?? '#F2C078';
  const shadowColor = light.shadowColor ?? '#3A4A6B';
  const shadowStrength = light.shadowStrength ?? 0.35;
  const wind = props.wind ?? light.wind ?? {dir: 1 as const, strength: 0.25};
  const windLocal = {dir: (flip ? -wind.dir : wind.dir) as -1 | 1, strength: wind.strength};

  const pal = props.silhouette ? SILHOUETTE_PALETTE : PALETTES[kind];
  const skinShadow = props.silhouette ? pal.skin : tintedShadow(pal.skinShadow, shadowColor, shadowStrength);
  const clothShadow = props.silhouette ? pal.clothMain : tintedShadow(pal.clothShadow, shadowColor, shadowStrength);

  const walking = poseName === 'jalan' || poseName === 'merantau';
  const pose: PoseDef = walking
    ? walkPose(frame, fps, props.walkSpeed ?? 1.9, spec.thigh * 0.92, spec.hipHeight, spec.ankleH, poseName === 'merantau')
    : POSES[poseName];

  const still = props.still ?? false;
  const idle = {
    breath: still ? 0 : breath(frame, fps, seed),
    weightShift: still || walking || pose.seated ? 0 : (poseName === 'berdiri' ? 6 : 0) + Math.sin(t * 0.45 + seed) * 4.5,
    headMicro: still ? 0 : Math.sin(t * 0.7 + seed * 2) * 1.6,
    bobY: 0,
  };
  const blink = still ? 0 : blinkAmount(frame, fps, seed);
  const sk: Skeleton = solveSkeleton(spec, pose, angle, idle);
  const wf = sk.widthFactor;
  const df = sk.depthFactor;
  const back = angle === 'belakang';
  const s = spec.totalH / 670; // skala ketebalan anak

  // Gerak sekunder: kain/rambut tertinggal lalu menyusul (spring) + angin global
  const sway = springLag(t, 0.55, 0.3, seed) * (4 + windLocal.strength * 10) * windLocal.dir
    + (walking ? Math.sin(t * (props.walkSpeed ?? 1.9) * Math.PI) * 5 : 0);
  const flutter = springLag(t, 1.6, 0.25, seed * 3) * (0.35 + windLocal.strength);

  const halfAt = (frontal: number, depth: number) => frontal * wf + depth * df;
  const chestHalf = halfAt(spec.chestHalf, 44 * s + 6);
  const waistHalf = halfAt(spec.waistHalf, 36 * s + 5);
  const hipHalf = halfAt(spec.halfHip + 8, 42 * s + 6);
  const shoulderHalf = halfAt(spec.halfShoulder, 40 * s + 6);

  const torsoPts = (loose: number, hemY: number): Pt[] => {
    const shY = sk.chest.y + 2;
    return [
      {x: sk.chest.x - shoulderHalf - loose, y: shY - 2},
      {x: sk.chest.x - chestHalf - loose - 3, y: sk.chest.y + 52},
      {x: (sk.chest.x + sk.waist.x) / 2 - (chestHalf + waistHalf) / 2 - loose, y: (sk.chest.y + sk.waist.y) / 2 + 22},
      {x: sk.waist.x - waistHalf - loose + 3, y: sk.waist.y},
      {x: sk.pelvis.x - hipHalf - loose, y: sk.pelvis.y + 16},
      {x: sk.pelvis.x - hipHalf * 0.66 - loose, y: hemY},
      {x: sk.pelvis.x, y: hemY + 13}, // hem melengkung elips
      {x: sk.pelvis.x + hipHalf * 0.66 + loose, y: hemY},
      {x: sk.pelvis.x + hipHalf + loose, y: sk.pelvis.y + 16},
      {x: sk.waist.x + waistHalf + loose - 3, y: sk.waist.y},
      {x: (sk.chest.x + sk.waist.x) / 2 + (chestHalf + waistHalf) / 2 + loose, y: (sk.chest.y + sk.waist.y) / 2 + 22},
      {x: sk.chest.x + chestHalf + loose + 3, y: sk.chest.y + 52},
      {x: sk.chest.x + shoulderHalf + loose, y: shY - 2},
      {x: sk.chest.x + shoulderHalf * 0.42, y: shY - 16},
      {x: sk.chest.x - shoulderHalf * 0.42, y: shY - 16},
    ];
  };

  const rimSide = (keyDir === 0 ? 1 : keyDir) as 1 | -1;
  const shadowSide = (-rimSide) as 1 | -1;

  // ---------- lengan ----------
  const renderArm = (side: 'L' | 'R') => {
    const shoulder = side === 'L' ? sk.shoulderL : sk.shoulderR;
    const elbow = side === 'L' ? sk.elbowL : sk.elbowR;
    const wrist = side === 'L' ? sk.wristL : sk.wristR;
    const far = shoulder.depth < 0 && angle !== 'depan' && !back;
    const dim = far && !props.silhouette ? -0.16 : 0;
    const skin = shade(pal.skin, dim);
    const skinSh = shade(skinShadow, dim);
    const cloth = shade(pal.clothMain, dim);
    const upperW = (kind === 'dayang' ? 34 : 42) * s + 4;
    const foreW = (kind === 'dayang' ? 27 : 32) * s + 3;
    const sleeveEnd = kind === 'dayang'
      ? {x: lerp(elbow.x, wrist.x, 0.52), y: lerp(elbow.y, wrist.y, 0.52)}
      : props.sleevesRolled
        ? {x: lerp(elbow.x, wrist.x, 0.3), y: lerp(elbow.y, wrist.y, 0.3)}
        : wrist;
    const handAngle = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x) * 180 / Math.PI - 90
      + (pose[side === 'L' ? 'armL' : 'armR'].wrist ?? 0);
    return (
      <g key={side}>
        {/* lengan bawah kulit (joint cap siku bulat di bawah lengan baju) */}
        <path d={limbPath(elbow, wrist, foreW, foreW * 0.66, 0.2)} fill={skin} />
        <path d={limbShadowPath(elbow, wrist, foreW, foreW * 0.66, shadowSide)}
          fill={skinSh} opacity={0.55} />
        {/* lengan baju: layer kain terpisah, lebih longgar dari lengan */}
        <path d={limbPath(shoulder, sleeveEnd, upperW + 8, foreW + 4, 0.1)} fill={cloth} />
        <path d={limbShadowPath(shoulder, sleeveEnd, upperW + 8, foreW + 4, shadowSide)}
          fill={props.silhouette ? cloth : mix(cloth, '#8A6F4A', 0.42)} opacity={0.5} />
        {/* lipatan zigzag/half-lock di siku + hem lengan elips */}
        <path d={`M ${f(elbow.x - foreW * 0.55)} ${f(elbow.y - 4)} Q ${f(elbow.x)} ${f(elbow.y + 7)}, ${f(elbow.x + foreW * 0.55)} ${f(elbow.y - 5)}`}
          fill="none" stroke={shade(clothShadow, dim - 0.08)} strokeWidth={3} opacity={0.75} strokeLinecap="round" />
        <path d={limbRimPath(shoulder, sleeveEnd, upperW + 8, foreW + 4, rimSide)}
          fill="none" stroke={rimColor} strokeWidth={3.2} opacity={props.silhouette ? 0 : 0.75} strokeLinecap="round" />
        {/* AO ketiak */}
        <ellipse cx={shoulder.x - (side === 'L' ? 1 : -1) * 12} cy={shoulder.y + 34} rx={7 * s + 2} ry={13 * s + 3}
          fill={shade(cloth, -0.28)} opacity={0.24} />
        <Hand x={wrist.x} y={wrist.y} angleDeg={handAngle} scale={(spec.handLen / 72)}
          pose={pose[side === 'L' ? 'armL' : 'armR'].hand}
          skin={skin} shadow={skinSh} thumbSide={side === 'L' ? -1 : 1} />
      </g>
    );
  };

  // ---------- kaki ----------
  const renderLeg = (side: 'L' | 'R') => {
    const hip = side === 'L' ? sk.hipL : sk.hipR;
    const knee = side === 'L' ? sk.kneeL : sk.kneeR;
    const ankle = side === 'L' ? sk.ankleL : sk.ankleR;
    const far = hip.depth < 0 && angle !== 'depan' && !back;
    const dim = far && !props.silhouette ? -0.16 : 0;
    const skin = shade(pal.skin, dim);
    const skinSh = shade(skinShadow, dim);
    const ankleAngle = pose[side === 'L' ? 'legL' : 'legR'].ankle ?? 0;
    const foot = (
      <g transform={`translate(${f(ankle.x)} ${f(ankle.y)}) rotate(${f(-ankleAngle * df)})`}>
        <path d={footPath(spec.footLen, spec.ankleH, df)} fill={skin} />
        <path d={`M ${f(-spec.footLen * 0.12)} ${f(spec.ankleH - 3)} Q ${f(spec.footLen * 0.3 * df)} ${f(spec.ankleH - 7)}, ${f(spec.footLen * 0.72 * df)} ${f(spec.ankleH - 3)}`}
          fill="none" stroke={skinSh} strokeWidth={2.6} opacity={0.6} strokeLinecap="round" />
      </g>
    );
    if (kind === 'dayang') {
      // kaki di bawah sinjang: betis + kaki saja yang terlihat
      return (
        <g key={side}>
          <path d={limbPath(knee, ankle, 42 * s, 25 * s, 0.24)} fill={skin} />
          <path d={limbShadowPath(knee, ankle, 42 * s, 25 * s, shadowSide)} fill={skinSh} opacity={0.55} />
          {foot}
        </g>
      );
    }
    // celana komprang sebetis: tabung kain longgar, hem elips di betis
    const calf = {x: lerp(knee.x, ankle.x, 0.52), y: lerp(knee.y, ankle.y, 0.52)};
    const pants = props.silhouette ? pal.clothMain : shade(kind === 'anak' ? '#4A3B2E' : '#33302B', dim);
    const pantsSh = props.silhouette ? pal.clothMain : shade(tintedShadow('#211E1A', shadowColor, shadowStrength), dim);
    const thighW = 60 * s + 4;
    return (
      <g key={side}>
        <path d={limbPath(knee, ankle, 44 * s, 26 * s, 0.26)} fill={skin} />
        <path d={limbShadowPath(knee, ankle, 44 * s, 26 * s, shadowSide)} fill={skinSh} opacity={0.55} />
        <path d={limbPath(hip, knee, thighW, 48 * s + 4, 0.08)} fill={pants} />
        <path d={limbPath(knee, calf, 50 * s + 4, 54 * s + 5, 0.05)} fill={pants} />
        <path d={limbShadowPath(hip, calf, thighW, 54 * s + 5, shadowSide)} fill={pantsSh} opacity={0.42} />
        {/* lipatan half-lock belakang lutut + garis lipat depan */}
        <path d={`M ${f(knee.x - 24 * s)} ${f(knee.y + 6)} Q ${f(knee.x)} ${f(knee.y + 15)}, ${f(knee.x + 24 * s)} ${f(knee.y + 5)}`}
          fill="none" stroke={pantsSh} strokeWidth={3} opacity={0.8} strokeLinecap="round" />
        <path d={`M ${f(hip.x + 6)} ${f(hip.y + 26)} Q ${f(knee.x + 8)} ${f(knee.y - 30)}, ${f(calf.x + 5)} ${f(calf.y - 8)}`}
          fill="none" stroke={shade(pants, 0.14)} strokeWidth={2.6} opacity={0.6} strokeLinecap="round" />
        <path d={limbRimPath(hip, calf, thighW, 54 * s + 5, rimSide)}
          fill="none" stroke={rimColor} strokeWidth={3} opacity={props.silhouette ? 0 : 0.6} strokeLinecap="round" />
        {foot}
      </g>
    );
  };

  // ---------- leher + trapezius + torso ----------
  const neckHalf = spec.neckW / 2;
  const neckTopY = sk.chin.y - 24;
  const neck = (
    <g>
      {/* lereng trapezius: leher → ujung bahu, tanpa sudut patah */}
      <path
        d={`M ${f(sk.neckBase.x - neckHalf)} ${f(neckTopY)}
            C ${f(sk.neckBase.x - neckHalf - 6)} ${f(sk.chest.y - 16)},
              ${f(sk.chest.x - shoulderHalf * 0.72)} ${f(sk.chest.y - 8)},
              ${f(sk.chest.x - shoulderHalf - 2)} ${f(sk.chest.y + 10)}
            L ${f(sk.chest.x + shoulderHalf + 2)} ${f(sk.chest.y + 10)}
            C ${f(sk.chest.x + shoulderHalf * 0.72)} ${f(sk.chest.y - 8)},
              ${f(sk.neckBase.x + neckHalf + 6)} ${f(sk.chest.y - 16)},
              ${f(sk.neckBase.x + neckHalf)} ${f(neckTopY)} Z`}
        fill={pal.skin}
      />
      <path
        d={`M ${f(sk.neckBase.x + shadowSide * neckHalf)} ${f(neckTopY)}
            C ${f(sk.neckBase.x + shadowSide * (neckHalf + 8))} ${f(sk.chest.y - 14)},
              ${f(sk.chest.x + shadowSide * shoulderHalf * 0.7)} ${f(sk.chest.y - 6)},
              ${f(sk.chest.x + shadowSide * shoulderHalf)} ${f(sk.chest.y + 10)}
            L ${f(sk.neckBase.x)} ${f(sk.chest.y + 10)} Z`}
        fill={skinShadow} opacity={0.55}
      />
      {/* AO bawah dagu */}
      <ellipse cx={sk.neckBase.x} cy={sk.chin.y + 12} rx={neckHalf * 0.9} ry={8}
        fill={skinShadow} opacity={0.3} />
      {/* lekuk tulang selangka */}
      {!back && kind === 'dayang' && (
        <g fill="none" stroke={skinShadow} strokeWidth={2.6} opacity={0.65} strokeLinecap="round">
          <path d={`M ${f(sk.neckBase.x - 7)} ${f(sk.chest.y - 2)} Q ${f(sk.neckBase.x - shoulderHalf * 0.42)} ${f(sk.chest.y + 5)}, ${f(sk.chest.x - shoulderHalf * 0.68)} ${f(sk.chest.y + 1)}`} />
          <path d={`M ${f(sk.neckBase.x + 7)} ${f(sk.chest.y - 2)} Q ${f(sk.neckBase.x + shoulderHalf * 0.42)} ${f(sk.chest.y + 5)}, ${f(sk.chest.x + shoulderHalf * 0.68)} ${f(sk.chest.y + 1)}`} />
        </g>
      )}
    </g>
  );

  const torsoCloth = () => {
    if (kind === 'dayang') {
      const hemY = sk.waist.y + 40;
      const pts = torsoPts(7, hemY);
      return (
        <g>
          <path d={smoothClosed(pts)} fill={`url(#cloth-${uid})`} />
          {/* garis leher U: kulit dada terlihat di atas atasan */}
          {!back && (
            <path
              d={`M ${f(sk.chest.x - shoulderHalf * 0.42)} ${f(sk.chest.y - 10)}
                  Q ${f(sk.chest.x)} ${f(sk.chest.y + 9)}, ${f(sk.chest.x + shoulderHalf * 0.42)} ${f(sk.chest.y - 10)}
                  Q ${f(sk.chest.x)} ${f(sk.chest.y + 19)}, ${f(sk.chest.x - shoulderHalf * 0.42)} ${f(sk.chest.y - 10)} Z`}
              fill={pal.skin}
            />
          )}
          <path
            d={`M ${f(sk.chest.x - shoulderHalf * 0.42)} ${f(sk.chest.y - 10)}
                Q ${f(sk.chest.x)} ${f(sk.chest.y + (back ? 4 : 12))}, ${f(sk.chest.x + shoulderHalf * 0.42)} ${f(sk.chest.y - 10)}`}
            fill="none" stroke={clothShadow} strokeWidth={4} strokeLinecap="round" opacity={0.85}
          />
          {/* lipatan dari ketiak + pinggang, terminator melengkung */}
          <path d={`M ${f(sk.chest.x + shadowSide * (chestHalf - 4))} ${f(sk.chest.y + 26)}
                    C ${f(sk.waist.x + shadowSide * (waistHalf + 2))} ${f(sk.waist.y - 16)},
                      ${f(sk.waist.x + shadowSide * waistHalf * 0.4)} ${f(sk.waist.y + 22)},
                      ${f(sk.pelvis.x + shadowSide * hipHalf * 0.5)} ${f(hemY + 8)}`}
            fill="none" stroke={clothShadow} strokeWidth={17} opacity={0.4} strokeLinecap="round" />
          {foldLines({x: sk.waist.x, y: sk.waist.y + 6}, hemY + 6, waistHalf * 0.8, 4, sway * 0.3).map((d, i) => (
            <path key={i} d={d} fill="none" stroke={clothShadow} strokeWidth={2.6} opacity={0.55} strokeLinecap="round" />
          ))}
          <path d={`M ${f(sk.chest.x + rimSide * (chestHalf + 3))} ${f(sk.chest.y + 22)}
                    Q ${f(sk.waist.x + rimSide * (waistHalf + 5))} ${f(sk.waist.y)}, ${f(sk.pelvis.x + rimSide * (hipHalf + 2))} ${f(hemY)}`}
            fill="none" stroke={rimColor} strokeWidth={3.4} opacity={props.silhouette ? 0 : 0.8} strokeLinecap="round" />
        </g>
      );
    }
    // pangsi kampret longgar
    const hemY = sk.pelvis.y + 34;
    const pts = torsoPts(13, hemY);
    return (
      <g>
        <path d={smoothClosed(pts)} fill={`url(#cloth-${uid})`} />
        {!back && (
          <g>
            <path d={`M ${f(sk.chest.x - 15)} ${f(sk.chest.y - 10)} L ${f(sk.chest.x)} ${f(sk.chest.y + 26)} L ${f(sk.chest.x + 15)} ${f(sk.chest.y - 10)} Z`}
              fill={pal.skin} />
            <path d={`M ${f(sk.chest.x)} ${f(sk.chest.y + 24)} Q ${f(sk.waist.x + 3)} ${f(sk.waist.y + 10)}, ${f(sk.pelvis.x)} ${f(hemY - 6)}`}
              fill="none" stroke={clothShadow} strokeWidth={3.2} opacity={0.9} strokeLinecap="round" />
            {[0.24, 0.48, 0.72].map((tt, i) => (
              <circle key={i} cx={lerp(sk.chest.x, sk.pelvis.x, tt) + 7}
                cy={lerp(sk.chest.y + 30, hemY - 16, tt)} r={3.4} fill={props.silhouette ? pal.clothMain : shade(pal.clothMain, 0.3)} />
            ))}
          </g>
        )}
        <path d={`M ${f(sk.chest.x + shadowSide * (chestHalf + 4))} ${f(sk.chest.y + 26)}
                  C ${f(sk.waist.x + shadowSide * (waistHalf + 8))} ${f(sk.waist.y - 10)},
                    ${f(sk.waist.x + shadowSide * waistHalf * 0.35)} ${f(sk.waist.y + 30)},
                    ${f(sk.pelvis.x + shadowSide * hipHalf * 0.55)} ${f(hemY + 6)}`}
          fill="none" stroke={clothShadow} strokeWidth={19} opacity={0.45} strokeLinecap="round" />
        {foldLines({x: sk.waist.x, y: sk.waist.y - 26}, hemY + 4, waistHalf * 1.05, 4, sway * 0.35).map((d, i) => (
          <path key={i} d={d} fill="none" stroke={clothShadow} strokeWidth={2.6} opacity={0.34} strokeLinecap="round" />
        ))}
        {/* hem elips + AO bawah hem */}
        <path d={`M ${f(sk.pelvis.x - hipHalf - 8)} ${f(hemY - 4)} Q ${f(sk.pelvis.x)} ${f(hemY + 16)}, ${f(sk.pelvis.x + hipHalf + 8)} ${f(hemY - 4)}`}
          fill="none" stroke={clothShadow} strokeWidth={4} opacity={0.8} strokeLinecap="round" />
        <path d={`M ${f(sk.chest.x + rimSide * (chestHalf + 9))} ${f(sk.chest.y + 22)}
                  Q ${f(sk.waist.x + rimSide * (waistHalf + 14))} ${f(sk.waist.y)}, ${f(sk.pelvis.x + rimSide * (hipHalf + 9))} ${f(hemY - 6)}`}
          fill="none" stroke={rimColor} strokeWidth={3.4} opacity={props.silhouette ? 0 : 0.8} strokeLinecap="round" />
      </g>
    );
  };

  // ---------- sinjang rereng (Dayang) ----------
  const skirt = kind !== 'dayang' ? null : (() => {
    const waistY = sk.waist.y + 26;
    const seated = pose.seated;
    const hemY = seated ? -8 : -36;
    const waistHalfS = waistHalf + 12;
    const flare = seated ? 170 : poseName === 'kibas-kain' || poseName === 'panik' ? 144 : 104;
    const cx = sk.pelvis.x;
    const hemL = cx - flare + sway * 0.7;
    const hemR = cx + flare + sway;
    const knot = {x: cx - waistHalfS * 0.55, y: waistY + 4};
    const outline = [
      `M ${f(cx - waistHalfS)} ${f(waistY)}`,
      `C ${f(cx - waistHalfS - 18)} ${f(lerp(waistY, hemY, 0.4))}, ${f(hemL + 8)} ${f(lerp(waistY, hemY, 0.78))}, ${f(hemL)} ${f(hemY - 16)}`,
      `Q ${f(cx + sway * 0.85)} ${f(hemY + 20)}, ${f(hemR)} ${f(hemY - 16)}`,
      `C ${f(hemR - 10)} ${f(lerp(waistY, hemY, 0.75))}, ${f(cx + waistHalfS + 16)} ${f(lerp(waistY, hemY, 0.38))}, ${f(cx + waistHalfS)} ${f(waistY)}`,
      `Q ${f(cx)} ${f(waistY - 13)}, ${f(cx - waistHalfS)} ${f(waistY)} Z`,
    ].join(' ');
    return (
      <g>
        <defs>
          <clipPath id={`skirt-${uid}`}><path d={outline} /></clipPath>
          {/* rereng diagonal; skew+rotate mendistorsi pola mengikuti lilitan tubuh */}
          <pattern id={`rereng-${uid}`} width="23" height="23" patternUnits="userSpaceOnUse"
            patternTransform={`rotate(-31) skewX(-9) translate(${f(cx)} ${f(waistY)})`}>
            <rect width="23" height="23" fill={props.silhouette ? pal.clothAccent : '#2C3E55'} />
            <rect x="0" width="8" height="23" fill={props.silhouette ? pal.clothAccent : '#6E4A2E'} />
            <rect x="8" width="2" height="23" fill={props.silhouette ? pal.clothAccent : '#D9C9A8'} />
            <rect x="16" width="1.6" height="23" fill={props.silhouette ? pal.clothAccent : '#A98A5F'} />
          </pattern>
        </defs>
        <path d={outline} fill={`url(#rereng-${uid})`} />
        <g clipPath={`url(#skirt-${uid})`}>
          {/* shading lipatan pipe/drop dari titik ikatan + terminator melengkung */}
          {foldLines(knot, hemY + 8, flare * 0.92, 7, sway).map((d, i) => (
            <path key={i} d={d} fill="none"
              stroke={props.silhouette ? pal.clothAccent : i % 2 ? 'rgba(10,16,28,0.5)' : 'rgba(240,226,196,0.28)'}
              strokeWidth={i % 2 ? 9 : 6} strokeLinecap="round" />
          ))}
          {/* lipatan diagonal lilitan dari titik ikatan (spiral wrap) */}
          {[0, 1, 2].map((i) => (
            <path key={`w${i}`}
              d={`M ${f(knot.x)} ${f(knot.y + i * 52)} Q ${f(cx + flare * 0.3)} ${f(waistY + 66 + i * 62)}, ${f(hemR - 6)} ${f(waistY + 118 + i * 66)}`}
              fill="none" stroke="rgba(10,16,28,0.42)" strokeWidth={5} strokeLinecap="round" />
          ))}
          <path d={`M ${f(cx + shadowSide * flare * 0.55)} ${f(waistY)} C ${f(cx + shadowSide * flare * 0.95)} ${f(lerp(waistY, hemY, 0.5))}, ${f(cx + shadowSide * flare * 1.05)} ${f(hemY)}, ${f(cx + shadowSide * flare * 1.2)} ${f(hemY + 10)} L ${f(cx + shadowSide * flare * 0.2)} ${f(hemY + 10)} C ${f(cx + shadowSide * flare * 0.3)} ${f(lerp(waistY, hemY, 0.55))}, ${f(cx + shadowSide * flare * 0.28)} ${f(waistY + 30)}, ${f(cx + shadowSide * flare * 0.55)} ${f(waistY)} Z`}
            fill={mix('#16233A', shadowColor, shadowStrength * 0.5)} opacity={props.silhouette ? 0 : 0.5} />
          {/* AO bawah hem */}
          <ellipse cx={cx + sway * 0.85} cy={hemY + 8} rx={flare * 0.92} ry={17}
            fill="rgba(8,12,20,0.55)" opacity={props.silhouette ? 0 : 1} />
        </g>
        {/* ikatan pinggang + simpul + ujung kain menjuntai (spring) */}
        <path d={`M ${f(cx - waistHalfS - 3)} ${f(waistY - 6)} Q ${f(cx)} ${f(waistY + 5)}, ${f(cx + waistHalfS + 3)} ${f(waistY - 6)} L ${f(cx + waistHalfS + 1)} ${f(waistY + 9)} Q ${f(cx)} ${f(waistY + 20)}, ${f(cx - waistHalfS - 1)} ${f(waistY + 9)} Z`}
          fill={props.silhouette ? pal.clothAccent : '#24344A'} />
        <path d={`M ${f(knot.x)} ${f(knot.y + 8)} Q ${f(knot.x - 12 + sway * 0.8)} ${f(knot.y + 58)}, ${f(knot.x - 6 + sway * 1.2)} ${f(knot.y + 104)}
                  L ${f(knot.x + 14 + sway * 1.1)} ${f(knot.y + 100)} Q ${f(knot.x + 12 + sway * 0.6)} ${f(knot.y + 52)}, ${f(knot.x + 13)} ${f(knot.y + 10)} Z`}
          fill={props.silhouette ? pal.clothAccent : '#35496A'} />
        <path d={`M ${f(hemL + 4)} ${f(hemY - 14)} Q ${f(cx + sway * 0.85)} ${f(hemY + 17)}, ${f(hemR - 4)} ${f(hemY - 14)}`}
          fill="none" stroke={props.silhouette ? pal.clothAccent : '#1C2A40'} strokeWidth={4.5} strokeLinecap="round" />
        <path d={`M ${f(cx + rimSide * (waistHalfS + 8))} ${f(waistY + 16)} Q ${f(cx + rimSide * flare * 0.98 + sway * 0.6)} ${f(lerp(waistY, hemY, 0.55))}, ${f((rimSide > 0 ? hemR : hemL))} ${f(hemY - 18)}`}
          fill="none" stroke={rimColor} strokeWidth={3.4} opacity={props.silhouette ? 0 : 0.75} strokeLinecap="round" />
      </g>
    );
  })();

  // ---------- selempang ----------
  const sash = (props.selendang && kind === 'dayang') || (props.sarung && kind !== 'dayang') ? (() => {
    const isSelendang = kind === 'dayang';
    const col = props.silhouette ? pal.clothAccent : isSelendang ? '#7D8B5F' : '#4A3B2E';
    const x0 = sk.chest.x - shoulderHalf * 0.62;
    const y0 = sk.chest.y - 8;
    const x1 = sk.pelvis.x + hipHalf * 0.72;
    const y1 = sk.pelvis.y + 34;
    const bw = 38; // lebar band selempang
    return (
      <g>
        <path d={`M ${f(x0)} ${f(y0)} Q ${f(sk.waist.x - 14)} ${f(sk.waist.y - 8)}, ${f(x1)} ${f(y1)}
                  L ${f(x1 - bw * 0.82)} ${f(y1 + bw * 0.62)}
                  Q ${f(sk.waist.x - 14 - bw * 0.82)} ${f(sk.waist.y - 8 + bw * 0.62)}, ${f(x0 - bw * 0.82)} ${f(y0 + bw * 0.62)} Z`}
          fill={col} opacity={0.96} />
        {!isSelendang && !props.silhouette && [0.22, 0.48, 0.74].map((tt, i) => (
          <path key={i} d={`M ${f(lerp(x0, x1, tt) - 4)} ${f(lerp(y0, y1, tt) + 2)} l ${f(-bw * 0.62)} ${f(bw * 0.48)}`}
            stroke="#2E4057" strokeWidth={7} opacity={0.8} strokeLinecap="round" />
        ))}
        <path d={`M ${f(x0 - 2)} ${f(y0 + 4)} Q ${f(sk.waist.x - 16)} ${f(sk.waist.y - 4)}, ${f(x1 - 2)} ${f(y1 + 4)}`}
          fill="none" stroke={shade(col, -0.22)} strokeWidth={3} opacity={0.7} strokeLinecap="round" />
        {/* ujung menjuntai berayun spring + angin */}
        <path d={`M ${f(x1 - 4)} ${f(y1 + 8)} Q ${f(x1 + 10 + sway)} ${f(y1 + 62)}, ${f(x1 + sway * 1.5)} ${f(y1 + 114)}
                  L ${f(x1 - 28 + sway * 1.4)} ${f(y1 + 108)} Q ${f(x1 - 24 + sway * 0.7)} ${f(y1 + 58)}, ${f(x1 - 30)} ${f(y1 + 14)} Z`}
          fill={shade(col, -0.1)} />
      </g>
    );
  })() : null;

  // ---------- properti aksi ----------
  const prop = (() => {
    const wL = sk.wristL;
    const wR = sk.wristR;
    switch (pose.prop) {
      case 'busur': {
        const bowTop = {x: wL.x + 22, y: wL.y - 128};
        const bowBot = {x: wL.x + 26, y: wL.y + 130};
        const grip = {x: wL.x + 8, y: wL.y};
        return (
          <g>
            <path d={`M ${f(bowTop.x)} ${f(bowTop.y)} Q ${f(wL.x + 62)} ${f(wL.y)}, ${f(bowBot.x)} ${f(bowBot.y)}`}
              fill="none" stroke={props.silhouette ? pal.clothAccent : '#6B4A2A'} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${f(bowTop.x)} ${f(bowTop.y)} L ${f(wR.x)} ${f(wR.y)} L ${f(bowBot.x)} ${f(bowBot.y)}`}
              fill="none" stroke={props.silhouette ? pal.clothAccent : '#E8DCC2'} strokeWidth={2.4} />
            <path d={`M ${f(wR.x)} ${f(wR.y)} L ${f(wL.x + 118)} ${f(wL.y - 4)}`}
              stroke={props.silhouette ? pal.clothAccent : '#8A5A33'} strokeWidth={4.4} strokeLinecap="round" />
            <path d={`M ${f(wL.x + 118)} ${f(wL.y - 4)} l -17 -6 l 4 6 l -4 6 Z`}
              fill={props.silhouette ? pal.clothAccent : '#B8B2A4'} />
            <path d={`M ${f(wR.x + 4)} ${f(wR.y)} l -14 -9 M ${f(wR.x + 4)} ${f(wR.y)} l -15 8`}
              stroke={props.silhouette ? pal.clothAccent : '#C8A165'} strokeWidth={4} strokeLinecap="round" />
            <circle cx={grip.x} cy={grip.y} r={5} fill={props.silhouette ? pal.clothAccent : '#4A3B2E'} />
          </g>
        );
      }
      case 'bunga': {
        const mx = wR.x + 6;
        const my = wR.y - 4;
        return (
          <g>
            <path d={`M ${f(mx - 8)} ${f(my + 34)} Q ${f(mx)} ${f(my - 6)}, ${f(mx + 8)} ${f(my - 44)}`}
              fill="none" stroke={props.silhouette ? pal.clothAccent : '#4E6B3A'} strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${f(mx)} ${f(my - 8)} q -26 -4 -34 -22 q 24 -2 34 12 Z`}
              fill={props.silhouette ? pal.clothAccent : '#5E7D46'} />
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={mx + 8 + Math.cos(a * Math.PI / 180) * 15}
                cy={my - 56 + Math.sin(a * Math.PI / 180) * 15} rx={13} ry={9}
                transform={`rotate(${a} ${mx + 8 + Math.cos(a * Math.PI / 180) * 15} ${my - 56 + Math.sin(a * Math.PI / 180) * 15})`}
                fill={props.silhouette ? pal.clothAccent : '#F2E8D0'} />
            ))}
            <circle cx={mx + 8} cy={my - 56} r={8.5} fill={props.silhouette ? pal.clothAccent : '#E8B84B'} />
          </g>
        );
      }
      case 'buntalan': {
        const hand = wL;
        const bundle = {x: sk.chest.x - 122 + sway * 0.5, y: sk.chest.y + 8};
        return (
          <g>
            <path d={`M ${f(hand.x + 44)} ${f(hand.y - 18)} L ${f(bundle.x + 6)} ${f(bundle.y - 44)}`}
              stroke={props.silhouette ? pal.clothAccent : '#6B4A2A'} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${f(bundle.x - 52)} ${f(bundle.y + 6)} C ${f(bundle.x - 56)} ${f(bundle.y - 44)}, ${f(bundle.x - 16)} ${f(bundle.y - 66)}, ${f(bundle.x + 12)} ${f(bundle.y - 52)}
                      C ${f(bundle.x + 46)} ${f(bundle.y - 38)}, ${f(bundle.x + 48)} ${f(bundle.y + 18)}, ${f(bundle.x + 22)} ${f(bundle.y + 44)}
                      C ${f(bundle.x - 6)} ${f(bundle.y + 62)}, ${f(bundle.x - 46)} ${f(bundle.y + 44)}, ${f(bundle.x - 52)} ${f(bundle.y + 6)} Z`}
              fill={props.silhouette ? pal.clothAccent : '#5A4A38'} />
            {!props.silhouette && (
              <g stroke="#2E4057" strokeWidth={8} opacity={0.75}>
                <path d={`M ${f(bundle.x - 50)} ${f(bundle.y - 18)} Q ${f(bundle.x)} ${f(bundle.y - 30)}, ${f(bundle.x + 44)} ${f(bundle.y - 14)}`} fill="none" />
                <path d={`M ${f(bundle.x - 52)} ${f(bundle.y + 16)} Q ${f(bundle.x)} ${f(bundle.y + 4)}, ${f(bundle.x + 46)} ${f(bundle.y + 20)}`} fill="none" />
              </g>
            )}
            <circle cx={bundle.x + 4} cy={bundle.y - 50} r={9} fill={props.silhouette ? pal.clothAccent : '#3E2F20'} />
          </g>
        );
      }
      case 'toropong': {
        const lapY = sk.pelvis.y + 34;
        return (
          <g>
            {/* hamparan lungsi + kain tenun di pangkuan */}
            <path d={`M ${f(sk.pelvis.x - 112)} ${f(lapY + 22)} L ${f(sk.pelvis.x + 108)} ${f(lapY + 15)} L ${f(sk.pelvis.x + 98)} ${f(lapY + 54)} L ${f(sk.pelvis.x - 100)} ${f(lapY + 60)} Z`}
              fill={props.silhouette ? pal.clothAccent : '#C9B48E'} />
            {!props.silhouette && [-82, -54, -26, 2, 30, 58, 84].map((dx, i) => (
              <path key={i} d={`M ${f(sk.pelvis.x + dx)} ${f(lapY + 24)} L ${f(sk.pelvis.x + dx - 6)} ${f(lapY + 70)}`}
                stroke={i % 2 ? '#8A5A33' : '#2E4057'} strokeWidth={3.4} opacity={0.75} />
            ))}
            <path d={`M ${f(sk.pelvis.x - 104)} ${f(lapY + 48)} L ${f(sk.pelvis.x + 100)} ${f(lapY + 41)}`}
              stroke={props.silhouette ? pal.clothAccent : '#8A3A2E'} strokeWidth={7} opacity={0.85} />
            {/* toropong (shuttle) di tangan kanan */}
            <g transform={`translate(${f(wR.x + 16)} ${f(wR.y + 8)}) rotate(-14)`}>
              <path d="M -34 0 Q 0 -13 38 0 Q 0 12 -34 0 Z"
                fill={props.silhouette ? pal.clothAccent : '#7A4E2C'} />
              <ellipse cx={2} cy={0} rx={15} ry={5.4} fill={props.silhouette ? pal.clothAccent : '#E8DCC2'} />
            </g>
          </g>
        );
      }
      case 'kain-merah': {
        const wave = Math.sin(t * 5.2 + seed) * 24 + windLocal.strength * 26 * windLocal.dir;
        const xL = Math.min(wL.x, wR.x) - 58;
        const xR = Math.max(wL.x, wR.x) + 74 + windLocal.strength * 40 * windLocal.dir;
        const topY = Math.min(wL.y, wR.y) - 88;
        const botY = Math.max(wL.y, wR.y) + 6;
        const midX = (xL + xR) / 2;
        return (
          <g>
            <path
              d={`M ${f(xL)} ${f(botY - 30)}
                  C ${f(xL + 30)} ${f(topY + 10 + wave)}, ${f(midX - 60)} ${f(topY + 34 - wave)}, ${f(midX + 30)} ${f(topY + 30 + wave * 0.6)}
                  C ${f(xR - 70)} ${f(topY + 26 - wave)}, ${f(xR - 16)} ${f(topY + 66 + wave)}, ${f(xR)} ${f(botY - 44)}
                  C ${f(xR - 60)} ${f(botY - 6 - wave * 0.7)}, ${f(midX + 40)} ${f(botY - 34 + wave)}, ${f(midX - 50)} ${f(botY - 12)}
                  C ${f(xL + 44)} ${f(botY + 4)}, ${f(xL + 8)} ${f(botY - 4)}, ${f(xL)} ${f(botY - 30)} Z`}
              fill={`url(#kain-${uid})`}
            />
            {!props.silhouette && [0.22, 0.45, 0.68].map((tt, i) => (
              <path key={i}
                d={`M ${f(lerp(xL, xR, tt))} ${f(botY - 22)} Q ${f(lerp(xL, xR, tt) + wave * (i - 1))} ${f((topY + botY) / 2)}, ${f(lerp(xL, xR, tt) + 14)} ${f(topY + 16)}`}
                fill="none" stroke="rgba(90,10,6,0.45)" strokeWidth={7} strokeLinecap="round" />
            ))}
            <path d={`M ${f(xL + 12)} ${f(topY + 34 + wave)} Q ${f(midX)} ${f(topY - 2)}, ${f(xR - 30)} ${f(topY + 44)}`}
              fill="none" stroke={props.silhouette ? pal.clothAccent : '#F07A5A'} strokeWidth={5}
              opacity={props.silhouette ? 1 : 0.7} strokeLinecap="round" />
          </g>
        );
      }
      default:
        return null;
    }
  })();

  const nearArmSide = sk.shoulderR.depth >= sk.shoulderL.depth ? 'R' : 'L';
  const farArmSide = nearArmSide === 'R' ? 'L' : 'R';
  const nearLegSide = sk.hipR.depth >= sk.hipL.depth ? 'R' : 'L';
  const farLegSide = nearLegSide === 'R' ? 'L' : 'R';

  const headYaw = clamp(YAW[angle] + pose.headTurn, 0, 180);
  const groundShadow = (props.groundShadow ?? true) && !pose.seated ? (
    <g opacity={props.silhouette ? 0.25 : 1}>
      <ellipse cx={keyDir * -46} cy={6} rx={150} ry={20}
        fill="rgba(10,14,20,0.34)" transform={`rotate(${keyDir * -4} 0 6)`} />
      <ellipse cx={0} cy={4} rx={104} ry={15} fill="rgba(8,10,16,0.5)" />
    </g>
  ) : null;

  return (
    <svg
      width={CHAR_VIEWBOX.w * scale}
      height={CHAR_VIEWBOX.h * scale}
      viewBox={`${CHAR_VIEWBOX.x} ${CHAR_VIEWBOX.y} ${CHAR_VIEWBOX.w} ${CHAR_VIEWBOX.h}`}
      style={{display: 'block', overflow: 'visible', ...props.style}}
      className={props.className}
      role="img"
      aria-label={kind}
    >
      <defs>
        <linearGradient id={`cloth-${uid}`} x1="0" y1="0" x2={rimSide > 0 ? '1' : '0'} y2="0.25">
          <stop offset="0%" stopColor={clothShadow} />
          <stop offset="58%" stopColor={pal.clothMain} />
          <stop offset="100%" stopColor={props.silhouette ? pal.clothMain : mix(pal.clothLight, keyColor, 0.18)} />
        </linearGradient>
        <linearGradient id={`kain-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={props.silhouette ? pal.clothAccent : '#D93A22'} />
          <stop offset="55%" stopColor={props.silhouette ? pal.clothAccent : '#B3231B'} />
          <stop offset="100%" stopColor={props.silhouette ? pal.clothAccent : '#7E140F'} />
        </linearGradient>
      </defs>
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        {groundShadow}
        {pose.prop === 'buntalan' && prop}
        {renderArm(farArmSide)}
        {renderLeg(farLegSide)}
        {kind === 'dayang' && renderLeg(nearLegSide)}
        {neck}
        {torsoCloth()}
        {skirt}
        {sash}
        {kind !== 'dayang' && renderLeg(nearLegSide)}
        {kind === 'dayang' && !pose.seated && (
          <>
            {/* kaki telanjang mengintip di bawah hem sinjang */}
            {[sk.ankleL, sk.ankleR].map((ankle, i) => (
              <g key={i} transform={`translate(${f(ankle.x)} ${f(ankle.y)})`}>
                <path d={footPath(spec.footLen, spec.ankleH, df)} fill={pal.skin} />
              </g>
            ))}
          </>
        )}
        {pose.prop === 'kain-merah' && prop}
        {pose.prop !== 'buntalan' && pose.prop !== 'kain-merah' && prop}
        <Head
          x={sk.headCenter.x} y={sk.headCenter.y}
          headW={spec.headW} jaw={spec.jaw} female={spec.female}
          hair={HAIR[kind]}
          yawDeg={headYaw}
          tiltDeg={pose.headTilt + idle.headMicro}
          pitchDeg={pose.headPitch}
          expression={expression}
          blink={blink}
          talking={props.talking ?? 0}
          talkPhase={frame * 0.55}
          palette={pal}
          keyDir={keyDir}
          keyColor={keyColor}
          rimColor={rimColor}
          shadowColor={shadowColor}
          shadowStrength={shadowStrength}
          flutter={flutter}
          windDir={windLocal.dir}
          uid={uid}
          silhouette={props.silhouette ?? false}
        />
        {renderArm(nearArmSide)}
      </g>
    </svg>
  );
};
