// Reusable Semi-Realistic PBR Architectural, Street & Set-Dressing Builders (World RenderMode "cinematic_pbr").
// Pairs Poly Haven CC0 1K PBR sets + procedurally weathered Canvas normal/roughness maps + Kenney GLB InstancedMesh
// scattering with zero world black outlines and authentic Indonesian/universal lived-in detail.
import * as THREE from "three";
import { LoadedAssets, MediaScreenTheme, createMediaScreenTex, repPBR } from "./assets";
import { NOINK } from "./ink";
import { createCurvedGrassTuftMesh } from "./foliage";
import { filterPlantSpecs } from "./plantSpecies";
import type { SurfaceRegistry } from "./surfaceRegistry";
import type { KeepOutZone } from "./keepOut";
import { canvasToPBRMaps, InstanceSpec, makePBRMat } from "./pbr";
import { facadeHD, planksHD, rep, roof } from "./paint";
import { boxGeo, quad, V } from "./props";
import { signBoardTex, tileWallHD } from "./textures";

export type PBRHouseOpts = {
  key: string;
  assets: LoadedAssets;
  w?: number;
  h?: number;
  d?: number;
  wallCol?: string;
  shutterCol?: string;
  roofCol?: string;
  tileCol?: string;
  brick?: boolean;
  door?: boolean;
  withVeranda?: boolean;
  withTileFence?: boolean;
  withAcUnit?: boolean;
  withPipe?: boolean;
  withBirdcage?: boolean;
  withWarmLamp?: boolean;
  withMeterBox?: boolean;
  withDrainSpout?: boolean;
  withSecurityBars?: boolean;
};

