// Reusable Animated 3D PBR Vehicle Rigs (`BicycleRig`, `MotorbikeRig`) built from scratch for `cinematic_pbr`.
// Each rig exposes spinning wheels, crankset/pedals, emissive lights, distance-to-wheel/pedal phase sync,
// and exact `riderOffset` anchoring so 2D characters in `ride_bike` / `ride_moto` sit naturally on the vehicle.
// ANTI-REPETITION RULE: Always vary `frameCol` / `bodyCol`, `seatCol`, `withBasket` / `plateText`, and scale per episode.
import * as THREE from "three";
import { V3 } from "./camera";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";

export interface AnimatedVehicleRig {
  group: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  crank?: THREE.Group;
  headlampMat: THREE.MeshBasicMaterial;
  /** Syncs wheel spin & crankset rotation directly from real traveled distance (meters) so wheels never slide. */
  setDistance: (meters: number, steerRad?: number) => { phase: number; wheelRad: number };
  /** Toggles headlamp emissive intensity for dusk/night scenes. */
  setLampOn: (on: boolean) => void;
  /** Returns local rider anchor [x, y, z] relative to the vehicle root (aligns 2D rider soles/hip cleanly). */
  getRiderWorldPos: (out?: V3) => V3;
}

export interface BicycleRigOpts {
  key: string;
  frameCol?: string;
  seatCol?: string;
  fenderCol?: string;
  withBasket?: boolean;
  withHeadlamp?: boolean;
  wheelRadius?: number;
}

function makeSpokedWheel(
  radius: number,
  tireTube: number,
  spokes: number,
  tireMat: THREE.Material,
  chromeMat: THREE.Material,
): THREE.Group {
  const wg = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tireTube, 10, 24), tireMat);
  tire.rotation.y = Math.PI / 2;
  tire.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - tireTube * 0.75, tireTube * 0.42, 8, 22), chromeMat);
  rim.rotation.y = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.11, 10), chromeMat);
  hub.rotation.z = Math.PI / 2;
  wg.add(tire, rim, hub);
  for (let i = 0; i < spokes; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, (radius - tireTube) * 1.96, 4), chromeMat);
    sp.rotation.x = (i / spokes) * Math.PI;
    wg.add(sp);
  }
  return wg;
}

function makeTube(a: V3, b: V3, r: number, mat: THREE.Material): THREE.Mesh {
  const pA = new THREE.Vector3(...a);
  const pB = new THREE.Vector3(...b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, pA.distanceTo(pB), 8), mat);
  m.position.copy(pA).add(pB).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pB.clone().sub(pA).normalize());
  m.castShadow = true;
  return m;
}

/**
 * Animated PBR Bicycle Rig (`sepeda ontel / commuter`) facing `+Z` (rear wheel at `-0.56`, front at `+0.56`).
 * Pair with `bodySide(..., { mode: "ride_bike", phase })` placed at `rig.getRiderWorldPos()`.
 */
