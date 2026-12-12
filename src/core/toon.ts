// Non-hardcoded 2D cartoon character & comic FX engine (Canvas2D Pen API, 600x1000 design space, soles y=975).
// Supports: superellipse bean heads, patterned textiles (batik/scales/parang/stripes/dots), versatile hats/hair/glasses,
// multi-pose rigging (walk, stand, sit, crouch, kneel, fall), custom held-prop callbacks, and comic FX.
import { drawTextilePattern, TextilePattern } from "./textures";

export const INK = "#241726";
export const SKIN = "#ffe2c2";
export const SKIN_EDITORIAL = "#f0eae0";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type P2 = [number, number];
export type Build = "adult" | "stout" | "kid";
/** L123: who the character IS. Must match the voice model (`scripts/qa_cast_gender.mjs`). `female` renders feminine cues (lashes, blush, lips, earrings, visible hair) so a hat/build can never make her read male. */
export type Gender = "female" | "male";
export type HatKind = "none" | "hair" | "cap" | "peci" | "tophat" | "bonnet" | "helmet" | "headband" | "hijab" | "caping";
export type HairStyle = "short" | "wavy" | "bob" | "bun" | "sidepart" | "bald";
export type GlassesKind = "none" | "round" | "sunglasses" | "rect";

export type Outfit = {
  /** L123 — REQUIRED for every speaking hero (hero presets set it). Drives feminine/masculine cues + the voice-gender gate. */
  gender?: Gender;
  jacket: string;
  pants: string;
  boots: string;
  skin?: string;
  build?: Build;
  hat?: HatKind | null;
  hatCol?: string;
  hair?: string;
  hairStyle?: HairStyle;
  glasses?: GlassesKind;
  moustache?: string;
  stubble?: boolean;
  apron?: string;
  collar?: string;
  scarf?: string;
  dress?: string;
  belt?: string | null;
  buttons?: string;
  pattern?: TextilePattern;
  patternCol?: string;
};

export type HeldProp =
  | null
  | { kind: "hammer"; progress?: number }
  | { kind: "coffee" }
  | { kind: "phone" }
  | { kind: "money"; label?: string }
  | { kind: "scoop"; col?: string; angle?: number }
  | { kind: "net"; angle?: number; fishCount?: number }
  | { kind: "umbrella"; col?: string }
  | { kind: "lantern"; col?: string; lit?: boolean }
  | { kind: "basket"; col?: string }
  | { kind: "book"; col?: string }
  | { kind: "skewer" }
  | { kind: "bucket"; col?: string; tilt?: number; pouring?: boolean; wood?: boolean; water?: boolean }
  | { kind: "hose"; col?: string; spraying?: boolean }
  | { kind: "flashlight"; on?: boolean; angle?: number }
  | { kind: "megaphone"; col?: string; active?: boolean; angle?: number }
  | { kind: "mallet"; col?: string; swing?: number }
  | { kind: "broom"; col?: string; angle?: number }
  | { kind: "spatula"; angle?: number }
  | { kind: "plastic_bag"; col?: string; contents?: "fish" | "groceries" }
  | { kind: "tray"; col?: string }
  | { kind: "fishing_rod"; angle?: number }
  | { kind: "custom"; draw: (p: Pen, hx: number, hy: number, u: number) => void };

/** Canonical relative 2D prop proportions anchored to character head width (`100 * u`). */
export const CANONICAL_PROP_SCALE = {
  headWidthU: 100,
  umbrellaSpanU: 214, // >= 2.1x head width so rain canopies shelter head & shoulders naturally
  umbrellaShaftLenU: 175,
  lanternH: 30,
  bookW: 34,
} as const;

export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0;
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  clip(pts: P2[], fn: () => void) {
    const g = this.g;
    g.save(); this.path(pts, true); g.clip(); fn(); g.restore();
  }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "smug" | "tongue_focus" | "jaw_drop" | "eye_roll" | "excited";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
export type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";

export type SpokenWord = { word: string; s: number; e: number; speaker?: string; mood?: string };
export type SpeechCue = { speaking: boolean; mouth?: MouthK; headNodDeg: number; gestureWave?: number };

/**
 * Deterministic word/syllable lip-sync & speaking micro-choreography from words.json timestamps.
 * Pass `speaker` to isolate one character's dialogue lines; omit to react to any active word.
 *
 * L034 (ep07 root cause — mouth never matched dialogue): `world.ts` of
 * dangdut-tiga-kampung never called this at all, so every speaking character
 * kept its frozen per-shot `expr` mouth (grin/laugh/shock) while the voice
 * spoke. Two defects inside this function made the mismatch worse wherever
 * it WAS wired, fixed here at the root:
 *  1. Idle returned `mouth: undefined`, so call sites passing
 *     `mouthOverride: lip.mouth` fell back to the expr's mouth — an open
 *     grin/laugh frozen on the face during pauses and between words. Idle
 *     now always returns `mouth: "dash"` (lips closed), so a wired mouth is
 *     closed whenever its speaker is silent. Call sites that deliberately
 *     want the expr mouth while idle must keep passing
 *     `lip.speaking ? lip.mouth : undefined` (wrapped-akun pattern).
 *  2. Punctuation-only tokens (the standalone "—" in words.json) counted as
 *     speech and moved the mouth during a pause. Tokens with no alphanumeric
 *     content are now skipped entirely.
 * Timing source of truth: `words.json` as generated against the FINAL
 * voice.wav (ep07: last word ends 68.33 s, voice.wav 68.417 s) — never
 * re-derive timing from shot/beat tables or a stale words.json.
 */
export function speechLipAt(t: number, words: readonly SpokenWord[], speaker?: string): SpeechCue {
  if (!words.length) return { speaking: false, mouth: "dash", headNodDeg: 0 };
  // L119: if ANY word carries a speaker tag, untagged/foreign/narrator words MUST NOT animate another character's mouth.
  const hasTaggedSpeakers = speaker ? words.some((w) => typeof w.speaker === "string" && w.speaker.length > 0) : false;
  const active = words.find((w) => {
    if (speaker && (w.speaker ? w.speaker !== speaker : hasTaggedSpeakers)) return false;
    // L034: punctuation-only tokens ("—") are pauses, not speech.
    if (!w.word.replace(/[^a-z0-9]/gi, "")) return false;
    return t >= w.s - 0.02 && t <= w.e + 0.03;
  });
  if (!active) return { speaking: false, mouth: "dash", headNodDeg: 0 };

  const clean = active.word.toLowerCase().replace(/[^a-z0-9]/g, "");
  const dur = Math.max(0.08, active.e - active.s);
  const u = clamp((t - active.s) / dur, 0, 0.999);
  const vowels = clean.match(/[aiueo]/g) ?? [];
  const sylCount = Math.max(1, vowels.length, Math.ceil(dur / 0.13));
  const sylPos = u * sylCount;
  const sylIdx = Math.min(sylCount - 1, Math.floor(sylPos));
  const localPhase = sylPos - sylIdx;

  // Brief lip closure at consonant boundaries between syllables
  let m: MouthK = "smile";
  if (localPhase < 0.16 || localPhase > 0.88) {
    m = "dash";
  } else {
    const v = vowels[sylIdx % Math.max(1, vowels.length)] ?? "a";
    if (v === "o" || v === "u") m = localPhase > 0.35 && localPhase < 0.72 ? "o" : "O";
    else if (v === "a") m = active.mood === "intense" || active.mood === "hook" ? "O" : "grin";
    else if (v === "i" || v === "e") m = localPhase < 0.55 ? "teeth" : "smileWide";
    else m = "grin";
  }

  return {
    speaking: true,
    mouth: m,
    headNodDeg: Math.sin(t * 9.5) * 3.2,
    gestureWave: Math.sin(t * 7.2) * 0.45,
  };
}

const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  smug: { eye: ["lid", "slit"], brow: [2, -3], mouth: "smirk" },
  tongue_focus: { eye: ["lid", "lid"], brow: [2, -1], mouth: "lick" },
  jaw_drop: { eye: ["shock", "shock"], brow: [-8, -7], mouth: "O" },
  eye_roll: { eye: ["slit", "slit"], brow: [-4, -3], mouth: "dash" },
  excited: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
};

const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string, lookY = 0) => {
  const lx = x + look * 3 * u, ly = ey + lookY * 4 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ly, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ly, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ly - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ly, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ly + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

const drawGlasses = (p: Pen, kind: GlassesKind | undefined, fx: number, ey: number, ex: number, u: number, side: boolean) => {
  if (!kind || kind === "none") return;
  const drawLens = (lx: number) => {
    if (kind === "sunglasses") {
      p.poly(rrect(lx - 13 * u, ey - 9 * u, lx + 13 * u, ey + 9 * u, 5 * u), "#1a1822", 2.6 * u);
      p.stroke([[lx - 7 * u, ey - 5 * u], [lx + 1 * u, ey - 5 * u]], 2 * u, "rgba(255,255,255,0.45)");
    } else if (kind === "round") {
      p.ell(lx, ey, 12 * u, 12 * u, null, 2.8 * u);
    } else {
      p.poly(rrect(lx - 13 * u, ey - 8 * u, lx + 13 * u, ey + 8 * u, 3 * u), null, 2.8 * u);
    }
  };
  if (side) {
    drawLens(fx);
    p.stroke([[fx - 13 * u, ey], [fx - 34 * u, ey + 1 * u]], 2.4 * u);
  } else {
    drawLens(fx - ex);
    drawLens(fx + ex);
    p.stroke([[fx - ex + 12 * u, ey - 2 * u], [fx + ex - 12 * u, ey - 2 * u]], 2.6 * u);
  }
};

/** L123: female characters always get visible hair (never the bald-reading caping/bean) and a default hair colour. */
export const genderDefaults = (o: Outfit): Outfit => {
  if (o.gender !== "female") return o;
  const covered = o.hat === "hijab";
  return {
    ...o,
    hair: o.hair ?? "#2a211e",
    hairStyle: o.hairStyle ?? (covered ? undefined : "bun"),
    moustache: undefined,
    stubble: false,
  };
};

const ROUGE = "rgba(214,98,108,0.38)";
const LIP = "#c9546a";
/** Feminine face cues (front): lashes, blush, lips, earrings. Drawn BEFORE the mouth so the mouth line stays on top. */
const feminineFront = (p: Pen, cx: number, cy: number, W: number, facing: number, ex: number, ey: number, mx: number, my: number, u: number) => {
  const fx = cx + 7 * u * facing;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    for (const [dx, dy] of [[7, -2], [10, -7], [11, -12]]) p.stroke([[x + side * 7 * u, ey - 2 * u], [x + side * dx * u + side * 3 * u, ey + dy * u]], 2.2 * u);
    p.ell(x + side * 5 * u, cy + 12 * u, 9 * u, 5 * u, ROUGE, 0);
    p.dot(cx + side * 49 * u, cy + 10 * u, 3.4 * u, "#e2b43c");
  }
  p.ell(mx, my + 2.5 * u, 8 * u, 3.2 * u, LIP, 0);
};
const feminineSide = (p: Pen, hx: number, hy: number, ex: number, ey: number, mx: number, my: number, u: number) => {
  for (const [dx, dy] of [[5, -2], [9, -7], [10, -12]]) p.stroke([[ex + 5 * u, ey - 2 * u], [ex + dx * u + 3 * u, ey + dy * u]], 2.2 * u);
  p.ell(hx + 22 * u, hy + 13 * u, 8 * u, 4.5 * u, ROUGE, 0);
  p.dot(hx - 4 * u, hy + 10 * u, 3.4 * u, "#e2b43c");
  p.ell(mx, my + 2.5 * u, 6.5 * u, 3 * u, LIP, 0);
};