/** Weathered 3D PBR house with real recessed window casings, louvered shutters, eave rafters, birdcage, pipes & tiled fence. */
export function createPBRHouse(opts: PBRHouseOpts): THREE.Group {
  const {
    key,
    assets,
    w = 5.6,
    h = 4.2,
    d = 4.6,
    wallCol = "#d6ccba",
    shutterCol = "#395e4c",
    roofCol = "#b87456",
    tileCol = "#3e6b4f",
    brick = false,
    door = true,
    withVeranda = true,
    withTileFence = true,
    withAcUnit = false,
    withPipe = true,
    withBirdcage = false,
    withWarmLamp = true,
    withMeterBox = true,
    withDrainSpout = true,
    withSecurityBars = true,
  } = opts;

  const g = new THREE.Group();
  const plasterTri = assets.pbr[brick ? "brick_4" : "clay_plaster"] ?? assets.pbr.clay_plaster;
  const sidePBR = repPBR(plasterTri, 1.8, 1.4);
  const sideMat = makePBRMat({
    key: `pbr_side_${key}`,
    color: brick ? "#d8b4a0" : wallCol,
    triplet: sidePBR,
    roughness: 0.92,
    normalScale: 1.15,
    worldDirt: { bottomY: 0.0, topY: 1.05, color: "#3b422d", strength: 0.45 },
  });

  // Front facade blends facadeHD (doors/shutters/timber) converted into normal/roughness + weathered plaster grain
  const facAlbedo = facadeHD(`pbr_fac_${key}`, w, h, { wall: wallCol, shutter: shutterCol, door, timber: true, brick });
  const facMaps = canvasToPBRMaps(`fac_${key}`, facAlbedo, { bumpStrength: 2.0, minRough: 0.55, maxRough: 0.92 });
  const frontMat = makePBRMat({
    key: `pbr_front_${key}`,
    color: "#ebe3d5",
    triplet: facMaps,
    roughness: 0.88,
    normalScale: 0.9,
    worldDirt: { bottomY: 0.0, topY: 1.0, color: "#3e4530", strength: 0.42 },
  });

  const roofTri = assets.pbr.clay_roof_tiles_02;
  const roofMat = roofTri
    ? makePBRMat({
        key: `pbr_roof_${key}`,
        color: roofCol === "#b87456" ? "#d6b096" : roofCol,
        triplet: repPBR(roofTri, Math.max(3, Math.round(w * 0.9)), 3),
        roughness: 0.84,
        normalScale: 1.45,
      })
    : makePBRMat({
        key: `pbr_roof_proc_${key}`,
        color: "#cfc5b8",
        triplet: canvasToPBRMaps(`roof_p_${key}`, rep(roof(roofCol), 4, 3)),
        roughness: 0.84,
      });

  const woodTrimMat = makePBRMat({
    key: `trim_${key}`,
    color: "#6d4e34",
    triplet: canvasToPBRMaps(`trim_w_${key}`, rep(planksHD(), 1, 1)),
    roughness: 0.8,
  });
  const shutterMat = makePBRMat({ key: `shut_${key}`, color: shutterCol, roughness: 0.72, metalness: 0.05 });
  const darkRecessMat = makePBRMat({ key: `rec_${key}`, color: "#1d2229", roughness: 0.35, metalness: 0.15 });
  const metalMat = makePBRMat({ key: `mtl_${key}`, color: "#2d3238", roughness: 0.55, metalness: 0.55 });

  const body = new THREE.Mesh(boxGeo(V(-w / 2, 0, -d), V(w / 2, h, 0), 0, true), sideMat);
  const front = new THREE.Mesh(quad(V(-w / 2, 0, 0.012), V(w / 2, 0, 0.012), V(w / 2, h, 0.012), V(-w / 2, h, 0.012)), frontMat);
  // Concrete plinth Skirt at base of house for genuine depth/moisture transition
  const plinth = new THREE.Mesh(
    boxGeo(V(-w / 2 - 0.04, 0, -d - 0.04), V(w / 2 + 0.04, 0.32, 0.05), 0, true),
    makePBRMat({ key: `plinth_${key}`, color: "#787770", triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2, 0.5) : null, roughness: 0.92 }),
  );
  body.castShadow = body.receiveShadow = true;
  front.receiveShadow = true;
  plinth.castShadow = plinth.receiveShadow = true;
  g.add(body, front, plinth);

  // Genuine 3D recessed window casing, sill, projecting shutters & security grille bars
  const winX = door ? w * 0.22 : 0;
  const winW = 1.24;
  const winH = 1.15;
  const winY = 1.65;
  const winBacking = new THREE.Mesh(boxGeo(V(winX - winW / 2, winY - winH / 2, 0.014), V(winX + winW / 2, winY + winH / 2, 0.045), 0, true), darkRecessMat);
  const winTop = new THREE.Mesh(boxGeo(V(winX - winW / 2 - 0.07, winY + winH / 2, 0.01), V(winX + winW / 2 + 0.07, winY + winH / 2 + 0.09, 0.14), 0, true), woodTrimMat);
  const winBot = new THREE.Mesh(boxGeo(V(winX - winW / 2 - 0.09, winY - winH / 2 - 0.08, 0.01), V(winX + winW / 2 + 0.09, winY - winH / 2, 0.17), 0, true), woodTrimMat);
  g.add(winBacking, winTop, winBot);
  for (const sx of [-1, 1] as const) {
    const post = new THREE.Mesh(boxGeo(V(winX + sx * (winW / 2) - 0.04, winY - winH / 2, 0.01), V(winX + sx * (winW / 2) + 0.04, winY + winH / 2, 0.11), 0, true), woodTrimMat);
    const wing = new THREE.Mesh(boxGeo(V(-0.18, -winH / 2 + 0.03, -0.02), V(0.18, winH / 2 - 0.03, 0.02), 0, true), shutterMat);
    wing.position.set(winX + sx * (winW / 2 + 0.2), winY, 0.075);
    wing.rotation.y = sx * 0.28;
    post.castShadow = wing.castShadow = wing.receiveShadow = true;
    g.add(post, wing);
  }
  if (withSecurityBars) {
    for (let b = -2; b <= 2; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, winH - 0.06, 6), metalMat);
      bar.position.set(winX + b * 0.22, winY, 0.075);
      bar.castShadow = true;
      g.add(bar);
    }
  }
  if (door) {
    const doorX = -w * 0.22;
    const dRecess = new THREE.Mesh(boxGeo(V(doorX - 0.5, 0.05, 0.014), V(doorX + 0.5, 2.08, 0.05), 0, true), darkRecessMat);
    const doorInteriorMat = new THREE.MeshStandardMaterial({
      color: "#3d2a1c",
      emissive: "#b87432",
      emissiveIntensity: 0.0,
      roughness: 0.9,
    });
    const dInterior = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.96), doorInteriorMat);
    dInterior.name = "house_door_interior";
    dInterior.position.set(doorX, 1.04, 0.04);
    dInterior.layers.set(NOINK);

    const doorPivot = new THREE.Group();
    doorPivot.name = "house_door_pivot";
    doorPivot.position.set(doorX - 0.44, 0, 0.07);
    const dPanel = new THREE.Mesh(boxGeo(V(0, 0.06, -0.025), V(0.88, 2.02, 0.025), 0, true), woodTrimMat);
    const dKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 6),
      makePBRMat({ key: `knob_${key}`, color: "#b8964e", roughness: 0.35, metalness: 0.72 }),
    );
    dKnob.position.set(0.76, 1.02, 0.042);
    dPanel.castShadow = dPanel.receiveShadow = true;
    doorPivot.add(dPanel, dKnob);

    const dStep = new THREE.Mesh(boxGeo(V(doorX - 0.62, 0.0, 0.02), V(doorX + 0.62, 0.12, 0.44), 0, true), sideMat);
    dStep.castShadow = dStep.receiveShadow = true;
    g.add(dRecess, dInterior, doorPivot, dStep);
  }

  // Gable roof with front/back slopes & side triangles
  const ridgeH = 1.45;
  const over = 0.48;
  const x0 = -w / 2 - over;
  const x1 = w / 2 + over;
  const zF = over;
  const zB = -d - over;
  const zM = -d / 2;
  const y0 = h - 0.04;
  const yR = h + ridgeH;

  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        x0, y0, zF, x1, y0, zF, x1, yR, zM,
        x0, y0, zF, x1, yR, zM, x0, yR, zM,
        x1, y0, zB, x0, y0, zB, x0, yR, zM,
        x1, y0, zB, x0, yR, zM, x1, yR, zM,
        x0, y0, zB, x0, y0, zF, x0, yR, zM,
        x1, y0, zF, x1, y0, zB, x1, yR, zM,
      ],
      3,
    ),
  );
  rGeo.computeVertexNormals();
  rGeo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
  const roofMesh = new THREE.Mesh(rGeo, roofMat);
  roofMesh.castShadow = roofMesh.receiveShadow = true;
  // Ridge cap + wooden fascia trim + exposed rafter tails under eaves
  const ridgeCap = new THREE.Mesh(boxGeo(V(x0, yR - 0.05, zM - 0.09), V(x1, yR + 0.08, zM + 0.09), 0, true), roofMat);
  const fasciaF = new THREE.Mesh(boxGeo(V(x0, y0 - 0.11, zF - 0.03), V(x1, y0 + 0.02, zF + 0.04), 0, true), woodTrimMat);
  ridgeCap.castShadow = fasciaF.castShadow = true;
  g.add(roofMesh, ridgeCap, fasciaF);
  for (let rx = -w / 2; rx <= w / 2 + 0.05; rx += 0.72) {
    const rafter = new THREE.Mesh(boxGeo(V(rx - 0.03, y0 - 0.09, 0.0), V(rx + 0.03, y0 - 0.01, over + 0.04), 0, true), woodTrimMat);
    rafter.castShadow = true;
    g.add(rafter);
  }

  if (withVeranda) {
    const canopyMat = makePBRMat({
      key: `pbr_canopy_${key}`,
      color: "#7c848c",
      triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2.5, 1.2) : null,
      roughness: 0.74,
      metalness: 0.25,
    });
    const aw = new THREE.Mesh(boxGeo(V(-w / 2 - 0.14, 2.38, 0), V(w / 2 + 0.14, 2.47, 1.22), 0, true), canopyMat);
    aw.rotation.x = 0.13;
    aw.castShadow = aw.receiveShadow = true;
    g.add(aw);

    // Corrugated metal ribs on canopy + diagonal strut braces
    for (let cx = -w / 2; cx <= w / 2; cx += 0.36) {
      const rib = new THREE.Mesh(boxGeo(V(cx - 0.015, 2.47, 0.02), V(cx + 0.015, 2.5, 1.2), 0, true), canopyMat);
      rib.rotation.x = 0.13;
      g.add(rib);
    }

    const postMat = makePBRMat({ key: `post_${key}`, color: "#6e523a", roughness: 0.88, worldDirt: { bottomY: 0, topY: 0.6, strength: 0.5 } });
    for (const px of [-w / 2 + 0.25, w / 2 - 0.25]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.34, 10), postMat);
      post.position.set(px, 1.17, 1.08);
      post.castShadow = post.receiveShadow = true;
      const brace = new THREE.Mesh(boxGeo(V(px - 0.03, 0, -0.03), V(px + 0.03, 0.52, 0.03), 0, true), woodTrimMat);
      brace.position.set(0, 2.02, 0.72);
      brace.rotation.x = -0.82;
      brace.castShadow = true;
      g.add(post, brace);
    }
  }

  // Dirty diamond ceramic-tile front wall with normal-mapped grout & bottom moss stain
  if (withTileFence) {
    const tileAlb = rep(tileWallHD(`tile_${key}`, { line: tileCol, cols: 6, rows: 6 }), Math.max(2, Math.round(w / 1.4)), 1);
    const tileMaps = canvasToPBRMaps(`tile_m_${key}`, tileAlb, { bumpStrength: 2.8, minRough: 0.35, maxRough: 0.85 });
    const tileMat = makePBRMat({
      key: `pbr_tile_${key}`,
      color: "#ebe3d3",
      triplet: tileMaps,
      roughness: 0.72,
      worldDirt: { bottomY: 0.0, topY: 0.52, color: "#3d4a2c", strength: 0.58 },
    });
    // Keep doorway approach unobstructed when door:true (door sits at doorX = -w * 0.22)
    const fx0 = door ? Math.max(-0.25, -w * 0.22 + 0.72) : -w / 2;
    const fx1 = door ? w / 2 : -0.62;
    if (fx1 > fx0 + 0.25) {
      const fence = new THREE.Mesh(boxGeo(V(fx0, 0, 1.26), V(fx1, 0.94, 1.50), 0, true), tileMat);
      fence.castShadow = fence.receiveShadow = true;
      g.add(fence);
    }
  }

  // PVC rain gutter pipe running vertically along front corner + horizontal spout over drainage edge
  if (withPipe) {
    const pipeMat = makePBRMat({ key: `pipe_${key}`, color: "#9da2a6", roughness: 0.45, metalness: 0.08 });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, h, 8), pipeMat);
    pipe.position.set(w / 2 - 0.14, h / 2, 0.07);
    pipe.castShadow = true;
    g.add(pipe);
  }
  if (withDrainSpout) {
    const spoutMat = makePBRMat({ key: `spout_${key}`, color: "#8c9398", roughness: 0.48, metalness: 0.08 });
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.42, 8), spoutMat);
    spout.rotation.x = Math.PI / 2;
    spout.position.set(-w * 0.36, 0.18, 1.48);
    spout.castShadow = true;
    g.add(spout);
  }
  if (withMeterBox) {
    const meter = new THREE.Mesh(
      boxGeo(V(-0.14, -0.18, 0), V(0.14, 0.18, 0.12), 0, true),
      makePBRMat({ key: `mtr_${key}`, color: "#d7d3c8", roughness: 0.62, metalness: 0.12 }),
    );
    meter.position.set(w * 0.4, 1.55, 0.02);
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.11), darkRecessMat);
    dial.position.set(w * 0.4, 1.59, 0.144);
    meter.castShadow = true;
    g.add(meter, dial);
  }

  // Exterior AC compressor box
  if (withAcUnit) {
    const acBox = new THREE.Mesh(
      boxGeo(V(-0.36, -0.24, 0), V(0.36, 0.24, 0.26), 0, true),
      makePBRMat({ key: `ac_${key}`, color: "#cbc6bc", roughness: 0.65, metalness: 0.18 }),
    );
    acBox.position.set(-w * 0.26, 2.95, 0.02);
    const fan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12),
      makePBRMat({ key: `acfan_${key}`, color: "#2c2f34", roughness: 0.75 }),
    );
    fan.rotation.x = Math.PI / 2;
    fan.position.set(-w * 0.26 - 0.1, 2.95, 0.27);
    acBox.castShadow = acBox.receiveShadow = true;
    g.add(acBox, fan);
  }

  // Hanging bamboo birdcage under veranda eaves (authentic kampung detail)
  if (withBirdcage) {
    const cageMat = makePBRMat({ key: `cage_${key}`, color: "#a8824c", roughness: 0.78 });
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.34, 10), cageMat);
    cage.position.set(w * 0.24, 2.02, 0.92);
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 10), cageMat);
    topCap.position.set(w * 0.24, 2.25, 0.92);
    cage.castShadow = topCap.castShadow = true;
    g.add(cage, topCap);
  }

  if (withWarmLamp) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd891").multiplyScalar(1.65) }),
    );
    bulb.name = "house_porch_bulb";
    bulb.position.set(0, 2.28, 0.86);
    bulb.layers.set(NOINK);
    g.add(bulb);
  }

  return g;
}

