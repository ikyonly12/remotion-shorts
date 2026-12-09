// Textured hero-prop builders — reference patterns for L-MUS-044.
//
// WHY: episode 4 shipped its topic props as smooth flat-coloured primitives
// (kurma = SphereGeometry(0.032,10,8) #6e3a1e with no map/bump/normal;
// rafia = three box(0.36,0.008,0.02); jejak = box(0.05,0.01,0.11)) and the
// stills grid could not save them — the macro shots ARE the defect. The
// lesson rule: a hero prop that IS an organic thing must carry visible
// texture (procedural bump/normal/roughness variation or a canvas texture)
// and an organic form must never be a plain box. These three builders are
// the reference implementation of that rule for the three ep4 forms, built
// ONLY from texture helpers that already exist in the repo (paint.ts `ctex`,
// pbr.ts `canvasToPBRMaps` / `makePBRMat`) — no new texture system.
//
// GATE: scripts/qa_prop_readability.mjs [PROP_HERO_UNTEXTURED] /
// [PROP_ORGANIC_BOX] checks these builders in its --self-test (b2): a
// textured ellipsoid date, a twisted-cylinder raffia strand and a
// heel+toes footprint all PASS. If you change a builder, keep it passing.
//
// USAGE (Fase 2, per episode — NEVER wire into an old episode folder):
//   import { createTexturedDate, createRaffiaStrand, createFootprint } from "../../core/texturedProps";
//   const bungkus = new THREE.Group();
//   bungkus.name = "bungkus_kurma";
//   bungkus.add(createTexturedDate({ key: "<slug>_date" }));          // one per date, vary position
//   bungkus.add(createRaffiaStrand({ key: "<slug>_rafia", length: 0.36 })); // lay across the bundle
//   const tepung = new THREE.Group();
//   tepung.name = "tepung_jejak";
//   tepung.add(createFootprint({ key: "<slug>_print_child" }));       // toes point -Z; rotate group.rotation.y to aim
//   tepung.add(createFootprint({ key: "<slug>_print_adult", length: 0.22 }));
//   defineHeroProp("bungkus_kurma", { kind: "wrapped bundle", shape: "kraft paper bundle, 3 dates + 'BUAT PAK RT' paper + colourful raffia string", ... });
//   // ALWAYS vary the knobs (key / skinCol / colors / length) per episode —
//   // CATALOG.md anti-repetition rule: never reuse a prop identically.
//   // The builders return an UNNAMED group positioned at the origin; the
//   // episode names the parent group and places it (like every other
//   // src/core builder). Do NOT call resetHeroProps / defineHeroProp here.
import * as THREE from "three";
import { ctex } from "./paint";
import { canvasToPBRMaps, makePBRMat } from "./pbr";

/** Wrinkled date skin: dark creases + speckles over the base skin colour. */
function dateSkinTex(key: string, skinCol: string, wrinkleCol: string): THREE.Texture {
  return ctex(`dateSkin_${key}_${skinCol}_${wrinkleCol}`, 256, 256, (g, r) => {
    g.fillStyle = skinCol;
    g.fillRect(0, 0, 256, 256);
    // Long longitudinal creases (the dried-date wrinkle): darker, wavy.
    g.lineCap = "round";
    for (let i = 0; i < 26; i++) {
      const x = r() * 256;
      g.strokeStyle = wrinkleCol;
      g.globalAlpha = 0.35 + r() * 0.35;
      g.lineWidth = 1.5 + r() * 2.5;
      g.beginPath();
      g.moveTo(x, -10);
      g.quadraticCurveTo(x + (r() - 0.5) * 36, 128, x + (r() - 0.5) * 24, 266);
      g.stroke();
    }
    // Short cross-wrinkles + speckles so the skin reads at macro distance.
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.25 + r() * 0.4;
      g.strokeStyle = r() < 0.7 ? wrinkleCol : "#a06844";
      g.lineWidth = 1 + r() * 1.5;
      const x = r() * 256, y = r() * 256, a = r() * Math.PI;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * (4 + r() * 10), y + Math.sin(a) * (4 + r() * 10));
      g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.1 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#e8b98a" : wrinkleCol;
      g.beginPath();
      g.arc(r() * 256, r() * 256, 1 + r() * 2.5, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

export interface TexturedDateOpts {
  /** Unique per use (episode slug + purpose) — texture cache key. */
  key: string;
  /** Radius in metres (ep4 kurma: 0.032). */
  radius?: number;
  /** Skin base colour (ep4 kurma: "#6e3a1e"). */
  skinCol?: string;
  /** Wrinkle/crease colour. */
  wrinkleCol?: string;
  /** Ellipsoid squash [x, y, z] (ep4 kurma: [1, 0.75, 1.5]). */
  squash?: [number, number, number];
  roughness?: number;
}

/**
 * A date (kurma): ellipsoid + wrinkled skin as map AND normal/roughness
 * maps (canvasToPBRMaps derives them from the same canvas). The bump is
 * visible at macro distance — the ep4 failure was a smooth sphere.
 */
export function createTexturedDate(opts: TexturedDateOpts): THREE.Group {
  const { key, radius = 0.032, skinCol = "#6e3a1e", wrinkleCol = "#3d1f0e", squash = [1, 0.75, 1.5], roughness = 0.55 } = opts;
  const g = new THREE.Group();
  const albedo = dateSkinTex(key, skinCol, wrinkleCol);
  const triplet = canvasToPBRMaps(`date_${key}`, albedo);
  const mat = makePBRMat({ key: `date_${key}`, color: skinCol, triplet, roughness, normalScale: 0.9 });
  const date = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), mat);
  date.scale.set(squash[0], squash[1], squash[2]);
  date.castShadow = true;
  g.add(date);
  return g;
}

/** Pale diagonal fiber bands on white: multiplies with the strand colour. */
function raffiaFiberTex(key: string): THREE.Texture {
  return ctex(`raffiaFiber_${key}`, 64, 256, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 64, 256);
    g.strokeStyle = "rgba(120,120,120,0.55)";
    g.lineWidth = 5;
    for (let y = -64; y < 320; y += 22) {
      g.beginPath();
      g.moveTo(-10, y);
      g.lineTo(74, y + 42);
      g.stroke();
    }
  });
}