const faceFront = (
  p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number,
  brim: boolean, skin: string, o: Outfit, mouthOverride?: MouthK, lookDown = false,
) => {
  const u = W / 100, F = FACE[expr] ?? FACE.neutral, fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy + (lookDown ? 3.5 * u : 0);
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin, lookDown ? 1 : 0);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u + (lookDown ? 2 * u : 0);
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  drawGlasses(p, o.glasses, fx, ey, ex, u, false);
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (o.gender === "female") feminineFront(p, cx, cy, W, facing, ex, ey, mx, my, u);
  mouth(p, mouthOverride ?? F.mouth, mx, my, u);
  if (o.moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (o.build === "stout" ? 19 : 15) * u, cy + (o.build === "stout" ? 10.5 : 15) * u], o.build === "stout" ? 5.5 * u : 4.5 * u, 1.6 * u, o.moustache);
  if (o.stubble) {
    for (let i = 0; i < 18; i++) p.dot(cx + (rnd(i, 41) - 0.5) * 48 * u, cy + 16 * u + rnd(i, 42) * 18 * u, 1.4 * u, "#3b3230");
  }
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

const faceSide = (
  p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, o: Outfit,
  mouthOverride?: MouthK, lookDown = false,
) => {
  const u = W / 100, F = FACE[expr] ?? FACE.neutral, ex = hx + 27 * u, ey = hy + (lookDown ? 3.5 * u : 0);
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin, lookDown ? 1 : 0);
  drawGlasses(p, o.glasses, ex, ey, 0, u, true);
  const by = ey - (brim ? 17 : 20) * u + (lookDown ? 2 * u : 0), [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (o.gender === "female") feminineSide(p, hx, hy, ex, ey, hx + 33 * u, hy + 21 * u, u);
  mouth(p, mouthOverride ?? F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (o.moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (o.build === "stout" ? 11.5 : 16) * u], o.build === "stout" ? 5.5 * u : 4.5 * u, 1.6 * u, o.moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat === "bonnet") {
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
    p.shadedFill(bb, "#e9cf8f", mul("#e9cf8f", SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
  }
  if (o.hat === "hijab") {
    const hCol = o.hatCol ?? "#4b7b6b";
    const hb = blobPts(cx - (side ? 8 : 0) * (H.a / 50), hc + 0.14 * H.b, { ...H, a: H.a * 1.18, b: H.b * 1.32, asym: 0, egg: 0.22, seed: H.seed + 5 });
    p.shadedFill(hb, hCol, mul(hCol, SH_CLOTH), light, H.a * 1.18);
    p.inkRing(hb, ow * 0.9, thick);
  }
  if (o.hairStyle === "bun" && o.hat !== "hijab") {
    p.ell(cx - (side ? 42 : 0) * (H.a / 100), hc - H.b * 1.02, H.a * 0.28, H.a * 0.24, o.hair ?? "#2e2422", ow * 0.85);
  }
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  const hairCol = o.hair ?? "#2b2422";

  // Hair layer first (so hats/headbands sit naturally over hair)
  if (o.hairStyle !== "bald" && (o.hat === "hair" || o.hat === "none" || !o.hat || o.hat === "headband" || o.hat === "peci" || o.hat === "cap")) {
    const cut = crown + (o.hat === "cap" ? 0.30 : o.hairStyle === "bob" ? 0.52 : 0.40) * HH;
    const keep = (x: number, y: number) => y < cut || (side && x < cx - 6 * u && y < hc + 0.44 * H.b);
    const n = hp.length;
    const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)]
      .filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length >= 3) {
      if (o.hairStyle === "wavy" || o.hairStyle === "short" || !o.hairStyle) {
        const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
        for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
      }
      p.shadedFill(arc, hairCol, mul(hairCol, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const s = side ? -1 : facing || 1;
      p.stroke(
        [[cx + s * 10 * u, cut - 28 * u], [cx + s * 2 * u, cut - 14 * u]],
        1.1 * u,
        mix(hairCol, "#ffffff", 0.08),
      );
    }
  }

  if (o.hat === "peci") {
    const yb = crown + 0.22 * HH, ht = 0.44 * HH, wb = 0.36 * W, wt = 0.34 * W;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, o.hatCol ?? "#1f1d24", "#0e0d12", light, wt, 0.4);
    p.poly(body, null, ow);
    // Tapered hair sideburn inside temple contour (no gray protruding metal rectangles)
    if (!side) for (const s of [-1, 1]) taper(p, [cx + s * 40 * u, hc - 7 * u], [cx + s * 39 * u, hc + 9 * u], 3.5 * u, 1.5 * u, hairCol);
  } else if (o.hat === "cap") {
    const col = o.hatCol ?? "#d94b3d", cut = crown + 0.32 * HH, deg = (a * 180) / Math.PI;
    const capPts = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.05] as P2);
    if (capPts.length >= 3) {
      p.shadedFill(capPts, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(capPts, null, ow);
    }
    if (side) p.poly(R([[cx + 38 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 38 * u, cut + 6 * u]]), shade(col, 0.8), ow);
    else {
      const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
      p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = o.hatCol ?? "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "headband") {
    const yb = crown + 0.32 * HH;
    p.band(R([[cx - 0.46 * W, yb], [cx + 0.46 * W, yb]]), o.hatCol ?? "#e8e4d8", 6.5 * u, 2 * u);
  } else if (o.hat === "helmet") {
    const col = o.hatCol ?? "#4f6d46", cut = crown + 0.38 * HH;
    const pts = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.12, hc + (y - hc) * 1.12] as P2);
    if (pts.length >= 3) {
      p.shadedFill(pts, col, mul(col, SH_FELT), light, H.a * 1.1, 0.35);
      p.poly(pts, null, ow);
      p.dot(cx, crown + 0.22 * HH, 4.5 * u, "#eef2f6");
    }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, "#d6b46a");
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
  } else if (o.hat === "hijab") {
    const hCol = o.hatCol ?? "#4b7b6b";
    // Neat folded forehead band framing the face cleanly
    p.arc(cx, hc - 0.04 * HH, 0.54 * W, 0.52 * HH, 195, 345, 11 * u, hCol);
    p.arc(cx, hc - 0.04 * HH, 0.54 * W + 4.5 * u, 0.52 * HH + 4.5 * u, 195, 345, ow * 0.6);
  } else if (o.hat === "caping") {
    // Authentic Indonesian conical woven bamboo farmer hat (`caping`)
    const capCol = o.hatCol ?? "#c9a66b";
    const yb = crown + 0.24 * HH;
    const cone = R([[cx - 0.88 * W, yb + 4 * u], [cx, crown - 0.34 * HH], [cx + 0.88 * W, yb + 4 * u]]);
    p.shadedFill(cone, capCol, mul(capCol, SH_FELT), light, 0.88 * W, 0.38);
    p.poly(cone, null, ow);
    for (const f of [0.35, 0.65]) {
      p.stroke(R([[cx - 0.84 * W * f, yb - (1 - f) * 0.56 * HH], [cx + 0.84 * W * f, yb - (1 - f) * 0.56 * HH]]), 1.5 * u, shade(capCol, 0.72));
    }
    if (o.gender === "female") {
      // hair framing the face under the cone (a caping hides the crown, so without this she reads bald/male)
      if (side) p.ell(cx - 0.2 * W, hc + 0.06 * HH, 0.12 * W, 0.2 * HH, hairCol, ow);
      else for (const sgn of [-1, 1]) p.ell(cx + sgn * 0.5 * W, hc + 0.04 * HH, 0.045 * W, 0.17 * HH, hairCol, ow * 0.8);
    }
  }
};

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type ArmPose =
  | "idle"
  | "point"
  | "akimbo"
  | "arms_crossed"
  | "lean_work"
  | "two_hand_hold"
  | "gossip_whisper"
  | "shrug"
  | "head_scratch"
  | "hands_up_shock"
  | "facepalm"
  | "laugh_bounce"
  | "peek_lean";

export type FrontOpts = {
  phase?: number;
  expr?: Expr;
  mouthOverride?: MouthK;
  mode?: "walk" | "run" | "stand" | "sit" | "sit_chair" | "crouch" | "fall" | "kneel" | "ride_bike" | "ride_moto" | "sleep_lying" | "sleep_desk";
  look?: number;
  blink?: boolean | number;
  lift?: number;
  /** 2D prop welded directly to the character's hand/wrist pixel coordinates (v3.3 — zero floating 3D props!). */
  prop?: HeldProp;
  /** Outward left-leg kick-out while seated on motorbike (`0` = footrest, `1` = kicking air sideways; L120). */
  legKickLeft?: number;
  /** Shifts eyes/head downward (e.g. checking kickstand while riding/stopped; L120). */
  lookDown?: boolean;
  /** Which front hand holds `prop` (prevents duplicating single-hand props into both hands). */
  propHand?: "right" | "left" | "both";
  /** Draw floating comic "Zzz" sleep cue when sleeping (`sleep_lying` / `sleep_desk`). */
  zzz?: boolean;
  /** Organic squash & stretch impulse (`-0.2` squat .. `+0.2` stretched bounce on shock/jump/laugh). */
  squash?: number;
  tilt?: number;
  headTilt?: number;
  wave?: number;
  armPose?: ArmPose;
  /** Continuous time/breath value (s) driving subtle organic idle breathing so listeners never freeze. */
  breath?: number;
  light?: number;
  facing?: -1 | 0 | 1;
  seed?: number;
  shockLines?: boolean;
  editorial?: boolean;
  outlineScale?: number;
};

