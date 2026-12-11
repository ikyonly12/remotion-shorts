// props.ts — Lembar yang Robek (Ep7 season C "Anak yang Difitnah").
//
// Textured prop builders for the musala-subuh set. Reuse (aturan BIBLE
// §7 — HANYA props terverifikasi Ep1 yang dipakai ulang): createTasbih-
// Coklat, createKotakAmal, createSajadah, createTanggaKayu, createLampu-
// Gantung, createRakSandal, createRehal, createPapanPengumuman,
// createKetapang, woodMat — diimpor dari ../adi-dituduh-maling/props
// (read-only, folder Ep1 TIDAK disentuh).
//
// BARU di episode ini (semua BERTEKSTUR, tanpa kecuali — aturan user
// 2026-12-10 13:17 WIB):
//   - createLembarArisan — HERO PROP. Kertas sobekan buku arisan:
//     serat kertas + tepi robek tidak rata (alpha jagged) + lipatan +
//     tulisan tangan TERBACA: kop "BUKU ARISAN", nama "RATNA",
//     lingkaran MERAH di tanggal jatuh tempo "12 DES". TANPA angka
//     rupiah (kanon v5 — hanya Bu Ratna yang tahu jumlahnya).
//     ASUMSI tanggal (dilaporkan ke koordinator): Hari 3 = 12 Des 2026
//     (Hari 1 = 10 Des = 1 Rajab 1448H, riset Ramadan); jatuh tempo
//     hari ini = alasan lembar itu disembunyikan.
//   - createHpMati — HP Kang Udin: layar HITAM total, tanpa UI, tanpa
//     emissive (HP MATI — jangan tampilkan apa pun yang menyala).
//   - createSenterMati — senter kecil Kang Udin, MATI (tidak
//     dinyalakan — L1: "Jangan nyalain lampu lain").
//   - createLampuGantungSodium — lampu gantung + bohlam sodium MENYALA
//     (MeshBasicMaterial oranye terang; PointLight-nya di world.ts).
//   - createSajadahImam — sajadah imam + ujung tersingkap (flap
//     terangkat ~28°) — lembar menyembul dari bawahnya (S12–S13).
//   - Signatures SitePlan (kampung_sawah_pematang): createGubukJaga-
//     Sawah (+ petromak = light_warm), createSaluranIrigasi,
//     createWarungRokok.
//   - createPetromak — lampu petromak gubuk (nyala redup, api kecil).
import * as THREE from "three";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import {
  woodMat,
  createTasbihCoklat,
  createKotakAmal,
  createSajadah,
  createTanggaKayu,
  createLampuGantung,
  createRakSandal,
  createRehal,
  createPapanPengumuman,
  createKetapang,
} from "../adi-dituduh-maling/props";

export {
  woodMat,
  createTasbihCoklat,
  createKotakAmal,
  createSajadah,
  createTanggaKayu,
  createLampuGantung,
  createRakSandal,
  createRehal,
  createPapanPengumuman,
  createKetapang,
};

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

// ------------------------------------------------------------ lembar arisan ---

/**
 * HERO PROP — lembar sobekan buku arisan (0,21 x 0,28 m, ~A5).
 * Kanvas 512x640: serat kertas + noda tua + tepi KIRI robek tidak rata
 * (alpha jagged — sobek dari jilid buku; tiga tepi lain lurus) +
 * tulisan tangan TERBACA (S16 macro): kop "BUKU ARISAN", "Nama: RATNA",
 * baris iuran "Minggu 1/2 lunas, Minggu 3 —" (TANPA angka rupiah),
 * "Jatuh tempo: 12 DES" dilingkari MERAH + garis lipatan vertikal.
 * Mesh: satu plane DoubleSide + alphaTest (siluet robek sungguhan).
 * world.ts menaruhnya di LEMBAR_POS (setengah di bawah sajadah imam).
 */
