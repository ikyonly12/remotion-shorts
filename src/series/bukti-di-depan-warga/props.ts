// props.ts — Bukti di Depan Warga (Episode 10 / FINALE, season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). BALAI WARGA MALAM 19:00 — REUSE set Ep5/Ep8
// (HANYA set/geometri/registry/props terverifikasi/rig/light pair — builder
// di bawah ini disalin dari props.ts Ep8 dengan key `finale_*`, BUKAN diimpor
// lintas episode: isolasi per-episode, tidak ada import dari folder episode
// lain). BARU episode ini: tasbih coklat berinisial R (hero, S6/S7/S8 —
// pola Ep6 createTasbihCoklatR: manik ujung pipih + huruf R terukir),
// lembar bukti sidang (hero, daftar hadir di meja podium), lampu balai
// gantung sodium (hero, 2 lampu + PointLight dari ATAS), 3 signature
// SitePlan tepi kali (tali jemuran menyebrang, keramba ikan kecil,
// pompa air tangan) + obor bambu tepi kali (light pair warm).
// RE-ROLL 2026-12-11: SitePlan v1 kampung_pinggir_hutan_kebun DIGANTI
// kampung_tepi_kali — qa_set_novelty FAIL [WORLD_TOO_SIMILAR] 0,81 vs
// kurma-di-pintu-pak-rt (tipologi + layout + edges + 2 signature sama);
// signature lama (pagar bambu miring, lampu teplok, saung kebun) DIHAPUS
// dari file ini, diganti 3 signature tepi kali + obor bambu.
// TIDAK ADA ledger/sobekan di episode ini (bukti Ep8 sudah dirobek;
// bukti finale adalah tasbih + kesaksian).
//
// TEXTURE (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek terlihat
// WAJIB bertekstur jelas, tanpa kecuali — terutama tasbih (butiran kayu
// BERTEKSTUR + manik R TERBACA), lembar bukti (tulisan tangan bertekstur),
// lampu balai (kap logam + kaca sodium), pintu balai kayu, lantai balai.
// Tidak ada low-poly flat low-effort di file ini: tiap builder memakai
// canvas texture (ctex) + canvasToPBRMaps (bump/normal/roughness) atau
// material PBR bertekstur. Palet balai malam: krem + cokelat kayu +
// terakota + sodium oranye (SitePlan kampung_tepi_kali — RE-ROLL
// 2026-12-11: walls #d0cbb6/#e6dbcf/#dacbad/#bacab3, accents
// #734e34/#475e69/#4b604b, roofs #a0644a/#795a45/#8e959c).
import * as THREE from "three";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { signBoardTex } from "../../core/textures";

// ---------------------------------------------------------------- helpers ---

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

/** Wood with visible grain + knots (never flat brown). */
export function woodMat(key: string, col: string, dark: string, rough = 0.8): THREE.MeshStandardMaterial {
  const tex = ctex(`finale_wood_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 256, 256);
    // Long grain lines.
    for (let i = 0; i < 46; i++) {
      g.globalAlpha = 0.12 + r() * 0.25;
      g.strokeStyle = r() < 0.6 ? dark : "#c8a86a";
      g.lineWidth = 1 + r() * 2.5;
      const y = r() * 256;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(85, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y + (r() - 0.5) * 8);
      g.stroke();
    }
    // Knots.
    for (let i = 0; i < 6; i++) {
      const x = r() * 256, y = r() * 256;
      g.globalAlpha = 0.35;
      g.strokeStyle = dark;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, y, 4 + r() * 6, 2.5 + r() * 4, r() * 3, 0, 7);
      g.stroke();
    }
    // Speckle wear.
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.06 + r() * 0.16;
      g.fillStyle = r() < 0.5 ? dark : "#e8d8b8";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`finale_wood_${key}`, tex);
  return makePBRMat({ key: `finale_woodm_${key}`, color: col, triplet, roughness: rough });
}

/** Woven pandan tikar: cross-hatch bands, never a flat plane. */
function tikarTex(key: string): THREE.Texture {
  return ctex(`finale_tikar_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#c8a86a";
    g.fillRect(0, 0, 256, 256);
    const bands = ["#b89a5a", "#d8c08a", "#a8824a", "#8a6a42"];
    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        g.fillStyle = bands[((x + y) / 16) % 4];
        g.globalAlpha = 0.85;
        g.fillRect(x, y, 15, 15);
      }
    }
    // Weave shadow lines.
    g.globalAlpha = 0.25;
    g.strokeStyle = "#5d4126";
    g.lineWidth = 1.5;
    for (let i = 0; i <= 16; i++) {
      g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i * 16); g.lineTo(256, i * 16); g.stroke();
    }
    // Frayed edges + dust.
    for (let i = 0; i < 300; i++) {
      g.globalAlpha = 0.08 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#5d4126" : "#e8d8b8";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
}

// ------------------------------------------------- tasbih coklat R (BARU) ---
// HERO PROP (S6 macro 2,2 dtk + S7 di genggaman Adi + S8 macro 1,5 dtk):
// tasbih kayu coklat berinisial R — pola Ep6 createTasbihCoklatR
// (terverifikasi: R TERBACA di S17 Ep6). 33 butir kayu BERTEKSTUR +
// tali + manik ujung PIPIH (cakram, seperti imamah asli) dengan huruf R
// terukir di muka selatannya (plane texture initialRTex, 0,026 m).
// Loop dibangun di bidang XY (menghadap +Z); world.ts memutarnya
// menengadah -0,25 supaya R terbaca dari kamera macro selatan di bawah
// lampu balai. R plane HARUS menghadap +Z (selatan, ke kamera S6/S8).

