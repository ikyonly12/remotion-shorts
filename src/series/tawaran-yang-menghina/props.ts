// props.ts — Tawaran yang Menghina (EPISODE 3 season C "Anak yang Difitnah").
//
// Textured prop builders for the WARUNG sore set. Pattern follows Ep1
// (adi-dituduh-maling/props.ts): ctex canvas texture + canvasToPBRMaps
// normal/roughness + makePBRMat — no flat colour anywhere (user standing
// rule 2026-12-10: SEMUA objek terlihat WAJIB bertekstur, terutama hero
// props: amplop damai, kerupuk, keranjang anyaman, etalase + dagangan,
// telepon/HP, bangku warung).
//
// HERO PROPS (see world.ts defineHeroProp): amplop_damai (kertas
// BERTEKSTUR + lipatan + uang damai mengintip — jari Adi TIDAK
// menyentuhnya, S3), kerupuk_jatuh (tekstur renyah terbaca, bukan bidang
// krem flat, S11/S23), kerupuk_disimpan (bungkus di balik belanjaan ibu
// kedua, S14/S24), keranjang_kerupuk (anyaman), etalase_warung (kayu +
// kaca + dagangan), bangku_warung, petromak (light pair warm), spanduk
// acara (sig_spanduk_acara_warga — teks ASLI "ARISAN RT 05"), gerobak
// dorong (sig_gerobak_dorong_parkir), lapak terpal biru
// (sig_lapak_terpal_biru), sandal_adi_biru (Mint GLB — placed in
// world.ts, NOT sculpted here).
//
// NOTE: builders are episode-local (like Ep1 + penutup). Promotion to
// src/core/ + experience/verified_props.json needs (1) a shared builder,
// (2) a green stills checklist, (3) a lesson — none exists yet for Ep3;
// registration is Fase 2 / post-stills work, NOT done here.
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
  return ctex(`taw_wood_${key}_${base}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`taw_wood_${key}`, tex);
  return makePBRMat({ key: `taw_woodm_${key}`, color: base, triplet, roughness });
}

// ------------------------------------------------------------ amplop damai ---

/**
 * Amplop damai (HERO, S3 macro 3,5 dtk): kertas krem BERTEKSTUR
 * (serat + lipatan + noda) + flap segitiga + ujung uang kertas hijau
 * mengintip dari atas ("isinya uang damai" terbaca tanpa dialog).
 * Dibangun menghadap +Z (selatan — ke arah kamera macro S3); world.ts
 * memiringkannya seperti dipegang Bu Ratna. Jari Adi TIDAK menyentuhnya
 * — tidak ada tangan di model ini; macro S3 memang prop-only.
 */
export function createAmplopDamai(key: string): THREE.Group {
  const g = new THREE.Group();
  const paperTex = ctex(`amplop_${key}`, 256, 192, (c, r) => {
    c.fillStyle = "#f2e8d0";
    c.fillRect(0, 0, 256, 192);
    // Paper fibre speckle.
    for (let i = 0; i < 500; i++) {
      c.globalAlpha = 0.06 + r() * 0.16;
      c.fillStyle = r() < 0.5 ? "#8a7a5a" : "#ffffff";
      c.fillRect(r() * 256, r() * 192, 1 + r() * 2, 1 + r() * 2);
    }
    // Fold lines: vertical centre crease + horizontal fold.
    c.globalAlpha = 0.35;
    c.strokeStyle = "#a89878";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(128, 0); c.lineTo(128, 192); c.stroke();
    c.beginPath(); c.moveTo(0, 96); c.lineTo(256, 96); c.stroke();
    // Diagonal flap seams (envelope back folds, visible at the edges).
    c.globalAlpha = 0.3;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(128, 96); c.stroke();
    c.beginPath(); c.moveTo(256, 0); c.lineTo(128, 96); c.stroke();
    // One thumb-smudge + a faint coffee ring (this envelope has been
    // carried around all afternoon — it is not fresh stationery).
    c.globalAlpha = 0.18;
    c.fillStyle = "#6a5a3a";
    c.beginPath(); c.arc(200, 150, 14, 0, 7); c.fill();
    c.globalAlpha = 0.22;
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 3;
    c.beginPath(); c.arc(52, 48, 18, 0, 7); c.stroke();
    c.globalAlpha = 1;
  });
  const paperTriplet = canvasToPBRMaps(`amplop_${key}`, paperTex);
  const paper = makePBRMat({ key: `amplopm_${key}`, color: "#f2e8d0", triplet: paperTriplet, roughness: 0.85 });
  const body = box(0.16, 0.11, 0.006, paper);
  g.add(body);
  // Flap: thin triangle on the front (slightly darker, same paper).
  const flapMat = makePBRMat({ key: `amplopf_${key}`, color: "#e8dcbc", roughness: 0.85 });
  const flap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.002, 3), flapMat);
  flap.rotation.set(Math.PI / 2, 0, Math.PI / 4);
  flap.scale.set(1.45, 1, 0.9);
  flap.position.set(0, 0.012, 0.004);
  flap.castShadow = true;
  g.add(flap);
  // Green banknote edge peeking from the top (uang damai — terbaca).
  const noteTex = ctex(`amplopduit_${key}`, 128, 32, (c, r) => {
    c.fillStyle = "#2e6b4a";
    c.fillRect(0, 0, 128, 32);
    for (let i = 0; i < 120; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.fillStyle = r() < 0.5 ? "#1e4a32" : "#7fc0a0";
      c.fillRect(r() * 128, r() * 32, 1 + r() * 2, 1);
    }
    c.globalAlpha = 0.8;
    c.fillStyle = "#c9e8d8";
    c.beginPath(); c.arc(64, 16, 8, 0, 7); c.fill();
    c.globalAlpha = 1;
  });
  const noteTriplet = canvasToPBRMaps(`amplopduit_${key}`, noteTex);
  const note = box(0.13, 0.02, 0.002, makePBRMat({ key: `amplopduitm_${key}`, color: "#2e6b4a", triplet: noteTriplet, roughness: 0.8 }));
  note.position.set(0, 0.062, 0.001);
  note.rotation.z = 0.03;
  g.add(note);
  return g;
}

/**
 * HP di telinga Bu Ratna — slab 3D KHUSUS readability S16/S17 (FIX
 * 2026-12-11 [MUS-S17]). MENGAPA 3D, bukan 2D HeldProp: HP 2D stock
 * ({ kind: "phone" } + pose head_scratch) TERSEMBUNYI oleh draw order
 * bodyFront — tangan + HP digambar SEBELUM kepala, dan posisinya
 * (0,42*H.a dari pusat kepala) jatuh DI DALAM elips kepala + hijab,
 * jadi kepala/hijab menutup HP sepenuhnya (terbukti di cloud s_1357
 * dan pre-viz f1282: tidak ada HP di telinga mana pun). TIDAK ADA
 * armPose bodyFront yang meletakkan tangan di telinga DI LUAR siluet
 * kepala (head_scratch/facepalm/gossip_whisper semua di dalam), dan
 * mk() tidak meneruskan `wave` (tangan terangkat di luar kepala).
 * Jadi untuk CU "HP di telinga" satu-satunya jalan episode-local
 * adalah slab 3D di posisi telinga — pola yang sama dengan amplop 3D
 * yang HANYA tampil di macro S3 (bukan attachPropToActorSocket: slab
 * statis di world, digate visible hanya S16/S17, Bu Ratna berdiri
 * diam sehingga tidak ada drift). Body gelap #2a2d36 + layar menyala
 * #8cd3ff (persis tampilan stock 2D HeldProp) menghadap barat, ke
 * kamera S16/S17. Posisi world di world.ts: [-4,67, 1,40, -12,83]
 * (di telinga kanan Bu Ratna, 0,03 m di depan kartu 2D-nya).
 */
export function createHpDiTelinga(key: string): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = makePBRMat({ key: `hptel_body_${key}`, color: "#2a2d36", roughness: 0.55 });
  const body = box(0.012, 0.16, 0.08, bodyMat); // x tebal, y tinggi, z lebar
  g.add(body);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.06, 0.13),
    new THREE.MeshBasicMaterial({ color: "#8cd3ff" }),
  );
  screen.rotation.y = -Math.PI / 2; // hadap barat (-x), ke kamera S16/S17
  screen.position.set(-0.007, 0, 0);
  g.add(screen);
  return g;
}

// --------------------------------------------------------------- kerupuk ---

/** Renyah cracker skin: cream-golden base + brown blisters + speckles. */
function kerupukTex(key: string): THREE.Texture {
  return ctex(`taw_kerupuk_${key}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`taw_kerupuk_${key}`, tex);
  const mat = makePBRMat({ key: `taw_kerupukm_${key}`, color: "#f2e3c0", triplet, roughness: 0.7, normalScale: 0.8 });
  const piece = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), mat);
  piece.scale.set(1, 0.28, 1);
  piece.castShadow = true;
  piece.receiveShadow = true;
  g.add(piece);
  return g;
}

