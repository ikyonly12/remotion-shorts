// props.ts — episode-local textured prop builders (saksi-yang-dibungkam).
//
// TEXTURE RULE (user, standing, 2026-12-10 13:17-13:19 WIB): EVERY
// visible object MUST be textured, no exceptions — especially the hero
// props (pintu rumah saksi, jendela + gorden, uang jajan, kerupuk di
// selokan, keranjang anyaman Adi, selokan, dinding musala flashback +
// kotak amal S19). No flat/low-poly props. Builders follow the repo
// pattern (ctex + canvasToPBRMaps + makePBRMat). All positions are the
// world.ts caller's job; builders only build (groups at the origin,
// named). — v6: builder HP/gambar DIHAPUS (tidak ada gambar bukti).
//
// MEASURED GEOMETRY (replay out/replay_saksi.mjs + out/replay_saksi_b3.mjs,
// street roll seed 717830 — rumah saksi = generated house b3):
// - b3 east wall face x -3.94, plinth top y 0.30 (east edge x -3.89),
//   door keepout x -3.94..-3.04, z -12.77..-11.57 (centre z -12.17).
// - Door leaf + frame sit PROUD of the face (frame front x -3.76) so
//   the generated window unit (max protrusion x -3.78) stays hidden
//   inside the frame box.
// - Window unit on the face at z -11.19..-10.27 (centre z -10.73);
//   custom jendela frame front x -3.78 hides its protrusions.

import * as THREE from "three";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { Pen, rrect } from "../../core/toon";

// ---------------------------------------------------------------- helpers ---

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt: number, rb: number, h: number, mat: THREE.Material, seg = 12): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function woodFiberTex(key: string, base: string, streak: string): THREE.Texture {
  return ctex(`saksi_wood_${key}`, 128, 128, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = streak;
    for (let i = 0; i < 42; i++) {
      g.globalAlpha = 0.25 + r() * 0.5;
      g.lineWidth = 0.8 + r() * 2.2;
      const x = r() * 128;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + r() * 14 - 7, 42, x + r() * 14 - 7, 86, x + r() * 10 - 5, 128);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

function woodMat(key: string, base: string, streak: string, roughness = 0.8): THREE.MeshStandardMaterial {
  const tex = woodFiberTex(key, base, streak);
  const triplet = canvasToPBRMaps(`saksi_wood_${key}`, tex);
  return makePBRMat({ key: `saksi_woodm_${key}`, color: base, triplet, roughness });
}

// ------------------------------------------------------- pintu rumah saksi ---
//
// Pintu kayu rumah saksi (hero prop S2/S7/S8/S9) — kusen + daun pintu
// + gagang kuningan + engsel. Daun 1,2 m (z) x 2,1 m (y), duduk di atas
// plinth (y 0,30..2,40 di dunia). Dibangun menghadap +X (muka timur):
// kusen box x -0,18..0 (tebal ke dinding), daun di x 0 (front plane),
// engsel di jamb UTARA (z -0,6). world.ts memutar sub-grup daun
// (rotation.y) untuk ajar (S2/S7) dan menutup pelan (S8).

export function createPintuSaksi(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "pintu_rumah_saksi";
  const frameMat = woodMat(`pintu_frame_${key}`, "#5d4126", "#3a2812", 0.8);
  const leafTex = ctex(`saksi_daun_${key}`, 128, 256, (c, r) => {
    c.fillStyle = "#7a5c3e";
    c.fillRect(0, 0, 128, 256);
    // Serat kayu vertikal.
    c.strokeStyle = "#4a3220";
    for (let x = 8; x < 128; x += 14) {
      c.globalAlpha = 0.3 + r() * 0.4;
      c.lineWidth = 1 + r() * 2;
      c.beginPath();
      c.moveTo(x, 0);
      c.bezierCurveTo(x + r() * 8 - 4, 85, x + r() * 8 - 4, 170, x + r() * 6 - 3, 256);
      c.stroke();
    }
    c.globalAlpha = 1;
    // Panel: 2 kotak timbul (atas + bawah) + lis.
    c.strokeStyle = "#3a2812";
    c.lineWidth = 4;
    c.strokeRect(10, 10, 108, 104);
    c.strokeRect(10, 142, 108, 104);
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 2;
    c.strokeRect(16, 16, 96, 92);
    c.strokeRect(16, 148, 96, 92);
    // Noda aus + debu di bawah.
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = 0.1 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#3a2812" : "#a8825a";
      c.fillRect(r() * 128, 200 + r() * 56, 2, 2);
    }
    c.globalAlpha = 1;
  });
  const leafTriplet = canvasToPBRMaps(`saksi_daun_${key}`, leafTex);
  const leafMat = makePBRMat({ key: `saksi_daunm_${key}`, color: "#7a5c3e", triplet: leafTriplet, roughness: 0.75 });

  // Kusen: 2 jamb (utara/selatan) + ambang atas + ambang bawah (sill).
  // Kusen box: x -0,18..0, z -0,66..0,66, y 0..2,16 (relatif; world
  // menaruh grup di y 0,30 dunia = plinth top).
  for (const [w, h, d, x, y, z] of [
    [0.18, 2.16, 0.08, -0.09, 1.08, -0.62],
    [0.18, 2.16, 0.08, -0.09, 1.08, 0.62],
    [0.18, 0.08, 1.32, -0.09, 2.12, 0],
    [0.18, 0.06, 1.32, -0.09, 0.03, 0],
  ] as const) {
    const m = box(w, h, d, frameMat);
    m.position.set(x, y, z);
    m.name = "pintu_kusen";
    g.add(m);
  }
  // Daun pintu: sub-grup berengsel di jamb utara (z -0,58). Daun
  // 0,05 tebal, 1,16 lebar (z), 2,06 tinggi (y). world.ts memutar
  // `pintu_daun` (rotation.y): 0 = tertutup, + = membuka ke timur
  // (ke gang — ayun keluar, terlihat dari kamera OTS S2).
  const leafGroup = new THREE.Group();
  leafGroup.name = "pintu_daun";
  leafGroup.position.set(0, 0, -0.58);
  const leaf = box(0.05, 2.06, 1.16, leafMat);
  leaf.position.set(0, 1.05, 0.58);
  leaf.name = "pintu_daun_kayu";
  leafGroup.add(leaf);
  // Gagang kuningan (di sisi selatan daun, y 1,02).
  const knobMat = makePBRMat({ key: `saksi_knobm_${key}`, color: "#c9a227", metalness: 0.85, roughness: 0.3 });
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), knobMat);
  knob.position.set(0.045, 1.02, 1.06);
  leafGroup.add(knob);
  // Engsel (2, di jamb utara).
  const hingeMat = makePBRMat({ key: `saksi_hingem_${key}`, color: "#3a3a3a", metalness: 0.6, roughness: 0.5 });
  for (const hy of [0.5, 1.6]) {
    const hinge = box(0.02, 0.09, 0.05, hingeMat);
    hinge.position.set(0.02, hy, 0.02);
    leafGroup.add(hinge);
  }
  g.add(leafGroup);
  g.userData.doorLeaf = leafGroup;
  return g;
}

