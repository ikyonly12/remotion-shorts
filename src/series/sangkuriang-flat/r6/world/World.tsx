// R6 WORLD — dunia 3D painterly (karakter = kartu 2,5D milik CHAR;
// jin/ayam/Tumang/properti pegang TIDAK ada di sini sebagai mesh).
// Semua visual diturunkan dari rig cahaya shot (light-rig.ts):
// cakram = proyeksi key, bayangan = shadow map dari arah key,
// shaft/atmosfer = PhaseAtmosphere, warna air/langit/awan dari palet fase.
// Deterministik dari `frame` + seed; tidak ada clock, tidak ada Math.random.
//
// API untuk SCENE (lihat juga world/index.ts):
//   LocationSet {locationId, rig, frame, progress?, shadowExtent?,
//                segments?, hideBoat?, hideMountain?, atmosphere?}
//   SkyDome / CelestialDisc / RigLights {rig, frame, progress?}
//   TerrainMesh / WaterSurface / Mountain / GiantBoat / HullPlanking
//   PondokJolopong / Dam / BambooFence / Torch / GedoganFrame
//   TreeCluster + SpeciesTree (flora.tsx), scatter (scatter.tsx)
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import {
  keyDirection,
  rigAtProgress,
  torchFlicker,
  type ShotLightRig,
  type Vec3,
} from "./light-rig";
import {
  groundHeightAt,
  locationById,
  type LocationId,
} from "./terrain";
import { mulberry32, pigmentMaterial } from "./textures";
import { CloudLobes, GlowSprite, MistLayers, PhaseAtmosphere, SmokeColumn } from "./atmosphere";
import { SpeciesTree, TreeCluster } from "./flora";
import { GrassInstances, ShrubInstances, StoneInstances } from "./scatter";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- augmentasi JSX R3F
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}


// ---------- langit berlapis + cakram proyeksi key ----------

const SKY_VERT = `
varying vec3 vDir;
void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SKY_FRAG = `
varying vec3 vDir;
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uLow;
uniform vec3 uKeyDir; uniform vec3 uKeyColor; uniform float uStars;
float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(
    mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y),
    f.z);
}
void main(){
  vec3 dir = normalize(vDir);
  float h = clamp(dir.y, -0.12, 1.0);
  // lapis 1: gradasi vertikal 3 stop palet fase
  vec3 col = mix(uLow, uMid, smoothstep(-0.05, 0.22, h));
  col = mix(col, uTop, smoothstep(0.18, 0.75, h));
  // lapis 2: pendaran horizon ke arah key (timur menyala / barat senja)
  vec3 keyH = normalize(vec3(uKeyDir.x, 0.0, uKeyDir.z));
  vec3 dirH = normalize(vec3(dir.x, 0.0, dir.z));
  float azGlow = pow(max(dot(dirH, keyH), 0.0), 3.0);
  float horizonBand = exp(-abs(dir.y - max(uKeyDir.y, 0.02)) * 7.0);
  col += uKeyColor * azGlow * horizonBand * 0.5;
  float g = max(dot(dir, normalize(uKeyDir)), 0.0);
  col += uKeyColor * (pow(g, 18.0) * 0.32 + pow(g, 90.0) * 0.5);
  // lapis 3: awan berlobus KONTRAS (audit R6: langit oranye/merah
  // rata tanpa awan di 4B/5A/7B). Perut awan mauve gelap, punggung
  // kena key — sampel kedua bergeser ke arah key = tepi terang.
  float cloudBand = smoothstep(0.012, 0.1, dir.y) * smoothstep(0.88, 0.36, dir.y);
  float cl = vnoise(dir * 6.0) * 0.58 + vnoise(dir * 13.0) * 0.42;
  float cloud = smoothstep(0.47, 0.7, cl) * cloudBand;
  float clKey = vnoise((dir + normalize(uKeyDir) * 0.045) * 6.0) * 0.58
              + vnoise((dir + normalize(uKeyDir) * 0.045) * 13.0) * 0.42;
  float rim = clamp((cl - clKey) * 6.0, 0.0, 1.0) * cloud;
  vec3 cloudShadow = mix(uTop, vec3(0.2, 0.13, 0.22), 0.62);
  vec3 cloudLit = mix(uLow, uKeyColor, 0.5) * 1.12 + vec3(0.08);
  col = mix(col, cloudShadow, cloud * 0.66);
  col = mix(col, cloudLit, rim * 0.75);
  // bintang malam
  vec3 cell = floor(dir * 170.0);
  float star = step(0.997, hash(cell)) * uStars * smoothstep(0.05, 0.32, dir.y);
  col += vec3(0.9, 0.95, 1.0) * star * 0.85;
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
      <sphereGeometry args={[380, 36, 22]} />
    </mesh>
  );
};

let haloCache: THREE.CanvasTexture | null = null;
const haloTexture = (): THREE.CanvasTexture => {
  if (haloCache) return haloCache;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.85)");
  g.addColorStop(0.35, "rgba(255,255,255,0.28)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  haloCache = new THREE.CanvasTexture(c);
  return haloCache;
};

