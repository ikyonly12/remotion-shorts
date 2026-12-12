// props.ts Ep2 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: mukena pangkuan, nampan obat dua tangan, lakban.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`meteran_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `meteran_m_${key}`, color: col, triplet: canvasToPBRMaps(`meteran_${key}`, tex), roughness: rough });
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
export const SENDOK_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Sendok bubur grip tangan kanan: gagang dari wrist ke mangkuk
    // sendok di bawah-depan, ujung di permukaan bubur.
    p.stroke([[hx, hy], [hx + 26 * u, hy + 30 * u]], 3.2 * u, "#8a8f96");
    p.ell(hx + 30 * u, hy + 34 * u, 10 * u, 6 * u, "#c8ccd2", 1.8 * u);
    p.ell(hx + 30 * u, hy + 33 * u, 7 * u, 4 * u, "#f2e4c4", 1 * u);
  },
};
export const METERAN_TANAH_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Case meteran tanah dua tangan + pita kuning keluar ke lantai
    // (ujung pita support lantai di kartu, tidak lintasi wajah).
    p.poly(rrect(hx - 16 * u, hy - 14 * u, hx + 16 * u, hy + 14 * u, 6 * u), "#d8a028", 2.2 * u);
    p.ell(hx, hy, 8 * u, 8 * u, "#3a3a3a", 1.6 * u);
    p.poly([[hx + 14 * u, hy + 6 * u], [hx + 64 * u, hy + 58 * u], [hx + 70 * u, hy + 52 * u], [hx + 18 * u, hy - 2 * u]], "#f2d24a", 1.4 * u);
    for (let i = 1; i < 6; i++) p.stroke([[hx + 14 * u + i * 9 * u, hy + 6 * u + i * 9 * u], [hx + 20 * u + i * 9 * u, hy + i * 9 * u]], 1 * u, "#3a3a3a");
  },
};
export const METERAN_JAHIT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Meteran jahit lentur di tangan Emak: pita melengkung ke arah
    // makelar, ujung bebas di udara (gag ukur balik, nol kontak).
    p.poly(rrect(hx - 10 * u, hy - 8 * u, hx + 10 * u, hy + 8 * u, 4 * u), "#e8e0cc", 1.8 * u);
    p.stroke([[hx + 8 * u, hy], [hx + 34 * u, hy - 14 * u], [hx + 62 * u, hy - 6 * u], [hx + 78 * u, hy + 12 * u]], 5 * u, "#f2e8c8");
    for (let i = 1; i < 7; i++) p.dot(hx + 10 * u + i * 10 * u, hy - 4 * u + (i % 2) * 5 * u, 1.4 * u, "#a83226");
  },
};

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