/** Realistic PBR TV / Monitor Screen with recessed dark casing and non-placeholder broadcast/UI content. */
export function createPBRTVSet(opts: {
  key?: string;
  theme?: MediaScreenTheme;
  headline?: string;
  ticker?: string;
  screenEmissive?: number;
  scale?: number;
} = {}): THREE.Group {
  const { key = "pbr_tv", theme = "news", headline, ticker, screenEmissive = 0.78, scale = 1 } = opts;
  const g = new THREE.Group();
  const woodM = makePBRMat({
    key: `tv_stand_${key}`,
    color: "#b09c84",
    triplet: canvasToPBRMaps(`tv_wood_${key}`, rep(planksHD(), 0.7, 0.7)),
    roughness: 0.75,
  });
  const bezelM = makePBRMat({ key: `tv_bez_${key}`, color: "#1d1e22", roughness: 0.42, metalness: 0.25 });

  const stand = new THREE.Mesh(boxGeo(V(-0.82, 0, -0.24), V(0.82, 0.50, 0.24), 0, true), woodM);
  const frame = new THREE.Mesh(boxGeo(V(-0.78, 0.55, -0.05), V(0.78, 1.46, 0.05), 0, true), bezelM);
  const tex = createMediaScreenTex(key, theme, { headline, ticker });
  const screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color("#ffffff"),
    emissiveIntensity: screenEmissive,
    roughness: 0.22,
    metalness: 0.08,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.80), screenMat);
  screen.position.set(0, 1.005, 0.054);
  screen.layers.set(NOINK);

  stand.castShadow = stand.receiveShadow = true;
  frame.castShadow = frame.receiveShadow = true;
  g.add(stand, frame, screen);
  g.scale.setScalar(scale);
  return g;
}

