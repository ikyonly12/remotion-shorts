// Brand-new v3.2 Reusable Sculpted Indonesian Core Props (Zero-Floating, Real-3D Collider Tagged):
// 1. `createKentonganAcousticRig` — Traditional hollow bamboo/wood Pos Ronda kentongan with carved vertical slit,
//    hanging rope tied cleanly to beam/frame, animated striker mallet, & soft acoustic wave rings (`setStrike`).
// 2. `createHelmholtzCutawayRig` — Educational 3D cross-section Helmholtz bamboo resonator chamber + live standing-wave
//    rings + 3 authentic `papan_kayu_cat`/`papan_kapur` Javanese signal-code plaques (`TITIR`, `MALING`, `DARA MULUK`).
// 3. `createNasiGorengCartRig` — Authentic Indonesian roadside wooden fried-rice cart (`gerobak nasi goreng`) with spoked
//    wheels, LatheGeometry wok + glowing burner, 3kg LPG cylinder, `spanduk_warung` banner & corded enamel hanging lamp.
import * as THREE from "three";
import { LoadedAssets, repPBR } from "./assets";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { SignStyle, signBoardTex } from "./textures";

export interface KentonganRigOpts {
  key: string;
  bambooCol?: string;
  ropeLen?: number;
  withStand?: boolean;
}

/**
 * Traditional Javanese Pos Ronda Bamboo Kentongan (`thethekan`) with carved vertical acoustic slit,
 * solid hanging rope/bracket (ZERO floating!), animated wooden striker mallet, and subtle translucent wave arcs.
 */
export function createKentonganAcousticRig(opts: KentonganRigOpts): {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  strikerPivot: THREE.Group;
  setStrike: (hit: number, wavePhase: number) => void;
} {
  const { key, bambooCol = "#b89a5a", ropeLen = 0.36, withStand = false } = opts;
  const group = new THREE.Group();

  const bamMat = makePBRMat({ key: `kt_bm_${key}`, color: bambooCol, roughness: 0.72, metalness: 0.05 });
  const nodeMat = makePBRMat({ key: `kt_nd_${key}`, color: "#8a6d38", roughness: 0.8 });
  const slitMat = makePBRMat({ key: `kt_sl_${key}`, color: "#1c1510", roughness: 0.95 });
  const ropeMat = makePBRMat({ key: `kt_rp_${key}`, color: "#7a6646", roughness: 0.92 });
  const woodMat = makePBRMat({ key: `kt_wd_${key}`, color: "#5e4028", roughness: 0.82 });

  // Optional freestanding timber A-frame hanger when not hung under a Pos Ronda eave beam
  const topY = withStand ? 1.88 : ropeLen + 0.56;
  if (withStand) {
    for (const sx of [-0.36, 0.36]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.92, 8), woodMat);
      post.position.set(sx, 0.96, 0);
      post.castShadow = true;
      group.add(post);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 8), woodMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, topY, 0);
    bar.castShadow = true;
    group.add(bar);
  }

  // Hanging pivot anchored cleanly at `topY`
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, topY, 0);

  // Braided rope dropping from `topY` into top bamboo eyelet (ZERO air gap!)
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, ropeLen + 0.08, 6), ropeMat);
  rope.position.y = -ropeLen * 0.5;
  const loopRing = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 12), ropeMat);
  loopRing.position.y = -ropeLen - 0.02;

  // Sculpted bamboo cylinder (0.64m tall) with internode ridges & deep vertical Helmholtz slit facing +Z!
  const kCenterY = -ropeLen - 0.36;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.64, 16), bamMat);
  body.position.y = kCenterY;
  body.castShadow = body.receiveShadow = true;

  const topCap = new THREE.Mesh(new THREE.TorusGeometry(0.091, 0.012, 8, 16), nodeMat);
  topCap.rotation.x = Math.PI / 2;
  topCap.position.y = kCenterY + 0.28;
  const botCap = topCap.clone();
  botCap.position.y = kCenterY - 0.28;

  // Carved vertical acoustic slit + wooden side lips
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.38, 0.06), slitMat);
  slit.position.set(0, kCenterY - 0.01, 0.068);
  bodyPivot.add(rope, loopRing, body, topCap, botCap, slit);

  // Soft translucent golden acoustic wave rings radiating out of slit when struck
  const rings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: "#ffd98c",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.0055, 8, 28), mat);
    m.layers.set(NOINK);
    m.position.set(0, kCenterY, 0.12);
    m.visible = false;
    bodyPivot.add(m);
    rings.push({ mesh: m, mat });
  }
  group.add(bodyPivot);

  // Wooden striker mallet (`pemukul kentongan`) pivoted cleanly beside the kentongan
  const strikerPivot = new THREE.Group();
  strikerPivot.position.set(0.28, topY + kCenterY - 0.08, 0.14);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.34, 8), woodMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(-0.12, 0, 0);
  const malletHead = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.09, 10), nodeMat);
  malletHead.position.set(-0.26, 0, 0);
  handle.castShadow = malletHead.castShadow = true;
  strikerPivot.add(handle, malletHead);
  group.add(strikerPivot);

  const setStrike = (hit: number, wavePhase: number) => {
    const active = hit > 0.02;
    const strikeOsc = active ? Math.sin(wavePhase * Math.PI * 2) : 0;
    strikerPivot.rotation.y = active ? -0.42 + Math.max(0, strikeOsc) * 0.56 : -0.55;
    strikerPivot.rotation.z = active ? Math.max(0, strikeOsc) * 0.18 : -0.15;
    bodyPivot.rotation.z = active ? Math.sin(wavePhase * Math.PI * 2 - 0.5) * 0.075 * hit : 0;

    rings.forEach((r, idx) => {
      r.mesh.visible = active;
      if (!active) return;
      const u = (wavePhase * 0.55 + idx / rings.length) % 1;
      r.mesh.position.z = 0.12 + u * 0.68;
      r.mesh.scale.setScalar(0.7 + u * 1.85);
      r.mat.opacity = Math.sin(u * Math.PI) * 0.28 * Math.min(1, hit);
    });
  };

  group.userData.collider = { role: "prop", kind: "kentongan" };
  return { group, bodyPivot, strikerPivot, setStrike };
}

