// Reusable v3.3 Sculpted Indonesian Satire & Digital-Life 3D Props:
//  1. `createWrappedPhoneDisplayRig`: Sculpted beveled smartphone OLED macro display w/ 4 crisp animated Wrapped slides.
//  2. `createAlgorithmCutawayRig`: Immersive 3D Micro-World Cutaway showing 6 neighbor house nodes streaming glowing
//     data packets along curved fiber-optic cables into a spinning Family Plan Router Core + 3D comparison bars!
import * as THREE from "three";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { ctex } from "./paint";

export type WrappedSlideIndex = 0 | 1 | 2 | 3;

export interface WrappedSlideText {
  badge?: string;
  titleLines: string[];
  highlight: string;
  footer?: string;
  bgTop?: string;
  bgBot?: string;
  accent?: string;
  motif?: "rings" | "radar" | "vinyl" | "moon" | "wave";
}

export interface AlgorithmNodeSpec {
  id: string;
  title: string;
  stat: string;
  col: string;
  pos: [number, number, number];
  hours: number;
  minor?: boolean;
}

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
      g.font = "900 44px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#facc15";
      g.fillText("98 HARI STREAK!", W / 2, 668, W - 120);
      g.font = "700 25px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#86efac";
      g.fillText("LOKASI: POS RONDA", W / 2, 796);
    }
  });
}