// ----------------------------------------------------- jendela + gorden ---
//
// Jendela rumah saksi (hero prop S10) — kusen + kaca + GORDEN bertekstur
// (bukan bidang polos) + wajah anak mengintip di balik gorden (sub-grup
// `anak_mengintip`, world.ts: visible HANYA di S10). Dibangun menghadap
// +X (muka timur): frame box x -0,16..0, bukaan z -0,6..0,6, y 0..0,9
// (relatif; world menaruh grup di y 1,05 dunia, tengah y 1,5 story).

export function createJendelaSaksi(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "jendela_rumah_saksi";
  const frameMat = woodMat(`jendela_frame_${key}`, "#5d4126", "#3a2812", 0.8);
  // Kusen: jamb kiri/kanan + ambang atas/bawah.
  for (const [w, h, d, x, y, z] of [
    [0.16, 0.98, 0.07, -0.08, 0.45, -0.6],
    [0.16, 0.98, 0.07, -0.08, 0.45, 0.6],
    [0.16, 0.07, 1.27, -0.08, 0.865, 0],
    [0.16, 0.07, 1.27, -0.08, 0.035, 0],
  ] as const) {
    const m = box(w, h, d, frameMat);
    m.position.set(x, y, z);
    m.name = "jendela_kusen";
    g.add(m);
  }
  // Kaca (gelap, reflektif samar — interior gelap di baliknya).
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.13, 0.83),
    new THREE.MeshStandardMaterial({ color: "#2a3438", transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.3 }),
  );
  glass.rotation.y = Math.PI / 2;
  glass.position.set(-0.1, 0.45, 0);
  glass.name = "jendela_kaca";
  g.add(glass);
  // GORDEN: 2 panel kain bermotif (bunga kecil pudar) + lipatan
  // vertikal; celah 0,22 m di tengah tempat anak mengintip. Panel
  // digambar sebagai plane bertekstur + lipatan dari strip vertikal.
  const gordenTex = ctex(`saksi_gorden_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#b8a88a";
    c.fillRect(0, 0, 128, 128);
    // Lipatan vertikal: strip gelap/terang berseling.
    for (let x = 0; x < 128; x += 12) {
      c.fillStyle = (x / 12) % 2 === 0 ? "#a89878" : "#c8b898";
      c.fillRect(x, 0, 12, 128);
    }
    // Motif bunga kecil pudar.
    for (let i = 0; i < 26; i++) {
      const fx = r() * 128, fy = r() * 128;
      c.globalAlpha = 0.5;
      c.fillStyle = "#8a5a6a";
      c.beginPath();
      c.arc(fx, fy, 3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#6b4a3a";
      c.beginPath();
      c.arc(fx, fy, 1.2, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const gordenTriplet = canvasToPBRMaps(`saksi_gorden_${key}`, gordenTex);
  const gordenMat = makePBRMat({ key: `saksi_gordenm_${key}`, color: "#b8a88a", triplet: gordenTriplet, roughness: 0.95, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    // Panel gorden: 0,44 lebar (z), 0,86 tinggi, di depan kaca (x -0,06).
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.86), gordenMat);
    panel.rotation.y = Math.PI / 2;
    panel.position.set(-0.05, 0.45, s * 0.335);
    panel.name = "jendela_gorden";
    g.add(panel);
    // Lipatan: 3 strip vertikal menonjol per panel (bayangan lipatan).
    for (let k = 0; k < 3; k++) {
      const fold = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.86), makePBRMat({ key: `saksi_foldm_${key}_${s}_${k}`, color: "#8a7a5a", roughness: 0.95, side: THREE.DoubleSide }));
      fold.rotation.y = Math.PI / 2;
      fold.position.set(-0.03, 0.45, s * (0.18 + k * 0.14));
      g.add(fold);
    }
  }
  // Batang gorden di atas kusen.
  const rodMat = makePBRMat({ key: `saksi_rodm_${key}`, color: "#4a3220", roughness: 0.7 });
  const rod = cyl(0.012, 0.012, 1.4, rodMat, 8);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(-0.04, 0.93, 0);
  g.add(rod);

  // Anak mengintip: wajah kecil (mata + sebagian wajah) di celah
  // gorden — canvas 2D di balik celah (x -0,09, di belakang gorden).
  // world.ts: visible HANYA di S10. Baju kuning anak (kontinuitas
  // outfit anak saksi) terlihat di tepi bawah.
  const peek = new THREE.Group();
  peek.name = "anak_mengintip";
  const faceTex = ctex(`saksi_peek_${key}`, 96, 128, (c) => {
    // Latar gelap interior.
    c.fillStyle = "#241a12";
    c.fillRect(0, 0, 96, 128);
    // Wajah anak: kulit + rambut hitam + mata besar menatap.
    c.fillStyle = "#e8b98d";
    c.beginPath();
    c.ellipse(48, 58, 26, 32, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1c191d";
    c.beginPath();
    c.ellipse(48, 34, 27, 16, 0, Math.PI, 0);
    c.fill();
    // Mata: putih + iris coklat + sorot — MAU bicara, tapi takut.
    for (const ex of [38, 58]) {
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.ellipse(ex, 56, 6, 4, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#3a2812";
      c.beginPath();
      c.arc(ex, 56, 2.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(ex + 1, 55, 1, 0, Math.PI * 2);
      c.fill();
    }
    // Alis + hidung samar + mulut tertutup (anak TIDAK bicara).
    c.strokeStyle = "#1c191d";
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(32, 48); c.lineTo(44, 47); c.stroke();
    c.beginPath(); c.moveTo(52, 47); c.lineTo(64, 48); c.stroke();
    c.strokeStyle = "rgba(120,80,50,0.7)";
    c.beginPath(); c.moveTo(48, 60); c.lineTo(47, 68); c.stroke();
    c.strokeStyle = "#8a4a3a";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(42, 78); c.lineTo(54, 78); c.stroke();
    // Baju kuning di tepi bawah.
    c.fillStyle = "#c8a832";
    c.fillRect(14, 104, 68, 24);
    c.fillStyle = "#a88828";
    c.fillRect(14, 104, 68, 4);
  });
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27), faceMat);
  face.rotation.y = Math.PI / 2;
  face.position.set(-0.09, 0.45, 0);
  face.name = "anak_wajah_mengintip";
  peek.add(face);
  peek.visible = false;
  g.add(peek);
  g.userData.peek = peek;
  return g;
}

// ------------------------------------------- set flashback musala (S19) ---
//
// Grup visual musala untuk flashback SUNYI 1 detik (S19, f1368-1398):
// replay visual Ep1 — Adi berbaju BIRU di musala kemarin sore, di dekat
// kotak amal. Dinding hijau + mihrab (canvas bertekstur), sajadah merah
// di lantai, kotak amal kayu di kanan Adi. Posisi ABSOLUT (grup ditaruh
// world.ts di origin): dinding [0, 1,3, -10,4] (2,8 x 2,6 — menutup
// frame vertikal fov 40 dari kamera S19), sajadah [0, 0,012, -8,9],
// kotak amal [-0,6, 0,275, -9,4] (kiri Adi — masuk frustum S19).
// FLASHBACK_ADI_POS [0, 0, -8,5], menghadap kamera. Grup HANYA terlihat
// di S19 (visible = shotId === 19) — v6, menggantikan foto HP.

export function createMusalaFlashbackSet(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "musala_flashback";
  // Dinding musala: hijau + lengkung mihrab emas + wainscot krem.
  const wallTex = ctex(`saksi_musala_wall_${key}`, 256, 256, (c, r) => {
    c.fillStyle = "#285741";
    c.fillRect(0, 0, 256, 256);
    // Noda plester + serat halus.
    for (let i = 0; i < 220; i++) {
      c.globalAlpha = 0.06 + r() * 0.1;
      c.fillStyle = r() < 0.5 ? "#1d4030" : "#35704f";
      c.fillRect(r() * 256, r() * 256, 3, 3);
    }
    c.globalAlpha = 1;
    // Garis horizontal dinding (nat).
    c.strokeStyle = "rgba(201,164,74,0.35)";
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, 64); c.lineTo(256, 64); c.stroke();
    // Lengkung mihrab emas di tengah.
    c.strokeStyle = "#c9a44a";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(128, 150, 52, Math.PI, 0);
    c.stroke();
    c.strokeStyle = "#c9a44a";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(128, 150, 44, Math.PI, 0);
    c.stroke();
    c.beginPath(); c.moveTo(76, 150); c.lineTo(76, 200); c.stroke();
    c.beginPath(); c.moveTo(180, 150); c.lineTo(180, 200); c.stroke();
    // Wainscot krem di bawah.
    c.fillStyle = "#c8b898";
    c.fillRect(0, 210, 256, 46);
    c.strokeStyle = "#a8906a";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 210); c.lineTo(256, 210); c.stroke();
  });
  const wallTriplet = canvasToPBRMaps(`saksi_musala_wall_${key}`, wallTex);
  const wallMat = makePBRMat({ key: `saksi_musala_wallm_${key}`, color: "#285741", triplet: wallTriplet, roughness: 0.9, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.6), wallMat);
  wall.position.set(0, 1.3, -10.4);
  wall.name = "dinding_musala_flashback";
  g.add(wall);
  // Sajadah merah berpola di lantai (Adi berdiri di atasnya).
  const rugTex = ctex(`saksi_musala_rug_${key}`, 128, 192, (c, r) => {
    c.fillStyle = "#8a3b4a";
    c.fillRect(0, 0, 128, 192);
    c.strokeStyle = "#c9a44a";
    c.lineWidth = 4;
    c.strokeRect(6, 6, 116, 180);
    c.lineWidth = 2;
    c.strokeRect(12, 12, 104, 168);
    // Motif lengkung di ujung jauh.
    c.beginPath();
    c.arc(64, 52, 30, Math.PI, 0);
    c.stroke();
    // Bintik pola.
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.2 + r() * 0.3;
      c.fillStyle = r() < 0.5 ? "#c9a44a" : "#5d2a34";
      c.fillRect(16 + r() * 96, 90 + r() * 80, 3, 3);
    }
    c.globalAlpha = 1;
  });
  const rugTriplet = canvasToPBRMaps(`saksi_musala_rug_${key}`, rugTex);
  const rugMat = makePBRMat({ key: `saksi_musala_rugm_${key}`, color: "#8a3b4a", triplet: rugTriplet, roughness: 0.95 });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.012, -8.9);
  rug.receiveShadow = true;
  rug.name = "sajadah_musala";
  g.add(rug);
  // Kotak amal kayu di KIRI Adi (konteks "kemarin sore di musala") —
  // x -0,6 supaya masuk frustum kamera S19 (kamera [0,5, 1,4, -6,5]
  // look [0, 1,15, -8,5] fov 40: poros frame di z -9,4 ada di x -0,2;
  // kotak di x +0,75 jatuh 19° off-axis, DI LUAR frustum horizontal
  // ±11,5° — [SCRIPT_VISUAL_MATCH] FAIL; di x -0,6 anchor ~5,9°
  // off-axis, masuk frame di samping kiri Adi).
  const kotakMat = woodMat(`musala_kotak_${key}`, "#7a5a3a", "#5d4126", 0.8);
  const kotak = box(0.4, 0.55, 0.3, kotakMat);
  kotak.position.set(-0.6, 0.275, -9.4);
  kotak.name = "kotak_amal_musala";
  g.add(kotak);
  const slotMat = makePBRMat({ key: `saksi_musala_slotm_${key}`, color: "#1c1210", roughness: 0.9 });
  const slot = box(0.2, 0.012, 0.04, slotMat);
  slot.position.set(-0.6, 0.556, -9.4);
  slot.name = "kotak_amal_slot";
  g.add(slot);
  return g;
}

// --------------------------------------------------------- keranjang kerupuk ---
//
// Keranjang kerupuk anyaman Adi (BIBLE §3 — continuity prop) — anyaman
// + tumpukan kerupuk bertekstur (bukan cakram polos): kerupuk krem
// dengan bintik + tepi bergelombang. Sub-grup `kerupuk_isi` (world.ts:
// disembunyikan S24+ setelah kerupuk dituang ke selokan).

export function createKeranjangKerupukSaksi(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "keranjang_kerupuk";
  const weaveTex = ctex(`saksi_basket_${key}`, 128, 128, (c) => {
    c.fillStyle = "#b08d55";
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        c.fillStyle = ((x / 8 + y / 8) % 2 === 0) ? "#b08d55" : "#8a6a42";
        c.fillRect(x, y, 8, 8);
      }
    }
    c.strokeStyle = "rgba(60,40,20,0.3)";
    c.lineWidth = 1;
    for (let y = 0; y < 128; y += 8) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(128, y);
      c.stroke();
    }
  });
  const weaveTriplet = canvasToPBRMaps(`saksi_basket_${key}`, weaveTex);
  const weaveMat = makePBRMat({ key: `saksi_basketm_${key}`, color: "#b08d55", triplet: weaveTriplet, roughness: 0.9 });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.16, 14, 1, true), weaveMat);
  basket.position.y = 0.08;
  basket.castShadow = true;
  basket.receiveShadow = true;
  g.add(basket);
  const bottom = cyl(0.14, 0.14, 0.02, weaveMat, 14);
  bottom.position.y = 0.01;
  g.add(bottom);
  // Bibir keranjang: anyaman lebih gelap.
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 20), makePBRMat({ key: `saksi_rimm_${key}`, color: "#8a6a42", roughness: 0.9 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  g.add(rim);
  // Kerupuk: 8 cakram bergelombang, krem + bintik (sub-grup isi).
  const isi = new THREE.Group();
  isi.name = "kerupuk_isi";
  const krupukTex = ctex(`saksi_krupuk_${key}`, 64, 64, (c, r) => {
    c.fillStyle = "#f2d8a0";
    c.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.3 + r() * 0.5;
      c.fillStyle = r() < 0.5 ? "#d8a878" : "#e8b090";
      c.beginPath();
      c.arc(r() * 64, r() * 64, 1 + r() * 2.5, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const krupukTriplet = canvasToPBRMaps(`saksi_krupuk_${key}`, krupukTex);
  const krupukMat = makePBRMat({ key: `saksi_krupukm_${key}`, color: "#f2d8a0", triplet: krupukTriplet, roughness: 0.9 });
  for (let i = 0; i < 8; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 14), krupukMat);
    const a = (i / 8) * Math.PI * 2;
    k.position.set(Math.cos(a) * 0.07, 0.16 + (i % 2) * 0.012, Math.sin(a) * 0.07);
    k.rotation.set((i % 3) * 0.12, a, (i % 2) * 0.15);
    k.castShadow = true;
    isi.add(k);
  }
  g.add(isi);
  g.userData.isi = isi;
  return g;
}

// -------------------------------------------------------------- uang jajan ---
//
// Uang jajan + permen (hero S13–S14) — uang kertas bertekstur (bukan
// bidang hijau flat): kertas hijau pudar + bingkai + blok potret samar
// + garis-garis nominal (TANPA angka legibel — uang generik, bukan
// replika rupiah). 2 permen bungkus warna-warni di sampingnya.

export function createUangJajan(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "uang_jajan";
  const uangTex = ctex(`saksi_uang_${key}`, 128, 64, (c, r) => {
    c.fillStyle = "#7a9a6a";
    c.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.12;
      c.fillStyle = r() < 0.5 ? "#5a7a4a" : "#a8c898";
      c.fillRect(r() * 128, r() * 64, 2, 1);
    }
    c.globalAlpha = 1;
    // Bingkai + sudut.
    c.strokeStyle = "#3a5a34";
    c.lineWidth = 3;
    c.strokeRect(4, 4, 120, 56);
    c.strokeStyle = "#c8d8b8";
    c.lineWidth = 1;
    c.strokeRect(8, 8, 112, 48);
    // Blok potret (oval samar, bukan wajah legibel).
    c.fillStyle = "#4a6a44";
    c.beginPath();
    c.ellipse(32, 32, 12, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#6a8a5a";
    c.beginPath();
    c.ellipse(32, 30, 8, 10, 0, 0, Math.PI * 2);
    c.fill();
    // Garis nominal samar (bukan angka).
    c.fillStyle = "#3a5a34";
    for (let i = 0; i < 4; i++) c.fillRect(56, 14 + i * 9, 44 - i * 8, 3);
    // Cap bundar samar.
    c.strokeStyle = "rgba(90,40,40,0.6)";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(104, 44, 10, 0, Math.PI * 2);
    c.stroke();
  });
  const uangTriplet = canvasToPBRMaps(`saksi_uang_${key}`, uangTex);
  const uangMat = makePBRMat({ key: `saksi_uangm_${key}`, color: "#7a9a6a", triplet: uangTriplet, roughness: 0.85 });
  const uang = box(0.13, 0.002, 0.065, uangMat);
  uang.name = "uang_kertas";
  g.add(uang);
  // 2 permen bungkus (merah + kuning) — jajan yang dibeli kesaksian.
  for (const [col, dx] of [["#c63d28", -0.045], ["#f0b429", 0.045]] as const) {
    const wrapTex = ctex(`saksi_permen_${key}_${col}`, 32, 32, (c, r) => {
      c.fillStyle = col;
      c.fillRect(0, 0, 32, 32);
      c.fillStyle = "rgba(255,255,255,0.35)";
      for (let i = 0; i < 12; i++) c.fillRect(r() * 32, r() * 32, 2, 2);
    });
    const wrapTriplet = canvasToPBRMaps(`saksi_permen_${key}_${col}`, wrapTex);
    const wrapMat = makePBRMat({ key: `saksi_permenm_${key}_${col}`, color: col, triplet: wrapTriplet, roughness: 0.6 });
    const permen = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), wrapMat);
    permen.scale.set(1.4, 0.8, 0.8);
    permen.position.set(dx, 0.014, 0.05);
    permen.castShadow = true;
    g.add(permen);
  }
  return g;
}

// ----------------------------------------------------------------- selokan ---
//
// Selokan tepi timur gang (hero S24–S25) — kanal beton berlumut +
// air keruh bertekstur (bukan bidang cokelat flat): dasar lumpur +
// riak + dedaunan + buih. Kanal x -0,20..0,20 (lebar 0,40), z -4,5..4,5
// (panjang 9 m); world menaruh di x 2,76, z -8,0 (tengah kanal).

export function createSelokan(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "selokan_timur";
  const concTex = ctex(`saksi_selokan_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#8a8578";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.fillStyle = r() < 0.5 ? "#5a6a4a" : "#6a6558";
      c.fillRect(r() * 128, r() * 128, 3, 2);
    }
    // Lumut hijau di tepi bawah.
    c.globalAlpha = 0.55;
    c.fillStyle = "#4a6a3a";
    for (let i = 0; i < 40; i++) {
      c.beginPath();
      c.arc(r() * 128, 100 + r() * 28, 3 + r() * 8, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const concTriplet = canvasToPBRMaps(`saksi_selokan_${key}`, concTex);
  const concMat = makePBRMat({ key: `saksi_selokanm_${key}`, color: "#8a8578", triplet: concTriplet, roughness: 0.95 });
  // Dinding kanal (barat + timur) + dasar.
  for (const s of [-1, 1]) {
    const wall = box(0.06, 0.3, 9.0, concMat);
    wall.position.set(s * 0.2, 0.0, 0);
    wall.name = "selokan_dinding";
    g.add(wall);
  }
  const dasar = box(0.34, 0.04, 9.0, makePBRMat({ key: `saksi_dasarm_${key}`, color: "#4a3a28", roughness: 1.0 }));
  dasar.position.set(0, -0.15, 0);
  g.add(dasar);
  // Air keruh: riak + dedaunan + buih (tekstur, bukan bidang datar).
  const airTex = ctex(`saksi_air_${key}`, 128, 256, (c, r) => {
    c.fillStyle = "#4a5234";
    c.fillRect(0, 0, 128, 256);
    // Riak horizontal.
    c.strokeStyle = "rgba(180,190,140,0.35)";
    c.lineWidth = 1.5;
    for (let y = 8; y < 256; y += 14) {
      c.beginPath();
      for (let x = 0; x <= 128; x += 16) c.lineTo(x, y + Math.sin(x * 0.2 + y) * 2);
      c.stroke();
    }
    // Buih + dedaunan mengambang.
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.2 + r() * 0.4;
      c.fillStyle = r() < 0.6 ? "#8a9a6a" : "#3a4a2a";
      c.beginPath();
      c.ellipse(r() * 128, r() * 256, 2 + r() * 5, 1 + r() * 2.5, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const airTriplet = canvasToPBRMaps(`saksi_air_${key}`, airTex);
  const airMat = makePBRMat({ key: `saksi_airm_${key}`, color: "#4a5234", triplet: airTriplet, roughness: 0.25, metalness: 0.1 });
  const air = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 9.0), airMat);
  air.rotation.x = -Math.PI / 2;
  // FIX S25 (2026-12-11, MUS): air di y +0,025, BUKAN -0,06 — bidang
  // tanah jalan (ground plane y -0,02, architecture.ts) menutupi semua
  // yang di bawahnya, jadi air + kerupuk di -0,06/-0,045 TIDAK PERNAH
  // terlihat (proof f1913: selokan kosong). +0,025 = konvensi gutter
  // jalan sendiri (water topY 0,025), masih di bawah bibir dinding
  // (+0,15) — selokan tetap terbaca sebagai parit, bukan genangan.
  air.position.set(0, 0.025, 0);
  air.receiveShadow = true;
  air.name = "selokan_air_keruh";
  g.add(air);
  return g;
}

// ------------------------------------------------------- kerupuk di selokan ---
//
// Kerupuk yang dibuang (hero S25 macro) — 6 keping kerupuk bertekstur
// renyah mengambang di air selokan (setengah terendam, miring acak) +
// 1 keping menempel di dinding kanal. Bukan bidang cokelat flat.

export function createKerupukSelokan(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "kerupuk_di_selokan";
  const krupukTex = ctex(`saksi_krupukair_${key}`, 64, 64, (c, r) => {
    c.fillStyle = "#e8c890";
    c.fillRect(0, 0, 64, 64);
    // Renyah: gelembung + bintik goreng.
    for (let i = 0; i < 80; i++) {
      c.globalAlpha = 0.3 + r() * 0.5;
      c.fillStyle = r() < 0.5 ? "#c89858" : "#f2e0b0";
      c.beginPath();
      c.arc(r() * 64, r() * 64, 1 + r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    // Basah: noda gelap di tepi.
    c.globalAlpha = 0.4;
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(32, 32, 29, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
  });
  const krupukTriplet = canvasToPBRMaps(`saksi_krupukair_${key}`, krupukTex);
  const krupukMat = makePBRMat({ key: `saksi_krupukairm_${key}`, color: "#e8c890", triplet: krupukTriplet, roughness: 0.85 });
  const spots: Array<[number, number, number, number]> = [
    [-0.08, -0.05, 0.02, 0.3], [0.05, 0.1, -0.04, 1.2], [0.0, -0.12, 0.1, 2.1],
    [0.09, 0.02, -0.08, 0.8], [-0.03, 0.14, 0.06, 1.8], [0.11, -0.1, -0.02, 2.6],
  ];
  for (const [px, pz, ry, tilt] of spots) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 14), krupukMat);
    // FIX S25 (2026-12-11, MUS): keping di y +0,035 — mengambang DI ATAS
    // air (+0,025), bukan -0,045 di bawah ground plane (y -0,02) yang
    // menelan semuanya di proof f1913. Ujung miring terendah ~+0,018,
    // masih di atas tanah — tidak ada keping yang terpotong/terkubur.
    k.position.set(px, 0.035, pz);
    k.rotation.set(0.12 + (tilt % 1) * 0.15, ry, (tilt % 1) * 0.2 - 0.1);
    k.castShadow = true;
    g.add(k);
  }
  // 1 keping menempel di dinding kanal (barat).
  const stuck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 14), krupukMat);
  // FIX S25 (2026-12-11, MUS): y -0,02 -> +0,06 — tadinya cuma ujung
  // atas (+0,03) yang menyembul di atas tanah (bercak oranye ~15 px di
  // f1913); sekarang keping tegak penuh menempel di muka dalam dinding
  // barat (x lokal -0,16 = 1 cm dari muka dinding).
  stuck.position.set(-0.16, 0.06, 0.08);
  stuck.rotation.set(0, 0, Math.PI / 2 - 0.2);
  g.add(stuck);
  return g;
}

