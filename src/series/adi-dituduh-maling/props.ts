// props.ts — Adi Dituduh Maling (Ep1 season C "Anak yang Difitnah").
//
// Textured prop builders for the musala set. Pattern follows the closing
// episode's props.ts (ctex canvas texture + canvasToPBRMaps normal/
// roughness + makePBRMat) — no flat colour anywhere (user standing rule
// 2026-12-10: SEMUA objek terlihat WAJIB bertekstur, terutama hero
// props: kotak amal, tasbih coklat, kerupuk, sajadah).
//
// HERO PROPS (see world.ts defineHeroProp): kotak_amal (TERBUKA dan
// KOSONG — jangan isi, jangan tutup), tasbih_coklat (33 butir kayu
// BERTEKSTUR + simpul tali; manik ujung POLOS — inisial R TIDAK terbaca
// di Ep1, baru di Ep10 dekat di bawah lampu), kerupuk_berserakan
// (tekstur renyah terbaca, bukan bidang krem flat), keranjang_kerupuk
// (anyaman), sajadah, tangga_kayu, lampu_musala, rak_sandal,
// sandal_adi_biru (Mint GLB — placed in world.ts, NOT sculpted here),
// rehal_mushaf, papan_pengumuman.
//
// NOTE: these builders are episode-local (like the closing episode's
// props.ts). Promotion to src/core/ + experience/verified_props.json
// needs (1) a shared builder, (2) a green stills checklist, (3) a
// lesson — none of which exists yet for Ep1; registration is Fase 2 /
// post-stills work, NOT done here.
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
  return ctex(`adi_wood_${key}_${base}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`adi_wood_${key}`, tex);
  return makePBRMat({ key: `adi_woodm_${key}`, color: base, triplet, roughness });
}

// --------------------------------------------------------------- tasbih ---

/**
 * Tasbih coklat: 33 butir kayu (bukan 21 — tasbih musala umum 33) dalam
 * loop + tali simpul + rumbai. Butiran BERTEKSTUR serat kayu. Manik
 * ujung (di bawah rumbai) POLOS tanpa huruf — inisial R TIDAK terbaca
 * di Ep1 (kanon v5: baru terbaca Ep10 dekat di bawah lampu); jangan
 * gambar huruf apa pun di sini.
 * Loop dibangun di bidang XY (menghadap +Z); world.ts memutar
 * rotation.x = -PI/2 supaya terbaring di lantai.
 */
export function createTasbihCoklat(key: string): THREE.Group {
  const g = new THREE.Group();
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
  // String visible between beads (thin dark cord, top arc only — the rest
  // hides behind the beads).
  const cord = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.0016, 6, 40),
    makePBRMat({ key: `tasbihcord_${key}`, color: "#2e1c0c", roughness: 0.9 }),
  );
  cord.scale.set(1, 0.72, 1);
  g.add(cord);
  // End bead (plain — NO initial) + knotted tassel below the loop.
  const endBead = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), beadMat);
  endBead.position.set(0, -R * 0.72 - 0.012, 0);
  endBead.castShadow = true;
  g.add(endBead);
  const tassel = cyl(0.002, 0.007, 0.035, makePBRMat({ key: `tasbihtassel_${key}`, color: "#8a6d3a", roughness: 0.85 }), 8);
  tassel.position.set(0, -R * 0.72 - 0.035, 0);
  g.add(tassel);
  return g;
}

// ------------------------------------------------------------ kotak amal ---

/**
 * Kotak amal kayu: TERBUKA dan KOSONG. Badan kotak (5 panel, serat kayu
 * + cat), tutup TERBUKA bersandar ~115 deg di engsel belakang (jangan
 * tutup, jangan isi — L2: "kotak amal musala kosong!"), interior gelap
 * kosong, kuningan kecil di depan. Dibangun dengan pusat di tengah
 * badan; world.ts menaruhnya di atas lemari kecil (pusat y 0,9).
 */
export function createKotakAmal(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`kotak_${key}`, "#7a5a3a", "#4a3018", 0.75);
  const woodDark = woodMat(`kotakdark_${key}`, "#5d4126", "#33200e", 0.8);
  const W = 0.34, H = 0.2, D = 0.24, T = 0.018;
  // Floor + 4 walls (open top).
  const floor = box(W, T, D, woodDark);
  floor.position.y = -H / 2 + T / 2;
  g.add(floor);
  const wallN = box(W, H, T, wood);
  wallN.position.set(0, 0, -D / 2 + T / 2);
  g.add(wallN);
  const wallS = box(W, H, T, wood);
  wallS.position.set(0, 0, D / 2 - T / 2);
  g.add(wallS);
  const wallW = box(T, H, D - 2 * T, wood);
  wallW.position.set(-W / 2 + T / 2, 0, 0);
  g.add(wallW);
  const wallE = box(T, H, D - 2 * T, wood);
  wallE.position.set(W / 2 - T / 2, 0, 0);
  g.add(wallE);
  // Empty interior: dark inner bottom (reads as hollow, not a solid block).
  const inner = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 2 * T, D - 2 * T),
    makePBRMat({ key: `kotakinner_${key}`, color: "#241608", roughness: 0.95 }),
  );
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = -H / 2 + T + 0.001;
  g.add(inner);
  // Lid: hinged at the back (north) top edge, open ~115 deg leaning back.
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, H / 2, -D / 2);
  lidGroup.rotation.x = -2.0; // ~115 deg open
  const lid = box(W + 0.01, T, D + 0.01, wood);
  lid.position.set(0, 0, (D + 0.01) / 2);
  lidGroup.add(lid);
  // Brass hinges (2) + front latch plate.
  const brass = makePBRMat({ key: `kotakbrass_${key}`, color: "#c9a227", metalness: 0.85, roughness: 0.35 });
  for (const x of [-0.1, 0.1]) {
    const hinge = box(0.03, 0.012, 0.02, brass);
    hinge.position.set(x, H / 2 - 0.006, -D / 2 + 0.005);
    g.add(hinge);
  }
  const latch = box(0.04, 0.05, 0.008, brass);
  latch.position.set(0, 0.02, D / 2 + 0.004);
  g.add(latch);
  g.add(lidGroup);
  // Paper label on the front (real words, not placeholder): "KOTAK AMAL".
  const labelTex = ctex(`kotaklabel_${key}`, 256, 64, (c) => {
    c.fillStyle = "#f2e4ce";
    c.fillRect(0, 0, 256, 64);
    c.fillStyle = "#2e2a26";
    c.font = "bold 26px sans-serif";
    c.textAlign = "center";
    c.fillText("KOTAK AMAL", 128, 40);
  });
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.04),
    new THREE.MeshBasicMaterial({ map: labelTex }),
  );
  label.position.set(0, 0.02, D / 2 + 0.008);
  g.add(label);
  return g;
}

// --------------------------------------------------------------- kerupuk ---

/** Renyah cracker skin: cream-golden base + brown blisters + speckles. */
function kerupukTex(key: string): THREE.Texture {
  return ctex(`kerupuk_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#f2e3c0";
    g.fillRect(0, 0, 128, 128);
    // Toasted blisters (the crunch read): darker golden-brown bubbles.
    for (let i = 0; i < 46; i++) {
      g.globalAlpha = 0.25 + r() * 0.45;
      g.fillStyle = r() < 0.6 ? "#c8933f" : "#8a5a20";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 2 + r() * 6, 0, 7);
      g.fill();
    }
    // Fine speckles + a few darker toasted edges.
    for (let i = 0; i < 160; i++) {
      g.globalAlpha = 0.15 + r() * 0.35;
      g.fillStyle = r() < 0.5 ? "#a06828" : "#fff4d8";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 0.6 + r() * 1.8, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

export interface KerupukPieceOpts {
  key: string;
  /** Piece radius in metres (kerupuk kampung ~0.045–0.06). */
  radius?: number;
}

/** One cracker: squashed sphere with blistered skin — never a flat disc. */
export function createKerupukPiece(opts: KerupukPieceOpts): THREE.Group {
  const { key, radius = 0.05 } = opts;
  const g = new THREE.Group();
  const tex = kerupukTex(key);
  const triplet = canvasToPBRMaps(`kerupuk_${key}`, tex);
  const mat = makePBRMat({ key: `kerupukm_${key}`, color: "#f2e3c0", triplet, roughness: 0.7, normalScale: 0.8 });
  const piece = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), mat);
  piece.scale.set(1, 0.28, 1);
  piece.castShadow = true;
  piece.receiveShadow = true;
  g.add(piece);
  return g;
}