export function createLembarArisan(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`lembar_arisan_${key}`, 512, 640, (c, r) => {
    // Luar kertas = transparan (siluet robek).
    c.clearRect(0, 0, 512, 640);
    // Bentuk kertas: tepi kiri robek (jagged), tepi lain lurus.
    c.beginPath();
    c.moveTo(64, 24);
    c.lineTo(488, 24);
    c.lineTo(488, 616);
    c.lineTo(72, 616);
    // Tepi kiri robek: zig-zag naik.
    let y = 616;
    let x = 72;
    while (y > 24) {
      y -= 18 + r() * 26;
      x = 48 + r() * 34;
      c.lineTo(Math.max(30, x), Math.max(24, y));
    }
    c.closePath();
    // Serat kertas.
    c.save();
    c.clip();
    c.fillStyle = "#f2ead8";
    c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 2600; i++) {
      c.globalAlpha = 0.05 + r() * 0.12;
      c.fillStyle = r() < 0.5 ? "#c8b898" : "#ffffff";
      c.fillRect(40 + r() * 450, 20 + r() * 600, 1 + r() * 2, 1 + r() * 2);
    }
    // Noda tua (kopi/usia) — samar.
    for (let i = 0; i < 7; i++) {
      c.globalAlpha = 0.05 + r() * 0.06;
      c.fillStyle = "#a8824a";
      c.beginPath();
      c.arc(60 + r() * 400, 40 + r() * 560, 12 + r() * 30, 0, 7);
      c.fill();
    }
    // Garis lipatan vertikal (tengah, untuk S24) + garis tulis.
    c.globalAlpha = 0.16;
    c.strokeStyle = "#8a7a5a";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(268, 24); c.lineTo(268, 616); c.stroke();
    c.globalAlpha = 0.12;
    for (let y = 150; y < 560; y += 52) {
      c.beginPath(); c.moveTo(90, y); c.lineTo(460, y); c.stroke();
    }
    c.globalAlpha = 1;
    // --- Tulisan tangan (tinta biru-hitam, italic serif = tulisan tangan).
    c.fillStyle = "#2a2a4a";
    c.textAlign = "center";
    c.font = "bold 40px Georgia, serif";
    c.fillText("BUKU ARISAN", 276, 84);
    c.strokeStyle = "#2a2a4a";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(96, 100); c.lineTo(456, 100); c.stroke();
    c.textAlign = "left";
    c.font = "italic 34px Georgia, serif";
    c.fillText("Nama   :  RATNA", 92, 168);
    c.font = "italic 28px Georgia, serif";
    c.fillStyle = "#33334e";
    c.fillText("Minggu 1  —  lunas", 92, 232);
    c.fillText("Minggu 2  —  lunas", 92, 284);
    c.fillText("Minggu 3  —", 92, 336);
    c.font = "italic 30px Georgia, serif";
    c.fillStyle = "#2a2a4a";
    c.fillText("Jatuh tempo :", 92, 420);
    c.font = "bold italic 36px Georgia, serif";
    c.fillText("12 DES", 300, 420);
    // Lingkaran MERAH di tanggal jatuh tempo (S16: harus TERBACA).
    c.strokeStyle = "#c02020";
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(316, 410, 78, 34, -0.06, 0, 7);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(316, 410, 70, 28, -0.06, 0.4, 5.6);
    c.stroke();
    c.restore();
  });
  const triplet = canvasToPBRMaps(`lembar_${key}`, tex);
  const mat = makePBRMat({
    key: `lembarm_${key}`, color: "#f2ead8", triplet, roughness: 0.9,
  });
  // alphaTest via the material's map alpha: makePBRMat passes the map;
  // enforce torn silhouette with transparent + alphaTest on the mesh.
  (mat as THREE.MeshStandardMaterial).transparent = true;
  (mat as THREE.MeshStandardMaterial).alphaTest = 0.4;
  (mat as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), mat);
  paper.rotation.x = -Math.PI / 2;
  paper.receiveShadow = true;
  g.add(paper);
  return g;
}

// ----------------------------------------------------------------- HP mati ---

/** HP Kang Udin — layar HITAM total. Tanpa emissive, tanpa UI, tanpa cahaya. */
export function createHpMati(key: string): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = makePBRMat({ key: `hpm_body_${key}`, color: "#1a1a1e", roughness: 0.5, metalness: 0.3 });
  const body = box(0.07, 0.008, 0.14, bodyMat);
  g.add(body);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.062, 0.12),
    new THREE.MeshStandardMaterial({ color: "#050505", roughness: 0.15, metalness: 0.1 }),
  );
  screen.rotation.x = -Math.PI / 2;
  screen.position.y = 0.005;
  g.add(screen);
  const btn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.003, 10),
    makePBRMat({ key: `hpm_btn_${key}`, color: "#2a2a2e", roughness: 0.4, metalness: 0.5 }),
  );
  btn.position.set(0, 0.005, 0.066);
  g.add(btn);
  return g;
}

// -------------------------------------------------------------- senter mati ---

/** Senter kecil Kang Udin — MATI (tidak dinyalakan; L1: jangan nyalain lampu lain). */
export function createSenterMati(key: string): THREE.Group {
  const g = new THREE.Group();
  const metal = makePBRMat({ key: `senter_${key}`, color: "#3a3a40", roughness: 0.4, metalness: 0.7 });
  const tube = cyl(0.018, 0.02, 0.09, metal, 10);
  tube.rotation.x = Math.PI / 2;
  g.add(tube);
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.016, 12),
    new THREE.MeshStandardMaterial({ color: "#0a0a0c", roughness: 0.1, metalness: 0.2 }),
  );
  lens.position.set(0, 0, 0.046);
  g.add(lens);
  return g;
}