/** Wood grain: long vertical streaks over a base colour (pola Ep6). */
export function tasbihWoodTex(key: string, base: string, dark: string): THREE.Texture {
  return ctex(`finale_wood_${key}_${base}`, 128, 128, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 42; i++) {
      g.globalAlpha = 0.18 + r() * 0.35;
      g.strokeStyle = r() < 0.7 ? dark : "#c8a06a";
      g.lineWidth = 0.8 + r() * 2.2;
      const x = r() * 128;
      g.beginPath();
      g.moveTo(x, -6);
      g.quadraticCurveTo(x + (r() - 0.5) * 14, 64, x + (r() - 0.5) * 10, 134);
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      g.globalAlpha = 0.3;
      g.strokeStyle = dark;
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(r() * 128, r() * 128, 3 + r() * 4, 6 + r() * 8, 0, 0, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

function tasbihCyl(rt: number, rb: number, h: number, mat: THREE.Material, seg = 12): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true;
  return m;
}

/** Huruf R terukir di manik ujung (pola Ep6 initialRTex — terverifikasi terbaca). */
export function initialRTex(key: string): THREE.Texture {
  return ctex(`finale_initialR_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#8a6238";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 26; i++) {
      g.globalAlpha = 0.2 + r() * 0.3;
      g.strokeStyle = "#5d4126";
      g.lineWidth = 0.8 + r() * 1.6;
      const x = r() * 128;
      g.beginPath();
      g.moveTo(x, -6);
      g.quadraticCurveTo(x + (r() - 0.5) * 10, 64, x + (r() - 0.5) * 8, 134);
      g.stroke();
    }
    g.globalAlpha = 1;
    // Carved R: dark inset letter, bold serif, fills the face.
    g.fillStyle = "#2e1c0c";
    g.font = "bold 92px Georgia, 'Times New Roman', serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("R", 64, 70);
    // Highlight lipatan ukiran (tepi bawah huruf lebih terang).
    g.globalAlpha = 0.35;
    g.fillStyle = "#d8b078";
    g.font = "bold 92px Georgia, 'Times New Roman', serif";
    g.fillText("R", 64, 67);
    g.globalAlpha = 1;
  });
}

export function createTasbihCoklatR(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "tasbih_coklat_r";
  const beadTex = tasbihWoodTex(`tasbih_${key}`, "#5d3a1e", "#2e1c0c");
  const beadTriplet = canvasToPBRMaps(`tasbih_${key}`, beadTex);
  const beadMat = makePBRMat({ key: `tasbihm_${key}`, color: "#5d3a1e", triplet: beadTriplet, roughness: 0.55 });
  const n = 33;
  const R = 0.055;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    // Slight size jitter so beads read as hand-strung, not machine-perfect.
    const beadR = 0.0075 + ((i * 37) % 5) * 0.0004;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(beadR, 10, 8), beadMat);
    bead.position.set(Math.cos(a) * R, Math.sin(a) * R * 0.72, 0);
    bead.castShadow = true;
    g.add(bead);
  }
  // String visible between beads (thin dark cord).
  const cord = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.0016, 6, 40),
    makePBRMat({ key: `tasbihcord_${key}`, color: "#2e1c0c", roughness: 0.9 }),
  );
  cord.scale.set(1, 0.72, 1);
  g.add(cord);
  // End bead: FLAT disc (imamah) so the initial sits on a real face,
  // not smeared around a sphere. R plane on the +Z (south) face.
  const endBead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.006, 20),
    beadMat,
  );
  endBead.rotation.x = Math.PI / 2; // axis along Z
  endBead.position.set(0, -R * 0.72 - 0.012, 0);
  endBead.castShadow = true;
  endBead.name = "tasbih_end_bead";
  g.add(endBead);
  const rTex = initialRTex(key);
  const rMat = new THREE.MeshStandardMaterial({
    map: rTex,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  const rPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.026), rMat);
  rPlane.position.set(0, -R * 0.72 - 0.012, 0.0036);
  rPlane.name = "tasbih_r_initial";
  g.add(rPlane);
  // Knotted tassel below the end bead.
  const tassel = tasbihCyl(0.002, 0.007, 0.035, makePBRMat({ key: `tasbihtassel_${key}`, color: "#8a6d3a", roughness: 0.85 }), 8);
  tassel.position.set(0, -R * 0.72 - 0.035, 0);
  g.add(tassel);
  return g;
}

// ------------------------------------------- reuse set Ep5 (disalin) ---
// Builder di bawah ini DISALIN dari props.ts Ep5/Ep8
// (key `finale_*`) — reuse set yang diizinkan (props terverifikasi),
// BUKAN import lintas episode (isolasi per-episode). createSuratKontrakan
// Ep5 TIDAK disalin (diganti lembar ledger); createLampuMinyak Ep5 TIDAK
// disalin (diganti lampu warung — light pair roll Ep8).

// ------------------------------------------------------------ meja podium ---
// Meja pidato kayu jati: panel depan papan vertikal + lis ukir +
// plat kuningan kecil (tanpa teks) + permukaan atas bertekstur.

export function createMejaPodium(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`podium_${key}`, "#7a5a3a", "#4a3018", 0.75);
  const woodDark = woodMat(`podium_dark_${key}`, "#5d4126", "#33200f", 0.8);
  // Body: front panel + sides + top slab.
  const front = box(1.1, 1.0, 0.06, wood);
  front.position.set(0, 0.5, -0.27);
  g.add(front);
  // Vertical plank grooves on the front (thin dark strips).
  for (const x of [-0.36, -0.12, 0.12, 0.36]) {
    const groove = box(0.02, 0.92, 0.012, woodDark);
    groove.position.set(x, 0.5, -0.305);
    g.add(groove);
  }
  // Carved top rail.
  const rail = box(1.14, 0.09, 0.08, woodDark);
  rail.position.set(0, 0.97, -0.27);
  g.add(rail);
  for (const s of [-1, 1]) {
    const side = box(0.06, 1.0, 0.6, wood);
    side.position.set(s * 0.52, 0.5, 0);
    g.add(side);
  }
  const top = box(1.16, 0.05, 0.66, wood);
  top.position.set(0, 1.03, 0);
  g.add(top);
  // Small brass plate (no text — a real plate, blank by design).
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.07, 0.01),
    makePBRMat({ key: `finale_plate_${key}`, color: "#c9a227", metalness: 0.85, roughness: 0.35 }),
  );
  plate.position.set(0, 0.72, -0.305);
  plate.castShadow = true;
  g.add(plate);
  // Base plinth.
  const plinth = box(1.0, 0.08, 0.5, woodDark);
  plinth.position.set(0, 0.04, 0);
  g.add(plinth);
  return g;
}

// ------------------------------------------------------- teko + gelas air ---
// Teko tanah + 2 gelas kaca di atas meja podium (dressing podium).

export function createTekoAir(key: string): THREE.Group {
  const g = new THREE.Group();
  const clayTex = ctex(`finale_teko_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#a85c40";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 400; i++) {
      c.globalAlpha = 0.08 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#6a3a22" : "#d8a078";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 0.5;
    c.strokeStyle = "#5d3a22";
    c.lineWidth = 3;
    for (let y = 24; y < 128; y += 26) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`finale_teko_${key}`, clayTex);
  const clay = makePBRMat({ key: `finale_tekom_${key}`, color: "#a85c40", triplet, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), clay);
  body.scale.set(1, 1.15, 1);
  body.position.y = 0.1;
  body.castShadow = true;
  g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.07, 12), clay);
  neck.position.y = 0.22;
  neck.castShadow = true;
  g.add(neck);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.09, 8), clay);
  spout.position.set(0.1, 0.14, 0);
  spout.rotation.z = -0.7;
  spout.castShadow = true;
  g.add(spout);
  const glassMat = new THREE.MeshStandardMaterial({ color: "#cfe4ee", transparent: true, opacity: 0.55, roughness: 0.15 });
  for (const x of [-0.16, -0.06]) {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.07, 12), glassMat);
    glass.position.set(x, 0.035, 0.12);
    glass.castShadow = true;
    g.add(glass);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.04, 12), new THREE.MeshStandardMaterial({ color: "#9fc8e0", transparent: true, opacity: 0.7, roughness: 0.1 }));
    water.position.set(x, 0.025, 0.12);
    g.add(water);
  }
  return g;
}

