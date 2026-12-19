// R6 WORLD — satu rig cahaya per shot = sumber kebenaran tunggal
// (r6-look-bible.md §0.2): cakram matahari/bulan, arah+panjang bayangan,
// rim kartu, shaft, warna fog, pantulan air, partikel fase, dan grade
// SEMUANYA diturunkan dari data di file ini. Tidak ada elemen cahaya
// yang digambar bebas di komponen.
//
// No imports on purpose: gate-world.mjs imports this file directly under
// Node type-stripping, so everything here must stay erasable-syntax TS.
//
// KONVENSI DUNIA: meter; +X timur, +Y atas, +Z selatan. Kamera di selatan
// menatap utara melihat timur di kanan frame.
//   azimuthDeg = arah MENUJU sumber key: 0 timur(+X), 90 utara(-Z),
//   180 barat(-X), 270 selatan(+Z). elevationDeg = tinggi di atas horizon.
//   Bayangan tanah datar: azimut = azimuthDeg+180, panjang = h/tan(el).
//
// DEVIASI TERUKUR dari azimut look-bible: bible menulis azimut relatif
// kamera sampai ±52°, tetapi FOV horizontal portrait 1080x1920 hanya
// ~15-32° — cakram pada azimut itu mustahil masuk frame bersama subjek.
// R6 memprioritaskan gate keras tugas (cakram = proyeksi key terlihat
// >=15/21 shot, F7 sengaja tanpa cakram) dengan keluarga backlight
// utara-timurlaut/baratlaut (az 79-106): bayangan jatuh ke kamera, rim
// menggambar kontur, timur tetap kanan (cakram pagi/fajar di kanan,
// cakram senja di kiri). Elevasi 8-21° agar cakram berada di langit
// frame portrait; panjang bayangan tetap dihitung dari elevasi ini.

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
  /** metres; effective pool radius of the light (look bible: obor 3-5 m) */
  radius: number;
  kind: "torch" | "lamp" | "fire" | "cloth-glow" | "window";
}
export interface AssumedCamera {
  pos: Vec3;
  lookAt: Vec3;
  fovDeg: number;
}
export type LookPhase =
  | "F1" | "F2" | "F3" | "F4" | "F5" | "F6" | "F7" | "F8" | "F9" | "F10";
export interface ShaftSpec {
  /** peak additive contrast vs surrounding sky; 0 = no shaft.
   *  Look bible: <0.18 unreadable on a phone, working target 0.25-0.45. */
  intensity: number;
  count: number;
  /** the REAL opening the beams fall through — never a generic plane */
  aperture: "canopy" | "roof-gap" | "horizon" | "frame-gap" | "none";
  widthM: number;
  lengthM: number;
}
export interface ParticleSpec {
  /** readable points >=3px per frame, per look-bible phase tables */
  dust: number;
  pollen: number;
  fireflies: number;
  embers: number;
  mist: number;
}
export interface GradeSpec {
  bloomThreshold: number;
  bloomStrength: number;
  vignette: number;
  saturation: number;
  contrast: number;
  exposure: number;
}
export interface ShotLightRig {
  shotId: string;
  locationId: string;
  phase: LookPhase;
  timeLabel: string;
  paletteCode: string;
  /** sky gradient stops top -> horizon (look-bible phase palette) */
  sky: readonly [string, string, string];
  fogColor: string;
  fogNear: number;
  fogFar: number;
  /** fog fraction mixing into an object at 60 m (look-bible convention) */
  fogDensity60: number;
  starAmount: number; // 0..1
  key: KeyLight;
  fill: FillLight;
  /** fill.intensity / key.intensity — gate: <=0.40, night <=0.22 */
  fillRatio: number;
  rim: RimLight;
  practicals: readonly PracticalLight[];
  celestial: "sun" | "moon" | "none";
  /** true when the disc must be visible in frame (projection-gated) */
  celestialVisible: boolean;
  /** design target for the disc centre, px in 1080x1920 (gate: +-5% width) */
  celestialTargetPx: readonly [number, number] | null;
  /** disc diameter as a fraction of frame width (look bible per phase) */
  celestialDiameterFrac: number;
  /** why this shot has / has no disc — "lupa" is not a reason */
  discReason: string;
  /** true when key sits behind the subject: shadow toward camera + rim */
  backlight: boolean;
  /** disc that is NOT the key (e.g. rising moon while key is sunset) */
  secondaryDisc: { kind: "sun" | "moon"; azimuthDeg: number; elevationDeg: number; targetPx: readonly [number, number] } | null;
  shaft: ShaftSpec;
  particles: ParticleSpec;
  grade: GradeSpec;
  /** wind direction XZ (unit-ish), one direction per location */
  wind: readonly [number, number];
  /** directional shadow camera half-extent fitted to the shot subject */
  shadowExtentM: number;
  /** shadow camera target (subject anchor) */
  shadowSubject: Vec3;
  /** end-of-shot key for animated phases (F5 sunset->moon, F7 false dawn
   *  rising, F8 key rotating clean); rigAtProgress() interpolates */
  keyAnim?: KeyLight;
  /** camera contract until SCENE locks cameras; gate projects with it.
   *  Scene camera must keep this family (sky headroom) or the disc gate
   *  must be re-measured — the disc itself is always the true projection
   *  of the key direction, never hand-placed. */
  assumedCamera: AssumedCamera;
  note: string;
}

interface RigInput extends Omit<ShotLightRig, "fill" | "fillRatio" | "rim"> {
  fillColor: string;
  fillRatio: number;
  rimColor: string;
  rimIntensity: number;
}
const rig = (r: RigInput): ShotLightRig => {
  const { fillColor, fillRatio, rimColor, rimIntensity, ...rest } = r;
  return {
    ...rest,
    fill: { color: fillColor, intensity: +(r.key.intensity * fillRatio).toFixed(4) },
    fillRatio,
    rim: { color: rimColor, intensity: rimIntensity },
  };
};

