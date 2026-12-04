// Water surface (concentric ripples, specular glint, semi-transparency) +
// Underwater Biome Kit (animated caustics, volumetric god-rays, swaying water plants, 3D cartoon fish).
import * as THREE from "three";
import { NOINK } from "./ink";
import { twoTone, untone, LFB } from "./shade";
import { waterNear, waterFar } from "./paint";
import { LOOK, LightKey } from "./lights";
import { SurfaceZone } from "./propContract";
import { SurfaceRegistry } from "./surfaceRegistry";

export type SurfaceWaterHandle = {
  mesh: THREE.Mesh;
  update: (t: number, light: LightKey, rippleCenter?: [number, number], ripplePhase?: number) => void;
};

/**
 * Unified water registration (Stage 1, S2d/S3a — L062). The repo used to
 * have THREE water sources that did not know each other — the street gutter
 * (`architecture.ts`), `createStreetDrainageChannel` (`dressing.ts`), and
 * free `createSurfaceWater` (`water.ts`) — and NONE of them registered a
 * surface, so `[WATER_CLIP]` could never fire. Every water feature MUST go
 * through this function: it registers the `kind: "water"` zone in the
 * registry (so `resolveSurfaceAt` / `checkPlacement` can see it) and
 * returns the zone. Pass `registry: null` ONLY for legacy callers that
 * predate the registry — new builders must pass the street/world registry.
 * The water `mesh` itself is built by the caller (gutter plane, channel
 * bed, shader surface) and is optional here; registration is the point.
 */
export interface WaterFeatureSpec {
  id: string;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  /** Y of the water top surface (default 0). */
  topY?: number;
}

export function createWaterFeature(
  registry: SurfaceRegistry | null | undefined,
  spec: WaterFeatureSpec,
): SurfaceZone {
  const zone: SurfaceZone = {
    id: spec.id,
    kind: "water",
    xMin: spec.xMin,
    xMax: spec.xMax,
    zMin: spec.zMin,
    zMax: spec.zMax,
    topY: spec.topY ?? 0,
  };
  registry?.register(zone);
  return zone;
}

