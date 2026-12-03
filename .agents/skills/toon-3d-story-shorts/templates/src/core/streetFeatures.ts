// Reusable 3D PBR Village Street, Wet-Asphalt, Water-Pour & Guard-Post Builders (`cinematic_pbr`).
// Parametric & story-agnostic: always vary colors, labels, puddle scale, and layout per episode.
import * as THREE from "three";
import { LoadedAssets, repPBR } from "./assets";
import { NOINK } from "./ink";
import { canvasToPBRMaps, makePBRMat } from "./pbr";
import { planksHD, rep, roof } from "./paint";
import { boxGeo, V } from "./props";
import { SignStyle, signBoardTex } from "./textures";

export interface SpeedBumpCurveOpts {
  key: string;
  roadWidth?: number;
  bumpHeight?: number;
  bumpDepth?: number;
  stripeColA?: string;
  stripeColB?: string;
  puddleWidth?: number;
  puddleLength?: number;
}

/**
 * Striped Indonesian neighborhood speed bump (`polisi tidur`) + dynamic reflective wet asphalt zone.
 * Call `setWetness(0..1)` to transition asphalt sheen from dry matte to mirror-glossy wet reflection under night lamps.
 */
export function createSpeedBumpCurve(opts: SpeedBumpCurveOpts): {
  group: THREE.Group;
  setWetness: (w: number) => void;
} {
  const {
    key,
    roadWidth = 5.4,
    bumpHeight = 0.14,
    bumpDepth = 0.56,
    stripeColA = "#d4a638",
    stripeColB = "#2b2d30",
    puddleWidth = 4.6,
    puddleLength = 5.2,
  } = opts;

  const group = new THREE.Group();

  // Diagonal hazard-striped bump texture
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  g.fillStyle = stripeColB;
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = stripeColA;
  for (let x = -128; x < 640; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 32, 0);
    g.lineTo(x + 12, 128);
    g.lineTo(x - 20, 128);
    g.closePath();
    g.fill();
  }
  // Subtle tire wear across center
  g.fillStyle = "rgba(35, 36, 40, 0.28)";
  g.fillRect(0, 26, 512, 76);
  const bumpTex = new THREE.CanvasTexture(cv);
  bumpTex.colorSpace = THREE.SRGBColorSpace;
  bumpTex.anisotropy = 4;

  const bumpMat = makePBRMat({
    key: `sb_mat_${key}`,
    color: "#ffffff",
    triplet: canvasToPBRMaps(`sb_pbr_${key}`, bumpTex, { bumpStrength: 1.6, minRough: 0.55, maxRough: 0.9 }),
    roughness: 0.82,
  });

  // Rounded ridge profile using half-cylinder stretched across road width
  const bumpGeo = new THREE.CylinderGeometry(bumpDepth * 0.5, bumpDepth * 0.5, roadWidth, 16, 1, false, 0, Math.PI);
  bumpGeo.rotateZ(Math.PI / 2);
  bumpGeo.scale(1, bumpHeight / (bumpDepth * 0.5), 1);
  const bumpMesh = new THREE.Mesh(bumpGeo, bumpMat);
  bumpMesh.position.set(0, 0.005, 0);
  bumpMesh.castShadow = true;
  bumpMesh.receiveShadow = true;
  group.add(bumpMesh);

  // Glossy reflective wet asphalt film stretching across & in front of the speed bump
  const pcv = document.createElement("canvas");
  pcv.width = 256;
  pcv.height = 256;
  const pg = pcv.getContext("2d")!;
  const grad = pg.createRadialGradient(128, 128, 20, 128, 128, 122);
  grad.addColorStop(0.0, "rgba(255,255,255,0.92)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.68)");
  grad.addColorStop(0.84, "rgba(255,255,255,0.22)");
  grad.addColorStop(1.0, "rgba(255,255,255,0.0)");
  pg.fillStyle = grad;
  pg.fillRect(0, 0, 256, 256);
  const pAlpha = new THREE.CanvasTexture(pcv);

  const wetMat = new THREE.MeshStandardMaterial({
    color: "#222b38",
    roughness: 0.08,
    metalness: 0.42,
    alphaMap: pAlpha,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const wetSheet = new THREE.Mesh(new THREE.PlaneGeometry(puddleWidth, puddleLength), wetMat);
  wetSheet.rotation.x = -Math.PI / 2;
  wetSheet.position.set(0, 0.014, 0.45);
  wetSheet.receiveShadow = true;
  group.add(wetSheet);

  // Subtle amber-white specular shimmer band catching overhead streetlamp & motorbike headlamps
  const sheenMat = new THREE.MeshBasicMaterial({
    color: "#ffe4a8",
    alphaMap: pAlpha,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sheenSheet = new THREE.Mesh(new THREE.PlaneGeometry(puddleWidth * 0.72, puddleLength * 0.55), sheenMat);
  sheenSheet.rotation.x = -Math.PI / 2;
  sheenSheet.position.set(0, 0.018, 0.55);
  sheenSheet.layers.set(NOINK);
  group.add(sheenSheet);

  const setWetness = (w: number) => {
    const k = Math.max(0, Math.min(1, w));
    wetMat.opacity = k * 0.78;
    wetMat.roughness = 0.72 - k * 0.65;
    sheenMat.opacity = k * 0.22;
    bumpMat.roughness = 0.84 - k * 0.52;
  };

  return { group, setWetness };
}

export interface WaterSplashRigOpts {
  key: string;
  bucketCol?: string;
  hoseCol?: string;
  waterCol?: string;
  withCoiledHose?: boolean;
}

/**
 * Animated 3D Water Bucket (`ember`), Coiled Hose (`selang air`), Curved Pour Stream & Asphalt Splash Droplets.
 */
export function createWaterSplashRig(opts: WaterSplashRigOpts): {
  group: THREE.Group;
  bucket: THREE.Group;
  setPour: (active: boolean, phase?: number, spread?: number, originOffset?: [number, number, number]) => void;
} {
  const {
    key,
    bucketCol = "#2e6b8a",
    hoseCol = "#3d8553",
    waterCol = "#a8daf5",
    withCoiledHose = true,
  } = opts;

  const group = new THREE.Group();
  const bucketMat = makePBRMat({ key: `ws_bk_${key}`, color: bucketCol, roughness: 0.48, metalness: 0.08 });
  const rimMat = makePBRMat({ key: `ws_rm_${key}`, color: "#b6bcc2", roughness: 0.34, metalness: 0.72 });
  const hoseMat = makePBRMat({ key: `ws_hs_${key}`, color: hoseCol, roughness: 0.52 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: waterCol,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });

  // Bucket sitting upright by default
  const bucket = new THREE.Group();
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.34, 16, 1, false), bucketMat);
  tub.position.y = 0.17;
  tub.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.015, 8, 18), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.34;
  const waterTop = new THREE.Mesh(new THREE.CircleGeometry(0.19, 14), waterMat);
  waterTop.rotation.x = -Math.PI / 2;
  waterTop.position.y = 0.29;
  bucket.add(tub, rim, waterTop);
  group.add(bucket);

  // Optional coiled green garden hose resting beside house plinth
  if (withCoiledHose) {
    const hoseGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24 - i * 0.025, 0.018, 8, 20), hoseMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(-0.55, 0.02 + i * 0.032, -0.18);
      coil.castShadow = true;
      hoseGroup.add(coil);
    }
    group.add(hoseGroup);
  }

  // Curved pouring water arc + dynamic splash droplet ring
  const arcPts = [
    new THREE.Vector3(0.0, 0.92, 0.0),
    new THREE.Vector3(0.45, 0.84, 0.08),
    new THREE.Vector3(0.95, 0.42, 0.12),
    new THREE.Vector3(1.35, 0.03, 0.14),
  ];
  const streamMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 16, 0.038, 8, false), waterMat);
  streamMesh.visible = false;
  streamMesh.layers.set(NOINK);
  group.add(streamMesh);

  const drops: THREE.Mesh[] = [];
  const dropGeo = new THREE.SphereGeometry(0.032, 6, 6);
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(dropGeo, waterMat);
    d.visible = false;
    d.layers.set(NOINK);
    group.add(d);
    drops.push(d);
  }

  const setPour = (active: boolean, phase = 0, spread = 1.0, originOffset: [number, number, number] = [0, 0, 0]) => {
    const [ox, oy, oz] = originOffset;
    streamMesh.visible = active;
    if (active) {
      streamMesh.position.set(ox, oy, oz);
      streamMesh.scale.set(spread, 0.92 + 0.12 * Math.sin(phase * Math.PI * 4), 1);
    }
    drops.forEach((d, idx) => {
      d.visible = active;
      if (!active) return;
      const u = (phase + idx / drops.length) % 1;
      const ang = (idx / drops.length) * Math.PI * 2 + phase * 1.6;
      const rad = (0.12 + u * 0.65) * spread;
      d.position.set(ox + 1.32 * spread + Math.cos(ang) * rad, 0.04 + Math.sin(u * Math.PI) * 0.34, oz + 0.14 + Math.sin(ang) * rad);
      const sc = Math.max(0.2, 1.15 - u * 0.85);
      d.scale.setScalar(sc);
    });
  };

  return { group, bucket, setPour };
}

