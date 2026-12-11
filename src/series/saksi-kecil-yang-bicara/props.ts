// props.ts — Saksi Kecil yang Bicara (Episode 9, season C "Anak yang
// Difitnah", Fase 2, 2026-12-11). JALAN KAMPUNG SIANG — SET BARU.
//
// Semua builder episode-local (pola Ep1/Ep5/Ep6/Ep8 — BUKAN import
// lintas episode, isolasi per-episode). Semua objek terlihat WAJIB
// bertekstur (aturan user 2026-12-10): tidak ada mesh flat tanpa
// tekstur di file ini — tiap builder memakai canvas texture +
// canvasToPBRMaps + makePBRMat.
//
// DUA TASBIH (hero props — pembalikan episode):
// - createTasbihPolos: manik ujung cakram DATAR (imamah) TANPA huruf
//   — polosnya HARUS terbaca di macro S16 (bukan buram). Pola Ep6
//   `lampu-pos-ronda` createTasbihCoklatR (33 butir, R=0.055, cakram
//   0.013) — bentuk manik SAMA PERSIS dengan tasbih R, bedanya HANYA
//   plane huruf.
// - createTasbihR: cakram yang SAMA + plane R 0,026 m di muka +Z
//   (initialRTex: huruf R serif tebal gelap terukir + highlight
//   lipatan ukiran). Loop dibangun di bidang XY (menghadap +Z);
//   world.ts menaruhnya menghadap kamera macro (selatan-atas,
//   offset [0.3, 0.25, 0.8] — preseden Ep6, jarak ~0,89 m).
// Sandal = Mint GLB biru (world.ts, placeCC0Model) — JANGAN silver
// slide / 3DAssets Flip Flop Pair (keputusan FINAL user 2026-12-10).
import * as THREE from "three";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

function cyl(rt: number, rb: number, h: number, mat: THREE.Material, seg = 12): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true;
  return m;
}


/** Audit fix v6: material kecil pun WAJIB bertekstur (aturan user
 * 2026-12-10, tanpa kecuali) — grain canvas + PBR triplet. */
export function grainMat(key: string, color: string, dark: string, roughness = 0.85): THREE.MeshStandardMaterial {
  const tex = ctex(`saksi_grain_${key}`, 64, 64, (ctx, r) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 220; i++) {
      ctx.globalAlpha = 0.06 + r() * 0.18;
      ctx.fillStyle = r() < 0.5 ? dark : color;
      ctx.fillRect(r() * 64, r() * 64, 1 + r() * 4, 1 + r() * 2);
    }
    ctx.globalAlpha = 1;
  });
  return makePBRMat({ key: `saksi_grainm_${key}`, color, triplet: canvasToPBRMaps(`saksi_grain_${key}`, tex), roughness });
}