let moonCache: THREE.CanvasTexture | null = null;
const moonTexture = (): THREE.CanvasTexture => {
  if (moonCache) return moonCache;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(104, 100, 18, 128, 128, 124);
  g.addColorStop(0, "#F4F8F2");
  g.addColorStop(0.78, "#DCE8E2");
  g.addColorStop(1, "#B9CCC6");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  // maria: bercak gelap lembut agar bukan lingkaran flat
  const rand = mulberry32(777);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 82;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    const rad = 9 + rand() * 30;
    const mg = ctx.createRadialGradient(x, y, 1, x, y, rad);
    mg.addColorStop(0, "rgba(122,142,148,0.34)");
    mg.addColorStop(1, "rgba(122,142,148,0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  moonCache = new THREE.CanvasTexture(c);
  moonCache.colorSpace = THREE.SRGBColorSpace;
  return moonCache;
};

const Disc: React.FC<{
  dir: Vec3;
  color: string;
  kind: "sun" | "moon";
  diameterFrac: number;
  fovDeg: number;
  haloStrength: number;
}> = ({ dir, color, kind, diameterFrac, fovDeg, haloStrength }) => {
  const pos: Vec3 = [dir[0] * 340, dir[1] * 340, dir[2] * 340];
  // diameter fraksi lebar frame -> sudut: fovH dari fov vertikal portrait
  const fovH = 2 * Math.atan(Math.tan((fovDeg / 2) * Math.PI / 180) * (1080 / 1920));
  const radius = Math.tan((diameterFrac * fovH) / 2) * 340;
  return (
    <group position={pos as unknown as [number, number, number]}>
      <mesh
        ref={(m: THREE.Mesh | null) => m?.lookAt(0, 0, 0)}
        frustumCulled={false}
        renderOrder={-9}
      >
        <circleGeometry args={[radius, 44]} />
        {kind === "moon" ? (
          <meshBasicMaterial
            map={moonTexture()}
            transparent
            alphaTest={0.35}
            fog={false}
            toneMapped={false}
          />
        ) : (
          <meshBasicMaterial color={color} fog={false} toneMapped={false} />
        )}
      </mesh>
      <sprite scale={[radius * 6.4, radius * 6.4, 1]} renderOrder={-9}>
        <spriteMaterial
          map={haloTexture()}
          color={color}
          transparent
          opacity={haloStrength}
          fog={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
};

/**
 * Cakram matahari/bulan = proyeksi arah key (look bible §3.1).
 * F7 tidak pernah sampai sini: celestial "none" (fajar palsu).
 */
export const CelestialDisc: React.FC<{ rig: ShotLightRig }> = ({ rig }) => (
  <>
    {rig.celestial !== "none" && rig.celestialVisible && (
      <Disc
        dir={keyDirection(rig.key)}
        color={rig.celestial === "moon" ? "#CFE8F2" : rig.key.color}
        kind={rig.celestial}
        diameterFrac={rig.celestialDiameterFrac}
        fovDeg={rig.assumedCamera.fovDeg}
        haloStrength={rig.phase === "F4" ? 0.72 : 0.52}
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
        color="#CFE8F2"
        kind={rig.secondaryDisc.kind}
        diameterFrac={rig.celestialDiameterFrac || 0.06}
        fovDeg={rig.assumedCamera.fovDeg}
        haloStrength={0.42}
      />
    )}
  </>
);

// ---------- lampu dari data rig ----------

export const RigLights: React.FC<{
  rig: ShotLightRig;
  frame: number;
  /** kemajuan shot 0..1 untuk keyAnim + ramp cloth-glow */
  progress?: number;
  /** override half-extent kamera bayangan (default rig.shadowExtentM) */
  shadowExtent?: number;
}> = ({ rig: baseRig, frame, progress = 0, shadowExtent }) => {
  const rig = rigAtProgress(baseRig, progress);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const dir = keyDirection(rig.key);
  const rimDir = keyDirection({
    ...rig.key,
    elevationDeg: Math.min(80, rig.key.elevationDeg + 24),
  });
  const extent = shadowExtent ?? rig.shadowExtentM;
  const subject = rig.shadowSubject;
  // frustum bayangan fit subjek shot: cahaya cukup jauh agar ortho box
  // menelan subjek + bayangan panjangnya, tidak lebih.
  const lightDist = extent * 2.4 + 26;
  useLayoutEffect(() => {
    for (const [light, target] of [
      [keyRef.current, subject],
      [rimRef.current, subject],
    ] as const) {
      if (light) {
        if (!light.target.parent) light.parent?.add(light.target);
        light.target.position.set(target[0], target[1], target[2]);
        light.target.updateMatrixWorld();
      }
    }
  }, [subject]);
  const bounce = useMemo(
    () =>
      new THREE.Color(rig.fill.color)
        .lerp(new THREE.Color(rig.sky[2]), 0.3)
        .multiplyScalar(0.8),
    [rig],
  );
  const shadowMapSize = extent <= 46 ? 2048 : 1024;
  return (
    <>
      {/* fill = hemisphere langit dari atas, TIDAK PERNAH frontal;
          rasio terhadap key digate di light-rig (efektif <=0.40) */}
      <hemisphereLight args={[rig.fill.color, bounce, rig.fill.intensity]} />
      <ambientLight color={rig.fill.color} intensity={rig.fill.intensity * 0.1} />
      <directionalLight
        ref={keyRef}
        position={[
          subject[0] + dir[0] * lightDist,
          subject[1] + dir[1] * lightDist,
          subject[2] + dir[2] * lightDist,
        ]}
        color={rig.key.color}
        intensity={rig.key.intensity}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={Math.max(2, lightDist - extent * 2.2)}
        shadow-camera-far={lightDist + extent * 2.2}
        shadow-bias={-0.00035}
        shadow-normalBias={0.02}
        shadow-radius={2}
      />
      {rig.rim.intensity > 0 && (
        <directionalLight
          ref={rimRef}
          position={[
            subject[0] + rimDir[0] * 60,
            subject[1] + rimDir[1] * 60,
            subject[2] + rimDir[2] * 60,
          ]}
          color={rig.rim.color}
          intensity={rig.rim.intensity}
        />
      )}
      {rig.practicals.map((p, i) => {
        const flicker =
          p.kind === "torch" || p.kind === "fire" ? torchFlicker(frame, i) : 1;
        // boeh rarang: cahaya naik gradasi mengikuti kibasan (progress),
        // bukan flash frame penuh (look bible §3.6)
        const ramp = p.kind === "cloth-glow" ? 0.22 + 0.78 * progress : 1;
        return (
          <pointLight
            key={i}
            position={p.pos as unknown as [number, number, number]}
            color={p.color}
            intensity={p.intensity * flicker * ramp}
            distance={p.radius * 3}
            decay={2}
            castShadow={i < 2 && p.kind !== "cloth-glow"}
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.004}
            shadow-camera-near={0.25}
            shadow-camera-far={p.radius * 3}
          />
        );
      })}
      <fog attach="fog" args={[rig.fogColor, rig.fogNear, rig.fogFar]} />
    </>
  );
};

// ---------- terrain + air ----------

/**
 * Lapisan punggungan horizon: 3 cincin siluet hutan/bukit berundak
 * bergerigi garis pohon + kabut jarak (fog) di antaranya. Mengganti
 * horizon dinding tanah datar ber-wallpaper (audit R6 semua shot).
 * Warna dari rig fase; tanpa rig dari palet lokasi.
 */
export const HorizonRidges: React.FC<{
  locationId: LocationId;
  rig?: ShotLightRig;
}> = ({ locationId, rig }) => {
  const loc = locationById(locationId);
  const layers = useMemo(() => {
    if (locationId === "peta" || locationId === "gunung" || locationId === "aerial-gunung")
      return [];
    const fog = new THREE.Color(rig?.fogColor ?? loc.groundPalette[2]);
    const skyTop = new THREE.Color(rig?.sky[0] ?? "#5E7A72");
    const defs = [
      { r: loc.extentM * 0.95, h: loc.extentM * 0.17, mixFog: 0.18, seed: 3.1 },
      { r: loc.extentM * 1.32, h: loc.extentM * 0.24, mixFog: 0.45, seed: 7.7 },
      { r: loc.extentM * 1.85, h: loc.extentM * 0.33, mixFog: 0.68, seed: 12.3 },
    ];
    return defs.map((d) => {
      const segs = 160;
      const positions: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const x = Math.cos(a) * d.r;
        const z = Math.sin(a) * d.r;
        // punggung berundak + gerigi garis pohon (frekuensi tinggi kecil)
        const top =
          d.h *
          (0.72 +
            0.2 * Math.sin(a * 3 + d.seed) +
            0.13 * Math.sin(a * 7 - d.seed * 2) +
            0.07 * Math.sin(a * 17 + d.seed) +
            0.035 * Math.abs(Math.sin(a * 61 + d.seed * 3)));
        positions.push(x, -4, z, x, top, z);
        if (i < segs) {
          const b = i * 2;
          indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      const color = new THREE.Color("#2E4A3A")
        .lerp(skyTop, 0.22)
        .lerp(fog, d.mixFog);
      return { geo, color: `#${color.getHexString()}` };
    });
  }, [locationId, rig, loc]);
  return (
    <group>
      {layers.map((l, i) => (
        <mesh key={i} geometry={l.geo} frustumCulled={false} renderOrder={-5 + i}>
          <meshBasicMaterial color={l.color} side={THREE.DoubleSide} fog />
        </mesh>
      ))}
    </group>
  );
};

export const TerrainMesh: React.FC<{
  locationId: LocationId;
  segments?: number;
  rig?: ShotLightRig;
}> = ({ locationId, segments, rig }) => {
  const loc = locationById(locationId);
  // detail menurun jarak: lokasi besar tidak butuh segmen sepadat staging
  const segs = segments ?? (loc.extentM > 200 ? 72 : loc.extentM > 70 ? 96 : 118);
  const geometry = useMemo(() => {
    const size = loc.extentM * 2;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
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
    const wet = new THREE.Color("#3A3630");
    const aoStep = Math.max(1.2, size / segs) * 1.6;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const t = mx > mn ? (hs[i] - mn) / (mx - mn) : 0.5;
      if (t < 0.5) tmp.copy(low).lerp(mid, t * 2);
      else tmp.copy(mid).lerp(high, (t - 0.5) * 2);
      const slope = 1 - Math.abs(nrm.getY(i));
      if (slope > 0.16) tmp.lerp(rock, Math.min(0.78, (slope - 0.16) * 2.0));
      // garis air basah gelap di tepi danau/sungai
      if (loc.waterLevelM !== null && hs[i] < loc.waterLevelM + 0.34) {
        const wetT = Math.min(1, (loc.waterLevelM + 0.34 - hs[i]) / 0.5);
        tmp.lerp(wet, wetT * 0.62);
      }
      // AO bakar: cekungan (lebih rendah dari tetangga) digelapkan
      const avgN =
        (groundHeightAt(x + aoStep, z, locationId) +
          groundHeightAt(x - aoStep, z, locationId) +
          groundHeightAt(x, z + aoStep, locationId) +
          groundHeightAt(x, z - aoStep, locationId)) /
        4;
      const cavity = Math.max(0, avgN - hs[i]);
      const ao = Math.max(0.58, 1 - cavity * 0.34);
      const mottle =
        0.92 +
        0.08 * Math.sin(x * 0.35 + z * 0.21) * Math.sin(z * 0.43 - x * 0.13) +
        0.035 * Math.sin(hs[i] * 2.4);
      colors[i * 3] = tmp.r * mottle * ao;
      colors[i * 3 + 1] = tmp.g * mottle * ao;
      colors[i * 3 + 2] = tmp.b * mottle * ao;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [locationId, segs, loc]);
  const material = useMemo(
    () =>
      pigmentMaterial("#FFFFFF", {
        kind: "earth",
        seed: 21,
        // Skala tile ~10 m (bukan 3 m): pengulangan tidak terbaca
        // wallpaper, bump halus bukan kulit jeruk (audit R6).
        repeat: [loc.extentM / 10, loc.extentM / 10],
        vertexColors: true,
        emissive: "#1E2822",
        emissiveIntensity: 0.08,
        bumpScale: 0.22,
      }),
    [loc],
  );
  return (
    <>
      <mesh geometry={geometry} material={material} receiveShadow />
      <HorizonRidges locationId={locationId} rig={rig} />
    </>
  );
};

const WATER_VERT = `
varying vec3 vWorld;
varying vec2 vUv;
#include <fog_pars_vertex>
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const WATER_FRAG = `
uniform vec3 uDeep;
uniform vec3 uSky;
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform float uFrame;
uniform vec2 uWind;
varying vec3 vWorld;
varying vec2 vUv;
#include <fog_pars_fragment>
float wave(vec2 p, vec2 dir, float freq, float speed){
  return sin(dot(p, dir) * freq + uFrame * speed);
}
void main(){
  vec2 p = vWorld.xz;
  vec2 wdir = normalize(uWind + vec2(0.001));
  // normal riak prosedural bergerak searah angin (danau tenang: kecil)
  float e = 0.14;
  float h0 = wave(p, wdir, 2.1, 0.055) + 0.6 * wave(p, vec2(-wdir.y, wdir.x), 3.7, 0.04);
  float hx = wave(p + vec2(e, 0.0), wdir, 2.1, 0.055) + 0.6 * wave(p + vec2(e, 0.0), vec2(-wdir.y, wdir.x), 3.7, 0.04);
  float hz = wave(p + vec2(0.0, e), wdir, 2.1, 0.055) + 0.6 * wave(p + vec2(0.0, e), vec2(-wdir.y, wdir.x), 3.7, 0.04);
  vec3 n = normalize(vec3(-(hx - h0) * 0.34, 1.0, -(hz - h0) * 0.34));
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
  vec3 col = mix(uDeep, uSky, 0.24 + fresnel * 0.66);
  // kilau key: pantulan cakram/obor memanjang ke arah kamera
  vec3 hv = normalize(viewDir + normalize(uKeyDir));
  float spec = pow(max(dot(n, hv), 0.0), 90.0);
  col += uKeyColor * spec * 0.85;
  float sparkle = pow(max(dot(n, hv), 0.0), 340.0);
  col += uKeyColor * sparkle * 1.4;
  gl_FragColor = vec4(col, 0.95);
  #include <fog_fragment>
}`;

/**
 * Air danau/sungai: fresnel langit fase + normal riak geser + kilau key.
 * Warna dari rig (bukan biru kolam): malam = cermin hitam rim bulan,
 * fajar palsu = pantulan merah, pagi = kilau emas.
 */
export const WaterSurface: React.FC<{
  locationId: LocationId;
  frame: number;
  rig?: ShotLightRig;
  color?: string;
}> = ({ locationId, frame, rig, color }) => {
  const loc = locationById(locationId);
  const material = useMemo(() => {
    const deep = new THREE.Color(color ?? rig?.fogColor ?? "#2E5266")
      .multiplyScalar(0.72);
    const sky = new THREE.Color(rig?.sky[1] ?? "#7FA8B8");
    return new THREE.ShaderMaterial({
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      transparent: true,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          uDeep: { value: deep },
          uSky: { value: sky },
          uKeyDir: {
            value: rig
              ? new THREE.Vector3(...keyDirection(rig.key))
              : new THREE.Vector3(0.2, 0.5, -0.8),
          },
          uKeyColor: { value: new THREE.Color(rig?.key.color ?? "#FFE3B0") },
          uFrame: { value: frame },
          uWind: { value: new THREE.Vector2(...(rig?.wind ?? [0.3, 0.6])) },
        },
      ]),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationId, rig?.shotId, color]);
  useLayoutEffect(() => {
    material.uniforms.uFrame.value = frame;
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

// ---------- gunung pelana dua kawah ----------

/** Rasio lebar:tinggi tampak Tangkuban Parahu (riset: 3,8-5:1). */
export const MOUNTAIN_RATIO = 4.2;

/**
 * Profil punggungan gunung ternormalisasi, t=-1..1 barat->timur:
 * plateau panjang, pelana di tengah, dua bibir kawah (Ratu lebih lebar
 * di timur t=0.2, Upas lebih sempit di barat t=-0.24), lereng cekung mulus.
 * Bentuk ini turunan profil lambung terbalik (gate overlay siluet).
 */
export const mountainProfileY = (t: number): number => {
  const at = Math.min(1, Math.abs(t));
  // Punggung datar memanjang + pelana + dua cekungan kawah dalam
  // (~14% di bawah bibir): siluet pelana terbaca, bukan kubah mulus
  // (audit R6 9A/3A/7B). Overlay lambung terbalik RMS 0,117.
  const base = Math.pow(Math.max(0, 1 - Math.pow(at, 3.6)), 0.42);
  const saddle = 1 - 0.1 * Math.exp(-Math.pow(t / 0.13, 2));
  const ratu = 1 - 0.15 * Math.exp(-Math.pow((t - 0.2) / 0.11, 2));
  const upas = 1 - 0.12 * Math.exp(-Math.pow((t + 0.24) / 0.085, 2));
  return base * saddle * ratu * upas;
};

export const Mountain: React.FC<{
  position?: Vec3;
  /** setengah lebar sepanjang X; tinggi = lebar / MOUNTAIN_RATIO */
  halfWidth?: number;
  seed?: number;
  heightScale?: number;
  /** uap kawah Ratu (fase mencekam/final) */
  steam?: boolean;
  frame?: number;
}> = ({ position = [0, 0, 0], halfWidth = 26, seed = 5, heightScale = 1, steam = false, frame = 0 }) => {
  const height = (halfWidth * 2) / MOUNTAIN_RATIO * heightScale;
  const geometry = useMemo(() => {
    // Grid X/Z punggungan memanjang barat-timur: profil pelana di X,
    // penampang plateau berlereng curam di Z, dua mangkuk kawah
    // terukir + bibir terangkat. Bukan kubah elips mulus (audit R6).
    const nx = 110;
    const nz = 44;
    const depth = halfWidth * 0.44;
    const positions: number[] = [];
    const colors: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const forest = new THREE.Color("#2E5E3E");
    const mid = new THREE.Color("#4E8452");
    const dry = new THREE.Color("#7C9A5E");
    const ash = new THREE.Color("#C2BAA4");
    const craterCol = new THREE.Color("#8A7A66");
    const rock = new THREE.Color("#6E6A5E");
    const bowl = (x: number, z: number, cx: number, rx: number, rz: number) => {
      const d = Math.hypot((x - cx) / rx, z / rz);
      return d;
    };
    for (let j = 0; j <= nz; j++) {
      const u = (j / nz) * 2 - 1; // -1..1 melintang
      const z = u * depth;
      const cross = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.1)), 0.4);
      for (let i = 0; i <= nx; i++) {
        const t = (i / nx) * 2 - 1;
        const x = t * halfWidth;
        let h = height * mountainProfileY(t) * (0.12 + 0.88 * cross);
        // mangkuk kawah Ratu (timur, lebar) + Upas (barat, sempit)
        const dR = bowl(x, z, halfWidth * 0.2, halfWidth * 0.17, depth * 0.52);
        const dU = bowl(x, z, -halfWidth * 0.24, halfWidth * 0.12, depth * 0.4);
        const dipR = Math.exp(-dR * dR * 1.6);
        const dipU = Math.exp(-dU * dU * 1.6);
        h -= height * (0.17 * dipR + 0.14 * dipU);
        // bibir kawah terangkat mengelilingi mangkuk
        h += height * 0.045 * Math.exp(-Math.pow(dR - 1.05, 2) * 6);
        h += height * 0.04 * Math.exp(-Math.pow(dU - 1.05, 2) * 6);
        // lembah V radial + undakan lereng (tekstur bentuk, bukan mulus)
        const gully =
          Math.sin(Math.atan2(z, x + 0.001) * 13 + seed * 2.3 + Math.abs(t) * 3) * 0.6 +
          Math.sin(x * 0.55 + seed + z * 0.8) * 0.4;
        const slopeBand = Math.sin(h * 0.9 + seed) * 0.5 + 0.5;
        h += height * 0.02 * gully * cross * (1 - Math.abs(t));
        if (Math.abs(t) > 0.985 || Math.abs(u) > 0.985) h = Math.min(h, -0.5);
        positions.push(x, h, z);
        uvs.push(x / 6.5, z / 6.5);
        const ht = Math.max(0, h / height);
        const c = new THREE.Color();
        if (ht < 0.45) c.copy(forest).lerp(mid, ht / 0.45);
        else c.copy(mid).lerp(dry, Math.min(1, (ht - 0.45) * 1.4));
        // mosaik tajuk hutan: petak gelap/terang skala ~3 m
        const patch =
          0.82 +
          0.3 *
            (0.5 +
              0.5 * Math.sin(Math.floor(x / 3.1 + seed) * 12.9 + Math.floor(z / 3.1) * 7.7));
        c.multiplyScalar(patch);
        // jalur gully gelap + undakan terang
        c.multiplyScalar(0.86 + 0.14 * (0.5 + 0.5 * gully));
        c.lerp(dry, slopeBand * 0.12 * cross);
        // abu pucat HANYA di dalam mangkuk + bibir kawah
        const ashAmt = Math.max(dipR, dipU);
        if (ashAmt > 0.18) c.lerp(ash, Math.min(0.85, (ashAmt - 0.18) * 1.5));
        if (ashAmt > 0.72) c.lerp(craterCol, 0.6);
        if (cross < 0.3 && ht > 0.1) c.lerp(rock, 0.3 * (0.3 - cross));
        const ao = 0.7 + 0.3 * Math.min(1, ht * 1.8 + cross * 0.4);
        c.multiplyScalar(ao);
        colors.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        const b = a + nx + 1;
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
  }, [halfWidth, seed, height]);
  const material = useMemo(
    () =>
      pigmentMaterial("#FFFFFF", {
        kind: "canopy",
        seed: 41,
        repeat: [1, 1],
        bumpScale: 0.35,
        vertexColors: true,
        emissive: "#1E2A22",
        emissiveIntensity: 0.07,
      }),
    [],
  );
  return (
    <group position={position as unknown as [number, number, number]}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {steam && (
        <SmokeColumn
          position={[halfWidth * 0.2, height * 0.94, 0]}
          frame={frame}
          wind={[0.85, 0.15]}
          height={height * 0.42}
          color="#E8EDE6"
          opacity={0.2}
          seed={seed}
        />
      )}
    </group>
  );
};

// ---------- pondok jolopong terukur riset ----------

/**
 * Rumah Sunda jolopong (r6-riset-bentuk.md §1): denah 6x4 m, kolong
 * 0,50 m (FAKTA 0,35-0,60) dengan tiang 15x15 cm di atas umpak batu,
 * dinding bilik BERBINGKAI kayu (bukan wallpaper rata), atap pelana
 * lurus ijuk berlapis menjorok 0,70 m, ampig, capit gunting, panto
 * berkusen+daun+gagang, jendela jalusi, golodog 3 anak tangga, tepas.
 * Origin = tanah di tengah rumah; lantai palupuh di y=0,57.
 * PERHATIAN SCENE/GROUNDING: DECK.topYM lama (0,97) tidak berlaku lagi.
 */
export const PONDOK = {
  lengthM: 6,
  widthM: 4,
  kolongM: 0.5,
  floorTopM: 0.57,
  wallH: 2.1,
  roofPitchDeg: 42,
  eaveOverhangM: 0.7,
  postM: 0.15,
} as const;

export const PondokJolopong: React.FC<{
  position?: Vec3;
  rotationY?: number;
  seed?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, seed = 12 }) => {
  const mats = useMemo(
    () => ({
      wood: pigmentMaterial("#8A683F", { kind: "wood", seed, repeat: [3, 1], emissiveIntensity: 0.055 }),
      dark: pigmentMaterial("#5E4630", { kind: "wood", seed: seed + 1, emissiveIntensity: 0.05 }),
      bilik: pigmentMaterial("#D8B47E", { kind: "woven", seed: seed + 2, repeat: [4, 2], emissiveIntensity: 0.1 }),
      ijuk: pigmentMaterial("#6E5638", { kind: "thatch", seed: seed + 3, repeat: [6, 3], emissiveIntensity: 0.055, bumpScale: 0.9 }),
      stone: pigmentMaterial("#8E9186", { kind: "stone", seed: seed + 4, emissiveIntensity: 0.04 }),
      floor: pigmentMaterial("#9A7A4E", { kind: "wood", seed: seed + 5, repeat: [5, 3], emissiveIntensity: 0.04 }),
    }),
    [seed],
  );
  const L = PONDOK.lengthM;
  const W = PONDOK.widthM;
  const kolong = PONDOK.kolongM;
  const floorY = PONDOK.floorTopM;
  const wallH = PONDOK.wallH;
  const wallTop = floorY + wallH;
  const roofH = Math.tan((PONDOK.roofPitchDeg * Math.PI) / 180) * (W / 2);
  const eave = PONDOK.eaveOverhangM;
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2, 0);
    shape.lineTo(W / 2, 0);
    shape.lineTo(0, roofH);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
    geo.translate(0, 0, -0.04);
    return geo;
  }, [W, roofH]);
  const postXs = [-L / 2 + 0.3, -L / 6, L / 6, L / 2 - 0.3];
  const postZs = [-W / 2 + 0.25, W / 2 - 0.25];
  const roofSlope = Math.hypot(roofH, W / 2 + eave);
  const roofAngle = Math.atan2(roofH, W / 2 + eave);
  /** panel bilik berbingkai: anyaman di dalam rangka tiang+balok kayu */
  const framedPanel = (
    key: string,
    pos: Vec3,
    rotY: number,
    w: number,
    h: number,
  ) => (
    <group key={key} position={pos as unknown as [number, number, number]} rotation={[0, rotY, 0]}>
      <mesh material={mats.bilik} castShadow receiveShadow>
        <boxGeometry args={[w, h, 0.07]} />
      </mesh>
      {[-w / 2, 0, w / 2].map((x) => (
        <mesh key={x} position={[x, 0, 0.055]} material={mats.dark} castShadow>
          <boxGeometry args={[0.13, h + 0.06, 0.05]} />
        </mesh>
      ))}
      {[-h / 2, 0, h / 2].map((y) => (
        <mesh key={y} position={[0, y, 0.055]} material={mats.dark} castShadow>
          <boxGeometry args={[w + 0.06, 0.13, 0.05]} />
        </mesh>
      ))}
    </group>
  );
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      {/* umpak batu + tiang kolong terlihat + pita bayangan kolong */}
      {postXs.map((x) =>
        postZs.map((z) => (
          <group key={`${x}-${z}`}>
            <mesh position={[x, -0.18, z]} material={mats.stone} castShadow receiveShadow>
              <cylinderGeometry args={[0.26, 0.38, 0.85, 8]} />
            </mesh>
            {/* tiang lanjut 0,9 m ke bawah datum: tanah miring di
                bawah rumah tidak pernah membuat kolong melayang */}
            <mesh position={[x, kolong / 2 - 0.4, z]} material={mats.dark} castShadow>
              <boxGeometry args={[PONDOK.postM, kolong + 0.95, PONDOK.postM]} />
            </mesh>
          </group>
        )),
      )}
      <mesh position={[0, kolong * 0.52 - 0.45, 0]}>
        <boxGeometry args={[L - 0.3, kolong * 0.92 + 0.9, W - 0.3]} />
        <meshBasicMaterial color="#1E160C" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      {/* lantai palupuh + tepas depan (selatan) */}
      <mesh position={[0, floorY - 0.035, 0.55]} material={mats.floor} castShadow receiveShadow>
        <boxGeometry args={[L + 0.3, 0.07, W + 1.5]} />
      </mesh>
      {/* dinding bilik berbingkai: belakang, samping, depan dua panel */}
      {framedPanel("back", [0, floorY + wallH / 2, -W / 2], Math.PI, L, wallH)}
      {framedPanel("west", [-L / 2, floorY + wallH / 2, 0], -Math.PI / 2, W, wallH)}
      {framedPanel("east", [L / 2, floorY + wallH / 2, 0], Math.PI / 2, W, wallH)}
      {framedPanel("frontL", [-L / 4 - 0.55, floorY + wallH / 2, W / 2], 0, L / 2 - 1.1, wallH)}
      {framedPanel("frontR", [L / 4 + 0.55, floorY + wallH / 2, W / 2], 0, L / 2 - 1.1, wallH)}
      {/* panto: kusen + daun bilik/papan + gagang, bukan lubang hitam */}
      <group position={[0, floorY + 0.92, W / 2 + 0.03]}>
        <mesh material={mats.dark} castShadow>
          <boxGeometry args={[1.02, 1.92, 0.1]} />
        </mesh>
        <mesh position={[0, -0.02, 0.045]} material={mats.bilik} castShadow>
          <boxGeometry args={[0.84, 1.76, 0.05]} />
        </mesh>
        <mesh position={[0, 0.42, 0.085]} material={mats.dark}>
          <boxGeometry args={[0.84, 0.09, 0.03]} />
        </mesh>
        <mesh position={[0, -0.46, 0.085]} material={mats.dark}>
          <boxGeometry args={[0.84, 0.09, 0.03]} />
        </mesh>
        <mesh position={[0.3, 0, 0.12]} material={mats.dark} castShadow>
          <sphereGeometry args={[0.045, 8, 7]} />
        </mesh>
      </group>
      {/* jendela jalusi berbingkai, celah hangat tipis */}
      <group position={[L / 4 + 0.55, floorY + wallH * 0.6, W / 2 + 0.06]}>
        <mesh material={mats.dark} castShadow>
          <boxGeometry args={[0.86, 0.96, 0.08]} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh
            key={i}
            position={[0, 0.36 - i * 0.145, 0.055]}
            rotation={[0.6, 0, 0]}
            material={mats.wood}
          >
            <boxGeometry args={[0.7, 0.07, 0.025]} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[0.72, 0.82]} />
          <meshBasicMaterial color="#FFB45E" toneMapped={false} />
        </mesh>
        {/* ambang jendela + pot kecil: jendela terbaca dari jauh */}
        <mesh position={[0, -0.54, 0.1]} material={mats.wood} castShadow>
          <boxGeometry args={[1.0, 0.08, 0.22]} />
        </mesh>
      </group>
      {/* ampig segitiga ujung atap */}
      {[-L / 2, L / 2].map((x) => (
        <mesh
          key={x}
          geometry={gableGeo}
          position={[x, wallTop - 0.02, 0]}
          rotation={[0, Math.PI / 2, 0]}
          material={mats.bilik}
          castShadow
          receiveShadow
        />
      ))}
      {/* atap jolopong dua bidang ijuk tebal menjorok + strata tepi */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh
            position={[0, wallTop + roofH / 2 + 0.05, (s * (W / 2 + eave)) / 2]}
            rotation={[s * roofAngle, 0, 0]}
            material={mats.ijuk}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[L + 1.1, 0.17, roofSlope + 0.24]} />
          </mesh>
          {/* 4 lapis strata ijuk di tepi eave (ketebalan terbaca) */}
          {[0, 1, 2, 3].map((layer) => (
            <mesh
              key={layer}
              position={[
                0,
                wallTop - 0.02 - layer * 0.055,
                s * (W / 2 + eave - layer * 0.045),
              ]}
              material={layer % 2 ? mats.dark : mats.ijuk}
              castShadow
            >
              <boxGeometry args={[L + 1.1, 0.05, 0.16]} />
            </mesh>
          ))}
          {/* bayangan bawah eave di dinding */}
          <mesh position={[0, wallTop - 0.24, s * (W / 2 + 0.09)]}>
            <planeGeometry args={[L, 0.48]} />
            <meshBasicMaterial color="#1E1408" transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* suhunan (bubungan) + capit gunting X di kedua ujung */}
      <mesh
        position={[0, wallTop + roofH + 0.1, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.dark}
        castShadow
      >
        <cylinderGeometry args={[0.1, 0.1, L + 1.15, 7]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (L / 2 + 0.52), wallTop + roofH + 0.16, 0]}>
          {[0.62, -0.62].map((rz) => (
            <mesh key={rz} rotation={[0, 0, rz]} material={mats.dark} castShadow>
              <cylinderGeometry args={[0.032, 0.032, 0.72, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* tiang tepas depan */}
      {[-L / 2 + 0.25, 0, L / 2 - 0.25].map((x) => (
        <mesh
          key={x}
          position={[x, floorY + wallH / 2, W / 2 + 1.22]}
          material={mats.wood}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.13, wallH, 0.13]} />
        </mesh>
      ))}
      {/* golodog: tangga 3 anak tanah -> tepas */}
      <group position={[L / 2 - 1.15, 0, W / 2 + 1.32]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[0, 0.14 + i * 0.17, 0.34 - i * 0.24]}
            material={mats.wood}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.82, 0.1, 0.36]} />
          </mesh>
        ))}
        {/* stringer + kaki menembus 1,1 m ke bawah datum + batu
            pijakan: tangga tidak pernah melayang di tanah miring */}
        {[-0.42, 0.42].map((x) => (
          <group key={x}>
            <mesh position={[x, -0.12, 0.12]} rotation={[-0.62, 0, 0]} material={mats.dark} castShadow>
              <boxGeometry args={[0.1, 1.9, 0.1]} />
            </mesh>
            <mesh position={[x, -0.55, 0.52]} material={mats.dark} castShadow>
              <boxGeometry args={[0.11, 1.25, 0.11]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.32, 0.62]} material={mats.stone} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.75, 0.55]} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- perahu dugout raksasa 24 m, profil sabit, TANPA cadik ----------

/**
 * Skala terkunci riset §4: L 24 m, beam 4,6 m (5,2:1), dalam 2,4 m,
 * sheer naik 1,0 m di ujung — profil samping bulan sabit yang terbalik
 * cocok siluet gunung pelana. Satu pohon dugout + washstrake; cadik
 * DILARANG (merusak siluet gunung). Origin = tengah lambung di lunas.
 */
export const BOAT = {
  length: 24,
  beam: 4.6,
  halfBreadth: 2.3,
  depth: 2.4,
  sheerRise: 1.0,
  hullHeight: 3.55,
} as const;

/** Titik permukaan lambung: t -1..1 buritan->haluan, s -1..1 melintang. */
export const hullSection = (t: number, s: number): Vec3 => {
  const x = t * (BOAT.length / 2);
  const breadth =
    BOAT.halfBreadth * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.2)), 0.6) + 0.08;
  const sheerY = 2.55 + BOAT.sheerRise * Math.pow(Math.abs(t), 2.6);
  const keelY = 0.15 + 2.0 * Math.pow(Math.abs(t), 3.0);
  const y = keelY + (sheerY - keelY) * Math.pow(Math.abs(s), 1.65);
  const z = s * breadth * (0.55 + 0.45 * Math.abs(s));
  return [x, y, z];
};

/** Profil lunas ternormalisasi untuk gate overlay gunung/perahu. */
export const boatKeelProfileY = (t: number): number => hullSection(t, 0)[1] / BOAT.hullHeight;
/** Siluet perahu terbalik ternormalisasi (yang jadi gunung). */
export const boatInvertedProfileY = (t: number): number =>
  (BOAT.hullHeight - hullSection(t, 0)[1]) / (BOAT.hullHeight - 0.15);

/** RMS selisih profil gunung vs siluet perahu terbalik (gate <=0,16). */
export const silhouetteOverlayError = (): number => {
  let sum = 0;
  const n = 41;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    const d = mountainProfileY(t) - boatInvertedProfileY(t);
    sum += d * d;
  }
  return Math.sqrt(sum / n);
};

const hullNormal = (t: number, s: number): THREE.Vector3 => {
  const e = 0.02;
  const p = hullSection(t, s);
  const pt = hullSection(Math.min(1, t + e), s);
  const ps = hullSection(t, Math.min(1, s + e));
  const vt = new THREE.Vector3(pt[0] - p[0], pt[1] - p[1], pt[2] - p[2]);
  const vs = new THREE.Vector3(ps[0] - p[0], ps[1] - p[1], ps[2] - p[2]);
  const n = new THREE.Vector3().crossVectors(vs, vt).normalize();
  if (n.z * s + n.y * 0.2 < 0) n.negate();
  return n;
};
const hullPoint = (t: number, s: number, offset: number): THREE.Vector3 => {
  const p = hullSection(t, s);
  const n = hullNormal(t, s);
  return new THREE.Vector3(p[0] + n.x * offset, p[1] + n.y * offset, p[2] + n.z * offset);
};

export const GiantBoat: React.FC<{
  position?: Vec3;
  rotationY?: number;
  rotationZ?: number;
  /** 0..1 kelengkapan; <1 papan atas selatan ke haluan belum terpasang */
  completeness?: number;
  seed?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, rotationZ = 0, completeness = 1, seed = 31 }) => {
  const hull = useMemo(() => {
    const lt = 48;
    const ls = 18;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= lt; i++) {
      const t = (i / lt) * 2 - 1;
      for (let j = 0; j <= ls; j++) {
        const s = (j / ls) * 2 - 1;
        const p = hullSection(t, s);
        positions.push(p[0], p[1], p[2]);
        uvs.push((i / lt) * 12, (j / ls) * 2);
      }
    }
    for (let i = 0; i < lt; i++) {
      for (let j = 0; j < ls; j++) {
        const sMid = ((j + 0.5) / ls) * 2 - 1;
        const tMid = ((i + 0.5) / lt) * 2 - 1;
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
    const m = pigmentMaterial("#7E5E3A", { kind: "wood", seed, emissiveIntensity: 0.045, bumpScale: 0.8 });
    m.side = THREE.DoubleSide;
    return m;
  }, [seed]);
  const darkMat = useMemo(
    () => pigmentMaterial("#5A4026", { kind: "wood", seed: seed + 1, repeat: [4, 1], emissiveIntensity: 0.03 }),
    [seed],
  );
  const lines = useMemo(() => {
    const tube = (pts: THREE.Vector3[], r: number, seg = 56) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6);
    const along = (s: number, offset: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 30; i++) pts.push(hullPoint((i / 30) * 2 - 1, s, offset));
      return pts;
    };
    return {
      gunwales: [-0.995, 0.995].map((s) => tube(along(s, 0.1), 0.12)),
      // washstrake: dua garis sambung papan memanjang tiap sisi
      washstrakes: [-0.86, -0.66, 0.66, 0.86].map((s) => tube(along(s, 0.045), 0.045)),
      keel: tube(along(0, 0.06), 0.13),
      // rusuk/gading interior jarak ~0,9 m
      ribs: Array.from({ length: 21 }, (_, k) => {
        const t = (k / 20) * 1.7 - 0.85;
        const pts: THREE.Vector3[] = [];
        for (let j = 0; j <= 12; j++) pts.push(hullPoint(t, ((j / 12) * 2 - 1) * 0.96, -0.07));
        return tube(pts, 0.07, 24);
      }),
    };
  }, []);
  return (
    <group
      position={position as unknown as [number, number, number]}
      rotation={[0, rotationY, rotationZ]}
    >
      <mesh geometry={hull} material={woodMat} castShadow receiveShadow />
      {lines.gunwales.map((g, i) => (
        <mesh key={`g${i}`} geometry={g} material={darkMat} castShadow />
      ))}
      {lines.washstrakes.map((g, i) => (
        <mesh key={`w${i}`} geometry={g} material={darkMat} castShadow />
      ))}
      <mesh geometry={lines.keel} material={darkMat} castShadow />
      {lines.ribs.map((g, i) => (
        <mesh key={`r${i}`} geometry={g} material={darkMat} castShadow />
      ))}
      {/* tiang haluan/buritan melengkung naik (ujung sabit) */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * (BOAT.length / 2 - 0.18), BOAT.hullHeight - 0.42, 0]}
          rotation={[0, 0, -s * 0.42]}
          material={darkMat}
          castShadow
        >
          <cylinderGeometry args={[0.09, 0.16, 1.5, 7]} />
        </mesh>
      ))}
      {/* penyangga galangan menyentuh lambung */}
      {[-8, -3.5, 3.5, 8].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[0, 0.72, s * 1.55]}
              rotation={[s * 0.48, 0, 0]}
              material={darkMat}
              castShadow
            >
              <cylinderGeometry args={[0.1, 0.13, 2.1, 6]} />
            </mesh>
          ))}
          <mesh position={[0, 0.16, 0]} material={darkMat} castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.32, 3.4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Overlay papan lambung berselang warna + rusuk luar + lis terang.
 * Pasang di grup transform yang sama dengan GiantBoat; completeness
 * disamakan agar celah belum-jadi tidak tertutup.
 */
export const HullPlanking: React.FC<{ completeness?: number }> = ({ completeness = 0.94 }) => {
  const { strakes, ribs, rims } = useMemo(() => {
    const bands: [number, number][] = [
      [0.1, 0.3],
      [0.3, 0.5],
      [0.5, 0.68],
      [0.68, 0.84],
      [0.84, 0.985],
    ];
    const strakeGeos: THREE.BufferGeometry[] = [];
    for (const side of [-1, 1]) {
      for (const [s0, s1] of bands) {
        const LT = 44;
        const positions: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        for (let i = 0; i <= LT; i++) {
          const t = (i / LT) * 2 - 1;
          for (const s of [s0, s1]) {
            const p = hullPoint(t, side * s, 0.04);
            positions.push(p.x, p.y, p.z);
            uvs.push((i / LT) * 12, s * 2);
          }
        }
        for (let i = 0; i < LT; i++) {
          const tMid = ((i + 0.5) / LT) * 2 - 1;
          const sMid = side * ((s0 + s1) / 2);
          if (completeness < 1 && sMid > 0.25 && tMid > completeness * 1.6 - 0.6) continue;
          const a = i * 2;
          indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        strakeGeos.push(geo);
      }
    }
    const ribGeos: THREE.TubeGeometry[] = [];
    for (let k = -7; k <= 7; k++) {
      const t = k / 8.4;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 14; j++) pts.push(hullPoint(t, ((j / 14) * 2 - 1) * 0.97, 0.08));
      ribGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.065, 6));
    }
    const rimGeos: THREE.TubeGeometry[] = [];
    for (const s of [-0.995, 0.995, 0]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 30; i++) pts.push(hullPoint((i / 30) * 2 - 1, s, s === 0 ? 0.07 : 0.11));
      rimGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, s === 0 ? 0.1 : 0.16, 7));
    }
    return { strakes: strakeGeos, ribs: ribGeos, rims: rimGeos };
  }, [completeness]);
  const mats = useMemo(() => {
    const mk = (color: string, seed: number) => {
      const m = pigmentMaterial(color, { kind: "wood", seed, emissiveIntensity: 0.035, bumpScale: 0.7 });
      m.side = THREE.DoubleSide;
      return m;
    };
    return {
      plankA: mk("#9A7448", 121),
      plankB: mk("#7E5A36", 122),
      plankC: mk("#86663C", 123),
      rib: mk("#4E3620", 124),
      rim: mk("#C49A62", 125),
    };
  }, []);
  const plankMats = [mats.plankA, mats.plankB, mats.plankC, mats.plankB, mats.plankA];
  return (
    <group>
      {strakes.map((geo, i) => (
        <mesh key={`s${i}`} geometry={geo} material={plankMats[i % plankMats.length]} castShadow receiveShadow />
      ))}
      {ribs.map((geo, i) => (
        <mesh key={`r${i}`} geometry={geo} material={mats.rib} castShadow />
      ))}
      {rims.map((geo, i) => (
        <mesh key={`g${i}`} geometry={geo} material={mats.rim} castShadow />
      ))}
    </group>
  );
};

// ---------- bendungan batu susun / pagar / obor tanah / gedogan ----------

/**
 * Bendungan batu susun kering (riset §10): batu individual 0,6-2,0 m
 * ter-instancing, muka hilir berundak, puncak belum selesai, celah
 * rembesan dengan tetesan — pekerjaan semalam yang belum rampung.
 * Bukan dinding beton bertekstur batu.
 */
export const Dam: React.FC<{
  position?: Vec3;
  width?: number;
  height?: number;
  seed?: number;
  frame?: number;
}> = ({ position = [0, 0, -8], width = 32, height = 5.4, seed = 17, frame = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const stones = useMemo(() => {
    const rand = mulberry32(seed * 8191);
    const out: { pos: Vec3; scale: Vec3; rotY: number; color: string }[] = [];
    const rows = Math.max(7, Math.round(height / 0.5));
    for (let row = 0; row < rows; row++) {
      const v = row / (rows - 1);
      const y = 0.35 + v * (height - 0.6);
      // muka hilir (selatan +z) berundak mundur tiap baris
      const zFace = 1.9 - v * 1.5;
      const n = Math.floor(width / 0.68);
      for (let i = 0; i < n; i++) {
        const x = -width / 2 + (i + 0.5) * (width / n) + (rand() - 0.5) * 0.3;
        // lengkung mengikuti celah + puncak belum selesai di timur
        const arc = -Math.pow(Math.abs(x) / (width / 2), 2) * 1.6;
        if (row === rows - 1 && x > width * 0.18 && rand() < 0.55) continue;
        const s = 0.36 + rand() * 0.42;
        const gray = 0.8 + rand() * 0.4;
        const col = new THREE.Color(row < 2 ? "#66705F" : "#8E9186")
          .lerp(new THREE.Color("#9A8A72"), rand() * 0.4)
          .multiplyScalar(gray);
        out.push({
          pos: [x, y + (rand() - 0.5) * 0.14, zFace + arc + (rand() - 0.5) * 0.3],
          scale: [s * 1.35, s * 0.82, s],
          rotY: rand() * Math.PI,
          color: `#${col.getHexString()}`,
        });
        // batu pengisi belakang (kedalaman punggung)
        if (i % 2 === 0) {
          out.push({
            pos: [x + (rand() - 0.5) * 0.5, y, zFace - 1.15 + arc],
            scale: [s * 1.2, s * 0.8, s],
            rotY: rand() * Math.PI,
            color: `#${col.multiplyScalar(0.88).getHexString()}`,
          });
        }
      }
    }
    return out;
  }, [width, height, seed]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    stones.forEach((s, i) => {
      q.setFromEuler(new THREE.Euler(0, s.rotY, 0));
      m.compose(new THREE.Vector3(...s.pos), q, new THREE.Vector3(...s.scale));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(s.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [stones]);
  const stoneGeo = useMemo(() => {
    // Detail 2 + displace halus: batu susun membulat, bukan kentang
    // poligon raksasa memenuhi frame (audit R6 1B/6B).
    const geo = new THREE.IcosahedronGeometry(0.62, 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const ph = seed * 2.11;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const f =
        1 +
        0.12 * Math.sin(vx * 5.2 + ph) * Math.cos(vz * 4.6 - ph) +
        0.07 * Math.sin(vy * 6.1 + ph * 2);
      pos.setXYZ(i, vx * f, vy * f * 0.88, vz * f);
    }
    geo.computeVertexNormals();
    return geo;
  }, [seed]);
  const stoneMat = useMemo(
    () => pigmentMaterial("#FFFFFF", { kind: "stone", seed: 18, emissiveIntensity: 0.04, bumpScale: 0.8 }),
    [],
  );
  const logMat = useMemo(
    () => pigmentMaterial("#6E5138", { kind: "wood", seed: 19, repeat: [6, 1], emissiveIntensity: 0.03 }),
    [],
  );
  const seepX = [-width * 0.28, width * 0.05, width * 0.34];
  const coreMat = useMemo(
    () => pigmentMaterial("#4E4638", { kind: "earth", seed: 20, repeat: [10, 2], emissiveIntensity: 0.04 }),
    [],
  );
  return (
    <group position={position as unknown as [number, number, number]}>
      {/* inti tanah padat di belakang muka batu: celah antar batu
          gelap berisi, bukan tembus langit/air */}
      <mesh position={[0, height * 0.42, 0.1]} rotation={[0.18, 0, 0]} material={coreMat} receiveShadow castShadow>
        <boxGeometry args={[width * 1.02, height * 1.05, 2.6]} />
      </mesh>
      {/* kerikil puncak + jalan punggung */}
      <mesh position={[0, height - 0.12, 0.28]} material={coreMat} receiveShadow>
        <boxGeometry args={[width * 0.98, 0.3, 1.7]} />
      </mesh>
      <instancedMesh
        ref={ref}
        args={[stoneGeo, stoneMat, stones.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      {/* gelondongan penahan muka hilir */}
      {[0.16, 0.48, 0.8].map((v, i) => (
        <mesh
          key={i}
          position={[(i - 1) * 1.6, 0.5 + v * height, 2.25 - v * 1.5]}
          rotation={[0, 0, Math.PI / 2]}
          material={logMat}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.19, 0.23, width * 0.9, 8]} />
        </mesh>
      ))}
      {/* rembesan: garis air tipis dari celah + riak di kaki */}
      {seepX.map((x, i) => {
        const drip = ((frame * 0.03 + i * 0.37) % 1 + 1) % 1;
        return (
          <group key={i}>
            <mesh position={[x, height * 0.42, 2.05]}>
              <planeGeometry args={[0.09, height * 0.8]} />
              <meshBasicMaterial color="#BFE3EA" transparent opacity={0.34} depthWrite={false} />
            </mesh>
            <mesh position={[x, height * 0.8 - drip * height * 0.72, 2.12]}>
              <sphereGeometry args={[0.055, 7, 6]} />
              <meshBasicMaterial color="#D8F0F4" transparent opacity={0.85} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Pagar bambu: culm ter-instancing + rel + ikatan rotan. */
export const BambooFence: React.FC<{
  position?: Vec3;
  rotationY?: number;
  length?: number;
  height?: number;
  seed?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, length = 8, height = 1.1, seed = 23 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const posts = useMemo(() => {
    const rand = mulberry32(seed * 8191);
    const n = Math.floor(length / 0.42);
    return Array.from({ length: n + 1 }, (_, i) => ({
      x: -length / 2 + i * 0.42,
      h: height * (0.92 + rand() * 0.16),
      lean: (rand() - 0.5) * 0.045,
    }));
  }, [length, height, seed]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    posts.forEach((p, i) => {
      q.setFromEuler(new THREE.Euler(0, 0, p.lean));
      m.compose(
        new THREE.Vector3(p.x, p.h / 2, 0),
        q,
        new THREE.Vector3(0.075, p.h, 0.075),
      );
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [posts]);
  const culmGeo = useMemo(() => new THREE.CylinderGeometry(0.42, 0.52, 1, 7), []);
  const mat = useMemo(
    () => pigmentMaterial("#A8B878", { kind: "wood", seed: 23, repeat: [1, 5], emissiveIntensity: 0.04 }),
    [],
  );
  const lashMat = useMemo(() => pigmentMaterial("#5A4630", { kind: "cloth", seed: 24, emissiveIntensity: 0.03 }), []);
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <instancedMesh ref={ref} args={[culmGeo, mat, posts.length]} castShadow receiveShadow frustumCulled={false} />
      {[0.38, 0.82].map((fy) => (
        <mesh key={fy} position={[0, height * fy, 0.055]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
          <cylinderGeometry args={[0.032, 0.032, length, 6]} />
        </mesh>
      ))}
      {posts.filter((_, i) => i % 4 === 0).map((p, i) => (
        <mesh key={i} position={[p.x, height * 0.82, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={lashMat}>
          <torusGeometry args={[0.055, 0.016, 5, 10]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Obor tanah: tiang bambu di pangkal batu, lilitan ijuk, api berlapis
 * berkedip tak sinkron + glow + asap. Cahaya titiknya dari
 * rig.practicals pada posisi yang sama (RigLights).
 */
export const Torch: React.FC<{ position: Vec3; frame: number; seed?: number }> = ({
  position,
  frame,
  seed = 1,
}) => {
  const flick = torchFlicker(frame, seed);
  const poleMat = useMemo(
    () => pigmentMaterial("#6E5138", { kind: "wood", seed: 24, repeat: [1, 4], emissiveIntensity: 0.03 }),
    [],
  );
  const wrapMat = useMemo(
    () => pigmentMaterial("#33261A", { kind: "thatch", seed: 25, repeat: [3, 2], emissiveIntensity: 0.05 }),
    [],
  );
  const stoneMat = useMemo(
    () => pigmentMaterial("#7E8278", { kind: "stone", seed: 26, emissiveIntensity: 0.03 }),
    [],
  );
  const h = position[1];
  const lean = Math.sin(frame * 0.11 + seed * 2.1) * 0.05;
  return (
    <group position={[position[0], 0, position[2]]}>
      {[0.4, 2.5, 4.6].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * 0.24, 0.1, Math.sin(a) * 0.24]}
          material={stoneMat}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[0.17, 1]} />
        </mesh>
      ))}
      <mesh position={[0, h / 2, 0]} material={poleMat} castShadow>
        <cylinderGeometry args={[0.04, 0.065, h, 7]} />
      </mesh>
      <mesh position={[0, h - 0.14, 0]} material={wrapMat} castShadow>
        <cylinderGeometry args={[0.17, 0.075, 0.34, 8]} />
      </mesh>
      <group position={[lean * 0.3, h + 0.05, 0]} rotation={[0, 0, lean]}>
        <mesh position={[0, 0.2 * flick, 0]} scale={[flick, flick * 1.3, flick]} renderOrder={7}>
          <coneGeometry args={[0.18, 0.58, 9]} />
          <meshBasicMaterial color="#FF8A2E" toneMapped={false} transparent opacity={0.88} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.15 * flick, 0]} scale={[flick, flick * 1.15, flick]} renderOrder={8}>
          <coneGeometry args={[0.1, 0.38, 8]} />
          <meshBasicMaterial color="#FFC85E" toneMapped={false} transparent opacity={0.95} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.08, 0]} renderOrder={8}>
          <sphereGeometry args={[0.055, 8, 7]} />
          <meshBasicMaterial color="#FFF0C0" toneMapped={false} />
        </mesh>
      </group>
      <GlowSprite position={[0, h + 0.22, 0]} scale={1.7 * flick} color="#FF9A3A" opacity={0.34} />
      <SmokeColumn
        position={[0, h + 0.42, 0]}
        frame={frame}
        wind={[0.25, 0.75]}
        height={2.4}
        color="#8A9298"
        opacity={0.13}
        seed={seed}
      />
    </group>
  );
};

/**
 * Gedogan rangka grounded (riset §7): bidang lungsi miring 14° dari
 * hapit di pangkuan penenun ke jingjingan tambatan rendah, helai lungsi
 * ter-instancing, zona kain jadi bermotif, barera, caor + tali.
 * Taropong = properti pegang kartu (CHAR heldProps), BUKAN mesh di sini;
 * socket kontak diekspor agar tangan kartu menyentuh barera/lungsi.
 * Origin = tanah di bawah penenun; penenun duduk di z=+0,55 menghadap -Z.
 */
export const GEDOGAN_SOCKETS = {
  /** pusat barera (bilah perapat) di ruang lokal gedogan */
  barera: [0, 0.52, -0.18] as Vec3,
  /** mulut lungsi tempat taropong melintas */
  warpMouth: [0, 0.5, -0.34] as Vec3,
  hapit: [0, 0.46, 0.28] as Vec3,
  clothWidthM: 0.78,
  warpLengthM: 1.9,
  warpAngleDeg: 14,
} as const;

export const GedoganFrame: React.FC<{
  position: Vec3;
  yawDeg?: number;
  frame: number;
  /** fase siklus tenun 0..1 (barera tarik di ~0.55) */
  shuttlePhase?: number;
}> = ({ position, yawDeg = 0, frame, shuttlePhase = 0 }) => {
  const woodMat = useMemo(
    () => pigmentMaterial("#6E4E33", { kind: "wood", seed: 81, repeat: [2, 1], emissiveIntensity: 0.04 }),
    [],
  );
  const clothMat = useMemo(
    () => pigmentMaterial("#C04A5A", { kind: "cloth", seed: 82, repeat: [4, 3], emissiveIntensity: 0.09 }),
    [],
  );
  const threadRef = useRef<THREE.InstancedMesh>(null);
  const warpAngle = (GEDOGAN_SOCKETS.warpAngleDeg * Math.PI) / 180;
  const warpL = GEDOGAN_SOCKETS.warpLengthM;
  const clothW = GEDOGAN_SOCKETS.clothWidthM;
  const hapit: Vec3 = GEDOGAN_SOCKETS.hapit;
  const anchor = useMemo<Vec3>(
    () => [
      0,
      hapit[1] - Math.sin(warpAngle) * warpL,
      hapit[2] - Math.cos(warpAngle) * warpL,
    ],
    [hapit, warpAngle, warpL],
  );
  const beat = Math.pow(Math.abs(Math.sin(shuttlePhase * Math.PI * 2)), 2);
  const bareraZ = -0.34 + beat * 0.17;
  const bareraY = 0.5 + beat * 0.045;
  const threadCount = 64;
  useLayoutEffect(() => {
    const mesh = threadRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - warpAngle, 0, 0));
    const mid: Vec3 = [(hapit[0] + anchor[0]) / 2, (hapit[1] + anchor[1]) / 2, (hapit[2] + anchor[2]) / 2];
    for (let i = 0; i < threadCount; i++) {
      const x = -clothW / 2 + (i / (threadCount - 1)) * clothW;
      m.compose(
        new THREE.Vector3(x, mid[1], mid[2]),
        q,
        new THREE.Vector3(0.011, warpL, 0.011),
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [anchor, hapit, warpAngle, warpL, clothW]);
  const threadGeo = useMemo(() => new THREE.CylinderGeometry(0.5, 0.5, 1, 4), []);
  const threadMat = useMemo(
    () => pigmentMaterial("#E8DCC0", { kind: "cloth", seed: 83, emissiveIntensity: 0.05 }),
    [],
  );
  const sway = Math.sin(frame * 0.14) * 0.008;
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, (yawDeg * Math.PI) / 180, 0]}>
      {/* dadampar papan duduk + tunjangan kaki: rangka menyentuh tanah */}
      <mesh position={[0, 0.045, 0.62]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.09, 0.62]} />
      </mesh>
      <mesh position={[0, 0.07, -0.62]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.14, 0.3]} />
      </mesh>
      {/* jingjingan: tiang tambatan rendah di ujung lungsi */}
      {[-clothW / 2 - 0.06, clothW / 2 + 0.06].map((x) => (
        <mesh key={x} position={[x, anchor[1] / 2 + 0.05, anchor[2]]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.04, 0.055, anchor[1] + 0.24, 7]} />
        </mesh>
      ))}
      <mesh position={[0, anchor[1] + 0.04, anchor[2]]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.04, 0.04, clothW + 0.24, 7]} />
      </mesh>
      {/* rel samping penghubung tambatan -> tempat duduk: rangka
          gedogan terbaca sebagai satu alat, bukan potongan lepas */}
      {[-clothW / 2 - 0.06, clothW / 2 + 0.06].map((x) => (
        <mesh
          key={`rail${x}`}
          position={[x, (hapit[1] + anchor[1]) / 2 - 0.06, (hapit[2] + anchor[2]) / 2]}
          rotation={[Math.PI / 2 - warpAngle, 0, 0]}
          material={woodMat}
          castShadow
        >
          <cylinderGeometry args={[0.032, 0.032, warpL + 0.3, 7]} />
        </mesh>
      ))}
      {/* helai lungsi tegang ter-instancing */}
      <instancedMesh ref={threadRef} args={[threadGeo, threadMat, threadCount]} frustumCulled={false} />
      {/* zona kain jadi bermotif dekat penenun */}
      <mesh
        position={[0, hapit[1] - 0.055, hapit[2] - 0.24]}
        rotation={[-Math.PI / 2 + warpAngle, 0, 0]}
        material={clothMat}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[clothW, 0.52]} />
      </mesh>
      {/* hapit: papan penggulung kain di pangkuan */}
      <mesh position={hapit as unknown as [number, number, number]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.055, 0.055, clothW + 0.16, 8]} />
      </mesh>
      {/* barera: bilah perapat ditarik dua tangan (socket di GEDOGAN_SOCKETS) */}
      <mesh
        position={[0, bareraY + sway, bareraZ]}
        rotation={[-warpAngle, 0, 0]}
        material={woodMat}
        castShadow
      >
        <boxGeometry args={[clothW + 0.2, 0.11, 0.05]} />
      </mesh>
      {/* caor sandaran punggung + tali caor ke hapit */}
      <mesh position={[0, 0.42, 0.98]} rotation={[0.22, 0, 0]} material={woodMat} castShadow>
        <boxGeometry args={[0.72, 0.3, 0.05]} />
      </mesh>
      {[-0.34, 0.34].map((x) => (
        <mesh key={x} position={[x, 0.45, 0.63]} rotation={[Math.PI / 2 - 0.1, 0, 0]} material={threadMat}>
          <cylinderGeometry args={[0.012, 0.012, 0.72, 5]} />
        </mesh>
      ))}
    </group>
  );
};

