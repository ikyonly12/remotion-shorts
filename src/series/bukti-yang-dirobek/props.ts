// props.ts — Bukti yang Dirobek (Episode 8, season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). BALAI WARGA pagi — REUSE set Ep5 taruhan-yang-naik
// (HANYA set/geometri/registry/props terverifikasi/rig/light pair — builder
// di bawah ini disalin dari props.ts Ep5 dengan key `bukti_*`, BUKAN diimpor
// lintas episode: isolasi per-episode, tidak ada import dari folder episode
// lain). BARU episode ini: lembar ledger arisan (hero), sobekan ledger
// (hero, S14 + lantai S28), tasbih coklat (hero, S26), lampu warung kuning
// (light pair warm), 3 signature SitePlan (pos jaga, lapak dagang, saung).
//
// TEXTURE (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek terlihat
// WAJIB bertekstur jelas, tanpa kecuali — terutama lembar ledger (tulisan
// tangan + tepi sobekan BERTEKSTUR, bukan bidang putih flat), sobekan di
// lantai (tepi robek bertekstur), tasbih (butiran kayu BERTEKSTUR + simpul
// tali), pintu balai kayu, lantai balai. Tidak ada low-poly flat
// low-effort di file ini: tiap builder memakai canvas texture (ctex) +
// canvasToPBRMaps (bump/normal/roughness) atau material PBR bertekstur.
// Palet balai: krem + cokelat kayu + terakota (SitePlan
// kampung_pinggir_rel: walls #e0d4ba/#e3bd9d, accents #7c5e2d/#305a77).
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
  const tex = ctex(`bukti_wood_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`bukti_wood_${key}`, tex);
  return makePBRMat({ key: `bukti_woodm_${key}`, color: col, triplet, roughness: rough });
}

/** Woven pandan tikar: cross-hatch bands, never a flat plane. */
function tikarTex(key: string): THREE.Texture {
  return ctex(`bukti_tikar_${key}`, 256, 256, (g, r) => {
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

// ------------------------------------------- lembar ledger arisan (BARU) ---
// HERO PROP (S1 + S2 + S5 macro 3,7 dtk + S13 direbut): lembar sobekan
// buku arisan — kertas A5 bertekstur, tulisan tangan + tepi sobekan.
// Isi KONSISTEN Ep7 (lembar-yang-robek): kop "BUKU ARISAN", nama
// "RATNA", lingkaran merah tanggal jatuh tempo — TIDAK ADA angka/jumlah
// rupiah di lembar (jumlah Rp500.000 hanya Bu Ratna yang tahu, baru
// disebut Ep10). Nama RATNA di lembar TIDAK menghubungkannya dengan
// tasbih (itu Ep9) — di sini lembar hanya membuktikan ada arisan yang
// jatuh tempo, dan Bu Ratna merobeknya karena takut dibaca.
// Geometri: Shape dengan tepi ATAS bergerigi (sobekan dari buku —
// tepi robek BENAR-BENAR bergerigi, bukan bidang persegi flat).

export function ledgerTexture(key: string): THREE.Texture {
  return ctex(`bukti_ledger_${key}`, 512, 640, (c, r) => {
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
    c.fillText("BUKU ARISAN", 256, 58);
    c.font = "20px sans-serif";
    c.fillText("RT 05  •  MUSALA AL-IKHLAS", 256, 88);
    c.strokeStyle = "#2e2a26";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(56, 106); c.lineTo(456, 106); c.stroke();
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(56, 114); c.lineTo(456, 114); c.stroke();
    // Column headers (handwritten italic).
    c.font = "italic 22px serif";
    c.textAlign = "left";
    c.fillText("NAMA", 56, 152);
    c.fillText("JATUH TEMPO", 300, 152);
    c.strokeStyle = "rgba(46,42,38,0.55)";
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(56, 164); c.lineTo(456, 164); c.stroke();
    // Rows (handwritten names + dates — NO money figures, ever).
    const rows: Array<[string, string, boolean]> = [
      ["Siti Aminah", "3 Des", false],
      ["Warsih", "5 Des", false],
      ["RATNA", "10 DES", true],
      ["Jumiati", "12 Des", false],
      ["Sari", "15 Des", false],
    ];
    rows.forEach(([name, date, hot], i) => {
      const y = 200 + i * 52;
      c.font = hot ? "bold italic 26px serif" : "italic 24px serif";
      c.fillStyle = "#2e2a26";
      c.textAlign = "left";
      c.fillText(name, 56, y);
      c.fillText(date, 300, y);
      // Check mark for paid rows (not RATNA — hers is DUE, circled red).
      if (!hot) {
        c.strokeStyle = "#2e7a3a";
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(440, y - 14); c.lineTo(448, y - 4); c.lineTo(462, y - 20); c.stroke();
      }
      c.strokeStyle = "rgba(46,42,38,0.4)";
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(56, y + 14); c.lineTo(456, y + 14); c.stroke();
    });
    // RED CIRCLE around RATNA's due date (the clue — visible in S5 macro).
    c.strokeStyle = "#a83226";
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(348, 196, 62, 26, -0.08, 0, 7); c.stroke();
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(348, 196, 54, 20, -0.08, 0, 7); c.stroke();
    // Torn top edge: darker fibrous strip + stray fibers.
    c.globalAlpha = 0.55;
    c.fillStyle = "#d8c8a0";
    for (let x = 0; x < 512; x += 8) {
      const h = 6 + r() * 14;
      c.fillRect(x, 0, 8, h);
    }
    c.globalAlpha = 1;
    // Fold crease (handled paper).
    c.globalAlpha = 0.3;
    c.strokeStyle = "#8a7a5a";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 420); c.lineTo(512, 420); c.stroke();
    c.globalAlpha = 1;
  });
}

/** Jagged torn top edge (paper torn out of a book) as real geometry. */
// ShapeGeometry UVs are raw shape coords — remap them to 0..1 over the
// shape bounds so a texture repeat/offset maps the intended region
// (without this, a ShapeGeometry samples only a clamped corner of the
// texture: u = x in metres, not 0..1).
function remapShapeUVs(geo: THREE.BufferGeometry, minX: number, maxX: number, minY: number, maxY: number): void {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x - minX) / (maxX - minX), (y - minY) / (maxY - minY));
  }
  uv.needsUpdate = true;
}
function tornSheetShape(w: number, h: number, seed: number): THREE.Shape {
  const s = new THREE.Shape();
  let rnd = seed;
  const rand = () => {
    rnd = (rnd * 16807) % 2147483647;
    return rnd / 2147483647;
  };
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, h / 2);
  // Jagged top edge (torn).
  const steps = 14;
  for (let i = steps; i >= 0; i--) {
    s.lineTo(w / 2 - (i / steps) * w, h / 2 - rand() * 0.012);
  }
  s.lineTo(-w / 2, -h / 2);
  return s;
}

export function createLembarLedger(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ledgerTexture(key);
  const triplet = canvasToPBRMaps(`bukti_ledger_${key}`, tex);
  const paperMat = makePBRMat({ key: `bukti_ledgerm_${key}`, color: "#f2ead8", triplet, roughness: 0.9, normalScale: 0.7 });
  // VERTICAL page (held up, facing +z = south, toward the camera) —
  // NEVER flat: a horizontal sheet at hand height reads as a thin
  // sliver from the macro camera (pre-viz f350, 2026-12-11). The
  // jagged torn top stays at the top (shape XY, no rotation).
  const sheetGeo = new THREE.ShapeGeometry(tornSheetShape(0.21, 0.297, 12345));
  remapShapeUVs(sheetGeo, -0.105, 0.105, -0.1485, 0.1485);
  const sheet = new THREE.Mesh(sheetGeo, paperMat);
  sheet.position.z = 0.002;
  sheet.castShadow = true;
  g.add(sheet);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.297),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  face.position.z = 0.0035;
  g.add(face);
  // Thin back (paper has two sides — never a zero-thickness plane).
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.297, 0.0015), paperMat);
  back.position.z = 0;
  back.castShadow = true;
  g.add(back);
  return g;
}

// --------------------------------------------- sobekan ledger (BARU, S14) ---
// HERO PROP (S14 macro robekan + lantai S28): lembar yang DIROBEK jadi
// dua + potongan kecil. Dua belahan punya tepi robek BERGERIGI yang
// saling melengkapi (satu garis robek yang sama); tiap belahan memakai
// separuh tekstur ledger yang sama (kiri = kop + nama RATNA; kanan =
// tanggal jatuh tempo + lingkaran merah + centang — robekan vertikal
// di 52% memotong tepi lingkaran merah). Potongan lantai = 3 serpihan kecil.

export function createSobekanLedger(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ledgerTexture(key);
  const triplet = canvasToPBRMaps(`bukti_sobekan_${key}`, tex);
  const paperMat = makePBRMat({ key: `bukti_sobekanm_${key}`, color: "#f2ead8", triplet, roughness: 0.9, normalScale: 0.7 });
  // Left half (kop + nama RATNA): texture offset so the left half of
  // the ledger print shows on this half. (The RED CIRCLE around
  // RATNA's due date sits at canvas x 286–410 = 56–80% width, so it
  // lives on the RIGHT half — the vertical tear at 52% cuts right
  // through the clue's edge; that is the point: the evidence is torn
  // apart. Earlier comment claiming the circle was on the left was
  // wrong — corrected 2026-12-11 after reading ledgerTexture.)
  const leftTex = tex.clone();
  leftTex.needsUpdate = true;
  leftTex.repeat.set(0.52, 1);
  leftTex.offset.set(0, 0);
  const leftHalf = new THREE.Group();
  leftHalf.name = "sobekan_kiri";
  const leftShape = new THREE.Shape();
  leftShape.moveTo(0, -0.148);
  leftShape.lineTo(0.105, -0.148);
  leftShape.lineTo(0.105, 0.148);
  let rnd = 777;
  const rand = () => {
    rnd = (rnd * 16807) % 2147483647;
    return rnd / 2147483647;
  };
  for (let i = 0; i <= 10; i++) {
    leftShape.lineTo(0.105 - rand() * 0.02, 0.148 - (i / 10) * 0.296);
  }
  leftShape.lineTo(0, -0.148);
  const leftGeo = new THREE.ShapeGeometry(leftShape);
  remapShapeUVs(leftGeo, 0, 0.105, -0.148, 0.148);
  const leftMesh = new THREE.Mesh(leftGeo, new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.9 }));
  leftMesh.castShadow = true;
  leftHalf.add(leftMesh);
  const leftBack = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.297, 0.0015), paperMat);
  leftBack.position.set(0.0525, 0, -0.001);
  leftBack.castShadow = true;
  leftHalf.add(leftBack);
  g.add(leftHalf);
  // Right half (red-circled due date + check marks): mirrored jagged
  // tear edge. VERTICAL like the intact ledger (held mid-tear, facing
  // +z toward the macro camera) — never flat.
  const rightTex = tex.clone();
  rightTex.needsUpdate = true;
  rightTex.repeat.set(0.48, 1);
  rightTex.offset.set(0.52, 0);
  const rightHalf = new THREE.Group();
  rightHalf.name = "sobekan_kanan";
  const rightShape = new THREE.Shape();
  rightShape.moveTo(-0.105, -0.148);
  rightShape.lineTo(0, -0.148);
  for (let i = 0; i <= 10; i++) {
    rightShape.lineTo(-rand() * 0.02, -0.148 + (i / 10) * 0.296);
  }
  rightShape.lineTo(-0.105, 0.148);
  rightShape.lineTo(-0.105, -0.148);
  const rightGeo = new THREE.ShapeGeometry(rightShape);
  remapShapeUVs(rightGeo, -0.105, 0, -0.148, 0.148);
  const rightMesh = new THREE.Mesh(rightGeo, new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.9 }));
  rightMesh.castShadow = true;
  rightHalf.add(rightMesh);
  const rightBack = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.297, 0.0015), paperMat);
  rightBack.position.set(-0.0525, 0, -0.001);
  rightBack.castShadow = true;
  rightHalf.add(rightBack);
  g.add(rightHalf);
  return g;
}

/** 3 small torn scraps lying flat on the balai floor (S14 → S28). */
export function createSobekanLantai(key: string): THREE.Group {
  const g = new THREE.Group();
  const tex = ledgerTexture(key);
  const triplet = canvasToPBRMaps(`bukti_sobekanlantai_${key}`, tex);
  const paperMat = makePBRMat({ key: `bukti_sobekanlantaim_${key}`, color: "#f2ead8", triplet, roughness: 0.9, normalScale: 0.7 });
  const scraps: Array<[number, number, number, number]> = [
    [0, 0, 0, 0.3],
    [0.22, 0.01, 0.18, 1.1],
    [-0.18, 0.02, -0.14, 2.2],
  ];
  scraps.forEach(([x, y, z, ry], i) => {
    const scrap = new THREE.Group();
    const w = 0.07 + i * 0.015;
    const h = 0.09;
    const shape = tornSheetShape(w, h, 100 + i * 37);
    const scrapGeo = new THREE.ShapeGeometry(shape);
    remapShapeUVs(scrapGeo, -w / 2, w / 2, -h / 2, h / 2);
    const mesh = new THREE.Mesh(scrapGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    mesh.rotation.x = -Math.PI / 2; // flat on the floor — CORRECT here
    mesh.castShadow = true;
    scrap.add(mesh);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.07 + i * 0.015, 0.0012, 0.09), paperMat);
    back.position.y = -0.0008;
    scrap.add(back);
    scrap.position.set(x, y, z);
    scrap.rotation.y = ry;
    scrap.name = `sobekan_lantai_${i + 1}`;
    g.add(scrap);
  });
  return g;
}

// ------------------------------------------------- tasbih coklat (BARU, S26) ---
// HERO PROP (S26 CU 1,8 dtk + S27–S28 di genggaman Adi): tasbih kayu
// coklat — 11 butiran kayu BERTEKSTUR (urat + simpul) di tali, 1 manik
// ujung lebih besar + simpul tali. Inisial R di manik ujung TIDAK
// digambar (R pertama terbaca Ep6; artinya sebagai milik Bu Ratna baru
// Ep9–Ep10) — jangan paksa close-up inisial.

export function createTasbih(key: string): THREE.Group {
  const g = new THREE.Group();
  const beadTex = ctex(`bukti_tasbih_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#6a4a2a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.strokeStyle = r() < 0.5 ? "#3a2410" : "#a8824a";
      c.lineWidth = 1 + r() * 2;
      const y = r() * 128;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(40, y + (r() - 0.5) * 10, 90, y + (r() - 0.5) * 10, 128, y);
      c.stroke();
    }
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.08 + r() * 0.18;
      c.fillStyle = r() < 0.5 ? "#2a1808" : "#c8a86a";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const beadTriplet = canvasToPBRMaps(`bukti_tasbih_${key}`, beadTex);
  const beadMat = makePBRMat({ key: `bukti_tasbihm_${key}`, color: "#6a4a2a", triplet: beadTriplet, roughness: 0.7, normalScale: 0.6 });
  // Loop of 11 beads (hand-sized loop, r ~0.045) + cord + end bead.
  const R = 0.042;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), beadMat);
    bead.position.set(Math.cos(a) * R, Math.sin(a) * R * 0.9, 0);
    bead.castShadow = true;
    g.add(bead);
  }
  const cord = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.0018, 6, 32),
    makePBRMat({ key: `bukti_tasbih_tali_${key}`, color: "#3a2a18", roughness: 0.95 }),
  );
  cord.scale.set(1, 0.9, 1);
  g.add(cord);
  // End bead (slightly bigger, plain wood — NO letter) + tassel knot.
  const endBead = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), beadMat);
  endBead.position.set(0, -R * 0.9 - 0.02, 0);
  endBead.castShadow = true;
  g.add(endBead);
  const knot = new THREE.Mesh(
    new THREE.SphereGeometry(0.007, 8, 6),
    makePBRMat({ key: `bukti_tasbih_simpul_${key}`, color: "#2a1a0c", roughness: 0.95 }),
  );
  knot.position.set(0, -R * 0.9 - 0.038, 0);
  g.add(knot);
  return g;
}