/** Wood grain: long vertical streaks over a base colour. */
export function woodTex(key: string, base: string, dark: string): THREE.Texture {
  return ctex(`saksi_wood_${key}_${base}`, 128, 128, (g, r) => {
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

export function woodMat(key: string, base: string, dark: string, roughness = 0.8): THREE.MeshStandardMaterial {
  const tex = woodTex(key, base, dark);
  const triplet = canvasToPBRMaps(`saksi_wood_${key}`, tex);
  return makePBRMat({ key: `saksi_woodm_${key}`, color: base, triplet, roughness });
}

/** Plaster: speckled + damp stains + hairline cracks. */
export function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`saksi_plaster_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      g.globalAlpha = 0.05 + r() * 0.14;
      g.fillStyle = r() < 0.5 ? "#8a7a5a" : "#ffffff";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
    }
    g.globalAlpha = 0.16;
    g.fillStyle = "#6a5a42";
    for (let i = 0; i < 8; i++) g.fillRect(r() * 256, 200 + r() * 56, 20 + r() * 50, 4 + r() * 10);
    g.globalAlpha = 0.3;
    g.strokeStyle = "#5d4a32";
    g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const x = r() * 256, y = r() * 256;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + 30 + r() * 40); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`saksi_plaster_${key}`, tex);
  return makePBRMat({ key: `saksi_plasterm_${key}`, color: col, triplet, roughness: 0.95, normalScale: 0.6 });
}

/** Roof tiles: overlapping arcs. */
export function roofTileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`saksi_roof_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#a65239";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = (x / 32 + y / 32) % 2 === 0 ? "#96503a" : "#b05a40";
        g.beginPath();
        g.arc(x + 16, y + 16, 15, 0, 7);
        g.fill();
        g.globalAlpha = 0.25;
        g.strokeStyle = "#6a3a22";
        g.lineWidth = 2;
        g.stroke();
        g.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.06 + r() * 0.15;
      g.fillStyle = r() < 0.5 ? "#5d3a22" : "#d8a078";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`saksi_roof_${key}`, tex);
  return makePBRMat({ key: `saksi_roofm_${key}`, color: "#a65239", triplet, roughness: 0.9, normalScale: 0.8, side: THREE.DoubleSide });
}

/** Leaf canopy: mottled greens. */
function leafMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`saksi_leaf_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#4c6245";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 700; i++) {
      g.globalAlpha = 0.15 + r() * 0.35;
      g.fillStyle = ["#3a4a35", "#5d7048", "#6f8a4a", "#2e3a28"][Math.floor(r() * 4)];
      g.beginPath();
      g.arc(r() * 128, r() * 128, 2 + r() * 5, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`saksi_leaf_${key}`, tex);
  return makePBRMat({ key: `saksi_leafm_${key}`, color: "#4c6245", triplet, roughness: 0.95, normalScale: 0.7 });
}

/** Bark: vertical furrows. */
function barkMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`saksi_bark_${key}`, 128, 256, (g, r) => {
    g.fillStyle = "#5d4630";
    g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.25 + r() * 0.4;
      g.strokeStyle = r() < 0.5 ? "#33241a" : "#8a6a48";
      g.lineWidth = 1 + r() * 3;
      const x = r() * 128;
      g.beginPath();
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + (r() - 0.5) * 12, 128, x + (r() - 0.5) * 8, 256);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`saksi_bark_${key}`, tex);
  return makePBRMat({ key: `saksi_barkm_${key}`, color: "#5d4630", triplet, roughness: 1.0, normalScale: 0.8 });
}

// ------------------------------------------------------------------ tasbih ---

/** Carved R: dark inset letter, bold serif, fills the face. */
export function initialRTex(key: string): THREE.Texture {
  return ctex(`saksi_initialR_${key}`, 128, 128, (g, r) => {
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

function tasbihBase(key: string): { g: THREE.Group; endY: number } {
  const g = new THREE.Group();
  const beadTex = woodTex(`tasbih_${key}`, "#5d3a1e", "#2e1c0c");
  const beadTriplet = canvasToPBRMaps(`tasbih_${key}`, beadTex);
  const beadMat = makePBRMat({ key: `tasbihm_${key}`, color: "#5d3a1e", triplet: beadTriplet, roughness: 0.55 });
  const n = 33;
  const R = 0.055;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const beadR = 0.0075 + ((i * 37) % 5) * 0.0004;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(beadR, 10, 8), beadMat);
    bead.position.set(Math.cos(a) * R, Math.sin(a) * R * 0.72, 0);
    bead.castShadow = true;
    g.add(bead);
  }
  const cord = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.0016, 6, 40),
    grainMat(`tasbihcord_${key}`, "#2e1c0c", "#170d05", 0.9),
  );
  cord.scale.set(1, 0.72, 1);
  g.add(cord);
  // End bead: FLAT disc (imamah) so the initial sits on a real face,
  // not smeared around a sphere. R plane on the +Z (south) face.
  const endBead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.006, 20),
    beadMat,
  );
  const endY = -R * 0.72 - 0.012;
  endBead.rotation.x = Math.PI / 2; // axis along Z
  endBead.position.set(0, endY, 0);
  endBead.castShadow = true;
  endBead.name = "tasbih_end_bead";
  g.add(endBead);
  return { g, endY };
}

/** Tasbih Pak Haji — manik ujung POLOS (tanpa huruf). Bentuk manik
 *  SAMA PERSIS dengan tasbih R; bedanya HANYA tidak ada plane R.
 *  Polosnya HARUS terbaca di macro S16 (bukan buram). */
export function createTasbihPolos(key: string): THREE.Group {
  const { g, endY } = tasbihBase(key);
  g.name = "tasbih_polos";
  // Knotted tassel below the end bead (same as the R tasbih).
  const tassel = cyl(0.002, 0.007, 0.035, grainMat(`tasbihpolos_tassel_${key}`, "#8a6d3a", "#5d4622", 0.85), 8);
  tassel.position.set(0, endY - 0.023, 0);
  g.add(tassel);
  return g;
}

/** Tasbih Adi — manik ujung berhuruf R terukir. R HARUS terbaca di
 *  macro S17 (verifikasi crop 2x, preseden Ep6). */
export function createTasbihR(key: string): THREE.Group {
  const { g, endY } = tasbihBase(key);
  g.name = "tasbih_coklat_r";
  const rTex = initialRTex(key);
  const rMat = new THREE.MeshStandardMaterial({
    map: rTex,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  const rPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.026), rMat);
  rPlane.position.set(0, endY, 0.0036);
  rPlane.name = "tasbih_r_initial";
  g.add(rPlane);
  const tassel = cyl(0.002, 0.007, 0.035, grainMat(`tasbihr_tassel_${key}`, "#8a6d3a", "#5d4622", 0.85), 8);
  tassel.position.set(0, endY - 0.023, 0);
  g.add(tassel);
  return g;
}

// ------------------------------------------------------- keranjang kerupuk ---

/** Keranjang anyaman + 3 kerupuk di atas (pola Ep8 — builder sendiri). */
export function createKeranjangKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  const weaveTex = ctex(`saksi_keranjang_${key}`, 256, 128, (c, r) => {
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
  const triplet = canvasToPBRMaps(`saksi_keranjang_${key}`, weaveTex);
  const weave = makePBRMat({ key: `saksi_keranjangm_${key}`, color: "#c8a86a", triplet, roughness: 0.9, normalScale: 0.7 });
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
  const krupukTex = ctex(`saksi_krupuk_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#f2e3c0";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = 0.2 + r() * 0.35;
      c.fillStyle = r() < 0.5 ? "#d8b878" : "#fff8e0";
      c.beginPath();
      c.arc(r() * 128, r() * 128, 1 + r() * 4, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const kTriplet = canvasToPBRMaps(`saksi_krupuk_${key}`, krupukTex);
  const krupukMat = makePBRMat({ key: `saksi_krupukm_${key}`, color: "#f2e3c0", triplet: kTriplet, roughness: 0.85, normalScale: 0.5 });
  for (let i = 0; i < 3; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.008, 18), krupukMat);
    k.position.set(-0.06 + i * 0.06, 0.245 + (i % 2) * 0.008, (i - 1) * 0.03);
    k.rotation.y = i * 0.7;
    k.rotation.z = (i - 1) * 0.06;
    k.castShadow = true;
    g.add(k);
  }
  return g;
}

