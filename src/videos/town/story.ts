// Timeline of "Kota Lampu Terima Kasih" — episode 1 of the In This Town series.
// The town is the SAME town as the bridge short (same world, same houses, same bridge);
// the story lives in this file + the lamp system. Next episodes swap ONLY this file
// (shots, lamp/crowd physics) and their SCRIPT.md + voice — the town folder is the
// series home, not a one-story build.
//
// Shots are timed to the voice words (series/lampu/voice/words.json).
// Take 4 (Anjani, eleven_v4) FINAL: 106.56 s, 3199 frames + 12 f tail.
// No speedup: the intonation is the point (see SCRIPT.md v3).
// Camera grammar (same as the bridge): continuous slow push-ins; symmetric
// smootherstep glides 18-40 f; big reframes are cuts; impacts are 7-frame kicks that
// flip sign every frame; no hand-held float.
export const FPS = 30;
export const TOTAL = 3211; // 106.56 s voice + 12 f tail
export const D0 = 6.0; // bank top + street level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- the town square & street (from build.ts) ----------------
// The episode plays on the near-bank main street (x = 0, house fronts at |x| = 6,
// z from -46 down to -90) and the square by the market stalls on the near-bank quay
// (around (-14, D0, -33)). The square sits WEST of the bridge anchorage (x = +-2.7,
// z = -37): the first look-check showed the anchorage + chain dominating every frame
// when the square was centred at (0, -36). The bridge still stands behind the square.
export const SQUARE: V3 = [-14, D0, -33]; // alun-alun: Nara stands here for the callback
export const STREET_Z0 = -46, STREET_Z1 = -90;

// ---------------- lamp physics (tau = story time in seconds) ----------------
// 20 street lamps: 10 around the square + 10 along the street (x = +-5). The LAMPS
// array is ordered by distance from the square centre, so the callback wave spreads
// outward from Nara. lampGlow(tau) = fraction lit (0..1); lampLit(i, tau) staggers
// each lamp by its index. The lamp builder (world.ts) reads these.
export const LAMPS: V3[] = [
  [-12, D0, -33], [-13, D0, -31], [-16, D0, -31], [-10, D0, -31], [-9, D0, -35],
  [-19, D0, -35], [-7, D0, -33], [-21, D0, -32], [-6, D0, -36], [-23, D0, -34],
  [-5, D0, -48], [5, D0, -48], [-5, D0, -58], [5, D0, -58], [-5, D0, -68],
  [5, D0, -68], [-5, D0, -78], [5, D0, -78], [-5, D0, -88], [5, D0, -88],
];
export const LAMP_COUNT = LAMPS.length;
export const LAMP_HEAD_H = 3.4; // lamp head height above the ground
/** fraction of lamps lit: 0 in daylight, flickers on during the golden escalation,
 *  dead through the grey day + the dark night, then a wave 0 -> 1 in the callback.
 *  Aligned to the take-4 word times (words.json): flicker starts on "berkedip"
 *  (17.04 s), the wave starts on "Satu lampu menyala" (90.50 s) and peaks on
 *  "terang benderang" (101.68 s). */
export const lampGlow = (tau: number) =>
  lin([[0, 0], [12.64, 0], [17.04, 0.1], [20, 0.35], [23.04, 0.55], [26, 0.85], [30.0, 0.9], [32, 0.4], [34, 0], [82.46, 0], [90.50, 0.05], [93.36, 0.5], [96, 0.8], [101.68, 1], [107.03, 1]], tau);
export const lampLit = (i: number, tau: number) => smooth((lampGlow(tau) * LAMP_COUNT - i) / 1.5);

// ---------------- people (tau = story time in seconds) ----------------
// Nara (the kid narrator) walks the street with Pak Lampu, then stands in the
// middle of the square from the golden escalation on — she must already be there
// for the snap (the first look-check caught her still 15 m down the street).
// Pak Lampu walks the street counting lamps, then returns to stand beside Nara.
// cast.ts reads these.
export const naraPos = (tau: number): V3 => {
  const z = lin([[0, -50], [8, -56], [12, -52], [16, -44], [20, -38], [24, -34], [28, -33], [65, -33]], tau);
  return [lin([[0, 0], [16, -2], [24, -10], [28, -14], [65, -14]], tau), D0, z];
};
export const pakLampuPos = (tau: number): V3 => {
  const z = lin([[0, -46], [8, -58], [16, -68], [20, -60], [24, -48], [28, -40], [33, -36], [65, -36]], tau);
  return [lin([[0, 2], [16, 2], [28, -12], [65, -12]], tau), D0, z];
};

