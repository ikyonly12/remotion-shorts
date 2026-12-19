/**
 * RONDE 5 — STAGE: kanvas Three, kamera deterministik, subtitle zona
 * aman, dan properti aksi bersama (jin, kain merah, ayam, Tumang, peta
 * relief, angin/partikel). Staging per shot ada di scenes.tsx.
 *
 * Keputusan motion blur (Bagian 5.3): akumulasi subframe penuh
 * (subframePoses 3-4x render) TIDAK dipakai — biaya render naik 3-4x
 * dan bukti still/pasangan shot butuh ketajaman untuk dinilai user.
 * Shutter 180 didekati hanya pada properti tercepat (kain kibasan,
 * perahu tendangan) lewat salinan ghost fase +/-0,5 frame. Kamera dan
 * wajah tetap tajam; gerak kamera sendiri sudah halus (spline+spring).
 *
 * Tanah: SATU sumber = world/terrain.ts (grounding mengimpornya;
 * pengecualian permukaan kontak = top box tepas pondok DECK.topYM).
 * TerrainMesh LocationSet segments=110 terlalu kasar di area menapak
 * (sol tepi-danau melayang +14,567 mm di atas segitiga mesh) dan
 * LocationSet tidak menerima prop segments/patch — jadi scene
 * memasang TerrainPatch padat sesuai TERRAIN_PATCH_CONTRACT grounding
 * di atasnya (kebutuhan ubah world dilaporkan ke koordinator).
 */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import type {CameraPose} from './camera';
import type {Shot} from './shots';
import {cameraPoseAt} from './camera';
import {
  groundHeightAt,
  locationById,
  mulberry32,
  pigmentMaterial,
  rigForShot,
  type LocationId,
  type ShotLightRig,
} from './world';
import {
  groundHeightAt as contactHeightAt,
  sampleTerrainGrid,
  TERRAIN_PATCH_CONTRACT,
  type GroundingAlias,
  type LocationId as GroundingLocationId,
} from './grounding';
import type {LightRig} from './character';
import {BEATS} from '../timing';

export type V3 = [number, number, number];

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Kemajuan halus 0..1 antara frame a..b (boleh frame pecahan). */
export const seg = (frame: number, a: number, b: number): number => {
  const t = clamp01((frame - a) / Math.max(1, b - a));
  return t * t * (3 - 2 * t);
};
export const pulse = (frame: number, a: number, b: number): number =>
  Math.sin(seg(frame, a, b) * Math.PI);

/** Tinggi terrain visual (world/terrain.ts) di (x,z). */
export const gy = (loc: LocationId, x: number, z: number): number =>
  groundHeightAt(x, z, loc);

/**
 * Tinggi permukaan KONTAK staging: terrain world, kecuali rect dek
 * tepas pondok = DECK.topYM (0,969580 m). Pakai ini untuk y tokoh.
 */
export const contactY = (loc: LocationId, x: number, z: number): number =>
  contactHeightAt(loc, x, z);

/**
 * Patch mesh tanah padat area menapak (TERRAIN_PATCH_CONTRACT).
 * Vertex menyampel fungsi terrain yang sama dengan IK/kontak pada
 * step kontrak, digambar di atas TerrainMesh kasar LocationSet
 * (polygonOffset memenangkan depth test; geometri persis di fungsi).
 */
export const TerrainPatch: React.FC<{
  location: GroundingLocationId;
  /** Palet warna lokasi dunia untuk vertex color. */
  paletteLocation: LocationId;
  bounds?: {minX: number; maxX: number; minZ: number; maxZ: number};
  stepM?: number;
}> = ({location, paletteLocation, bounds, stepM}) => {
  const contract =
    location in TERRAIN_PATCH_CONTRACT
      ? TERRAIN_PATCH_CONTRACT[location as GroundingAlias]
      : undefined;
  const b = bounds ?? contract?.bounds ?? {minX: -4, maxX: 4, minZ: -4, maxZ: 4};
  const step = stepM ?? contract?.maxStepM ?? 0.2;
  const geometry = useMemo(() => {
    const grid = sampleTerrainGrid(location, b, step);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(grid.positions, 3),
    );
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(grid.normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(grid.uvs, 2));
    geo.setIndex(grid.indices);
    const palette = locationById(paletteLocation).groundPalette;
    const low = new THREE.Color(palette[0]);
    const mid = new THREE.Color(palette[1]);
    const high = new THREE.Color(palette[2]);
    const tmp = new THREE.Color();
    let mn = Infinity;
    let mx = -Infinity;
    for (let i = 1; i < grid.positions.length; i += 3) {
      mn = Math.min(mn, grid.positions[i]);
      mx = Math.max(mx, grid.positions[i]);
    }
    const colors = new Float32Array((grid.positions.length / 3) * 3);
    for (let i = 0; i < grid.positions.length / 3; i++) {
      const t = mx > mn ? (grid.positions[i * 3 + 1] - mn) / (mx - mn) : 0.5;
      if (t < 0.5) tmp.copy(low).lerp(mid, t * 2);
      else tmp.copy(mid).lerp(high, (t - 0.5) * 2);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, paletteLocation, b.minX, b.maxX, b.minZ, b.maxZ, step]);
  const material = useMemo(() => {
    const m = pigmentMaterial('#FFFFFF', {
      kind: 'earth',
      seed: 21,
      repeat: [1 / 3, 1 / 3], // uv patch = meter dunia; tile tiap 3 m
      vertexColors: true,
    });
    m.polygonOffset = true;
    m.polygonOffsetFactor = -2;
    m.polygonOffsetUnits = -2;
    return m;
  }, []);
  return <mesh geometry={geometry} material={material} receiveShadow />;
};

/**
 * Adaptasi rig world -> rig kartu karakter.
 * Konvensi azimuth BEDA antar-worker: world 0=timur/90=utara,
 * character/light.ts 0=utara/90=timur. Arah fisik sama bila
 * azKarakter = 90 - azWorld. Tanpa adaptasi ini shading kartu
 * berputar 90 derajat dari bayangan shadow map-nya.
 */
export const adaptRig = (rig: ShotLightRig): LightRig => ({
  key: {...rig.key, azimuthDeg: 90 - rig.key.azimuthDeg},
  fill: rig.fill,
  rim: rig.rim,
  practicals: rig.practicals.map((p) => ({
    pos: [p.pos[0], p.pos[1], p.pos[2]] as V3,
    color: p.color,
    intensity: p.intensity,
    radius: p.radius,
  })),
});

export const R5_SAFE = {
  universal: {x0: 90, x1: 990, y0: 260, y1: 1660},
  subtitle: {x0: 90, x1: 984, y0: 1200, y1: 1600},
} as const;

export const assertPortrait = (width: number, height: number): void => {
  if (width !== 1080 || height !== 1920 || width >= height) {
    throw new Error(
      `[R5 FORMAT] Kanvas ${width}x${height} bukan portrait mutlak 1080x1920. Render dihentikan.`,
    );
  }
};

/* ------------------------------------------------------------------ */
/* Kamera + kanvas                                                     */
/* ------------------------------------------------------------------ */

export const CameraRig: React.FC<{pose: CameraPose}> = ({pose}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
    camera.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      cam.fov = pose.fov;
      cam.near = 0.08;
      cam.far = 900; // kubah langit r380 + cakram 340 wajib masuk
      cam.updateProjectionMatrix();
    }
  }, [camera, pose]);
  return null;
};

/** Pose kamera shot pada frame relatif (deterministik, tanpa clock). */
export const shotPose = (shot: Shot, frame: number): CameraPose =>
  cameraPoseAt(shot.camera, frame, shot.duration);

