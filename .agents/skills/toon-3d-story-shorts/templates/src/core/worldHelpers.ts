// Reusable sky-shader, camera-relative sun, hemisphere/fill lights, and cloud helper for any story world.
import * as THREE from "three";
import { LIGHTS, LOOK, LightKey } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { ctex, cloudHD } from "./paint";
import { Cam, V3, clamp01 } from "./camera";
import { CARD_K } from "./cardshade";
import { bakePMREMEnv } from "./assets";
import { setPBRWetness } from "./pbr";
import { PbrProfileId, PbrQualityProfile, resolvePbrProfile } from "./qualityProfile";

const discTex = () =>
  ctex("sunDisc", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

const haloTex = () =>
  ctex("sunHalo", 256, 256, (g) => {
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - clamp01((u - 0.8) / 0.2));
        const i = (y * 256 + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
    }
    g.putImageData(im, 0, 0);
  });

export type SkyRig = {
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
  sky: THREE.Mesh;
  skyMat: THREE.ShaderMaterial;
  fog: THREE.Fog;
  sunDisc: THREE.Sprite;
  sunHalo: THREE.Sprite;
  clouds: THREE.Mesh[];
  cloudMaps: Record<LightKey, THREE.Texture[]>;
  sunCache: Map<number, THREE.Vector3>;
};

export function createSkyRig(root: THREE.Object3D, opts: { shadowRange?: number; withClouds?: boolean } = {}): SkyRig {
  const { shadowRange = 46, withClouds = true } = opts;
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
      c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      uSunDir: { value: new THREE.Vector3(0, 0.35, -0.94) },
      uSunGlowCol: { value: new THREE.Color("#ffb56b") },
      uSunGlowStr: { value: 0.0 },
      uHorizonWarm: { value: 0.0 },
      uStars: { value: 0.0 },
      uBelowHorizonFade: { value: 0.0 },
      uGroundHazeCol: { value: new THREE.Color("#2a323a") },
    },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 c0, c1, c2, c3, c4, uSunDir, uSunGlowCol, uGroundHazeCol; uniform vec4 e;
      uniform float uSunGlowStr, uHorizonWarm, uStars, uBelowHorizonFade; varying vec3 vP;
      float _skyHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float _skyNoise(vec2 p){
        vec2 i = floor(p), f = fract(p), u = f*f*(3.0-2.0*f);
        return mix(mix(_skyHash(i), _skyHash(i+vec2(1.0,0.0)), u.x), mix(_skyHash(i+vec2(0.0,1.0)), _skyHash(i+vec2(1.0,1.0)), u.x), u.y);
      }
      void main(){
        vec3 d = normalize(vP);
        float el = asin(clamp(d.y, -1.0, 1.0));
        vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
        c = mix(c, c2, smoothstep(e.x, e.y, el));
        c = mix(c, c3, smoothstep(e.y, e.z, el));
        c = mix(c, c4, smoothstep(e.z, e.w, el));
        if (uSunGlowStr > 0.001) {
          float mu = max(0.0, dot(d, normalize(uSunDir)));
          float hBand = 1.0 - smoothstep(0.0, 0.55, max(0.0, el));
          c += uSunGlowCol * (pow(mu, 4.0) * 0.42 + pow(mu, 18.0) * 0.55) * uSunGlowStr;
          c = mix(c, c + uSunGlowCol * 0.45, hBand * uHorizonWarm * (0.35 + 0.65 * mu));
        }
        if (uStars > 0.001 && el > 0.04) {
          float n = _skyNoise(d.xz / max(0.25, abs(d.y) + 0.15) * 2.4);
          c += vec3(0.04, 0.06, 0.11) * smoothstep(0.45, 0.85, n) * uStars;
          vec2 sg = floor(vec2(atan(d.z, d.x), el) * 140.0);
          float st = step(0.9965, _skyHash(sg)) * smoothstep(0.10, 0.35, el) * (1.0 - smoothstep(0.45, 0.72, n));
          c += vec3(0.85, 0.90, 1.0) * st * uStars;
        }
        if (uBelowHorizonFade > 0.5) {
          c = mix(uGroundHazeCol, c, smoothstep(-0.07, 0.015, el));
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), skyMat);
  sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK);
  root.add(sky);

  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
  const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
  sunDisc.renderOrder = -0.5; sunHalo.renderOrder = 5;
  for (const m of [sunDisc, sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); root.add(m); }

  const hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
  const sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.radius = 2.6;
  sun.shadow.camera.left = -shadowRange; sun.shadow.camera.right = shadowRange;
  sun.shadow.camera.top = shadowRange; sun.shadow.camera.bottom = -shadowRange;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 260;
  const fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
  root.add(hemi, sun, sun.target, fill, fill.target);

  const cloudMaps = {} as Record<LightKey, THREE.Texture[]>;
  for (const k of Object.keys(LOOK) as LightKey[]) {
    cloudMaps[k] = [0, 1, 2, 3].map((s) => cloudHD(s, LOOK[k].cloud));
  }
  const clouds: THREE.Mesh[] = [];
  if (withClouds) {
    for (let i = 0; i < 12; i++) {
      // Distribute painted clouds visibly across corridor horizon bands (not only above vertical FOV)
      const a = -Math.PI / 2 + ((i - 5.5) / 12) * Math.PI * 1.85;
      const d = 520 + (i % 3) * 55;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }),
      );
      const w = 165 + (i % 4) * 35;
      m.position.set(Math.cos(a) * d, 92 + (i % 4) * 34, Math.sin(a) * d);
      m.scale.set(w, w * 0.5, 1);
      m.layers.set(NOINK);
      clouds.push(m);
      root.add(m);
    }
  }

  return { hemi, sun, fill, sky, skyMat, fog: new THREE.Fog("#bccbec", 25, 420), sunDisc, sunHalo, clouds, cloudMaps, sunCache: new Map() };
}