// ---------------- bridge (kept from the bridge short: it still stands in town) ----------------
export const HALF = 27;
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75];
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const SNAP = 34.62;
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4);
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26);
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};
export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
/** the bridge stands still in this episode (no march, no collapse) */
export const bridgeState = (id: number, t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * 6.6 * dropW(z);
// Bridge-physics stubs kept for cast.ts (the bridge cast code is unused in this episode,
// but still type-checked): neutral values so nothing marches or falls.
export const DROP0 = 36.35, DROP1 = 36.95, DROP_H = 6.6;
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1;
export const stomp = (tau: number) => 1;
export const dropU = (tau: number) => 0;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
// "march" | "fall" | "water" | "bank" | "tourists" are the bridge short's legacy crowd
// modes (cast.ts still holds that code); no episode-1 shot uses them — they stay only
// so the bridge cast compiles until the town roles (square/rush/dark/glow) land.
export type Crowd = "square" | "rush" | "dark" | "glow" | "none" | "march" | "fall" | "water" | "bank" | "tourists";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 192, light: "day", crowd: "square", tau: (t) => t },       // hook: the rule (0.08-6.20 s)
  { id: 2, a: 192, b: 379, light: "day", crowd: "square", tau: (t) => t },     // setting: Nara + Pak Lampu (6.40-12.32 s)
  { id: 3, a: 379, b: 691, light: "golden", crowd: "square", tau: (t) => t },  // escalation 1: lamps flicker on (12.64-22.80 s)
  { id: 4, a: 691, b: 910, light: "golden", crowd: "square", tau: (t) => t },  // escalation 2: the square glows (23.04-30.00 s)
  { id: 5, a: 910, b: 1178, light: "day", crowd: "rush", tau: (t) => t },      // tension: heads down, nobody thanks (30.32-38.96 s)
  { id: 6, a: 1178, b: 1498, light: "night", crowd: "dark", tau: (t) => t },   // snap: the town goes dark (39.27-49.68 s)
  { id: 7, a: 1498, b: 1783, light: "night", crowd: "dark", tau: (t) => t },   // deadpan double (49.92-59.12 s)
  { id: 8, a: 1783, b: 2186, light: "night", crowd: "none", tau: (t) => t },   // explanation: the candle analogy (59.43-72.80 s)
  { id: 9, a: 2186, b: 2474, light: "golden", crowd: "glow", tau: (t) => t },  // rule: Pak Lampu's question (72.88-82.32 s)
  { id: 10, a: 2474, b: TOTAL, light: "night", crowd: "glow", tau: (t) => t }, // callback: the wave of light (82.46-106.64 s)
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 5: 8, 6: 8, 9: 8, 10: 8 };
export const FLASH_AT = 188; // just after the hook ends (frame 186)

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Grammar (same as the bridge): every move is a symmetric smootherstep glide of
// 18-40 f; a reframe bigger than about half a frame width or 40 % zoom is a hard
// cut on its key frame. Glides are centred on the old key frame. Holds push in
// (dolly toward the look point or a fov zoom): 0.15-0.35 %/f, ~0.6 %/f for ~35 f
// on the punch words. Rolls of 4-5 deg on emphasis beats. No hand-held float.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// shot 1 (hook): down the main street, lamps both sides -> closer on a lamp head
const S1a = (f: number) => dolly([3.5, D0 + 2.8, -46], [0, D0 + 2, -70], pushK(f, 0, 0.0025), { fov: 44 });
const S1b = (f: number) => dolly([0.5, D0 + 2.5, -53.5], [5, D0 + 3.3, -58], pushK(f, 94, 0.002, 0.006, 35), { fov: 38, roll: -0.03 });
// shot 2 (setting): Nara + Pak Lampu walking the street, side view, then closer
const S2a = (f: number) => dolly([-4.5, D0 + 1.8, -62], [0, D0 + 1.5, -58], pushK(f, 192, 0.002));
const S2b = (f: number) => dolly([-3.2, D0 + 1.7, -60], [0, D0 + 1.55, -58], pushK(f, 282, 0.0025), { fov: 38, roll: 0.03 });
// shot 3 (escalation 1, golden): lamp head CU as it flickers on -> square wide, lamps warming
// (the CU looks at a SQUARE lamp: only the square lamps are mid-flicker during this shot)
const S3a = (f: number) => dolly([-5, D0 + 3.0, -26.5], [-10, D0 + 3.1, -31], pushK(f, 379, 0.0025), { fov: 34 });
const S3b = (f: number) => dolly([0, D0 + 4, -24], [-14, D0 + 2, -33], pushK(f, 502, 0.002), { fov: 44, roll: -0.03 });
// shot 4 (escalation 2, golden): square from the street, lamps glowing one by one
// (from the east the bridge tower fills the frame; from the street the tower is out of view)
const S4a = (f: number) => dolly([0, D0 + 2.5, -48], [-14, D0 + 2.2, -34], pushK(f, 691, 0.002));
const S4b = (f: number) => dolly([2, D0 + 2.2, -40], [-14, D0 + 2.2, -34], pushK(f, 794, 0.002, 0.006, 30), { fov: 38 });
// shot 5 (tension): street level, heads-down crowd rushing past
const S5a = (f: number) => dolly([0.5, D0 + 1.6, -52], [0, D0 + 1.4, -66], pushK(f, 910, 0.002));
const S5b = (f: number) => dolly([-0.5, D0 + 1.5, -56], [0, D0 + 1.3, -68], pushK(f, 1043, 0.0025), { fov: 36, roll: -0.04 });
// shot 6 (snap, night): the dark square, Nara's silhouette in the middle
// (from the street: the bridge tower stays out of frame, the square reads clean;
// pulled a little closer than S4a so Nara reads bigger in the dark)
const S6a = (f: number) => dolly([0, D0 + 2.2, -42], [-14, D0 + 1.6, -33], pushK(f, 1178, 0.002), { fov: 42 });
const S6b = (f: number) => dolly([-6, D0 + 1.5, -40], [-14, D0 + 1.6, -33], pushK(f, 1331, 0.0025), { fov: 38 }); // from the street's west edge: [2,-38] put the bridge chain in the foreground and a neighbour in front of Nara
// shot 7 (deadpan double, night): Nara, then a reverse on Pak Lampu (one face per key:
// the two of them are 3.6 m apart, too wide for one portrait frame from this close)
const S7a = (f: number) => dolly([-18, D0 + 1.7, -30], [-14, D0 + 1.6, -33], pushK(f, 1498, 0.0025), { fov: 36 });
const S7b = (f: number) => dolly([-15, D0 + 1.65, -31], [-12, D0 + 1.6, -36], pushK(f, 1624, 0.002, 0.005, 30), { fov: 34, roll: 0.035 });
// shot 8 (explanation, night): the candle analogy, Nara + the card
// (from the river side: from [-11,-28.5] the lamp at (-13,-31) stood dead-centre in front of
// the lens as a huge black pole splitting Nara from the card; from here it is 14 deg off-axis)
const S8a = (f: number) => dolly([-13, D0 + 2.2, -27], [-14.6, D0 + 1.2, -33.25], pushK(f, 1783, 0.0018), { fov: 34 });
const S8b = (f: number) => dolly([-13.5, D0 + 2.0, -27.5], [-14.6, D0 + 1.2, -33.25], pushK(f, 1973, 0.0015), { fov: 32, roll: -0.03 });
// shot 9 (rule, golden): Pak Lampu asking the townspeople, MS
// (wide from the street so Pak Lampu + Nara both fit the narrow portrait frame,
// then a closer single on Pak Lampu for the question)
const S9a = (f: number) => dolly([0, D0 + 2.2, -46], [-13, D0 + 1.6, -34.5], pushK(f, 2186, 0.002), { fov: 40 });
const S9b = (f: number) => dolly([-8, D0 + 1.8, -30], [-12, D0 + 1.6, -36], pushK(f, 2323, 0.0025), { fov: 37, roll: 0.03 });
// shot 10 (callback, night): wide of the square as the lamps ignite in a wave, crane up
const S10a = (f: number) => dolly([0, D0 + 10, -46], [-14, D0 + 2, -36], pushK(f, 2474, 0.0016), { fov: 44 });
const S10b = (f: number) => dolly([-6, D0 + 6, -22], [-14, D0 + 2, -34], pushK(f, 2715, 0.002, 0.006, 35), { fov: 42 });
/** crane up: a slow rise over the square so the whole glowing town is in frame at the end */
const S10c = (f: number): Shot => {
  const s = glide((f - 3002) / 120);
  return { pos: [-6, D0 + 6 + 10 * s, -22 - 6 * s] as V3, look: [-14, D0 + 2, -34 - 6 * s] as V3, fov: 42 + 2 * s, roll: 0 };
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 94, dur: 32, s: S1b }, // centred on 110 ("terima kasih"), punch on the rule
  ],
  2: [
    { f: 192, s: S2a }, // cut on "Namaku Nara"
    { f: 282, dur: 24, s: S2b },
  ],
  3: [
    { f: 379, s: S3a }, // cut on "Pagi-pagi" (golden)
    { f: 502, dur: 30, s: S3b }, // centred on 517 ("Sore" -> the square wide)
  ],
  4: [
    { f: 691, s: S4a }, // cut on "Sore"
    { f: 794, dur: 24, s: S4b }, // centred on 806 ("makin terang kotaku")
  ],
  5: [
    { f: 910, s: S5a }, // cut on "Sampai suatu hari"
    { f: 1043, dur: 24, s: S5b }, // centred on 1055 ("Kepala menunduk")
  ],
  6: [
    { f: 1178, s: S6a }, // cut on "Malam itu" (night)
    { f: 1331, dur: 24, s: S6b }, // centred on 1343 ("Dua puluh lampu, semuanya mati")
  ],
  7: [
    { f: 1498, s: S7a }, // cut on "Untungnya"
    { f: 1624, dur: 24, s: S7b }, // centred on 1637 ("berani bicara duluan")
  ],
  8: [
    { f: 1783, s: S8a }, // cut on "Terima kasih itu seperti"
    { f: 1973, dur: 28, s: S8b }, // centred on 1987 ("kebaikan itu menular")
  ],
  9: [
    { f: 2186, s: S9a }, // cut on "Sejak malam itu" (golden)
    { f: 2323, dur: 24, s: S9b }, // centred on 2335 ("sudah bilang terima kasih ke siapa?")
  ],
  10: [
    { f: 2474, s: S10a }, // cut on "Orang pertama yang menjawab adalah aku"
    { f: 2715, cut: true, s: S10b }, // cut on "Satu lampu menyala" (+ kick)
    { f: 3002, cut: true, s: S10c }, // crane up on "malam ini, kotaku terang benderang"
  ],
};

