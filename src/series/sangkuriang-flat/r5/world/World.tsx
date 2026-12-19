// R5 world — Three.js / R3F components (direction B: real 3D world,
// 2D character cards inside it). Everything visual derives from the
// shot's light rig + location map: sun/moon disc is the projection of
// the key direction, shadows come from shadow maps, textures live in
// object space. Deterministic from `frame` — no clocks, seeded RNG only.
//
// Integrator notes: render inside <ThreeCanvas shadows="soft"
// camera={{fov, near:0.1, far:900}}>. Sky dome radius 380, celestial
// disc at 340 — far plane must exceed that.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import {
  keyDirection,
  type ShotLightRig,
  type Vec3,
} from "./light-rig";
import {
  groundHeightAt,
  locationById,
  type LocationId,
} from "./terrain";
import { mulberry32, pigmentMaterial, pigmentTexture } from "./textures";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

// ---------- sky + celestial disc (derived from key, never hand-placed) ----------

const SKY_VERT = `
varying vec3 vDir;
void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SKY_FRAG = `
varying vec3 vDir;
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uLow;
uniform vec3 uKeyDir; uniform vec3 uKeyColor; uniform float uStars;
float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
void main(){
  float h = clamp(vDir.y, -0.12, 1.0);
  vec3 col = mix(uLow, uMid, smoothstep(-0.05, 0.22, h));
  col = mix(col, uTop, smoothstep(0.18, 0.75, h));
  float g = max(dot(normalize(vDir), normalize(uKeyDir)), 0.0);
  col += uKeyColor * (pow(g, 18.0) * 0.35 + pow(g, 90.0) * 0.55);
  vec3 cell = floor(normalize(vDir) * 160.0);
  float star = step(0.997, hash(cell)) * uStars * smoothstep(0.04, 0.3, vDir.y);
  col += vec3(0.9, 0.95, 1.0) * star * 0.8;
  gl_FragColor = vec4(col, 1.0);
}`;

export const SkyDome: React.FC<{ rig: ShotLightRig }> = ({ rig }) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: new THREE.Color(rig.sky[0]) },
          uMid: { value: new THREE.Color(rig.sky[1]) },
          uLow: { value: new THREE.Color(rig.sky[2]) },
          uKeyDir: { value: new THREE.Vector3(...keyDirection(rig.key)) },
          uKeyColor: { value: new THREE.Color(rig.key.color) },
          uStars: { value: rig.starAmount },
        },
      }),
    [rig],
  );
  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[380, 32, 20]} />
    </mesh>
  );
};

const haloTexture = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.85)");
  g.addColorStop(0.35, "rgba(255,255,255,0.28)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};
let haloCache: THREE.CanvasTexture | null = null;

const Disc: React.FC<{ dir: Vec3; color: string; angularDeg: number }> = ({ dir, color, angularDeg }) => {
  const pos: Vec3 = [dir[0] * 340, dir[1] * 340, dir[2] * 340];
  const radius = Math.tan((angularDeg * Math.PI) / 180) * 340;
  if (!haloCache) haloCache = haloTexture();
  return (
    <group position={pos as unknown as [number, number, number]}>
      <mesh
        ref={(m: THREE.Mesh | null) => m?.lookAt(0, 0, 0)}
        frustumCulled={false}
        renderOrder={-9}
      >
        <circleGeometry args={[radius, 40]} />
        <meshBasicMaterial color={color} fog={false} toneMapped={false} />
      </mesh>
      <sprite scale={[radius * 7, radius * 7, 1]} renderOrder={-9}>
        <spriteMaterial map={haloCache} color={color} transparent opacity={0.55} fog={false} depthWrite={false} />
      </sprite>
    </group>
  );
};

/** Sun/moon disc = projection of the key direction (Bagian 2.1). */
export const CelestialDisc: React.FC<{ rig: ShotLightRig }> = ({ rig }) => (
  <>
    {rig.celestial !== "none" && rig.celestialVisible && (
      <Disc
        dir={keyDirection(rig.key)}
        color={rig.celestial === "moon" ? "#E8EFEA" : rig.key.color}
        angularDeg={rig.celestial === "moon" ? 1.9 : 2.3}
      />
    )}
    {rig.secondaryDisc && (
      <Disc
        dir={keyDirection({
          azimuthDeg: rig.secondaryDisc.azimuthDeg,
          elevationDeg: rig.secondaryDisc.elevationDeg,
          color: "#000000",
          intensity: 1,
        })}
        color="#E8EFEA"
        angularDeg={1.9}
      />
    )}
  </>
);

// ---------- lights from rig data ----------

export const RigLights: React.FC<{
  rig: ShotLightRig;
  frame: number;
  /** half-extent of the directional shadow camera, meters */
  shadowExtent?: number;
}> = ({ rig, frame, shadowExtent = 30 }) => {
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const dir = keyDirection(rig.key);
  const rimDir = keyDirection({ ...rig.key, elevationDeg: Math.min(80, rig.key.elevationDeg + 26) });
  useLayoutEffect(() => {
    for (const l of [keyRef.current, rimRef.current]) {
      if (l && !l.target.parent) l.parent?.add(l.target);
    }
  }, []);
  // Ground bounce = fill dihangatkan langit bawah, BUKAN sky[2] mentah
  // (sering nyaris hitam -> sisi bawah kanopi/dinding blok hitam).
  const bounce = useMemo(
    () =>
      new THREE.Color(rig.fill.color)
        .lerp(new THREE.Color(rig.sky[2]), 0.35)
        .multiplyScalar(0.85),
    [rig],
  );
  return (
    <>
      <hemisphereLight args={[rig.fill.color, bounce, rig.fill.intensity]} />
      {/* lift kecil sisi bayang vertikal (dinding/kanopi) agar tak hitam pekat */}
      <ambientLight color={rig.fill.color} intensity={rig.fill.intensity * 0.16} />
      <directionalLight
        ref={keyRef}
        position={[dir[0] * 70, dir[1] * 70, dir[2] * 70]}
        color={rig.key.color}
        intensity={rig.key.intensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={5}
        shadow-camera-far={180}
        shadow-bias={-0.0004}
        shadow-normalBias={0.015}
        shadow-radius={2}
      />
      {rig.rim.intensity > 0 && (
        <directionalLight
          ref={rimRef}
          position={[rimDir[0] * 60, rimDir[1] * 60, rimDir[2] * 60]}
          color={rig.rim.color}
          intensity={rig.rim.intensity}
        />
      )}
      {rig.practicals.map((p, i) => {
        const flicker =
          p.kind === "torch" || p.kind === "fire"
            ? 1 + 0.09 * Math.sin(frame * 0.9 + i * 2.7) + 0.05 * Math.sin(frame * 2.3 + i)
            : 1;
        return (
          <pointLight
            key={i}
            position={p.pos as unknown as [number, number, number]}
            color={p.color}
            intensity={p.intensity * flicker}
            distance={p.radius * 2.6}
            decay={2}
            castShadow={i < 2}
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.004}
            shadow-camera-near={0.25}
            shadow-camera-far={p.radius * 2.6}
          />
        );
      })}
      <fog attach="fog" args={[rig.fogColor, rig.fogNear, rig.fogFar]} />
    </>
  );
};

// ---------- terrain + water ----------

export const TerrainMesh: React.FC<{
  locationId: LocationId;
  segments?: number;
}> = ({ locationId, segments = 110 }) => {
  const loc = locationById(locationId);
  const geometry = useMemo(() => {
    const size = loc.extentM * 2;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const low = new THREE.Color(loc.groundPalette[0]);
    const mid = new THREE.Color(loc.groundPalette[1]);
    const high = new THREE.Color(loc.groundPalette[2]);
    const tmp = new THREE.Color();
    let mn = Infinity;
    let mx = -Infinity;
    const hs = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const h = groundHeightAt(pos.getX(i), pos.getZ(i), locationId);
      hs[i] = h;
      mn = Math.min(mn, h);
      mx = Math.max(mx, h);
      pos.setY(i, h);
    }
    geo.computeVertexNormals();
    const nrm = geo.attributes.normal as THREE.BufferAttribute;
    const rock = new THREE.Color("#8E8878");
    for (let i = 0; i < pos.count; i++) {
      const t = mx > mn ? (hs[i] - mn) / (mx - mn) : 0.5;
      if (t < 0.5) tmp.copy(low).lerp(mid, t * 2);
      else tmp.copy(mid).lerp(high, (t - 0.5) * 2);
      // lereng curam = batu/cokelat terbuka (alur gunung & tebing terbaca,
      // bukan kerucut hijau polos 9A); datar tetap rumput/tanah.
      const slope = 1 - Math.abs(nrm.getY(i));
      if (slope > 0.18) tmp.lerp(rock, Math.min(0.75, (slope - 0.18) * 1.9));
      // mottling deterministik skala besar + pita kontur halus
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const mottle =
        0.92 +
        0.08 * Math.sin(x * 0.35 + z * 0.21) * Math.sin(z * 0.43 - x * 0.13) +
        0.035 * Math.sin(hs[i] * 2.4);
      colors[i * 3] = tmp.r * mottle;
      colors[i * 3 + 1] = tmp.g * mottle;
      colors[i * 3 + 2] = tmp.b * mottle;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [locationId, segments, loc]);
  const material = useMemo(
    () =>
      pigmentMaterial("#FFFFFF", {
        kind: "earth",
        seed: 21,
        repeat: [loc.extentM / 3, loc.extentM / 3],
        vertexColors: true,
        emissive: "#24302A",
        emissiveIntensity: 0.1,
      }),
    [loc],
  );
  return <mesh geometry={geometry} material={material} receiveShadow />;
};

export const WaterSurface: React.FC<{
  locationId: LocationId;
  frame: number;
  color?: string;
}> = ({ locationId, frame, color = "#2E5266" }) => {
  const loc = locationById(locationId);
  const material = useMemo(() => {
    const tex = pigmentTexture("pigment", color, 33).clone();
    tex.needsUpdate = true;
    tex.repeat.set(24, 24);
    return new THREE.MeshStandardMaterial({
      map: tex,
      color: "#FFFFFF",
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
    });
  }, [color]);
  useLayoutEffect(() => {
    if (material.map) {
      material.map.offset.set((frame * 0.0016) % 1, (frame * 0.0009) % 1);
    }
  }, [frame, material]);
  if (loc.waterLevelM === null) return null;
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, loc.waterLevelM, 0]}
      material={material}
      receiveShadow
    >
      <planeGeometry args={[loc.extentM * 2, loc.extentM * 2]} />
    </mesh>
  );
};

// ---------- mountain (Tangkuban Parahu profile: long flat top + crater) ----------

export const Mountain: React.FC<{
  position?: Vec3;
  /** half-width along X; height scales with it (profile ratio fixed) */
  halfWidth?: number;
  seed?: number;
  snowless?: boolean;
}> = ({ position = [0, 0, 0], halfWidth = 26, seed = 5 }) => {
  const geometry = useMemo(() => {
    const rand = mulberry32(seed * 104729);
    const rings = 30;
    const segs = 96;
    const height = halfWidth * 0.54;
    const positions: number[] = [];
    const colors: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const forest = new THREE.Color("#4A6E52");
    const mid = new THREE.Color("#6E8F6A");
    const rock = new THREE.Color("#9A9484");
    const craterCol = new THREE.Color("#7A7264");
    const rimCol = new THREE.Color("#B4AC98");
    const jitter: number[] = [];
    for (let s = 0; s <= segs; s++) jitter.push(0.92 + rand() * 0.16);
    for (let r = 0; r <= rings; r++) {
      const t = r / rings; // 0 centre -> 1 rim of base
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        const ex = Math.cos(a) * halfWidth * t * jitter[s];
        const ez = Math.sin(a) * halfWidth * 0.5 * t * jitter[s];
        let h = height * Math.max(0, 1 - t) ** 1.25;
        // crater bowl offset east of centre, flat-ish summit plateau
        const cd = Math.hypot(ex - halfWidth * 0.12, (ez) * 2) / (halfWidth * 0.34);
        h -= height * 0.2 * Math.exp(-cd * cd);
        // punggungan radial: alur turun lereng (bukan kerucut polos)
        const gully = Math.sin(a * 13 + seed * 2.3 + t * 2.2) * 0.6 +
          Math.sin(a * 29 - seed + t * 4.5) * 0.4;
        h += height * 0.045 * gully * t * (1 - t) * 4;
        h += height * 0.03 * Math.sin(a * 7 + seed) * t * (1 - t) * 4;
        positions.push(ex, h, ez);
        uvs.push(s / segs * 8, t * 3);
        const ht = h / height;
        const c = new THREE.Color();
        if (cd < 0.8 && t < 0.4) c.copy(craterCol);
        else if (ht < 0.45) c.copy(forest).lerp(mid, ht / 0.45);
        else c.copy(mid).lerp(rock, (ht - 0.45) / 0.55);
        // bibir kawah terang + alur gelap searah gully geometri
        if (cd > 0.75 && cd < 1.15 && t < 0.45) c.lerp(rimCol, 0.55);
        const gullyShade = 0.86 + 0.14 * (0.5 + 0.5 * Math.sin(a * 13 + seed * 2.3 + t * 2.2));
        c.multiplyScalar(gullyShade);
        colors.push(c.r, c.g, c.b);
      }
    }
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * (segs + 1) + s;
        const b = a + segs + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [halfWidth, seed]);
  const material = useMemo(
    () =>
      pigmentMaterial("#FFFFFF", {
        kind: "canopy",
        seed: 41,
        repeat: [3, 2],
        vertexColors: true,
        emissive: "#26322A",
        emissiveIntensity: 0.1,
      }),
    [],
  );
  return (
    <mesh
      geometry={geometry}
      material={material}
      position={position as unknown as [number, number, number]}
      castShadow
      receiveShadow
    />
  );
};

// ---------- trees (varied, seeded) ----------

const CANOPY_COLORS = ["#4A6B4A", "#55754E", "#64855A", "#3E6248", "#75955F", "#5E7D5A"];

/**
 * Pohon berlapis (fix lolipop blob hitam still cloud 1): batang
 * bercabang ke 5-7 gumpal daun kecil tak rata (offset + skala beda +
 * warna beda per gumpal), tekstur daun ruang objek, sisi bayang
 * diangkat emissive tipis — terang/gelap tetap dari rig.
 */
export const Tree: React.FC<{
  position: Vec3;
  seed?: number;
  scale?: number;
}> = ({ position, seed = 1, scale = 1 }) => {
  const parts = useMemo(() => {
    const rand = mulberry32(seed * 31337);
    const trunkH = (3.0 + rand() * 2.2) * scale;
    const lean = (rand() - 0.5) * 0.12;
    const blobs: { pos: Vec3; r: number; squash: Vec3; rotY: number; color: string }[] = [];
    const n = 5 + Math.floor(rand() * 3);
    for (let i = 0; i < n; i++) {
      const ring = i / n;
      blobs.push({
        pos: [
          (rand() - 0.5) * 3.0 * scale,
          trunkH + (ring - 0.35) * 2.0 * scale + (rand() - 0.5) * 0.7 * scale,
          (rand() - 0.5) * 3.0 * scale,
        ],
        r: (0.85 + rand() * 0.85) * scale,
        squash: [0.85 + rand() * 0.45, 0.62 + rand() * 0.3, 0.85 + rand() * 0.45],
        rotY: rand() * Math.PI,
        color: CANOPY_COLORS[Math.floor(rand() * CANOPY_COLORS.length)],
      });
    }
    // cabang: tabung melengkung dari batang atas ke tiap gumpal luar
    const branches = blobs.slice(0, 4).map((b) => {
      const from = new THREE.Vector3(0, trunkH * 0.72, 0);
      const to = new THREE.Vector3(b.pos[0] * 0.82, b.pos[1] - b.r * 0.35, b.pos[2] * 0.82);
      const mid = from.clone().lerp(to, 0.5);
      mid.y += 0.25 * scale;
      return new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(from, mid, to),
        6,
        0.07 * scale,
        5,
      );
    });
    const blobMats = blobs.map((b, i) => {
      const map = pigmentTexture("canopy", b.color, (seed % 7) + i * 3);
      map.repeat.set(2, 2);
      return new THREE.MeshStandardMaterial({
        map,
        roughness: 0.97,
        emissive: new THREE.Color(b.color),
        emissiveIntensity: 0.07,
      });
    });
    return { trunkH, lean, blobs, branches, blobMats };
  }, [seed, scale]);
  const trunkMat = useMemo(
    () =>
      pigmentMaterial("#6E5138", {
        kind: "wood",
        seed: (seed % 7) + 3,
        repeat: [2, 3],
        emissiveIntensity: 0.05,
      }),
    [seed],
  );
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, 0, parts.lean]}>
      <mesh position={[0, parts.trunkH / 2, 0]} material={trunkMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.13 * scale, 0.34 * scale, parts.trunkH, 9]} />
      </mesh>
      {/* akar menonjol di pangkal */}
      <mesh position={[0, 0.16 * scale, 0]} material={trunkMat} castShadow receiveShadow>
        <coneGeometry args={[0.52 * scale, 0.42 * scale, 9]} />
      </mesh>
      {parts.branches.map((g, i) => (
        <mesh key={`br${i}`} geometry={g} material={trunkMat} castShadow />
      ))}
      {parts.blobs.map((b, i) => (
        <mesh
          key={i}
          position={b.pos as unknown as [number, number, number]}
          scale={b.squash as unknown as [number, number, number]}
          rotation={[0, b.rotY, 0]}
          material={parts.blobMats[i]}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[b.r, 2]} />
        </mesh>
      ))}
    </group>
  );
};

export const TreeCluster: React.FC<{
  locationId: LocationId;
  count?: number;
  seed?: number;
  radius?: number;
  minRadius?: number;
}> = ({ locationId, count = 26, seed = 9, radius = 42, minRadius = 9 }) => {
  const trees = useMemo(() => {
    const rand = mulberry32(seed * 65599);
    const out: { pos: Vec3; seed: number; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = minRadius + rand() * (radius - minRadius);
      let x = Math.cos(a) * r;
      let z = Math.sin(a) * r - radius * 0.25; // bias north (background)
      // Foreground selatan-tengah = koridor kamera/subjek: pohon di sana
      // jadi blok kanopi hitam di sudut frame (temuan still cloud 1).
      // Geser ke tepi barat/timur, jangan hapus (kepadatan hutan tetap).
      if (z > 1 && Math.abs(x) < 15) x = (x < 0 ? -1 : 1) * (15 + rand() * 8);
      // pohon dekat staging lebih kecil agar kanopi tak menelan frame
      const nearCap = r < 13 ? 0.62 + (r / 13) * 0.35 : 1;
      out.push({
        pos: [x, groundHeightAt(x, z, locationId) - 0.15, z],
        seed: seed * 100 + i,
        scale: (0.75 + rand() * 0.8) * nearCap,
      });
    }
    return out;
  }, [locationId, count, seed, radius, minRadius]);
  return (
    <>
      {trees.map((t, i) => (
        <Tree key={i} position={t.pos} seed={t.seed} scale={t.scale} />
      ))}
    </>
  );
};

// ---------- pondok jolopong ----------

export const PondokJolopong: React.FC<{ position?: Vec3; rotationY?: number }> = ({
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const mats = useMemo(
    () => ({
      wood: pigmentMaterial("#84603C", { kind: "wood", seed: 12, repeat: [3, 1], emissiveIntensity: 0.05 }),
      wall: pigmentMaterial("#C2A06E", { kind: "woven", seed: 13, repeat: [5, 2], emissiveIntensity: 0.06 }),
      thatch: pigmentMaterial("#96793F", { kind: "thatch", seed: 14, repeat: [5, 2], emissiveIntensity: 0.05 }),
      dark: pigmentMaterial("#54402A", { kind: "wood", seed: 15, emissiveIntensity: 0.04 }),
      gable: pigmentMaterial("#C2A06E", { kind: "woven", seed: 13, repeat: [1, 1], emissiveIntensity: 0.06 }),
    }),
    [],
  );
  const W = 6;
  const D = 4.2;
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.25, 0);
    shape.lineTo(2.25, 0);
    shape.lineTo(0, 1.9);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false });
    geo.translate(0, 0, -0.045);
    return geo;
  }, []);
  const floorY = 0.9;
  const wallH = 2.1;
  const roofH = 1.9;
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      {/* stilts */}
      {[-W / 2 + 0.4, 0, W / 2 - 0.4].map((x) =>
        [-D / 2 + 0.4, D / 2 - 0.4].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, floorY / 2, z]} material={mats.dark} castShadow>
            <cylinderGeometry args={[0.09, 0.11, floorY, 6]} />
          </mesh>
        )),
      )}
      {/* tepas floor, extends south as veranda */}
      <mesh position={[0, floorY, 0.7]} material={mats.wood} castShadow receiveShadow>
        <boxGeometry args={[W + 0.6, 0.14, D + 1.8]} />
      </mesh>
      {/* walls: back + sides, front open to tepas */}
      <mesh position={[0, floorY + wallH / 2, -D / 2]} material={mats.wall} castShadow receiveShadow>
        <boxGeometry args={[W, wallH, 0.1]} />
      </mesh>
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, floorY + wallH / 2, 0]} material={mats.wall} castShadow receiveShadow>
          <boxGeometry args={[0.1, wallH, D]} />
        </mesh>
      ))}
      <mesh position={[-W / 4, floorY + wallH / 2, D / 2]} material={mats.wall} castShadow receiveShadow>
        <boxGeometry args={[W / 2, wallH, 0.1]} />
      </mesh>
      {/* gable roof: two slabs + ridge, generous overhang */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[0, floorY + wallH + roofH / 2, (s * (D / 2 + 0.55)) / 2]}
          rotation={[s * Math.atan2(roofH, D / 2 + 0.55), 0, 0]}
          material={mats.thatch}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[W + 1.4, 0.12, Math.hypot(roofH, D / 2 + 0.55) + 0.3]} />
        </mesh>
      ))}
      <mesh
        position={[0, floorY + wallH + roofH + 0.05, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.dark}
        castShadow
      >
        <cylinderGeometry args={[0.09, 0.09, W + 1.2, 6]} />
      </mesh>
      {/* gable ends tertutup anyaman (sebelumnya bolong hitam) */}
      {[-W / 2, W / 2].map((x) => (
        <mesh
          key={`gable${x}`}
          geometry={gableGeo}
          position={[x, floorY + wallH - 0.02, 0]}
          rotation={[0, Math.PI / 2, 0]}
          material={mats.gable}
          castShadow
          receiveShadow
        />
      ))}
      {/* bayangan bawah atap: strip gelap lembut di dinding depan bawah eave */}
      <mesh position={[-W / 4, floorY + wallH - 0.22, D / 2 + 0.06]}>
        <planeGeometry args={[W / 2, 0.44]} />
        <meshBasicMaterial color="#2A1E12" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      {/* jendela hangat di dinding depan kanan (terbuka ke tepas):
          pane emissive + cahaya titik kecil milik pondok sendiri,
          posisinya ikut pondok ke mana pun ia ditaruh scene. */}
      <mesh position={[W / 4, floorY + wallH / 2, D / 2]} material={mats.wall} castShadow receiveShadow>
        <boxGeometry args={[W / 2, wallH, 0.1]} />
      </mesh>
      <group position={[W / 4, floorY + wallH * 0.58, D / 2 + 0.06]}>
        <mesh material={mats.dark}>
          <boxGeometry args={[1.06, 1.16, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[0.88, 0.98]} />
          <meshBasicMaterial color="#FFC46A" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.07]} material={mats.dark}>
          <boxGeometry args={[0.05, 0.98, 0.03]} />
        </mesh>
        <mesh position={[0, 0, 0.07]} material={mats.dark}>
          <boxGeometry args={[0.88, 0.05, 0.03]} />
        </mesh>
        <pointLight
          position={[0, 0, 0.7]}
          color="#F0A24A"
          intensity={5}
          distance={8}
          decay={2}
        />
      </group>
      {/* pintu gelap berbingkai di dinding depan kiri */}
      <group position={[-W / 4, floorY + 0.85, D / 2 + 0.06]}>
        <mesh material={mats.dark}>
          <boxGeometry args={[0.92, 1.74, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[0.74, 1.56]} />
          <meshStandardMaterial color="#4A3420" roughness={0.95} />
        </mesh>
      </group>
      {/* tiang tepas depan */}
      {[-W / 2 + 0.3, W / 2 - 0.3].map((x) => (
        <mesh
          key={`post${x}`}
          position={[x, floorY + wallH / 2, D / 2 + 1.55]}
          material={mats.wood}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.07, 0.09, wallH, 7]} />
        </mesh>
      ))}
      {/* ladder to tepas */}
      <group position={[W / 2 - 0.8, 0, D / 2 + 1.7]} rotation={[-0.5, 0, 0]}>
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.65, 0]} material={mats.dark} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 1.5, 5]} />
          </mesh>
        ))}
        {[0.25, 0.6, 0.95, 1.3].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.wood} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.5, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ---------- giant boat (rigid hull, 24 m) ----------

export const BOAT = { length: 24, halfBreadth: 3.5, hullHeight: 6 } as const;

export const hullSection = (t: number, s: number): Vec3 => {
  // t along length -1..1, s across -1..1
  const x = t * (BOAT.length / 2);
  const breadth = BOAT.halfBreadth * (Math.max(0, 1 - Math.abs(t) ** 2.2) ** 0.6) + 0.12;
  const sheerY = 4.4 + 1.6 * Math.abs(t) ** 2.6;
  const keelY = 0.15 + 2.0 * Math.abs(t) ** 3.2;
  const y = keelY + (sheerY - keelY) * Math.abs(s) ** 1.65;
  const z = s * breadth * (0.5 + 0.5 * Math.abs(s));
  return [x, y, z];
};

export const GiantBoat: React.FC<{
  position?: Vec3;
  rotationY?: number;
  rotationZ?: number;
  /** 0..1 build completeness; <1 leaves the south side planking open */
  completeness?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, rotationZ = 0, completeness = 1 }) => {
  const hull = useMemo(() => {
    const lt = 40;
    const ls = 16;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= lt; i++) {
      const t = (i / lt) * 2 - 1;
      for (let j = 0; j <= ls; j++) {
        const s = (j / ls) * 2 - 1;
        const p = hullSection(t, s);
        positions.push(p[0], p[1], p[2]);
        uvs.push(i / lt * 10, j / ls * 2);
      }
    }
    for (let i = 0; i < lt; i++) {
      for (let j = 0; j < ls; j++) {
        const sMid = ((j + 0.5) / ls) * 2 - 1;
        const tMid = ((i + 0.5) / lt) * 2 - 1;
        // unfinished: south (s>0) upper planking missing toward the bow
        if (completeness < 1 && sMid > 0.25 && tMid > completeness * 1.6 - 0.6) continue;
        const a = i * (ls + 1) + j;
        const b = a + ls + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [completeness]);
  const woodMat = useMemo(() => {
    const m = pigmentMaterial("#96754C", { kind: "wood", seed: 31, emissiveIntensity: 0.05 });
    m.side = THREE.DoubleSide;
    return m;
  }, []);
  const darkMat = useMemo(() => pigmentMaterial("#654A2E", { kind: "wood", seed: 32, repeat: [4, 1], emissiveIntensity: 0.04 }), []);
  const gunwales = useMemo(() => {
    return [-1, 1].map((s) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * 2 - 1;
        const p = hullSection(t, s);
        pts.push(new THREE.Vector3(p[0], p[1] + 0.06, p[2]));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.14, 6);
    });
  }, []);
  const ribs = useMemo(() => {
    const out: THREE.TubeGeometry[] = [];
    for (let k = -3; k <= 3; k++) {
      const t = k / 4.2;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 12; j++) {
        const s = (j / 12) * 2 - 1;
        const p = hullSection(t, s);
        pts.push(new THREE.Vector3(p[0], p[1] + 0.05, p[2] * 0.96));
      }
      out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.09, 5));
    }
    return out;
  }, []);
  return (
    <group
      position={position as unknown as [number, number, number]}
      rotation={[0, rotationY, rotationZ]}
    >
      <mesh geometry={hull} material={woodMat} castShadow receiveShadow />
      {gunwales.map((g, i) => (
        <mesh key={`g${i}`} geometry={g} material={darkMat} castShadow />
      ))}
      {ribs.map((g, i) => (
        <mesh key={`r${i}`} geometry={g} material={darkMat} castShadow />
      ))}
      {/* keel */}
      <mesh position={[0, 0.1, 0]} material={darkMat} castShadow>
        <boxGeometry args={[BOAT.length * 0.72, 0.34, 0.3]} />
      </mesh>
      {/* support trestles */}
      {[-8, -3, 3, 8].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[0, 0.8, s * 1.9]}
              rotation={[s * 0.5, 0, 0]}
              material={darkMat}
              castShadow
            >
              <cylinderGeometry args={[0.11, 0.13, 2.4, 6]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

// ---------- dam, fence, torch, lesung, stump ----------

export const Dam: React.FC<{ position?: Vec3; width?: number; seed?: number }> = ({
  position = [0, 0, -8],
  width = 30,
  seed = 17,
}) => {
  const stones = useMemo(() => {
    const rand = mulberry32(seed * 8191);
    const out: { pos: Vec3; r: number; rot: number }[] = [];
    for (let i = 0; i < 130; i++) {
      const x = (rand() - 0.5) * width;
      const layer = rand();
      const y = 0.3 + layer * 2.7;
      const z = (rand() - 0.5) * (3.4 - layer * 1.8);
      out.push({ pos: [x, y, z], r: 0.45 + rand() * 0.75, rot: rand() * Math.PI });
    }
    return out;
  }, [width, seed]);
  const stoneMat = useMemo(() => pigmentMaterial("#8E9186", { kind: "stone", seed: 18, emissiveIntensity: 0.05 }), []);
  const logMat = useMemo(() => pigmentMaterial("#74563C", { kind: "wood", seed: 19, repeat: [6, 1], emissiveIntensity: 0.04 }), []);
  return (
    <group position={position as unknown as [number, number, number]}>
      {stones.map((s, i) => (
        <mesh
          key={i}
          position={s.pos as unknown as [number, number, number]}
          rotation={[0, s.rot, 0]}
          scale={[1.25, 0.8, 1]}
          material={stoneMat}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[s.r, 1]} />
        </mesh>
      ))}
      {[0.7, 1.7, 2.6].map((y, i) => (
        <mesh
          key={y}
          position={[(i - 1) * 2, y, 1.5 - i * 0.5]}
          rotation={[0, 0, Math.PI / 2]}
          material={logMat}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.34, 0.38, width * 0.92, 8]} />
        </mesh>
      ))}
    </group>
  );
};

export const BambooFence: React.FC<{
  position?: Vec3;
  rotationY?: number;
  length?: number;
  height?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, length = 8, height = 1.1 }) => {
  const mat = useMemo(() => pigmentMaterial("#ACBA7A", { kind: "wood", seed: 23, repeat: [1, 3], emissiveIntensity: 0.05 }), []);
  const posts = Math.floor(length / 0.55);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      {Array.from({ length: posts + 1 }, (_, i) => (
        <mesh
          key={i}
          position={[-length / 2 + i * 0.55, height / 2, 0]}
          rotation={[0, 0, (i % 3 - 1) * 0.02]}
          material={mat}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.035, 0.045, height, 6]} />
        </mesh>
      ))}
      {[0.35, 0.85].map((y) => (
        <mesh key={y} position={[0, y * height, 0.05]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
          <cylinderGeometry args={[0.03, 0.03, length, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/** Visual torch; the light itself comes from rig.practicals at same pos. */
export const Torch: React.FC<{ position: Vec3; frame: number; seed?: number }> = ({
  position,
  frame,
  seed = 1,
}) => {
  const flick = 1 + 0.12 * Math.sin(frame * 1.1 + seed * 3) + 0.06 * Math.sin(frame * 2.7 + seed);
  const poleMat = useMemo(() => pigmentMaterial("#654A2E", { kind: "wood", seed: 24, emissiveIntensity: 0.04 }), []);
  const h = position[1];
  return (
    <group position={[position[0], 0, position[2]]}>
      <mesh position={[0, h / 2, 0]} material={poleMat} castShadow>
        <cylinderGeometry args={[0.045, 0.07, h, 6]} />
      </mesh>
      <mesh position={[0, h - 0.12, 0]} material={poleMat} castShadow>
        <cylinderGeometry args={[0.16, 0.07, 0.3, 7]} />
      </mesh>
      <mesh position={[0, h + 0.22 * flick, 0]} scale={[flick, flick * 1.25, flick]}>
        <coneGeometry args={[0.17, 0.55, 8]} />
        <meshBasicMaterial color="#FFB84D" toneMapped={false} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, h + 0.16 * flick, 0]} scale={[flick, flick, flick]}>
        <coneGeometry args={[0.09, 0.34, 8]} />
        <meshBasicMaterial color="#FFD98A" toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Lesung: React.FC<{ position?: Vec3; rotationY?: number }> = ({
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const mat = useMemo(() => pigmentMaterial("#84603C", { kind: "wood", seed: 26, repeat: [3, 1], emissiveIntensity: 0.05 }), []);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.28, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.56, 0.62]} />
      </mesh>
      <mesh position={[0, 0.57, 0]}>
        <boxGeometry args={[1.15, 0.05, 0.34]} />
        <meshStandardMaterial color="#2E2015" roughness={1} />
      </mesh>
      <mesh position={[0.5, 0.75, 0.1]} rotation={[0, 0, 0.7]} material={mat} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 1.5, 6]} />
      </mesh>
    </group>
  );
};

export const Stump: React.FC<{ position?: Vec3; seed?: number }> = ({ position = [0, 0, 0], seed = 3 }) => {
  const mat = useMemo(() => pigmentMaterial("#84644A", { kind: "wood", seed: 27 + seed, repeat: [3, 1], emissiveIntensity: 0.05 }), [seed]);
  return (
    <mesh position={[position[0], position[1] + 0.32, position[2]]} material={mat} castShadow receiveShadow>
      <cylinderGeometry args={[0.42, 0.55, 0.64, 9]} />
    </mesh>
  );
};

let contactTexCache: THREE.CanvasTexture | null = null;
const contactTexture = (): THREE.CanvasTexture => {
  if (contactTexCache) return contactTexCache;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
  g.addColorStop(0, "rgba(10,14,10,0.92)");
  g.addColorStop(0.55, "rgba(10,14,10,0.55)");
  g.addColorStop(1, "rgba(10,14,10,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  contactTexCache = new THREE.CanvasTexture(c);
  return contactTexCache;
};

/** small soft AO disc that grounds contact points (in addition to shadow map) */
export const ContactShadow: React.FC<{ position: Vec3; radius?: number; opacity?: number }> = ({
  position,
  radius = 0.6,
  opacity = 0.5,
}) => (
  <mesh
    position={[position[0], position[1] + 0.015, position[2]]}
    rotation={[-Math.PI / 2, 0, 0]}
    renderOrder={1}
  >
    <planeGeometry args={[radius * 2, radius * 2]} />
    <meshBasicMaterial
      map={contactTexture()}
      transparent
      opacity={opacity}
      depthWrite={false}
    />
  </mesh>
);

// ---------- placeholder character card (worker KARAKTER replaces this) ----------

const placeholderTexture = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 640;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 640);
  // simple humanoid silhouette, feet at bottom
  ctx.fillStyle = "#3E4A63"; // pangsi indigo
  ctx.beginPath(); // torso+hips
  ctx.moveTo(88, 190);
  ctx.lineTo(168, 190);
  ctx.lineTo(158, 380);
  ctx.lineTo(98, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8A6A4A"; // skin tone arms/head
  ctx.beginPath();
  ctx.arc(128, 128, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(104, 160, 48, 42); // neck
  ctx.save();
  ctx.translate(88, 205);
  ctx.rotate(0.5);
  ctx.fillRect(-16, 0, 32, 190);
  ctx.restore();
  ctx.save();
  ctx.translate(168, 205);
  ctx.rotate(-0.5);
  ctx.fillRect(-16, 0, 32, 190);
  ctx.restore();
  ctx.fillStyle = "#2E3444"; // legs
  ctx.fillRect(96, 380, 26, 240);
  ctx.fillRect(134, 380, 26, 240);
  ctx.fillStyle = "#B3231B"; // iket band
  ctx.fillRect(80, 92, 96, 26);
  ctx.fillStyle = "#F2E8D0";
  ctx.font = "bold 25px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PLACEHOLDER", 128, 470);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};
let placeholderCache: THREE.CanvasTexture | null = null;

/**
 * PLACEHOLDER ONLY — proves contact/shadow/rim in proof scenes until
 * worker KARAKTER lands. Alpha-tested depth + distance materials so the
 * shadow is the silhouette, not a rectangle (Bagian 2.3).
 */
export const PlaceholderCharacterCard: React.FC<{
  /** ground contact point; card rises 1.72 m from here */
  position: Vec3;
  yawDeg?: number;
  heightM?: number;
}> = ({ position, yawDeg = 0, heightM = 1.72 }) => {
  const { material, depth, distance } = useMemo(() => {
    if (!placeholderCache) placeholderCache = placeholderTexture();
    const map = placeholderCache;
    return {
      material: new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.95,
      }),
      depth: new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map,
        alphaTest: 0.5,
      }),
      distance: new THREE.MeshDistanceMaterial({ map, alphaTest: 0.5 }),
    };
  }, []);
  const w = heightM * 0.4;
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, (yawDeg * Math.PI) / 180, 0]}>
      <mesh
        position={[0, heightM / 2, 0]}
        material={material}
        customDepthMaterial={depth}
        customDistanceMaterial={distance}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[w, heightM]} />
      </mesh>
      <ContactShadow position={[0, 0, 0]} radius={0.5} />
    </group>
  );
};

// ---------- assembled location sets ----------

export const LocationSet: React.FC<{
  locationId: LocationId;
  rig: ShotLightRig;
  frame: number;
  shadowExtent?: number;
}> = ({ locationId, rig, frame, shadowExtent }) => {
  const g = (x: number, z: number) => groundHeightAt(x, z, locationId);
  return (
    <>
      <SkyDome rig={rig} />
      <CelestialDisc rig={rig} />
      <RigLights rig={rig} frame={frame} shadowExtent={shadowExtent} />
      <TerrainMesh locationId={locationId} />
      <WaterSurface locationId={locationId} frame={frame} />
      {rig.practicals
        .filter((p) => p.kind === "torch" || p.kind === "fire")
        .map((p, i) => (
          <Torch key={i} position={p.pos} frame={frame} seed={i + 1} />
        ))}
      {(locationId === "danau-perahu" || locationId === "pembangunan-malam") && (
        <>
          <GiantBoat
            position={[3.5, g(3.5, -3.5) + 0.1, -3.5]}
            rotationY={-0.62}
            completeness={locationId === "pembangunan-malam" ? 0.72 : 0.94}
          />
          <TreeCluster locationId={locationId} count={20} seed={4} radius={48} minRadius={16} />
          <Lesung position={[-3.4, g(-3.4, 2.2), 2.2]} rotationY={0.4} />
          <Stump position={[-4.6, g(-4.6, -0.5), -0.5]} />
          <Mountain position={[-38, -1, -72]} halfWidth={34} seed={6} />
        </>
      )}
      {locationId === "bendungan-danau" && (
        <>
          <Dam position={[0, 0.1, -8]} width={32} />
          <TreeCluster locationId={locationId} count={24} seed={5} radius={58} minRadius={20} />
          <Mountain position={[30, 0, -85]} halfWidth={40} seed={7} />
        </>
      )}
      {locationId === "pondok-dayang" && (
        <>
          <PondokJolopong position={[-0.6, g(-0.6, -4.5), -4.5]} />
          <BambooFence position={[4.6, g(4.6, -1), -1]} rotationY={Math.PI / 2.4} length={9} />
          <TreeCluster locationId={locationId} count={30} seed={6} radius={40} minRadius={10} />
          <Lesung position={[2.6, g(2.6, 0.8), 0.8]} rotationY={-0.3} />
        </>
      )}
      {locationId === "hutan-merantau" && (
        <>
          <TreeCluster locationId={locationId} count={44} seed={7} radius={52} minRadius={6} />
          <Stump position={[2.2, g(2.2, 1.8), 1.8]} seed={8} />
          <Mountain position={[-20, 0, -80]} halfWidth={38} seed={8} />
        </>
      )}
      {locationId === "pertemuan-mata-air" && (
        <>
          <TreeCluster locationId={locationId} count={26} seed={8} radius={38} minRadius={11} />
          <Stump position={[-2.8, g(-2.8, -2.4), -2.4]} seed={9} />
        </>
      )}
      {locationId === "sungai-citarum" && (
        <>
          <TreeCluster locationId={locationId} count={30} seed={10} radius={66} minRadius={18} />
          <Mountain position={[44, 2, -90]} halfWidth={44} seed={10} />
        </>
      )}
      {locationId === "bukit-kain-merah" && (
        <>
          <TreeCluster locationId={locationId} count={18} seed={11} radius={60} minRadius={16} />
          <GiantBoat position={[-34, -6.4, -20]} rotationY={0.5} completeness={0.94} />
          <Mountain position={[-52, -6, -95]} halfWidth={42} seed={11} />
        </>
      )}
      {(locationId === "gunung" || locationId === "aerial-gunung") && (
        <TreeCluster
          locationId={locationId}
          count={locationId === "gunung" ? 22 : 0}
          seed={12}
          radius={70}
          minRadius={34}
        />
      )}
    </>
  );
};
