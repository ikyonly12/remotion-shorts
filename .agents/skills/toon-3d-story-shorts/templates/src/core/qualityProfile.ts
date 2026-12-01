// Canonical L1 Quality Engine visual style DNA & lighting profiles.
// Parametric & story-agnostic: never embed episode-specific characters, signage, or locations here.
import { LightKey } from "./lights";
import { GradeParams } from "./grade";

export type PbrProfileId =
  | "golden_hour"
  | "midday_clear"
  | "overcast_soft"
  | "night_rain"
  | "interior_warm"
  | "underwater";

export interface PbrSkyConfig {
  /** Sky gradient stops from horizon to zenith (sRGB hex). */
  c: [string, string, string, string, string];
  /** Sky band elevations in degrees (length 5, 0 at index 0..4 up to 90). */
  e: [number, number, number, number, number];
  /** Cloud albedo tint & rim highlight tint for crisp sunlit puffs. */
  cloudColor: string;
  cloudRim: string;
  cloudOpacity: number;
}

export interface PbrGradeConfig {
  params: GradeParams;
  amount: number;
}

export interface PbrPostConfig {
  exposure: number;
  bloomThreshold: number;
  bloomIntensity: number;
  grainOpacity: number;
  ssaoIntensity: number;
  ssaoRadius: number;
  defaultDofCInf: number;
}

export interface PbrQualityProfile {
  id: PbrProfileId;
  hdri: "sunset" | "day" | "night";
  envIntensity: number;
  sun: {
    color: string;
    intensity: number;
    defaultEl: number;
    defaultAzOffset: number;
    shadowRadius: number;
    shadowBias: number;
    shadowNormalBias: number;
  };
  hemi: {
    skyColor: string;
    groundColor: string;
    intensity: number;
  };
  fog: {
    type: "exp2" | "linear";
    color: string;
    density: number;
    near: number;
    far: number;
  };
  sky: PbrSkyConfig;
  grade: PbrGradeConfig;
  post: PbrPostConfig;
  /** Subtle warm/cool tint applied onto 2D editorial characters so they sit inside scene light. */
  cardLight: {
    tint: string;
    shade: string;
    rimColor: string;
    rimStrength: number;
  };
  /** Atmospheric mood scatter in sky dome & surface wetness for rain puddles. */
  scatter: {
    sunGlowCol: string;
    sunGlowStr: number;
    horizonWarm: number;
    stars: number;
    wetness: number;
  };
}