/** Weathered PBR Warung Cart with authentic wood paneling, frosted glass counter, banner, and wheels. */
export function createPBRWarungCart(opts: {
  key: string;
  assets: LoadedAssets;
  title: string;
  subtitle?: string;
  paintCol?: string;
  roofCol?: string;
}): THREE.Group {
  const { key, assets, title, subtitle = "", paintCol = "#3c6953", roofCol = "#9c4738" } = opts;
  const g = new THREE.Group();
  const basePBR = assets.pbr.blue_plaster_weathered ? repPBR(assets.pbr.blue_plaster_weathered, 1.2, 1.0) : null;
  const lowerM = makePBRMat({
    key: `wcart_lo_${key}`,
    color: "#b89f82",
    triplet: canvasToPBRMaps(`wcart_plk_${key}`, rep(planksHD(), 1.1, 1.1)),
    roughness: 0.85,
    worldDirt: { bottomY: 0, topY: 0.48, color: "#3d3528", strength: 0.5 },
  });
  const trimM = makePBRMat({ key: `wcart_tr_${key}`, color: paintCol, triplet: basePBR, roughness: 0.84 });
  const roofM = makePBRMat({ key: `wcart_rf_${key}`, color: roofCol, triplet: basePBR, roughness: 0.86 });
  const woodM = makePBRMat({ key: `wcart_wd_${key}`, color: "#68482e", roughness: 0.86 });
  const glassM = new THREE.MeshStandardMaterial({
    color: "#cce0e8",
    transparent: true,
    opacity: 0.34,
    roughness: 0.15,
    metalness: 0.1,
  });

  const lower = new THREE.Mesh(boxGeo(V(-0.88, 0.18, -0.5), V(0.88, 0.96, 0.5), 0, true), lowerM);
  const band = new THREE.Mesh(boxGeo(V(-0.89, 0.96, -0.51), V(0.89, 1.16, 0.51), 0, true), trimM);
  const topBox = new THREE.Mesh(boxGeo(V(-0.88, 1.16, -0.49), V(0.88, 1.92, 0.49), 0, true), glassM);
  const roofCap = new THREE.Mesh(boxGeo(V(-1.05, 1.92, -0.66), V(1.05, 2.18, 0.66), 0, true), roofM);
  // Warm interior display shelf & glowing stainless food trays visible behind glass
  const trayM = makePBRMat({ key: `wcart_tray_${key}`, color: "#c8cbd0", roughness: 0.32, metalness: 0.65 });
  const warmFoodM = makePBRMat({ key: `wcart_food_${key}`, color: "#d49a4c", roughness: 0.72 });
  for (const tx of [-0.42, 0.18]) {
    const tray = new THREE.Mesh(boxGeo(V(tx - 0.24, 1.18, -0.28), V(tx + 0.24, 1.25, 0.28), 0, true), trayM);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), warmFoodM);
    mound.scale.set(1.2, 0.45, 0.9);
    mound.position.set(tx, 1.28, 0);
    tray.castShadow = true;
    g.add(tray, mound);
  }
  const cartLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffdf94").multiplyScalar(1.8) }),
  );
  cartLamp.position.set(0, 1.84, 0.05);
  cartLamp.layers.set(NOINK);
  g.add(cartLamp);

  const bannerTex = signBoardTex(`wcart_bn_${key}`, subtitle ? [title, subtitle] : [title], {
    w: 512,
    h: 192,
    style: "spanduk_warung",
    bg: "#d6cab0",
    accentBg: roofCol,
    textCol: "#231e1b",
    fontSize: 48,
    weathered: true,
  });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.46),
    makePBRMat({ key: `wcart_bmat_${key}`, color: "#ffffff", map: bannerTex, roughness: 0.78 }),
  );
  banner.position.set(0, 1.54, 0.505);
  banner.layers.set(NOINK);

  for (const px of [-0.85, 0.85]) {
    for (const pz of [-0.47, 0.47]) {
      const p = new THREE.Mesh(boxGeo(V(px - 0.035, 0.18, pz - 0.035), V(px + 0.035, 1.94, pz + 0.035), 0, true), woodM);
      p.castShadow = true;
      g.add(p);
    }
  }
  // Spoked handcart wheels (outer rubber tire + hub + cross spokes)
  const tireMat = makePBRMat({ key: `wcart_tire_${key}`, color: "#222326", roughness: 0.88 });
  const rimMat = makePBRMat({ key: `wcart_rim_${key}`, color: "#9da3ab", roughness: 0.45, metalness: 0.6 });
  for (const wx of [-0.93, 0.93]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.038, 8, 18), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(wx, 0.25, 0.12);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), rimMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.25, 0.12);
    tire.castShadow = hub.castShadow = true;
    g.add(tire, hub);
    for (let s = 0; s < 4; s++) {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 4), rimMat);
      spk.rotation.x = (s / 4) * Math.PI;
      spk.position.set(wx, 0.25, 0.12);
      g.add(spk);
    }
  }
  for (const m of [lower, band, roofCap]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  g.add(topBox, banner);
  return g;
}

