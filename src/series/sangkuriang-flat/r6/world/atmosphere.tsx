// R6 WORLD — atmosfer terbaca (look bible §2-3): shaft searah key dari
// celah nyata, debu hanya terang di dalam berkas, kunang-kunang berkedip
// per titik, bara obor, kabut berlapis, asap multi-lobus, awan 5-9 lobus
// diwarnai rig. Semua deterministik dari `frame` + seed; jumlah titik
// datang dari rig.particles (ambang terbaca gate L6), bukan tebakan scene.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import {
  lightTravelDirection,
  type ShotLightRig,
  type Vec3,
} from "./light-rig";
import { mulberry32 } from "./textures";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- augmentasi JSX R3F
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- tekstur lembut bersama ----------
const softTexture = (kind: "dot" | "leaf"): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  if (kind === "dot") {
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.4, "rgba(255,255,255,0.38)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    const rand = mulberry32(4242);
    for (let i = 0; i < 46; i++) {
      const x = 40 + rand() * 176;
      const y = 40 + rand() * 176;
      const r = 22 + rand() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.35 + rand() * 0.5})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};
let dotTex: THREE.CanvasTexture | null = null;
let leafTex: THREE.CanvasTexture | null = null;
export const getDotTexture = (): THREE.CanvasTexture => (dotTex ??= softTexture("dot"));
export const getLeafTexture = (): THREE.CanvasTexture => (leafTex ??= softTexture("leaf"));

export const GlowSprite: React.FC<{
  position: Vec3;
  scale: number;
  color: string;
  opacity: number;
}> = ({ position, scale, color, opacity }) => (
  <sprite position={position as unknown as [number, number, number]} scale={[scale, scale, 1]} renderOrder={6}>
    <spriteMaterial
      map={getDotTexture()}
      color={color}
      transparent
      opacity={opacity}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
      fog={false}
    />
  </sprite>
);

// ---------- points per-titik (ukuran + alpha sendiri-sendiri) ----------

const POINTS_VERT = `
attribute float aSize;
attribute float aAlpha;
varying float vAlpha;
void main(){
  vAlpha = aAlpha;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * (6.0 / max(0.6, -mv.z)), 1.5, 46.0);
  gl_Position = projectionMatrix * mv;
}`;
const POINTS_FRAG = `
uniform vec3 uColor;
varying float vAlpha;
void main(){
  vec2 d = gl_PointCoord - 0.5;
  float fall = smoothstep(0.5, 0.05, length(d));
  gl_FragColor = vec4(uColor, fall * vAlpha);
}`;

export interface PointDatum {
  pos: Vec3;
  /** px pada jarak acuan 6 m */
  size: number;
  alpha: number;
}

/** Satu draw call untuk ratusan titik berukuran/alpha per titik. */
export const PointsLayer: React.FC<{
  points: readonly PointDatum[];
  color: string;
  additive?: boolean;
  renderOrder?: number;
}> = ({ points, color, additive = true, renderOrder = 7 }) => {
  const geometry = useMemo(() => {
    const n = points.length;
    const pos = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const alpha = new Float32Array(n);
    points.forEach((p, i) => {
      pos[i * 3] = p.pos[0];
      pos[i * 3 + 1] = p.pos[1];
      pos[i * 3 + 2] = p.pos[2];
      size[i] = p.size;
      alpha[i] = p.alpha;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1));
    return geo;
  }, [points]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: POINTS_VERT,
        fragmentShader: POINTS_FRAG,
        uniforms: { uColor: { value: new THREE.Color(color) } },
        transparent: true,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [color, additive],
  );
  if (points.length === 0) return null;
  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={renderOrder} />;
};

// ---------- shaft dari celah nyata, searah sunDir ----------

const SHAFT_VERT = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SHAFT_FRAG = `
uniform vec3 uColor;
uniform float uIntensity;
uniform float uFrame;
varying vec2 vUv;
void main(){
  float across = pow(sin(vUv.x * 3.14159), 2.0);
  float along = pow(1.0 - vUv.y, 1.55);
  float breathe = 0.92 + 0.08 * sin(uFrame * 0.045 + vUv.y * 5.0);
  gl_FragColor = vec4(uColor, across * along * uIntensity * breathe);
}`;