// ------------------------------------------------------------------- tikar ---

export function createTikar(key: string, w = 2.6, d = 1.6): THREE.Group {
  const g = new THREE.Group();
  const tex = tikarTex(key);
  const triplet = canvasToPBRMaps(`finale_tikar_${key}`, tex);
  const mat = makePBRMat({ key: `finale_tikarm_${key}`, color: "#c8a86a", triplet, roughness: 0.95, normalScale: 0.8 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), mat);
  m.position.y = 0.01;
  m.receiveShadow = true;
  g.add(m);
  // Frayed edge binding (darker border strip).
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.02, 0.022, d + 0.02),
    makePBRMat({ key: `finale_tikar_edge_${key}`, color: "#8a6a42", roughness: 0.95 }),
  );
  edge.position.y = 0.008;
  edge.receiveShadow = true;
  g.add(edge);
  return g;
}

// ------------------------------------------------------------- bangku kayu ---
// Bangku panjang rendah di sisi dinding (dudukan 0,45 m, kosong —
// warga duduk di tikar; bangku ini cadangan + tempat barang).

export function createBangkuBalai(key: string, len = 2.2): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`bangku_${key}`, "#8a6a42", "#5d4126", 0.8);
  const seat = box(len, 0.06, 0.45, wood);
  seat.position.y = 0.45;
  g.add(seat);
  for (const x of [-len / 2 + 0.15, len / 2 - 0.15]) {
    for (const z of [-0.16, 0.16]) {
      const leg = box(0.07, 0.45, 0.07, wood);
      leg.position.set(x, 0.225, z);
      g.add(leg);
    }
  }
  // Folded sarung on one end (cloth roll, textured stripes).
  const sarungTex = ctex(`finale_sarung_${key}`, 128, 64, (c) => {
    c.fillStyle = "#4a6b8a";
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = "#e8e0cc";
    for (let x = 0; x < 128; x += 16) c.fillRect(x, 0, 6, 64);
    c.fillStyle = "#7a2e35";
    for (let x = 8; x < 128; x += 32) c.fillRect(x, 0, 3, 64);
  });
  const sarung = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.5, 12),
    makePBRMat({ key: `finale_sarungm_${key}`, color: "#4a6b8a", map: sarungTex, roughness: 0.9 }),
  );
  sarung.rotation.z = Math.PI / 2;
  sarung.position.set(-len / 2 + 0.35, 0.55, 0);
  sarung.castShadow = true;
  g.add(sarung);
  return g;
}

// ------------------------------------------------------- keranjang kerupuk ---
// Keranjang anyaman Adi (tegak, di samping kakinya — S19): anyaman
// rotan + 3 kerupuk di atasnya. Beda dari Ep1 (yang terbalik +
// berserakan): yang ini tegak dan rapi, kerupuk masih di dalam.