// ------------------------------------------------------------ daun pintu ---

/**
 * Daun pintu kayu BERTEKSTUR (cat + serat + 2 panel + gagang).
 * Origin di TEPI ENGSEL bawah (local x=0 = engsel, daun menjorok +x;
 * local y=0 = lantai). world.ts menaruhnya sebagai anak hinge group
 * dan memutar hinge.rotation.y untuk membuka/menutup.
 * Lebar 0,88 m, tinggi 2,0 m, tebal 0,05 m.
 */
export function createDaunPintu(key: string, paintCol: string): THREE.Group {
  const g = new THREE.Group();
  const leafMat = woodMat(`pintu_${key}`, paintCol, "#3a2a18", 0.75);
  const geo = new THREE.BoxGeometry(0.88, 2.0, 0.05);
  geo.translate(0.44, 1.0, 0);
  const leaf = new THREE.Mesh(geo, leafMat);
  leaf.castShadow = true;
  leaf.name = "daun_pintu";
  g.add(leaf);
  // 2 recessed panels (thin inset boxes on both faces).
  const panelMat = woodMat(`pintu_panel_${key}`, paintCol, "#2a1a0c", 0.8);
  for (const py of [0.55, 1.45]) {
    for (const pz of [-0.028, 0.028]) {
      const panel = box(0.68, 0.62, 0.012, panelMat);
      panel.position.set(0.44, py, pz);
      g.add(panel);
    }
  }
  // Handle (knob + backplate) near the free edge.
  const knobMat = grainMat(`saksi_gagang_${key}`, "#8a7a4a", "#5d5030", 0.4);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), knobMat);
  knob.position.set(0.78, 1.0, 0.05);
  knob.castShadow = true;
  g.add(knob);
  const plate = box(0.05, 0.14, 0.012, knobMat);
  plate.position.set(0.78, 1.0, 0.028);
  g.add(plate);
  return g;
}

// ------------------------------------------------------------ bale warung ---

/** Bale warung bambu di lot hero kiri: platform + 4 tiang + atap
 *  seng miring + bangku + tikar. Origin di tengah bawah platform. */
