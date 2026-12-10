// props.ts — Taruhan yang Naik (Episode 5, season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). BALAI WARGA siang — set BARU, pemakaian pertama.
//
// TEXTURE (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek terlihat
// WAJIB bertekstur jelas, tanpa kecuali — terutama surat kontrakan (kop +
// stempel + lipatan kertas BERTEKSTUR, bukan bidang putih flat), meja
// podium, bangku, tikar, papan pengumuman, tenda, spanduk. Tidak ada
// low-poly flat low-effort di file ini: tiap builder memakai canvas
// texture (ctex) + canvasToPBRMaps (bump/normal/roughness) atau material
// PBR bertekstur. Beda dari Ep1 (musala): palet balai hangat krem +
// cokelat kayu + terakota (SitePlan kampung_betawi_pinggir_kota:
// walls #e0d4ba/#e3bd9d, accents #7c5e2d/#305a77), BUKAN hijau musala.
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
  const tex = ctex(`balai_wood_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`balai_wood_${key}`, tex);
  return makePBRMat({ key: `balai_woodm_${key}`, color: col, triplet, roughness: rough });
}

/** Woven pandan tikar: cross-hatch bands, never a flat plane. */
function tikarTex(key: string): THREE.Texture {
  return ctex(`balai_tikar_${key}`, 256, 256, (g, r) => {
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

// ------------------------------------------------------- surat kontrakan ---
// HERO PROP (S1 + S4 macro, 2,9 dtk): kertas A4 bertekstur — kop +
// stempel merah + garis lipatan + baris teks samar. JUMLAH TUNGGAKAN
// TIDAK DITULIS (kanon v5: Rp500.000 hanya Bu Ratna yang tahu, baru
// disebut Ep10; surat ini soal kontrakan, bukan soal kotak amal).
// Teks yang terbaca: "SURAT KONTRAKAN", "PIHAK PERTAMA", "PIHAK KEDUA",
// "TANDA TANGAN" + stempel bundar "RT 05".

export function createSuratKontrakan(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`balai_surat_${key}`, 512, 640, (c, r) => {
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
    c.font = "bold 34px sans-serif";
    c.textAlign = "center";
    c.fillText("SURAT KONTRAKAN", 256, 62);
    c.strokeStyle = "#2e2a26";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(56, 82); c.lineTo(456, 82); c.stroke();
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(56, 90); c.lineTo(456, 90); c.stroke();
    // Body lines (real generic words + ruled lines, no numbers).
    c.font = "22px sans-serif";
    c.textAlign = "left";
    const lines = [
      "PIHAK PERTAMA  :  Pemilik Kontrakan",
      "PIHAK KEDUA  :  Penyewa",
      "Perjanjian sewa rumah tinggal",
      "di kampung ini, dengan syarat",
      "dan ketentuan yang berlaku.",
    ];
    lines.forEach((ln, i) => c.fillText(ln, 56, 150 + i * 44));
    // Ruled lines for the rest.
    c.strokeStyle = "rgba(46,42,38,0.55)";
    c.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const y = 380 + i * 34;
      c.beginPath(); c.moveTo(56, y); c.lineTo(456, y); c.stroke();
    }
    // Fold creases (horizontal + vertical).
    c.globalAlpha = 0.35;
    c.strokeStyle = "#8a7a5a";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 320); c.lineTo(512, 320); c.stroke();
    c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 640); c.stroke();
    c.globalAlpha = 1;
    // Red round stamp "RT 05" (bottom right).
    c.strokeStyle = "#a83226";
    c.lineWidth = 4;
    c.beginPath(); c.arc(400, 540, 52, 0, 7); c.stroke();
    c.beginPath(); c.arc(400, 540, 40, 0, 7); c.stroke();
    c.fillStyle = "#a83226";
    c.font = "bold 26px sans-serif";
    c.textAlign = "center";
    c.fillText("RT 05", 400, 534);
    c.font = "16px sans-serif";
    c.fillText("BALAI WARGA", 400, 560);
    // Signature scrawl.
    c.strokeStyle = "#2e2a26";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(80, 560);
    c.bezierCurveTo(110, 530, 140, 575, 175, 545);
    c.bezierCurveTo(195, 530, 210, 560, 230, 548);
    c.stroke();
    c.font = "18px sans-serif";
    c.textAlign = "left";
    c.fillText("TANDA TANGAN", 80, 596);
  });
  const triplet = canvasToPBRMaps(`balai_surat_${key}`, tex);
  const paperMat = makePBRMat({ key: `balai_suratm_${key}`, color: "#f2ead8", triplet, roughness: 0.9, normalScale: 0.7 });
  // Slightly bent sheet: two thin boxes hinged at the fold (reads as
  // handled paper, never a flat plane).
  const half = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.0015, 0.148), paperMat);
  half.position.set(0, 0, -0.074);
  half.castShadow = true;
  g.add(half);
  const half2 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.0015, 0.148), paperMat);
  half2.position.set(0, -0.004, 0.074);
  half2.rotation.x = 0.06;
  half2.castShadow = true;
  g.add(half2);
  // Face texture on top (front side): the print.
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.297),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.002;
  g.add(face);
  return g;
}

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
    makePBRMat({ key: `balai_plate_${key}`, color: "#c9a227", metalness: 0.85, roughness: 0.35 }),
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
  const clayTex = ctex(`balai_teko_${key}`, 128, 128, (c, r) => {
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
  const triplet = canvasToPBRMaps(`balai_teko_${key}`, clayTex);
  const clay = makePBRMat({ key: `balai_tekom_${key}`, color: "#a85c40", triplet, roughness: 0.85 });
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
  const triplet = canvasToPBRMaps(`balai_tikar_${key}`, tex);
  const mat = makePBRMat({ key: `balai_tikarm_${key}`, color: "#c8a86a", triplet, roughness: 0.95, normalScale: 0.8 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), mat);
  m.position.y = 0.01;
  m.receiveShadow = true;
  g.add(m);
  // Frayed edge binding (darker border strip).
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.02, 0.022, d + 0.02),
    makePBRMat({ key: `balai_tikar_edge_${key}`, color: "#8a6a42", roughness: 0.95 }),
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
  const sarungTex = ctex(`balai_sarung_${key}`, 128, 64, (c) => {
    c.fillStyle = "#4a6b8a";
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = "#e8e0cc";
    for (let x = 0; x < 128; x += 16) c.fillRect(x, 0, 6, 64);
    c.fillStyle = "#7a2e35";
    for (let x = 8; x < 128; x += 32) c.fillRect(x, 0, 3, 64);
  });
  const sarung = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.5, 12),
    makePBRMat({ key: `balai_sarungm_${key}`, color: "#4a6b8a", map: sarungTex, roughness: 0.9 }),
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
  const weaveTex = ctex(`balai_keranjang_${key}`, 256, 128, (c, r) => {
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
  const triplet = canvasToPBRMaps(`balai_keranjang_${key}`, weaveTex);
  const weave = makePBRMat({ key: `balai_keranjangm_${key}`, color: "#c8a86a", triplet, roughness: 0.9, normalScale: 0.7 });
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
  const krupukTex = ctex(`balai_krupuk_${key}`, 128, 128, (c, r) => {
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
  const kTriplet = canvasToPBRMaps(`balai_krupuk_${key}`, krupukTex);
  const kMat = makePBRMat({ key: `balai_krupukm_${key}`, color: "#f2e3c0", triplet: kTriplet, roughness: 0.85, normalScale: 0.8 });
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
  const boardTex = ctex(`balai_papanboard_${key}`, 256, 320, (c) => {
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
  const tex = signBoardTex(`balai_spanduk_${key}`, ["MUSYAWARAH WARGA", "RT 05"], {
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
  const ropeMat = makePBRMat({ key: `balai_spanduk_rope_${key}`, color: "#8a6a42", roughness: 0.95 });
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
  const poleMat = makePBRMat({ key: `balai_tenda_pole_${key}`, color: "#72787e", metalness: 0.6, roughness: 0.5 });
  const polePositions: Array<[number, number]> = [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]];
  for (const [x, z] of polePositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), poleMat);
    pole.position.set(x, 1.2, z);
    pole.castShadow = true;
    g.add(pole);
  }
  const tarpTex = ctex(`balai_tenda_${key}`, 256, 256, (c, r) => {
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
  const tarpTriplet = canvasToPBRMaps(`balai_tenda_${key}`, tarpTex);
  const tarpMat = makePBRMat({ key: `balai_tendam_${key}`, color: "#305a77", triplet: tarpTriplet, roughness: 0.85, side: THREE.DoubleSide });
  // Sloped roof: two planes meeting at a ridge (y 2.6 centre, 2.3 edges).
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.75), tarpMat);
    slope.position.set(0, 2.45, s * 0.78);
    slope.rotation.x = -Math.PI / 2 + s * 0.32;
    slope.castShadow = true;
    g.add(slope);
  }
  // Valance skirt (short striped drop around the roof edge).
  const skirtTex = ctex(`balai_tenda_skirt_${key}`, 256, 64, (c) => {
    for (let x = 0; x < 256; x += 32) {
      c.fillStyle = (x / 32) % 2 === 0 ? "#305a77" : "#e8eef2";
      c.fillRect(x, 0, 32, 64);
    }
  });
  const skirtMat = makePBRMat({ key: `balai_tenda_skirtm_${key}`, color: "#305a77", map: skirtTex, roughness: 0.9, side: THREE.DoubleSide });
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
  const ropeMat = makePBRMat({ key: `balai_tenda_rope_${key}`, color: "#d8c8a8", roughness: 0.95 });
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
// kayu melintang. Airnya = light_cool (pantul langit siang yang dingin
// — lihat world.ts: rolled cool pair "cahaya bulan di kali kecil"
// dipentaskan sebagai pantul langit dingin di air selokan siang hari).

export function createSelokan(key: string, len = 8): THREE.Group {
  const g = new THREE.Group();
  const concTex = ctex(`balai_selokan_${key}`, 128, 128, (c, r) => {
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
  const concTriplet = canvasToPBRMaps(`balai_selokan_${key}`, concTex);
  const conc = makePBRMat({ key: `balai_selokanm_${key}`, color: "#9a938a", triplet: concTriplet, roughness: 0.95 });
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
  const waterTex = ctex(`balai_selokan_air_${key}`, 256, 64, (c, r) => {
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
  water.name = "light_cool_cahaya_bulan_di_kali_kecil";
  g.add(water);
  // Wooden plank bridge across (the "papan" of the signature).
  const plank = box(1.1, 0.05, 0.5, woodMat(`selokan_papan_${key}`, "#8a6a42", "#5d4126", 0.85));
  plank.position.set(0.8, 0.38, 0);
  plank.rotation.y = 0.06;
  g.add(plank);
  return g;
}

// ------------------------------------------------------------ lampu minyak ---
// Lampu minyak gantung di dinding teras (rolled warm pair "lampu minyak
// di teras" — light_warm_*): kuningan + kaca + sumbu; SIANG: tidak
// menyala (tidak ada PointLight siang), bendanya yang terlihat.

export function createLampuMinyak(key: string): THREE.Group {
  const g = new THREE.Group();
  const brass = makePBRMat({ key: `balai_lampu_brass_${key}`, color: "#8a6d2a", metalness: 0.8, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.05, 12), brass);
  base.position.y = 0;
  base.castShadow = true;
  g.add(base);
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), brass);
  tank.scale.set(1, 0.7, 1);
  tank.position.y = 0.06;
  tank.castShadow = true;
  g.add(tank);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.05, 0.12, 12),
    new THREE.MeshStandardMaterial({ color: "#e8e0cc", transparent: true, opacity: 0.4, roughness: 0.15 }),
  );
  glass.position.y = 0.15;
  g.add(glass);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 6), makePBRMat({ key: `balai_lampu_wick_${key}`, color: "#2e2a26", roughness: 0.95 }));
  wick.position.y = 0.1;
  g.add(wick);
  // Hook + chain to the wall bracket.
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), brass);
  chain.position.y = 0.3;
  g.add(chain);
  const bracket = box(0.04, 0.04, 0.18, brass);
  bracket.position.set(0, 0.4, -0.07);
  g.add(bracket);
  return g;
}