/**
 * Bungkus kerupuk plastik yang SOBEK (L9: "satu bungkus kerupuk jatuh
 * ke tanah") — plastik bening berkerut + kerupuk mengintip + label
 * merah kecil. Plastiknya mengkilap tapi BERTEKSTUR (kerut + label),
 * bukan bidang polos.
 */
export function createBungkusKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  const packTex = ctex(`bungkus_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#e8e0cc";
    c.fillRect(0, 0, 128, 128);
    // Crinkle streaks.
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.strokeStyle = r() < 0.5 ? "#ffffff" : "#a89878";
      c.lineWidth = 0.8 + r() * 1.6;
      const x = r() * 128;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + (r() - 0.5) * 20, 128);
      c.stroke();
    }
    // Red label band.
    c.globalAlpha = 1;
    c.fillStyle = "#a83226";
    c.fillRect(0, 44, 128, 40);
    c.fillStyle = "#f2e8d0";
    c.font = "bold 22px sans-serif";
    c.textAlign = "center";
    c.fillText("KERUPUK", 64, 71);
    c.globalAlpha = 1;
  });
  const packTriplet = canvasToPBRMaps(`bungkus_${key}`, packTex);
  const packMat = makePBRMat({ key: `bungkusm_${key}`, color: "#e8e0cc", triplet: packTriplet, roughness: 0.35 });
  // Torn-open pack: flattened box, one corner folded back (the tear).
  const pack = box(0.16, 0.02, 0.12, packMat);
  pack.rotation.y = 0.4;
  g.add(pack);
  const tear = box(0.06, 0.008, 0.05, packMat);
  tear.position.set(0.07, 0.014, -0.04);
  tear.rotation.set(0.3, 0.5, 0.5);
  g.add(tear);
  // 2 kerupuk spilling out of the tear.
  for (let i = 0; i < 2; i++) {
    const k = createKerupukPiece({ key: `${key}_spill_${i}`, radius: 0.045 });
    k.position.set(0.1 + i * 0.03, 0.014, -0.06 + i * 0.02);
    k.rotation.set(0.3, i * 1.3, 0.2);
    g.add(k);
  }
  return g;
}

/**
 * Kerupuk berserakan (makna tersirat: harga diri Adi jatuh di depan
 * umum): 12 pieces scattered in an ellipse ~0.9 x 0.6 m + 1 torn pack,
 * random yaw/tilt. Deterministic layout (seeded by index, not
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
  const pack = createBungkusKerupuk(`${key}_pack`);
  pack.position.set(0.1, 0.01, 0.08);
  g.add(pack);
  return g;
}

/** Sebungkus kerupuk utuh (untuk disimpan ibu kedua, S14/S24). */
export function createKerupukSimpan(key: string): THREE.Group {
  const g = new THREE.Group();
  const pack = createBungkusKerupuk(key);
  g.add(pack);
  return g;
}

// -------------------------------------------------------------- keranjang ---

/** Woven rattan: horizontal + vertical bands, alternating shades. */
function anyamanTex(key: string): THREE.Texture {
  return ctex(`taw_anyaman_${key}`, 128, 128, (g) => {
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
 * Keranjang kerupuk anyaman Adi (stok di tanah, KERANJANG_POS): tegak,
 * penuh kerupuk + 1 bungkus di atasnya. Keranjang yang DIPEGANG Adi di
 * close-up adalah 2D HeldProp di world.ts (bukan model ini) — model
 * ini keranjang keduanya (stok dagangan di tanah di kakinya).
 */
export function createKeranjangKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = anyamanTex(key);
  const triplet = canvasToPBRMaps(`taw_anyaman_${key}`, tex);
  const mat = makePBRMat({ key: `taw_anyamanm_${key}`, color: "#c8a86a", triplet, roughness: 0.85, side: THREE.DoubleSide });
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
  // Kerupuk piled on top + 1 pack.
  for (let i = 0; i < 4; i++) {
    const k = createKerupukPiece({ key: `${key}_top_${i}` });
    k.position.set(-0.07 + (i % 2) * 0.12, 0.14, -0.05 + Math.floor(i / 2) * 0.1);
    k.rotation.set(0.2, i * 1.4, 0.1);
    g.add(k);
  }
  return g;
}

/** Keranjang anyaman KOSONG (stok warung di rak etalase). */
export function createKeranjangKosong(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = anyamanTex(key);
  const triplet = canvasToPBRMaps(`taw_anyaman_${key}`, tex);
  const mat = makePBRMat({ key: `taw_anyamanm_${key}`, color: "#c8a86a", triplet, roughness: 0.85, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.22, 16, 1, true), mat);
  body.castShadow = true;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), mat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = -0.11;
  g.add(bottom);
  return g;
}

// ------------------------------------------------------- etalase + dagangan ---

/** Toples kaca berisi kerupuk (dagangan etalase/rak). */
export function createToplesKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16),
    new THREE.MeshStandardMaterial({ color: "#d8e8e8", roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.45 }),
  );
  glass.position.y = 0.11;
  glass.castShadow = true;
  g.add(glass);
  // Kerupuk visible inside: 3 pieces stacked.
  for (let i = 0; i < 3; i++) {
    const k = createKerupukPiece({ key: `${key}_in_${i}`, radius: 0.055 });
    k.position.set(0, 0.03 + i * 0.055, 0);
    k.rotation.y = i * 1.2;
    g.add(k);
  }
  const lid = cyl(0.095, 0.095, 0.025, makePBRMat({ key: `topleslid_${key}`, color: "#a83226", roughness: 0.6 }), 16);
  lid.position.y = 0.23;
  g.add(lid);
  return g;
}

/** Bungkus mie/kopi di rak: kotak kertas bertekstur + label. */
export function createBungkusDagangan(key: string, col: string, label: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`dagang_${key}_${label}`, 128, 128, (c, r) => {
    c.fillStyle = col;
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.18;
      c.fillStyle = r() < 0.5 ? "#000000" : "#ffffff";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
    c.fillStyle = "#f2e8d0";
    c.font = "bold 20px sans-serif";
    c.textAlign = "center";
    c.fillText(label, 64, 70);
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`dagang_${key}`, tex);
  const m = box(0.12, 0.18, 0.06, makePBRMat({ key: `dagangm_${key}`, color: col, triplet, roughness: 0.8 }));
  g.add(m);
  return g;
}

/**
 * Etalase warung (HERO, Z1): lemari kaca kayu — rangka kayu bertekstur
 * + kaca + 2 rak: toples kerupuk, bungkus dagangan, keranjang kecil.
 * Kaca bening tapi BERTEKSTUR (pantulan + tepi kusen); dagangan di
 * dalamnya nyata, bukan gambar.
 */
export function createEtalaseWarung(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`etalase_${key}`, "#7a5a3a", "#4a3018", 0.75);
  const woodLight = woodMat(`etalasel_${key}`, "#a8825a", "#6a4a28", 0.8);
  // Frame: 4 posts + top/bottom.
  for (const x of [-0.55, 0.55]) {
    for (const z of [-0.25, 0.25]) {
      const post = box(0.06, 1.3, 0.06, wood);
      post.position.set(x, 0.65, z);
      g.add(post);
    }
  }
  const top = box(1.16, 0.06, 0.56, wood);
  top.position.y = 1.33;
  g.add(top);
  const bottom = box(1.16, 0.1, 0.56, wood);
  bottom.position.y = 0.05;
  g.add(bottom);
  // Glass: front + sides (transparent, slight tint).
  const glassMat = new THREE.MeshStandardMaterial({ color: "#cfe0e0", roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.28 });
  const glassF = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.18), glassMat);
  glassF.position.set(0, 0.68, 0.26);
  g.add(glassF);
  for (const s of [-1, 1]) {
    const glassS = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 1.18), glassMat);
    glassS.rotation.y = Math.PI / 2;
    glassS.position.set(s * 0.55, 0.68, 0);
    g.add(glassS);
  }
  // 2 shelves with goods.
  for (const y of [0.5, 0.92]) {
    const shelf = box(1.04, 0.03, 0.44, woodLight);
    shelf.position.y = y;
    g.add(shelf);
  }
  const t1 = createToplesKerupuk(`${key}_t1`);
  t1.position.set(-0.32, 0.52, 0);
  g.add(t1);
  const t2 = createToplesKerupuk(`${key}_t2`);
  t2.position.set(0.05, 0.52, 0);
  g.add(t2);
  const b1 = createBungkusDagangan(`${key}_b1`, "#a43f2b", "KOPI");
  b1.position.set(0.36, 0.61, 0);
  g.add(b1);
  const b2 = createBungkusDagangan(`${key}_b2`, "#295369", "GULA");
  b2.position.set(-0.28, 1.03, 0);
  g.add(b2);
  const b3 = createBungkusDagangan(`${key}_b3`, "#cda025", "MIE");
  b3.position.set(0.02, 1.03, 0);
  g.add(b3);
  const k = createKeranjangKosong(`${key}_k`);
  k.position.set(0.35, 1.04, 0);
  g.add(k);
  return g;
}

/** Rak dagangan dinding utara: 2 papan kayu + toples + bungkus. */
export function createRakDagangan(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`rakdag_${key}`, "#8a6a42", "#5d4126", 0.8);
  for (const y of [1.1, 1.6]) {
    const shelf = box(1.6, 0.04, 0.3, wood);
    shelf.position.y = y;
    g.add(shelf);
  }
  const t1 = createToplesKerupuk(`${key}_t1`);
  t1.position.set(-0.5, 1.12, 0);
  g.add(t1);
  const t2 = createToplesKerupuk(`${key}_t2`);
  t2.position.set(-0.1, 1.12, 0);
  g.add(t2);
  const b1 = createBungkusDagangan(`${key}_b1`, "#3b6549", "TEH");
  b1.position.set(0.35, 1.21, 0);
  g.add(b1);
  const b2 = createBungkusDagangan(`${key}_b2`, "#a43f2b", "KOPI");
  b2.position.set(0.6, 1.21, 0);
  g.add(b2);
  const b3 = createBungkusDagangan(`${key}_b3`, "#295369", "GULA");
  b3.position.set(-0.45, 1.71, 0);
  g.add(b3);
  const b4 = createBungkusDagangan(`${key}_b4`, "#cda025", "MIE");
  b4.position.set(-0.05, 1.71, 0);
  g.add(b4);
  return g;
}

// ------------------------------------------------------------- bangku ---

/**
 * Bangku warung (Z2): bangku kayu panjang 2,4 m — tempat ibu gosip +
 * ibu kedua duduk. Kayu bertekstur + sambungan + bekas duduk (kilap
 * aus di tengah, bukan cat rata).
 */
export function createBangkuWarung(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`bangku_${key}`, 256, 128, (c, r) => {
    c.fillStyle = "#8a6a42";
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.strokeStyle = r() < 0.6 ? "#5d4126" : "#c8a06a";
      c.lineWidth = 0.8 + r() * 2;
      const y = r() * 128;
      c.beginPath();
      c.moveTo(0, y);
      c.quadraticCurveTo(128, y + (r() - 0.5) * 10, 256, y);
      c.stroke();
    }
    // Wear shine in the middle (where people sit every day).
    c.globalAlpha = 0.16;
    c.fillStyle = "#e8c898";
    c.fillRect(70, 20, 116, 88);
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`bangku_${key}`, tex);
  const seatMat = makePBRMat({ key: `bangkum_${key}`, color: "#8a6a42", triplet, roughness: 0.75 });
  const seat = box(2.4, 0.07, 0.42, seatMat);
  seat.position.y = 0.45;
  g.add(seat);
  const wood = woodMat(`bangkukaki_${key}`, "#6a4a28", "#3a2410", 0.85);
  for (const x of [-1.05, 0, 1.05]) {
    for (const z of [-0.16, 0.16]) {
      const leg = box(0.07, 0.45, 0.07, wood);
      leg.position.set(x, 0.225, z);
      g.add(leg);
    }
  }
  const stretcher = box(2.2, 0.05, 0.05, wood);
  stretcher.position.y = 0.15;
  g.add(stretcher);
  return g;
}

// ------------------------------------------------- spanduk + papan warung ---

/**
 * Spanduk acara warga (SIG, gaya spanduk_warung — BUKAN plang
 * hijau-putih). Kain merah BERTEKSTUR + teks ASLI "ARISAN RT 05" —
 * tanam motif arisan (L12) sebagai dressing jalan; verifikasi glyph
 * di stills (L060). Digantung melintang jalan di depan warung.
 */
export function createSpandukAcara(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`spanduk_${key}`, 512, 96, (c, r) => {
    c.fillStyle = "#a83226";
    c.fillRect(0, 0, 512, 96);
    // Cloth weave + wear.
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = 0.06 + r() * 0.14;
      c.fillStyle = r() < 0.5 ? "#7a2418" : "#d86048";
      c.fillRect(r() * 512, r() * 96, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
    // Cream border.
    c.strokeStyle = "#f2e8d0";
    c.lineWidth = 5;
    c.strokeRect(6, 6, 500, 84);
    // Text.
    c.fillStyle = "#f2e8d0";
    c.font = "bold 52px sans-serif";
    c.textAlign = "center";
    c.fillText("ARISAN RT 05", 256, 64);
  });
  const triplet = canvasToPBRMaps(`spanduk_${key}`, tex);
  const cloth = makePBRMat({ key: `spandukm_${key}`, color: "#a83226", triplet, roughness: 0.9, side: THREE.DoubleSide });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 0.65), cloth);
  banner.castShadow = true;
  g.add(banner);
  // Rope ties at both ends + slight sag (banner hangs, not a stiff board).
  const ropeMat = makePBRMat({ key: `spandukrope_${key}`, color: "#8a7a5a", roughness: 0.95 });
  for (const s of [-1, 1]) {
    const rope = cyl(0.012, 0.012, 0.3, ropeMat, 6);
    rope.position.set(s * 3.0, 0.42, 0);
    rope.rotation.z = s * 0.5;
    g.add(rope);
  }
  return g;
}

/** Papan kayu "WARUNG" di depan warung (papan_kayu_cat — teks asli). */
export function createPapanWarung(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ctex(`papanwarung_${key}`, 256, 64, (c, r) => {
    c.fillStyle = "#e8dcc0";
    c.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.15;
      c.fillStyle = r() < 0.5 ? "#8a7a5a" : "#ffffff";
      c.fillRect(r() * 256, r() * 64, 1 + r() * 2, 1);
    }
    c.globalAlpha = 1;
    c.fillStyle = "#2e2a26";
    c.font = "bold 34px sans-serif";
    c.textAlign = "center";
    c.fillText("WARUNG", 128, 44);
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`papanwarung_${key}`, tex);
  const face = makePBRMat({ key: `papanwarungm_${key}`, color: "#e8dcc0", triplet, roughness: 0.85 });
  const board = box(1.2, 0.32, 0.04, woodMat(`papanwarungb_${key}`, "#7a5a3a", "#4a3018", 0.85));
  g.add(board);
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.26), face);
  faceMesh.position.set(0, 0, 0.021);
  g.add(faceMesh);
  return g;
}

// ------------------------------------------------- gerobak + lapak terpal ---

/**
 * Gerobak dorong parkir (SIG sig_gerobak_dorong_parkir): bak kayu
 * bertekstur + 2 roda + gagang dorong + terpal lipat di baknya.
 * Parkir di lot hero (halaman samping warung).
 */
export function createGerobakDorong(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`gerobak_${key}`, "#8a6a42", "#5d4126", 0.8);
  const bed = box(0.9, 0.08, 1.3, wood);
  bed.position.y = 0.55;
  g.add(bed);
  for (const s of [-1, 1]) {
    const side = box(0.05, 0.35, 1.3, wood);
    side.position.set(s * 0.45, 0.75, 0);
    g.add(side);
  }
  const front = box(0.9, 0.35, 0.05, wood);
  front.position.set(0, 0.75, -0.65);
  g.add(front);
  const back = box(0.9, 0.35, 0.05, wood);
  back.position.set(0, 0.75, 0.65);
  g.add(back);
  // Wheels: rubber + hub.
  const rubber = makePBRMat({ key: `gerobakban_${key}`, color: "#2a2a2a", roughness: 0.95 });
  const hub = makePBRMat({ key: `gerobakhub_${key}`, color: "#8a8a8a", metalness: 0.6, roughness: 0.5 });
  for (const s of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 10, 20), rubber);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(s * 0.48, 0.28, 0);
    wheel.castShadow = true;
    g.add(wheel);
    const hubM = cyl(0.05, 0.05, 0.06, hub, 10);
    hubM.rotation.z = Math.PI / 2;
    hubM.position.set(s * 0.48, 0.28, 0);
    g.add(hubM);
  }
  // Push handles.
  for (const s of [-1, 1]) {
    const handle = cyl(0.025, 0.025, 0.9, wood, 8);
    handle.rotation.x = Math.PI / 2 - 0.5;
    handle.position.set(s * 0.35, 0.75, 1.0);
    g.add(handle);
  }
  // Folded tarp in the bed.
  const tarpTex = ctex(`gerobakterpal_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#295369";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.fillStyle = r() < 0.5 ? "#1a3547" : "#4a7a9a";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3);
    }
    c.globalAlpha = 1;
  });
  const tarpTriplet = canvasToPBRMaps(`gerobakterpal_${key}`, tarpTex);
  const tarp = box(0.7, 0.12, 1.0, makePBRMat({ key: `gerobakterpalm_${key}`, color: "#295369", triplet: tarpTriplet, roughness: 0.85 }));
  tarp.position.set(0, 0.65, 0);
  tarp.rotation.y = 0.15;
  g.add(tarp);
  return g;
}

