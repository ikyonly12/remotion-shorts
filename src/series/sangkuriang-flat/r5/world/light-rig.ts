// R5 world — light rigs as data + pure light/shadow math (Bagian 2).
// No imports on purpose: gate-light.mjs imports this file directly under
// Node type-stripping, so everything here must stay erasable-syntax TS.
//
// WORLD CONVENTION (shared contract, see r5-peta-ruang-rig-cahaya.md):
//   units = meters; +X = east (timur), +Y = up, +Z = south (selatan).
//   A camera south of the subject looking north (-Z) sees east on the
//   right of frame — the r4 screen convention (timur kanan, barat kiri).
//   azimuthDeg = direction TOWARD the key source, compass-style in the
//   XZ plane: 0 = east (+X), 90 = north (-Z), 180 = west (-X),
//   270 = south (+Z). elevationDeg = height of the source above horizon.
//   Shadow azimuth on flat ground = azimuthDeg + 180 (mod 360).
//   Shadow length = objectHeight / tan(elevationDeg).

export type Vec3 = readonly [number, number, number];

export interface KeyLight {
  azimuthDeg: number;
  elevationDeg: number;
  color: string;
  intensity: number;
}
export interface FillLight {
  color: string;
  intensity: number;
}
export interface RimLight {
  color: string;
  intensity: number;
}
export interface PracticalLight {
  /** world position of the flame/source, meters, location-local datum */
  pos: Vec3;
  color: string;
  /** candela-ish: illuminance at distance d is intensity / max(d,0.3)^2 */
  intensity: number;
  /** metres; renderer distance cutoff + design radius of the pool */
  radius: number;
  kind: "torch" | "lamp" | "fire" | "cloth-glow" | "window";
}
export interface AssumedCamera {
  pos: Vec3;
  lookAt: Vec3;
  fovDeg: number;
}
export interface ShotLightRig {
  shotId: string;
  locationId: string;
  timeLabel: string;
  paletteCode: string;
  /** sky gradient stops top -> horizon, from r4 color script */
  sky: readonly [string, string, string];
  fogColor: string;
  fogNear: number;
  fogFar: number;
  starAmount: number; // 0..1
  key: KeyLight;
  fill: FillLight;
  rim: RimLight;
  practicals: readonly PracticalLight[];
  celestial: "sun" | "moon" | "none";
  /** true when the disc must be visible in frame (projection-gated) */
  celestialVisible: boolean;
  /** design target for the disc centre, px in 1080x1920 (gate: +-5% width) */
  celestialTargetPx: readonly [number, number] | null;
  /** true when key sits behind the subject: shadow toward camera + rim */
  backlight: boolean;
  /** disc that is NOT the key (e.g. rising moon while key is sunset) */
  secondaryDisc: { kind: "sun" | "moon"; azimuthDeg: number; elevationDeg: number; targetPx: readonly [number, number] } | null;
  /** camera assumption until worker KAMERA locks shots.ts; gate uses it */
  assumedCamera: AssumedCamera;
  note: string;
}

const rig = (r: ShotLightRig): ShotLightRig => r;

