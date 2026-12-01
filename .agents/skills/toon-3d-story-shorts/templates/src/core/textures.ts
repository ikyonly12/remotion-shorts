// Story-agnostic procedural surface textures closing key visual gaps:
// - Weathered concrete & alley pavement (mossy damp seams, cracks, oil/grime stains)
// - Geometric ceramic tile walls (customizable colors & patterns)
// - Crisp unlit architectural signage & posters (any text, plaque, plate number, banner)
// - Seamless textile pattern fillers for 2D characters (scales/batik, parang, stripes, dots, plaid)
import { ctex } from "./paint";

const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];

/** Applies realistic painted weathering (base dampness, moss blotches, vertical rain streaks, specks). */
export function applyWeathering(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  r: () => number,
  opts: { dampBottom?: number; moss?: number; specks?: number; streaks?: number } = {},
) {
  const { dampBottom = 0.25, moss = 10, specks = 90, streaks = 16 } = opts;
  if (dampBottom > 0) {
    const gr = g.createLinearGradient(0, h * (1 - dampBottom), 0, h);
    gr.addColorStop(0, "rgba(45, 48, 36, 0)");
    gr.addColorStop(1, "rgba(38, 42, 30, 0.42)");
    g.fillStyle = gr;
    g.fillRect(0, h * (1 - dampBottom), w, h * dampBottom);
  }
  for (let i = 0; i < moss; i++) {
    const x = r() * w;
    const y = h * (0.55 + r() * 0.45);
    const rx = 18 + r() * 44;
    const ry = 10 + r() * 26;
    g.fillStyle = pick(r, ["rgba(72, 98, 46, 0.28)", "rgba(56, 78, 38, 0.24)", "rgba(86, 108, 52, 0.20)"]);
    g.beginPath();
    g.ellipse(x, y, rx, ry, r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < streaks; i++) {
    const x = r() * w;
    const y0 = r() * h * 0.4;
    const len = 60 + r() * 180;
    const gr = g.createLinearGradient(x, y0, x, y0 + len);
    gr.addColorStop(0, "rgba(35, 32, 28, 0.16)");
    gr.addColorStop(1, "rgba(35, 32, 28, 0)");
    g.fillStyle = gr;
    g.fillRect(x, y0, 4 + r() * 12, len);
  }
  for (let i = 0; i < specks; i++) {
    g.fillStyle = r() < 0.65 ? "rgba(35, 32, 28, 0.22)" : "rgba(255, 250, 240, 0.16)";
    const sz = 1.5 + r() * 3.5;
    g.fillRect(r() * w, r() * h, sz, sz);
  }
}

/** Weathered concrete / alley pavement with expansion joints, cracks, moss seams & grime. */
export const concreteAlleyHD = (key = "concreteAlley", base = "#b9b09c") =>
  ctex(key, 512, 512, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 36; i++) {
      g.fillStyle = pick(r, ["rgba(90,82,70,0.12)", "rgba(230,224,205,0.14)", "rgba(70,76,54,0.10)"]);
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 25 + r() * 70, 18 + r() * 50, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // slab seams
    g.strokeStyle = "rgba(42, 36, 30, 0.55)";
    g.lineWidth = 3;
    for (const p of [0, 256]) {
      g.beginPath(); g.moveTo(0, p + 1.5); g.lineTo(512, p + 1.5); g.stroke();
      g.beginPath(); g.moveTo(p + 1.5, 0); g.lineTo(p + 1.5, 512); g.stroke();
    }
    // painted cracks
    g.strokeStyle = "rgba(35, 30, 25, 0.65)";
    g.lineCap = "round";
    for (let c = 0; c < 4; c++) {
      let x = r() * 512, y = r() * 512;
      g.lineWidth = 1.5 + r() * 1.5;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (r() - 0.5) * 48;
        y += (r() - 0.5) * 48;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    applyWeathering(g, 512, 512, r, { dampBottom: 0, moss: 8, specks: 140, streaks: 0 });
  });

/** Geometric ceramic tile wall texture (customizable base, border, diamond & center dot colors). */
export const tileWallHD = (
  key = "tileWall",
  opts: { bg?: string; grout?: string; line?: string; dot?: string; band?: string; cols?: number; rows?: number } = {},
) => {
  const { bg = "#e8dfc8", grout = "#7a7060", line = "#3b754e", dot = "#e09f3e", band = "#2d6a4f", cols = 8, rows = 8 } = opts;
  return ctex(key, 512, 512, (g, r) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 512);
    const cw = 512 / cols, ch = 512 / rows;
    for (let ry = 0; ry < rows; ry++) {
      for (let cx = 0; cx < cols; cx++) {
        const x = cx * cw, y = ry * ch;
        g.strokeStyle = grout;
        g.lineWidth = 2.5;
        g.strokeRect(x, y, cw, ch);
        if (ry < Math.floor(rows * 0.65)) {
          const mx = x + cw / 2, my = y + ch / 2, rx = cw * 0.34, ry2 = ch * 0.34;
          g.strokeStyle = line;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(mx, my - ry2); g.lineTo(mx + rx, my); g.lineTo(mx, my + ry2); g.lineTo(mx - rx, my);
          g.closePath();
          g.stroke();
          g.fillStyle = dot;
          g.beginPath(); g.arc(mx, my, Math.min(cw, ch) * 0.1, 0, Math.PI * 2); g.fill();
        }
      }
    }
    g.fillStyle = band;
    g.fillRect(0, 512 * 0.65, 512, 18);
    applyWeathering(g, 512, 512, r, { dampBottom: 0.32, moss: 12, specks: 80, streaks: 14 });
  });
};