/**
 * Mid-sentence acting beat helper (v3.3): transitions a speaking character cleanly across poses
 * every `<= 2.0s` AND returns smooth ease-out `blend` (0..1) + subtle `headBump` impulse so poses
 * feel organically cushioned instead of snapping abruptly in 1 frame!
 */
export const poseAtBeat = (
  t: number,
  shotStartSec: number,
  steps: Array<{ afterSec: number; pose: ArmPose; expr?: Expr }>,
  fallback: ArmPose = "idle",
): { pose: ArmPose; expr?: Expr; blend: number; squash: number } => {
  const dt = Math.max(0, t - shotStartSec);
  let cur: { afterSec: number; pose: ArmPose; expr?: Expr } = { afterSec: 0, pose: fallback };
  for (const s of steps) {
    if (dt >= s.afterSec) cur = s;
  }
  const since = Math.max(0, dt - cur.afterSec);
  const blend = clamp(since / 0.24, 0, 1);
  // Brief elastic settle pulse right when entering a new acting gesture (zero stiffness!)
  const squash = since < 0.28 ? Math.sin((since / 0.28) * Math.PI) * 0.055 : 0;
  return { pose: cur.pose, expr: cur.expr, blend, squash };
};

export type ExprStep = { afterSec: number; expr: Expr };

/**
 * Per-beat expression resolver (v3.3.1, L034): the face counterpart of `poseAtBeat`.
 * Returns the last step whose `afterSec` has passed (deterministic, shot-relative time),
 * so eyes/brows/mouth change WITH the acting beat instead of staying frozen at one
 * per-shot constant. Steps switch hard at the beat boundary — same grammar as the
 * repo's hard cuts (`xfade: 0`); there is no morph/blendshape crossfade because faces
 * are Canvas2D pen drawings, not meshes (see L034). Default fallback is `neutral`,
 * and episodes that never call this render exactly as before (FACE table untouched).
 * The caller's actor `key` MUST include the resolved expr (like `makeHero` does) or
 * the Pool serves the stale cached face.
 */
export const exprAtBeat = (
  t: number,
  shotStartSec: number,
  steps: ExprStep[],
  fallback: Expr = "neutral",
): Expr => {
  const dt = Math.max(0, t - shotStartSec);
  let cur: Expr = fallback;
  for (const s of steps) {
    if (dt >= s.afterSec) cur = s.expr;
  }
  return cur;
};

/**
 * Dialogue-driven expression (v3.3.1, L034): `speaking` expr while this speaker's
 * words are active in `words.json`, `idle` expr otherwise. Generalizes the hand-rolled
 * `speechLipAt(...).speaking ? ... : ...` ternary previously inlined per episode.
 * NOTE: this swaps eyes/brows/base mouth only — while speaking, ALSO pass
 * `speechLipAt(t, words, speaker).mouth` as `mouthOverride` so the mouth itself
 * follows syllables instead of sitting on the base `FACE[expr].mouth`.
 */
export const speakingExpr = (
  t: number,
  words: readonly SpokenWord[],
  speaker: string,
  speaking: Expr,
  idle: Expr = "neutral",
): Expr => (speechLipAt(t, words, speaker).speaking ? speaking : idle);

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

