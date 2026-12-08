// Physically-Based Material (PBR) Factory & Instanced GLB Dressing Engine.
// Supports both CC0 external PBR maps and procedural Canvas2D normal/roughness generation,
// automatic world-Y bottom damp/moss grime injection, and 1-draw-call GLB InstancedMesh scattering.
import * as THREE from "three";
import { PBRMapTriplet } from "./assets";
import { SurfaceRegistry } from "./surfaceRegistry";
import { isInKeepOut, type KeepOutZone } from "./keepOut";

export type WorldDirtOpts = {
  bottomY?: number;
  topY?: number;
  color?: string;
  strength?: number;
  /** World-space FBM blotch/crack variation (0..1) breaking up large flat plaster/asphalt regions. */
  variation?: number;
  /** Surface rain wetness (0..1); creates glossy puddle pools & darker damp porous areas. */
  wetness?: number;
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

/** Applies height grime, world-space procedural FBM weathering, and reactive rain puddle gloss/roughness. */
export function applyWorldDirtShader(mat: THREE.MeshStandardMaterial, opts: WorldDirtOpts) {
  const { bottomY = 0.0, topY = 0.95, color = "#3a402e", strength = 0.42, variation = 0.32, wetness = 0.0 } = opts;
  const col = new THREE.Color(color);
  const uWet = { value: wetness };
  mat.userData.pbrWetnessUniform = uWet;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDirtCol = { value: col };
    sh.uniforms.uDirtMinY = { value: bottomY };
    sh.uniforms.uDirtMaxY = { value: topY };
    sh.uniforms.uDirtStr = { value: strength };
    sh.uniforms.uVarStr = { value: variation };
    sh.uniforms.uWetness = uWet;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPosDirt;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvec4 _wdP = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n_wdP = instanceMatrix * _wdP;\n#endif\nvWorldPosDirt = ( modelMatrix * _wdP ).xyz;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vWorldPosDirt;
uniform vec3 uDirtCol;
uniform float uDirtMinY;
uniform float uDirtMaxY;
uniform float uDirtStr;
uniform float uVarStr;
uniform float uWetness;
float _wdHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float _wdNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(_wdHash(i), _wdHash(i + vec2(1.0, 0.0)), u.x),
    mix(_wdHash(i + vec2(0.0, 1.0)), _wdHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float _wdFbm(vec2 p) {
  return _wdNoise(p) * 0.62 + _wdNoise(p * 2.35 + 11.4) * 0.28 + _wdNoise(p * 5.7 + 3.2) * 0.10;
}`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
vec2 _wdCoord = vWorldPosDirt.xz * 0.48 + vec2(vWorldPosDirt.y * 0.62, vWorldPosDirt.z * 0.31);
float _wdF = _wdFbm(_wdCoord);
float _wdFine = _wdNoise(_wdCoord * 3.8);
float _dirtK = (1.0 - smoothstep(uDirtMinY, uDirtMaxY, vWorldPosDirt.y)) * uDirtStr * (0.72 + 0.56 * _wdF);
diffuseColor.rgb = mix(diffuseColor.rgb, uDirtCol, clamp(_dirtK, 0.0, 0.85));
// Subtle macro-micro mineral stains breaking up clean uniform surfaces
diffuseColor.rgb *= mix(1.0, 0.82 + 0.34 * _wdF + 0.08 * _wdFine, uVarStr);
float _wetPuddle = uWetness * smoothstep(0.46, 0.68, _wdF) * (1.0 - smoothstep(0.05, 0.35, abs(vWorldPosDirt.y)));
diffuseColor.rgb *= mix(1.0, 0.56, _wetPuddle * 0.78 + uWetness * 0.18);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + _dirtK * 0.22 + (_wdF - 0.5) * 0.16 * uVarStr, 0.06, 1.0);
roughnessFactor = mix(roughnessFactor, 0.07, clamp(_wetPuddle, 0.0, 0.94));`,
      );
  };
  mat.customProgramCacheKey = () =>
    `pbr_dirt2_${bottomY.toFixed(2)}_${topY.toFixed(2)}_${strength.toFixed(2)}_${variation.toFixed(2)}`;
}