export const StageCanvas: React.FC<{
  shot: Shot;
  frame: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({shot, frame, opacity = 1, children}) => {
  const rig = rigForShot(shot.id);
  const pose = shotPose(shot, frame);
  return (
    <AbsoluteFill style={{backgroundColor: rig.sky[0], opacity}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="soft"
        gl={{antialias: true, toneMappingExposure: 1.05}}
        camera={{fov: pose.fov, near: 0.08, far: 900}}
      >
        <CameraRig pose={pose} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Subtitle panel zona aman (x90-984, y1200-1600, maks 2 baris)        */
/* ------------------------------------------------------------------ */

type Phrase = {text: string; startFrame: number; endFrame: number};
const PHRASES: Phrase[] = BEATS.flatMap((beat) =>
  beat.phrases.map((p, i) => ({
    text: p.text,
    startFrame: Math.round(p.startSec * 30),
    endFrame: Math.round((beat.phrases[i + 1]?.startSec ?? p.endSec + 0.15) * 30),
  })),
);

const splitTwoLines = (text: string): string[] => {
  if (text.length <= 27) return [text];
  const words = text.split(' ');
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    if (Math.abs(a - b) < bestDiff) {
      bestDiff = Math.abs(a - b);
      best = i;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
};

export const SubtitleR5: React.FC<{absoluteFrame: number}> = ({absoluteFrame}) => {
  const phrase = PHRASES.find(
    (p) => absoluteFrame >= p.startFrame - 2 && absoluteFrame < p.endFrame + 2,
  );
  if (!phrase) return null;
  const fadeIn = clamp01((absoluteFrame - (phrase.startFrame - 2)) / 4);
  const fadeOut = clamp01((phrase.endFrame + 2 - absoluteFrame) / 4);
  const opacity = Math.min(fadeIn, fadeOut);
  const lines = splitTwoLines(phrase.text);
  return (
    <div
      style={{
        position: 'absolute',
        left: R5_SAFE.subtitle.x0,
        width: R5_SAFE.subtitle.x1 - R5_SAFE.subtitle.x0,
        top: 1330,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 80,
      }}
    >
      <div
        style={{
          opacity,
          maxWidth: '100%',
          textAlign: 'center',
          fontFamily: "'EB Garamond', Georgia, serif",
          fontWeight: 700,
          fontSize: 56,
          lineHeight: 1.18,
          color: '#F7EFDA',
          background: 'rgba(10,14,12,0.44)',
          borderRadius: 20,
          padding: '10px 34px 14px',
          textShadow: '0 2px 8px rgba(0,0,0,0.85)',
        }}
      >
        {lines.map((line, i) => (
          <div key={i} style={{whiteSpace: 'nowrap'}}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Tekstur lembut bersama (sprite asap/kabut/glow/daun foreground)     */
/* ------------------------------------------------------------------ */

const softTexture = (kind: 'dot' | 'leaf'): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  if (kind === 'dot') {
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.38)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    // gumpalan daun tak fokus: elips-elips lembut bertumpuk
    const rand = mulberry32(4242);
    for (let i = 0; i < 46; i++) {
      const x = 40 + rand() * 176;
      const y = 40 + rand() * 176;
      const r = 22 + rand() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      const shade = 0.35 + rand() * 0.5;
      g.addColorStop(0, `rgba(255,255,255,${shade})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};
let dotTex: THREE.CanvasTexture | null = null;
let leafTex: THREE.CanvasTexture | null = null;
const getDot = (): THREE.CanvasTexture => (dotTex ??= softTexture('dot'));
const getLeaf = (): THREE.CanvasTexture => (leafTex ??= softTexture('leaf'));

export const GlowSprite: React.FC<{
  position: V3;
  scale: number;
  color: string;
  opacity: number;
}> = ({position, scale, color, opacity}) => (
  <sprite position={position} scale={[scale, scale, 1]} renderOrder={6}>
    <spriteMaterial
      map={getDot()}
      color={color}
      transparent
      opacity={opacity}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
      fog={false}
    />
  </sprite>
);

/* ------------------------------------------------------------------ */
/* Dunia bergerak: rumput angin, daun, kunang, asap, kabut, burung     */
/* ------------------------------------------------------------------ */

export const GrassField: React.FC<{
  center: V3;
  radius?: number;
  count?: number;
  seed?: number;
  frame: number;
  windAmp?: number;
  heightScale?: number;
  ground: (x: number, z: number) => number;
  colors?: readonly [string, string];
}> = ({
  center,
  radius = 5,
  count = 260,
  seed = 5,
  frame,
  windAmp = 1,
  heightScale = 1,
  ground,
  colors = ['#3E5F43', '#7C8B57'],
}) => {
  const geometry = useMemo(() => {
    const rand = mulberry32(seed * 104729);
    const positions: number[] = [];
    const cols: number[] = [];
    const indices: number[] = [];
    const cA = new THREE.Color(colors[0]);
    const cB = new THREE.Color(colors[1]);
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * radius;
      const x = center[0] + Math.cos(a) * r;
      const z = center[2] + Math.sin(a) * r * 0.72;
      const y = ground(x, z);
      if (y < -0.3) continue; // jangan tumbuh di air
      const h = (0.22 + rand() * 0.3) * heightScale;
      const lean = (rand() - 0.5) * 0.16;
      const w = 0.016 + rand() * 0.014;
      const dirA = rand() * Math.PI;
      const dx = Math.cos(dirA) * w;
      const dz = Math.sin(dirA) * w;
      const base = positions.length / 3;
      positions.push(
        x - dx, y, z - dz,
        x + dx, y, z + dz,
        x + lean, y + h, z + lean * 0.4,
      );
      tmp.copy(cA).lerp(cB, rand());
      for (let k = 0; k < 3; k++) cols.push(tmp.r, tmp.g, tmp.b);
      indices.push(base, base + 1, base + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, count, radius]);
  const rock = Math.sin(frame * 0.14 + seed) * 0.016 * windAmp;
  const rockX = Math.sin(frame * 0.11 + seed * 2.3) * 0.01 * windAmp;
  return (
    <group position={[center[0], 0, center[2]]} rotation={[rockX, 0, rock]}>
      <mesh
        geometry={geometry}
        position={[-center[0], 0, -center[2]]}
        receiveShadow
      >
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={1} />
      </mesh>
    </group>
  );
};

const pointsGeometry = (positions: Float32Array): THREE.BufferGeometry => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geo;
};

export const LeafDrift: React.FC<{
  center: V3;
  frame: number;
  wind: readonly [number, number];
  count?: number;
  seed?: number;
  color?: string;
  size?: number;
  opacity?: number;
  spread?: number;
}> = ({
  center,
  frame,
  wind,
  count = 42,
  seed = 7,
  color = '#8FA86B',
  size = 0.085,
  opacity = 0.75,
  spread = 7,
}) => {
  const positions = useMemo(() => {
    const rand = mulberry32(seed * 31337);
    const out = new Float32Array(count * 3);
    const windLen = Math.hypot(wind[0], wind[1]) || 1;
    for (let i = 0; i < count; i++) {
      const bx = (rand() - 0.5) * spread;
      const by = rand() * 2.6;
      const bz = (rand() - 0.5) * spread * 0.7;
      const speed = 0.55 + rand() * 0.7;
      const travel = ((frame * speed * 0.045 + rand() * spread) % spread) - spread / 2;
      out[i * 3] =
        center[0] + bx * 0.4 + (wind[0] / windLen) * travel +
        Math.sin(frame * 0.16 + i * 2.1) * 0.14;
      out[i * 3 + 1] =
        center[1] + by + Math.sin(frame * 0.21 + i * 1.7) * 0.18 - travel * 0.03;
      out[i * 3 + 2] =
        center[2] + bz + (wind[1] / windLen) * travel * 0.6 +
        Math.cos(frame * 0.13 + i) * 0.12;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count, seed]);
  return (
    <points geometry={pointsGeometry(positions)} frustumCulled={false}>
      <pointsMaterial
        map={getDot()}
        color={color}
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};

export const Fireflies: React.FC<{
  center: V3;
  frame: number;
  count?: number;
  seed?: number;
  spread?: number;
}> = ({center, frame, count = 26, seed = 11, spread = 9}) => {
  const positions = useMemo(() => {
    const rand = mulberry32(seed * 65599);
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const bx = (rand() - 0.5) * spread;
      const by = 0.4 + rand() * 1.9;
      const bz = (rand() - 0.5) * spread * 0.6;
      out[i * 3] = center[0] + bx + Math.sin(frame * 0.05 + i * 2.4) * 0.5;
      out[i * 3 + 1] = center[1] + by + Math.sin(frame * 0.09 + i * 1.9) * 0.22;
      out[i * 3 + 2] = center[2] + bz + Math.cos(frame * 0.04 + i * 3.1) * 0.4;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count, seed]);
  const glow = 0.55 + 0.35 * Math.sin(frame * 0.22 + seed);
  return (
    <points geometry={pointsGeometry(positions)} frustumCulled={false} renderOrder={7}>
      <pointsMaterial
        map={getDot()}
        color="#DCE89A"
        size={0.075}
        transparent
        opacity={glow}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};

export const SmokeColumn: React.FC<{
  position: V3;
  frame: number;
  wind?: readonly [number, number];
  height?: number;
  color?: string;
  opacity?: number;
  seed?: number;
}> = ({
  position,
  frame,
  wind = [0.2, 0.6],
  height = 2.8,
  color = '#9AA4AC',
  opacity = 0.16,
  seed = 3,
}) => (
  <group>
    {Array.from({length: 9}, (_, i) => {
      const t = ((frame * 0.011 + i / 9 + seed * 0.13) % 1 + 1) % 1;
      const sway = Math.sin(frame * 0.07 + i * 1.8 + seed) * 0.14 * t;
      return (
        <sprite
          key={i}
          position={[
            position[0] + wind[0] * t * height * 0.55 + sway,
            position[1] + t * height,
            position[2] + wind[1] * t * height * 0.55,
          ]}
          scale={[0.45 + t * 1.5, 0.4 + t * 1.25, 1]}
          renderOrder={5}
        >
          <spriteMaterial
            map={getDot()}
            color={color}
            transparent
            opacity={opacity * (1 - t) * Math.min(1, t * 6)}
            depthWrite={false}
          />
        </sprite>
      );
    })}
  </group>
);

export const MistBand: React.FC<{
  center: V3;
  frame: number;
  width?: number;
  opacity?: number;
  color?: string;
  seed?: number;
}> = ({center, frame, width = 16, opacity = 0.15, color = '#DCE6DC', seed = 4}) => (
  <group>
    {Array.from({length: 6}, (_, i) => {
      const drift = Math.sin(frame * 0.008 + i * 1.9 + seed) * width * 0.16;
      return (
        <sprite
          key={i}
          position={[
            center[0] + (i - 2.5) * width * 0.3 + drift,
            center[1] + Math.sin(i * 2.7 + seed) * 0.35,
            center[2] + Math.cos(i * 1.6) * 1.6,
          ]}
          scale={[width * 0.55, width * 0.11, 1]}
          renderOrder={4}
        >
          <spriteMaterial
            map={getDot()}
            color={color}
            transparent
            opacity={opacity}
            depthWrite={false}
          />
        </sprite>
      );
    })}
  </group>
);

export const CloudPuffs: React.FC<{
  center: V3;
  frame: number;
  count?: number;
  seed?: number;
  opacity?: number;
}> = ({center, frame, count = 7, seed = 6, opacity = 0.42}) => (
  <group>
    {Array.from({length: count}, (_, i) => {
      const rand = mulberry32(seed * 8191 + i * 131);
      const bx = (rand() - 0.5) * 90;
      const by = rand() * 9;
      const bz = (rand() - 0.5) * 46;
      const drift = ((frame * 0.02 * (0.6 + rand())) % 24) - 12;
      return (
        <sprite
          key={i}
          position={[center[0] + bx + drift, center[1] + by, center[2] + bz]}
          scale={[15 + rand() * 16, 3.4 + rand() * 2.6, 1]}
          renderOrder={2}
        >
          <spriteMaterial
            map={getDot()}
            color="#F2EDE0"
            transparent
            opacity={opacity}
            depthWrite={false}
            fog={false}
          />
        </sprite>
      );
    })}
  </group>
);

export const Birds: React.FC<{
  frame: number;
  from: V3;
  to: V3;
  startFrame?: number;
  endFrame?: number;
  count?: number;
  color?: string;
  scale?: number;
}> = ({
  frame,
  from,
  to,
  startFrame = 0,
  endFrame = 90,
  count = 3,
  color = '#2A3438',
  scale = 1,
}) => {
  const t = clamp01((frame - startFrame) / Math.max(1, endFrame - startFrame));
  if (t <= 0 || t >= 1) return null;
  return (
    <group>
      {Array.from({length: count}, (_, i) => {
        const lag = i * 0.045;
        const tt = clamp01(t - lag);
        const x = lerp(from[0], to[0], tt) + (i - 1) * 0.9 * scale;
        const y =
          lerp(from[1], to[1], tt) + Math.sin(tt * Math.PI) * 1.2 + (i % 2) * 0.5 * scale;
        const z = lerp(from[2], to[2], tt) - i * 0.7 * scale;
        const flap = Math.sin(frame * 0.55 + i * 1.8) * 0.65;
        const yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
        return (
          <group key={i} position={[x, y, z]} rotation={[0, yaw, 0]} scale={scale}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.22, 0, 0]} rotation={[0, 0, s * flap]}>
                <planeGeometry args={[0.46, 0.13]} />
                <meshBasicMaterial color={color} side={THREE.DoubleSide} fog={false} />
              </mesh>
            ))}
            <mesh>
              <sphereGeometry args={[0.07, 8, 6]} />
              <meshBasicMaterial color={color} fog={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const RippleRings: React.FC<{
  position: V3;
  frame: number;
  maxRadius?: number;
  color?: string;
  seed?: number;
}> = ({position, frame, maxRadius = 1.6, color = '#B9CBD8', seed = 2}) => (
  <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
    {Array.from({length: 4}, (_, i) => {
      const t = ((frame * 0.014 + i / 4 + seed * 0.21) % 1 + 1) % 1;
      const r = 0.15 + t * maxRadius;
      return (
        <mesh key={i} scale={[r, r, 1]} renderOrder={3}>
          <ringGeometry args={[0.92, 1, 40]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.34 * (1 - t)}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      );
    })}
  </group>
);

export const DustBurst: React.FC<{
  origin: V3;
  frame: number;
  startFrame: number;
  count?: number;
  color?: string;
  power?: number;
}> = ({origin, frame, startFrame, count = 70, color = '#C9B490', power = 1}) => {
  const dt = (frame - startFrame) / 30;
  const positions = useMemo(() => {
    const rand = mulberry32(97531);
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const speed = (0.7 + rand() * 2.1) * power;
      const vy = (0.8 + rand() * 2.4) * power;
      const t = Math.max(0, dt);
      out[i * 3] = origin[0] + Math.cos(a) * speed * t * 0.72;
      out[i * 3 + 1] = Math.max(origin[1] - 0.4, origin[1] + vy * t - 4.4 * t * t);
      out[i * 3 + 2] = origin[2] + Math.sin(a) * speed * t * 0.72;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count]);
  if (dt < 0 || dt > 1.6) return null;
  return (
    <points geometry={pointsGeometry(positions)} frustumCulled={false} renderOrder={6}>
      <pointsMaterial
        map={getDot()}
        color={color}
        size={0.11}
        transparent
        opacity={0.55 * (1 - dt / 1.6)}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};

/** Daun foreground HANYA tepi frame (dihitung dari jangkar kamera shot). */
export const ForegroundLeaves: React.FC<{
  shot: Shot;
  frame: number;
  tint?: string;
  sides?: readonly ('left' | 'right')[];
  opacity?: number;
}> = ({shot, frame, tint = '#2F4F3A', sides = ['left', 'right'], opacity = 0.82}) => {
  const pose0 = shotPose(shot, 0);
  const cam = pose0.position;
  const look = pose0.lookAt;
  const fwdRaw: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const fl = Math.hypot(...fwdRaw) || 1;
  const fwd: V3 = [fwdRaw[0] / fl, fwdRaw[1] / fl, fwdRaw[2] / fl];
  const rightRaw: V3 = [-fwd[2], 0, fwd[0]]; // fwd x up: timur di kanan
  const rl = Math.hypot(rightRaw[0], rightRaw[2]) || 1;
  const right: V3 = [rightRaw[0] / rl, 0, rightRaw[2] / rl];
  const dist = Math.min(2.4, fl * 0.52);
  const halfW = Math.tan(((pose0.fov / 2) * Math.PI) / 180) * dist * (1080 / 1920);
  const sway = Math.sin(frame * 0.09) * 0.03;
  return (
    <group>
      {sides.map((side, si) => {
        const s = side === 'left' ? -1 : 1;
        const cx = cam[0] + fwd[0] * dist + right[0] * s * (halfW + dist * 0.16);
        const cy = cam[1] + fwd[1] * dist - dist * 0.34;
        const cz = cam[2] + fwd[2] * dist + right[2] * s * (halfW + dist * 0.16);
        const yaw = Math.atan2(cam[0] - cx, cam[2] - cz);
        return (
          <mesh
            key={side}
            position={[cx + sway * s, cy, cz]}
            rotation={[0.12, yaw, s * (0.35 + sway) + si * 0.2]}
            renderOrder={8}
          >
            <planeGeometry args={[dist * 0.95, dist * 0.95]} />
            <meshBasicMaterial
              map={getLeaf()}
              color={tint}
              transparent
              opacity={opacity}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const GodRayShaft: React.FC<{
  position: V3;
  rotationZ?: number;
  length?: number;
  width?: number;
  frame: number;
  opacity?: number;
}> = ({position, rotationZ = 0.62, length = 5.5, width = 1.5, frame, opacity = 0.16}) => {
  const flicker = opacity * (0.85 + 0.15 * Math.sin(frame * 0.07));
  return (
    <group position={position} rotation={[0, 0.35, rotationZ]}>
      {[0, 0.55, -0.5].map((off, i) => (
        <mesh key={i} position={[off, 0, i * 0.12]} renderOrder={5}>
          <planeGeometry args={[width * (1 - i * 0.22), length]} />
          <meshBasicMaterial
            map={getDot()}
            color="#F2D98C"
            transparent
            opacity={flicker * (1 - i * 0.28)}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Pembungkus opacity untuk ghost/morph (material instans sendiri). */
export const FadingGroup: React.FC<{
  opacity: number;
  position?: V3;
  rotation?: V3;
  scale?: number;
  children: React.ReactNode;
}> = ({opacity, position, rotation, scale = 1, children}) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          const mat = m as THREE.MeshStandardMaterial;
          mat.transparent = opacity < 0.999;
          mat.opacity = opacity;
          mat.depthWrite = opacity > 0.6;
        }
      }
    });
  }, [opacity]);
  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      {children}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Jin / makhluk halus: siluet kartu-3D kecil berpendar                */
/* ------------------------------------------------------------------ */

export type JinMode = 'angkut' | 'dorong' | 'palu' | 'buyak' | 'diam';

export const JinFigure: React.FC<{
  position: V3;
  yawDeg: number;
  frame: number;
  mode?: JinMode;
  seed?: number;
  heightM?: number;
}> = ({position, yawDeg, frame, mode = 'angkut', seed = 1, heightM = 2.05}) => {
  const mats = useMemo(
    () => ({
      robe: pigmentMaterial('#26343E', {kind: 'cloth', seed: 61 + seed}),
      robeDark: pigmentMaterial('#1B262E', {kind: 'cloth', seed: 62 + seed}),
      skin: pigmentMaterial('#3A4A44', {kind: 'pigment', seed: 63 + seed}),
    }),
    [seed],
  );
  const walk = mode === 'angkut' || mode === 'dorong' || mode === 'buyak';
  const bob = walk
    ? Math.abs(Math.sin(frame * 0.32 + seed * 2.2)) * 0.055
    : Math.sin(frame * 0.08 + seed) * 0.02;
  const sway = Math.sin(frame * (walk ? 0.32 : 0.07) + seed * 1.7) * (walk ? 0.05 : 0.02);
  const hammer = mode === 'palu' ? Math.sin(frame * 0.62 + seed) : 0;
  const armSwing = walk ? Math.sin(frame * 0.32 + seed * 2.2) * 0.5 : 0;
  const armL =
    mode === 'angkut'
      ? -2.5
      : mode === 'dorong'
        ? -1.25 + armSwing * 0.12
        : mode === 'palu'
          ? -0.7 + hammer * 0.55
          : -0.25 + armSwing;
  const armR =
    mode === 'angkut'
      ? -2.35
      : mode === 'dorong'
        ? -1.25 - armSwing * 0.12
        : mode === 'palu'
          ? -1.5 + hammer * 0.8
          : -0.25 - armSwing;
  const s = heightM / 2.05;
  return (
    <group
      position={[position[0], position[1] + bob, position[2]]}
      rotation={[0, (yawDeg * Math.PI) / 180, sway]}
      scale={s}
    >
      {/* halo rim makhluk halus */}
      <mesh position={[0, 0.92, -0.03]} renderOrder={3}>
        <cylinderGeometry args={[0.3, 0.52, 1.86, 12, 1, true]} />
        <meshBasicMaterial
          color="#7FB8A8"
          transparent
          opacity={0.13}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* jubah meruncing, ujung melayang di atas tanah */}
      <mesh position={[0, 0.95, 0]} material={mats.robe} castShadow receiveShadow>
        <cylinderGeometry args={[0.21, 0.46, 1.72, 14]} />
      </mesh>
      <mesh position={[0, 1.52, 0]} material={mats.robeDark} castShadow>
        <sphereGeometry args={[0.27, 14, 10]} />
      </mesh>
      {/* kepala + mata berpendar (beda warna dari kunang-kunang) */}
      <mesh position={[0, 1.86, 0.02]} material={mats.skin} castShadow>
        <sphereGeometry args={[0.165, 16, 12]} />
      </mesh>
      {[-0.062, 0.062].map((x) => (
        <mesh key={x} position={[x, 1.89, 0.155]}>
          <sphereGeometry args={[0.021, 8, 6]} />
          <meshBasicMaterial color="#A8E8D8" toneMapped={false} fog={false} />
        </mesh>
      ))}
      {/* lengan panjang kurus */}
      {[
        {side: -1, rot: armL},
        {side: 1, rot: armR},
      ].map(({side, rot}) => (
        <group key={side} position={[side * 0.24, 1.56, 0]} rotation={[rot, 0, side * 0.16]}>
          <mesh position={[0, -0.34, 0]} material={mats.robeDark} castShadow>
            <cylinderGeometry args={[0.055, 0.04, 0.68, 8]} />
          </mesh>
          <mesh position={[0, -0.72, 0]} material={mats.skin} castShadow>
            <sphereGeometry args={[0.062, 10, 8]} />
          </mesh>
        </group>
      ))}
      <GlowSprite position={[0, 1.1, 0]} scale={1.15} color="#5E8A7E" opacity={0.1} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Properti aksi kecil                                                 */
/* ------------------------------------------------------------------ */

export const PlankProp: React.FC<{
  position: V3;
  rotation?: V3;
  length?: number;
}> = ({position, rotation = [0, 0, 0], length = 3.4}) => {
  const mat = useMemo(
    () => pigmentMaterial('#8A6A42', {kind: 'wood', seed: 71, repeat: [3, 1]}),
    [],
  );
  return (
    <mesh position={position} rotation={rotation} material={mat} castShadow receiveShadow>
      <boxGeometry args={[length, 0.09, 0.34]} />
    </mesh>
  );
};

export const StoneProp: React.FC<{
  position: V3;
  radius?: number;
  rotation?: V3;
}> = ({position, radius = 0.55, rotation = [0, 0, 0]}) => {
  const mat = useMemo(() => pigmentMaterial('#7A7D74', {kind: 'stone', seed: 72}), []);
  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={[1.2, 0.85, 1]}
      material={mat}
      castShadow
      receiveShadow
    >
      <icosahedronGeometry args={[radius, 1]} />
    </mesh>
  );
};

export const LogProp: React.FC<{
  position: V3;
  rotation?: V3;
  length?: number;
  radius?: number;
}> = ({position, rotation = [0, 0, Math.PI / 2], length = 4.2, radius = 0.3}) => {
  const mat = useMemo(
    () => pigmentMaterial('#5A4230', {kind: 'wood', seed: 73, repeat: [4, 1]}),
    [],
  );
  return (
    <mesh position={position} rotation={rotation} material={mat} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius * 1.08, length, 10]} />
    </mesh>
  );
};

export const FlowerProp: React.FC<{
  position: V3;
  frame: number;
  scale?: number;
}> = ({position, frame, scale = 1}) => {
  const sway = Math.sin(frame * 0.3) * 0.05;
  const stemMat = useMemo(() => pigmentMaterial('#3E5F43', {kind: 'canopy', seed: 74}), []);
  const petalMat = useMemo(() => pigmentMaterial('#E8A8B8', {kind: 'cloth', seed: 75}), []);
  const coreMat = useMemo(() => pigmentMaterial('#E8C86B', {kind: 'pigment', seed: 76}), []);
  return (
    <group position={position} rotation={[sway, 0.4, sway * 1.4]} scale={scale}>
      <mesh position={[0, 0.16, 0]} material={stemMat} castShadow>
        <cylinderGeometry args={[0.012, 0.016, 0.34, 6]} />
      </mesh>
      <mesh position={[0.05, 0.12, 0]} rotation={[0, 0, -0.7]} material={stemMat}>
        <sphereGeometry args={[0.055, 8, 6]} />
      </mesh>
      <group position={[0, 0.37, 0]} rotation={[0.5, 0, 0]}>
        {Array.from({length: 7}, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0]}
              scale={[1, 0.55, 0.35]}
              rotation={[0, 0, a]}
              material={petalMat}
              castShadow
            >
              <sphereGeometry args={[0.062, 10, 8]} />
            </mesh>
          );
        })}
        <mesh position={[0, 0, 0.025]} material={coreMat}>
          <sphereGeometry args={[0.042, 10, 8]} />
        </mesh>
      </group>
    </group>
  );
};

export const BowProp: React.FC<{
  position: V3;
  yawDeg: number;
  frame: number;
  scale?: number;
  draw?: number;
}> = ({position, yawDeg, frame, scale = 1, draw = 0.6}) => {
  const woodMat = useMemo(() => pigmentMaterial('#6E4E33', {kind: 'wood', seed: 77}), []);
  const tremble = Math.sin(frame * 0.5) * 0.006 * draw;
  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const y = (t - 0.5) * 1.25;
      const x = Math.sin(t * Math.PI) * 0.17;
      pts.push(new THREE.Vector3(x, y, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.021, 6);
  }, []);
  return (
    <group
      position={[position[0] + tremble, position[1], position[2]]}
      rotation={[0, (yawDeg * Math.PI) / 180, 0.06]}
      scale={scale}
    >
      <mesh geometry={curve} material={woodMat} castShadow />
      {/* tali: dua segmen ke titik tarik */}
      {[-1, 1].map((s) => {
        const from = new THREE.Vector3(0, s * 0.62, 0);
        const to = new THREE.Vector3(-0.1 - draw * 0.22, 0, 0);
        const mid = from.clone().add(to).multiplyScalar(0.5);
        const len = from.distanceTo(to);
        const ang = Math.atan2(to.x - from.x, to.y - from.y);
        return (
          <mesh key={s} position={[mid.x, mid.y, 0]} rotation={[0, 0, -ang]}>
            <cylinderGeometry args={[0.006, 0.006, len, 4]} />
            <meshStandardMaterial color="#E8DCC0" roughness={0.9} />
          </mesh>
        );
      })}
      {/* anak panah */}
      <group position={[-draw * 0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh position={[0, 0.18, 0]} material={woodMat}>
          <cylinderGeometry args={[0.011, 0.011, 0.72, 6]} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <coneGeometry args={[0.028, 0.1, 6]} />
          <meshStandardMaterial color="#8A8D84" roughness={0.5} metalness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

export const BundleProp: React.FC<{
  position: V3;
  rotation?: V3;
  frame: number;
}> = ({position, rotation = [0, 0, 0.5], frame}) => {
  const clothMat = useMemo(
    () => pigmentMaterial('#A98B5E', {kind: 'cloth', seed: 78, repeat: [2, 2]}),
    [],
  );
  const woodMat = useMemo(() => pigmentMaterial('#5A4230', {kind: 'wood', seed: 79}), []);
  const sway = Math.sin(frame * 0.32) * 0.05;
  return (
    <group position={position} rotation={[rotation[0], rotation[1], rotation[2] + sway]}>
      <mesh material={woodMat} castShadow>
        <cylinderGeometry args={[0.026, 0.03, 1.5, 7]} />
      </mesh>
      <mesh position={[0, 0.52, 0]} scale={[1, 0.82, 1]} material={clothMat} castShadow>
        <sphereGeometry args={[0.27, 14, 10]} />
      </mesh>
      <mesh position={[0, 0.78, 0]} material={clothMat} castShadow>
        <sphereGeometry args={[0.09, 10, 8]} />
      </mesh>
    </group>
  );
};

/** Gedogan tenun: rangka + lungsi + kain + toropong menyelip. */
export const LoomProp: React.FC<{
  position: V3;
  yawDeg?: number;
  frame: number;
  shuttlePhase: number;
}> = ({position, yawDeg = 0, frame, shuttlePhase}) => {
  const woodMat = useMemo(
    () => pigmentMaterial('#6E4E33', {kind: 'wood', seed: 81, repeat: [2, 1]}),
    [],
  );
  const clothMat = useMemo(
    () => pigmentMaterial('#B8543E', {kind: 'cloth', seed: 82, repeat: [4, 3]}),
    [],
  );
  const warpMat = useMemo(
    () => pigmentMaterial('#E8DCC0', {kind: 'cloth', seed: 83, repeat: [10, 1]}),
    [],
  );
  const shuttleX = Math.sin(shuttlePhase * Math.PI * 2) * 0.42;
  const beat = Math.abs(Math.sin(shuttlePhase * Math.PI * 2));
  return (
    <group position={position} rotation={[0, (yawDeg * Math.PI) / 180, 0]}>
      {[-0.58, 0.58].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.86, 7]} />
        </mesh>
      ))}
      <mesh position={[0, 0.84, 0]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.3, 7]} />
      </mesh>
      <mesh position={[0, 0.1, 0.06]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.24, 7]} />
      </mesh>
      {/* lungsi + kain jadi */}
      <mesh position={[0, 0.58, 0.01]} rotation={[-0.1, 0, 0]} material={warpMat} castShadow receiveShadow>
        <planeGeometry args={[1.02, 0.52]} />
      </mesh>
      <mesh
        position={[0, 0.3, 0.07 + beat * 0.012]}
        rotation={[-0.16, 0, 0]}
        material={clothMat}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[1.02, 0.34]} />
      </mesh>
      {/* toropong */}
      <group position={[shuttleX, 0.47, 0.09]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={woodMat} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.34, 7]} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.032, 8, 6]} />
          <meshStandardMaterial color="#E8DCC0" roughness={0.85} />
        </mesh>
      </group>
      {/* benang lepas bergoyang angin */}
      <mesh
        position={[0.66, 0.55 + Math.sin(frame * 0.14) * 0.02, 0.05]}
        rotation={[0, 0, 0.24 + Math.sin(frame * 0.17) * 0.08]}
      >
        <cylinderGeometry args={[0.005, 0.005, 0.5, 4]} />
        <meshStandardMaterial color="#E8DCC0" roughness={0.9} />
      </mesh>
    </group>
  );
};

export const FenceSegment: React.FC<{
  position: V3;
  yawDeg?: number;
  length?: number;
  height?: number;
}> = ({position, yawDeg = 0, length = 3.2, height = 1.02}) => {
  const mat = useMemo(
    () => pigmentMaterial('#A98B5E', {kind: 'wood', seed: 84, repeat: [1, 3]}),
    [],
  );
  const posts = Math.max(3, Math.round(length / 0.55));
  return (
    <group position={position} rotation={[0, (yawDeg * Math.PI) / 180, 0]}>
      {Array.from({length: posts}, (_, i) => {
        const x = -length / 2 + (i / (posts - 1)) * length;
        const h = height * (0.94 + ((i * 37) % 5) * 0.03);
        return (
          <mesh key={i} position={[x, h / 2, 0]} material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.032, 0.04, h, 7]} />
          </mesh>
        );
      })}
      {[0.42, 0.78].map((fy) => (
        <mesh
          key={fy}
          position={[0, height * fy, 0.045]}
          rotation={[0, 0, Math.PI / 2]}
          material={mat}
          castShadow
        >
          <cylinderGeometry args={[0.028, 0.028, length, 7]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Kain merah: gelombang + defleksi kontak + ghost shutter             */
/* ------------------------------------------------------------------ */

const ClothMesh: React.FC<{
  frame: number;
  width: number;
  height: number;
  waveAmp: number;
  lift: number;
  deflectionM: number;
  opacity: number;
  glow: number;
}> = ({frame, width, height, waveAmp, lift, deflectionM, opacity, glow}) => {
  const geometry = useMemo(
    () => new THREE.PlaneGeometry(width, height, 30, 14),
    [width, height],
  );
  // posisi dasar disimpan: vertex ditulis ulang tiap frame dari sini,
  // bukan dari posisi hasil frame sebelumnya (anti-drift kumulatif)
  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array),
    [geometry],
  );
  const material = useMemo(() => {
    const m = pigmentMaterial('#C0392B', {kind: 'cloth', seed: 91, repeat: [5, 3]});
    m.side = THREE.DoubleSide;
    m.emissive = new THREE.Color('#8A1E10');
    m.transparent = opacity < 0.999;
    m.opacity = opacity;
    m.depthWrite = opacity > 0.6;
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opacity]);
  material.emissiveIntensity = 0.25 + glow * 0.85;
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x0 = basePositions[i * 3];
    const y0 = basePositions[i * 3 + 1];
    const u = x0 / width + 0.5; // 0 di tangan, 1 ujung bebas
    const v = y0 / height + 0.5;
    const wave =
      Math.sin(u * 7.2 - frame * 0.62 + v * 1.6) * 0.16 * waveAmp * u +
      Math.sin(u * 3.1 - frame * 0.34) * 0.1 * waveAmp * u;
    const droop = -(1 - lift) * 0.42 * u * u + lift * 0.34 * u;
    const bulge =
      deflectionM *
      Math.exp(-((u - 0.16) ** 2 + (v - 0.55) ** 2) / 0.02);
    pos.setXYZ(
      i,
      x0 + width / 2,
      y0 + droop + Math.sin(u * 5 - frame * 0.5) * 0.05 * waveAmp * u,
      wave + bulge,
    );
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return <mesh geometry={geometry} material={material} castShadow receiveShadow />;
};

export const RedCloth: React.FC<{
  /** Titik genggaman tangan Dayang. */
  position: V3;
  yawDeg?: number;
  frame: number;
  /** 0 kain lemas, 1 kibasan penuh. */
  waveAmp: number;
  lift?: number;
  /** Defleksi dari contact.clothPoseAt (m). */
  deflectionM?: number;
  scale?: number;
  glow?: number;
}> = ({
  position,
  yawDeg = 0,
  frame,
  waveAmp,
  lift = 0.7,
  deflectionM = 0,
  scale = 1,
  glow = 0.5,
}) => (
  <group position={position} rotation={[0, (yawDeg * Math.PI) / 180, 0]} scale={scale}>
    {waveAmp > 0.45 &&
      [-0.6, 0.6].map((df) => (
        <ClothMesh
          key={df}
          frame={frame + df}
          width={3.2}
          height={1.55}
          waveAmp={waveAmp}
          lift={lift}
          deflectionM={deflectionM}
          opacity={0.15}
          glow={glow}
        />
      ))}
    <ClothMesh
      frame={frame}
      width={3.2}
      height={1.55}
      waveAmp={waveAmp}
      lift={lift}
      deflectionM={deflectionM}
      opacity={1}
      glow={glow}
    />
  </group>
);

/* ------------------------------------------------------------------ */
/* Ayam + Tumang                                                       */
/* ------------------------------------------------------------------ */

export const Chicken: React.FC<{
  position: V3;
  yawDeg: number;
  frame: number;
  /** 0 diam, 1 kokok penuh (leher memanjang, paruh terbuka). */
  crow: number;
  headYawDeg?: number;
  scale?: number;
}> = ({position, yawDeg, frame, crow, headYawDeg = 0, scale = 1}) => {
  const mats = useMemo(
    () => ({
      body: pigmentMaterial('#8A5A34', {kind: 'canopy', seed: 95}),
      breast: pigmentMaterial('#C98A4E', {kind: 'canopy', seed: 96}),
      tail: pigmentMaterial('#3A3A34', {kind: 'canopy', seed: 97}),
      comb: pigmentMaterial('#C0392B', {kind: 'cloth', seed: 98}),
      beak: pigmentMaterial('#E8B84E', {kind: 'pigment', seed: 99}),
    }),
    [],
  );
  const bob = Math.sin(frame * 0.24) * 0.008;
  const neckPitch = lerp(0.5, -0.28, crow);
  const beakOpen = crow * 0.55;
  const wingFlap = crow * Math.sin(frame * 0.9) * 0.16;
  return (
    <group
      position={[position[0], position[1] + bob, position[2]]}
      rotation={[0, (yawDeg * Math.PI) / 180, 0]}
      scale={scale}
    >
      {/* kaki menggenggam pagar */}
      {[-0.07, 0.07].map((x) => (
        <group key={x} position={[x, 0, 0.02]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.18, 6]} />
            <meshStandardMaterial color="#D8A84E" roughness={0.8} />
          </mesh>
          {[-0.5, 0, 0.5].map((a) => (
            <mesh
              key={a}
              position={[Math.sin(a) * 0.045, 0.012, 0.045]}
              rotation={[Math.PI / 2.4, a, 0]}
            >
              <cylinderGeometry args={[0.008, 0.006, 0.09, 5]} />
              <meshStandardMaterial color="#D8A84E" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      {/* badan */}
      <mesh position={[0, 0.34, -0.02]} scale={[0.82, 0.95, 1.25]} material={mats.body} castShadow receiveShadow>
        <sphereGeometry args={[0.21, 18, 14]} />
      </mesh>
      <mesh position={[0, 0.3, 0.14]} scale={[0.72, 0.85, 0.8]} material={mats.breast} castShadow>
        <sphereGeometry args={[0.17, 16, 12]} />
      </mesh>
      {/* sayap */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * 0.16, 0.36, -0.04]}
          scale={[0.32, 0.78, 1.15]}
          rotation={[0.15, 0, s * (0.18 + wingFlap)]}
          material={mats.tail}
          castShadow
        >
          <sphereGeometry args={[0.17, 14, 10]} />
        </mesh>
      ))}
      {/* ekor melengkung */}
      {[-0.5, -0.25, 0, 0.25, 0.5].map((a, i) => (
        <mesh
          key={i}
          position={[a * 0.16, 0.52, -0.3]}
          rotation={[-0.95 - Math.abs(a) * 0.3, a * 0.7, 0]}
          material={i % 2 ? mats.tail : mats.body}
          castShadow
        >
          <coneGeometry args={[0.045, 0.42, 7]} />
        </mesh>
      ))}
      {/* leher + kepala */}
      <group position={[0, 0.46, 0.16]} rotation={[neckPitch, (headYawDeg * Math.PI) / 180, 0]}>
        <mesh position={[0, 0.13, 0.02]} scale={[0.8, 1, 0.9]} material={mats.breast} castShadow>
          <cylinderGeometry args={[0.055, 0.085, 0.3 + crow * 0.09, 10]} />
        </mesh>
        <group position={[0, 0.3 + crow * 0.07, 0.05]}>
          <mesh scale={[0.85, 0.95, 1.05]} material={mats.body} castShadow>
            <sphereGeometry args={[0.095, 16, 12]} />
          </mesh>
          {[-0.035, 0, 0.035].map((z, i) => (
            <mesh key={i} position={[0, 0.1, z]} material={mats.comb} castShadow>
              <sphereGeometry args={[0.032 - Math.abs(i - 1) * 0.006, 10, 8]} />
            </mesh>
          ))}
          <mesh position={[0, -0.075, 0.055]} scale={[0.7, 1.15, 0.8]} material={mats.comb}>
            <sphereGeometry args={[0.04, 10, 8]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.072, 0.025, 0.055]}>
              <sphereGeometry args={[0.016, 8, 6]} />
              <meshBasicMaterial color="#14100C" />
            </mesh>
          ))}
          {/* paruh atas/bawah membuka saat kokok */}
          <mesh position={[0, 0.012, 0.13]} rotation={[Math.PI / 2 - beakOpen * 0.5, 0, 0]} material={mats.beak} castShadow>
            <coneGeometry args={[0.032, 0.13, 8]} />
          </mesh>
          <mesh position={[0, -0.03, 0.115]} rotation={[Math.PI / 2 + beakOpen, 0, 0]} material={mats.beak}>
            <coneGeometry args={[0.024, 0.1, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Tumang: React.FC<{
  position: V3;
  yawDeg: number;
  frame: number;
  headYawDeg?: number;
  earTwitch?: number;
  scale?: number;
}> = ({position, yawDeg, frame, headYawDeg = 0, earTwitch = 0, scale = 1}) => {
  const mats = useMemo(
    () => ({
      fur: pigmentMaterial('#7A5A3E', {kind: 'canopy', seed: 101}),
      furLight: pigmentMaterial('#C9A876', {kind: 'canopy', seed: 102}),
      dark: pigmentMaterial('#4E3822', {kind: 'canopy', seed: 103}),
    }),
    [],
  );
  const breath = Math.sin(frame * 0.11) * 0.012;
  const tailWag = Math.sin(frame * 0.42) * 0.55;
  return (
    <group position={position} rotation={[0, (yawDeg * Math.PI) / 180, 0]} scale={scale}>
      {/* haunch duduk + dada */}
      <mesh position={[0, 0.24, -0.14]} scale={[1, 0.92, 1.2]} material={mats.fur} castShadow receiveShadow>
        <sphereGeometry args={[0.27, 18, 14]} />
      </mesh>
      <mesh position={[0, 0.42 + breath, 0.08]} scale={[0.88, 1.05, 0.95]} material={mats.fur} castShadow>
        <sphereGeometry args={[0.24, 18, 14]} />
      </mesh>
      <mesh position={[0, 0.36, 0.24]} scale={[0.72, 0.95, 0.6]} material={mats.furLight} castShadow>
        <sphereGeometry args={[0.19, 16, 12]} />
      </mesh>
      {/* kaki depan lurus menapak */}
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0, 0.22]}>
          <mesh position={[0, 0.21, 0]} material={mats.fur} castShadow>
            <cylinderGeometry args={[0.045, 0.038, 0.44, 9]} />
          </mesh>
          <mesh position={[0, 0.03, 0.06]} scale={[0.9, 0.5, 1.5]} material={mats.furLight} castShadow>
            <sphereGeometry args={[0.055, 10, 8]} />
          </mesh>
        </group>
      ))}
      {/* kaki belakang terlipat */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * 0.24, 0.12, -0.05]}
          scale={[0.55, 0.6, 1.5]}
          rotation={[0.2, s * 0.3, 0]}
          material={mats.fur}
          castShadow
        >
          <sphereGeometry args={[0.17, 14, 10]} />
        </mesh>
      ))}
      {/* ekor mengibas */}
      <group position={[0, 0.16, -0.38]} rotation={[0.5, tailWag, 0]}>
        <mesh position={[0, 0.05, -0.2]} rotation={[Math.PI / 2.6, 0, 0]} material={mats.dark} castShadow>
          <cylinderGeometry args={[0.028, 0.045, 0.46, 8]} />
        </mesh>
      </group>
      {/* kepala */}
      <group
        position={[0, 0.72 + breath, 0.14]}
        rotation={[0.06, (headYawDeg * Math.PI) / 180, Math.sin(frame * 0.05) * 0.03]}
      >
        <mesh scale={[0.92, 0.95, 1.02]} material={mats.fur} castShadow>
          <sphereGeometry args={[0.165, 18, 14]} />
        </mesh>
        <mesh position={[0, -0.045, 0.17]} scale={[0.72, 0.62, 1.25]} material={mats.furLight} castShadow>
          <sphereGeometry args={[0.1, 14, 10]} />
        </mesh>
        <mesh position={[0, -0.015, 0.29]}>
          <sphereGeometry args={[0.032, 10, 8]} />
          <meshStandardMaterial color="#241A12" roughness={0.45} />
        </mesh>
        {[-1, 1].map((s) => (
          <React.Fragment key={s}>
            <mesh position={[s * 0.082, 0.045, 0.13]}>
              <sphereGeometry args={[0.021, 9, 7]} />
              <meshBasicMaterial color="#1A120C" />
            </mesh>
            <mesh
              position={[s * 0.13, 0.1, -0.02]}
              scale={[0.5, 1.25, 0.85]}
              rotation={[0.25, 0, s * (0.55 + earTwitch * (s > 0 ? 1 : 0.3))]}
              material={mats.dark}
              castShadow
            >
              <sphereGeometry args={[0.095, 12, 9]} />
            </mesh>
          </React.Fragment>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Peta relief tanah Sunda / Citarum (2A, 5B)                          */
/* Geografi: Cisanti di selatan Bandung -> Citarum mengalir ke utara   */
/* melewati cekungan Bandung -> barat laut -> muara Karawang.          */
/* Tangkuban Parahu di utara Bandung. Bentuk alur akurat, skala tidak  */
/* diklaim akurat (sesuai peta ruang world).                           */
/* ------------------------------------------------------------------ */

// Titik alur Citarum di ruang papan (x timur, y utara), papan 2,6x1,9.
const RIVER: readonly (readonly [number, number])[] = [
  [0.86, -0.72], // Cisanti (hulu, selatan)
  [0.72, -0.42],
  [0.58, -0.14], // masuk cekungan Bandung
  [0.42, 0.08],
  [0.24, 0.26],
  [-0.02, 0.4],
  [-0.34, 0.5],
  [-0.68, 0.58],
  [-1.02, 0.66],
  [-1.28, 0.72], // muara barat laut
];
const PONDOK_PT: readonly [number, number] = [0.1, 0.34]; // dekat Tangkuban
const DAM_PT: readonly [number, number] = [-0.3, 0.48];
const PEAKS: readonly {x: number; y: number; h: number; r: number}[] = [
  {x: 0.18, y: 0.44, h: 0.16, r: 0.34}, // Tangkuban Parahu
  {x: 0.95, y: -0.55, h: 0.2, r: 0.42}, // pegunungan selatan
  {x: 0.55, y: -0.78, h: 0.17, r: 0.38},
  {x: -0.55, y: -0.25, h: 0.13, r: 0.4},
  {x: -1.0, y: 0.05, h: 0.1, r: 0.36},
  {x: 1.05, y: 0.25, h: 0.12, r: 0.34},
];

const reliefH = (x: number, y: number): number => {
  let h = 0.012;
  for (const p of PEAKS) {
    const d2 = ((x - p.x) ** 2 + (y - p.y) ** 2) / (p.r * p.r);
    h += p.h * Math.exp(-d2);
  }
  // lembah sungai terukir
  let riverDist = Infinity;
  for (const [rx, ry] of RIVER) {
    riverDist = Math.min(riverDist, Math.hypot(x - rx, y - ry));
  }
  h -= 0.05 * Math.exp(-(riverDist * riverDist) / 0.012);
  // dataran pantai utara rendah
  h *= 1 - 0.75 * clamp01((y - 0.55) / 0.4);
  return Math.max(0.004, h);
};

const mapTexture = (): THREE.CanvasTexture => {
  const W = 1152;
  const H = 842;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const px = (x: number) => ((x + 1.3) / 2.6) * W;
  const py = (y: number) => (1 - (y + 0.95) / 1.9) * H;
  // daratan pigmen hijau berlapis
  const grad = ctx.createLinearGradient(0, H, 0, 0);
  grad.addColorStop(0, '#3E5F43');
  grad.addColorStop(0.55, '#55754E');
  grad.addColorStop(1, '#7C8B57');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const rand = mulberry32(20261219);
  for (let i = 0; i < 2600; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 4 + rand() * 22;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(46,74,52,0.16)' : 'rgba(157,184,164,0.13)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.55, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  // laut utara + garis pantai
  ctx.fillStyle = '#33505A';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  for (let i = 24; i >= 0; i--) {
    const x = (i / 24) * W;
    const y = py(0.78 + Math.sin(i * 1.35) * 0.045 + Math.sin(i * 0.4) * 0.03);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,220,192,0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // bayangan pegunungan (arsir kontur sepusat)
  for (const p of PEAKS) {
    for (let ring = 5; ring >= 1; ring--) {
      ctx.strokeStyle = `rgba(36,52,38,${0.1 + ring * 0.045})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(
        px(p.x), py(p.y),
        (p.r * ring * 0.34 / 2.6) * W,
        (p.r * ring * 0.34 / 1.9) * H,
        0, 0, Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(232,220,192,0.5)';
    ctx.beginPath();
    ctx.ellipse(px(p.x) - 8, py(p.y) - 10, 26, 13, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // kawah Tangkuban
  ctx.fillStyle = '#6E6A5E';
  ctx.beginPath();
  ctx.ellipse(px(0.18), py(0.44), 30, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // sungai Citarum: garis gading + inti biru
  const riverPath = () => {
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(px(x), py(y));
      else {
        const [qx, qy] = RIVER[i - 1];
        ctx.quadraticCurveTo(px(qx), py(qy), px((qx + x) / 2), py((qy + y) / 2));
      }
    });
    ctx.lineTo(px(RIVER[RIVER.length - 1][0]), py(RIVER[RIVER.length - 1][1]));
  };
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#E8DCC0';
  ctx.lineWidth = 13;
  riverPath();
  ctx.stroke();
  ctx.strokeStyle = '#5E8AA8';
  ctx.lineWidth = 7;
  riverPath();
  ctx.stroke();
  // anak sungai tipis
  ctx.strokeStyle = 'rgba(232,220,192,0.55)';
  ctx.lineWidth = 4;
  for (const [x0, y0, x1, y1] of [
    [0.2, -0.5, 0.55, -0.18],
    [-0.15, 0.05, 0.05, 0.36],
    [-0.7, 0.2, -0.5, 0.52],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(px(x0), py(y0));
    ctx.quadraticCurveTo(px((x0 + x1) / 2 + 0.08), py((y0 + y1) / 2), px(x1), py(y1));
    ctx.stroke();
  }
  // bingkai ganda + kompas
  ctx.strokeStyle = 'rgba(232,220,192,0.85)';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  const cx = W - 110;
  const cy = H - 110;
  ctx.strokeStyle = 'rgba(232,220,192,0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#E8DCC0';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 52);
  ctx.lineTo(cx + 11, cy);
  ctx.lineTo(cx - 11, cy);
  ctx.closePath();
  ctx.fill();
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('U', cx, cy - 62);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};
let mapTexCache: THREE.CanvasTexture | null = null;

const labelTexture = (text: string): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(16,24,18,0.78)';
  const r = 30;
  ctx.beginPath();
  ctx.roundRect(6, 14, 500, 84, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,220,192,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#F2E8D0';
  ctx.font = 'bold 47px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};
const labelCache = new Map<string, THREE.CanvasTexture>();
const getLabel = (text: string): THREE.CanvasTexture => {
  let tex = labelCache.get(text);
  if (!tex) {
    tex = labelTexture(text);
    labelCache.set(text, tex);
  }
  return tex;
};

export const MapRelief: React.FC<{
  variant: '2A' | '5B';
  frame: number;
  duration: number;
}> = ({variant, frame, duration}) => {
  const relief = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.6, 1.9, 78, 57);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, reliefH(pos.getX(i), pos.getY(i)));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  const route = useMemo(() => {
    const pts = RIVER.map(
      ([x, y]) => new THREE.Vector3(x, y, reliefH(x, y) + 0.028),
    );
    const geo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      90,
      0.014,
      6,
    );
    return geo;
  }, []);
  const routeIndexCount = route.index ? route.index.count : 0;
  const routeProgress =
    variant === '2A' ? seg(frame, 4, duration * 0.72) : seg(frame, 3, duration * 0.78);
  if (route.index) {
    route.setDrawRange(0, Math.floor(routeIndexCount * routeProgress));
  }
  const woodMat = useMemo(
    () => pigmentMaterial('#5A4230', {kind: 'wood', seed: 111, repeat: [3, 1]}),
    [],
  );
  if (!mapTexCache) mapTexCache = mapTexture();
  const focusPt = variant === '2A' ? PONDOK_PT : DAM_PT;
  const dotPulse =
    variant === '2A'
      ? seg(frame, duration * 0.62, duration * 0.8)
      : seg(frame, duration * 0.8, duration * 0.95);
  const dotScale = 0.7 + dotPulse * 0.7 + Math.sin(frame * 0.3) * 0.08 * dotPulse;
  const fillProgress = variant === '5B' ? seg(frame, duration * 0.42, duration * 0.92) : 0;
  const labels: {text: string; at: readonly [number, number]; w: number; from: number}[] =
    variant === '2A'
      ? [
          {text: 'Cisanti', at: [0.88, -0.52], w: 0.42, from: 0.18},
          {text: 'S. Citarum', at: [-0.52, 0.34], w: 0.56, from: 0.42},
          {text: 'Tangkuban Parahu', at: [0.16, 0.68], w: 0.78, from: 0.66},
        ]
      : [
          {text: 'Cekungan Bandung', at: [0.52, -0.34], w: 0.72, from: 0.3},
          {text: 'S. Citarum', at: [-0.52, 0.34], w: 0.56, from: 0.12},
          {text: 'Bendungan', at: [-0.3, 0.68], w: 0.52, from: 0.82},
        ];
  return (
    <group position={[0, 1.52, 0]} rotation={[-0.3, 0, 0]}>
      {/* papan + kaki penyangga */}
      <mesh position={[0, 0, -0.07]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[2.78, 2.08, 0.09]} />
      </mesh>
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, -1.32, -0.34]} rotation={[0.42, 0, 0]} material={woodMat} castShadow>
          <boxGeometry args={[0.11, 1.15, 0.11]} />
        </mesh>
      ))}
      <mesh geometry={relief} receiveShadow castShadow>
        <meshStandardMaterial map={mapTexCache} roughness={0.94} />
      </mesh>
      {/* rute tergambar mengikuti narasi */}
      <mesh geometry={route} renderOrder={3}>
        <meshBasicMaterial color="#F2C86B" toneMapped={false} />
      </mesh>
      {/* genangan cekungan terisi (5B) */}
      {variant === '5B' && fillProgress > 0 && (
        <mesh
          position={[0.44, 0.02, reliefH(0.44, 0.02) + 0.045]}
          scale={[0.55 + fillProgress * 0.75, 0.4 + fillProgress * 0.55, 1]}
          renderOrder={2}
        >
          <circleGeometry args={[0.52, 36]} />
          <meshBasicMaterial
            color="#4E7E9E"
            transparent
            opacity={0.28 + fillProgress * 0.42}
            depthWrite={false}
          />
        </mesh>
      )}
      {/* titik emas lokasi */}
      <group
        position={[focusPt[0], focusPt[1], reliefH(focusPt[0], focusPt[1]) + 0.06]}
        scale={dotScale}
      >
        <mesh renderOrder={4}>
          <sphereGeometry args={[0.035, 14, 10]} />
          <meshBasicMaterial color="#F2C86B" toneMapped={false} />
        </mesh>
        <mesh renderOrder={4}>
          <ringGeometry args={[0.055, 0.07, 28]} />
          <meshBasicMaterial
            color="#F2C86B"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
      <GlowSprite
        position={[focusPt[0], focusPt[1], reliefH(focusPt[0], focusPt[1]) + 0.1]}
        scale={0.42 * dotScale}
        color="#F2C86B"
        opacity={0.4 * dotPulse}
      />
      {/* label muncul berurutan */}
      {labels.map((label) => {
        const opacity = seg(frame, duration * label.from, duration * label.from + 9);
        if (opacity <= 0) return null;
        return (
          <mesh
            key={label.text}
            position={[
              label.at[0],
              label.at[1],
              reliefH(label.at[0], label.at[1]) + 0.09,
            ]}
            renderOrder={5}
          >
            <planeGeometry args={[label.w, label.w * 0.219]} />
            <meshBasicMaterial
              map={getLabel(label.text)}
              transparent
              opacity={opacity}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