// ------------------------------------------------------- lampu gantung sodium ---

/**
 * Lampu gantung musala, bohlam sodium MENYALA: kabel + tudung kuningan
 * (seperti Ep1) + bohlam MeshBasicMaterial oranye terang (#ffb347 —
 * unlit shader = terbaca menyala di malam gelap). PointLight sodium
 * (y 2,6, dari ATAS) dipasang di world.ts, bukan di sini.
 */
export function createLampuGantungSodium(key: string): THREE.Group {
  const g = new THREE.Group();
  const cord = cyl(0.006, 0.006, 0.5, makePBRMat({ key: `sodiumcord_${key}`, color: "#2a2a2a", roughness: 0.9 }), 6);
  cord.position.y = 0.25;
  g.add(cord);
  const brass = makePBRMat({ key: `sodiumbrass_${key}`, color: "#8a6d2a", metalness: 0.7, roughness: 0.4 });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 16, 1, true), brass);
  shade.position.y = -0.06;
  shade.castShadow = true;
  g.add(shade);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#ffb347" }),
  );
  bulb.position.y = -0.14;
  g.add(bulb);
  // Cincin cahaya hangat di bawah tudung (piringan emissive tipis).
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(0.15, 16),
    new THREE.MeshBasicMaterial({ color: "#ff9a3c", transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
  );
  glow.rotation.x = Math.PI / 2;
  glow.position.y = -0.12;
  g.add(glow);
  return g;
}

// ------------------------------------------------------------- sajadah imam ---

/**
 * Sajadah imam (marun) + ujung tersingkap: flap 0,3 x 0,45 m terangkat
 * ~28° dari tepi selatan sajadah — lembar arisan menyembul dari
 * bawahnya (S12–S13). Flap memakai tekstur sajadah yang sama.
 */
export function createSajadahImam(key: string): THREE.Group {
  const g = new THREE.Group();
  const s = createSajadah(`imam_${key}`, "#5a2e3e", "#c9a227");
  g.add(s);
  // Flap terangkat: hinge di tepi SELATAN dunia. Grup sajadah diputar
  // π (kepala ke mihrab), jadi +z lokal = utara dunia: hinge HARUS di
  // z lokal -0,575 (= tepi selatan dunia -17,625, tempat lembar
  // menyembul). Nilai lama +0,575 menaruh flap di tepi UTARA (dekat
  // mihrab) — S12 "angkat ujung sajadah" jadi tidak nyambung dengan
  // lembar di tepi selatan. Flap memanjang ke tengah matras (lokal +z
  // = utara dunia); rotation.x -0,5 mengangkat ujung bebasnya ~0,11 m.
  const flapGroup = new THREE.Group();
  flapGroup.position.set(0, 0.015, -0.575);
  flapGroup.rotation.x = -0.5; // ~28° terangkat (ujung utara naik)
  const flap = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.45),
    (() => {
      const tex = ctex(`sajadahflap_${key}`, 128, 128, (c, r) => {
        c.fillStyle = "#5a2e3e";
        c.fillRect(0, 0, 128, 128);
        c.strokeStyle = "#c9a227";
        c.lineWidth = 5;
        c.strokeRect(10, 10, 108, 108);
        c.fillStyle = "#6a3a4a";
        for (let i = 0; i < 300; i++) {
          c.globalAlpha = 0.2;
          c.fillRect(r() * 128, r() * 128, 2, 2);
        }
        c.globalAlpha = 1;
      });
      const trip = canvasToPBRMaps(`sajadahflap_${key}`, tex);
      return makePBRMat({ key: `sajadahflapm_${key}`, color: "#5a2e3e", triplet: trip, roughness: 0.95 });
    })(),
  );
  flap.rotation.x = -Math.PI / 2;
  flap.position.set(0, 0, 0.225); // dari hinge ke tengah matras (utara dunia)
  flap.castShadow = true;
  flapGroup.add(flap);
  g.add(flapGroup);
  return g;
}

// ------------------------------------------------------- signatures sawah ---

