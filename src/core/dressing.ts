// Universal L1 Scene Dressing Engine & Structural Kits ("cinematic_pbr").
// Never hardcodes episode strings/names; consumes L3 archetype parameters (palettes, signs, props, room specs).
import * as THREE from "three";
import { LoadedAssets, MediaScreenTheme, repPBR } from "./assets";
import { createCatenaryCable } from "./atmosphere";
import { NOINK } from "./ink";
import { canvasToPBRMaps, makePBRMat } from "./pbr";
import { createPBRTVSet } from "./pbrProps";
import { planksHD, rep, ctex } from "./paint";
import { boxGeo, createBucket, createPottedPlant, createSignPost, createWarmLightPool, V } from "./props";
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
  wallCalendarTitle?: [string, string];
  tvHeadline?: string;
  tvTicker?: string;
  tvTheme?: MediaScreenTheme;
  zOffset?: number;
}

/** Detailed interior living room kit: tiled floor + baseboards, sunlit 3D window w/ warm light shaft, shelf, table, TV, decor. */
export function createPBRRoomKit(opts: PBRRoomKitOpts): THREE.Group {
  const {
    key,
    assets,
    wallCalendarTitle = ["KALENDER", "OKTOBER"],
    tvHeadline = "WARTA SORE",
    tvTicker = "BERITA TERKINI DARI WARGA SEKITAR",
    tvTheme = "news",
    zOffset = 19,
  } = opts;

  const g = new THREE.Group();
  const z0 = zOffset;
  const z1 = zOffset + 8.5;

  // Patterned glazed ceramic tile floor
  const tileAlb = rep(tileWallHD(`in_flr_${key}`, { bg: "#d9cdb9", line: "#8a7c66", cols: 4, rows: 4 }), 3, 3);
  const floorMat = makePBRMat({
    key: `in_floor_${key}`,
    color: "#cec2ae",
    triplet: canvasToPBRMaps(`in_fm_${key}`, tileAlb, { bumpStrength: 2.2, minRough: 0.32, maxRough: 0.65 }),
    roughness: 0.45,
  });
  const backMat = makePBRMat({
    key: `in_bk_${key}`,
    color: "#d4b49e",
    triplet: assets.pbr.brick_4 ? repPBR(assets.pbr.brick_4, 2.2, 1.5) : null,
    roughness: 0.88,
  });
  const sideMat = makePBRMat({
    key: `in_sd_${key}`,
    color: "#cfc5b3",
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 2.2, 1.5) : null,
    roughness: 0.9,
  });
  const woodMat = makePBRMat({
    key: `in_wd_${key}`,
    color: "#735339",
    triplet: canvasToPBRMaps(`in_wdm_${key}`, rep(planksHD(), 1, 1)),
    roughness: 0.72,
  });
  const baseMat = makePBRMat({ key: `in_bs_${key}`, color: "#4e3928", roughness: 0.78 });

  const floor = new THREE.Mesh(boxGeo(V(-3.4, -0.1, z0), V(3.4, 0.0, z1), 2, false), floorMat);
  const ceiling = new THREE.Mesh(boxGeo(V(-3.4, 3.85, z0), V(3.4, 4.0, z1), 0, true), sideMat);
  const backWall = new THREE.Mesh(boxGeo(V(-3.4, 0, z0), V(3.4, 3.9, z0 + 0.3), 0, true), backMat);
  const sideR = new THREE.Mesh(boxGeo(V(2.8, 0, z0), V(3.15, 3.9, z1), 0, true), sideMat);
  const sideL = new THREE.Mesh(boxGeo(V(-3.4, 0, z0), V(-3.1, 3.9, z1), 0, true), sideMat);
  // Dark wood skirting baseboards
  const skirtBk = new THREE.Mesh(boxGeo(V(-3.15, 0, z0 + 0.3), V(2.85, 0.14, z0 + 0.35), 0, true), baseMat);
  const skirtR = new THREE.Mesh(boxGeo(V(2.75, 0, z0 + 0.3), V(2.8, 0.14, z1), 0, true), baseMat);

  for (const m of [floor, ceiling, backWall, sideR, sideL, skirtBk, skirtR]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  // 3D practical window on right wall + subtle translucent warm volumetric sunbeam
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.35),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffeaaf").multiplyScalar(1.35) }),
  );
  winGlow.rotation.y = -Math.PI / 2;
  winGlow.position.set(2.78, 1.85, z0 + 2.7);
  winGlow.layers.set(NOINK);

  const wfT = new THREE.Mesh(boxGeo(V(2.68, 2.52, z0 + 1.88), V(2.83, 2.62, z0 + 3.52), 0, true), woodMat);
  const wfB = new THREE.Mesh(boxGeo(V(2.68, 1.1, z0 + 1.88), V(2.83, 1.2, z0 + 3.52), 0, true), woodMat);
  const wfM = new THREE.Mesh(boxGeo(V(2.68, 1.2, z0 + 2.66), V(2.82, 2.52, z0 + 2.74), 0, true), woodMat);

  // Subtle translucent golden window sunbeam slab angled into the room
  const beamTex = ctex(`in_beam_${key}`, 64, 64, (ctx) => {
    const gr = ctx.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, "rgba(255,228,165,0.28)");
    gr.addColorStop(1, "rgba(255,228,165,0.0)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 64, 64);
  });
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.35),
    new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  beam.position.set(1.3, 1.18, z0 + 2.7);
  beam.rotation.z = 0.42;
  beam.layers.set(NOINK);

  // Wall shelf with ceramic jar & books + wall frame
  const shelf = new THREE.Mesh(boxGeo(V(-2.4, 1.98, z0 + 0.3), V(-0.6, 2.06, z0 + 0.62), 0, true), woodMat);
  shelf.castShadow = true;
  const book1 = new THREE.Mesh(boxGeo(V(-2.2, 2.06, z0 + 0.34), V(-2.08, 2.38, z0 + 0.56), 0, true), makePBRMat({ key: `bk1_${key}`, color: "#9c4438", roughness: 0.8 }));
  const book2 = new THREE.Mesh(boxGeo(V(-2.06, 2.06, z0 + 0.34), V(-1.95, 2.34, z0 + 0.56), 0, true), makePBRMat({ key: `bk2_${key}`, color: "#3d6b58", roughness: 0.8 }));
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.24, 10), makePBRMat({ key: `jar_${key}`, color: "#d49b6a", roughness: 0.42 }));
  jar.position.set(-1.15, 2.18, z0 + 0.46);

  // Framed wall sign/calendar + clock face
  const calTex = signBoardTex(`cal_art_${key}`, wallCalendarTitle, { w: 256, h: 192, bg: "#efe5cf", accentBg: "#8a3c2f", fontSize: 40 });
  const calFrame = new THREE.Mesh(boxGeo(V(-1.72, 1.15, z0 + 0.3), V(-0.98, 1.72, z0 + 0.34), 0, true), woodMat);
  const calArt = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.49), makePBRMat({ key: `cala_${key}`, color: "#ffffff", map: calTex, roughness: 0.72 }));
  calArt.position.set(-1.35, 1.44, z0 + 0.345);
  calArt.layers.set(NOINK);

  // Coffee table + woven table mat runner + ceramic mug + snack plate
  const table = new THREE.Mesh(boxGeo(V(-0.78, 0, z0 + 3.35), V(0.78, 0.5, z0 + 4.25), 0, true), woodMat);
  table.castShadow = table.receiveShadow = true;
  const runner = new THREE.Mesh(boxGeo(V(-0.65, 0.5, z0 + 3.65), V(0.65, 0.515, z0 + 3.95), 0, true), makePBRMat({ key: `run_${key}`, color: "#b55b42", roughness: 0.9 }));
  const mug = createBucket({ col: "#c44d3c", rTop: 0.072, rBot: 0.06, h: 0.13, handleLen: 0 });
  mug.position.set(-0.15, 0.515, z0 + 3.78);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.03, 12), makePBRMat({ key: `plt_${key}`, color: "#ebe6db", roughness: 0.3 }));
  plate.position.set(0.28, 0.53, z0 + 3.82);

  // Side pot plant + broadcast TV + hanging pendant warm ceiling lamp shade
  const inPot = createPottedPlant({ potCol: "#a05e42", leafCol: "#527840", scale: 0.92 });
  inPot.position.set(-2.45, 0.0, z0 + 1.2);
  const inTV = createPBRTVSet({ key: `in_tv_${key}`, theme: tvTheme, headline: tvHeadline, ticker: tvTicker });
  inTV.position.set(1.35, 0.0, z0 + 1.65);
  inTV.rotation.y = -0.35;

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 6), baseMat);
  cord.position.set(-0.1, 3.48, z0 + 3.7);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 12), makePBRMat({ key: `lsh_${key}`, color: "#d6a465", roughness: 0.6 }));
  lampShade.position.set(-0.1, 3.08, z0 + 3.7);
  const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffdf94").multiplyScalar(1.6) }));
  pBulb.position.set(-0.1, 2.98, z0 + 3.7);
  pBulb.layers.set(NOINK);

  // Subtle decorative framed picture/poster sign in corner
  const cornerSign = createSignPost(`in_note_${key}`, ["TATA TERTIB", "KELUARGA"], { bg: "#e8dfc8", accentBg: "#3d664f", fontSize: 42 });
  cornerSign.position.set(2.3, 0.0, z0 + 0.9);
  cornerSign.rotation.y = -0.45;

  g.add(winGlow, wfT, wfB, wfM, beam, shelf, book1, book2, jar, calFrame, calArt, table, runner, mug, plate, inPot, inTV, cord, lampShade, pBulb, cornerSign);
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