// ------------------------------------------------- sig_warung_pojok_gang ---
//
// Warung pojok gang (signature 1/3) — kios kecil kayu + atap seng +
// rak dagangan + LAMPU NEON (light_warm_lampu_neon_warung, world.ts
// menamai lampunya). Kios 0,8 (x) x 1,6 (z) x 2,2 (y), muka menghadap
// BARAT (ke gang). world menaruh di [2,2, 0, -5,5] — tepi kanan frame
// S12 (latar adegan suap). Terlihat di S12.

export function createWarungPojok(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_warung_pojok_gang";
  const wallMat = woodMat(`warung_dinding_${key}`, "#8a6a42", "#5d4126", 0.85);
  const zincMat = makePBRMat({ key: `saksi_sengm_${key}`, color: "#8d959d", roughness: 0.58, metalness: 0.42 });
  // Badan kios: dinding barat (muka) terbuka — etalase.
  const back = box(0.06, 2.0, 1.6, wallMat);
  back.position.set(0.37, 1.0, 0);
  g.add(back);
  for (const s of [-1, 1]) {
    const side = box(0.8, 2.0, 0.06, wallMat);
    side.position.set(0, 1.0, s * 0.77);
    g.add(side);
  }
  // Atap seng miring (miring_tunggal, searah rumah b3).
  const roof = box(1.0, 0.04, 1.9, zincMat);
  roof.position.set(0, 2.25, 0);
  roof.rotation.z = 0.12;
  g.add(roof);
  // Meja etalase + rak dagangan (bungkus warna-warni, bukan bidang).
  const counter = box(0.7, 0.08, 1.5, wallMat);
  counter.position.set(0, 0.95, 0);
  g.add(counter);
  const goodsTex = ctex(`saksi_barang_${key}`, 128, 64, (c, r) => {
    c.fillStyle = "#c8b898";
    c.fillRect(0, 0, 128, 64);
    const cols = ["#c63d28", "#f0b429", "#3a7a4a", "#3d627b", "#8a3b4a"];
    for (let i = 0; i < 14; i++) {
      c.fillStyle = cols[i % cols.length];
      c.fillRect(4 + i * 9, 20 + r() * 20, 7, 22 + r() * 14);
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fillRect(4 + i * 9, 20 + r() * 20, 7, 4);
    }
  });
  const goodsTriplet = canvasToPBRMaps(`saksi_barang_${key}`, goodsTex);
  const goodsMat = makePBRMat({ key: `saksi_barangm_${key}`, color: "#c8b898", triplet: goodsTriplet, roughness: 0.8 });
  const goods = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), goodsMat);
  goods.position.set(-0.35, 1.35, 0);
  goods.rotation.y = -Math.PI / 2;
  g.add(goods);
  // Toples kerupuk di etalase (kaca + kerupuk krem).
  const jarMat = makePBRMat({ key: `saksi_toplesm_${key}`, color: "#cfe4ee", roughness: 0.15, metalness: 0.05 });
  const jar = cyl(0.09, 0.09, 0.22, jarMat, 12);
  jar.position.set(-0.2, 1.1, 0.5);
  g.add(jar);
  const jarFill = cyl(0.075, 0.075, 0.14, makePBRMat({ key: `saksi_toplesisim_${key}`, color: "#f2d8a0", roughness: 0.9 }), 12);
  jarFill.position.set(-0.2, 1.06, 0.5);
  g.add(jarFill);
  // LAMPU NEON warung (light pair warm — world.ts menamai objek ini
  // `light_warm_lampu_neon_warung`): tabung pink-oranye + kabel.
  const neon = new THREE.Group();
  neon.name = "light_warm_lampu_neon_warung";
  const tubeMat = new THREE.MeshStandardMaterial({ color: "#ff9a7a", emissive: "#ff6a4a", emissiveIntensity: 1.6, roughness: 0.3 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), tubeMat);
  tube.rotation.x = Math.PI / 2;
  tube.position.set(-0.42, 2.05, 0);
  neon.add(tube);
  const neonGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.12),
    new THREE.MeshBasicMaterial({ color: "#ff8a6a", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  neonGlow.position.set(-0.44, 2.05, 0);
  neonGlow.rotation.y = -Math.PI / 2;
  neon.add(neonGlow);
  g.add(neon);
  // Papan nama warung (kayu cat — BUKAN hijau-putih, L-V3.3).
  const signTex = ctex(`saksi_warungsign_${key}`, 128, 32, (c) => {
    c.fillStyle = "#5d4126";
    c.fillRect(0, 0, 128, 32);
    c.fillStyle = "#f2e4ce";
    c.font = "bold 20px sans-serif";
    c.textAlign = "center";
    c.fillText("WARUNG BU NIK", 64, 22);
  });
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), signMat);
  sign.position.set(-0.42, 1.85, 0);
  sign.rotation.y = -Math.PI / 2;
  sign.name = "warung_papan_nama";
  g.add(sign);
  return g;
}

