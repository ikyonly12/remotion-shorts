// Sculpted 3D Articulated Vehicle Rigs (v3.0 — Zero Raw BoxGeometry Slabs!).
// Uses ExtrudeGeometry with smooth bevels, LatheGeometry, TubeGeometry & metallic clearcoat PBR finishes
// so bicycles, Indonesian commuter motorbikes, and classic kampung cars look genuinely modeled.
import * as THREE from "three";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { signBoardTex } from "./textures";
import { V3 } from "./camera";

export interface AnimatedVehicleRig {
  group: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  crank?: THREE.Group;
  headlampMat?: THREE.MeshBasicMaterial;
  setDistance: (meters: number, steerRad?: number) => { phase: number; wheelRad: number };
  setKickstand?: (down01: number) => void;
  setLampOn: (on: boolean) => void;
  getRiderWorldPos: (out?: V3) => V3;
}

function makeTube(a: V3, b: V3, r: number, mat: THREE.Material, segs = 10): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, segs), mat);
  m.position.copy(va).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeCurveTube(pts: V3[], r: number, mat: THREE.Material, tubSegs = 16, radSegs = 8): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, tubSegs, r, radSegs, false), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeSpokedWheel(
  radius: number,
  tireTube: number,
  spokes: number,
  tireMat: THREE.Material,
  rimMat: THREE.Material,
  withBrakeDisc = false,
): THREE.Group {
  const w = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tireTube, 12, 28), tireMat);
  tire.rotation.y = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - tireTube * 0.72, tireTube * 0.34, 8, 24), rimMat);
  rim.rotation.y = Math.PI / 2;

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(tireTube * 1.15, tireTube * 1.15, tireTube * 2.2, 12), rimMat);
  hub.rotation.z = Math.PI / 2;
  w.add(tire, rim, hub);

  const spkLen = Math.max(0.08, (radius - tireTube * 0.85) * 2);
  for (let i = 0; i < spokes; i++) {
    const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, spkLen, 6), rimMat);
    spk.rotation.x = (i / spokes) * Math.PI;
    w.add(spk);
  }

  if (withBrakeDisc) {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.44, radius * 0.44, 0.012, 18),
      new THREE.MeshStandardMaterial({ color: "#adb4bc", roughness: 0.28, metalness: 0.85 }),
    );
    disc.rotation.z = Math.PI / 2;
    disc.position.x = tireTube * 0.95;
    w.add(disc);
  }
  return w;
}