// ------------------------------------------- reuse set Ep5 (disalin) ---
// Builder di bawah ini DISALIN dari props.ts Ep5 taruhan-yang-naik
// (key `bukti_*`) — reuse set yang diizinkan (props terverifikasi),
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
    makePBRMat({ key: `bukti_plate_${key}`, color: "#c9a227", metalness: 0.85, roughness: 0.35 }),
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
  const clayTex = ctex(`bukti_teko_${key}`, 128, 128, (c, r) => {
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
  const triplet = canvasToPBRMaps(`bukti_teko_${key}`, clayTex);
  const clay = makePBRMat({ key: `bukti_tekom_${key}`, color: "#a85c40", triplet, roughness: 0.85 });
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
  const triplet = canvasToPBRMaps(`bukti_tikar_${key}`, tex);
  const mat = makePBRMat({ key: `bukti_tikarm_${key}`, color: "#c8a86a", triplet, roughness: 0.95, normalScale: 0.8 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), mat);
  m.position.y = 0.01;
  m.receiveShadow = true;
  g.add(m);
  // Frayed edge binding (darker border strip).
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.02, 0.022, d + 0.02),
    makePBRMat({ key: `bukti_tikar_edge_${key}`, color: "#8a6a42", roughness: 0.95 }),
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
  const sarungTex = ctex(`bukti_sarung_${key}`, 128, 64, (c) => {
    c.fillStyle = "#4a6b8a";
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = "#e8e0cc";
    for (let x = 0; x < 128; x += 16) c.fillRect(x, 0, 6, 64);
    c.fillStyle = "#7a2e35";
    for (let x = 8; x < 128; x += 32) c.fillRect(x, 0, 3, 64);
  });
  const sarung = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.5, 12),
    makePBRMat({ key: `bukti_sarungm_${key}`, color: "#4a6b8a", map: sarungTex, roughness: 0.9 }),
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
  const weaveTex = ctex(`bukti_keranjang_${key}`, 256, 128, (c, r) => {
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
  const triplet = canvasToPBRMaps(`bukti_keranjang_${key}`, weaveTex);
  const weave = makePBRMat({ key: `bukti_keranjangm_${key}`, color: "#c8a86a", triplet, roughness: 0.9, normalScale: 0.7 });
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
  const krupukTex = ctex(`bukti_krupuk_${key}`, 128, 128, (c, r) => {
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
  const kTriplet = canvasToPBRMaps(`bukti_krupuk_${key}`, krupukTex);
  const kMat = makePBRMat({ key: `bukti_krupukm_${key}`, color: "#f2e3c0", triplet: kTriplet, roughness: 0.85, normalScale: 0.8 });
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
  const boardTex = ctex(`bukti_papanboard_${key}`, 256, 320, (c) => {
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
  const tex = signBoardTex(`bukti_spanduk_${key}`, ["MUSYAWARAH WARGA", "RT 05"], {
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
  const ropeMat = makePBRMat({ key: `bukti_spanduk_rope_${key}`, color: "#8a6a42", roughness: 0.95 });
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
  const poleMat = makePBRMat({ key: `bukti_tenda_pole_${key}`, color: "#72787e", metalness: 0.6, roughness: 0.5 });
  const polePositions: Array<[number, number]> = [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]];
  for (const [x, z] of polePositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), poleMat);
    pole.position.set(x, 1.2, z);
    pole.castShadow = true;
    g.add(pole);
  }
  const tarpTex = ctex(`bukti_tenda_${key}`, 256, 256, (c, r) => {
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
  const tarpTriplet = canvasToPBRMaps(`bukti_tenda_${key}`, tarpTex);
  const tarpMat = makePBRMat({ key: `bukti_tendam_${key}`, color: "#305a77", triplet: tarpTriplet, roughness: 0.85, side: THREE.DoubleSide });
  // Sloped roof: two planes meeting at a ridge (y 2.6 centre, 2.3 edges).
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.75), tarpMat);
    slope.position.set(0, 2.45, s * 0.78);
    slope.rotation.x = -Math.PI / 2 + s * 0.32;
    slope.castShadow = true;
    g.add(slope);
  }
  // Valance skirt (short striped drop around the roof edge).
  const skirtTex = ctex(`bukti_tenda_skirt_${key}`, 256, 64, (c) => {
    for (let x = 0; x < 256; x += 32) {
      c.fillStyle = (x / 32) % 2 === 0 ? "#305a77" : "#e8eef2";
      c.fillRect(x, 0, 32, 64);
    }
  });
  const skirtMat = makePBRMat({ key: `bukti_tenda_skirtm_${key}`, color: "#305a77", map: skirtTex, roughness: 0.9, side: THREE.DoubleSide });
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
  const ropeMat = makePBRMat({ key: `bukti_tenda_rope_${key}`, color: "#d8c8a8", roughness: 0.95 });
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
  const concTex = ctex(`bukti_selokan_${key}`, 128, 128, (c, r) => {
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
  const concTriplet = canvasToPBRMaps(`bukti_selokan_${key}`, concTex);
  const conc = makePBRMat({ key: `bukti_selokanm_${key}`, color: "#9a938a", triplet: concTriplet, roughness: 0.95 });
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
  const waterTex = ctex(`bukti_selokan_air_${key}`, 256, 64, (c, r) => {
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


// ------------------------------------------------- lampu warung (BARU) ---
// Lampu gantung warung kuning (rolled warm pair "lampu warung kuning" —
// light_warm_*): kap kaca kuning + rangka besi + kabel ke atap teras;
// PAGI: tidak menyala (tidak ada PointLight pagi), bendanya yang
// terlihat di dinding teras dekat pintu.

export function createLampuWarung(key: string): THREE.Group {
  const g = new THREE.Group();
  const iron = makePBRMat({ key: `bukti_lampuwarung_iron_${key}`, color: "#3a3230", metalness: 0.7, roughness: 0.5 });
  const glassTex = ctex(`bukti_lampuwarung_kaca_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#e8c85a";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      c.globalAlpha = 0.08 + r() * 0.2;
      c.fillStyle = r() < 0.5 ? "#8a6d2a" : "#fff8d0";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 0.35;
    c.strokeStyle = "#8a6d2a";
    c.lineWidth = 2;
    for (let y = 16; y < 128; y += 24) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const glassTriplet = canvasToPBRMaps(`bukti_lampuwarung_kaca_${key}`, glassTex);
  const glass = makePBRMat({ key: `bukti_lampuwarung_kacam_${key}`, color: "#e8c85a", triplet: glassTriplet, roughness: 0.4 });
  // Hanging rod + shade + bulb (unlit) + cage.
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 8), iron);
  rod.position.y = 0.32;
  rod.castShadow = true;
  g.add(rod);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.13, 0.12, 14, 1, true), glass);
  shade.position.y = 0.08;
  shade.castShadow = true;
  g.add(shade);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 10),
    makePBRMat({ key: `bukti_lampuwarung_bulb_${key}`, color: "#f2e8c8", triplet: glassTriplet, roughness: 0.3 }),
  );
  bulb.position.y = 0.0;
  g.add(bulb);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), iron);
    bar.position.set(Math.cos(a) * 0.1, 0.06, Math.sin(a) * 0.1);
    g.add(bar);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.006, 6, 20), iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.0;
  g.add(ring);
  return g;
}

// ---------------------------------------------- signatures SitePlan (BARU) ---
// Tiga signature roll SitePlan Ep8 (kampung_pinggir_rel + kebun):
// sig_pos_jaga_penjaga, sig_lapak_dagang_dekat_rel, sig_saung_istirahat_
// kebun. Ketiganya benda eksterior di halaman/jalan timur balai,
// terlihat lewat pintu di wide S1/S22/S29. Semua bertekstur.

// Pos jaga kecil dekat rel: 4 tiang + atap seng + bangku + kentongan.
export function createPosJaga(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`posjaga_${key}`, "#7a5a3a", "#4a3018", 0.85);
  const woodDark = woodMat(`posjaga_dark_${key}`, "#5d4126", "#33200f", 0.85);
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]] as const) {
    const post = box(0.12, 2.2, 0.12, wood);
    post.position.set(x, 1.1, z);
    g.add(post);
  }
  const roofTex = ctex(`bukti_posjaga_atap_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#8a8a86";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 400; i++) {
      c.globalAlpha = 0.1 + r() * 0.25;
      c.fillStyle = r() < 0.5 ? "#5d5648" : "#c8c8c0";
      c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    c.globalAlpha = 0.4;
    c.fillStyle = "#6a4a2a";
    for (let i = 0; i < 8; i++) c.fillRect(r() * 128, r() * 128, 10 + r() * 20, 4);
    c.globalAlpha = 1;
  });
  const roofTriplet = canvasToPBRMaps(`bukti_posjaga_atap_${key}`, roofTex);
  const roofMat = makePBRMat({ key: `bukti_posjagam_${key}`, color: "#8a8a86", triplet: roofTriplet, roughness: 0.7, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), roofMat);
    slope.position.set(0, 2.45, s * 0.6);
    slope.rotation.x = -Math.PI / 2 + s * 0.35;
    slope.castShadow = true;
    g.add(slope);
  }
  const bench = box(1.6, 0.08, 0.45, woodDark);
  bench.position.set(0, 0.45, -0.6);
  g.add(bench);
  for (const x of [-0.7, 0.7]) {
    const leg = box(0.08, 0.45, 0.08, woodDark);
    leg.position.set(x, 0.225, -0.6);
    g.add(leg);
  }
  // Kentongan bambu di tiang (alat ronda — nyambung Ep6 lampu-pos-ronda).
  const kentonganTex = ctex(`bukti_posjaga_kentongan_${key}`, 128, 64, (c) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = "#8a6a42";
    c.fillRect(0, 0, 128, 8);
    c.fillRect(0, 56, 128, 8);
    c.fillStyle = "#2e2a26";
    c.fillRect(52, 24, 24, 16);
  });
  const kentongan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.5, 12),
    makePBRMat({ key: `bukti_posjaga_kentonganm_${key}`, color: "#c8a86a", map: kentonganTex, roughness: 0.85 }),
  );
  kentongan.rotation.z = Math.PI / 2;
  kentongan.position.set(0, 1.5, 0.95);
  kentongan.castShadow = true;
  g.add(kentongan);
  return g;
}

// Lapak dagang dekat rel: meja + kain + dagangan (pisang + kerupuk) + payung.
export function createLapakDagang(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`lapak_${key}`, "#8a6a42", "#5d4126", 0.85);
  const top = box(1.8, 0.06, 0.9, wood);
  top.position.set(0, 0.85, 0);
  g.add(top);
  for (const [x, z] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]] as const) {
    const leg = box(0.08, 0.85, 0.08, wood);
    leg.position.set(x, 0.425, z);
    g.add(leg);
  }
  const clothTex = ctex(`bukti_lapak_kain_${key}`, 128, 128, (c) => {
    c.fillStyle = "#a83226";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#e8e0cc";
    for (let x = 0; x < 128; x += 32) c.fillRect(x, 0, 14, 128);
    c.fillStyle = "#7a2e35";
    for (let y = 0; y < 128; y += 32) c.fillRect(0, y, 128, 6);
  });
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.9),
    makePBRMat({ key: `bukti_lapak_kainm_${key}`, color: "#a83226", map: clothTex, roughness: 0.9, side: THREE.DoubleSide }),
  );
  cloth.rotation.x = -Math.PI / 2;
  cloth.position.set(0, 0.885, 0);
  g.add(cloth);
  // Pisang (sisir kuning bertekstur) + 2 bungkus kerupuk.
  const bananaTex = ctex(`bukti_lapak_pisang_${key}`, 64, 64, (c, r) => {
    c.fillStyle = "#e8c85a";
    c.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.15 + r() * 0.3;
      c.fillStyle = r() < 0.5 ? "#8a6d2a" : "#fff8d0";
      c.fillRect(r() * 64, r() * 64, 1 + r() * 2, 1 + r() * 2);
    }
    c.globalAlpha = 1;
  });
  const bananaMat = makePBRMat({ key: `bukti_lapak_pisangm_${key}`, color: "#e8c85a", map: bananaTex, roughness: 0.8 });
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.22, 8), bananaMat);
    b.position.set(-0.5 + i * 0.09, 0.92, -0.15);
    b.rotation.z = Math.PI / 2 - 0.25;
    b.rotation.y = (i - 2) * 0.12;
    b.castShadow = true;
    g.add(b);
  }
  for (const x of [0.35, 0.6]) {
    const pack = box(0.16, 0.2, 0.05, makePBRMat({ key: `bukti_lapak_pack_${key}_${x}`, color: "#e8e0cc", roughness: 0.85 }));
    pack.position.set(x, 0.99, 0.1);
    pack.rotation.y = 0.2;
    g.add(pack);
  }
  // Payung lapak (kain loreng, tiang tengah).
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8), wood);
  pole.position.set(0, 1.95, 0);
  pole.castShadow = true;
  g.add(pole);
  const umbTex = ctex(`bukti_lapak_payung_${key}`, 128, 128, (c) => {
    for (let x = 0; x < 128; x += 32) {
      c.fillStyle = (x / 32) % 2 === 0 ? "#305a77" : "#e8eef2";
      c.fillRect(x, 0, 32, 128);
    }
  });
  const umb = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 0.35, 12, 1, true),
    makePBRMat({ key: `bukti_lapak_payungm_${key}`, color: "#305a77", map: umbTex, roughness: 0.9, side: THREE.DoubleSide }),
  );
  umb.position.set(0, 3.0, 0);
  umb.castShadow = true;
  g.add(umb);
  return g;
}

