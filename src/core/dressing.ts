// Universal L1 Scene Dressing Engine & Structural Kits ("cinematic_pbr").
// Never hardcodes episode strings/names; consumes L3 archetype parameters (palettes, signs, props, room specs).
import * as THREE from "three";
import { LoadedAssets, MediaScreenTheme, repPBR } from "./assets";
import { createCatenaryCable } from "./atmosphere";
import { NOINK } from "./ink";
import { canvasToPBRMaps, makePBRMat } from "./pbr";
import { createPBRTVSet, createPBRWallPlaque } from "./pbrProps";
import { planksHD, rep, ctex } from "./paint";
import { boxGeo, createBucket, createPottedPlant, createWarmLightPool, V } from "./props";
import { signBoardTex, tileWallHD } from "./textures";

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
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 7, 16), ringMat);
    const t = 0.22;
    coil.position.set(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - sag * 0.55 - 0.18,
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
}

/**
 * Lived-in cozy living room kit: painted two-tone plaster + wainscoting walls (no warehouse brick),
 * sofa w/ cushions, woven floor rug, 4-legged teak table w/ mugs & glass jar, curtained dusk window
 * casting real SpotLight warmth (zero flat white box planes), analog wall clock, framed art, & rattan lamp.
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

  // Cozy wooden-frame 2-seater sofa w/ fabric seat & throw cushions along left side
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

  // Analog round wall clock
  const clockFaceTex = ctex(`in_clk_${key}`, 128, 128, (c) => {
    c.fillStyle = "#e6dec8";
    c.beginPath();
    c.arc(64, 64, 60, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#3a2d22";
    c.lineWidth = 6;
    c.stroke();
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(64, 64);
    c.lineTo(64, 28);
    c.moveTo(64, 64);
    c.lineTo(92, 74);
    c.stroke();
  });
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18), baseMat);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0.25, 2.32, z0 + 0.34);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.19, 18), makePBRMat({ key: `clkm_${key}`, color: "#ffffff", map: clockFaceTex, roughness: 0.6 }));
  clockDial.position.set(0.25, 2.32, z0 + 0.365);
  clockDial.layers.set(NOINK);

  const wallArt = createPBRWallPlaque(`art_${key}`, paintingTitle, { w: 0.84, h: 0.56, bg: "#d9cdb5", accentBg: "#426856", fontSize: 40 });
  wallArt.position.set(-1.45, 1.56, z0 + 0.34);
  // Decorative vertical wall panel trims & compact wall bookcase next to TV (zero flat blank wall)
  for (const mx of [-2.85, -0.58, 0.55]) {
    const strip = new THREE.Mesh(boxGeo(V(mx - 0.03, 1.1, z0 + 0.3), V(mx + 0.03, 3.65, z0 + 0.34), 0, true), baseMat);
    strip.castShadow = true;
    g.add(strip);
  }
  const sideArt = createPBRWallPlaque(`art2_${key}`, ["DOA KELUARGA", "RUMAH DAMAI"], { w: 0.52, h: 0.42, bg: "#cfc2a6", accentBg: "#7d4636", fontSize: 32 });
  sideArt.position.set(-0.22, 1.62, z0 + 0.34);
  g.add(sideArt);

  // Slender 4-legged teak coffee table + woven runner + terracotta mugs + snack jar + plate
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

  // Corner pot plant + TV set + woven hanging rattan pendant lamp
  const inPot = createPottedPlant({ potCol: "#96543a", leafCol: "#4f753e", scale: 0.92 });
  inPot.position.set(-2.55, 0.0, z0 + 1.05);
  const inTV = createPBRTVSet({ key: `in_tv_${key}`, theme: tvTheme, headline: tvHeadline, ticker: tvTicker });
  inTV.position.set(1.35, 0.0, z0 + 1.4);
  inTV.rotation.y = -0.35;

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), baseMat);
  cord.position.set(-0.1, 3.3, z0 + 3.6);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 12), makePBRMat({ key: `lsh_${key}`, color: "#c99658", roughness: 0.65 }));
  lampShade.position.set(-0.1, 2.86, z0 + 3.6);
  const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffdf94").multiplyScalar(1.4) }));
  pBulb.position.set(-0.1, 2.75, z0 + 3.6);
  pBulb.layers.set(NOINK);

  g.add(winGlow, wfT, wfB, wfM, rod, shelf, book1, book2, vase, clockRim, clockDial, wallArt, runner, mugA, cookieJar, plate, inPot, inTV, cord, lampShade, pBulb);
  return g;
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
  const bannerTex = signBoardTex(`mst_bn_${key}`, [title], { w: 384, h: 128, bg: "#cfc2a5", accentBg: canopyCol, fontSize: 46, weathered: true });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.38),
    makePBRMat({ key: `mst_bm_${key}`, color: "#ffffff", map: bannerTex, roughness: 0.82 }),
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
  const signTex = signBoardTex(`sh_sg_${key}`, [signTitle], { w: 512, h: 128, bg: "#d9cdb6", accentBg: "#8a362a", fontSize: 48, weathered: true });
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.62),
    makePBRMat({ key: `sh_sm_${key}`, color: "#ffffff", map: signTex, roughness: 0.65 }),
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
}

/** Realistic sloped concrete drainage channel (selokan) with cracked curbs, footbridges, and protruding drainpipes. */
export function createStreetDrainageChannel(opts: DrainageChannelOpts): THREE.Group {
  const { key, assets, xCenter, width = 0.72, zStart = -38, zEnd = 10, bridgeZs = [-21, -13, -5.2, 2.5], withPipes = true } = opts;
  const g = new THREE.Group();
  const len = zEnd - zStart;
  const hw = width / 2;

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