export function createBaleWarung(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = woodMat(`warung_bambu_${key}`, "#c8b078", "#8a6a42", 0.85);
  const bambooDark = woodMat(`warung_bambudark_${key}`, "#a8824a", "#6a4a2a", 0.85);
  // Platform (planks along X).
  for (let i = 0; i < 7; i++) {
    const plank = box(2.4, 0.04, 0.2, i % 2 === 0 ? bamboo : bambooDark);
    plank.position.set(0, 0.32, -0.7 + i * 0.23);
    g.add(plank);
  }
  for (const [lx, lz] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]] as const) {
    const leg = box(0.09, 0.32, 0.09, bambooDark);
    leg.position.set(lx, 0.16, lz);
    g.add(leg);
  }
  // 4 posts + roof (single slope, seng berkarat).
  const sengTex = ctex(`saksi_seng_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#8a7a6a";
    c.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 16) {
      c.fillStyle = x % 32 === 0 ? "#7a6a5a" : "#9a8a7a";
      c.fillRect(x, 0, 14, 128);
    }
    for (let i = 0; i < 120; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.fillStyle = "#6a4a2a";
      c.fillRect(r() * 128, r() * 128, 2 + r() * 6, 1 + r() * 3);
    }
    c.globalAlpha = 1;
  });
  const sengTriplet = canvasToPBRMaps(`saksi_seng_${key}`, sengTex);
  const seng = makePBRMat({ key: `saksi_sengm_${key}`, color: "#8a7a6a", triplet: sengTriplet, roughness: 0.7, metalness: 0.35, side: THREE.DoubleSide });
  for (const [px, pz] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]] as const) {
    const post = box(0.09, 2.1, 0.09, bambooDark);
    post.position.set(px, 1.35, pz);
    g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), seng);
  roof.position.set(0, 2.5, 0);
  roof.rotation.x = -Math.PI / 2 + 0.18;
  roof.castShadow = true;
  g.add(roof);
  // Bench + woven mat on the platform.
  const bench = box(1.8, 0.06, 0.35, bambooDark);
  bench.position.set(0, 0.62, -0.45);
  g.add(bench);
  for (const bx of [-0.7, 0.7]) {
    const bleg = box(0.07, 0.28, 0.3, bambooDark);
    bleg.position.set(bx, 0.46, -0.45);
    g.add(bleg);
  }
  return g;
}

// ---------------------------------------------------------- musala pinggir ---

/** Musala kecil di sisi timur jalan: dinding plester krem, atap
 *  pelana genteng, pintu + jendela berjeruji di muka BARAT (menghadap
 *  jalan — jendela inilah yang dilihat saksi anak), menara kecil.
 *  Origin di tengah bawah. Lebar X 4,4 m, dalam Z 4,0 m, tinggi 3,4 m. */
export function createMusalaPinggir(key: string): THREE.Group {
  const g = new THREE.Group();
  const wall = plasterMat(`musala_${key}`, "#e8dcc0");
  const wall2 = plasterMat(`musala2_${key}`, "#dfd4ba");
  const trim = woodMat(`musala_trim_${key}`, "#7c5e2d", "#4a3018", 0.85);
  // West wall (faces road, x=-2.2): door opening x? — door + window
  // on the west face (local -X). Wall segments around door (z -0.6..0.6)
  // and window (z 1.2..2.2, y 1.2..2.0).
  const westSegA = box(0.15, 3.0, 1.4, wall);
  westSegA.position.set(-2.2, 1.5, -1.3);
  g.add(westSegA);
  const westSegB = box(0.15, 3.0, 1.2, wall);
  westSegB.position.set(-2.2, 1.5, 1.4);
  g.add(westSegB);
  const westLintel = box(0.15, 1.0, 1.2, wall);
  westLintel.position.set(-2.2, 2.5, 0);
  g.add(westLintel);
  const westSill = box(0.15, 1.2, 1.0, wall);
  westSill.position.set(-2.2, 0.6, 1.7);
  g.add(westSill);
  const westTop = box(0.15, 1.0, 1.0, wall);
  westTop.position.set(-2.2, 2.5, 1.7);
  g.add(westTop);
  // Door leaf (closed, wood) in the west doorway.
  const door = createDaunPintu(`musala_${key}`, "#6a4a2a");
  door.position.set(-2.2, 0, -0.44);
  door.rotation.y = Math.PI / 2; // leaf spans the doorway (along Z)
  g.add(door);
  // Window bars (west face, z 1.2..2.2, y 1.2..2.0).
  for (let y = 1.25; y <= 1.95; y += 0.35) {
    const bar = box(0.05, 0.05, 1.0, trim);
    bar.position.set(-2.22, y, 1.7);
    g.add(bar);
  }
  for (let z = 1.3; z <= 2.1; z += 0.4) {
    const bar = box(0.05, 0.8, 0.05, trim);
    bar.position.set(-2.22, 1.6, z);
    g.add(bar);
  }
  // East / north / south walls (solid).
  const east = box(0.15, 3.0, 4.0, wall2);
  east.position.set(2.2, 1.5, 0);
  g.add(east);
  const north = box(4.4, 3.0, 0.15, wall);
  north.position.set(0, 1.5, -2.0);
  g.add(north);
  const south = box(4.4, 3.0, 0.15, wall2);
  south.position.set(0, 1.5, 2.0);
  g.add(south);
  // Pitched roof: ridge along Z at x=0 (y 3.9), eaves y 3.0 at x=±2.5.
  // Each slope is a thin box rotated about Z (clean tilt in X-Y).
  const roofMat = roofTileMat(`musala_${key}`);
  const slopeLen = 2.66;
  const slopeAngle = Math.atan2(0.9, 2.5);
  for (const s of [-1, 1]) {
    const slope = box(slopeLen, 0.06, 4.8, roofMat);
    slope.position.set(s * 1.25, 3.45, 0);
    slope.rotation.z = -s * slopeAngle;
    slope.name = `atap_musala_${s < 0 ? "barat" : "timur"}`;
    g.add(slope);
  }
  const ridge = box(0.14, 0.12, 4.8, trim);
  ridge.position.set(0, 3.92, 0);
  g.add(ridge);
  // Small minaret at the NE corner.
  const mina = box(0.5, 3.6, 0.5, wall);
  mina.position.set(1.9, 1.8, -1.7);
  g.add(mina);
  const minaCap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 4), roofTileMat(`musala_mina_${key}`));
  minaCap.position.set(1.9, 4.05, -1.7);
  minaCap.rotation.y = Math.PI / 4;
  minaCap.castShadow = true;
  g.add(minaCap);
  return g;
}

// ------------------------------------------------------------ gapura + obor ---

/** Gapura RT di ujung utara jalan: 2 pilar plester + balok atas +
 *  papan kayu "RT 05". Origin di tengah bawah (tengah jalan).
 *  `halfW` = setengah jarak antar pilar (default 1,5; Ep9 memakai
 *  2,2 supaya pilar TIDAK menutup sightline S1/S2 — kamera S1 di
 *  [−2,5, 1,7, −13,5] menatap Adi di [0, 1, −10] lewat z=−12). */
export function createGapuraRT(key: string, halfW = 1.5): THREE.Group {
  const g = new THREE.Group();
  const pillar = plasterMat(`gapura_${key}`, "#dfd4ba");
  const trim = woodMat(`gapura_trim_${key}`, "#7c5e2d", "#4a3018", 0.85);
  for (const s of [-1, 1]) {
    const p = box(0.55, 3.0, 0.55, pillar);
    p.position.set(s * halfW, 1.5, 0);
    g.add(p);
    const cap = box(0.7, 0.18, 0.7, trim);
    cap.position.set(s * halfW, 3.05, 0);
    g.add(cap);
  }
  const beam = box(halfW * 2 + 0.6, 0.4, 0.3, trim);
  beam.position.set(0, 3.0, 0);
  g.add(beam);
  // Sign board: carved "RT 05" on wood (papan_kayu_cat — NEVER
  // green-white signboard).
  const signTex = ctex(`saksi_gapura_sign_${key}`, 256, 64, (c, r) => {
    c.fillStyle = "#7c5e2d";
    c.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.2;
      c.strokeStyle = "#4a3018";
      c.lineWidth = 1;
      // Deterministic seeded RNG from ctex (core/paint rng, seeded by
      // texture key) — same wood-grain streaks every render/frame
      // (@remotion/deterministic-randomness bans unseeded randomness).
      const y = r() * 64;
      c.beginPath(); c.moveTo(0, y); c.lineTo(256, y + 4); c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = "#f2ead8";
    c.font = "bold 40px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("RT 05", 128, 34);
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.4),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.85, side: THREE.DoubleSide }),
  );
  sign.position.set(0, 2.55, 0.17);
  g.add(sign);
  const signBack = sign.clone();
  signBack.position.set(0, 2.55, -0.17);
  signBack.rotation.y = Math.PI;
  g.add(signBack);
  return g;
}

/** Obor bambu (TIDAK menyala di siang hari — light pair warm hanya
 *  sebagai benda fisik; tidak ada PointLight siang). */
export function createOborGapura(key: string): THREE.Group {
  const g = new THREE.Group();
  const pole = cyl(0.035, 0.045, 1.1, woodMat(`obor_${key}`, "#8a6a42", "#5d4126", 0.85), 8);
  pole.position.y = 0.55;
  g.add(pole);
  const wrapTex = ctex(`saksi_obor_wrap_${key}`, 64, 64, (c, r) => {
    c.fillStyle = "#3a2a18";
    c.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.2 + r() * 0.3;
      c.fillStyle = r() < 0.5 ? "#2a1a0c" : "#6a4a2a";
      c.fillRect(r() * 64, r() * 64, 2 + r() * 4, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const wrapTriplet = canvasToPBRMaps(`saksi_obor_wrap_${key}`, wrapTex);
  const wrap = makePBRMat({ key: `saksi_oborwrapm_${key}`, color: "#3a2a18", triplet: wrapTriplet, roughness: 1.0 });
  const head = cyl(0.07, 0.05, 0.28, wrap, 10);
  head.position.y = 1.2;
  g.add(head);
  return g;
}

// -------------------------------------------------------------- pohon besar ---

/** Pohon besar di tepi plaza: batang bertekstur + 4 gumpal tajuk.
 *  Origin di pangkal batang. Tinggi ~4,5 m. */
export function createPohonBesar(key: string): THREE.Group {
  const g = new THREE.Group();
  const trunk = cyl(0.22, 0.34, 3.0, barkMat(key), 10);
  trunk.position.y = 1.5;
  g.add(trunk);
  const branchMat = barkMat(`cabang_${key}`);
  for (const [bx, by, bz, rz] of [[0.5, 3.1, 0.2, 0.6], [-0.5, 3.2, -0.2, -0.6], [0.1, 3.3, 0.5, 0.2]] as const) {
    const br = cyl(0.07, 0.12, 1.1, branchMat, 8);
    br.position.set(bx, by, bz);
    br.rotation.z = rz;
    g.add(br);
  }
  const leaf = leafMat(key);
  const blobs: Array<[number, number, number, number]> = [
    [0, 4.1, 0, 1.7], [1.1, 3.7, 0.4, 1.2], [-1.0, 3.8, -0.3, 1.2], [0.2, 3.6, -0.9, 1.0], [-0.2, 4.4, 0.5, 1.0],
  ];
  for (const [bx, by, bz, br] of blobs) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(br, 12, 10), leaf);
    b.position.set(bx, by, bz);
    b.castShadow = true;
    g.add(b);
  }
  return g;
}

// -------------------------------------------------------------- balai jauh ---

/** Balai warga dari kejauhan (S24 SAJA): dinding depan + atap pelana
 *  + pintu + 2 jendela, warna redup (jarak). TANPA interior — JANGAN
 *  bangun set balai di episode ini. Origin tengah bawah, muka ke utara. */
export function createBalaiJauh(key: string): THREE.Group {
  const g = new THREE.Group();
  const wall = plasterMat(`balaijauh_${key}`, "#d8cbb2");
  const trim = woodMat(`balaijauh_trim_${key}`, "#7c5e2d", "#4a3018", 0.85);
  const front = box(7.0, 3.2, 0.2, wall);
  front.position.set(0, 1.6, 0);
  g.add(front);
  const door = createDaunPintu(`balaijauh_${key}`, "#6a4a2a");
  door.position.set(-0.44, 0, -0.12);
  door.rotation.y = 0;
  g.add(door);
  for (const wx of [-2.4, 2.4]) {
    const win = box(1.0, 1.0, 0.06, trim);
    win.position.set(wx, 1.8, -0.12);
    g.add(win);
    const pane = box(0.8, 0.8, 0.02, grainMat(`saksi_balaijauh_kaca_${key}_${wx}`, "#3a4a5a", "#22303e", 0.3));
    pane.position.set(wx, 1.8, -0.16);
    g.add(pane);
  }
  const roofMat = roofTileMat(`balaijauh_${key}`);
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 2.6), roofMat);
    slope.position.set(0, 3.8, s * 1.15);
    slope.rotation.x = -Math.PI / 2 + s * 0.5;
    slope.castShadow = true;
    g.add(slope);
  }
  const ridge = box(7.8, 0.12, 0.3, trim);
  ridge.position.set(0, 4.35, 0);
  g.add(ridge);
  return g;
}

// ----------------------------------------------------------------- sumur ---

/** Sumur timba warga (signature SitePlan sig_sumur_timba_warga):
 *  cincin batu + rangka kayu + atap + tali + timba. */
export function createSumurTimba(key: string): THREE.Group {
  const g = new THREE.Group();
  const stoneTex = ctex(`saksi_sumur_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#9a938a";
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        c.fillStyle = ["#8a837a", "#a8a098", "#7a736a", "#989088"][(x + y) % 4];
        c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
      }
    }
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.1 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#5d564e" : "#c8c0b4";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const stoneTriplet = canvasToPBRMaps(`saksi_sumur_${key}`, stoneTex);
  const stone = makePBRMat({ key: `saksi_sumurm_${key}`, color: "#9a938a", triplet: stoneTriplet, roughness: 0.95, normalScale: 0.7 });
  const ring = cyl(0.62, 0.66, 0.85, stone, 16);
  ring.position.y = 0.425;
  g.add(ring);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 16),
    grainMat(`saksi_sumur_air_${key}`, "#2a4a3a", "#173026", 0.25),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.7;
  g.add(water);
  const wood = woodMat(`sumur_kayu_${key}`, "#7a5a34", "#4a3018", 0.85);
  for (const s of [-1, 1]) {
    const post = box(0.09, 1.9, 0.09, wood);
    post.position.set(s * 0.55, 0.95, 0);
    g.add(post);
  }
  const axle = cyl(0.05, 0.05, 1.3, wood, 8);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 1.75, 0);
  g.add(axle);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), roofTileMat(`sumur_${key}`));
  roof.position.set(0, 2.25, 0);
  roof.rotation.x = -Math.PI / 2 + 0.25;
  roof.castShadow = true;
  g.add(roof);
  const rope = cyl(0.012, 0.012, 0.9, grainMat(`saksi_sumur_tali_${key}`, "#c8b078", "#8a7448", 1.0), 6);
  rope.position.set(0, 1.3, 0);
  g.add(rope);
  const bucket = cyl(0.11, 0.09, 0.22, woodMat(`sumur_timbo_${key}`, "#8a6a42", "#5d4126", 0.85), 10);
  bucket.position.set(0, 0.95, 0);
  g.add(bucket);
  return g;
}

