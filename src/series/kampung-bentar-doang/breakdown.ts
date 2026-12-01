// Orthogonal L1 StoryBreakdown for "Di Kampung Ini, Tiap Bilang 'Bentar Doang', Matahari Loncat Tiga Jam!"
// 3 completely original locations (Morning Wet Market Plaza, Roadside Tire Repair Stand, Village Home Yard)
// tested across full diurnal arc (morning -> midday -> golden -> dusk -> starlit night).
import { snapOnSurface } from "../../core/propContract";
import { LocationBible, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";

// ============================================================================
// 1. LOC_PASAR_PAGI — Pasar Pagi Pinggir Sawah (z = -70..20, 220m forest_valley)
// ============================================================================
const pasarGround = { id: "pasar_ground", kind: "ground" as const, xMin: -24, xMax: 24, zMin: -70, zMax: 20, topY: 0 };
const plazaPad = { id: "plaza_pad", kind: "terrace" as const, xMin: -4.8, xMax: 4.8, zMin: -14.5, zMax: 4.5, topY: 0.04 };

const lapakAniAnchor = snapOnSurface(plazaPad, -2.35, -4.0, 1.0, 0.12);
const lapakSayurAnchor = snapOnSurface(plazaPad, 2.35, -6.0, 1.0, 0.12);
const tuguJamAnchor = snapOnSurface(plazaPad, 1.45, -9.6, 0.72, 0.12);
const papanPasarAnchor = snapOnSurface(plazaPad, -2.25, -8.6, 0.35, 0.12);

export const LOC_PASAR_PAGI: LocationBible = {
  id: "loc_pasar_pagi",
  name: "Pasar Pagi Pinggir Sawah & Tugu Jam",
  horizon: { biome: "forest_valley", terrainRadiusM: 220 },
  surfaces: [pasarGround, plazaPad],
  hazardCorridors: [{ id: "market_walkway", axis: "x", centerCoord: 0, halfWidth: 0.85, structureSetback: 0.45 }],
  heroProps: [
    {
      id: "tugu_jam_desa",
      role: "hero",
      kind: "monument",
      x: tuguJamAnchor.x,
      y: tuguJamAnchor.y,
      z: tuguJamAnchor.z,
      radius: 0.72,
      height: 3.6,
      explicitColor: "#c7bca4",
      criticalPoints: [
        [tuguJamAnchor.x, 3.19, tuguJamAnchor.z + 0.4],
        [tuguJamAnchor.x, 1.4, tuguJamAnchor.z],
      ],
    },
    {
      id: "lapak_bu_ani",
      role: "hero",
      kind: "stall",
      x: lapakAniAnchor.x,
      y: lapakAniAnchor.y,
      z: lapakAniAnchor.z,
      radius: 1.0,
      height: 2.3,
      explicitColor: "#3a6953",
      criticalPoints: [
        [lapakAniAnchor.x, 1.2, lapakAniAnchor.z],
        [lapakAniAnchor.x, 2.04, lapakAniAnchor.z + 0.6],
      ],
    },
    {
      id: "keranjang_terasi",
      role: "hero",
      kind: "basket",
      x: -1.45,
      y: 0.04,
      z: -1.8,
      radius: 0.28,
      height: 0.85,
      explicitColor: "#9c7444",
    },
    {
      id: "sepeda_ujang",
      role: "hero",
      kind: "bicycle",
      x: 1.45,
      y: 0.04,
      z: -1.6,
      radius: 0.42,
      height: 1.05,
      explicitColor: "#2e5446",
    },
    {
      id: "papan_pasar",
      role: "hero",
      kind: "sign",
      x: papanPasarAnchor.x,
      y: papanPasarAnchor.y,
      z: papanPasarAnchor.z,
      radius: 0.35,
      height: 1.55,
      explicitColor: "#b0a388",
    },
  ],
  ambientProps: [
    {
      id: "lapak_sayur_2",
      role: "ambient",
      kind: "stall",
      x: lapakSayurAnchor.x,
      y: lapakSayurAnchor.y,
      z: lapakSayurAnchor.z,
      radius: 1.0,
      height: 2.3,
      explicitColor: "#8c4a32",
    },
  ],
  baseMaterialPalette: [
    { id: "pasar_cobble", albedoHex: "#7d776b", roughness: 0.92 },
    { id: "teak_stall", albedoHex: "#78573b", roughness: 0.87 },
    { id: "clock_parchment", albedoHex: "#b0a388", roughness: 0.9 },
  ],
  hazardWatchlist: [
    "Keep central walkway x=[-1.0..1.0] open between stalls and bicycles",
    "Never clip character cards into stall roofs or Tugu Jam pedestal",
  ],
};

// ============================================================================
// 2. LOC_BENGKEL_JALAN — Tambal Ban Pinggir Jalan Desa (z = 34..82)
// ============================================================================
const roadVerge = { id: "road_verge", kind: "ground" as const, xMin: -26, xMax: 26, zMin: 34, zMax: 82, topY: 0 };
const bengkelPad = { id: "bengkel_pad", kind: "terrace" as const, xMin: -5.4, xMax: -1.85, zMin: 53.5, zMax: 61.5, topY: 0.08 };

const kiosBanAnchor = snapOnSurface(bengkelPad, -3.55, 57.5, 1.25, 0.12);
const kompresorAnchor = snapOnSurface(bengkelPad, -2.35, 59.6, 0.35, 0.12);
const sepedaBengkelAnchor = snapOnSurface(bengkelPad, -2.32, 55.4, 0.38, 0.08);

export const LOC_BENGKEL_JALAN: LocationBible = {
  id: "loc_bengkel_jalan",
  name: "Bengkel Tambal Ban & Jalan Desa",
  horizon: { biome: "forest_valley", terrainRadiusM: 220 },
  surfaces: [roadVerge, bengkelPad],
  hazardCorridors: [{ id: "village_asphalt_road", axis: "x", centerCoord: 0.4, halfWidth: 1.55, structureSetback: 0.75 }],
  heroProps: [
    {
      id: "kios_tambal_ban",
      role: "hero",
      kind: "stall",
      x: kiosBanAnchor.x,
      y: kiosBanAnchor.y,
      z: kiosBanAnchor.z,
      radius: 1.25,
      height: 2.35,
      explicitColor: "#4f6070",
      criticalPoints: [
        [kiosBanAnchor.x, 1.5, kiosBanAnchor.z],
        [kiosBanAnchor.x, 1.88, kiosBanAnchor.z + 0.9],
      ],
    },
    {
      id: "kompresor_ban",
      role: "hero",
      kind: "compressor",
      x: kompresorAnchor.x,
      y: kompresorAnchor.y,
      z: kompresorAnchor.z,
      radius: 0.35,
      height: 0.85,
      explicitColor: "#9e4132",
    },
    {
      id: "papan_tambal_ban",
      role: "hero",
      kind: "sign",
      x: -1.65,
      y: 0,
      z: 54.2,
      radius: 0.32,
      height: 1.55,
      explicitColor: "#b0a388",
    },
    {
      id: "sepeda_bengkel",
      role: "hero",
      kind: "bicycle",
      x: sepedaBengkelAnchor.x,
      y: sepedaBengkelAnchor.y,
      z: sepedaBengkelAnchor.z,
      radius: 0.38,
      height: 1.05,
      explicitColor: "#2e5446",
    },
  ],
  ambientProps: [
    {
      id: "pos_seberang",
      role: "ambient",
      kind: "structure",
      x: 4.35,
      y: 0,
      z: 53.0,
      radius: 1.15,
      height: 2.6,
      explicitColor: "#8f7154",
    },
  ],
  baseMaterialPalette: [
    { id: "village_asphalt", albedoHex: "#555961", roughness: 0.88 },
    { id: "corrugated_zinc", albedoHex: "#4f6070", roughness: 0.62, metalness: 0.42 },
    { id: "compressor_red", albedoHex: "#9e4132", roughness: 0.46, metalness: 0.32 },
  ],
  hazardWatchlist: [
    "Keep asphalt road x=[-1.15..1.95] unobstructed by kiosk or waiting bench",
    "Frame red compressor & TAMBAL BAN sign cleanly beside actors",
  ],
};

// ============================================================================
// 3. LOC_HALAMAN_RUMAH — Halaman & Teras Rumah Ujang (z = 94..144)
// ============================================================================
const yardGround = { id: "yard_ground", kind: "ground" as const, xMin: -26, xMax: 26, zMin: 94, zMax: 144, topY: 0 };
const terasLantai = { id: "teras_lantai", kind: "terrace" as const, xMin: -3.2, xMax: 3.2, zMin: 114.2, zMax: 117.6, topY: 0.22 };
const mejaTerasAnchor = snapOnSurface(terasLantai, 2.05, 116.5, 0.42, 0.12);

export const LOC_HALAMAN_RUMAH: LocationBible = {
  id: "loc_halaman_rumah",
  name: "Halaman & Teras Rumah Ujang",
  horizon: { biome: "suburban_rail", terrainRadiusM: 220 },
  surfaces: [yardGround, terasLantai],
  heroProps: [
    {
      id: "rumah_ujang",
      role: "hero",
      kind: "house",
      x: 0.0,
      y: 0,
      z: 114.0,
      radius: 2.2,
      height: 4.8,
      explicitColor: "#c9c4af",
      criticalPoints: [
        [0, 1.8, 114.0],
        [-1.18, 1.35, 114.1],
        [0, 2.3, 114.85],
      ],
    },
    {
      id: "gerbang_halaman",
      role: "hero",
      kind: "barrier",
      x: 1.85,
      y: 0,
      z: 119.8,
      radius: 0.45,
      height: 1.25,
      explicitColor: "#6d4e34",
    },
    {
      id: "sepeda_parkir",
      role: "hero",
      kind: "bicycle",
      x: -2.55,
      y: 0,
      z: 118.2,
      radius: 0.42,
      height: 1.05,
      explicitColor: "#2e5446",
    },
    {
      id: "meja_teras",
      role: "hero",
      kind: "table",
      x: mejaTerasAnchor.x,
      y: mejaTerasAnchor.y,
      z: mejaTerasAnchor.z,
      radius: 0.42,
      height: 0.85,
      explicitColor: "#6d4e34",
    },
    {
      id: "papan_alamat",
      role: "hero",
      kind: "sign",
      x: -1.15,
      y: 0,
      z: 121.2,
      radius: 0.35,
      height: 1.35,
      explicitColor: "#b0a388",
    },
  ],
  ambientProps: [
    {
      id: "pot_halaman",
      role: "ambient",
      kind: "plant",
      x: 2.85,
      y: 0,
      z: 118.4,
      radius: 0.35,
      height: 0.85,
      explicitColor: "#8f543e",
    },
  ],
  baseMaterialPalette: [
    { id: "sage_cream_plaster", albedoHex: "#c9c4af", roughness: 0.9 },
    { id: "maroon_shutters", albedoHex: "#5c3d38", roughness: 0.74 },
    { id: "yard_earth", albedoHex: "#565a44", roughness: 0.95 },
  ],
  hazardWatchlist: [
    "Activate warm porch PointLight + doorway interior glow on night payoff beats",
    "Keep veranda table & bicycle clear of front doorway x=-1.18 sightline",
  ],
};

// ============================================================================
// 4. STORY BEATS (16 Dynamic Shots Across Diurnal Time-Jump Arc)
// ============================================================================
export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Hook A — Pasar Pagi & Tugu Jam",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "morning", weather: "clear", tone: "tense" },
    camera: { pos: [-1.4, 0.72, -2.2], look: [0.95, 1.95, -9.2], fov: 48, roll: 0 },
    beatIntent: "Hook sentence 1: Di kampung ini, tiap bilang bentar doang...",
    requiredInFrameProps: ["tugu_jam_desa"],
  },
  {
    id: 2,
    label: "Hook B — Tugu Jam Melompat",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "tense" },
    camera: { pos: [0.45, 2.25, -4.4], look: [1.45, 2.45, -9.6], fov: 44, roll: 0.05 },
    beatIntent: "Hook sentence 2: ...matahari langsung loncat tiga jam!",
    requiredInFrameProps: ["tugu_jam_desa"],
  },
  {
    id: 3,
    label: "Setting — Pasar Pagi Jam 07:00",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "morning", weather: "breeze", tone: "warm" },
    camera: { pos: [0.45, 3.35, 6.4], look: [-0.25, 1.1, -4.2], fov: 62, roll: 0 },
    beatIntent: "Jam tujuh pagi Bang Ujang berangkat ke pasar beli terasi",
    requiredInFrameProps: ["lapak_bu_ani", "sepeda_ujang"],
  },
  {
    id: 4,
    label: "Setting — Pamit Bentar Doang",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "morning", weather: "clear", tone: "warm" },
    camera: { pos: [0.95, 1.42, 2.2], look: [-1.85, 1.05, -3.4], fov: 48, roll: 0 },
    beatIntent: "Ujang di depan lapak terasi Bu Ani",
    requiredInFrameProps: ["lapak_bu_ani", "keranjang_terasi"],
  },
  {
    id: 5,
    label: "Escalation 1 — Ngobrol Mang Ojo",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "morning", weather: "breeze", tone: "cozy" },
    camera: { pos: [-1.35, 1.48, 1.4], look: [0.15, 1.45, -8.5], fov: 50, roll: 0 },
    beatIntent: "Ketemu Mang Ojo lalu keceplosan bilang sebentar doang",
    requiredInFrameProps: ["papan_pasar", "tugu_jam_desa"],
  },
  {
    id: 6,
    label: "Time Jump 1 — Jam 10 Siang Terik",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "midday", weather: "clear", tone: "tense" },
    camera: { pos: [3.2, 0.72, 3.8], look: [-0.85, 1.55, -6.2], fov: 62, roll: -0.05 },
    beatIntent: "Seketika wush! Jarum jam melesat ke jam 10 siang, lapak tutup",
    requiredInFrameProps: ["tugu_jam_desa", "lapak_bu_ani"],
  },
  {
    id: 7,
    label: "Reaction CU — Lapak Kosong Melompong",
    locationId: "loc_pasar_pagi",
    mood: { timeOfDay: "midday", weather: "clear", tone: "warm" },
    camera: { pos: [0.95, 1.44, 0.55], look: [-1.95, 1.22, -3.85], fov: 40, roll: 0 },
    beatIntent: "Ujang heran pasar sudah tutup semua siang bolong",
    requiredInFrameProps: ["lapak_bu_ani"],
  },
  {
    id: 8,
    label: "Escalation 2 — Bengkel Tambal Ban",
    locationId: "loc_bengkel_jalan",
    mood: { timeOfDay: "midday", weather: "clear", tone: "warm" },
    camera: { pos: [2.35, 2.45, 65.2], look: [-2.15, 1.15, 56.5], fov: 56, roll: 0 },
    beatIntent: "Ban sepeda kempes di pinggir jalan depan bengkel tambal ban",
    requiredInFrameProps: ["kios_tambal_ban", "papan_tambal_ban", "sepeda_bengkel"],
  },
  {
    id: 9,
    label: "Bengkel Two-Shot — Isi Angin Bentar",
    locationId: "loc_bengkel_jalan",
    mood: { timeOfDay: "midday", weather: "breeze", tone: "cozy" },
    camera: { pos: [0.35, 1.38, 63.2], look: [-2.85, 1.12, 58.2], fov: 46, roll: 0 },
    beatIntent: "Ujang minta isi angin bentar doang di sebelah kompresor merah",
    requiredInFrameProps: ["kompresor_ban", "kios_tambal_ban"],
  },
  {
    id: 10,
    label: "Kang Ban Warning — Dutch CU",
    locationId: "loc_bengkel_jalan",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "tense" },
    camera: { pos: [0.35, 1.48, 62.0], look: [-3.1, 1.25, 57.5], fov: 42, roll: 0.06 },
    beatIntent: "Kang Bengkel melarang tapi terlambat",
    requiredInFrameProps: ["kios_tambal_ban"],
  },
  {
    id: 11,
    label: "Time Jump 2 — Senja Jam 5 Sore",
    locationId: "loc_bengkel_jalan",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "mystery" },
    camera: { pos: [2.25, 0.72, 65.6], look: [-2.15, 1.25, 56.2], fov: 60, roll: -0.04 },
    beatIntent: "Matahari langsung anjlok ke senja oranye jam lima sore",
    requiredInFrameProps: ["papan_tambal_ban", "kios_tambal_ban"],
  },
  {
    id: 12,
    label: "Climax — Gowes Panik ke Gerbang Rumah",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "dusk", weather: "breeze", tone: "tense", hasWarmSource: true },
    camera: { pos: [0.2, 2.95, 129.4], look: [0.0, 1.5, 117.5], fov: 60, roll: 0 },
    beatIntent: "Ujang ngebut pulang melewati gerbang halaman rumah",
    requiredInFrameProps: ["rumah_ujang", "gerbang_halaman", "papan_alamat"],
  },
  {
    id: 13,
    label: "Keceplosan di Pagar — Bentar Doang",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "dusk", weather: "clear", tone: "tense", hasWarmSource: true },
    camera: { pos: [2.95, 1.42, 125.2], look: [-1.15, 1.25, 116.2], fov: 54, roll: 0 },
    beatIntent: "Disapa tetangga di pagar, keceplosan bentar doang lagi",
    requiredInFrameProps: ["rumah_ujang", "sepeda_parkir"],
  },
  {
    id: 14,
    label: "Time Jump 3 — Malam Gulita Berbintang",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "night", weather: "clear", tone: "mystery", hasWarmSource: true },
    camera: { pos: [-1.85, 0.55, 123.6], look: [0.0, 2.35, 114.5], fov: 62, roll: 0.04 },
    beatIntent: "Blap! Langit langsung malam gelap bertabur bintang",
    requiredInFrameProps: ["rumah_ujang"],
  },
  {
    id: 15,
    label: "Pivot A — Planning Fallacy di Halaman",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [0.65, 1.62, 124.2], look: [0.25, 1.55, 115.4], fov: 52, roll: 0 },
    beatIntent: "Penjelasan Planning Fallacy di teras rumah malam",
    requiredInFrameProps: ["rumah_ujang", "meja_teras"],
  },
  {
    id: 16,
    label: "Pivot B — Rencana Mulus vs Obrolan",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [0.85, 1.55, 124.8], look: [-1.45, 1.30, 115.2], fov: 54, roll: 0 },
    beatIntent: "Kamera merapat ke teras sambil menjelaskan gangguan di jalan",
    requiredInFrameProps: ["rumah_ujang", "sepeda_parkir"],
  },
  {
    id: 17,
    label: "Reveal — Pintu Terbuka & Bu Marni",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "night", weather: "clear", tone: "tense", hasWarmSource: true },
    camera: { pos: [0.45, 1.45, 119.4], look: [-0.85, 1.42, 114.2], fov: 42, roll: 0 },
    beatIntent: "Pintu teras berderit terbuka menampilkan Bu Marni membawa panci sayur",
    requiredInFrameProps: ["rumah_ujang"],
  },
  {
    id: 18,
    label: "Callback Punchline — Panci vs Terasi",
    locationId: "loc_halaman_rumah",
    mood: { timeOfDay: "night", weather: "clear", tone: "cozy", hasWarmSource: true },
    camera: { pos: [-0.35, 1.46, 118.2], look: [-0.65, 1.52, 114.4], fov: 36, roll: 0 },
    beatIntent: "Bu Marni menyindir, Ujang cengengesan mengacungkan sebungkus terasi",
    requiredInFrameProps: ["rumah_ujang"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kampung Bentar Doang — Di Kampung Ini, Tiap Bilang 'Bentar Doang', Matahari Loncat Tiga Jam",
  locations: [LOC_PASAR_PAGI, LOC_BENGKEL_JALAN, LOC_HALAMAN_RUMAH],
  beats: STORY_BEATS,
};

export const STORY_AUDIT = validateStoryBreakdown(STORY_BREAKDOWN);
