// props.ts — episode-local textured prop builders (tasbih-yang-buram).
//
// WHY episode-local, not src/core/texturedProps.ts: texturedProps.ts is
// dirty with another agent's uncommitted Swallow-sandal work — do not
// touch it. These builders follow the same pattern (ctex +
// canvasToPBRMaps + makePBRMat) so they promote cleanly later.
//
// TEXTURE RULE (user, standing, 2026-12-10 13:17-13:19 WIB): EVERY
// visible object MUST be textured, no exceptions — especially the hero
// props (tasbih coklat, surat kontrakan, kerupuk, HP warga dengan foto).
// No flat/low-poly props. The Mint GLB sandals live in public/models
// (preloaded by world.ts) — this file only holds the textured
// procedural FALLBACK pair (GLB missing) + all other props.
//
// TASBIH (hero): 33 manik kayu coklat BERTEKSTUR (wood fiber, bukan
// bola mulus) + manik ujung LEBIH BESAR dengan huruf yang BURAM —
// digambar sebagai smudge gelap yang samar, SENGAJA tidak terbaca
// (inisial R TIDAK dibuka di Ep2; janji "di bawah lampu" untuk episode
// berikut). Jangan pernah menggambar huruf legibel di manik ini.
//
// All positions are the world.ts caller's job; builders only build.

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
  return ctex(`tasbih_wood_${key}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`tasbih_wood_${key}`, tex);
  return makePBRMat({ key: `tasbih_woodm_${key}`, color: base, triplet, roughness });
}

// ------------------------------------------------------------- tasbih hero ---

/**
 * Tasbih coklat (hero prop season C) — 33 manik kayu + manik ujung +
 * rumbai, tergeletak melingkar di atas kain lipat.
 *
 * Geometry: manik r 0,011 (22 mm — manik kayu chunky, wajar untuk
 * tasbih kayu), 33 butir disusun spiral ganda (coil) diameter ~0,13 m
 * di atas kain lipat 0,24 x 0,18 — kain mengangkat manik ke y ~0,81
 * (story TASBIH_POS y 0,82 = titik fokus macro; koreksi terukur, lihat
 * world.ts header §2). Manik ujung r 0,016 (lebih besar, khas tasbih)
 * di ujung luar spiral, menghadap kamera macro S8/S9 (arah +z).
 *
 * Huruf BURAM: manik ujung memakai tekstur smudge — bercak gelap samar
 * dari beberapa goresan transparan yang tumpang-tindih, TANPA satu pun
 * glyph legibel. Di macro ia terbaca sebagai "ada huruf tapi tidak
 * kebaca" (persis L5/L6), bukan sebagai huruf R, bukan sebagai manik
 * polos. Jangan pernah mempertajamnya di episode ini.
 */
export function createTasbihKontrakan(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "tasbih_coklat";

  // Kain lipat di bawah tasbih (batik sogan — motif kawung samar).
  const kainTex = ctex(`tasbih_kain_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#7a5c3e";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(232,214,170,0.55)";
    c.lineWidth = 2;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const cx = 16 + x * 32;
        const cy = 16 + y * 32;
        c.beginPath();
        c.ellipse(cx, cy, 11, 11, 0, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.ellipse(cx, cy, 5, 5, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    for (let i = 0; i < 120; i++) {
      c.globalAlpha = 0.12 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#4a3220" : "#a8825a";
      c.fillRect(r() * 128, r() * 128, 2, 2);
    }
    c.globalAlpha = 1;
  });
  const kainTriplet = canvasToPBRMaps(`tasbih_kain_${key}`, kainTex);
  const kainMat = makePBRMat({ key: `tasbih_kainm_${key}`, color: "#7a5c3e", triplet: kainTriplet, roughness: 0.95 });
  const kain = box(0.24, 0.05, 0.18, kainMat);
  kain.position.y = 0.025;
  kain.name = "tasbih_kain_lipat";
  g.add(kain);

  // Manik: wood fiber coklat.
  const beadTex = woodFiberTex(`tasbih_bead_${key}`, "#5d3a1e", "#2e1c0c");
  const beadTriplet = canvasToPBRMaps(`tasbih_bead_${key}`, beadTex);
  const beadMat = makePBRMat({ key: `tasbih_beadm_${key}`, color: "#5d3a1e", triplet: beadTriplet, roughness: 0.55 });

  // Coil: spiral Archimedes ganda di bidang XZ (di atas kain, y 0,061).
  const n = 33;
  const beadR = 0.011;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 4; // 2 putaran
    const rad = 0.022 + (i / n) * 0.038;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(beadR, 12, 10), beadMat);
    bead.position.set(Math.cos(a) * rad, 0.061, Math.sin(a) * rad * 0.85);
    bead.castShadow = true;
    bead.receiveShadow = true;
    g.add(bead);
  }

  // Manik ujung: LEBIH BESAR (r 0,016), di ujung luar spiral (+z, ke
  // arah kamera macro), dengan tekstur smudge buram — bukan glyph.
  const smudgeTex = ctex(`tasbih_smudge_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#4a2c14";
    c.fillRect(0, 0, 128, 128);
    // Serat kayu dasar.
    c.strokeStyle = "#2e1c0c";
    for (let i = 0; i < 24; i++) {
      c.globalAlpha = 0.3 + r() * 0.4;
      c.lineWidth = 1 + r() * 2;
      const x = r() * 128;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + r() * 10 - 5, 128);
      c.stroke();
    }
    // SMUDGE: "huruf" yang buram — 3 goresan gelap tumpang-tindih,
    // blur, tanpa bentuk huruf apa pun. Sengaja tidak terbaca.
    c.globalAlpha = 0.5;
    c.strokeStyle = "#1c1006";
    c.lineWidth = 9;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(44, 44);
    c.quadraticCurveTo(64, 70, 52, 92);
    c.stroke();
    c.beginPath();
    c.moveTo(58, 40);
    c.quadraticCurveTo(78, 62, 66, 88);
    c.stroke();
    c.beginPath();
    c.moveTo(50, 78);
    c.quadraticCurveTo(66, 58, 82, 74);
    c.stroke();
    // Noda aus menutupi sebagian smudge (makin tidak terbaca).
    c.globalAlpha = 0.35;
    c.fillStyle = "#6b4a2c";
    c.beginPath();
    c.ellipse(64, 64, 26, 18, 0.4, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  });
  const smudgeTriplet = canvasToPBRMaps(`tasbih_smudge_${key}`, smudgeTex);
  const endMat = makePBRMat({ key: `tasbih_endm_${key}`, color: "#4a2c14", triplet: smudgeTriplet, roughness: 0.5 });
  const endBead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), endMat);
  endBead.position.set(0.062, 0.066, 0.052);
  endBead.castShadow = true;
  endBead.name = "tasbih_manik_ujung_buram";
  g.add(endBead);

  // Rumbai: benang emas-kecoklatan di bawah manik ujung.
  const tasselMat = makePBRMat({ key: `tasbih_tasselm_${key}`, color: "#8a6d3a", roughness: 0.85 });
  const tassel = cyl(0.004, 0.007, 0.035, tasselMat, 8);
  tassel.position.set(0.062, 0.045, 0.075);
  tassel.rotation.x = 0.5;
  tassel.name = "tasbih_rumbai";
  g.add(tassel);

  return g;
}

// ------------------------------------------------------------ surat dinding ---

/**
 * Surat tunggakan di dinding barat (Z3) — amplop coklat + kertas putih
 * tertempel berdampingan, dijepit peniti. Kertas HANYA garis-garis samar
 * (kop + isi berbaris) — TIDAK ADA teks legibel (shots.md S14: "teks
 * surat TIDAK perlu terbaca"). Amplop memakai perangko + cap pos samar
 * (bentuk, bukan tulisan).
 */
export function createSuratTunggakan(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "surat_tunggakan";

  // Kertas: serat + garis isi samar (bukan teks).
  const paperTex = ctex(`tasbih_paper_${key}`, 128, 170, (c, r) => {
    c.fillStyle = "#f2ede0";
    c.fillRect(0, 0, 128, 170);
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.12;
      c.fillStyle = r() < 0.5 ? "#c8bfa8" : "#ffffff";
      c.fillRect(r() * 128, r() * 170, 2, 1);
    }
    c.globalAlpha = 1;
    // Kop: 2 garis tebal.
    c.fillStyle = "#8a8272";
    c.fillRect(14, 12, 100, 5);
    c.fillRect(14, 22, 64, 4);
    // Isi: 9 garis samar.
    c.fillStyle = "#a8a090";
    for (let i = 0; i < 9; i++) {
      c.fillRect(14, 40 + i * 12, 100 - (i % 3) * 18, 3);
    }
    // Cap/stempel kotak samar di bawah (bentuk saja).
    c.strokeStyle = "rgba(150,60,50,0.5)";
    c.lineWidth = 2;
    c.strokeRect(78, 138, 36, 22);
  });
  const paperTriplet = canvasToPBRMaps(`tasbih_paper_${key}`, paperTex);
  const paperMat = makePBRMat({ key: `tasbih_paperm_${key}`, color: "#f2ede0", triplet: paperTriplet, roughness: 0.9 });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), paperMat);
  paper.position.set(0.13, 0, 0);
  paper.name = "surat_kertas";
  g.add(paper);

  // Amplop coklat: badan + segitiga flap + perangko samar.
  const envTex = ctex(`tasbih_env_${key}`, 128, 96, (c, r) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 128, 96);
    for (let i = 0; i < 120; i++) {
      c.globalAlpha = 0.1 + r() * 0.15;
      c.fillStyle = r() < 0.5 ? "#a8824e" : "#e8d8b0";
      c.fillRect(r() * 128, r() * 96, 2, 1);
    }
    c.globalAlpha = 1;
    // Flap segitiga.
    c.strokeStyle = "#8a6a42";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(64, 52);
    c.lineTo(128, 0);
    c.stroke();
    // Perangko (kotak kecil, tanpa gambar legibel).
    c.fillStyle = "#7a4a3a";
    c.fillRect(98, 8, 22, 26);
    c.strokeStyle = "#e8d8b0";
    c.lineWidth = 1;
    c.strokeRect(100, 10, 18, 22);
  });
  const envTriplet = canvasToPBRMaps(`tasbih_env_${key}`, envTex);
  const envMat = makePBRMat({ key: `tasbih_envm_${key}`, color: "#c8a86a", triplet: envTriplet, roughness: 0.9 });
  const env = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.17), envMat);
  env.position.set(-0.13, -0.02, 0.001);
  env.rotation.z = -0.04;
  env.name = "surat_amplop";
  g.add(env);

  // Peniti/paku payung penahan.
  const pinMat = makePBRMat({ key: `tasbih_pinm_${key}`, color: "#c9a227", metalness: 0.8, roughness: 0.3 });
  for (const [px, py] of [[0.13, 0.15], [-0.13, 0.08]] as const) {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), pinMat);
    pin.position.set(px, py, 0.006);
    g.add(pin);
  }
  return g;
}

// ------------------------------------------------------------------- tikar ---

/** Tikar pandan anyaman (Z1) — pola anyaman dua warna, bukan bidang polos. */
export function createTikar(key: string): THREE.Group {
  const g = new THREE.Group();
  const tikarTex = ctex(`tasbih_tikar_${key}`, 256, 170, (c) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 256, 170);
    // Anyaman: strip horizontal + vertikal berseling.
    for (let y = 0; y < 170; y += 10) {
      for (let x = 0; x < 256; x += 10) {
        const over = ((x / 10 + y / 10) % 2 === 0);
        c.fillStyle = over ? "#c8a86a" : "#a8824e";
        c.fillRect(x, y, 10, 10);
        c.fillStyle = "rgba(60,40,20,0.25)";
        c.fillRect(x, y + 8, 10, 2);
        c.fillRect(x + 8, y, 2, 10);
      }
    }
    // Tepi tikar: bordir gelap.
    c.strokeStyle = "#6b4a2c";
    c.lineWidth = 6;
    c.strokeRect(3, 3, 250, 164);
  });
  const triplet = canvasToPBRMaps(`tasbih_tikar_${key}`, tikarTex);
  const mat = makePBRMat({ key: `tasbih_tikarm_${key}`, color: "#c8a86a", triplet, roughness: 0.95 });
  const tikar = box(1.9, 0.02, 1.3, mat);
  tikar.position.y = 0.01;
  tikar.name = "tikar_ruang_tengah";
  g.add(tikar);
  return g;
}

// -------------------------------------------------------------- meja tasbih ---

/** Meja kecil kayu sudut kamar (Z2) — top + 4 kaki, serat kayu. */
export function createMejaTasbih(key: string): THREE.Group {
  const g = new THREE.Group();
  const topMat = woodMat(`meja_top_${key}`, "#7a5a3a", "#4a3220", 0.75);
  const legMat = woodMat(`meja_leg_${key}`, "#5d4126", "#3a2812", 0.8);
  const top = box(0.62, 0.04, 0.46, topMat);
  top.position.y = 0.73;
  top.name = "meja_tasbih_top";
  g.add(top);
  for (const [lx, lz] of [[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]] as const) {
    const leg = box(0.05, 0.71, 0.05, legMat);
    leg.position.set(lx, 0.355, lz);
    g.add(leg);
  }
  // Gelas air kecil di sudut meja (dressing — bukan hero).
  const glassMat = makePBRMat({ key: `tasbih_gelasm_${key}`, color: "#cfe4ee", roughness: 0.15, metalness: 0.05 });
  const glass = cyl(0.03, 0.026, 0.09, glassMat, 12);
  glass.position.set(-0.22, 0.795, -0.15);
  glass.name = "meja_gelas_air";
  g.add(glass);
  return g;
}

// ------------------------------------------------------------- lampu gantung ---

/**
 * Lampu gantung di atas meja tasbih (Z2) — kabel dari plafon (y 3,0)
 * + kap rattan + bohlam hangat. LAMPU_POS y 2,3 = tinggi bohlam.
 * Cahaya jatuh DARI ATAS ke tasbih (S12) — tidak pernah dari bawah.
 */
export function createLampuGantung(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "lampu_gantung_meja";
  const cordMat = makePBRMat({ key: `tasbih_cordm_${key}`, color: "#2a2018", roughness: 0.9 });
  const cord = cyl(0.006, 0.006, 0.62, cordMat, 6);
  cord.position.y = 2.69;
  g.add(cord);
  // Kap rattan: anyaman coklat.
  const shadeTex = ctex(`tasbih_shade_${key}`, 128, 64, (c) => {
    c.fillStyle = "#a8824e";
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = "#6b4a2c";
    c.lineWidth = 2;
    for (let x = 0; x < 128; x += 8) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 12, 64);
      c.stroke();
    }
    for (let y = 0; y < 64; y += 10) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(128, y);
      c.stroke();
    }
  });
  const shadeTriplet = canvasToPBRMaps(`tasbih_shade_${key}`, shadeTex);
  const shadeMat = makePBRMat({ key: `tasbih_shadem_${key}`, color: "#a8824e", triplet: shadeTriplet, roughness: 0.85, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.14, 16, 1, true), shadeMat);
  shade.position.y = 2.35;
  shade.castShadow = true;
  g.add(shade);
  // Bohlam hangat (emissive).
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#ffe0b0", emissive: "#ffb35c", emissiveIntensity: 2.2, roughness: 0.3 }),
  );
  bulb.position.y = 2.3;
  bulb.name = "lampu_bohlam";
  g.add(bulb);
  return g;
}

// ------------------------------------------------------------------ HP foto ---

/**
 * HP Kang Udin (hero S25) — bodi + layar yang menampilkan FOTO WARGA:
 * Adi berbaju BIRU. Foto dilukis di canvas (bukan layar kosong/putih):
 * latar musala hijau + sosok anak berkemeja biru di tengah + vignette
 * foto. Di macro S25 foto harus terbaca sebagai foto, bukan bidang.
 */
export function createHpFoto(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "hp_foto_warga";
  const bodyMat = makePBRMat({ key: `tasbih_hpbodym_${key}`, color: "#1c1c22", roughness: 0.4, metalness: 0.3 });
  const body = box(0.075, 0.15, 0.009, bodyMat);
  body.name = "hp_bodi";
  g.add(body);
  const photoTex = ctex(`tasbih_photo_${key}`, 128, 256, (c) => {
    // Latar: dinding musala hijau + lantai.
    c.fillStyle = "#285741";
    c.fillRect(0, 0, 128, 170);
    c.fillStyle = "#c8b898";
    c.fillRect(0, 170, 128, 86);
    // Lengkung mihrab samar.
    c.strokeStyle = "#c9a44a";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(64, 120, 42, Math.PI, 0);
    c.stroke();
    // Sosok Adi: kepala + KEMEJA BIRU (bukti visual) + celana gelap.
    c.fillStyle = "#e8b98d";
    c.beginPath();
    c.arc(64, 92, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1c191d";
    c.beginPath();
    c.arc(64, 86, 14, Math.PI, 0);
    c.fill();
    // Kemeja BIRU — warna yang dibantah "merah".
    c.fillStyle = "#2e5fa8";
    c.fillRect(44, 106, 40, 52);
    c.fillStyle = "#24487f";
    c.fillRect(44, 106, 40, 8);
    // Lengan biru.
    c.fillRect(38, 108, 8, 40);
    c.fillRect(82, 108, 8, 40);
    // Celana gelap + keranjang kerupuk kecil di samping.
    c.fillStyle = "#3a3a3a";
    c.fillRect(48, 158, 32, 34);
    c.fillStyle = "#c8a86a";
    c.fillRect(88, 172, 20, 14);
    c.fillStyle = "#f2d8a0";
    c.beginPath();
    c.arc(98, 170, 6, 0, Math.PI * 2);
    c.fill();
    // Vignette foto + grain.
    const vg = c.createRadialGradient(64, 128, 60, 64, 128, 150);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.35)");
    c.fillStyle = vg;
    c.fillRect(0, 0, 128, 256);
  });
  const screenMat = new THREE.MeshBasicMaterial({ map: photoTex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.134), screenMat);
  screen.position.set(0, 0, 0.005);
  screen.name = "hp_layar_foto_biru";
  g.add(screen);
  return g;
}

// --------------------------------------------------------- keranjang kerupuk ---

/**
 * Keranjang kerupuk anyaman Adi (BIBLE §3) — anyaman + tumpukan kerupuk
 * bertekstur (bukan cakram polos): kerupuk krem-merah muda dengan
 * bintik + tepi bergelombang.
 */
export function createKeranjangKerupuk(key: string): THREE.Group {
  const g = new THREE.Group();
  g.name = "keranjang_kerupuk";
  const weaveTex = ctex(`tasbih_basket_${key}`, 128, 128, (c) => {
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
  const weaveTriplet = canvasToPBRMaps(`tasbih_basket_${key}`, weaveTex);
  const weaveMat = makePBRMat({ key: `tasbih_basketm_${key}`, color: "#b08d55", triplet: weaveTriplet, roughness: 0.9 });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.16, 14, 1, true), weaveMat);
  basket.position.y = 0.08;
  basket.castShadow = true;
  basket.receiveShadow = true;
  g.add(basket);
  const bottom = cyl(0.14, 0.14, 0.02, weaveMat, 14);
  bottom.position.y = 0.01;
  g.add(bottom);
  // Kerupuk: 7 cakram bergelombang, krem + bintik.
  const krupukTex = ctex(`tasbih_krupuk_${key}`, 64, 64, (c, r) => {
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
  const krupukTriplet = canvasToPBRMaps(`tasbih_krupuk_${key}`, krupukTex);
  const krupukMat = makePBRMat({ key: `tasbih_krupukm_${key}`, color: "#f2d8a0", triplet: krupukTriplet, roughness: 0.9 });
  for (let i = 0; i < 7; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 14), krupukMat);
    const a = (i / 7) * Math.PI * 2;
    k.position.set(Math.cos(a) * 0.07, 0.16 + (i % 2) * 0.012, Math.sin(a) * 0.07);
    k.rotation.set((i % 3) * 0.12, a, (i % 2) * 0.15);
    k.castShadow = true;
    g.add(k);
  }
  return g;
}

// -------------------------------------------------------------- dapur sudut ---

// (createDapurCorner DIHAPUS 2026-12-11, MUS qa_prop_readability:
// sudut dapur tidak pernah masuk frame mana pun — 0 px — dan tidak
// dirujuk naskah/suara; prop dipotong, bukan di-waive.)

// ------------------------------------------------------------ hiasan dinding ---

/** Lukisan pemandangan berbingkai (dinding utara) — anti bare-wall. */
export function createLukisan(key: string): THREE.Group {
  const g = new THREE.Group();
  const artTex = ctex(`tasbih_art_${key}`, 128, 96, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 96);
    sky.addColorStop(0, "#a8c8e0");
    sky.addColorStop(0.6, "#e8d8b0");
    sky.addColorStop(1, "#c8b898");
    c.fillStyle = sky;
    c.fillRect(0, 0, 128, 96);
    c.fillStyle = "#4a6b4a";
    c.beginPath();
    c.moveTo(0, 96);
    c.lineTo(40, 40);
    c.lineTo(80, 96);
    c.fill();
    c.fillStyle = "#3a5a3a";
    c.beginPath();
    c.moveTo(50, 96);
    c.lineTo(95, 30);
    c.lineTo(128, 96);
    c.fill();
    c.fillStyle = "#2f5a26";
    c.fillRect(0, 78, 128, 18);
    // Kelapa siluet.
    c.strokeStyle = "#2a4a22";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(20, 78);
    c.quadraticCurveTo(24, 60, 20, 48);
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = -0.4 - i * 0.35;
      c.beginPath();
      c.moveTo(20, 48);
      c.quadraticCurveTo(20 + Math.cos(a) * 14, 48 + Math.sin(a) * 8, 20 + Math.cos(a) * 20, 48 + Math.sin(a) * 14);
      c.stroke();
    }
  });
  const artMat = new THREE.MeshBasicMaterial({ map: artTex });
  const frameMat = woodMat(`lukisan_frame_${key}`, "#5d4126", "#3a2812", 0.8);
  const frame = box(0.56, 0.44, 0.03, frameMat);
  g.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), artMat);
  art.position.z = 0.017;
  g.add(art);
  return g;
}

/** Jam dinding (dinding timur) — muka jam ~pukul 13:00 (siang). */
export function createJamDinding(key: string): THREE.Group {
  const g = new THREE.Group();
  const faceTex = ctex(`tasbih_clock_${key}`, 128, 128, (c) => {
    c.fillStyle = "#f2ede0";
    c.beginPath();
    c.arc(64, 64, 62, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2a2a2a";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.beginPath();
      c.arc(64 + Math.sin(a) * 52, 64 - Math.cos(a) * 52, i % 3 === 0 ? 4 : 2, 0, Math.PI * 2);
      c.fill();
    }
    // Jarum: ~13:00 (jarum pendek ke 1, panjang ke 12).
    c.strokeStyle = "#2a2a2a";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(64, 64);
    c.lineTo(64 + Math.sin(0.52) * 30, 64 - Math.cos(0.52) * 30);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(64, 64);
    c.lineTo(64, 14);
    c.stroke();
    c.fillStyle = "#c63d28";
    c.beginPath();
    c.arc(64, 64, 4, 0, Math.PI * 2);
    c.fill();
  });
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex });
  const rimMat = makePBRMat({ key: `tasbih_clockrimm_${key}`, color: "#5d4126", roughness: 0.7 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 24), rimMat);
  rim.castShadow = true;
  g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), faceMat);
  face.position.z = 0.005;
  g.add(face);
  return g;
}

// ------------------------------------------------- sandal fallback (GLB off) ---

/**
 * Sandal jepit BIRU prosedural — HANYA fallback bila GLB Mint tidak
 * termuat (headless replay / preflight). Di render nyata GLB Mint yang
 * dipakai (placeCC0Model) dan builder ini tidak pernah terlihat.
 * Warna biru #2e5a8a = biru Mint; sol bertekstur tapak + tali.
 */
export function createSandalFallback(key: string, len = 0.15): THREE.Group {
  const g = new THREE.Group();
  const soleTex = ctex(`tasbih_sole_${key}`, 64, 128, (c, r) => {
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
    for (let i = 0; i < 30; i++) {
      c.fillRect(4 + r() * 56, 4 + r() * 120, 2, 2);
    }
  });
  const soleTriplet = canvasToPBRMaps(`tasbih_sole_${key}`, soleTex);
  const soleMat = makePBRMat({ key: `tasbih_solem_${key}`, color: "#2e5a8a", triplet: soleTriplet, roughness: 0.85 });
  const wid = len * 0.4;
  const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), soleMat);
  sole.scale.set(wid / 2, 0.012, len / 2);
  sole.position.y = 0.012;
  sole.castShadow = true;
  sole.receiveShadow = true;
  g.add(sole);
  const strapMat = makePBRMat({ key: `tasbih_strapm_${key}`, color: "#1c2a3a", roughness: 0.9 });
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

// ------------------------------------------------------- 2D held-prop draws ---

/**
 * Tasbih di tangan (2D HeldProp, V3.3_HANDHELD_2D_ONLY) — lingkaran
 * manik coklat + manik ujung + rumbai, digenggam di pergelangan tangan.
 * Dipakai S6 (Adi mengulurkan), S7 (Ayah menerima), S26/S27/S28 (Adi
 * menggenggam). Macro S8/S9/S12/S29 memakai tasbih 3D di meja.
 */
export const TASBIH_HELD_DRAW = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Lingkaran manik: 10 butir coklat bertekstur (tone selang-seling).
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const bx = hx + Math.cos(a) * 13 * u;
      const by = hy - 4 * u + Math.sin(a) * 13 * u;
      p.ell(bx, by, 4.2 * u, 4.2 * u, i % 2 === 0 ? "#5d3a1e" : "#4a2c14", 1 * u);
      p.ell(bx - 1 * u, by - 1 * u, 1.4 * u, 1.4 * u, "rgba(232,200,150,0.5)", 0);
    }
    // Manik ujung (lebih besar, buram — smudge gelap, bukan huruf).
    p.ell(hx, hy + 12 * u, 5.5 * u, 5.5 * u, "#3a2410", 1 * u);
    p.ell(hx, hy + 12 * u, 2.5 * u, 2 * u, "rgba(20,12,4,0.8)", 0);
    // Rumbai.
    p.stroke([[hx, hy + 17 * u], [hx - 2 * u, hy + 26 * u]], 2 * u, "#8a6d3a");
    p.stroke([[hx, hy + 17 * u], [hx + 2 * u, hy + 26 * u]], 2 * u, "#8a6d3a");
  },
};

/**
 * Amplop di tangan Ayah (2D HeldProp) — S13. Amplop coklat + flap +
 * perangko samar.
 */
export const AMPLOP_HELD_DRAW = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 20 * u, hy - 14 * u, hx + 20 * u, hy + 14 * u, 2 * u), "#c8a86a", 2 * u);
    p.stroke([[hx - 20 * u, hy - 14 * u], [hx, hy + 2 * u], [hx + 20 * u, hy - 14 * u]], 2 * u, "#8a6a42");
    p.poly(rrect(hx + 10 * u, hy - 12 * u, hx + 18 * u, hy - 4 * u, 1 * u), "#7a4a3a", 0);
  },
};
