// Universal L1 underwater biome module (signature_effects / depth_cues / light_behavior / particles).
// Story-agnostic: consumes only geometry bounds + palette. Zero episode strings.
//  - signature: rippling water-surface ceiling seen from below, swaying tapered reed blades, mossy rocks, rim-lit fry school
//  - particles: drifting plankton motes
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NOINK } from "./ink";
import { ctex } from "./paint";

function rng32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface UnderwaterBounds {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  floorY: number;
  surfaceY: number;
}

export interface UnderwaterBiome {
  group: THREE.Group;
  update: (t: number) => void;
}

/** Water surface ceiling viewed from below: animated ripple refraction lines + bright sun-facing glints. */
function createSurfaceCeiling(b: UnderwaterBounds): { mesh: THREE.Mesh; uTime: THREE.IUniform<number> } {
  const uTime = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime, cA: { value: new THREE.Color("#b8e6a6") }, cB: { value: new THREE.Color("#4f8f62") } },
    vertexShader: `varying vec2 vUv; varying vec3 vW;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime; uniform vec3 cA, cB; varying vec2 vUv; varying vec3 vW;
      float ripple(vec2 p, float t){
        float v = sin(p.x*3.1 + t*1.3) + sin(p.y*2.7 - t*1.1) + sin((p.x+p.y)*2.2 + t*0.8) + sin(length(p-vec2(1.5,-2.0))*4.0 - t*1.6);
        return v*0.25;
      }
      void main(){
        vec2 p = vW.xz;
        float r = ripple(p, uTime);
        float line = smoothstep(0.55, 0.95, abs(r));
        float glint = pow(max(0.0, 1.0 - abs(r)*1.6), 6.0);
        vec3 c = mix(cB, cA, 0.55 + 0.45*r) + vec3(0.55,0.62,0.36)*glint*0.9;
        c += vec3(0.35,0.45,0.25)*line*0.35;
        gl_FragColor = vec4(c, 0.92);
      }`,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const w = b.xMax - b.xMin + 4;
  const d = b.zMax - b.zMin + 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = Math.PI / 2; // normal faces down; viewed from below
  mesh.position.set((b.xMin + b.xMax) / 2, b.surfaceY, (b.zMin + b.zMax) / 2);
  mesh.layers.set(NOINK);
  mesh.frustumCulled = false;
  return { mesh, uTime };
}

/** Tapered curved blade; position.y is normalized 0..1 so the shader can bend the tip. */
function bladeGeometry(segs = 7): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(0.044, 1, 1, segs);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) * (1 - y * 0.88));
    p.setZ(i, y * y * 0.06);
  }
  g.computeVertexNormals();
  return g;
}