/**
 * Berkas cahaya volumetrik semu: prisma meruncing dari titik celah
 * (aperture: celah kanopi / celah rangka / horizon) memanjang PERSIS
 * searah lightTravelDirection(rig.key). Bukan plane dot generik:
 * arah, warna, intensitas semua dari rig; debu di dalamnya terpisah
 * (DustInShaft) dan hanya terang di dalam volume ini.
 */
export const ShaftBeams: React.FC<{
  rig: ShotLightRig;
  /** titik celah nyata di dunia tempat berkas masuk */
  apertures: readonly Vec3[];
  frame: number;
}> = ({ rig, apertures, frame }) => {
  const travel = lightTravelDirection(rig.key);
  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(travel[0], travel[1], travel[2]).normalize(),
    );
    return q;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig.key.azimuthDeg, rig.key.elevationDeg]);
  const geometry = useMemo(() => {
    const L = rig.shaft.lengthM;
    const w0 = rig.shaft.widthM / 2;
    const w1 = w0 * 1.85;
    // quad meruncing: uv.y 0 di celah, 1 di ujung jauh
    const pos = new Float32Array([
      -w0, 0, 0, w0, 0, 0, -w1, L, 0,
      w0, 0, 0, w1, L, 0, -w1, L, 0,
    ]);
    const uv = new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return geo;
  }, [rig.shaft.lengthM, rig.shaft.widthM]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHAFT_VERT,
        fragmentShader: SHAFT_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(rig.key.color) },
          uIntensity: { value: rig.shaft.intensity * 0.62 },
          uFrame: { value: frame },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
      }),
    [rig.key.color, rig.shaft.intensity, frame],
  );
  if (rig.shaft.intensity <= 0 || apertures.length === 0) return null;
  const beams = apertures.slice(0, Math.max(1, rig.shaft.count));
  return (
    <group>
      {beams.map((ap, i) => (
        <group
          key={i}
          position={ap as unknown as [number, number, number]}
          quaternion={quat}
        >
          {[0, Math.PI / 2, Math.PI / 4].map((rotY) => (
            <mesh
              key={rotY}
              geometry={geometry}
              material={material}
              rotation={[0, rotY + i * 0.37, 0]}
              renderOrder={5}
              frustumCulled={false}
            />
          ))}
        </group>
      ))}
    </group>
  );
};