const GRADE = {
  F1: { bloomThreshold: 0.8, bloomStrength: 0.35, vignette: 0.38, saturation: 1.02, contrast: 1.12, exposure: 1.02 },
  F2: { bloomThreshold: 0.75, bloomStrength: 0.3, vignette: 0.18, saturation: 1.08, contrast: 1.04, exposure: 1.06 },
  F3: { bloomThreshold: 0.78, bloomStrength: 0.32, vignette: 0.26, saturation: 1.06, contrast: 1.07, exposure: 1.04 },
  F4: { bloomThreshold: 0.7, bloomStrength: 0.45, vignette: 0.3, saturation: 1.12, contrast: 1.06, exposure: 1.05 },
  F5: { bloomThreshold: 0.82, bloomStrength: 0.25, vignette: 0.34, saturation: 0.95, contrast: 1.12, exposure: 1.0 },
  F6: { bloomThreshold: 0.72, bloomStrength: 0.5, vignette: 0.45, saturation: 0.9, contrast: 1.18, exposure: 1.0 },
  F7: { bloomThreshold: 0.68, bloomStrength: 0.55, vignette: 0.36, saturation: 1.14, contrast: 1.12, exposure: 1.03 },
  F8: { bloomThreshold: 0.75, bloomStrength: 0.4, vignette: 0.28, saturation: 1.06, contrast: 1.1, exposure: 1.05 },
  F9: { bloomThreshold: 0.78, bloomStrength: 0.32, vignette: 0.2, saturation: 1.06, contrast: 1.06, exposure: 1.06 },
  F10: { bloomThreshold: 0.78, bloomStrength: 0.3, vignette: 0.24, saturation: 1.07, contrast: 1.05, exposure: 1.06 },
} as const;