/**
 * Instanced non-cubic curved multi-blade grass & weed tufts scattered along selokan gutter edges and cracks.
 *
 * Stage 4 (S4d): the audit (M4) proved this scattered one tuft every
 * 0.92 m with NO surface check — weeds grew from the water itself.
 * `opts.surfaceRegistry` / `opts.keepOutZones` wire it to the registry:
 * tufts are `grass_tuft` (land, soil only), so any tuft over water /
 * road / keep-out is DROPPED and logged as `[PLANT_DROP]`. Callers
 * without a registry keep the legacy behaviour (shipped episodes are
 * untouched) — new episodes MUST pass the street registry. Weeds belong
 * on the SOIL strip beside the gutter, never in the water or on the
 * carriageway.
 */
export function scatterPBRGutterWeeds(
  _assets: LoadedAssets,
  zStart: number,
  zEnd: number,
  xs: number[],
  opts: { surfaceRegistry?: SurfaceRegistry; keepOutZones?: KeepOutZone[] } = {},
): THREE.Group {
  const g = new THREE.Group();
  const specs: InstanceSpec[] = [];
  let idx = 0;
  for (const x of xs) {
    for (let z = zStart; z <= zEnd; z += 0.92) {
      idx++;
      const jx = Math.sin(idx * 71.3) * 0.06;
      const jz = Math.cos(idx * 37.9) * 0.28;
      specs.push({
        pos: [x + jx, -0.02 + (idx % 3) * 0.02, z + jz],
        rotY: (idx * 1.9) % (Math.PI * 2),
        scale: 0.72 + ((idx * 17) % 10) * 0.05,
        tint: idx % 3 === 0 ? "#8da355" : idx % 3 === 1 ? "#a2ba64" : "#6c8642",
      });
    }
  }
  if (opts.surfaceRegistry || opts.keepOutZones) {
    const { kept, dropped } = filterPlantSpecs(specs, {
      surfaceRegistry: opts.surfaceRegistry,
      keepOutZones: opts.keepOutZones,
      species: "grass_tuft",
    });
    if (dropped.length) {
      console.warn(
        `[PLANT_DROP] scatterPBRGutterWeeds dropped ${dropped.length}/${specs.length} weed tufts over keep-out / wrong surface:\n` +
          dropped.map((d) => `  - (${d.pos[0].toFixed(2)}, ${d.pos[2].toFixed(2)}): ${d.reason}`).join("\n"),
      );
    }
    if (!kept.length) return g;
    g.add(createCurvedGrassTuftMesh(kept, { height: 0.34 }));
    return g;
  }
  g.add(createCurvedGrassTuftMesh(specs, { height: 0.34 }));
  return g;
}