// Practical intensities: Three.js r155+ physical lights — PointLight
// intensity is candela with decay 2, so a torch that pools ~3 lux at 2 m
// needs intensity ~12; 30-60 reads as a strong storytelling torch.
export const SHOT_LIGHT_RIGS: readonly ShotLightRig[] = [
  rig({
    shotId: "1A", locationId: "danau-perahu", timeLabel: "malam, obor",
    paletteCode: "P-MALAM", sky: ["#1B3350", "#2E4E66", "#3A4A44"],
    fogColor: "#2A4258", fogNear: 26, fogFar: 130, starAmount: 0.8,
    key: { azimuthDeg: 93, elevationDeg: 29, color: "#C4D6E2", intensity: 0.85 },
    fill: { color: "#4A6A84", intensity: 1.25 },
    rim: { color: "#F0A24A", intensity: 1.2 },
    practicals: [{ pos: [-2.6, 1.7, 2.8], color: "#E8912D", intensity: 85, radius: 20, kind: "torch" }],
    celestial: "moon", celestialVisible: true, celestialTargetPx: [800, 500],
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [2.6, 0.8, 7.5], lookAt: [-0.6, 4.6, -6], fovDeg: 65 },
    note: "Key naratif = obor kiri-depan (practical); directional = bulan lemah kanan-atas. Bayangan lambung dari obor menelan Sangkuriang.",
  }),
  rig({
    shotId: "1B", locationId: "bendungan-danau", timeLabel: "malam akhir, timur memucat",
    paletteCode: "P-MALAM", sky: ["#223E5C", "#2E5266", "#24444E"],
    fogColor: "#2E4A5E", fogNear: 40, fogFar: 190, starAmount: 0.6,
    key: { azimuthDeg: 152, elevationDeg: 26, color: "#DCE8E6", intensity: 1.15 },
    fill: { color: "#4A6A84", intensity: 1.2 },
    rim: { color: "#C8B490", intensity: 0.5 },
    practicals: [{ pos: [-4, 2.2, -2], color: "#E8912D", intensity: 70, radius: 22, kind: "torch" }],
    celestial: "moon", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 6, 34], lookAt: [0, 3.5, -20], fovDeg: 35 },
    note: "Bulan rendah di barat: cakram di luar frame portrait tele (glow kiri saja, jujur dicatat — r4 menaruhnya di frame, mustahil di fovH 20deg bersama lembah); timur kanan hanya memucat #C8B490, belum fajar.",
  }),
  rig({
    shotId: "2A", locationId: "peta", timeLabel: "grafis peta",
    paletteCode: "P-PETA", sky: ["#24402E", "#3E5F43", "#8A9A63"],
    fogColor: "#24402E", fogNear: 50, fogFar: 200, starAmount: 0,
    key: { azimuthDeg: 90, elevationDeg: 80, color: "#F2E8D0", intensity: 1.7 },
    fill: { color: "#55754E", intensity: 1.35 },
    rim: { color: "#C9A86A", intensity: 0 },
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 1.6, 9], lookAt: [0, 1.4, 0], fovDeg: 46 },
    note: "Kartu peta datar: rig netral hanya agar gate seragam; tidak ada bayangan arah di grafis.",
  }),
  rig({
    shotId: "2B", locationId: "pondok-dayang", timeLabel: "siang, celah kanopi",
    paletteCode: "P-SIANG", sky: ["#BFD9D2", "#5E7D5A", "#2F4F3A"],
    fogColor: "#9DB8A4", fogNear: 30, fogFar: 110, starAmount: 0,
    key: { azimuthDeg: 38, elevationDeg: 58, color: "#F2D98C", intensity: 2.9 },
    fill: { color: "#8FB49A", intensity: 1.25 },
    rim: { color: "#F7E3B0", intensity: 0.6 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0.4, 1.35, 5.2], lookAt: [-0.4, 1.1, -2], fovDeg: 46 },
    note: "Matahari siang tinggi dari timur laut; god ray hanya dari celah kanopi nyata, cakram tidak terlihat.",
  }),
  rig({
    shotId: "3A", locationId: "hutan-merantau", timeLabel: "pagi, backlight hutan",
    paletteCode: "P-PAGI", sky: ["#CFE0D8", "#7E97A3", "#3E5F43"],
    fogColor: "#A8BFA9", fogNear: 20, fogFar: 85, starAmount: 0,
    key: { azimuthDeg: 82, elevationDeg: 19, color: "#EFC978", intensity: 2.8 },
    fill: { color: "#7E9A86", intensity: 1.05 },
    rim: { color: "#F7E3B0", intensity: 1.1 },
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [760, 470],
    backlight: true,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 1.5, 6.4], lookAt: [0.2, 2.6, -6], fovDeg: 55 },
    note: "Matahari pagi di belakang-kanan tokoh (timur laut): bayangan ke arah kamera, rim emas di bahu/iket, depan diisi fill hutan.",
  }),
  rig({
    shotId: "3B", locationId: "hutan-merantau", timeLabel: "pagi, raking light dahi",
    paletteCode: "P-PAGI", sky: ["#F0DCA8", "#7E97A3", "#4A5A3A"],
    fogColor: "#B7C4A8", fogNear: 14, fogFar: 60, starAmount: 0,
    key: { azimuthDeg: 24, elevationDeg: 30, color: "#EFC978", intensity: 2.7 },
    fill: { color: "#8FA8B4", intensity: 0.95 },
    rim: { color: "#F7E3B0", intensity: 0.7 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0.25, 1.6, 1.15], lookAt: [0, 1.52, 0], fovDeg: 24 },
    note: "Cahaya miring dari timur (kanan) menyapu dahi agar garis luka terbaca; azimut sama keluarga dengan 5A.",
  }),
  rig({
    shotId: "3C", locationId: "hutan-merantau", timeLabel: "senja perpisahan",
    paletteCode: "P-SENJA-JALAN", sky: ["#9FB2BE", "#E8AA68", "#3A5044"],
    fogColor: "#7E8F96", fogNear: 34, fogFar: 160, starAmount: 0,
    key: { azimuthDeg: 176, elevationDeg: 11, color: "#E8AA68", intensity: 2.4 },
    fill: { color: "#6E8694", intensity: 0.95 },
    rim: { color: "#F2C078", intensity: 0.9 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [3.5, 3.2, 13], lookAt: [-1, 1.6, -14], fovDeg: 46 },
    note: "Matahari rendah barat: cakram di luar frame kiri (glow saja); bayangan pejalan memanjang ke timur, timur frame mendingin.",
  }),
  rig({
    shotId: "4A", locationId: "pertemuan-mata-air", timeLabel: "sore emas",
    paletteCode: "P-SORE", sky: ["#A8C4BC", "#F2C078", "#3A5A42"],
    fogColor: "#A9BFA5", fogNear: 24, fogFar: 95, starAmount: 0,
    key: { azimuthDeg: 158, elevationDeg: 24, color: "#F2C078", intensity: 2.5 },
    fill: { color: "#8FB49A", intensity: 0.95 },
    rim: { color: "#F7E3B0", intensity: 0.8 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 1.55, 7.2], lookAt: [0.3, 1.3, -4], fovDeg: 46 },
    note: "Sore dari barat daya (kiri-atas frame); rim emas di rambut/bahu keduanya, glint mata air.",
  }),
  rig({
    shotId: "4B", locationId: "pertemuan-mata-air", timeLabel: "sore, lamaran",
    paletteCode: "P-SORE", sky: ["#F2C078", "#6E8B6A", "#5C7048"],
    fogColor: "#A9BFA5", fogNear: 18, fogFar: 80, starAmount: 0,
    key: { azimuthDeg: 162, elevationDeg: 20, color: "#F2C078", intensity: 2.5 },
    fill: { color: "#8FB49A", intensity: 0.9 },
    rim: { color: "#F7E3B0", intensity: 0.8 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [-0.9, 1.45, 3.6], lookAt: [0.7, 1.25, -1], fovDeg: 35 },
    note: "Key sama arah 4A, elevasi turun: Dayang tersapu cahaya, Sangkuriang separuh bayang.",
  }),
  rig({
    shotId: "4C", locationId: "pertemuan-mata-air", timeLabel: "sore ke senja, ironi",
    paletteCode: "P-SORE→SENJA", sky: ["#E09A5E", "#6E8694", "#2E4A50"],
    fogColor: "#7E8F96", fogNear: 16, fogFar: 70, starAmount: 0,
    key: { azimuthDeg: 168, elevationDeg: 13, color: "#E8A860", intensity: 2.1 },
    fill: { color: "#6E8694", intensity: 0.95 },
    rim: { color: "#F2C078", intensity: 0.7 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 1.55, 1.5], lookAt: [0.1, 1.5, 0], fovDeg: 24 },
    note: "Matahari turun selama 4A-4C (elevasi 24->20->13); dingin senja masuk sebagai fill dari timur.",
  }),
  rig({
    shotId: "5A", locationId: "pertemuan-mata-air", timeLabel: "senja terakhir, pengenalan",
    paletteCode: "P-SENJA-SYARAT", sky: ["#6E8694", "#4A6672", "#2E4A50"],
    fogColor: "#5E7484", fogNear: 14, fogFar: 60, starAmount: 0.05,
    key: { azimuthDeg: 172, elevationDeg: 8, color: "#E09A5E", intensity: 2.1 },
    fill: { color: "#5E7E8E", intensity: 1.05 },
    rim: { color: "#E8A860", intensity: 0.6 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0.15, 1.6, 0.95], lookAt: [0, 1.54, 0], fovDeg: 24 },
    note: "Raking light senja dari barat menyapu dahi — keluarga arah sama 3B (cermin timur/barat dicatat: luka tetap terbaca).",
  }),
  rig({
    shotId: "5B", locationId: "peta", timeLabel: "grafis peta rute",
    paletteCode: "P-PETA", sky: ["#24402E", "#3E5F43", "#5E8E9C"],
    fogColor: "#24402E", fogNear: 50, fogFar: 200, starAmount: 0,
    key: { azimuthDeg: 90, elevationDeg: 80, color: "#F2E8D0", intensity: 1.7 },
    fill: { color: "#55754E", intensity: 1.35 },
    rim: { color: "#C9A86A", intensity: 0 },
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 1.6, 9], lookAt: [0, 1.4, 0], fovDeg: 46 },
    note: "Peta beranimasi: titik bendungan satu-satunya aksen terang (emissive grafis, bukan practical).",
  }),
  rig({
    shotId: "5C", locationId: "sungai-citarum", timeLabel: "senja syarat, menghadap timur",
    paletteCode: "P-SENJA-SYARAT", sky: ["#6E8694", "#E09A5E", "#3E5A64"],
    fogColor: "#6E828C", fogNear: 40, fogFar: 180, starAmount: 0.15,
    key: { azimuthDeg: 174, elevationDeg: 7, color: "#E09A5E", intensity: 2.2 },
    fill: { color: "#6E8694", intensity: 1.0 },
    rim: { color: "#E8A860", intensity: 0.85 },
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: { kind: "moon", azimuthDeg: 22, elevationDeg: 16, targetPx: [730, 540] },
    assumedCamera: { pos: [-6, 2.2, 4.5], lookAt: [14, 3.4, -6], fovDeg: 55 },
    note: "Key sisa barat (kiri) membuat bayangan Dayang memanjang ke timur searah tunjuk; bulan terbit timur = cakram di arah berlawanan key, digambar dari data bulan terpisah di scene (lihat doc).",
  }),
  rig({
    shotId: "6A", locationId: "pembangunan-malam", timeLabel: "malam kerja, obor",
    paletteCode: "P-MALAM", sky: ["#1B3350", "#2E4E66", "#1E363C"],
    fogColor: "#243E56", fogNear: 24, fogFar: 120, starAmount: 0.85,
    key: { azimuthDeg: 128, elevationDeg: 42, color: "#C4D6E2", intensity: 0.95 },
    fill: { color: "#4A6A84", intensity: 1.25 },
    rim: { color: "#F0A24A", intensity: 1.2 },
    practicals: [
      { pos: [2.8, 1.8, 2.4], color: "#E8912D", intensity: 95, radius: 20, kind: "torch" },
      { pos: [-5.5, 1.8, -4.5], color: "#E8912D", intensity: 75, radius: 18, kind: "torch" },
    ],
    celestial: "moon", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0.6, 1.4, 6.8], lookAt: [-0.4, 1.5, -5], fovDeg: 65 },
    note: "Dua obor = dua bayangan radial; bulan dingin dari barat laut. Rima cahaya 1A.",
  }),
  rig({
    shotId: "6B", locationId: "bendungan-danau", timeLabel: "malam, hampir selesai",
    paletteCode: "P-MALAM", sky: ["#1B3350", "#2E5266", "#1E3E4A"],
    fogColor: "#2A4258", fogNear: 38, fogFar: 190, starAmount: 0.7,
    key: { azimuthDeg: 128, elevationDeg: 15, color: "#DCE8E6", intensity: 1.25 },
    fill: { color: "#4A6A84", intensity: 1.2 },
    rim: { color: "#F0A24A", intensity: 0.7 },
    practicals: [
      { pos: [-3, 3.4, -3], color: "#E8912D", intensity: 85, radius: 24, kind: "torch" },
      { pos: [7, 2.4, -8], color: "#E8912D", intensity: 70, radius: 22, kind: "torch" },
    ],
    celestial: "moon", celestialVisible: true, celestialTargetPx: [360, 400],
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [16, 4.5, 22], lookAt: [-8, 5.5, -14], fovDeg: 46 },
    note: "Bulan bergerak ke barat (azimut tetap 128, elevasi 42->15 sejak 6A = waktu dipercepat); kamera miring barat laut agar cakram masuk frame portrait; timur tetap gelap.",
  }),
  rig({
    shotId: "7A", locationId: "bukit-kain-merah", timeLabel: "malam, kain merah",
    paletteCode: "P-FAJAR-BUATAN", sky: ["#223E5C", "#8E1E14", "#2A3E44"],
    fogColor: "#3A3E4A", fogNear: 24, fogFar: 120, starAmount: 0.5,
    key: { azimuthDeg: 150, elevationDeg: 24, color: "#C4D6E2", intensity: 0.9 },
    fill: { color: "#4A6A84", intensity: 1.2 },
    rim: { color: "#C94A2E", intensity: 1.0 },
    practicals: [{ pos: [1.6, 2.0, 0.6], color: "#D93A22", intensity: 55, radius: 16, kind: "cloth-glow" }],
    celestial: "moon", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [-0.4, 0.9, 5.6], lookAt: [0.5, 1.7, -4], fovDeg: 65 },
    note: "Cahaya merah lahir dari kain (practical di posisi kain, intensitas naik selama kibasan — animasi di scene, data = puncak).",
  }),
  rig({
    shotId: "7B", locationId: "bukit-kain-merah", timeLabel: "fajar buatan",
    paletteCode: "P-FAJAR-BUATAN", sky: ["#D93A22", "#F07A2E", "#14273A"],
    fogColor: "#6E3A30", fogNear: 44, fogFar: 210, starAmount: 0.25,
    key: { azimuthDeg: 8, elevationDeg: 6, color: "#F07A2E", intensity: 2.4 },
    fill: { color: "#446274", intensity: 0.9 },
    rim: { color: "#C94A2E", intensity: 1.1 },
    practicals: [{ pos: [16, 7, -10], color: "#D93A22", intensity: 110, radius: 48, kind: "cloth-glow" }],
    celestial: "none", celestialVisible: false, celestialTargetPx: null,
    backlight: true,
    secondaryDisc: null,
    assumedCamera: { pos: [-6, 7, 34], lookAt: [4, 4, -24], fovDeg: 35 },
    note: "Fajar buatan terlalu merah dari timur, TANPA cakram matahari (celestial none — itu informasi ceritanya); bayangan panjang ke barat/kamera.",
  }),
  rig({
    shotId: "7C", locationId: "pondok-dayang", timeLabel: "fajar buatan, ayam",
    paletteCode: "P-FAJAR-BUATAN", sky: ["#F07A2E", "#D95A34", "#2A3E44"],
    fogColor: "#7A4A3E", fogNear: 18, fogFar: 90, starAmount: 0.1,
    key: { azimuthDeg: 14, elevationDeg: 9, color: "#F07A2E", intensity: 2.6 },
    fill: { color: "#446274", intensity: 1.0 },
    rim: { color: "#F7C46A", intensity: 1.1 },
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0.2, 0.55, 2.1], lookAt: [0, 0.75, -2], fovDeg: 24 },
    note: "Rim merah di jengger/bulu leher; tubuh siluet gelap kehijauan.",
  }),
  rig({
    shotId: "8A", locationId: "danau-perahu", timeLabel: "fajar asli pucat, tendangan",
    paletteCode: "P-PAGI-ASLI", sky: ["#A8BCC6", "#E4D4B0", "#3A3E36"],
    fogColor: "#A8BCC6", fogNear: 30, fogFar: 150, starAmount: 0,
    key: { azimuthDeg: 12, elevationDeg: 10, color: "#E4D4B0", intensity: 2.6 },
    fill: { color: "#A8BCC6", intensity: 1.15 },
    rim: { color: "#F2E2B4", intensity: 0.8 },
    practicals: [{ pos: [-14, 5, -8], color: "#C94A2E", intensity: 45, radius: 36, kind: "cloth-glow" }],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [-2.2, 0.9, 8.5], lookAt: [1.5, 2.2, -8], fovDeg: 65 },
    note: "Dua fajar berpisah: key pucat timur, sisa merah buatan memudar di barat (practical barat, intensitas turun selama shot).",
  }),
  rig({
    shotId: "8B", locationId: "gunung", timeLabel: "pagi bersih, gunung",
    paletteCode: "P-PAGI-ASLI", sky: ["#BCD6DC", "#F2E2B4", "#3E5F43"],
    fogColor: "#DCE6DC", fogNear: 40, fogFar: 220, starAmount: 0,
    key: { azimuthDeg: 28, elevationDeg: 26, color: "#F2E2B4", intensity: 2.7 },
    fill: { color: "#AEC6D2", intensity: 0.95 },
    rim: { color: "#F7E3B0", intensity: 0.6 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [0, 5, 42], lookAt: [0, 7, -30], fovDeg: 46 },
    note: "Matahari pagi timur bersih; kabut lembah putih; merah buatan hilang total.",
  }),
  rig({
    shotId: "9A", locationId: "aerial-gunung", timeLabel: "pagi masa kini, aerial",
    paletteCode: "P-PAGI-ASLI", sky: ["#BCD6DC", "#EEF0E8", "#5E7D5A"],
    fogColor: "#DCE6DC", fogNear: 90, fogFar: 520, starAmount: 0,
    key: { azimuthDeg: 34, elevationDeg: 38, color: "#F2E2B4", intensity: 2.8 },
    fill: { color: "#C4D6DC", intensity: 1.0 },
    rim: { color: "#F7E3B0", intensity: 0.5 },
    practicals: [],
    celestial: "sun", celestialVisible: false, celestialTargetPx: null,
    backlight: false,
    secondaryDisc: null,
    assumedCamera: { pos: [-60, 120, 190], lookAt: [0, 18, -40], fovDeg: 46 },
    note: "Aerial: skala gunung nyata-ish (profil match 8B), kabut kawah bergerak.",
  }),
];

