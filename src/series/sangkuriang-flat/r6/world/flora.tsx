// R6 WORLD — lima spesies pohon tanah Sunda (r6-riset-bentuk.md §2),
// lima siluet yang tidak bisa tertukar dalam hitam-putih:
//   hutan    = tiang telanjang + akar banir + payung pipih
//   aren     = tiang hitam berijuk + ledakan daun menyirip tegak
//   beringin = payung lebar + tirai akar gantung
//   bambu    = kipas garis vertikal dari satu pangkal, daun di 1/3 atas
//   pisang   = kolom lunak pendek + air mancur bilah raksasa
// Kanopi = kartu foliage alpha-test (textures.ts), BUKAN blob/lollipop.
// Hero = komponen per spesies; latar = TreeCluster ter-instancing
// (satu draw call per jenis kartu/batang, bukan per pohon).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import type { Vec3 } from "./light-rig";
import { groundHeightAt, type LocationId } from "./terrain";
import {
  foliageMaterial,
  mulberry32,
  pigmentMaterial,
  type FoliageKind,
} from "./textures";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- augmentasi JSX R3F
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

export type TreeSpecies = "hutan" | "aren" | "beringin" | "bambu" | "pisang";

// Tinggi diturunkan (audit R6): pohon 15-24 m di jarak staging
// portrait = tiang polos, kanopi selalu di luar frame atas.
export const SPECIES_HEIGHT_M: Record<TreeSpecies, readonly [number, number]> = {
  hutan: [11, 16],
  aren: [7.5, 10.5],
  beringin: [7.5, 10.5],
  bambu: [6.5, 10],
  pisang: [2.6, 4.2],
};

const CANOPY = ["#2F7A44", "#3E9250", "#27663A", "#57A85E", "#1F5C34"];
const pick = (rand: () => number) => CANOPY[Math.floor(rand() * CANOPY.length)];

const barkMat = (seed: number, color = "#6B4E33") =>
  pigmentMaterial(color, { kind: "wood", seed: (seed % 9) + 3, repeat: [2, 4], emissiveIntensity: 0.04 });

// ---------- hero per spesies ----------

interface SpeciesProps {
  position: Vec3;
  seed?: number;
  /** pengali tinggi terhadap rentang spesies */
  scale?: number;
  rotationY?: number;
}

const Card: React.FC<{
  kind: FoliageKind;
  color: string;
  seed: number;
  position: Vec3;
  rotation: Vec3;
  size: readonly [number, number];
}> = ({ kind, color, seed, position, rotation, size }) => {
  const mats = useMemo(() => foliageMaterial(kind, color, seed % 11), [kind, color, seed]);
  return (
    <mesh
      position={position as unknown as [number, number, number]}
      rotation={rotation as unknown as [number, number, number]}
      material={mats.material}
      customDepthMaterial={mats.depth}
      customDistanceMaterial={mats.distance}
      castShadow
      receiveShadow
    >
      <planeGeometry args={[size[0], size[1]]} />
    </mesh>
  );
};