// ------------------------------------------------------------ tanaman toga ---

/** Tanaman toga di pagar (signature sig_tanaman_toga_pagar): 3 bak
 *  kayu + rumpun herbal bertekstur. */
export function createTanamanToga(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`toga_kayu_${key}`, "#8a6a42", "#5d4126", 0.85);
  const leaf = leafMat(`toga_${key}`);
  for (let i = 0; i < 3; i++) {
    const bed = box(1.1, 0.28, 0.5, wood);
    bed.position.set(i * 1.3, 0.14, 0);
    g.add(bed);
    for (let j = 0; j < 4; j++) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.16 + ((i + j) % 3) * 0.04, 8, 6), leaf);
      tuft.position.set(i * 1.3 - 0.35 + j * 0.24, 0.38, (j % 2 === 0 ? -0.08 : 0.08));
      tuft.castShadow = true;
      g.add(tuft);
    }
  }
  return g;
}

// ---------------------------------------------------------------- dressing ---

/** Jemuran: 2 tiang + tali + 3 kain bertekstur (dressing pekarangan). */
export function createJemuran(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`jemuran_${key}`, "#8a6a42", "#5d4126", 0.85);
  for (const s of [-1, 1]) {
    const post = cyl(0.04, 0.05, 1.7, wood, 8);
    post.position.set(s * 1.4, 0.85, 0);
    g.add(post);
  }
  const line = cyl(0.008, 0.008, 2.8, grainMat(`saksi_jemuran_tali_${key}`, "#e8e0cc", "#b0a488", 1.0), 6);
  line.rotation.z = Math.PI / 2;
  line.position.set(0, 1.6, 0);
  g.add(line);
  const clothCols = ["#c8a832", "#7a2e35", "#4a6b8a"];
  for (let i = 0; i < 3; i++) {
    const tex = ctex(`saksi_kain_${key}_${i}`, 64, 64, (c, r) => {
      c.fillStyle = clothCols[i];
      c.fillRect(0, 0, 64, 64);
      for (let k = 0; k < 60; k++) {
        c.globalAlpha = 0.1 + r() * 0.2;
        c.fillStyle = r() < 0.5 ? "#ffffff" : "#000000";
        c.fillRect(r() * 64, r() * 64, 1 + r() * 2, 1 + r() * 2);
      }
      c.globalAlpha = 1;
    });
    const triplet = canvasToPBRMaps(`saksi_kain_${key}_${i}`, tex);
    const cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.7),
      makePBRMat({ key: `saksi_kainm_${key}_${i}`, color: clothCols[i], triplet, roughness: 0.95, side: THREE.DoubleSide }),
    );
    cloth.position.set(-0.9 + i * 0.9, 1.25, 0);
    cloth.rotation.y = (i - 1) * 0.12;
    cloth.castShadow = true;
    g.add(cloth);
  }
  return g;
}

