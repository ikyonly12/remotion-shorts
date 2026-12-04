// Jamu props (v3.3) — sculpted 3D hero props for the jamu-air-gula episode.
// All grounded/world props (bottles, glass, sugar pour) live here as real 3D;
// anything a character HOLDS is 2D-welded in `toon.ts` via HeldProp (L019)
// and never built here. The macro subjects (shots 5 + 14) are standalone
// 3D rigs with their own world positions (L041) — never a point on an
// actor's body.
import * as THREE from "three";
import { NOINK } from "./ink";
import { ctex } from "./paint";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";

/** Small helper: a cylinder stretched between two points. */
function tubeBetween(a: V3, b: V3, r: number, mat: THREE.Material): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  mesh.position.copy(va).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  return mesh;
}

type V3 = [number, number, number];

/** Label texture for a jamu bottle ("JAMU KUNYIT" on cream paper). */
function jamuLabelTex(key: string, line1: string, line2: string): THREE.CanvasTexture {
  return ctex(`jm_lb_${key}`, 256, 160, (g) => {
    g.fillStyle = "#f2e7c8";
    g.fillRect(0, 0, 256, 160);
    g.fillStyle = "#8a3d16";
    g.fillRect(0, 0, 256, 26);
    g.fillRect(0, 134, 256, 26);
    g.fillStyle = "#2b2118";
    g.font = "bold 44px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(line1, 128, 66);
    g.font = "bold 30px sans-serif";
    g.fillStyle = "#7a4a1e";
    g.fillText(line2, 128, 108);
  });
}

/**
 * One sculpted jamu bottle (LatheGeometry — never a raw box slab, L003):
 * amber glass + yellow jamu liquid + paper label + (optional) cap.
 * Origin at the bottle base; total height ~0.33 m.
 */
export function createJamuBottleRig(opts: {
  key: string;
  label1?: string;
  label2?: string;
  capped?: boolean;
}): { group: THREE.Group } {
  const { key, label1 = "JAMU", label2 = "KUNYIT ASLI", capped = true } = opts;
  const group = new THREE.Group();

  const glassMat = new THREE.MeshStandardMaterial({
    color: "#9a6a24",
    roughness: 0.16,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88,
  });
  const liquidMat = new THREE.MeshStandardMaterial({ color: "#e8a81c", roughness: 0.35 });
  const capMat = makePBRMat({ key: `jm_cp_${key}`, color: "#7a2e2e", roughness: 0.5 });

  const profile: Array<[number, number]> = [
    [0.001, 0], [0.05, 0], [0.058, 0.01], [0.06, 0.05], [0.06, 0.18],
    [0.05, 0.22], [0.028, 0.26], [0.022, 0.27], [0.022, 0.3], [0.026, 0.305], [0.026, 0.315],
  ];
  const pts = profile.map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), glassMat);
  body.castShadow = true;
  group.add(body);

  const liquidPts = profile
    .filter(([, y]) => y <= 0.23)
    .map(([x, y]) => new THREE.Vector2(Math.max(0.001, x - 0.006), y));
  liquidPts.push(new THREE.Vector2(0.001, 0.23));
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidPts, 16), liquidMat);
  group.add(liquid);

  if (capped) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.035, 12), capMat);
    cap.position.set(0, 0.325, 0);
    cap.castShadow = true;
    group.add(cap);
  }

  // FrontSide paper label — reads correctly from the front, never mirrored.
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.1, 0.0625),
    new THREE.MeshBasicMaterial({ map: jamuLabelTex(key, label1, label2), side: THREE.FrontSide, transparent: false }),
  );
  label.position.set(0, 0.12, 0.0615);
  label.layers.set(NOINK);
  group.add(label);

  return { group };
}

/**
 * Etalase: a wooden tray with a row of jamu bottles, labels facing +z.
 * Origin at the tray bottom centre; caller places it on a counter/shelf.
 */
export function createJamuEtalase(opts: { key: string; count?: number }): { group: THREE.Group } {
  const { key, count = 4 } = opts;
  const group = new THREE.Group();
  const woodMat = makePBRMat({ key: `jm_et_${key}`, color: "#7a5838", roughness: 0.82 });
  const tray = new THREE.Mesh(boxGeo(V(-0.31, 0, -0.08), V(0.31, 0.03, 0.08), 0, true), woodMat);
  tray.castShadow = tray.receiveShadow = true;
  group.add(tray);
  const labels: Array<[string, string]> = [
    ["JAMU", "KUNYIT ASLI"],
    ["JAMU", "BERAS KENCUR"],
    ["JAMU", "KUNYIT ASAM"],
    ["JAMU", "TEMULAWAK"],
  ];
  for (let i = 0; i < count; i++) {
    const b = createJamuBottleRig({ key: `${key}_b${i}`, label1: labels[i % labels.length][0], label2: labels[i % labels.length][1] });
    b.group.position.set(-0.21 + i * 0.14, 0.03, 0);
    group.add(b.group);
  }
  return { group };
}