const drawHeldProp = (p: Pen, prop: HeldProp, hx: number, hy: number, u: number) => {
  if (!prop) return;
  if (prop.kind === "hammer") {
    const ang = rad(-70 + 105 * clamp(prop.progress ?? 0.5, 0, 1));
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
    p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
  } else if (prop.kind === "coffee") {
    p.poly(rrect(hx - 10 * u, hy - 18 * u, hx + 10 * u, hy + 6 * u, 3 * u), "#b87a52", 2.2 * u);
    p.ell(hx, hy - 16 * u, 8 * u, 2.8 * u, "#3b2316", 1.2 * u);
    p.arc(hx + 10 * u, hy - 6 * u, 5 * u, 6 * u, -90, 90, 2.4 * u);
  } else if (prop.kind === "umbrella") {
    // Canonical wide dome canopy centered high above head (>= 2.1x head width, never smaller than skull)
    const col = prop.col ?? "#375b78";
    const spanHalf = CANONICAL_PROP_SCALE.umbrellaSpanU * 0.5;
    const shaft = CANONICAL_PROP_SCALE.umbrellaShaftLenU;
    const tx = hx - 22 * u;
    const ty = hy - shaft * u;
    p.band([[hx, hy + 10 * u], [tx, ty - 14 * u]], "#5c422c", 3.6 * u, 1.4 * u, "round");
    // Curved umbrella canopy arch + scalloped lower panels
    const domePts: P2[] = [];
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const a = Math.PI - f * Math.PI;
      domePts.push([tx + Math.cos(a) * spanHalf * u, ty + 28 * u - Math.sin(a) * 52 * u]);
    }
    p.poly(domePts, col, 2.6 * u);
    for (const rx of [-0.45, 0, 0.45]) {
      p.stroke([[tx, ty - 24 * u], [tx + rx * spanHalf * u, ty + 27 * u]], 1.6 * u, shade(col, 0.65));
    }
  } else if (prop.kind === "book") {
    const col = prop.col ?? "#3d6b58";
    p.poly(rrect(hx - 14 * u, hy - 16 * u, hx + 18 * u, hy + 10 * u, 2 * u), col, 2.2 * u);
    p.poly(rrect(hx - 11 * u, hy - 14 * u, hx + 15 * u, hy + 6 * u, 1 * u), "#d8cfb8", 1.2 * u);
  } else if (prop.kind === "skewer") {
    p.band([[hx, hy + 6 * u], [hx + 34 * u, hy - 34 * u]], "#785333", 2.6 * u, 1.0 * u, "round");
    p.dot(hx + 28 * u, hy - 28 * u, 7.5 * u, "#c97a46");
    p.dot(hx + 34 * u, hy - 34 * u, 5.5 * u, "#d49a52");
  } else if (prop.kind === "lantern") {
    const col = prop.col ?? "#785130";
    const lit = prop.lit !== false;
    // Authentic carved Indonesian wooden lantern hanging naturally from fist `(hx, hy)`
    p.arc(hx + 2 * u, hy + 8 * u, 11 * u, 10 * u, 180, 360, 2.6 * u);
    p.poly(rrect(hx - 12 * u, hy + 14 * u, hx + 16 * u, hy + 20 * u, 2 * u), shade(col, 0.8), 2.0 * u);
    p.poly(rrect(hx - 10 * u, hy + 20 * u, hx + 14 * u, hy + 48 * u, 2 * u), lit ? "#ffdf96" : "#b8b0a0", 2.2 * u);
    // Wooden vertical frame mullions
    p.stroke([[hx - 10 * u, hy + 20 * u], [hx - 10 * u, hy + 48 * u]], 3.2 * u, col);
    p.stroke([[hx + 14 * u, hy + 20 * u], [hx + 14 * u, hy + 48 * u]], 3.2 * u, col);
    p.poly(rrect(hx - 13 * u, hy + 46 * u, hx + 17 * u, hy + 52 * u, 2 * u), shade(col, 0.8), 2.0 * u);
    if (lit) {
      p.ell(hx + 2 * u, hy + 34 * u, 6.5 * u, 9.5 * u, "#fff7d6", 0);
      p.ell(hx + 2 * u, hy + 34 * u, 20 * u, 20 * u, "rgba(255,214,122,0.22)", 0);
    }
  } else if (prop.kind === "basket") {
    const col = prop.col ?? "#9e7646";
    p.poly([[hx - 18 * u, hy], [hx + 22 * u, hy], [hx + 16 * u, hy + 26 * u], [hx - 12 * u, hy + 26 * u]], col, 2.2 * u);
    p.arc(hx + 2 * u, hy, 14 * u, 13 * u, 180, 360, 2.6 * u);
  } else if (prop.kind === "phone") {
    p.poly(rrect(hx - 8 * u, hy - 22 * u, hx + 8 * u, hy + 4 * u, 3 * u), "#2a2d36", 2.2 * u);
    p.poly(rrect(hx - 6 * u, hy - 19 * u, hx + 6 * u, hy + 1 * u, 2 * u), "#8cd3ff", 0);
  } else if (prop.kind === "money") {
    for (let k = -1; k <= 1; k++) {
      const fan = rotPts(rrect(hx - 6 * u, hy - 46 * u, hx + 24 * u, hy - 4 * u, 3 * u), rad(k * 16), hx, hy);
      p.poly(fan, "#ef6f7a", 2.4 * u);
    }
  } else if (prop.kind === "scoop") {
    const ang = rad(prop.angle ?? 25);
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rh([[hx - 4 * u, hy + 4 * u], [hx + 34 * u, hy + 4 * u]]), prop.col ?? "#e84894", 4 * u, 1.5 * u, "round");
    p.poly(Rh([[hx + 32 * u, hy - 10 * u], [hx + 58 * u, hy - 10 * u], [hx + 54 * u, hy + 24 * u], [hx + 36 * u, hy + 24 * u]]), prop.col ?? "#e84894", 2.4 * u);
  } else if (prop.kind === "net") {
    const ang = rad(prop.angle ?? 15);
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rh([[hx - 14 * u, hy + 6 * u], [hx + 36 * u, hy - 12 * u]]), "#8c6642", 4 * u, 1.5 * u, "round");
    const [nx, ny] = Rh([[hx + 56 * u, hy - 18 * u]])[0];
    p.ell(nx, ny, 24 * u, 11 * u, "rgba(210,232,244,0.35)", 2.5 * u, 0, 360, prop.angle ?? 15);
  } else if (prop.kind === "bucket") {
    const col = prop.col ?? (prop.wood ? "#7d5330" : "#2e6b8a");
    const ang = rad(prop.tilt ?? 8);
    const Rb = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    // Wire handle looped cleanly directly through fist `(hx, hy)`!
    p.arc(hx + 2 * u, hy + 12 * u, 16 * u, 14 * u, 185, 355, 2.6 * u);
    p.poly(
      Rb([
        [hx - 16 * u, hy + 14 * u],
        [hx + 20 * u, hy + 14 * u],
        [hx + 15 * u, hy + 48 * u],
        [hx - 11 * u, hy + 48 * u],
      ]),
      col,
      2.4 * u,
    );
    if (prop.wood) {
      // Wooden stave seams + dual forged iron hoops!
      for (const sx of [-5, 2, 9]) {
        p.stroke(Rb([[hx + sx * u, hy + 15 * u], [hx + (sx * 0.85) * u, hy + 47 * u]]), 1.5 * u, shade(col, 0.65));
      }
      p.band(Rb([[hx - 16 * u, hy + 21 * u], [hx + 19 * u, hy + 21 * u]]), "#3c3e42", 3.4 * u, 1.2 * u);
      p.band(Rb([[hx - 13 * u, hy + 40 * u], [hx + 16 * u, hy + 40 * u]]), "#3c3e42", 3.4 * u, 1.2 * u);
    } else {
      p.band(Rb([[hx - 17 * u, hy + 14 * u], [hx + 21 * u, hy + 14 * u]]), "#d4d8dc", 4 * u, 1.4 * u);
    }
    if (prop.water) {
      p.ell(hx + 2 * u, hy + 15 * u, 15 * u, 3.6 * u, "#66b8e0", 1.2 * u);
    }
    if (prop.pouring) {
      const sp = Rb([
        [hx + 18 * u, hy + 16 * u],
        [hx + 44 * u, hy + 24 * u],
        [hx + 58 * u, hy + 54 * u],
        [hx + 42 * u, hy + 58 * u],
        [hx + 28 * u, hy + 32 * u],
      ]);
      p.poly(sp, "rgba(154,218,248,0.85)", 1.6 * u);
    }
  } else if (prop.kind === "megaphone") {
    const col = prop.col ?? "#e3dfd2";
    const ang = rad(prop.angle ?? -12);
    const Rm = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    // Pistol grip welded to hand + speaker rear cap + flared megaphone cone + optional subtle sound arcs!
    p.band(Rm([[hx, hy + 12 * u], [hx + 4 * u, hy - 4 * u]]), "#32363d", 5.5 * u, 1.6 * u, "round");
    p.poly(Rm([[hx - 12 * u, hy - 14 * u], [hx + 10 * u, hy - 14 * u], [hx + 10 * u, hy + 2 * u], [hx - 12 * u, hy + 2 * u]]), "#c94336", 2.2 * u);
    p.poly(Rm([[hx + 8 * u, hy - 15 * u], [hx + 42 * u, hy - 28 * u], [hx + 42 * u, hy + 16 * u], [hx + 8 * u, hy + 3 * u]]), col, 2.4 * u);
    p.ell(Rm([[hx + 42 * u, hy - 6 * u]])[0][0], Rm([[hx + 42 * u, hy - 6 * u]])[0][1], 5 * u, 21 * u, "#2e3138", 2.0 * u, 0, 360, prop.angle ?? -12);
    if (prop.active) {
      for (const r of [14, 24]) {
        p.arc(hx + 48 * u, hy - 10 * u, r * u, r * 1.15 * u, -45, 45, 2.8 * u, "#ffd970");
      }
    }
  } else if (prop.kind === "mallet") {
    const ang = rad(prop.swing ?? -28);
    const Rm = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rm([[hx - 4 * u, hy + 10 * u], [hx + 2 * u, hy - 34 * u]]), "#6e4928", 4.6 * u, 1.4 * u, "round");
    p.poly(Rm(rrect(hx - 8 * u, hy - 46 * u, hx + 14 * u, hy - 32 * u, 3 * u)), prop.col ?? "#9e7342", 2.2 * u);
  } else if (prop.kind === "broom") {
    const ang = rad(prop.angle ?? 16);
    const Rb = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rb([[hx, hy - 44 * u], [hx, hy + 56 * u]]), "#8a623c", 4.0 * u, 1.3 * u, "round");
    p.poly(Rb([[hx - 10 * u, hy + 54 * u], [hx + 10 * u, hy + 54 * u], [hx + 20 * u, hy + 88 * u], [hx - 20 * u, hy + 88 * u]]), prop.col ?? "#b89658", 2.2 * u);
  } else if (prop.kind === "spatula") {
    const ang = rad(prop.angle ?? -22);
    const Rs = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rs([[hx - 4 * u, hy + 8 * u], [hx + 34 * u, hy - 22 * u]]), "#8a929a", 3.2 * u, 1.1 * u, "round");
    p.poly(Rs([[hx + 30 * u, hy - 26 * u], [hx + 48 * u, hy - 34 * u], [hx + 52 * u, hy - 20 * u], [hx + 34 * u, hy - 14 * u]]), "#b8c0c8", 2.0 * u);
  } else if (prop.kind === "plastic_bag") {
    const col = prop.col ?? "rgba(225,240,250,0.72)";
    p.arc(hx, hy + 10 * u, 10 * u, 10 * u, 180, 360, 2.2 * u);
    p.poly([[hx - 14 * u, hy + 12 * u], [hx + 14 * u, hy + 12 * u], [hx + 20 * u, hy + 44 * u], [hx - 20 * u, hy + 44 * u]], col, 2.2 * u);
    if (prop.contents === "fish") {
      p.ell(hx - 4 * u, hy + 34 * u, 6 * u, 3.5 * u, "#f29a38", 1.2 * u);
      p.ell(hx + 7 * u, hy + 31 * u, 5 * u, 3 * u, "#3ea8e8", 1.2 * u);
    } else {
      p.ell(hx - 4 * u, hy + 34 * u, 7 * u, 5 * u, "#5e8f48", 1.2 * u);
      p.ell(hx + 6 * u, hy + 33 * u, 6 * u, 4.5 * u, "#d46a3a", 1.2 * u);
    }
  } else if (prop.kind === "tray") {
    const col = prop.col ?? "#825c39";
    p.poly([[hx - 26 * u, hy - 2 * u], [hx + 30 * u, hy - 2 * u], [hx + 24 * u, hy + 6 * u], [hx - 20 * u, hy + 6 * u]], col, 2.2 * u);
    p.poly(rrect(hx - 12 * u, hy - 18 * u, hx + 2 * u, hy - 2 * u, 2 * u), "#d8cfc0", 1.8 * u);
    p.poly(rrect(hx + 8 * u, hy - 15 * u, hx + 20 * u, hy - 2 * u, 2 * u), "#c28642", 1.8 * u);
  } else if (prop.kind === "fishing_rod") {
    const ang = rad(prop.angle ?? -28);
    const Rr = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    const tip = Rr([[hx + 95 * u, hy - 55 * u]])[0];
    p.band(Rr([[hx - 8 * u, hy + 8 * u], [hx + 95 * u, hy - 55 * u]]), "#9c7c44", 3.4 * u, 1.2 * u, "round");
    p.stroke([tip, [tip[0], tip[1] + 95 * u]], 1.4 * u, "rgba(235,242,248,0.8)");
  } else if (prop.kind === "hose") {
    const col = prop.col ?? "#3d8553";
    p.band([[hx - 22 * u, hy + 26 * u], [hx - 4 * u, hy + 10 * u], [hx + 22 * u, hy - 2 * u]], col, 5.5 * u, 1.8 * u, "round");
    p.poly(rrect(hx + 18 * u, hy - 7 * u, hx + 30 * u, hy + 3 * u, 2 * u), "#d4a638", 1.8 * u);
    if (prop.spraying) {
      p.poly(
        [
          [hx + 30 * u, hy - 2 * u],
          [hx + 78 * u, hy - 14 * u],
          [hx + 84 * u, hy + 14 * u],
        ],
        "rgba(166,226,252,0.75)",
        1.4 * u,
      );
    }
  } else if (prop.kind === "flashlight") {
    const ang = rad(prop.angle ?? -8);
    const Rf = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.poly(Rf(rrect(hx - 8 * u, hy - 6 * u, hx + 24 * u, hy + 6 * u, 3 * u)), "#2b2f38", 2.2 * u);
    p.poly(Rf([[hx + 22 * u, hy - 9 * u], [hx + 30 * u, hy - 11 * u], [hx + 30 * u, hy + 11 * u], [hx + 22 * u, hy + 9 * u]]), "#c9a342", 2.0 * u);
    if (prop.on !== false) {
      p.poly(
        Rf([
          [hx + 30 * u, hy - 10 * u],
          [hx + 108 * u, hy - 34 * u],
          [hx + 108 * u, hy + 34 * u],
          [hx + 30 * u, hy + 10 * u],
        ]),
        "rgba(255,238,168,0.34)",
        0,
      );
    }
  } else if (prop.kind === "custom") {
    prop.draw(p, hx, hy, u);
  }
  p.dot(hx, hy, 5.5 * u);
};

/** Continuous organic breathing & micro-gesture idle so standing/listening characters never freeze dead. */
export const idleBreath = (t: number, seed = 1) => {
  const b = Math.sin(t * 2.15 + seed * 1.7);
  const s = Math.sin(t * 0.95 + seed * 3.1);
  return {
    breath: t,
    headTilt: Math.round((b * 1.8 + s * 1.4) * 10) / 10,
    tilt: Math.round(s * 1.3 * 10) / 10,
    keyBucket: Math.round(t * 6), // 6 Hz smooth micro-life updates without canvas pool thrash
  };
};

// [RIDER_GRIP] (L-MUS-009) — handlebar grip anchors in the 600x1000 rider
// canvas. Derived from createMotorbikeRig (src/core/vehicles.ts:385-390):
// grip tube spans rig-local x ±(0.27..0.37), y ≈ 1.02, z ≈ -0.24..-0.30
// inside steerGroup (frontZ 0.68) → grip ≈ (±0.32, 1.02, 0.41) vs the seat
// anchor (0, 0.16, -0.26). Canvas scale SU = 0.00216 m/px (src/core/cast.ts),
// soles y = 975 = ground, so the grip sits at canvas y ≈ 975 - 1.02/0.00216
// ≈ 503 and x = 300 ± 0.32/0.00216 ≈ 300 ± 148 — just below chin height,
// just outside the shoulders. A riding hand anywhere else reads as
// "no-hands freestyle" (mau-uduk-gak S10 f601/655/708, S2 f59: hands at hip
// height, ~25 cm below the grips). The grip is a WORLD anchor, so these
// constants are build-independent; only the elbow is figure-relative
// (midpoint shoulder→grip). Side view: the grip is 0.68 m ahead of the seat
// = 315 px past centre (x ≈ 615, off the 600-wide canvas), so the hand
// clamps to the canvas edge (585) — still visibly ON the bar.
// Gate: scripts/qa_rider_grip.mjs replays the real draw calls and asserts
// every riding wrist lands in the grip window.
export const RIDE_GRIP_HALF_X = 148; // 0.32 m / 0.00216 m/px
export const RIDE_GRIP_Y = 503; // 975 - 1.02 m / 0.00216 m/px
export const RIDE_GRIP_SIDE_X = 585; // 300 + 0.68 m / 0.00216 m/px, clamped to the canvas edge
/** Elbow midway between shoulder and grip hand (the curve bows it slightly). */
export const gripElbow = (S: P2, ha: P2): P2 => [(S[0] + ha[0]) / 2, (S[1] + ha[1]) / 2];