/** Lit, weathered PBR street signboard (responds accurately to directional sun, shadow, fog & rain — never glowing flat white). */
export function createPBRSignPost(
  key: string,
  lines: string[],
  opts: {
    w?: number;
    h?: number;
    postH?: number;
    bg?: string;
    accentBg?: string;
    accentCol?: string;
    textCol?: string;
    fontSize?: number;
  } = {},
): THREE.Group {
  const { w = 1.4, h = 0.78, postH = 1.35, bg = "#5c3f28", accentBg = "#7a4a2a", accentCol = "#efe6d0", textCol = "#221e1b", fontSize = 52 } = opts;
  const g = new THREE.Group();
  const postMat = makePBRMat({
    key: `pbr_sp_p_${key}`,
    color: "#6b4d35",
    triplet: canvasToPBRMaps(`pbr_sp_w_${key}`, rep(planksHD(), 0.5, 1.5)),
    roughness: 0.88,
    worldDirt: { bottomY: 0, topY: 0.65, color: "#343b24", strength: 0.58 },
  });
  const frameMat = makePBRMat({ key: `pbr_sp_f_${key}`, color: "#57402c", roughness: 0.84 });
  const signTex = signBoardTex(key, lines, { bg, accentBg, accentCol, textCol, fontSize, weathered: true, style: "papan_kayu_cat" });
  const signMaps = canvasToPBRMaps(`pbr_sp_m_${key}`, signTex, { bumpStrength: 1.4, minRough: 0.62, maxRough: 0.92 });
  const faceMat = makePBRMat({
    key: `pbr_sp_tx_${key}`,
    color: "#ffffff",
    triplet: signMaps,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const pGeo = new THREE.BoxGeometry(0.085, postH + 0.12, 0.085);
  for (const sx of [-w * 0.34, w * 0.34]) {
    const p = new THREE.Mesh(pGeo, postMat);
    p.position.set(sx, (postH + 0.12) / 2, -0.045);
    p.castShadow = p.receiveShadow = true;
    g.add(p);
  }
  const board = new THREE.Mesh(boxGeo(V(-w / 2, postH - h * 0.4, -0.032), V(w / 2, postH + h * 0.6, 0.03), 0, true), frameMat);
  board.castShadow = board.receiveShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.93, h * 0.89), faceMat);
  face.position.set(0, postH + h * 0.1, 0.034);
  face.castShadow = face.receiveShadow = true;
  face.layers.set(NOINK);
  g.add(board, face);
  return g;
}

