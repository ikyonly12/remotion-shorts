// props.ts — Lampu Pos Ronda (Ep6 season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). SATU set: pos ronda malam.
//
// Textured prop builders (pola Ep1/penutup: ctex canvas texture +
// canvasToPBRMaps normal/roughness + makePBRMat) — tidak ada flat
// colour di mana pun (aturan user 2026-12-10: SEMUA objek terlihat
// WAJIB bertekstur, terutama hero props).
//
// HERO PROPS (lihat world.ts defineHeroProp):
// - tasbih_coklat_r: 33 butir kayu BERTEKSTUR + simpul tali + manik
//   ujung PIPIH berinisial R — huruf R HARUS terbaca di macro S17
//   (3,1 dtk) + S19 replay sudut beda. R digambar di canvas texture
//   (bukan label/teks di layar — tidak ada overlay "R" di mana pun).
//   Di Ep1–Ep2 manik ujung POLOS (inisial buram); builder ini BARU
//   untuk Ep6 — JANGAN pakai createTasbihCoklat Ep1 di sini.
// - bangku_pos_ronda: bangku kayu serat (2 orang duduk: Kang Udin
//   barat, Adi timur), sandaran di sisi utara.
// - keranjang_kerupuk: anyaman rotan + kerupuk di atasnya (prop
//   kontinuitas Ep1 — builder sendiri, bukan impor dari Ep1).
// - kap_lampu_sodium + tiang_lampu: kap logam berkarat + kaca +
//   bohlam sodium menyala (satu-satunya cahaya), tiang di tepi jalan
//   dengan lengan 0,85 m ke barat.
// - lampu_teplok_gantung (signature): lampu minyak gantung TIDAK
//   menyala (dingin — cerita: hanya lampu sodium yang nyala).
// - saung_istirahat_kebun (signature): saung kecil di kebun timur.
// - pagar_bambu_miring (signature): pagar bambu miring di depan
//   dinding b2.
// - shelter pos ronda: atap miring tunggal (lean-to menempel dinding
//   timur rumah b2) + 2 tiang timur + slab tanah padat.
//
// REGISTRASI: builder di sini episode-local (seperti Ep1/penutup).
// Masuk experience/verified_props.json HANYA bila (1) builder
// dipindah ke src/core/, (2) lolos stills checklist hijau,
// (3) ada lesson — ketiganya belum ada untuk Ep6 (Fase 2).
// Sandal Adi = Mint GLB (bukan sculpt di sini): world.ts menaruh
// models/mint/rubber-flip-flops via placeCC0Model, targetHeight
// 0,033 (anak 0,15 m, preseden Ep2). JANGAN silver slide /
// 3DAssets Flip Flop Pair (keputusan FINAL user 2026-12-10).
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