/** Creates a stylized water surface with drifting wave marks, animated concentric ripples, and optional transparency. */
export function createSurfaceWater(
  width: number,
  length: number,
  y: number,
  opts: { transparent?: boolean; opacity?: number; center?: [number, number]; registry?: SurfaceRegistry | null; zoneId?: string } = {},
): SurfaceWaterHandle {
  const { transparent = true, opacity = 0.78, center = [0, 0], registry = null, zoneId = "surface_water" } = opts;
  const wNear = waterNear();
  const wFar = waterFar();
  for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }

  const uniforms: Record<string, THREE.IUniform> = {
    wNearC: { value: new THREE.Color() },
    wMidC: { value: new THREE.Color() },
    wFarC: { value: new THREE.Color() },
    wCrest: { value: new THREE.Color() },
    wTrough: { value: new THREE.Color() },
    wGlint: { value: new THREE.Color() },
    wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) },
    wNearTex: { value: wNear },
    wFarTex: { value: wFar },
    wTime: { value: 0 },
    wOpacity: { value: opacity },
    wRipplePos: { value: new THREE.Vector2(center[0], center[1]) },
    wRipplePhase: { value: 0 },
  };

  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent, opacity, depthWrite: !transparent });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
        uniform sampler2D wNearTex, wFarTex;
        uniform float wTime, wOpacity, wRipplePhase;
        uniform vec2 wRipplePos;
        varying vec3 vWP;`,
      )
      .replace(
        "#include <map_fragment>",
        `vec3 vd = cameraPosition - vWP;
        float dist = length(vd);
        float s = clamp(abs(vd.y) / max(dist, 0.001), 0.0, 1.0);
        vec3 base = mix(mix(wFarC, wMidC, smoothstep(0.08, 0.30, s)), wNearC, smoothstep(0.28, 0.72, s));
        vec2 uvN = vWP.xz / 8.0 + vec2(wTime * 0.035, wTime * 0.012);
        vec2 uvF = vWP.xz / 24.0 + vec2(wTime * 0.015, -wTime * 0.01);
        vec3 mN = texture2D(wNearTex, uvN).rgb;
        vec3 mF = texture2D(wFarTex, uvF).rgb;
        float farMix = smoothstep(8.0, 45.0, dist);
        vec3 marks = mix(mN, mF, farMix);
        float rd = length(vWP.xz - wRipplePos);
        float ring = 0.0;
        if (wRipplePhase > 0.001 && rd < 2.2) {
          float rr = fract(wRipplePhase) * 1.8;
          ring = smoothstep(0.10, 0.0, abs(rd - rr)) * (1.0 - fract(wRipplePhase)) * 0.9;
        }
        vec3 col = mix(base, wTrough, marks.g * 0.45);
        col = mix(col, wCrest, clamp(marks.r * 0.55 + ring, 0.0, 1.0));
        col += wGlint * marks.b * 0.45;
        diffuseColor.rgb = col;
        diffuseColor.a = wOpacity;`,
      )
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace(
        "#include <lights_fragment_end>",
        "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);",
      );
  };
  mat.customProgramCacheKey = () => `surfaceWater_${transparent ? "t" : "o"}`;

  const geo = new THREE.PlaneGeometry(width, length, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(center[0], y, center[1]);
  mesh.receiveShadow = true;

  // S3a: a free water surface is water DATA, not just a mesh — register it
  // so props can never be placed on it unnoticed. Legacy callers without a
  // registry keep the old behaviour (registered nowhere).
  createWaterFeature(registry, {
    id: zoneId,
    xMin: center[0] - width / 2,
    xMax: center[0] + width / 2,
    zMin: center[1] - length / 2,
    zMax: center[1] + length / 2,
    topY: y,
  });

  const update = (t: number, light: LightKey, rippleCenter?: [number, number], ripplePhase = 0) => {
    const w = LOOK[light].water;
    untone(w.near, uniforms.wNearC.value as THREE.Color);
    untone(w.mid, uniforms.wMidC.value as THREE.Color);
    untone(w.far, uniforms.wFarC.value as THREE.Color);
    untone(w.crest, uniforms.wCrest.value as THREE.Color);
    untone(w.trough, uniforms.wTrough.value as THREE.Color);
    untone(w.glint, uniforms.wGlint.value as THREE.Color);
    (uniforms.wShade.value as THREE.Vector3).set(...w.shade);
    uniforms.wTime.value = t;
    uniforms.wRipplePhase.value = ripplePhase;
    if (rippleCenter) (uniforms.wRipplePos.value as THREE.Vector2).set(rippleCenter[0], rippleCenter[1]);
  };

  return { mesh, update };
}

/** Procedural animated caustics material for underwater walls, rocks, and beds. */
export function createCausticsMaterial(baseHex: string, causticsHex = "#e2ffbd"): {
  mat: THREE.MeshLambertMaterial;
  uTime: { value: number };
} {
  const uTime = { value: 0 };
  const mat = twoTone(new THREE.MeshLambertMaterial({ color: baseHex }));
  const orig = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, renderer) => {
    orig(sh, renderer);
    sh.uniforms.uCaustTime = uTime;
    sh.uniforms.uCaustCol = { value: new THREE.Color(causticsHex) };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCWP;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvCWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uCaustTime;
        uniform vec3 uCaustCol;
        varying vec3 vCWP;
        float caustWave(vec2 p, float t) {
          float v1 = sin(p.x * 2.1 + t * 1.4 + sin(p.y * 1.6 - t * 1.1));
          float v2 = sin(p.y * 2.4 - t * 1.2 + cos(p.x * 1.9 + t * 0.9));
          float c = 1.0 - abs(v1 + v2) * 0.5;
          return pow(clamp(c, 0.0, 1.0), 4.0);
        }`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float cPat = caustWave(vCWP.xz * 0.65 + vCWP.y * 0.25, uCaustTime);
        diffuseColor.rgb += uCaustCol * cPat * 0.42;`,
      );
  };
  mat.customProgramCacheKey = () => "causticsTwoTone_" + baseHex;
  return { mat, uTime };
}

/** Volumetric god-ray light shafts for underwater or sunlit indoor scenes (placed on NOINK). */
export function createGodRays(parent: THREE.Object3D, positions: [number, number, number][], height = 5, width = 1.6, col = "#dff8c8"): THREE.Mesh[] {
  const cv = document.createElement("canvas");
  cv.width = 128; cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0.45)");
  gr.addColorStop(0.55, "rgba(255,255,255,0.18)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(44, 0); g.lineTo(84, 0); g.lineTo(124, 256); g.lineTo(4, 256); g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(cv);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, color: col, transparent: true, opacity: 0.48, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const geo = new THREE.PlaneGeometry(width, height);
  return positions.map(([x, y, z], i) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.z = -0.18 + (i % 3) * 0.05;
    m.layers.set(NOINK);
    m.renderOrder = 4;
    parent.add(m);
    return m;
  });
}

/** Stylized 3D cartoon fish with blinking/expressive eye + tail swim animation. */
export function createToonFish(opts: { bodyCol?: string; finCol?: string; scale?: number; eyelash?: boolean } = {}) {
  const { bodyCol = "#d9d872", finCol = "#e8e8a8", scale = 1, eyelash = true } = opts;
  const group = new THREE.Group();
  const bodyGeo = new THREE.SphereGeometry(0.45, 24, 18);
  bodyGeo.scale(1.25, 0.92, 0.68);
  const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: bodyCol }));
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  const tailGeo = new THREE.ConeGeometry(0.32, 0.55, 4);
  tailGeo.rotateZ(-Math.PI / 2);
  tailGeo.scale(1, 1, 0.25);
  const tailMat = twoTone(new THREE.MeshLambertMaterial({ color: finCol }));
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.position.set(0.68, 0, 0);
  group.add(tail);

  const dorsalGeo = new THREE.BoxGeometry(0.28, 0.22, 0.05);
  const dorsal = new THREE.Mesh(dorsalGeo, tailMat);
  dorsal.position.set(0.05, 0.44, 0);
  dorsal.rotation.z = -0.3;
  group.add(dorsal);

  // Cute cartoon eyes on both sides (NOINK layer for clean crispness)
  const eyeGeo = new THREE.SphereGeometry(0.11, 14, 12);
  const eyeWhite = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const pupilGeo = new THREE.SphereGeometry(0.065, 12, 10);
  const pupilMat = new THREE.MeshBasicMaterial({ color: "#1c1722" });
  for (const side of [-1, 1]) {
    const ew = new THREE.Mesh(eyeGeo, eyeWhite);
    ew.position.set(-0.34, 0.08, side * 0.24);
    ew.layers.set(NOINK);
    const ep = new THREE.Mesh(pupilGeo, pupilMat);
    ep.position.set(-0.39, 0.08, side * 0.30);
    ep.layers.set(NOINK);
    group.add(ew, ep);
    if (eyelash) {
      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), pupilMat);
      lash.position.set(-0.30, 0.19, side * 0.27);
      lash.rotation.z = 0.4;
      lash.layers.set(NOINK);
      group.add(lash);
    }
  }

  group.scale.setScalar(scale);
  return {
    group,
    animate: (t: number, speed = 6) => {
      tail.rotation.y = Math.sin(t * speed) * 0.38;
      group.position.y += Math.sin(t * 2.2) * 0.002;
    },
  };
}
