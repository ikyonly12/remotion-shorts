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
//   // Sandal jepit Swallow hijau (ep6 clue prop; user rejected the Mint CC0
//   // sandals 2026-12-10 — "jelek bet, bukan sandal Indonesia" — and no
//   // Indonesian flip-flop CC0 model exists anywhere headless, so this is
//   // sculpted in-repo): one worn adult + a neat row of child sandals.
//   const dewasa = createSwallowSandal({ key: "<slug>_sandal_adult", size: "adult", wear: 0.65 });
//   const deretAnak = createSwallowSandalRow({ key: "<slug>_sandal_anak", pairs: 3, size: "child", wear: 0.1 });
//   defineHeroProp("deret_sandal_anak", { kind: "sandal", shape: "row of small green Swallow flip-flop sandals with V straps and toe post", ... });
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

// ---- Sandal jepit Swallow hijau (sculpted in-repo, 2026-12-10) ----
//
// WHY: the user rejected all three Mint CC0 sandals ("jelek bet, bukan
// sandal Indonesia") and banned the silver slide; a headless search found
// NO Indonesian flip-flop CC0 model anywhere (Mint, 3DAssets, Sketchfab).
// So the ep6 clue prop is sculpted here, following the texturedProps
// pattern (ctex canvas texture + canvasToPBRMaps normal/roughness +
// makePBRMat) — no new texture system, no flat colour anywhere.
//
// THE REAL THING: a Swallow jepit is a flat green rubber sole, a V of two
// straps meeting at a toe post between the big toe and the second toe, and
// (on the classic) dark straps. The straps are near-black brown here, NOT
// sole-green: same-colour straps are invisible against the sole and fail
// the gate's [PROP_FEATURE_LOW_CONTRAST] (L-MUS-018, a13 control) —
// black-strap-on-green-sole is a real sold Swallow variant, so this keeps
// both authenticity and readability.
//
// GATE FACTS (scripts/qa_prop_readability.mjs — verified, see the (b2)
// self-test extension + scripts/qa_swallow_sandal.mjs):
//   - ADULT (0.27 m): PASSES checkFeatures (sole BoxGeometry 0.27 m +
//     thin V-strap boxes + toe-post cylinder, strap colour RGB distance
//     ~109 from the sole, >= CONTRAST_MIN 60) and the texture tokens.
//   - CHILD (0.15 m): passes the texture tokens, but the gate's sole
//     locator demands ONE BoxGeometry with longest dim >= 0.20 m and
//     middle dim >= 0.08 m — a true-scale 0.15 m child sole cannot meet
//     it. That is a GATE gap (written for adult sandals), not a build
//     defect: do NOT inflate the child sandal to 0.20 m to satisfy it.
//     Ep6 options: register the child row as kind "sandal" after the gate
//     floor is lowered to 0.12 m, or register it as a generic prop and
//     verify it on the stills grid. The builder itself is honest either
//     way; the gap is reported, not hidden.
//   - The sole is deliberately ONE BoxGeometry (not a foot-shaped
//     extrude): the locator only recognises BoxGeometry, and a hidden
//     box inside a foot extrude would be gaming the gate. The foot read
//     comes from the tread texture, the V straps, the toe post and the
//     SWALLOW emboss — the same construction as the repo's own shipped
//     "fixed sandal" (tiba-tiba-desember S20).
//
// ORIENTATION: toes point -Z (same convention as createFootprint); the
// sole bottom sits at y = 0. Rotate group.rotation.y to aim the toes.

