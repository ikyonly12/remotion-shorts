// Physically-Based Material (PBR) Factory & Instanced GLB Dressing Engine.
// Supports both CC0 external PBR maps and procedural Canvas2D normal/roughness generation,
// automatic world-Y bottom damp/moss grime injection, and 1-draw-call GLB InstancedMesh scattering.
import * as THREE from "three";
import { PBRMapTriplet } from "./assets";

export type WorldDirtOpts = {
  bottomY?: number;
  topY?: number;
  color?: string;
  strength?: number;
};

export type PBRMatOpts = {
  key: string;
  color?: string;
  triplet?: PBRMapTriplet | null;
  map?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
  roughnessMap?: THREE.Texture | null;
  roughness?: number;
  metalness?: number;
  normalScale?: number;
  envMapIntensity?: number;
  side?: THREE.Side;
  alphaTest?: number;
  transparent?: boolean;
  opacity?: number;
  worldDirt?: WorldDirtOpts;
};

/** Applies height-based grime / dampness gradient near ground level (eliminates clean "plastic" lower walls). */
export function applyWorldDirtShader(mat: THREE.MeshStandardMaterial, opts: WorldDirtOpts) {
  const { bottomY = 0.0, topY = 0.95, color = "#3a402e", strength = 0.42 } = opts;
  const col = new THREE.Color(color);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDirtCol = { value: col };
    sh.uniforms.uDirtMinY = { value: bottomY };
    sh.uniforms.uDirtMaxY = { value: topY };
    sh.uniforms.uDirtStr = { value: strength };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPosDirt;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvec4 _wdP = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n_wdP = instanceMatrix * _wdP;\n#endif\nvWorldPosDirt = ( modelMatrix * _wdP ).xyz;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vWorldPosDirt;\nuniform vec3 uDirtCol;\nuniform float uDirtMinY;\nuniform float uDirtMaxY;\nuniform float uDirtStr;",
      )
      .replace(
        "#include <map_fragment>",
        "#include <map_fragment>\nfloat _dirtK = (1.0 - smoothstep(uDirtMinY, uDirtMaxY, vWorldPosDirt.y)) * uDirtStr;\ndiffuseColor.rgb = mix(diffuseColor.rgb, uDirtCol, clamp(_dirtK, 0.0, 0.85));",
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + _dirtK * 0.25, 0.05, 1.0);",
      );
  };
  mat.customProgramCacheKey = () => `pbr_dirt_${bottomY.toFixed(2)}_${topY.toFixed(2)}_${strength.toFixed(2)}`;
}

/** Builds a PBR MeshStandardMaterial with natural dielectric defaults and optional ground damp weathering. */
export function makePBRMat(opts: PBRMatOpts): THREE.MeshStandardMaterial {
  const {
    color = "#ffffff",
    triplet,
    map,
    normalMap,
    roughnessMap,
    roughness = 0.88,
    metalness = 0.02,
    normalScale = 0.95,
    envMapIntensity = 0.85,
    side = THREE.FrontSide,
    alphaTest = 0,
    transparent = false,
    opacity = 1,
    worldDirt,
  } = opts;

  const mat = new THREE.MeshStandardMaterial({
    color,
    map: map ?? triplet?.map ?? null,
    normalMap: normalMap ?? triplet?.normalMap ?? null,
    roughnessMap: roughnessMap ?? triplet?.roughnessMap ?? null,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    roughness,
    metalness,
    envMapIntensity,
    side,
    alphaTest,
    transparent,
    opacity,
  });

  if (worldDirt) applyWorldDirtShader(mat, worldDirt);
  return mat;
}

const pbrGenCache = new Map<string, PBRMapTriplet>();

