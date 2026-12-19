/**
 * RONDE 6 — STAGE: kanvas Three + grade per fase, kamera deterministik,
 * patch tanah kontrak grounding, dan FX/atmosfer dunia untuk scenes.
 *
 * KONTRAK DIMENSI (audit ronde 5, mengikat): karakter manusia, jin
 * (guriang/buta/ipri), ayam, Tumang, burung = kartu 2,5D CHAR;
 * properti yang dipegang karakter = heldProps menyatu di kartu.
 * Stage TIDAK LAGI menyediakan mesh 3D untuk itu: JinFigure, Chicken,
 * Tumang, FlowerProp, BowProp, BundleProp, PlankProp, StoneProp,
 * LogProp, RedCloth di bawah adalah stub @deprecated yang me-render
 * null + warn — jalur produksi yang benar CharacterCard + heldProps.
 * Dunia/set/perahu/gedogan rangka/peta = 3D (world/).
 *
 * API untuk SCENE:
 *   StageCanvas {shot, frame, opacity?, children} — grade fase dari rig
 *     shot (saturasi/kontras/exposure + vignette), konteks rig untuk
 *     GodRayShaft. Bloom: sumber emissive di atas threshold grade +
 *     halo sprite terkendali; EffectComposer tidak dipakai karena
 *     @remotion/three memajukan frame manual (composer mengambil alih
 *     render loop dan mengancam determinisme frame render cloud).
 *   adaptRig(rig, progress?) — rig world -> rig kartu CHAR.
 *   TerrainPatch, contactY, gy, shotPose, CameraRig, assertPortrait.
 *   FX: GodRayShaft (searah key rig shot), Fireflies, SmokeColumn,
 *     MistBand/MistLayers, CloudPuffs/CloudLobes, GrassField,
 *     LeafDrift, RippleRings, DustBurst, GlowSprite, ForegroundLeaves,
 *     FadingGroup, MapRelief, HullPlanking, LoomProp/GedoganFrame,
 *     FenceSegment.
 */
import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import type {CameraPose} from './camera';
import type {Shot} from './shots';
import {cameraPoseAt} from './camera';
import {
  BambooFence,
  GedoganFrame,
  groundHeightAt,
  locationById,
  mulberry32,
  pigmentMaterial,
  rigAtProgress,
  rigForShot,
  ShaftBeams,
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

export type V3 = [number, number, number];

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const seg = (frame: number, a: number, b: number): number => {
  const t = clamp01((frame - a) / Math.max(1, b - a));
  return t * t * (3 - 2 * t);
};
export const pulse = (frame: number, a: number, b: number): number =>
  Math.sin(seg(frame, a, b) * Math.PI);

export const gy = (loc: LocationId, x: number, z: number): number =>
  groundHeightAt(x, z, loc);

/**
 * Tinggi permukaan KONTAK staging. CATATAN R6: lantai pondok world kini
 * y=0,57 (kolong 0,50) — grounding DECK wajib disamakan pemiliknya.
 */
export const contactY = (loc: LocationId, x: number, z: number): number =>
  contactHeightAt(loc, x, z);

export const TerrainPatch: React.FC<{
  location: GroundingLocationId;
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
    geo.setAttribute('position', new THREE.Float32BufferAttribute(grid.positions, 3));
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
      repeat: [1 / 7, 1 / 7],
      bumpScale: 0.22,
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
 * Adaptasi rig world -> rig kartu karakter. Azimuth world 0=timur/
 * 90=utara, character 0=utara/90=timur: azKarakter = 90 - azWorld.
 * progress menggerakkan keyAnim (senja turun / fajar palsu naik).
 */
export const adaptRig = (rig: ShotLightRig, progress = 0): LightRig => {
  const r = rigAtProgress(rig, progress);
  return {
    key: {...r.key, azimuthDeg: 90 - r.key.azimuthDeg},
    fill: r.fill,
    rim: r.rim,
    practicals: r.practicals.map((p) => ({
      pos: [p.pos[0], p.pos[1], p.pos[2]] as V3,
      color: p.color,
      intensity: p.intensity,
      radius: p.radius,
    })),
  };
};

export const R6_SAFE = {
  universal: {x0: 90, x1: 990, y0: 260, y1: 1660},
  subtitle: {x0: 90, x1: 984, y0: 1200, y1: 1600},
} as const;
/** @deprecated pakai R6_SAFE */
export const R5_SAFE = R6_SAFE;

export const assertPortrait = (width: number, height: number): void => {
  if (width !== 1080 || height !== 1920 || width >= height) {
    throw new Error(
      `[R6 FORMAT] Kanvas ${width}x${height} bukan portrait mutlak 1080x1920. Render dihentikan.`,
    );
  }
};

export const CameraRig: React.FC<{pose: CameraPose}> = ({pose}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
    camera.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      cam.fov = pose.fov;
      cam.near = 0.08;
      cam.far = 900;
      cam.updateProjectionMatrix();
    }
  }, [camera, pose]);
  return null;
};

export const shotPose = (shot: Shot, frame: number): CameraPose =>
  cameraPoseAt(shot.camera, frame, shot.duration);

const RigContext = createContext<ShotLightRig | null>(null);
export const useStageRig = (): ShotLightRig | null => useContext(RigContext);