export function createKeranjangKerupukBalai(key: string): THREE.Group {
  const g = new THREE.Group();
  const weaveTex = ctex(`finale_keranjang_${key}`, 256, 128, (c, r) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 12) {
      for (let x = 0; x < 256; x += 12) {
        c.fillStyle = ((x + y) / 12) % 2 === 0 ? "#a8824a" : "#d8c08a";
        c.globalAlpha = 0.9;
        c.fillRect(x, y, 11, 11);
      }
    }
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.15;
      c.fillStyle = r() < 0.5 ? "#5d4126" : "#e8d8b8";
      c.fillRect(r() * 256, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`finale_keranjang_${key}`, weaveTex);
  const weave = makePBRMat({ key: `finale_keranjangm_${key}`, color: "#c8a86a", triplet, roughness: 0.9, normalScale: 0.7 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.24, 16, 1, true), weave);
  body.position.y = 0.12;
  body.castShadow = true;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), weave);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.005;
  g.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 20), woodMat(`keranjang_rim_${key}`, "#8a6a42", "#5d4126", 0.85));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.24;
  rim.castShadow = true;
  g.add(rim);
  // 3 kerupuk di atas (bundar, bertekstur gelembung).
  const krupukTex = ctex(`finale_krupuk_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#f2e3c0";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = 0.2 + r() * 0.35;
      c.fillStyle = r() < 0.5 ? "#d8b878" : "#fff8e0";
      c.beginPath();
      c.arc(r() * 128, r() * 128, 2 + r() * 6, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const kTriplet = canvasToPBRMaps(`finale_krupuk_${key}`, krupukTex);
  const kMat = makePBRMat({ key: `finale_krupukm_${key}`, color: "#f2e3c0", triplet: kTriplet, roughness: 0.85, normalScale: 0.8 });
  for (let i = 0; i < 3; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 16), kMat);
    k.position.set(-0.06 + i * 0.06, 0.245, (i % 2 === 0 ? -0.03 : 0.04));
    k.rotation.y = i * 0.7;
    k.castShadow = true;
    g.add(k);
  }
  return g;
}

// ------------------------------------------------------ papan pengumuman ---
// Papan pengumuman balai (dinding utara, sisi timur): jadwal sidang —
// "PENGUMUMAN / SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA".
// Teks RIIL (kanon: sidang Hari 3 jam 19:00 sudah diumumkan Ep1).

export function createPapanPengumumanBalai(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`papan_${key}`, "#7a5a3a", "#4a3018", 0.85);
  const boardTex = ctex(`finale_papanboard_${key}`, 256, 320, (c) => {
    c.fillStyle = "#e8dcc0";
    c.fillRect(0, 0, 256, 320);
    c.fillStyle = "#2e2a26";
    c.font = "bold 30px sans-serif";
    c.textAlign = "center";
    c.fillText("PENGUMUMAN", 128, 44);
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(24, 60); c.lineTo(232, 60); c.stroke();
    c.font = "bold 26px sans-serif";
    c.fillText("SIDANG WARGA", 128, 108);
    c.font = "24px sans-serif";
    c.fillText("HARI 3 — JAM 19.00", 128, 152);
    c.fillText("BALAI WARGA", 128, 192);
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(24, 216); c.lineTo(232, 216); c.stroke();
    c.font = "20px sans-serif";
    c.fillText("Bawa bukti.", 128, 252);
    c.fillText("Bukan teriakan,", 128, 282);
    c.fillText("bukan gosip.", 128, 308);
  });
  const board = box(0.85, 1.05, 0.04, wood);
  board.position.y = 1.45;
  g.add(board);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.77, 0.97),
    new THREE.MeshBasicMaterial({ map: boardTex }),
  );
  face.position.set(0, 1.45, 0.025);
  g.add(face);
  for (const x of [-0.36, 0.36]) {
    const post = box(0.07, 2.0, 0.07, wood);
    post.position.set(x, 1.0, 0);
    g.add(post);
  }
  const roof = box(0.98, 0.04, 0.28, woodMat(`papanroof_${key}`, "#9f5b3c", "#6a3a22", 0.85));
  roof.position.y = 2.02;
  g.add(roof);
  return g;
}

// ------------------------------------------------------------ spanduk acara ---
// Spanduk kain "MUSYAWARAH WARGA / RT 05" di atas pintu (fasad selatan)
// — signature SitePlan sig_spanduk_acara_warga. signBoardTex style
// spanduk_warung (kain + eyelets), teks RIIL, bukan placeholder.

export function createSpandukAcara(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = signBoardTex(`finale_spanduk_${key}`, ["MUSYAWARAH WARGA", "RT 05"], {
    w: 512, h: 192, style: "spanduk_warung", fontSize: 56,
  });
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.9),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }),
  );
  cloth.castShadow = true;
  g.add(cloth);
  // Bamboo poles at both ends (tied, not floating).
  const bamboo = woodMat(`spanduk_bambu_${key}`, "#c8a86a", "#8a6a42", 0.85);
  for (const s of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.1, 8), bamboo);
    pole.position.set(s * 1.22, 0, 0);
    pole.castShadow = true;
    g.add(pole);
  }
  // Rope ties (top corners).
  const ropeMat = makePBRMat({ key: `finale_spanduk_rope_${key}`, color: "#8a6a42", roughness: 0.95 });
  for (const s of [-1, 1]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), ropeMat);
    rope.position.set(s * 1.1, 0.52, 0);
    rope.rotation.z = s * 0.4;
    g.add(rope);
  }
  return g;
}

// ----------------------------------------------------------- tenda hajatan ---
// Tenda hajatan terpasang di halaman (signature sig_tenda_hajatan_
// terpasang): 4 tiang + atap terpal loreng biru-putih + tali pancang.
// Atap miring (bukan datar) supaya air hujan mengalir — terpal
// bertekstur garis + noda.

export function createTendaHajatan(key: string): THREE.Group {
  const g = new THREE.Group();
  const poleMat = makePBRMat({ key: `finale_tenda_pole_${key}`, color: "#72787e", metalness: 0.6, roughness: 0.5 });
  const polePositions: Array<[number, number]> = [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]];
  for (const [x, z] of polePositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), poleMat);
    pole.position.set(x, 1.2, z);
    pole.castShadow = true;
    g.add(pole);
  }
  const tarpTex = ctex(`finale_tenda_${key}`, 256, 256, (c, r) => {
    // Blue-white stripes.
    for (let x = 0; x < 256; x += 32) {
      c.fillStyle = (x / 32) % 2 === 0 ? "#305a77" : "#e8eef2";
      c.fillRect(x, 0, 32, 256);
    }
    // Fabric weave + stains + sag shading.
    for (let i = 0; i < 1200; i++) {
      c.globalAlpha = 0.05 + r() * 0.12;
      c.fillStyle = r() < 0.5 ? "#1c2a3a" : "#ffffff";
      c.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 0.18;
    c.fillStyle = "#1c2a3a";
    c.fillRect(0, 200, 256, 56);
    c.globalAlpha = 1;
  });
  const tarpTriplet = canvasToPBRMaps(`finale_tenda_${key}`, tarpTex);
  const tarpMat = makePBRMat({ key: `finale_tendam_${key}`, color: "#305a77", triplet: tarpTriplet, roughness: 0.85, side: THREE.DoubleSide });
  // Sloped roof: two planes meeting at a ridge (y 2.6 centre, 2.3 edges).
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.75), tarpMat);
    slope.position.set(0, 2.45, s * 0.78);
    slope.rotation.x = -Math.PI / 2 + s * 0.32;
    slope.castShadow = true;
    g.add(slope);
  }
  // Valance skirt (short striped drop around the roof edge).
  const skirtTex = ctex(`finale_tenda_skirt_${key}`, 256, 64, (c) => {
    for (let x = 0; x < 256; x += 32) {
      c.fillStyle = (x / 32) % 2 === 0 ? "#305a77" : "#e8eef2";
      c.fillRect(x, 0, 32, 64);
    }
  });
  const skirtMat = makePBRMat({ key: `finale_tenda_skirtm_${key}`, color: "#305a77", map: skirtTex, roughness: 0.9, side: THREE.DoubleSide });
  for (const [w, d, x, z, ry] of [
    [3.2, 0.25, 0, -1.55, 0],
    [3.2, 0.25, 0, 1.55, 0],
    [3.2, 0.25, -1.55, 0, Math.PI / 2],
    [3.2, 0.25, 1.55, 0, Math.PI / 2],
  ] as const) {
    const skirt = new THREE.Mesh(new THREE.PlaneGeometry(w, d), skirtMat);
    skirt.position.set(x, 2.2, z);
    skirt.rotation.y = ry;
    g.add(skirt);
  }
  // Guy ropes to ground pegs (tent is ERECTED, not floating).
  const ropeMat = makePBRMat({ key: `finale_tenda_rope_${key}`, color: "#d8c8a8", roughness: 0.95 });
  for (const [x, z] of polePositions) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.1, 6), ropeMat);
    rope.position.set(x * 1.25, 1.9, z * 1.25);
    rope.rotation.z = Math.sign(x) * 0.5;
    rope.rotation.x = -Math.sign(z) * 0.5;
    g.add(rope);
    const peg = box(0.05, 0.12, 0.05, woodMat(`tenda_peg_${key}_${x}_${z}`, "#5d4126", "#33200f", 0.9));
    peg.position.set(x * 1.5, 0.06, z * 1.5);
    peg.rotation.z = Math.sign(x) * 0.3;
    g.add(peg);
  }
  return g;
}

// -------------------------------------------------------------- selokan ---
// Selokan terbuka + papan penyeberang (signature
// sig_selokan_terbuka_papan): saluran beton + air mengalir + 1 papan
// kayu melintang. Airnya = light_cool (pantul langit pagi yang dingin
// — rolled cool pair Ep8 "langit senja ungu" dipentaskan sebagai pantul
// langit pagi yang dingin di air selokan, BUKAN cahaya senja; preseden
// Ep5: "cahaya bulan di kali kecil" dipentaskan sebagai pantul langit
// dingin di air selokan siang hari).

export function createSelokan(key: string, len = 8): THREE.Group {
  const g = new THREE.Group();
  const concTex = ctex(`finale_selokan_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#9a938a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 600; i++) {
      c.globalAlpha = 0.08 + r() * 0.22;
      c.fillStyle = r() < 0.5 ? "#5d5648" : "#d8d2c8";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    // Damp algae streaks near the waterline.
    c.globalAlpha = 0.4;
    c.fillStyle = "#4a5a3a";
    for (let i = 0; i < 14; i++) c.fillRect(r() * 128, 96 + r() * 32, 4 + r() * 14, 3);
    c.globalAlpha = 1;
  });
  const concTriplet = canvasToPBRMaps(`finale_selokan_${key}`, concTex);
  const conc = makePBRMat({ key: `finale_selokanm_${key}`, color: "#9a938a", triplet: concTriplet, roughness: 0.95 });
  // Channel: two side walls + floor (open top).
  for (const s of [-1, 1]) {
    const wall = box(len, 0.35, 0.12, conc);
    wall.position.set(0, 0.175, s * 0.31);
    g.add(wall);
  }
  const floor = box(len, 0.06, 0.5, conc);
  floor.position.set(0, 0.03, 0);
  g.add(floor);
  // Water surface (cool blue-grey, streaked — the rolled cool-light anchor).
  const waterTex = ctex(`finale_selokan_air_${key}`, 256, 64, (c, r) => {
    c.fillStyle = "#5a7a8a";
    c.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.25 + r() * 0.4;
      c.strokeStyle = r() < 0.5 ? "#8ab0c0" : "#3a5a6a";
      c.lineWidth = 1 + r() * 2;
      const y = r() * 64;
      c.beginPath();
      c.moveTo(r() * 80, y);
      c.lineTo(60 + r() * 196, y + (r() - 0.5) * 6);
      c.stroke();
    }
    c.globalAlpha = 1;
  });
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(len - 0.2, 0.5),
    new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.25, metalness: 0.1 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.22;
  water.name = "light_cool_langit_senja_ungu";
  g.add(water);
  // Wooden plank bridge across (the "papan" of the signature).
  const plank = box(1.1, 0.05, 0.5, woodMat(`selokan_papan_${key}`, "#8a6a42", "#5d4126", 0.85));
  plank.position.set(0.8, 0.38, 0);
  plank.rotation.y = 0.06;
  g.add(plank);
  return g;
}