/** Flush-mounted framed wall plaque / poster (for walls inside rooms or buildings — zero floor posts). */
export function createPBRWallPlaque(
  key: string,
  lines: string[],
  opts: { w?: number; h?: number; bg?: string; accentBg?: string; textCol?: string; fontSize?: number; frameCol?: string } = {},
): THREE.Group {
  const { w = 0.72, h = 0.54, bg = "#d6cab2", accentBg = "#78362a", textCol = "#221d1a", fontSize = 44, frameCol = "#5c402a" } = opts;
  const g = new THREE.Group();
  const frameMat = makePBRMat({ key: `pbr_wp_f_${key}`, color: frameCol, roughness: 0.72 });
  const tex = signBoardTex(key, lines, { w: 384, h: 288, bg, accentBg, textCol, fontSize, weathered: true, style: "poster_kertas" });
  const faceMat = makePBRMat({
    key: `pbr_wp_m_${key}`,
    color: "#ffffff",
    triplet: canvasToPBRMaps(`pbr_wp_pm_${key}`, tex, { bumpStrength: 1.0, minRough: 0.5, maxRough: 0.82 }),
    roughness: 0.76,
  });
  const frame = new THREE.Mesh(boxGeo(V(-w / 2 - 0.03, -h / 2 - 0.03, -0.02), V(w / 2 + 0.03, h / 2 + 0.03, 0.015), 0, true), frameMat);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  face.position.z = 0.018;
  frame.castShadow = face.receiveShadow = true;
  face.layers.set(NOINK);
  g.add(frame, face);
  return g;
}
