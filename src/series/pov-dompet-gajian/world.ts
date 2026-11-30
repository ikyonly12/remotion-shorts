// 3D Toon World & Cast choreography for "POV Dompet Kulit Pas Tanggal Gajian".
// Uses modular src/core/ primitives with unique palette, tiled warung/cafe alley, ATM corner,
// overhead neon string-lights, floating dust motes, animated banknotes, and custom 2D-in-3D actors.
import * as THREE from "three";
import { StoryWorld } from "../../core/ShortComposition";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, stageScene } from "../../core/cast";
import { bodyFront, bodySide, fxBurst, fxSparkle, Outfit } from "../../core/toon";
import { createDustMotes, createCatenaryCable, DustHandle } from "../../core/atmosphere";
import { concreteAlleyHD, plasterWallHD, signBoardTex, tileWallHD } from "../../core/textures";
import { facade, rep, roof } from "../../core/paint";
import { twoTone } from "../../core/shade";
import { createSkyRig, applyShotLighting, SkyRig } from "../../core/worldHelpers";
import { NOINK } from "../../core/ink";
import {
  Batch,
  V,
  addBush,
  addStreetPole,
  addTree,
  boxGeo,
  createAtmBooth,
  createCafeTable,
  createCar,
  createSignPost,
  createStreetCart,
  createWallet,
  makeToonMat,
  quad,
} from "../../core/props";
import { ATM_POS, BUDI_ATM_POS, FPS, SHOTS, WALLET_ON_TABLE, camAt } from "./story";
import { V3, clamp01 } from "../../core/camera";

const lam = (opts: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(opts));

const BUDI_OUTFIT: Outfit = {
  jacket: "#3568a6",
  pants: "#544134",
  boots: "#261c19",
  skin: "#f3c79e",
  hair: "#1f1b24",
  hairStyle: "sidepart",
  hat: "hair",
  pattern: "plaid",
  patternCol: "rgba(255,255,255,0.22)",
  collar: "#e8eef5",
  belt: "#2e241f",
};

const KASIR_OUTFIT: Outfit = {
  jacket: "#f5efe6",
  pants: "#2b303a",
  boots: "#241d20",
  skin: "#ffe2c2",
  hair: "#2b1d20",
  hairStyle: "bob",
  hat: "hair",
  apron: "#2b7a57",
  collar: "#ffffff",
  glasses: "round",
};

const TEMAN_A: Outfit = {
  jacket: "#d4733b",
  pants: "#323c52",
  boots: "#241b1c",
  skin: "#e9be96",
  hair: "#1f1b24",
  hairStyle: "short",
  hat: "cap",
  hatCol: "#c84638",
  pattern: "parang",
  patternCol: "rgba(255,244,210,0.34)",
};

const TEMAN_B: Outfit = {
  jacket: "#4f8f7b",
  pants: "#3a3538",
  boots: "#221e20",
  skin: "#c99067",
  hair: "#241718",
  hairStyle: "wavy",
  hat: "hair",
  pattern: "dots",
  patternCol: "rgba(255,248,224,0.32)",
};

