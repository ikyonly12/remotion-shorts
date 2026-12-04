// Universal L1 Scene Dressing Engine & Structural Kits ("cinematic_pbr").
// Never hardcodes episode strings/names; consumes L3 archetype parameters (palettes, signs, props, room specs).
import * as THREE from "three";
import { LoadedAssets, MediaScreenTheme, repPBR } from "./assets";
import { createCatenaryCable } from "./atmosphere";
import { V3 } from "./camera";
import { createOrganicBushCluster, createOrganicTreeCluster } from "./foliage";
import { createHorizonEnvironment } from "./horizon";
import { NOINK } from "./ink";
import { canvasToPBRMaps, makePBRMat } from "./pbr";
import { createPBRTVSet, createPBRWallPlaque } from "./pbrProps";
import { planksHD, rep, ctex } from "./paint";
import { boxGeo, createBucket, createPottedPlant, createWarmLightPool, V } from "./props";
import { clockFaceTexAt, signBoardTex, tileWallHD, wallArtworkTex, WallArtTheme } from "./textures";
import { SurfaceRegistry } from "./surfaceRegistry";
import { createWaterFeature } from "./water";

export interface UtilityPoleOpts {
  key: string;
  assets: LoadedAssets;
  armDir?: 1 | -1;
  withLamp?: boolean;
  height?: number;
}

/** Realistic stepped concrete utility pole with crossarm, ceramic pin insulators, junction box, and optional streetlamp. */
export function createUtilityPole(opts: UtilityPoleOpts): { group: THREE.Group; lampPool?: THREE.Mesh; bulbMat?: THREE.MeshBasicMaterial } {
  const { key, assets, armDir = 1, withLamp = true, height = 5.8 } = opts;
  const g = new THREE.Group();
  const poleMat = makePBRMat({
    key: `upole_${key}`,
    color: "#98968f",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 0.6, 4) : null,
    roughness: 0.9,
    worldDirt: { bottomY: 0, topY: 1.25, color: "#3d422f", strength: 0.55 },
  });
  const metalMat = makePBRMat({ key: `upole_m_${key}`, color: "#343940", roughness: 0.55, metalness: 0.6 });
  const insulMat = makePBRMat({ key: `upole_i_${key}`, color: "#2d4a5e", roughness: 0.3, metalness: 0.1 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, height, 10), poleMat);
  pole.position.set(0, height / 2, 0);
  pole.castShadow = pole.receiveShadow = true;

  const arm = new THREE.Mesh(boxGeo(V(-0.08, 0, -0.05), V(armDir * 1.15, 0.08, 0.05), 0, true), metalMat);
  arm.position.set(0, height - 0.3, 0);
  arm.castShadow = true;
  g.add(pole, arm);

  // Diagonal brace & 3 ceramic insulators
  const brace = new THREE.Mesh(boxGeo(V(-0.02, 0, -0.02), V(0.02, 0.65, 0.02), 0, true), metalMat);
  brace.position.set(armDir * 0.25, height - 0.55, 0);
  brace.rotation.z = -armDir * 0.78;
  g.add(brace);

  for (const ix of [0.35, 0.68, 1.0]) {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.09, 8), insulMat);
    ins.position.set(armDir * ix, height - 0.18, 0);
    g.add(ins);
  }

  // Metal junction box mounted on pole side
  const jbox = new THREE.Mesh(boxGeo(V(-0.14, 2.2, 0.09), V(0.14, 2.62, 0.22), 0, true), metalMat);
  jbox.castShadow = true;
  g.add(jbox);

  let lampPool: THREE.Mesh | undefined;
  let bulbMat: THREE.MeshBasicMaterial | undefined;
  if (withLamp) {
    const neck = new THREE.Mesh(boxGeo(V(0, height - 1.15, -0.025), V(armDir * 0.88, height - 1.09, 0.025), 0, true), metalMat);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 10), metalMat);
    hood.position.set(armDir * 0.88, height - 1.14, 0);
    bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd88a").multiplyScalar(1.3) });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), bulbMat);
    bulb.position.set(armDir * 0.88, height - 1.2, 0);
    bulb.layers.set(NOINK);
    lampPool = createWarmLightPool(3.0, "#ffd48a", 0.48);
    lampPool.position.set(armDir * 0.88, 0.03, 0);
    lampPool.visible = false;
    g.add(neck, hood, bulb, lampPool);
  }

  return { group: g, lampPool, bulbMat };
}

/** Add tangled telecom slack coil ring + multiple layered utility cables between two 3D points. */
export function addUtilityCableBundle(
  root: THREE.Object3D,
  a: [number, number, number],
  b: [number, number, number],
  opts: { strands?: number; sag?: number; coiled?: boolean } = {},
): void {
  const { strands = 3, sag = 0.55, coiled = true } = opts;
  for (let i = 0; i < strands; i++) {
    const dy = -i * 0.14;
    const ds = sag + i * 0.12;
    createCatenaryCable(root, [a[0], a[1] + dy, a[2]], [b[0], b[1] + dy, b[2]], {
      sag: ds,
      radius: i === 0 ? 0.014 : 0.01,
      color: i % 2 === 0 ? "#181a1f" : "#242730",
    });
  }
  if (coiled) {
    const ringMat = makePBRMat({ key: "cable_coil", color: "#191b20", roughness: 0.75 });
    const coilR = 0.15;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(coilR, 0.015, 7, 16), ringMat);
    const t = 0.16;
    const wireY = a[1] + (b[1] - a[1]) * t - 4 * t * (1 - t) * sag;
    coil.position.set(
      a[0] + (b[0] - a[0]) * t,
      wireY - coilR,
      a[2] + (b[2] - a[2]) * t,
    );
    coil.rotation.y = Math.atan2(b[2] - a[2], b[0] - a[0]);
    root.add(coil);
  }
}

/** Foreground/midground street clutter cluster: wooden crate, burlap sacks, plastic stool & pail. */
export function createStreetClutterCluster(key: string, assets: LoadedAssets): THREE.Group {
  const g = new THREE.Group();
  const woodMat = makePBRMat({
    key: `clut_w_${key}`,
    color: "#8c6946",
    triplet: canvasToPBRMaps(`clut_wp_${key}`, rep(planksHD(), 1, 1)),
    roughness: 0.86,
  });
  const burlapMat = makePBRMat({
    key: `clut_b_${key}`,
    color: "#a88f6c",
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 1.5, 1.5) : null,
    roughness: 0.96,
  });

  // Wooden slatted crate
  const crate = new THREE.Mesh(boxGeo(V(-0.26, 0, -0.22), V(0.26, 0.36, 0.22), 0, true), woodMat);
  crate.position.set(-0.22, 0, 0);
  crate.rotation.y = 0.24;
  crate.castShadow = crate.receiveShadow = true;

  // Slumped burlap gunny sack next to crate
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), burlapMat);
  sack.scale.set(1.0, 1.35, 0.85);
  sack.position.set(0.24, 0.22, 0.08);
  sack.rotation.z = -0.18;
  sack.castShadow = sack.receiveShadow = true;
  const sackNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.1, 8), burlapMat);
  sackNeck.position.set(0.3, 0.5, 0.08);

  // Small blue plastic pail
  const pail = createBucket({ col: "#35668f", rTop: 0.14, rBot: 0.11, h: 0.2, handleLen: 0 });
  pail.position.set(0.05, 0, -0.26);

  g.add(crate, sack, sackNeck, pail);
  return g;
}

export interface PBRRoomKitOpts {
  key: string;
  assets: LoadedAssets;
  wallCol?: string;
  wainscotCol?: string;
  paintingTitle?: [string, string];
  tvHeadline?: string;
  tvTicker?: string;
  tvTheme?: MediaScreenTheme;
  zOffset?: number;
  /** Room layout mode (v3.2): `"empty_shell"` prevents CC0 double-furniture; `"bedroom"` builds a real Indonesian bed+pillow+guling! */
  roomType?: "living_room" | "bedroom" | "empty_shell";
  /** Synchronized wall clock time (`"HH:MM"`, e.g. `"05:30"`) matching any bedside alarm clock in the scene! */
  clockTime?: string;
  /** Illustrated artwork theme (replaces hardcoded street-sign plaques inside homes!). */
  artTheme?: WallArtTheme;
  bedBlanketCol?: string;
}

/**
 * Modular Indonesian Interior Room Builder (v3.2):
 * Supports `"living_room"` (legacy default), `"bedroom"` (real teak bed frame + mattress + checkered blanket + pillow + bolster + nightstand),
 * and `"empty_shell"` (bare plastered walls/floor/window/lighting/art/clock ready for 100% CC0 furniture with ZERO double-stacking!).
 */
