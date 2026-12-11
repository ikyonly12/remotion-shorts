// paperShade.ts — CPU "shade twin" of the paper-world renderer (no WebGL, no Chrome, no cloud job).
//
// Ray-casts a coarse pixel grid through the REAL world (the same Three.js objects the renderer draws) and shades every
// hit the way three r155+ does for a rough, non-metal paper card:
//   radiance = albedo/pi * (sum of key/rim/point light * NdotL * shadow ray) + albedo/pi * hemisphere + emissive
// then runs the same post chain as PaperLab: exposure -> ACES filmic (three's fit) -> PaperGradeEffect twin -> sRGB.
// Transparent sheets (haze, mist, kelir, particles) are composited front to back.
//
// What it is FOR: predicting the media gates (pale colour, milky blacks, flat tones, DOF profile) of a shot BEFORE a
// still is rendered, so an LLM can tune config/paper_moods.json and config/looks.json with numbers instead of guesses.
// What it is NOT: a renderer. It ignores textures, bloom, soft shadow penumbra and bounce light; numbers carry the
// calibration in config/paper_quality.json "shade_twin" (fitted on real renders, re-fit whenever stills exist).
import * as THREE from "three";

export type ShadeGrade = {
  lift: number; gamma: number; gain: number; sat: number;
  warmS: number[]; warmH: number[]; contrast: number; tint: number[];
  vigStrength: number; vigSoft: number; flash: number; flashColor: string;
};
export type ShadeOpts = {
  w: number; h: number;
  /** linear multiplier before tone mapping (PaperExposureEffect) */
  exposure: number;
  tone: "aces" | "neutral" | "agx" | "none";
  grade: ShadeGrade;
  /** skip objects for which this returns true (e.g. the gunungan wipe) */
  skip?: (o: THREE.Object3D) => boolean;
};
export type ShadeResult = { w: number; h: number; rgb: Uint8Array; depth: Float32Array; /** linear scene radiance before exposure (for regrade sweeps) */ lin: Float32Array };

const PI = Math.PI;
const visibleChain = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

type Entry = { m: THREE.Mesh; box: THREE.Box3; caster: boolean; transparent: boolean };

function materialOf(hit: THREE.Intersection): THREE.Material {
  const m = (hit.object as THREE.Mesh).material;
  return (Array.isArray(m) ? m[hit.face?.materialIndex ?? 0] ?? m[0] : m) as THREE.Material;
}
const isTransparent = (mat: THREE.Material) => mat.transparent && mat.opacity < 0.999 || (mat.blending === THREE.AdditiveBlending);

function collect(root: THREE.Object3D, skip?: (o: THREE.Object3D) => boolean): Entry[] {
  const out: Entry[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !visibleChain(m) || (skip && skip(m))) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const gb = m.geometry.boundingBox;
    if (!gb || gb.isEmpty()) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const transparent = mats.every((x) => isTransparent(x as THREE.Material));
    out.push({ m, box: new THREE.Box3().copy(gb).applyMatrix4(m.matrixWorld), caster: !!m.castShadow && !transparent, transparent });
  });
  return out;
}

function cast(ray: THREE.Raycaster, entries: Entry[], buf: THREE.Intersection[], pred?: (e: Entry) => boolean) {
  buf.length = 0;
  for (const e of entries) {
    if (pred && !pred(e)) continue;
    if (!ray.ray.intersectsBox(e.box)) continue;
    e.m.raycast(ray, buf);
  }
  buf.sort((a, b) => a.distance - b.distance);
  return buf;
}

type LightRec =
  | { kind: "dir"; color: THREE.Color; dir: THREE.Vector3; shadow: boolean }
  | { kind: "hemi"; sky: THREE.Color; ground: THREE.Color }
  | { kind: "amb"; color: THREE.Color }
  | { kind: "point"; color: THREE.Color; pos: THREE.Vector3; dist: number; decay: number; shadow: boolean; spot?: { dir: THREE.Vector3; outer: number; inner: number } };

