// props.ts Ep9 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: nampan gorengan Laras, gorengan Nadia, mukena Emak,
// tongkat Emak, genteng tambalan warga atap. Hero 3D: mesin jahit.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`mesinjahit_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `mesinjahit_m_${key}`, color: col, triplet: canvasToPBRMaps(`mesinjahit_${key}`, tex), roughness: rough });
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
export const earthMat = () => texMat("tanah_gang", "#7a5c3a", speckle(["#5d4126", "#9a7a52", "#6a7a4a"], 1400), 0.97);
export const roofMat = () => texMat("genteng", "#a85c40", (g, r) => {
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    g.fillStyle = row % 2 ? "#b06a48" : "#96603c";
    g.beginPath(); g.arc(col * 64 + (row % 2 ? 32 : 0) + 32, row * 32 + 32, 30, 0, Math.PI); g.fill();
  }
  speckle(["#5d3a22", "#d8a078"], 250)(g, r);
}, 0.85);
export const roofNewMat = () => texMat("genteng_baru", "#c46a42", (g, r) => {
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    g.fillStyle = row % 2 ? "#cc7448" : "#b85c38";
    g.beginPath(); g.arc(col * 64 + (row % 2 ? 32 : 0) + 32, row * 32 + 32, 30, 0, Math.PI); g.fill();
  }
  speckle(["#7a3c20", "#e8a878"], 150)(g, r);
}, 0.8);
export const leafMat = (key: string) => texMat(key, "#3f7a3a", speckle(["#2e5c2a", "#5a9a4a", "#7ab85a"], 1100), 0.95);
export const clothMat = (key: string, col: string, dark: string) => weaveMat(key, col, dark);
export const metalMat = (key: string, col: string) => texMat(key, col, (g, r) => {
  speckle(["#1c1f24", "#5a6068", "#8a9098"], 600)(g, r);
  g.globalAlpha = 0.6; g.fillStyle = "#c8a84a"; g.fillRect(0, 118, 256, 8); g.globalAlpha = 1;
}, 0.45);
export const bambooMat = (key: string) => texMat(key, "#c8a86a", (g, r) => {
  for (let i = 0; i < 6; i++) {
    g.globalAlpha = 0.55; g.fillStyle = "#8a6a3a"; g.fillRect(0, i * 44, 256, 6);
    g.globalAlpha = 0.25; g.fillStyle = "#e8d0a0"; g.fillRect(0, i * 44 + 8, 256, 10);
  }
  g.globalAlpha = 1; speckle(["#7a5426", "#f0dcb0"], 200)(g, r);
}, 0.75);

// Held props 2D welded wrist (grip riil rig, bukan 3D melayang).
export const NAMPAN_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Nampan anyaman bambu grip dua tangan Laras y1,00: gorengan
    // bakwan/tempe keemasan bertumpuk di atas nampan.
    p.ell(hx, hy, 34 * u, 9 * u, "#c8a86a", 2 * u);
    p.ell(hx, hy - 2 * u, 30 * u, 7 * u, "#a8824a", 1.4 * u);
    const spots: Array<[number, number, string]> = [
      [-18, -10, "#d89a42"], [-6, -14, "#c8862e"], [7, -13, "#e0a84e"],
      [18, -9, "#c8862e"], [-11, -6, "#e8b45a"], [2, -7, "#d89a42"], [13, -5, "#e8b45a"],
    ];
    for (const [dx, dy, c] of spots) p.ell(hx + dx * u, hy + dy * u, 8 * u, 5.5 * u, c, 1.3 * u);
  },
};
export const GORENGAN_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Satu gorengan grip tangan kanan Nadia y0,90 buat kantong ayah.
    p.ell(hx, hy - 8 * u, 11 * u, 8 * u, "#d89a42", 1.8 * u);
    p.ell(hx - 3 * u, hy - 11 * u, 4 * u, 3 * u, "#e8b45a", 1 * u);
    p.dot(hx + 4 * u, hy - 6 * u, 1.8 * u, "#7a4a1a");
  },
};
export const MUKENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Mukena putih terlipat grip pangkuan Emak sit_chair.
    p.poly(rrect(hx - 24 * u, hy - 6 * u, hx + 24 * u, hy + 20 * u, 7 * u), "#f2ead8", 2 * u);
    p.poly(rrect(hx - 24 * u, hy - 6 * u, hx + 24 * u, hy + 4 * u, 6 * u), "#e2d4ba", 1.4 * u);
    for (let i = 0; i < 4; i++) p.dot(hx - 15 * u + i * 10 * u, hy + 12 * u, 2.2 * u, "#c8a86a");
  },
};
export const TONGKAT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Tongkat Emak: grip wrist y0,80, batang turun tip support
    // lantai sole plane kartu (tipToSole), gagang lengkung.
    p.stroke([[hx, hy], [hx + 4 * u, hy + 120 * u]], 4.5 * u, "#7a5426");
    p.stroke([[hx, hy], [hx - 10 * u, hy - 8 * u], [hx - 16 * u, hy - 2 * u]], 4.5 * u, "#5d4126");
  },
};
export const GENTENG_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Genteng tambalan baru grip warga atap sebelum dipasang.
    p.poly([[hx - 16 * u, hy + 8 * u], [hx - 12 * u, hy - 12 * u], [hx + 12 * u, hy - 12 * u], [hx + 16 * u, hy + 8 * u]], "#c46a42", 2 * u);
    p.stroke([[hx - 13 * u, hy - 4 * u], [hx + 13 * u, hy - 4 * u]], 1.6 * u, "#8a4526");
    p.stroke([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u]], 1.6 * u, "#8a4526");
  },
};

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