export function createPBRRoomKit(opts: PBRRoomKitOpts): THREE.Group {
  const {
    key,
    assets,
    wallCol = "#ddd3c0",
    wainscotCol = "#4f685a",
    paintingTitle = ["PANORAMA", "NUSANTARA"],
    tvHeadline = "WARTA MALAM",
    tvTicker = "BERITA TERKINI DARI WARGA SEKITAR",
    tvTheme = "news",
    zOffset = 19,
    roomType = "living_room",
    clockTime = "05:30",
    artTheme = "mountain_dawn",
    bedBlanketCol = "#3c5f78",
  } = opts;

  const g = new THREE.Group();
  const z0 = zOffset;
  const z1 = zOffset + 8.5;

  // Glazed ceramic tile floor
  const tileAlb = rep(tileWallHD(`in_flr_${key}`, { bg: "#dcd0bc", line: "#8c7d68", cols: 4, rows: 4 }), 3, 3);
  const floorMat = makePBRMat({
    key: `in_floor_${key}`,
    color: "#d4c8b4",
    triplet: canvasToPBRMaps(`in_fm_${key}`, tileAlb, { bumpStrength: 1.8, minRough: 0.34, maxRough: 0.65 }),
    roughness: 0.48,
  });
  const wallMat = makePBRMat({
    key: `in_wall_${key}`,
    color: wallCol,
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 2.2, 1.5) : null,
    roughness: 0.9,
  });
  const wainMat = makePBRMat({
    key: `in_wain_${key}`,
    color: wainscotCol,
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 2.2, 0.7) : null,
    roughness: 0.82,
  });
  const woodMat = makePBRMat({
    key: `in_wd_${key}`,
    color: "#735136",
    triplet: canvasToPBRMaps(`in_wdm_${key}`, rep(planksHD(), 1, 1)),
    roughness: 0.68,
  });
  const baseMat = makePBRMat({ key: `in_bs_${key}`, color: "#4d3827", roughness: 0.76 });

  const floor = new THREE.Mesh(boxGeo(V(-3.4, -0.1, z0), V(3.4, 0.0, z1), 2, false), floorMat);
  const ceiling = new THREE.Mesh(boxGeo(V(-3.4, 3.7, z0), V(3.4, 3.9, z1), 0, true), wallMat);
  const backWall = new THREE.Mesh(boxGeo(V(-3.4, 0, z0), V(3.4, 3.8, z0 + 0.3), 0, true), wallMat);
  const sideR = new THREE.Mesh(boxGeo(V(2.8, 0, z0), V(3.15, 3.8, z1), 0, true), wallMat);
  const sideL = new THREE.Mesh(boxGeo(V(-3.4, 0, z0), V(-3.1, 3.8, z1), 0, true), wallMat);
  // Decorative painted wainscoting panels + wood chair-rail molding & baseboards
  const wainBk = new THREE.Mesh(boxGeo(V(-3.15, 0.12, z0 + 0.3), V(2.85, 1.05, z0 + 0.34), 0, true), wainMat);
  const wainR = new THREE.Mesh(boxGeo(V(2.76, 0.12, z0 + 0.3), V(2.8, 1.05, z1), 0, true), wainMat);
  const railBk = new THREE.Mesh(boxGeo(V(-3.15, 1.03, z0 + 0.3), V(2.85, 1.1, z0 + 0.37), 0, true), woodMat);
  const railR = new THREE.Mesh(boxGeo(V(2.73, 1.03, z0 + 0.3), V(2.8, 1.1, z1), 0, true), woodMat);
  const skirtBk = new THREE.Mesh(boxGeo(V(-3.15, 0, z0 + 0.3), V(2.85, 0.13, z0 + 0.36), 0, true), baseMat);
  const skirtR = new THREE.Mesh(boxGeo(V(2.74, 0, z0 + 0.3), V(2.8, 0.13, z1), 0, true), baseMat);

  for (const m of [floor, ceiling, backWall, sideR, sideL, wainBk, wainR, railBk, railR, skirtBk, skirtR]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  // Woven patterned floor area rug under seating zone
  const rugTex = ctex(`in_rug_${key}`, 256, 256, (c) => {
    c.fillStyle = "#8f4e3e";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#d9c29c";
    c.lineWidth = 14;
    c.strokeRect(18, 18, 220, 220);
    c.strokeStyle = "#4d6b5a";
    c.lineWidth = 6;
    c.strokeRect(34, 34, 188, 188);
    for (let y = 56; y <= 200; y += 36) {
      for (let x = 56; x <= 200; x += 36) {
        c.fillStyle = (x + y) % 72 === 0 ? "#d9c29c" : "#6b382c";
        c.beginPath();
        c.moveTo(x, y - 10);
        c.lineTo(x + 10, y);
        c.lineTo(x, y + 10);
        c.lineTo(x - 10, y);
        c.closePath();
        c.fill();
      }
    }
  });
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.018, 2.2),
    makePBRMat({ key: `in_rug_m_${key}`, color: "#ffffff", triplet: canvasToPBRMaps(`in_rug_pm_${key}`, rugTex, { bumpStrength: 1.5 }), roughness: 0.94 }),
  );
  rug.position.set(-0.2, 0.009, z0 + 3.55);
  rug.receiveShadow = true;
  g.add(rug);

  // Furnishings gated strictly by `roomType` so `"empty_shell"` & `"bedroom"` NEVER double-stack sofas/tables/TVs!
  if (roomType === "living_room") {
    const sofaCushMat = makePBRMat({ key: `in_sf_${key}`, color: "#5e7264", roughness: 0.92 });
    const pillowMat = makePBRMat({ key: `in_pw_${key}`, color: "#cf8b4e", roughness: 0.88 });
    const sofaBase = new THREE.Mesh(boxGeo(V(-2.7, 0.14, z0 + 2.4), V(-1.75, 0.36, z0 + 4.45), 0, true), woodMat);
    const sofaSeat = new THREE.Mesh(boxGeo(V(-2.62, 0.36, z0 + 2.52), V(-1.72, 0.5, z0 + 4.33), 0, true), sofaCushMat);
    const sofaBack = new THREE.Mesh(boxGeo(V(-2.72, 0.36, z0 + 2.5), V(-2.5, 0.94, z0 + 4.35), 0, true), sofaCushMat);
    for (const lz of [z0 + 2.42, z0 + 4.38]) {
      const arm = new THREE.Mesh(boxGeo(V(-2.72, 0, lz - 0.06), V(-1.72, 0.66, lz + 0.06), 0, true), woodMat);
      arm.castShadow = arm.receiveShadow = true;
      g.add(arm);
    }
    const pil1 = new THREE.Mesh(boxGeo(V(-2.48, 0.5, z0 + 2.65), V(-2.24, 0.78, z0 + 2.98), 0, true), pillowMat);
    pil1.rotation.z = -0.18;
    const pil2 = new THREE.Mesh(boxGeo(V(-2.48, 0.5, z0 + 3.92), V(-2.24, 0.78, z0 + 4.25), 0, true), pillowMat);
    pil2.rotation.z = -0.18;
    for (const m of [sofaBase, sofaSeat, sofaBack, pil1, pil2]) {
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
  } else if (roomType === "bedroom") {
    // Authentic Indonesian Teak Bed Frame + Mattress + Blanket + Pillow + Bolster (`guling`) + Bedside Nightstand!
    const bedGrp = new THREE.Group();
    bedGrp.userData.collider = { role: "furniture", kind: "bed" };
    const sheetMat = makePBRMat({ key: `in_sh_${key}`, color: "#e5decb", roughness: 0.92 });
    const blankMat = makePBRMat({ key: `in_bl_${key}`, color: bedBlanketCol, roughness: 0.9 });
    const pillowMat = makePBRMat({ key: `in_bp_${key}`, color: "#ebe4d3", roughness: 0.88 });
    const bedFrame = new THREE.Mesh(boxGeo(V(-2.1, 0.14, z0 + 0.85), V(-0.15, 0.34, z0 + 3.05), 0, true), woodMat);
    const headBoard = new THREE.Mesh(boxGeo(V(-2.14, 0.0, z0 + 0.76), V(-0.11, 1.18, z0 + 0.90), 0, true), woodMat);
    const mattress = new THREE.Mesh(boxGeo(V(-2.02, 0.34, z0 + 0.92), V(-0.23, 0.56, z0 + 2.98), 0, true), sheetMat);
    const blanket = new THREE.Mesh(boxGeo(V(-2.05, 0.55, z0 + 1.58), V(-0.2, 0.61, z0 + 3.01), 0, true), blankMat);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.38), pillowMat);
    pillow.position.set(-1.12, 0.62, z0 + 1.18);
    pillow.rotation.x = 0.08;
    const guling = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.68, 6, 12), pillowMat);
    guling.rotation.x = Math.PI / 2;
    guling.position.set(-0.62, 0.65, z0 + 1.95);
    const nightStand = new THREE.Mesh(boxGeo(V(0.18, 0.0, z0 + 0.92), V(0.76, 0.54, z0 + 1.48), 0, true), woodMat);
    for (const m of [bedFrame, headBoard, mattress, blanket, pillow, guling, nightStand]) {
      m.castShadow = m.receiveShadow = true;
      bedGrp.add(m);
    }
    for (const lx of [-2.06, -0.19]) {
      for (const lz of [z0 + 0.88, z0 + 2.98]) {
        const leg = new THREE.Mesh(boxGeo(V(lx - 0.04, 0, lz - 0.04), V(lx + 0.04, 0.16, lz + 0.04), 0, true), woodMat);
        bedGrp.add(leg);
      }
    }
    g.add(bedGrp);
  }

  // Curtained window on right wall casting a REAL Three.js SpotLight (NO rectangular fake light quads!)
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.3),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd996").multiplyScalar(1.15) }),
  );
  winGlow.rotation.y = -Math.PI / 2;
  winGlow.position.set(2.78, 1.88, z0 + 2.7);
  winGlow.layers.set(NOINK);
  const wfT = new THREE.Mesh(boxGeo(V(2.68, 2.52, z0 + 1.9), V(2.83, 2.62, z0 + 3.5), 0, true), woodMat);
  const wfB = new THREE.Mesh(boxGeo(V(2.68, 1.14, z0 + 1.9), V(2.83, 1.24, z0 + 3.5), 0, true), woodMat);
  const wfM = new THREE.Mesh(boxGeo(V(2.68, 1.24, z0 + 2.66), V(2.82, 2.52, z0 + 2.74), 0, true), woodMat);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.1, 8), baseMat);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(2.66, 2.68, z0 + 2.7);
  const curtMat = makePBRMat({ key: `in_curt_${key}`, color: "#c29b75", roughness: 0.92, side: THREE.DoubleSide });
  for (const cz of [z0 + 1.86, z0 + 3.54]) {
    const drape = new THREE.Mesh(boxGeo(V(2.62, 0.72, cz - 0.18), V(2.74, 2.68, cz + 0.18), 0, true), curtMat);
    drape.castShadow = drape.receiveShadow = true;
    g.add(drape);
  }

  // Real warm SpotLight spilling from window + warm table/pendant PointLight pool
  const winSpot = new THREE.SpotLight("#ffcf8a", 6.5, 9.0, Math.PI / 4, 0.65, 1.4);
  winSpot.position.set(2.5, 2.05, z0 + 2.7);
  winSpot.target.position.set(-0.6, 0.0, z0 + 3.2);
  g.add(winSpot, winSpot.target);

  const lampFill = new THREE.PointLight("#ffd088", 3.2, 7.5, 1.5);
  lampFill.position.set(-0.1, 2.75, z0 + 3.6);
  g.add(lampFill);

  // Wall floating shelf w/ books & vase + analog round wall clock + flush framed wall painting
  const shelf = new THREE.Mesh(boxGeo(V(-2.45, 2.12, z0 + 0.32), V(-0.65, 2.19, z0 + 0.62), 0, true), woodMat);
  shelf.castShadow = true;
  const book1 = new THREE.Mesh(boxGeo(V(-2.25, 2.19, z0 + 0.36), V(-2.13, 2.5, z0 + 0.56), 0, true), makePBRMat({ key: `bk1_${key}`, color: "#9c4438", roughness: 0.8 }));
  const book2 = new THREE.Mesh(boxGeo(V(-2.11, 2.19, z0 + 0.36), V(-2.0, 2.46, z0 + 0.56), 0, true), makePBRMat({ key: `bk2_${key}`, color: "#3d6b58", roughness: 0.8 }));
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 10), makePBRMat({ key: `jar_${key}`, color: "#c98b59", roughness: 0.38 }));
  vase.position.set(-1.15, 2.31, z0 + 0.46);

  // Synchronized Analog Round Wall Clock (`clockFaceTexAt` matches bedroom alarm clock time!)
  const clockFaceTex = clockFaceTexAt(`in_clk_${key}`, clockTime);
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18), baseMat);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0.25, 2.32, z0 + 0.34);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.19, 18), makePBRMat({ key: `clkm_${key}`, color: "#ffffff", map: clockFaceTex, roughness: 0.6 }));
  clockDial.position.set(0.25, 2.32, z0 + 0.365);
  clockDial.layers.set(NOINK);

  // Genuine Illustrated Wall Artwork + Wall Calendar (ZERO green-white street signboard clones inside homes!)
  const artTex = wallArtworkTex(`art_${key}`, artTheme, { caption: paintingTitle.join(" • ") });
  const wallArt = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.62), new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.72 }));
  wallArt.position.set(-1.45, 1.58, z0 + 0.34);
  wallArt.layers.set(NOINK);
  for (const mx of [-2.85, -0.58, 0.55]) {
    const strip = new THREE.Mesh(boxGeo(V(mx - 0.03, 1.1, z0 + 0.3), V(mx + 0.03, 3.65, z0 + 0.34), 0, true), baseMat);
    strip.castShadow = true;
    g.add(strip);
  }
  const sideTex = wallArtworkTex(`art2_${key}`, roomType === "bedroom" ? "wall_calendar" : "abstract_batik", { caption: "DESEMBER" });
  const sideArt = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.44), new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.76 }));
  sideArt.position.set(-0.22, 1.62, z0 + 0.34);
  sideArt.layers.set(NOINK);
  g.add(sideArt);

  if (roomType === "living_room") {
    // Slender 4-legged teak coffee table + woven runner + terracotta mugs + snack jar + plate + CRT TV
    const tblTop = new THREE.Mesh(boxGeo(V(-0.68, 0.42, z0 + 3.28), V(0.68, 0.47, z0 + 3.98), 0, true), woodMat);
    tblTop.castShadow = tblTop.receiveShadow = true;
    g.add(tblTop);
    for (const lx of [-0.6, 0.6]) {
      for (const lz of [z0 + 3.35, z0 + 3.91]) {
        const leg = new THREE.Mesh(boxGeo(V(lx - 0.03, 0, lz - 0.03), V(lx + 0.03, 0.42, lz + 0.03), 0, true), woodMat);
        leg.castShadow = true;
        g.add(leg);
      }
    }
    const runner = new THREE.Mesh(boxGeo(V(-0.56, 0.47, z0 + 3.5), V(0.56, 0.482, z0 + 3.76), 0, true), makePBRMat({ key: `run_${key}`, color: "#a8523d", roughness: 0.9 }));
    const mugA = createBucket({ col: "#a85440", rTop: 0.055, rBot: 0.045, h: 0.1, handleLen: 0 });
    mugA.position.set(-0.22, 0.482, z0 + 3.63);
    const cookieJar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.16, 12),
      makePBRMat({ key: `ckj_${key}`, color: "#d49b4a", roughness: 0.25, transparent: true, opacity: 0.72 }),
    );
    cookieJar.position.set(0.06, 0.56, z0 + 3.65);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.025, 12), makePBRMat({ key: `plt_${key}`, color: "#cfc6b4", roughness: 0.35 }));
    plate.position.set(0.32, 0.495, z0 + 3.62);
    const inTV = createPBRTVSet({ key: `in_tv_${key}`, theme: tvTheme, headline: tvHeadline, ticker: tvTicker });
    inTV.position.set(1.35, 0.0, z0 + 1.4);
    inTV.rotation.y = -0.35;
    g.add(runner, mugA, cookieJar, plate, inTV);
  }

  // Corner pot plant + woven hanging rattan pendant lamp (cord anchored solidly into ceiling!)
  const inPot = createPottedPlant({ potCol: "#96543a", leafCol: "#4f753e", scale: 0.92 });
  inPot.position.set(-2.55, 0.0, z0 + 1.05);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), baseMat);
  cord.position.set(-0.1, 3.3, z0 + 3.6);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 12), makePBRMat({ key: `lsh_${key}`, color: "#c99658", roughness: 0.65 }));
  lampShade.position.set(-0.1, 2.86, z0 + 3.6);
  const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffdf94").multiplyScalar(1.4) }));
  pBulb.position.set(-0.1, 2.75, z0 + 3.6);
  pBulb.layers.set(NOINK);

  g.add(winGlow, wfT, wfB, wfM, rod, shelf, book1, book2, vase, clockRim, clockDial, wallArt, inPot, cord, lampShade, pBulb);
  return g;
}

/** Convenience v3.2 empty room shell (zero built-in sofa/TV/table — 100% collision-free for CC0 furniture!). */
export function createPBRRoomShell(opts: Omit<PBRRoomKitOpts, "roomType"> & { roomType?: "empty_shell" | "bedroom" }): THREE.Group {
  return createPBRRoomKit({ ...opts, roomType: opts.roomType ?? "empty_shell" });
}

/** Wooden footbridge deck + curved timber/bamboo railings + warm hanging lantern (for highland/river worlds). */
export function createTimberBridgeDeck(opts: { key: string; assets: LoadedAssets; length?: number; width?: number }): THREE.Group {
  const { key, length = 18, width = 3.2 } = opts;
  const g = new THREE.Group();
  const woodMat = makePBRMat({
    key: `br_wd_${key}`,
    color: "#805e40",
    triplet: canvasToPBRMaps(`br_w_${key}`, rep(planksHD(), 2, Math.max(4, Math.round(length * 0.8)))),
    roughness: 0.88,
    worldDirt: { bottomY: -0.1, topY: 0.35, color: "#343b24", strength: 0.45 },
  });
  const bambooMat = makePBRMat({ key: `br_bm_${key}`, color: "#8c824e", roughness: 0.72 });

  const deck = new THREE.Mesh(boxGeo(V(-width / 2, -0.12, -length / 2), V(width / 2, 0.04, length / 2), 1, false), woodMat);
  deck.receiveShadow = true;
  g.add(deck);

  // Transverse 3D cross-plank slats so deck shows rugged plank seams & grain up close
  const slatCount = Math.floor(length / 0.48);
  const slatGeo = boxGeo(V(-width / 2 + 0.14, 0.04, -0.19), V(width / 2 - 0.14, 0.062, 0.19), 0, true);
  const slats = new THREE.InstancedMesh(slatGeo, woodMat, slatCount);
  slats.receiveShadow = slats.castShadow = true;
  const sd = new THREE.Object3D();
  const sc = new THREE.Color();
  for (let i = 0; i < slatCount; i++) {
    sd.position.set(0, 0, -length / 2 + 0.25 + i * 0.48);
    sd.updateMatrix();
    slats.setMatrixAt(i, sd.matrix);
    sc.setHSL(0.08, 0.26, 0.45 + ((i * 7) % 5) * 0.04);
    slats.setColorAt(i, sc);
  }
  slats.instanceMatrix.needsUpdate = true;
  if (slats.instanceColor) slats.instanceColor.needsUpdate = true;
  g.add(slats);

  for (const sx of [-width / 2 + 0.1, width / 2 - 0.1]) {
    const curb = new THREE.Mesh(boxGeo(V(sx - 0.08, 0.04, -length / 2), V(sx + 0.08, 0.14, length / 2), 0, true), woodMat);
    const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, length, 8), bambooMat);
    railTop.rotation.x = Math.PI / 2;
    railTop.position.set(sx, 0.92, 0);
    const railMid = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, length, 8), bambooMat);
    railMid.rotation.x = Math.PI / 2;
    railMid.position.set(sx, 0.52, 0);
    curb.castShadow = curb.receiveShadow = railTop.castShadow = true;
    g.add(curb, railTop, railMid);

    for (let pz = -length / 2 + 0.5; pz <= length / 2 - 0.5; pz += 1.9) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.05, 8), bambooMat);
      post.position.set(sx, 0.52, pz);
      post.castShadow = true;
      g.add(post);
    }
  }
  return g;
}