export const rigForShot = (shotId: string): ShotLightRig => {
  const found = SHOT_LIGHT_RIGS.find((r) => r.shotId === shotId);
  if (!found) throw new Error(`no light rig for shot ${shotId}`);
  return found;
};

// ---------- pure math ----------

const D2R = Math.PI / 180;

/** Unit vector pointing TOWARD the key source. */
export const keyDirection = (key: KeyLight): Vec3 => {
  const az = key.azimuthDeg * D2R;
  const el = key.elevationDeg * D2R;
  return [Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el)];
};

/** Direction light travels (from source into the scene). */
export const lightTravelDirection = (key: KeyLight): Vec3 => {
  const d = keyDirection(key);
  return [-d[0], -d[1], -d[2]];
};

/** Shadow azimuth on flat ground, degrees, same convention as azimuth. */
export const shadowAzimuthDeg = (key: KeyLight): number =>
  (((key.azimuthDeg + 180) % 360) + 360) % 360;

/** Horizontal unit vector the shadow points along, on flat ground. */
export const shadowDirectionXZ = (key: KeyLight): readonly [number, number] => {
  const az = shadowAzimuthDeg(key) * D2R;
  return [Math.cos(az), -Math.sin(az)];
};

/** Shadow length on flat ground for a vertical object of height h. */
export const shadowLength = (key: KeyLight, heightM: number): number =>
  heightM / Math.tan(key.elevationDeg * D2R);