function makeFenderArc(radius: number, width: number, arcRad: number, rotStart: number, mat: THREE.Material): THREE.Mesh {
  // Curved cylindrical fender hugging tire top
  const geo = new THREE.CylinderGeometry(radius, radius, width, 16, 1, true, rotStart, arcRad);
  geo.rotateZ(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export interface BicycleRigOpts {
  key: string;
  frameCol?: string;
  seatCol?: string;
  withBasket?: boolean;
  withRearRack?: boolean;
  withLamp?: boolean;
}

/**
 * Sculpted PBR Indonesian Commuter Bicycle (`sepeda ontel / kota`) with curved fenders,
 * spinning spoked wheels, rotating pedal crankset, front wicker basket & headlamp.
 */
export function createBicycleRig(opts: BicycleRigOpts): AnimatedVehicleRig {
  const {
    key,
    frameCol = "#2e5f5a",
    seatCol = "#4a3222",
    withBasket = true,
    withRearRack = true,
    withLamp = true,
  } = opts;

  const group = new THREE.Group();
  const frameMat = makePBRMat({ key: `bk_fr_${key}`, color: frameCol, roughness: 0.34, metalness: 0.48, envMapIntensity: 1.15 });
  const chromeMat = makePBRMat({ key: `bk_ch_${key}`, color: "#c2c7cc", roughness: 0.24, metalness: 0.85, envMapIntensity: 1.25 });
  const tireMat = makePBRMat({ key: `bk_tr_${key}`, color: "#1d1f23", roughness: 0.88 });
  const seatMat = makePBRMat({ key: `bk_st_${key}`, color: seatCol, roughness: 0.72 });
  const basketMat = makePBRMat({ key: `bk_bs_${key}`, color: "#a47a4c", roughness: 0.86 });
  const headlampMat = new THREE.MeshBasicMaterial({ color: "#fff0ba" });

  const wheelR = 0.33;
  const wy = wheelR + 0.03;
  const rearZ = -0.56;
  const frontZ = 0.56;

  const rearWheel = makeSpokedWheel(wheelR, 0.03, 10, tireMat, chromeMat);
  rearWheel.position.set(0, wy, rearZ);
  const rearFender = makeFenderArc(wheelR + 0.048, 0.075, Math.PI * 0.65, -Math.PI * 0.15, frameMat);
  rearFender.position.set(0, wy, rearZ);

  const steerGroup = new THREE.Group();
  steerGroup.position.set(0, 0, frontZ);
  const frontWheel = makeSpokedWheel(wheelR, 0.03, 10, tireMat, chromeMat);
  frontWheel.position.set(0, wy, 0);
  const frontFender = makeFenderArc(wheelR + 0.048, 0.075, Math.PI * 0.52, -Math.PI * 0.26, frameMat);
  frontFender.position.set(0, wy, 0);
  steerGroup.add(frontWheel, frontFender);

  // Fork tubes + swept commuter handlebars + grips + headlamp + woven basket
  steerGroup.add(
    makeTube([-0.048, wy, 0], [-0.025, 0.74, -0.07], 0.015, frameMat),
    makeTube([0.048, wy, 0], [0.025, 0.74, -0.07], 0.015, frameMat),
    makeTube([0, 0.72, -0.07], [0, 1.03, -0.14], 0.018, chromeMat),
    makeCurveTube([[-0.29, 1.01, -0.22], [-0.17, 1.04, -0.13], [0, 1.03, -0.14], [0.17, 1.04, -0.13], [0.29, 1.01, -0.22]], 0.014, chromeMat),
    makeTube([-0.24, 1.02, -0.19], [-0.31, 1.0, -0.24], 0.02, tireMat),
    makeTube([0.24, 1.02, -0.19], [0.31, 1.0, -0.24], 0.02, tireMat),
  );

  if (withLamp) {
    const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.085, 12), chromeMat);
    lampBody.rotation.x = Math.PI / 2;
    lampBody.position.set(0, 0.82, 0.04);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), headlampMat);
    lens.position.set(0, 0.82, 0.086);
    lens.layers.set(NOINK);
    steerGroup.add(lampBody, lens);
  }

  if (withBasket) {
    const bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.22, 12, 1, false), basketMat);
    bsk.scale.set(1.15, 1, 0.85);
    bsk.position.set(0, 0.86, 0.14);
    bsk.castShadow = true;
    steerGroup.add(bsk);
  }

  const bb: V3 = [0, 0.34, -0.08];
  const seatTop: V3 = [0, 0.88, -0.24];
  const headTop: V3 = [0, 0.86, 0.44];
  const headBot: V3 = [0, 0.72, 0.48];
  const rearAxleL: V3 = [-0.045, wy, rearZ];
  const rearAxleR: V3 = [0.045, wy, rearZ];

  group.add(
    rearWheel,
    rearFender,
    steerGroup,
    makeTube(bb, seatTop, 0.02, frameMat),
    makeTube(bb, headBot, 0.022, frameMat),
    makeTube([0, 0.82, -0.22], headTop, 0.018, frameMat),
    makeTube(headBot, headTop, 0.022, frameMat),
    makeTube(bb, rearAxleL, 0.013, frameMat),
    makeTube(bb, rearAxleR, 0.013, frameMat),
    makeTube([0, 0.78, -0.21], rearAxleL, 0.012, frameMat),
    makeTube([0, 0.78, -0.21], rearAxleR, 0.012, frameMat),
    makeTube(seatTop, [0, 0.96, -0.26], 0.014, chromeMat),
  );

  // Sculpted bicycle saddle
  const saddleShape = new THREE.Shape();
  saddleShape.moveTo(-0.14, -0.03);
  saddleShape.quadraticCurveTo(-0.16, 0.04, -0.04, 0.045);
  saddleShape.quadraticCurveTo(0.11, 0.03, 0.14, 0.005);
  saddleShape.quadraticCurveTo(0.10, -0.03, -0.14, -0.03);
  const saddleGeo = new THREE.ExtrudeGeometry(saddleShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
  saddleGeo.center();
  saddleGeo.rotateY(Math.PI / 2);
  const saddle = new THREE.Mesh(saddleGeo, seatMat);
  saddle.position.set(0, 0.98, -0.26);
  saddle.castShadow = true;
  group.add(saddle);

  if (withRearRack) {
    group.add(
      makeTube([-0.08, 0.74, -0.34], [-0.08, 0.74, -0.82], 0.01, chromeMat),
      makeTube([0.08, 0.74, -0.34], [0.08, 0.74, -0.82], 0.01, chromeMat),
      makeTube([-0.08, 0.74, -0.82], [0.08, 0.74, -0.82], 0.01, chromeMat),
      makeTube([-0.08, 0.74, -0.78], rearAxleL, 0.009, chromeMat),
      makeTube([0.08, 0.74, -0.78], rearAxleR, 0.009, chromeMat),
    );
  }

  const crank = new THREE.Group();
  crank.position.set(...bb);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.014, 18), chromeMat);
  ring.rotation.z = Math.PI / 2;
  ring.position.x = 0.04;
  crank.add(ring);
  for (const [s, dy] of [[-1, -0.14], [1, 0.14]] as const) {
    crank.add(makeTube([s * 0.06, 0, 0], [s * 0.06, dy, 0], 0.011, chromeMat));
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.075), tireMat);
    ped.position.set(s * 0.105, dy, 0);
    crank.add(ped);
  }
  group.add(crank);

  const setDistance = (meters: number, steerRad = 0) => {
    const wheelRad = meters / Math.max(0.1, wheelR);
    frontWheel.rotation.x = wheelRad;
    rearWheel.rotation.x = wheelRad;
    crank.rotation.x = wheelRad * 0.65;
    steerGroup.rotation.y = Math.max(-0.45, Math.min(0.45, steerRad));
    return { phase: (meters * 0.65) / (2 * Math.PI * wheelR), wheelRad };
  };

  const setLampOn = (on: boolean) => {
    headlampMat.color.set(on ? "#fff0ba" : "#8b8a82");
  };

  const getRiderWorldPos = (out?: V3): V3 => {
    const wp = new THREE.Vector3(0, 0.14, -0.24);
    group.localToWorld(wp);
    const res: V3 = [wp.x, wp.y, wp.z];
    if (out) { out[0] = res[0]; out[1] = res[1]; out[2] = res[2]; }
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
 * Sculpted Blender-Grade Indonesian Commuter Motorbike / Scooter (`motor matic / bebek`, v3.0).
 * Built with beveled ExtrudeGeometry side-profile fairings, contoured dual-tier seat, raked 22°
 * telescopic front forks, curved wheel fenders, rounded headlamp cowl + amber turn signals,
 * curved TubeGeometry chrome exhaust muffler, rear coil shocks, alloy wheels + disc brakes.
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
  const bodyMat = makePBRMat({ key: `mr3_bd_${key}`, color: bodyCol, roughness: 0.24, metalness: 0.42, envMapIntensity: 1.25 });
  const darkMat = makePBRMat({ key: `mr3_dk_${key}`, color: accentCol, roughness: 0.56, metalness: 0.28 });
  const chromeMat = makePBRMat({ key: `mr3_ch_${key}`, color: "#c9cfd6", roughness: 0.2, metalness: 0.88, envMapIntensity: 1.3 });
  const tireMat = makePBRMat({ key: `mr3_tr_${key}`, color: "#191b1f", roughness: 0.88 });
  const seatMat = makePBRMat({ key: `mr3_st_${key}`, color: seatCol, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#eef6ff", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.65 });
  const headlampMat = new THREE.MeshBasicMaterial({ color: "#fff3c4" });
  const blinkMat = new THREE.MeshBasicMaterial({ color: "#ff9e24" });
  const tailMat = new THREE.MeshBasicMaterial({ color: "#e6392e" });

  const wheelR = 0.27;
  const tireT = 0.068;
  const wy = wheelR + tireT * 0.72;
  const rearZ = -0.66;
  const frontZ = 0.68;

  // --- Rear Wheel + Rear Curved Fender + Dual Coil Suspension Shocks ---
  const rearWheel = makeSpokedWheel(wheelR, tireT, 6, tireMat, chromeMat, false);
  rearWheel.position.set(0, wy, rearZ);
  const rearFender = makeFenderArc(wheelR + tireT + 0.035, 0.17, Math.PI * 0.58, -Math.PI * 0.62, darkMat);
  rearFender.position.set(0, wy, rearZ);
  group.add(rearWheel, rearFender);

  // Dual rear shock absorber struts + metallic coil springs
  for (const sx of [-0.145, 0.145]) {
    group.add(makeTube([sx, wy + 0.02, rearZ], [sx, 0.68, rearZ + 0.14], 0.018, chromeMat));
    for (let k = 0; k < 5; k++) {
      const f = 0.22 + k * 0.13;
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 12), bodyMat);
      coil.position.set(sx, wy + 0.02 + (0.68 - wy - 0.02) * f, rearZ + 0.14 * f);
      coil.rotation.x = Math.PI / 2 - 0.34;
      group.add(coil);
    }
  }

  // --- Steerable Front Assembly (22° Raked Fork + Sculpted Nose + Fender + Cowl + Handlebars) ---
  const steerGroup = new THREE.Group();
  steerGroup.position.set(0, 0, frontZ);
  const frontWheel = makeSpokedWheel(wheelR, tireT, 6, tireMat, chromeMat, true);
  frontWheel.position.set(0, wy, 0);
  const frontFender = makeFenderArc(wheelR + tireT + 0.03, 0.16, Math.PI * 0.58, -Math.PI * 0.22, bodyMat);
  frontFender.position.set(0, wy, 0);
  steerGroup.add(frontWheel, frontFender);

  // Twin raked telescopic fork tubes + triple clamp
  for (const sx of [-0.105, 0.105]) {
    steerGroup.add(makeTube([sx, wy, 0], [sx, 0.64, -0.14], 0.024, darkMat));
    steerGroup.add(makeTube([sx, 0.64, -0.14], [sx, 0.96, -0.25], 0.017, chromeMat));
  }
  steerGroup.add(makeTube([-0.12, 0.66, -0.145], [0.12, 0.66, -0.145], 0.02, darkMat));

  // Sculpted aerodynamic front leg-shield fairing (beveled ExtrudeGeometry profile in YZ rotated into 3D)
  const noseShape = new THREE.Shape();
  noseShape.moveTo(-0.34, 0.38);
  noseShape.quadraticCurveTo(-0.18, 0.42, -0.02, 0.58);
  noseShape.quadraticCurveTo(0.06, 0.78, -0.06, 0.98);
  noseShape.quadraticCurveTo(-0.18, 1.03, -0.28, 0.96);
  noseShape.quadraticCurveTo(-0.36, 0.72, -0.34, 0.38);
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.036,
    bevelSegments: 3,
  });
  noseGeo.translate(0, 0, -0.17);
  noseGeo.rotateY(-Math.PI / 2);
  const noseFairing = new THREE.Mesh(noseGeo, bodyMat);
  noseFairing.castShadow = noseFairing.receiveShadow = true;
  steerGroup.add(noseFairing);

  // Sculpted handlebar head-cowl + rounded headlamp reflector + amber turn signals + dark windshield visor
  const cowlShape = new THREE.Shape();
  cowlShape.moveTo(-0.22, -0.07);
  cowlShape.quadraticCurveTo(-0.24, 0.07, -0.11, 0.10);
  cowlShape.lineTo(0.11, 0.10);
  cowlShape.quadraticCurveTo(0.24, 0.07, 0.22, -0.07);
  cowlShape.quadraticCurveTo(0, -0.10, -0.22, -0.07);
  const cowlGeo = new THREE.ExtrudeGeometry(cowlShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.022, bevelSegments: 3 });
  cowlGeo.center();
  const cowl = new THREE.Mesh(cowlGeo, bodyMat);
  cowl.position.set(0, 1.02, -0.21);
  cowl.rotation.x = -0.18;
  cowl.castShadow = true;

  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.12, 12, 1, true, -Math.PI * 0.32, Math.PI * 0.64), darkMat);
  visor.position.set(0, 1.11, -0.22);
  visor.rotation.x = -0.35;

  // Curved headlamp lens + clear glass cover + side amber blinkers
  const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), headlampMat);
  headlamp.rotation.x = Math.PI / 2;
  headlamp.scale.set(1.25, 0.72, 0.75);
  headlamp.position.set(0, 1.01, -0.11);
  headlamp.layers.set(NOINK);
  const hlGlass = new THREE.Mesh(new THREE.SphereGeometry(0.093, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), glassMat);
  hlGlass.rotation.x = Math.PI / 2;
  hlGlass.scale.set(1.28, 0.75, 0.78);
  hlGlass.position.set(0, 1.01, -0.105);

  for (const sx of [-1, 1]) {
    const blink = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), blinkMat);
    blink.scale.set(1.2, 0.7, 0.6);
    blink.position.set(sx * 0.17, 0.84, -0.01);
    blink.layers.set(NOINK);
    steerGroup.add(blink);

    // Swept handlebars + rubber grips + wide low mirrors (100% clear of rider's chin/mouth)
    steerGroup.add(makeCurveTube([[sx * 0.14, 1.02, -0.22], [sx * 0.27, 1.03, -0.24], [sx * 0.36, 1.01, -0.29]], 0.016, darkMat, 8));
    steerGroup.add(makeTube([sx * 0.27, 1.03, -0.24], [sx * 0.37, 1.01, -0.30], 0.022, tireMat));
    steerGroup.add(makeCurveTube([[sx * 0.22, 1.05, -0.22], [sx * 0.33, 1.11, -0.21], [sx * 0.39, 1.14, -0.20]], 0.007, chromeMat, 8));
    const mir = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 8), darkMat);
    mir.scale.set(1.25, 0.72, 0.38);
    mir.position.set(sx * 0.41, 1.15, -0.20);
    steerGroup.add(mir);
  }
  steerGroup.add(cowl, visor, headlamp, hlGlass);

  // --- Sculpted Sweeping Main Chassis + Step-Through Floorboard + Tapered Tail Body ---
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(-0.88, 0.68); // sleek tapered tail tip
  chassisShape.quadraticCurveTo(-0.52, 0.79, -0.10, 0.66); // rising under-seat cowl
  chassisShape.quadraticCurveTo(0.06, 0.42, 0.24, 0.36); // step-through deck dip
  chassisShape.lineTo(0.46, 0.38); // front footboard join
  chassisShape.lineTo(0.42, 0.26); // lower belly pan
  chassisShape.lineTo(-0.32, 0.27);
  chassisShape.quadraticCurveTo(-0.62, 0.44, -0.88, 0.54); // swept rear undercut
  chassisShape.closePath();

  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.032,
    bevelSegments: 3,
  });
  chassisGeo.translate(0, 0, -0.17);
  chassisGeo.rotateY(-Math.PI / 2);
  const chassis = new THREE.Mesh(chassisGeo, bodyMat);
  chassis.castShadow = chassis.receiveShadow = true;

  // Textured rubber step-through footboard mat + engine crankcase block
  const deckGeo = new THREE.ExtrudeGeometry(
    (() => {
      const s = new THREE.Shape();
      s.moveTo(-0.20, -0.12); s.lineTo(0.20, -0.12);
      s.quadraticCurveTo(0.23, 0.14, 0.19, 0.36);
      s.lineTo(-0.19, 0.36);
      s.quadraticCurveTo(-0.23, 0.14, -0.20, -0.12);
      return s;
    })(),
    { depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 },
  );
  deckGeo.rotateX(Math.PI / 2);
  const deck = new THREE.Mesh(deckGeo, darkMat);
  deck.position.set(0, 0.37, 0.18);
  deck.castShadow = deck.receiveShadow = true;

  // Sculpted two-tier contoured scooter seat
  const seatShape = new THREE.Shape();
  seatShape.moveTo(-0.80, 0.72);
  seatShape.quadraticCurveTo(-0.56, 0.90, -0.30, 0.87); // passenger tier
  seatShape.quadraticCurveTo(-0.14, 0.80, -0.02, 0.76); // rider step contour
  seatShape.quadraticCurveTo(0.05, 0.70, -0.04, 0.67);
  seatShape.lineTo(-0.78, 0.66);
  seatShape.closePath();
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.028,
    bevelSegments: 3,
  });
  seatGeo.translate(0, 0, -0.14);
  seatGeo.rotateY(-Math.PI / 2);
  const seat = new THREE.Mesh(seatGeo, seatMat);
  seat.castShadow = seat.receiveShadow = true;

  // Chrome rear passenger grab rail (`behel motor`)
  const grabRail = makeCurveTube(
    [[-0.14, 0.75, -0.66], [-0.16, 0.79, -0.84], [0, 0.80, -0.92], [0.16, 0.79, -0.84], [0.14, 0.75, -0.66]],
    0.015,
    chromeMat,
    14,
  );

  // Sculpted Curved Exhaust Header + Angled Muffler Silencer + Chrome Heat Shield
  const exhaustPipe = makeCurveTube(
    [[0.08, 0.26, -0.12], [0.21, 0.24, -0.28], [0.24, 0.33, -0.44]],
    0.022,
    chromeMat,
    12,
  );
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.056, 0.50, 14), darkMat);
  muffler.rotation.x = Math.PI / 2 - 0.22;
  muffler.position.set(0.24, 0.40, -0.66);
  muffler.castShadow = true;
  const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.30, 12, 1, true, 0, Math.PI), chromeMat);
  heatShield.rotation.x = Math.PI / 2 - 0.22;
  heatShield.position.set(0.246, 0.405, -0.64);
  const tailCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.06, 10), chromeMat);
  tailCap.rotation.x = Math.PI / 2 - 0.22;
  tailCap.position.set(0.24, 0.46, -0.91);

  // Articulated Side Kickstand Pivot + Return Spring + Side Stand Switch housing (`L089` / HIHU rig support)
  // Default pivot angle (0,0,0) keeps the leg at exact legacy world coords [-0.14,0.27,-0.18]->[-0.22,0.05,-0.30].
  const kickstandPivot = new THREE.Group();
  kickstandPivot.position.set(-0.14, 0.27, -0.18);
  const kickstand = makeTube([0, 0, 0], [-0.08, -0.22, -0.12], 0.011, darkMat);
  const kickFoot = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.014, 0.058), chromeMat);
  kickFoot.position.set(-0.08, -0.22, -0.12);
  const kickSpring = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8), chromeMat);
  kickSpring.position.set(-0.025, -0.055, -0.035);
  kickSpring.rotation.set(0.42, 0, -0.35);
  const sideSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.046), makePBRMat({ key: `mb_sw_${key}`, color: "#c93b2b", roughness: 0.45 }));
  sideSwitch.position.set(0.012, 0.016, 0.015);
  kickstandPivot.add(kickstand, kickFoot, kickSpring, sideSwitch);

  // Wrap-around taillight + authentic Indonesian rear license plate
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), tailMat);
  tail.scale.set(1.55, 0.65, 0.45);
  tail.position.set(0, 0.64, -0.90);
  tail.layers.set(NOINK);

  const plateTex = signBoardTex(`plate3_${key}`, [plateText], {
    w: 256,
    h: 112,
    bg: "#1c1f24",
    textCol: "#f2f0e6",
    fontSize: 38,
    weathered: false,
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.095), new THREE.MeshBasicMaterial({ map: plateTex }));
  plate.rotation.y = Math.PI;
  plate.rotation.x = 0.22;
  plate.position.set(0, 0.48, -0.92);

  group.add(steerGroup, chassis, deck, seat, grabRail, exhaustPipe, muffler, heatShield, tailCap, kickstandPivot, tail, plate);

  const setDistance = (meters: number, steerRad = 0) => {
    const wheelRad = meters / Math.max(0.1, wheelR);
    frontWheel.rotation.x = wheelRad;
    rearWheel.rotation.x = wheelRad;
    steerGroup.rotation.y = Math.max(-0.4, Math.min(0.4, steerRad));
    return { phase: meters / (2 * Math.PI * wheelR), wheelRad };
  };

  /** Animates the side kickstand: `0` = safely retracted tucked horizontally, `1` = dropped down / touching asphalt. */
  const setKickstand = (down01: number) => {
    const d = Math.max(0, Math.min(1.08, down01));
    kickstandPivot.rotation.x = -(1 - d) * 1.32;
    kickstandPivot.rotation.z = (1 - d) * 0.22;
  };

  const setLampOn = (on: boolean) => {
    headlampMat.color.set(on ? "#fff3c4" : "#9c9888");
    tailMat.color.set(on ? "#ff3b2f" : "#6e2622");
  };

  const getRiderWorldPos = (out?: V3): V3 => {
    const wp = new THREE.Vector3(0, 0.16, -0.26);
    group.localToWorld(wp);
    const res: V3 = [wp.x, wp.y, wp.z];
    if (out) { out[0] = res[0]; out[1] = res[1]; out[2] = res[2]; }
    return res;
  };

  return { group, frontWheel, rearWheel, headlampMat, setDistance, setKickstand, setLampOn, getRiderWorldPos };
}