/** Pohon hutan emergen: banir + batang bebas cabang + payung pipih. */
export const ForestTree: React.FC<SpeciesProps> = ({ position, seed = 1, scale = 1, rotationY = 0 }) => {
  const parts = useMemo(() => {
    const rand = mulberry32(seed * 31337);
    const H = (12 + rand() * 4.5) * scale;
    // Kanopi mulai di ~46% tinggi: payung MASUK frame portrait,
    // batang tidak lagi tiang telanjang (audit R6).
    const clearH = H * (0.44 + rand() * 0.08);
    const crownW = H * (0.6 + rand() * 0.14);
    const fins = 4 + Math.floor(rand() * 3);
    const cards = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2 + rand() * 0.5;
      const r = crownW * (0.14 + rand() * 0.34);
      return {
        pos: [Math.cos(a) * r, clearH + rand() * H * 0.42, Math.sin(a) * r] as Vec3,
        rot: [-0.35 - rand() * 0.55, rand() * Math.PI, (rand() - 0.5) * 0.4] as Vec3,
        size: [crownW * (0.46 + rand() * 0.22), crownW * 0.34] as const,
        color: pick(rand),
      };
    });
    return { H, clearH, crownW, fins, cards, lean: (rand() - 0.5) * 0.05 };
  }, [seed, scale]);
  const trunk = useMemo(() => barkMat(seed), [seed]);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, parts.lean]}>
      {/* akar banir: sirip papan segitiga di pangkal */}
      {Array.from({ length: parts.fins }, (_, i) => {
        const a = (i / parts.fins) * Math.PI * 2 + seed;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.75 * scale, 0.85 * scale, Math.sin(a) * 0.75 * scale]}
            rotation={[0, -a, 0]}
            material={trunk}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.7 * scale, 1.9 * scale, 0.14 * scale]} />
          </mesh>
        );
      })}
      <mesh position={[0, parts.clearH / 2, 0]} material={trunk} castShadow receiveShadow>
        <cylinderGeometry args={[0.3 * scale, 0.58 * scale, parts.clearH, 9]} />
      </mesh>
      {/* batang lanjut ke dalam kanopi + cabang bertingkat berdaun:
          tidak ada ujung batang terpotong menggantung */}
      <mesh position={[0, parts.clearH + parts.H * 0.16, 0]} material={trunk} castShadow>
        <cylinderGeometry args={[0.14 * scale, 0.3 * scale, parts.H * 0.36, 8]} />
      </mesh>
      {/* cabang primer horizontal ke payung */}
      {[0.4, 1.6, 2.5, 3.6, 4.4, 5.5].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * parts.crownW * 0.22, parts.clearH + (i % 3) * parts.H * 0.11, Math.sin(a) * parts.crownW * 0.22]}
          rotation={[Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15]}
          material={trunk}
          castShadow
        >
          <cylinderGeometry args={[0.09 * scale, 0.17 * scale, parts.crownW * 0.55, 6]} />
        </mesh>
      ))}
      {parts.cards.map((c, i) => (
        <Card key={i} kind="leaf-cluster" color={c.color} seed={seed + i} position={c.pos} rotation={c.rot} size={c.size} />
      ))}
    </group>
  );
};