export const bodyFront = (p: Pen, outfit: Outfit, opts: FrontOpts = {}) => {
  const o = genderDefaults(outfit);
  const {
    phase = 0, expr = "neutral", mouthOverride, mode = "stand", look = 0, blink = false, lift = 55, prop = null,
    propHand = "right", zzz = false, squash = 0,
    tilt = 0, headTilt = 0, wave, armPose = "idle", breath, light = DEF_LIGHT, facing = 0, seed = 1, shockLines = false,
    editorial = false, outlineScale, legKickLeft, lookDown = false,
  } = opts;
  const olK = outlineScale ?? (editorial ? 0.56 : 1.0);
  p.ol = 12 * olK;
  const sq = clamp(squash, -0.22, 0.22);
  if (Math.abs(sq) > 0.002) {
    p.g.save();
    p.g.translate(300, 975);
    p.g.scale(1 - sq * 0.6, 1 + sq);
    p.g.translate(-300, -975);
  }
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? (editorial ? SKIN_EDITORIAL : SKIN), two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const riding = mode === "ride_bike" || mode === "ride_moto";
  const breathPulse = breath !== undefined ? Math.sin(breath * 2.2 + seed) : 0;
  const laughBounce = armPose === "laugh_bounce" ? Math.abs(Math.sin((breath ?? phase * 3) * 7.5)) * 16 * u : 0;

  // Dedicated horizontal bed-sleep / desk-slump modes (v3.2 — genuine readable sleep posture!)
  if (mode === "sleep_lying") {
    const thickS = thickAngle(light), owS = 5 * u * olK;
    const cy = 830 + breathPulse * 5 * u;
    const bx0 = 165, bx1 = 445;
    // Horizontal blanketed torso + folded blanket ridge
    const bodyPts = rrect(bx0, cy - 58 * u, bx1, cy + 56 * u, 36 * u);
    p.gradFill(bodyPts, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(bodyPts, owS, thickS);
    // Resting head on pillow (left side) with peacefully shut eyes
    const hx = 175, hy = cy - 18 * u;
    const hp = blobPts(hx, hy, { ...H, rot: -0.25 });
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, owS, thickS);
    hatOn(p, o, hp, H, hx, hy, light, seed, 0, false);
    faceFront(p, hx, hy, W, "smile_closed", 0, 0, 1, false, skin, o, "dash");
    if (zzz) {
      const g = p.g;
      g.save();
      g.fillStyle = "#eef4ff";
      g.strokeStyle = INK;
      g.lineWidth = 4 * u;
      g.font = `900 ${Math.round(32 * u)}px 'Inter', sans-serif`;
      const drift = ((breath ?? 0) * 18) % 24;
      for (const [dx, dy, sc, ch] of [[52, -75 - drift, 0.72, "z"], [82, -118 - drift, 0.92, "Z"], [118, -165 - drift, 1.15, "Z"]] as const) {
        g.save();
        g.translate(hx + dx * u, hy + dy * u);
        g.scale(sc, sc);
        g.strokeText(ch, 0, 0);
        g.fillText(ch, 0, 0);
        g.restore();
      }
      g.restore();
    }
    return;
  }

  const isDeskSleep = mode === "sleep_desk";
  const running = mode === "run";
  const bob =
    (running
      ? 0.044 * tall * Math.abs(Math.sin(two * phase))
      : mode === "walk"
        ? 0.018 * tall * Math.cos(2 * two * phase)
        : mode === "ride_bike"
          ? 0.012 * tall * Math.cos(2 * two * phase)
          : 0) +
    breathPulse * 3.2 * u -
    laughBounce;
  // STILLS FIX R1 (harbolnas S7 "sujud syukur" — checklist fail): the old
  // kneel drop (0.42*HH, ~0.18 m, near-straight legs) read as STANDING —
  // the staged mode:"kneel" + hands_up_shock never looked like a
  // prostration on screen. A real kneel drops the torso ~1.0*HH (head
  // ~1.15 m) with the knees ON the ground and feet tucked back.
  // Crouch keeps its old 0.42*HH drop; only the kneel path changes.
  const crouchDrop = mode === "kneel" ? 1.0 * HH : mode === "crouch" ? 0.42 * HH : isDeskSleep ? 0.52 * HH : riding ? 0.24 * HH : 0;
  // [SIT_CHAIR] 2026-12-12: mode "sit" = LESEHAN (pantat 0,2HH=0,095m).
  // Duduk kursi/bangku seat 0,45 WAJIB sit_chair: pantat 0,94HH=0,45m di
  // atas sole, kaki menapak sole. Kontrak angka: relasiKarakterObjek.ts.
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : mode === "sit_chair" ? sole - 0.94 * HH : sole - Bd.legs * HH + bob + crouchDrop;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u * olK;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u * (editorial ? 0.85 : 1), footW = 7.5 * u;

  p.rot = null;
  if (mode === "sit_chair") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 38 * u, torsoBot + 0.06 * HH], f: P2 = [300 + side * 40 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (riding) {
    const kick = mode === "ride_moto" ? clamp(legKickLeft ?? 0, 0, 1.3) : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const pedalUp = mode === "ride_bike" ? Math.sin(two * (phase + ph)) * 22 * u : 0;
      const h: P2 = [300 + side * 18 * u, hipY];
      if (side === -1 && kick > 0.02) {
        // L120: explicit outward left-leg kick past scooter deck (never teleport actor to "stand" mid-ride!)
        const k: P2 = [300 - (44 + 28 * kick) * u, hipY + (0.34 - 0.14 * kick) * HH];
        const f: P2 = [300 - (52 + 54 * kick) * u, sole - (20 - 6 * kick) * u];
        p.stroke(curve(h, k, f), legW, legCol);
        footStroke(p, [f[0] + 6 * u, f[1] - 2 * u], [f[0] - 11 * u, f[1] + 2 * u], footW, footCol);
        if (kick > 0.25) {
          p.stroke([[f[0] + 26 * u, f[1] + 10 * u], [f[0] + 4 * u, f[1] + 13 * u], [f[0] - 14 * u, f[1] + 9 * u]], 2.2 * u, "rgba(255,244,210,0.75)");
        }
      } else {
        const k: P2 = [300 + side * 38 * u, hipY + 0.34 * HH - pedalUp * 0.65];
        const f: P2 = [300 + side * 24 * u, sole - 22 * u - pedalUp];
        p.stroke(curve(h, k, f), legW, legCol);
        footStroke(p, [f[0] - side * 4 * u, f[1]], [f[0] + side * 11 * u, f[1] + u], footW, footCol);
      }
    }
  } else if (mode === "crouch") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 14 * u, hipY], k: P2 = [300 + side * 28 * u, hipY - 0.06 * HH], f: P2 = [300 + side * 22 * u, sole - 4 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 3 * u, f[1]], [f[0] + side * 13 * u, f[1]], footW, footCol);
    }
  } else if (mode === "kneel") {
    // STILLS FIX R1: knees ON the ground, feet tucked under — the old
    // shared crouch leg (knee above the hip, near-straight) read as
    // standing. Hip sits low (crouchDrop 1.0*HH), knee forward at ground
    // level, foot flat under the knee.
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 14 * u, hipY], k: P2 = [300 + side * 30 * u, sole - 0.12 * HH], f: P2 = [300 + side * 26 * u, sole - 4 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 3 * u, f[1]], [f[0] + side * 13 * u, f[1]], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = running ? lift * 1.15 : mode === "walk" ? lift * 0.65 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const sVal = Math.sin(two * (phase + ph));
      const up = Math.max(0, sVal) * L;
      // [WALK_STRIDE_ZERO] root fix 2026-12-11 (MUS, Ep2 tasbih-yang-buram):
      // walk branch was 0 — the foot only lifted, never swung forward, so
      // every walk read as a shuffle (qa_text_checks FAILs every episode
      // unconditionally). Walk gets half the run amplitude (12u vs 24u,
      // same phase as the lift: lift walk = 0.65x run, stride walk = 0.5x
      // run) — a clear forward swing, not a shuffle, not a run.
      const strideX = running ? Math.cos(two * (phase + ph)) * 24 * u : mode === "walk" ? Math.cos(two * (phase + ph)) * 12 * u : 0;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u + strideX, fy = sole - 4 * u - up;
      const kneeBend = running ? 18 * u + up * 0.35 : 1.5 * u + up * 0.16;
      const k: P2 = [(hx + fx) / 2 + side * kneeBend, (hipY + fy) / 2 - up * (running ? 0.22 : 0.08)];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + (running ? -up * 0.08 : 0.5 * u)], footW, footCol);
      if (running && sVal < -0.55) {
        p.ell(fx - side * 14 * u, sole - 6 * u, 11 * u, 5 * u, "rgba(225,214,192,0.45)", 0);
      }
    }
  }

  const sway = running ? 3.2 * Math.sin(two * phase) : mode === "walk" ? 1.2 * Math.sin(two * phase) : 0;
  const poseLean = armPose === "lean_work" ? (facing || 1) * 20 : armPose === "peek_lean" ? (facing || 1) * 14 : running ? (facing || 1) * 10 : 0;
  const A = tilt + sway + poseLean + breathPulse * 0.9;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "sit_chair" && mode !== "fall";
  const T: Blob = {
    a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
    nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "walk" ? Math.sin(two * phase) : 0;
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  // [TOON_SIT_SHOCK_PRIORITY] L-MUS-024: explicit hands_up_shock must win over sit — the sit
  // branch used to swallow it, so arms hung during a seated shock/trip (S9 ini-pernah-terjadi).
  // [TOON_SIT_POSE_PRIORITY] 2026-12-11 (MUS, Ep6 lampu-pos-ronda pre-viz R2): the same swallow
  // ate arms_crossed / shrug / two_hand_hold in sit mode — S10 Adi duduk "arms_crossed" tampil
  // dada polos biru (lengan gantung front:false tertutup torso), S15 two_hand_hold + S21 shrug
  // tidak terbaca sama sekali. [ACTING_VARIETY] menghitung string pose di world.ts, jadi gate
  // PASS sementara piksel tidak berubah — pose ekspresif harus jatuh ke cabang berdirinya
  // (geometri sama, chin/HH sudah sit-aware). Blast radius: hanya sit + 3 pose ini (Ep2
  // S19/S20/S21/S29 pose-nya kneel/stand, bukan sit — tidak berubah).
  if ((mode === "sit" || mode === "sit_chair") && armPose !== "hands_up_shock" && armPose !== "arms_crossed" && armPose !== "shrug" && armPose !== "two_hand_hold") {
    for (const side of [-1, 1]) {
      // [SIT_PROP] root fix 2026-12-11 (MUS, Ep2 tasbih-yang-buram):
      // a sitting character holding a HeldProp must SHOW it. Before,
      // both sit arms were front:false, and drawHeldProp runs ONLY for
      // front arms — so S6/S7/S13 HeldProps (tasbih, amplop) were
      // silently NEVER drawn (stills s_330/s_361/s_391: suara bilang
      // "Ini tasbihnya" tapi video hanya wajah Adi, tanpa tasbih).
      // The prop hand mirrors the generic standing prop arm below
      // (raised forward at chest level, front:true); the other hand
      // keeps hanging. Blast radius: only episodes staging sit +
      // real HeldProp are affected (grep: only tasbih-yang-buram does)
      // and for them this is the fix, not a break — the prop was
      // staged to be shown.
      const isPropHand =
        prop !== null &&
        (propHand === "both" ||
          (propHand === "left" && side === -1) ||
          (propHand === "right" && side === 1));
      if (isPropHand) {
        const S = sh(side);
        arms.push({ pts: [S, [tcx + side * (1.12 * T.a + 8 * u), S[1] + 0.36 * HH], [tcx + side * (0.92 * T.a + 14 * u), S[1] + 0.5 * HH]], front: true });
      } else {
        arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
      }
    }
  } else if (riding) {
    if (armPose === "hands_up_shock") {
      for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.18 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.28 * T.a + 22 * u), sh(side)[1] - 0.68 * HH]], front: true });
    } else if (wave !== undefined || armPose === "point" || armPose === "shrug" || armPose === "facepalm") {
      // [RIDER_GRIP] L-MUS-009: the gesturing hand waves/points, the OTHER hand stays on the grip.
      const Sg = sh(-1);
      const hag: P2 = [tcx - RIDE_GRIP_HALF_X, RIDE_GRIP_Y];
      arms.push({ pts: [Sg, gripElbow(Sg, hag), hag], front: true });
      const S1 = sh(1);
      if (wave !== undefined) {
        arms.push({ pts: [S1, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S1[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S1[1] - 0.6 * HH]], front: true });
      } else if (armPose === "point") {
        arms.push({ pts: [S1, [tcx + 1.35 * T.a + 12 * u, S1[1] + 0.04 * HH], [tcx + 1.75 * T.a + 26 * u, S1[1] - 0.1 * HH]], front: true });
      } else if (armPose === "facepalm") {
        arms.push({ pts: [S1, [tcx + 1.15 * T.a, chin + 0.15 * HH], [tcx + 0.08 * H.a, hc + 0.05 * H.b]], front: true });
      } else {
        arms.push({ pts: [S1, [tcx + (1.28 * T.a + 8 * u), S1[1] + 0.26 * HH], [tcx + (1.42 * T.a + 18 * u), S1[1] - 0.08 * HH]], front: true });
      }
    } else {
      // [RIDER_GRIP] L-MUS-009: both hands ON the grips (was: dangling at hip height, ~25 cm below the grips).
      for (const side of [-1, 1]) {
        const S = sh(side);
        const ha: P2 = [tcx + side * RIDE_GRIP_HALF_X, RIDE_GRIP_Y];
        arms.push({ pts: [S, gripElbow(S, ha), ha], front: true });
      }
    }
  } else if (mode === "fall" || armPose === "hands_up_shock") {
    for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.18 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.28 * T.a + 22 * u), sh(side)[1] - 0.68 * HH]], front: true });
  } else if (armPose === "arms_crossed") {
    // Classic smug/stern folded arms across chest (just like Pak RT in Mancing di Got!)
    arms.push({ pts: [sh(-1), [tcx - 1.15 * T.a, chin + 0.55 * HH], [tcx + 0.38 * T.a, chin + 0.46 * HH]], front: true });
    arms.push({ pts: [sh(1), [tcx + 1.15 * T.a, chin + 0.55 * HH], [tcx - 0.38 * T.a, chin + 0.44 * HH]], front: true });
  } else if (armPose === "shrug") {
    for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.28 * T.a + 8 * u), sh(side)[1] + 0.26 * HH], [tcx + side * (1.42 * T.a + 18 * u), sh(side)[1] - 0.08 * HH]], front: true });
  } else if (armPose === "head_scratch") {
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [sh(1), [tcx + 1.35 * T.a + 10 * u, chin - 0.1 * HH], [tcx + 0.42 * H.a, hc - 0.38 * H.b]], front: true });
  } else if (armPose === "facepalm") {
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [sh(1), [tcx + 1.15 * T.a, chin + 0.15 * HH], [tcx + 0.08 * H.a, hc + 0.05 * H.b]], front: true });
  } else if (armPose === "gossip_whisper") {
    arms.push({ pts: [sh(-1), [tcx - 1.2 * T.a, chin + 0.44 * HH], [tcx - 0.8 * T.a, hipY]], front: true });
    arms.push({ pts: [sh(1), [tcx + 1.05 * T.a, chin + 0.2 * HH], [tcx + 0.28 * H.a, chin - 0.18 * H.b]], front: true });
  } else if (armPose === "two_hand_hold" || armPose === "lean_work") {
    const dir = facing || 1;
    const tx = tcx + dir * (1.15 * T.a + 18 * u);
    const ty = chin + 0.62 * HH;
    arms.push({ pts: [sh(-1), [tcx + dir * 0.4 * T.a, chin + 0.55 * HH], [tx - dir * 10 * u, ty]], front: true });
    arms.push({ pts: [sh(1), [tcx + dir * 0.9 * T.a, chin + 0.48 * HH], [tx, ty]], front: true });
  } else if (armPose === "laugh_bounce") {
    for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.24 * T.a + 8 * u), chin + 0.46 * HH], [tcx + side * (0.45 * T.a), chin + 0.68 * HH]], front: true });
  } else {
    arms.push(
      armPose === "akimbo"
        ? { pts: [sh(-1), [tcx - 1.25 * T.a, chin + 0.42 * HH], [tcx - 0.85 * T.a, hipY]], front: true }
        : { pts: hang(-1, -sw), front: false },
    );
    if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (armPose === "point") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.35 * T.a + 12 * u, S[1] + 0.04 * HH], [tcx + 1.75 * T.a + 26 * u, S[1] - 0.1 * HH]], front: true });
    } else if (prop) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.12 * T.a + 8 * u, S[1] + 0.36 * HH], [tcx + 0.92 * T.a + 14 * u, S[1] + 0.5 * HH]], front: true });
    } else if (armPose === "akimbo") {
      arms.push({ pts: [sh(1), [tcx + 1.25 * T.a, chin + 0.42 * HH], [tcx + 0.85 * T.a, hipY]], front: true });
    } else {
      arms.push({ pts: hang(1, sw), front: false });
    }
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  for (const a of arms) if (!a.front) drawArm(a);

  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    if (o.pattern && o.pattern !== "none") {
      p.clip(dp, () => drawTextilePattern(p.g, 300 - D.a, sole - 0.35 * HH - 2 * D.b, 2 * D.a, 2 * D.b, o.pattern!, o.patternCol));
    }
    p.inkRing(dp, ow, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.pattern && o.pattern !== "none") {
        drawTextilePattern(p.g, tcx - T.a, tcy - T.b, 2 * T.a, 2 * T.b, o.pattern, o.patternCol);
      }
      if (o.collar) {
        p.poly([[tcx - 16 * u, chin], [tcx + 16 * u, chin], [tcx, chin + 22 * u]], o.collar, 2 * u);
      }
      if (o.scarf) {
        // Iconic Indonesian shoulder sarung / towel draped around neck (`sarung kalung` / `handuk bahu`)
        p.band([[tcx - T.a * 0.55, chin + 4 * u], [tcx, chin + 18 * u], [tcx + T.a * 0.55, chin + 4 * u]], o.scarf, 12 * u, 2.2 * u, "round");
        p.poly(rrect(tcx + T.a * 0.24, chin + 12 * u, tcx + T.a * 0.58, chin + 0.56 * HH, 4 * u), o.scarf, 2.0 * u);
      }
      if (o.apron) {
        // Tailored shaded waist apron + slender straps (never a flat white unshaded torso block)
        const apPts = rrect(tcx - T.a * 0.72, chin + 0.44 * HH, tcx + T.a * 0.72, torsoBot + 0.04 * HH, 5 * u);
        p.gradFill(apPts, shade(o.apron, 0.92), mul(o.apron, SH_CLOTH), light);
        p.poly(apPts, null, 2.0 * u);
        p.band([[tcx - T.a * 0.78, chin + 0.44 * HH], [tcx + T.a * 0.78, chin + 0.44 * HH]], shade(o.apron, 0.78), 3.6 * u, 1.4 * u);
        p.poly(rrect(tcx - T.a * 0.35, chin + 0.56 * HH, tcx + T.a * 0.35, torsoBot - 0.14 * HH, 3 * u), shade(o.apron, 0.84), 1.4 * u);
      }
      if (o.belt) p.band([[tcx - T.a, torsoBot - 0.22 * HH], [tcx + T.a, torsoBot - 0.22 * HH]], o.belt, 5 * u, 1.5 * u);
      if (o.buttons) {
        for (let i = 0; i < 3; i++) {
          const y = chin + 0.22 * HH + i * 0.22 * HH;
          p.dot(tcx + 2 * u * facing, y, 2.6 * u, INK);
          p.dot(tcx + 2 * u * facing, y, 1.9 * u, o.buttons);
        }
      }
    });
    p.inkRing(tp, ow, thick);
  }

  const frontArms = arms.filter((a) => a.front);
  frontArms.forEach((a, idx) => {
    drawArm(a);
    const shouldHold =
      prop !== null &&
      (propHand === "both" ||
        (propHand === "left" && idx === 0) ||
        (propHand === "right" && idx === frontArms.length - 1));
    if (shouldHold) {
      drawHeldProp(p, prop, a.pts[2][0], a.pts[2][1], u);
    }
  });

  const downTilt = lookDown ? (facing < 0 ? -14 : 14) : 0;
  const Ah = A + (isDeskSleep ? 24 : headTilt + downTilt), [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  if (shockLines) {
    for (let i = 0; i < 7; i++) {
      const ang = rad(-155 + i * 22), r0 = H.a * 1.15, r1 = H.a * 1.42;
      p.stroke([[300 + Math.cos(ang) * r0, hc + Math.sin(ang) * r0], [300 + Math.cos(ang) * r1, hc + Math.sin(ang) * r1]], 4 * u, "#2e242a");
    }
  }
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, isDeskSleep ? hc + 0.22 * HH : hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, isDeskSleep ? hc + 0.22 * HH : hc, light, seed, facing, false);
  const brim = o.hat === "cap" || o.hat === "tophat" || o.hat === "peci";
  faceFront(p, 300, isDeskSleep ? hc + 0.22 * HH : hc, W, isDeskSleep ? "smile_closed" : expr, facing, look, isDeskSleep ? 1 : lid, brim, skin, o, isDeskSleep ? "dash" : mouthOverride, lookDown);
  p.rot = null;
  if ((isDeskSleep || zzz) && (zzz || isDeskSleep)) {
    const g = p.g;
    g.save();
    g.fillStyle = "#eef4ff";
    g.strokeStyle = INK;
    g.lineWidth = 4 * u;
    g.font = `900 ${Math.round(30 * u)}px 'Inter', sans-serif`;
    const drift = ((breath ?? 0) * 16) % 22;
    for (const [dx, dy, sc, ch] of [[72, -45 - drift, 0.72, "z"], [104, -90 - drift, 0.92, "Z"], [138, -138 - drift, 1.12, "Z"]] as const) {
      g.save();
      g.translate(300 + dx * u, hc + dy * u);
      g.scale(sc, sc);
      g.strokeText(ch, 0, 0);
      g.fillText(ch, 0, 0);
      g.restore();
    }
    g.restore();
  }
  if (Math.abs(sq) > 0.002) p.g.restore();
};

