// Brand-new v3.1 Reusable Sculpted Core Props:
// 1. `createToaSpeakerPole` — Sculpted LatheGeometry PA horn megaphone on bamboo/steel pole + animated 3D pulsing soundwave rings.
// 2. `createJavaneseWarungSaung` — Traditional Javanese bamboo-woven (`bamboo_wall`) + stepped clay-tile Limasan roadside coffee warung
//    with timber counter, hanging coffee sachet strips (`rentengan kopi`), glass snack jars, wooden benches & warm lantern.
import * as THREE from "three";
import { LoadedAssets, repPBR } from "./assets";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";

export interface ToaSpeakerPoleOpts {
  key: string;
  poleHeight?: number;
  hornCol?: string;
  poleCol?: string;
  waveCol?: string;
}

/**
 * Sculpted LatheGeometry Indonesian PA Horn Megaphone (`Toa`) mounted on a timber/bamboo pole,
 * complete with acoustic throat driver, mounting bracket, speaker wire & animated 3D soundwave rings (`setBlast`).
 */
export function createToaSpeakerPole(opts: ToaSpeakerPoleOpts): {
  group: THREE.Group;
  hornHead: THREE.Group;
  setBlast: (intensity: number, phase: number) => void;
} {
  const {
    key,
    poleHeight = 3.25,
    hornCol = "#e3dfd3",
    poleCol = "#8a7248",
    waveCol = "#ffd369",
  } = opts;

  const group = new THREE.Group();
  const poleMat = makePBRMat({ key: `toa_pl_${key}`, color: poleCol, roughness: 0.84 });
  const hornMat = makePBRMat({ key: `toa_hn_${key}`, color: hornCol, roughness: 0.36, metalness: 0.22, envMapIntensity: 1.15 });
  const darkMat = makePBRMat({ key: `toa_dk_${key}`, color: "#282c32", roughness: 0.54, metalness: 0.45 });
  const concMat = makePBRMat({ key: `toa_cc_${key}`, color: "#8c877d", roughness: 0.92 });

  // Weighted concrete bucket/collar base + bamboo-segmented pole
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 12), concMat);
  base.position.y = 0.13;
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.058, poleHeight, 10), poleMat);
  pole.position.y = poleHeight / 2;
  pole.castShadow = pole.receiveShadow = true;
  group.add(pole);

  // Bamboo node rings along the pole for authentic organic texture
  for (let ny = 0.48; ny < poleHeight - 0.2; ny += 0.52) {
    const node = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 6, 12), poleMat);
    node.rotation.x = Math.PI / 2;
    node.position.y = ny;
    group.add(node);
  }

  // Coiled black speaker cable spiraling up the pole
  const wirePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const ang = u * Math.PI * 6;
    wirePts.push(new THREE.Vector3(Math.cos(ang) * 0.064, 0.25 + u * (poleHeight - 0.42), Math.sin(ang) * 0.064));
  }
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 32, 0.007, 6, false), darkMat);
  group.add(wire);

  // Sculpted LatheGeometry PA Horn Head (faces local +Z, slightly tilted downward toward street!)
  const hornHead = new THREE.Group();
  hornHead.position.set(0, poleHeight - 0.14, 0.06);
  hornHead.rotation.x = 0.16;

  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.18), darkMat);
  bracket.position.set(0, -0.09, 0.04);
  const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.14, 14), darkMat);
  driver.rotation.x = Math.PI / 2;
  driver.position.set(0, 0, -0.04);

  // Flared acoustic bell curve (LatheGeometry around Y then rotated +90 deg X so bell points +Z)
  const bellPts = [
    new THREE.Vector2(0.045, 0.0),
    new THREE.Vector2(0.058, 0.08),
    new THREE.Vector2(0.095, 0.18),
    new THREE.Vector2(0.165, 0.28),
    new THREE.Vector2(0.245, 0.36),
    new THREE.Vector2(0.265, 0.37),
    new THREE.Vector2(0.255, 0.38),
    new THREE.Vector2(0.232, 0.35),
    new THREE.Vector2(0.145, 0.26),
    new THREE.Vector2(0.052, 0.08),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 22);
  bellGeo.rotateX(Math.PI / 2);
  const bell = new THREE.Mesh(bellGeo, hornMat);
  bell.castShadow = bell.receiveShadow = true;

  // Inner acoustic phase-plug cone
  const plug = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.18, 14), darkMat);
  plug.rotation.x = Math.PI / 2;
  plug.position.set(0, 0, 0.18);
  hornHead.add(bracket, driver, bell, plug);

  // 3 Animated 3D Comic Soundwave Rings pulsing outward along +Z when blasting!
  const rings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: waveCol,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rMesh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 28), rMat);
    rMesh.layers.set(NOINK);
    rMesh.visible = false;
    hornHead.add(rMesh);
    rings.push({ mesh: rMesh, mat: rMat });
  }

  group.add(hornHead);

  const setBlast = (intensity: number, phase: number) => {
    const active = intensity > 0.02;
    const vib = active ? Math.sin(phase * Math.PI * 18) * 0.045 * intensity : 0;
    hornHead.scale.set(1 + vib * 0.6, 1 - vib * 0.5, 1 + Math.abs(vib) * 0.7);
    rings.forEach((r, idx) => {
      r.mesh.visible = active;
      if (!active) return;
      const u = (phase + idx / rings.length) % 1;
      const sc = 0.75 + u * 3.1;
      r.mesh.position.set(0, 0, 0.36 + u * 1.45);
      r.mesh.scale.setScalar(sc);
      r.mat.opacity = Math.sin(u * Math.PI) * 0.78 * Math.min(1, intensity);
    });
  };

  return { group, hornHead, setBlast };
}