/** Aren/kawung: tiang hitam berijuk + daun menyirip tegak + tandan. */
export const ArenPalm: React.FC<SpeciesProps> = ({ position, seed = 2, scale = 1, rotationY = 0 }) => {
  const parts = useMemo(() => {
    const rand = mulberry32(seed * 27183);
    const H = (8 + rand() * 2.5) * scale;
    const fronds = 15 + Math.floor(rand() * 4);
    return {
      H,
      frondCards: Array.from({ length: fronds }, (_, i) => {
        const a = (i / fronds) * Math.PI * 2 + rand() * 0.4;
        // Dua cincin: pelepah muda tegak + pelepah tua menjuntai,
        // pangkal semua bertemu di bonggol mahkota (terbaca palem).
        const ring = i % 3 === 0 ? 0.55 : 0.05;
        const pitch = ring + rand() * 0.35;
        const L = (3.8 + rand() * 1.5) * scale;
        return {
          pos: [Math.cos(a) * L * 0.38, H + Math.sin(pitch) * L * 0.34, Math.sin(a) * L * 0.38] as Vec3,
          rot: [0, -a + Math.PI / 2, pitch - 0.62] as Vec3,
          size: [L, L * 0.56] as const,
          color: pick(rand),
        };
      }),
    };
  }, [seed, scale]);
  const trunk = useMemo(
    () => pigmentMaterial("#4A3826", { kind: "thatch", seed: 5, repeat: [3, 6], emissiveIntensity: 0.045 }),
    [],
  );
  const fruit = useMemo(() => pigmentMaterial("#7A5A2E", { kind: "stone", seed: 6, emissiveIntensity: 0.04 }), []);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, parts.H / 2, 0]} material={trunk} castShadow receiveShadow>
        <cylinderGeometry args={[0.24 * scale, 0.38 * scale, parts.H, 9]} />
      </mesh>
      {/* cincin bekas pelepah + bonggol mahkota tempat pelepah lahir */}
      {[0.22, 0.45, 0.68, 0.86].map((fy) => (
        <mesh key={fy} position={[0, parts.H * fy, 0]} material={trunk} castShadow>
          <cylinderGeometry args={[0.34 * scale, 0.37 * scale, 0.16 * scale, 9]} />
        </mesh>
      ))}
      <mesh position={[0, parts.H + 0.08 * scale, 0]} material={trunk} castShadow>
        <sphereGeometry args={[0.42 * scale, 10, 8]} />
      </mesh>
      {/* tandan buah menggantung di bawah mahkota */}
      {[0.5, 2.8].map((a, i) => (
        <group key={i} position={[Math.cos(a) * 0.42 * scale, parts.H - 0.55 * scale, Math.sin(a) * 0.42 * scale]}>
          {Array.from({ length: 7 }, (_, j) => (
            <mesh
              key={j}
              position={[(j % 3 - 1) * 0.13 * scale, -j * 0.11 * scale, ((j * 7) % 3 - 1) * 0.12 * scale]}
              material={fruit}
              castShadow
            >
              <sphereGeometry args={[0.11 * scale, 7, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      {parts.frondCards.map((c, i) => (
        <Card key={i} kind="frond" color={c.color} seed={seed + i} position={c.pos} rotation={c.rot} size={c.size} />
      ))}
    </group>
  );
};

/** Beringin/caringin: payung lebar + tirai akar gantung. */
export const Beringin: React.FC<SpeciesProps> = ({ position, seed = 3, scale = 1, rotationY = 0 }) => {
  const parts = useMemo(() => {
    const rand = mulberry32(seed * 40503);
    const H = (8 + rand() * 2.5) * scale;
    const crownW = H * (1.05 + rand() * 0.25);
    // Akar papan MENYENTUH TANAH (kolom penopang), bukan garis hitam
    // menggantung dari atas frame (cacat audit R6 di 4A/4B/4C/5A).
    // Sedikit akar muda pendek selalu berujung rumpun daun.
    const roots = Array.from({ length: 8 }, (_, i) => {
      const a = rand() * Math.PI * 2;
      const r = crownW * (0.2 + rand() * 0.24);
      const topY = H * (0.58 + rand() * 0.18);
      const grounded = i < 6;
      return {
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        topY,
        len: grounded ? topY + 0.4 : topY * 0.34,
        grounded,
      };
    });
    const cards = Array.from({ length: 15 }, (_, i) => {
      const a = (i / 15) * Math.PI * 2 + rand() * 0.45;
      const r = crownW * (0.13 + rand() * 0.34);
      return {
        pos: [Math.cos(a) * r, H * (0.6 + rand() * 0.3), Math.sin(a) * r] as Vec3,
        rot: [-0.35 - rand() * 0.55, rand() * Math.PI, (rand() - 0.5) * 0.5] as Vec3,
        size: [crownW * (0.44 + rand() * 0.2), crownW * 0.34] as const,
        color: pick(rand),
      };
    });
    return { H, crownW, roots, cards };
  }, [seed, scale]);
  const trunk = useMemo(() => barkMat(seed, "#6E5138"), [seed]);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, parts.H * 0.34, 0]} material={trunk} castShadow receiveShadow>
        <cylinderGeometry args={[0.5 * scale, 0.85 * scale, parts.H * 0.68, 10]} />
      </mesh>
      {[0.2, 1.7, 3.3, 4.9].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * parts.crownW * 0.24, parts.H * 0.72, Math.sin(a) * parts.crownW * 0.24]}
          rotation={[Math.sin(a) * 1.32, 0, -Math.cos(a) * 1.32]}
          material={trunk}
          castShadow
        >
          <cylinderGeometry args={[0.12 * scale, 0.24 * scale, parts.crownW * 0.58, 7]} />
        </mesh>
      ))}
      {/* akar papan beringin: kolom tebal berujung tanah; akar muda
          pendek berujung rumpun daun — nol garis menggantung telanjang */}
      {parts.roots.map((r, i) => (
        <group key={i}>
          <mesh
            position={[r.x, r.topY - r.len / 2, r.z]}
            rotation={[(r.z / parts.crownW) * 0.06, 0, -(r.x / parts.crownW) * 0.06]}
            material={trunk}
            castShadow
          >
            <cylinderGeometry args={[(r.grounded ? 0.07 : 0.04) * scale, (r.grounded ? 0.13 : 0.05) * scale, r.len, 7]} />
          </mesh>
          {!r.grounded && (
            <Card
              kind="leaf-cluster"
              color={CANOPY[i % CANOPY.length]}
              seed={seed + 40 + i}
              position={[r.x, r.topY - r.len - 0.25 * scale, r.z]}
              rotation={[-0.4, i * 1.7, 0]}
              size={[1.5 * scale, 1.1 * scale]}
            />
          )}
        </group>
      ))}
      {parts.cards.map((c, i) => (
        <Card key={i} kind="leaf-cluster" color={c.color} seed={seed + i * 2} position={c.pos} rotation={c.rot} size={c.size} />
      ))}
    </group>
  );
};