export function createBicycleRig(opts: BicycleRigOpts): AnimatedVehicleRig {
  const {
    key,
    frameCol = "#2e5446",
    seatCol = "#5c3b24",
    fenderCol = "#26332f",
    withBasket = true,
    withHeadlamp = true,
    wheelRadius = 0.34,
  } = opts;

  const group = new THREE.Group();
  const frameMat = makePBRMat({ key: `br_fr_${key}`, color: frameCol, roughness: 0.44, metalness: 0.48 });
  const fenderMat = makePBRMat({ key: `br_fd_${key}`, color: fenderCol, roughness: 0.5, metalness: 0.38 });
  const chromeMat = makePBRMat({ key: `br_ch_${key}`, color: "#aeb5bc", roughness: 0.28, metalness: 0.8 });
  const tireMat = makePBRMat({ key: `br_tr_${key}`, color: "#1e2024", roughness: 0.88 });
  const seatMat = makePBRMat({ key: `br_st_${key}`, color: seatCol, roughness: 0.72 });
  const basketMat = makePBRMat({ key: `br_bk_${key}`, color: "#967042", roughness: 0.86 });
  const headlampMat = new THREE.MeshBasicMaterial({ color: "#ffe3a3" });

  const wy = wheelRadius + 0.03;
  const rearWheel = makeSpokedWheel(wheelRadius, 0.032, 6, tireMat, chromeMat);
  rearWheel.position.set(0, wy, -0.56);

  const steerGroup = new THREE.Group();
  steerGroup.position.set(0, 0, 0.56);
  const frontWheel = makeSpokedWheel(wheelRadius, 0.032, 6, tireMat, chromeMat);
  frontWheel.position.set(0, wy, 0);
  steerGroup.add(frontWheel);

  // Front fork + handlebars inside steerGroup
  steerGroup.add(
    makeTube([-0.055, wy, 0], [-0.025, 0.82, -0.14], 0.015, frameMat),
    makeTube([0.055, wy, 0], [0.025, 0.82, -0.14], 0.015, frameMat),
    makeTube([0, 0.78, -0.14], [0, 1.02, -0.19], 0.017, chromeMat),
  );
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8), chromeMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.02, -0.19);
  steerGroup.add(bar);
  for (const s of [-1, 1]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), tireMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(s * 0.24, 1.02, -0.19);
    steerGroup.add(grip);
  }
  if (withBasket) {
    const basket = new THREE.Mesh(boxGeo(V(-0.16, 0.7, -0.05), V(0.16, 0.93, 0.18), 0, true), basketMat);
    basket.castShadow = true;
    steerGroup.add(basket);
  }
  if (withHeadlamp) {
    const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.09, 10), chromeMat);
    lampBody.rotation.x = Math.PI / 2;
    lampBody.position.set(0, 0.74, 0.14);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), headlampMat);
    lens.position.set(0, 0.74, 0.186);
    lens.layers.set(NOINK);
    steerGroup.add(lampBody, lens);
  }

  // Main diamond frame
  group.add(
    rearWheel,
    steerGroup,
    makeTube([0, wy, -0.56], [0, 0.82, -0.16], 0.017, frameMat),
    makeTube([0, wy, -0.56], [0, wy, -0.06], 0.016, frameMat),
    makeTube([0, wy, -0.06], [0, 0.86, -0.16], 0.018, frameMat),
    makeTube([0, wy, -0.06], [0, 0.8, 0.42], 0.019, frameMat),
    makeTube([0, 0.82, -0.16], [0, 0.82, 0.42], 0.017, frameMat),
  );

  // Rear fender + luggage rack + saddle
  const fender = new THREE.Mesh(new THREE.TorusGeometry(wheelRadius + 0.045, 0.02, 6, 16, Math.PI * 0.75), fenderMat);
  fender.rotation.set(0, Math.PI / 2, Math.PI * 0.15);
  fender.position.set(0, wy, -0.56);
  const saddle = new THREE.Mesh(boxGeo(V(-0.09, 0.86, -0.28), V(0.09, 0.94, -0.06), 0, true), seatMat);
  const rearRack = new THREE.Mesh(boxGeo(V(-0.11, 0.74, -0.72), V(0.11, 0.78, -0.28), 0, true), chromeMat);
  saddle.castShadow = rearRack.castShadow = true;
  group.add(fender, saddle, rearRack);

  // Rotating crankset + dual pedals
  const crank = new THREE.Group();
  crank.position.set(0, wy, -0.06);
  const sprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.016, 14), chromeMat);
  sprocket.rotation.z = Math.PI / 2;
  sprocket.position.set(0.05, 0, 0);
  crank.add(sprocket);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.16, 0.022), chromeMat);
    arm.position.set(s * 0.075, s * 0.07, 0);
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 0.06), tireMat);
    pedal.position.set(s * 0.115, s * 0.145, 0);
    crank.add(arm, pedal);
  }
  group.add(crank);

  const circumference = 2 * Math.PI * wheelRadius;
  const setDistance = (meters: number, steerRad = 0) => {
    const wheelRad = meters / Math.max(0.1, wheelRadius);
    frontWheel.rotation.x = wheelRad;
    rearWheel.rotation.x = wheelRad;
    crank.rotation.x = wheelRad * 0.85;
    steerGroup.rotation.y = Math.max(-0.45, Math.min(0.45, steerRad));
    return { phase: (meters / Math.max(0.4, circumference)) * 0.85, wheelRad };
  };

  const setLampOn = (on: boolean) => {
    headlampMat.color.set(on ? "#ffe8a6" : "#807c70");
  };

  const getRiderWorldPos = (out?: V3): V3 => {
    const wp = new THREE.Vector3(0, 0.14, -0.14);
    group.localToWorld(wp);
    const res: V3 = [wp.x, wp.y, wp.z];
    if (out) {
      out[0] = res[0];
      out[1] = res[1];
      out[2] = res[2];
    }
    return res;
  };

  return { group, frontWheel, rearWheel, crank, headlampMat, setDistance, setLampOn, getRiderWorldPos };
}

export interface MotorbikeRigOpts {
  key: string;
  bodyCol?: string;
  accentCol?: string;
  seatCol?: string;
  plateText?: string;
}

/**
 * Animated PBR Indonesian Commuter Motorbike (`motor bebek / matic`) facing `+Z`.
 * Pair with `bodySide(..., { mode: "ride_moto" })` placed at `rig.getRiderWorldPos()`.
 */