export type KentonganCodeId = "helmholtz" | "maling_2" | "dara_muluk" | "titir";

/**
 * Location B Educational 3D Cutaway: Cross-Section Bamboo Helmholtz Resonator Chamber + Live Standing Waves
 * + 3 Authentic Carved Wooden Signal-Code Plaques (`MALING`, `DARA MULUK`, `TITIR`) that glow in sync with narration!
 */
export function createHelmholtzCutawayRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number, activeCode: KentonganCodeId) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const outerMat = makePBRMat({ key: `hc_out_${key}`, color: "#9c7e42", roughness: 0.68 });
  const innerMat = makePBRMat({ key: `hc_in_${key}`, color: "#e3cfa0", roughness: 0.82, side: THREE.DoubleSide });
  const teakMat = makePBRMat({ key: `hc_tk_${key}`, color: "#523622", roughness: 0.78 });

  // Solid teak museum/workshop plinth base touching y=0 (ZERO floating!)
  const plinth = new THREE.Mesh(boxGeo(V(-0.95, 0, -0.45), V(0.95, 0.44, 0.45), 0, true), teakMat);
  const cradleL = new THREE.Mesh(boxGeo(V(-0.46, 0.44, -0.14), V(-0.34, 0.72, 0.14), 0, true), teakMat);
  const cradleR = new THREE.Mesh(boxGeo(V(0.34, 0.44, -0.14), V(0.46, 0.72, 0.14), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = cradleL.castShadow = cradleR.castShadow = true;
  group.add(plinth, cradleL, cradleR);

  // Oversized Half-Cutaway Horizontal/Tilted Bamboo Tube (open front arc reveals hollow Helmholtz resonance chamber!)
  const tubeGrp = new THREE.Group();
  tubeGrp.position.set(0, 1.15, 0);
  tubeGrp.rotation.z = Math.PI / 2;

  // Back 235° curved bamboo shell so camera looks directly INSIDE the glowing hollow air cavity!
  const outerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 1.38, 24, 1, true, Math.PI * 0.35, Math.PI * 1.3),
    outerMat,
  );
  const innerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.285, 1.34, 24, 1, true, Math.PI * 0.35, Math.PI * 1.3),
    innerMat,
  );
  // End bamboo node diaphragms sealing both ends of the Helmholtz resonator cavity
  const endCapA = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.055, 22), outerMat);
  endCapA.position.y = 0.69;
  const endCapB = endCapA.clone();
  endCapB.position.y = -0.69;
  outerShell.castShadow = endCapA.castShadow = endCapB.castShadow = true;
  tubeGrp.add(outerShell, innerWall, endCapA, endCapB);
  group.add(tubeGrp);

  // Glowing 3D Helmholtz Standing-Wave Rings oscillating INSIDE the hollow bamboo cavity!
  const cavityWaves: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? "#68c7ff" : "#ffd670",
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.016, 8, 24), mat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-0.5 + i * 0.2, 1.15, 0.02);
    ring.layers.set(NOINK);
    group.add(ring);
    cavityWaves.push({ mesh: ring, mat });
  }

  // Sleek radiating low-frequency propagation arcs projecting outward (+Z) from cutaway slit without blocking adjacent presenter!
  const outerArcs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: "#ffd97d",
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.0065, 8, 32), mat);
    arc.position.set(0, 1.15, 0.24);
    arc.layers.set(NOINK);
    group.add(arc);
    outerArcs.push({ mesh: arc, mat });
  }

  // 3 Authentic Carved Wooden Signal-Code Plaques (`papan_kayu_cat` & `papan_kapur` — ZERO green-white clones!)
  const codeSpecs: Array<{ id: KentonganCodeId; x: number; lines: string[]; style: SignStyle }> = [
    { id: "maling_2", x: -0.92, lines: ["2 KETUK", "• •  MALING"], style: "papan_kayu_cat" },
    { id: "dara_muluk", x: 0.0, lines: ["DARA MULUK", "BERITA DUKA"], style: "papan_kapur" },
    { id: "titir", x: 0.92, lines: ["TITIR CEPAT", "KEBAKARAN!"], style: "seng_jadul" },
  ];
  const plaques: Array<{ id: KentonganCodeId; mesh: THREE.Mesh; glowMat: THREE.MeshBasicMaterial }> = [];
  for (const cs of codeSpecs) {
    const tex = signBoardTex(`hc_cd_${key}_${cs.id}`, cs.lines, {
      w: 384,
      h: 192,
      fontSize: 44,
      weathered: true,
      style: cs.style,
    });
    const backing = new THREE.Mesh(boxGeo(V(cs.x - 0.4, 1.88, -0.18), V(cs.x + 0.4, 2.28, -0.13), 0, true), teakMat);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.36), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }));
    face.position.set(cs.x, 2.08, -0.125);
    face.layers.set(NOINK);
    const glowMat = new THREE.MeshBasicMaterial({ color: "#ffd966", transparent: true, opacity: 0.0, depthWrite: false });
    const glowRing = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.44), glowMat);
    glowRing.position.set(cs.x, 2.08, -0.135);
    glowRing.layers.set(NOINK);
    group.add(backing, face, glowRing);
    plaques.push({ id: cs.id, mesh: face, glowMat });
  }

  const update = (t: number, activeCode: KentonganCodeId) => {
    const speed = activeCode === "titir" ? 4.2 : activeCode === "maling_2" ? 2.4 : activeCode === "dara_muluk" ? 1.5 : 2.0;
    const isUrgent = activeCode === "titir";

    cavityWaves.forEach((cw, idx) => {
      const ph = t * speed * 3.0 + idx * 0.75;
      const sc = 0.72 + Math.abs(Math.sin(ph)) * 0.42;
      cw.mesh.scale.set(sc, sc, 1);
      cw.mat.color.set(isUrgent ? "#ff8252" : idx % 2 === 0 ? "#68c7ff" : "#ffd670");
      cw.mat.opacity = 0.32 + Math.abs(Math.sin(ph)) * 0.45;
    });

    outerArcs.forEach((oa, idx) => {
      const u = (t * speed * 0.45 + idx / outerArcs.length) % 1;
      oa.mesh.position.z = 0.22 + u * 0.56;
      oa.mesh.scale.setScalar(0.62 + u * 1.18);
      oa.mat.color.set(isUrgent ? "#ff9566" : "#ffd97d");
      oa.mat.opacity = Math.sin(u * Math.PI) * 0.24;
    });

    for (const pl of plaques) {
      const on = pl.id === activeCode;
      pl.glowMat.opacity = on ? 0.45 + Math.sin(t * 8) * 0.15 : 0.0;
      pl.mesh.scale.setScalar(on ? 1.07 : 0.96);
    }
  };

  group.userData.collider = { role: "furniture", kind: "helmholtz_cutaway" };
  return { group, update };
}

