// Reusable v3.3 Sculpted Indonesian Satire & Digital-Life 3D Props:
//  1. `createWrappedPhoneDisplayRig`: Sculpted beveled smartphone OLED macro display w/ 4 crisp animated Wrapped slides.
//  2. `createAlgorithmCutawayRig`: Immersive 3D Micro-World Cutaway showing 6 neighbor house nodes streaming glowing
//     data packets along curved fiber-optic cables into a spinning Family Plan Router Core + 3D comparison bars!
import * as THREE from "three";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { ctex } from "./paint";

export type WrappedSlideIndex = 0 | 1 | 2 | 3;

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeWrappedSlideTex(key: string, slide: WrappedSlideIndex): THREE.CanvasTexture {
  return ctex(`wrapped_slide_${key}_${slide}`, 512, 896, (g) => {
    const W = 512;
    const H = 896;

    if (slide === 0) {
      // Slide 0: "2026 WRAPPED — TOP 0,01% INDIE?"
      const bg = g.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#102820");
      bg.addColorStop(0.55, "#19142b");
      bg.addColorStop(1, "#0d1a24");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      // Concentric neon lime rings
      for (let i = 0; i < 6; i++) {
        g.strokeStyle = i % 2 === 0 ? "rgba(30,215,96,0.34)" : "rgba(250,204,21,0.24)";
        g.lineWidth = 8 - i * 0.8;
        g.beginPath();
        g.arc(W * 0.5, H * 0.44, 70 + i * 44, 0, Math.PI * 2);
        g.stroke();
      }
      g.fillStyle = "#1ed760";
      g.fillRect(48, 86, W - 96, 10);
      g.textAlign = "center";
      g.font = "900 34px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#1ed760";
      g.fillText("WRAPPED 2026", W / 2, 152);
      g.font = "900 62px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#ffffff";
      g.fillText("TOP 0,01%", W / 2, 395);
      g.font = "800 38px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#facc15";
      g.fillText("PENDENGAR INDIE?", W / 2, 460);
      g.fillStyle = "rgba(30,215,96,0.22)";
      g.fillRect(76, 610, W - 152, 84);
      g.strokeStyle = "#1ed760";
      g.lineWidth = 4;
      g.strokeRect(76, 610, W - 152, 84);
      g.font = "800 30px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#e8fff0";
      g.fillText("MEMBUKA DATA...", W / 2, 662);
    } else if (slide === 1) {
      // Slide 1: "TOP #1: KOPLO ORGEN TUNGGAL HAJATAN — 412 JAM!"
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#7c1248");
      bg.addColorStop(0.55, "#c41e5a");
      bg.addColorStop(1, "#380d2a");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      // Graphic sunburst stripes
      g.fillStyle = "rgba(255,212,68,0.16)";
      for (let i = 0; i < 8; i++) {
        g.fillRect(0, i * 112, W, 38);
      }
      // Badge header
      g.fillStyle = "#facc15";
      g.fillRect(58, 78, W - 116, 64);
      g.textAlign = "center";
      g.font = "900 34px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#26081a";
      g.fillText("ARTIS #1 TERATAS", W / 2, 122);
      // Spinning Vinyl Graphic
      g.fillStyle = "#1a141c";
      g.beginPath(); g.arc(W / 2, 326, 122, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#facc15"; g.lineWidth = 6; g.stroke();
      g.fillStyle = "#ff4f87";
      g.beginPath(); g.arc(W / 2, 326, 46, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff8d6";
      g.beginPath(); g.arc(W / 2, 326, 12, 0, Math.PI * 2); g.fill();
      // Main Satirical Reveal Title
      g.font = "900 46px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#ffffff";
      g.fillText("KOPLO ORGEN", W / 2, 530);
      g.fillText("TUNGGAL HAJATAN", W / 2, 588);
      // Giant hours highlight pill
      g.fillStyle = "#140914";
      g.fillRect(56, 640, W - 112, 114);
      g.strokeStyle = "#facc15";
      g.lineWidth = 5;
      g.strokeRect(56, 640, W - 112, 114);
      g.font = "900 58px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#facc15";
      g.fillText("412 JAM!", W / 2, 718);
      // Equalizer bars
      for (let b = 0; b < 11; b++) {
        const bh = 24 + ((b * 37) % 58);
        g.fillStyle = b % 2 === 0 ? "#1ed760" : "#facc15";
        g.fillRect(54 + b * 38, 845 - bh, 24, bh);
      }
    } else if (slide === 2) {
      // Slide 2: "TOP #2: SUARA HUJAN TIDUR BAYI — 186 JAM"
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#123456");
      bg.addColorStop(0.6, "#1f5a7a");
      bg.addColorStop(1, "#0d2238");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      // Stylized rain drops
      g.strokeStyle = "rgba(186,236,255,0.35)";
      g.lineWidth = 5;
      for (let i = 0; i < 24; i++) {
        const rx = 30 + ((i * 67) % (W - 60));
        const ry = 70 + ((i * 97) % (H - 180));
        g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 10, ry + 34); g.stroke();
      }
      g.fillStyle = "#7dd3fc";
      g.fillRect(58, 84, W - 116, 62);
      g.textAlign = "center";
      g.font = "900 34px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#0b2238";
      g.fillText("ARTIS #2 TERATAS", W / 2, 126);
      // Cloud icon
      g.fillStyle = "#e0f2fe";
      g.beginPath();
      g.arc(W / 2 - 52, 316, 52, 0, Math.PI * 2);
      g.arc(W / 2 + 4, 286, 68, 0, Math.PI * 2);
      g.arc(W / 2 + 64, 316, 48, 0, Math.PI * 2);
      g.fill();
      g.font = "900 46px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#ffffff";
      g.fillText("SUARA HUJAN", W / 2, 488);
      g.fillText("TIDUR BAYI", W / 2, 548);
      g.fillStyle = "#091b2e";
      g.fillRect(62, 610, W - 124, 110);
      g.strokeStyle = "#7dd3fc";
      g.lineWidth = 5;
      g.strokeRect(62, 610, W - 124, 110);
      g.font = "900 56px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#7dd3fc";
      g.fillText("186 JAM", W / 2, 686);
      g.font = "700 26px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#bae6fd";
      g.fillText("MODE NINABOBO CUCU", W / 2, 790);
    } else {
      // Slide 3: "JAM 02.00 PAGI: MUROTTAL + JANGKRIK — 98 HARI STREAK!"
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#102138");
      bg.addColorStop(0.55, "#19384a");
      bg.addColorStop(1, "#0b1424");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      // Glowing crescent moon
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(W / 2, 274, 82, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#163044";
      g.beginPath(); g.arc(W / 2 + 30, 258, 70, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#1ed760";
      g.fillRect(46, 74, W - 92, 62);
      g.textAlign = "center";
      g.font = "900 32px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#091c12";
      g.fillText("REKOR JAM 02.00 PAGI", W / 2, 116);
      g.font = "900 44px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#ffffff";
      g.fillText("MUROTTAL &", W / 2, 466);
      g.fillText("SUARA JANGKRIK", W / 2, 524);
      g.fillStyle = "#160f08";
      g.fillRect(44, 590, W - 88, 124);
      g.strokeStyle = "#facc15";
      g.lineWidth = 5;
      g.strokeRect(44, 590, W - 88, 124);
      g.font = "900 50px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#facc15";
      g.fillText("98 HARI STREAK!", W / 2, 672);
      g.font = "700 25px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#86efac";
      g.fillText("LOKASI: POS RONDA RT 05", W / 2, 796);
    }
  });
}

export interface WrappedPhoneDisplayRig {
  group: THREE.Group;
  setSlide: (slide: WrappedSlideIndex, t?: number) => void;
}

/**
 * Sculpted 3D Beveled Smartphone Display Rig (`v3.3`) for clear macro insert reveals.
 * Mounted on an angled wooden phone dock so it never floats when resting on a warung table!
 */
export function createWrappedPhoneDisplayRig(opts: { key: string; scale?: number }): WrappedPhoneDisplayRig {
  const { key, scale = 1.0 } = opts;
  const group = new THREE.Group();
  group.name = `wrapped_phone_${key}`;

  const frameMat = makePBRMat({ key: `wp_fr_${key}`, color: "#232830", roughness: 0.32, metalness: 0.72 });
  const woodMat = makePBRMat({ key: `wp_wd_${key}`, color: "#754f30", roughness: 0.82 });

  // Grounded carved wooden desk dock (base minY = 0)
  const dockShape = roundedRectShape(0.28, 0.16, 0.025);
  const dockGeo = new THREE.ExtrudeGeometry(dockShape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  dockGeo.rotateX(-Math.PI / 2);
  const dock = new THREE.Mesh(dockGeo, woodMat);
  dock.position.set(0, 0.008, 0);
  dock.castShadow = dock.receiveShadow = true;
  group.add(dock);

  // Sculpted beveled aluminum phone chassis leaning cleanly inside dock groove
  const phonePivot = new THREE.Group();
  phonePivot.position.set(0, 0.255, -0.01);
  phonePivot.rotation.x = -0.14;
  group.add(phonePivot);

  const pw = 0.24;
  const ph = 0.44;
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(pw, ph, 0.026), {
    depth: 0.02,
    bevelEnabled: true,
    bevelSize: 0.005,
    bevelThickness: 0.005,
    bevelSegments: 3,
  });
  bodyGeo.translate(0, 0, -0.01);
  const body = new THREE.Mesh(bodyGeo, frameMat);
  body.castShadow = body.receiveShadow = true;
  phonePivot.add(body);

  // Side power + volume buttons
  const btn = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.055, 0.008), frameMat);
  btn.position.set(pw / 2 + 0.005, 0.06, 0);
  phonePivot.add(btn);

  // Emissive OLED screen with 4 pre-baked slide textures
  const slides: THREE.CanvasTexture[] = [
    makeWrappedSlideTex(key, 0),
    makeWrappedSlideTex(key, 1),
    makeWrappedSlideTex(key, 2),
    makeWrappedSlideTex(key, 3),
  ];
  const screenMat = new THREE.MeshBasicMaterial({ map: slides[0] });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.022, ph - 0.032), screenMat);
  screen.position.set(0, 0, 0.0165);
  screen.layers.set(NOINK);
  phonePivot.add(screen);

  // Top selfie camera punch-hole
  const camDot = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: "#0b0e12" }));
  camDot.position.set(0, ph / 2 - 0.032, 0.0175);
  camDot.layers.set(NOINK);
  phonePivot.add(camDot);

  group.scale.setScalar(scale);
  group.userData.collider = { role: "hero_prop", kind: "wrapped_phone" };

  let curSlide: WrappedSlideIndex = 0;
  const setSlide = (slide: WrappedSlideIndex, t = 0) => {
    if (slide !== curSlide) {
      curSlide = slide;
      screenMat.map = slides[slide];
      screenMat.needsUpdate = true;
    }
    const pulse = 0.96 + 0.04 * Math.sin(t * 5.0);
    screenMat.color.setRGB(pulse, pulse, pulse);
  };

  return { group, setSlide };
}