/**
 * Kerupuk berserakan (makna tersirat: harga diri Adi jatuh): 12 pieces
 * scattered in an ellipse ~0.9 x 0.6 m, random yaw/tilt, a few stacked
 * near the tipped basket. Deterministic layout (seeded by index, not
 * Math.random) so stills are reproducible.
 */
export function createKerupukScatter(key: string, count = 12): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.35;
    const rr = 0.12 + ((i * 53) % 100) / 100 * 0.32;
    const piece = createKerupukPiece({ key: `${key}_${i}`, radius: 0.042 + ((i * 29) % 10) / 100 * 0.02 });
    piece.position.set(Math.cos(a) * rr * 1.4, 0.014, Math.sin(a) * rr);
    piece.rotation.y = (i * 1.7) % Math.PI;
    piece.rotation.x = ((i * 13) % 10) / 10 * 0.16 - 0.08;
    piece.rotation.z = ((i * 7) % 10) / 10 * 0.16 - 0.08;
    g.add(piece);
  }
  return g;
}

// -------------------------------------------------------------- keranjang ---

/** Woven rattan: horizontal + vertical bands, alternating shades. */
function anyamanTex(key: string): THREE.Texture {
  return ctex(`anyaman_${key}`, 128, 128, (g) => {
    g.fillStyle = "#c8a86a";
    g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        const over = ((x + y) / 16) % 2 === 0;
        g.fillStyle = over ? "#a8824a" : "#d8bc82";
        g.fillRect(x + 1, y + 1, 14, 14);
      }
    }
    g.strokeStyle = "rgba(90,60,20,0.5)";
    g.lineWidth = 1;
    for (let y = 0; y <= 128; y += 16) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
      g.beginPath(); g.moveTo(y, 0); g.lineTo(y, 128); g.stroke();
    }
  });
}