// Practical intensities: Three.js physical lights — PointLight intensity
// is candela with decay 2. A torch pooling readable light at 2-4 m needs
// ~40-70; the pool radius (radius) is where it stops mattering.
export const SHOT_LIGHT_RIGS: readonly ShotLightRig[] = [
  rig({
    shotId: "1A", locationId: "danau-perahu", phase: "F1", timeLabel: "malam mustahil, bulan + obor",
    paletteCode: "F1-HOOK", sky: ["#0B1E33", "#1D4A5E", "#E8A15C"],
    fogColor: "#16384A", fogNear: 22, fogFar: 120, fogDensity60: 0.3, starAmount: 0.85,
    key: { azimuthDeg: 105, elevationDeg: 24, color: "#CFE8F2", intensity: 1.55 },
    fillColor: "#274B63", fillRatio: 0.2, rimColor: "#9FD4E8", rimIntensity: 0.82,
    practicals: [{ pos: [-2.6, 1.55, 2.6], color: "#FF9A3A", intensity: 58, radius: 4.5, kind: "torch" }],
    celestial: "moon", celestialVisible: true, celestialTargetPx: [369, 538], celestialDiameterFrac: 0.07,
    discReason: "hook: cakram bulan wajib terlihat kiri-atas, rim-nya menggambar skala perahu",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.22, count: 1, aperture: "horizon", widthM: 3.2, lengthM: 16 },
    particles: { dust: 0, pollen: 0, fireflies: 34, embers: 26, mist: 76 },
    grade: GRADE.F1, wind: [0.25, 0.9], shadowExtentM: 17, shadowSubject: [0, 1.6, -3],
    assumedCamera: { pos: [1.8, 0.7, 8.5], lookAt: [-0.5, 3.4, -6], fovDeg: 58 },
    note: "Garis fajar tipis di horizon sky[2] adalah janji cerita, BUKAN sumber cahaya; key tetap bulan. Shaft bulan tipis di atas air menuju pantulan.",
  }),
  rig({
    shotId: "1B", locationId: "bendungan-danau", phase: "F1", timeLabel: "malam, bendungan + deadline",
    paletteCode: "F1-HOOK", sky: ["#0B1E33", "#1D4A5E", "#2A5A6A"],
    fogColor: "#16384A", fogNear: 34, fogFar: 170, fogDensity60: 0.3, starAmount: 0.8,
    key: { azimuthDeg: 96, elevationDeg: 14, color: "#CFE8F2", intensity: 1.5 },
    fillColor: "#274B63", fillRatio: 0.2, rimColor: "#9FD4E8", rimIntensity: 0.78,
    practicals: [{ pos: [-4, 2.0, -3], color: "#FF9A3A", intensity: 62, radius: 5, kind: "torch" }],
    celestial: "moon", celestialVisible: true, celestialTargetPx: [300, 383], celestialDiameterFrac: 0.065,
    discReason: "EWS lembah: bulan terlihat, timur kanan masih gelap (deadline terbaca)",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.22, count: 1, aperture: "horizon", widthM: 4.5, lengthM: 22 },
    particles: { dust: 0, pollen: 0, fireflies: 38, embers: 22, mist: 84 },
    grade: GRADE.F1, wind: [0.4, 0.7], shadowExtentM: 30, shadowSubject: [0, 2.5, -8],
    assumedCamera: { pos: [0, 4.5, 26], lookAt: [0, 4.2, -14], fovDeg: 42 },
    note: "Bulan turun perlahan sejak 1A (el 21->14); obor di punggung bendungan = pulau cahaya kedua.",
  }),
  rig({
    shotId: "2A", locationId: "peta", phase: "F2", timeLabel: "grafis peta relief",
    paletteCode: "PETA", sky: ["#24402E", "#3E5F43", "#8A9A63"],
    fogColor: "#24402E", fogNear: 50, fogFar: 200, fogDensity60: 0.05, starAmount: 0,
    key: { azimuthDeg: 88, elevationDeg: 52, color: "#F2E8D0", intensity: 1.9 },
    fillColor: "#7A9A72", fillRatio: 0.34, rimColor: "#C9A86A", rimIntensity: 0,
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null, celestialDiameterFrac: 0,
    discReason: "kartu peta relief: bukan langit; titik emas lokasi adalah aksennya",
    backlight: false, secondaryDisc: null,
    shaft: { intensity: 0, count: 0, aperture: "none", widthM: 0, lengthM: 0 },
    particles: { dust: 46, pollen: 0, fireflies: 0, embers: 0, mist: 0 },
    grade: GRADE.F2, wind: [0, 0], shadowExtentM: 4, shadowSubject: [0, 1.4, 0],
    assumedCamera: { pos: [0, 1.9, 4.4], lookAt: [0, 1.5, 0], fovDeg: 42 },
    note: "Rig grafis netral dari atas agar relief terbaca; debu emas tipis di depan peta menjaga frame hidup.",
  }),
  rig({
    shotId: "2B", locationId: "pondok-dayang", phase: "F2", timeLabel: "pagi indah, Dayang + Tumang",
    paletteCode: "F2-INDAH", sky: ["#7FC4DE", "#BFE0D8", "#F6DFA8"],
    fogColor: "#CFE4DA", fogNear: 30, fogFar: 150, fogDensity60: 0.15, starAmount: 0,
    key: { azimuthDeg: 88.5, elevationDeg: 15.5, color: "#FFE3B0", intensity: 2.7 },
    fillColor: "#A8CFE0", fillRatio: 0.34, rimColor: "#FFD98A", rimIntensity: 0.68,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [812, 393], celestialDiameterFrac: 0.06,
    discReason: "pembuka fase indah: cakram pagi kanan-atas terlihat di atas atap jolopong",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.28, count: 4, aperture: "canopy", widthM: 0.9, lengthM: 9 },
    particles: { dust: 0, pollen: 104, fireflies: 0, embers: 0, mist: 18 },
    grade: GRADE.F2, wind: [-0.5, 0.35], shadowExtentM: 11, shadowSubject: [-0.4, 1.2, -1.5],
    assumedCamera: { pos: [0.3, 1.5, 5.4], lookAt: [-0.4, 1.7, -2], fovDeg: 46 },
    note: "God ray melalui celah kanopi aren/beringin timur laut; debu emas hanya terang di dalam berkas.",
  }),
  rig({
    shotId: "3A", locationId: "hutan-merantau", phase: "F3", timeLabel: "pagi hutan, anak tumbuh",
    paletteCode: "F3-TUMBUH", sky: ["#8FC0D8", "#D8E4C0", "#F6DFA8"],
    fogColor: "#CFE0D2", fogNear: 24, fogFar: 120, fogDensity60: 0.18, starAmount: 0,
    key: { azimuthDeg: 79, elevationDeg: 17, color: "#FFE0A8", intensity: 2.65 },
    fillColor: "#A8C8C0", fillRatio: 0.3, rimColor: "#FFD98A", rimIntensity: 0.72,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [762, 458], celestialDiameterFrac: 0.06,
    discReason: "backlight pagi timur: cakram di antara batang hutan, bayangan ke kamera",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.3, count: 4, aperture: "canopy", widthM: 0.8, lengthM: 10 },
    particles: { dust: 64, pollen: 40, fireflies: 0, embers: 0, mist: 22 },
    grade: GRADE.F3, wind: [-0.7, 0.3], shadowExtentM: 13, shadowSubject: [0, 1.1, 0],
    assumedCamera: { pos: [-0.6, 1.4, 6.2], lookAt: [0.2, 1.9, -4], fovDeg: 52 },
    note: "Shaft miring dari celah kanopi searah key; daun kering beterbangan searah angin pergi.",
  }),
  rig({
    shotId: "3B", locationId: "hutan-merantau", phase: "F3", timeLabel: "CU luka dahi, raking light",
    paletteCode: "F3-TUMBUH", sky: ["#7FA8C8", "#E8C898", "#F09A5A"],
    fogColor: "#D8C8B0", fogNear: 12, fogFar: 60, fogDensity60: 0.2, starAmount: 0,
    key: { azimuthDeg: 95, elevationDeg: 9, color: "#FFC890", intensity: 2.55 },
    fillColor: "#8FA8B4", fillRatio: 0.28, rimColor: "#FF9A5A", rimIntensity: 0.74,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [834, 368], celestialDiameterFrac: 0.075,
    discReason: "CU: cakram senja kecil di pojok kanan-atas di belakang kepala, luka tetap kena fill",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.3, count: 2, aperture: "canopy", widthM: 0.5, lengthM: 6 },
    particles: { dust: 58, pollen: 0, fireflies: 0, embers: 0, mist: 0 },
    grade: GRADE.F3, wind: [0.6, 0.3], shadowExtentM: 4, shadowSubject: [0, 1.45, 0],
    assumedCamera: { pos: [0.25, 1.55, 1.7], lookAt: [-0.05, 1.52, 0], fovDeg: 32 },
    note: "Raking light menyapu dahi; rim tidak boleh menutup luka (fill wajah dijaga karakter).",
  }),
  rig({
    shotId: "3C", locationId: "hutan-merantau", phase: "F3", timeLabel: "senja merantau",
    paletteCode: "F3-SENJA", sky: ["#4A5E8A", "#B87A7A", "#F09A5A"],
    fogColor: "#6A5E7A", fogNear: 32, fogFar: 160, fogDensity60: 0.25, starAmount: 0.04,
    key: { azimuthDeg: 98.5, elevationDeg: 12, color: "#FFB070", intensity: 2.45 },
    fillColor: "#5A5E8A", fillRatio: 0.28, rimColor: "#FF9A5A", rimIntensity: 0.8,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [306, 422], celestialDiameterFrac: 0.09,
    discReason: "matahari senja besar rendah kiri, separuh tertutup siluet pohon hutan",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.32, count: 3, aperture: "canopy", widthM: 1.1, lengthM: 13 },
    particles: { dust: 72, pollen: 0, fireflies: 0, embers: 0, mist: 26 },
    grade: GRADE.F3, wind: [0.8, 0.25], shadowExtentM: 20, shadowSubject: [0.5, 1.2, -4],
    keyAnim: { azimuthDeg: 100, elevationDeg: 8, color: "#FF8A50", intensity: 2.1 },
    assumedCamera: { pos: [1.2, 2.2, 9.5], lookAt: [0.4, 1.8, -8], fovDeg: 46 },
    note: "Satu-satunya fase matahari terlihat turun (el 12->8 selama shot, keyAnim).",
  }),
  rig({
    shotId: "4A", locationId: "pertemuan-mata-air", phase: "F4", timeLabel: "sore emas, pertemuan",
    paletteCode: "F4-INDAH-SALAH", sky: ["#6A4A7A", "#C87A7A", "#F6A868"],
    fogColor: "#7A5E7A", fogNear: 26, fogFar: 130, fogDensity60: 0.22, starAmount: 0,
    key: { azimuthDeg: 88.5, elevationDeg: 13.5, color: "#FFC890", intensity: 2.6 },
    fillColor: "#8A6A8A", fillRatio: 0.32, rimColor: "#FFD0A0", rimIntensity: 0.88,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [360, 466], celestialDiameterFrac: 0.11,
    discReason: "cakram senja besar mulai berpusat di belakang pasangan",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.3, count: 3, aperture: "canopy", widthM: 1.0, lengthM: 11 },
    particles: { dust: 0, pollen: 116, fireflies: 0, embers: 0, mist: 16 },
    grade: GRADE.F4, wind: [0.45, 0.3], shadowExtentM: 14, shadowSubject: [0, 1.3, -1],
    assumedCamera: { pos: [-0.8, 1.5, 7.4], lookAt: [0.2, 1.7, -2], fovDeg: 46 },
    note: "Magenta-emas terlalu manis = petunjuk indah yang salah; serbuk emas rapat di antara wajah.",
  }),
  rig({
    shotId: "4B", locationId: "pertemuan-mata-air", phase: "F4", timeLabel: "lamaran, cakram di antara profil",
    paletteCode: "F4-INDAH-SALAH", sky: ["#6A4A7A", "#D88A72", "#F6A868"],
    fogColor: "#7A5E7A", fogNear: 20, fogFar: 100, fogDensity60: 0.22, starAmount: 0,
    key: { azimuthDeg: 92.5, elevationDeg: 10.5, color: "#FFC890", intensity: 2.6 },
    fillColor: "#8A6A8A", fillRatio: 0.32, rimColor: "#FFD0A0", rimIntensity: 0.95,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [540, 471], celestialDiameterFrac: 0.17,
    discReason: "komposisi ikonik F4: cakram 17% lebar frame berpusat di antara dua profil",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.35, count: 1, aperture: "horizon", widthM: 2.4, lengthM: 9 },
    particles: { dust: 0, pollen: 128, fireflies: 0, embers: 0, mist: 12 },
    grade: GRADE.F4, wind: [0.4, 0.25], shadowExtentM: 8, shadowSubject: [0.2, 1.3, -0.5],
    assumedCamera: { pos: [0.4, 1.45, 3.6], lookAt: [0.2, 1.45, -1], fovDeg: 40 },
    note: "Halo radial di sekeliling cakram (shaft horizon lebar), bukan berkas pohon; rim terkuat selain F7.",
  }),
  rig({
    shotId: "4C", locationId: "pertemuan-mata-air", phase: "F4", timeLabel: "CU ibunya sendiri",
    paletteCode: "F4-INDAH-SALAH", sky: ["#5A4470", "#B87A72", "#E89A68"],
    fogColor: "#6E5670", fogNear: 16, fogFar: 80, fogDensity60: 0.24, starAmount: 0.02,
    key: { azimuthDeg: 86.5, elevationDeg: 8, color: "#FFBE88", intensity: 2.45 },
    fillColor: "#7A6284", fillRatio: 0.3, rimColor: "#FFD0A0", rimIntensity: 0.9,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [550, 452], celestialDiameterFrac: 0.14,
    discReason: "cakram tetap di antara dua bidang wajah; saturasi grade turun saat reveal (scene)",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.32, count: 1, aperture: "horizon", widthM: 1.8, lengthM: 7 },
    particles: { dust: 0, pollen: 96, fireflies: 0, embers: 0, mist: 10 },
    grade: GRADE.F4, wind: [0.4, 0.25], shadowExtentM: 5, shadowSubject: [0.15, 1.4, -0.3],
    assumedCamera: { pos: [0, 1.5, 2.3], lookAt: [0.15, 1.42, -0.3], fovDeg: 36 },
    note: "Keindahan mati tanpa potongan: scene menurunkan saturasi/bloom di kalimat reveal.",
  }),
  rig({
    shotId: "5A", locationId: "pertemuan-mata-air", phase: "F5", timeLabel: "ECU mata ke luka, senja mati",
    paletteCode: "F5-TEGANG", sky: ["#1E2E4E", "#5A4A5E", "#C86A4A"],
    fogColor: "#2A3E56", fogNear: 14, fogFar: 70, fogDensity60: 0.32, starAmount: 0.12,
    key: { azimuthDeg: 96.5, elevationDeg: 7.5, color: "#FF8A50", intensity: 2.15 },
    fillColor: "#33455E", fillRatio: 0.2, rimColor: "#FF9A5A", rimIntensity: 0.68,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [387, 435], celestialDiameterFrac: 0.08,
    discReason: "sisa cakram senja kecil kiri-atas; serbuk emas F4 berhenti total",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.24, count: 1, aperture: "horizon", widthM: 1.2, lengthM: 6 },
    particles: { dust: 44, pollen: 0, fireflies: 24, embers: 0, mist: 30 },
    grade: GRADE.F5, wind: [0.35, 0.3], shadowExtentM: 4, shadowSubject: [0.05, 1.42, -0.4],
    keyAnim: { azimuthDeg: 97.5, elevationDeg: 5, color: "#E87A44", intensity: 1.5 },
    assumedCamera: { pos: [0.2, 1.5, 1.9], lookAt: [0.05, 1.42, -0.4], fovDeg: 34 },
    note: "Key tenggelam selama shot; wajah CU dilindungi fill lokal karakter, bukan fill global.",
  }),
  rig({
    shotId: "5B", locationId: "peta", phase: "F5", timeLabel: "peta syarat beranimasi",
    paletteCode: "PETA", sky: ["#1E2E4E", "#3E5F43", "#5E8E9C"],
    fogColor: "#1E2E4E", fogNear: 50, fogFar: 200, fogDensity60: 0.05, starAmount: 0,
    key: { azimuthDeg: 88, elevationDeg: 52, color: "#E8DCC0", intensity: 1.85 },
    fillColor: "#5E7E8E", fillRatio: 0.32, rimColor: "#C9A86A", rimIntensity: 0,
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null, celestialDiameterFrac: 0,
    discReason: "kartu peta: titik bendungan satu-satunya aksen terang",
    backlight: false, secondaryDisc: null,
    shaft: { intensity: 0, count: 0, aperture: "none", widthM: 0, lengthM: 0 },
    particles: { dust: 42, pollen: 0, fireflies: 0, embers: 0, mist: 0 },
    grade: GRADE.F5, wind: [0, 0], shadowExtentM: 4, shadowSubject: [0, 1.4, 0],
    assumedCamera: { pos: [0.4, 2.0, 4.6], lookAt: [0, 1.5, 0], fovDeg: 42 },
    note: "Grade F5 lebih dingin dari 2A: peta yang sama, jam mulai berdetak.",
  }),
  rig({
    shotId: "5C", locationId: "sungai-citarum", phase: "F5", timeLabel: "lembah syarat, bulan terbit",
    paletteCode: "F5-TEGANG", sky: ["#1E2E4E", "#4A4A62", "#C86A4A"],
    fogColor: "#2A3E56", fogNear: 36, fogFar: 170, fogDensity60: 0.32, starAmount: 0.22,
    key: { azimuthDeg: 98, elevationDeg: 9, color: "#FF8A50", intensity: 2.05 },
    fillColor: "#33455E", fillRatio: 0.2, rimColor: "#FF9A5A", rimIntensity: 0.72,
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null, celestialDiameterFrac: 0.06,
    discReason: "key senja tenggelam di luar bingkai lembah; cakram yang terlihat = bulan terbit timur (secondaryDisc), penanda deadline",
    backlight: true,
    secondaryDisc: { kind: "moon", azimuthDeg: 74, elevationDeg: 13, targetPx: [736, 528] },
    shaft: { intensity: 0.24, count: 2, aperture: "horizon", widthM: 2.2, lengthM: 15 },
    particles: { dust: 40, pollen: 0, fireflies: 28, embers: 0, mist: 54 },
    grade: GRADE.F5, wind: [0.7, 0.2], shadowExtentM: 24, shadowSubject: [0.5, 1.6, -2],
    keyAnim: { azimuthDeg: 99, elevationDeg: 5, color: "#E87A44", intensity: 1.35 },
    assumedCamera: { pos: [-1.5, 2.0, 8.5], lookAt: [1.5, 2.2, -8], fovDeg: 52 },
    note: "Dua key bergantian tidak pernah sama kuat: senja turun, bulan secondary naik; bayangan tunjuk memanjang ke timur/kamera.",
  }),
  rig({
    shotId: "6A", locationId: "pembangunan-malam", phase: "F6", timeLabel: "pembangunan malam mencekam",
    paletteCode: "F6-MENCEKAM", sky: ["#060F1E", "#0E2A38", "#10303E"],
    fogColor: "#0E2A38", fogNear: 18, fogFar: 95, fogDensity60: 0.45, starAmount: 0.9,
    key: { azimuthDeg: 86.5, elevationDeg: 18.5, color: "#B8DCEC", intensity: 1.6 },
    fillColor: "#16283A", fillRatio: 0.14, rimColor: "#A8D8EC", rimIntensity: 0.9,
    practicals: [
      { pos: [2.8, 1.55, 2.4], color: "#FF9A3A", intensity: 66, radius: 4.5, kind: "torch" },
      { pos: [-5.5, 1.55, -4.5], color: "#FF9A3A", intensity: 56, radius: 4.2, kind: "torch" },
    ],
    celestial: "moon", celestialVisible: true, celestialTargetPx: [806, 397], celestialDiameterFrac: 0.06,
    discReason: "bulan tinggi kanan-atas terlihat di antara rangka perahu; fill terendah film",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.3, count: 3, aperture: "frame-gap", widthM: 0.7, lengthM: 10 },
    particles: { dust: 54, pollen: 0, fireflies: 56, embers: 84, mist: 92 },
    grade: GRADE.F6, wind: [0.2, 0.85], shadowExtentM: 16, shadowSubject: [-0.3, 1.4, -2],
    assumedCamera: { pos: [0.5, 1.3, 6.6], lookAt: [-0.3, 1.8, -4], fovDeg: 52 },
    note: "Dua obor = dua bayangan radial berlawanan, kedip 6-9Hz tak sinkron; shaft bulan lewat celah rangka lambung; partikel tiga lapis >=170 titik.",
  }),
  rig({
    shotId: "6B", locationId: "bendungan-danau", phase: "F6", timeLabel: "hampir selesai, danau terisi",
    paletteCode: "F6-MENCEKAM", sky: ["#060F1E", "#0E2A38", "#14384A"],
    fogColor: "#0E2A38", fogNear: 30, fogFar: 150, fogDensity60: 0.45, starAmount: 0.85,
    key: { azimuthDeg: 91, elevationDeg: 15, color: "#B8DCEC", intensity: 1.55 },
    fillColor: "#16283A", fillRatio: 0.14, rimColor: "#A8D8EC", rimIntensity: 0.86,
    practicals: [
      { pos: [-3, 3.2, -4], color: "#FF9A3A", intensity: 64, radius: 5, kind: "torch" },
      { pos: [7, 2.2, -9], color: "#FF9A3A", intensity: 54, radius: 4.5, kind: "torch" },
    ],
    celestial: "moon", celestialVisible: true, celestialTargetPx: [792, 386], celestialDiameterFrac: 0.06,
    discReason: "wide malam: cakram bulan + pantulan obor di danau, timur tetap gelap",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.28, count: 2, aperture: "frame-gap", widthM: 1.0, lengthM: 14 },
    particles: { dust: 48, pollen: 0, fireflies: 62, embers: 76, mist: 104 },
    grade: GRADE.F6, wind: [0.25, 0.8], shadowExtentM: 34, shadowSubject: [0, 2.6, -9],
    assumedCamera: { pos: [2.5, 3.2, 17], lookAt: [-1, 3.6, -10], fovDeg: 46 },
    note: "Bulan bergerak barat + turun sejak 6A (waktu dipercepat); fog menelan tepi danau.",
  }),
  rig({
    shotId: "7A", locationId: "bukit-kain-merah", phase: "F7", timeLabel: "boeh rarang putih dibentangkan",
    paletteCode: "F7-FAJAR-PALSU", sky: ["#14263E", "#4A2E34", "#E84A2A"],
    fogColor: "#4A2E34", fogNear: 22, fogFar: 115, fogDensity60: 0.35, starAmount: 0.35,
    key: { azimuthDeg: 80, elevationDeg: 6, color: "#FFB37A", intensity: 1.1 },
    fillColor: "#22344A", fillRatio: 0.18, rimColor: "#FF8A4A", rimIntensity: 0.95,
    practicals: [{ pos: [1.7, 2.1, -0.4], color: "#FFF2DC", intensity: 88, radius: 7, kind: "cloth-glow" }],
    celestial: "none", celestialVisible: false, celestialTargetPx: null, celestialDiameterFrac: 0,
    discReason: "FAJAR PALSU: sengaja TANPA cakram — sumber cahaya terlihat adalah boeh rarang putih di tangan Dayang (practical cloth-glow), bukan matahari",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.38, count: 3, aperture: "horizon", widthM: 1.6, lengthM: 13 },
    particles: { dust: 88, pollen: 0, fireflies: 44, embers: 30, mist: 58 },
    grade: GRADE.F7, wind: [0.85, 0.2], shadowExtentM: 12, shadowSubject: [0.2, 1.4, -0.4],
    keyAnim: { azimuthDeg: 79, elevationDeg: 9, color: "#FFC890", intensity: 2.9 },
    assumedCamera: { pos: [-0.7, 1.0, 5.2], lookAt: [0.4, 1.7, -3], fovDeg: 56 },
    note: "Sinjang merah dipakai Dayang; boeh rarang PUTIH dibentangkan = mekanisme fajar (keputusan terkunci brief). Cahaya naik gradasi 2,5dtk mengikuti kibasan, bukan flash. Zenit tetap malam.",
  }),
  rig({
    shotId: "7B", locationId: "bukit-kain-merah", phase: "F7", timeLabel: "langit menyala, jin buyar",
    paletteCode: "F7-FAJAR-PALSU", sky: ["#14263E", "#8A3428", "#F68A3A"],
    fogColor: "#5A3436", fogNear: 38, fogFar: 190, fogDensity60: 0.35, starAmount: 0.18,
    key: { azimuthDeg: 79, elevationDeg: 8, color: "#FFB37A", intensity: 2.95 },
    fillColor: "#22344A", fillRatio: 0.18, rimColor: "#FF8A4A", rimIntensity: 1.0,
    practicals: [{ pos: [14, 6.5, -12], color: "#FFF2DC", intensity: 150, radius: 20, kind: "cloth-glow" }],
    celestial: "none", celestialVisible: false, celestialTargetPx: null, celestialDiameterFrac: 0,
    discReason: "EWS fajar palsu: pendaran horizon timur tanpa cakram adalah kebohongannya",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.38, count: 4, aperture: "horizon", widthM: 3.4, lengthM: 30 },
    particles: { dust: 104, pollen: 0, fireflies: 58, embers: 36, mist: 74 },
    grade: GRADE.F7, wind: [0.9, 0.15], shadowExtentM: 44, shadowSubject: [0, 2.2, -8],
    assumedCamera: { pos: [-5, 6, 32], lookAt: [3, 3.6, -20], fovDeg: 42 },
    note: "Kiri frame tetap teal malam, kanan menyala; titik cahaya jin berhamburan keluar frame (scene menggerakkan).",
  }),
  rig({
    shotId: "7C", locationId: "pondok-dayang", phase: "F7", timeLabel: "CU ayam berkokok",
    paletteCode: "F7-FAJAR-PALSU", sky: ["#1E2E44", "#8A3428", "#F68A3A"],
    fogColor: "#5A3436", fogNear: 16, fogFar: 85, fogDensity60: 0.35, starAmount: 0.08,
    key: { azimuthDeg: 81, elevationDeg: 9, color: "#FFB37A", intensity: 2.95 },
    fillColor: "#22344A", fillRatio: 0.18, rimColor: "#FF8A4A", rimIntensity: 1.0,
    practicals: [],
    celestial: "none", celestialVisible: false, celestialTargetPx: null, celestialDiameterFrac: 0,
    discReason: "ayam siluet ber-rim merah-oranye dari fajar palsu tanpa cakram",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.36, count: 2, aperture: "horizon", widthM: 0.8, lengthM: 7 },
    particles: { dust: 72, pollen: 0, fireflies: 18, embers: 14, mist: 34 },
    grade: GRADE.F7, wind: [0.8, 0.2], shadowExtentM: 5, shadowSubject: [0.1, 1.15, -0.2],
    assumedCamera: { pos: [0.1, 1.1, 2.2], lookAt: [0.05, 1.25, -1.5], fovDeg: 36 },
    note: "Shaft merah horizontal menyapu pagar; ayam kartu 2,5D (CHAR), dunia hanya cahaya+atmosfer.",
  }),
  rig({
    shotId: "8A", locationId: "danau-perahu", phase: "F8", timeLabel: "tendangan, merah pecah jadi emas",
    paletteCode: "F8-KLIMAKS", sky: ["#5E7E9A", "#C87A5A", "#F6DFA8"],
    fogColor: "#8A7A72", fogNear: 26, fogFar: 140, fogDensity60: 0.26, starAmount: 0.02,
    key: { azimuthDeg: 73, elevationDeg: 16.5, color: "#FFC890", intensity: 2.8 },
    fillColor: "#7AA8C0", fillRatio: 0.3, rimColor: "#FFC888", rimIntensity: 0.8,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [753, 526], celestialDiameterFrac: 0.065,
    discReason: "pagi sungguhan punya sumber: cakram muncul di akhir fase, beda dari fajar palsu",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.35, count: 2, aperture: "horizon", widthM: 1.6, lengthM: 12 },
    particles: { dust: 96, pollen: 34, fireflies: 0, embers: 0, mist: 40 },
    grade: GRADE.F8, wind: [0.55, 0.35], shadowExtentM: 18, shadowSubject: [0.8, 1.4, -3],
    keyAnim: { azimuthDeg: 80.5, elevationDeg: 19, color: "#FFE0B0", intensity: 2.75 },
    assumedCamera: { pos: [-1.6, 0.9, 8.8], lookAt: [1.2, 2.0, -6], fovDeg: 52 },
    note: "Key berputar+naik, fog merah tersapu (scene menurunkan fogFar/density via progress bila perlu); debu kontak = DustBurst scene.",
  }),
  rig({
    shotId: "8B", locationId: "gunung", phase: "F9", timeLabel: "gunung megah pagi bersih",
    paletteCode: "F9-MEGAH", sky: ["#5EA8D8", "#BFE0E2", "#FBE8BC"],
    fogColor: "#CFE4DA", fogNear: 44, fogFar: 230, fogDensity60: 0.14, starAmount: 0,
    key: { azimuthDeg: 83.5, elevationDeg: 19.5, color: "#FFE8BC", intensity: 2.75 },
    fillColor: "#A8CFE0", fillRatio: 0.33, rimColor: "#FFE0A8", rimIntensity: 0.6,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [806, 245], celestialDiameterFrac: 0.06,
    discReason: "matahari pagi kanan-atas + halo bersih di atas punggungan pelana",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.26, count: 3, aperture: "horizon", widthM: 3.0, lengthM: 26 },
    particles: { dust: 66, pollen: 30, fireflies: 0, embers: 0, mist: 44 },
    grade: GRADE.F9, wind: [0.7, 0.2], shadowExtentM: 40, shadowSubject: [0, 5, -6],
    assumedCamera: { pos: [0, 3.4, 30], lookAt: [0, 5.2, -6], fovDeg: 44 },
    note: "Udara paling jernih film; rim menggambar garis perahu terbalik di punggungan.",
  }),
  rig({
    shotId: "9A", locationId: "aerial-gunung", phase: "F10", timeLabel: "aerial CTA pagi menetap",
    paletteCode: "F10-CTA", sky: ["#6AB0D8", "#C4E2E0", "#FBE0B0"],
    fogColor: "#D4E6D8", fogNear: 70, fogFar: 420, fogDensity60: 0.16, starAmount: 0,
    key: { azimuthDeg: 82, elevationDeg: 16, color: "#FFE2B4", intensity: 2.7 },
    fillColor: "#A8CFE0", fillRatio: 0.35, rimColor: "#FFE0A8", rimIntensity: 0.55,
    practicals: [],
    celestial: "sun", celestialVisible: true, celestialTargetPx: [237, 97], celestialDiameterFrac: 0.055,
    discReason: "aerial dangkal: cakram pagi di tepi atas frame, horizon tetap masuk (kamera scene jangan menunduk curam)",
    backlight: true, secondaryDisc: null,
    shaft: { intensity: 0.24, count: 2, aperture: "horizon", widthM: 5.0, lengthM: 40 },
    particles: { dust: 56, pollen: 24, fireflies: 0, embers: 0, mist: 52 },
    grade: GRADE.F10, wind: [0.75, 0.15], shadowExtentM: 90, shadowSubject: [0, 8, -10],
    assumedCamera: { pos: [-18, 13, 52], lookAt: [0, 7, -14], fovDeg: 46 },
    note: "Sama F9 sedikit lebih lembut agar tidak terasa potongan; kabut lembah menetap di kaki gunung.",
  }),
];