function makeNodeLabelTex(key: string, title: string, stat: string, accent: string): THREE.CanvasTexture {
  return ctex(`alg_lbl_${key}`, 384, 128, (g) => {
    g.fillStyle = "rgba(12, 18, 32, 0.92)";
    g.fillRect(0, 0, 384, 128);
    g.strokeStyle = accent;
    g.lineWidth = 6;
    g.strokeRect(4, 4, 376, 120);
    g.fillStyle = accent;
    g.fillRect(4, 4, 14, 120);
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.font = "900 28px 'Inter', 'Segoe UI', sans-serif";
    g.fillStyle = "#f4f8ff";
    g.fillText(title, 32, 46, 338);
    g.font = "800 32px 'Inter', 'Segoe UI', sans-serif";
    g.fillStyle = accent;
    g.fillText(stat, 32, 92, 338);
  });
}

export interface AlgorithmCutawayRig {
  group: THREE.Group;
  update: (t: number) => void;
}

/**
 * Immersive 3D Micro-World Cutaway (`v3.3`): "SERVER ALGORITMA WRAPPED RT 05".
 * Houses an enclosed dark-indigo cyber-stage where 6 glowing neighbor house nodes stream
 * animated neon data packets along 3D TubeGeometry fiber-optic splines into a central
 * spinning Family Plan Router Core + dramatic 3D glowing hours comparison bar chart!
 */