// impact kicks: the image offset flips sign every frame (~3 px at 720p per unit), decays to 0 in
// 7 f, roll +-0.23 deg per unit; they start on the first frame at/after the event. No hand-held float.
// [90.50 s = "Satu lampu menyala" (frame 2715), 93.36 s = "Lalu semuanya" (frame 2801)]
const KICKS: [number, number][] = [[90.5, 0.7], [93.36, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  DOF on in ~1/3 of shots; when on, background sigma720 CU 4.2, MS 4.0, FS 2.7, WS 1.9,
 *  foreground objects 4-8 (disc radius at 1080p = 3 x sigma720). Establishing/wide/most full shots stay sharp.
 *  Entries switch on cuts (no dur) or ramp with the camera glide they share f/dur with. focus = world point (else the
 *  camera look point). */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const naraEyes = () => (f: number): V3 => { const p = naraPos(T(f)); return [p[0], D0 + 1.6, p[2]]; };
const pakEyes = () => (f: number): V3 => { const p = pakLampuPos(T(f)); return [p[0], D0 + 1.55, p[2]]; };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 }, // hook wide down the street: sharp
  { f: 94, dur: 32, cInf: 12, focus: () => [5, D0 + 3.3, -58] }, // lamp head CU
  { f: 192, cInf: 0 }, // setting, walking wide
  { f: 282, dur: 24, cInf: 10, focus: naraEyes() }, // closer on Nara
  { f: 379, cInf: 14, focus: () => [-10, D0 + 3.1, -31] }, // lamp flicker CU
  { f: 502, cInf: 0 }, // square wide, lamps warming
  { f: 691, cInf: 0 }, // square wide, glowing
  { f: 794, dur: 24, cInf: 10, focus: () => [-14, D0 + 2.2, -33] }, // closer on the square
  { f: 910, cInf: 0 }, // tension, street level
  { f: 1043, dur: 24, cInf: 10, focus: naraEyes() }, // heads-down crowd, Nara sharp
  { f: 1178, cInf: 8, focus: () => [-14, D0 + 1.6, -33] }, // dark square, Nara's silhouette
  { f: 1498, cInf: 12, focus: naraEyes() }, // deadpan double, Nara's eyes sharp
  { f: 1624, dur: 24, cInf: 12, focus: pakEyes() }, // reverse on Pak Lampu, his eyes sharp
  { f: 1783, cInf: 12, focus: () => [-14.6, D0 + 1.2, -33.25] }, // candle analogy
  { f: 2186, cInf: 0 }, // rule, Pak Lampu asking
  { f: 2323, dur: 24, cInf: 10, focus: () => [-12, D0 + 1.6, -36] }, // closer on the question
  { f: 2474, cInf: 0 }, // callback wide: the whole square sharp
  { f: 3002, cInf: 0 }, // crane up: sharp
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop() */
// pos = base point (prop()'s x, y, z: the model's base sits on y), s = height in metres (prop()'s h), yaw in radians.
// They sit at 0.3-0.5 x the focus distance and cover 10-25 % of one frame edge, never a face; they are meant to be
// in front of the lens, so build them outside prop()'s sight-line test.
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  // ranges stay inside one shot (world.ts shows an entry only inside its own shot, so crossfade layers never see it).
  // (shot 4 has no foreground prop: the east-side camera puts the quay tree behind the lamps instead)
  // rule (S9a, focus ~7 m): a bush in the bottom-left corner, clear of Pak Lampu
  { a: 2186, b: 2323, kit: "plant_bush", pos: [-16, D0, -32], s: 1.0, yaw: 0.2 },
];