export const rigForShot = (shotId: string): ShotLightRig => {
  const found = SHOT_LIGHT_RIGS.find((r) => r.shotId === shotId);
  if (!found) throw new Error(`no light rig for shot ${shotId}`);
  return found;
};

// ---------- interpolasi fase (keyAnim) ----------

const hexLerp = (a: string, b: string, t: number): string => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/**
 * Rig efektif pada kemajuan shot u (0..1). Hanya key yang bergerak
 * (F3 matahari turun, F5 senja mati, F7 fajar palsu naik, F8 key
 * membersih); fill mengikuti rasio tetap terhadap key berjalan.
 */
export const rigAtProgress = (r: ShotLightRig, u: number): ShotLightRig => {
  if (!r.keyAnim) return r;
  const t = Math.min(1, Math.max(0, u));
  const s = t * t * (3 - 2 * t);
  const key: KeyLight = {
    azimuthDeg: r.key.azimuthDeg + (r.keyAnim.azimuthDeg - r.key.azimuthDeg) * s,
    elevationDeg: r.key.elevationDeg + (r.keyAnim.elevationDeg - r.key.elevationDeg) * s,
    color: hexLerp(r.key.color, r.keyAnim.color, s),
    intensity: r.key.intensity + (r.keyAnim.intensity - r.key.intensity) * s,
  };
  return { ...r, key, fill: { ...r.fill, intensity: key.intensity * r.fillRatio } };
};

