// Light presets per mood/time-of-day. Sun is camera-relative and frozen per shot.
// Supports: day, golden, night, underwater, indoor, moody.
export type C3 = [number, number, number];
export type LightKey = "day" | "golden" | "night" | "underwater" | "indoor" | "moody";

export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LIGHTS: Record<LightKey, LightPreset> = {
  day: {
    az: 32, el: 44,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.46, 0.44, 0.48], actorShadow: true,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#fff3d6",
    sunCol: "#fff3e0", sunI: 3.1, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00022, normalBias: 0.014,
  },
  golden: {
    az: 18, el: 16,
    lit: [1.5, 0.68, 0.24], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.44, 0.40, 0.48], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.00045, normalBias: 0.022,
  },
  night: {
    az: 120, el: 55,
    lit: [0.32, 0.38, 0.55], shade: [0.06, 0.07, 0.12], lift: [0.02, 0.03, 0.06], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.82, 0.86, 1.0], charShade: 0.9, charGrad: 0.05, bodyGrad: 0.15, sideTint: [0.8, 0.82, 0.95],
    blob: [0.3, 0.32, 0.4], actorShadow: true,
    top: "#0d1a33", hor: "#2a3a5e", skyCurve: [0.0, 0.4, 0.7], fog: "#22304f", fogNear: 20, fogFar: 220, sunDisc: "#000000",
    sunCol: "#b8c8ff", sunI: 0.7, sky: "#2a3a5e", ground: "#1a2233", hemiI: 0.5,
    bias: -0.00025, normalBias: 0.015,
  },
  underwater: {
    az: 25, el: 68,
    lit: [0.88, 1.12, 0.78], shade: [0.18, 0.30, 0.24], lift: [0.04, 0.09, 0.07], lambert: 0.42, sideK: 0.88, term: 0.25,
    charTint: [0.86, 0.98, 0.88], charShade: 0.86, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.76, 0.92, 0.86],
    blob: [0.4, 0.52, 0.45], actorShadow: false,
    top: "#4e6b44", hor: "#6e8a5e", skyCurve: [0.0, 0.45, 0.85], fog: "#5e7a4f", fogNear: 4, fogFar: 32, sunDisc: "#000000",
    sunCol: "#d8f5c8", sunI: 1.9, sky: "#82a874", ground: "#3b4c34", hemiI: 0.65,
    bias: -0.00025, normalBias: 0.015,
  },
  indoor: {
    az: 45, el: 58,
    lit: [1.42, 1.30, 1.14], shade: [0.34, 0.30, 0.34], lift: [0.07, 0.06, 0.08], lambert: 0.38, sideK: 0.88, term: 0.22,
    charTint: [1.0, 0.95, 0.90], charShade: 0.9, charGrad: 0.06, bodyGrad: 0.16, sideTint: [0.92, 0.90, 0.95],
    blob: [0.42, 0.40, 0.42], actorShadow: true,
    top: "#3a3530", hor: "#6a5f55", skyCurve: [0.0, 0.5, 0.8], fog: "#5a5048", fogNear: 18, fogFar: 90, sunDisc: "#000000",
    sunCol: "#ffe6c4", sunI: 2.2, sky: "#f2dec4", ground: "#8c7a68", hemiI: 0.65,
    bias: -0.00025, normalBias: 0.015,
  },
  moody: {
    az: 135, el: 32,
    lit: [0.92, 0.95, 1.15], shade: [0.16, 0.18, 0.28], lift: [0.04, 0.05, 0.10], lambert: 0.36, sideK: 0.80, term: 0.14,
    charTint: [0.90, 0.92, 1.0], charShade: 0.85, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.80, 0.84, 0.98],
    blob: [0.42, 0.44, 0.54], actorShadow: true,
    top: "#1e2740", hor: "#586888", skyCurve: [0.0, 0.45, 0.8], fog: "#44526e", fogNear: 14, fogFar: 140, sunDisc: "#000000",
    sunCol: "#c8d8f8", sunI: 1.5, sky: "#687898", ground: "#303648", hemiI: 0.45,
    bias: -0.00035, normalBias: 0.02,
  },
};

export const LOOK: Record<LightKey, WorldLook> = {
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    sky: { c: ["#22304f", "#1a2540", "#121c33", "#0d1626", "#080f1e"], e: [0, 3, 8, 16, 40] },
    water: { near: "#12233d", mid: "#16294a", far: "#101f38", crest: "#2a4a72", trough: "#0a1626", glint: "#a8bce0", shade: [0.24, 0.28, 0.42] },
    cloud: { lit: "#3a4a6e", mid: "#2a3854", shade: "#1a2438" },
    bounce: [0, 0, 0],
    sat: 0.95,
  },
  underwater: {
    sky: { c: ["#6e8a5e", "#5b774d", "#48623d", "#374d2e", "#283921"], e: [0, 4, 10, 20, 40] },
    water: { near: "#4c6a38", mid: "#3b562d", far: "#2d4222", crest: "#88aa68", trough: "#223319", glint: "#dff5c8", shade: [0.35, 0.48, 0.34] },
    cloud: { lit: "#9ab882", mid: "#73915d", shade: "#4d643d" },
    bounce: [0.03, 0.05, 0.02],
    sat: 1.05,
  },
  indoor: {
    sky: { c: ["#6a5f55", "#5a5048", "#4a423b", "#3c3530", "#2d2824"], e: [0, 4, 10, 20, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.45, 0.5, 0.65] },
    cloud: { lit: "#e8dfd5", mid: "#cfc4b8", shade: "#a89d91" },
    bounce: [0.05, 0.04, 0.02],
    sat: 1.02,
  },
  moody: {
    sky: { c: ["#586888", "#42506d", "#303b54", "#222b40", "#161d2c"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1d324d", mid: "#172940", far: "#111f33", crest: "#466284", trough: "#0d1726", glint: "#b8c8e0", shade: [0.28, 0.32, 0.46] },
    cloud: { lit: "#8292b2", mid: "#5c6a88", shade: "#39445c" },
    bounce: [0.01, 0.02, 0.04],
    sat: 0.92,
  },
};