/** Rumpun bambu: kipas culm dari satu pangkal, daun hanya 1/3 atas. */
export const BambooClump: React.FC<SpeciesProps> = ({ position, seed = 4, scale = 1, rotationY = 0 }) => {
  const parts = useMemo(() => {
    const rand = mulberry32(seed * 65599);
    const culms = 11 + Math.floor(rand() * 9);
    return Array.from({ length: culms }, (_, i) => {
      const a = rand() * Math.PI * 2;
      const r = rand() * 0.55 * scale;
      const H = (7 + rand() * 3) * scale;
      const lean = (0.04 + rand() * 0.11) * (0.5 + r);
      return {
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        H,
        leanX: Math.cos(a) * lean,
        leanZ: Math.sin(a) * lean,
        spray: true,
        color: pick(rand),
      };
    });
  }, [seed, scale]);
  const culmMat = useMemo(
    () => pigmentMaterial("#7A9A52", { kind: "wood", seed: 8, repeat: [1, 14], emissiveIntensity: 0.05 }),
    [],
  );
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      {parts.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]} rotation={[c.leanZ, 0, -c.leanX]}>
          <mesh position={[0, c.H / 2, 0]} material={culmMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.035 * scale, 0.055 * scale, c.H, 7]} />
          </mesh>
          {c.spray && (
            <Card
              kind="bamboo-spray"
              color={c.color}
              seed={seed + i}
              position={[0.3 * scale, c.H * 0.76, 0]}
              rotation={[0, i * 1.3, -0.25]}
              size={[3.1 * scale, 3.8 * scale]}
            />
          )}
        </group>
      ))}
    </group>
  );
};

/** Pisang: pseudostem lunak + bilah raksasa + anakan + jantung. */
export const BananaPlant: React.FC<SpeciesProps> = ({ position, seed = 5, scale = 1, rotationY = 0 }) => {
  const parts = useMemo(() => {
    const rand = mulberry32(seed * 8191);
    const H = (3.0 + rand() * 1.1) * scale;
    const leaves = 6 + Math.floor(rand() * 3);
    return {
      H,
      cards: Array.from({ length: leaves }, (_, i) => {
        const a = (i / leaves) * Math.PI * 2 + rand() * 0.6;
        const L = (2.0 + rand() * 0.8) * scale;
        const droop = 0.35 + rand() * 0.55;
        return {
          pos: [Math.cos(a) * L * 0.36, H + (0.55 - droop) * L * 0.32, Math.sin(a) * L * 0.36] as Vec3,
          rot: [0, -a + Math.PI / 2, droop - 0.55] as Vec3,
          size: [L, L * 0.3] as const,
          color: pick(rand),
        };
      }),
    };
  }, [seed, scale]);
  const stem = useMemo(
    () => pigmentMaterial("#6E9A52", { kind: "cloth", seed: 9, repeat: [2, 3], emissiveIntensity: 0.05 }),
    [],
  );
  const heart = useMemo(() => pigmentMaterial("#6E2E4E", { kind: "pigment", seed: 10, emissiveIntensity: 0.05 }), []);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, parts.H / 2, 0]} material={stem} castShadow receiveShadow>
        <cylinderGeometry args={[0.13 * scale, 0.2 * scale, parts.H, 9]} />
      </mesh>
      {/* anakan di pangkal */}
      <mesh position={[0.42 * scale, parts.H * 0.18, 0.2 * scale]} rotation={[0, 0, -0.18]} material={stem} castShadow>
        <cylinderGeometry args={[0.06 * scale, 0.1 * scale, parts.H * 0.36, 7]} />
      </mesh>
      {/* jantung pisang ungu menggantung */}
      <mesh position={[0.3 * scale, parts.H * 0.82, 0.1 * scale]} rotation={[0, 0, 0.35]} material={heart} castShadow>
        <coneGeometry args={[0.13 * scale, 0.42 * scale, 8]} />
      </mesh>
      {parts.cards.map((c, i) => (
        <Card key={i} kind="banana" color={c.color} seed={seed + i} position={c.pos} rotation={c.rot} size={c.size} />
      ))}
    </group>
  );
};