/** Tumpukan kayu bakar (dressing pekarangan). */
export function createTumpukanKayu(key: string): THREE.Group {
  const g = new THREE.Group();
  const logMat = barkMat(`kayu_${key}`);
  const cutMat = woodMat(`kayu_potong_${key}`, "#c8a06a", "#8a6a42", 0.9);
  let idx = 0;
  for (const row of [0, 1, 2]) {
    const n = 4 - row;
    for (let i = 0; i < n; i++) {
      const log = cyl(0.09, 0.09, 0.9, logMat, 8);
      log.rotation.z = Math.PI / 2;
      log.position.set(-0.45 + i * 0.3 + row * 0.15, 0.09 + row * 0.17, 0);
      g.add(log);
      const cut = new THREE.Mesh(new THREE.CircleGeometry(0.085, 10), cutMat);
      cut.position.set(0.46, 0.09 + row * 0.17, 0);
      cut.rotation.y = Math.PI / 2;
      g.add(cut);
      idx++;
    }
  }
  void idx;
  return g;
}

/** Pagar bambu sepanjang `len` m (dressing pekarangan). */
export function createPagarBambu(key: string, len: number): THREE.Group {
  const g = new THREE.Group();
  const bamboo = woodMat(`pagar_${key}`, "#c8b078", "#8a6a42", 0.9);
  const n = Math.max(2, Math.round(len / 0.12));
  for (let i = 0; i < n; i++) {
    const slat = cyl(0.025, 0.03, 1.1 + (i % 3) * 0.06, bamboo, 6);
    slat.position.set(-len / 2 + i * (len / n), 0.55, 0);
    g.add(slat);
  }
  for (const ry of [0.35, 0.85]) {
    const rail = box(len, 0.05, 0.04, bamboo);
    rail.position.set(0, ry, 0.03);
    g.add(rail);
  }
  return g;
}

