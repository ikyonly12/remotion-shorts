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

export type SignStyle =
  | "spanduk_warung"
  | "papan_kayu_cat"
  | "papan_kapur"
  | "seng_jadul"
  | "neon_box"
  | "poster_kertas"
  | "plat_nomor_rumah";

function makeTexRng(seedKey: string): () => number {
  let seed = 1337;
  for (let c = 0; c < seedKey.length; c++) seed = (seed * 31 + seedKey.charCodeAt(c)) >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Multi-Style Indonesian & Universal Architectural Signage Factory (v3.3 — ZERO Green-White Boards!).
 * Supports 7 authentic handcrafted & architectural sign styles (`spanduk_warung`, `papan_kayu_cat`,
 * `papan_kapur`, `seng_jadul`, `neon_box`, `poster_kertas`, `plat_nomor_rumah`). Legacy/removed
 * green-white metal boards are permanently deleted from the library!
 */
export const signBoardTex = (
  key: string,
  lines: string[],
  opts: {
    w?: number; h?: number; bg?: string; border?: string; textCol?: string;
    accentBg?: string; accentCol?: string; fontSize?: number; weathered?: boolean;
    style?: SignStyle | (string & {});
  } = {},
) => {
  const {
    w = 512,
    h = 256,
    bg = "#5c3f28",
    accentBg,
    accentCol = "#f2e7ce",
    fontSize = 54,
    weathered = false,
    style = "papan_kayu_cat",
  } = opts;
  const dullLights = new Set(["#f6f0dc", "#ffffff", "#ebe2cb", "#efe5cf", "#e8dfc8", "#d9cdb6", "#d9cdb5", "#d6cab2", "#cfc2a5", "#c7bca2", "#c7bda4", "#c9bfa6", "#c9bea6", "#b2a489", "#b5a88f", "#b0a388"]);
  // Matte PBR anti-bloom clamp for weathered light paper/flyer signboards
  const resolvedBg = weathered && dullLights.has(bg.toLowerCase()) ? "#b0a388" : bg;
  // Redirect any legacy/removed green-white style cleanly to handcrafted weathered teak `papan_kayu_cat`
  const validStyles = new Set<string>([
    "spanduk_warung", "papan_kayu_cat", "papan_kapur", "seng_jadul", "neon_box", "poster_kertas", "plat_nomor_rumah",
  ]);
  const resolvedStyle = validStyles.has(style) ? style : "papan_kayu_cat";
  const texKey = `${key}_${resolvedStyle}${weathered ? "_w" : ""}`;

  return ctex(texKey, w, h, (g) => {
    const rng = makeTexRng(texKey);

    if (resolvedStyle === "spanduk_warung") {
      // Authentic Indonesian vinyl/cloth warung banner (diagonal stripes, folded cloth shading, eyelets, expressive display font!)
      const palettes: Array<[string, string, string, string]> = [
        ["#c63d28", "#f0b429", "#fff7df", "#241610"], // Warm Pecel Lele crimson + golden mustard
        ["#1e5684", "#e39b28", "#fff9e8", "#13293d"], // Cobalt blue + warm amber
        ["#b85224", "#e6c15a", "#fdf6e3", "#2b1911"], // Terracotta burnt orange + cream gold
        ["#6e2c3e", "#d99238", "#fff6e5", "#241219"], // Maroon + saffron
      ];
      const pal = palettes[Math.floor(rng() * palettes.length)];
      const baseCol = bg !== "#f6f0dc" && !dullLights.has(bg.toLowerCase()) ? bg : pal[0];
      const bandCol = accentBg ?? pal[1];
      g.fillStyle = baseCol;
      g.fillRect(0, 0, w, h);

      // Sweeping diagonal bottom ribbon + accent corner slash
      g.fillStyle = bandCol;
      g.beginPath();
      g.moveTo(0, h * 0.68);
      g.quadraticCurveTo(w * 0.45, h * 0.56, w, h * 0.72);
      g.lineTo(w, h);
      g.lineTo(0, h);
      g.closePath();
      g.fill();

      // Subtle vertical hanging cloth folds + weathered sun fade
      for (let fx = 0; fx < w; fx += 26) {
        const foldA = 0.04 + rng() * 0.05;
        g.fillStyle = rng() > 0.5 ? `rgba(0,0,0,${foldA})` : `rgba(255,250,235,${foldA * 0.7})`;
        g.fillRect(fx, 0, 12 + rng() * 14, h);
      }
      // Hem stitch border + brass rope eyelets along top & bottom edges
      g.strokeStyle = "rgba(255,248,225,0.45)";
      g.lineWidth = 3;
      g.setLineDash([8, 6]);
      g.strokeRect(10, 10, w - 20, h - 20);
      g.setLineDash([]);
      for (let gx = 24; gx <= w - 24; gx += Math.max(84, Math.round(w / 5))) {
        for (const gy of [16, h - 16]) {
          g.fillStyle = "#3a352f";
          g.beginPath(); g.arc(gx, gy, 5.5, 0, Math.PI * 2); g.fill();
          g.strokeStyle = "#c4a468"; g.lineWidth = 2; g.stroke();
        }
      }
      if (weathered) applyWeathering(g, w, h, rng, { dampBottom: 0.18, moss: 1, specks: 24, streaks: 5 });

      g.textAlign = "center";
      g.textBaseline = "middle";
      lines.forEach((txt, i) => {
        const isMain = i === 0;
        const sz = isMain ? Math.round(fontSize * 1.06) : Math.round(fontSize * 0.72);
        const yPos = isMain ? h * 0.36 : h * (0.79 + (i - 1) * 0.14);
        g.font = isMain ? `900 italic ${sz}px 'Georgia', 'Trebuchet MS', serif` : `800 ${sz}px 'Trebuchet MS', sans-serif`;
        g.lineWidth = isMain ? 7 : 4;
        g.strokeStyle = pal[3];
        g.strokeText(txt, w / 2, yPos, w * 0.88);
        g.fillStyle = isMain ? pal[2] : pal[3];
        g.fillText(txt, w / 2, yPos, w * 0.88);
      });
      return;
    }

    if (resolvedStyle === "papan_kapur") {
      // Dark charcoal slate chalkboard with hand-drawn chalk frame, smudges & chalk lettering
      g.fillStyle = "#262b2c";
      g.fillRect(0, 0, w, h);
      // Soft chalk eraser dust clouds
      for (let i = 0; i < 28; i++) {
        const cx = rng() * w;
        const cy = rng() * h;
        const rad = 24 + rng() * 64;
        const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
        gr.addColorStop(0, "rgba(235,235,228,0.055)");
        gr.addColorStop(1, "rgba(235,235,228,0)");
        g.fillStyle = gr;
        g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
      // Wooden outer trim + inner dashed chalk rectangle
      g.strokeStyle = "#6e4e32";
      g.lineWidth = 14;
      g.strokeRect(7, 7, w - 14, h - 14);
      g.strokeStyle = "rgba(242,238,224,0.68)";
      g.lineWidth = 2.5;
      g.setLineDash([10, 7]);
      g.strokeRect(24, 24, w - 48, h - 48);
      g.setLineDash([]);

      g.textAlign = "center";
      g.textBaseline = "middle";
      const step = h / (lines.length + 1);
      lines.forEach((txt, i) => {
        const sz = i === 0 ? fontSize : Math.round(fontSize * 0.74);
        g.font = `700 italic ${sz}px 'Georgia', 'Comic Sans MS', serif`;
        g.fillStyle = i === 0 ? "#f4ecd4" : "#e3c478";
        g.fillText(txt, w / 2, step * (i + 1), w * 0.82);
      });
      return;
    }

    if (resolvedStyle === "seng_jadul") {
      // Vintage rusted tin/enamel plate with corrugated ribs, double pinstripe & retro slab typography
      const tinCols = ["#8c382c", "#2a4e6b", "#9e6e28", "#475940"];
      const baseCol = bg !== "#f6f0dc" && !dullLights.has(bg.toLowerCase()) ? bg : tinCols[Math.floor(rng() * tinCols.length)];
      g.fillStyle = baseCol;
      g.fillRect(0, 0, w, h);
      for (let sx = 0; sx < w; sx += 18) {
        g.fillStyle = "rgba(0,0,0,0.06)";
        g.fillRect(sx, 0, 6, h);
        g.fillStyle = "rgba(255,248,232,0.04)";
        g.fillRect(sx + 6, 0, 4, h);
      }
      // Rust flecks along edges
      for (let i = 0; i < 48; i++) {
        const edge = i % 4;
        const rx = edge === 0 ? rng() * 28 : edge === 1 ? w - rng() * 28 : rng() * w;
        const ry = edge === 2 ? rng() * 22 : edge === 3 ? h - rng() * 22 : rng() * h;
        g.fillStyle = `rgba(92,42,18,${0.32 + rng() * 0.42})`;
        g.beginPath(); g.arc(rx, ry, 3 + rng() * 11, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = "#ede0c2";
      g.lineWidth = 5;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.lineWidth = 2;
      g.strokeRect(23, 23, w - 46, h - 46);
      if (weathered) applyWeathering(g, w, h, rng, { dampBottom: 0.22, moss: 1, specks: 40, streaks: 10 });

      g.textAlign = "center";
      g.textBaseline = "middle";
      const step = h / (lines.length + 1);
      lines.forEach((txt, i) => {
        const sz = i === 0 ? fontSize : Math.round(fontSize * 0.72);
        g.font = `900 ${sz}px 'Georgia', serif`;
        g.fillStyle = i === 0 ? "#f7ebd0" : "#ebd4a0";
        g.fillText(txt, w / 2, step * (i + 1), w * 0.84);
      });
      return;
    }

    if (resolvedStyle === "neon_box") {
      // Modern acrylic shop lightbox with crisp colored trim and soft backlit interior glow
      const glow = g.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.6);
      glow.addColorStop(0, "#f5f1e6");
      glow.addColorStop(1, "#cfd4d8");
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);
      const trim = accentBg ?? "#c9382b";
      g.strokeStyle = trim;
      g.lineWidth = 18;
      g.strokeRect(9, 9, w - 18, h - 18);
      g.fillStyle = trim;
      g.fillRect(18, h - 42, w - 36, 24);
      g.textAlign = "center";
      g.textBaseline = "middle";
      lines.forEach((txt, i) => {
        const sz = i === 0 ? fontSize : Math.round(fontSize * 0.68);
        g.font = `900 ${sz}px 'Inter', 'Segoe UI', sans-serif`;
        g.fillStyle = i === 0 ? trim : "#1f242c";
        g.fillText(txt, w / 2, i === 0 ? h * 0.36 : h * 0.66, w * 0.84);
      });
      return;
    }

    if (resolvedStyle === "poster_kertas") {
      // Slightly yellowed paper flyer taped onto wall with masking tape strips (clamped matte when weathered!)
      g.fillStyle = weathered ? (dullLights.has(bg.toLowerCase()) ? resolvedBg : "#c9bfa6") : "#dfd5be";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        g.fillStyle = rng() > 0.5 ? "rgba(110,90,62,0.06)" : "rgba(255,252,240,0.08)";
        g.fillRect(0, rng() * h, w, 4 + rng() * 14);
      }
      // Header ink stripe + masking tape strips on top corners
      g.fillStyle = accentBg ?? "#9c382c";
      g.fillRect(18, 22, w - 36, Math.round(h * 0.22));
      g.fillStyle = "rgba(225,212,174,0.82)";
      g.save(); g.translate(32, 16); g.rotate(-0.22); g.fillRect(-26, -10, 56, 20); g.restore();
      g.save(); g.translate(w - 32, 16); g.rotate(0.22); g.fillRect(-26, -10, 56, 20); g.restore();
      if (weathered) applyWeathering(g, w, h, rng, { dampBottom: 0.16, moss: 0, specks: 26, streaks: 4 });
      g.textAlign = "center";
      g.textBaseline = "middle";
      lines.forEach((txt, i) => {
        const sz = i === 0 ? Math.round(fontSize * 0.9) : Math.round(fontSize * 0.72);
        g.font = `800 ${sz}px 'Inter', system-ui, sans-serif`;
        g.fillStyle = i === 0 ? "#fbf5e8" : "#241e19";
        const yPos = i === 0 ? 22 + h * 0.11 : h * 0.44 + (i - 1) * (h * 0.2);
        g.fillText(txt, w / 2, yPos, w * 0.84);
      });
      return;
    }

    if (resolvedStyle === "plat_nomor_rumah") {
      // Authentic Indonesian dark cobalt-blue enamel house/RT address plate (`No. 12`, `KETUA RT 05`)
      const plateBg = bg !== "#5c3f28" && !dullLights.has(bg.toLowerCase()) ? bg : "#1a3f73";
      g.fillStyle = plateBg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#eef2f6";
      g.lineWidth = Math.max(4, Math.round(h * 0.045));
      g.strokeRect(10, 10, w - 20, h - 20);
      for (const [bx, by] of [[22, h / 2], [w - 22, h / 2]]) {
        g.fillStyle = "#c8cfd8";
        g.beginPath(); g.arc(bx, by, 5, 0, Math.PI * 2); g.fill();
      }
      if (weathered) applyWeathering(g, w, h, rng, { dampBottom: 0.14, moss: 0, specks: 18, streaks: 3 });
      g.textAlign = "center";
      g.textBaseline = "middle";
      const step = h / (lines.length + 1);
      lines.forEach((txt, i) => {
        const sz = i === 0 ? fontSize : Math.round(fontSize * 0.72);
        g.font = `900 ${sz}px 'Inter', 'Segoe UI', sans-serif`;
        g.fillStyle = "#f4f6f8";
        g.fillText(txt, w / 2, step * (i + 1), w * 0.82);
      });
      return;
    }

    // Default `papan_kayu_cat`: Hand-painted weathered Indonesian teak/cedar wooden signboard (ZERO green-white metal boards!)
    const woodTones = ["#5c3f28", "#4d3121", "#6b4c32", "#755639"];
    const woodBase = bg !== "#5c3f28" && !dullLights.has(bg.toLowerCase()) ? bg : woodTones[Math.floor(rng() * woodTones.length)];
    g.fillStyle = woodBase;
    g.fillRect(0, 0, w, h);
    const planks = 4;
    for (let p = 0; p < planks; p++) {
      const py = (p / planks) * h;
      g.fillStyle = p % 2 === 0 ? "rgba(255,230,190,0.06)" : "rgba(20,10,4,0.09)";
      g.fillRect(0, py, w, h / planks);
      g.fillStyle = "rgba(18,10,5,0.48)";
      g.fillRect(0, py, w, 3);
    }
    for (let i = 0; i < 65; i++) {
      g.fillStyle = rng() > 0.45 ? "rgba(35,20,10,0.14)" : "rgba(230,195,145,0.08)";
      g.fillRect(0, rng() * h, w, 1.5 + rng() * 3.5);
    }
    // Recessed carved border trim & rusty iron nail heads
    g.strokeStyle = "rgba(240,224,186,0.34)";
    g.lineWidth = 4;
    g.strokeRect(12, 12, w - 24, h - 24);
    for (const [bx, by] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) {
      g.fillStyle = "#32261e";
      g.beginPath(); g.arc(bx, by, 4.5, 0, Math.PI * 2); g.fill();
    }
    if (weathered) applyWeathering(g, w, h, rng, { dampBottom: 0.25, moss: 2, specks: 35, streaks: 7 });

    g.textAlign = "center";
    g.textBaseline = "middle";
    const step = h / (lines.length + 1);
    lines.forEach((txt, i) => {
      const sz = i === 0 ? fontSize : Math.round(fontSize * 0.72);
      g.font = i === 0 ? `800 ${sz}px 'Georgia', serif` : `700 ${sz}px 'Trebuchet MS', sans-serif`;
      const col = i === 0 ? (accentCol || "#f2e7ce") : "#dfcaa0";
      g.fillStyle = "rgba(18,10,4,0.55)";
      g.fillText(txt, w / 2 + 3, step * (i + 1) + 3, w * 0.86);
      g.fillStyle = col;
      g.fillText(txt, w / 2, step * (i + 1), w * 0.86);
    });
    if (lines.length >= 2) {
      g.strokeStyle = "rgba(240,224,186,0.48)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(w * 0.16, h * 0.54);
      g.lineTo(w * 0.84, h * 0.54);
      g.stroke();
    }
  });
};

export type WallArtTheme = "mountain_dawn" | "rice_terrace" | "coastal_boats" | "abstract_batik" | "wall_calendar";

/**
 * Illustrated Interior Wall Artwork Texture (v3.2 — NEVER uses street signboard templates for home paintings!).
 * Paints genuine framed Indonesian scenery, batik geometry, or wall calendars for bedrooms & living rooms.
 */
export const wallArtworkTex = (
  key: string,
  theme: WallArtTheme = "mountain_dawn",
  opts: { w?: number; h?: number; caption?: string } = {},
) => {
  const { w = 384, h = 288, caption } = opts;
  return ctex(`wallart_${key}_${theme}`, w, h, (g) => {
    // Outer wooden frame + cream passe-partout matting
    g.fillStyle = "#523a25";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#e6dcc8";
    g.fillRect(14, 14, w - 28, h - 28);

    const ix = 26, iy = 26, iw = w - 52, ih = h - 52;
    g.save();
    g.beginPath();
    g.rect(ix, iy, iw, ih);
    g.clip();

    if (theme === "mountain_dawn" || theme === "rice_terrace") {
      const sky = g.createLinearGradient(0, iy, 0, iy + ih * 0.65);
      sky.addColorStop(0, theme === "mountain_dawn" ? "#5b7da1" : "#6ca0c4");
      sky.addColorStop(0.55, "#dfa97a");
      sky.addColorStop(1, "#f2d39c");
      g.fillStyle = sky;
      g.fillRect(ix, iy, iw, ih);

      // Rising sun glow
      g.fillStyle = "#fff1c2";
      g.beginPath();
      g.arc(ix + iw * 0.64, iy + ih * 0.42, ih * 0.14, 0, Math.PI * 2);
      g.fill();

      // Distant volcanic peaks (Merapi / Sunda silhouette)
      g.fillStyle = "#5d6c75";
      g.beginPath();
      g.moveTo(ix, iy + ih * 0.66);
      g.lineTo(ix + iw * 0.34, iy + ih * 0.28);
      g.lineTo(ix + iw * 0.62, iy + ih * 0.62);
      g.lineTo(ix + iw * 0.85, iy + ih * 0.36);
      g.lineTo(ix + iw, iy + ih * 0.66);
      g.closePath();
      g.fill();

      // Layered terraced green foreground hills
      const hills = theme === "rice_terrace" ? ["#6d8e4b", "#517538", "#3d5e2b"] : ["#4a6845", "#355233"];
      hills.forEach((hc, idx) => {
        g.fillStyle = hc;
        g.beginPath();
        const base = iy + ih * (0.62 + idx * 0.13);
        g.moveTo(ix, base);
        g.quadraticCurveTo(ix + iw * (0.3 + idx * 0.2), base - ih * 0.1, ix + iw, base + ih * 0.04);
        g.lineTo(ix + iw, iy + ih);
        g.lineTo(ix, iy + ih);
        g.closePath();
        g.fill();
      });
    } else if (theme === "coastal_boats") {
      const sky = g.createLinearGradient(0, iy, 0, iy + ih * 0.58);
      sky.addColorStop(0, "#4c6a8e");
      sky.addColorStop(1, "#e6a374");
      g.fillStyle = sky;
      g.fillRect(ix, iy, iw, ih * 0.58);
      const sea = g.createLinearGradient(0, iy + ih * 0.58, 0, iy + ih);
      sea.addColorStop(0, "#2f5f7a");
      sea.addColorStop(1, "#1e3c52");
      g.fillStyle = sea;
      g.fillRect(ix, iy + ih * 0.58, iw, ih * 0.42);
      // Traditional sailboat silhouette
      g.fillStyle = "#241d18";
      g.beginPath();
      g.moveTo(ix + iw * 0.36, iy + ih * 0.68);
      g.lineTo(ix + iw * 0.64, iy + ih * 0.68);
      g.lineTo(ix + iw * 0.58, iy + ih * 0.74);
      g.lineTo(ix + iw * 0.42, iy + ih * 0.74);
      g.closePath();
      g.fill();
      g.fillStyle = "#f2e7d0";
      g.beginPath();
      g.moveTo(ix + iw * 0.5, iy + ih * 0.34);
      g.lineTo(ix + iw * 0.62, iy + ih * 0.64);
      g.lineTo(ix + iw * 0.5, iy + ih * 0.64);
      g.closePath();
      g.fill();
    } else if (theme === "wall_calendar") {
      g.fillStyle = "#f5efe1";
      g.fillRect(ix, iy, iw, ih);
      g.fillStyle = "#b53b2e";
      g.fillRect(ix, iy, iw, ih * 0.28);
      g.fillStyle = "#fff8eb";
      g.font = `900 ${Math.round(ih * 0.14)}px 'Inter', sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(caption || "DESEMBER", ix + iw * 0.5, iy + ih * 0.14);
      // Calendar date grid
      const cols = 7, rows = 5;
      const cw = (iw - 24) / cols;
      const ch = (ih * 0.64) / rows;
      g.font = `700 ${Math.round(ch * 0.48)}px 'Inter', sans-serif`;
      let day = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (day > 31) break;
          g.fillStyle = c === 0 ? "#b8362a" : "#2b2724";
          g.fillText(String(day++), ix + 12 + (c + 0.5) * cw, iy + ih * 0.34 + (r + 0.5) * ch);
        }
      }
    } else {
      // Abstract warm Javanese batik geometric art
      g.fillStyle = "#3a291f";
      g.fillRect(ix, iy, iw, ih);
      drawTextilePattern(g, ix, iy, iw, ih, "parang", "#d9a854", "#8c5729");
    }
    g.restore();

    if (caption && theme !== "wall_calendar") {
      g.fillStyle = "rgba(42,32,22,0.72)";
      g.font = "italic 600 13px 'Georgia', serif";
      g.textAlign = "center";
      g.fillText(caption, w * 0.5, h - 18);
    }
  });
};

/**
 * Synchronized Analog Clock Face Texture (v3.2): ensures wall clocks & alarm clocks in the same scene
 * ALWAYS display the exact same `timeHHMM` (e.g. "05:30") — eliminating world-clock contradictions!
 */
export const clockFaceTexAt = (
  key: string,
  timeHHMM = "05:30",
  opts: { bg?: string; rim?: string; hand?: string; secondCol?: string } = {},
) => {
  const { bg = "#efe6d2", rim = "#2d251e", hand = "#1e1b18", secondCol = "#c4382b" } = opts;
  const parts = timeHHMM.split(":").map((x) => parseInt(x, 10));
  const hh = Number.isFinite(parts[0]) ? parts[0] % 12 : 5;
  const mm = Number.isFinite(parts[1]) ? parts[1] % 60 : 30;
  return ctex(`clk_${key}_${hh}_${mm}`, 256, 256, (c) => {
    c.fillStyle = bg;
    c.beginPath(); c.arc(128, 128, 122, 0, Math.PI * 2); c.fill();
    c.strokeStyle = rim;
    c.lineWidth = 8;
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      c.strokeStyle = hand;
      c.lineWidth = i % 3 === 0 ? 7 : 3;
      c.beginPath();
      c.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
      c.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
      c.stroke();
    }
    c.fillStyle = hand;
    c.font = "bold 30px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("12", 128, 56);
    c.fillText("3", 200, 128);
    c.fillText("6", 128, 200);
    c.fillText("9", 56, 128);

    const hAng = ((hh + mm / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAng = (mm / 60) * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = hand;
    c.lineCap = "round";
    c.lineWidth = 10;
    c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(hAng) * 60, 128 + Math.sin(hAng) * 60); c.stroke();
    c.lineWidth = 6;
    c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(mAng) * 86, 128 + Math.sin(mAng) * 86); c.stroke();
    c.strokeStyle = secondCol;
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(128, 128); c.lineTo(186, 84); c.stroke();
    c.fillStyle = secondCol;
    c.beginPath(); c.arc(128, 128, 8, 0, Math.PI * 2); c.fill();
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