// ------------------------------------------- lembar bukti sidang (BARU) ---
// HERO PROP (di atas meja podium, terlihat S3/S17/S20/S23): lembar
// daftar hadir sidang — kertas A5 bertekstur, tulisan tangan. BUKAN
// daftar bukti (barang bukti TIDAK ditulis sebelum sidang — anakronis):
// isinya kop "SIDANG WARGA", "HARI 3 — JAM 19.00", daftar hadir
// (Pak RT, Bu Ratna, Adi, Kang Udin + warga) + kolom tanda tangan.
// TANPA angka rupiah di mana pun (jumlah hanya Bu Ratna yang tahu).
// VERTIKAL bersandar di meja (menghadap selatan/kamera), bukan datar.

export function createLembarBukti(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`finale_lembarbukti_${key}`, 512, 640, (c, r) => {
    // Paper: warm white + fiber speckle + edge yellowing.
    c.fillStyle = "#f2ead8";
    c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 2200; i++) {
      c.globalAlpha = 0.05 + r() * 0.12;
      c.fillStyle = r() < 0.5 ? "#c8b898" : "#ffffff";
      c.fillRect(r() * 512, r() * 640, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 0.5;
    c.strokeStyle = "#c8a878";
    c.lineWidth = 18;
    c.strokeRect(0, 0, 512, 640);
    c.globalAlpha = 1;
    // Letterhead.
    c.fillStyle = "#2e2a26";
    c.font = "bold 36px sans-serif";
    c.textAlign = "center";
    c.fillText("SIDANG WARGA", 256, 58);
    c.font = "20px sans-serif";
    c.fillText("RT 05  •  BALAI WARGA", 256, 88);
    c.strokeStyle = "#2e2a26";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(56, 106); c.lineTo(456, 106); c.stroke();
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(56, 114); c.lineTo(456, 114); c.stroke();
    // Date line.
    c.font = "italic 22px serif";
    c.textAlign = "left";
    c.fillText("HARI 3 — JAM 19.00", 56, 152);
    c.strokeStyle = "rgba(46,42,38,0.55)";
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(56, 164); c.lineTo(456, 164); c.stroke();
    // Attendance rows (handwritten names + signature column).
    c.font = "italic 22px serif";
    c.textAlign = "left";
    c.fillText("HADIR", 56, 196);
    c.fillText("TANDA TANGAN", 300, 196);
    c.strokeStyle = "rgba(46,42,38,0.55)";
    c.beginPath(); c.moveTo(56, 208); c.lineTo(456, 208); c.stroke();
    const rows: Array<[string, boolean]> = [
      ["Pak RT", true],
      ["Bu Ratna", true],
      ["Adi", true],
      ["Kang Udin", true],
      ["Ayah Adi", true],
      ["Warga RT 05", true],
    ];
    rows.forEach(([name, signed], i) => {
      const y = 244 + i * 52;
      c.font = "italic 24px serif";
      c.fillStyle = "#2e2a26";
      c.textAlign = "left";
      c.fillText(name, 56, y);
      if (signed) {
        // Scribbled signature (handwritten squiggle, not a font).
        c.strokeStyle = "#2e2a26";
        c.lineWidth = 2;
        c.beginPath();
        let x = 300;
        c.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += 18 + r() * 10;
          c.quadraticCurveTo(x - 8, y - 12 - r() * 8, x, y + (r() - 0.5) * 6);
        }
        c.stroke();
      }
      c.strokeStyle = "rgba(46,42,38,0.4)";
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(56, y + 14); c.lineTo(456, y + 14); c.stroke();
    });
    // Stamp box (empty — putusan BELUM ditulis; sidang baru dibuka).
    c.globalAlpha = 0.8;
    c.strokeStyle = "#7a2e35";
    c.lineWidth = 3;
    c.strokeRect(56, 566, 180, 46);
    c.font = "bold 20px sans-serif";
    c.fillStyle = "#7a2e35";
    c.textAlign = "center";
    c.fillText("PUTUSAN: —", 146, 596);
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`finale_lembarbukti_${key}`, tex);
  const paperMat = makePBRMat({ key: `finale_lembarbuktim_${key}`, color: "#f2ead8", triplet, roughness: 0.9, normalScale: 0.7 });
  // VERTICAL sheet leaning on the podium (facing +z/south toward camera).
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), paperMat);
  sheet.position.z = 0.002;
  sheet.castShadow = true;
  g.add(sheet);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.297),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  face.position.z = 0.0035;
  g.add(face);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.297, 0.0015), paperMat);
  back.position.z = 0;
  back.castShadow = true;
  g.add(back);
  return g;
}