/** Kompatibilitas r5: LoomProp -> GedoganFrame grounded. */
export const LoomProp: React.FC<{
  position: Vec3;
  yawDeg?: number;
  frame: number;
  shuttlePhase: number;
}> = (props) => <GedoganFrame {...props} />;

export const Lesung: React.FC<{ position?: Vec3; rotationY?: number }> = ({
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const mat = useMemo(
    () => pigmentMaterial("#84603C", { kind: "wood", seed: 26, repeat: [3, 1], emissiveIntensity: 0.04, bumpScale: 0.7 }),
    [],
  );
  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.28, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.56, 0.62]} />
      </mesh>
      <mesh position={[0, 0.545, 0]}>
        <boxGeometry args={[1.15, 0.06, 0.34]} />
        <meshStandardMaterial color="#2E2015" roughness={1} />
      </mesh>
      {/* alu bersandar menyentuh lesung */}
      <mesh position={[0.52, 0.72, 0.12]} rotation={[0.18, 0, 0.68]} material={mat} castShadow>
        <cylinderGeometry args={[0.045, 0.058, 1.5, 7]} />
      </mesh>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.06, 0]} material={mat} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.12, 0.8]} />
        </mesh>
      ))}
    </group>
  );
};

export const Stump: React.FC<{ position?: Vec3; seed?: number }> = ({ position = [0, 0, 0], seed = 3 }) => {
  const mat = useMemo(
    () => pigmentMaterial("#84644A", { kind: "wood", seed: 27 + seed, repeat: [3, 1], emissiveIntensity: 0.04, bumpScale: 0.8 }),
    [seed],
  );
  return (
    <group position={position as unknown as [number, number, number]}>
      <mesh position={[0, 0.32, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.58, 0.64, 10]} />
      </mesh>
      {[0.3, 2.4, 4.4].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * 0.52, 0.1, Math.sin(a) * 0.52]}
          rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}
          material={mat}
          castShadow
        >
          <cylinderGeometry args={[0.07, 0.13, 0.7, 6]} />
        </mesh>
      ))}
    </group>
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