/**
 * Standalone 3D glass of jamu (L041 macro subject): glass + yellow liquid +
 * turmeric sediment at the bottom + rising bubbles, on a wooden saucer.
 * Origin at the saucer bottom; glass centre ≈ y 0.08.
 */
export function createJamuGlassRig(opts: { key: string }): { group: THREE.Group } {
  const { key } = opts;
  const group = new THREE.Group();
  const woodMat = makePBRMat({ key: `jm_gs_${key}`, color: "#6b4a2f", roughness: 0.8 });
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.015, 20), woodMat);
  saucer.position.set(0, 0.0075, 0);
  saucer.castShadow = saucer.receiveShadow = true;
  group.add(saucer);

  const glassMat = new THREE.MeshStandardMaterial({
    color: "#dfeaf2",
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    // R1 FIX (D2): opacity 0.32 washed the yellow liquid to pale cream.
    // R2 FIX (D2, same round — R2 stills): the R2 pixels measured the
    // liquid body at RGB (226,194,147) — still pale peach. The wash comes
    // from the pale glass wall + sun/bloom, so the wall thins further
    // (0.16 -> 0.10) and the liquid darkens (see below).
    opacity: 0.10,
    depthWrite: false,
  });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 20, 1, true), glassMat);
  glass.position.set(0, 0.07, 0);
  glass.layers.set(NOINK);
  group.add(glass);
  const glassBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.006, 20), glassMat);
  glassBottom.position.set(0, 0.018, 0);
  group.add(glassBottom);

  // Yellow jamu liquid + darker turmeric sediment settled at the bottom.
  // R1 FIX (D2): three stacked causes made the drink read as pale cream
  // with no sediment/bubbles/steam visible —
  //   1. the liquid was a flat #e9b10f under bright morning sun + bloom;
  //      it is now deeper #d98f00 with a warm emissive lift so it stays
  //      yellow jamu under the key light;
  //   2. the sediment (0.008 tall) sat ENTIRELY inside the opaque liquid
  //      cylinder, so it was invisible by construction. The liquid is now
  //      shorter (spans 0.037..0.101) and the sediment taller (0.015..0.039),
  //      so a dark turmeric band shows BELOW the liquid line;
  //   3. the bubbles were 0.005-0.008 m — sub-pixel at macro distance.
  //      They are now 0.008-0.013 m, five of them, at varied depths.
  // R2 FIX (D2, same round — R2 stills measured the liquid body at RGB
  // (226,194,147), still pale peach, and NO bubble visible): the wash is
  // additive (glass wall + sun + bloom lift G by ~+50 and B by ~+150),
  // so the liquid darkens to #a86e00 with a dimmer emissive, the sediment
  // darkens to #6e4204 (it rendered grey-taupe at (150,132,120)), and —
  // the real bubble bug — the R1 bubbles sat FULLY INSIDE the opaque
  // liquid cylinder (radial extent <= 0.033 < liquid radius 0.038), so
  // they were invisible by construction, the same L057 class as the
  // sediment. The bubbles now CLING TO THE GLASS WALL (radial extent
  // 0.042-0.043 > liquid radius) with one resting ON the liquid surface,
  // so they must render.
  const liquidMat = new THREE.MeshStandardMaterial({
    color: "#a86e00",
    emissive: "#3a2200",
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.038, 0.064, 20), liquidMat);
  liquid.position.set(0, 0.069, 0);
  group.add(liquid);
  const sedimentMat = new THREE.MeshStandardMaterial({ color: "#6e4204", roughness: 0.6 });
  const sediment = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 20), sedimentMat);
  sediment.position.set(0, 0.027, 0);
  group.add(sediment);

  // A few tiny bubbles rising through the liquid (the "freshly poured" read).
  // Positions cling to the glass wall / rest on the surface (see R2 note).
  const bubbleMat = new THREE.MeshBasicMaterial({ color: "#fff0b0", transparent: true, opacity: 0.95 });
  for (const [bx, by, br, bz] of [
    [-0.03, 0.05, 0.011, 0.008],
    [0.028, 0.065, 0.012, -0.014],
    [0.005, 0.085, 0.01, 0.033],
    [0.032, 0.05, 0.009, 0.006],
    [0.0, 0.102, 0.012, 0.0],
  ] as Array<[number, number, number, number]>) {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(br, 8, 6), bubbleMat);
    bubble.position.set(bx, by, bz);
    group.add(bubble);
  }

  // Thin steam wisps above the rim (R1 FIX D2): the atmosphere steam is
  // culled within 1.8 m of the camera, so at the 0.43 m macro distance no
  // steam was visible at all. These rig-local wisps read as "uap" in the
  // macro and as a faint curl in wide shots.
  // R2 FIX: the R1 wisps (opacity 0.28, r <= 0.014) were sub-visible at
  // 0.5 render scale — wider (r <= 0.018) and more opaque (0.45).
  const steamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, depthWrite: false });
  for (const [sx, sy, sr, sh, tilt] of [
    [-0.012, 0.17, 0.018, 0.1, 0.12],
    [0.01, 0.19, 0.015, 0.12, -0.15],
    [0.0, 0.22, 0.012, 0.09, 0.06],
  ] as Array<[number, number, number, number, number]>) {
    const wisp = new THREE.Mesh(new THREE.ConeGeometry(sr, sh, 8), steamMat);
    wisp.position.set(sx, sy, 0);
    wisp.rotation.z = tilt;
    group.add(wisp);
  }
  return { group };
}