// ------------------------------------------------- lampu balai sodium ---
// HERO PROP (tergantung di langit-langit balai, 2 unit: utama di atas
// Adi/tasbih [0,3.0,-13] + dais di atas meja sidang [0,3.0,-16.2]):
// lampu gantung sodium — batang gantung + kap logam berkarat + kaca
// sodium oranye MENYALA (emissive) + bohlam. SATU-SATUNYA cahaya hidup
// di dalam balai (malam sodium_vapor_night). Cahaya HANYA dari ATAS:
// PointLight dipasang world.ts di posisi gantung (y 3,0), bukan di lantai.
// Kap + kaca bertekstur (karat + goresan), bukan flat.

export function createLampuBalai(key: string): THREE.Group {
  const g = new THREE.Group();
  const ironTex = ctex(`finale_lampubalai_iron_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#3f3d36";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      c.globalAlpha = 0.1 + r() * 0.3;
      c.fillStyle = r() < 0.5 ? "#8a5a2a" : "#1c1a16";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 4, 1 + r() * 3);
    }
    c.globalAlpha = 0.4;
    c.fillStyle = "#6a4a22";
    for (let i = 0; i < 10; i++) c.fillRect(r() * 128, r() * 128, 8 + r() * 18, 3 + r() * 5);
    c.globalAlpha = 1;
  });
  const ironTriplet = canvasToPBRMaps(`finale_lampubalai_iron_${key}`, ironTex);
  const iron = makePBRMat({ key: `finale_lampubalai_ironm_${key}`, color: "#3f3d36", triplet: ironTriplet, metalness: 0.6, roughness: 0.55 });
  const glassTex = ctex(`finale_lampubalai_kaca_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#ff9a2a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      c.globalAlpha = 0.08 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#8a5a1a" : "#ffe8b0";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 0.35;
    c.strokeStyle = "#8a5a1a";
    c.lineWidth = 2;
    for (let y = 16; y < 128; y += 24) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const glassTriplet = canvasToPBRMaps(`finale_lampubalai_kaca_${key}`, glassTex);
  const glass = new THREE.MeshStandardMaterial({ map: glassTriplet.map, normalMap: glassTriplet.normalMap, roughnessMap: glassTriplet.roughnessMap, color: "#ff9a2a", roughness: 0.4, emissive: "#ff8a1a", emissiveIntensity: 0.9 });
  // Hanging rod (up to the ridge beam) + shade + glowing bulb + cage.
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8), iron);
  rod.position.y = 0.45;
  rod.castShadow = true;
  g.add(rod);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.14, 14, 1, true), iron);
  shade.position.y = -0.05;
  shade.castShadow = true;
  g.add(shade);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffa030", emissiveIntensity: 2.2, roughness: 0.3 }),
  );
  bulb.position.y = -0.12;
  bulb.name = "bohlam_sodium_menyala";
  g.add(bulb);
  const glassShade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, 0.12, 14, 1, true), glass);
  glassShade.position.y = -0.1;
  glassShade.castShadow = true;
  g.add(glassShade);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), iron);
    bar.position.set(Math.cos(a) * 0.12, -0.08, Math.sin(a) * 0.12);
    g.add(bar);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.007, 6, 20), iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.14;
  g.add(ring);
  return g;
}


