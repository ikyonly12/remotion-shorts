// Dense Indonesian Kampung 3D World ("Gang Melati") for KampungPamerGenteng.
// Features: enclosed 2-sided kampung house corridor, neutral weathered cobbleHD alley (zero neon yellow),
// mossy selokan gutter with animated water, Warung Bu Siti, Pos Ronda RT 05, crisscrossing overhead cables,
// glossy red motorbike, Somad's hero house with 12 animated falling terracotta roof tiles, rain streaks,
// indoor flooding TV + striped umbrella, and 4 expressive 2D-in-3D actors.
import * as THREE from "three";
import { StoryWorld } from "../../core/ShortComposition";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, stageScene } from "../../core/cast";
import { bodyFront, bodySide, fxBurst, fxCloud, fxSparkle, fxSplash, Outfit } from "../../core/toon";
import { createCatenaryCable, createDustMotes, DustHandle } from "../../core/atmosphere";
import { createSurfaceWater } from "../../core/water";
import { facadeHD, planksHD, rep, roof, stoneHD } from "../../core/paint";
import { plasterWallHD, tileWallHD } from "../../core/textures";
import { TONE, twoTone } from "../../core/shade";
import { applyShotLighting, createSkyRig, SkyRig } from "../../core/worldHelpers";
import { NOINK } from "../../core/ink";
import { V3, clamp01 } from "../../core/camera";
import {
  Batch,
  V,
  addBush,
  addStreetPole,
  addTree,
  boxGeo,
  createCar,
  createKampungHouse,
  createLaundryLine,
  createMotorbike,
  createPosRonda,
  createPottedPlant,
  createSignPost,
  createStreetCart,
  createWarungTable,
  createWarmLightPool,
  makeToonMat,
  quad,
} from "../../core/props";
import {
  BU_SITI_POS,
  FPS,
  MOTOR_POS,
  PAK_RT_POS,
  POS_RONDA_POS,
  SHOTS,
  SOMAD_HOUSE_X,
  SOMAD_HOUSE_Z,
  SOMAD_POS,
  TILE_DROP_TIMES,
  WARUNG_POS,
  camAt,
} from "./story";

const lam = (opts: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(opts));

const SOMAD_OUTFIT: Outfit = {
  jacket: "#d95638",
  pants: "#2c3446",
  boots: "#1f1b20",
  skin: "#efc299",
  hair: "#1e1a22",
  hairStyle: "short",
  hat: "hair",
  stubble: true,
  pattern: "stripes",
  patternCol: "rgba(255,244,214,0.28)",
  collar: "#f5efe2",
  belt: "#241d19",
};

const BU_SITI_OUTFIT: Outfit = {
  jacket: "#3c8064",
  pants: "#3a3235",
  boots: "#261d1f",
  skin: "#f6d1ad",
  hair: "#24191e",
  hairStyle: "bun",
  hat: "hair",
  apron: "#f2d694",
  pattern: "dots",
  patternCol: "rgba(255,250,235,0.34)",
  collar: "#ffffff",
};

const PAK_RT_OUTFIT: Outfit = {
  jacket: "#c99238",
  pants: "#2c282a",
  boots: "#1e1a1b",
  skin: "#e3b289",
  hair: "#2b2830",
  hat: "peci",
  hatCol: "#1e1c24",
  moustache: "#2b242a",
  stubble: true,
  pattern: "parang",
  patternCol: "rgba(65,35,16,0.32)",
};

const WARGA_OUTFIT: Outfit = {
  jacket: "#48749e",
  pants: "#3e3c44",
  boots: "#242024",
  skin: "#f0c69f",
  hair: "#231e24",
  hat: "cap",
  hatCol: "#346e54",
};