/** Market stall / night-market booth with cloth tarpaulin canopy, wooden counter, hanging bulb & produce baskets. */
export function createMarketStall(opts: { key: string; assets: LoadedAssets; canopyCol?: string; title?: string }): THREE.Group {
  const { key, canopyCol = "#b84b39", title = "PASAR SEGAR" } = opts;
  const g = new THREE.Group();
  const woodMat = makePBRMat({
    key: `mst_w_${key}`,
    color: "#7c5b3e",
    triplet: canvasToPBRMaps(`mst_wp_${key}`, rep(planksHD(), 1, 1)),
    roughness: 0.86,
  });
  const tarpMat = makePBRMat({ key: `mst_t_${key}`, color: canopyCol, roughness: 0.85, side: THREE.DoubleSide });
  const clothMat = makePBRMat({ key: `mst_c_${key}`, color: "#d2c4a6", roughness: 0.9 });

  const table = new THREE.Mesh(boxGeo(V(-1.1, 0.72, -0.5), V(1.1, 0.82, 0.5), 0, true), woodMat);
  const skirt = new THREE.Mesh(boxGeo(V(-1.08, 0.08, 0.44), V(1.08, 0.72, 0.49), 0, true), clothMat);
  const canopy = new THREE.Mesh(boxGeo(V(-1.25, 2.25, -0.7), V(1.25, 2.34, 0.75), 0, true), tarpMat);
  canopy.rotation.x = 0.16;
  table.castShadow = table.receiveShadow = canopy.castShadow = skirt.receiveShadow = true;
  g.add(table, skirt, canopy);

  for (const px of [-1.08, 1.08]) {
    for (const pz of [-0.48, 0.48]) {
      const p = new THREE.Mesh(boxGeo(V(px - 0.035, 0, pz - 0.035), V(px + 0.035, 2.3, pz + 0.035), 0, true), woodMat);
      p.castShadow = true;
      g.add(p);
    }
  }
  const bskMat1 = makePBRMat({ key: `mst_b1_${key}`, color: "#9c7546", roughness: 0.88 });
  const bskMat2 = makePBRMat({ key: `mst_b2_${key}`, color: "#5e8c45", roughness: 0.85 });
  for (const [bx, colMat] of [[-0.55, bskMat2], [0.05, bskMat1], [0.62, bskMat2]] as const) {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.18, 10), colMat);
    basket.position.set(bx, 0.91, 0.05);
    basket.castShadow = true;
    g.add(basket);
  }
  const bannerTex = signBoardTex(`mst_bn_${key}`, [title], { w: 384, h: 128, accentBg: canopyCol, fontSize: 46, weathered: true, style: "spanduk_warung" });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.38),
    makePBRMat({ key: `mst_bm_${key}`, color: "#e6dfd1", map: bannerTex, roughness: 0.9, metalness: 0.0 }),
  );
  banner.position.set(0, 2.08, 0.56);
  banner.layers.set(NOINK);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd98a").multiplyScalar(1.5) }));
  bulb.position.set(0, 2.15, 0.42);
  bulb.layers.set(NOINK);
  g.add(banner, bulb);
  return g;
}

/** Commercial shopfront w/ rolling metal shutters & illuminated signboard (urban night/market streets). */
export function createShopfrontUnit(opts: { key: string; assets: LoadedAssets; wallCol?: string; shutterCol?: string; signTitle?: string }): THREE.Group {
  const { key, assets, wallCol = "#c7bfb2", shutterCol = "#5c6874", signTitle = "TOKO SERBA ADA" } = opts;
  const g = new THREE.Group();
  const wallMat = makePBRMat({
    key: `sh_w_${key}`,
    color: wallCol,
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2, 1.5) : null,
    roughness: 0.9,
    worldDirt: { bottomY: 0, topY: 1.0, color: "#333834", strength: 0.45 },
  });
  const shutterMat = makePBRMat({
    key: `sh_sh_${key}`,
    color: shutterCol,
    roughness: 0.52,
    metalness: 0.55,
  });
  const box = new THREE.Mesh(boxGeo(V(-2.4, 0, -3.5), V(2.4, 4.1, 0), 0, true), wallMat);
  const shutter = new THREE.Mesh(boxGeo(V(-2.0, 0.05, 0.01), V(2.0, 2.45, 0.08), 0, true), shutterMat);
  box.castShadow = box.receiveShadow = shutter.castShadow = shutter.receiveShadow = true;
  g.add(box, shutter);
  for (let y = 0.25; y <= 2.35; y += 0.22) {
    const slat = new THREE.Mesh(boxGeo(V(-1.98, y, 0.07), V(1.98, y + 0.04, 0.11), 0, true), shutterMat);
    g.add(slat);
  }
  const awning = new THREE.Mesh(
    boxGeo(V(-2.25, 2.52, 0), V(2.25, 2.62, 1.05), 0, true),
    makePBRMat({ key: `sh_aw_${key}`, color: "#3d5e7a", roughness: 0.78 }),
  );
  awning.rotation.x = 0.14;
  awning.castShadow = true;
  const signTex = signBoardTex(`sh_sg_${key}`, [signTitle], { w: 512, h: 128, accentBg: "#8a362a", fontSize: 48, weathered: true, style: "seng_jadul" });
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.62),
    makePBRMat({ key: `sh_sm_${key}`, color: "#e8e0cf", map: signTex, roughness: 0.88, metalness: 0.0 }),
  );
  signMesh.position.set(0, 3.15, 0.04);
  signMesh.layers.set(NOINK);
  g.add(awning, signMesh);
  return g;
}

/** Compact weathered wooden rowboat hull for harbor/pier/river biomes. */
export function createWoodenBoat(key: string, hullCol = "#486b7d"): THREE.Group {
  const g = new THREE.Group();
  const hullMat = makePBRMat({
    key: `boat_h_${key}`,
    color: hullCol,
    triplet: canvasToPBRMaps(`boat_p_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.82,
    worldDirt: { bottomY: -0.25, topY: 0.25, color: "#2d3b26", strength: 0.55 },
  });
  const trimMat = makePBRMat({ key: `boat_t_${key}`, color: "#8c613e", roughness: 0.78 });
  const body = new THREE.Mesh(boxGeo(V(-0.78, -0.15, -1.6), V(0.78, 0.42, 1.4), 0, true), hullMat);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.25, 4), hullMat);
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(0.95, 1, 0.45);
  bow.position.set(0, 0.16, 1.98);
  const bench = new THREE.Mesh(boxGeo(V(-0.72, 0.28, -0.35), V(0.72, 0.34, -0.05), 0, true), trimMat);
  body.castShadow = bow.castShadow = bench.castShadow = true;
  g.add(body, bow, bench);
  return g;
}

export interface DrainageChannelOpts {
  key: string;
  assets: LoadedAssets;
  xCenter: number;
  width?: number;
  zStart?: number;
  zEnd?: number;
  bridgeZs?: number[];
  withPipes?: boolean;
  /**
   * Surface registry to register this channel's water with (Stage 1, S2d,
   * L062). A drainage channel IS water data: its footprint (including the
   * curbs) registers as a `kind: "water"` zone so no prop can be placed
   * over it. No new water mesh is added — the bed is already wet-looking
   * concrete below curb level, so legacy callers render identically.
   * Pass the street/world registry whenever one exists.
   */
  surfaceRegistry?: SurfaceRegistry;
}

/** Realistic sloped concrete drainage channel (selokan) with cracked curbs, footbridges, and protruding drainpipes. */
export function createStreetDrainageChannel(opts: DrainageChannelOpts): THREE.Group {
  const { key, assets, xCenter, width = 0.72, zStart = -38, zEnd = 10, bridgeZs = [-21, -13, -5.2, 2.5], withPipes = true, surfaceRegistry } = opts;
  const g = new THREE.Group();
  const len = zEnd - zStart;
  const hw = width / 2;

  // S2d/S3a: the channel footprint is water, registered through the same
  // createWaterFeature every other water source uses.
  createWaterFeature(surfaceRegistry, {
    id: `drainage_${key}`,
    xMin: xCenter - hw - 0.14,
    xMax: xCenter + hw + 0.14,
    zMin: zStart,
    zMax: zEnd,
    topY: 0.14,
  });

  const curbMat = makePBRMat({
    key: `dr_curb_${key}`,
    color: "#b8b2a6",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 1.5, Math.max(4, Math.round(len / 3))) : null,
    roughness: 0.92,
    worldDirt: { bottomY: -0.2, topY: 0.14, color: "#3d4728", strength: 0.52 },
  });
  const bedMat = makePBRMat({
    key: `dr_bed_${key}`,
    color: "#69725e",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 1.2, Math.max(4, Math.round(len / 3))) : null,
    roughness: 0.95,
    worldDirt: { bottomY: -0.5, topY: 0.04, color: "#273619", strength: 0.7 },
  });

  const floor = new THREE.Mesh(boxGeo(V(xCenter - hw, -0.46, zStart), V(xCenter + hw, -0.35, zEnd), 1, false), bedMat);
  const curbL = new THREE.Mesh(boxGeo(V(xCenter - hw - 0.14, -0.36, zStart), V(xCenter - hw + 0.02, 0.08, zEnd), 1, false), curbMat);
  const curbR = new THREE.Mesh(boxGeo(V(xCenter + hw - 0.02, -0.36, zStart), V(xCenter + hw + 0.14, 0.14, zEnd), 1, false), curbMat);
  // Sloped concrete apron chamfer along road edge for semi-realistic beveled profile
  const bevel = new THREE.Mesh(boxGeo(V(xCenter - hw - 0.24, -0.08, zStart), V(xCenter - hw - 0.06, 0.06, zEnd), 1, false), curbMat);
  bevel.rotation.z = 0.28;
  for (const m of [floor, curbL, curbR, bevel]) {
    m.receiveShadow = true;
    m.castShadow = m === curbL || m === curbR;
    g.add(m);
  }

  for (const bz of bridgeZs) {
    const slab = new THREE.Mesh(boxGeo(V(xCenter - hw - 0.16, 0.03, bz - 0.78), V(xCenter + hw + 0.16, 0.12, bz + 0.78), 1, true), curbMat);
    slab.castShadow = slab.receiveShadow = true;
    g.add(slab);
  }

  if (withPipes) {
    const pipeMat = makePBRMat({ key: `dr_pvc_${key}`, color: "#8d9499", roughness: 0.48, metalness: 0.08 });
    for (let pz = zStart + 4.5; pz < zEnd - 2; pz += 6.2) {
      const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 8), pipeMat);
      stub.rotation.z = Math.PI / 2;
      stub.position.set(xCenter + hw - 0.06, -0.02, pz);
      stub.castShadow = true;
      g.add(stub);
    }
  }
  return g;
}

/** Parametric speckled gravel/earth texture helper for ballast beds, park paths, and clearings. */
function speckledGroundTex(key: string, baseHex: string, dotDark: string, dotLight: string, seed = 11): THREE.CanvasTexture {
  return ctex(`spk_${key}`, 256, 256, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 950; i++) {
      const v1 = Math.abs(Math.sin((i + seed) * 78.233) * 43758.5453) % 1;
      const v2 = Math.abs(Math.sin((i + seed) * 19.17) * 24634.6345) % 1;
      const v3 = Math.abs(Math.sin((i + seed) * 43.91) * 19283.1234) % 1;
      ctx.fillStyle = v3 > 0.55 ? dotLight : dotDark;
      ctx.globalAlpha = 0.22 + v3 * 0.32;
      ctx.fillRect(Math.floor(v1 * 252), Math.floor(v2 * 252), 2 + Math.floor(v3 * 4), 2 + Math.floor(v1 * 3));
    }
    ctx.globalAlpha = 1;
  });
}

export interface ParkTrailKitOpts {
  key: string;
  assets: LoadedAssets;
  trailHalfWidth?: number;
  zStart?: number;
  zEnd?: number;
  benchPositions?: Array<{ x: number; z: number; rotY: number }>;
  gazeboPos?: [number, number, number];
}

/** Botanical forest park trail: stone-curbed walkway, wrought-iron teak benches, vintage bollards & timber gazebo. */
export function createParkTrailKit(opts: ParkTrailKitOpts): THREE.Group {
  const {
    key,
    assets,
    trailHalfWidth = 1.45,
    zStart = -76,
    zEnd = 20,
    benchPositions = [
      { x: -1.95, z: -6.2, rotY: Math.PI / 2 },
      { x: 1.95, z: -13.5, rotY: -Math.PI / 2 },
    ],
    gazeboPos = [-2.9, 0, -18.5],
  } = opts;
  const g = new THREE.Group();
  const len = zEnd - zStart;
  const midZ = (zStart + zEnd) * 0.5;

  // Continuous 220m woodland & valley hills behind park (never cuts to floating island)
  g.add(
    createHorizonEnvironment({
      key: `hz_pk_${key}`,
      biome: "forest_valley",
      assets,
      corridorHalfW: trailHalfWidth + 1.1,
      foliageColor: "#466335",
      ridgeColor: "#394d3b",
      groundColor: "#4b6238",
    }),
  );

  const lawnMat = makePBRMat({
    key: `pk_lawn_${key}`,
    color: "#5b7444",
    triplet: canvasToPBRMaps(`pk_ltex_${key}`, rep(speckledGroundTex(`pk_${key}`, "#5b7444", "#3d522b", "#718a55", 7), 10, 26)),
    roughness: 0.96,
    worldDirt: { bottomY: -0.2, topY: 0.15, color: "#344723", strength: 0.45 },
  });
  const pathMat = makePBRMat({
    key: `pk_path_${key}`,
    color: "#8e877a",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2.2, Math.round(len / 2)) : null,
    roughness: 0.92,
    worldDirt: { bottomY: -0.1, topY: 0.08, color: "#454f34", strength: 0.48 },
  });
  const curbMat = makePBRMat({ key: `pk_curb_${key}`, color: "#9e9788", roughness: 0.9 });
  const woodMat = makePBRMat({
    key: `pk_wd_${key}`,
    color: "#7a5338",
    triplet: canvasToPBRMaps(`pk_wt_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.84,
  });
  const ironMat = makePBRMat({ key: `pk_ir_${key}`, color: "#2d3338", roughness: 0.52, metalness: 0.65 });

  const lawn = new THREE.Mesh(boxGeo(V(-24, -0.14, zStart), V(24, -0.02, zEnd), 1, false), lawnMat);
  lawn.receiveShadow = true;
  const path = new THREE.Mesh(boxGeo(V(-trailHalfWidth, -0.03, zStart), V(trailHalfWidth, 0.02, zEnd), 1, false), pathMat);
  path.receiveShadow = true;
  const curbL = new THREE.Mesh(boxGeo(V(-trailHalfWidth - 0.16, -0.04, zStart), V(-trailHalfWidth, 0.09, zEnd), 1, false), curbMat);
  const curbR = new THREE.Mesh(boxGeo(V(trailHalfWidth, -0.04, zStart), V(trailHalfWidth + 0.16, 0.09, zEnd), 1, false), curbMat);
  curbL.receiveShadow = curbR.receiveShadow = curbL.castShadow = curbR.castShadow = true;
  g.add(lawn, path, curbL, curbR);

  // Split-rail rustic timber border fence along outer lawn perimeter & trash bin beside bench
  for (const fx of [-3.65, 3.65]) {
    for (let fz = -24; fz <= 6; fz += 2.8) {
      const fPost = new THREE.Mesh(boxGeo(V(fx - 0.05, 0, fz - 0.05), V(fx + 0.05, 0.72, fz + 0.05), 0, true), woodMat);
      fPost.castShadow = true;
      g.add(fPost);
      if (fz < 4) {
        const railTop = new THREE.Mesh(boxGeo(V(fx - 0.03, 0.54, fz), V(fx + 0.03, 0.62, fz + 2.8), 0, true), woodMat);
        railTop.castShadow = true;
        g.add(railTop);
      }
    }
  }
  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.56, 10), ironMat);
  trashBin.position.set(-1.95, 0.28, -7.5);
  trashBin.castShadow = true;
  g.add(trashBin);

  // Vintage cast-iron park bollards/lantern posts flanking trail w/ warm amber ground glow
  for (let lz = -34; lz <= zEnd - 2; lz += 6.5) {
    for (const sx of [-1, 1]) {
      const bx = sx * (trailHalfWidth + 0.24);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 1.05, 8), ironMat);
      post.position.set(bx, 0.52, lz);
      post.castShadow = true;
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 6),
        new THREE.MeshStandardMaterial({ color: "#b89f6d", roughness: 0.35, emissive: "#e3a654", emissiveIntensity: 0.75 }),
      );
      cap.position.set(bx, 1.09, lz);
      const pool = createWarmLightPool(1.45, "#ffd08a", 0.22);
      pool.position.set(bx, 0.02, lz);
      g.add(post, cap, pool);
    }
  }

  // Park benches
  for (const b of benchPositions) {
    const bg = new THREE.Group();
    for (const sx of [-0.62, 0.62]) {
      const legF = new THREE.Mesh(boxGeo(V(sx - 0.04, 0, 0.16), V(sx + 0.04, 0.42, 0.24), 0, true), ironMat);
      const legB = new THREE.Mesh(boxGeo(V(sx - 0.04, 0, -0.24), V(sx + 0.04, 0.86, -0.16), 0, true), ironMat);
      legF.castShadow = legB.castShadow = true;
      bg.add(legF, legB);
    }
    const seat = new THREE.Mesh(boxGeo(V(-0.78, 0.42, -0.22), V(0.78, 0.48, 0.24), 0, true), woodMat);
    const back = new THREE.Mesh(boxGeo(V(-0.78, 0.56, -0.24), V(0.78, 0.84, -0.18), 0, true), woodMat);
    seat.castShadow = seat.receiveShadow = back.castShadow = back.receiveShadow = true;
    bg.add(seat, back);
    bg.position.set(b.x, 0, b.z);
    bg.rotation.y = b.rotY;
    g.add(bg);
  }

  // Open timber gazebo pavilion
  const gz = new THREE.Group();
  const deck = new THREE.Mesh(boxGeo(V(-1.7, 0, -1.7), V(1.7, 0.18, 1.7), 0, true), curbMat);
  deck.castShadow = deck.receiveShadow = true;
  gz.add(deck);
  for (const px of [-1.4, 1.4]) {
    for (const pz of [-1.4, 1.4]) {
      const col = new THREE.Mesh(boxGeo(V(px - 0.09, 0.18, pz - 0.09), V(px + 0.09, 2.55, pz + 0.09), 0, true), woodMat);
      col.castShadow = true;
      gz.add(col);
    }
  }
  const roofMat = makePBRMat({
    key: `pk_rf_${key}`,
    color: "#8c4e38",
    triplet: assets.pbr.clay_roof_tiles_02 ? repPBR(assets.pbr.clay_roof_tiles_02, 2, 2) : null,
    roughness: 0.78,
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.15, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 3.12, 0);
  roof.castShadow = roof.receiveShadow = true;
  gz.add(roof);
  gz.position.set(...gazeboPos);
  g.add(gz);
  // Subtle distance marker block far along midZ? No, zero text clutter. Clean!
  void midZ;
  return g;
}