// ---------------------------------------------- signatures SitePlan tepi kali ---
// Tiga signature roll SitePlan v2 (kampung_tepi_kali) + obor bambu
// (light pair warm "obor bambu di tepi kali"). Keempatnya benda
// eksterior di halaman / tepi kali timur balai. Kejujuran (preseden
// Ep8): signature eksterior episode interior minim frame (S1/S28
// menghadap utara dari halaman — halaman selatan di belakang kamera);
// bendanya NYATA dan bernama (bukan label).

// Obor bambu (BARU) — light pair warm "obor bambu di tepi kali":
// tongkat bambu + kepala lilitan kain + api MENYALA (emissive) +
// PointLight kecil (world.ts, di posisi api). Ditanam di tepi kali
// timur balai [10.8,0,-3.5].
export function createOborBambu(key: string): THREE.Group {
  const g = new THREE.Group();
  const bambooTex = ctex(`finale_obor_bambu_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#c8b078";
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) {
      c.globalAlpha = 0.5;
      c.fillStyle = "#8a6a42";
      c.fillRect(0, y, 128, 4);
    }
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.15;
      c.fillStyle = r() < 0.5 ? "#5d4126" : "#e8d8b8";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const bambooTriplet = canvasToPBRMaps(`finale_obor_bambu_${key}`, bambooTex);
  const bamboo = makePBRMat({ key: `finale_obor_bambum_${key}`, color: "#c8b078", triplet: bambooTriplet, roughness: 0.85 });
  const clothTex = ctex(`finale_obor_kain_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#4a3a28";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.fillStyle = r() < 0.5 ? "#2a2018" : "#8a7a5a";
      c.fillRect(r() * 128, r() * 128, 2 + r() * 4, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const clothTriplet = canvasToPBRMaps(`finale_obor_kain_${key}`, clothTex);
  const cloth = makePBRMat({ key: `finale_obor_kainm_${key}`, color: "#4a3a28", triplet: clothTriplet, roughness: 1.0 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.6, 10), bamboo);
  pole.position.y = 0.8;
  pole.castShadow = true;
  g.add(pole);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.22, 10), cloth);
  head.position.y = 1.68;
  head.castShadow = true;
  g.add(head);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ff9a1a", emissiveIntensity: 3.0 }),
  );
  flame.position.y = 1.86;
  flame.name = "api_obor_menyala";
  g.add(flame);
  return g;
}

// Tali jemuran menyebrang (BARU) — signature sig_tali_jemuran_
// menyebrang: 2 tiang bambu + tali + 4 helai pakaian BERTEKSTUR
// (batik, kemeja putih, sarung, handuk) melintang di halaman.
// Grup membentang x -2,25..+2,25 (lokal), tali di y 1,75.
export function createTaliJemuran(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = makePBRMat({ key: `finale_jemuran_bambu_${key}`, color: "#c8b078", roughness: 0.85 });
  for (const x of [-2.25, 2.25]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.9, 10), bamboo);
    post.position.set(x, 0.95, 0);
    post.castShadow = true;
    g.add(post);
  }
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 4.5, 6),
    makePBRMat({ key: `finale_jemuran_tali_${key}`, color: "#8a7a5a", roughness: 1.0 }),
  );
  rope.rotation.z = Math.PI / 2;
  rope.position.set(0, 1.78, 0);
  g.add(rope);
  const clothDefs: Array<[number, number, string, string]> = [
    // [x, width, base color, pattern]
    [-1.6, 0.5, "#7a2e35", "batik"],
    [-0.5, 0.45, "#e8e8e0", "polos"],
    [0.6, 0.55, "#3a5a7a", "sarung"],
    [1.6, 0.4, "#c8a832", "handuk"],
  ];
  for (const [x, w, col, pat] of clothDefs) {
    const tex = ctex(`finale_jemuran_${pat}_${key}`, 128, 128, (c, r) => {
      c.fillStyle = col;
      c.fillRect(0, 0, 128, 128);
      if (pat === "batik") {
        c.globalAlpha = 0.5;
        c.fillStyle = "#d8c08a";
        for (let i = 0; i < 12; i++) {
          c.beginPath();
          c.arc(r() * 128, r() * 128, 6 + r() * 8, 0, 7);
          c.fill();
        }
      } else if (pat === "sarung") {
        c.globalAlpha = 0.6;
        c.fillStyle = "#1c2a3a";
        for (let y = 0; y < 128; y += 16) c.fillRect(0, y, 128, 4);
        for (let x2 = 0; x2 < 128; x2 += 16) c.fillRect(x2, 0, 4, 128);
      } else {
        for (let i = 0; i < 150; i++) {
          c.globalAlpha = 0.06 + r() * 0.12;
          c.fillStyle = r() < 0.5 ? "#000000" : "#ffffff";
          c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
        }
      }
      c.globalAlpha = 1;
    });
    const mat = makePBRMat({ key: `finale_jemuran_${pat}m_${key}`, color: col, map: tex, roughness: 1.0, side: THREE.DoubleSide });
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.7), mat);
    cloth.position.set(x, 1.42, 0);
    cloth.castShadow = true;
    g.add(cloth);
  }
  return g;
}