/** Generates matching linear Normal & Roughness maps from any Canvas2D procedural albedo texture. */
export function canvasToPBRMaps(
  key: string,
  albedoTex: THREE.Texture,
  opts: { bumpStrength?: number; minRough?: number; maxRough?: number } = {},
): PBRMapTriplet {
  const cacheKey = `${key}|${opts.bumpStrength ?? 2.2}|${opts.minRough ?? 0.55}|${opts.maxRough ?? 0.95}`;
  const hit = pbrGenCache.get(cacheKey);
  if (hit) return hit;

  const { bumpStrength = 2.2, minRough = 0.55, maxRough = 0.95 } = opts;
  const img = albedoTex.image as HTMLCanvasElement | undefined;
  if (!img || !img.getContext) {
    // Fallback neutral 2x2 maps if texture has no 2D canvas backing
    const flatN = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    flatN.needsUpdate = true;
    const flatR = new THREE.DataTexture(new Uint8Array([215, 215, 215, 255]), 1, 1);
    flatR.needsUpdate = true;
    return { map: albedoTex, normalMap: flatN, roughnessMap: flatR };
  }

  const w = img.width;
  const h = img.height;
  const ctx = img.getContext("2d")!;
  const src = ctx.getImageData(0, 0, w, h).data;

  const luma = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    luma[i] = (0.299 * src[i * 4] + 0.587 * src[i * 4 + 1] + 0.114 * src[i * 4 + 2]) / 255.0;
  }

  const nCanvas = document.createElement("canvas");
  nCanvas.width = w;
  nCanvas.height = h;
  const nCtx = nCanvas.getContext("2d")!;
  const nImg = nCtx.createImageData(w, h);

  const rCanvas = document.createElement("canvas");
  rCanvas.width = w;
  rCanvas.height = h;
  const rCtx = rCanvas.getContext("2d")!;
  const rImg = rCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const ym = (y - 1 + h) % h;
    const yp = (y + 1) % h;
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w;
      const xp = (x + 1) % w;
      const dx = (luma[y * w + xp] - luma[y * w + xm]) * bumpStrength;
      const dy = (luma[yp * w + x] - luma[ym * w + x]) * bumpStrength;
      const invLen = 1.0 / Math.hypot(-dx, -dy, 1.0);
      const nx = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      const ny = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      const nz = Math.round(((1.0 * invLen) * 0.5 + 0.5) * 255);
      const idx = (y * w + x) * 4;
      nImg.data[idx] = nx;
      nImg.data[idx + 1] = ny;
      nImg.data[idx + 2] = nz;
      nImg.data[idx + 3] = 255;

      // Darker cracks/grout = rougher; brighter raised surfaces = slightly smoother
      const rv = Math.round((minRough + (1.0 - luma[y * w + x]) * (maxRough - minRough)) * 255);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = albedoTex.wrapS;
  normalMap.wrapT = albedoTex.wrapT;
  normalMap.repeat.copy(albedoTex.repeat);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = albedoTex.wrapS;
  roughnessMap.wrapT = albedoTex.wrapT;
  roughnessMap.repeat.copy(albedoTex.repeat);
  roughnessMap.anisotropy = 8;

  const out = { map: albedoTex, normalMap, roughnessMap };
  pbrGenCache.set(cacheKey, out);
  return out;
}

export type InstanceSpec = {
  pos: [number, number, number];
  rotY?: number;
  scale?: number | [number, number, number];
  tint?: string;
};

/** Scatters a loaded GLB asset as PBR InstancedMeshes with natural per-instance tinting (1 draw call per submesh). */
export function createInstancedGLBCluster(
  glbScene: THREE.Group,
  items: InstanceSpec[],
  opts: { desaturate?: number; roughness?: number; castShadow?: boolean; receiveShadow?: boolean } = {},
): THREE.Group {
  const { desaturate = 0.25, roughness = 0.85, castShadow = true, receiveShadow = true } = opts;
  const group = new THREE.Group();
  if (!items.length) return group;

  const dummy = new THREE.Object3D();
  const baseCol = new THREE.Color();
  const tintCol = new THREE.Color();
  const hsl = { h: 0, s: 0, l: 0 };

  glbScene.updateMatrixWorld(true);
  glbScene.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;

    const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const stdSrc = srcMat as THREE.MeshStandardMaterial;
    baseCol.copy(stdSrc?.color ?? new THREE.Color("#7c9658"));
    baseCol.getHSL(hsl);
    baseCol.setHSL(hsl.h, hsl.s * (1.0 - desaturate), Math.min(0.75, hsl.l * 0.92));

    const mat = new THREE.MeshStandardMaterial({
      color: items.some((x) => x.tint) ? "#ffffff" : baseCol,
      map: stdSrc?.map ?? null,
      roughness,
      metalness: 0.0,
      envMapIntensity: 0.78,
    });

    const geom = mesh.geometry.clone();
    geom.applyMatrix4(mesh.matrixWorld);
    const im = new THREE.InstancedMesh(geom, mat, items.length);
    im.castShadow = castShadow;
    im.receiveShadow = receiveShadow;

    items.forEach((it, idx) => {
      dummy.position.set(it.pos[0], it.pos[1], it.pos[2]);
      dummy.rotation.set(0, it.rotY ?? 0, 0);
      if (Array.isArray(it.scale)) {
        dummy.scale.set(it.scale[0], it.scale[1], it.scale[2]);
      } else {
        const sc = it.scale ?? 1;
        dummy.scale.set(sc, sc, sc);
      }
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);

      if (it.tint) {
        tintCol.set(it.tint).multiply(baseCol);
        im.setColorAt(idx, tintCol);
      } else if (mat.color.getHex() === 0xffffff) {
        im.setColorAt(idx, baseCol);
      }
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    group.add(im);
  });

  return group;
}