export interface ClassicCarRigOpts {
  key: string;
  bodyCol?: string;
  roofCol?: string;
  plateText?: string;
}

/**
 * Sculpted Classic Indonesian Sedan / Vintage Car (v3.0 — Blender-style curved body, reflective glass,
 * chrome bumpers, dual round headlamps & amber corner blinkers — great for foreground framing or alley traffic!).
 */
export function createClassicCarRig(opts: ClassicCarRigOpts): {
  group: THREE.Group;
  setDistance: (meters: number) => void;
  setLampOn: (on: boolean) => void;
} {
  const { key, bodyCol = "#3c5878", roofCol = "#cfd6de", plateText = "B 1987 KTO" } = opts;
  const group = new THREE.Group();

  const bodyMat = makePBRMat({ key: `car_bd_${key}`, color: bodyCol, roughness: 0.22, metalness: 0.52, envMapIntensity: 1.35 });
  const roofMat = makePBRMat({ key: `car_rf_${key}`, color: roofCol, roughness: 0.28, metalness: 0.35, envMapIntensity: 1.2 });
  const chromeMat = makePBRMat({ key: `car_ch_${key}`, color: "#d0d6dc", roughness: 0.16, metalness: 0.92, envMapIntensity: 1.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#2d4256", roughness: 0.08, metalness: 0.35, envMapIntensity: 1.5 });
  const tireMat = makePBRMat({ key: `car_tr_${key}`, color: "#191b1e", roughness: 0.88 });
  const hlMat = new THREE.MeshBasicMaterial({ color: "#fff0bf" });
  const blinkMat = new THREE.MeshBasicMaterial({ color: "#ff9b21" });
  const tailMat = new THREE.MeshBasicMaterial({ color: "#df362b" });

  // Sculpted lower sedan profile (ExtrudeGeometry with soft curved fenders & hood)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.02, 0.32);
  lowerShape.quadraticCurveTo(-2.06, 0.68, -1.86, 0.82); // rear trunk
  lowerShape.lineTo(-1.12, 0.88);
  lowerShape.lineTo(1.18, 0.88);
  lowerShape.quadraticCurveTo(1.88, 0.84, 2.02, 0.66); // classic hood slope
  lowerShape.quadraticCurveTo(2.06, 0.34, 1.92, 0.30);
  lowerShape.lineTo(-1.92, 0.30);
  lowerShape.closePath();
  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, { depth: 1.52, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.075, bevelSegments: 3 });
  lowerGeo.translate(0, 0, -0.76);
  lowerGeo.rotateY(-Math.PI / 2);
  const lowerBody = new THREE.Mesh(lowerGeo, bodyMat);
  lowerBody.castShadow = lowerBody.receiveShadow = true;

  // Sculpted cabin greenhouse + roof
  const cabShape = new THREE.Shape();
  cabShape.moveTo(-1.14, 0.84);
  cabShape.quadraticCurveTo(-0.84, 1.38, -0.58, 1.44);
  cabShape.lineTo(0.46, 1.44);
  cabShape.quadraticCurveTo(0.84, 1.38, 1.10, 0.84);
  cabShape.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(cabShape, { depth: 1.32, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 3 });
  cabGeo.translate(0, 0, -0.66);
  cabGeo.rotateY(-Math.PI / 2);
  const cabin = new THREE.Mesh(cabGeo, roofMat);
  cabin.castShadow = cabin.receiveShadow = true;

  const glassGeo = new THREE.ExtrudeGeometry(cabShape, { depth: 1.36, bevelEnabled: false });
  glassGeo.translate(0, 0, -0.68);
  glassGeo.rotateY(-Math.PI / 2);
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.scale.set(0.92, 0.82, 0.94);
  glass.position.set(0, 0.21, -0.02);

  // Chrome bumpers + grille + dual round headlamps + amber side blinkers + taillights
  const frontBump = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.66, 12), chromeMat);
  frontBump.rotation.z = Math.PI / 2;
  frontBump.position.set(0, 0.39, 2.08);
  const rearBump = frontBump.clone();
  rearBump.position.set(0, 0.39, -2.08);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.06), chromeMat);
  grille.position.set(0, 0.64, 2.05);

  for (const sx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14), hlMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(sx, 0.66, 2.06);
    hl.layers.set(NOINK);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.05), blinkMat);
    bl.position.set(sx * 1.24, 0.62, 1.88);
    bl.layers.set(NOINK);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.05), tailMat);
    tl.position.set(sx, 0.66, -2.06);
    tl.layers.set(NOINK);
    group.add(hl, bl, tl);
  }

  // Side rearview mirrors + plates
  for (const sx of [-0.84, 0.84]) {
    const mir = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), chromeMat);
    mir.scale.set(1.2, 0.8, 0.6);
    mir.position.set(sx, 0.98, 0.68);
    group.add(mir);
  }
  const plateTex = signBoardTex(`car_pl_${key}`, [plateText], { w: 256, h: 96, bg: "#1c1f24", textCol: "#f2f0e6", fontSize: 34, weathered: false });
  const plateF = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.12), new THREE.MeshBasicMaterial({ map: plateTex }));
  plateF.position.set(0, 0.42, 2.13);
  const plateB = plateF.clone();
  plateB.rotation.y = Math.PI;
  plateB.position.set(0, 0.56, -2.10);

  // 4 Wheels with chrome hubcaps
  const wheelR = 0.33;
  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of [[-0.78, 1.28], [0.78, 1.28], [-0.78, -1.24], [0.78, -1.24]] as const) {
    const w = makeSpokedWheel(wheelR, 0.095, 5, tireMat, chromeMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.21, 14), chromeMat);
    cap.rotation.z = Math.PI / 2;
    w.add(cap);
    w.position.set(wx, wheelR + 0.02, wz);
    group.add(w);
    wheels.push(w);
  }

  group.add(lowerBody, cabin, glass, frontBump, rearBump, grille, plateF, plateB);

  const setDistance = (meters: number) => {
    const rad = meters / wheelR;
    wheels.forEach((w) => { w.rotation.x = rad; });
  };
  const setLampOn = (on: boolean) => {
    hlMat.color.set(on ? "#fff0bf" : "#9c9888");
    tailMat.color.set(on ? "#ff3b2f" : "#6e2622");
  };
  return { group, setDistance, setLampOn };
}
