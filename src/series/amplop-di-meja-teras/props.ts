// props.ts Ep3 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: amplop uang pindah, daster permak+meteran, HP Nadia, tongkat Emak.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`amplop_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `amplop_m_${key}`, color: col, triplet: canvasToPBRMaps(`amplop_${key}`, tex), roughness: rough });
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
export const AMPLOP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Amplop tebal uang pindah digenggam tepi bawah di wrist:
    // badan amplop coklat muda + flap segitiga + cap lakban merah.
    p.poly(rrect(hx - 30 * u, hy - 34 * u, hx + 30 * u, hy + 4 * u, 3 * u), "#d8b878", 2.2 * u);
    p.poly([[hx - 30 * u, hy - 34 * u], [hx + 30 * u, hy - 34 * u], [hx, hy - 12 * u]], "#c8a45e", 1.6 * u);
    p.ell(hx, hy - 13 * u, 5 * u, 5 * u, "#a83226", 1.4 * u);
    p.stroke([[hx - 30 * u, hy - 4 * u], [hx + 30 * u, hy - 4 * u]], 1.4 * u, "#a8824a");
  },
};
export const DASTER_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Daster permak terlipat di tangan kiri Laras: kain batik
    // hijau-coklat + meteran jahit kuning melingkar di atasnya.
    p.poly(rrect(hx - 26 * u, hy - 10 * u, hx + 26 * u, hy + 26 * u, 6 * u), "#4a7a5a", 2 * u);
    p.poly(rrect(hx - 26 * u, hy - 10 * u, hx + 26 * u, hy + 2 * u, 5 * u), "#6a9a72", 1.5 * u);
    for (let i = 0; i < 5; i++) p.dot(hx - 18 * u + i * 9 * u, hy + 14 * u, 2.6 * u, "#d8c88a");
    p.ell(hx, hy - 12 * u, 20 * u, 6 * u, "#e8c84a", 1.8 * u);
  },
};
export const PHONE_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // HP video call Nadia di tangan Hendra: layar menghadap Hendra,
    // wajah Nadia kecil di layar, tidak menutupi wajah aktor.
    p.poly(rrect(hx - 11 * u, hy - 34 * u, hx + 11 * u, hy + 6 * u, 4 * u), "#22262c", 2 * u);
    p.poly(rrect(hx - 8 * u, hy - 31 * u, hx + 8 * u, hy + 1 * u, 3 * u), "#b8d4e8", 1.2 * u);
    p.ell(hx, hy - 20 * u, 5.5 * u, 6.5 * u, "#e8b98d", 1.2 * u);
    p.poly([[hx - 6 * u, hy - 26 * u], [hx + 6 * u, hy - 26 * u], [hx + 5 * u, hy - 15 * u], [hx - 5 * u, hy - 15 * u]], "#241d1a", 0);
    p.poly(rrect(hx - 6 * u, hy - 13 * u, hx + 6 * u, hy - 2 * u, 3 * u), "#c85a7a", 1 * u);
  },
};
export const TONGKAT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Tongkat Emak: grip di wrist, batang turun sampai sole plane
    // kartu (tipToSole), gagang lengkung di atas tangan.
    p.stroke([[hx, hy], [hx + 4 * u, hy + 120 * u]], 4.5 * u, "#7a5426");
    p.stroke([[hx, hy], [hx - 10 * u, hy - 8 * u], [hx - 16 * u, hy - 2 * u]], 4.5 * u, "#5d4126");
  },
};
export const amplopMat = () => texMat("amplop", "#d8b878", (g, r) => {
  speckle(["#b89858", "#ecd09a", "#a8824a"], 500)(g, r);
  g.globalAlpha = 0.55; g.strokeStyle = "#a8824a"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 90); g.lineTo(256, 0); g.stroke();
  g.globalAlpha = 1;
}, 0.9);

export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