function makeCustomWrappedSlideTex(
  key: string,
  slide: WrappedSlideIndex,
  spec: WrappedSlideText,
): THREE.CanvasTexture {
  return ctex(`wrapped_slide_${key}_${slide}_custom`, 512, 896, (g) => {
    const W = 512;
    const H = 896;
    const accent = spec.accent ?? "#1ed760";
    const bgTop = spec.bgTop ?? "#112430";
    const bgBot = spec.bgBot ?? "#0b1322";

    const bg = g.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, bgTop);
    bg.addColorStop(1, bgBot);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const motif = spec.motif ?? "rings";
    if (motif === "radar") {
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = i === 0 ? accent : "rgba(30,215,96,0.28)";
        g.lineWidth = i === 0 ? 5 : 3;
        g.beginPath();
        g.arc(W / 2, 330, 56 + i * 42, 0, Math.PI * 2);
        g.stroke();
      }
      g.strokeStyle = "rgba(255,255,255,0.16)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(W / 2, 130); g.lineTo(W / 2, 530);
      g.moveTo(56, 330); g.lineTo(W - 56, 330);
      g.stroke();
      // Nearby match blip dot + user center dot
      g.fillStyle = "#1ed760";
      g.beginPath(); g.arc(W / 2, 330, 14, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f43f5e";
      g.beginPath(); g.arc(W / 2 + 64, 294, 16, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#fde047";
      g.lineWidth = 4;
      g.stroke();
    } else if (motif === "wave") {
      for (let b = 0; b < 13; b++) {
        const amp = 46 + Math.abs(Math.sin(b * 0.85)) * 130;
        g.fillStyle = b % 2 === 0 ? accent : "rgba(250,204,21,0.75)";
        g.fillRect(46 + b * 33, 332 - amp / 2, 20, amp);
      }
    } else if (motif === "vinyl") {
      g.fillStyle = "#14101a";
      g.beginPath(); g.arc(W / 2, 318, 120, 0, Math.PI * 2); g.fill();
      g.strokeStyle = accent; g.lineWidth = 6; g.stroke();
      g.fillStyle = accent;
      g.beginPath(); g.arc(W / 2, 318, 42, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(W / 2, 318, 12, 0, Math.PI * 2); g.fill();
    } else {
      for (let i = 0; i < 6; i++) {
        g.strokeStyle = i % 2 === 0 ? "rgba(30,215,96,0.34)" : "rgba(250,204,21,0.22)";
        g.lineWidth = 7 - i * 0.7;
        g.beginPath();
        g.arc(W * 0.5, 340, 62 + i * 40, 0, Math.PI * 2);
        g.stroke();
      }
    }

    if (spec.badge) {
      g.fillStyle = accent;
      g.fillRect(48, 76, W - 96, 60);
      g.textAlign = "center";
      g.font = "900 30px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#0b141a";
      g.fillText(spec.badge, W / 2, 117, W - 116);
    }

    g.textAlign = "center";
    const titleStartY = spec.titleLines.length >= 2 ? 495 : 525;
    g.font = "900 44px 'Inter', 'Segoe UI', sans-serif";
    g.fillStyle = "#ffffff";
    spec.titleLines.forEach((line, idx) => {
      g.fillText(line, W / 2, titleStartY + idx * 54, W - 64);
    });

    g.fillStyle = "#0e1320";
    g.fillRect(46, 594, W - 92, 102);
    g.strokeStyle = accent;
    g.lineWidth = 5;
    g.strokeRect(46, 594, W - 92, 102);
    g.font = "900 48px 'Inter', 'Segoe UI', sans-serif";
    g.fillStyle = accent;
    g.fillText(spec.highlight, W / 2, 662, W - 116);

    if (spec.footer) {
      g.font = "800 25px 'Inter', 'Segoe UI', sans-serif";
      g.fillStyle = "#e2e8f0";
      g.fillText(spec.footer, W / 2, 748, W - 72);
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
 * Accepts optional custom `slides` specs so any Wrapped theme story can swap OLED screens.
 */
export function createWrappedPhoneDisplayRig(opts: {
  key: string;
  scale?: number;
  slides?: WrappedSlideText[];
}): WrappedPhoneDisplayRig {
  const { key, scale = 1.0, slides: customSlides } = opts;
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

  // Emissive OLED screen with 4 pre-baked slide textures (custom or default)
  const slideIndices: WrappedSlideIndex[] = [0, 1, 2, 3];
  const slides: THREE.CanvasTexture[] = slideIndices.map((idx) =>
    customSlides?.[idx]
      ? makeCustomWrappedSlideTex(key, idx, customSlides[idx])
      : makeWrappedSlideTex(key, idx),
  );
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
 * Immersive 3D Micro-World Cutaway (`v3.3`): Streaming Family-Plan Server Cutaway.
 * Houses an enclosed dark-indigo cyber-stage where neighbor house nodes stream
 * animated neon data packets along 3D TubeGeometry fiber-optic splines into a central
 * spinning Family Plan Router Core + dramatic 3D glowing hours comparison bar chart!
 */
export function createAlgorithmCutawayRig(opts: {
  key: string;
  headerTitle?: string;
  headerSubtitle?: string;
  nodes?: AlgorithmNodeSpec[];
}): AlgorithmCutawayRig {
  const {
    key,
    headerTitle = "FAMILY PLAN WARGA",
    headerSubtitle = "Rp15.000 / 6 RUMAH",
    nodes: customNodes,
  } = opts;
  const group = new THREE.Group();
  group.name = `algo_cutaway_${key}`;

  // 1. Luminous twilight-indigo cyber-chamber backdrop enclosure + bright neon data floor grid (zero dark-crush <28!)
  const chamberMat = new THREE.MeshBasicMaterial({
    color: "#223458",
    side: THREE.BackSide,
  });
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 14), chamberMat);
  chamber.position.set(0, 4.9, 0);
  chamber.layers.set(NOINK);
  group.add(chamber);

  const floorTex = ctex(`alg_grid_${key}`, 512, 512, (g) => {
    g.fillStyle = "#1d2f52";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(56,232,128,0.34)";
    g.lineWidth = 4;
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
  const pedMat = makePBRMat({ key: `alg_pd_${key}`, color: "#324668", roughness: 0.42, metalness: 0.45 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.94, 0.36, 20), pedMat);
  ped.position.set(0, 0.18, 0);
  ped.layers.set(NOINK);
  group.add(ped);

  const routerGroup = new THREE.Group();
  routerGroup.position.set(0, 1.25, 0);
  group.add(routerGroup);

  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#1ed760").multiplyScalar(1.25) });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), coreMat);
  core.layers.set(NOINK);
  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.025, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#facc15").multiplyScalar(1.2) }),
  );
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.02, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#38bdf8").multiplyScalar(1.18) }),
  );
  ringA.layers.set(NOINK);
  ringB.layers.set(NOINK);
  routerGroup.add(core, ringA, ringB);

  // Floating title banner sized strictly for 9:16 portrait framing (100% uncropped!)
  const hdrTex = makeNodeLabelTex(`${key}_hdr`, headerTitle, headerSubtitle, "#1ed760");
  const hdrPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.68), new THREE.MeshBasicMaterial({ map: hdrTex }));
  hdrPlane.position.set(0, 3.18, -1.65);
  hdrPlane.layers.set(NOINK);
  group.add(hdrPlane);

  // 3. Six Glowing Neighbor House Nodes compactly arranged for 9:16 vertical readability!
  const nodes: AlgorithmNodeSpec[] = customNodes ?? [
    { id: "warung", title: "WARUNG KOPI", stat: "KOPLO 412 JAM", col: "#ff4f87", pos: [-1.35, 0.45, -1.05], hours: 412 },
    { id: "tetangga_a", title: "TETANGGA A", stat: "HUJAN 186 JAM", col: "#38bdf8", pos: [1.35, 0.45, -1.05], hours: 186 },
    { id: "ketua_blok", title: "KETUA BLOK", stat: "KERONCONG 94J", col: "#facc15", pos: [-1.25, 0.45, 1.15], hours: 94 },
    { id: "tetangga_b", title: "TETANGGA B", stat: "DANGDUT 78J", col: "#fb923c", pos: [1.25, 0.45, 1.15], hours: 78 },
    { id: "ronda", title: "POS RONDA", stat: "JANGKRIK 98H", col: "#a78bfa", pos: [-0.88, 0.45, -2.35], hours: 68 },
    { id: "kamar", title: "KAMAR UTAMA", stat: "INDIE 12 MNT", col: "#1ed760", pos: [0.88, 0.45, -2.35], hours: 10, minor: true },
  ];

  const packets: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; speed: number; offset: number }> = [];

  for (let ni = 0; ni < nodes.length; ni++) {
    const nd = nodes[ni];
    const [nx, ny, nz] = nd.pos;
    const accent = new THREE.Color(nd.col);
    const houseMat = new THREE.MeshStandardMaterial({ color: "#344a72", roughness: 0.45, metalness: 0.35 });
    const glowMat = new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(1.2) });

    // Miniature 3D stylized neighbor house node (box + pitched roof + glowing window!)
    const hGrp = new THREE.Group();
    hGrp.position.set(nx, 0, nz);
    const hBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.50), houseMat);
    hBase.position.y = 0.23;
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.30, 4), glowMat);
    hRoof.rotation.y = Math.PI / 4;
    hRoof.position.y = 0.61;
    const hWin = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.18), glowMat);
    hWin.position.set(0, 0.24, 0.255);
    hBase.layers.set(NOINK);
    hRoof.layers.set(NOINK);
    hWin.layers.set(NOINK);
    hGrp.add(hBase, hRoof, hWin);

    // Floating crisp neon stat tag above house (compact 1.08m width so left/right labels NEVER crop in 9:16!)
    const lTex = makeNodeLabelTex(`${key}_${nd.id}`, nd.title, nd.stat, nd.col);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.36), new THREE.MeshBasicMaterial({ map: lTex }));
    lbl.position.set(0, 1.08, 0);
    lbl.layers.set(NOINK);
    hGrp.add(lbl);
    group.add(hGrp);

    // Curved glowing fiber-optic spline streaming from house roof straight into central Family Plan router!
    const startPt = new THREE.Vector3(nx, ny + 0.26, nz);
    const midPt = new THREE.Vector3(nx * 0.5, 1.65 + (ni % 2) * 0.28, nz * 0.5);
    const endPt = new THREE.Vector3(0, 1.25, 0);
    const curve = new THREE.CatmullRomCurve3([startPt, midPt, endPt]);
    const isMinor = Boolean(nd.minor);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, isMinor ? 0.015 : 0.028, 6, false),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: isMinor ? 0.55 : 0.82 }),
    );
    tube.layers.set(NOINK);
    group.add(tube);

    // Animated glowing data packet orbs racing from neighbor houses to router!
    const pktCount = nd.hours >= 300 ? 3 : isMinor ? 1 : 2;
    for (let k = 0; k < pktCount; k++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(isMinor ? 0.042 : 0.075, 8, 6), glowMat);
      orb.layers.set(NOINK);
      group.add(orb);
      packets.push({ mesh: orb, curve, speed: isMinor ? 0.28 : 0.65 + (ni % 3) * 0.14, offset: k / pktCount + ni * 0.13 });
    }

    // Background 3D Bar-Chart Pillar comparing KOPLO 412h vs INDIE 12m (compact width [-1.35..+1.35] for 9:16!)
    const barH = Math.max(0.10, (nd.hours / 412) * 1.95);
    const bx = -1.35 + ni * 0.54;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, barH, 0.24), glowMat);
    bar.position.set(bx, barH / 2, -3.25);
    bar.layers.set(NOINK);
    group.add(bar);
  }

  // Balanced cyber-chamber ambient glow so pedestal & houses never crush to black
  const pLight = new THREE.PointLight("#7dd3fc", 6.5, 16, 1.0);
  pLight.position.set(0, 3.4, 2.2);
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

