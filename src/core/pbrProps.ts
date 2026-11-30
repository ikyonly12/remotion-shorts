// Reusable Semi-Realistic PBR Architectural, Street & Set-Dressing Builders (World RenderMode "cinematic_pbr").
// Pairs Poly Haven CC0 1K PBR sets + procedurally weathered Canvas normal/roughness maps + Kenney GLB InstancedMesh
// scattering with zero world black outlines and authentic Indonesian/universal lived-in detail.
import * as THREE from "three";
import { LoadedAssets, MediaScreenTheme, createMediaScreenTex, repPBR } from "./assets";
import { NOINK } from "./ink";
import { canvasToPBRMaps, createInstancedGLBCluster, InstanceSpec, makePBRMat } from "./pbr";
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
};

/** Weathered PBR house with tiled veranda, cracked plaster walls, tiled front fence, roof, pipe, AC unit & birdcage. */
export function createPBRHouse(opts: PBRHouseOpts): THREE.Group {
  const {
    key,
    assets,
    w = 5.6,
    h = 4.2,
    d = 4.6,
    wallCol = "#d6ccba",
    shutterCol = "#395e4c",
    roofCol = "#9c6248",
    tileCol = "#3e6b4f",
    brick = false,
    door = true,
    withVeranda = true,
    withTileFence = true,
    withAcUnit = false,
    withPipe = true,
    withBirdcage = false,
    withWarmLamp = true,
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
        color: roofCol === "#9c6248" ? "#c9b3a3" : roofCol,
        triplet: repPBR(roofTri, Math.max(2, Math.round(w / 1.8)), 2),
        roughness: 0.86,
        normalScale: 1.25,
      })
    : makePBRMat({
        key: `pbr_roof_proc_${key}`,
        color: "#cfc5b8",
        triplet: canvasToPBRMaps(`roof_p_${key}`, rep(roof(roofCol), 3, 2)),
        roughness: 0.85,
      });

  const body = new THREE.Mesh(boxGeo(V(-w / 2, 0, -d), V(w / 2, h, 0), 0, true), sideMat);
  const front = new THREE.Mesh(quad(V(-w / 2, 0, 0.012), V(w / 2, 0, 0.012), V(w / 2, h, 0.012), V(-w / 2, h, 0.012)), frontMat);
  body.castShadow = body.receiveShadow = true;
  front.receiveShadow = true;
  g.add(body, front);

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
  g.add(roofMesh);

  if (withVeranda) {
    const canopyMat = makePBRMat({
      key: `pbr_canopy_${key}`,
      color: "#80868d",
      triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2, 1) : null,
      roughness: 0.78,
      metalness: 0.22,
    });
    const aw = new THREE.Mesh(boxGeo(V(-w / 2 - 0.1, 2.38, 0), V(w / 2 + 0.1, 2.48, 1.18), 0, true), canopyMat);
    aw.rotation.x = 0.12;
    aw.castShadow = aw.receiveShadow = true;
    g.add(aw);

    const postMat = makePBRMat({ key: `post_${key}`, color: "#6e523a", roughness: 0.88, worldDirt: { bottomY: 0, topY: 0.6, strength: 0.5 } });
    for (const px of [-w / 2 + 0.25, w / 2 - 0.25]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.38, 10), postMat);
      post.position.set(px, 1.19, 1.06);
      post.castShadow = post.receiveShadow = true;
      g.add(post);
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
    const fence = new THREE.Mesh(boxGeo(V(-w / 2, 0, 1.26), V(-0.62, 0.94, 1.50), 0, true), tileMat);
    fence.castShadow = fence.receiveShadow = true;
    g.add(fence);
  }

  // PVC rain gutter pipe running vertically along front corner
  if (withPipe) {
    const pipeMat = makePBRMat({ key: `pipe_${key}`, color: "#9da2a6", roughness: 0.45, metalness: 0.08 });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, h, 8), pipeMat);
    pipe.position.set(w / 2 - 0.14, h / 2, 0.07);
    pipe.castShadow = true;
    g.add(pipe);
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

  const lower = new THREE.Mesh(boxGeo(V(-0.88, 0.18, -0.50), V(0.88, 0.96, 0.50), 0, true), lowerM);
  const band = new THREE.Mesh(boxGeo(V(-0.89, 0.96, -0.51), V(0.89, 1.16, 0.51), 0, true), trimM);
  const topBox = new THREE.Mesh(boxGeo(V(-0.88, 1.16, -0.49), V(0.88, 1.92, 0.49), 0, true), glassM);
  const roofCap = new THREE.Mesh(boxGeo(V(-1.02, 1.92, -0.62), V(1.02, 2.18, 0.62), 0, true), roofM);

  const bannerTex = signBoardTex(`wcart_bn_${key}`, subtitle ? [title, subtitle] : [title], {
    w: 512,
    h: 192,
    bg: "#ebe2cb",
    accentBg: roofCol,
    textCol: "#231e1b",
    fontSize: 48,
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
  const wGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 14);
  wGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.92, 0.92]) {
    const wh = new THREE.Mesh(wGeo, makePBRMat({ key: `wcart_wh_${key}`, color: "#272729", roughness: 0.9 }));
    wh.position.set(wx, 0.24, 0.12);
    wh.castShadow = true;
    g.add(wh);
  }
  for (const m of [lower, band, roofCap]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  g.add(topBox, banner);
  return g;
}

/** Instanced Kenney grass & bush cluster scattered cleanly along selokan gutter edges and cracks. */
export function scatterPBRGutterWeeds(assets: LoadedAssets, zStart: number, zEnd: number, xs: number[]): THREE.Group {
  const g = new THREE.Group();
  const grassGLB = assets.glbs.grass_large ?? assets.glbs.grass;
  if (!grassGLB) return g;

  const specs: InstanceSpec[] = [];
  let idx = 0;
  for (const x of xs) {
    for (let z = zStart; z <= zEnd; z += 1.45) {
      idx++;
      const jx = (Math.sin(idx * 71.3) * 0.5) * 0.12;
      const jz = (Math.cos(idx * 37.9) * 0.5) * 0.45;
      specs.push({
        pos: [x + jx, 0.02, z + jz],
        rotY: (idx * 1.9) % (Math.PI * 2),
        scale: 0.55 + ((idx * 17) % 10) * 0.04,
        tint: idx % 2 === 0 ? "#8da368" : "#6f874e",
      });
    }
  }
  g.add(createInstancedGLBCluster(grassGLB, specs, { desaturate: 0.3, roughness: 0.88 }));
  return g;
}