export const SpeciesTree: React.FC<SpeciesProps & { species: TreeSpecies }> = ({ species, ...props }) => {
  switch (species) {
    case "hutan": return <ForestTree {...props} />;
    case "aren": return <ArenPalm {...props} />;
    case "beringin": return <Beringin {...props} />;
    case "bambu": return <BambooClump {...props} />;
    case "pisang": return <BananaPlant {...props} />;
  }
};

// ---------- cluster latar ter-instancing ----------

const SPECIES_MIX: Record<string, readonly TreeSpecies[]> = {
  "pondok-dayang": ["pisang", "aren", "beringin", "bambu", "pisang", "hutan"],
  "hutan-merantau": ["hutan", "bambu", "hutan", "aren", "beringin"],
  "pertemuan-mata-air": ["beringin", "pisang", "aren", "bambu", "hutan"],
  "sungai-citarum": ["bambu", "aren", "hutan", "bambu", "beringin"],
  "bukit-kain-merah": ["hutan", "bambu", "aren", "beringin"],
  gunung: ["hutan", "aren", "bambu"],
  "aerial-gunung": ["hutan", "aren"],
};
const DEFAULT_MIX: readonly TreeSpecies[] = ["hutan", "aren", "bambu", "beringin", "pisang"];

interface Xform {
  pos: Vec3;
  rotY: number;
  rotX?: number;
  rotZ?: number;
  scale: Vec3;
  color: string;
}