function collectLights(root: THREE.Object3D): LightRec[] {
  const out: LightRec[] = [];
  root.traverse((o) => {
    const L = o as THREE.Light;
    if (!L.isLight || L.intensity <= 0 || !visibleChain(L)) return;
    const c = L.color.clone().multiplyScalar(L.intensity);
    const pos = new THREE.Vector3().setFromMatrixPosition(L.matrixWorld);
    if ((L as THREE.HemisphereLight).isHemisphereLight) out.push({ kind: "hemi", sky: c, ground: (L as THREE.HemisphereLight).groundColor.clone().multiplyScalar(L.intensity) });
    else if ((L as THREE.AmbientLight).isAmbientLight) out.push({ kind: "amb", color: c });
    else if ((L as THREE.DirectionalLight).isDirectionalLight) {
      const t = new THREE.Vector3().setFromMatrixPosition((L as THREE.DirectionalLight).target.matrixWorld);
      out.push({ kind: "dir", color: c, dir: pos.sub(t).normalize(), shadow: L.castShadow });
    } else if ((L as THREE.PointLight).isPointLight || (L as unknown as THREE.SpotLight).isSpotLight) {
      const P = L as THREE.PointLight;
      const rec: LightRec = { kind: "point", color: c, pos, dist: P.distance, decay: P.decay, shadow: L.castShadow };
      if ((L as unknown as THREE.SpotLight).isSpotLight) {
        const S = L as unknown as THREE.SpotLight;
        const t = new THREE.Vector3().setFromMatrixPosition(S.target.matrixWorld);
        rec.spot = { dir: t.sub(pos).normalize(), outer: Math.cos(S.angle), inner: Math.cos(S.angle * (1 - S.penumbra)) };
      }
      out.push(rec);
    }
  });
  return out;
}