// Saung istirahat kebun: 4 tiang bambu + atap ijuk + bale bambu.
export function createSaungKebun(key: string): THREE.Group {
  const g = new THREE.Group();
  const bambooTex = ctex(`bukti_saung_bambu_${key}`, 128, 128, (c, r) => {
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
  const bambooTriplet = canvasToPBRMaps(`bukti_saung_bambu_${key}`, bambooTex);
  const bamboo = makePBRMat({ key: `bukti_saung_bambum_${key}`, color: "#c8b078", triplet: bambooTriplet, roughness: 0.85 });
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.3, 10), bamboo);
    post.position.set(x, 1.15, z);
    post.castShadow = true;
    g.add(post);
  }
  const thatchTex = ctex(`bukti_saung_ijuk_${key}`, 256, 128, (c, r) => {
    c.fillStyle = "#8a6a42";
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = 0.2 + r() * 0.4;
      c.strokeStyle = r() < 0.5 ? "#5d4126" : "#c8a86a";
      c.lineWidth = 1 + r() * 2;
      const x = r() * 256;
      c.beginPath(); c.moveTo(x, r() * 30); c.lineTo(x + (r() - 0.5) * 8, 40 + r() * 88); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const thatchTriplet = canvasToPBRMaps(`bukti_saung_ijuk_${key}`, thatchTex);
  const thatch = makePBRMat({ key: `bukti_saung_ijukm_${key}`, color: "#8a6a42", triplet: thatchTriplet, roughness: 1.0, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.6), thatch);
    slope.position.set(0, 2.55, s * 0.7);
    slope.rotation.x = -Math.PI / 2 + s * 0.3;
    slope.castShadow = true;
    g.add(slope);
  }
  // Bale bambu (lantai anyaman naik 0,4 m).
  const bale = box(2.0, 0.08, 2.0, bamboo);
  bale.position.set(0, 0.4, 0);
  g.add(bale);
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]] as const) {
    const leg = box(0.09, 0.4, 0.09, bamboo);
    leg.position.set(x, 0.2, z);
    g.add(leg);
  }
  return g;
}