/**
 * Lapak terpal biru (SIG sig_lapak_terpal_biru): 4 tiang bambu + atap
 * terpal biru BERTEKSTUR (lipatan + tali) + meja dagangan (sayur +
 * bungkus). Lapak tetangga di halaman samping warung.
 */
export function createLapakTerpalBiru(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = woodMat(`lapakbambu_${key}`, "#c8a86a", "#8a6a42", 0.85);
  for (const x of [-1.1, 1.1]) {
    for (const z of [-0.9, 0.9]) {
      const pole = cyl(0.035, 0.04, 2.2, bamboo, 8);
      pole.position.set(x, 1.1, z);
      g.add(pole);
    }
  }
  const tarpTex = ctex(`lapakterpal_${key}`, 256, 192, (c, r) => {
    c.fillStyle = "#295369";
    c.fillRect(0, 0, 256, 192);
    // Tarp folds: long soft streaks.
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.12 + r() * 0.25;
      c.strokeStyle = r() < 0.5 ? "#1a3547" : "#5a8aaa";
      c.lineWidth = 2 + r() * 5;
      const x = r() * 256;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + (r() - 0.5) * 30, 192);
      c.stroke();
    }
    // Grommets + seams.
    c.globalAlpha = 0.8;
    c.fillStyle = "#c9a227";
    for (const [x, y] of [[12, 12], [244, 12], [12, 180], [244, 180]] as const) {
      c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  });
  const tarpTriplet = canvasToPBRMaps(`lapakterpal_${key}`, tarpTex);
  const tarp = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.2),
    makePBRMat({ key: `lapakterpalm_${key}`, color: "#295369", triplet: tarpTriplet, roughness: 0.85, side: THREE.DoubleSide }),
  );
  tarp.rotation.x = -Math.PI / 2 + 0.12;
  tarp.position.y = 2.2;
  tarp.castShadow = true;
  g.add(tarp);
  // Table + goods: vegetables (green/orange blobs, textured) + packs.
  const table = box(1.8, 0.06, 1.0, woodMat(`lapakmeja_${key}`, "#7a5a3a", "#4a3018", 0.8));
  table.position.y = 0.75;
  g.add(table);
  for (const x of [-0.8, 0.8]) {
    for (const z of [-0.4, 0.4]) {
      const leg = box(0.06, 0.75, 0.06, woodMat(`lapakkaki_${key}`, "#6a4a28", "#3a2410", 0.85));
      leg.position.set(x, 0.375, z);
      g.add(leg);
    }
  }
  const vegTex = (base: string, spots: string[]) =>
    ctex(`lapaksayur_${key}_${base}`, 64, 64, (c, r) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 120; i++) {
        c.globalAlpha = 0.2 + r() * 0.4;
        c.fillStyle = spots[i % spots.length];
        c.beginPath();
        c.arc(r() * 64, r() * 64, 1 + r() * 3, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    });
  const greens = [["#3f7d33", "#2f5a26", "#6aa84a"], ["#c96a28", "#a84a18", "#e8a04a"]];
  for (let i = 0; i < 2; i++) {
    const tex = vegTex(i === 0 ? "#3f7d33" : "#c96a28", greens[i]);
    const trip = canvasToPBRMaps(`lapaksayur_${key}_${i}`, tex);
    const pile = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 8),
      makePBRMat({ key: `lapaksayurm_${key}_${i}`, color: i === 0 ? "#3f7d33" : "#c96a28", triplet: trip, roughness: 0.9 }),
    );
    pile.scale.set(1, 0.45, 1);
    pile.position.set(-0.45 + i * 0.9, 0.82, 0.1);
    pile.castShadow = true;
    g.add(pile);
  }
  const b1 = createBungkusDagangan(`${key}_b1`, "#a43f2b", "KOPI");
  b1.position.set(0.1, 0.87, -0.25);
  g.add(b1);
  return g;
}

