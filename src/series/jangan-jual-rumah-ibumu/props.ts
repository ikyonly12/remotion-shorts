// props.ts Ep10 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: surat kuasa Hendra, mukena Emak, buku posyandu
// Bu Wati. Hero 3D: tikar megengan, kursi Emak, meja kecil + buku +
// surat insert, kardus terakhir, lemari + mukena, gelas teh, tongkat,
// sandal Mint, papan ayat QS Al-Isra 23 (insert setelah konflik).
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`nisfu_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `nisfu_m_${key}`, color: col, triplet: canvasToPBRMaps(`nisfu_${key}`, tex), roughness: rough });
}
const speckle = (cols: string[], n = 700) => (g: CanvasRenderingContext2D, r: () => number) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.08 + r() * 0.25;
    g.fillStyle = cols[i % cols.length];
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
  g.globalAlpha = 1;
};

export const plasterMat = (key: string, col: string) => texMat(key, col, speckle(["#6a5a44", "#e8dcc4", "#9a8468"]));
export const tanahMat = (key: string, col: string) => texMat(key, col, (g, r) => {
  speckle(["#3a2e22", "#8a7358", "#5d4a36", "#6a7a4a"], 1400)(g, r);
  g.globalAlpha = 0.5; g.strokeStyle = "#4a5a34"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 - r() * 8, y - 8 - r() * 8); g.stroke();
  }
  g.globalAlpha = 1;
}, 0.98);
export const tileMat = (key: string, c1: string, c2: string) => texMat(key, c1, (g, r) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? c1 : c2; g.fillRect(x * 64, y * 64, 64, 64);
  }
  g.strokeStyle = "rgba(40,34,28,0.6)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
  speckle(["#2e2620", "#c8b898"], 400)(g, r);
}, 0.7);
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
export const tikarMat = () => texMat("tikar", "#c8a86a", (g, r) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    g.fillStyle = (x + y) % 2 ? "#c8a86a" : "#a8824a"; g.fillRect(x * 16, y * 16, 16, 16);
  }
  g.fillStyle = "#8a3a3a"; g.fillRect(0, 0, 256, 14); g.fillRect(0, 242, 256, 14);
  g.fillStyle = "#2e6a6a"; g.fillRect(0, 18, 256, 6); g.fillRect(0, 232, 256, 6);
  speckle(["#7a5a2e", "#e8d0a0"], 350)(g, r);
}, 0.95);
export const kardusMat = () => texMat("kardus", "#a87e4e", (g, r) => {
  speckle(["#7a5426", "#c8a068", "#5d4126"], 900)(g, r);
  g.globalAlpha = 0.5; g.strokeStyle = "#6a4a28"; g.lineWidth = 4;
  g.strokeRect(14, 14, 228, 228); g.globalAlpha = 1;
}, 0.95);
export const lakbanMat = () => texMat("lakban", "#b89858", speckle(["#8a6a3a", "#d8c090"], 300), 0.55);
export const roofMat = () => texMat("genteng", "#7a4632", (g, r) => {
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    g.fillStyle = row % 2 ? "#86503a" : "#6e3e2c";
    g.beginPath(); g.arc(col * 64 + (row % 2 ? 32 : 0) + 32, row * 32 + 32, 30, 0, Math.PI); g.fill();
  }
  speckle(["#40281c", "#a86a4a"], 250)(g, r);
}, 0.85);
export const metalMat = (key: string, col: string) => texMat(key, col, (g, r) => {
  speckle(["#3a3f46", "#9aa4ae", "#5a6068"], 800)(g, r);
  g.globalAlpha = 0.35; g.strokeStyle = "#2e3238";
  for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, i * 22 + r() * 6); g.lineTo(256, i * 22 + r() * 6); g.stroke(); }
  g.globalAlpha = 1;
}, 0.45);
export const enamelMat = (key: string, col: string, dark: string) => texMat(key, col, (g, r) => {
  speckle([dark, "#ffffff", "#c8ccd0"], 500)(g, r);
  g.globalAlpha = 0.6; g.fillStyle = dark; g.fillRect(0, 200, 256, 18); g.globalAlpha = 1;
}, 0.5);
export const batikMat = (key: string, col: string, motif: string) => texMat(key, col, (g, r) => {
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
    g.globalAlpha = 0.75; g.fillStyle = motif;
    g.beginPath(); g.arc(x * 44 + 22, y * 44 + 22, 11, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.5; g.beginPath(); g.arc(x * 44 + 22, y * 44 + 22, 5, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1; speckle([motif, "#ffffff"], 250)(g, r);
}, 0.92);
export const clothMat = (key: string, col: string, dark: string) => weaveMat(key, col, dark);

// Halaman buku posyandu insert terbaca: nama pengantar Laras berulang.
export const bukuPageMat = () => texMat("buku_page", "#f2ead8", (g) => {
  g.fillStyle = "#2e5a4a"; g.fillRect(0, 0, 256, 34);
  g.fillStyle = "#f2ead8"; g.font = "bold 19px sans-serif"; g.textAlign = "center";
  g.fillText("BUKU POSYANDU", 128, 24);
  g.textAlign = "left"; g.font = "15px sans-serif";
  const rows = ["2020  pengantar: Laras", "2021  pengantar: Laras", "2022  pengantar: Laras",
    "2023  pengantar: Laras", "2024  pengantar: Laras", "2025  pengantar: Laras"];
  rows.forEach((t, i) => {
    g.fillStyle = i % 2 ? "#e8dcc4" : "#f2ead8"; g.fillRect(10, 46 + i * 34, 236, 30);
    g.fillStyle = "#3a3226"; g.fillText(t, 18, 67 + i * 34);
  });
}, 0.85);
export const suratMat = () => texMat("surat_kuasa", "#f6f0e0", (g) => {
  g.fillStyle = "#3a3226"; g.textAlign = "center";
  g.font = "bold 22px sans-serif"; g.fillText("SURAT KUASA", 128, 42);
  g.font = "14px sans-serif"; g.fillText("penjualan rumah + tanah", 128, 68);
  g.strokeStyle = "#8a7a5a"; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(28, 96 + i * 20); g.lineTo(228, 96 + i * 20); g.stroke(); }
  g.strokeStyle = "#a83a3a"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(28, 226); g.lineTo(228, 84); g.stroke();
  g.fillStyle = "#a83a3a"; g.font = "bold 16px sans-serif";
  g.fillText("belum ditandatangani", 128, 244);
}, 0.85);
// Papan ayat QS Al-Isra 23 insert SETELAH konflik, tahan 3-5 dtk.
export const ayatMat = () => texMat("ayat_isra23", "#20382e", (g) => {
  g.strokeStyle = "#c8a86a"; g.lineWidth = 6; g.strokeRect(10, 10, 236, 236);
  g.fillStyle = "#e8d8a8"; g.textAlign = "center";
  g.font = "bold 21px sans-serif";
  g.fillText("QS Al-Isra 17:23", 128, 52);
  g.font = "17px sans-serif"; g.fillStyle = "#f2ead8";
  const lines = ["...dan hendaklah kamu", "berbuat baik kepada", "ibu bapakmu dengan", "sebaik-baiknya.", "Janganlah kamu", "mengatakan perkataan", "yang kasar kepada", "keduanya..."];
  lines.forEach((t, i) => g.fillText(t, 128, 92 + i * 20));
}, 0.8);

// Held props 2D welded wrist (grip riil rig, bukan 3D melayang).
export const SURAT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 24 * u, hy - 38 * u, hx + 24 * u, hy + 22 * u, 3 * u), "#f6f0e0", 2 * u);
    p.poly(rrect(hx - 24 * u, hy - 38 * u, hx + 24 * u, hy - 24 * u, 3 * u), "#e2d4b8", 1.5 * u);
    for (let i = 0; i < 4; i++) p.stroke([[hx - 16 * u, hy - 14 * u + i * 9 * u], [hx + 16 * u, hy - 14 * u + i * 9 * u]], 1.6 * u, "#8a7a5a");
    p.ell(hx + 12 * u, hy + 12 * u, 7 * u, 7 * u, "rgba(168,58,58,0.35)", 1.6 * u);
  },
};
export const MUKENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 28 * u, hy - 6 * u, hx + 28 * u, hy + 26 * u, 8 * u), "#f2ead8", 2 * u);
    p.poly(rrect(hx - 28 * u, hy - 6 * u, hx + 28 * u, hy + 6 * u, 6 * u), "#e2d4b8", 1.5 * u);
    for (let i = 0; i < 6; i++) p.dot(hx - 20 * u + i * 8 * u, hy + 16 * u, 2.2 * u, "#c8a86a");
  },
};
export const MUKENA_SAJADAH_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 30 * u, hy - 2 * u, hx + 30 * u, hy + 28 * u, 6 * u), "#2e6a6a", 2 * u);
    p.poly(rrect(hx - 26 * u, hy - 14 * u, hx + 26 * u, hy + 12 * u, 8 * u), "#f2ead8", 2 * u);
    p.poly(rrect(hx - 26 * u, hy - 14 * u, hx + 26 * u, hy - 2 * u, 6 * u), "#e2d4b8", 1.5 * u);
    for (let i = 0; i < 6; i++) p.dot(hx - 18 * u + i * 7 * u, hy + 20 * u, 2.2 * u, "#e8d8a8");
  },
};
export const BUKU_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 27 * u, hy - 10 * u, hx + 27 * u, hy + 24 * u, 4 * u), "#2e5a4a", 2 * u);
    p.poly(rrect(hx - 23 * u, hy - 6 * u, hx - 2 * u, hy + 20 * u, 3 * u), "#f2ead8", 1.4 * u);
    p.poly(rrect(hx + 2 * u, hy - 6 * u, hx + 23 * u, hy + 20 * u, 3 * u), "#e8dcc4", 1.4 * u);
    for (let i = 0; i < 3; i++) {
      p.stroke([[hx - 19 * u, hy + 2 * u + i * 7 * u], [hx - 6 * u, hy + 2 * u + i * 7 * u]], 1.5 * u, "#8a7a5a");
      p.stroke([[hx + 6 * u, hy + 2 * u + i * 7 * u], [hx + 19 * u, hy + 2 * u + i * 7 * u]], 1.5 * u, "#8a7a5a");
    }
  },
};

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