// ---------- pure math ----------

const D2R = Math.PI / 180;

/** Unit vector pointing TOWARD the key source. */
export const keyDirection = (key: KeyLight): Vec3 => {
  const az = key.azimuthDeg * D2R;
  const el = key.elevationDeg * D2R;
  return [Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el)];
};

/** Direction light travels (from source into the scene) — shaft axis. */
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

/**
 * Kedip obor deterministik tak sinkron: 6-9 Hz per indeks obor,
 * amplitudo +-12% (look bible F6). frame = frame absolut 30fps.
 */
export const torchFlicker = (frame: number, index: number): number => {
  const hz = 6 + ((index * 37) % 4); // 6,7,8,9 Hz antar-obor
  const t = frame / 30;
  return (
    1 +
    0.08 * Math.sin(t * hz * Math.PI * 2 + index * 2.39) +
    0.04 * Math.sin(t * (hz * 1.7) * Math.PI * 2 + index * 5.1)
  );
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
 * aspect 1080/1920, up +Y). Gate + proof overlay compute the expected
 * disc/shadow position with this, never eyeball it.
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

export const secondaryDiscScreenPos = (r: ShotLightRig): ProjectedPoint | null => {
  if (!r.secondaryDisc) return null;
  const d = keyDirection({
    azimuthDeg: r.secondaryDisc.azimuthDeg,
    elevationDeg: r.secondaryDisc.elevationDeg,
    color: "#000000",
    intensity: 1,
  });
  const c = r.assumedCamera;
  return projectToScreen(c, [c.pos[0] + d[0] * 400, c.pos[1] + d[1] * 400, c.pos[2] + d[2] * 400]);
};