export interface ClassroomKitOpts {
  key: string;
  assets: LoadedAssets;
  boardHeader?: string;
  boardLines?: string[];
  deskRows?: number;
  exteriorSkyCol?: string;
}

/** Architectural school classroom interior: two-tone wainscot walls, chalkboard, wooden desks, bookcase & tall rain window. */
export function createClassroomKit(opts: ClassroomKitOpts): { group: THREE.Group; windowLight: THREE.SpotLight } {
  const {
    key,
    assets,
    boardHeader = "ILMU PENGETAHUAN",
    boardLines = ["1. Cahaya & Pembiasan", "2. Sudut Datang", "3. Spektrum Warna"],
    deskRows = 2,
    exteriorSkyCol = "#7d9ab5",
  } = opts;
  const g = new THREE.Group();

  const floorTex = tileWallHD(`cl_ftex_${key}`, { bg: "#c7bfae", grout: "#8e887a", line: "#787266", cols: 4, rows: 4 });
  const floorMat = makePBRMat({
    key: `cl_fl_${key}`,
    color: "#c7bfae",
    triplet: canvasToPBRMaps(`cl_flm_${key}`, rep(floorTex, 5, 5)),
    roughness: 0.72,
  });
  const upperWallMat = makePBRMat({
    key: `cl_uw_${key}`,
    color: "#d4cbb8",
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 3, 1.5) : null,
    roughness: 0.9,
  });
  const dadoMat = makePBRMat({
    key: `cl_dw_${key}`,
    color: "#4d6657",
    triplet: assets.pbr.blue_plaster_weathered ? repPBR(assets.pbr.blue_plaster_weathered, 3, 1) : null,
    roughness: 0.88,
  });
  const woodMat = makePBRMat({
    key: `cl_wd_${key}`,
    color: "#7a5337",
    triplet: canvasToPBRMaps(`cl_wt_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.78,
  });
  const metalMat = makePBRMat({ key: `cl_mt_${key}`, color: "#3d4650", roughness: 0.45, metalness: 0.65 });

  // Enclosure shell (W = 6.2m x L = 7.4m x H = 3.6m, bottom=true on ceil so interior underside renders solidly)
  const floor = new THREE.Mesh(boxGeo(V(-3.1, -0.06, -3.7), V(3.1, 0, 3.7), 1, false), floorMat);
  const ceil = new THREE.Mesh(boxGeo(V(-3.1, 3.55, -3.7), V(3.1, 3.7, 3.7), 1, true), upperWallMat);
  const backWUpper = new THREE.Mesh(boxGeo(V(-3.1, 1.15, -3.72), V(3.1, 3.6, -3.55), 0, true), upperWallMat);
  const backWDado = new THREE.Mesh(boxGeo(V(-3.1, 0, -3.7), V(3.1, 1.15, -3.52), 0, true), dadoMat);
  const chairRail = new THREE.Mesh(boxGeo(V(-3.08, 1.13, -3.56), V(3.08, 1.22, -3.48), 0, true), woodMat);
  const leftUpper = new THREE.Mesh(boxGeo(V(-3.12, 1.15, -3.7), V(-2.95, 3.6, 3.7), 0, true), upperWallMat);
  const leftDado = new THREE.Mesh(boxGeo(V(-3.1, 0, -3.7), V(-2.92, 1.15, 3.7), 0, true), dadoMat);
  // Real pierced right wall around tall 6-pane window opening (z = -1.62 .. +0.92, y = 1.32 .. 2.98)
  const rightBack = new THREE.Mesh(boxGeo(V(2.95, 1.15, -3.7), V(3.12, 3.6, -1.62), 0, true), upperWallMat);
  const rightFront = new THREE.Mesh(boxGeo(V(2.95, 1.15, 0.92), V(3.12, 3.6, 3.7), 0, true), upperWallMat);
  const rightHeader = new THREE.Mesh(boxGeo(V(2.95, 2.98, -1.62), V(3.12, 3.6, 0.92), 0, true), upperWallMat);
  const rightSill = new THREE.Mesh(boxGeo(V(2.95, 1.15, -1.62), V(3.12, 1.32, 0.92), 0, true), upperWallMat);
  const rightDado = new THREE.Mesh(boxGeo(V(2.92, 0, -3.7), V(3.1, 1.15, 3.7), 0, true), dadoMat);
  for (const m of [floor, ceil, backWUpper, backWDado, chairRail, leftUpper, leftDado, rightBack, rightFront, rightHeader, rightSill, rightDado]) {
    m.receiveShadow = true;
    g.add(m);
  }

  // Timber ceiling joists for authentic architecture
  for (let z = -2.8; z <= 2.8; z += 1.4) {
    const beam = new THREE.Mesh(boxGeo(V(-3.0, 3.34, z - 0.08), V(3.0, 3.55, z + 0.08), 0, true), woodMat);
    beam.castShadow = true;
    g.add(beam);
  }

  // Carved chalkboard with wooden chalk rail & crisp chalk note canvas (matte slate, NOINK)
  const boardTex = signBoardTex(`cl_bb_${key}`, [boardHeader, ...boardLines], {
    w: 512,
    h: 256,
    bg: "#263d33",
    accentCol: "#e6c98a",
    fontSize: 30,
    weathered: true,
    style: "papan_kapur",
  });
  const boardFrame = new THREE.Mesh(boxGeo(V(-1.75, 1.28, -3.51), V(1.75, 2.78, -3.44), 0, true), woodMat);
  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.26, 1.32),
    makePBRMat({ key: `cl_bm_${key}`, color: "#ffffff", map: boardTex, roughness: 0.92, metalness: 0.0 }),
  );
  boardFace.position.set(0, 2.04, -3.43);
  boardFace.layers.set(NOINK);
  const tray = new THREE.Mesh(boxGeo(V(-1.65, 1.24, -3.44), V(1.65, 1.31, -3.32), 0, true), woodMat);
  const clockPlaque = createPBRWallPlaque(`cl_clk_${key}`, ["08:15", "KELAS 5A"], {
    w: 0.52,
    h: 0.34,
    bg: "#b8ae99",
    accentBg: "#3d5e7a",
    fontSize: 38,
  });
  clockPlaque.position.set(0, 3.06, -3.49);
  g.add(boardFrame, boardFace, tray, clockPlaque);

  // Subtle translucent glass pane inside wooden window mullions + real exterior courtyard trees/wall outside!
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.54, 1.66),
    new THREE.MeshStandardMaterial({ color: exteriorSkyCol, transparent: true, opacity: 0.16, roughness: 0.12, metalness: 0.15, depthWrite: false, side: THREE.DoubleSide }),
  );
  glassPane.rotation.y = -Math.PI / 2;
  glassPane.position.set(2.96, 2.15, -0.35);
  glassPane.layers.set(NOINK);
  g.add(glassPane);
  // Real courtyard outside classroom window (`x = +3.2 .. +14`) so camera sees trees, garden wall & rain outdoors
  const courtYard = new THREE.Mesh(
    boxGeo(V(3.15, -0.1, -6.5), V(18, 0.0, 6.5), 1, false),
    makePBRMat({ key: `cl_cy_${key}`, color: "#4e5c45", roughness: 0.94 }),
  );
  const courtWall = new THREE.Mesh(
    boxGeo(V(10.5, 0, -6.5), V(10.85, 2.6, 6.5), 0, true),
    makePBRMat({ key: `cl_cw_${key}`, color: "#8c6958", triplet: assets.pbr.brick_4 ? repPBR(assets.pbr.brick_4, 4, 1.5) : null, roughness: 0.9 }),
  );
  const courtTrees = createOrganicTreeCluster([
    { pos: [6.4, 0, -2.2], scale: 1.05, rotY: 0.6, tint: "#4f753d" },
    { pos: [6.8, 0, 0.8], scale: 1.15, rotY: 2.1, tint: "#436634" },
    { pos: [8.4, 0, -0.6], scale: 1.2, rotY: 1.4, tint: "#577d44" },
  ]);
  const courtShrubs = createOrganicBushCluster([
    { pos: [4.6, 0, -1.6], scale: 1.0, rotY: 0.3, tint: "#446936" },
    { pos: [4.8, 0, 0.4], scale: 0.95, rotY: 1.8, tint: "#3e6130" },
  ]);
  g.add(courtYard, courtWall, courtTrees, courtShrubs);
  g.add(
    createHorizonEnvironment({
      key: `hz_cl_${key}`,
      biome: "forest_valley",
      assets,
      baseY: -0.22,
      innerClearR: 12,
      foliageColor: "#3d5434",
      ridgeColor: "#314038",
      groundColor: "#424f3a",
    }),
  );
  // Window mullions framing glass panes
  for (const wz of [-1.58, -0.35, 0.88]) {
    const mullV = new THREE.Mesh(boxGeo(V(2.92, 1.32, wz - 0.04), V(3.04, 2.98, wz + 0.04), 0, true), woodMat);
    mullV.castShadow = true;
    g.add(mullV);
  }
  for (const wy of [1.32, 2.15, 2.98]) {
    const mullH = new THREE.Mesh(boxGeo(V(2.92, wy - 0.04, -1.62), V(3.04, wy + 0.04, 0.92), 0, true), woodMat);
    mullH.castShadow = true;
    g.add(mullH);
  }

  // Soft window fill SpotLight aimed gently across desks
  const windowLight = new THREE.SpotLight("#cde0f5", 9.0, 9.0, Math.PI / 3.2, 0.72, 1.4);
  windowLight.position.set(2.85, 2.35, -0.35);
  windowLight.target.position.set(-0.6, 0.65, -0.2);
  g.add(windowLight, windowLight.target);

  // Wooden bookcase along left wall w/ colored book spines
  const shelf = new THREE.Mesh(boxGeo(V(-2.9, 0, -2.6), V(-2.48, 1.95, -0.9), 0, true), woodMat);
  shelf.castShadow = shelf.receiveShadow = true;
  g.add(shelf);
  const spineCols = ["#9c4236", "#375a7d", "#b58b38", "#426e52", "#694a73"];
  for (let b = 0; b < 7; b++) {
    const book = new THREE.Mesh(
      boxGeo(V(-2.52, 1.05, -2.35 + b * 0.16), V(-2.36, 1.32, -2.23 + b * 0.16), 0, true),
      makePBRMat({ key: `cl_bk_${key}_${b}`, color: spineCols[b % spineCols.length], roughness: 0.75 }),
    );
    book.castShadow = true;
    g.add(book);
  }

  // Teacher's desk + vintage globe front-left
  const tDesk = new THREE.Mesh(boxGeo(V(-2.2, 0.72, -2.75), V(-1.05, 0.78, -2.1), 0, true), woodMat);
  const tMod = new THREE.Mesh(boxGeo(V(-2.15, 0.04, -2.7), V(-1.1, 0.72, -2.18), 0, true), woodMat);
  tDesk.castShadow = tDesk.receiveShadow = tMod.castShadow = true;
  const globeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.14, 10), metalMat);
  globeStand.position.set(-1.32, 0.85, -2.4);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 10),
    makePBRMat({ key: `cl_gl_${key}`, color: "#3d7894", roughness: 0.45, metalness: 0.05 }),
  );
  globe.position.set(-1.32, 1.06, -2.4);
  globe.castShadow = true;
  g.add(tDesk, tMod, globeStand, globe);

  // Student wooden desks + chairs + closed books
  for (let row = 0; row < deskRows; row++) {
    const dz = -0.75 + row * 1.65;
    for (const dx of [-1.15, 0.85]) {
      const top = new THREE.Mesh(boxGeo(V(dx - 0.48, 0.7, dz - 0.28), V(dx + 0.48, 0.76, dz + 0.28), 0, true), woodMat);
      top.castShadow = top.receiveShadow = true;
      g.add(top);
      for (const lx of [dx - 0.4, dx + 0.4]) {
        for (const lz of [dz - 0.22, dz + 0.22]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6), metalMat);
          leg.position.set(lx, 0.35, lz);
          leg.castShadow = true;
          g.add(leg);
        }
      }
      // Chair behind desk
      const seat = new THREE.Mesh(boxGeo(V(dx - 0.22, 0.42, dz + 0.42), V(dx + 0.22, 0.46, dz + 0.82), 0, true), woodMat);
      const back = new THREE.Mesh(boxGeo(V(dx - 0.22, 0.46, dz + 0.78), V(dx + 0.22, 0.85, dz + 0.84), 0, true), woodMat);
      seat.castShadow = back.castShadow = true;
      // Stacked textbook on desk
      const notebook = new THREE.Mesh(
        boxGeo(V(dx - 0.14, 0.76, dz - 0.1), V(dx + 0.14, 0.8, dz + 0.12), 0, true),
        makePBRMat({ key: `cl_nb_${key}`, color: "#3d5e82", roughness: 0.8 }),
      );
      notebook.castShadow = true;
      g.add(seat, back, notebook);
    }
  }

  return { group: g, windowLight };
}

export interface RailroadCrossingKitOpts {
  key: string;
  assets: LoadedAssets;
  signText?: string;
  zStart?: number;
  zEnd?: number;
  guardHouseX?: number;
}

/** Real-world level crossing: perpendicular asphalt road intersecting steel rails, STOP markings, catenary poles, barrier gates, and PJL hut w/ safe setback. */
export function createRailroadCrossingKit(opts: RailroadCrossingKitOpts): THREE.Group {
  const { key, assets, signText = "AWAS KERETA", zStart = -68, zEnd = 22, guardHouseX = 6.2 } = opts;
  const g = new THREE.Group();

  // Continuous 220m suburban terrain + far rails + distant hills/buildings so track never cuts off in sky
  g.add(
    createHorizonEnvironment({
      key: `hz_rr_${key}`,
      biome: "suburban_rail",
      assets,
      corridorHalfW: 2.6,
      extendTrackAlongZ: true,
      foliageColor: "#354534",
      ridgeColor: "#2d3540",
      groundColor: "#464d42",
      warmCityLights: true,
    }),
  );

  const roadMat = makePBRMat({
    key: `rr_rd_${key}`,
    color: "#60646b",
    triplet: assets.pbr.asphalt_02 ? repPBR(assets.pbr.asphalt_02, 4, 2) : null,
    roughness: 0.86,
    worldDirt: { bottomY: -0.1, topY: 0.14, color: "#2d332e", strength: 0.42 },
  });
  const vergeMat = makePBRMat({
    key: `rr_vg_${key}`,
    color: "#4d5940",
    triplet: canvasToPBRMaps(`rr_vgm_${key}`, rep(speckledGroundTex(`rrv_${key}`, "#4d5940", "#333b2a", "#657054", 19), 8, 16)),
    roughness: 0.95,
  });
  const ballastMat = makePBRMat({
    key: `rr_bl_${key}`,
    color: "#7a736a",
    triplet: canvasToPBRMaps(`rr_blm_${key}`, rep(speckledGroundTex(`rr_${key}`, "#7a736a", "#4f4a43", "#a39b90", 23), 4, 28)),
    roughness: 0.96,
  });
  const sleeperMat = makePBRMat({
    key: `rr_sl_${key}`,
    color: "#4a382b",
    triplet: canvasToPBRMaps(`rr_slm_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.9,
  });
  const steelMat = makePBRMat({ key: `rr_st_${key}`, color: "#8e969e", roughness: 0.3, metalness: 0.85 });
  const gateYellow = makePBRMat({ key: `rr_gy_${key}`, color: "#c9972c", roughness: 0.6 });
  const gateDark = makePBRMat({ key: `rr_gd_${key}`, color: "#23252a", roughness: 0.65 });
  const stripeMat = makePBRMat({ key: `rr_mk_${key}`, color: "#c9c3b6", roughness: 0.88 });

  // Vegetated earth verges alongside tracks + PERPENDICULAR 2-lane road crossing rails around z = 0
  const verge = new THREE.Mesh(boxGeo(V(-24, -0.12, zStart), V(24, 0, zEnd), 1, false), vergeMat);
  verge.receiveShadow = true;
  const crossRoad = new THREE.Mesh(boxGeo(V(-28, 0.0, -3.2), V(28, 0.14, 3.2), 1, false), roadMat);
  crossRoad.receiveShadow = true;
  // Level-crossing timber/rubber decking flush between rails on road crossing z = [-2.9..+2.9]
  const levelDeck = new THREE.Mesh(boxGeo(V(-1.45, 0.14, -2.95), V(1.45, 0.24, 2.95), 0, true), sleeperMat);
  levelDeck.receiveShadow = true;
  // White road stop-bars & yellow dashed center line on crossing approach
  for (const sx of [-3.6, 3.6]) {
    const stopBar = new THREE.Mesh(boxGeo(V(sx - 0.16, 0.145, -2.8), V(sx + 0.16, 0.155, 2.8), 0, true), stripeMat);
    g.add(stopBar);
  }
  for (let rx = -14; rx <= 14; rx += 2.2) {
    if (Math.abs(rx) < 3.2) continue;
    const dash = new THREE.Mesh(boxGeo(V(rx - 0.55, 0.145, -0.08), V(rx + 0.55, 0.155, 0.08), 0, true), gateYellow);
    g.add(dash);
  }
  const ballast = new THREE.Mesh(boxGeo(V(-1.35, 0, zStart), V(1.35, 0.12, zEnd), 1, false), ballastMat);
  ballast.receiveShadow = true;
  g.add(verge, crossRoad, levelDeck, ballast);

  // Wooden sleepers every 0.72m outside level-crossing slab
  for (let sz = zStart + 0.5; sz <= zEnd - 0.5; sz += 0.72) {
    const sl = new THREE.Mesh(boxGeo(V(-1.05, 0.11, sz - 0.12), V(1.05, 0.18, sz + 0.12), 0, true), sleeperMat);
    sl.castShadow = sl.receiveShadow = true;
    g.add(sl);
  }
  // Dual gleaming steel rails
  for (const rx of [-0.56, 0.56]) {
    const rail = new THREE.Mesh(boxGeo(V(rx - 0.045, 0.18, zStart), V(rx + 0.045, 0.27, zEnd), 1, false), steelMat);
    rail.castShadow = rail.receiveShadow = true;
    g.add(rail);
  }

  // Trackside safety guardrails (outside pedestrian road crossing z = [-3.6..+3.6]) & tall overhead catenary traction masts
  for (const sx of [-1.62, 1.62]) {
    for (const segZ of [[-24, -4.0], [4.0, 16]] as const) {
      const topRail = new THREE.Mesh(boxGeo(V(sx - 0.03, 0.85, segZ[0]), V(sx + 0.03, 0.91, segZ[1]), 0, true), gateYellow);
      g.add(topRail);
      for (let pz = segZ[0]; pz <= segZ[1]; pz += 3.2) {
        const gp = new THREE.Mesh(boxGeo(V(sx - 0.04, 0, pz - 0.04), V(sx + 0.04, 0.95, pz + 0.04), 0, true), gateDark);
        gp.castShadow = true;
        g.add(gp);
      }
    }
  }
  const catZ = [-8, -26, -46, -66];
  catZ.forEach((cz, idx) => {
    for (const sx of [-1.85, 1.85]) {
      const pole = new THREE.Mesh(boxGeo(V(sx - 0.08, 0, cz - 0.08), V(sx + 0.08, 4.9, cz + 0.08), 0, true), steelMat);
      pole.castShadow = true;
      g.add(pole);
    }
    const crossBeam = new THREE.Mesh(boxGeo(V(-1.95, 4.75, cz - 0.06), V(1.95, 4.88, cz + 0.06), 0, true), steelMat);
    g.add(crossBeam);
    if (idx < catZ.length - 1) {
      createCatenaryCable(g, [0, 4.68, cz], [0, 4.68, catZ[idx + 1]], { sag: 0.22, radius: 0.015, color: "#1c1f24" });
    }
  });

  // Dual crossing barrier gate pedestals & striped boom arms blocking ROAD traffic along Z (parallel to rails, never across train tracks!)
  const gateCorners = [
    { x: 2.35, z: 2.85, rotY: Math.PI / 2, lift: 0.26 },
    { x: -2.35, z: -2.85, rotY: -Math.PI / 2, lift: 0.26 },
  ];
  for (const gc of gateCorners) {
    const gateBase = new THREE.Mesh(boxGeo(V(gc.x - 0.2, 0, gc.z - 0.2), V(gc.x + 0.2, 1.08, gc.z + 0.2), 0, true), gateYellow);
    gateBase.castShadow = gateBase.receiveShadow = true;
    const armPivot = new THREE.Group();
    armPivot.position.set(gc.x, 0.96, gc.z);
    armPivot.rotation.y = gc.rotY;
    const armBeam = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(
        boxGeo(V(i * 0.44, -0.04, -0.03), V(i * 0.44 + 0.44, 0.04, 0.03), 0, true),
        i % 2 === 0 ? gateYellow : gateDark,
      );
      seg.castShadow = true;
      armBeam.add(seg);
    }
    armBeam.rotation.z = gc.lift;
    armPivot.add(armBeam);
    g.add(gateBase, armPivot);
  }

  // Red signal mast & matte weathered crossbuck plaque facing road edge cleanly at (-2.45, 0, -3.5)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 3.1, 8), gateDark);
  mast.position.set(-2.45, 1.55, -3.5);
  mast.castShadow = true;
  const beaconBox = new THREE.Mesh(boxGeo(V(-2.73, 2.45, -3.56), V(-2.17, 2.75, -3.44), 0, true), gateDark);
  const beaconL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#e83d2c").multiplyScalar(1.35) }));
  beaconL.position.set(-2.59, 2.6, -3.42);
  beaconL.layers.set(NOINK);
  const signTex = signBoardTex(`rr_sg_${key}`, [signText], { w: 400, h: 120, style: "seng_jadul", bg: "#b0a388", accentBg: "#8a3228", fontSize: 42, weathered: true });
  const crossbuck = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.34),
    makePBRMat({ key: `rr_cb_${key}`, color: "#e6dfd1", map: signTex, roughness: 0.9, metalness: 0.0 }),
  );
  crossbuck.position.set(-2.45, 2.15, -3.42);
  crossbuck.layers.set(NOINK);
  g.add(mast, beaconBox, beaconL, crossbuck);

  // Railway PJL guard booth strictly respecting >= 5.2m track setback (guardHouseX >= 5.8m, never hugging steel rails)
  const safeHutX = Math.max(5.8, guardHouseX);
  const hutWall = makePBRMat({
    key: `rr_hw_${key}`,
    color: "#c2ab7e",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 1.5, 1.5) : null,
    roughness: 0.9,
  });
  const hutRoof = makePBRMat({
    key: `rr_hr_${key}`,
    color: "#7d4536",
    triplet: assets.pbr.clay_roof_tiles_02 ? repPBR(assets.pbr.clay_roof_tiles_02, 1.5, 1.5) : null,
    roughness: 0.8,
  });
  const hut = new THREE.Mesh(boxGeo(V(safeHutX, 0, -6.2), V(safeHutX + 2.2, 2.45, -3.9), 0, true), hutWall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.95, 4), hutRoof);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(safeHutX + 1.1, 2.92, -5.05);
  hut.castShadow = hut.receiveShadow = roof.castShadow = true;
  g.add(hut, roof);
  return g;
}