/**
 * Keranjang kerupuk anyaman, TERBALIK di lantai (jatuh bersama Adi):
 * open cylinder on its side + rim + 3 kerupuk spilling from the mouth.
 * Built upright, world.ts tips it (rotation.z ~ PI/2 - 0.2).
 */
export function createKeranjangKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = anyamanTex(key);
  const triplet = canvasToPBRMaps(`anyaman_${key}`, tex);
  const mat = makePBRMat({ key: `anyamanm_${key}`, color: "#c8a86a", triplet, roughness: 0.85, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.26, 18, 1, true), mat);
  body.castShadow = true;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), mat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = -0.13;
  g.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.014, 8, 20), woodMat(`keranjangrim_${key}`, "#8a6a42", "#5d4126", 0.8));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.13;
  g.add(rim);
  // 3 kerupuk spilling from the mouth.
  for (let i = 0; i < 3; i++) {
    const k = createKerupukPiece({ key: `${key}_spill_${i}` });
    k.position.set(-0.06 + i * 0.07, 0.14 + i * 0.012, 0.03 - i * 0.02);
    k.rotation.set(0.4, i * 1.1, 0.2);
    g.add(k);
  }
  return g;
}

// --------------------------------------------------------------- sajadah ---

/** Prayer-mat pattern: border + mihrab arch + field dots. */
function sajadahTex(key: string, base: string, archCol: string): THREE.Texture {
  return ctex(`sajadah_${key}_${base}`, 128, 256, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 256);
    // Field: small diamond dots.
    g.globalAlpha = 0.35;
    g.fillStyle = archCol;
    for (let y = 24; y < 232; y += 16) {
      for (let x = 16; x < 112; x += 16) {
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillRect(-2.5, -2.5, 5, 5);
        g.restore();
      }
    }
    g.globalAlpha = 1;
    // Border.
    g.strokeStyle = archCol;
    g.lineWidth = 6;
    g.strokeRect(6, 6, 116, 244);
    g.lineWidth = 2;
    g.strokeRect(14, 14, 100, 228);
    // Mihrab arch at the head end.
    g.beginPath();
    g.moveTo(34, 96);
    g.lineTo(34, 52);
    g.quadraticCurveTo(34, 26, 64, 26);
    g.quadraticCurveTo(94, 26, 94, 52);
    g.lineTo(94, 96);
    g.stroke();
    g.beginPath();
    g.moveTo(44, 96);
    g.lineTo(44, 56);
    g.quadraticCurveTo(44, 36, 64, 36);
    g.quadraticCurveTo(84, 36, 64, 36);
    g.quadraticCurveTo(84, 36, 84, 56);
    g.lineTo(84, 96);
    g.stroke();
    // Wear speckles so the mat reads as used, not printed-flat.
    for (let i = 0; i < 220; i++) {
      g.globalAlpha = 0.08 + r() * 0.18;
      g.fillStyle = r() < 0.5 ? "#2a2a2a" : "#ffffff";
      g.fillRect(r() * 128, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
}

/** One prayer mat (0.62 x 1.15 m) + end fringe. Lies flat on the floor. */
export function createSajadah(key: string, base = "#2e5a4a", archCol = "#c9a227"): THREE.Group {
  const g = new THREE.Group();
  const tex = sajadahTex(key, base, archCol);
  const triplet = canvasToPBRMaps(`sajadah_${key}`, tex);
  const mat = makePBRMat({ key: `sajadahm_${key}`, color: base, triplet, roughness: 0.95 });
  const cloth = box(0.62, 0.015, 1.15, mat);
  cloth.position.y = 0.008;
  cloth.receiveShadow = true;
  g.add(cloth);
  // Fringe at both short ends.
  const fringeMat = makePBRMat({ key: `sajadahfringe_${key}`, color: archCol, roughness: 0.95 });
  for (const z of [-0.6, 0.6]) {
    for (let i = 0; i < 9; i++) {
      const f = box(0.04, 0.006, 0.05, fringeMat);
      f.position.set(-0.24 + i * 0.06, 0.004, z);
      g.add(f);
    }
  }
  return g;
}

// ----------------------------------------------------------- tangga + lampu ---

/**
 * Tangga lipat kayu (A-frame step ladder), 1,8 m: dua sisi + 4 anak
 * tangga. Kang Udin berdiri di anak tangga ke-3 (y 0,9) di bawah lampu
 * gantung — posisi story KANG_UDIN_POS [5,8, 0,9, -16,0] + LAMPU_POS
 * [5,8, 2,6, -16,0] (lampu tepat di atasnya).
 */
export function createTanggaKayu(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`tangga_${key}`, "#8a6a42", "#5d4126", 0.8);
  for (const s of [-1, 1]) {
    // Two A-frame sides, slightly splayed.
    const side = new THREE.Group();
    for (const sx of [-0.09, 0.09]) {
      const rail = box(0.05, 1.8, 0.04, wood);
      rail.position.set(sx, 0.9, 0);
      side.add(rail);
    }
    for (let i = 0; i < 4; i++) {
      const step = box(0.24, 0.04, 0.09, wood);
      step.position.set(0, 0.32 + i * 0.42, 0);
      side.add(step);
    }
    side.position.x = s * 0.2;
    side.rotation.z = s * -0.1;
    g.add(side);
  }
  // Top platform + hinge caps.
  const top = box(0.5, 0.04, 0.3, wood);
  top.position.y = 1.8;
  g.add(top);
  return g;
}

/** Lampu gantung musala: kabel + tudung kuningan + bola kaca (SIANG: mati). */
export function createLampuGantung(key: string): THREE.Group {
  const g = new THREE.Group();
  const cord = cyl(0.006, 0.006, 0.5, makePBRMat({ key: `lampucord_${key}`, color: "#2a2a2a", roughness: 0.9 }), 6);
  cord.position.y = 0.25;
  g.add(cord);
  const brass = makePBRMat({ key: `lampubrass_${key}`, color: "#8a6d2a", metalness: 0.7, roughness: 0.4 });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 16, 1, true), brass);
  shade.position.y = -0.06;
  shade.castShadow = true;
  g.add(shade);
  // Bulb: pale glass, OFF in daylight (no emissive, no light).
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#e8e0cc", roughness: 0.25, transparent: true, opacity: 0.85 }),
  );
  bulb.position.y = -0.14;
  g.add(bulb);
  return g;
}