// ------------------------------------------- sig_cermin_cembung_tikungan ---
//
// Cermin cembung di tikungan (signature 2/3) — tiang besi + cermin
// cembung (pantulan cembung dilukis: langit + jalan + rumah kecil
// terdistorsi). Di tikungan penyempitan jalan (z -8,67, batas leg w0/w1).
// Terlihat di S1 + S22.

export function createCerminCembung(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_cermin_cembung_tikungan";
  const poleMat = makePBRMat({ key: `saksi_polem_${key}`, color: "#3a3a3a", metalness: 0.6, roughness: 0.5 });
  const pole = cyl(0.04, 0.05, 2.3, poleMat, 8);
  pole.position.y = 1.15;
  g.add(pole);
  const rimMat = makePBRMat({ key: `saksi_cerminrimm_${key}`, color: "#c63d28", roughness: 0.5 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 24), rimMat);
  rim.position.y = 2.3;
  rim.castShadow = true;
  g.add(rim);
  // Cermin: pantulan cembung (langit + atap + jalan mengecil ke tengah).
  const mirrorTex = ctex(`saksi_cermin_${key}`, 128, 128, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0, "#a8c8e0");
    sky.addColorStop(0.5, "#e8d8b0");
    sky.addColorStop(1, "#8a8578");
    c.fillStyle = sky;
    c.fillRect(0, 0, 128, 128);
    // Atap rumah terdistorsi (mengecil ke tengah — efek cembung).
    c.fillStyle = "#ab5946";
    c.beginPath();
    c.moveTo(14, 78); c.lineTo(64, 58); c.lineTo(114, 78); c.lineTo(114, 96); c.lineTo(14, 96); c.fill();
    c.fillStyle = "#bcd7e3";
    c.fillRect(30, 96, 68, 20);
    // Jalan + sosok kecil.
    c.fillStyle = "#5a5248";
    c.fillRect(52, 116, 24, 12);
    c.fillStyle = "#1c5fa8";
    c.fillRect(60, 106, 8, 12);
    // Kilau cermin.
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.ellipse(44, 40, 26, 10, -0.5, 0, Math.PI * 2);
    c.fill();
  });
  const mirrorMat = new THREE.MeshStandardMaterial({ map: mirrorTex, roughness: 0.1, metalness: 0.4 });
  const mirror = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), mirrorMat);
  mirror.position.y = 2.3;
  mirror.name = "cermin_cembung";
  g.add(mirror);
  return g;
}