export function applyShotLighting(
  rig: SkyRig,
  shotId: number,
  light: LightKey,
  camSpec: Cam,
  cam: THREE.PerspectiveCamera,
  scene: THREE.Scene,
  opts: { sunAz?: number; sunEl?: number; cloudDir?: number; hideClouds?: boolean } = {},
): THREE.Vector3 {
  const L = LIGHTS[light], lk = LOOK[light];
  const fogC = untone(L.fog);
  rig.fog.color.copy(fogC);
  rig.fog.near = L.fogNear;
  rig.fog.far = L.fogFar;
  scene.fog = rig.fog;
  scene.background = fogC.clone();

  const rad = (d: number) => (d * Math.PI) / 180;
  lk.sky.c.forEach((c, i) => untone(c, rig.skyMat.uniforms[`c${i}`].value as THREE.Color));
  (rig.skyMat.uniforms.e.value as THREE.Vector4).set(rad(lk.sky.e[1]), rad(lk.sky.e[2]), rad(lk.sky.e[3]), rad(lk.sky.e[4]));
  rig.skyMat.uniforms.uSunGlowStr.value = 0.0;
  rig.skyMat.uniforms.uHorizonWarm.value = 0.0;
  rig.skyMat.uniforms.uStars.value = 0.0;
  rig.skyMat.uniforms.uBelowHorizonFade.value = 0.0;

  TONE.uLitCol.value.set(...L.lit);
  TONE.uShadeCol.value.set(...L.shade);
  TONE.uShadeLift.value.set(...L.lift);
  TONE.uLambert.value = L.lambert;
  TONE.uSideK.value = L.sideK;
  TONE.uTerm.value = L.term;
  TONE.uBounce.value.set(...lk.bounce);
  TONE.uSat.value = lk.sat;

  CHAR.uCharTint.value.set(...L.charTint);
  CHAR.uCharShade.value = L.charShade;
  CHAR.uGrad.value = L.charGrad;
  CHAR.uBodyGrad.value = L.bodyGrad;
  CHAR.uSideTint.value.set(...L.sideTint);

  rig.hemi.color.set(L.sky);
  rig.hemi.groundColor.set(L.ground);
  rig.hemi.intensity = L.hemiI;
  rig.sun.color.set(L.sunCol);
  rig.sun.intensity = L.sunI;
  rig.sun.shadow.bias = L.bias;
  rig.sun.shadow.normalBias = L.normalBias;

  // Apply camera transform first
  cam.position.set(...camSpec.pos);
  cam.fov = camSpec.fov;
  cam.updateProjectionMatrix();
  cam.lookAt(...camSpec.look);
  if (camSpec.roll) {
    const fw = new THREE.Vector3(...camSpec.look).sub(cam.position).normalize();
    cam.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(fw, camSpec.roll));
  }
  cam.updateMatrixWorld();

  // Compute or reuse frozen sun direction for this shot
  let sunDir = rig.sunCache.get(shotId);
  if (!sunDir) {
    const fw = new THREE.Vector3(...camSpec.look).sub(new THREE.Vector3(...camSpec.pos));
    fw.y = 0;
    if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1);
    fw.normalize();
    const rt = new THREE.Vector3().crossVectors(fw, new THREE.Vector3(0, 1, 0)).normalize();
    const az = rad(opts.sunAz ?? L.az), el = rad(opts.sunEl ?? L.el);
    sunDir = fw.multiplyScalar(Math.cos(az) * Math.cos(el))
      .addScaledVector(rt, Math.sin(az) * Math.cos(el))
      .addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(el))
      .normalize();
    rig.sunCache.set(shotId, sunDir);
  }

  const tgt: V3 = camSpec.look;
  rig.sun.target.position.set(...tgt);
  rig.sun.position.set(tgt[0] + sunDir.x * 90, tgt[1] + sunDir.y * 90, tgt[2] + sunDir.z * 90);
  rig.sun.target.updateMatrixWorld();

  const hasDisc = L.sunDisc !== "#000000";
  rig.sunDisc.visible = rig.sunHalo.visible = hasDisc;
  if (hasDisc) {
    const sp = cam.position.clone().addScaledVector(sunDir, 900);
    rig.sunDisc.position.copy(sp);
    rig.sunDisc.scale.setScalar(84);
    rig.sunHalo.position.copy(cam.position).addScaledVector(sunDir, 700);
    rig.sunHalo.scale.setScalar(620);
    (rig.sunHalo.material as THREE.SpriteMaterial).color.set("#ffab68");
  }

  rig.sky.position.copy(cam.position);
  for (let i = 0; i < rig.clouds.length; i++) {
    const m = rig.clouds[i];
    m.visible = !opts.hideClouds && light !== "underwater" && light !== "indoor";
    if (m.visible) {
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.map = rig.cloudMaps[light][i % 4];
      m.lookAt(cam.position);
    }
  }
  return sunDir;
}