export interface RondaGuardPostOpts {
  key: string;
  assets: LoadedAssets;
  title?: string;
  subtitle?: string;
  woodCol?: string;
  roofCol?: string;
  accentCol?: string;
  /** Signboard visual style (default `papan_kayu_cat` — handcrafted weathered teak wood; green-white boards deleted in v3.3!). */
  signStyle?: SignStyle | (string & {});
  /** Mount the simple built-in static kentongan (default true; set false when attaching `createKentonganAcousticRig`). */
  withBuiltInKentongan?: boolean;
}

/**
 * Detailed PBR Indonesian Village Guard Post (`Pos Kamling / Pos Ronda`, v3.3 Handcrafted Edition) with raised timber deck,
 * bamboo bench, optional hanging wooden kentongan slit-drum, carved wooden signboard & corded enamel hanging lantern.
 */
export function createRondaGuardPost(opts: RondaGuardPostOpts): {
  group: THREE.Group;
  setLampOn: (on: boolean) => void;
} {
  const {
    key,
    assets,
    title = "POS RONDA RT 04",
    subtitle = "JAGA MALAM",
    woodCol = "#6d4c32",
    roofCol = "#a85f42",
    accentCol = "#5c3f28",
    signStyle = "papan_kayu_cat",
    withBuiltInKentongan = true,
  } = opts;

  const group = new THREE.Group();
  const woodMat = makePBRMat({
    key: `rgp_wd_${key}`,
    color: woodCol,
    triplet: canvasToPBRMaps(`rgp_wp_${key}`, rep(planksHD(), 2, 2)),
    roughness: 0.82,
  });
  const concreteMat = makePBRMat({
    key: `rgp_cc_${key}`,
    color: "#999387",
    triplet: assets.pbr.clay_plaster ? repPBR(assets.pbr.clay_plaster, 1.5, 1.5) : undefined,
    roughness: 0.92,
  });
  const wallMat = makePBRMat({ key: `rgp_wl_${key}`, color: accentCol, roughness: 0.86 });
  const roofMat = assets.pbr.clay_roof_tiles_02
    ? makePBRMat({
        key: `rgp_rf_${key}`,
        color: roofCol,
        triplet: repPBR(assets.pbr.clay_roof_tiles_02, 3, 2),
        roughness: 0.84,
      })
    : makePBRMat({
        key: `rgp_rfp_${key}`,
        color: "#c8b8a8",
        triplet: canvasToPBRMaps(`rgp_rft_${key}`, rep(roof(roofCol), 3, 2)),
        roughness: 0.85,
      });

  // Concrete plinth + raised timber deck (2.6m wide x 2.0m deep)
  const plinth = new THREE.Mesh(boxGeo(V(-1.35, 0, -1.05), V(1.35, 0.34, 1.05), 0, true), concreteMat);
  const deck = new THREE.Mesh(boxGeo(V(-1.28, 0.34, -0.98), V(1.28, 0.44, 0.98), 0, true), woodMat);
  plinth.castShadow = plinth.receiveShadow = deck.castShadow = deck.receiveShadow = true;
  group.add(plinth, deck);

  // Half-height back & side waist panels
  const backPanel = new THREE.Mesh(boxGeo(V(-1.26, 0.44, -0.96), V(1.26, 1.32, -0.84), 0, true), wallMat);
  const leftPanel = new THREE.Mesh(boxGeo(V(-1.26, 0.44, -0.96), V(-1.14, 1.12, 0.88), 0, true), wallMat);
  const rightPanel = new THREE.Mesh(boxGeo(V(1.14, 0.44, -0.96), V(1.26, 1.12, 0.88), 0, true), wallMat);
  const bench = new THREE.Mesh(boxGeo(V(-1.08, 0.68, -0.82), V(1.08, 0.76, -0.32), 0, true), woodMat);
  backPanel.castShadow = leftPanel.castShadow = rightPanel.castShadow = bench.castShadow = true;
  group.add(backPanel, leftPanel, rightPanel, bench);

  // 4 Corner Timber Posts + Top Ring Beams
  for (const [px, pz] of [[-1.18, -0.9], [1.18, -0.9], [-1.18, 0.88], [1.18, 0.88]] as const) {
    const post = new THREE.Mesh(boxGeo(V(px - 0.06, 0.44, pz - 0.06), V(px + 0.06, 2.52, pz + 0.06), 0, true), woodMat);
    post.castShadow = true;
    group.add(post);
  }
  const beamFront = new THREE.Mesh(boxGeo(V(-1.32, 2.42, 0.82), V(1.32, 2.58, 0.96), 0, true), woodMat);
  const beamBack = new THREE.Mesh(boxGeo(V(-1.32, 2.42, -0.96), V(1.32, 2.58, -0.82), 0, true), woodMat);
  group.add(beamFront, beamBack);

  // Baked 45° tiled hip roof (accurate AABB footprint 3.15m × 2.55m — prevents Box3 bloat & neighbor overlap!)
  const hipGeo = new THREE.ConeGeometry(1, 0.92, 4);
  hipGeo.rotateY(Math.PI / 4);
  const roofCone = new THREE.Mesh(hipGeo, roofMat);
  roofCone.scale.set(3.15 / Math.SQRT2, 1, 2.55 / Math.SQRT2);
  roofCone.position.set(0, 2.98, 0);
  roofCone.castShadow = true;
  group.add(roofCone);

  // Optional static hanging wooden kentongan slit-drum + braided rope (set `withBuiltInKentongan: false` to use animated rig!)
  if (withBuiltInKentongan) {
    const kentoMat = makePBRMat({ key: `rgp_kt_${key}`, color: "#9c7244", roughness: 0.76 });
    const ropeMat = makePBRMat({ key: `rgp_rp_${key}`, color: "#735d3f", roughness: 0.92 });
    const kRope = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 6), ropeMat);
    kRope.position.set(0.95, 2.34, 0.88);
    const kento = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.56, 10), kentoMat);
    kento.position.set(0.95, 1.98, 0.88);
    kento.castShadow = true;
    const slit = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.34, 0.04),
      makePBRMat({ key: `rgp_sl_${key}`, color: "#231a12", roughness: 0.92 }),
    );
    slit.position.set(0.95, 1.98, 0.96);
    group.add(kRope, kento, slit);
  }

  // Weathered matte RT signboard hung cleanly under front eaves
  const signTex = signBoardTex(`rgp_sign_${key}`, [title, subtitle], {
    w: 512,
    h: 160,
    bg: "#c9bea6",
    border: "#2e241c",
    textCol: "#231c17",
    accentBg: accentCol,
    accentCol: "#f2ead8",
    fontSize: 44,
    weathered: true,
    style: signStyle,
  });
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.9, metalness: 0.0 });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.52), signMat);
  signMesh.position.set(0, 2.34, 0.97);
  signMesh.layers.set(NOINK);
  group.add(signMesh);

  // Corded enamel hanging lantern anchored solidly from roof ceiling tie beam (ZERO floating bulb!)
  const cordMat = makePBRMat({ key: `rgp_cd_${key}`, color: "#232528", roughness: 0.72, metalness: 0.35 });
  const shadeMat = makePBRMat({ key: `rgp_sh_${key}`, color: "#2f4e42", roughness: 0.48, metalness: 0.32 });
  const tieBeam = new THREE.Mesh(boxGeo(V(-1.18, 2.46, -0.04), V(1.18, 2.54, 0.06), 0, true), woodMat);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6), cordMat);
  cord.position.set(0, 2.35, 0.01);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.08, 12, 1, true), shadeMat);
  shade.position.set(0, 2.22, 0.01);
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffe29a" });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), bulbMat);
  bulb.position.set(0, 2.17, 0.01);
  bulb.layers.set(NOINK);
  const pl = new THREE.PointLight("#ffd085", 5.4, 13.0, 1.32);
  pl.position.set(0, 2.05, 0.06);
  group.add(tieBeam, cord, shade, bulb, pl);

  const setLampOn = (on: boolean) => {
    bulbMat.color.set(on ? "#ffe29a" : "#706d65");
    pl.intensity = on ? 5.4 : 0;
  };

  group.userData.collider = { role: "building", kind: "pos_ronda" };
  return { group, setLampOn };
}
