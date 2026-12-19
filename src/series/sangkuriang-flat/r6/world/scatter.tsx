// R6 WORLD — scatter ter-instancing: rumput, semak, batu.
// Satu draw call per jenis untuk ratusan instance; angin rumput digerakkan
// di vertex shader per-instance (fase dari posisi instance), bukan
// menggoyang seluruh lapangan sebagai satu grup.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import type { Vec3 } from "./light-rig";
import { foliageMaterial, mulberry32, pigmentMaterial } from "./textures";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- augmentasi JSX R3F
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

interface Xform {
  pos: Vec3;
  rotY: number;
  scale: Vec3;
  color: string;
}

const useInstances = (
  ref: React.RefObject<THREE.InstancedMesh | null>,
  items: readonly Xform[],
) => {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      q.setFromEuler(new THREE.Euler(0, it.rotY, 0));
      m.compose(new THREE.Vector3(...it.pos), q, new THREE.Vector3(...it.scale));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(it.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [ref, items]);
};

/**
 * Rumput instancing kartu alpha silang-sudut acak. Angin: vertex shader
 * membengkokkan ujung kartu (uv.y) dengan fase dari posisi instance —
 * gelombang angin berjalan melintasi lapangan.
 */
export const GrassInstances: React.FC<{
  center: Vec3;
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
  radius = 6,
  count = 420,
  seed = 5,
  frame,
  windAmp = 1,
  heightScale = 1,
  ground,
  colors = ["#3E7A4E", "#7C9A57"],
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo<Xform[]>(() => {
    const rand = mulberry32(seed * 104729);
    const cA = new THREE.Color(colors[0]);
    const cB = new THREE.Color(colors[1]);
    const tmp = new THREE.Color();
    const out: Xform[] = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * radius;
      const x = center[0] + Math.cos(a) * r;
      const z = center[2] + Math.sin(a) * r * 0.74;
      const y = ground(x, z);
      if (y < -0.3) continue; // jangan tumbuh di air
      const h = (0.34 + rand() * 0.4) * heightScale;
      tmp.copy(cA).lerp(cB, rand());
      out.push({
        pos: [x, y + h / 2 - 0.02, z],
        rotY: rand() * Math.PI,
        scale: [h * 1.15, h, 1],
        color: `#${tmp.getHexString()}`,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, count, radius]);
  useInstances(ref, items);
  const mats = useMemo(() => {
    const m = foliageMaterial("grass", "#FFFFFF", seed % 9);
    m.material.onBeforeCompile = (shader) => {
      shader.uniforms.uFrame = { value: 0 };
      shader.uniforms.uWindAmp = { value: windAmp };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uFrame;\nuniform float uWindAmp;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           #ifdef USE_INSTANCING
             float swayPhase = instanceMatrix[3][0] * 1.7 + instanceMatrix[3][2] * 2.3;
             float sway = sin(uFrame * 0.09 + swayPhase) * 0.055 * uWindAmp;
             transformed.x += sway * uv.y * uv.y;
             transformed.z += sway * 0.6 * uv.y * uv.y;
           #endif`,
        );
      m.material.userData.shader = shader;
    };
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);
  useLayoutEffect(() => {
    const shader = mats.material.userData.shader as
      | { uniforms: Record<string, { value: number }> }
      | undefined;
    if (shader) shader.uniforms.uFrame.value = frame;
  }, [frame, mats]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  if (items.length === 0) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, mats.material, items.length]}
      customDepthMaterial={mats.depth}
      customDistanceMaterial={mats.distance}
      receiveShadow
      frustumCulled={false}
    />
  );
};

/** Kompatibilitas r5 (GrassField segitiga -> instancing kartu alpha). */
export const GrassField = GrassInstances;

/** Semak/pakis rendah: dua kartu silang per semak, ter-instancing. */
export const ShrubInstances: React.FC<{
  center: Vec3;
  radius?: number;
  count?: number;
  seed?: number;
  ground: (x: number, z: number) => number;
  minRadius?: number;
}> = ({ center, radius = 14, count = 60, seed = 13, ground, minRadius = 2.2 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo<Xform[]>(() => {
    const rand = mulberry32(seed * 8191);
    const palette = ["#356B44", "#3E7A4E", "#2E5E3E", "#4A8552"];
    const out: Xform[] = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = minRadius + Math.sqrt(rand()) * (radius - minRadius);
      const x = center[0] + Math.cos(a) * r;
      const z = center[2] + Math.sin(a) * r * 0.78;
      const y = ground(x, z);
      if (y < -0.3) continue;
      const w = 0.7 + rand() * 1.1;
      const yaw = rand() * Math.PI;
      const color = palette[Math.floor(rand() * palette.length)];
      out.push({ pos: [x, y + w * 0.3, z], rotY: yaw, scale: [w, w * 0.62, 1], color });
      out.push({ pos: [x, y + w * 0.3, z], rotY: yaw + Math.PI / 2, scale: [w, w * 0.62, 1], color });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, count, radius]);
  useInstances(ref, items);
  const mats = useMemo(() => foliageMaterial("shrub", "#FFFFFF", seed % 9), [seed]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  if (items.length === 0) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, mats.material, items.length]}
      customDepthMaterial={mats.depth}
      customDistanceMaterial={mats.distance}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  );
};

/** Batu sungai/tanah ter-instancing, geometri terdisplace seed. */
export const StoneInstances: React.FC<{
  center: Vec3;
  radius?: number;
  count?: number;
  seed?: number;
  ground: (x: number, z: number) => number;
  sizeRange?: readonly [number, number];
}> = ({ center, radius = 12, count = 70, seed = 19, ground, sizeRange = [0.14, 0.62] }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo<Xform[]>(() => {
    const rand = mulberry32(seed * 27183);
    const out: Xform[] = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * radius;
      const x = center[0] + Math.cos(a) * r;
      const z = center[2] + Math.sin(a) * r * 0.8;
      const s = sizeRange[0] + rand() * (sizeRange[1] - sizeRange[0]);
      const gray = 0.82 + rand() * 0.36;
      const col = new THREE.Color("#8E9186").multiplyScalar(gray);
      out.push({
        pos: [x, ground(x, z) + s * 0.32, z],
        rotY: rand() * Math.PI * 2,
        scale: [s * (1.1 + rand() * 0.5), s * 0.78, s],
        color: `#${col.getHexString()}`,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, count, radius]);
  useInstances(ref, items);
  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const rand = mulberry32(seed * 40503);
    const seen = new Map<string, number>();
    for (let i = 0; i < pos.count; i++) {
      const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
      if (!seen.has(key)) seen.set(key, 0.82 + rand() * 0.36);
      const f = seen.get(key)!;
      pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f, pos.getZ(i) * f);
    }
    geo.computeVertexNormals();
    return geo;
  }, [seed]);
  const material = useMemo(
    () => pigmentMaterial("#FFFFFF", { kind: "stone", seed: 18, emissiveIntensity: 0.04 }),
    [],
  );
  if (items.length === 0) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  );
};
