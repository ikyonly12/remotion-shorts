// props.ts Ep4 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: HP telinga, mukena pangkuan dua tangan.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`telepon_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `telepon_m_${key}`, color: col, triplet: canvasToPBRMaps(`telepon_${key}`, tex), roughness: rough });
}
const speckle = (cols: string[], n = 700) => (g: CanvasRenderingContext2D, r: () => number) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.08 + r() * 0.25;
    g.fillStyle = cols[i % cols.length];
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
  g.globalAlpha = 1;
};

export const plasterMat = (key: string, col: string) => texMat(key, col, speckle(["#6a5a44", "#ffffff", "#b8a888"]));
export const tileMat = (key: string, c1: string, c2: string) => texMat(key, c1, (g, r) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? c1 : c2; g.fillRect(x * 64, y * 64, 64, 64);
  }
  g.strokeStyle = "rgba(40,32,24,0.55)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
  speckle(["#2a2018", "#ffffff"], 400)(g, r);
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
export const clothMat = (key: string, col: string, dark: string) => weaveMat(key, col, dark);
export const batikMat = (key: string, col: string, dark: string) => texMat(key, col, (g, r) => {
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
    g.globalAlpha = 0.5; g.fillStyle = dark;
    g.beginPath(); g.arc(x * 44 + 22, y * 44 + 22, 12, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.35; g.fillStyle = "#e8dcc0";
    g.beginPath(); g.arc(x * 44 + 22, y * 44 + 22, 5, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1; speckle([dark, "#ffffff"], 300)(g, r);
}, 0.95);
export const screenMat = (key: string, col: string) => texMat(key, col, (g, r) => {
  speckle(["#3a4a5a", "#c8e2f2", "#5a7a8a"], 500)(g, r);
  g.globalAlpha = 0.6; g.fillStyle = "#eaf6ff"; g.fillRect(30, 40, 196, 18); g.fillRect(30, 76, 140, 14);
  g.globalAlpha = 1;
}, 0.35);

// Held props 2D welded wrist (grip riil rig, bukan 3D melayang).
export const MUKENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Mukena terlipat pangkuan: bundle krem renda, dasar pangkuan,
    // dua tangan grip sisi bundle saat melipat.
    p.poly(rrect(hx - 34 * u, hy - 6 * u, hx + 34 * u, hy + 30 * u, 8 * u), "#f2ead8", 2 * u);
    p.poly(rrect(hx - 34 * u, hy - 6 * u, hx + 34 * u, hy + 4 * u, 6 * u), "#e2d4b8", 1.5 * u);
    for (let i = 0; i < 7; i++) p.dot(hx - 27 * u + i * 9 * u, hy + 24 * u, 2.2 * u, "#c8a86a");
    p.stroke([[hx - 34 * u, hy + 12 * u], [hx + 34 * u, hy + 12 * u]], 1.4 * u, "#cbb894");
  },
};
export const PHONE_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // HP grip tangan kanan di telinga: badan HP menempel titik
    // tangan, layar terang speaker telepon bibi.
    p.poly(rrect(hx - 9 * u, hy - 26 * u, hx + 9 * u, hy + 6 * u, 3 * u), "#2a2d36", 2.2 * u);
    p.poly(rrect(hx - 7 * u, hy - 23 * u, hx + 7 * u, hy + 3 * u, 2 * u), "#8cd3ff", 0);
    p.dot(hx, hy - 18 * u, 2.4 * u, "#2e6a8a");
    p.stroke([[hx - 4 * u, hy - 8 * u], [hx + 4 * u, hy - 8 * u]], 1.6 * u, "#2e6a8a");
  },
};

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
