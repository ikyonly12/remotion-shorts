// Photogrammetry CC0 Wall-Leakage, Moss-Stain & Road-Marking Decal Engine (v3.1.0).
// Loads AmbientCG CC0 1K decals (Color + Opacity + Normal + Roughness) with polygonOffset
// anti-Z-fighting so plaster walls, window sills, and concrete alleys look authentically lived-in.
import * as THREE from "three";
import { staticFile } from "remotion";
import { CC0_DECALS } from "./glbRegistry";
import { NOINK } from "./ink";

export interface LoadedDecalMaps {
  map: THREE.Texture;
  alphaMap?: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

const decalTexCache = new Map<string, Promise<THREE.Texture>>();
const decalLoader = new THREE.TextureLoader();

function loadDecalTex(relPath: string, srgb: boolean): Promise<THREE.Texture> {
  const key = `${relPath}|${srgb ? "srgb" : "lin"}`;
  let p = decalTexCache.get(key);
  if (!p) {
    p = decalLoader.loadAsync(staticFile(relPath)).then((t) => {
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 8;
      return t;
    });
    decalTexCache.set(key, p);
  }
  return p;
}

/** Preloads requested AmbientCG CC0 decals cleanly in parallel (pass into Remotion waitForAssets). */
export async function preloadDecals(keys: readonly string[]): Promise<Record<string, LoadedDecalMaps>> {
  const out: Record<string, LoadedDecalMaps> = {};
  await Promise.all(
    keys.map(async (k) => {
      const spec = CC0_DECALS[k];
      if (!spec) return;
      const [map, alphaMap, normalMap, roughnessMap] = await Promise.all([
        loadDecalTex(spec.color, true),
        spec.opacity ? loadDecalTex(spec.opacity, false) : Promise.resolve(undefined),
        spec.normal ? loadDecalTex(spec.normal, false) : Promise.resolve(undefined),
        spec.roughness ? loadDecalTex(spec.roughness, false) : Promise.resolve(undefined),
      ]);
      out[k] = { map, alphaMap, normalMap, roughnessMap };
    }),
  );
  return out;
}

export interface PlaceDecalOpts {
  pos: [number, number, number];
  rot?: [number, number, number];
  width: number;
  height: number;
  opacity?: number;
  tintHex?: string;
}

/**
 * Places a non-Z-fighting photogrammetry weathering decal onto any wall (`rot: [0, yaw, 0]`)
 * or road surface (`rot: [-Math.PI/2, 0, yaw]`) using polygonOffset priority.
 */
export function createPBRDecal(maps: LoadedDecalMaps | undefined, opts: PlaceDecalOpts): THREE.Mesh {
  const { pos, rot = [0, 0, 0], width, height, opacity = 0.88, tintHex = "#ffffff" } = opts;
  const useMultiply = !maps?.alphaMap;
  const mat = new THREE.MeshStandardMaterial({
    color: tintHex,
    map: maps?.map ?? null,
    alphaMap: maps?.alphaMap ?? null,
    normalMap: maps?.normalMap ?? null,
    roughnessMap: maps?.roughnessMap ?? null,
    roughness: 0.9,
    metalness: 0.0,
    transparent: true,
    opacity,
    blending: useMultiply ? THREE.MultiplyBlending : THREE.NormalBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.FrontSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.receiveShadow = true;
  mesh.layers.set(NOINK);
  return mesh;
}