/** Updates reactive rain puddle & damp-surface wetness across all world PBR materials in one pass. */
export function setPBRWetness(root: THREE.Object3D, wetness: number): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const u = m?.userData?.pbrWetnessUniform as { value: number } | undefined;
      if (u) u.value = wetness;
    }
  });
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
  const img = albedoTex.image as (HTMLCanvasElement & { __isHeadlessStub?: boolean }) | undefined;
  if (!img || !img.getContext || img.__isHeadlessStub) {
    // Fallback neutral 1x1 maps when texture has no real browser pixel backing (headless Node stubs)
    const flatN = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    flatN.needsUpdate = true;
    const flatR = new THREE.DataTexture(new Uint8Array([215, 215, 215, 255]), 1, 1);
    flatR.needsUpdate = true;
    const res = { map: albedoTex, normalMap: flatN, roughnessMap: flatR };
    pbrGenCache.set(cacheKey, res);
    return res;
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
  opts: {
    desaturate?: number;
    roughness?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
    /**
     * Surface registry to ground-check every instance against (Stage 1,
     * S3b, L063). Behaviour when a registry is passed (chosen per call):
     * - `"drop"` (default): instances over water / void / unregistered
     *   ground are SKIPPED and listed in a `console.warn` — bulk scatter
     *   must not nuke a whole build over one bad seed, but the drop is
     *   always logged so it cannot hide.
     * - `"reject"`: the first bad instance throws `[WATER_CLIP]` /
     *   `[VOID_SURFACE]` / `[NO_SURFACE]`, like `placeCC0Model`.
     * - `"off"`: no check (legacy callers without a registry).
     */
    surfaceRegistry?: SurfaceRegistry;
    surfaceCheck?: "drop" | "reject" | "off";
    /**
     * Keep-out zones to drop instances from (Stage 4, S4a, L088).
     * Checked together with the surface registry in `"drop"` mode (and
     * before the surface check in `"reject"` mode, throwing `[KEEPOUT]`).
     * Omit = no keep-out check (legacy callers).
     */
    keepOutZones?: KeepOutZone[];
  } = {},
): THREE.Group {
  const { desaturate = 0.25, roughness = 0.85, castShadow = true, receiveShadow = true, surfaceRegistry, surfaceCheck, keepOutZones } = opts;
  const group = new THREE.Group();
  if (!items.length) return group;

  // S3b: ground-check the scatter BEFORE instancing. A plant in the gutter
  // is the exact defect class the audit found (anthurium growing out of
  // the water strip) — it must never be instanced.
  let keptItems = items;
  const checkMode = surfaceCheck ?? (surfaceRegistry || keepOutZones ? "drop" : "off");
  if ((surfaceRegistry || keepOutZones) && checkMode !== "off") {
    const dropped: Array<{ pos: [number, number, number]; reason: string }> = [];
    keptItems = items.filter((it) => {
      try {
        // Stage 4 (S4a): keep-out runs before the surface check — a
        // scatter inside the hero lot / road / staging / door / gutter
        // is forbidden whatever surface it stands on.
        const ko = keepOutZones ? isInKeepOut(keepOutZones, it.pos[0], it.pos[2]) : null;
        if (ko) {
          throw new Error(`[KEEPOUT] inside keep-out zone '${ko.id}' (${ko.reason})`);
        }
        if (surfaceRegistry) surfaceRegistry.checkPlacement({ id: "instanced_scatter", x: it.pos[0], z: it.pos[2] });
        return true;
      } catch (err) {
        if (checkMode === "reject") throw err;
        dropped.push({ pos: it.pos, reason: err instanceof Error ? err.message.split("\n")[0] : String(err) });
        return false;
      }
    });
    if (dropped.length) {
      console.warn(
        `[SURFACE_DROP] createInstancedGLBCluster dropped ${dropped.length}/${items.length} instances over water/void/unregistered ground:\n` +
          dropped.map((d) => `  - (${d.pos[0].toFixed(2)}, ${d.pos[2].toFixed(2)}): ${d.reason}`).join("\n"),
      );
    }
    if (!keptItems.length) return group;
  }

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
      color: keptItems.some((x) => x.tint) ? "#ffffff" : baseCol,
      map: stdSrc?.map ?? null,
      roughness,
      metalness: 0.0,
      envMapIntensity: 0.78,
    });

    const geom = mesh.geometry.clone();
    geom.applyMatrix4(mesh.matrixWorld);
    const im = new THREE.InstancedMesh(geom, mat, keptItems.length);
    im.castShadow = castShadow;
    im.receiveShadow = receiveShadow;

    keptItems.forEach((it, idx) => {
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