// ---------------------------------------- sig_kabel_semrawut_persimpangan ---
//
// Kabel semrawut di persimpangan (signature 3/3) — bentangan kabel
// antar rumah di atas gang (y ~3,3, melorot ke 3,05) + kotak sambung
// di muka b3 + lilitan kusut. Terlihat di tepi atas frame S1 + S3.
// Kabel TIDAK PERNAH menyentuh tanah; semua di atas y 3,0.

export function createKabelSemrawut(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_kabel_semrawut_persimpangan";
  const cableCols = ["#1c1c1c", "#2a2a2a", "#3a2a1a"];
  const spans: Array<{ z: number; y0: number; sag: number }> = [
    { z: -11.5, y0: 3.3, sag: 0.25 },
    { z: -6.5, y0: 3.45, sag: 0.2 },
  ];
  spans.forEach((sp, si) => {
    for (let k = 0; k < 3; k++) {
      const yA = sp.y0 + k * 0.06;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = -3.9 + t * 6.85; // b3 face -> b6/b9 face
        const y = yA - Math.sin(t * Math.PI) * sp.sag;
        pts.push(new THREE.Vector3(x, y, sp.z + k * 0.12));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const mat = makePBRMat({ key: `saksi_kabelm_${key}_${si}_${k}`, color: cableCols[k % 3], roughness: 0.9 });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.012, 5, false), mat);
      tube.castShadow = true;
      g.add(tube);
    }
  });
  // Kotak sambung di muka b3 (x -3,88, y 3,0, z -10,0) + lilitan kusut.
  const boxMat = makePBRMat({ key: `saksi_jboxm_${key}`, color: "#5a6a72", roughness: 0.7, metalness: 0.3 });
  const jbox = box(0.1, 0.24, 0.18, boxMat);
  jbox.position.set(-3.88, 3.0, -10.0);
  jbox.name = "kabel_kotak_sambung";
  g.add(jbox);
  for (let i = 0; i < 3; i++) {
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(0.09 + i * 0.02, 0.01, 5, 16),
      makePBRMat({ key: `saksi_loopm_${key}_${i}`, color: cableCols[i % 3], roughness: 0.9 }),
    );
    loop.position.set(-3.82, 2.82 - i * 0.05, -10.0 + (i - 1) * 0.06);
    loop.rotation.set(0.4 + i * 0.3, 0.5, 0.2);
    g.add(loop);
  }
  return g;
}