export function createDompetWorld(): StoryWorld {
  const root = new THREE.Group();
  const rig: SkyRig = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const batch = new Batch();

  // ---- Ground: weathered concrete sidewalk + asphalt street + tiled cafe patio ----
  const alleyMat = lam({ map: rep(concreteAlleyHD("dompetAlley", "#a89d8b"), 8, 8) });
  const roadMat = lam({ map: rep(concreteAlleyHD("dompetRoad", "#545862"), 10, 4) });
  const patioMat = lam({ map: rep(tileWallHD("cafePatio", { bg: "#dfd0b8", line: "#8a5a3c", dot: "#d9a441", band: "#6e4228", cols: 6, rows: 6 }), 3, 3) });
  const curbMat = lam({ color: "#b6aa96" });

  batch.add(quad(V(-32, 0, -28), V(32, 0, -28), V(32, 0, 3.2), V(-32, 0, 3.2), 1, 1), alleyMat);
  batch.add(quad(V(-32, -0.08, 3.2), V(32, -0.08, 3.2), V(32, -0.08, 16), V(-32, -0.08, 16), 1, 1), roadMat);
  batch.add(boxGeo(V(-32, -0.08, 3.0), V(32, 0.04, 3.25), 2, false), curbMat);
  batch.add(quad(V(-2.2, 0.01, -2.5), V(2.4, 0.01, -2.5), V(2.4, 0.01, 2.2), V(-2.2, 0.01, 2.2), 1, 1), patioMat);

  // ---- Shophouses & Warung / Kafe Neon background architecture ----
  const cafeFac = lam({ map: facade("cafe_fac", 9, 6.2, { wall: "#e2cfb3", shutter: "#2b6e57", door: true, timber: true }) });
  const sideFac = lam({ map: plasterWallHD("shophouse_l", "#cfa988", "#8b5c42") });
  const brickFac = lam({ map: facade("shophouse_r", 8, 6.2, { wall: "#c98b6b", shutter: "#365475", door: false, brick: true }) });
  const roofMatA = lam({ map: rep(roof("#a64438"), 4, 2) });
  const roofMatB = lam({ map: rep(roof("#3f607d"), 4, 2) });

  // Main Cafe building behind terrace
  batch.add(boxGeo(V(-1.5, 0, -9.2), V(7.5, 6.2, -3.8), 0, true), cafeFac);
  batch.add(boxGeo(V(-1.8, 6.2, -9.5), V(7.8, 7.1, -3.4), 2, true), roofMatA);
  // Left & Right neighboring shophouses
  batch.add(boxGeo(V(-12.5, 0, -10.5), V(-5.6, 5.8, -4.6), 2, true), sideFac);
  batch.add(boxGeo(V(-12.8, 5.8, -10.8), V(-5.3, 6.6, -4.3), 2, true), roofMatB);
  batch.add(boxGeo(V(8.2, 0, -10.2), V(16.0, 6.2, -4.0), 0, true), brickFac);
  batch.add(boxGeo(V(7.9, 6.2, -10.5), V(16.3, 7.0, -3.7), 2, true), roofMatB);

  // Greenery & street poles
  addTree(batch, -8.5, 0, 1.4, 1.1, "#4e9444", "#6e4830");
  addTree(batch, 9.2, 0, 1.2, 1.15, "#59a148", "#744e34");
  addTree(batch, -13.5, 0, -2.5, 1.3, "#468a40");
  addBush(batch, -5.8, 0, -3.2, 0.85, "#4d9142");
  addBush(batch, 4.6, 0, -3.3, 0.9, "#5ca34e");
  addStreetPole(batch, root, -6.4, 0, 2.6, { height: 5.4, armDir: 1, lit: true });
  addStreetPole(batch, root, 6.4, 0, 2.6, { height: 5.4, armDir: -1, lit: true });
  batch.build(root);

  // Neon Cafe sign + Menu signboard + ATM kiosk + Bistro table + Street cart + Car
  const neonSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.9),
    new THREE.MeshBasicMaterial({
      map: signBoardTex("kopi_neon", ["KOPI NEON", "BUKA 24 JAM"], {
        bg: "#1f1930",
        border: "#ff9b42",
        accentBg: "#d63b64",
        accentCol: "#fff4d2",
        textCol: "#7df9ff",
        fontSize: 64,
      }),
    }),
  );
  neonSign.position.set(2.8, 3.65, -3.77);
  neonSign.layers.set(NOINK);
  root.add(neonSign);

  const cafeTable = createCafeTable({ woodCol: "#9c6239", cupCol: "#f5efe2", scale: 1.0 });
  cafeTable.position.set(0, 0, 0);
  root.add(cafeTable);

  const atm = createAtmBooth({ label: "ATM 24 JAM", shellCol: "#295594", accentCol: "#f2b830" });
  atm.position.set(ATM_POS[0], ATM_POS[1], ATM_POS[2]);
  atm.rotation.y = 0.38;
  root.add(atm);

  const cart = createStreetCart({ key: "kopi_gerobak", title: "KOPI SUSU", subtitle: "PROMO GAJIAN", bodyCol: "#276953", roofCol: "#d95b38" });
  cart.position.set(4.1, 0, -1.6);
  cart.rotation.y = -0.35;
  root.add(cart);

  const signPromo = createSignPost("promo_gajian", ["DISKON", "GAJIAN 50%"], {
    w: 1.25,
    h: 0.72,
    postH: 1.15,
    bg: "#fff3d1",
    accentBg: "#c9322c",
    fontSize: 54,
  });
  signPromo.position.set(3.25, 0, -2.95);
  signPromo.rotation.y = -0.32;
  root.add(signPromo);

  const parkedCar = createCar({ bodyCol: "#3e628f", plate: "D 25 PAY", scale: 0.92 });
  parkedCar.position.set(-4.6, 0, 5.2);
  parkedCar.rotation.y = Math.PI / 2;
  root.add(parkedCar);

  // Overhead festive cafe string lights + ambient floating dust motes
  createCatenaryCable(root, [-6.4, 4.9, 2.5], [6.4, 4.9, 2.5], {
    sag: 0.65,
    bulbs: 9,
    bulbColor: "#ffdf8e",
    bulbIntensity: 2.3,
  });
  createCatenaryCable(root, [-1.5, 3.8, -3.7], [6.2, 4.6, 2.4], {
    sag: 0.45,
    bulbs: 7,
    bulbColor: "#ffa5c8",
    bulbIntensity: 2.1,
  });
  const dust: DustHandle = createDustMotes(root, 44, { x: [-5, 5], y: [0.6, 3.2], z: [-4, 3] }, { size: 0.12, opacity: 0.55 });

  // ---- Hero POV Props: Fat Wallet vs Thin Wallet + Flying Red Bills ----
  const walletFat = createWallet({
    leatherCol: "#703c22",
    innerCol: "#442111",
    accentCol: "#e8c45a",
    billCol: "#e85468",
    billCount: 6,
    hasReceipt: false,
    scale: 0.42,
  });
  walletFat.position.set(WALLET_ON_TABLE[0], WALLET_ON_TABLE[1], WALLET_ON_TABLE[2]);
  walletFat.rotation.y = 0.28;
  root.add(walletFat);

  const walletThin = createWallet({
    leatherCol: "#703c22",
    innerCol: "#442111",
    accentCol: "#a88844",
    billCount: 0,
    hasReceipt: true,
    scale: 0.42,
  });
  walletThin.position.set(WALLET_ON_TABLE[0], WALLET_ON_TABLE[1], WALLET_ON_TABLE[2]);
  walletThin.rotation.y = -0.18;
  root.add(walletThin);

  // Flying Rp100k banknotes for Shot 7 & 8
  const billMat = makeToonMat("#e85468");
  const flyingBills: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.14), billMat);
    m.castShadow = true;
    m.visible = false;
    root.add(m);
    flyingBills.push(m);
  }

  // ---- 2D-in-3D Character & FX Pool ----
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
      hideClouds: shot.light === "night" || shot.light === "moody",
    });

    dust.update(t);
    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const blinkBudi = blinkAt(t, 1, FPS);
    const blinkKasir = blinkAt(t, 2, FPS);

    // Determine fat vs thin wallet visibility & subtle micro-animation
    const showFat = shotId === 1 || shotId === 8;
    const showThin = shotId === 2 || shotId === 9 || shotId === 10;
    walletFat.visible = showFat;
    walletThin.visible = showThin;
    if (showFat) {
      walletFat.position.y = WALLET_ON_TABLE[1] + (shotId === 8 ? Math.abs(Math.sin(t * 14)) * 0.025 : 0);
      walletFat.rotation.y = 0.28 + Math.sin(t * 2.2) * 0.06;
    }

    // Flying banknotes in Shot 7 & 8
    flyingBills.forEach((b, i) => {
      if (shotId === 7 || shotId === 8) {
        const phase = ((t - 27.9 + i * 0.45) % 2.2) / 2.2;
        const u = clamp01(phase);
        b.visible = u > 0.02 && u < 0.96;
        b.position.set(
          WALLET_ON_TABLE[0] + Math.sin(t * 3.5 + i * 1.4) * 0.28,
          WALLET_ON_TABLE[1] + 0.14 + u * 1.15,
          WALLET_ON_TABLE[2] + Math.cos(t * 2.8 + i * 1.7) * 0.22,
        );
        b.rotation.set(Math.sin(t * 6 + i) * 0.4, t * 2.2 + i, Math.cos(t * 5 + i) * 0.35);
      } else {
        b.visible = false;
      }
    });

    // Assemble actors & FX cards per shot
    const actors: Parameters<typeof stageScene>[6] = [];
    const fxs: Parameters<typeof stageScene>[7] = [];

    if (shotId === 1) {
      fxs.push({
        key: `sparkle_${Math.floor((t * 12) % 10)}`,
        cw: 300,
        ch: 300,
        draw: (p) => fxSparkle(p, (t * 1.1) % 1),
        x: WALLET_ON_TABLE[0] + 0.12,
        y: WALLET_ON_TABLE[1] + 0.34,
        z: WALLET_ON_TABLE[2] - 0.08,
        w: 0.45,
        h: 0.45,
      });
    } else if (shotId === 3 || shotId === 4) {
      const proud = t >= 14.5;
      actors.push({
        key: `budi_atm_${proud ? 1 : 0}_${blinkBudi}`,
        draw: (p) =>
          bodyFront(p, BUDI_OUTFIT, {
            expr: proud ? "grin" : "smile",
            mode: "stand",
            blink: blinkBudi,
            prop: { kind: "money" },
            lift: proud ? 120 : 75,
            light: lAng,
            seed: 11,
          }),
        x: BUDI_ATM_POS[0],
        y: 0,
        z: BUDI_ATM_POS[2],
      });
      if (proud) {
        fxs.push({
          key: `spark_atm_${Math.floor((t * 10) % 8)}`,
          cw: 300,
          ch: 300,
          draw: (p) => fxSparkle(p, ((t - 14.5) * 1.2) % 1, "#ffe88a"),
          x: BUDI_ATM_POS[0] + 0.58,
          y: 1.85,
          z: BUDI_ATM_POS[2] + 0.18,
          w: 0.42,
          h: 0.42,
        });
      }
    } else if (shotId === 5) {
      const walkU = clamp01((frame - 552) / 108);
      actors.push({
        key: `budi_walk_${Math.floor((t * 18) % 18)}_${blinkBudi}`,
        draw: (p) =>
          bodySide(p, BUDI_OUTFIT, {
            phase: (t * 1.35) % 1,
            expr: "smile_closed",
            mode: "walk",
            blink: blinkBudi,
            light: lAng,
            seed: 11,
          }),
        x: -1.6 + walkU * 1.85,
        y: 0,
        z: -1.45,
      });
      actors.push({
        key: `kasir_wait_${blinkKasir}`,
        draw: (p) =>
          bodyFront(p, KASIR_OUTFIT, {
            expr: "smile",
            mode: "stand",
            blink: blinkKasir,
            prop: { kind: "coffee" },
            light: lAng,
            seed: 21,
          }),
        x: 2.35,
        y: 0,
        z: -1.85,
      });
    } else if (shotId === 6) {
      const isCashierTalk = t >= 24.7;
      actors.push({
        key: `budi_cafe_${isCashierTalk ? "a" : "b"}_${blinkBudi}`,
        draw: (p) =>
          bodyFront(p, BUDI_OUTFIT, {
            expr: isCashierTalk ? "grin" : "smug",
            mode: "stand",
            blink: blinkBudi,
            prop: { kind: "coffee" },
            facing: 1,
            light: lAng,
            seed: 11,
          }),
        x: -0.55,
        y: 0,
        z: -1.35,
      });
      actors.push({
        key: `kasir_cafe_${isCashierTalk ? "talk" : "idle"}_${blinkKasir}`,
        draw: (p) =>
          bodyFront(p, KASIR_OUTFIT, {
            expr: isCashierTalk ? "laugh" : "smile",
            mode: "stand",
            blink: blinkKasir,
            prop: { kind: "phone" },
            facing: -1,
            light: lAng,
            seed: 21,
          }),
        x: 1.55,
        y: 0,
        z: -1.65,
      });
    } else if (shotId === 7) {
      actors.push({
        key: `budi_party_${blinkBudi}`,
        draw: (p) =>
          bodyFront(p, BUDI_OUTFIT, {
            expr: "laugh",
            mode: "stand",
            blink: blinkBudi,
            prop: { kind: "money" },
            lift: 130,
            light: lAng,
            seed: 11,
          }),
        x: -0.65,
        y: 0,
        z: -1.15,
      });
      actors.push({
        key: `temanA_${blinkBudi}`,
        draw: (p) =>
          bodyFront(p, TEMAN_A, {
            expr: "grin",
            mode: "stand",
            blink: blinkBudi,
            prop: { kind: "coffee" },
            facing: 1,
            light: lAng,
            seed: 31,
          }),
        x: 0.95,
        y: 0,
        z: -1.25,
      });
      actors.push({
        key: `temanB_${blinkKasir}`,
        draw: (p) =>
          bodyFront(p, TEMAN_B, {
            expr: "relief_open",
            mode: "stand",
            blink: blinkKasir,
            facing: -1,
            light: lAng,
            seed: 41,
          }),
        x: 1.75,
        y: 0,
        z: -0.75,
      });
      fxs.push({
        key: `burst_spend_${Math.floor((t * 10) % 8)}`,
        cw: 500,
        ch: 500,
        draw: (p) => fxBurst(p, (t * 1.4) % 1, "#ffe082", 10),
        x: 0.15,
        y: 2.28,
        z: -0.55,
        w: 0.56,
        h: 0.56,
      });
    } else if (shotId === 9) {
      actors.push({
        key: `budi_think_${blinkBudi}`,
        draw: (p) =>
          bodyFront(p, BUDI_OUTFIT, {
            expr: "nervous",
            mode: "stand",
            blink: blinkBudi,
            prop: { kind: "phone" },
            headTilt: -6,
            light: lAng,
            seed: 11,
          }),
        x: -0.95,
        y: 0,
        z: -1.15,
      });
    } else if (shotId === 10 && t >= 56.5) {
      const shocked = t < 61.0;
      actors.push({
        key: `budi_shock_${shocked ? 1 : 0}_${blinkBudi}`,
        draw: (p) =>
          bodyFront(p, BUDI_OUTFIT, {
            expr: shocked ? "shock" : "pained",
            mode: "stand",
            blink: blinkBudi,
            prop: { kind: "coffee" },
            shockLines: shocked,
            light: lAng,
            seed: 11,
          }),
        x: -0.75,
        y: 0,
        z: -1.15,
      });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light, actors, fxs);
    return camSpec.look;
  };

  return { root, update };
}