export interface RaffiaStrandOpts {
  /** Unique per use (episode slug + purpose) — texture cache key. */
  key: string;
  /** Strand length in metres (ep4 band across the bundle: 0.36). */
  length?: number;
  /** One colour per twisted strand (ep4: red/yellow/green). */
  colors?: string[];
  /** Twisted strands in the bundle (default 3). */
  strands?: number;
  /** Tube radius of one strand in metres. */
  radius?: number;
  /** Full twists over the length. */
  twists?: number;
}

/**
 * A raffia strand: `strands` thin tubes twisted helically around each
 * other, laid along +X — a real fiber bundle, never a flat box. The ep4
 * failure was three box(0.36,0.008,0.02) ribbons. Lay the strand across
 * the bundle / around the packet and rotate it into place.
 */
export function createRaffiaStrand(opts: RaffiaStrandOpts): THREE.Group {
  const { key, length = 0.36, colors = ["#c63d28", "#f0b429", "#3a7a4a"], strands = 3, radius = 0.0028, twists = 3 } = opts;
  const g = new THREE.Group();
  const fiberTex = raffiaFiberTex(key);
  const helixR = 0.004;
  const segs = 48;
  for (let s = 0; s < strands; s++) {
    const phase = (s / strands) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = t * twists * Math.PI * 2 + phase;
      pts.push(new THREE.Vector3((t - 0.5) * length, Math.cos(a) * helixR, Math.sin(a) * helixR));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const mat = makePBRMat({ key: `raffia_${key}_${s}`, color: colors[s % colors.length], map: fiberTex, roughness: 0.85 });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, radius, 6, false), mat);
    tube.castShadow = true;
    g.add(tube);
  }
  return g;
}

/** Dusty speckles for a print left in flour/dust. */
function printSpeckleTex(key: string, color: string): THREE.Texture {
  return ctex(`printSpeckle_${key}_${color}`, 128, 128, (g, r) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = 0.15 + r() * 0.45;
      g.fillStyle = r() < 0.5 ? "#5d4a33" : "#a98f68";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 0.8 + r() * 2.2, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

export interface FootprintOpts {
  /** Unique per use (episode slug + purpose) — texture cache key. */
  key: string;
  /** Print length in metres: child 0.11 (ep4), adult 0.22. */
  length?: number;
  /** Print colour (ep4, reads on white flour: "#8a7355"). */
  color?: string;
}

/**
 * A footprint: heel ellipse + ball ellipse + 5 toe discs as one flat
 * extruded shape (0.003 m proud of the ground), toes pointing -Z. The ep4
 * failure was a box(0.05,0.01,0.11) slab — a cardboard cutout, not a foot.
 * Rotate the group (rotation.y) to aim the toes along the walking direction.
 */
export function createFootprint(opts: FootprintOpts): THREE.Group {
  const { key, length = 0.11, color = "#8a7355" } = opts;
  const L = length;
  const g = new THREE.Group();
  const albedo = printSpeckleTex(key, color);
  const triplet = canvasToPBRMaps(`print_${key}`, albedo);
  const mat = makePBRMat({ key: `print_${key}`, color, triplet, roughness: 0.95, normalScale: 0.5 });
  const ellipse = (cx: number, cy: number, rx: number, ry: number) => {
    const s = new THREE.Shape();
    s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2);
    return s;
  };
  // Heel + ball (shape-space: x across, y along the foot, toes at +y).
  const parts: THREE.Shape[] = [
    ellipse(0, 0.18 * L, 0.19 * L, 0.22 * L),
    ellipse(0, 0.62 * L, 0.26 * L, 0.24 * L),
  ];
  // Five toes on an arc just past the ball's front edge (big toe outermost).
  const toes: Array<[number, number, number]> = [
    [-0.2, 0.9, 0.055], [-0.1, 0.92, 0.06], [0, 0.93, 0.065], [0.1, 0.92, 0.06], [0.2, 0.9, 0.05],
  ];
  for (const [tx, ty, tr] of toes) parts.push(ellipse(tx * L, ty * L, tr * L, tr * L));
  for (const shape of parts) {
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.003, bevelEnabled: false }), mat);
    mesh.rotation.x = -Math.PI / 2; // lay flat: shape +y (toes) -> world -Z, extrude -> +Y
    mesh.position.y = 0.001;
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}