export type BackOpts = {
  phase?: number;
  mode?: "walk" | "run" | "stand" | "sit" | "ride_bike" | "ride_moto";
  armPose?: "idle" | "ride" | "point" | "megaphone_up" | "arms_up";
  /** 2D prop welded directly onto rear character hand (v3.3 — zero floating 3D buckets/lanterns when running away!). */
  prop?: HeldProp;
  propHand?: "right" | "left" | "both";
  breath?: number;
  tilt?: number;
  light?: number;
  seed?: number;
  editorial?: boolean;
  outlineScale?: number;
};

/**
 * Rear / Back-Facing 2D Character Rig (v3.3 — supports `run`, `hijab`/`caping`, & 2D-welded `HeldProp`!).
 * Use whenever a character walks/runs/rides AWAY from the camera (`-Z`) or faces a building away from camera.
 */
export const bodyBack = (p: Pen, outfit: Outfit, opts: BackOpts = {}) => {
  const o = genderDefaults(outfit);
  const {
    phase = 0, mode = "stand", armPose = "idle", prop = null, propHand = "right", breath, tilt = 0, light = DEF_LIGHT, seed = 1,
    editorial = false, outlineScale,
  } = opts;
  const olK = outlineScale ?? (editorial ? 0.56 : 1.0);
  p.ol = 12 * olK;
  const Bd = BUILD[o.build ?? "adult"], two = Math.PI * 2;
  const H = headBlob(seed, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const sole = 975, riding = mode === "ride_bike" || mode === "ride_moto", running = mode === "run";
  const bp = breath !== undefined ? Math.sin(breath * 2.2 + seed) : 0;
  const bob =
    (running
      ? 0.042 * (1 + Bd.torso + Bd.legs) * HH * Math.abs(Math.sin(two * phase))
      : mode === "walk"
        ? 0.018 * (1 + Bd.torso + Bd.legs) * HH * Math.cos(2 * two * phase)
        : 0) +
    bp * 3 * u;
  const crouchDrop = riding ? 0.24 * HH : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob + crouchDrop;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u * olK;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u * (editorial ? 0.85 : 1), footW = 7.5 * u;

  p.rot = null;
  if (riding) {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 22 * u, hipY];
      const k: P2 = [300 + side * 44 * u, hipY + 0.34 * HH];
      const f: P2 = [300 + side * 34 * u, sole - 26 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 6 * u, f[1]], [f[0] + side * 6 * u, f[1]], footW, footCol);
    }
  } else {
    const ph = mode === "walk" || running ? phase : 0;
    const liftAmp = running ? 36 * u : 22 * u;
    for (const [side, off] of [[-1, 0], [1, 0.5]] as const) {
      const rawS = mode === "walk" || running ? Math.sin(two * (ph + off)) : 0;
      const s = Math.max(0, rawS);
      const h: P2 = [300 + side * 14 * u, hipY];
      const k: P2 = [300 + side * (16 + (running ? s * 10 : 0)) * u, (hipY + sole) * 0.5 - s * liftAmp * 0.45];
      const f: P2 = [300 + side * 16 * u, sole - 4 * u - s * liftAmp];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - 8 * u, f[1]], [f[0] + 8 * u, f[1]], footW, footCol);
      if (running && rawS < -0.55) {
        p.ell(f[0], sole - 4 * u, 10 * u, 4.5 * u, "rgba(225,214,192,0.45)", 0);
      }
    }
  }

  const runLean = running ? 4.5 * Math.sin(two * phase) : 0;
  p.rot = tilt || runLean ? [rad(tilt + runLean), 300, hipY, 0, 0] : null;
  const T: Blob = { a: 0.5 * W * Bd.tw, b: 0.5 * (torsoBot - chin + 0.12 * HH), nTop: 2.3, nBot: 2.5, egg: 0.08, asym: 0, rot: 0, noise: 0.008, seed: seed + 1 };
  const tcy = 0.5 * (chin + torsoBot), tp = blobPts(300, tcy, T);
  const sh = (side: number): P2 => [300 + side * (T.a - 4 * u), chin + 0.24 * HH];

  // Arms behind/to the sides + 2D welded `HeldProp` on left/right/both rear hands!
  for (const side of [-1, 1]) {
    const S = sh(side);
    let el: P2, ha: P2;
    if (riding || armPose === "ride") {
      // [RIDER_GRIP] L-MUS-009: both hands ON the grips (was: hip height, ~25 cm low — mau-uduk-gak S10).
      ha = [300 + side * RIDE_GRIP_HALF_X, RIDE_GRIP_Y];
      el = gripElbow(S, ha);
    } else if (armPose === "megaphone_up" && side === 1) {
      el = [300 + 1.32 * T.a, S[1] - 0.1 * HH];
      ha = [300 + 0.95 * T.a, hc + 0.1 * HH];
    } else if (armPose === "point" && side === 1) {
      el = [300 + 1.38 * T.a, S[1] + 0.02 * HH];
      ha = [300 + 1.72 * T.a + 18 * u, S[1] - 0.12 * HH];
    } else if (armPose === "arms_up") {
      const flail = running ? Math.sin(two * phase) * side * 9 * u : 0;
      el = [300 + side * 1.26 * T.a, S[1] - 0.25 * HH + flail * 0.4];
      ha = [300 + side * 1.34 * T.a + flail * 0.4, S[1] - 0.65 * HH + flail];
    } else {
      const sw = running ? Math.sin(two * phase) * side * 26 * u : mode === "walk" ? Math.sin(two * phase) * side * 16 * u : 0;
      el = [300 + side * (1.14 * T.a + 5 * u), S[1] + (running ? 0.40 : 0.48) * HH];
      ha = [300 + side * (1.18 * T.a + 6 * u), chin + (running ? 0.88 : 1.02) * HH + sw];
    }
    p.stroke(curve(S, el, ha), 5.2 * u, armCol);
    const shouldHold =
      prop !== null &&
      (propHand === "both" || (propHand === "left" && side === -1) || (propHand === "right" && side === 1));
    if (shouldHold) {
      drawHeldProp(p, prop, ha[0], ha[1], u);
    } else {
      p.dot(ha[0], ha[1], 5.2 * u);
    }
  }

  // Back of dress or jacket
  if (o.dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
    if (o.pattern && o.pattern !== "none") {
      p.clip(dp, () => drawTextilePattern(p.g, 300 - D.a, sole - 0.35 * HH - 2 * D.b, 2 * D.a, 2 * D.b, o.pattern!, o.patternCol));
    }
    p.inkRing(dp, ow, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    if (o.pattern && o.pattern !== "none") {
      p.clip(tp, () => drawTextilePattern(p.g, 300 - T.a, tcy - T.b, 2 * T.a, 2 * T.b, o.pattern!, o.patternCol));
    }
    p.inkRing(tp, ow, thick);
  }

  // Back of Head + Hair / Helmet / Peci / Bonnet / Cap (NO eyes/mouth drawn on back!)
  const hp = blobPts(300, hc, H);
  const backHeadCol = o.hat === "helmet" ? (o.hatCol ?? "#2c4c6b") : (o.hair ?? "#25201e");
  if (o.hat === "helmet") {
    const helm = blobPts(300, hc - 0.04 * HH, { ...H, a: H.a * 1.12, b: H.b * 1.1 });
    p.shadedFill(helm, backHeadCol, mul(backHeadCol, SH_FELT), light, H.a * 1.12);
    p.band([[300 - H.a * 0.88, hc + 0.05 * HH], [300 + H.a * 0.88, hc + 0.05 * HH]], "#f0d480", 7 * u, 2 * u);
    p.inkRing(helm, ow, thick);
  } else if (o.hat === "hijab") {
    const hCol = o.hatCol ?? "#4b7b6b";
    const hj = blobPts(300, hc + 0.12 * H.b, { ...H, a: H.a * 1.18, b: H.b * 1.32, egg: 0.22 });
    p.shadedFill(hj, hCol, mul(hCol, SH_CLOTH), light, H.a * 1.18);
    p.inkRing(hj, ow, thick);
  } else if (o.hat === "caping") {
    const capCol = o.hatCol ?? "#c9a66b";
    p.shadedFill(hp, backHeadCol, mul(backHeadCol, SH_FELT), light, H.a);
    p.inkRing(hp, ow, thick);
    const cone: P2[] = [[300 - 0.88 * W, hc - 0.18 * HH], [300, hc - 0.84 * HH], [300 + 0.88 * W, hc - 0.18 * HH]];
    p.shadedFill(cone, capCol, mul(capCol, SH_FELT), light, 0.88 * W, 0.38);
    p.poly(cone, null, ow);
  } else if (o.hat === "bonnet") {
    const bon = blobPts(300, hc, { ...H, a: H.a * 1.08, b: H.b * 1.06 });
    p.shadedFill(bon, o.hatCol ?? "#e8d8b0", mul(o.hatCol ?? "#e8d8b0", SH_CLOTH), light, H.a);
    p.inkRing(bon, ow, thick);
  } else {
    // Subtle shaded nape tucked cleanly beneath the hairline & collar (never an oval inside the back skull!)
    if (o.collar) {
      p.poly(
        [
          [300 - H.a * 0.28, chin - 0.01 * HH],
          [300 + H.a * 0.28, chin - 0.01 * HH],
          [300 + H.a * 0.18, chin + 0.065 * HH],
          [300 - H.a * 0.18, chin + 0.065 * HH],
        ],
        o.collar,
        1.8 * u,
      );
    }
    const napeCol = mul(o.skin ?? SKIN_EDITORIAL, SH_SKIN);
    p.poly(rrect(300 - H.a * 0.17, chin - 0.04 * HH, 300 + H.a * 0.17, chin + 0.036 * HH, 4.5 * u), napeCol, ow * 0.35);
    p.shadedFill(hp, backHeadCol, mul(backHeadCol, SH_FELT), light, H.a);
    p.inkRing(hp, ow, thick);
    if (o.hat === "peci") {
      const pc = rrect(300 - H.a * 0.72, hc - H.b * 1.15, 300 + H.a * 0.72, hc - H.b * 0.25, 10 * u);
      p.gradFill(pc, o.hatCol ?? "#252429", "#121216", light);
      p.inkRing(pc, ow * 0.85, thick);
    } else if (o.hat === "cap") {
      const cp = blobPts(300, hc - H.b * 0.32, { ...H, a: H.a * 1.04, b: H.b * 0.72 });
      p.gradFill(cp, o.hatCol ?? "#324f42", mul(o.hatCol ?? "#324f42", SH_FELT), light);
      p.inkRing(cp, ow * 0.85, thick);
    }
    if (o.hairStyle === "bun") {
      p.ell(300, hc + 0.14 * HH, H.a * 0.34, H.b * 0.34, backHeadCol, ow * 0.85);
    }
  }
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mouthOverride?: MouthK; mode?: "walk" | "run" | "stand" | "ride_bike" | "ride_moto"; blink?: boolean | number; stride?: number; light?: number; seed?: number; prop?: HeldProp; tilt?: number;
  editorial?: boolean; outlineScale?: number;
  /** Outward foot drop/kick while seated on motorbike (`0` = footrest, `1` = kicking air; L120). */
  legKick?: number;
  /** Shifts head pitch/eyes downward in side view (e.g. inspecting kickstand; L120). */
  headTilt?: number; lookDown?: boolean; armPose?: "idle" | "point" | "hands_up_shock" | "wave" | "shrug"; wave?: number;
};