export function createKampungPamerWorld(): StoryWorld {
  const root = new THREE.Group();
  const rig: SkyRig = createSkyRig(root, { shadowRange: 20, withClouds: true });
  const batch = new Batch();

  // ---- Crisp Indonesian Conblock Alley, Sidewalks, Mossy Selokan Gutter (Zero Neon Yellow) ----
  const alleyTex = stoneHD("gang_paving", ["#697080", "#5d6473", "#727989", "#555c6b"], "#3d434f");
  const walkTex = stoneHD("kampung_walk", ["#7b8290", "#6f7684", "#848b99"], "#4f5562");
  const alleyMat = lam({ color: "#929aa8", map: rep(alleyTex, 1.5, 14) });
  const walkMat = lam({ color: "#9da4b2", map: rep(walkTex, 1.5, 14) });
  const gutterMat = lam({ color: "#636b5f", map: rep(stoneHD("gutterStone"), 1, 16) });

  // Central gang cobble road (x: -2.2..2.2) + sidewalks (solid boxGeo ensures upward +Y normal & crisp UVs)
  batch.add(boxGeo(V(-2.2, -0.10, -40), V(2.2, 0.0, 14), 1.6, false), alleyMat);
  batch.add(boxGeo(V(-4.4, -0.05, -40), V(-2.2, 0.08, 14), 2, false), walkMat);
  batch.add(boxGeo(V(2.9, -0.05, -40), V(5.0, 0.08, 14), 2, false), walkMat);
  // Selokan / got trench along right edge (x: 2.2..2.9, outward-facing winding normals)
  batch.add(quad(V(2.2, -0.35, 14), V(2.9, -0.35, 14), V(2.9, -0.35, -40), V(2.2, -0.35, -40), 1, 12), gutterMat);
  batch.add(quad(V(2.2, -0.35, -40), V(2.2, -0.35, 14), V(2.2, 0, 14), V(2.2, 0, -40), 12, 1), gutterMat);
  batch.add(quad(V(2.9, -0.35, 14), V(2.9, -0.35, -40), V(2.9, 0.08, -40), V(2.9, 0.08, 14), 12, 1), gutterMat);
  // Concrete slab bridges over the selokan at house entrances
  for (const bz of [-19.5, -12.5, -4.2, 3.5]) {
    batch.add(boxGeo(V(2.15, 0.02, bz - 0.8), V(2.95, 0.10, bz + 0.8), 1, true), walkMat);
  }

  // ---- Enclosed 2-Sided Kampung Houses (Zero Empty Horizon) ----
  const leftSpecs = [
    { z: -34.0, w: 5.8, h: 4.3, wall: "#e3d4b8", shutter: "#2b6b50", roof: "#b34d36", brick: false },
    { z: -27.2, w: 6.2, h: 4.5, wall: "#cfa484", shutter: "#345778", roof: "#45637d", brick: true },
    { z: -20.5, w: 5.8, h: 4.1, wall: "#e5dcc6", shutter: "#9c3c34", roof: "#a84c32", brick: false },
    { z: -14.0, w: 5.6, h: 4.4, wall: "#d7c5ab", shutter: "#2d6e58", roof: "#7e4834", brick: false },
    { z: -7.5, w: 6.0, h: 4.2, wall: "#e2cfb4", shutter: "#2e6b4f", roof: "#b85038", brick: false },
    { z: -1.0, w: 5.8, h: 4.4, wall: "#d2b698", shutter: "#3b5678", roof: "#3f607d", brick: true },
    { z: 5.5, w: 6.0, h: 4.1, wall: "#e6dbc6", shutter: "#2f6a4d", roof: "#a44634", brick: false },
  ];
  leftSpecs.forEach((sp, i) => {
    const h = createKampungHouse({
      key: `kp_l_${i}`,
      w: sp.w,
      h: sp.h,
      d: 4.6,
      wallCol: sp.wall,
      shutterCol: sp.shutter,
      roofCol: sp.roof,
      brick: sp.brick,
      withVeranda: true,
      withTileFence: true,
      withWarmLamp: true,
    });
    h.position.set(-4.35, 0.08, sp.z);
    h.rotation.y = Math.PI / 2;
    root.add(h);
  });

  // Right side neighbor houses (excluding Somad's hero slot at z = -4.2)
  const rightSpecs = [
    { z: -33.8, w: 5.8, h: 4.4, wall: "#d8c7af", shutter: "#365c78", roof: "#435f78", brick: false },
    { z: -26.8, w: 6.0, h: 4.2, wall: "#e2d4bc", shutter: "#2d6a4f", roof: "#a84c36", brick: false },
    { z: -19.8, w: 5.8, h: 4.5, wall: "#cfa285", shutter: "#8e3a32", roof: "#854530", brick: true },
    { z: -12.6, w: 6.2, h: 4.2, wall: "#e5d7bf", shutter: "#2f6a52", roof: "#b0523a", brick: false },
    { z: 3.8, w: 6.0, h: 4.3, wall: "#ddd0b8", shutter: "#3a5b7a", roof: "#405f7d", brick: false },
  ];
  rightSpecs.forEach((sp, i) => {
    const h = createKampungHouse({
      key: `kp_r_${i}`,
      w: sp.w,
      h: sp.h,
      d: 4.6,
      wallCol: sp.wall,
      shutterCol: sp.shutter,
      roofCol: sp.roof,
      brick: sp.brick,
      withVeranda: true,
      withTileFence: true,
      withWarmLamp: true,
    });
    h.position.set(4.95, 0.08, sp.z);
    h.rotation.y = -Math.PI / 2;
    root.add(h);
  });

  // Back horizon closure houses + lush kampung trees so zero void ever shows
  for (const [bx, bz, col] of [[-4.5, -40.5, "#b34d36"], [1.8, -40.5, "#3f607d"], [7.8, -40.5, "#a65438"]] as const) {
    const endH = createKampungHouse({
      key: `kp_end_${bx}`,
      w: 6.2,
      h: 4.8,
      d: 4.4,
      roofCol: col,
      withVeranda: false,
      withTileFence: false,
    });
    endH.position.set(bx, 0, bz);
    root.add(endH);
  }
  addTree(batch, -2.8, 0.08, -36.8, 1.25, "#4c9142");
  addTree(batch, 3.3, 0.08, -36.5, 1.3, "#5aa34a");
  addTree(batch, -3.5, 0.08, -16.8, 1.05, "#4f9446");
  addTree(batch, 3.9, 0.08, -16.2, 1.1, "#5aa14b");
  addBush(batch, -2.55, 0.08, -6.2, 0.72, "#4f9442");
  addBush(batch, 3.3, 0.08, -8.2, 0.75, "#599e48");
  addBush(batch, -2.5, 0.08, 4.2, 0.7, "#4d8e40");

  // Street poles along gang (raised so overhead wires frame cleanly above roofs)
  addStreetPole(batch, root, -2.45, 0.08, -22.0, { height: 5.65, armDir: 1, lit: true });
  addStreetPole(batch, root, 3.05, 0.08, -11.0, { height: 5.65, armDir: -1, lit: true });
  addStreetPole(batch, root, -2.45, 0.08, -0.5, { height: 5.65, armDir: 1, lit: true });

  // ---- Bang Somad's Hero House (x = +4.95, z = -4.2, facing -x) with Individual Falling Roof Tiles ----
  const somadHouse = new THREE.Group();
  somadHouse.position.set(4.95, 0.08, SOMAD_HOUSE_Z);
  somadHouse.rotation.y = -Math.PI / 2;

  const sW = 6.0;
  const sH = 3.95;
  const sD = 4.6;
  const somadWallM = lam({ color: "#ffffff", map: facadeHD("somad_fac", sW, sH, { wall: "#e9dbc2", shutter: "#b83c34", door: true, timber: true }) });
  const somadSideM = lam({ color: "#ffffff", map: rep(plasterWallHD("somad_side", "#dfd1bb", "#8f826f"), 1.5, 1.2) });
  const darkRafterM = lam({ color: "#3b2820" });
  const darkAtticM = lam({ color: "#21191a" });
  const tileM = lam({ color: "#ffffff", map: rep(tileWallHD("somad_fence", { line: "#b83c34", cols: 6, rows: 6 }), 3, 1) });
  const woodM = lam({ color: "#754c2e" });

  // Open interior backdrop + wooden veranda + fence
  const sBody = new THREE.Mesh(boxGeo(V(-sW / 2, 0, -sD), V(sW / 2, sH, -0.4), 0, true), somadSideM);
  const sFront = new THREE.Mesh(quad(V(-sW / 2, 0, -0.39), V(sW / 2, 0, -0.39), V(sW / 2, sH, -0.39), V(-sW / 2, sH, -0.39)), somadWallM);
  const sFence = new THREE.Mesh(boxGeo(V(-sW / 2, 0, 1.35), V(-0.6, 0.9, 1.56), 0, true), tileM);
  // Veranda floor + dark attic interior slab under missing tiles (eliminates pink sky bleed)
  const sDeck = new THREE.Mesh(boxGeo(V(-sW / 2, 0, -0.4), V(sW / 2, 0.14, 1.5), 0, true), lam({ map: rep(planksHD(), 2, 1) }));
  const atticFloor = new THREE.Mesh(boxGeo(V(-sW / 2 + 0.15, sH - 0.08, -sD / 2), V(sW / 2 - 0.15, sH + 0.02, -0.2), 0, true), darkAtticM);

  // Solid gable shell (back slope + left/right triangular gables so zero gap shows between wall and rafters)
  const gx0 = -sW / 2 - 0.35;
  const gx1 = sW / 2 + 0.35;
  const gzB = -sD - 0.35;
  const gzM = -sD / 2;
  const gzF = 0.55;
  const gy0 = sH - 0.05;
  const gyR = sH + 1.45;
  const gableGeo = new THREE.BufferGeometry();
  gableGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        // Back roof slope
        gx1, gy0, gzB, gx0, gy0, gzB, gx0, gyR, gzM,
        gx1, gy0, gzB, gx0, gyR, gzM, gx1, gyR, gzM,
        // Left gable triangle
        gx0, gy0, gzB, gx0, gy0, gzF, gx0, gyR, gzM,
        // Right gable triangle
        gx1, gy0, gzF, gx1, gy0, gzB, gx1, gyR, gzM,
      ],
      3,
    ),
  );
  gableGeo.computeVertexNormals();
  gableGeo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
  const roofBackMat = lam({ map: rep(roof("#b84b34"), 3, 2), side: THREE.DoubleSide });
  const roofBack = new THREE.Mesh(gableGeo, roofBackMat);
  // Vertical attic core wall under the ridge so broken-tile gaps show a dark shadowed attic, never sky
  const ridgeWall = new THREE.Mesh(boxGeo(V(-sW / 2, sH - 0.05, -sD / 2 - 0.12), V(sW / 2, gyR - 0.06, -sD / 2 + 0.06), 0, true), darkAtticM);
  somadHouse.add(ridgeWall);

  // Dark slatted rafters (usuk) + horizontal purlins (reng) along the exact front slope (angle = atan2(1.50, 2.85) = 0.4844)
  const slopeAngle = Math.atan2(gyR - gy0, gzF - gzM);
  const slopeLen = Math.hypot(gzF - gzM, gyR - gy0);
  for (let rIdx = 0; rIdx < 7; rIdx++) {
    const rx = -sW / 2 + 0.25 + rIdx * 0.92;
    const rafter = new THREE.Mesh(boxGeo(V(rx - 0.055, -0.05, 0), V(rx + 0.055, 0.05, slopeLen), 0, true), darkRafterM);
    rafter.position.set(0, gyR, gzM);
    rafter.rotation.x = slopeAngle;
    somadHouse.add(rafter);
  }
  for (const u of [0.22, 0.5, 0.78]) {
    const pz = gzM + (gzF - gzM) * u;
    const py = gyR + (gy0 - gyR) * u + 0.04;
    const purlin = new THREE.Mesh(boxGeo(V(gx0 + 0.1, -0.03, -0.04), V(gx1 - 0.1, 0.03, 0.04), 0, true), darkRafterM);
    purlin.position.set(0, py, pz);
    purlin.rotation.x = slopeAngle;
    somadHouse.add(purlin);
  }
  for (const px of [-sW / 2 + 0.28, sW / 2 - 0.28]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, sH, 8), woodM);
    post.position.set(px, sH / 2, 1.28);
    post.castShadow = true;
    somadHouse.add(post);
  }
  for (const m of [sBody, sFront, sFence, sDeck, atticFloor, roofBack]) {
    m.castShadow = m.receiveShadow = true;
    somadHouse.add(m);
  }

  // 12 individual textured terracotta tiles laid flush along the exact front roof slope
  const heroTileM = lam({ color: "#f08a66", map: rep(roof("#c84d30"), 1, 1) });
  const heroTiles: { mesh: THREE.Mesh; bx: number; by: number; bz: number; dropX: number; dropZ: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const u = row === 0 ? 0.28 : 0.72;
    const bx = -2.35 + col * 0.94;
    const by = gyR + (gy0 - gyR) * u + 0.09;
    const bz = gzM + (gzF - gzM) * u;
    const tm = new THREE.Mesh(boxGeo(V(-0.44, -0.045, -0.62), V(0.44, 0.045, 0.62), 0, true), heroTileM);
    tm.position.set(bx, by, bz);
    tm.rotation.x = slopeAngle;
    tm.castShadow = true;
    somadHouse.add(tm);
    heroTiles.push({ mesh: tm, bx, by, bz, dropX: Math.max(-0.35, bx * 0.65) + (col % 2) * 0.25, dropZ: 0.72 + (i % 3) * 0.28 });
  }

  // Somad's flashy Giant Black TV + Stand + Puddle + Striped Umbrella (all aligned cleanly on open veranda at world z ≈ -3.1)
  const tvGroup = new THREE.Group();
  const tvScreenM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#72c8ff").multiplyScalar(1.6) });
  const tvStand = new THREE.Mesh(boxGeo(V(-0.85, 0, -0.25), V(0.85, 0.52, 0.25), 0, true), lam({ color: "#2d282e" }));
  const tvPanel = new THREE.Mesh(boxGeo(V(-0.78, 0.56, -0.05), V(0.78, 1.48, 0.06), 0, true), lam({ color: "#1d1e24" }));
  const tvGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.80), tvScreenM);
  tvGlow.position.set(0, 1.02, 0.065);
  tvGlow.layers.set(NOINK);
  tvGroup.add(tvStand, tvPanel, tvGlow);
  tvGroup.position.set(1.95, 0.14, 0.28);
  tvGroup.rotation.y = -0.35;
  tvGroup.visible = false;
  somadHouse.add(tvGroup);

  // Red-white striped umbrella for Shot 14 punchline (right over Somad on open veranda)
  const umbrella = new THREE.Group();
  const uCanopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 10), lam({ color: "#d9363e" }));
  uCanopy.position.y = 1.52;
  const uRim = new THREE.Mesh(new THREE.ConeGeometry(0.96, 0.14, 10, 1, true), lam({ color: "#f6f0dc" }));
  uRim.position.y = 1.36;
  const uStick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.32, 8), lam({ color: "#3d332c" }));
  uStick.position.y = 0.88;
  umbrella.add(uCanopy, uRim, uStick);
  umbrella.position.set(4.12, 0.22, -3.42);
  umbrella.rotation.z = 0.08;
  umbrella.rotation.y = -0.3;
  umbrella.visible = false;
  root.add(umbrella);

  root.add(somadHouse);

  // ---- Kampung Props: Warung Bu Siti, Pos Ronda, Motorbike, Parked Car, Signs, Selokan Water ----
  const warung = createStreetCart({
    key: "warung_siti",
    title: "WARUNG BU SITI",
    subtitle: "KOPI • GORENGAN",
    bodyCol: "#2b6e52",
    roofCol: "#c94b36",
  });
  warung.position.set(WARUNG_POS[0], WARUNG_POS[1], WARUNG_POS[2]);
  warung.rotation.y = Math.PI / 2;
  root.add(warung);

  // Green 3kg LPG canister + blue water gallon by Warung for authentic Indonesia feel
  const lpg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 12), makeToonMat("#4ea34a"));
  lpg.position.set(WARUNG_POS[0] + 0.4, 0.25, WARUNG_POS[2] + 1.3);
  const galon = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 12), makeToonMat("#4298d6"));
  galon.position.set(WARUNG_POS[0] + 0.4, 0.29, WARUNG_POS[2] + 1.72);
  lpg.castShadow = galon.castShadow = true;
  root.add(lpg, galon);

  // Lived-in Indonesian kampung clutter: warung dining table, laundry lines, potted plants, selokan weeds
  const warungTable = createWarungTable({ scale: 0.95 });
  warungTable.position.set(-2.35, 0.08, -11.35);
  warungTable.rotation.y = Math.PI / 2;
  root.add(warungTable);

  for (const [lx, lz, cols] of [
    [-2.55, -16.2, ["#e2564a", "#3d8ad4", "#f0c243", "#4ca36c"]],
    [3.35, -16.8, ["#4d96db", "#f2f0e6", "#d96348"]],
  ] as const) {
    const ll = createLaundryLine({ span: 2.3, height: 1.9, colors: [...cols] });
    ll.position.set(lx, 0.08, lz);
    ll.rotation.y = Math.PI / 2;
    root.add(ll);
  }

  for (const [px, pz, sc, lc] of [
    [-2.35, -7.2, 0.9, "#4e9241"],
    [3.25, -6.5, 0.85, "#59a148"],
    [3.25, -1.6, 0.8, "#4c8e3e"],
    [-2.32, -13.5, 0.95, "#5aa64a"],
    [-2.32, -19.8, 0.9, "#4c8e3f"],
    [3.25, -11.5, 0.9, "#529843"],
    [3.25, 2.2, 0.85, "#599e48"],
  ] as const) {
    const pot = createPottedPlant({ scale: sc, leafCol: lc });
    pot.position.set(px, 0.08, pz);
    root.add(pot);
  }

  for (const gz of [-24.0, -18.2, -11.2, -6.0, -2.5, 4.0]) {
    addBush(batch, 2.12, 0.02, gz, 0.24, "#4b8a3f");
  }

  const posRonda = createPosRonda({ label: "POS RONDA RT 05", roofCol: "#2d6a4f" });
  posRonda.position.set(POS_RONDA_POS[0], POS_RONDA_POS[1], POS_RONDA_POS[2]);
  posRonda.rotation.y = Math.PI / 2;
  root.add(posRonda);

  const signGang = createSignPost("gang_melati", ["GANG MELATI", "RT 05 / RW 02"], {
    w: 1.35,
    h: 0.72,
    postH: 1.45,
    bg: "#f7f1de",
    accentBg: "#2e6d50",
    fontSize: 52,
  });
  signGang.position.set(3.25, 0.08, 0.6);
  signGang.rotation.y = -0.35;
  root.add(signGang);

  const motorbike = createMotorbike({ bodyCol: "#dc3036", scale: 1.05 });
  motorbike.position.set(MOTOR_POS[0], MOTOR_POS[1], MOTOR_POS[2]);
  motorbike.rotation.y = -0.45;
  root.add(motorbike);

  const farCar = createCar({ bodyCol: "#3f6594", plate: "B 1450 RT", scale: 0.9 });
  farCar.position.set(-0.6, 0, -24.5);
  root.add(farCar);

  // Criss-crossing overhead utility cables (high enough to frame cleanly above street action)
  for (const [a, b] of [
    [[-3.8, 5.5, -28], [4.1, 5.2, -24]],
    [[-3.8, 5.3, -18], [4.1, 5.6, -13]],
    [[-3.8, 5.5, -9], [4.1, 5.3, -4]],
    [[-3.8, 5.4, -1], [4.1, 5.5, 4]],
    [[-2.45, 5.65, -22], [-2.45, 5.65, -0.5]],
    [[3.05, 5.65, -11], [-2.45, 5.65, -0.5]],
  ] as const) {
    createCatenaryCable(root, [...a], [...b], { sag: 0.42, radius: 0.014, color: "#1d1b22" });
  }

  // Warm ground light pools under lamps & warung (for night/moody shots)
  const lightPools: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-1.6, -9.0], [-1.5, 1.0], [2.6, -4.2], [0.0, -21.0]] as const) {
    const lp = createWarmLightPool(2.5, "#ffd082", 0.36);
    lp.position.set(lx, 0.09, lz);
    lp.visible = false;
    root.add(lp);
    lightPools.push(lp);
  }

  // Water surfaces: selokan gutter water + Somad's flooded veranda puddle
  const selokanWater = createSurfaceWater(0.7, 54, -0.10, { transparent: true, opacity: 0.82 });
  selokanWater.mesh.position.set(2.55, -0.10, -13);
  root.add(selokanWater.mesh);

  const floodPuddle = createSurfaceWater(2.8, 2.2, 0.23, { transparent: true, opacity: 0.84 });
  floodPuddle.mesh.position.set(4.35, 0.23, -3.15);
  floodPuddle.mesh.rotation.y = -Math.PI / 2;
  floodPuddle.mesh.visible = false;
  root.add(floodPuddle.mesh);

  // Diagonal 3D rain streaks for storm shots (12..14)
  const rainGroup = new THREE.Group();
  const rainMat = new THREE.MeshBasicMaterial({ color: "#b8d6f5", transparent: true, opacity: 0.55, depthWrite: false });
  const rainGeo = new THREE.BoxGeometry(0.014, 0.55, 0.014);
  const rainItems: { m: THREE.Mesh; bx: number; bz: number; spd: number; ph: number }[] = [];
  for (let i = 0; i < 65; i++) {
    const m = new THREE.Mesh(rainGeo, rainMat);
    m.rotation.z = 0.14;
    m.layers.set(NOINK);
    const bx = -3.8 + ((i * 73) % 100) / 100 * 9.5;
    const bz = -14.0 + ((i * 37) % 100) / 100 * 18.0;
    rainGroup.add(m);
    rainItems.push({ m, bx, bz, spd: 8.5 + (i % 5) * 1.4, ph: (i * 0.27) % 1 });
  }
  rainGroup.visible = false;
  root.add(rainGroup);

  const dust: DustHandle = createDustMotes(root, 85, { x: [-3.5, 4.5], y: [0.4, 3.8], z: [-18, 4] }, { size: 0.16, opacity: 0.56 });
  batch.build(root);

  // ---- Dynamic Pool for 2D-in-3D Actors & Comic FX ----
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const t = frame / FPS;
    const camSpec = camAt(shotId, frame);
    const sunDir = applyShotLighting(rig, shotId, shot.light, camSpec, cam, scene, {
      sunAz: shot.sunAz,
      sunEl: shot.sunEl,
      hideClouds: shot.light === "night",
    });

    // Warm shadow bounce + atmospheric distance haze so shaded walls stay alive & background separates
    if (shot.light === "golden") {
      TONE.uShadeCol.value.set(0.24, 0.23, 0.34);
      TONE.uTerm.value = 0.16;
      TONE.uBounce.value.set(0.11, 0.065, 0.03);
      rig.fog.near = 14;
      rig.fog.far = 75;
    } else if (shot.light === "moody") {
      rig.fog.near = 12;
      rig.fog.far = 65;
    }

    const isStorm = shotId >= 12;
    const isNightish = shot.light === "night" || shot.light === "moody";
    lightPools.forEach((lp) => {
      lp.visible = isNightish;
    });
    rainGroup.visible = isStorm;
    if (isStorm) {
      rainItems.forEach((r) => {
        const y = 6.2 - (((t * r.spd + r.ph * 6.2) % 6.2));
        r.m.position.set(r.bx - (6.2 - y) * 0.14, y, r.bz);
      });
    }
    dust.group.visible = !isStorm;
    dust.update(t);

    selokanWater.update(t, shot.light, [2.55, -4.2], (t * 0.8) % 1);
    floodPuddle.mesh.visible = isStorm;
    if (isStorm) floodPuddle.update(t, shot.light, [3.6, SOMAD_HOUSE_Z], (t * 2.2) % 1);

    // Hero roof tile drop physics
    heroTiles.forEach((ht, idx) => {
      const dropT = TILE_DROP_TIMES[idx];
      if (t < dropT - 0.35) {
        ht.mesh.position.set(ht.bx, ht.by, ht.bz);
        ht.mesh.rotation.set(slopeAngle, 0, 0);
      } else if (t < dropT) {
        // Shake warning right before snapping!
        const sh = Math.sin((t - dropT) * 42) * 0.035;
        ht.mesh.position.set(ht.bx + sh, ht.by, ht.bz);
        ht.mesh.rotation.set(slopeAngle, 0, sh * 2.0);
      } else {
        const dt = t - dropT;
        if (dt < 0.62) {
          const u = dt / 0.62;
          ht.mesh.position.set(
            ht.bx + (ht.dropX - ht.bx) * u,
            ht.by - (ht.by - 0.20) * u * u,
            ht.bz + (ht.dropZ - ht.bz) * u,
          );
          ht.mesh.rotation.set(slopeAngle + u * 2.4, u * 1.4, u * 0.8);
        } else {
          ht.mesh.position.set(ht.dropX, 0.20, ht.dropZ);
          ht.mesh.rotation.set(0.12, 0.55 + idx * 0.4, 0.15);
        }
      }
    });

    // Motorbike rev vibration in Shot 3-5
    if (shotId >= 3 && shotId <= 5) {
      motorbike.position.y = MOTOR_POS[1] + Math.abs(Math.sin(t * 48)) * 0.015;
    } else {
      motorbike.position.y = MOTOR_POS[1];
    }

    // TV & Umbrella visibility
    tvGroup.visible = shotId >= 10;
    umbrella.visible = shotId === 14 && t < 57.5;
    if (umbrella.visible) {
      umbrella.position.y = 0.22 + Math.sin(t * 6) * 0.015;
    }

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const bS = blinkAt(t, 1, FPS);
    const bB = blinkAt(t, 2, FPS);
    const bR = blinkAt(t, 3, FPS);

    const actors: Parameters<typeof stageScene>[6] = [];
    const fxs: Parameters<typeof stageScene>[7] = [];

    // Background villager walking in wide establishing shots
    if (shotId === 1 || shotId === 3) {
      actors.push({
        key: `warga_${Math.floor((t * 16) % 16)}`,
        draw: (p) => bodySide(p, WARGA_OUTFIT, { phase: (t * 1.1) % 1, mode: "walk", expr: "smile", light: lAng, seed: 31 }),
        x: -1.1,
        y: 0,
        z: -16.5 + ((t * 1.2) % 8),
        scale: 0.95,
      });
    }

    // Motor exhaust cloud puff when revving
    if (shotId === 4 || shotId === 5) {
      fxs.push({
        key: `exhaust_${Math.floor((t * 8) % 6)}`,
        cw: 600,
        ch: 300,
        draw: (p) => fxCloud(p, Math.floor(t * 6)),
        x: MOTOR_POS[0] + 0.55,
        y: 0.55,
        z: MOTOR_POS[2] + 0.55,
        w: 0.85,
        h: 0.45,
        soft: true,
      });
    }

    // Tile impact FX bursts
    if (shotId === 2 || shotId === 6) {
      const bt = shotId === 2 ? clamp01((t - 2.8) / 0.7) : clamp01((t - 14.7) / 0.7);
      if (bt > 0 && bt < 0.98) {
        fxs.push({
          key: `tile_burst_${Math.floor(bt * 8)}`,
          cw: 500,
          ch: 500,
          draw: (p) => fxBurst(p, bt, "#ffd480", 9),
          x: SOMAD_HOUSE_X - 1.5,
          y: 0.6,
          z: SOMAD_HOUSE_Z + 0.2,
          w: 1.0,
          h: 1.0,
        });
      }
    }

    // Gold watch sparkle in Shot 10 (over Somad's wrist on open veranda)
    if (shotId === 10) {
      fxs.push({
        key: `gold_sp_${Math.floor((t * 10) % 8)}`,
        cw: 300,
        ch: 300,
        draw: (p) => fxSparkle(p, (t * 1.3) % 1, "#ffe875"),
        x: 3.55,
        y: 1.50,
        z: -3.25,
        w: 0.52,
        h: 0.52,
      });
    }

    // Living room flood splashes in Shot 12 & 14
    if ((shotId === 12 && t >= 38.0) || (shotId === 14 && t < 57.5)) {
      fxs.push({
        key: `rain_sp_${Math.floor((t * 12) % 10)}`,
        cw: 800,
        ch: 800,
        draw: (p) => fxSplash(p, (t * 1.4) % 1),
        x: 4.15,
        y: 0.28,
        z: -3.05,
        w: 1.25,
        h: 1.25,
      });
    }

    // Main Actors per shot with varied poses, gaze, and facial acting
    if (shotId >= 3 && shotId <= 6) {
      actors.push({
        key: `somad_mot_${shotId}_${bS}`,
        draw: (p) =>
          bodyFront(p, SOMAD_OUTFIT, {
            expr: shotId === 6 ? "shock" : shotId === 5 ? "laugh" : "smug",
            mode: "stand",
            blink: bS,
            look: -1,
            lift: shotId === 5 ? 128 : 80,
            shockLines: shotId === 6,
            prop: { kind: "money" },
            light: lAng,
            seed: 12,
          }),
        x: SOMAD_POS[0],
        y: 0.08,
        z: SOMAD_POS[2],
      });
    }

    if (shotId === 4 || shotId === 8 || shotId === 14) {
      actors.push({
        key: `pak_rt_${shotId}_${bR}`,
        draw: (p) =>
          bodyFront(p, PAK_RT_OUTFIT, {
            expr: shotId === 8 ? "stern" : shotId === 14 ? "smug" : "nervous",
            mode: "stand",
            blink: bR,
            look: shotId === 8 ? 0 : 1,
            lift: shotId === 8 ? 115 : 55,
            headTilt: shotId === 8 ? -4 : 0,
            prop: shotId === 14 ? { kind: "coffee" } : null,
            light: lAng,
            seed: 22,
          }),
        x: shotId === 14 ? -1.72 : PAK_RT_POS[0],
        y: 0.08,
        z: shotId === 14 ? -9.45 : PAK_RT_POS[2],
      });
    }

    if (shotId === 7 || shotId === 14) {
      actors.push({
        key: `bu_siti_${shotId}_${bB}`,
        draw: (p) =>
          bodyFront(p, BU_SITI_OUTFIT, {
            expr: shotId === 7 ? "nervous" : "laugh",
            mode: "stand",
            blink: bB,
            look: 1,
            headTilt: shotId === 7 ? 5 : -3,
            prop: { kind: "coffee" },
            light: lAng,
            seed: 18,
          }),
        x: BU_SITI_POS[0],
        y: 0.08,
        z: BU_SITI_POS[2],
      });
    }

    if (shotId === 9) {
      actors.push({
        key: `somad_shrug_${bS}`,
        draw: (p) =>
          bodyFront(p, SOMAD_OUTFIT, {
            expr: "smug",
            mode: "stand",
            blink: bS,
            look: -1,
            tilt: -4,
            lift: 95,
            light: lAng,
            seed: 12,
          }),
        x: SOMAD_POS[0],
        y: 0.08,
        z: SOMAD_POS[2],
      });
    }

    if (shotId === 10 || shotId === 12 || (shotId === 14 && t < 57.5)) {
      const soaked = shotId >= 12;
      actors.push({
        key: `somad_veranda_${shotId}_${bS}`,
        draw: (p) =>
          bodyFront(p, SOMAD_OUTFIT, {
            expr: shotId === 10 ? "grin" : shotId === 14 ? "pained" : "shock",
            mode: soaked ? "crouch" : "stand",
            blink: bS,
            shockLines: shotId === 12,
            headTilt: soaked ? -5 : 4,
            lift: shotId === 10 ? 120 : 60,
            light: lAng,
            seed: 12,
          }),
        x: 3.95,
        y: 0.22,
        z: -3.25,
      });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light, actors, fxs);
    return camSpec.look;
  };

  return { root, update };
}