/** Tempayan air tanah liat (dressing sumur): badan membulat + bibir +
    tekstur tanah liat bernoda air. */
export function createTempayan(key: string): THREE.Group {
  const g = new THREE.Group();
  const clayTex = ctex(`saksi_tempayan_${key}`, 128, 128, (ctx, r) => {
    ctx.fillStyle = "#a85c40";
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      ctx.globalAlpha = 0.06 + r() * 0.16;
      ctx.fillStyle = r() < 0.5 ? "#7a3a22" : "#c88a62";
      ctx.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = "#5d2e1a";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 20 + i * 28);
      ctx.lineTo(128, 16 + i * 28);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  const clay = makePBRMat({ key: `saksi_tempayanm_${key}`, color: "#a85c40", triplet: canvasToPBRMaps(`saksi_tempayan_${key}`, clayTex), roughness: 0.85 });
  const body = cyl(0.16, 0.24, 0.55, clay, 14);
  body.position.y = 0.28;
  g.add(body);
  const neck = cyl(0.14, 0.17, 0.12, clay, 14);
  neck.position.y = 0.6;
  g.add(neck);
  const rim = cyl(0.17, 0.15, 0.05, clay, 14);
  rim.position.y = 0.68;
  g.add(rim);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), grainMat(`saksi_tempayanair_${key}`, "#3a5a6a", "#243e4a", 0.15));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.66;
  g.add(water);
  return g;
}