// ------------------------------------------------------------- petromak ---

/**
 * Lampu petromak gantung (LIGHT PAIR warm: "lampu petromak los pasar"):
 * tangki kuningan + kaca globe (emissive hangat, menyala sore) +
 * rantai gantung. BUKAN sumber god-ray — cahayanya lokal hangat di
 * depan warung; god rays tetap dari matahari sore di atas.
 */
export function createPetromak(key: string): THREE.Group {
  const g = new THREE.Group();
  const brass = makePBRMat({ key: `petromakbrass_${key}`, color: "#8a6d2a", metalness: 0.7, roughness: 0.4 });
  const tank = cyl(0.09, 0.11, 0.14, brass, 14);
  tank.position.y = 0;
  g.add(tank);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 14, 10),
    new THREE.MeshStandardMaterial({ color: "#ffe8b8", emissive: "#ffb84a", emissiveIntensity: 1.6, roughness: 0.2, transparent: true, opacity: 0.9 }),
  );
  globe.position.y = 0.14;
  g.add(globe);
  const cap = cyl(0.03, 0.05, 0.06, brass, 10);
  cap.position.y = 0.23;
  g.add(cap);
  const chain = cyl(0.008, 0.008, 0.3, makePBRMat({ key: `petromakchain_${key}`, color: "#3a3a3a", metalness: 0.6, roughness: 0.5 }), 6);
  chain.position.y = 0.4;
  g.add(chain);
  return g;
}