export interface AudioTwinNodeSpec {
  tag: string;
  subLabel: string;
  statLabel: string;
  color: string;
}

export interface AudioTwinCutawayOpts {
  key: string;
  headerTitle?: string;
  headerSubtitle?: string;
  matchPctLabel?: string;
  distanceBadge?: string;
  leftNode?: AudioTwinNodeSpec;
  rightNode?: AudioTwinNodeSpec;
  bars?: Array<{ label: string; pct: number; color: string }>;
}

export interface AudioTwinCutawayRig {
  group: THREE.Group;
  update: (t: number) => void;
}

/**
 * Immersive 3D Micro-World Cutaway (`v3.3`): Audio Twin Acoustic Vector Matcher Chamber.
 * Placed inside an isolated twilight-radar chamber (`Box3.min.y >= 0`) comparing two user
 * listening vector profiles streaming glowing frequency orbs into a central match diamond,
 * plus synchronized late-night hour equalizer columns. Reusable & zero story hardcoding!
 */
export function createAudioTwinCutawayRig(opts: AudioTwinCutawayOpts): AudioTwinCutawayRig {
  const {
    key,
    headerTitle = "AUDIO TWIN MATCHER",
    headerSubtitle = "COSINE SIMILARITY VECTOR",
    matchPctLabel = "99% TWIN!",
    distanceBadge = "RADIUS: 8 METER",
    leftNode = { tag: "PROFIL A", subLabel: "INDIE 2%", statLabel: "KOPLO 03:00 • 98%", color: "#1ed760" },
    rightNode = { tag: "PROFIL B", subLabel: "TETANGGA?", statLabel: "KOPLO 03:00 • 99%", color: "#f43f5e" },
    bars = [
      { label: "22:00", pct: 48, color: "#38bdf8" },
      { label: "00:00", pct: 76, color: "#facc15" },
      { label: "02:00", pct: 95, color: "#1ed760" },
      { label: "03:00", pct: 99, color: "#f43f5e" },
    ],
  } = opts;

  const group = new THREE.Group();
  group.name = `audio_twin_cutaway_${key}`;

  // 1. Luminous twilight-radar chamber backdrop & concentric radar floor grid
  const chamber = new THREE.Mesh(
    new THREE.BoxGeometry(16, 10, 14),
    new THREE.MeshBasicMaterial({ color: "#1b2b48", side: THREE.BackSide }),
  );
  chamber.position.set(0, 4.9, 0);
  chamber.layers.set(NOINK);
  group.add(chamber);

  const radarTex = ctex(`at_radar_${key}`, 512, 512, (g) => {
    g.fillStyle = "#16243d";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(30,215,96,0.28)";
    g.lineWidth = 3;
    for (let p = 0; p <= 512; p += 64) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke();
    }
    for (let r = 64; r <= 240; r += 58) {
      g.strokeStyle = r === 180 ? "rgba(244,63,94,0.45)" : "rgba(56,189,248,0.32)";
      g.lineWidth = 4;
      g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke();
    }
  });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    new THREE.MeshBasicMaterial({ map: radarTex }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  floor.layers.set(NOINK);
  group.add(floor);

  // 2. Central Match Pedestal + Twin-Helix Hologram Core
  const pedMat = makePBRMat({ key: `at_pd_${key}`, color: "#2d4062", roughness: 0.4, metalness: 0.5 });
  const centerPed = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.84, 0.32, 8), pedMat);
  centerPed.position.set(0, 0.16, 0);
  centerPed.layers.set(NOINK);
  group.add(centerPed);

  const matchCore = new THREE.Group();
  matchCore.position.set(0, 1.32, 0);
  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#1ed760").multiplyScalar(1.25) }),
  );
  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.026, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#f43f5e").multiplyScalar(1.22) }),
  );
  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.02, 10, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#fde047").multiplyScalar(1.2) }),
  );
  diamond.layers.set(NOINK);
  ringOuter.layers.set(NOINK);
  ringInner.layers.set(NOINK);
  matchCore.add(diamond, ringOuter, ringInner);
  group.add(matchCore);

  // Match percentage + header plaques (sized cleanly for 9:16 framing)
  const hdrTex = makeNodeLabelTex(`${key}_at_hdr`, headerTitle, headerSubtitle, "#1ed760");
  const hdrPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 0.68), new THREE.MeshBasicMaterial({ map: hdrTex }));
  hdrPlane.position.set(0, 3.12, -1.65);
  hdrPlane.layers.set(NOINK);
  group.add(hdrPlane);

  const matchTex = makeNodeLabelTex(`${key}_at_match`, matchPctLabel, distanceBadge, "#f43f5e");
  const matchPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.44), new THREE.MeshBasicMaterial({ map: matchTex }));
  matchPlane.position.set(0, 2.22, 0.08);
  matchPlane.layers.set(NOINK);
  group.add(matchPlane);

  // 3. Left & Right Profile Hologram Nodes compactly placed for 9:16 portrait safety (`±0.86m`, uncropped!)
  const specs: Array<{ spec: AudioTwinNodeSpec; x: number; z: number }> = [
    { spec: leftNode, x: -0.86, z: 0.25 },
    { spec: rightNode, x: 0.86, z: 0.25 },
  ];
  const nodeSpinners: THREE.Mesh[] = [];
  const orbs: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; speed: number; phase: number }> = [];

  specs.forEach(({ spec, x, z }, idx) => {
    const col = new THREE.Color(spec.color);
    const glowMat = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.2) });

    const tower = new THREE.Group();
    tower.position.set(x, 0, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.26, 8), pedMat);
    base.position.y = 0.13;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.66, 10), pedMat);
    pillar.position.y = 0.59;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20), glowMat);
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 1.16;
    base.layers.set(NOINK);
    pillar.layers.set(NOINK);
    disc.layers.set(NOINK);
    nodeSpinners.push(disc);

    const lblTex = makeNodeLabelTex(`${key}_at_n${idx}`, `${spec.tag} • ${spec.subLabel}`, spec.statLabel, spec.color);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.36), new THREE.MeshBasicMaterial({ map: lblTex }));
    lbl.position.set(0, 1.70, 0);
    lbl.layers.set(NOINK);
    tower.add(base, pillar, disc, lbl);
    group.add(tower);

    const p0 = new THREE.Vector3(x, 1.16, z);
    const p1 = new THREE.Vector3(x * 0.5, 1.62 + idx * 0.18, z * 0.4);
    const p2 = new THREE.Vector3(0, 1.32, 0);
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.026, 6, false),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }),
    );
    tube.layers.set(NOINK);
    group.add(tube);

    for (let k = 0; k < 3; k++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), glowMat);
      orb.layers.set(NOINK);
      group.add(orb);
      orbs.push({ mesh: orb, curve, speed: 0.72, phase: k / 3 + idx * 0.2 });
    }
  });

  // 4. Late-Night Synchronized Waveform Columns in Background (`z = -2.2`)
  bars.forEach((b, bi) => {
    const bh = Math.max(0.24, (b.pct / 100) * 1.95);
    const bx = -0.84 + bi * 0.56;
    const barMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(b.color).multiplyScalar(1.2) });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, bh, 0.24), barMat);
    bar.position.set(bx, bh / 2, -2.25);
    bar.layers.set(NOINK);
    group.add(bar);
  });

  const pLight = new THREE.PointLight("#86efac", 6.2, 16, 1.0);
  pLight.position.set(0, 3.4, 2.2);
  const pRim = new THREE.PointLight("#f472b6", 3.0, 12, 1.0);
  pRim.position.set(1.8, 2.4, 1.6);
  group.add(pLight, pRim);

  group.userData.collider = { role: "cutaway_stage", kind: "audio_twin_cutaway" };

  const update = (t: number) => {
    diamond.rotation.y = t * 1.9;
    diamond.rotation.z = Math.sin(t * 1.2) * 0.25;
    ringOuter.rotation.x = t * 1.1;
    ringOuter.rotation.y = t * 0.65;
    ringInner.rotation.y = -t * 1.4;
    ringInner.rotation.z = Math.cos(t * 0.9) * 0.4;
    nodeSpinners.forEach((sp, si) => {
      sp.rotation.z = t * (si % 2 === 0 ? 1.8 : -1.8);
    });
    for (const o of orbs) {
      const u = (t * o.speed + o.phase) % 1;
      o.curve.getPointAt(u, o.mesh.position);
    }
  };

  return { group, update };
}