/** Green rubber grain + chevron tread + SWALLOW emboss + size, for the sole top. */
function swallowSoleTopTex(key: string, soleCol: string, darkCol: string, wear: number, sizeLabel: string): THREE.Texture {
  return ctex(`swallowTop_${key}_${soleCol}_${wear}`, 256, 512, (g, r) => {
    g.fillStyle = soleCol;
    g.fillRect(0, 0, 256, 512);
    // Fine rubber grain: thousands of tiny darker/lighter speckles.
    for (let i = 0; i < 2600; i++) {
      g.globalAlpha = 0.05 + r() * 0.16;
      g.fillStyle = r() < 0.5 ? darkCol : "#7fb069";
      const s = 1 + r() * 2;
      g.fillRect(r() * 256, r() * 512, s, s);
    }
    // Chevron tread: diagonal ridges, alternating direction per row.
    g.globalAlpha = 0.5;
    g.strokeStyle = darkCol;
    g.lineWidth = 5;
    for (let row = 0; row < 16; row++) {
      const y = 16 + row * 30;
      const dir = row % 2 === 0 ? 1 : -1;
      for (let x = -40; x < 300; x += 34) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 16 * dir, y + 14);
        g.stroke();
      }
    }
    // Edge band (the sole's rim, slightly darker).
    g.globalAlpha = 0.4;
    g.strokeStyle = darkCol;
    g.lineWidth = 10;
    g.strokeRect(7, 7, 242, 498);
    // Embossed brand + size near the heel end of the canvas.
    g.globalAlpha = 0.85;
    g.fillStyle = darkCol;
    g.font = "bold 30px sans-serif";
    g.textAlign = "center";
    g.fillText("S W A L L O W", 128, 448);
    g.font = "bold 20px sans-serif";
    g.fillText(sizeLabel, 128, 478);
    // Wear: faded patches at heel + ball, scuff speckles + dirt.
    if (wear > 0) {
      const patch = (cx: number, cy: number, rad: number) => {
        const grad = g.createRadialGradient(cx, cy, 4, cx, cy, rad);
        grad.addColorStop(0, `rgba(214, 228, 200, ${0.38 * wear})`);
        grad.addColorStop(1, "rgba(214, 228, 200, 0)");
        g.globalAlpha = 1;
        g.fillStyle = grad;
        g.beginPath();
        g.arc(cx, cy, rad, 0, 7);
        g.fill();
      };
      patch(128, 405, 70); // heel (kept clear of the SWALLOW emboss below it)
      patch(128, 150, 100); // ball
      for (let i = 0; i < Math.round(wear * 420); i++) {
        g.globalAlpha = 0.12 + r() * 0.3;
        g.fillStyle = r() < 0.6 ? "#d6e4c8" : "#5d4a33";
        g.beginPath();
        g.arc(r() * 256, r() * 512, 0.8 + r() * 2.4, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  });
}

/** Sole underside: same tread + grain, no brand, extra dirt (nobody polishes it). */
function swallowSoleBottomTex(key: string, soleCol: string, darkCol: string, wear: number): THREE.Texture {
  return ctex(`swallowBot_${key}_${soleCol}_${wear}`, 256, 512, (g, r) => {
    g.fillStyle = soleCol;
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 2200; i++) {
      g.globalAlpha = 0.05 + r() * 0.16;
      g.fillStyle = r() < 0.5 ? darkCol : "#7fb069";
      const s = 1 + r() * 2;
      g.fillRect(r() * 256, r() * 512, s, s);
    }
    g.globalAlpha = 0.55;
    g.strokeStyle = darkCol;
    g.lineWidth = 6;
    for (let row = 0; row < 20; row++) {
      const y = 12 + row * 25;
      const dir = row % 2 === 0 ? 1 : -1;
      for (let x = -40; x < 300; x += 30) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 14 * dir, y + 12);
        g.stroke();
      }
    }
    // Ground dirt: brown speckles, denser with wear.
    for (let i = 0; i < 120 + Math.round(wear * 380); i++) {
      g.globalAlpha = 0.15 + r() * 0.35;
      g.fillStyle = r() < 0.7 ? "#5d4a33" : "#3a2f22";
      g.beginPath();
      g.arc(r() * 256, r() * 512, 1 + r() * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

/** Sole edge: two-tone rubber like the real layered Swallow sole — green
 * top layer, darker bottom layer — with fine vertical side grain. */
function swallowEdgeTex(key: string, soleCol: string, darkCol: string): THREE.Texture {
  return ctex(`swallowEdge_${key}_${soleCol}`, 128, 128, (g, r) => {
    g.fillStyle = soleCol;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#173d1a";
    g.fillRect(0, 70, 128, 58); // darker bottom layer
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.06 + r() * 0.14;
      g.fillStyle = r() < 0.5 ? darkCol : "#7fb069";
      g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 0.35;
    g.strokeStyle = darkCol;
    g.lineWidth = 2;
    for (let x = 6; x < 128; x += 9) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (r() - 0.5) * 6, 128);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

/** Strap rubber: dark base with fine cross ribs + speckles (never flat). */
function swallowStrapTex(key: string, strapCol: string): THREE.Texture {
  return ctex(`swallowStrap_${key}_${strapCol}`, 128, 256, (g, r) => {
    g.fillStyle = strapCol;
    g.fillRect(0, 0, 128, 256);
    g.globalAlpha = 0.3;
    g.strokeStyle = "#000000";
    g.lineWidth = 3;
    for (let y = 4; y < 256; y += 8) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(128, y + 2);
      g.stroke();
    }
    g.globalAlpha = 0.4;
    g.strokeStyle = "#5a4a38";
    g.lineWidth = 1.5;
    for (let y = 8; y < 256; y += 8) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(128, y + 2);
      g.stroke();
    }
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.08 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#000000" : "#8a7355";
      g.fillRect(r() * 128, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
}

export interface SwallowSandalOpts {
  /** Unique per use (episode slug + purpose) — texture cache key. */
  key: string;
  /** "child" ~0.15 m foot, "adult" ~0.27 m foot. */
  size?: "child" | "adult";
  /** Sole length in metres (overrides size: child 0.15, adult 0.27). */
  length?: number;
  /** Sole green (classic Swallow hijau: "#2e7d32"). */
  soleCol?: string;
  /** Strap colour — keep DARK vs the sole (gate [PROP_FEATURE_LOW_CONTRAST]). */
  strapCol?: string;
  /** 0 = new, 1 = heavily worn (faded heel/ball patches + scuffs + dirt). */
  wear?: number;
}

/**
 * A Swallow jepit: textured green rubber sole (box, see the gate note
 * above) + dark V straps + toe post with plug, all canvas-textured with
 * bump/normal/roughness maps. Toes point -Z, sole bottom at y = 0.
 */
export function createSwallowSandal(opts: SwallowSandalOpts): THREE.Group {
  const { key, size = "adult", soleCol = "#2e7d32", strapCol = "#211912", wear = 0 } = opts;
  const L = opts.length ?? (size === "child" ? 0.15 : 0.27);
  const W = 0.352 * L;
  const T = Math.max(0.009, Math.min(0.014, 0.052 * L));
  const darkCol = "#1b5e20";
  const sizeLabel = size === "child" ? "15" : "27";
  const g = new THREE.Group();

  const topTriplet = canvasToPBRMaps(`swallowTop_${key}`, swallowSoleTopTex(key, soleCol, darkCol, wear, sizeLabel));
  const botTriplet = canvasToPBRMaps(`swallowBot_${key}`, swallowSoleBottomTex(key, soleCol, darkCol, wear));
  const edgeTriplet = canvasToPBRMaps(`swallowEdge_${key}`, swallowEdgeTex(key, soleCol, darkCol));
  const strapTriplet = canvasToPBRMaps(`swallowStrap_${key}`, swallowStrapTex(key, strapCol));
  const topMat = makePBRMat({ key: `swallow_top_${key}`, color: soleCol, triplet: topTriplet, roughness: 0.8, normalScale: 0.9 });
  const botMat = makePBRMat({ key: `swallow_bot_${key}`, color: soleCol, triplet: botTriplet, roughness: 0.85, normalScale: 0.9 });
  const edgeMat = makePBRMat({ key: `swallow_edge_${key}`, color: soleCol, triplet: edgeTriplet, roughness: 0.85, normalScale: 0.7 });
  const strapMat = makePBRMat({ key: `swallow_strap_${key}`, color: strapCol, triplet: strapTriplet, roughness: 0.75, normalScale: 0.7 });

  // Sole — one box: +x/-x/+y/-y/+z/-z = edge, edge, top, bottom, edge, edge.
  const sole = new THREE.Mesh(new THREE.BoxGeometry(W, T, L), [edgeMat, edgeMat, topMat, botMat, edgeMat, edgeMat]);
  sole.position.set(0, T / 2, 0);
  sole.castShadow = true;
  sole.receiveShadow = true;
  g.add(sole);

  // Toe post (between big toe and second toe): a SHORT nub — it rises
  // from the sole just to the straps' top, with the plug disc on it.
  // (First sculpt had it 0.05 m tall and it read as a chimney pole.)
  // The gate's strap locator is satisfied by the V-strap boxes, so the
  // post does not need the locator's 0.04 m cylinder height.
  const postR = 0.063 * W;
  const postH = 0.04 * L;
  const postZ = -0.315 * L;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(postR, postR * 1.15, postH, 10), strapMat);
  post.position.set(0, T + postH / 2 - 0.004, postZ);
  post.castShadow = true;
  g.add(post);
  const plug = new THREE.Mesh(new THREE.CylinderGeometry(postR * 1.7, postR * 1.7, 0.004, 10), strapMat);
  plug.position.set(0, T + postH - 0.002, postZ);
  plug.castShadow = true;
  g.add(plug);

  // V straps: toe post -> both sides of the ball. Thin boxes, angled in plan.
  const endX = 0.44 * W;
  const endZ = -0.02 * L;
  const dx = endX;
  const dz = endZ - postZ;
  const strapLen = Math.hypot(dx, dz) * 1.02;
  const strapW = 0.15 * W;
  const strapT = Math.max(0.005, 0.5 * T);
  const ang = Math.atan2(dx, dz);
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(strapW, strapT, strapLen), strapMat);
    strap.position.set((s * endX) / 2, T + strapT / 2 - 0.001, (postZ + endZ) / 2);
    strap.rotation.y = s * ang;
    strap.castShadow = true;
    g.add(strap);
  }

  g.userData.swallow = { length: L, width: W, thickness: T, size, wear };
  return g;
}

export interface SwallowSandalRowOpts {
  /** Unique per use (episode slug + purpose) — texture cache key. */
  key: string;
  /** Pairs in the row (default 3 = 6 sandals). */
  pairs?: number;
  /** Row of child sandals by default (the ep6 clue). */
  size?: "child" | "adult";
  /** Wear 0..1 (child row: 0.1, lightly used). */
  wear?: number;
  /** Gap between pairs in metres (default 0.06). */
  pairGap?: number;
}

/**
 * A neat row of Swallow pairs, toes pointing -Z, lined up along X the way
 * kids leave sandals by the door — each pair with a small deterministic
 * rotation jitter (never perfectly parallel in real life). One group; the
 * episode names it (e.g. "deret_sandal_anak") and places it.
 */
export function createSwallowSandalRow(opts: SwallowSandalRowOpts): THREE.Group {
  const { key, pairs = 3, size = "child", wear = 0.1, pairGap = 0.06 } = opts;
  const L = size === "child" ? 0.15 : 0.27;
  const W = 0.352 * L;
  const inPairGap = 0.018;
  const pairW = 2 * W + inPairGap;
  const totalW = pairs * pairW + (pairs - 1) * pairGap;
  const g = new THREE.Group();
  for (let p = 0; p < pairs; p++) {
    for (let s = 0; s < 2; s++) {
      const sandal = createSwallowSandal({ key: `${key}_p${p}s${s}`, size, wear });
      const x = -totalW / 2 + p * (pairW + pairGap) + s * (W + inPairGap) + W / 2;
      sandal.position.set(x, 0, 0);
      sandal.rotation.y = Math.sin(p * 12.9898 + s * 78.233) * 0.05;
      g.add(sandal);
    }
  }
  g.userData.swallowRow = { pairs, size, length: L };
  return g;
}