// ------------------------------------------------- keranjang belanja ibu ---

/**
 * Keranjang belanja ibu kedua (Z2): anyaman + kain penutup + sebungkus
 * kerupuk Adi yang DISEMBUNYIKAN di baliknya (S14/S24 — "kepercayaan
 * yang belum mati"). Kainnya menutupi sebagian bungkus: ujung merah
 * bungkus mengintip dari balik kain — terbaca di macro S14.
 */
export function createKeranjangBelanja(key: string, withKerupuk: boolean): THREE.Group {
  const g = new THREE.Group();
  const tex = anyamanTex(key);
  const triplet = canvasToPBRMaps(`taw_anyaman_${key}`, tex);
  const mat = makePBRMat({ key: `taw_anyamanm_${key}`, color: "#c8a86a", triplet, roughness: 0.85, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.22, 16, 1, true), mat);
  body.castShadow = true;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), mat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = -0.11;
  g.add(bottom);
  // Cloth cover (batik-ish pattern).
  const clothTex = ctex(`kainbelanja_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#5a3a6a";
    c.fillRect(0, 0, 128, 128);
    c.globalAlpha = 0.5;
    c.fillStyle = "#c9a227";
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        c.beginPath();
        c.arc(x + 8, y + 8, 4, 0, 7);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.15;
      c.fillStyle = r() < 0.5 ? "#000000" : "#ffffff";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const clothTriplet = canvasToPBRMaps(`kainbelanja_${key}`, clothTex);
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.24),
    makePBRMat({ key: `kainbelanjam_${key}`, color: "#5a3a6a", triplet: clothTriplet, roughness: 0.95, side: THREE.DoubleSide }),
  );
  cloth.rotation.x = -Math.PI / 2 + 0.25;
  cloth.rotation.y = 0.3;
  cloth.position.set(0, 0.12, 0);
  cloth.castShadow = true;
  g.add(cloth);
  if (withKerupuk) {
    // The stored pack: red label peeking from under the cloth.
    const pack = createBungkusKerupuk(`${key}_simpan`);
    pack.position.set(0.06, 0.1, 0.05);
    pack.rotation.y = -0.5;
    g.add(pack);
  }
  return g;
}

// ------------------------------------------------------- halaman samping ---

/** Tumpukan kayu bakar (halaman samping warung — isi strip bekas b2). */
export function createTumpukanKayu(key: string): THREE.Group {
  const g = new THREE.Group();
  const bark = woodMat(`kayu_${key}`, "#6b4a2c", "#3a2410", 0.95);
  const cutTex = ctex(`kayupotong_${key}`, 64, 64, (c, r) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 64, 64);
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(32, 32, 6 + i * 5, 0, 7);
      c.stroke();
    }
    for (let i = 0; i < 80; i++) {
      c.globalAlpha = 0.1 + r() * 0.2;
      c.fillStyle = "#8a6a42";
      c.fillRect(r() * 64, r() * 64, 1 + r() * 2, 1);
    }
    c.globalAlpha = 1;
  });
  const cutTriplet = canvasToPBRMaps(`kayupotong_${key}`, cutTex);
  const cut = makePBRMat({ key: `kayupotongm_${key}`, color: "#c8a86a", triplet: cutTriplet, roughness: 0.9 });
  const rows: Array<[number, number]> = [[0, 0], [0.16, 0], [-0.08, 0.16], [0.08, 0.16], [0, 0.32]];
  for (const [x, y] of rows) {
    const log = cyl(0.07, 0.07, 0.9, bark, 10);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = 0.1;
    log.position.set(x, 0.07 + y, 0);
    g.add(log);
    const end = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), cut);
    end.position.set(x + 0.45, 0.07 + y, 0.02);
    end.rotation.y = Math.PI / 2;
    g.add(end);
  }
  return g;
}

/** Jemuran kain (halaman samping warung): 2 tiang + tali + 2 kain. */
export function createJemuran(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = woodMat(`jemuran_${key}`, "#c8a86a", "#8a6a42", 0.85);
  for (const s of [-1, 1]) {
    const pole = cyl(0.03, 0.035, 1.8, bamboo, 8);
    pole.position.set(s * 1.1, 0.9, 0);
    g.add(pole);
  }
  const rope = cyl(0.008, 0.008, 2.2, makePBRMat({ key: `jemurantali_${key}`, color: "#8a7a5a", roughness: 0.95 }), 6);
  rope.rotation.z = Math.PI / 2;
  rope.position.set(0, 1.7, 0);
  g.add(rope);
  const clothCols: Array<[string, string]> = [["#3b6549", "#2a4a34"], ["#cda025", "#a8821e"]];
  for (let i = 0; i < 2; i++) {
    const [base, dark] = clothCols[i];
    const tex = ctex(`jemurankain_${key}_${i}`, 64, 64, (c, r) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 64, 64);
      for (let j = 0; j < 150; j++) {
        c.globalAlpha = 0.08 + r() * 0.2;
        c.fillStyle = r() < 0.5 ? dark : "#ffffff";
        c.fillRect(r() * 64, r() * 64, 1 + r() * 2, 1 + r() * 2);
      }
      c.globalAlpha = 1;
    });
    const trip = canvasToPBRMaps(`jemurankain_${key}_${i}`, tex);
    const cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.7),
      makePBRMat({ key: `jemurankainm_${key}_${i}`, color: base, triplet: trip, roughness: 0.95, side: THREE.DoubleSide }),
    );
    cloth.position.set(-0.5 + i * 1.0, 1.35, 0);
    cloth.rotation.y = (i === 0 ? 1 : -1) * 0.08;
    cloth.castShadow = true;
    g.add(cloth);
  }
  return g;
}