// ---------------------------------------------------------------- tone + grade twins (same maths as the shaders)
const aces3 = (r: number, g: number, b: number): [number, number, number] => {
  // three.js ACESFilmicToneMapping (tonemapping_pars_fragment): color *= exposure / 0.6, then RRT+ODT fit
  r /= 0.6; g /= 0.6; b /= 0.6;
  const i0 = 0.59719 * r + 0.35458 * g + 0.04823 * b;
  const i1 = 0.07600 * r + 0.90834 * g + 0.01566 * b;
  const i2 = 0.02840 * r + 0.13383 * g + 0.83777 * b;
  const fit = (v: number) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  const a = fit(i0), bb = fit(i1), c = fit(i2);
  const sat = (v: number) => Math.min(1, Math.max(0, v));
  return [sat(1.60475 * a - 0.53108 * bb - 0.07367 * c), sat(-0.10208 * a + 1.10813 * bb - 0.00605 * c), sat(-0.00327 * a - 0.07276 * bb + 1.07602 * c)];
};
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hexRgb = (hex: string) => { const n = parseInt(hex.replace("#", ""), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const srgb = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

/** linear scene radiance -> display byte, through exposure, tone map and PaperGradeEffect (uv in 0..1). */
export function postTwin(lin: [number, number, number], uv: [number, number], aspect: number, o: Pick<ShadeOpts, "exposure" | "tone" | "grade">): [number, number, number] {
  let r = lin[0] * o.exposure, g = lin[1] * o.exposure, b = lin[2] * o.exposure;
  if (o.tone === "aces") [r, g, b] = aces3(r, g, b);
  else { r = Math.min(1, Math.max(0, r)); g = Math.min(1, Math.max(0, g)); b = Math.min(1, Math.max(0, b)); }
  const G = o.grade;
  const step = (v: number) => {
    v = Math.pow(Math.max(v, 0), 1 / 2.2);
    v = G.lift + v * (G.gain - G.lift);
    v = Math.pow(Math.max(v, 0), 1 / G.gamma);
    return (v - 0.5) * G.contrast + 0.5;
  };
  r = step(r); g = step(g); b = step(b);
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  r = l + (r - l) * G.sat; g = l + (g - l) * G.sat; b = l + (b - l) * G.sat;
  const ws = 1 - smooth(0, 0.5, l), wh = smooth(0.5, 1, l);
  r += G.warmS[0] * ws + G.warmH[0] * wh + (G.tint[0] ?? 0);
  g += G.warmS[1] * ws + G.warmH[1] * wh + (G.tint[1] ?? 0);
  b += G.warmS[2] * ws + G.warmH[2] * wh + (G.tint[2] ?? 0);
  const qx = (uv[0] - 0.5) * aspect * 1.6, qy = (uv[1] - 0.5) * 1.6;
  const k = 1 - G.vigStrength * smooth(1 - G.vigSoft, 1 + G.vigSoft * 0.5, Math.hypot(qx, qy));
  r *= k; g *= k; b *= k;
  if (G.flash > 0) { const fc = hexRgb(G.flashColor); r += (fc[0] - r) * G.flash; g += (fc[1] - g) * G.flash; b += (fc[2] - b) * G.flash; }
  // grade writes pow(c, 2.2) (linear), the composer's output pass encodes sRGB
  const out = (v: number) => Math.round(255 * srgb(Math.pow(Math.min(1, Math.max(0, v)), 2.2)));
  return [out(r), out(g), out(b)];
}

/** Shade one frame. Camera and world must already be updated (world.update + updateMatrixWorld). */
export function shadeFrame(root: THREE.Object3D, cam: THREE.PerspectiveCamera, o: ShadeOpts): ShadeResult {
  root.updateMatrixWorld(true);
  cam.updateMatrixWorld(true);
  const entries = collect(root, o.skip);
  const casters = entries.filter((e) => e.caster);
  const lights = collectLights(root);
  const ray = new THREE.Raycaster(), sray = new THREE.Raycaster();
  const buf: THREE.Intersection[] = [], sbuf: THREE.Intersection[] = [];
  const rgb = new Uint8Array(o.w * o.h * 3);
  const depth = new Float32Array(o.w * o.h);
  const lin = new Float32Array(o.w * o.h * 3);
  const n = new THREE.Vector3(), nm = new THREE.Matrix3(), p = new THREE.Vector3(), l = new THREE.Vector3();
  const fwd = new THREE.Vector3(0, 0, -1).transformDirection(cam.matrixWorld);
  const blocked = (from: THREE.Vector3, dir: THREE.Vector3, far: number, self: THREE.Object3D) => {
    sray.set(from, dir);
    sray.far = far;
    for (const e of casters) {
      if (e.m === self || !sray.ray.intersectsBox(e.box)) continue;
      sbuf.length = 0;
      e.m.raycast(sray, sbuf);
      if (sbuf.length) return true;
    }
    return false;
  };
  const shadeHit = (hit: THREE.Intersection, rd: THREE.Vector3): [number, number, number] => {
    const mat = materialOf(hit) as THREE.MeshStandardMaterial;
    const alb = mat.color ? mat.color : new THREE.Color(1, 1, 1);
    const out: [number, number, number] = [0, 0, 0];
    if (mat.emissive && mat.emissiveIntensity > 0) {
      out[0] += mat.emissive.r * mat.emissiveIntensity; out[1] += mat.emissive.g * mat.emissiveIntensity; out[2] += mat.emissive.b * mat.emissiveIntensity;
    }
    if ((mat as unknown as THREE.MeshBasicMaterial).isMeshBasicMaterial || (!(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial && !(mat as unknown as THREE.MeshLambertMaterial).isMeshLambertMaterial && !(mat as unknown as THREE.MeshPhongMaterial).isMeshPhongMaterial)) {
      out[0] += alb.r; out[1] += alb.g; out[2] += alb.b;
      return out;
    }
    if (hit.face) {
      nm.getNormalMatrix(hit.object.matrixWorld);
      n.copy(hit.face.normal).applyMatrix3(nm).normalize();
    } else n.copy(rd).negate();
    if (n.dot(rd) > 0) n.negate();
    p.copy(hit.point).addScaledVector(n, 0.015);
    const E = [0, 0, 0];
    for (const L of lights) {
      if (L.kind === "hemi") {
        const w = 0.5 * n.y + 0.5;
        E[0] += L.ground.r + (L.sky.r - L.ground.r) * w; E[1] += L.ground.g + (L.sky.g - L.ground.g) * w; E[2] += L.ground.b + (L.sky.b - L.ground.b) * w;
      } else if (L.kind === "amb") { E[0] += L.color.r; E[1] += L.color.g; E[2] += L.color.b; }
      else if (L.kind === "dir") {
        const ndl = n.dot(L.dir);
        if (ndl <= 0) continue;
        if (L.shadow && blocked(p, L.dir, 60, hit.object)) continue;
        E[0] += L.color.r * ndl; E[1] += L.color.g * ndl; E[2] += L.color.b * ndl;
      } else {
        l.copy(L.pos).sub(p);
        const d = l.length();
        if (L.dist > 0 && d >= L.dist) continue;
        l.divideScalar(d);
        const ndl = n.dot(l);
        if (ndl <= 0) continue;
        let a = 1 / Math.max(Math.pow(d, L.decay), 0.01);
        if (L.dist > 0) a *= Math.pow(Math.max(0, 1 - Math.pow(d / L.dist, 4)), 2);
        if (L.spot) a *= smooth(L.spot.outer, L.spot.inner, L.spot.dir.dot(l.clone().negate()));
        if (a <= 1e-5) continue;
        if (L.shadow && blocked(p, l, d, hit.object)) continue;
        E[0] += L.color.r * a * ndl; E[1] += L.color.g * a * ndl; E[2] += L.color.b * a * ndl;
      }
    }
    out[0] += (alb.r / PI) * E[0]; out[1] += (alb.g / PI) * E[1]; out[2] += (alb.b / PI) * E[2];
    return out;
  };
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
    ray.setFromCamera(new THREE.Vector2(((i + 0.5) / o.w) * 2 - 1, 1 - ((j + 0.5) / o.h) * 2), cam);
    ray.far = Infinity;
    const hits = cast(ray, entries, buf);
    // front to back: transparent sheets blend over the first opaque surface
    const acc = [0, 0, 0];
    let T = 1, z = 200;
    for (const h of hits) {
      const mat = materialOf(h);
      const c = shadeHit(h, ray.ray.direction);
      if (isTransparent(mat)) {
        if (mat.blending === THREE.AdditiveBlending) { acc[0] += T * c[0] * mat.opacity; acc[1] += T * c[1] * mat.opacity; acc[2] += T * c[2] * mat.opacity; continue; }
        const a = mat.opacity;
        acc[0] += T * a * c[0]; acc[1] += T * a * c[1]; acc[2] += T * a * c[2];
        T *= 1 - a;
        if (T < 0.02) { z = h.distance; break; }
        continue;
      }
      acc[0] += T * c[0]; acc[1] += T * c[1]; acc[2] += T * c[2];
      z = h.point.clone().sub(cam.position).dot(fwd);
      T = 0;
      break;
    }
    const k = j * o.w + i;
    depth[k] = z;
    lin[k * 3] = acc[0]; lin[k * 3 + 1] = acc[1]; lin[k * 3 + 2] = acc[2];
  }
  return regrade({ w: o.w, h: o.h, rgb, depth, lin }, o);
}

/** Re-run only the post chain (exposure, tone, grade) on a shaded frame: grade sweeps cost milliseconds, not a re-shade. */
export function regrade(r: ShadeResult, o: Pick<ShadeOpts, "exposure" | "tone" | "grade">): ShadeResult {
  const rgb = new Uint8Array(r.w * r.h * 3), aspect = r.w / r.h;
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
    const k = j * r.w + i;
    const px = postTwin([r.lin[k * 3], r.lin[k * 3 + 1], r.lin[k * 3 + 2]], [(i + 0.5) / r.w, 1 - (j + 0.5) / r.h], aspect, o);
    rgb[k * 3] = px[0]; rgb[k * 3 + 1] = px[1]; rgb[k * 3 + 2] = px[2];
  }
  return { ...r, rgb };
}

// ---------------------------------------------------------------- metrics (same definitions as scripts/ref_scan.py still_stats)
const pct = (a: number[], q: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round((q / 100) * (s.length - 1))))]; };

