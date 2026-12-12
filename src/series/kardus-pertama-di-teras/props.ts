// props.ts Ep1 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: mukena pangkuan, nampan obat dua tangan, lakban.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`kardus_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `kardus_m_${key}`, color: col, triplet: canvasToPBRMaps(`kardus_${key}`, tex), roughness: rough });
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
export const MUKENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Mukena terlipat di pangkuan: bundle putih krem renda, dasar di
    // bawah titik tangan (pangkuan), dua tangan grip sisi bundle.
    p.poly(rrect(hx - 34 * u, hy - 6 * u, hx + 34 * u, hy + 30 * u, 8 * u), "#f2ead8", 2 * u);
    p.poly(rrect(hx - 34 * u, hy - 6 * u, hx + 34 * u, hy + 4 * u, 6 * u), "#e2d4b8", 1.5 * u);
    for (let i = 0; i < 7; i++) p.dot(hx - 27 * u + i * 9 * u, hy + 24 * u, 2.2 * u, "#c8a86a");
    p.stroke([[hx - 34 * u, hy + 12 * u], [hx + 34 * u, hy + 12 * u]], 1.4 * u, "#cbb894");
  },
};
export const NAMPAN_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Nampan obat dua tangan: permukaan nampan di titik tangan,
    // botol+gelas dasarnya PERSIS di permukaan nampan.
    p.poly([[hx - 38 * u, hy], [hx + 38 * u, hy], [hx + 32 * u, hy + 9 * u], [hx - 32 * u, hy + 9 * u]], "#8a5a34", 2.2 * u);
    p.poly(rrect(hx - 24 * u, hy - 22 * u, hx - 10 * u, hy, 3 * u), "#d8e2e8", 1.8 * u);
    p.poly(rrect(hx - 21 * u, hy - 28 * u, hx - 13 * u, hy - 22 * u, 2 * u), "#a83226", 1.2 * u);
    p.poly(rrect(hx + 6 * u, hy - 18 * u, hx + 24 * u, hy, 3 * u), "#c28642", 1.8 * u);
    p.ell(hx + 15 * u, hy - 18 * u, 9 * u, 3 * u, "#e8c898", 1.2 * u);
  },
};
export const LAKBAN_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.ell(hx, hy, 13 * u, 13 * u, "#c8a86a", 2.2 * u);
    p.ell(hx, hy, 6 * u, 6 * u, "#8a6a42", 1.6 * u);
    p.poly([[hx + 10 * u, hy - 8 * u], [hx + 26 * u, hy - 16 * u], [hx + 28 * u, hy - 8 * u], [hx + 12 * u, hy]], "#e2cc98", 1.2 * u);
  },
};

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