/**
 * Screen-space angle (degrees, 0 = pointing right, up is +90) of the
 * expected shadow of a 1.7 m figure at `base`.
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

/** True when the shadow runs toward the camera side (direction test:
 *  at low elevation the tip overshoots past the camera, so a distance
 *  test would wrongly fail CU shots). */
export const shadowFallsTowardCamera = (r: ShotLightRig, base: Vec3): boolean => {
  const tip = shadowTip(r.key, base, 1.7);
  const sx = tip[0] - base[0];
  const sz = tip[2] - base[2];
  const cx = r.assumedCamera.pos[0] - base[0];
  const cz = r.assumedCamera.pos[2] - base[2];
  return sx * cx + sz * cz > 0;
};

/** Total readable particle points declared for the shot. */
export const particleTotal = (r: ShotLightRig): number =>
  r.particles.dust + r.particles.pollen + r.particles.fireflies +
  r.particles.embers + r.particles.mist;

export interface RigProblem {
  shotId: string;
  code: string;
  detail: string;
}

/** Fail-closed validation; gate-world.mjs feeds it broken rigs on purpose. */
export const validateRig = (r: ShotLightRig): RigProblem[] => {
  const problems: RigProblem[] = [];
  const bad = (code: string, detail: string) =>
    problems.push({ shotId: r.shotId, code, detail });
  if (!(r.key.elevationDeg > 0 && r.key.elevationDeg < 90))
    bad("KEY_ELEVATION", `elevation ${r.key.elevationDeg} outside (0,90)`);
  if (!(r.key.intensity > 0)) bad("KEY_INTENSITY", "key intensity must be > 0");
  // L3 look bible: fill SELALU di bawah key. RigLights menambah ambient
  // 0.10x fill, jadi rasio efektif = fillRatio*1.10 wajib <= 0.40.
  if (!(r.fillRatio > 0) || r.fillRatio * 1.1 > 0.4)
    bad("FILL_RATIO", `fillRatio ${r.fillRatio} (efektif ${(r.fillRatio * 1.1).toFixed(3)}) > 0.40`);
  if (r.fill.intensity >= r.key.intensity)
    bad("FILL_BEATS_KEY", `fill ${r.fill.intensity} >= key ${r.key.intensity}`);
  const night = r.phase === "F1" || r.phase === "F6" || r.starAmount >= 0.5;
  if (night && r.fillRatio > 0.22)
    bad("NIGHT_FILL", `night fillRatio ${r.fillRatio} > 0.22 (fill mengalahkan key malam)`);
  if (Math.abs(r.fill.intensity - r.key.intensity * r.fillRatio) > 0.01)
    bad("FILL_DERIVED", "fill.intensity bukan turunan key*fillRatio");
  if (!(r.rim.intensity >= 0)) bad("RIM_INTENSITY", "rim intensity < 0");
  // L5: shaft di bawah 0.22 tidak terbaca di HP — nol atau terbaca.
  if (r.shaft.intensity > 0 && r.shaft.intensity < 0.22)
    bad("SHAFT_SUBTHRESHOLD", `shaft ${r.shaft.intensity} < 0.22`);
  if (r.shaft.intensity > 0 && r.shaft.aperture === "none")
    bad("SHAFT_APERTURE", "shaft tanpa celah nyata");
  if (r.shaft.intensity > 0 && r.shaft.count < 1)
    bad("SHAFT_COUNT", "shaft intensity > 0 tapi count 0");
  // L6: partikel di bawah ~40 titik terbaca = dianggap tidak ada.
  if (particleTotal(r) < 40)
    bad("PARTICLES_SUBTHRESHOLD", `total partikel ${particleTotal(r)} < 40`);
  if (!(r.fogDensity60 >= 0 && r.fogDensity60 <= 0.6))
    bad("FOG_DENSITY", `fogDensity60 ${r.fogDensity60}`);
  if (!(r.shadowExtentM >= 3 && r.shadowExtentM <= 120))
    bad("SHADOW_EXTENT", `shadowExtentM ${r.shadowExtentM}`);
  if (r.grade.bloomThreshold < 0.65)
    bad("BLOOM_THRESHOLD", `bloom threshold ${r.grade.bloomThreshold} < 0.65 (mencuci subjek)`);
  for (const p of r.practicals) {
    if (!(p.radius > 0)) bad("PRACTICAL_RADIUS", `radius ${p.radius}`);
    if ((p.kind === "torch" || p.kind === "fire") && (p.radius < 3 || p.radius > 6))
      bad("TORCH_POOL", `pool obor ${p.radius}m di luar 3-6m`);
    if (!(p.intensity > 0)) bad("PRACTICAL_INTENSITY", `intensity ${p.intensity}`);
    if (!p.pos.every((v) => Number.isFinite(v))) bad("PRACTICAL_POS", "non-finite pos");
  }
  // F7 fajar palsu: TIDAK ADA cakram, sumber = boeh rarang putih.
  if (r.phase === "F7") {
    if (r.celestial !== "none" || r.celestialVisible)
      bad("F7_DISC", "fajar palsu tidak boleh punya cakram matahari/bulan");
    if (r.shotId !== "7C" && !r.practicals.some((p) => p.kind === "cloth-glow"))
      bad("F7_SOURCE", "fajar palsu wajib practical cloth-glow (boeh rarang putih)");
  }
  if (r.celestialVisible) {
    if (r.celestial === "none") bad("CELESTIAL_KIND", "visible but kind none");
    if (!r.celestialTargetPx) bad("CELESTIAL_TARGET", "visible without target px");
    if (!(r.celestialDiameterFrac >= 0.04 && r.celestialDiameterFrac <= 0.22))
      bad("CELESTIAL_SIZE", `diameter frac ${r.celestialDiameterFrac}`);
    const pos = celestialScreenPos(r);
    if (!pos.inFront) bad("CELESTIAL_BEHIND", "disc behind camera");
    if (pos.x < 40 || pos.x > 1040 || pos.y < 30 || pos.y > 1180)
      bad("CELESTIAL_OFFFRAME", `disc at ${pos.x.toFixed(0)},${pos.y.toFixed(0)}`);
    if (r.celestialTargetPx) {
      const dx = Math.abs(pos.x - r.celestialTargetPx[0]);
      const dy = Math.abs(pos.y - r.celestialTargetPx[1]);
      if (dx > 54 || dy > 96)
        bad("CELESTIAL_TARGET_OFF", `disc ${pos.x.toFixed(0)},${pos.y.toFixed(0)} vs target ${r.celestialTargetPx} (tol 54x96px = 5% frame)`);
    }
  }
  if (!r.discReason) bad("DISC_REASON", "alasan cakram kosong");
  if (r.secondaryDisc) {
    const pos = secondaryDiscScreenPos(r);
    if (pos && !pos.inFront) bad("SECONDARY_BEHIND", "secondary disc behind camera");
    if (pos) {
      const dx = Math.abs(pos.x - r.secondaryDisc.targetPx[0]);
      const dy = Math.abs(pos.y - r.secondaryDisc.targetPx[1]);
      if (dx > 54 || dy > 96)
        bad("SECONDARY_TARGET_OFF", `disc ${pos.x.toFixed(0)},${pos.y.toFixed(0)} vs target ${r.secondaryDisc.targetPx}`);
    }
  }
  if (r.backlight) {
    if (r.rim.intensity < 0.45) bad("BACKLIGHT_RIM", `rim ${r.rim.intensity} < 0.45`);
    if (!shadowFallsTowardCamera(r, r.shadowSubject))
      bad("BACKLIGHT_SHADOW", "shadow does not fall toward camera");
  }
  return problems;
};