export type PBRLightingOpts = {
  sunAz?: number;
  sunEl?: number;
  cloudDir?: number;
  hideClouds?: boolean;
  gl?: THREE.WebGLRenderer;
  hdriKey?: string;
  hdriTex?: THREE.DataTexture | null;
  profile?: PbrProfileId;
  profileOverride?: PbrQualityProfile;
  envIntensity?: number;
  sunIntensity?: number;
  hemiIntensity?: number;
  fogNear?: number;
  fogFar?: number;
  fogDensity?: number;
  fogColor?: string;
  shadowRadius?: number;
};

/** Physical IBL + Style-DNA lighting, vibrant gradient sky, ~4:1 sun:fill contrast, and Exp2 horizon haze. */
export function applyPBRShotLighting(
  rig: SkyRig,
  shotId: number,
  light: LightKey,
  camSpec: Cam,
  cam: THREE.PerspectiveCamera,
  scene: THREE.Scene,
  opts: PBRLightingOpts = {},
): THREE.Vector3 {
  const prof = opts.profileOverride ?? resolvePbrProfile(light, opts.profile);
  const sunDir = applyShotLighting(rig, shotId, light, camSpec, cam, scene, opts);
  const {
    gl,
    hdriKey = light,
    hdriTex,
    envIntensity = prof.envIntensity,
    sunIntensity = prof.sun.intensity,
    hemiIntensity = prof.hemi.intensity,
    fogNear = prof.fog.near,
    fogFar = prof.fog.far,
    fogDensity = prof.fog.density,
    fogColor = prof.fog.color,
    shadowRadius = prof.sun.shadowRadius,
  } = opts;

  if (gl && hdriTex) {
    scene.environment = bakePMREMEnv(gl, hdriKey, hdriTex);
    scene.environmentIntensity = envIntensity;
  }

  // Override sky dome stops, atmospheric scattering & cloud tint for crisp Style-DNA mood
  const rad = (d: number) => (d * Math.PI) / 180;
  const skyBoost = light === "golden" || light === "day" ? 1.25 : 1.0;
  prof.sky.c.forEach((col, i) => {
    const uCol = rig.skyMat.uniforms[`c${i}`].value as THREE.Color;
    uCol.set(col).multiplyScalar(skyBoost);
  });
  (rig.skyMat.uniforms.e.value as THREE.Vector4).set(
    rad(prof.sky.e[1]),
    rad(prof.sky.e[2]),
    rad(prof.sky.e[3]),
    rad(prof.sky.e[4]),
  );
  (rig.skyMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
  (rig.skyMat.uniforms.uSunGlowCol.value as THREE.Color).set(prof.scatter.sunGlowCol);
  rig.skyMat.uniforms.uSunGlowStr.value = prof.scatter.sunGlowStr;
  rig.skyMat.uniforms.uHorizonWarm.value = prof.scatter.horizonWarm;
  rig.skyMat.uniforms.uStars.value = prof.scatter.stars;
  rig.skyMat.uniforms.uBelowHorizonFade.value = 1.0;
  (rig.skyMat.uniforms.uGroundHazeCol.value as THREE.Color).set(fogColor).multiplyScalar(0.72);

  // Tinted clouds matching sky profile (including moody dark clouds in night_rain)
  const cloudKey: LightKey = light === "golden" || light === "day" ? "day" : light;
  rig.clouds.forEach((m, idx) => {
    const mat = m.material as THREE.MeshBasicMaterial;
    mat.map = rig.cloudMaps[cloudKey][idx % 4];
    mat.color.set(prof.sky.cloudColor).multiplyScalar(light === "golden" || light === "day" ? 1.15 : 1.0);
    mat.opacity = prof.sky.cloudOpacity;
    mat.needsUpdate = true;
  });

  // Sync 2D character shading & PBR rim light directly to the active Style Profile
  const tintC = new THREE.Color(prof.cardLight.tint);
  const rimC = new THREE.Color(prof.cardLight.rimColor);
  const shadeC = new THREE.Color(prof.cardLight.shade);
  CHAR.uCharTint.value.set(tintC.r, tintC.g, tintC.b);
  CHAR.uCharShade.value = light === "night" || light === "moody" ? 0.8 : 0.86;
  CHAR.uSideTint.value.set(
    0.72 + shadeC.r * 0.28,
    0.72 + shadeC.g * 0.28,
    0.72 + shadeC.b * 0.28,
  );
  CARD_K.uPbrRim.value = prof.cardLight.rimStrength;
  CARD_K.uPbrRimCol.value.set(rimC.r, rimC.g, rimC.b);

  // Sync reactive rain puddle wetness across all PBR ground/street materials
  setPBRWetness(scene, prof.scatter.wetness);

  // Dominant key sun + restrained hemisphere ground bounce for 4:1+ sunlit vs shadow modeling
  rig.sun.color.set(prof.sun.color);
  rig.sun.intensity = sunIntensity;
  rig.sun.shadow.radius = shadowRadius;
  rig.sun.shadow.normalBias = prof.sun.shadowNormalBias;
  rig.sun.shadow.bias = prof.sun.shadowBias;

  rig.hemi.color.set(prof.hemi.skyColor);
  rig.hemi.groundColor.set(prof.hemi.groundColor);
  rig.hemi.intensity = hemiIntensity;

  // Keep secondary sky fill very subtle so shadow cavities retain deep contrast
  rig.fill.color.set(prof.hemi.skyColor);
  rig.fill.intensity = light === "night" || light === "moody" ? 0.14 : 0.08;

  // Smooth exponential horizon haze for distance depth without washing out foreground
  if (prof.fog.type === "exp2" && fogDensity > 0) {
    scene.fog = new THREE.FogExp2(fogColor, fogDensity);
  } else {
    rig.fog.color.set(fogColor);
    rig.fog.near = fogNear;
    rig.fog.far = fogFar;
    scene.fog = rig.fog;
  }
  scene.background = new THREE.Color(fogColor);
  return sunDir;
}