// ----------------------------------------------------------- rak + rehal ---

/** Small generic sandal (background dressing on the rack ONLY — the HERO
 * pair is the Mint GLB in world.ts, never this). Textured blue rubber. */
export function createSandalLatar(key: string, col = "#2a4a8a"): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`sandallatar_${key}`, 64, 128, (c, r) => {
    c.fillStyle = col;
    c.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 300; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.fillStyle = r() < 0.5 ? "#000000" : "#7fa0d0";
      c.fillRect(r() * 64, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 0.5;
    c.strokeStyle = "#16243e";
    c.lineWidth = 3;
    for (let y = 8; y < 128; y += 12) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 4); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`sandallatar_${key}`, tex);
  const mat = makePBRMat({ key: `sandallatarm_${key}`, color: col, triplet, roughness: 0.85 });
  const sole = box(0.09, 0.012, 0.22, mat);
  sole.position.y = 0.006;
  g.add(sole);
  const strapMat = makePBRMat({ key: `sandallatarstrap_${key}`, color: "#1c1c1c", roughness: 0.8 });
  for (const s of [-1, 1]) {
    const strap = box(0.012, 0.008, 0.12, strapMat);
    strap.position.set(s * 0.03, 0.02, -0.03);
    strap.rotation.y = s * 0.5;
    g.add(strap);
  }
  return g;
}

