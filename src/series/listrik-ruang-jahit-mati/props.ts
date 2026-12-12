// props.ts Ep6 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: kain daster Laras, HP lampu Laras, mukena Emak,
// kunci gembok Hendra. Hero 3D: mesin jahit, ember, gembok, token.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`jahit_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `jahit_m_${key}`, color: col, triplet: canvasToPBRMaps(`jahit_${key}`, tex), roughness: rough });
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

// Held props 2D welded wrist (grip riil rig, bukan 3D melayang).
export const KAIN_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Kain daster batik di tangan Laras di atas meja jahit: lipatan
    // kain + meteran kuning, jauh dari area jarum mesin.
    p.poly(rrect(hx - 30 * u, hy - 8 * u, hx + 30 * u, hy + 24 * u, 6 * u), "#7a4a6a", 2 * u);
    p.poly(rrect(hx - 30 * u, hy - 8 * u, hx + 30 * u, hy + 4 * u, 5 * u), "#9a6a8a", 1.5 * u);
    for (let i = 0; i < 5; i++) p.dot(hx - 20 * u + i * 10 * u, hy + 14 * u, 2.8 * u, "#e8d8a8");
    p.ell(hx, hy - 10 * u, 22 * u, 6 * u, "#e8c84a", 1.8 * u);
  },
};
export const HP_LAMPU_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // HP lampu grip Laras: layar terang menghadap kain, halo cahaya
    // kecil terdaftar, tidak menutupi wajah aktor.
    p.ell(hx, hy - 18 * u, 26 * u, 30 * u, "rgba(255,236,180,0.35)", 0);
    p.poly(rrect(hx - 11 * u, hy - 36 * u, hx + 11 * u, hy + 6 * u, 4 * u), "#22262c", 2 * u);
    p.poly(rrect(hx - 8 * u, hy - 33 * u, hx + 8 * u, hy + 1 * u, 3 * u), "#fff2c8", 1.2 * u);
    p.ell(hx, hy - 16 * u, 5 * u, 7 * u, "#ffe9a8", 0);
  },
};
export const MUKENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Mukena terlipat di pangkuan Emak saat ngaji: kain putih renda.
    p.poly(rrect(hx - 28 * u, hy - 6 * u, hx + 28 * u, hy + 26 * u, 8 * u), "#f2ead8", 2 * u);
    p.poly(rrect(hx - 28 * u, hy - 6 * u, hx + 28 * u, hy + 6 * u, 6 * u), "#e2d4b8", 1.5 * u);
    for (let i = 0; i < 6; i++) p.dot(hx - 20 * u + i * 8 * u, hy + 16 * u, 2.2 * u, "#c8a86a");
  },
};
export const KUNCI_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Kunci gembok gudang grip Hendra: ring + anak kunci logam.
    p.ell(hx, hy - 6 * u, 8 * u, 8 * u, "rgba(0,0,0,0)", 2.4 * u);
    p.stroke([[hx + 4 * u, hy], [hx + 14 * u, hy + 16 * u]], 3.4 * u, "#c8a84a");
    p.stroke([[hx + 11 * u, hy + 12 * u], [hx + 18 * u, hy + 10 * u]], 3 * u, "#c8a84a");
    p.stroke([[hx + 14 * u, hy + 16 * u], [hx + 21 * u, hy + 14 * u]], 3 * u, "#a88838");
  },
};

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