function createSwayingReeds(b: UnderwaterBounds, count: number, uTime: THREE.IUniform<number>): THREE.InstancedMesh {
  const r = rng32(5521);
  const reedTex = ctex("uw_reed_tex", 32, 128, (ctx) => {
    const gr = ctx.createLinearGradient(0, 128, 0, 0);
    gr.addColorStop(0, "#243b16");
    gr.addColorStop(0.5, "#598532");
    gr.addColorStop(1, "#8ab84e");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 32, 128);
    ctx.fillStyle = "rgba(180,220,120,0.3)";
    ctx.fillRect(14, 0, 4, 128);
  });
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    map: reedTex,
    vertexColors: false,
    roughness: 0.65,
    side: THREE.DoubleSide,
    emissive: new THREE.Color("#294d1e"),
    emissiveIntensity: 0.25,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader =
      "uniform float uTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 2.7 + instanceMatrix[3].z * 1.9;
        #else
          float ph = 0.0;
        #endif
        float bend = position.y * position.y;
        transformed.x += sin(uTime * 1.5 + ph) * 0.20 * bend + sin(uTime * 2.7 + ph * 1.7) * 0.05 * bend;
        transformed.z += cos(uTime * 1.2 + ph * 1.3) * 0.12 * bend;`,
      );
  };
  const mesh = new THREE.InstancedMesh(bladeGeometry(), mat, count);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    // clustered clumps pushed toward sides/background (never blocking center-foreground lens path)
    const clump = Math.floor(r() * 10);
    const cr = rng32(900 + clump);
    const cx = b.xMin + 0.5 + cr() * (b.xMax - b.xMin - 1.0);
    let cz = b.zMin + 0.8 + cr() * (b.zMax - b.zMin - 2.6);
    if (cx < -0.5 && cz > b.zMax - 6.8) cz -= 3.2;
    d.position.set(cx + (r() - 0.5) * 0.65, b.floorY + 0.05, cz + (r() - 0.5) * 0.65);
    d.rotation.set(0, r() * Math.PI, (r() - 0.5) * 0.18);
    const h = 1.1 + r() * 2.1;
    d.scale.set(0.8 + r() * 0.6, h, 1);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
    c.setHSL(0.24 + r() * 0.07, 0.55 + r() * 0.2, 0.52 + r() * 0.28);
    mesh.setColorAt(i, c);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

function createMossyRocks(b: UnderwaterBounds, count: number): THREE.InstancedMesh {
  const r = rng32(7717);
  const rockTex = ctex("uw_moss_rock_tex", 256, 256, (ctx, pr) => {
    ctx.fillStyle = "#5c6154";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = pr() > 0.55 ? "rgba(68,98,42,0.42)" : pr() > 0.3 ? "rgba(38,42,36,0.45)" : "rgba(138,142,124,0.35)";
      ctx.beginPath();
      ctx.ellipse(pr() * 256, pr() * 256, 3 + pr() * 14, 2 + pr() * 9, pr() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(26,30,24,0.5)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const x = pr() * 256;
      const y = pr() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (pr() - 0.5) * 44, y + (pr() - 0.5) * 32);
      ctx.stroke();
    }
  });
  rockTex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.IcosahedronGeometry(1, 3);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 3.1) * Math.cos(v.z * 2.7) * 0.2 + Math.sin(v.y * 4.3 + v.x * 1.7) * 0.12;
    v.multiplyScalar(1 + n);
    p.setXYZ(i, v.x, v.y * 0.62, v.z);
    const moss = THREE.MathUtils.smoothstep(v.y, -0.1, 0.7);
    cols[i * 3] = 0.72 + moss * -0.12;
    cols[i * 3 + 1] = 0.72 + moss * 0.22;
    cols[i * 3 + 2] = 0.68 + moss * -0.18;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(
    geo,
    new THREE.MeshStandardMaterial({ map: rockTex, bumpMap: rockTex, bumpScale: 0.04, vertexColors: true, roughness: 0.92, color: "#ffffff" }),
    count,
  );
  const d = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const s = 0.35 + r() * 0.85;
    d.position.set(b.xMin + 0.4 + r() * (b.xMax - b.xMin - 0.8), b.floorY + s * 0.28, b.zMin + 0.7 + r() * (b.zMax - b.zMin - 1.4));
    d.rotation.set(r() * 0.4, r() * Math.PI * 2, r() * 0.3);
    d.scale.set(s * (0.9 + r() * 0.6), s, s * (0.9 + r() * 0.6));
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function createPlankton(b: UnderwaterBounds, count: number): { points: THREE.Points; uTime: THREE.IUniform<number> } {
  const r = rng32(3301);
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = b.xMin + r() * (b.xMax - b.xMin);
    pos[i * 3 + 1] = b.floorY + 0.3 + r() * (b.surfaceY - b.floorY - 0.6);
    pos[i * 3 + 2] = b.zMin + r() * (b.zMax - b.zMin);
    seed[i] = r() * 100;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const uTime = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime, uScale: { value: 360 } },
    vertexShader: `uniform float uTime; uniform float uScale; attribute float aSeed; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uTime*0.35 + aSeed)*0.25;
        p.y += sin(uTime*0.5 + aSeed*1.7)*0.18 + uTime*0.02;
        p.z += cos(uTime*0.3 + aSeed*0.6)*0.2;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uScale * (0.010 + 0.012*fract(aSeed)) / max(0.5, -mv.z), 1.5, 9.0);
        vA = 0.35 + 0.5*fract(aSeed*3.7);
      }`,
    fragmentShader: `varying float vA;
      void main(){
        float d = length(gl_PointCoord-0.5)*2.0;
        float a = smoothstep(1.0, 0.0, d) * vA;
        gl_FragColor = vec4(vec3(0.82,1.0,0.66)*1.3, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.layers.set(NOINK);
  return { points, uTime };
}

/** Schooling fry: tiny eyed rim-lit fish instanced and steered by deterministic boids-like orbit offsets. */
function createFrySchool(
  b: UnderwaterBounds,
  count: number,
): { mesh: THREE.InstancedMesh; update: (t: number) => void } {
  const body = new THREE.SphereGeometry(0.5, 10, 8);
  body.scale(1.0, 0.55, 0.38);
  const tail = new THREE.ConeGeometry(0.28, 0.5, 6);
  tail.rotateZ(Math.PI / 2);
  tail.translate(-0.62, 0, 0);
  const eye = new THREE.SphereGeometry(0.075, 6, 5);
  eye.translate(0.3, 0.08, 0.14);
  const eye2 = eye.clone();
  eye2.translate(0, 0, -0.28);
  const geo = mergeGeometries([body, tail, eye, eye2], false);
  [body, tail, eye, eye2].forEach((g) => g.dispose());
  const mat = new THREE.MeshStandardMaterial({
    color: "#d8e89a",
    roughness: 0.4,
    emissive: new THREE.Color("#a6c86a"),
    emissiveIntensity: 0.55,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  const r = rng32(1303);
  const base = Array.from({ length: count }, () => ({
    ox: (r() - 0.5) * 1.6,
    oy: (r() - 0.5) * 0.9,
    oz: (r() - 0.5) * 1.4,
    ph: r() * Math.PI * 2,
    sp: 0.7 + r() * 0.5,
    sz: 0.08 + r() * 0.05,
  }));
  const cx = (b.xMin + b.xMax) / 2;
  const cz = (b.zMin + b.zMax) / 2;
  const cy = b.floorY + (b.surfaceY - b.floorY) * 0.55;
  const d = new THREE.Object3D();
  const prev = new THREE.Vector3();
  const nextP = new THREE.Vector3();
  const update = (t: number) => {
    for (let i = 0; i < count; i++) {
      const f = base[i];
      const pos = (tt: number, out: THREE.Vector3) =>
        out.set(
          cx + Math.cos(tt * 0.32 * f.sp + f.ph * 0.1) * 1.9 + f.ox + Math.sin(tt * 1.3 + f.ph) * 0.08,
          cy + f.oy + Math.sin(tt * 0.6 + f.ph) * 0.15,
          cz + Math.sin(tt * 0.32 * f.sp + f.ph * 0.1) * 1.4 + f.oz,
        );
      pos(t - 0.05, prev);
      pos(t, nextP);
      d.position.copy(nextP);
      d.rotation.set(0, Math.atan2(-(nextP.z - prev.z), nextP.x - prev.x), Math.sin(t * 8 + f.ph) * 0.12);
      d.scale.setScalar(f.sz * 2.2);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { mesh, update };
}

export function createUnderwaterBiome(
  bounds: UnderwaterBounds,
  opts: { reeds?: number; rocks?: number; plankton?: number; fry?: number } = {},
): UnderwaterBiome {
  const { reeds = 210, rocks = 16, plankton = 340, fry = 42 } = opts;
  const group = new THREE.Group();
  const ceil = createSurfaceCeiling(bounds);
  const reedUTime = { value: 0 };
  const reedMesh = createSwayingReeds(bounds, reeds, reedUTime);
  const rockMesh = createMossyRocks(bounds, rocks);
  const pk = createPlankton(bounds, plankton);
  const school = createFrySchool(bounds, fry);
  group.add(ceil.mesh, reedMesh, rockMesh, pk.points, school.mesh);
  const update = (t: number) => {
    ceil.uTime.value = t;
    reedUTime.value = t;
    pk.uTime.value = t;
    school.update(t);
  };
  return { group, update };
}

/** Textured, rim-friendly underwater protagonist fish with painted iridescent scales, pectoral fins & forked tail. */
export function createDetailedAquaticFish(opts: { bodyCol?: string; accentCol?: string; finCol?: string; scale?: number } = {}) {
  const { bodyCol = "#88b86e", accentCol = "#e4dd82", finCol = "#d4d88c", scale = 0.62 } = opts;
  const group = new THREE.Group();
  const fishTex = ctex(`uw_fish_${bodyCol}`, 256, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, bodyCol);
    gr.addColorStop(0.55, accentCol);
    gr.addColorStop(1, "#ede8be");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 128);
    // Subtle iridescent scale arches & vertical bars so macro views never look like flat plastic
    g.strokeStyle = "rgba(42,68,36,0.22)";
    g.lineWidth = 2;
    for (let x = 24; x < 230; x += 22) {
      for (let y = 16; y < 112; y += 20) {
        g.beginPath();
        g.arc(x + ((y / 20) % 2) * 11, y, 11, -0.9, 0.9);
        g.stroke();
      }
    }
    for (const bx of [82, 118, 156, 190]) {
      g.fillStyle = "rgba(48,76,42,0.16)";
      g.fillRect(bx, 6, 14, 116);
    }
  });
  fishTex.colorSpace = THREE.SRGBColorSpace;
  const bodyGeo = new THREE.SphereGeometry(0.42, 24, 18);
  bodyGeo.scale(1.38, 0.84, 0.56);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: fishTex,
    roughness: 0.36,
    metalness: 0.08,
    emissive: new THREE.Color("#486936"),
    emissiveIntensity: 0.22,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  const finMat = new THREE.MeshStandardMaterial({ color: finCol, roughness: 0.45, side: THREE.DoubleSide });
  const tailGeo = new THREE.ConeGeometry(0.32, 0.54, 4);
  tailGeo.rotateZ(-Math.PI / 2);
  tailGeo.scale(1, 1.1, 0.16);
  const tail = new THREE.Mesh(tailGeo, finMat);
  tail.position.set(0.7, 0, 0);

  const dorsal = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), finMat);
  dorsal.position.set(0.08, 0.38, 0);
  dorsal.rotation.z = -0.22;

  const eyeWhite = new THREE.MeshBasicMaterial({ color: "#f6f5ed" });
  const eyePupil = new THREE.MeshBasicMaterial({ color: "#15181c" });
  for (const s of [-1, 1] as const) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), eyeWhite);
    ew.position.set(-0.35, 0.08, s * 0.18);
    ew.layers.set(NOINK);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), eyePupil);
    ep.position.set(-0.39, 0.08, s * 0.22);
    ep.layers.set(NOINK);
    const pect = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.14), finMat);
    pect.position.set(-0.08, -0.1, s * 0.25);
    pect.rotation.y = s * 0.55;
    group.add(ew, ep, pect);
  }
  group.add(body, tail, dorsal);
  group.scale.setScalar(scale);
  return {
    group,
    animate: (t: number, speed = 5.5) => {
      tail.rotation.y = Math.sin(t * speed) * 0.35;
      group.position.y += Math.sin(t * 2.1) * 0.0015;
    },
  };
}