/** Tip of the shadow of a vertical pole standing at `base`. */
export const shadowTip = (key: KeyLight, base: Vec3, heightM: number): Vec3 => {
  const [dx, dz] = shadowDirectionXZ(key);
  const len = shadowLength(key, heightM);
  return [base[0] + dx * len, base[1], base[2] + dz * len];
};

/** Illuminance from a practical at distance d (inverse-square, clamped). */
export const practicalIlluminance = (p: PracticalLight, distanceM: number): number => {
  const d = Math.max(distanceM, 0.3);
  return p.intensity / (d * d);
};

export interface ProjectedPoint {
  /** px in 1080x1920, origin top-left */
  x: number;
  y: number;
  /** true when in front of the camera */
  inFront: boolean;
  depthM: number;
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * Pinhole projection matching Three.js PerspectiveCamera (fov vertical,
 * aspect 1080/1920, up +Y). Used by the gate and the proof overlay so the
 * expected shadow/sun position is computed, never eyeballed.
 */
export const projectToScreen = (
  cam: AssumedCamera,
  point: Vec3,
  widthPx = 1080,
  heightPx = 1920,
): ProjectedPoint => {
  const forward = norm(sub(cam.lookAt, cam.pos));
  const right = norm(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const rel = sub(point, cam.pos);
  const depth = dot(rel, forward);
  const tanHalf = Math.tan((cam.fovDeg / 2) * D2R);
  const aspect = widthPx / heightPx;
  const ndcX = depth !== 0 ? dot(rel, right) / (depth * tanHalf * aspect) : 0;
  const ndcY = depth !== 0 ? dot(rel, up) / (depth * tanHalf) : 0;
  return {
    x: ((ndcX + 1) / 2) * widthPx,
    y: ((1 - ndcY) / 2) * heightPx,
    inFront: depth > 0,
    depthM: depth,
  };
};

/** Screen position of the sun/moon disc = projection of the key direction. */
export const celestialScreenPos = (r: ShotLightRig): ProjectedPoint => {
  const d = keyDirection(r.key);
  const far: Vec3 = [
    r.assumedCamera.pos[0] + d[0] * 400,
    r.assumedCamera.pos[1] + d[1] * 400,
    r.assumedCamera.pos[2] + d[2] * 400,
  ];
  return projectToScreen(r.assumedCamera, far);
};

/**
 * Screen-space angle (degrees, 0 = pointing right, CCW positive in math
 * orientation i.e. up is +90) of the expected shadow of a 1.7 m figure at
 * `base`, as the coordinator measures it from a still.
 */
export const expectedShadowScreenAngleDeg = (
  r: ShotLightRig,
  base: Vec3,
  heightM = 1.7,
): number => {
  const a = projectToScreen(r.assumedCamera, base);
  const b = projectToScreen(r.assumedCamera, shadowTip(r.key, base, heightM));
  return Math.atan2(-(b.y - a.y), b.x - a.x) / D2R;
};

/** True when the shadow tip is nearer the camera than the base. */
export const shadowFallsTowardCamera = (r: ShotLightRig, base: Vec3): boolean => {
  const tip = shadowTip(r.key, base, 1.7);
  const dBase = Math.hypot(base[0] - r.assumedCamera.pos[0], base[2] - r.assumedCamera.pos[2]);
  const dTip = Math.hypot(tip[0] - r.assumedCamera.pos[0], tip[2] - r.assumedCamera.pos[2]);
  return dTip < dBase;
};

export interface RigProblem {
  shotId: string;
  code: string;
  detail: string;
}

/** Fail-closed validation; gate-light.mjs feeds it broken rigs on purpose. */
export const validateRig = (r: ShotLightRig): RigProblem[] => {
  const problems: RigProblem[] = [];
  const bad = (code: string, detail: string) =>
    problems.push({ shotId: r.shotId, code, detail });
  if (!(r.key.elevationDeg > 0 && r.key.elevationDeg < 90))
    bad("KEY_ELEVATION", `elevation ${r.key.elevationDeg} outside (0,90)`);
  if (!(r.key.intensity > 0)) bad("KEY_INTENSITY", "key intensity must be > 0");
  if (!(r.fill.intensity >= 0)) bad("FILL_INTENSITY", "fill intensity < 0");
  // Readability floor (fix putaran still cloud 1: malam 1A/1B/6A/6B/7C/8A
  // nyaris hitam, subjek hilang). Night = moon-blue fill strong enough
  // that subject/ground/set read while shadows stay relatively dark;
  // direction (az/el) is untouched so the shadow-angle gate is stable.
  if (r.starAmount >= 0.5) {
    if (r.fill.intensity < 1.1)
      bad("NIGHT_FILL_FLOOR", `night fill ${r.fill.intensity} < 1.1 (subjek tenggelam)`);
    if (r.key.intensity < 0.8)
      bad("NIGHT_KEY_FLOOR", `night key ${r.key.intensity} < 0.8`);
  }
  if (r.paletteCode === "P-PETA" && (r.key.intensity < 1.5 || r.fill.intensity < 1.2))
    bad("MAP_READABILITY", `map key ${r.key.intensity} / fill ${r.fill.intensity} too dark`);
  if (!(r.rim.intensity >= 0)) bad("RIM_INTENSITY", "rim intensity < 0");
  for (const p of r.practicals) {
    if (!(p.radius > 0)) bad("PRACTICAL_RADIUS", `radius ${p.radius}`);
    if (!(p.intensity > 0)) bad("PRACTICAL_INTENSITY", `intensity ${p.intensity}`);
    if (!p.pos.every((v) => Number.isFinite(v))) bad("PRACTICAL_POS", "non-finite pos");
  }
  if (r.celestialVisible) {
    if (r.celestial === "none") bad("CELESTIAL_KIND", "visible but kind none");
    if (!r.celestialTargetPx) bad("CELESTIAL_TARGET", "visible without target px");
    const pos = celestialScreenPos(r);
    if (!pos.inFront) bad("CELESTIAL_BEHIND", "disc behind camera");
    if (pos.x < -54 || pos.x > 1134 || pos.y < -96 || pos.y > 2016)
      bad("CELESTIAL_OFFFRAME", `disc at ${pos.x.toFixed(0)},${pos.y.toFixed(0)}`);
    if (r.celestialTargetPx) {
      const dx = Math.abs(pos.x - r.celestialTargetPx[0]);
      const dy = Math.abs(pos.y - r.celestialTargetPx[1]);
      if (dx > 54 || dy > 96)
        bad("CELESTIAL_TARGET_OFF", `disc ${pos.x.toFixed(0)},${pos.y.toFixed(0)} vs target ${r.celestialTargetPx} (tol 54x96px = 5% frame)`);
    }
  }
  if (r.celestialVisible) {
    const pos = celestialScreenPos(r);
    if (pos.x < 90 || pos.x > 990 || pos.y < 260 || pos.y > 1150)
      bad("CELESTIAL_UNSAFE", `disc ${pos.x.toFixed(0)},${pos.y.toFixed(0)} outside x90-990 y260-1150`);
  }
  if (r.secondaryDisc) {
    const d = keyDirection({ azimuthDeg: r.secondaryDisc.azimuthDeg, elevationDeg: r.secondaryDisc.elevationDeg, color: "#000000", intensity: 1 });
    const c = r.assumedCamera;
    const pos = projectToScreen(c, [c.pos[0] + d[0] * 400, c.pos[1] + d[1] * 400, c.pos[2] + d[2] * 400]);
    if (!pos.inFront) bad("SECONDARY_BEHIND", "secondary disc behind camera");
    const dx = Math.abs(pos.x - r.secondaryDisc.targetPx[0]);
    const dy = Math.abs(pos.y - r.secondaryDisc.targetPx[1]);
    if (dx > 54 || dy > 96)
      bad("SECONDARY_TARGET_OFF", `disc ${pos.x.toFixed(0)},${pos.y.toFixed(0)} vs target ${r.secondaryDisc.targetPx}`);
  }
  if (r.backlight) {
    if (r.rim.intensity < 0.25) bad("BACKLIGHT_RIM", `rim ${r.rim.intensity} < 0.25`);
    if (r.fill.intensity >= r.key.intensity)
      bad("BACKLIGHT_FRONT", "front fill must stay below key (front darker)");
    if (!shadowFallsTowardCamera(r, [0, 0, 0]))
      bad("BACKLIGHT_SHADOW", "shadow does not fall toward camera");
  }
  return problems;
};