export interface CampClearingKitOpts {
  key: string;
  assets: LoadedAssets;
  tentPos?: V3;
  tentRotY?: number;
  tentColor?: string;
  firePos?: V3;
}

/** Hilltop camp clearing: pebble stone campfire ring, glowing embers & warm PointLight, canvas A-frame tent & log benches. */
export function createCampClearingKit(opts: CampClearingKitOpts): { group: THREE.Group; fireLight: THREE.PointLight } {
  const {
    key,
    assets,
    tentPos = [-1.55, 0, -5.4],
    tentRotY = 0.42,
    tentColor = "#5a6e4c",
    firePos = [0.45, 0, -3.5],
  } = opts;
  const g = new THREE.Group();

  const earthMat = makePBRMat({
    key: `cmp_ea_${key}`,
    color: "#525e3c",
    triplet: canvasToPBRMaps(`cmp_em_${key}`, rep(speckledGroundTex(`cmp_${key}`, "#525e3c", "#333a25", "#6e734e", 37), 8, 10)),
    roughness: 0.96,
  });
  const stoneMat = makePBRMat({
    key: `cmp_st_${key}`,
    color: "#7a7772",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 1, 1) : null,
    roughness: 0.92,
  });
  const woodMat = makePBRMat({
    key: `cmp_wd_${key}`,
    color: "#6b472f",
    triplet: canvasToPBRMaps(`cmp_wm_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.88,
  });

  const ground = new THREE.Mesh(boxGeo(V(-14, -0.12, -20), V(14, 0, 8), 1, false), earthMat);
  ground.receiveShadow = true;
  g.add(ground);

  // Campfire stone ring + crossed logs + warm glowing coals + warm radial PointLight
  const [fx, fy, fz] = firePos;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 2) * 0.03, 0), stoneMat);
    stone.position.set(fx + Math.cos(a) * 0.46, fy + 0.08, fz + Math.sin(a) * 0.46);
    stone.scale.set(1.2, 0.72, 1.0);
    stone.castShadow = stone.receiveShadow = true;
    g.add(stone);
  }
  for (const ang of [0.4, -0.5, 1.35]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.72, 7), woodMat);
    log.rotation.z = Math.PI / 2 - 0.35;
    log.rotation.y = ang;
    log.position.set(fx, fy + 0.14, fz);
    log.castShadow = true;
    g.add(log);
  }
  const coal = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshStandardMaterial({ color: "#b84414", emissive: "#ff6e24", emissiveIntensity: 1.6, roughness: 0.7 }),
  );
  coal.scale.set(1.2, 0.5, 1.2);
  coal.position.set(fx, fy + 0.08, fz);
  coal.layers.set(NOINK);
  g.add(coal);

  const fireLight = new THREE.PointLight("#ff9642", 8.5, 11.0, 1.45);
  fireLight.position.set(fx, fy + 0.62, fz);
  fireLight.castShadow = true;
  fireLight.shadow.mapSize.set(1024, 1024);
  g.add(fireLight);

  // Log benches flanking fire comfortably
  for (const lb of [
    { x: fx - 0.95, z: fz + 0.95, ry: 0.65 },
    { x: fx + 1.15, z: fz - 0.3, ry: 1.4 },
  ]) {
    const logSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.25, 9), woodMat);
    logSeat.rotation.z = Math.PI / 2;
    logSeat.rotation.y = lb.ry;
    logSeat.position.set(lb.x, 0.16, lb.z);
    logSeat.castShadow = logSeat.receiveShadow = true;
    g.add(logSeat);
  }

  // A-frame canvas tent extruded cleanly with flat base on y=0 + open doorway + ridge & upright poles
  const tentG = new THREE.Group();
  const tentMat = makePBRMat({ key: `cmp_tn_${key}`, color: tentColor, roughness: 0.9 });
  const tentInnerMat = makePBRMat({ key: `cmp_ti_${key}`, color: "#212621", roughness: 0.95 });
  const tShape = new THREE.Shape();
  tShape.moveTo(-1.05, 0);
  tShape.lineTo(1.05, 0);
  tShape.lineTo(0, 1.42);
  tShape.closePath();
  const tentGeo = new THREE.ExtrudeGeometry(tShape, { depth: 2.35, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  tentGeo.translate(0, 0, -1.175);
  const roofShell = new THREE.Mesh(tentGeo, tentMat);
  roofShell.castShadow = roofShell.receiveShadow = true;
  const dShape = new THREE.Shape();
  dShape.moveTo(-0.46, 0.01);
  dShape.lineTo(0.46, 0.01);
  dShape.lineTo(0, 0.96);
  dShape.closePath();
  const doorGeo = new THREE.ExtrudeGeometry(dShape, { depth: 0.05, bevelEnabled: false });
  const doorway = new THREE.Mesh(doorGeo, tentInnerMat);
  doorway.position.set(0, 0, 1.18);
  const ridgePole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.55, 7), woodMat);
  ridgePole.rotation.x = Math.PI / 2;
  ridgePole.position.set(0, 1.42, 0);
  for (const pz of [-1.2, 1.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.46, 6), woodMat);
    post.position.set(0, 0.73, pz);
    post.castShadow = true;
    tentG.add(post);
  }
  tentG.add(roofShell, doorway, ridgePole);
  tentG.position.set(...tentPos);
  tentG.rotation.y = tentRotY;
  g.add(tentG);

  // Ground + 220m deep forest valley horizon enclosure so starry sky never meets empty ground edge
  g.add(
    createHorizonEnvironment({
      key: `hz_cmp_${key}`,
      biome: "forest_valley",
      assets,
      innerClearR: 9.5,
      corridorHalfW: 2.2,
      foliageColor: "#263a29",
      ridgeColor: "#1b2720",
      groundColor: "#313b27",
    }),
  );

  // Lived-in camp props: firewood stack, stainless camp kettle by embers, hiking pack by tent
  const packMat = makePBRMat({ key: `cmp_pk_${key}`, color: "#3d5e7a", roughness: 0.84 });
  const steelKettleMat = makePBRMat({ key: `cmp_kt_${key}`, color: "#b8c0c8", roughness: 0.35, metalness: 0.78 });
  const pack = new THREE.Mesh(boxGeo(V(-0.3, 0, 1.45), V(0.18, 0.56, 1.78), 0, true), packMat);
  pack.position.set(...tentPos);
  pack.rotation.y = tentRotY;
  pack.castShadow = true;
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 10), steelKettleMat);
  kettle.position.set(fx - 0.16, 0.24, fz + 0.12);
  kettle.castShadow = true;
  for (let i = 0; i < 4; i++) {
    const fw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.58, 7), woodMat);
    fw.rotation.z = Math.PI / 2;
    fw.rotation.y = 0.25;
    fw.position.set(fx - 1.45, 0.06 + (i >= 2 ? 0.1 : 0), fz + 1.45 + (i % 2) * 0.13);
    fw.castShadow = true;
    g.add(fw);
  }
  g.add(pack, kettle);

  return { group: g, fireLight };
}

export interface RooftopTerraceKitOpts {
  key: string;
  assets: LoadedAssets;
  xMin?: number;
  xMax?: number;
  zMin?: number;
  zMax?: number;
  signText?: string;
}

/** Elevated concrete urban rooftop terrace with pierced breeze-block parapets, water-tank tower, planters & city skyline. */
export function createRooftopTerraceKit(opts: RooftopTerraceKitOpts): THREE.Group {
  const { key, assets, xMin = -3.4, xMax = 3.4, zMin = -9.5, zMax = 3.5, signText = "TERAS ATAP L4" } = opts;
  const g = new THREE.Group();

  const slabMat = makePBRMat({
    key: `rt_sl_${key}`,
    color: "#98968f",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 3, 4) : null,
    roughness: 0.92,
    worldDirt: { bottomY: -0.1, topY: 0.35, color: "#4d5244", strength: 0.42 },
  });
  const brickMat = makePBRMat({
    key: `rt_bk_${key}`,
    color: "#9e5c48",
    triplet: assets.pbr.brick_4 ? repPBR(assets.pbr.brick_4, 2, 1) : null,
    roughness: 0.88,
  });
  const tankMat = makePBRMat({ key: `rt_tk_${key}`, color: "#2d4c68", roughness: 0.42, metalness: 0.2 });
  const steelMat = makePBRMat({ key: `rt_st_${key}`, color: "#454c54", roughness: 0.55, metalness: 0.72 });

  // Elevated terrace slab
  const slab = new THREE.Mesh(boxGeo(V(xMin, -2.2, zMin), V(xMax, 0, zMax), 1, false), slabMat);
  slab.receiveShadow = slab.castShadow = true;
  g.add(slab);

  // Solid base parapet + decorative breeze-block pillars along perimeter
  const baseL = new THREE.Mesh(boxGeo(V(xMin, 0, zMin), V(xMin + 0.16, 0.52, zMax), 0, true), slabMat);
  const baseR = new THREE.Mesh(boxGeo(V(xMax - 0.16, 0, zMin), V(xMax, 0.52, zMax), 0, true), slabMat);
  const baseB = new THREE.Mesh(boxGeo(V(xMin, 0, zMin), V(xMax, 0.52, zMin + 0.16), 0, true), slabMat);
  const capL = new THREE.Mesh(boxGeo(V(xMin - 0.03, 0.92, zMin), V(xMin + 0.19, 1.0, zMax), 0, true), slabMat);
  const capR = new THREE.Mesh(boxGeo(V(xMax - 0.19, 0.92, zMin), V(xMax + 0.03, 1.0, zMax), 0, true), slabMat);
  const capB = new THREE.Mesh(boxGeo(V(xMin - 0.03, 0.92, zMin - 0.03), V(xMax + 0.03, 1.0, zMin + 0.19), 0, true), slabMat);
  for (const m of [baseL, baseR, baseB, capL, capR, capB]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  // Breeze-block lattice uprights letting horizon light pierce parapet
  for (let pz = zMin + 0.3; pz <= zMax - 0.3; pz += 0.42) {
    const pL = new THREE.Mesh(boxGeo(V(xMin + 0.02, 0.52, pz - 0.08), V(xMin + 0.14, 0.92, pz + 0.08), 0, true), slabMat);
    const pR = new THREE.Mesh(boxGeo(V(xMax - 0.14, 0.52, pz - 0.08), V(xMax - 0.02, 0.92, pz + 0.08), 0, true), slabMat);
    pL.castShadow = pR.castShadow = true;
    g.add(pL, pR);
  }
  for (let px = xMin + 0.35; px <= xMax - 0.35; px += 0.42) {
    const pB = new THREE.Mesh(boxGeo(V(px - 0.08, 0.52, zMin + 0.02), V(px + 0.08, 0.92, zMin + 0.14), 0, true), slabMat);
    pB.castShadow = true;
    g.add(pB);
  }

  // Water tank tower (`toren`) standing on steel frame at far-left corner (`xMin+0.9, zMin+1.3`)
  const tx = xMin + 0.95;
  const tz = zMin + 1.35;
  for (const ox of [-0.36, 0.36]) {
    for (const oz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(boxGeo(V(tx + ox - 0.04, 0, tz + oz - 0.04), V(tx + ox + 0.04, 1.45, tz + oz + 0.04), 0, true), steelMat);
      leg.castShadow = true;
      g.add(leg);
    }
  }
  const tankPlat = new THREE.Mesh(boxGeo(V(tx - 0.46, 1.42, tz - 0.46), V(tx + 0.46, 1.52, tz + 0.46), 0, true), steelMat);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.46, 1.15, 14), tankMat);
  tank.position.set(tx, 2.08, tz);
  tank.castShadow = tank.receiveShadow = true;
  g.add(tankPlat, tank);

  // Brick stair bulkhead & terracotta planter on right edge
  const bulkhead = new THREE.Mesh(boxGeo(V(xMax - 1.9, 0, zMin + 0.25), V(xMax - 0.2, 2.25, zMin + 2.1), 0, true), slabMat);
  bulkhead.castShadow = bulkhead.receiveShadow = true;
  const planter = new THREE.Mesh(boxGeo(V(xMax - 0.85, 0, -2.5), V(xMax - 0.2, 0.46, -0.7), 0, true), brickMat);
  planter.castShadow = planter.receiveShadow = true;
  const signMesh = createPBRWallPlaque(`rt_pq_${key}`, [signText], { w: 1.15, h: 0.32, bg: "#b0a388", accentBg: "#3d5e7a" });
  signMesh.position.set(xMax - 1.05, 1.58, zMin + 2.12);
  g.add(bulkhead, planter, signMesh);

  // Grounded building shaft down into urban street floor + dense 220m 360-degree metropolis below
  const shaft = new THREE.Mesh(boxGeo(V(xMin + 0.06, -9.2, zMin + 0.06), V(xMax - 0.06, -2.2, zMax - 0.06), 0, false), slabMat);
  shaft.receiveShadow = shaft.castShadow = true;
  g.add(
    shaft,
    createHorizonEnvironment({
      key: `hz_rt_${key}`,
      biome: "urban_district",
      assets,
      baseY: -9.0,
      innerClearR: 9.0,
      outerRadius: 220,
      groundColor: "#3a4046",
      ridgeColor: "#46505c",
      warmCityLights: true,
    }),
  );

  // Lived-in rooftop accessories: outdoor AC condenser unit, vent duct, cafe bistro table + stools & warm bulb string-lights
  const acMat = makePBRMat({ key: `rt_ac_${key}`, color: "#c2beb4", roughness: 0.65, metalness: 0.25 });
  const fanMat = makePBRMat({ key: `rt_fn_${key}`, color: "#25292e", roughness: 0.6 });
  const acUnit = new THREE.Mesh(boxGeo(V(xMax - 1.55, 0, zMin + 2.12), V(xMax - 0.65, 0.64, zMin + 2.48), 0, true), acMat);
  const acFan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), fanMat);
  acFan.rotation.x = Math.PI / 2;
  acFan.position.set(xMax - 1.1, 0.34, zMin + 2.48);
  acUnit.castShadow = true;
  const ventPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.35, 10), steelMat);
  ventPipe.position.set(xMax - 0.55, 0.68, zMin + 3.25);
  ventPipe.castShadow = true;
  const cafeWood = makePBRMat({ key: `rt_cw_${key}`, color: "#754f34", roughness: 0.8 });
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), cafeWood);
  tableTop.position.set(1.05, 0.72, -1.55);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 8), steelMat);
  tableLeg.position.set(1.05, 0.36, -1.55);
  tableTop.castShadow = tableTop.receiveShadow = true;
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.12, 8), acMat);
  mug.position.set(1.08, 0.8, -1.52);
  g.add(acUnit, acFan, ventPipe, tableTop, tableLeg, mug);

  for (const stPos of [
    [0.45, -1.55],
    [1.65, -1.55],
  ] as const) {
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 10), cafeWood);
    stoolTop.position.set(stPos[0], 0.46, stPos[1]);
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.46, 6), steelMat);
    stoolLeg.position.set(stPos[0], 0.23, stPos[1]);
    stoolTop.castShadow = true;
    g.add(stoolTop, stoolLeg);
  }

  createCatenaryCable(g, [xMin + 0.95, 2.35, zMin + 1.35], [xMax - 1.0, 2.15, zMin + 2.1], {
    sag: 0.38,
    radius: 0.012,
    bulbs: 6,
    bulbColor: "#ffe096",
    bulbIntensity: 1.5,
  });

  return g;
}

export interface VillageClockMonumentOpts {
  key: string;
  assets: LoadedAssets;
  title?: string;
  pedestalCol?: string;
  pillarCol?: string;
  accentCol?: string;
  height?: number;
}

/**
 * Village plaza clock monument (`Tugu Jam Kampung`) with weathered brick/concrete pedestal,
 * matte parchment dial (`#b0a388`, zero glare), 3D animated hour/minute hands, and night dial illumination toggle.
 */
export function createVillageClockMonument(opts: VillageClockMonumentOpts): {
  group: THREE.Group;
  setTimeHands: (hoursFloat: number) => void;
  setNightGlow: (night: boolean) => void;
} {
  const {
    key,
    assets,
    title = "TUGU JAM",
    pedestalCol = "#a86d54",
    pillarCol = "#c7bca4",
    accentCol = "#2e5240",
    height = 3.15,
  } = opts;
  const g = new THREE.Group();

  const stoneMat = makePBRMat({
    key: `vclk_st_${key}`,
    color: "#8f897d",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 1.5, 1.0) : null,
    roughness: 0.93,
    worldDirt: { bottomY: 0, topY: 0.75, color: "#3b4728", strength: 0.55 },
  });
  const brickMat = makePBRMat({
    key: `vclk_bk_${key}`,
    color: pedestalCol,
    triplet: assets.pbr.brick_4 ? repPBR(assets.pbr.brick_4, 1.4, 1.2) : null,
    roughness: 0.89,
    worldDirt: { bottomY: 0, topY: 0.85, color: "#3d462b", strength: 0.45 },
  });
  const pillarMat = makePBRMat({
    key: `vclk_pl_${key}`,
    color: pillarCol,
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 1.2, 2.0) : null,
    roughness: 0.88,
  });
  const metalMat = makePBRMat({ key: `vclk_mt_${key}`, color: "#2b3036", roughness: 0.48, metalness: 0.65 });
  const brassMat = makePBRMat({ key: `vclk_br_${key}`, color: "#9c7c3e", roughness: 0.36, metalness: 0.72 });

  // Stepped pedestal + brick plinth + tapered column + clock crown cornice
  const stepBase = new THREE.Mesh(boxGeo(V(-0.74, 0, -0.74), V(0.74, 0.22, 0.74), 0, true), stoneMat);
  const brickBase = new THREE.Mesh(boxGeo(V(-0.56, 0.22, -0.56), V(0.56, 1.05, 0.56), 0, true), brickMat);
  const capRing = new THREE.Mesh(boxGeo(V(-0.62, 1.05, -0.62), V(0.62, 1.18, 0.62), 0, true), stoneMat);
  const colShaft = new THREE.Mesh(boxGeo(V(-0.36, 1.18, -0.36), V(0.36, height - 0.55, 0.36), 0, true), pillarMat);
  const topCap = new THREE.Mesh(boxGeo(V(-0.52, height - 0.55, -0.52), V(0.52, height - 0.42, 0.52), 0, true), stoneMat);
  const headBox = new THREE.Mesh(boxGeo(V(-0.46, height - 0.42, -0.38), V(0.46, height + 0.48, 0.38), 0, true), pillarMat);
  const roofPyr = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.46, 4), metalMat);
  roofPyr.rotation.y = Math.PI / 4;
  roofPyr.position.set(0, height + 0.71, 0);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.32, 8), brassMat);
  spire.position.set(0, height + 1.05, 0);
  for (const m of [stepBase, brickBase, capRing, colShaft, topCap, headBox, roofPyr, spire]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  // Front weathered village plaque on pedestal
  const plaque = createPBRWallPlaque(`vclk_pq_${key}`, [title], {
    w: 0.84,
    h: 0.34,
    bg: "#b0a388",
    accentBg: accentCol,
    fontSize: 44,
    frameCol: "#4f3a29",
  });
  plaque.position.set(0, 0.66, 0.57);
  g.add(plaque);

  // Matte parchment clock dial texture (never pure white, zero bloom blowout)
  const dialTex = ctex(`vclk_dl_${key}`, 256, 256, (ctx) => {
    ctx.fillStyle = "#b0a388";
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b251f";
    ctx.lineWidth = 8;
    ctx.stroke();
    // Subtle aged concentric ring
    ctx.strokeStyle = "rgba(72, 58, 42, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();
    // 12 radial ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r0 = i % 3 === 0 ? 84 : 96;
      const r1 = 112;
      ctx.strokeStyle = "#1f1b18";
      ctx.lineWidth = i % 3 === 0 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      ctx.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.fillStyle = "#1f1b18";
    ctx.font = "900 28px 'Inter', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("12", 128, 52);
    ctx.fillText("3", 204, 128);
    ctx.fillText("6", 128, 204);
    ctx.fillText("9", 52, 128);
  });

  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    color: "#ebe3d2",
    roughness: 0.9,
    metalness: 0.02,
    emissive: "#ffd596",
    emissiveMap: dialTex,
    emissiveIntensity: 0.0,
  });

  const dialY = height + 0.04;
  const dialR = 0.38;
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(dialR, 0.036, 10, 24), brassMat);
  bezel.position.set(0, dialY, 0.39);
  bezel.castShadow = true;
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(dialR - 0.015, 24), dialMat);
  dialFace.position.set(0, dialY, 0.395);
  dialFace.layers.set(NOINK);
  dialFace.receiveShadow = true;

  // Back dial (simplified mirror face so side/reverse camera angles also read as a monument)
  const backBezel = new THREE.Mesh(new THREE.TorusGeometry(dialR, 0.036, 10, 24), brassMat);
  backBezel.position.set(0, dialY, -0.39);
  const backDial = new THREE.Mesh(new THREE.CircleGeometry(dialR - 0.015, 24), dialMat);
  backDial.rotation.y = Math.PI;
  backDial.position.set(0, dialY, -0.395);
  backDial.layers.set(NOINK);

  // Pivoted 3D hands (`hourPivot`, `minPivot`) offset in +Z to avoid Z-fighting
  const handMat = makePBRMat({ key: `vclk_hd_${key}`, color: "#1d1916", roughness: 0.45, metalness: 0.55 });
  const redHandMat = makePBRMat({ key: `vclk_rhd_${key}`, color: "#8c2c24", roughness: 0.55, metalness: 0.25 });

  const createHandSet = (zOff: number, dirZ: 1 | -1) => {
    const hPiv = new THREE.Group();
    hPiv.position.set(0, dialY, zOff);
    const hMesh = new THREE.Mesh(boxGeo(V(-0.024, -0.03, -0.008), V(0.024, 0.20, 0.008), 0, true), handMat);
    hPiv.add(hMesh);

    const mPiv = new THREE.Group();
    mPiv.position.set(0, dialY, zOff + dirZ * 0.016);
    const mMesh = new THREE.Mesh(boxGeo(V(-0.016, -0.04, -0.007), V(0.016, 0.29, 0.007), 0, true), redHandMat);
    mPiv.add(mMesh);

    const capPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.036, 10), brassMat);
    capPin.rotation.x = Math.PI / 2;
    capPin.position.set(0, dialY, zOff + dirZ * 0.012);
    return { hPiv, mPiv, capPin };
  };

  const frontHands = createHandSet(0.415, 1);
  const backHands = createHandSet(-0.415, -1);
  g.add(
    bezel,
    dialFace,
    backBezel,
    backDial,
    frontHands.hPiv,
    frontHands.mPiv,
    frontHands.capPin,
    backHands.hPiv,
    backHands.mPiv,
    backHands.capPin,
  );

  const setTimeHands = (hoursFloat: number) => {
    const hAng = (hoursFloat / 12) * Math.PI * 2;
    const mAng = hoursFloat * Math.PI * 2;
    frontHands.hPiv.rotation.z = -hAng;
    frontHands.mPiv.rotation.z = -mAng;
    backHands.hPiv.rotation.z = hAng;
    backHands.mPiv.rotation.z = mAng;
  };
  const setNightGlow = (night: boolean) => {
    dialMat.emissiveIntensity = night ? 0.28 : 0.0;
  };

  setTimeHands(7.0);
  return { group: g, setTimeHands, setNightGlow };
}

