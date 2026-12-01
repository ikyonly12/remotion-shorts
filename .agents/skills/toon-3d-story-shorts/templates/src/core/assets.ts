// Modular Asset Preloader & Procedural Screen Media Engine for Cinematic PBR & Toon 3D Shorts.
// Zero hardcoded story lock-in: loads CC0 HDRIs (baked to PMREM), PBR texture sets, and GLB models
// deterministically so Remotion waitForAssets() delays frame capture until GPU textures are ready.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { ctex } from "./paint";

export type PBRMapTriplet = {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
};

export type LoadedAssets = {
  hdris: Record<string, THREE.DataTexture>;
  pbr: Record<string, PBRMapTriplet>;
  glbs: Record<string, THREE.Group>;
};

const texCache = new Map<string, Promise<THREE.Texture>>();
const hdrCache = new Map<string, Promise<THREE.DataTexture>>();
const glbCache = new Map<string, Promise<THREE.Group>>();
const envCache = new WeakMap<THREE.WebGLRenderer, Map<string, THREE.Texture>>();

const texLoader = new THREE.TextureLoader();
const hdrLoader = new HDRLoader();
const gltfLoader = new GLTFLoader();

function loadTex(relPath: string, srgb: boolean): Promise<THREE.Texture> {
  const key = `${relPath}|${srgb ? "srgb" : "lin"}`;
  let p = texCache.get(key);
  if (!p) {
    p = texLoader.loadAsync(staticFile(relPath)).then((t) => {
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    });
    texCache.set(key, p);
  }
  return p;
}

export function loadHDRI(relPath: string): Promise<THREE.DataTexture> {
  let p = hdrCache.get(relPath);
  if (!p) {
    p = hdrLoader.loadAsync(staticFile(relPath)).then((t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      return t;
    });
    hdrCache.set(relPath, p);
  }
  return p;
}

export function loadGLB(relPath: string): Promise<THREE.Group> {
  let p = glbCache.get(relPath);
  if (!p) {
    p = gltfLoader.loadAsync(staticFile(relPath)).then((g) => g.scene);
    glbCache.set(relPath, p);
  }
  return p;
}

export async function loadPBRTriplet(pbrId: string): Promise<PBRMapTriplet> {
  const [map, normalMap, roughnessMap] = await Promise.all([
    loadTex(`pbr/${pbrId}/diff_1k.jpg`, true),
    loadTex(`pbr/${pbrId}/nor_gl_1k.jpg`, false),
    loadTex(`pbr/${pbrId}/rough_1k.jpg`, false),
  ]);
  return { map, normalMap, roughnessMap };
}

/** Preloads any requested HDRIs, PBR texture triplets, and GLBs in parallel (cached globally per session). */
export async function preloadAssetPack(spec: {
  hdris?: Record<string, string>;
  pbr?: string[];
  glbs?: Record<string, string>;
}): Promise<LoadedAssets> {
  const hdriEntries = Object.entries(spec.hdris ?? {});
  const glbEntries = Object.entries(spec.glbs ?? {});
  const pbrIds = spec.pbr ?? [];

  const [hdrisList, pbrList, glbsList] = await Promise.all([
    Promise.all(hdriEntries.map(async ([k, path]) => [k, await loadHDRI(path)] as const)),
    Promise.all(pbrIds.map(async (id) => [id, await loadPBRTriplet(id)] as const)),
    Promise.all(glbEntries.map(async ([k, path]) => [k, await loadGLB(path)] as const)),
  ]);

  return {
    hdris: Object.fromEntries(hdrisList),
    pbr: Object.fromEntries(pbrList),
    glbs: Object.fromEntries(glbsList),
  };
}

/** Bakes a loaded HDRI equirectangular DataTexture into a filtered PMREM environment texture (cached per renderer). */
export function bakePMREMEnv(renderer: THREE.WebGLRenderer, hdrKey: string, hdrTex: THREE.DataTexture): THREE.Texture {
  let map = envCache.get(renderer);
  if (!map) {
    map = new Map<string, THREE.Texture>();
    envCache.set(renderer, map);
  }
  let baked = map.get(hdrKey);
  if (!baked) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    baked = pmrem.fromEquirectangular(hdrTex).texture;
    pmrem.dispose();
    map.set(hdrKey, baked);
  }
  return baked;
}