const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

export const bodySide = (p: Pen, outfit: Outfit, opts: SideOpts = {}) => {
  const o = genderDefaults(outfit);
  const {
    phase = 0, expr = "neutral", mouthOverride, mode = "walk", blink = false, stride = 1, light = DEF_LIGHT, seed = 1, prop = null, tilt = 0, editorial = false, outlineScale,
    legKick = 0, headTilt = 0, lookDown = false, armPose = "idle", wave,
  } = opts;
  const olK = outlineScale ?? (editorial ? 0.56 : 1.0);
  p.ol = 12 * olK;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? (editorial ? SKIN_EDITORIAL : SKIN), lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u * olK;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = tilt, nearFwd = 0;

  if (mode === "walk" || mode === "run") {
    const running = mode === "run";
    const S = (running ? 410 : 320) * stride, liftH = running ? 76 : 38;
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5;
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - (running ? 0.085 : 0.03) * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - Math.min(stance.x * stance.x, Leff * Leff * 0.85)));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad((running ? 42 : 30) * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean += (running ? 11 : 3) + (running ? 3.5 : 2) * Math.cos(4 * Math.PI * phase);
    nearFwd = nL.x / (S / 2);
  } else if (mode === "ride_bike") {
    // Seated on saddle with circular IK crankset pedaling synced to `phase`
    hipY = ankY - legLen * 0.76 + 3 * u * Math.sin(4 * Math.PI * phase);
    const crankCx = 300 + 26 * u;
    const crankCy = ankY - 28 * u;
    const crankR = 26 * u;
    for (const [phOff, near] of [[0.5, false], [0, true]] as const) {
      const ang = (phase + phOff) * Math.PI * 2;
      const ax = crankCx + Math.cos(ang) * crankR;
      const ay = crankCy + Math.sin(ang) * crankR;
      legs.push({ ank: [ax, ay], pitch: rad(-8 * Math.sin(ang)), near });
    }
    lean += 16 + 2.2 * Math.sin(4 * Math.PI * phase);
  } else if (mode === "ride_moto") {
    // Seated commuter scooter posture with feet planted forward on footboard or kicking air (L120)
    hipY = ankY - legLen * 0.72;
    const k = clamp(legKick, 0, 1.3);
    legs.push(
      { ank: [300 + 36 * u, ankY - 14 * u], pitch: rad(-10), near: false },
      k > 0.02
        ? { ank: [300 - (4 + 34 * k) * u, ankY - (6 + 10 * k) * u], pitch: rad(18 * k), near: true }
        : { ank: [300 + 44 * u, ankY - 12 * u], pitch: rad(-10), near: true },
    );
    lean += 7;
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }

  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }

  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const ridingSide = mode === "ride_bike" || mode === "ride_moto";
  const armSwingDeg = mode === "run" ? 48 : 30;
  // [RIDER_GRIP] L-MUS-009: side view — the grip sits 0.68 m ahead of the seat, i.e. at the canvas edge.
  const gripHa: P2 = [RIDE_GRIP_SIDE_X, RIDE_GRIP_Y];
  const gripEl: P2 = gripElbow(S, gripHa);
  const gripElFar: P2 = [gripEl[0] + 8, gripEl[1] - 5];
  const near: [P2, P2, P2] = armPose === "hands_up_shock"
    ? [S, [S[0] + 18 * u, S[1] - 28 * u], [S[0] + 24 * u, S[1] - 68 * u]]
    : ridingSide
      ? wave !== undefined
        ? [S, [S[0] + 22 * u, S[1] - 22 * u], [S[0] + (36 + 12 * wave) * u, S[1] - 58 * u]]
        : armPose === "point"
          ? [S, [S[0] + 34 * u, S[1] - 4 * u], [S[0] + 68 * u, S[1] - 10 * u]]
          : [S, gripEl, gripHa]
      : prop
        ? [S, [S[0] + 22 * u, S[1] + 24 * u], [S[0] + 42 * u, S[1] + 28 * u]]
        : swingArm(rad(-armSwingDeg) * nearFwd);
  const far: [P2, P2, P2] | null = armPose === "hands_up_shock"
    ? [S, [S[0] - 10 * u, S[1] - 26 * u], [S[0] - 14 * u, S[1] - 64 * u]]
    : ridingSide
      ? [S, gripElFar, gripHa]
      : mode === "walk" || mode === "run"
        ? swingArm(rad(armSwingDeg) * nearFwd)
        : null;
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.pattern && o.pattern !== "none") drawTextilePattern(p.g, tcx - T.a, tcy - T.b, 2 * T.a, 2 * T.b, o.pattern, o.patternCol);
    if (o.apron) {
      const apPts = rrect(tcx, chin + 0.44 * HH, tcx + T.a, torsoBot + 0.04 * HH, 4 * u);
      p.gradFill(apPts, shade(o.apron, 0.92), mul(o.apron, SH_CLOTH), light);
      p.poly(apPts, null, 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
  if (prop) drawHeldProp(p, prop, near[2][0], near[2][1], u);
  else p.dot(near[2][0], near[2][1], 5.5 * u);

  const hx = 300 + 4 * u;
  const sideHeadPitch = lean + headTilt + (lookDown ? 14 : 0);
  p.rot = sideHeadPitch ? [rad(sideHeadPitch), hx, chin] : null;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = o.hat === "cap" || o.hat === "tophat" || o.hat === "peci";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o, mouthOverride, lookDown);
  p.rot = null;
};