export interface WetMarketBoothOpts {
  key: string;
  assets: LoadedAssets;
  title?: string;
  canopyCol?: string;
  stripeCol?: string;
  woodCol?: string;
}

/**
 * Indonesian wet-market produce & spice stall (`lapak pasar pagi`) with striped awning,
 * woven baskets, hanging market scale, weathered sign, and `setClosed(closed)` state toggle.
 */
export function createWetMarketBooth(opts: WetMarketBoothOpts): {
  group: THREE.Group;
  setClosed: (closed: boolean) => void;
  setBulbOn: (on: boolean) => void;
} {
  const {
    key,
    title = "LAPAK TERASI",
    canopyCol = "#3a6953",
    stripeCol = "#b5a88d",
    woodCol = "#78573b",
  } = opts;
  const g = new THREE.Group();

  const woodMat = makePBRMat({
    key: `wmb_wd_${key}`,
    color: woodCol,
    triplet: canvasToPBRMaps(`wmb_wp_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.87,
    worldDirt: { bottomY: 0, topY: 0.55, color: "#363d26", strength: 0.45 },
  });
  const tarpTex = ctex(`wmb_tp_${key}`, 256, 256, (ctx) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? canopyCol : stripeCol;
      ctx.fillRect(i * 32, 0, 32, 256);
    }
  });
  const tarpMat = makePBRMat({
    key: `wmb_tm_${key}`,
    color: "#ebe3d5",
    triplet: canvasToPBRMaps(`wmb_tmap_${key}`, tarpTex, { bumpStrength: 1.0, minRough: 0.72, maxRough: 0.94 }),
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  // Posts + counter table + tilted display shelf
  for (const px of [-1.15, 1.15]) {
    for (const pz of [-0.55, 0.55]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 2.28, 8), woodMat);
      post.position.set(px, 1.14, pz);
      post.castShadow = post.receiveShadow = true;
      g.add(post);
    }
  }
  const deck = new THREE.Mesh(boxGeo(V(-1.18, 0.68, -0.58), V(1.18, 0.78, 0.58), 0, true), woodMat);
  const frontApron = new THREE.Mesh(boxGeo(V(-1.14, 0.14, 0.50), V(1.14, 0.68, 0.56), 0, true), woodMat);
  const canopy = new THREE.Mesh(boxGeo(V(-1.35, 2.24, -0.82), V(1.35, 2.31, 0.92), 0, true), tarpMat);
  canopy.rotation.x = 0.16;
  deck.castShadow = deck.receiveShadow = frontApron.castShadow = canopy.castShadow = true;
  g.add(deck, frontApron, canopy);

  const bannerTex = signBoardTex(`wmb_bn_${key}`, [title], {
    w: 384,
    h: 112,
    accentBg: canopyCol,
    fontSize: 44,
    weathered: true,
    style: "spanduk_warung",
  });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.34),
    makePBRMat({ key: `wmb_bm_${key}`, color: "#e6dfd1", map: bannerTex, roughness: 0.9, metalness: 0.0 }),
  );
  banner.position.set(0, 2.04, 0.60);
  banner.layers.set(NOINK);
  g.add(banner);

  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd98a").multiplyScalar(1.35) });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), bulbMat);
  bulb.position.set(0, 2.12, 0.42);
  bulb.layers.set(NOINK);
  g.add(bulb);

  // Active morning produce baskets, chilies, greens, terasi parcels & hanging scale
  const produceGroup = new THREE.Group();
  const basketMat = makePBRMat({ key: `wmb_bk_${key}`, color: "#9c7444", roughness: 0.9 });
  const itemSpecs: Array<{ x: number; z: number; col: string }> = [
    { x: -0.72, z: 0.12, col: "#4a7838" },
    { x: -0.22, z: 0.14, col: "#a83d2c" },
    { x: 0.28, z: 0.12, col: "#7a5136" },
    { x: 0.76, z: 0.10, col: "#c28636" },
  ];
  for (const it of itemSpecs) {
    const bakul = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.16, 10), basketMat);
    bakul.position.set(it.x, 0.86, it.z);
    bakul.castShadow = true;
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 9, 7),
      makePBRMat({ key: `wmb_it_${key}_${it.col}`, color: it.col, roughness: 0.84 }),
    );
    mound.scale.set(1.0, 0.62, 1.0);
    mound.position.set(it.x, 0.94, it.z);
    mound.castShadow = true;
    produceGroup.add(bakul, mound);
  }
  // Hanging brass balance scale on right post
  const brassMat = makePBRMat({ key: `wmb_sc_${key}`, color: "#a8853e", roughness: 0.38, metalness: 0.72 });
  const scaleHook = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), brassMat);
  scaleHook.position.set(0.95, 1.85, 0.52);
  const scalePan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.04, 10), brassMat);
  scalePan.position.set(0.95, 1.66, 0.52);
  produceGroup.add(scaleHook, scalePan);
  g.add(produceGroup);

  // Closed midday state: tied canvas & empty stacked crates + matte "TUTUP" sign
  const closedGroup = new THREE.Group();
  closedGroup.visible = false;
  const crateMat = makePBRMat({ key: `wmb_cr_${key}`, color: "#6b5038", roughness: 0.9 });
  const c1 = new THREE.Mesh(boxGeo(V(-0.7, 0.78, -0.25), V(-0.15, 1.12, 0.25), 0, true), crateMat);
  const c2 = new THREE.Mesh(boxGeo(V(-0.62, 1.12, -0.20), V(-0.20, 1.40, 0.20), 0, true), crateMat);
  const closedTex = signBoardTex(`wmb_cls_${key}`, ["HABIS", "TUTUP"], {
    w: 256,
    h: 128,
    accentBg: "#7d352a",
    fontSize: 42,
    weathered: true,
    style: "papan_kayu_cat",
  });
  const closedSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.74, 0.36),
    makePBRMat({ key: `wmb_clm_${key}`, color: "#e6dfd1", map: closedTex, roughness: 0.9, metalness: 0.0 }),
  );
  closedSign.position.set(0.32, 1.05, 0.36);
  closedSign.rotation.x = -0.25;
  closedSign.layers.set(NOINK);
  c1.castShadow = c2.castShadow = true;
  closedGroup.add(c1, c2, closedSign);
  g.add(closedGroup);

  return {
    group: g,
    setClosed: (closed: boolean) => {
      produceGroup.visible = !closed;
      closedGroup.visible = closed;
    },
    setBulbOn: (on: boolean) => {
      bulbMat.color.set("#ffd98a").multiplyScalar(on ? 1.55 : 0.35);
    },
  };
}

export interface TireRepairStandOpts {
  key: string;
  assets: LoadedAssets;
  signTitle?: string;
  roofCol?: string;
  tankCol?: string;
}

/**
 * Indonesian roadside tire repair kiosk (`Tambal Ban`) with corrugated lean-to roof, stacked rubber tires,
 * wheeled air compressor + coiled hose, water leak-check tub, waiting bench & weathered signboard.
 */
export function createTireRepairStand(opts: TireRepairStandOpts): { group: THREE.Group } {
  const { key, assets, signTitle = "TAMBAL BAN", roofCol = "#4f6070", tankCol = "#9e4132" } = opts;
  const g = new THREE.Group();

  const padMat = makePBRMat({
    key: `trs_pd_${key}`,
    color: "#8a857c",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2, 1.5) : null,
    roughness: 0.93,
    worldDirt: { bottomY: 0, topY: 0.25, color: "#3d442e", strength: 0.45 },
  });
  const woodMat = makePBRMat({
    key: `trs_wd_${key}`,
    color: "#735339",
    triplet: canvasToPBRMaps(`trs_wp_${key}`, rep(planksHD(), 2, 1)),
    roughness: 0.87,
  });
  const roofMat = makePBRMat({ key: `trs_rf_${key}`, color: roofCol, roughness: 0.62, metalness: 0.42 });
  const tireMat = makePBRMat({ key: `trs_tr_${key}`, color: "#222429", roughness: 0.89, metalness: 0.02 });
  const tankMat = makePBRMat({ key: `trs_tk_${key}`, color: tankCol, roughness: 0.46, metalness: 0.32 });
  const metalMat = makePBRMat({ key: `trs_mt_${key}`, color: "#575e66", roughness: 0.5, metalness: 0.65 });

  // Concrete pad + lean-to posts + corrugated roof + wooden back screen
  const pad = new THREE.Mesh(boxGeo(V(-1.75, 0, -1.05), V(1.75, 0.08, 1.05), 0, true), padMat);
  pad.receiveShadow = true;
  const backWall = new THREE.Mesh(boxGeo(V(-1.62, 0.08, -0.95), V(1.62, 1.85, -0.88), 0, true), woodMat);
  backWall.castShadow = backWall.receiveShadow = true;
  const roof = new THREE.Mesh(boxGeo(V(-1.82, 2.25, -1.12), V(1.82, 2.33, 1.12), 0, true), roofMat);
  roof.rotation.x = 0.14;
  roof.castShadow = roof.receiveShadow = true;
  g.add(pad, backWall, roof);

  for (const px of [-1.58, 1.58]) {
    for (const pz of [-0.9, 0.9]) {
      const h = pz < 0 ? 2.38 : 2.15;
      const post = new THREE.Mesh(boxGeo(V(px - 0.045, 0.08, pz - 0.045), V(px + 0.045, h, pz + 0.045), 0, true), woodMat);
      post.castShadow = true;
      g.add(post);
    }
  }

  // Corrugated roof ribs
  for (let rx = -1.65; rx <= 1.65; rx += 0.33) {
    const rib = new THREE.Mesh(boxGeo(V(rx - 0.02, 2.33, -1.08), V(rx + 0.02, 2.37, 1.08), 0, true), roofMat);
    rib.rotation.x = 0.14;
    g.add(rib);
  }

  // Weathered signboard
  const signTex = signBoardTex(`trs_sg_${key}`, [signTitle, "ISI ANGIN"], {
    w: 384,
    h: 160,
    accentBg: "#2e4b6b",
    fontSize: 44,
    weathered: true,
    style: "seng_jadul",
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.56),
    makePBRMat({ key: `trs_sm_${key}`, color: "#e6dfd1", map: signTex, roughness: 0.9, metalness: 0.0 }),
  );
  sign.position.set(0, 1.88, 0.96);
  sign.layers.set(NOINK);
  g.add(sign);

  // Stacked rubber tires on left rack + upright leaning tire
  for (let i = 0; i < 4; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 8, 18), tireMat);
    t.rotation.x = Math.PI / 2;
    t.position.set(-1.12, 0.16 + i * 0.16, -0.35);
    t.castShadow = t.receiveShadow = true;
    g.add(t);
  }
  const leanTire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 18), tireMat);
  leanTire.rotation.y = 0.35;
  leanTire.rotation.z = 0.22;
  leanTire.position.set(-1.32, 0.36, 0.45);
  leanTire.castShadow = true;
  g.add(leanTire);

  // Air compressor cylinder tank on wheels + motor block + coiled air hose
  const compX = 0.78;
  const compZ = 0.25;
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.68, 14), tankMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(compX, 0.34, compZ);
  tank.castShadow = tank.receiveShadow = true;
  const motor = new THREE.Mesh(boxGeo(V(compX - 0.16, 0.50, compZ - 0.12), V(compX + 0.16, 0.72, compZ + 0.12), 0, true), metalMat);
  motor.castShadow = true;
  for (const wx of [compX - 0.24, compX + 0.24]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), tireMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.16, compZ + 0.14);
    g.add(wh);
  }
  g.add(tank, motor);
  createCatenaryCable(g, [compX + 0.25, 0.55, compZ], [compX - 0.35, 0.12, compZ + 0.48], {
    sag: 0.18,
    radius: 0.015,
    color: "#1b1d22",
  });

  // Water leak-check tub (`bak cek bocor`)
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.26, 12), metalMat);
  tub.position.set(-0.22, 0.21, 0.32);
  tub.castShadow = tub.receiveShadow = true;
  const waterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.29, 14),
    makePBRMat({ key: `trs_wt_${key}`, color: "#324c5c", roughness: 0.12, metalness: 0.15 }),
  );
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.set(-0.22, 0.345, 0.32);
  g.add(tub, waterDisc);

  // Wooden waiting bench on right/front side
  const bench = new THREE.Mesh(boxGeo(V(0.15, 0.42, -0.78), V(1.32, 0.48, -0.36), 0, true), woodMat);
  bench.castShadow = bench.receiveShadow = true;
  for (const lx of [0.24, 1.22]) {
    const leg = new THREE.Mesh(boxGeo(V(lx - 0.04, 0.08, -0.72), V(lx + 0.04, 0.42, -0.42), 0, true), woodMat);
    leg.castShadow = true;
    g.add(leg);
  }
  g.add(bench);

  return { group: g };
}

export interface VillageBicycleOpts {
  key: string;
  frameCol?: string;
  seatCol?: string;
  withBasket?: boolean;
}

/** PBR Indonesian vintage village bicycle (`sepeda ontel`) with spoked wheels, curved handlebars, saddle & front basket. */
export function createVillageBicycle(opts: VillageBicycleOpts): THREE.Group {
  const { key, frameCol = "#2e5446", seatCol = "#5c3b24", withBasket = true } = opts;
  const g = new THREE.Group();

  const frameMat = makePBRMat({ key: `vbk_fr_${key}`, color: frameCol, roughness: 0.45, metalness: 0.45 });
  const chromeMat = makePBRMat({ key: `vbk_ch_${key}`, color: "#a5acb3", roughness: 0.3, metalness: 0.78 });
  const tireMat = makePBRMat({ key: `vbk_tr_${key}`, color: "#202226", roughness: 0.88 });
  const seatMat = makePBRMat({ key: `vbk_st_${key}`, color: seatCol, roughness: 0.75 });
  const basketMat = makePBRMat({ key: `vbk_bk_${key}`, color: "#967042", roughness: 0.88 });

  for (const wz of [-0.52, 0.52]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 20), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(0, 0.35, wz);
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 8), chromeMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(0, 0.35, wz);
    g.add(tire, hub);
    for (let s = 0; s < 4; s++) {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.60, 4), chromeMat);
      spk.rotation.x = (s / 4) * Math.PI;
      spk.position.set(0, 0.35, wz);
      g.add(spk);
    }
  }

  const tube = (a: V3, b: V3, r = 0.018, mat = frameMat) => {
    const pA = new THREE.Vector3(...a);
    const pB = new THREE.Vector3(...b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, pA.distanceTo(pB), 8), mat);
    m.position.copy(pA).add(pB).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pB.clone().sub(pA).normalize());
    m.castShadow = true;
    g.add(m);
  };
  tube([0, 0.35, -0.52], [0, 0.78, -0.14]);
  tube([0, 0.35, -0.52], [0, 0.35, -0.08]);
  tube([0, 0.35, -0.08], [0, 0.82, -0.14]);
  tube([0, 0.35, -0.08], [0, 0.78, 0.38]);
  tube([0, 0.78, -0.14], [0, 0.78, 0.38]);
  tube([0, 0.35, 0.52], [0, 0.96, 0.34]);

  const saddle = new THREE.Mesh(boxGeo(V(-0.08, 0.83, -0.24), V(0.08, 0.90, -0.05), 0, true), seatMat);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8), chromeMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.97, 0.34);
  const rearRack = new THREE.Mesh(boxGeo(V(-0.1, 0.71, -0.66), V(0.1, 0.75, -0.26), 0, true), chromeMat);
  saddle.castShadow = rearRack.castShadow = true;
  g.add(saddle, bar, rearRack);

  if (withBasket) {
    const basket = new THREE.Mesh(boxGeo(V(-0.15, 0.66, 0.42), V(0.15, 0.88, 0.64), 0, true), basketMat);
    basket.castShadow = true;
    g.add(basket);
  }
  return g;
}