/** sat = mean HSV S (0..255), luma percentiles with BT.601 weights, pal_L_range = p97-p3 of CIE L (0..255 scale like cv2). */
export function shadeStats(r: ShadeResult) {
  const S: number[] = [], Y: number[] = [], Lab: number[] = [];
  for (let k = 0; k < r.w * r.h; k++) {
    const R = r.rgb[k * 3], G = r.rgb[k * 3 + 1], B = r.rgb[k * 3 + 2];
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    S.push(mx === 0 ? 0 : (255 * (mx - mn)) / mx);
    Y.push(0.299 * R + 0.587 * G + 0.114 * B);
    const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const yy = 0.2126 * lin(R) + 0.7152 * lin(G) + 0.0722 * lin(B);
    const L = yy > 0.008856 ? 116 * Math.cbrt(yy) - 16 : 903.3 * yy;
    Lab.push((L * 255) / 100);
  }
  return {
    sat: S.reduce((a, b) => a + b, 0) / S.length,
    luma_p5: pct(Y, 5), luma_p50: pct(Y, 50), luma_p95: pct(Y, 95),
    pal_L_range: pct(Lab, 97) - pct(Lab, 3),
  };
}

/** Predicted DOF profile from the depth buffer and the LensBlur maths (src/core/lensblur.ts): CoC in px at 1080 wide =
 *  c_inf * |1 - focus/depth| (x near_scale in front of focus), clamped to max_coc. A 20-row band counts as sharp when
 *  its in-focus share is at least half of the best band, the media gate's dof_sharp_rows rule (Laplacian >= 0.5 x max). */