const InstancedBatch: React.FC<{
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  depth?: THREE.Material;
  distance?: THREE.Material;
  items: readonly Xform[];
  castShadow?: boolean;
}> = ({ geometry, material, depth, distance, items, castShadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      e.set(it.rotX ?? 0, it.rotY, it.rotZ ?? 0);
      q.setFromEuler(e);
      m.compose(
        new THREE.Vector3(...it.pos),
        q,
        new THREE.Vector3(...it.scale),
      );
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(it.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  if (items.length === 0) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      customDepthMaterial={depth}
      customDistanceMaterial={distance}
      castShadow={castShadow}
      receiveShadow
      frustumCulled={false}
    />
  );
};

/**
 * Hutan latar: semua pohon dipecah jadi batch instancing per jenis
 * bagian (batang, kartu daun, frond, bilah pisang, culm bambu, akar
 * gantung, banir) — ~7 draw call untuk puluhan pohon, siluet spesies
 * tetap terbaca. Koridor kamera selatan-tengah dijaga kosong.
 */
export const TreeCluster: React.FC<{
  locationId: LocationId;
  count?: number;
  seed?: number;
  radius?: number;
  minRadius?: number;
}> = ({ locationId, count = 26, seed = 9, radius = 42, minRadius = 9 }) => {
  const batches = useMemo(() => {
    const rand = mulberry32(seed * 65599);
    const mix = SPECIES_MIX[locationId] ?? DEFAULT_MIX;
    const trunks: Xform[] = [];
    const leafCards: Xform[] = [];
    const fronds: Xform[] = [];
    const blades: Xform[] = [];
    const culms: Xform[] = [];
    const sprays: Xform[] = [];
    const roots: Xform[] = [];
    const fins: Xform[] = [];
    for (let i = 0; i < count; i++) {
      const species = mix[Math.floor(rand() * mix.length)];
      const a = rand() * Math.PI * 2;
      const r = minRadius + rand() * (radius - minRadius);
      let x = Math.cos(a) * r;
      const z = Math.sin(a) * r - radius * 0.25;
      if (z > 1 && Math.abs(x) < 15) x = (x < 0 ? -1 : 1) * (15 + rand() * 8);
      const y = groundHeightAt(x, z, locationId) - 0.12;
      const [hMin, hMax] = SPECIES_HEIGHT_M[species];
      // Cap tinggi menurut jarak: pohon dekat tidak boleh jadi tiang
      // raksasa berkanopi di luar frame (audit R6 tepi kanan 4B/5A).
      const H = Math.min(hMin + rand() * (hMax - hMin), 6.2 + r * 0.3);
      const yaw = rand() * Math.PI * 2;
      if (species === "hutan") {
        const clearH = H * 0.48;
        trunks.push({ pos: [x, y + clearH / 2, z], rotY: yaw, scale: [0.95, clearH, 0.95], color: "#5E4630" });
        for (let f = 0; f < 5; f++) {
          const fa = yaw + (f / 5) * Math.PI * 2;
          fins.push({
            pos: [x + Math.cos(fa) * 0.8, y + 0.9, z + Math.sin(fa) * 0.8],
            rotY: -fa, scale: [1.8, 2.0, 0.16], color: "#54402C",
          });
        }
        const crownW = H * 0.62;
        for (let c = 0; c < 9; c++) {
          const ca = rand() * Math.PI * 2;
          const cr = crownW * (0.13 + rand() * 0.34);
          leafCards.push({
            pos: [x + Math.cos(ca) * cr, y + clearH + rand() * H * 0.4, z + Math.sin(ca) * cr],
            rotY: rand() * Math.PI, rotX: -0.4 - rand() * 0.5,
            scale: [crownW * 0.56, crownW * 0.4, 1], color: pick(rand),
          });
        }
      } else if (species === "aren") {
        trunks.push({ pos: [x, y + H / 2, z], rotY: yaw, scale: [0.62, H, 0.62], color: "#4A3826" });
        for (let c = 0; c < 14; c++) {
          const ca = (c / 14) * Math.PI * 2 + rand() * 0.4;
          const L = Math.min(5.4, H * 0.58);
          const droop = c % 3 === 0 ? 0.5 : 0.02;
          fronds.push({
            pos: [x + Math.cos(ca) * L * 0.38, y + H + L * (0.08 + droop * 0.4), z + Math.sin(ca) * L * 0.38],
            rotY: -ca + Math.PI / 2, rotZ: droop - 0.12 + rand() * 0.22,
            scale: [L, L * 0.56, 1], color: pick(rand),
          });
        }
      } else if (species === "beringin") {
        const crownW = H * 1.15;
        trunks.push({ pos: [x, y + H * 0.34, z], rotY: yaw, scale: [1.5, H * 0.68, 1.5], color: "#6E5138" });
        for (let c = 0; c < 11; c++) {
          const ca = rand() * Math.PI * 2;
          const cr = crownW * (0.13 + rand() * 0.34);
          leafCards.push({
            pos: [x + Math.cos(ca) * cr, y + H * (0.6 + rand() * 0.3), z + Math.sin(ca) * cr],
            rotY: rand() * Math.PI, rotX: -0.4 - rand() * 0.5,
            scale: [crownW * 0.5, crownW * 0.38, 1], color: pick(rand),
          });
        }
        // akar papan ke tanah saja — nol garis gantung di cluster
        for (let rt = 0; rt < 7; rt++) {
          const ra = rand() * Math.PI * 2;
          const rr = crownW * (0.2 + rand() * 0.24);
          const topY = H * (0.58 + rand() * 0.18);
          const len = topY + 0.4;
          roots.push({
            pos: [x + Math.cos(ra) * rr, y + topY - len / 2, z + Math.sin(ra) * rr],
            rotY: yaw, scale: [0.24, len, 0.24], color: "#5E4630",
          });
        }
      } else if (species === "bambu") {
        const n = 12 + Math.floor(rand() * 7);
        for (let c = 0; c < n; c++) {
          const ca = rand() * Math.PI * 2;
          const cr = rand() * 0.55;
          const ch = H * (0.8 + rand() * 0.35);
          culms.push({
            pos: [x + Math.cos(ca) * cr, y + ch / 2, z + Math.sin(ca) * cr],
            rotY: yaw, rotX: Math.sin(ca) * 0.07, rotZ: -Math.cos(ca) * 0.07,
            scale: [0.1, ch, 0.1], color: "#7A9A52",
          });
          if (c % 2 === 0) {
            sprays.push({
              pos: [x + Math.cos(ca) * (cr + 0.4), y + ch * 0.76, z + Math.sin(ca) * (cr + 0.4)],
              rotY: rand() * Math.PI, rotZ: -0.25,
              scale: [3.1, 3.9, 1], color: pick(rand),
            });
          }
        }
      } else {
        // pisang
        trunks.push({ pos: [x, y + H / 2, z], rotY: yaw, scale: [0.34, H, 0.34], color: "#6E9A52" });
        for (let c = 0; c < 7; c++) {
          const ca = (c / 7) * Math.PI * 2 + rand() * 0.6;
          const L = Math.min(2.8, H * 0.72);
          blades.push({
            pos: [x + Math.cos(ca) * L * 0.36, y + H + L * 0.08, z + Math.sin(ca) * L * 0.36],
            rotY: -ca + Math.PI / 2, rotZ: -0.1 + rand() * 0.5,
            scale: [L, L * 0.3, 1], color: pick(rand),
          });
        }
      }
    }
    return { trunks, leafCards, fronds, blades, culms, sprays, roots, fins };
  }, [locationId, count, seed, radius, minRadius]);

  const geos = useMemo(
    () => ({
      trunk: new THREE.CylinderGeometry(0.32, 0.55, 1, 8),
      card: new THREE.PlaneGeometry(1, 1),
      fin: new THREE.BoxGeometry(1, 1, 1),
    }),
    [],
  );
  const mats = useMemo(
    () => ({
      trunk: pigmentMaterial("#FFFFFF", { kind: "wood", seed: 4, repeat: [2, 3], emissiveIntensity: 0.04 }),
      leaf: foliageMaterial("leaf-cluster", "#FFFFFF", 3),
      frond: foliageMaterial("frond", "#FFFFFF", 4),
      blade: foliageMaterial("banana", "#FFFFFF", 5),
      spray: foliageMaterial("bamboo-spray", "#FFFFFF", 6),
    }),
    [],
  );
  // instanceColor mengalikan map: tekstur dibuat putih-ish lewat warna
  // dasar terang agar tint per-instance yang menentukan warna daun.
  return (
    <group>
      <InstancedBatch geometry={geos.trunk} material={mats.trunk} items={batches.trunks} />
      <InstancedBatch geometry={geos.trunk} material={mats.trunk} items={batches.culms} />
      <InstancedBatch geometry={geos.trunk} material={mats.trunk} items={batches.roots} />
      <InstancedBatch geometry={geos.fin} material={mats.trunk} items={batches.fins} />
      <InstancedBatch geometry={geos.card} material={mats.leaf.material} depth={mats.leaf.depth} distance={mats.leaf.distance} items={batches.leafCards} />
      <InstancedBatch geometry={geos.card} material={mats.frond.material} depth={mats.frond.depth} distance={mats.frond.distance} items={batches.fronds} />
      <InstancedBatch geometry={geos.card} material={mats.blade.material} depth={mats.blade.depth} distance={mats.blade.distance} items={batches.blades} />
      <InstancedBatch geometry={geos.card} material={mats.spray.material} depth={mats.spray.depth} distance={mats.spray.distance} items={batches.sprays} />
    </group>
  );
};

/** Kompatibilitas r5: satu pohon generik -> pohon hutan berspesies. */
export const Tree: React.FC<{ position: Vec3; seed?: number; scale?: number }> = ({
  position,
  seed = 1,
  scale = 1,
}) => <ForestTree position={position} seed={seed} scale={scale * 0.32} />;