export function createMotorbikeRig(opts: MotorbikeRigOpts): AnimatedVehicleRig {
  const {
    key,
    bodyCol = "#a8382c",
    accentCol = "#262a30",
    seatCol = "#1f2024",
    plateText = "B 4712 KPG",
  } = opts;

  const group = new THREE.Group();
  const bodyMat = makePBRMat({ key: `mr_bd_${key}`, color: bodyCol, roughness: 0.34, metalness: 0.32 });
  const darkMat = makePBRMat({ key: `mr_dk_${key}`, color: accentCol, roughness: 0.62, metalness: 0.25 });
  const chromeMat = makePBRMat({ key: `mr_ch_${key}`, color: "#b6bcc2", roughness: 0.26, metalness: 0.82 });
  const tireMat = makePBRMat({ key: `mr_tr_${key}`, color: "#1c1e22", roughness: 0.9 });
  const seatMat = makePBRMat({ key: `mr_st_${key}`, color: seatCol, roughness: 0.78 });
  const headlampMat = new THREE.MeshBasicMaterial({ color: "#fff1c2" });
  const tailMat = new THREE.MeshBasicMaterial({ color: "#e6392e" });

  const wheelR = 0.28;
  const wy = wheelR + 0.04;
  const rearWheel = makeSpokedWheel(wheelR, 0.052, 5, tireMat, darkMat);
  rearWheel.position.set(0, wy, -0.62);

  const steerGroup = new THREE.Group();
  steerGroup.position.set(0, 0, 0.62);
  const frontWheel = makeSpokedWheel(wheelR, 0.05, 5, tireMat, darkMat);
  frontWheel.position.set(0, wy, 0);
  steerGroup.add(frontWheel);

  // Front leg shield + handlebar cowl + mirrors + glowing headlamp
  const shield = new THREE.Mesh(boxGeo(V(-0.22, 0.42, -0.22), V(0.22, 0.96, -0.02), 0, true), bodyMat);
  const cowl = new THREE.Mesh(boxGeo(V(-0.24, 0.96, -0.22), V(0.24, 1.14, -0.04), 0, true), bodyMat);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 8), darkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.05, -0.14);
  const headlamp = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), headlampMat);
  headlamp.position.set(0, 1.04, -0.036);
  headlamp.layers.set(NOINK);
  shield.castShadow = cowl.castShadow = true;
  steerGroup.add(shield, cowl, bar, headlamp);

  for (const s of [-1, 1]) {
    steerGroup.add(makeTube([s * 0.22, 1.06, -0.14], [s * 0.37, 1.14, -0.12], 0.008, chromeMat));
    const mir = new THREE.Mesh(boxGeo(V(s * 0.33, 1.12, -0.15), V(s * 0.44, 1.19, -0.11), 0, true), darkMat);
    steerGroup.add(mir);
  }

  // Floorboard, rear body fairing, seat, exhaust pipe, rear license plate & taillight
  const floor = new THREE.Mesh(boxGeo(V(-0.22, 0.24, -0.34), V(0.22, 0.36, 0.42), 0, true), darkMat);
  const rearBody = new THREE.Mesh(boxGeo(V(-0.21, 0.44, -0.84), V(0.21, 0.78, -0.12), 0, true), bodyMat);
  const seat = new THREE.Mesh(boxGeo(V(-0.18, 0.76, -0.78), V(0.18, 0.89, -0.12), 0, true), seatMat);
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.62, 10), chromeMat);
  muffler.rotation.x = Math.PI / 2 - 0.14;
  muffler.position.set(0.24, 0.36, -0.54);
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), tailMat);
  tail.rotation.y = Math.PI;
  tail.position.set(0, 0.72, -0.845);
  tail.layers.set(NOINK);

  const plateTex = signBoardTex(`plate_${key}`, [plateText], {
    w: 256,
    h: 112,
    bg: "#1c1f24",
    textCol: "#f2f0e6",
    fontSize: 38,
    weathered: false,
  });
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.095),
    new THREE.MeshBasicMaterial({ map: plateTex }),
  );
  plate.rotation.y = Math.PI;
  plate.position.set(0, 0.56, -0.848);
  floor.castShadow = rearBody.castShadow = seat.castShadow = muffler.castShadow = true;

  group.add(rearWheel, steerGroup, floor, rearBody, seat, muffler, tail, plate);

  const setDistance = (meters: number, steerRad = 0) => {
    const wheelRad = meters / Math.max(0.1, wheelR);
    frontWheel.rotation.x = wheelRad;
    rearWheel.rotation.x = wheelRad;
    steerGroup.rotation.y = Math.max(-0.4, Math.min(0.4, steerRad));
    return { phase: meters / (2 * Math.PI * wheelR), wheelRad };
  };

  const setLampOn = (on: boolean) => {
    headlampMat.color.set(on ? "#fff1c2" : "#9c9888");
    tailMat.color.set(on ? "#ff3b2f" : "#6e2622");
  };

  const getRiderWorldPos = (out?: V3): V3 => {
    const wp = new THREE.Vector3(0, 0.16, -0.26);
    group.localToWorld(wp);
    const res: V3 = [wp.x, wp.y, wp.z];
    if (out) {
      out[0] = res[0];
      out[1] = res[1];
      out[2] = res[2];
    }
    return res;
  };

  return { group, frontWheel, rearWheel, headlampMat, setDistance, setLampOn, getRiderWorldPos };
}