export const GradeOverlay: React.FC<{rig: ShotLightRig}> = ({rig}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 92% 78% at 50% 46%, transparent 58%, rgba(4,8,12,${rig.grade.vignette}) 100%)`,
      zIndex: 40,
    }}
  />
);

export const StageCanvas: React.FC<{
  shot: Shot;
  frame: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({shot, frame, opacity = 1, children}) => {
  const baseRig = rigForShot(shot.id);
  const progress = clamp01(frame / Math.max(1, shot.duration));
  const rig = rigAtProgress(baseRig, progress);
  const pose = shotPose(shot, frame);
  return (
    <AbsoluteFill style={{backgroundColor: rig.sky[0], opacity}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: `saturate(${rig.grade.saturation}) contrast(${rig.grade.contrast})`,
        }}
      >
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows="soft"
          gl={{antialias: true, toneMappingExposure: rig.grade.exposure}}
          camera={{fov: pose.fov, near: 0.08, far: 900}}
        >
          <CameraRig pose={pose} />
          <RigContext.Provider value={rig}>{children}</RigContext.Provider>
        </ThreeCanvas>
      </div>
      <GradeOverlay rig={rig} />
    </AbsoluteFill>
  );
};

export {
  CloudLobes,
  CloudPuffs,
  DustBurst,
  Embers,
  Fireflies,
  GlowSprite,
  LeafDrift,
  MistBand,
  MistLayers,
  PhaseAtmosphere,
  PollenField,
  RippleRings,
  ShaftBeams,
  SmokeColumn,
} from './world';
export {GrassField, GrassInstances, ShrubInstances, StoneInstances} from './world';
export {MapRelief, HullPlanking, GedoganFrame} from './world';

/**
 * God ray dari titik celah `position`, memanjang PERSIS searah key rig
 * shot aktif — bukan plane dot generik. Intensitas dari rig.shaft
 * (ambang terbaca); opacity lama r5 diabaikan (di bawah ambang HP).
 */
export const GodRayShaft: React.FC<{
  position: V3;
  frame: number;
  length?: number;
  width?: number;
  opacity?: number;
  rig?: ShotLightRig;
  rotationZ?: number;
}> = ({position, frame, length, width, rig: rigProp}) => {
  const ctxRig = useStageRig();
  const rig = rigProp ?? ctxRig;
  if (!rig) return null;
  const effective: ShotLightRig = {
    ...rig,
    shaft: {
      ...rig.shaft,
      intensity: Math.max(rig.shaft.intensity, 0.26),
      count: 1,
      aperture: rig.shaft.aperture === 'none' ? 'canopy' : rig.shaft.aperture,
      lengthM: length ?? rig.shaft.lengthM,
      widthM: width ?? rig.shaft.widthM,
    },
  };
  return <ShaftBeams rig={effective} apertures={[position]} frame={frame} />;
};

export const FenceSegment: React.FC<{
  position: V3;
  yawDeg?: number;
  length?: number;
  height?: number;
}> = ({position, yawDeg = 0, length = 3.2, height = 1.02}) => (
  <BambooFence
    position={position}
    rotationY={(yawDeg * Math.PI) / 180}
    length={length}
    height={height}
  />
);

export const LoomProp: React.FC<{
  position: V3;
  yawDeg?: number;
  frame: number;
  shuttlePhase: number;
}> = (props) => <GedoganFrame {...props} />;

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
  const rightRaw: V3 = [-fwd[2], 0, fwd[0]];
  const rl = Math.hypot(rightRaw[0], rightRaw[2]) || 1;
  const right: V3 = [rightRaw[0] / rl, 0, rightRaw[2] / rl];
  const dist = Math.min(2.4, fl * 0.52);
  const halfW = Math.tan(((pose0.fov / 2) * Math.PI) / 180) * dist * (1080 / 1920);
  const sway = Math.sin(frame * 0.09) * 0.03;
  const leafTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d')!;
    const rand = mulberry32(4242);
    for (let i = 0; i < 46; i++) {
      const x = 40 + rand() * 176;
      const y = 40 + rand() * 176;
      const r = 22 + rand() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.35 + rand() * 0.5})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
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
              map={leafTex}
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

/* DEPRECATED — mesh makhluk/properti pegang r5. Stub render null + warn
 * agar pemakaian lama terlihat gagal di still, bukan diam-diam 3D. */
const warned = new Set<string>();
const deprecatedStub = (name: string, replacement: string) => {
  if (!warned.has(name)) {
    warned.add(name);
    console.warn(
      `[R6 DIMENSI] ${name} deprecated: pakai ${replacement} (kartu 2,5D), bukan mesh 3D.`,
    );
  }
  return null;
};

export type JinMode = 'angkut' | 'dorong' | 'palu' | 'buyak' | 'diam';
/** @deprecated CharacterCard kind jin-guriang/jin-buta/jin-ipri + heldProps */
export const JinFigure: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('JinFigure', 'CharacterCard jin-*');
/** @deprecated CharacterCard kind ayam */
export const Chicken: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('Chicken', 'CharacterCard ayam');
/** @deprecated CharacterCard kind tumang */
export const Tumang: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('Tumang', 'CharacterCard tumang');
/** @deprecated CharacterCard kind burung */
export const Birds: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('Birds', 'CharacterCard burung');
/** @deprecated heldProps bunga */
export const FlowerProp: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('FlowerProp', 'heldProps bunga');
/** @deprecated heldProps busur */
export const BowProp: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('BowProp', 'heldProps busur');
/** @deprecated heldProps buntelan */
export const BundleProp: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('BundleProp', 'heldProps buntelan');
/** @deprecated heldProps papan */
export const PlankProp: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('PlankProp', 'heldProps papan');
/** @deprecated heldProps batu */
export const StoneProp: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('StoneProp', 'heldProps batu');
/** @deprecated heldProps balok */
export const LogProp: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('LogProp', 'heldProps balok');
/** @deprecated heldProps kain-merah / boeh-rarang (socket tangan kartu) */
export const RedCloth: React.FC<Record<string, unknown>> = () =>
  deprecatedStub('RedCloth', 'heldProps kain-merah/boeh-rarang');