/** Weathered painted plaster / stucco wall with damp base & subtle grime. */
export const plasterWallHD = (key = "plaster", base = "#d8d1be", trim = "#9c9482") =>
  ctex(key, 512, 512, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 30; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(255,252,244,0.14)" : "rgba(70,62,50,0.08)";
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 30 + r() * 80, 20 + r() * 60, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = trim;
    g.fillRect(0, 448, 512, 64);
    applyWeathering(g, 512, 512, r, { dampBottom: 0.28, moss: 14, specks: 110, streaks: 18 });
  });

/** Crisp architectural sign / banner / notice board texture (optional weathered aged surface for PBR scenes). */
export const signBoardTex = (
  key: string,
  lines: string[],
  opts: {
    w?: number; h?: number; bg?: string; border?: string; textCol?: string;
    accentBg?: string; accentCol?: string; fontSize?: number; weathered?: boolean;
  } = {},
) => {
  const { w = 512, h = 256, bg = "#f6f0dc", border = "#2b2420", textCol = "#1f1b24", accentBg, accentCol = "#ffffff", fontSize = 54, weathered = false } = opts;
  const dullLights = new Set(["#f6f0dc", "#ffffff", "#ebe2cb", "#efe5cf", "#e8dfc8", "#d9cdb6", "#d9cdb5", "#d6cab2", "#cfc2a5", "#c7bca2", "#c7bda4", "#c9bfa6"]);
  const resolvedBg = weathered && dullLights.has(bg.toLowerCase()) ? "#b0a388" : bg;
  return ctex(key + (weathered ? "_w" : ""), w, h, (g) => {
    g.fillStyle = resolvedBg;
    g.fillRect(0, 0, w, h);
    if (accentBg) {
      g.fillStyle = accentBg;
      g.fillRect(0, 0, w, Math.round(h * 0.34));
    }
    if (weathered) {
      // Aged wood/enamel brushing, edge grime, and rain patina so signs never glare white
      let seed = 1337;
      for (let c = 0; c < key.length; c++) seed = (seed * 31 + key.charCodeAt(c)) >>> 0;
      const rng = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 42; i++) {
        g.fillStyle = rng() > 0.5 ? "rgba(65,52,38,0.06)" : "rgba(255,248,225,0.05)";
        g.fillRect(0, rng() * h, w, 2 + rng() * 6);
      }
      applyWeathering(g, w, h, rng, { dampBottom: 0.24, moss: 2, specks: 45, streaks: 9 });
    }
    g.strokeStyle = border;
    g.lineWidth = Math.max(8, Math.round(w * 0.02));
    g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
    if (weathered) {
      for (const [bx, by] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) {
        g.fillStyle = "#48423d";
        g.beginPath();
        g.arc(bx, by, 5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    const step = h / (lines.length + 1);
    lines.forEach((txt, i) => {
      const sz = i === 0 ? fontSize : Math.round(fontSize * 0.78);
      g.font = `900 ${sz}px 'Inter', 'Segoe UI', system-ui, sans-serif`;
      g.fillStyle = accentBg && i === 0 ? accentCol : textCol;
      g.fillText(txt, w / 2, step * (i + 1), w * 0.88);
    });
  });
};

export type TextilePattern = "none" | "scales" | "parang" | "stripes" | "dots" | "plaid";

/** Draws seamless clothing/textile patterns inside a clipped Canvas2D character region. */
export function drawTextilePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pattern: TextilePattern,
  accent = "rgba(255,255,255,0.28)",
  ink = "rgba(36,23,38,0.55)",
) {
  if (pattern === "none") return;
  g.save();
  if (pattern === "scales") {
    const rw = 26, rh = 20;
    for (let row = 0; row * rh <= h + rh; row++) {
      for (let col = -1; col * rw <= w + rw; col++) {
        const cx = x + col * rw + (row % 2 ? rw * 0.5 : 0);
        const cy = y + row * rh;
        g.fillStyle = accent;
        g.strokeStyle = ink;
        g.lineWidth = 2.2;
        g.beginPath();
        g.arc(cx, cy, rw * 0.52, 0, Math.PI);
        g.fill();
        g.stroke();
        g.fillStyle = "rgba(232,196,90,0.6)";
        g.beginPath();
        g.arc(cx, cy + rh * 0.22, 3.2, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (pattern === "parang") {
    g.strokeStyle = ink;
    g.lineWidth = 3.5;
    for (let d = -h; d < w + h; d += 28) {
      g.beginPath();
      for (let t = 0; t <= h; t += 12) {
        const px = x + d + t * 0.75 + Math.sin(t * 0.14) * 6;
        const py = y + t;
        if (t === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      g.strokeStyle = accent;
      g.lineWidth = 2;
      g.beginPath();
      for (let t = 0; t <= h; t += 12) {
        const px = x + d + 12 + t * 0.75 + Math.sin(t * 0.14) * 6;
        const py = y + t;
        if (t === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      g.strokeStyle = ink;
      g.lineWidth = 3.5;
    }
  } else if (pattern === "stripes") {
    g.fillStyle = accent;
    for (let sx = x; sx < x + w; sx += 24) g.fillRect(sx, y, 10, h);
  } else if (pattern === "dots") {
    g.fillStyle = accent;
    for (let dy = y + 10; dy < y + h; dy += 26) {
      for (let dx = x + 10; dx < x + w; dx += 26) {
        g.beginPath(); g.arc(dx + ((dy / 26) % 2) * 10, dy, 4.5, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (pattern === "plaid") {
    g.fillStyle = accent;
    for (let sx = x; sx < x + w; sx += 32) g.fillRect(sx, y, 8, h);
    for (let sy = y; sy < y + h; sy += 32) g.fillRect(x, sy, w, 8);
  }
  g.restore();
}