/** Karung beras goni (dressing warung): badan goni bertekstur anyaman
    + ikatan tali di atas. */
export function createKarungBeras(key: string): THREE.Group {
  const g = new THREE.Group();
  const goniTex = ctex(`saksi_karung_${key}`, 128, 128, (ctx, r) => {
    ctx.fillStyle = "#d8c49a";
    ctx.fillRect(0, 0, 128, 128);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "#a8906a";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 128; i += 6) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
    }
    for (let i = 0; i < 120; i++) {
      ctx.globalAlpha = 0.08 + r() * 0.14;
      ctx.fillStyle = "#8a6a42";
      ctx.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    ctx.globalAlpha = 1;
  });
  const goni = makePBRMat({ key: `saksi_karungm_${key}`, color: "#d8c49a", triplet: canvasToPBRMaps(`saksi_karung_${key}`, goniTex), roughness: 0.95 });
  const body = cyl(0.26, 0.3, 0.55, goni, 12);
  body.position.y = 0.28;
  body.scale.x = 1.25;
  g.add(body);
  const tie = cyl(0.1, 0.16, 0.14, woodMat(`karung_tali_${key}`, "#8a6a42", "#5d4630", 0.9), 10);
  tie.position.y = 0.62;
  g.add(tie);
  return g;
}

/** Sapu lidi bersandar (dressing fasad rumah): gagang bambu miring +
    ikatan lidi bertekstur. */
export function createSapuLidi(key: string): THREE.Group {
  const g = new THREE.Group();
  const handle = cyl(0.02, 0.025, 1.1, woodMat(`sapu_gagang_${key}`, "#c8b078", "#8a6a42", 0.9), 8);
  handle.position.set(0, 0.62, 0);
  handle.rotation.z = 0.22;
  g.add(handle);
  const lidiTex = ctex(`saksi_sapu_${key}`, 64, 128, (ctx, r) => {
    ctx.fillStyle = "#a8906a";
    ctx.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.2 + r() * 0.4;
      ctx.strokeStyle = r() < 0.5 ? "#6a4a2a" : "#d8c49a";
      ctx.lineWidth = 1;
      const x = r() * 64;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - 0.5) * 8, 128); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  const lidi = makePBRMat({ key: `saksi_sapum_${key}`, color: "#a8906a", triplet: canvasToPBRMaps(`saksi_sapu_${key}`, lidiTex), roughness: 0.95 });
  const head = box(0.16, 0.42, 0.05, lidi);
  head.position.set(-0.13, 0.21, 0);
  head.rotation.z = 0.22;
  g.add(head);
  const bind = box(0.17, 0.04, 0.06, woodMat(`sapu_ikat_${key}`, "#8a6a42", "#5d4630", 0.9));
  bind.position.set(-0.1, 0.38, 0);
  bind.rotation.z = 0.22;
  g.add(bind);
  return g;
}

/** Pot tanaman di ambang musala (dressing): pot tanah liat + rumpun
    daun bertekstur. */
export function createPotTanaman(key: string): THREE.Group {
  const g = new THREE.Group();
  const pot = cyl(0.16, 0.11, 0.24, makePBRMat({ key: `saksi_potm_${key}`, color: "#a85c40", triplet: canvasToPBRMaps(`saksi_pot_${key}`, ctex(`saksi_pot_${key}`, 64, 64, (ctx, r) => {
    ctx.fillStyle = "#a85c40";
    ctx.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.06 + r() * 0.16;
      ctx.fillStyle = r() < 0.5 ? "#7a3a22" : "#c88a62";
      ctx.fillRect(r() * 64, r() * 64, 1 + r() * 3, 1 + r() * 2);
    }
    ctx.globalAlpha = 1;
  })), roughness: 0.85 }), 12);
  pot.position.y = 0.12;
  g.add(pot);
  const leaf = leafMat(`pot_${key}`);
  for (let i = 0; i < 7; i++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.4 + (i % 3) * 0.08, 6), leaf);
    blade.position.set((Math.sin(i * 2.4) * 0.07), 0.42, (Math.cos(i * 2.4) * 0.07));
    blade.rotation.z = Math.sin(i * 1.7) * 0.35;
    blade.castShadow = true;
    g.add(blade);
  }
  return g;
}