export function createAlgorithmCutawayRig(opts: { key: string }): AlgorithmCutawayRig {
  const { key } = opts;
  const group = new THREE.Group();
  group.name = `algo_cutaway_${key}`;

  // 1. Dark indigo cyber-chamber backdrop enclosure + luminous data floor grid (zero sky bleed!)
  const chamberMat = new THREE.MeshStandardMaterial({
    color: "#091020",
    roughness: 0.92,
    metalness: 0.1,
    side: THREE.BackSide,
  });
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 14), chamberMat);
  chamber.position.set(0, 4.9, 0);
  chamber.layers.set(NOINK);
  group.add(chamber);

  const floorTex = ctex(`alg_grid_${key}`, 512, 512, (g) => {
    g.fillStyle = "#0b1426";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(30,215,96,0.22)";
    g.lineWidth = 3;
    for (let p = 0; p <= 512; p += 64) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke();
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(8, 8);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 14),
    new THREE.MeshBasicMaterial({ map: floorTex }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  floor.layers.set(NOINK);
  group.add(floor);

  // 2. Central Pedestal + Spinning Family Plan Router Core
  const pedMat = makePBRMat({ key: `alg_pd_${key}`, color: "#1a2538", roughness: 0.35, metalness: 0.7 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.18, 0.42, 20), pedMat);
  ped.position.set(0, 0.21, 0);
  ped.layers.set(NOINK);
  group.add(ped);

  const routerGroup = new THREE.Group();
  routerGroup.position.set(0, 1.38, 0);
  group.add(routerGroup);

  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#1ed760").multiplyScalar(1.35) });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), coreMat);
  core.layers.set(NOINK);
  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.028, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#facc15").multiplyScalar(1.25) }),
  );
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.022, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#38bdf8").multiplyScalar(1.2) }),
  );
  ringA.layers.set(NOINK);
  ringB.layers.set(NOINK);
  routerGroup.add(core, ringA, ringB);

  // Floating title banner right above router
  const hdrTex = makeNodeLabelTex(`${key}_hdr`, "AKUN FAMILY PLAN RT 05", "PATUNGAN Rp15.000 / 6 RUMAH", "#1ed760");
  const hdrPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.92), new THREE.MeshBasicMaterial({ map: hdrTex }));
  hdrPlane.position.set(0, 3.62, -1.8);
  hdrPlane.layers.set(NOINK);
  group.add(hdrPlane);

  // 3. Six Glowing Neighbor House Nodes + Fiber-Optic Splines + Animated Data Packets!
  const nodes: Array<{ id: string; title: string; stat: string; col: string; pos: [number, number, number]; hours: number }> = [
    { id: "warung", title: "WARUNG AGUNG", stat: "KOPLO 412 JAM", col: "#ff4f87", pos: [-2.6, 0.55, -1.4], hours: 412 },
    { id: "lilis", title: "RUMAH BU LILIS", stat: "HUJAN BAYI 186 JAM", col: "#38bdf8", pos: [2.6, 0.55, -1.4], hours: 186 },
    { id: "pakrt", title: "TERAS PAK RT", stat: "KERONCONG 94 JAM", col: "#facc15", pos: [-2.4, 0.55, 1.35], hours: 94 },
    { id: "rina", title: "SALON MBAK RINA", stat: "DANGDUT 78 JAM", col: "#fb923c", pos: [2.4, 0.55, 1.35], hours: 78 },
    { id: "ronda", title: "POS RONDA", stat: "JANGKRIK 98 HARI", col: "#a78bfa", pos: [-1.45, 0.55, -2.65], hours: 68 },
    { id: "dimas", title: "KAMAR DIMAS", stat: "INDIE 12 MENIT", col: "#1ed760", pos: [1.45, 0.55, -2.65], hours: 8 },
  ];

  const packets: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; speed: number; offset: number }> = [];

  for (let ni = 0; ni < nodes.length; ni++) {
    const nd = nodes[ni];
    const [nx, ny, nz] = nd.pos;
    const accent = new THREE.Color(nd.col);
    const houseMat = new THREE.MeshStandardMaterial({ color: "#1c2a42", roughness: 0.45, metalness: 0.45 });
    const glowMat = new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(1.25) });

    // Miniature 3D stylized neighbor house node (box + pitched roof + glowing window!)
    const hGrp = new THREE.Group();
    hGrp.position.set(nx, 0, nz);
    const hBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.62), houseMat);
    hBase.position.y = 0.28;
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.36, 4), glowMat);
    hRoof.rotation.y = Math.PI / 4;
    hRoof.position.y = 0.74;
    const hWin = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.22), glowMat);
    hWin.position.set(0, 0.30, 0.315);
    hBase.layers.set(NOINK);
    hRoof.layers.set(NOINK);
    hWin.layers.set(NOINK);
    hGrp.add(hBase, hRoof, hWin);

    // Floating crisp neon stat tag above house
    const lTex = makeNodeLabelTex(`${key}_${nd.id}`, nd.title, nd.stat, nd.col);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.52), new THREE.MeshBasicMaterial({ map: lTex }));
    lbl.position.set(0, 1.32, 0);
    lbl.layers.set(NOINK);
    hGrp.add(lbl);
    group.add(hGrp);

    // Curved glowing fiber-optic spline streaming from house roof straight into central Family Plan router!
    const startPt = new THREE.Vector3(nx, ny + 0.32, nz);
    const midPt = new THREE.Vector3(nx * 0.5, 1.85 + (ni % 2) * 0.35, nz * 0.5);
    const endPt = new THREE.Vector3(0, 1.38, 0);
    const curve = new THREE.CatmullRomCurve3([startPt, midPt, endPt]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, nd.id === "dimas" ? 0.015 : 0.032, 6, false),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: nd.id === "dimas" ? 0.45 : 0.78 }),
    );
    tube.layers.set(NOINK);
    group.add(tube);

    // Animated glowing data packet orbs racing from neighbor houses to router!
    const pktCount = nd.id === "warung" ? 3 : nd.id === "dimas" ? 1 : 2;
    for (let k = 0; k < pktCount; k++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(nd.id === "dimas" ? 0.045 : 0.085, 8, 6), glowMat);
      orb.layers.set(NOINK);
      group.add(orb);
      packets.push({ mesh: orb, curve, speed: nd.id === "dimas" ? 0.28 : 0.65 + (ni % 3) * 0.14, offset: k / pktCount + ni * 0.13 });
    }

    // Background 3D Bar-Chart Pillar comparing KOPLO 412h vs INDIE 12m!
    const barH = Math.max(0.08, (nd.hours / 412) * 2.15);
    const bx = -2.25 + ni * 0.90;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, barH, 0.32), glowMat);
    bar.position.set(bx, barH / 2, -3.75);
    bar.layers.set(NOINK);
    group.add(bar);
  }

  // Subtle internal cyan-emerald point light for metallic reflections
  const pLight = new THREE.PointLight("#4ade80", 4.5, 12, 1.2);
  pLight.position.set(0, 2.8, 1.5);
  group.add(pLight);

  group.userData.collider = { role: "cutaway_stage", kind: "algorithm_cutaway" };

  const update = (t: number) => {
    core.rotation.y = t * 1.65;
    core.rotation.x = Math.sin(t * 1.1) * 0.45;
    ringA.rotation.x = t * 1.25;
    ringA.rotation.y = t * 0.6;
    ringB.rotation.z = -t * 0.95;
    ringB.rotation.x = Math.PI / 3 + Math.sin(t * 0.8) * 0.3;
    for (const pkt of packets) {
      const u = (t * pkt.speed + pkt.offset) % 1;
      pkt.curve.getPointAt(u, pkt.mesh.position);
    }
  };

  return { group, update };
}