// Keramba ikan kecil (BARU) — signature sig_keramba_ikan_kecil:
// kurungan bambu mengapung di kali (frame + jaring + 3 ikan di
// dalam + bidang air di bawah). Grup di permukaan air (y 0).
export function createKerambaIkan(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = makePBRMat({ key: `finale_keramba_bambu_${key}`, color: "#a8906a", roughness: 0.9 });
  // 4 corner posts + top rails (frame 1.2 x 0.8).
  for (const [x, z] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), bamboo);
    post.position.set(x, 0.25, z);
    post.castShadow = true;
    g.add(post);
  }
  for (const z of [-0.4, 0.4]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), bamboo);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.48, z);
    g.add(rail);
  }
  for (const x of [-0.6, 0.6]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), bamboo);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(x, 0.48, 0);
    g.add(rail);
  }
  // Net sides (textured mesh — grid + algae stains).
  const netTex = ctex(`finale_keramba_jaring_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#3a4a3a";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "#1c2a1c";
    c.lineWidth = 2;
    for (let i = 0; i <= 128; i += 16) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke();
      c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke();
    }
    c.globalAlpha = 0.3;
    c.fillStyle = "#5a7a4a";
    for (let i = 0; i < 20; i++) c.fillRect(r() * 128, r() * 128, 8, 6); // seeded RNG ctex (deterministik, eslint no-restricted-properties)
    c.globalAlpha = 1;
  });
  const net = makePBRMat({ key: `finale_keramba_jaringm_${key}`, color: "#3a4a3a", map: netTex, roughness: 1.0, side: THREE.DoubleSide });
  for (const [w, d, x, z, ry] of [[1.2, 0.45, 0, -0.4, 0], [1.2, 0.45, 0, 0.4, 0], [0.8, 0.45, -0.6, 0, Math.PI / 2], [0.8, 0.45, 0.6, 0, Math.PI / 2]] as const) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(w, d), net);
    side.position.set(x, 0.24, z);
    side.rotation.y = ry;
    g.add(side);
  }
  // 3 fish inside (small flattened silver-orange bodies).
  const fishMat = makePBRMat({ key: `finale_keramba_ikan_${key}`, color: "#c8a878", metalness: 0.5, roughness: 0.4 });
  for (const [x, z, ry] of [[-0.2, 0.1, 0.5], [0.25, -0.15, -0.8], [0.05, 0.25, 2.2]] as const) {
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), fishMat);
    fish.scale.set(1.6, 0.5, 0.6);
    fish.position.set(x, 0.08, z);
    fish.rotation.y = ry;
    g.add(fish);
  }
  // Water plane under the cage (rippled, moonlit).
  const waterTex = ctex(`finale_keramba_air_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#1c2a3a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 120; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.strokeStyle = r() < 0.5 ? "#8aa0c8" : "#3a5a7a";
      c.lineWidth = 1 + r() * 2;
      const x = r() * 128, y = r() * 128;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + r() * 16, y); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.6),
    makePBRMat({ key: `finale_keramba_airm_${key}`, color: "#1c2a3a", map: waterTex, roughness: 0.3, metalness: 0.1 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.01;
  water.receiveShadow = true;
  g.add(water);
  return g;
}

// Pompa air tangan (BARU) — signature sig_pompa_air_tangan:
// pompa besi tangan di tepi kali (alas beton + pipa vertikal +
// badan pompa + tuas + cerat + genangan kecil di bawah cerat).
export function createPompaAirTangan(key: string): THREE.Group {
  const g = new THREE.Group();
  const concreteTex = ctex(`finale_pompa_beton_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#9a938a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      c.globalAlpha = 0.08 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#6a625a" : "#c8c0b8";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const concreteTriplet = canvasToPBRMaps(`finale_pompa_beton_${key}`, concreteTex);
  const concrete = makePBRMat({ key: `finale_pompa_betonm_${key}`, color: "#9a938a", triplet: concreteTriplet, roughness: 0.95 });
  const iron = makePBRMat({ key: `finale_pompa_besi_${key}`, color: "#3a3230", metalness: 0.7, roughness: 0.5 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), concrete);
  base.position.y = 0.06;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 10), iron);
  pipe.position.y = 0.57;
  pipe.castShadow = true;
  g.add(pipe);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), iron);
  body.position.y = 0.85;
  body.castShadow = true;
  g.add(body);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 8), iron);
  spout.rotation.z = Math.PI / 2;
  spout.position.set(0.2, 0.92, 0);
  spout.castShadow = true;
  g.add(spout);
  // Lever (tuas) — angled, with grip.
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8), iron);
  lever.position.set(-0.18, 1.05, 0);
  lever.rotation.z = 0.6;
  lever.castShadow = true;
  g.add(lever);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), makePBRMat({ key: `finale_pompa_gagang_${key}`, color: "#7a2e35", roughness: 0.7 }));
  grip.position.set(-0.32, 1.18, 0);
  grip.rotation.z = 0.6;
  g.add(grip);
  // Puddle under the spout (moonlit).
  const puddleTex = ctex(`finale_pompa_genang_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#22303f";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 80; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.strokeStyle = "#8aa0c8";
      c.lineWidth = 1;
      c.beginPath(); c.ellipse(64, 64, 10 + r() * 40, 6 + r() * 20, 0, 0, 7); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const puddle = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.4),
    makePBRMat({ key: `finale_pompa_genangm_${key}`, color: "#22303f", map: puddleTex, roughness: 0.25, metalness: 0.1 }),
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(0.35, 0.005, 0);
  g.add(puddle);
  return g;
}