/** Gubuk jaga sawah (sig): 4 tiang bambu + dinding anyaman + atap jerami. */
export function createGubukJagaSawah(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = woodMat(`gubuk_bambu_${key}`, "#c8a86a", "#8a6a42", 0.85);
  for (const [x, z] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]] as const) {
    const post = cyl(0.05, 0.06, 2.2, bamboo, 8);
    post.position.set(x, 1.1, z);
    g.add(post);
  }
  const floor = box(1.6, 0.08, 1.4, woodMat(`gubuk_lantai_${key}`, "#8a6a42", "#5d4126", 0.85));
  floor.position.y = 0.5;
  g.add(floor);
  const wallTex = ctex(`gubuk_anyam_${key}`, 128, 128, (c) => {
    c.fillStyle = "#b89a5e";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 3;
    for (let y = 0; y < 128; y += 16) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
    }
    for (let x = 0; x < 128; x += 16) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke();
    }
  });
  const wallTrip = canvasToPBRMaps(`gubuk_anyam_${key}`, wallTex);
  const wallMat2 = makePBRMat({ key: `gubuk_anyamm_${key}`, color: "#b89a5e", triplet: wallTrip, roughness: 0.9 });
  for (const z of [-0.6, 0.6]) {
    const wall = box(1.5, 1.0, 0.04, wallMat2);
    wall.position.set(0, 1.05, z);
    g.add(wall);
  }
  const thatchTex = ctex(`gubuk_jerami_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#a8824a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 400; i++) {
      c.globalAlpha = 0.2 + r() * 0.3;
      c.strokeStyle = r() < 0.5 ? "#6a4a28" : "#d8b878";
      c.lineWidth = 1 + r() * 2;
      const x = r() * 128;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 8, 128); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const thatchTrip = canvasToPBRMaps(`gubuk_jerami_${key}`, thatchTex);
  const thatch = makePBRMat({ key: `gubuk_jeramim_${key}`, color: "#a8824a", triplet: thatchTrip, roughness: 0.95 });
  for (const s of [-1, 1]) {
    const slope = box(1.9, 0.06, 1.1, thatch);
    slope.position.set(0, 2.5, s * 0.45);
    slope.rotation.x = s * 0.5;
    g.add(slope);
  }
  return g;
}

/** Saluran irigasi kecil (sig): 2 tanggul tanah + air gelap 0,5 m. */
export function createSaluranIrigasi(key: string): THREE.Group {
  const g = new THREE.Group();
  const earth = ctex(`irigasi_tanah_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#5a4a34";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.fillStyle = r() < 0.5 ? "#3a2c1e" : "#7a6242";
      c.beginPath(); c.arc(r() * 128, r() * 128, 1 + r() * 3, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  });
  const earthTrip = canvasToPBRMaps(`irigasi_tanah_${key}`, earth);
  const earthMat2 = makePBRMat({ key: `irigasi_tanahm_${key}`, color: "#5a4a34", triplet: earthTrip, roughness: 0.95 });
  for (const s of [-1, 1]) {
    const bank = box(0.35, 0.25, 6.0, earthMat2);
    bank.position.set(s * 0.42, 0.12, 0);
    bank.receiveShadow = true;
    g.add(bank);
  }
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 6.0),
    new THREE.MeshStandardMaterial({ color: "#1c2a30", roughness: 0.15, metalness: 0.3 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.06;
  g.add(water);
  return g;
}

/** Warung rokok pinggir jalan (sig, TUTUP subuh — gelap, tanpa lampu). */
export function createWarungRokok(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`warung_${key}`, "#7a5a3a", "#4a3018", 0.85);
  for (const [x, z] of [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]] as const) {
    const post = box(0.08, 2.0, 0.08, wood);
    post.position.set(x, 1.0, z);
    g.add(post);
  }
  const counter = box(1.7, 0.9, 0.7, wood);
  counter.position.y = 0.45;
  g.add(counter);
  const roof = box(2.0, 0.06, 1.6, woodMat(`warung_atap_${key}`, "#9f5b3c", "#6a3a22", 0.85));
  roof.position.y = 2.1;
  roof.rotation.x = 0.08;
  g.add(roof);
  // Dagangan: kotak-kotak kecil polos (tanpa merek) + toples kaca.
  const goodsCols = ["#c02020", "#2a5a8a", "#c9a227", "#3a6a3a", "#e8e0cc"];
  for (let i = 0; i < 6; i++) {
    const item = box(0.12, 0.16, 0.1, makePBRMat({ key: `warung_brg_${key}_${i}`, color: goodsCols[i % goodsCols.length], roughness: 0.7 }));
    item.position.set(-0.6 + (i % 3) * 0.3, 0.98, -0.15 + Math.floor(i / 3) * 0.3);
    g.add(item);
  }
  return g;
}

/** Lampu petromak gubuk: tangki kuningan + cerobong kaca + api kecil. */
export function createPetromak(key: string): THREE.Group {
  const g = new THREE.Group();
  const brass = makePBRMat({ key: `petromak_${key}`, color: "#8a6d2a", metalness: 0.8, roughness: 0.35 });
  const tank = cyl(0.07, 0.09, 0.1, brass, 12);
  tank.position.y = 0.05;
  g.add(tank);
  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.05, 0.16, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: "#e8dcc0", transparent: true, opacity: 0.4, roughness: 0.1, side: THREE.DoubleSide }),
  );
  chimney.position.y = 0.18;
  g.add(chimney);
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ff9a3c" }),
  );
  flame.position.y = 0.14;
  flame.scale.set(1, 1.6, 1);
  g.add(flame);
  return g;
}