// ------------------------------------------------- sandal fallback (GLB off) ---
//
// Sandal jepit BIRU prosedural — HANYA fallback bila GLB Mint tidak
// termuat (headless replay / preflight). Di render nyata GLB Mint yang
// dipakai (placeCC0Model) dan builder ini tidak pernah terlihat.
// Warna biru #2e5a8a = biru Mint; sol bertekstur tapak + tali.

export function createSandalFallbackSaksi(key: string, len = 0.15): THREE.Group {
  const g = new THREE.Group();
  const soleTex = ctex(`saksi_sole_${key}`, 64, 128, (c, r) => {
    c.fillStyle = "#2e5a8a";
    c.fillRect(0, 0, 64, 128);
    c.strokeStyle = "#24487f";
    c.lineWidth = 2;
    for (let y = 8; y < 128; y += 10) {
      c.beginPath();
      c.moveTo(6, y);
      c.lineTo(58, y);
      c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,0.12)";
    for (let i = 0; i < 30; i++) c.fillRect(4 + r() * 56, 4 + r() * 120, 2, 2);
  });
  const soleTriplet = canvasToPBRMaps(`saksi_sole_${key}`, soleTex);
  const soleMat = makePBRMat({ key: `saksi_solem_${key}`, color: "#2e5a8a", triplet: soleTriplet, roughness: 0.85 });
  const wid = len * 0.4;
  const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), soleMat);
  sole.scale.set(wid / 2, 0.012, len / 2);
  sole.position.y = 0.012;
  sole.castShadow = true;
  sole.receiveShadow = true;
  g.add(sole);
  const strapMat = makePBRMat({ key: `saksi_strapm_${key}`, color: "#1c2a3a", roughness: 0.9 });
  for (const s of [-1, 1]) {
    const strap = cyl(0.006, 0.006, len * 0.6, strapMat, 6);
    strap.position.set(s * wid * 0.22, 0.035, -len * 0.06);
    strap.rotation.set(0.5, 0, s * 0.5);
    g.add(strap);
  }
  const plug = cyl(0.005, 0.005, 0.04, strapMat, 6);
  plug.position.set(0, 0.035, -len * 0.32);
  g.add(plug);
  return g;
}