export const PBR_PROFILES: Record<PbrProfileId, PbrQualityProfile> = {
  golden_hour: {
    id: "golden_hour",
    hdri: "sunset",
    // ~5:1 key:fill contrast ratio (vivid golden highlights + rich teal-cool shadow pockets)
    envIntensity: 0.42,
    sun: {
      color: "#ffc57a",
      intensity: 3.9,
      defaultEl: 19,
      defaultAzOffset: 42,
      shadowRadius: 1.75,
      shadowBias: -0.00018,
      shadowNormalBias: 0.012,
    },
    hemi: {
      skyColor: "#85b5e8",
      groundColor: "#cf8b54",
      intensity: 0.25,
    },
    fog: {
      type: "exp2",
      color: "#d4c3b2",
      density: 0.0145,
      near: 18,
      far: 90,
    },
    sky: {
      // Rich blue upper zenith -> cobalt mid -> glowing pale-peach sun horizon
      c: ["#f0d8c2", "#b8cde8", "#659ad9", "#326fc8", "#1f4fa3"],
      e: [0, 8, 18, 36, 64],
      cloudColor: "#fff1d6",
      cloudRim: "#ffd89e",
      cloudOpacity: 0.92,
    },
    grade: {
      params: {
        // S-curve contrast (+12% punch), +15% mid saturation, #2C5E66 teal shadow bias, warm golden highlight tint
        ky: [0, 0.075, 0.225, 0.54, 0.825, 0.95, 1],
        sat: [1.02, 1.16, 1.18],
        tintS: [0.018, -0.015],
        tintM: [-0.003, 0.002],
        tintH: [-0.016, 0.009],
        vig: [0.24, 0.4],
      },
      amount: 0.8,
    },
    post: {
      exposure: 1.05,
      bloomThreshold: 0.8,
      bloomIntensity: 0.28,
      grainOpacity: 0.025,
      ssaoIntensity: 1.15,
      ssaoRadius: 0.048,
      defaultDofCInf: 3.8,
    },
    cardLight: {
      tint: "#ffdcba",
      shade: "#3a5d6a",
      rimColor: "#ffdf9e",
      rimStrength: 0.52,
    },
    scatter: {
      sunGlowCol: "#ffb56b",
      sunGlowStr: 0.65,
      horizonWarm: 0.34,
      stars: 0.0,
      wetness: 0.0,
    },
  },

  midday_clear: {
    id: "midday_clear",
    hdri: "day",
    envIntensity: 0.54,
    sun: {
      color: "#fff2dd",
      intensity: 3.45,
      defaultEl: 58,
      defaultAzOffset: 38,
      shadowRadius: 1.5,
      shadowBias: -0.00018,
      shadowNormalBias: 0.012,
    },
    hemi: {
      skyColor: "#8ec1f0",
      groundColor: "#bfa282",
      intensity: 0.33,
    },
    fog: {
      type: "exp2",
      color: "#c8dff2",
      density: 0.0105,
      near: 22,
      far: 110,
    },
    sky: {
      c: ["#e5eff7", "#add0f0", "#619ede", "#2f74cc", "#1d54aa"],
      e: [0, 8, 20, 38, 66],
      cloudColor: "#ffffff",
      cloudRim: "#eef6ff",
      cloudOpacity: 0.88,
    },
    grade: {
      params: {
        ky: [0, 0.09, 0.26, 0.57, 0.835, 0.95, 1],
        sat: [1.0, 1.12, 1.1],
        tintS: [0.012, -0.009],
        tintM: [0.0, 0.0],
        tintH: [-0.006, 0.003],
        vig: [0.18, 0.44],
      },
      amount: 0.72,
    },
    post: {
      exposure: 1.03,
      bloomThreshold: 0.88,
      bloomIntensity: 0.22,
      grainOpacity: 0.022,
      ssaoIntensity: 1.08,
      ssaoRadius: 0.045,
      defaultDofCInf: 3.4,
    },
    cardLight: {
      tint: "#fff5e6",
      shade: "#415e72",
      rimColor: "#fff8e8",
      rimStrength: 0.35,
    },
    scatter: {
      sunGlowCol: "#fff0cf",
      sunGlowStr: 0.28,
      horizonWarm: 0.08,
      stars: 0.0,
      wetness: 0.0,
    },
  },

  overcast_soft: {
    id: "overcast_soft",
    hdri: "day",
    envIntensity: 0.72,
    sun: {
      color: "#eef3f8",
      intensity: 1.55,
      defaultEl: 46,
      defaultAzOffset: 35,
      shadowRadius: 3.6,
      shadowBias: -0.0002,
      shadowNormalBias: 0.014,
    },
    hemi: {
      skyColor: "#a8bfd6",
      groundColor: "#8e847a",
      intensity: 0.44,
    },
    fog: {
      type: "exp2",
      color: "#c5d1dc",
      density: 0.014,
      near: 16,
      far: 85,
    },
    sky: {
      c: ["#dce3ea", "#c4cfd9", "#9fb1c4", "#7a92aa", "#5d7791"],
      e: [0, 8, 20, 38, 66],
      cloudColor: "#e6ecf2",
      cloudRim: "#f2f6fa",
      cloudOpacity: 0.85,
    },
    grade: {
      params: {
        ky: [0, 0.09, 0.255, 0.56, 0.825, 0.94, 1],
        sat: [0.98, 1.08, 1.06],
        tintS: [0.01, -0.006],
        tintM: [0.0, 0.0],
        tintH: [-0.003, 0.0],
        vig: [0.2, 0.43],
      },
      amount: 0.64,
    },
    post: {
      exposure: 1.0,
      bloomThreshold: 0.92,
      bloomIntensity: 0.18,
      grainOpacity: 0.024,
      ssaoIntensity: 1.2,
      ssaoRadius: 0.05,
      defaultDofCInf: 3.6,
    },
    cardLight: {
      tint: "#eef2f6",
      shade: "#4c5c6c",
      rimColor: "#e4edf5",
      rimStrength: 0.26,
    },
    scatter: {
      sunGlowCol: "#e8eff5",
      sunGlowStr: 0.12,
      horizonWarm: 0.04,
      stars: 0.0,
      wetness: 0.25,
    },
  },

  night_rain: {
    id: "night_rain",
    hdri: "night",
    envIntensity: 0.42,
    sun: {
      color: "#8ebcf2",
      intensity: 1.15,
      defaultEl: 34,
      defaultAzOffset: -48,
      shadowRadius: 2.8,
      shadowBias: -0.00022,
      shadowNormalBias: 0.014,
    },
    hemi: {
      skyColor: "#335482",
      groundColor: "#423326",
      intensity: 0.28,
    },
    fog: {
      type: "exp2",
      color: "#142436",
      density: 0.021,
      near: 9,
      far: 52,
    },
    sky: {
      c: ["#243d5c", "#182c48", "#102036", "#0b1628", "#060c18"],
      e: [0, 8, 20, 38, 68],
      cloudColor: "#294163",
      cloudRim: "#5c86bd",
      cloudOpacity: 0.72,
    },
    grade: {
      params: {
        ky: [0, 0.08, 0.225, 0.52, 0.805, 0.94, 1],
        sat: [0.92, 1.06, 1.14],
        tintS: [0.012, -0.016],
        tintM: [0.004, -0.005],
        tintH: [-0.014, 0.008],
        vig: [0.28, 0.36],
      },
      amount: 0.76,
    },
    post: {
      exposure: 1.06,
      bloomThreshold: 0.78,
      bloomIntensity: 0.3,
      grainOpacity: 0.032,
      ssaoIntensity: 1.15,
      ssaoRadius: 0.048,
      defaultDofCInf: 4.2,
    },
    cardLight: {
      tint: "#c4d7ef",
      shade: "#263c57",
      rimColor: "#a2c9fa",
      rimStrength: 0.55,
    },
    scatter: {
      sunGlowCol: "#638ec2",
      sunGlowStr: 0.32,
      horizonWarm: 0.0,
      stars: 0.75,
      wetness: 1.0,
    },
  },

  interior_warm: {
    id: "interior_warm",
    hdri: "day",
    envIntensity: 0.38,
    sun: {
      color: "#ffd19c",
      intensity: 2.1,
      defaultEl: 40,
      defaultAzOffset: 45,
      shadowRadius: 2.2,
      shadowBias: -0.0002,
      shadowNormalBias: 0.012,
    },
    hemi: {
      skyColor: "#f2d6b0",
      groundColor: "#8f6544",
      intensity: 0.32,
    },
    fog: {
      type: "exp2",
      color: "#6b543f",
      density: 0.004,
      near: 14,
      far: 70,
    },
    sky: {
      c: ["#9e856c", "#836c57", "#695645", "#514133", "#3a2e24"],
      e: [0, 8, 20, 40, 70],
      cloudColor: "#ebd7be",
      cloudRim: "#ffe6c4",
      cloudOpacity: 0.4,
    },
    grade: {
      params: {
        ky: [0, 0.095, 0.26, 0.57, 0.835, 0.945, 1],
        sat: [0.98, 1.1, 1.08],
        tintS: [0.008, -0.004],
        tintM: [-0.004, 0.004],
        tintH: [-0.012, 0.007],
        vig: [0.24, 0.4],
      },
      amount: 0.72,
    },
    post: {
      exposure: 1.06,
      bloomThreshold: 0.82,
      bloomIntensity: 0.26,
      grainOpacity: 0.028,
      ssaoIntensity: 1.18,
      ssaoRadius: 0.045,
      defaultDofCInf: 5.0,
    },
    cardLight: {
      tint: "#ffe4c4",
      shade: "#5c4a40",
      rimColor: "#ffdca8",
      rimStrength: 0.45,
    },
    scatter: {
      sunGlowCol: "#ffdca8",
      sunGlowStr: 0.0,
      horizonWarm: 0.0,
      stars: 0.0,
      wetness: 0.0,
    },
  },

  underwater: {
    id: "underwater",
    hdri: "day",
    envIntensity: 0.52,
    sun: {
      color: "#d4f5b8",
      intensity: 3.15,
      defaultEl: 72,
      defaultAzOffset: 22,
      shadowRadius: 2.4,
      shadowBias: -0.00022,
      shadowNormalBias: 0.015,
    },
    hemi: {
      skyColor: "#84ba7c",
      groundColor: "#203422",
      intensity: 0.4,
    },
    fog: {
      type: "exp2",
      color: "#28573a",
      density: 0.042,
      near: 4,
      far: 28,
    },
    sky: {
      c: ["#3b6949", "#2c5439", "#1f422d", "#153221", "#0c2216"],
      e: [0, 8, 20, 40, 70],
      cloudColor: "#8fc487",
      cloudRim: "#d4f2ba",
      cloudOpacity: 0.35,
    },
    grade: {
      params: {
        ky: [0, 0.06, 0.21, 0.56, 0.86, 0.965, 1],
        sat: [0.98, 1.18, 1.18],
        tintS: [0.008, -0.018],
        tintM: [-0.005, -0.01],
        tintH: [-0.016, 0.004],
        vig: [0.26, 0.38],
      },
      amount: 0.78,
    },
    post: {
      exposure: 1.04,
      bloomThreshold: 0.82,
      bloomIntensity: 0.28,
      grainOpacity: 0.025,
      ssaoIntensity: 1.0,
      ssaoRadius: 0.045,
      defaultDofCInf: 4.8,
    },
    cardLight: {
      tint: "#d0f0b4",
      shade: "#264833",
      rimColor: "#d9f7b8",
      rimStrength: 0.48,
    },
    scatter: {
      sunGlowCol: "#b8eb98",
      sunGlowStr: 0.25,
      horizonWarm: 0.0,
      stars: 0.0,
      wetness: 0.0,
    },
  },
};

export function resolvePbrProfile(light: LightKey, customProfile?: PbrProfileId): PbrQualityProfile {
  if (customProfile) return PBR_PROFILES[customProfile];
  switch (light) {
    case "golden":
      return PBR_PROFILES.golden_hour;
    case "day":
      return PBR_PROFILES.midday_clear;
    case "night":
    case "moody":
      return PBR_PROFILES.night_rain;
    case "indoor":
      return PBR_PROFILES.interior_warm;
    case "underwater":
      return PBR_PROFILES.underwater;
    default:
      return PBR_PROFILES.golden_hour;
  }
}