/** Helper to clone a PBR texture triplet with independent UV repeat scale. */
export function repPBR(triplet: PBRMapTriplet, rx: number, ry: number): PBRMapTriplet {
  const cloneTex = (t: THREE.Texture) => {
    const c = t.clone();
    c.repeat.set(rx, ry);
    c.needsUpdate = true;
    return c;
  };
  return {
    map: cloneTex(triplet.map),
    normalMap: cloneTex(triplet.normalMap),
    roughnessMap: cloneTex(triplet.roughnessMap),
  };
}

export type MediaScreenTheme = "news" | "soap_opera" | "static" | "dashboard" | "phone_feed";

/** Replaces solid placeholder cyan screens with textured animated/rich broadcast screens & subtle bevel framing. */
export function createMediaScreenTex(
  key: string,
  theme: MediaScreenTheme = "news",
  opts: { headline?: string; ticker?: string; accent?: string } = {},
): THREE.CanvasTexture {
  const { headline = "BERITA SORE • LANGSUNG", ticker = "KAMPUNG SEKITAR TETAP WASPADA CUACA EKSTREM", accent = "#d94136" } = opts;
  return ctex(`screen_${key}`, 512, 320, (g) => {
    if (theme === "static") {
      g.fillStyle = "#181d24";
      g.fillRect(0, 0, 512, 320);
      for (let y = 0; y < 320; y += 6) {
        g.fillStyle = y % 12 === 0 ? "rgba(210,225,240,0.18)" : "rgba(40,48,60,0.22)";
        g.fillRect(0, y, 512, 3);
      }
      g.fillStyle = "#f2b830";
      g.font = "900 32px 'Inter', sans-serif";
      g.textAlign = "center";
      g.fillText("SINYAL HILANG", 256, 165);
    } else if (theme === "dashboard") {
      g.fillStyle = "#101824";
      g.fillRect(0, 0, 512, 320);
      g.strokeStyle = "rgba(86,182,245,0.22)";
      g.lineWidth = 1.5;
      for (let gx = 40; gx < 500; gx += 60) {
        g.beginPath(); g.moveTo(gx, 35); g.lineTo(gx, 265); g.stroke();
      }
      g.strokeStyle = "#38bdf8";
      g.lineWidth = 4;
      g.beginPath();
      [230, 195, 208, 160, 125, 140, 82, 65].forEach((py, idx) => {
        const px = 45 + idx * 60;
        if (idx === 0) g.moveTo(px, py); else g.lineTo(px, py);
      });
      g.stroke();
    } else {
      // Broadcast TV / drama studio warm interior look + lower-third ticker
      const bg = g.createLinearGradient(0, 0, 512, 260);
      bg.addColorStop(0, theme === "news" ? "#1e3a5f" : "#4a332b");
      bg.addColorStop(1, theme === "news" ? "#2e6499" : "#875c48");
      g.fillStyle = bg;
      g.fillRect(0, 0, 512, 320);

      // Abstract studio presenter / silhouette figure + backdrop glow
      g.fillStyle = "rgba(255,220,175,0.22)";
      g.beginPath(); g.arc(256, 130, 105, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e8dfd2";
      g.beginPath(); g.arc(256, 120, 34, 0, Math.PI * 2); g.fill();
      g.fillStyle = theme === "news" ? "#212836" : "#6e3830";
      g.beginPath(); g.ellipse(256, 225, 62, 68, 0, Math.PI, 0); g.fill();

      // Studio desk & lower-third banner
      g.fillStyle = "#141923";
      g.fillRect(0, 238, 512, 82);
      g.fillStyle = accent;
      g.fillRect(20, 246, 180, 26);
      g.fillStyle = "#ffffff";
      g.font = "900 15px 'Inter', sans-serif";
      g.textAlign = "left";
      g.fillText(headline, 28, 264, 164);

      g.fillStyle = "#f2ebe0";
      g.font = "700 16px 'Inter', sans-serif";
      g.fillText(ticker, 20, 296, 472);
    }

    // Subtle CRT/LED scanlines + corner vignette so screen looks physically backlit, not neon flat
    g.fillStyle = "rgba(0,0,0,0.12)";
    for (let y = 0; y < 320; y += 4) g.fillRect(0, y, 512, 1);
    const vig = g.createRadialGradient(256, 160, 90, 256, 160, 290);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.42)");
    g.fillStyle = vig;
    g.fillRect(0, 0, 512, 320);
  });
}