// ------------------------------------------------------- keset pintu saksi ---
//
// Keset anyaman di depan pintu rumah saksi (ambient, LIVED_IN_DENSITY:
// episode butuh >= 6 ambient prop — fix integrasi 2026-12-11). Benda
// kampung yang nyata (tiap rumah punya keset di depan pintu); tergeletak
// di tanah di depan muka pintu (x -3,75..-3,05, z -12,4..-11,95) —
// terlihat di S1 (wide), S2 (OTS), S8 (CU pintu) di sekitar kaki Adi.
// BERTEKSTUR (anyaman sabut, ctex crosshatch + PBR) — bukan bidang
// flat. Datar 0,02 m seperti sandal/tikar (metrik vertikal gate tidak
// bisa mengukurnya — di-waive di PROP_READABILITY_WAIVERS story.ts,
// preseden Ep2).
export function createKesetPintu(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "keset_pintu_saksi";
  const weaveTex = ctex(`saksi_keset_${key}`, 128, 96, (c, r) => {
    c.fillStyle = "#8a6a42";
    c.fillRect(0, 0, 128, 96);
    for (let y = 0; y < 96; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        c.globalAlpha = 0.25 + r() * 0.45;
        c.fillStyle = (x / 8 + y / 8) % 2 === 0 ? "#a8845a" : "#6a4a2a";
        c.fillRect(x, y, 8, 8);
      }
    }
    c.globalAlpha = 1;
    c.strokeStyle = "#5d4126";
    c.lineWidth = 3;
    c.strokeRect(2, 2, 124, 92);
  });
  const triplet = canvasToPBRMaps(`saksi_keset_${key}`, weaveTex);
  const mat = makePBRMat({ key: `saksi_kesetm_${key}`, color: "#8a6a42", triplet, roughness: 0.95 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.45), mat);
  m.position.y = 0.01;
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return g;
}

