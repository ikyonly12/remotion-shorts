/**
 * KARTU KARAKTER 2,5D DI RUANG 3D RONDE 6 — manusia, jin 3 arketipe,
 * ayam, Tumang, burung, dan semua properti pegang menyatu di kartu ini.
 *
 * Tokoh digambar deterministik ke canvas texture (pose terkuantisasi +
 * cache LRU) lalu dipasang sebagai kartu alpha di posisi dunia nyata:
 * - cylindrical billboard: bidang kartu menghadap kamera mengelilingi
 *   sumbu Y tokoh, texture digambar pada viewYaw = yaw hadap − azimuth
 *   kamera, jadi sudut ¾/profil/belakang benar tanpa foreshortening
 *   ganda; parallax + oklusi depth sungguhan dari posisi 3D-nya;
 * - castShadow dari SILUET: customDepthMaterial (directional) +
 *   customDistanceMaterial (point light obor) dengan alphaTest —
 *   bayangan jatuh berbentuk tokoh, bukan persegi (pola src/core/cast.ts);
 * - receiveShadow: bayangan dunia jatuh ke kartu;
 * - shading sisi terang/gelap + rim dari rig cahaya shot (light.ts),
 *   material Lambert + emissiveMap supaya backlight tetap terbaca.
 *
 * Kontrak (R5-BRIEF): posisi dunia [x,y,z] y=permukaan kontak, yaw
 * hadap, pose/ekspresi/eyeline, rig cahaya shot. Sendi dunia per frame
 * diekspor lewat characterWorldJoints (joints.ts) / jointsRef.
 */
import React, {useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import type {Kind, Pose} from './skeleton';
import type {BodyOptions} from './body';
import type {Expression, Viseme} from './poses';
import {paintFigure, paintCacheKey, type PaintOptions} from './paint';
import {buildFigure} from './body';
import type {HeldPropSpec} from './props';
import {lightCardParams, type LightRig} from './light';
import {characterWorldJoints, DEFAULT_HEIGHT_M, type WorldJoints} from './joints';

export type {HeldPropSpec, HeldPropKind} from './props';

export type CharacterCardProps = BodyOptions & {
  /** Properti dipegang menyatu di kartu (socket + sandwich jari). */
  heldProps?: readonly HeldPropSpec[];
  kind: Kind;
  /** Posisi dunia meter; y = permukaan kontak (tanah/panggung/perahu). */
  position: [number, number, number];
  /** Yaw hadap derajat: 0 = +z, 90 = +x. */
  yawDeg: number;
  heightM?: number;
  pose: Pose;
  expression: Expression;
  viseme?: Viseme;
  eyeline?: {x: number; y: number};
  blink?: number;
  /** Rig cahaya shot (kontrak antar-worker). */
  lightRig: LightRig;
  silhouette?: boolean;
  /** Override posisi kamera bila scene mengatur kamera sesudah kartu. */
  cameraPosition?: [number, number, number];
  /** Diisi sendi dunia frame ini untuk gate grounding/kontak. */
  jointsRef?: React.MutableRefObject<WorldJoints | null>;
  /** 0..1 seberapa kuat cahaya scene menimpa shading kartu. */
  lightResponse?: number;
};

const PX_PER_H = 616; // resolusi texture per satuan tinggi tokoh
const CACHE_CAP = 192;
type CacheEntry = {tex: THREE.CanvasTexture; used: number};
const textureCache = new Map<string, CacheEntry>();
let useCounter = 0;

const textureFor = (
  opts: PaintOptions,
  figure: ReturnType<typeof buildFigure>,
): THREE.CanvasTexture => {
  const key = paintCacheKey(opts);
  const hit = textureCache.get(key);
  if (hit) {
    hit.used = ++useCounter;
    return hit.tex;
  }
  const b = figure.bounds;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(512, Math.min(1664,
    Math.round(PX_PER_H * (b.x1 - b.x0))));
  canvas.height = Math.max(512, Math.min(1536,
    Math.round(PX_PER_H * (b.y1 - b.y0))));
  const ctx = canvas.getContext('2d')!;
  paintFigure(ctx, canvas.width, canvas.height, opts, figure);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, {tex, used: ++useCounter});
  if (textureCache.size > CACHE_CAP) {
    let oldestKey: string | null = null;
    let oldest = Infinity;
    for (const [k, e] of textureCache) {
      if (e.used < oldest) { oldest = e.used; oldestKey = k; }
    }
    if (oldestKey) {
      textureCache.get(oldestKey)!.tex.dispose();
      textureCache.delete(oldestKey);
    }
  }
  return tex;
};