export interface JavaneseWarungSaungOpts {
  key: string;
  assets: LoadedAssets;
  title?: string;
  subtitle?: string;
  roofCol?: string;
  accentCol?: string;
}

/**
 * Traditional Javanese Roadside Coffee Warung (`Saung Warung Kopi Limasan`, v3.1).
 * Uses real Poly Haven `bamboo_wall`, `brown_planks_05`, `brick_moss_001`, and `clay_roof_tiles_02`
 * PBR triplets + hanging coffee sachets (`rentengan`), glass snack jars, customer benches & warm lantern.
 */
export function createJavaneseWarungSaung(opts: JavaneseWarungSaungOpts): {
  group: THREE.Group;
  setLampOn: (on: boolean) => void;
} {
  const {
    key,
    assets,
    title = "WARUNG KOPI MBAH KARTO",
    subtitle = "KOPI TUBRUK • PISANG GORENG",
    roofCol = "#a85a3a",
    accentCol = "#2e5945",
  } = opts;

  const group = new THREE.Group();

  const bambooMat = makePBRMat({
    key: `jws_bm_${key}`,
    color: "#d4c29e",
    triplet: assets.pbr.bamboo_wall ? repPBR(assets.pbr.bamboo_wall, 2.5, 1.5) : null,
    roughness: 0.88,
    worldDirt: { bottomY: 0, topY: 0.8, color: "#40452e", strength: 0.42 },
  });
  const woodMat = makePBRMat({
    key: `jws_wd_${key}`,
    color: "#7a5838",
    triplet: assets.pbr.brown_planks_05 ? repPBR(assets.pbr.brown_planks_05, 1.8, 1.4) : null,
    roughness: 0.82,
  });
  const brickMat = makePBRMat({
    key: `jws_br_${key}`,
    color: "#c8a48c",
    triplet: assets.pbr.brick_moss_001 ? repPBR(assets.pbr.brick_moss_001, 2.5, 0.7) : null,
    roughness: 0.92,
  });
  const roofMat = makePBRMat({
    key: `jws_rf_${key}`,
    color: roofCol,
    triplet: assets.pbr.clay_roof_tiles_02 ? repPBR(assets.pbr.clay_roof_tiles_02, 4, 3) : null,
    roughness: 0.84,
    normalScale: 1.4,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#e6f2f5",
    transparent: true,
    opacity: 0.38,
    roughness: 0.12,
    metalness: 0.1,
  });

  // Raised mossy brick floor plinth (4.2m wide x 2.8m deep)
  const plinth = new THREE.Mesh(boxGeo(V(-2.15, 0, -1.45), V(2.15, 0.24, 1.45), 0, true), brickMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);

  // Back & half-side woven bamboo (`gedek`) walls
  const backWall = new THREE.Mesh(boxGeo(V(-2.05, 0.24, -1.35), V(2.05, 2.55, -1.24), 0, true), bambooMat);
  const leftWall = new THREE.Mesh(boxGeo(V(-2.05, 0.24, -1.35), V(-1.94, 1.65, 0.95), 0, true), bambooMat);
  const rightWall = new THREE.Mesh(boxGeo(V(1.94, 0.24, -1.35), V(2.05, 1.45, 0.35), 0, true), bambooMat);
  backWall.castShadow = backWall.receiveShadow = leftWall.castShadow = rightWall.castShadow = true;
  group.add(backWall, leftWall, rightWall);

  // 5 Sturdy Teak Timber Columns (open center front serving span so warung owner is never occluded!) + Crossbeams
  for (const px of [-1.96, 0, 1.96]) {
    for (const pz of [-1.26, 1.26]) {
      if (px === 0 && pz > 0) continue;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 2.48, 8), woodMat);
      col.position.set(px, 0.24 + 1.24, pz);
      col.castShadow = col.receiveShadow = true;
      group.add(col);
    }
  }
  const frontBeam = new THREE.Mesh(boxGeo(V(-2.15, 2.58, 1.18), V(2.15, 2.74, 1.34), 0, true), woodMat);
  const backBeam = new THREE.Mesh(boxGeo(V(-2.15, 2.58, -1.34), V(2.15, 2.74, -1.18), 0, true), woodMat);
  group.add(frontBeam, backBeam);

  // Stepped Javanese Limasan Two-Tier Clay Tile Roof
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.35, 1.05, 4), roofMat);
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.scale.set(1.18, 1.0, 0.86);
  lowerRoof.position.set(0, 3.16, 0);
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.95, 0.85, 4), roofMat);
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.scale.set(1.12, 1.0, 0.78);
  upperRoof.position.set(0, 3.92, 0);
  lowerRoof.castShadow = upperRoof.castShadow = true;
  group.add(lowerRoof, upperRoof);

  // Wooden Serving Counter + Glass Gorengan Display Case + Ceramic Snack Jars (`toples kerupuk`)
  const counter = new THREE.Mesh(boxGeo(V(-1.72, 0.24, 0.32), V(1.38, 1.08, 0.92), 0, true), woodMat);
  counter.castShadow = counter.receiveShadow = true;
  const displayCase = new THREE.Mesh(boxGeo(V(-1.45, 1.08, 0.42), V(-0.25, 1.62, 0.88), 0, true), glassMat);
  const snackMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 8),
    makePBRMat({ key: `jws_gr_${key}`, color: "#d4923a", roughness: 0.72 }),
  );
  snackMound.scale.set(1.6, 0.55, 0.85);
  snackMound.position.set(-0.85, 1.18, 0.65);

  // 2 Classic Cylindrical Kerupuk Glass Jars with Red Lids (grouped on right side of counter so Mbah Karto stays 100% unobstructed!)
  const lidMat = makePBRMat({ key: `jws_ld_${key}`, color: "#c23b2e", roughness: 0.48 });
  for (const jx of [0.58, 0.94]) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.32, 12), glassMat);
    jar.position.set(jx, 1.24, 0.65);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.042, 12), lidMat);
    lid.position.set(jx, 1.42, 0.65);
    group.add(jar, lid);
  }
  group.add(counter, displayCase, snackMound);

  // Iconic Hanging Coffee Sachet Strips (`rentengan kopi sachet`) dangling cleanly under eaves on left/right wings
  const sachetCols = ["#c94332", "#2d6b4e", "#d6a432", "#3b598a", "#9e4832"];
  for (let s = 0; s < 5; s++) {
    const sx = -1.55 + s * 0.34;
    const sMat = makePBRMat({ key: `jws_sc_${key}_${s}`, color: sachetCols[s], roughness: 0.42, metalness: 0.15 });
    for (let k = 0; k < 3; k++) {
      const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.135, 0.02), sMat);
      pkt.position.set(sx, 2.02 - k * 0.145, 1.24);
      group.add(pkt);
    }
  }

  // Long Wooden Customer Bench (`lincak`) in front of counter
  const benchTop = new THREE.Mesh(boxGeo(V(-1.55, 0.46, 1.38), V(1.35, 0.54, 1.78), 0, true), woodMat);
  benchTop.castShadow = benchTop.receiveShadow = true;
  for (const lx of [-1.32, 0, 1.12]) {
    const leg = new THREE.Mesh(boxGeo(V(lx - 0.05, 0, 1.44), V(lx + 0.05, 0.46, 1.72), 0, true), woodMat);
    leg.castShadow = true;
    group.add(leg);
  }
  group.add(benchTop);

  // Authentic Weathered Wooden Warung Signboard hung under front eaves
  const signTex = signBoardTex(`jws_sgn_${key}`, [title, subtitle], {
    w: 640,
    h: 176,
    bg: "#d4c8ae",
    accentBg: accentCol,
    accentCol: "#f5eedc",
    textCol: "#231c16",
    fontSize: 44,
    weathered: true,
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 0.64),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.9 }),
  );
  sign.position.set(0, 2.34, 1.44);
  sign.layers.set(NOINK);
  group.add(sign);

  // Warm Interior Tungsten Bulb + Cozy Morning PointLight
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffe29a" });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), bulbMat);
  bulb.position.set(0, 2.26, 0.42);
  bulb.layers.set(NOINK);
  const pl = new THREE.PointLight("#ffd082", 3.2, 10.5, 1.4);
  pl.position.set(0, 2.15, 0.45);
  group.add(bulb, pl);

  const setLampOn = (on: boolean) => {
    bulbMat.color.set(on ? "#ffe29a" : "#787670");
    pl.intensity = on ? 3.2 : 0;
  };
  return { group, setLampOn };
}