export function dofProfile(r: ShadeResult, focus: number, dof: { c_inf: number; max_coc: number; near_scale: number }, sharpPx = 1.5) {
  const bands = 20, share: number[] = [];
  for (let b = 0; b < bands; b++) {
    let s = 0, n = 0;
    for (let j = Math.floor((b * r.h) / bands); j < Math.floor(((b + 1) * r.h) / bands); j++) for (let i = 0; i < r.w; i++) {
      const z = Math.max(0.05, r.depth[j * r.w + i]);
      let coc = dof.c_inf * Math.abs(1 - focus / z);
      if (z < focus) coc *= dof.near_scale;
      coc = Math.min(coc, dof.max_coc);
      s += 1 / (1 + Math.max(0, coc - sharpPx));
      n++;
    }
    share.push(n ? s / n : 0);
  }
  const mx = Math.max(...share);
  const cocs: number[] = [];
  for (let k = 0; k < r.depth.length; k++) {
    const z = Math.max(0.05, r.depth[k]);
    let coc = dof.c_inf * Math.abs(1 - focus / z);
    if (z < focus) coc *= dof.near_scale;
    cocs.push(Math.min(coc, dof.max_coc));
  }
  return { dof_sharp_rows: share.filter((x) => x >= 0.5 * mx).length / bands, coc_p50: pct(cocs, 50), coc_p90: pct(cocs, 90) };
}

/** PPM (P6) bytes of a shade result, upscaled by nearest neighbour, so a human (or iky) can eyeball the twin. */
export function shadePpm(r: ShadeResult, scale = 4): Uint8Array {
  const W = r.w * scale, H = r.h * scale;
  const head = new TextEncoder().encode(`P6\n${W} ${H}\n255\n`);
  const out = new Uint8Array(head.length + W * H * 3);
  out.set(head, 0);
  let k = head.length;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = (Math.floor(y / scale) * r.w + Math.floor(x / scale)) * 3;
    out[k++] = r.rgb[s]; out[k++] = r.rgb[s + 1]; out[k++] = r.rgb[s + 2];
  }
  return out;
}