/** Debu yang HANYA terang di dalam volume shaft (alpha = jarak radial). */
export const DustInShaft: React.FC<{
  rig: ShotLightRig;
  apertures: readonly Vec3[];
  frame: number;
  count?: number;
  seed?: number;
}> = ({ rig, apertures, frame, count, seed = 17 }) => {
  const points = useMemo<PointDatum[]>(() => {
    const n = count ?? rig.particles.dust;
    if (n <= 0 || apertures.length === 0 || rig.shaft.intensity <= 0) return [];
    const travel = lightTravelDirection(rig.key);
    const side = new THREE.Vector3(travel[2], 0, -travel[0]).normalize();
    const up2 = new THREE.Vector3().crossVectors(
      new THREE.Vector3(...travel),
      side,
    );
    const rand = mulberry32(seed * 31337);
    const out: PointDatum[] = [];
    for (let i = 0; i < n; i++) {
      const ap = apertures[i % apertures.length];
      const along0 = rand();
      const drift = ((frame * 0.0016 * (0.6 + rand() * 0.8) + along0) % 1 + 1) % 1;
      const along = drift * rig.shaft.lengthM;
      const radiusHere = (rig.shaft.widthM / 2) * (1 + drift * 0.85);
      const ang = rand() * Math.PI * 2;
      const rr = Math.pow(rand(), 0.7) * radiusHere;
      const ox = Math.cos(ang) * rr;
      const oy = Math.sin(ang) * rr;
      const fade = (1 - rr / Math.max(0.001, radiusHere)) * (1 - drift * 0.75);
      out.push({
        pos: [
          ap[0] + travel[0] * along + side.x * ox + up2.x * oy,
          ap[1] + travel[1] * along + side.y * ox + up2.y * oy,
          ap[2] + travel[2] * along + side.z * ox + up2.z * oy,
        ],
        size: 3.6 + rand() * 3.4,
        alpha: clamp01(fade) * (0.35 + rig.shaft.intensity),
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count, seed, rig.shotId]);
  return <PointsLayer points={points} color={rig.key.color} />;
};

// ---------- kunang-kunang per titik / bara / serbuk ----------

/** Kunang-kunang: tiap titik berkedip sendiri (fase + tempo sendiri). */
export const Fireflies: React.FC<{
  center: Vec3;
  frame: number;
  count?: number;
  seed?: number;
  spread?: number;
  color?: string;
}> = ({ center, frame, count = 34, seed = 11, spread = 10, color = "#D8E89A" }) => {
  const points = useMemo<PointDatum[]>(() => {
    const rand = mulberry32(seed * 65599);
    const out: PointDatum[] = [];
    for (let i = 0; i < count; i++) {
      const bx = (rand() - 0.5) * spread;
      const by = 0.35 + rand() * 2.1;
      const bz = (rand() - 0.5) * spread * 0.62;
      const phase = rand() * Math.PI * 2;
      const tempo = 0.05 + rand() * 0.09; // rad/frame, beda tiap titik
      const blink = Math.pow(Math.max(0, Math.sin(frame * tempo + phase)), 3);
      out.push({
        pos: [
          center[0] + bx + Math.sin(frame * 0.021 + phase) * 0.65,
          center[1] + by + Math.sin(frame * 0.037 + phase * 1.7) * 0.26,
          center[2] + bz + Math.cos(frame * 0.017 + phase * 2.3) * 0.5,
        ],
        size: 7 + rand() * 6,
        alpha: 0.12 + blink * 0.88,
      });
    }
    return out;
  }, [center, frame, count, seed, spread]);
  return <PointsLayer points={points} color={color} />;
};

/** Bara naik dari tiap obor, padam di atas, hanyut angin. */
export const Embers: React.FC<{
  sources: readonly Vec3[];
  frame: number;
  count?: number;
  seed?: number;
  wind?: readonly [number, number];
}> = ({ sources, frame, count = 70, seed = 23, wind = [0.2, 0.7] }) => {
  const points = useMemo<PointDatum[]>(() => {
    if (sources.length === 0 || count <= 0) return [];
    const rand = mulberry32(seed * 8191);
    const out: PointDatum[] = [];
    for (let i = 0; i < count; i++) {
      const src = sources[i % sources.length];
      const cycle = 46 + rand() * 40; // frame per bara
      const t = (((frame + rand() * cycle) % cycle) + cycle) % cycle / cycle;
      const sway = Math.sin(frame * 0.16 + i * 2.7) * 0.14 * t;
      out.push({
        pos: [
          src[0] + (rand() - 0.5) * 0.22 + wind[0] * t * 1.5 + sway,
          src[1] + 0.25 + t * (1.7 + rand() * 1.3),
          src[2] + (rand() - 0.5) * 0.22 + wind[1] * t * 1.5,
        ],
        size: 4.5 + rand() * 4.5 * (1 - t * 0.5),
        alpha: (1 - t) * (0.55 + 0.45 * Math.sin(frame * 0.5 + i * 3.1)),
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count, seed]);
  return <PointsLayer points={points} color="#FFB060" />;
};

/** Serbuk sari / debu emas melayang (fase indah). */
export const PollenField: React.FC<{
  center: Vec3;
  frame: number;
  count?: number;
  seed?: number;
  spread?: number;
  color?: string;
  wind?: readonly [number, number];
}> = ({ center, frame, count = 100, seed = 31, spread = 9, color = "#FFE9B8", wind = [0.3, 0.2] }) => {
  const points = useMemo<PointDatum[]>(() => {
    const rand = mulberry32(seed * 104729);
    const out: PointDatum[] = [];
    for (let i = 0; i < count; i++) {
      const bx = (rand() - 0.5) * spread;
      const by = 0.3 + rand() * 3.1;
      const bz = (rand() - 0.5) * spread * 0.66;
      const drift = ((frame * 0.004 * (0.5 + rand()) + rand()) % 1 + 1) % 1;
      out.push({
        pos: [
          center[0] + bx + wind[0] * (drift - 0.5) * spread * 0.5 + Math.sin(frame * 0.03 + i) * 0.16,
          center[1] + by + Math.sin(frame * 0.024 + i * 1.9) * 0.22 + drift * 0.5,
          center[2] + bz + wind[1] * (drift - 0.5) * spread * 0.4,
        ],
        size: 4 + rand() * 3.6,
        alpha: 0.34 + rand() * 0.5,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count, seed]);
  return <PointsLayer points={points} color={color} />;
};

/** Daun kering / kelopak beterbangan searah angin lokasi. */
export const LeafDrift: React.FC<{
  center: Vec3;
  frame: number;
  wind: readonly [number, number];
  count?: number;
  seed?: number;
  color?: string;
  size?: number;
  opacity?: number;
  spread?: number;
}> = ({ center, frame, wind, count = 42, seed = 7, color = "#8FA86B", size = 0.085, opacity = 0.75, spread = 7 }) => {
  const points = useMemo<PointDatum[]>(() => {
    const rand = mulberry32(seed * 31337);
    const windLen = Math.hypot(wind[0], wind[1]) || 1;
    const out: PointDatum[] = [];
    for (let i = 0; i < count; i++) {
      const bx = (rand() - 0.5) * spread;
      const by = rand() * 2.6;
      const bz = (rand() - 0.5) * spread * 0.7;
      const speed = 0.55 + rand() * 0.7;
      const travel = (((frame * speed * 0.045 + rand() * spread) % spread) + spread) % spread - spread / 2;
      out.push({
        pos: [
          center[0] + bx * 0.4 + (wind[0] / windLen) * travel + Math.sin(frame * 0.16 + i * 2.1) * 0.14,
          center[1] + by + Math.sin(frame * 0.21 + i * 1.7) * 0.18 - travel * 0.03,
          center[2] + bz + (wind[1] / windLen) * travel * 0.6 + Math.cos(frame * 0.13 + i) * 0.12,
        ],
        size: size * 90,
        alpha: opacity * (0.6 + rand() * 0.4),
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count, seed]);
  return <PointsLayer points={points} color={color} additive={false} renderOrder={6} />;
};

/** Ledakan debu kontak (tendangan): fisika parabola + perlambatan. */
export const DustBurst: React.FC<{
  origin: Vec3;
  frame: number;
  startFrame: number;
  count?: number;
  color?: string;
  power?: number;
  /** arah gaya dominan XZ (tendangan ke timur = [1,0]) */
  direction?: readonly [number, number];
}> = ({ origin, frame, startFrame, count = 130, color = "#C8A878", power = 1, direction = [1, 0] }) => {
  const dt = (frame - startFrame) / 30;
  const points = useMemo<PointDatum[]>(() => {
    if (dt < 0 || dt > 1.7) return [];
    const rand = mulberry32(97531);
    const out: PointDatum[] = [];
    for (let i = 0; i < count; i++) {
      const spreadA = (rand() - 0.5) * 1.9;
      const baseA = Math.atan2(direction[1], direction[0]) + spreadA;
      const speed = (0.8 + rand() * 3.1) * power;
      const vy = (0.9 + rand() * 3.0) * power;
      // drag: posisi melambat eksponensial, bukan menyebar rata
      const dragT = (1 - Math.exp(-2.1 * dt)) / 2.1;
      out.push({
        pos: [
          origin[0] + Math.cos(baseA) * speed * dragT,
          Math.max(origin[1] - 0.35, origin[1] + vy * dt - 4.6 * dt * dt),
          origin[2] + Math.sin(baseA) * speed * dragT,
        ],
        size: 5 + rand() * 8,
        alpha: 0.62 * (1 - dt / 1.7) * (0.5 + rand() * 0.5),
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, count]);
  return <PointsLayer points={points} color={color} additive={false} renderOrder={6} />;
};

// ---------- kabut berlapis / asap multi-lobus / awan rig ----------

const Lobe: React.FC<{
  position: Vec3;
  scale: readonly [number, number];
  color: string;
  opacity: number;
  renderOrder?: number;
}> = ({ position, scale, color, opacity, renderOrder = 4 }) => (
  <sprite
    position={position as unknown as [number, number, number]}
    scale={[scale[0], scale[1], 1]}
    renderOrder={renderOrder}
  >
    <spriteMaterial
      map={getDotTexture()}
      color={color}
      transparent
      opacity={opacity}
      depthWrite={false}
    />
  </sprite>
);

/** Kabut berlapis: 3 lapisan kedalaman, tiap lapisan multi-lobus drift. */
export const MistLayers: React.FC<{
  center: Vec3;
  frame: number;
  width?: number;
  opacity?: number;
  color?: string;
  seed?: number;
  wind?: readonly [number, number];
  layers?: number;
}> = ({ center, frame, width = 18, opacity = 0.16, color = "#DCE6DC", seed = 4, wind = [0.4, 0.3], layers = 3 }) => (
  <group>
    {Array.from({ length: layers }, (_, layer) =>
      Array.from({ length: 6 }, (_, i) => {
        const rand = mulberry32(seed * 8191 + layer * 131 + i * 17);
        const depthScale = 0.72 + layer * 0.42;
        const drift =
          Math.sin(frame * 0.006 * (1 + layer * 0.4) + i * 1.9 + seed) * width * 0.14 +
          wind[0] * ((frame * 0.008) % 4);
        return (
          <Lobe
            key={`${layer}-${i}`}
            position={[
              center[0] + (i - 2.5) * width * 0.3 * depthScale + drift + (rand() - 0.5) * 2,
              center[1] + layer * 0.55 + Math.sin(i * 2.7 + seed) * 0.3,
              center[2] - layer * width * 0.22 + Math.cos(i * 1.6) * 1.6,
            ]}
            scale={[width * 0.5 * depthScale, width * 0.1 * depthScale]}
            color={color}
            opacity={opacity * (1 - layer * 0.22)}
            renderOrder={4}
          />
        );
      }),
    )}
  </group>
);

/** Kompatibilitas r5: satu pita kabut = MistLayers 2 lapisan. */
export const MistBand: React.FC<{
  center: Vec3;
  frame: number;
  width?: number;
  opacity?: number;
  color?: string;
  seed?: number;
}> = (props) => <MistLayers {...props} layers={2} />;

/** Asap multi-lobus: tiap kepulan 3 lobus tak rata, naik + hanyut angin. */
export const SmokeColumn: React.FC<{
  position: Vec3;
  frame: number;
  wind?: readonly [number, number];
  height?: number;
  color?: string;
  opacity?: number;
  seed?: number;
}> = ({ position, frame, wind = [0.2, 0.6], height = 3.0, color = "#9AA4AC", opacity = 0.17, seed = 3 }) => (
  <group>
    {Array.from({ length: 8 }, (_, i) => {
      const t = (((frame * 0.011 + i / 8 + seed * 0.13) % 1) + 1) % 1;
      const sway = Math.sin(frame * 0.07 + i * 1.8 + seed) * 0.16 * t;
      const cx = position[0] + wind[0] * t * height * 0.55 + sway;
      const cy = position[1] + t * height;
      const cz = position[2] + wind[1] * t * height * 0.55;
      const base = 0.42 + t * 1.55;
      const a = opacity * (1 - t) * Math.min(1, t * 6);
      return (
        <group key={i}>
          <Lobe position={[cx, cy, cz]} scale={[base, base * 0.82]} color={color} opacity={a} renderOrder={5} />
          <Lobe
            position={[cx + base * 0.34, cy + base * 0.18, cz + 0.05]}
            scale={[base * 0.66, base * 0.55]}
            color={color}
            opacity={a * 0.8}
            renderOrder={5}
          />
          <Lobe
            position={[cx - base * 0.3, cy - base * 0.1, cz - 0.04]}
            scale={[base * 0.58, base * 0.48]}
            color={color}
            opacity={a * 0.7}
            renderOrder={5}
          />
        </group>
      );
    })}
  </group>
);

/**
 * Awan 5-9 lobus diwarnai rig: lobus atas kena warna key, lobus bawah
 * warna langit tengah — bentuk terbaca, bukan satu sprite dot generik.
 */
export const CloudLobes: React.FC<{
  rig: ShotLightRig;
  center: Vec3;
  frame: number;
  count?: number;
  seed?: number;
  opacity?: number;
  scaleM?: number;
}> = ({ rig, center, frame, count = 5, seed = 6, opacity = 0.82, scaleM = 26 }) => {
  const clouds = useMemo(() => {
    const rand = mulberry32(seed * 65599);
    return Array.from({ length: count }, (_, ci) => {
      const lobes = 5 + Math.floor(rand() * 5); // 5-9 lobus
      return {
        x: (rand() - 0.5) * scaleM * 3.4,
        y: rand() * scaleM * 0.34,
        z: (rand() - 0.5) * scaleM * 1.5,
        w: scaleM * (0.55 + rand() * 0.7),
        speed: 0.5 + rand() * 0.8,
        lobes: Array.from({ length: lobes }, (_, li) => ({
          fx: (li / Math.max(1, lobes - 1) - 0.5) * 0.86 + (rand() - 0.5) * 0.12,
          fy: Math.sin((li / Math.max(1, lobes - 1)) * Math.PI) * 0.16 + (rand() - 0.5) * 0.07,
          r: 0.2 + rand() * 0.24,
        })),
        ci,
      };
    });
  }, [count, seed, scaleM]);
  // Kontras wajib terbaca di langit oranye/merah rata (audit R6
  // 4B/5A/7B): punggung awan terang kena key, perut awan mauve
  // gelap — bukan warna langit tengah yang menyatu hilang.
  const topColor = useMemo(
    () =>
      `#${new THREE.Color(rig.sky[2])
        .lerp(new THREE.Color(rig.key.color), 0.45)
        .lerp(new THREE.Color("#FFF3DC"), 0.38)
        .getHexString()}`,
    [rig.sky, rig.key.color],
  );
  const baseColor = useMemo(
    () =>
      `#${new THREE.Color(rig.sky[0])
        .lerp(new THREE.Color("#4A3049"), 0.58)
        .getHexString()}`,
    [rig.sky],
  );
  return (
    <group>
      {clouds.map((cloud) => {
        const drift = (((frame * 0.014 * cloud.speed) % (scaleM * 1.4)) + scaleM * 1.4) % (scaleM * 1.4) - scaleM * 0.7;
        return (
          <group key={cloud.ci}>
            {cloud.lobes.map((lobe, li) => (
              <group key={li}>
                <Lobe
                  position={[
                    center[0] + cloud.x + drift + lobe.fx * cloud.w,
                    center[1] + cloud.y + lobe.fy * cloud.w,
                    center[2] + cloud.z,
                  ]}
                  scale={[cloud.w * lobe.r * 2.1, cloud.w * lobe.r * 1.45]}
                  color={topColor}
                  opacity={opacity}
                  renderOrder={2}
                />
                <Lobe
                  position={[
                    center[0] + cloud.x + drift + lobe.fx * cloud.w,
                    center[1] + cloud.y + lobe.fy * cloud.w - cloud.w * lobe.r * 0.55,
                    center[2] + cloud.z + 0.4,
                  ]}
                  scale={[cloud.w * lobe.r * 1.95, cloud.w * lobe.r * 1.05]}
                  color={baseColor}
                  opacity={opacity * 0.88}
                  renderOrder={2}
                />
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Kompatibilitas r5 (tanpa rig: warna netral pagi). */
export const CloudPuffs: React.FC<{
  center: Vec3;
  frame: number;
  count?: number;
  seed?: number;
  opacity?: number;
}> = ({ center, frame, count = 5, seed = 6, opacity = 0.82 }) => {
  const fakeRig = useMemo(
    () =>
      ({
        sky: ["#7FC4DE", "#DCE6DC", "#F6DFA8"],
        key: { azimuthDeg: 85, elevationDeg: 18, color: "#FFE3B0", intensity: 2.7 },
      }) as unknown as ShotLightRig,
    [],
  );
  return <CloudLobes rig={fakeRig} center={center} frame={frame} count={count} seed={seed} opacity={opacity} />;
};

// ---------- riak kontak air ----------

/** Cincin riak dari titik kontak nyata (kaki/batu/lambung menyentuh air). */
export const RippleRings: React.FC<{
  position: Vec3;
  frame: number;
  maxRadius?: number;
  color?: string;
  seed?: number;
}> = ({ position, frame, maxRadius = 1.6, color = "#B9CBD8", seed = 2 }) => (
  <group position={position as unknown as [number, number, number]} rotation={[-Math.PI / 2, 0, 0]}>
    {Array.from({ length: 4 }, (_, i) => {
      const t = (((frame * 0.014 + i / 4 + seed * 0.21) % 1) + 1) % 1;
      const r = 0.15 + t * maxRadius;
      return (
        <mesh key={i} scale={[r, r, 1]} renderOrder={3}>
          <ringGeometry args={[0.9, 1, 40]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.36 * (1 - t)}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      );
    })}
  </group>
);

// ---------- bundel atmosfer per fase ----------

/**
 * Atmosfer lengkap satu shot dari rig-nya: shaft + debu berkas +
 * serbuk/kunang/bara/kabut sesuai hitungan fase. LocationSet memasang
 * ini otomatis; scene boleh memasang sendiri dengan apertures khusus
 * (celah kanopi/rangka yang scene tahu posisinya).
 */
export const PhaseAtmosphere: React.FC<{
  rig: ShotLightRig;
  frame: number;
  center: Vec3;
  apertures?: readonly Vec3[];
  seed?: number;
}> = ({ rig, frame, center, apertures = [], seed = 41 }) => {
  const torchPos = rig.practicals
    .filter((p) => p.kind === "torch" || p.kind === "fire")
    .map((p) => p.pos);
  const mistOpacity = 0.05 + rig.fogDensity60 * 0.3;
  return (
    <group>
      <ShaftBeams rig={rig} apertures={apertures} frame={frame} />
      <DustInShaft rig={rig} apertures={apertures} frame={frame} seed={seed} />
      {rig.particles.pollen > 0 && (
        <PollenField
          center={center}
          frame={frame}
          count={rig.particles.pollen}
          seed={seed + 1}
          color={rig.phase === "F4" ? "#FFE0B0" : "#FFE9B8"}
          wind={rig.wind}
        />
      )}
      {rig.particles.fireflies > 0 && (
        <Fireflies
          center={center}
          frame={frame}
          count={rig.particles.fireflies}
          seed={seed + 2}
          color={rig.phase === "F6" ? "#BFE8D8" : "#D8E89A"}
        />
      )}
      {rig.particles.embers > 0 && torchPos.length > 0 && (
        <Embers sources={torchPos} frame={frame} count={rig.particles.embers} seed={seed + 3} wind={rig.wind} />
      )}
      {rig.particles.mist > 0 && (
        <MistLayers
          center={[center[0], center[1] - 0.7, center[2] - 7]}
          frame={frame}
          width={22}
          opacity={mistOpacity}
          color={rig.fogColor}
          seed={seed + 4}
          wind={rig.wind}
          layers={3}
        />
      )}
    </group>
  );
};