/** Wood grain: long vertical streaks over a base colour. */
export function woodTex(key: string, base: string, dark: string): THREE.Texture {
  return ctex(`lampu_wood_${key}_${base}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`lampu_wood_${key}`, tex);
  return makePBRMat({ key: `lampu_woodm_${key}`, color: base, triplet, roughness });
}

/** Woven rattan: alternating over-under strips. */
export function weaveTex(key: string, c1: string, c2: string): THREE.Texture {
  return ctex(`lampu_weave_${key}`, 128, 128, (g, r) => {
    g.fillStyle = c1;
    g.fillRect(0, 0, 128, 128);
    const s = 16;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
        g.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);
        g.globalAlpha = 0.25;
        g.fillStyle = "#5d4126";
        g.fillRect(x * s + 1, y * s + s - 4, s - 2, 2);
        g.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 120; i++) {
      g.globalAlpha = 0.08 + r() * 0.14;
      g.fillStyle = r() < 0.5 ? "#3a2a14" : "#e8d8a8";
      g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
}

export function weaveMat(key: string, c1 = "#c8a86a", c2 = "#a8824a"): THREE.MeshStandardMaterial {
  const tex = weaveTex(key, c1, c2);
  const triplet = canvasToPBRMaps(`lampu_weave_${key}`, tex);
  return makePBRMat({ key: `lampu_weavem_${key}`, color: c1, triplet, roughness: 0.9 });
}

/** Rusted metal: dark base + orange-brown speckle blotches. */
export function rustTex(key: string, base: string): THREE.Texture {
  return ctex(`lampu_rust_${key}`, 128, 128, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = 0.15 + r() * 0.4;
      g.fillStyle = ["#8a4a22", "#6b3a1a", "#a86a30", "#4a2a14"][i % 4];
      g.beginPath();
      g.arc(r() * 128, r() * 128, 1 + r() * 5, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 24; i++) {
      g.globalAlpha = 0.2 + r() * 0.25;
      g.strokeStyle = "#3a2410";
      g.lineWidth = 0.8 + r() * 1.6;
      const x = r() * 128;
      g.beginPath();
      g.moveTo(x, r() * 40);
      g.lineTo(x + (r() - 0.5) * 10, r() * 40 + 40 + r() * 48);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

export function rustMat(key: string, base = "#4a4a42", roughness = 0.65): THREE.MeshStandardMaterial {
  const tex = rustTex(key, base);
  const triplet = canvasToPBRMaps(`lampu_rust_${key}`, tex);
  return makePBRMat({ key: `lampu_rustm_${key}`, color: base, triplet, roughness, metalness: 0.55 });
}

/** Corrugated iron (seng): vertical ribs + grime. */
export function sengTex(key: string, base = "#7a7d78"): THREE.Texture {
  return ctex(`lampu_seng_${key}`, 128, 128, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 16) {
      const grad = g.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0, "rgba(40,40,38,0.55)");
      grad.addColorStop(0.5, "rgba(255,255,250,0.28)");
      grad.addColorStop(1, "rgba(40,40,38,0.55)");
      g.fillStyle = grad;
      g.fillRect(x, 0, 16, 128);
    }
    for (let i = 0; i < 160; i++) {
      g.globalAlpha = 0.1 + r() * 0.3;
      g.fillStyle = r() < 0.5 ? "#5a3a22" : "#3a3a36";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 0.8 + r() * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

export function sengMat(key: string, base = "#7a7d78"): THREE.MeshStandardMaterial {
  const tex = sengTex(key, base);
  const triplet = canvasToPBRMaps(`lampu_seng_${key}`, tex);
  return makePBRMat({ key: `lampu_sengm_${key}`, color: base, triplet, roughness: 0.55, metalness: 0.6 });
}

/** Packed earth / old concrete slab: speckle + stains. */
export function earthSlabTex(key: string): THREE.Texture {
  return ctex(`lampu_slab_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#8a7a5e";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      g.globalAlpha = 0.1 + r() * 0.35;
      g.fillStyle = ["#6a5238", "#a8906a", "#5d4a30", "#b89a6a"][i % 4];
      g.beginPath();
      g.arc(r() * 256, r() * 256, 0.8 + r() * 3, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 8; i++) {
      g.globalAlpha = 0.25;
      g.strokeStyle = "#4a3a26";
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      const x = r() * 256;
      g.moveTo(x, 0);
      g.lineTo(x + (r() - 0.5) * 30, 256);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

/** Cracker (kerupuk): pale disc with fry bubbles. */
export function kerupukTex(key: string): THREE.Texture {
  return ctex(`lampu_kerupuk_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#f2e3c0";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.25 + r() * 0.4;
      g.fillStyle = r() < 0.6 ? "#d8b878" : "#fff8e0";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 1.5 + r() * 4, 0, 7);
      g.fill();
    }
    g.globalAlpha = 0.5;
    g.strokeStyle = "#c8a05a";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(64, 64, 58, 0, 7);
    g.stroke();
    g.globalAlpha = 1;
  });
}

/** Initial "R" — carved letter on pale wood (manik ujung tasbih).
 *  Huruf digambar di texture (bukan overlay teks di layar). */
export function initialRTex(key: string): THREE.Texture {
  return ctex(`lampu_initialR_${key}`, 128, 128, (g, r) => {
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

// --------------------------------------------------------------- tasbih ---

/**
 * Tasbih coklat berinisial R (Ep6 — PERTAMA KALI inisial terbaca).
 * 33 butir kayu BERTEKSTUR + tali simpul + rumbai. Manik ujung PIPIH
 * (cakram, seperti imamah asli) dengan huruf R terukir di muka
 * selatannya (plane texture initialRTex). Loop dibangun di bidang XY
 * (menghadap +Z); world.ts memutarnya menghadap kamera macro
 * (selatan, sedikit menengadah) supaya R terbaca di S17 + S19.
 * JANGAN pakai builder ini di Ep1/Ep2 (di sana manik POLOS — buram).
 */
export function createTasbihCoklatR(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "tasbih_coklat_r";
  const beadTex = woodTex(`tasbih_${key}`, "#5d3a1e", "#2e1c0c");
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
  const tassel = cyl(0.002, 0.007, 0.035, makePBRMat({ key: `tasbihtassel_${key}`, color: "#8a6d3a", roughness: 0.85 }), 8);
  tassel.position.set(0, -R * 0.72 - 0.035, 0);
  g.add(tassel);
  return g;
}

// --------------------------------------------------------------- bangku ---

/**
 * Bangku kayu pos ronda (2 orang, menghadap selatan / jalan).
 * Panjang X 1,3 m, dalam Z 0,45 m, duduk y 0,45, sandaran di sisi
 * utara (z -0,2 relatif). Serat kayu jelas. Origin di tengah bawah.
 *
 * FIX7 RE-STAGE (2026-12-11, MUS): sandaran DITURUNKAN 0,40 m
 * (tiang 0,72 -> 0,32; palang 0,78/0,93 -> 0,38/0,53; puncak
 * sandaran 0,995 -> 0,595). Akar: tiang sandaran barat (x -3,68)
 * jatuh TEPAT di x wajah Kang Udin dan membelah hidung+mulut dari
 * 7 sudut kamera (FIX6, bukti piksel pv_401: dagu Kang Udin duduk
 * y ~0,69, menunduk ~0,65; mata ~0,85-0,90; mulut ~0,73) — turun
 * 0,25 m saja TIDAK cukup (puncak 0,745 masih setinggi mulut).
 * Puncak 0,595 kini ~0,10 m DI BAWAH dagu (0,055 di bawah dagu
 * menunduk) sehingga wajah utuh dari S1/S4/S5/S7. Tiang tetap
 * memanjang ke tanah (kaki belakang bangku naik jadi sandaran,
 * seperti bangku kampung sungguhan) dan 2 palang tetap ada, jadi
 * bangku tetap TERBACA sebagai bangku bersandaran di wide (S26).
 * Aktor TIDAK pindah; kamera S1/S4/S5/S7 tidak diubah.
 */
export function createBangkuPosRonda(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "bangku_pos_ronda";
  const wood = woodMat(`bangku_${key}`, "#7a5a34", "#4a3018", 0.8);
  const woodDark = woodMat(`bangkudark_${key}`, "#5d4126", "#33200e", 0.85);
  // Seat: 3 planks along X.
  for (let i = 0; i < 3; i++) {
    const plank = box(1.3, 0.04, 0.14, wood);
    plank.position.set(0, 0.45, -0.14 + i * 0.15);
    g.add(plank);
  }
  // Legs (4) + stretchers.
  for (const [lx, lz] of [[-0.58, -0.16], [0.58, -0.16], [-0.58, 0.16], [0.58, 0.16]] as const) {
    const leg = box(0.07, 0.45, 0.07, woodDark);
    leg.position.set(lx, 0.225, lz);
    g.add(leg);
  }
  const stretcher = box(1.16, 0.05, 0.05, woodDark);
  stretcher.position.set(0, 0.15, -0.16);
  g.add(stretcher);
  const stretcher2 = box(1.16, 0.05, 0.05, woodDark);
  stretcher2.position.set(0, 0.15, 0.16);
  g.add(stretcher2);
  // Backrest (north side): 2 slats + 2 posts. FIX7: lowered 0,40 m
  // (posts 0,72 -> 0,32; slats 0,78/0,93 -> 0,38/0,53) so the top
  // (0,595) sits below the seated chin (~0,69; ~0,65 bowed).
  for (const bx of [-0.58, 0.58]) {
    const post = box(0.06, 0.55, 0.06, woodDark);
    post.position.set(bx, 0.32, -0.21);
    g.add(post);
  }
  for (const by of [0.38, 0.53]) {
    const slat = box(1.3, 0.09, 0.03, wood);
    slat.position.set(0, by, -0.21);
    g.add(slat);
  }
  return g;
}

// ------------------------------------------------------------ keranjang ---

/**
 * Keranjang kerupuk anyaman (prop kontinuitas Ep1 — builder sendiri).
 * Badan anyaman rotan (weave texture) + 6 kerupuk di atas + 2 kerupuk
 * berserakan di samping. Origin di alas keranjang.
 */
export function createKeranjangKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "keranjang_kerupuk";
  const weave = weaveMat(`keranjang_${key}`);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.24, 14, 1, true), weave);
  body.position.y = 0.12;
  body.castShadow = true;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), weave);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.005;
  g.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 20), weaveMat(`keranjangrim_${key}`, "#8a6a42", "#6b4a28"));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.24;
  g.add(rim);
  // Kerupuk piled on top.
  const kTex = kerupukTex(key);
  const kTriplet = canvasToPBRMaps(`keranjang_k_${key}`, kTex);
  const kMat = makePBRMat({ key: `keranjang_km_${key}`, color: "#f2e3c0", triplet: kTriplet, roughness: 0.9 });
  for (let i = 0; i < 6; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 14), kMat);
    const a = (i / 6) * Math.PI * 2;
    k.position.set(Math.cos(a) * 0.07, 0.25 + (i % 2) * 0.008, Math.sin(a) * 0.07);
    k.rotation.set((i % 3) * 0.15, 0, (i % 2) * 0.2);
    k.castShadow = true;
    g.add(k);
  }
  // 2 spilling beside the basket.
  for (let i = 0; i < 2; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 14), kMat);
    k.position.set(0.24 + i * 0.06, 0.006, 0.1 - i * 0.12);
    k.rotation.y = i * 0.7;
    k.castShadow = true;
    g.add(k);
  }
  return g;
}

// ------------------------------------------------------------ lampu ---

/**
 * Kepala lampu sodium: kap logam berkarat (kerucut) + kaca silinder +
 * bohlam sodium menyala (emissive oranye hangat). Origin di tengah
 * kepala; world.ts menggantungnya di ujung lengan tiang (y 2,8).
 */
export function createKapLampuSodium(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "kap_lampu_sodium";
  const rust = rustMat(`kap_${key}`, "#3f3d36", 0.6);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 16, 1, true), rust);
  cap.position.y = 0.1;
  cap.castShadow = true;
  g.add(cap);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 20), rust);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.04;
  g.add(rim);
  // Glass bell (warm, translucent) + sodium bulb (emissive).
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.12, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#ffb35c", emissive: "#ff9a2a", emissiveIntensity: 0.9,
      transparent: true, opacity: 0.55, roughness: 0.25, metalness: 0,
    }),
  );
  glass.position.y = -0.02;
  glass.name = "lampu_sodium_kaca";
  g.add(glass);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffa030", emissiveIntensity: 2.2, roughness: 0.3 }),
  );
  bulb.position.y = -0.02;
  bulb.name = "lampu_sodium_bohlam";
  g.add(bulb);
  return g;
}

/**
 * Tiang lampu pos ronda (Z4): tiang kayu/besi berkarat tinggi 2,8 m +
 * lengan horizontal 0,85 m ke barat (arah -X) + pelat alas.
 * Origin di alas tiang (tanah).
 */
export function createTiangLampu(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "tiang_lampu_pos_ronda";
  const rust = rustMat(`tiang_${key}`, "#4a4038", 0.7);
  const pole = cyl(0.05, 0.065, 2.8, rust, 10);
  pole.position.y = 1.4;
  g.add(pole);
  const arm = cyl(0.03, 0.03, 0.85, rust, 8);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.425, 2.8, 0);
  g.add(arm);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), rust);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 2.78;
  g.add(collar);
  const base = box(0.22, 0.06, 0.22, rustMat(`tiangbase_${key}`, "#3a3630", 0.75));
  base.position.y = 0.03;
  g.add(base);
  return g;
}

/**
 * Lampu teplok gantung (signature sig_lampu_teplok_gantung): lampu
 * minyak kuningan + cerobong kaca + sumbu — TIDAK MENYALA (dingin).
 * Cerita: hanya lampu sodium yang nyala di kampung malam ini; teplok
 * ini benda (light_warm_* SitePlan), bukan sumber cahaya hidup.
 * Origin di ujung atas gantungan kawat.
 */
export function createLampuTeplok(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_lampu_teplok_gantung";
  const brass = makePBRMat({ key: `teplokbrass_${key}`, color: "#8a6d2a", metalness: 0.8, roughness: 0.4 });
  const wire = cyl(0.004, 0.004, 0.3, rustMat(`teplokwire_${key}`, "#3a3630", 0.7), 6);
  wire.position.y = -0.15;
  g.add(wire);
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), brass);
  tank.scale.set(1, 0.75, 1);
  tank.position.y = -0.36;
  tank.castShadow = true;
  g.add(tank);
  const burner = cyl(0.025, 0.035, 0.05, brass, 10);
  burner.position.y = -0.3;
  g.add(burner);
  // Glass chimney, sooty, unlit (no emissive — cold lamp).
  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.05, 0.16, 12, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#8a8078", transparent: true, opacity: 0.4, roughness: 0.4, metalness: 0,
      side: THREE.DoubleSide,
    }),
  );
  chimney.position.y = -0.2;
  chimney.name = "teplok_cerobong_kaca";
  g.add(chimney);
  // Wick (dark, unlit) + a cold soot cap.
  const wick = box(0.015, 0.03, 0.004, makePBRMat({ key: `teplokwick_${key}`, color: "#1c1410", roughness: 0.95 }));
  wick.position.y = -0.27;
  g.add(wick);
  return g;
}

// --------------------------------------------------------------- saung ---

/**
 * Saung istirahat kebun (signature sig_saung_istirahat_kebun): 4 tiang
 * bambu + atap limasan seng + lantai panggung bilah bambu + bale
 * bambu di dalam. Jejak 1,4 x 1,6 m, tinggi ~2,5 m. Gelap di malam
 * hari (tidak ada lampu di dalamnya). Origin di tengah tanah.
 */
export function createSaungKebun(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_saung_istirahat_kebun";
  const bamboo = woodMat(`saungbambu_${key}`, "#c8a86a", "#8a6a42", 0.85);
  const bambooDark = woodMat(`saungbambudark_${key}`, "#a8824a", "#6b4a28", 0.85);
  // Floor platform (bamboo slats).
  for (let i = 0; i < 7; i++) {
    const slat = box(1.4, 0.04, 0.18, i % 2 === 0 ? bamboo : bambooDark);
    slat.position.set(0, 0.32, -0.7 + i * 0.23);
    g.add(slat);
  }
  // 4 posts.
  for (const [px, pz] of [[-0.62, -0.72], [0.62, -0.72], [-0.62, 0.72], [0.62, 0.72]] as const) {
    const post = box(0.09, 2.2, 0.09, bambooDark);
    post.position.set(px, 1.1 + 0.3, pz);
    g.add(post);
  }
  // Pyramid roof (4 planes) + ridge cap.
  const roofMat = sengMat(`saungroof_${key}`, "#8e5a3d");
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.7, 4), roofMat);
  roof.position.y = 2.75;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  const ridge = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), roofMat);
  ridge.position.y = 3.12;
  g.add(ridge);
  // Bale-bambu bench inside (low platform).
  for (let i = 0; i < 4; i++) {
    const slat = box(1.0, 0.04, 0.16, bamboo);
    slat.position.set(0, 0.55, -0.45 + i * 0.18);
    g.add(slat);
  }
  return g;
}

// --------------------------------------------------------- pagar miring ---

/**
 * Pagar bambu miring (signature sig_pagar_bambu_miring): 5 batang
 * bambu tegak miring ~12 derajat + 2 bilah melintang, panjang ~2,5 m
 * sepanjang dinding b2. Miringnya disengaja (bukan cacat) — pagar tua
 * yang sudah doyong. Origin di tengah bawah, pagar berjalan sepanjang Z.
 */
export function createPagarBambuMiring(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_pagar_bambu_miring";
  const bamboo = woodMat(`pagarbambu_${key}`, "#c8a86a", "#8a6a42", 0.85);
  const bambooDark = woodMat(`pagarbambudark_${key}`, "#a8824a", "#6b4a28", 0.85);
  for (let i = 0; i < 5; i++) {
    const pole = cyl(0.035, 0.04, 1.5, i % 2 === 0 ? bamboo : bambooDark, 8);
    pole.position.set(0, 0.72, -1.0 + i * 0.5);
    pole.rotation.x = 0.21; // ~12 deg lean (miring ke selatan)
    pole.rotation.z = 0.08;
    g.add(pole);
  }
  for (const ry of [0.55, 1.05]) {
    const rail = box(0.04, 0.05, 2.5, bambooDark);
    rail.position.set(0, ry, 0);
    rail.rotation.x = 0.1;
    g.add(rail);
  }
  return g;
}

// -------------------------------------------------------------- shelter ---

/**
 * Shelter pos ronda (lean-to menempel dinding timur rumah b2):
 * atap miring tunggal seng (tepi barat y 3,1 menempel dinding,
 * tepi timur y 2,7 di atas 2 tiang) + 2 tiang timur + 2 kasau +
 * slab tanah padat di bawah. Jejak X -4,1..-2,6 (lebar 1,55 m),
 * Z -12,7..-10,3 (panjang 2,4 m). Origin di tengah slab (y 0).
 * Tiang barat TIDAK ada — atap bersandar di dinding b2 (diukur:
 * dinding timur b2 x -4,15, atap barat x -4,1 = 0,05 m dari dinding).
 */
export function createPosRondaShelter(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "pos_ronda_shelter";
  const wood = woodMat(`shelter_${key}`, "#7a5a34", "#4a3018", 0.8);
  const woodDark = woodMat(`shelterdark_${key}`, "#5d4126", "#33200e", 0.85);
  // Slab: packed earth.
  const slabTex = earthSlabTex(key);
  const slabTriplet = canvasToPBRMaps(`shelter_slab_${key}`, slabTex);
  const slabMat = makePBRMat({ key: `shelter_slabm_${key}`, color: "#8a7a5e", triplet: slabTriplet, roughness: 0.95 });
  const slab = box(1.55, 0.06, 2.4, slabMat);
  slab.position.y = 0.03;
  slab.receiveShadow = true;
  slab.name = "pos_ronda_slab";
  g.add(slab);
  // Roof: single-slope seng, rotated ~14,5 deg (drop 0,4 m over 1,55 m).
  const roof = box(1.7, 0.05, 2.55, sengMat(`shelterroof_${key}`, "#7a6242"));
  roof.position.set(0, 2.9, 0);
  roof.rotation.z = 0.25; // high edge west (-X), low edge east (+X)
  roof.name = "pos_ronda_roof";
  g.add(roof);
  // Rafters under the roof (2, along Z).
  for (const rx of [-0.6, 0.6]) {
    const rafter = box(0.06, 0.08, 2.4, woodDark);
    rafter.position.set(rx, 2.82, 0);
    rafter.rotation.z = 0.25;
    g.add(rafter);
  }
  // 2 east posts (west side rests on b2's wall — no posts there).
  for (const pz of [-1.1, 1.1]) {
    const post = box(0.09, 2.7, 0.09, wood);
    post.position.set(0.72, 1.35, pz);
    g.add(post);
  }
  // East beam on top of the posts.
  const beam = box(0.08, 0.1, 2.4, woodDark);
  beam.position.set(0.72, 2.68, 0);
  g.add(beam);
  return g;
}