/** Statistik cache untuk laporan performa koordinator. */
export const characterTextureCacheStats = () => ({
  size: textureCache.size, cap: CACHE_CAP, pxPerH: PX_PER_H,
});

const norm180 = (deg: number) => ((deg + 540) % 360) - 180;

export const CharacterCard: React.FC<CharacterCardProps> = (props) => {
  const camera = useThree((s) => s.camera);
  const heightM = props.heightM ?? DEFAULT_HEIGHT_M[props.kind];
  const camPos = props.cameraPosition
    ?? [camera.position.x, camera.position.y, camera.position.z];
  const camAzimuth = Math.atan2(
    camPos[0] - props.position[0], camPos[2] - props.position[2],
  ) * 180 / Math.PI;
  const viewYaw = norm180(props.yawDeg - camAzimuth);

  const paintOpts: PaintOptions = {
    kind: props.kind,
    pose: props.pose,
    viewYaw,
    expression: props.expression,
    viseme: props.viseme,
    eyeline: props.eyeline,
    blink: props.blink,
    handL: props.handL,
    handR: props.handR,
    sleeveRolled: props.sleeveRolled,
    sarung: props.sarung,
    iketShift: props.iketShift,
    clothSway: props.clothSway,
    seed: props.seed,
    eyeGlow: props.eyeGlow,
    action: props.action,
    heldProps: props.heldProps,
    light: lightCardParams(props.lightRig, props.yawDeg),
    silhouette: props.silhouette,
  };
  const figure = buildFigure(props.kind, props.pose, viewYaw, paintOpts);
  const tex = textureFor(paintOpts, figure);

  const b = figure.bounds;
  const boundsKey = [b.x0, b.y0, b.x1, b.y1]
    .map((v) => Math.round(v / 0.05)).join(',');
  const mesh = useMemo(() => {
    const w = (b.x1 - b.x0) * heightM;
    const h = (b.y1 - b.y0) * heightM;
    const geo = new THREE.PlaneGeometry(w, h);
    // Pivot billboard terbatas = titik kontak kaki di tanah: kartu
    // hanya berputar mengelilingi sumbu Y lewat origin ini, tidak
    // pernah miring/terbalik mengikuti kamera.
    geo.translate((b.x0 + b.x1) / 2 * heightM, -(b.y0 + b.y1) / 2 * heightM, 0);
    const mat = new THREE.MeshLambertMaterial({
      // Cutout opak: alphaTest + depthWrite, tanpa transparansi urut.
      alphaTest: 0.5, transparent: false, depthWrite: true,
      side: THREE.DoubleSide,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.34,
    });
    const depth = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5, side: THREE.DoubleSide,
    });
    const distance = new THREE.MeshDistanceMaterial({
      alphaTest: 0.5, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.customDepthMaterial = depth;
    m.customDistanceMaterial = distance;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
    // Geometri mengikuti bounds figur terkuantisasi (kain/papan muat).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heightM, boundsKey]);

  const lastTex = useRef<THREE.CanvasTexture | null>(null);
  if (lastTex.current !== tex) {
    lastTex.current = tex;
    const mat = mesh.material as THREE.MeshLambertMaterial;
    mat.map = tex;
    mat.emissiveMap = tex;
    mat.emissiveIntensity = 0.42 - (props.lightResponse ?? 0.5) * 0.24;
    mat.needsUpdate = true;
    (mesh.customDepthMaterial as THREE.MeshDepthMaterial).map = tex;
    (mesh.customDepthMaterial as THREE.MeshDepthMaterial).needsUpdate = true;
    (mesh.customDistanceMaterial as THREE.MeshDistanceMaterial).map = tex;
    (mesh.customDistanceMaterial as THREE.MeshDistanceMaterial).needsUpdate = true;
  }
  mesh.position.set(props.position[0], props.position[1], props.position[2]);
  mesh.rotation.set(0, camAzimuth * Math.PI / 180, 0);

  if (props.jointsRef) {
    props.jointsRef.current = characterWorldJoints(
      props.kind, props.pose, props.position, props.yawDeg, heightM,
    );
  }

  return <primitive object={mesh} />;
};