/** AO kontak kecil di titik sentuh (di samping shadow map). */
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
    <meshBasicMaterial map={contactTexture()} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

// ---------- placeholder bukti cahaya (BUKAN jalur produksi) ----------

const placeholderTexture = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 640;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 640);
  ctx.fillStyle = "#3E4A63";
  ctx.beginPath();
  ctx.moveTo(88, 190);
  ctx.lineTo(168, 190);
  ctx.lineTo(158, 380);
  ctx.lineTo(98, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8A6A4A";
  ctx.beginPath();
  ctx.arc(128, 128, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(104, 160, 48, 42);
  ctx.fillStyle = "#2E3444";
  ctx.fillRect(96, 380, 26, 240);
  ctx.fillRect(134, 380, 26, 240);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};
let placeholderCache: THREE.CanvasTexture | null = null;

/**
 * @deprecated HANYA untuk proof-light (membuktikan bayangan siluet +
 * rim). Karakter produksi = CharacterCard CHAR. Jangan pakai di scenes.
 */
export const PlaceholderCharacterCard: React.FC<{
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
    <group
      position={position as unknown as [number, number, number]}
      rotation={[0, (yawDeg * Math.PI) / 180, 0]}
    >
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

// ---------- set lokasi terakit ----------

/** Titik celah nyata tempat shaft masuk, diturunkan dari arah key. */
const aperturesFor = (rig: ShotLightRig, center: Vec3): Vec3[] => {
  const kd = keyDirection(rig.key);
  const perp: Vec3 = [kd[2], 0, -kd[0]];
  const mk = (along: number, up: number, side: number): Vec3 => [
    center[0] + kd[0] * along + perp[0] * side,
    center[1] + up,
    center[2] + kd[2] * along + perp[2] * side,
  ];
  switch (rig.shaft.aperture) {
    case "canopy":
      return [mk(5.5, 6.4, -2.2), mk(7, 7.6, 0.4), mk(6, 6.9, 2.6), mk(8.5, 8.4, -0.8)];
    case "frame-gap":
      // celah rangka lambung perahu di utara halaman kerja
      return [
        [center[0] - 3.4, center[1] + 3.6, center[2] - 5.5],
        [center[0] + 0.4, center[1] + 4.1, center[2] - 6.4],
        [center[0] + 3.8, center[1] + 3.4, center[2] - 5.2],
      ];
    case "roof-gap":
      return [mk(3.2, 4.6, -1.2), mk(3.8, 5.0, 1.4)];
    case "horizon":
      return [mk(24, 3.2, -7), mk(27, 3.8, 0), mk(24, 3.2, 7), mk(30, 4.4, -3)];
    default:
      return [];
  }
};

const ATMOS_CENTER: Partial<Record<LocationId, Vec3>> = {
  "danau-perahu": [0, 1.3, -2.5],
  "bendungan-danau": [0, 2.6, -8],
  "pondok-dayang": [0, 1.3, -1.6],
  "hutan-merantau": [0, 1.4, -1.5],
  "pertemuan-mata-air": [0, 1.3, -1],
  "sungai-citarum": [0.5, 1.8, -3],
  "pembangunan-malam": [0, 1.4, -2],
  "bukit-kain-merah": [0, 1.6, -1.5],
  gunung: [0, 6, -6],
  "aerial-gunung": [0, 14, -16],
  peta: [0, 1.6, 0.6],
};

/**
 * Set dunia lengkap satu lokasi: langit+cakram+rig+terrain+air+
 * atmosfer fase+awan rig+scatter instancing+aset hero lokasi.
 * SCENE tinggal menaruh CharacterCard + aksi; cahaya/atmosfer/world
 * tidak perlu dirakit ulang per shot.
 */
export const LocationSet: React.FC<{
  locationId: LocationId;
  rig: ShotLightRig;
  frame: number;
  /** kemajuan shot 0..1 (keyAnim + ramp boeh rarang) */
  progress?: number;
  shadowExtent?: number;
  segments?: number;
  /** sembunyikan perahu statis (shot tendangan memasang perahu animasi) */
  hideBoat?: boolean;
  hideMountain?: boolean;
  /** matikan bundel atmosfer otomatis bila scene memasang sendiri */
  atmosphere?: boolean;
  seed?: number;
}> = ({
  locationId,
  rig: baseRig,
  frame,
  progress = 0,
  shadowExtent,
  segments,
  hideBoat = false,
  hideMountain = false,
  atmosphere = true,
  seed = 9,
}) => {
  const rig = rigAtProgress(baseRig, progress);
  const g = (x: number, z: number) => groundHeightAt(x, z, locationId);
  const center = ATMOS_CENTER[locationId] ?? [0, 1.3, -2];
  const outdoor = locationId !== "peta";
  const bigScale = locationId === "gunung" || locationId === "aerial-gunung";
  return (
    <>
      <SkyDome rig={rig} />
      <CelestialDisc rig={rig} />
      <RigLights rig={baseRig} frame={frame} progress={progress} shadowExtent={shadowExtent} />
      <TerrainMesh locationId={locationId} segments={segments} rig={rig} />
      <WaterSurface locationId={locationId} frame={frame} rig={rig} />
      {rig.practicals
        .filter((p) => p.kind === "torch" || p.kind === "fire")
        .map((p, i) => (
          <Torch key={i} position={p.pos} frame={frame} seed={i + 1} />
        ))}
      {outdoor && (
        <CloudLobes
          rig={rig}
          // Rendah + dekat cukup agar lobus MASUK frame portrait di
          // atas horizon (sebelumnya y30/z-105 selalu di luar frame)
          center={[0, bigScale ? 42 : 17, bigScale ? -130 : -82]}
          frame={frame}
          count={6}
          seed={seed + 3}
          opacity={rig.starAmount > 0.4 ? 0.42 : 0.85}
          scaleM={bigScale ? 46 : 30}
        />
      )}
      {outdoor && !bigScale && (
        <MistLayers
          center={[0, 2.4, -36]}
          frame={frame}
          width={64}
          opacity={0.17}
          color={rig.fogColor}
          seed={seed + 31}
          wind={rig.wind}
          layers={3}
        />
      )}
      {atmosphere && (
        <PhaseAtmosphere
          rig={rig}
          frame={frame}
          center={center}
          apertures={aperturesFor(rig, center)}
          seed={seed + 11}
        />
      )}
      {outdoor && !bigScale && (
        <>
          <GrassInstances
            center={[0, 0, -2.5]}
            radius={10}
            count={240}
            seed={seed + 21}
            frame={frame}
            ground={(x, z) => g(x, z)}
          />
          <ShrubInstances
            center={[0, 0, -2]}
            radius={17}
            count={40}
            seed={seed + 22}
            ground={(x, z) => g(x, z)}
          />
          <StoneInstances
            center={[0, 0, -2]}
            radius={15}
            count={44}
            seed={seed + 23}
            ground={(x, z) => g(x, z)}
          />
        </>
      )}
      {(locationId === "danau-perahu" || locationId === "pembangunan-malam") && (
        <>
          {!hideBoat && (
            <group>
              <GiantBoat
                position={[3.2, g(3.2, -4.2) + 0.12, -4.2]}
                rotationY={-0.58}
                completeness={locationId === "pembangunan-malam" ? 0.72 : 0.94}
              />
              <group position={[3.2, g(3.2, -4.2) + 0.12, -4.2]} rotation={[0, -0.58, 0]}>
                <HullPlanking completeness={locationId === "pembangunan-malam" ? 0.72 : 0.94} />
              </group>
            </group>
          )}
          <TreeCluster locationId={locationId} count={22} seed={4} radius={50} minRadius={17} />
          <SpeciesTree species="beringin" position={[-15, g(-15, -15), -15]} seed={41} scale={0.85} />
          <Lesung position={[-3.4, g(-3.4, 2.2), 2.2]} rotationY={0.4} />
          <Stump position={[-4.6, g(-4.6, -0.5), -0.5]} />
          {!hideMountain && (
            <>
              <Mountain position={[-62, -1, -128]} halfWidth={44} seed={6} heightScale={1.0} />
              <Mountain position={[58, -1, -140]} halfWidth={38} seed={7} heightScale={0.8} />
            </>
          )}
        </>
      )}
      {locationId === "bendungan-danau" && (
        <>
          <Dam position={[0, 0.1, -8]} width={34} height={5.6} frame={frame} />
          <TreeCluster locationId={locationId} count={26} seed={5} radius={60} minRadius={21} />
          {!hideMountain && (
            <>
              <Mountain position={[-70, 0, -140]} halfWidth={48} seed={8} heightScale={1.0} />
              <Mountain position={[64, 0, -150]} halfWidth={42} seed={9} heightScale={0.8} />
            </>
          )}
        </>
      )}
      {locationId === "pondok-dayang" && (
        <>
          <PondokJolopong position={[-0.6, g(-0.6, -4.6), -4.6]} />
          <BambooFence position={[4.8, g(4.8, -1), -1]} rotationY={Math.PI / 2.4} length={9.5} />
          <SpeciesTree species="pisang" position={[-4.6, g(-4.6, -2.6), -2.6]} seed={51} />
          <SpeciesTree species="aren" position={[8.5, g(8.5, -9), -9]} seed={52} scale={0.85} />
          <SpeciesTree species="beringin" position={[-12, g(-12, -12), -12]} seed={53} scale={0.85} />
          <TreeCluster locationId={locationId} count={30} seed={6} radius={42} minRadius={11} />
          <Lesung position={[2.7, g(2.7, 0.9), 0.9]} rotationY={-0.3} />
        </>
      )}
      {locationId === "hutan-merantau" && (
        <>
          <TreeCluster locationId={locationId} count={46} seed={7} radius={54} minRadius={7} />
          <SpeciesTree species="hutan" position={[-9, g(-9, -11), -11]} seed={61} scale={0.85} />
          <SpeciesTree species="bambu" position={[7.5, g(7.5, -6), -6]} seed={62} />
          <Stump position={[2.2, g(2.2, 1.8), 1.8]} seed={8} />
          {!hideMountain && <Mountain position={[-52, 0, -132]} halfWidth={48} seed={8} heightScale={0.95} />}
        </>
      )}
      {locationId === "pertemuan-mata-air" && (
        <>
          <TreeCluster locationId={locationId} count={28} seed={8} radius={40} minRadius={12} />
          <SpeciesTree species="beringin" position={[-11, g(-11, -12), -12]} seed={71} scale={0.85} />
          <SpeciesTree species="pisang" position={[6.8, g(6.8, -4.5), -4.5]} seed={72} />
          <Stump position={[-2.8, g(-2.8, -2.4), -2.4]} seed={9} />
          <StoneInstances
            center={[4.2, 0, -1.5]}
            radius={2.6}
            count={26}
            seed={73}
            ground={(x, z) => g(x, z)}
            sizeRange={[0.16, 0.5]}
          />
        </>
      )}
      {locationId === "sungai-citarum" && (
        <>
          <TreeCluster locationId={locationId} count={32} seed={10} radius={68} minRadius={19} />
          <SpeciesTree species="bambu" position={[-9, g(-9, -7), -7]} seed={81} />
          <SpeciesTree species="aren" position={[11, g(11, -11), -11]} seed={82} />
          {!hideMountain && (
            <>
              <Mountain position={[68, 2, -148]} halfWidth={50} seed={10} heightScale={0.95} />
              <Mountain position={[-74, 0, -140]} halfWidth={44} seed={11} heightScale={1.05} />
            </>
          )}
        </>
      )}
      {locationId === "bukit-kain-merah" && (
        <>
          <TreeCluster locationId={locationId} count={20} seed={11} radius={62} minRadius={17} />
          <SpeciesTree species="hutan" position={[-13, g(-13, -13), -13]} seed={91} scale={0.8} />
          {!hideBoat && (
            <GiantBoat position={[-30, -6.2, -22]} rotationY={0.5} completeness={0.94} />
          )}
          {!hideMountain && <Mountain position={[-84, -6, -156]} halfWidth={54} seed={11} heightScale={0.95} />}
        </>
      )}
      {(locationId === "gunung" || locationId === "aerial-gunung") && (
        <>
          <TreeCluster
            locationId={locationId}
            count={locationId === "gunung" ? 24 : 0}
            seed={12}
            radius={72}
            minRadius={36}
          />
          {/* uap Kawah Ratu + kabut lembah di kaki (skala ikut grup scene) */}
          <SmokeColumn
            position={[5.2, 12.6, 0]}
            frame={frame}
            wind={[0.85, 0.15]}
            height={7.5}
            color="#E8EDE6"
            opacity={0.2}
            seed={13}
          />
          {!hideMountain && (
            <>
              <Mountain position={[-110, -2, -170]} halfWidth={60} seed={14} heightScale={1.05} />
              <Mountain position={[104, -2, -185]} halfWidth={50} seed={15} heightScale={0.8} />
              <Mountain position={[168, -2, -210]} halfWidth={66} seed={16} heightScale={0.68} />
            </>
          )}
        </>
      )}
    </>
  );
};