export interface NasiGorengCartOpts {
  key: string;
  assets: LoadedAssets;
  title?: string;
  subtitle?: string;
  signStyle?: SignStyle;
}

/**
 * Authentic Indonesian Roadside Fried-Rice Cart (`Gerobak Nasi Goreng`, v3.2 Zero-Floating Edition).
 * Features spoked wheels grounded at y=0, LatheGeometry curved stainless wok + glowing stove flame,
 * green 3kg LPG cylinder, `spanduk_warung` cloth banner, and corded enamel hanging lamp!
 */
export function createNasiGorengCartRig(opts: NasiGorengCartOpts): {
  group: THREE.Group;
  setLampOn: (on: boolean) => void;
} {
  const {
    key,
    assets,
    title = "NASI GORENG MAS JOKO",
    subtitle = "PEDAS MANIS • BUKA SENJA",
    signStyle = "spanduk_warung",
  } = opts;
  const group = new THREE.Group();

  const woodMat = makePBRMat({
    key: `ng_wd_${key}`,
    color: "#8a5a34",
    triplet: assets.pbr.brown_planks_05 ? repPBR(assets.pbr.brown_planks_05, 1.5, 1.2) : null,
    roughness: 0.78,
  });
  const bluePaint = makePBRMat({ key: `ng_bl_${key}`, color: "#2e5e7a", roughness: 0.65 });
  const metalMat = makePBRMat({ key: `ng_mt_${key}`, color: "#3b3f45", roughness: 0.42, metalness: 0.65 });
  const chromeMat = makePBRMat({ key: `ng_ch_${key}`, color: "#bfc6ce", roughness: 0.25, metalness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#eaf4f8", transparent: true, opacity: 0.18, roughness: 0.08, depthWrite: false });

  // Grounded Spoked Wheels (radius 0.34 -> axle at y=0.34 so wheels kiss y=0 cleanly!) + Support Legs
  const wheelR = 0.34;
  for (const wx of [-0.72, 0.72]) {
    const wg = new THREE.Group();
    wg.position.set(wx, wheelR, 0.02);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(wheelR - 0.025, 0.026, 8, 20), metalMat);
    tire.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 10), chromeMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(tire, hub);
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, (wheelR - 0.04) * 2, 6), chromeMat);
      sp.rotation.x = (s / 6) * Math.PI;
      wg.add(sp);
    }
    group.add(wg);
  }
  const frontLeg = new THREE.Mesh(boxGeo(V(-0.04, 0, -0.52), V(0.04, 0.46, -0.44), 0, true), woodMat);
  frontLeg.castShadow = true;
  group.add(frontLeg);

  // Main wooden cart body (`y: 0.44..1.08`) + lower LPG shelf + push handles
  const body = new THREE.Mesh(boxGeo(V(-0.68, 0.44, -0.52), V(0.68, 1.06, 0.52), 0, true), bluePaint);
  const counterTop = new THREE.Mesh(boxGeo(V(-0.72, 1.06, -0.56), V(0.72, 1.12, 0.56), 0, true), woodMat);
  body.castShadow = body.receiveShadow = counterTop.castShadow = true;
  group.add(body, counterTop);

  // Iconic green 3kg Indonesian LPG cylinder (`tabung melon`) tucked cleanly beside cart leg on lower bracket
  const lpgMat = makePBRMat({ key: `ng_lp_${key}`, color: "#4f8c4e", roughness: 0.45, metalness: 0.25 });
  const lpg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.28, 14), lpgMat);
  lpg.position.set(-0.42, 0.22, -0.36);
  const lpgNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.09, 10), lpgMat);
  lpgNeck.position.set(-0.42, 0.39, -0.36);
  group.add(lpg, lpgNeck);

  // 4 Corner Posts + Sloped Corrugated Roof Canopy
  for (const px of [-0.66, 0.66]) {
    for (const pz of [-0.48, 0.48]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 1.04, 8), woodMat);
      post.position.set(px, 1.12 + 0.52, pz);
      post.castShadow = true;
      group.add(post);
    }
  }
  const roof = new THREE.Mesh(boxGeo(V(-0.82, 2.14, -0.64), V(0.82, 2.22, 0.64), 0, true), metalMat);
  roof.rotation.x = 0.06;
  roof.castShadow = true;
  group.add(roof);

  // Sculpted LatheGeometry Wok (`wajan`) over glowing gas burner + Condiment Glass Case on right side
  const wokPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.02),
    new THREE.Vector2(0.19, 0.07),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.25, 0.145),
    new THREE.Vector2(0.22, 0.13),
    new THREE.Vector2(0.16, 0.06),
  ];
  const wok = new THREE.Mesh(new THREE.LatheGeometry(wokPts, 18), metalMat);
  wok.position.set(-0.34, 1.16, 0.04);
  const burnerGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 12), new THREE.MeshBasicMaterial({ color: "#55a8ff" }));
  burnerGlow.position.set(-0.34, 1.135, 0.04);
  burnerGlow.layers.set(NOINK);
  // Compact condiment display cabinet (`etalase telur & bumbu`) tucked cleanly to right corner so vendor face is NEVER occluded!
  const caseBox = new THREE.Mesh(boxGeo(V(0.30, 1.12, -0.34), V(0.66, 1.48, 0.26), 0, true), glassMat);
  caseBox.layers.set(NOINK);
  const riceMound = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), makePBRMat({ key: `ng_rc_${key}`, color: "#d49a52", roughness: 0.85 }));
  riceMound.scale.set(1.15, 0.52, 0.95);
  riceMound.position.set(0.48, 1.17, -0.02);
  group.add(wok, burnerGlow, caseBox, riceMound);

  // Authentic Vibrant `spanduk_warung` Cloth Banner wrapped across top front fascia!
  const bannerTex = signBoardTex(`ng_sp_${key}`, [title, subtitle], {
    w: 512,
    h: 160,
    fontSize: 40,
    weathered: true,
    style: signStyle,
  });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.44), new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.86 }));
  banner.position.set(0, 1.92, 0.53);
  banner.layers.set(NOINK);
  group.add(banner);

  // Corded Hanging Enamel Lamp anchored solidly to Cart Roof (ZERO floating bulb!)
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.24, 6), metalMat);
  cord.position.set(-0.18, 2.02, 0.14);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.06, 12), makePBRMat({ key: `ng_sh_${key}`, color: "#b8442e", roughness: 0.4 }));
  shade.position.set(-0.18, 1.90, 0.14);
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffe396" });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), bulbMat);
  bulb.position.set(-0.18, 1.85, 0.14);
  bulb.layers.set(NOINK);
  const pl = new THREE.PointLight("#ffcf80", 2.8, 7.5, 1.5);
  pl.position.set(-0.18, 1.78, 0.18);
  group.add(cord, shade, bulb, pl);

  const setLampOn = (on: boolean) => {
    bulbMat.color.set(on ? "#ffe396" : "#77746d");
    pl.intensity = on ? 2.8 : 0;
  };
  group.userData.collider = { role: "cart", kind: "gerobak_nasgor" };
  return { group, setLampOn };
}