// ------------------------------------------------------- 2D held-prop draws ---
//
// [V3.3_HANDHELD_2D_ONLY] — semua prop di tangan karakter digambar 2D
// (welded ke pergelangan), bukan 3D.

/** Keranjang anyaman di tangan Adi (S1–S16, S22, S26–S28) — anyaman miring + 3 kerupuk di atasnya. */
export const KERANJANG_HELD_DRAW = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(
      [[hx - 13 * u, hy - 8 * u], [hx + 13 * u, hy - 8 * u], [hx + 9 * u, hy + 12 * u], [hx - 9 * u, hy + 12 * u]],
      "#b08d55", 2 * u,
    );
    p.stroke([[hx - 13 * u, hy - 2 * u], [hx + 13 * u, hy - 2 * u]], 1.5 * u, "#8a6a42");
    p.stroke([[hx - 11 * u, hy + 5 * u], [hx + 11 * u, hy + 5 * u]], 1.5 * u, "#8a6a42");
    p.ell(hx - 6 * u, hy - 11 * u, 5 * u, 2.5 * u, "#f2d8a0", 1 * u);
    p.ell(hx + 2 * u, hy - 12 * u, 5 * u, 2.5 * u, "#f2d8a0", 1 * u);
    p.ell(hx + 8 * u, hy - 10 * u, 4 * u, 2 * u, "#e8cf9a", 1 * u);
    p.poly(rrect(hx - 14 * u, hy - 10 * u, hx + 14 * u, hy - 6 * u, 2 * u), "#8a6a42", 0);
  },
};

/** Keranjang KOSONG di tangan Adi (S28 — kerupuk sudah dibuang; isi tidak digambar). */
export const KERANJANG_KOSONG_HELD_DRAW = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(
      [[hx - 13 * u, hy - 8 * u], [hx + 13 * u, hy - 8 * u], [hx + 9 * u, hy + 12 * u], [hx - 9 * u, hy + 12 * u]],
      "#b08d55", 2 * u,
    );
    p.stroke([[hx - 13 * u, hy - 2 * u], [hx + 13 * u, hy - 2 * u]], 1.5 * u, "#8a6a42");
    p.stroke([[hx - 11 * u, hy + 5 * u], [hx + 11 * u, hy + 5 * u]], 1.5 * u, "#8a6a42");
    p.poly(rrect(hx - 14 * u, hy - 10 * u, hx + 14 * u, hy - 6 * u, 2 * u), "#8a6a42", 0);
  },
};

/** Uang jajan + permen di tangan anak lain (S14) — uang hijau + 2 permen warna-warni. */
export const UANG_HELD_DRAW = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 14 * u, hy - 8 * u, hx + 14 * u, hy + 8 * u, 2 * u), "#7a9a6a", 1.5 * u);
    p.ell(hx - 6 * u, hy, 4 * u, 5 * u, "#4a6a44", 0);
    p.stroke([[hx + 2 * u, hy - 4 * u], [hx + 11 * u, hy - 4 * u]], 1.5 * u, "#3a5a34");
    p.stroke([[hx + 2 * u, hy], [hx + 11 * u, hy]], 1.5 * u, "#3a5a34");
    p.ell(hx - 8 * u, hy + 11 * u, 4 * u, 3 * u, "#c63d28", 1 * u);
    p.ell(hx + 6 * u, hy + 11 * u, 4 * u, 3 * u, "#f0b429", 1 * u);
  },
};
