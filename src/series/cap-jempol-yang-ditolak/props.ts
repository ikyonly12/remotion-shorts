// props.ts Ep5 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: buku+pena Bu Wati, tas Emak Laras, surat kuasa
// Hendra, jempol bertinta Emak. Buku/surat meja tekstur bukti.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`capjempol_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `capjempol_m_${key}`, color: col, triplet: canvasToPBRMaps(`capjempol_${key}`, tex), roughness: rough });
}
const speckle = (cols: string[], n = 700) => (g: CanvasRenderingContext2D, r: () => number) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.08 + r() * 0.25;
    g.fillStyle = cols[i % cols.length];
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
  g.globalAlpha = 1;
};

export const plasterMat = (key: string, col: string) => texMat(key, col, speckle(["#8a7a5a", "#ffffff", "#c8b898"]));
export const tileMat = (key: string, c1: string, c2: string) => texMat(key, c1, (g, r) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? c1 : c2; g.fillRect(x * 64, y * 64, 64, 64);
  }
  g.strokeStyle = "rgba(60,50,40,0.55)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
  speckle(["#3a2f22", "#ffffff"], 400)(g, r);
}, 0.85);
export const woodMat = (key: string, col: string, dark: string) => texMat(key, col, (g, r) => {
  for (let i = 0; i < 26; i++) {
    g.globalAlpha = 0.25 + r() * 0.3; g.strokeStyle = dark; g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(0, i * 10 + r() * 4);
    g.bezierCurveTo(80, i * 10 + r() * 8, 170, i * 10 - r() * 8, 256, i * 10 + r() * 4); g.stroke();
  }
  g.globalAlpha = 1;
}, 0.8);
export const weaveMat = (key: string, col: string, dark: string) => texMat(key, col, (g) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    g.fillStyle = (x + y) % 2 ? col : dark; g.fillRect(x * 16, y * 16, 16, 16);
  }
}, 0.95);
export const kardusMat = () => texMat("kardus", "#b98d5a", (g, r) => {
  speckle(["#8a6238", "#d8b078", "#6a4a28"], 900)(g, r);
  g.globalAlpha = 0.5; g.strokeStyle = "#7a5426"; g.lineWidth = 4;
  g.strokeRect(14, 14, 228, 228); g.globalAlpha = 1;
}, 0.95);
export const lakbanMat = () => texMat("lakban", "#c8a86a", speckle(["#a8824a", "#e8d0a0"], 300), 0.55);
export const earthMat = () => texMat("tanah", "#7a5c3a", speckle(["#5d4126", "#9a7a52", "#6a7a4a"], 1400), 0.97);
export const roofMat = () => texMat("genteng", "#a85c40", (g, r) => {
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    g.fillStyle = row % 2 ? "#b06a48" : "#96603c";
    g.beginPath(); g.arc(col * 64 + (row % 2 ? 32 : 0) + 32, row * 32 + 32, 30, 0, Math.PI); g.fill();
  }
  speckle(["#5d3a22", "#d8a078"], 250)(g, r);
}, 0.85);
export const leafMat = (key: string) => texMat(key, "#3f7a3a", speckle(["#2e5c2a", "#5a9a4a", "#7ab85a"], 1100), 0.95);
export const clothMat = (key: string, col: string, dark: string) => weaveMat(key, col, dark);


