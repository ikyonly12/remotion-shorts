// props.ts Ep7 — semua material bertekstur (ctex+PBR), held prop 2D
// welded wrist: tas obat Laras, meteran pembeli (ujung support lantai
// di kartu), buku posyandu Bu Wati, tongkat Emak tipToSole, HP Laras
// voice note Hendra. Hero: meteran, ember+tali sumur, kardus ketujuh.
import * as THREE from "three";
import { Pen, rrect } from "../../core/toon";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

function texMat(key: string, col: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rough = 0.9) {
  const tex = ctex(`orangasing_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256); draw(g, r);
  });
  return makePBRMat({ key: `orangasing_m_${key}`, color: col, triplet: canvasToPBRMaps(`orangasing_${key}`, tex), roughness: rough });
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
export const stoneMat = (key: string) => texMat(key, "#8a8578", (g, r) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
    g.fillStyle = (x + y) % 2 ? "#948e7e" : "#7e786a";
    g.fillRect(x * 86 + (y % 2 ? 20 : 0), y * 64, 82, 60);
  }
  speckle(["#5d584c", "#b0aa9a", "#6a7a5a"], 900)(g, r);
}, 0.95);
export const emberMat = () => texMat("ember", "#2a5a8a", speckle(["#1c4066", "#4a7ab0", "#d8e2ec"], 500), 0.6);
export const taliMat = () => texMat("tali", "#c8b088", speckle(["#a88c5e", "#e6d4ae"], 600), 0.95);
export const meteranMat = () => texMat("meteran", "#e8c832", (g, r) => {
  speckle(["#c8a820", "#f6e078"], 300)(g, r);
  g.fillStyle = "#22262c";
  for (let i = 0; i < 16; i++) g.fillRect(10 + i * 15, 0, 3, i % 5 === 0 ? 34 : 18);
}, 0.5);
export const kertasMat = () => texMat("kertas", "#f4ecd8", speckle(["#d8c8a8", "#ffffff"], 400), 0.92);
export const logamMat = () => texMat("logam", "#b8bcc2", speckle(["#8a8e96", "#e2e6ec"], 600), 0.45);
export const tehMat = () => texMat("teh", "#8a4a1c", speckle(["#6a3410", "#b06a2c"], 300), 0.35);

// Held props 2D welded wrist (grip riil rig, bukan 3D melayang).
export const TAS_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.stroke([[hx - 14 * u, hy - 6 * u], [hx, hy - 26 * u], [hx + 14 * u, hy - 6 * u]], 3 * u, "#5d4126");
    p.poly(rrect(hx - 22 * u, hy - 8 * u, hx + 22 * u, hy + 28 * u, 5 * u), "#8a6238", 2 * u);
    p.poly(rrect(hx - 22 * u, hy - 8 * u, hx + 22 * u, hy + 4 * u, 4 * u), "#a87a48", 1.4 * u);
    p.poly(rrect(hx - 9 * u, hy + 8 * u, hx + 9 * u, hy + 22 * u, 2 * u), "#f4ecd8", 1.2 * u);
    p.stroke([[hx, hy + 10 * u], [hx, hy + 20 * u]], 3 * u, "#c0392b");
    p.stroke([[hx - 5 * u, hy + 15 * u], [hx + 5 * u, hy + 15 * u]], 3 * u, "#c0392b");
  },
};
export const METERAN_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Meteran pembeli grip dua tangan: casing kuning + pita ukur
    // menjulur KE BAWAH sampai ujung support lantai di kartu
    // (tipToSole), tanda ukur terbaca, tidak menembus badan.
    p.poly(rrect(hx - 20 * u, hy - 24 * u, hx + 20 * u, hy + 14 * u, 8 * u), "#e8c832", 2.4 * u);
    p.ell(hx, hy - 5 * u, 11 * u, 11 * u, "#22262c", 1.8 * u);
    p.ell(hx, hy - 5 * u, 5 * u, 5 * u, "#f6e078", 1.2 * u);
    p.poly(rrect(hx + 8 * u, hy + 12 * u, hx + 22 * u, hy + 150 * u, 1 * u), "#f6e8a8", 1.6 * u);
    for (let i = 0; i < 9; i++) {
      const y = hy + (26 + i * 14) * u;
      p.stroke([[hx + 9 * u, y], [hx + (i % 3 === 0 ? 20 : 15) * u, y]], 1.4 * u, "#22262c");
    }
    p.poly(rrect(hx + 6 * u, hy + 148 * u, hx + 24 * u, hy + 156 * u, 1 * u), "#8a8e96", 1.6 * u);
    // GRIP KONTAK TANGAN (fix blind-rater: meteran melayang tanpa
    // tangan — hand dot rig tertutup casing). Jari+tangan digambar
    // DI ATAS casing: telapak di bawah, 4 jari melingkungi tepi
    // bawah/kiri casing, jempol tepi kanan, tali pergelangan ke
    // wrist (hx,hy). Kulit pembeli #d8a87e = outfit skin.
    p.stroke([[hx - 16 * u, hy - 20 * u], [hx - 4 * u, hy - 34 * u], [hx + 6 * u, hy - 22 * u]], 3 * u, "#5d4126");
    p.ell(hx - 2 * u, hy + 16 * u, 17 * u, 9 * u, "#d8a87e", 1.8 * u);
    for (let i = 0; i < 4; i++) {
      p.ell(hx + (-15 + i * 8) * u, hy + 9 * u, 4.6 * u, 8 * u, "#d8a87e", 1.6 * u);
    }
    p.ell(hx + 20 * u, hy - 4 * u, 5 * u, 10 * u, "#d8a87e", 1.6 * u);
    // Tangan kedua two_hand_hold mencengkeram pita di bawah casing.
    p.ell(hx + 15 * u, hy + 38 * u, 8 * u, 6 * u, "#d8a87e", 1.6 * u);
    p.stroke([[hx + 8 * u, hy + 34 * u], [hx + 22 * u, hy + 34 * u]], 2.4 * u, "#b9855c");
  },
};
export const BUKU_PENA_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 26 * u, hy - 30 * u, hx + 26 * u, hy + 10 * u, 3 * u), "#2e6a4a", 2.2 * u);
    p.poly(rrect(hx - 21 * u, hy - 25 * u, hx + 21 * u, hy + 5 * u, 2 * u), "#f4ecd8", 1.4 * u);
    for (let i = 0; i < 4; i++) p.stroke([[hx - 16 * u, hy - 17 * u + i * 6 * u], [hx + 14 * u, hy - 17 * u + i * 6 * u]], 1.3 * u, "#7a8a9a");
    p.stroke([[hx + 18 * u, hy - 34 * u], [hx + 26 * u, hy - 12 * u]], 3 * u, "#22262c");
    p.dot(hx + 17 * u, hy - 35 * u, 2.4 * u, "#c0392b");
  },
};
export const TONGKAT_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Tongkat Emak grip kanan, ujung bawah menyentuh sole plane
    // (tipToSole) — support lantai, tidak melayang/tembus kaki.
    p.stroke([[hx, hy], [hx + 6 * u, hy + 168 * u]], 5 * u, "#7a5426");
    p.stroke([[hx, hy], [hx - 12 * u, hy - 9 * u], [hx - 19 * u, hy - 2 * u]], 5 * u, "#5d4126");
    p.dot(hx + 6 * u, hy + 170 * u, 4 * u, "#42301a");
  },
};
export const HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    p.poly(rrect(hx - 13 * u, hy - 34 * u, hx + 13 * u, hy + 12 * u, 4 * u), "#22262c", 2 * u);
    p.poly(rrect(hx - 10 * u, hy - 30 * u, hx + 10 * u, hy + 4 * u, 2 * u), "#3a5a7a", 1.2 * u);
    for (let i = 0; i < 4; i++) p.stroke([[hx - 6 * u + i * 4 * u, hy - 16 * u], [hx - 6 * u + i * 4 * u, hy - 8 * u]], 2 * u, "#f6e078");
  },
};
export function boxMesh(w: number, h: number, d: number, mat: THREE.Material, name: string) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