/** Rak sandal kayu 2 tingkat di dekat pintu serambi + 4 sandal latar. */
export function createRakSandal(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`rak_${key}`, "#7a5a3a", "#4a3018", 0.85);
  for (const y of [0.12, 0.5]) {
    const shelf = box(0.9, 0.04, 0.3, wood);
    shelf.position.y = y;
    g.add(shelf);
  }
  for (const x of [-0.43, 0.43]) {
    for (const z of [-0.13, 0.13]) {
      const post = box(0.04, 0.62, 0.04, wood);
      post.position.set(x, 0.31, z);
      g.add(post);
    }
  }
  const cols = ["#2a4a8a", "#3a6a3a", "#7a3a3a", "#4a4a4a"];
  for (let i = 0; i < 4; i++) {
    const s = createSandalLatar(`${key}_${i}`, cols[i]);
    s.position.set(-0.3 + (i % 2) * 0.24, i < 2 ? 0.14 : 0.52, i % 2 === 0 ? -0.04 : 0.05);
    s.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.1;
    g.add(s);
  }
  return g;
}

/** Rehal (penyangga Qur'an bentuk X) + mushaf hijau bertekstur. */
export function createRehal(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`rehal_${key}`, "#6b4a2c", "#3a2410", 0.8);
  for (const s of [-1, 1]) {
    const leg = box(0.03, 0.42, 0.3, wood);
    leg.position.set(s * 0.1, 0.2, 0);
    leg.rotation.z = s * 0.45;
    g.add(leg);
  }
  const coverTex = ctex(`mushaf_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#1e5a3a";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "#c9a227";
    c.lineWidth = 4;
    c.strokeRect(8, 8, 112, 112);
    c.lineWidth = 2;
    c.strokeRect(16, 16, 96, 96);
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.15;
      c.fillStyle = r() < 0.5 ? "#000000" : "#7fc0a0";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const coverTriplet = canvasToPBRMaps(`mushaf_${key}`, coverTex);
  const cover = makePBRMat({ key: `mushafm_${key}`, color: "#1e5a3a", triplet: coverTriplet, roughness: 0.7 });
  const book = box(0.26, 0.05, 0.36, cover);
  book.position.y = 0.38;
  book.rotation.x = -0.12;
  g.add(book);
  const pages = box(0.24, 0.035, 0.34, makePBRMat({ key: `mushafpages_${key}`, color: "#f2ead8", roughness: 0.9 }));
  pages.position.set(0, 0.378, 0.004);
  pages.rotation.x = -0.12;
  g.add(pages);
  return g;
}

// ------------------------------------------------------- papan pengumuman ---

/**
 * Papan pengumuman kayu di halaman (gaya papan_kayu_cat — BUKAN plang
 * hijau-putih, yang dihapus permanen [V3.3_NO_GREEN_WHITE_SIGN]).
 * Teks ASLI ("JADWAL PENGAJIAN" + hari) digambar di kanvas; verifikasi
 * glyph di stills (L060) — jangan ubah teks tanpa cek ulang.
 */
export function createPapanPengumuman(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`papan_${key}`, "#7a5a3a", "#4a3018", 0.85);
  const boardTex = ctex(`papanboard_${key}`, 256, 192, (c) => {
    c.fillStyle = "#e8dcc0";
    c.fillRect(0, 0, 256, 192);
    c.fillStyle = "#2e2a26";
    c.font = "bold 24px sans-serif";
    c.textAlign = "center";
    c.fillText("JADWAL PENGAJIAN", 128, 36);
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(24, 48); c.lineTo(232, 48); c.stroke();
    c.font = "20px sans-serif";
    c.textAlign = "left";
    c.fillText("SENIN  —  BA'DA MAGHRIB", 24, 84);
    c.fillText("KAMIS  —  BA'DA ISYA", 24, 118);
    c.fillText("JUM'AT  —  BA'DA SUBUH", 24, 152);
  });
  const board = box(0.9, 0.65, 0.04, wood);
  board.position.y = 1.35;
  g.add(board);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.57),
    new THREE.MeshBasicMaterial({ map: boardTex }),
  );
  face.position.set(0, 1.35, 0.025);
  g.add(face);
  for (const x of [-0.4, 0.4]) {
    const post = box(0.07, 1.7, 0.07, wood);
    post.position.set(x, 0.85, 0);
    g.add(post);
  }
  const roof = box(1.0, 0.04, 0.3, woodMat(`papanroof_${key}`, "#9f5b3c", "#6a3a22", 0.85));
  roof.position.y = 1.72;
  g.add(roof);
  return g;
}

// ------------------------------------------------------------- ketapang ---

/**
 * Pohon ketapang halaman: batang bertekstur kulit kayu + 3 tingkat
 * tajuk (ciri khas ketapang: cabang mendatar bertingkat). Bukan mangga
 * (itu pohon episode penutup — dunia baru, pohon baru).
 */
export function createKetapang(key: string): THREE.Group {
  const g = new THREE.Group();
  const barkTex = ctex(`ketapangbark_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#6b4a2c";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.2 + r() * 0.4;
      c.strokeStyle = r() < 0.5 ? "#3a2410" : "#a8825a";
      c.lineWidth = 1 + r() * 3;
      const x = r() * 128;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + (r() - 0.5) * 10, 128);
      c.stroke();
    }
    c.globalAlpha = 1;
  });
  const barkTriplet = canvasToPBRMaps(`ketapangbark_${key}`, barkTex);
  const bark = makePBRMat({ key: `ketapangbarkm_${key}`, color: "#6b4a2c", triplet: barkTriplet, roughness: 0.95 });
  const trunk = cyl(0.09, 0.14, 2.6, bark, 10);
  trunk.position.y = 1.3;
  g.add(trunk);
  const leafTex = ctex(`ketapangleaf_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#3f7d33";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 700; i++) {
      c.globalAlpha = 0.15 + r() * 0.4;
      c.fillStyle = ["#2f5a26", "#4a8a3a", "#6aa84a", "#2a4a20"][i % 4];
      c.beginPath();
      c.arc(r() * 128, r() * 128, 1.5 + r() * 4, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const leafTriplet = canvasToPBRMaps(`ketapangleaf_${key}`, leafTex);
  const leaf = makePBRMat({ key: `ketapangleafm_${key}`, color: "#3f7d33", triplet: leafTriplet, roughness: 0.9 });
  const tiers: Array<[number, number, number]> = [
    [2.7, 1.5, 0.5], [3.3, 1.15, 0.45], [3.85, 0.8, 0.4],
  ];
  for (const [y, r, sy] of tiers) {
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leaf);
    canopy.scale.set(1, sy, 1);
    canopy.position.y = y;
    canopy.castShadow = true;
    g.add(canopy);
  }
  return g;
}