/**
 * Sugar-pour rig (shot 14 macro subject): an open jamu bottle, a canvas
 * sugar sack propped leaning above it with a white sugar stream pouring
 * into the mouth, spilled sugar + turmeric pieces beside it.
 * Origin at the counter surface under the bottle.
 */
export function createSugarPourRig(opts: { key: string }): { group: THREE.Group } {
  const { key } = opts;
  const group = new THREE.Group();

  const bottle = createJamuBottleRig({ key: `${key}_bt`, capped: false });
  group.add(bottle.group);

  const sackMat = makePBRMat({ key: `jm_sk_${key}`, color: "#e8ddc0", roughness: 0.95 });
  const tieMat = makePBRMat({ key: `jm_sk2_${key}`, color: "#a8875a", roughness: 0.9 });
  // Canvas sack leaning on a small wooden wedge above-left of the mouth.
  // R1 FIX (m1): the old sack (centre y 0.44, bottom 0.334) FLOATED 0.17 m
  // above the 0.16 m wedge — a featureless white blob cut at the frame top,
  // which is why it read as abstract. The wedge is now 0.30 tall and the
  // sack rests ON it (bottom 0.30), flatter (scale y 1.0) and less tilted,
  // with a "GULA" paper tag on its camera-facing (+z) side so it reads as
  // a sugar bag, not a blob.
  const wedge = new THREE.Mesh(boxGeo(V(-0.24, 0, -0.05), V(-0.1, 0.3, 0.05), 0, true), tieMat);
  wedge.castShadow = true;
  group.add(wedge);
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), sackMat);
  sack.scale.set(1.15, 1.0, 0.8);
  sack.position.set(-0.19, 0.385, -0.02);
  sack.rotation.z = 0.55;
  sack.castShadow = true;
  group.add(sack);
  const gulaTex = ctex(`jm_gl_${key}`, 128, 64, (g) => {
    g.fillStyle = "#f2e7c8";
    g.fillRect(0, 0, 128, 64);
    g.fillStyle = "#2b2118";
    g.font = "bold 34px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("GULA", 64, 34);
  });
  const gulaLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.09, 0.045),
    new THREE.MeshBasicMaterial({ map: gulaTex, side: THREE.FrontSide, transparent: false }),
  );
  gulaLabel.position.set(-0.19, 0.385, 0.052);
  gulaLabel.rotation.y = 0.15;
  gulaLabel.layers.set(NOINK);
  group.add(gulaLabel);
  const tie = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 8), tieMat);
  tie.position.set(-0.12, 0.47, -0.02);
  tie.rotation.z = -0.7;
  group.add(tie);

  // White sugar stream from the sack mouth down into the bottle mouth.
  // R1 FIX (m1): the old 0.011-radius tube read as a solid white stick, so
  // "no sugar flow was visible". The stream is now thinner (0.008) with
  // falling sugar grains (dots) along its path, so it reads as pouring.
  const sugarMat = new THREE.MeshStandardMaterial({ color: "#f6f2e8", roughness: 0.9 });
  group.add(tubeBetween([-0.1, 0.42, -0.01], [0, 0.315, 0], 0.008, sugarMat));
  for (const [gx, gy, gz, gr] of [
    [-0.075, 0.4, -0.005, 0.005],
    [-0.05, 0.375, 0.005, 0.004],
    [-0.028, 0.35, -0.008, 0.005],
    [-0.008, 0.33, 0.003, 0.004],
  ] as Array<[number, number, number, number]>) {
    const grain = new THREE.Mesh(new THREE.SphereGeometry(gr, 6, 5), sugarMat);
    grain.position.set(gx, gy, gz);
    group.add(grain);
  }
  const heap = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.02, 12), sugarMat);
  heap.position.set(0, 0.325, 0);
  group.add(heap);

  // Spilled sugar beside the bottle + turmeric root pieces ("kunyit di samping").
  const spill = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 14), sugarMat);
  spill.position.set(0.1, 0.002, 0.07);
  group.add(spill);
  const kunyitMat = makePBRMat({ key: `jm_kn_${key}`, color: "#c97a1a", roughness: 0.75 });
  for (const [kx, kz, rot] of [[0.16, -0.05, 0.4], [0.19, -0.01, 1.2]] as Array<[number, number, number]>) {
    const root = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.05, 4, 8), kunyitMat);
    root.position.set(kx, 0.018, kz);
    root.rotation.set(Math.PI / 2 - 0.15, 0, rot);
    root.castShadow = true;
    group.add(root);
  }
  return { group };
}