// Held props 2D welded wrist (grip riil rig, bukan 3D melayang).
// Fix rater 52/80: tangan rig digambar SEBELUM prop (toon drawArm
// lalu drawHeldProp) jadi wrist tertutup prop = terbaca melayang.
// Setiap prop kini menggambar jari+ibu jari kulit DI ATAS tepi
// prop persis di (hx,hy) wrist — kontak tangan terlihat.
function gripFingers(p: Pen, hx: number, hy: number, u: number, skin = "#e2b088") {
  for (let i = -1; i <= 1; i++) {
    p.ell(hx + i * 7 * u, hy + 1 * u, 3.6 * u, 6.5 * u, skin, 1.4 * u);
  }
  p.ell(hx + 11 * u, hy - 4 * u, 3.4 * u, 5.5 * u, skin, 1.4 * u); // ibu jari sisi
}
export const BUKU_PENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Buku posyandu kecil + pena di tangan Bu Wati (pegang/tulis):
    // sampul hijau kader, halaman bergaris, pena di tepi atas.
    p.poly(rrect(hx - 26 * u, hy - 30 * u, hx + 26 * u, hy + 10 * u, 3 * u), "#2e6a4a", 2.2 * u);
    p.poly(rrect(hx - 21 * u, hy - 25 * u, hx + 21 * u, hy + 5 * u, 2 * u), "#f4ecd8", 1.4 * u);
    for (let i = 0; i < 4; i++) p.stroke([[hx - 16 * u, hy - 17 * u + i * 6 * u], [hx + 14 * u, hy - 17 * u + i * 6 * u]], 1.3 * u, "#7a8a9a");
    p.stroke([[hx + 18 * u, hy - 34 * u], [hx + 26 * u, hy - 12 * u]], 3 * u, "#22262c");
    p.dot(hx + 17 * u, hy - 35 * u, 2.4 * u, "#c0392b");
    // Dua tangan two_hand_hold: jari di atas tepi bawah buku,
    // tangan kiri di sudut kiri, tangan kanan di wrist (hx,hy).
    gripFingers(p, hx - 19 * u, hy + 4 * u, u, "#e0aa80");
    gripFingers(p, hx, hy + 4 * u, u, "#e0aa80");
  },
};
export const TAS_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Tas Emak digantung dari wrist Laras: puncak tali PERSIS di
    // (hx,hy), badan tas menggantung di bawah tangan, jari melilit
    // tali di titik kontak — bukan tas melayang di samping tangan.
    p.stroke([[hx - 15 * u, hy + 16 * u], [hx, hy], [hx + 15 * u, hy + 16 * u]], 3.2 * u, "#5d4126");
    p.poly(rrect(hx - 22 * u, hy + 14 * u, hx + 22 * u, hy + 50 * u, 5 * u), "#8a6238", 2 * u);
    p.poly(rrect(hx - 22 * u, hy + 14 * u, hx + 22 * u, hy + 26 * u, 4 * u), "#a87a48", 1.4 * u);
    p.ell(hx, hy + 36 * u, 6 * u, 5 * u, "#d8b878", 1.2 * u);
    gripFingers(p, hx, hy, u, "#e8b98d");
  },
};
export const SURAT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Surat kuasa belum ditandatangani di grip Hendra: kertas putih
    // bergaris, kotak cap jempol KOSONG di bawah (belum kena cap).
    p.poly(rrect(hx - 20 * u, hy - 42 * u, hx + 20 * u, hy + 8 * u, 2 * u), "#f8f4e8", 2 * u);
    for (let i = 0; i < 5; i++) p.stroke([[hx - 14 * u, hy - 32 * u + i * 7 * u], [hx + 14 * u, hy - 32 * u + i * 7 * u]], 1.4 * u, "#8a94a2");
    p.poly(rrect(hx + 2 * u, hy - 6 * u, hx + 16 * u, hy + 6 * u, 1 * u), "#ffffff", 1.4 * u);
    // Jari Hendra di atas tepi bawah surat di wrist + tangan kedua
    // two_hand_hold di sudut kiri bawah: surat dipegang, bukan
    // melayang di depan dada.
    gripFingers(p, hx - 14 * u, hy + 2 * u, u, "#e8b98d");
    gripFingers(p, hx, hy + 2 * u, u, "#e8b98d");
  },
};
export const JEMPOL_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Jempol bertinta Emak terangkat bangga: ujung jempol biru tinta
    // cap, bekas cap ke buku bukan ke surat.
    p.ell(hx, hy - 16 * u, 11 * u, 16 * u, "#d8a87e", 2 * u);
    p.ell(hx, hy - 26 * u, 8 * u, 9 * u, "#2a3a8a", 1.6 * u);
    p.ell(hx - 2 * u, hy - 28 * u, 3 * u, 4 * u, "#4a5ab0", 0);
  },
};
export const TONGKAT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.stroke([[hx, hy], [hx + 4 * u, hy + 120 * u]], 4.5 * u, "#7a5426");
    p.stroke([[hx, hy], [hx - 10 * u, hy - 8 * u], [hx - 16 * u, hy - 2 * u]], 4.5 * u, "#5d4126");
  },
};

// Tekstur bukti terbaca macro (setelah dtk 3): halaman buku posyandu
// nama pengantar sama + halaman surat kuasa kotak cap kosong.
export const bukuPageMat = () => texMat("buku_page", "#f4ecd8", (g, r) => {
  speckle(["#d8c8a8", "#ffffff"], 300)(g, r);
  g.fillStyle = "#2e6a4a"; g.fillRect(0, 0, 256, 34);
  g.fillStyle = "#f4ecd8"; g.font = "bold 19px sans-serif";
  g.fillText("BUKU POSYANDU", 42, 24);
  g.fillStyle = "#3a3a3a"; g.font = "15px sans-serif";
  const rows = ["Sumi - antar: Laras", "Sumi - antar: Laras", "Sumi - antar: Laras", "Sumi - antar: Laras", "Sumi - antar: Laras", "Sumi - antar: Laras"];
  rows.forEach((t, i) => {
    g.strokeStyle = "rgba(90,110,140,0.6)"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(14, 62 + i * 30); g.lineTo(242, 62 + i * 30); g.stroke();
    g.fillText(t, 20, 56 + i * 30);
  });
}, 0.92);
export const suratPageMat = () => texMat("surat_page", "#f8f4e8", (g, r) => {
  speckle(["#e0d8c0", "#ffffff"], 250)(g, r);
  g.fillStyle = "#2a2a3a"; g.font = "bold 24px sans-serif";
  g.fillText("SURAT KUASA", 48, 38);
  g.font = "14px sans-serif"; g.fillStyle = "#4a4a4a";
  const rows = ["Penjualan rumah", "atas nama Sumi", "kepada Hendra", "", "Saksi: Pak RT"];
  rows.forEach((t, i) => g.fillText(t, 24, 74 + i * 24));
  g.strokeStyle = "#8a94a2"; g.lineWidth = 2;
  g.strokeRect(150, 188, 72, 52);
  g.font = "11px sans-serif"; g.fillText("cap jempol", 158, 182);
}, 0.92);
export const kertasMat = () => texMat("kertas", "#f4ecd8", speckle(["#d8c8a8", "#ffffff"], 400), 0.92);
export const tintaMat = () => texMat("tinta", "#2a3a8a", speckle(["#1c2a66", "#4a5ab0"], 500), 0.6);
export const logamMat = () => texMat("logam", "#b8bcc2", speckle(["#8a8e96", "#e2e6ec"], 600), 0.45);

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