// Reusable 2D effect cards
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250;
  const e = 1 - (1 - t) ** 3;
  const fade = Math.max(0, 1 - t);
  const stroke = Math.max(0, 4.5 * fade);
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2));
    const ra = r0 * (1 + t * 0.5) + (r1 - r0) * e * (0.72 + 0.28 * (i % 2));
    const ri = r0 * (0.55 + t * 1.15);
    const spread = 0.14 * fade + 0.03;
    p.poly(
      [
        [c + ri * Math.cos(a + spread), c + ri * Math.sin(a + spread)],
        [c + ra * Math.cos(a), c + ra * Math.sin(a)],
        [c + ri * Math.cos(a - spread), c + ri * Math.sin(a - spread)],
      ],
      col,
      stroke,
    );
  }
  if (t < 0.35) {
    const rCore = r0 * (1.15 - t * 2.8);
    if (rCore > 4) p.ell(c, c, rCore, rCore, WHITE, stroke);
  }
};

export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

export const fxSparkle = (p: Pen, t: number, col = "#ffe478") => {
  const pulse = Math.sin(Math.min(1, t) * Math.PI);
  for (const [cx, cy, r] of [[150, 150, 88], [90, 95, 42], [215, 200, 50]] as const) {
    const rr = r * (0.4 + 0.6 * pulse);
    const pts: P2[] = [[cx, cy - rr], [cx + rr * 0.24, cy - rr * 0.24], [cx + rr, cy], [cx + rr * 0.24, cy + rr * 0.24],
      [cx, cy + rr], [cx - rr * 0.24, cy + rr * 0.24], [cx - rr, cy], [cx - rr * 0.24, cy - rr * 0.24]];
    p.poly(pts, col, 6);
  }
};

export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};
