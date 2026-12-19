// R5 world — space map per location (Bagian 1.6) + the one ground-height
// source. Terrain mesh, grounding worker and gates all sample
// groundHeightAt(); nobody keeps a private copy of the ground.
// No imports: gate-light.mjs imports this directly under Node.
// Units meters, location-local datum: +X east, +Y up, +Z south.
// Staging happens near the origin; every height function flattens toward
// its datum near the origin so foot planting is predictable, and rises
// into real relief away from it.

export type LocationId =
  | "danau-perahu"
  | "bendungan-danau"
  | "pondok-dayang"
  | "hutan-merantau"
  | "pertemuan-mata-air"
  | "sungai-citarum"
  | "pembangunan-malam"
  | "bukit-kain-merah"
  | "gunung"
  | "aerial-gunung"
  | "peta";

export interface LocationMap {
  id: LocationId;
  name: string;
  shots: readonly string[];
  /** one fixed landmark that never moves between shots */
  landmark: string;
  sightlines: string;
  paths: string;
  obstacles: string;
  lightSources: string;
  windWater: string;
  scaleNote: string;
  /** suggested terrain mesh radius, meters */
  extentM: number;
  /** water surface height, or null when the location has no open water */
  waterLevelM: number | null;
  groundPalette: readonly [string, string, string]; // low, mid, high
}

export const LOCATIONS: readonly LocationMap[] = [
  {
    id: "danau-perahu", name: "Tepi danau + perahu raksasa", shots: ["1A", "8A"],
    landmark: "Lambung perahu 24 m diagonal NW-SE, haluan SE dekat kamera; garis air danau di z=-6.",
    sightlines: "Kamera selatan rendah menatap utara ke lambung; ufuk timur (kanan) bebas untuk fajar 8A.",
    paths: "Jalur kerja jin melintas di belakang Sangkuriang (z=-2..-4, barat-timur); tendangan 8A ke timur laut.",
    obstacles: "Balok penyangga lambung, tumpukan papan SE, tunggul lesung di barat daya.",
    lightSources: "Obor tanah barat daya (1A); fajar asli timur (8A); sisa merah barat memudar (8A).",
    windWater: "Angin malam dari danau ke darat (utara->selatan); riak kecil mengarah ke tepi selatan.",
    scaleNote: "Perahu 24x7x6 m (mitos tercatat); tokoh 1,70 m; danau mulai z<-6, permukaan y=-0,35.",
    extentM: 60, waterLevelM: -0.35,
    groundPalette: ["#4A4A3C", "#5E5C48", "#767258"],
  },
  {
    id: "bendungan-danau", name: "Bendungan + danau terbentuk", shots: ["1B", "6B"],
    landmark: "Punggung bendungan batu+gelondongan melintang barat-timur di z=-8, tinggi 3,2 m.",
    sightlines: "Dari selatan seberang cekungan; bulan barat kiri, ufuk timur kanan bebas (deadline).",
    paths: "Jin mendorong batu di atas punggung bendungan barat->timur; Sangkuriang menunjuk timur dari punggung.",
    obstacles: "Gelondongan melintang, batu lepas di lereng selatan bendungan.",
    lightSources: "Bulan barat laut; obor di punggung bendungan + tepi timur; timur memucat sangat tipis (1B).",
    windWater: "Air danau naik di utara bendungan (y=1,1), rembesan kecil ke selatan; angin lembah barat->timur.",
    scaleNote: "Cekungan 70 m; tokoh di bendungan terbaca kecil (EWS) — skala disengaja.",
    extentM: 80, waterLevelM: 1.1,
    groundPalette: ["#3E4E4C", "#54665C", "#708274"],
  },
  {
    id: "pondok-dayang", name: "Pondok jolopong Dayang", shots: ["2B", "7C"],
    landmark: "Pondok jolopong di utara clearing, tepas menghadap selatan; pagar bambu timur (ayam 7C).",
    sightlines: "Kamera selatan eye-level tepas; celah kanopi timur laut = sumber god ray; langit timur terlihat dari pagar.",
    paths: "Jalur clearing selatan->tepas; Tumang duduk kanan-depan; ayam di pagar timur menghadap timur.",
    obstacles: "Gedogan diagonal di tepas, tiang pondok (jangan di tengah frame), semak pandan barat.",
    lightSources: "Matahari siang celah kanopi (2B); fajar buatan timur (7C).",
    windWater: "Angin siang timur laut pelan (daun pandan); anak sungai kecil di timur clearing.",
    scaleNote: "Pondok 6x4 m, tepas y=0,9; Dayang 1,58 m duduk selonjor; ayam 0,45 m di pagar y=1,1.",
    extentM: 45, waterLevelM: null,
    groundPalette: ["#3E6248", "#557D58", "#82A06C"],
  },
  {
    id: "hutan-merantau", name: "Hutan + jalan merantau", shots: ["3A", "3B", "3C"],
    landmark: "Jalan tanah diagonal SW->NE menembus punggungan; pondok terlihat kecil di barat (3C).",
    sightlines: "Track barat->timur (3A); CU dahi latar hutan terkompresi (3B); high angle jalan menjauh (3C).",
    paths: "Anak->pemuda berjalan barat->timur (3A); merantau menjauh NE (3C), sekali menoleh ke pondok barat.",
    obstacles: "Batang pohon melintas foreground (tepi frame saja), pakis, batu jalan.",
    lightSources: "Matahari pagi timur laut backlight (3A); raking timur (3B); matahari rendah barat (3C).",
    windWater: "Angin pagi dari timur; tidak ada air terbuka, tanah hutan lembap.",
    scaleNote: "Pohon 9-16 m bervariasi; tokoh tumbuh 1,25->1,70 m di garis tanah sama.",
    extentM: 70, waterLevelM: null,
    groundPalette: ["#40624A", "#5A7D58", "#8E9C68"],
  },
  {
    id: "pertemuan-mata-air", name: "Clearing mata air (pertemuan + lamaran + pengenalan)",
    shots: ["4A", "4B", "4C", "5A"],
    landmark: "Mata air + kolam kecil timur clearing; batu datar tepi kolam.",
    sightlines: "Sumbu konfrontasi barat-timur tidak diseberangi: Sangkuriang kiri (barat), Dayang kanan (timur).",
    paths: "Sangkuriang masuk dari barat, Dayang berbalik di tepi mata air timur; jarak menutup diagonal.",
    obstacles: "Bunga liar foreground bawah, semak tepi clearing; tidak ada tiang di tengah.",
    lightSources: "Matahari sore barat daya turun 24->8 deg selama 4A-5A; fill dingin timur menguat.",
    windWater: "Mata air mengalir ke selatan; angin sore barat pelan (selendang).",
    scaleNote: "Clearing 18 m; kolam y=-0,25; bunga lamaran di tengah frame setinggi dada Dayang.",
    extentM: 45, waterLevelM: -0.25,
    groundPalette: ["#4A6E52", "#67865E", "#92A270"],
  },
  {
    id: "sungai-citarum", name: "Lembah Sungai Citarum", shots: ["5C"],
    landmark: "Sungai berkelok di dasar lembah mengalir ke barat laut; punggungan timur tempat bulan terbit.",
    sightlines: "Dayang di tebing selatan menunjuk timur laut menyusuri lembah; kamera berakhir menatap timur (deadline).",
    paths: "Tebing selatan = panggung syarat; Sangkuriang belakang-barat menatap lembah lalu timur.",
    obstacles: "Pakis tebing, batu tepi sungai; sungai tidak diseberangi tokoh.",
    lightSources: "Sisa cahaya barat (key, bayangan Dayang ke timur); bulan terbit timur (cakram sekunder).",
    windWater: "Arus Citarum ke barat laut; angin lembah naik ke timur sore hari.",
    scaleNote: "Lembah lebar 90 m skala mitos terkompresi; sungai lebar 9 m di y=-6.",
    extentM: 110, waterLevelM: -6,
    groundPalette: ["#40626E", "#5A7D70", "#8E9C68"],
  },
  {
    id: "pembangunan-malam", name: "Galangan malam (makhluk halus bekerja)", shots: ["6A"],
    landmark: "Lambung setengah jadi utara, dua obor tanah (timur-depan + barat-belakang).",
    sightlines: "Kamera selatan eye-level tepi danau; jin foreground melintas barat->timur menutup frame sesaat.",
    paths: "Rute angkut balok/papan/batu diagonal berlapis; Sangkuriang tengah-barat mengomando.",
    obstacles: "Tumpukan papan, gelondongan, penyangga lambung; kunang-kunang bukan penghalang.",
    lightSources: "Dua obor practical (dua bayangan radial); bulan dingin barat laut.",
    windWater: "Angin danau utara->selatan membawa asap obor ke kamera; air di utara z<-8.",
    scaleNote: "Halaman kerja 26 m; jin 1,9-2,3 m ramping; balok 6 m dipikul dua jin.",
    extentM: 60, waterLevelM: -0.35,
    groundPalette: ["#3A4038", "#4E5448", "#686C5A"],
  },
  {
    id: "bukit-kain-merah", name: "Bukit timur + fajar palsu", shots: ["7A", "7B"],
    landmark: "Puncak bukit timur menghadap lembah barat; kain merah 3,2 m = sumber cahaya.",
    sightlines: "Kamera barat-bawah mendongak ke Dayang (7A); EWS lembah: timur menyala kanan, barat malam kiri (7B).",
    paths: "Dayang berputar menghadap timur mengibas; jin buyar ke hutan barat (7B).",
    obstacles: "Semak cantigi foreground bawah; tepi kain melintas dekat kamera (blur, tepi frame).",
    lightSources: "Kain merah practical di posisi kain (7A) -> key fajar buatan timur tanpa cakram matahari (7B).",
    windWater: "Angin naik dari lembah barat mengangkat kain ke timur; tidak ada air di puncak.",
    scaleNote: "Puncak y=6 di atas lembah; kain 3,2x1,6 m; perahu terlihat kecil di lembah barat (7B).",
    extentM: 90, waterLevelM: null,
    groundPalette: ["#3E4E44", "#576C5A", "#80906C"],
  },
  {
    id: "gunung", name: "Gunung Tangkuban Parahu (legenda)", shots: ["8B"],
    landmark: "Profil datar memanjang barat-timur, kawah di punggung lebar; match siluet lambung terbalik 8A.",
    sightlines: "Kamera selatan eye-level; profil memenuhi tengah frame; Sangkuriang siluet kiri-bawah keluar barat.",
    paths: "Sangkuriang berjalan keluar frame ke barat; tidak ada pendakian.",
    obstacles: "Kabut lembah foreground bawah; label gunung tidak menutupi kawah.",
    lightSources: "Matahari pagi timur bersih; kabut putih lembah.",
    windWater: "Angin punggungan barat->timur membawa uap kawah; danau surut di selatan.",
    scaleNote: "Skala mitos: profil 50 m lebar, tinggi 14 m (dicatat jujur, bukan geografis).",
    extentM: 90, waterLevelM: null,
    groundPalette: ["#4A6E52", "#6E8F6A", "#9A9C8A"],
  },
  {
    id: "aerial-gunung", name: "Aerial Tangkuban Parahu masa kini", shots: ["9A"],
    landmark: "Profil gunung sama 8B skala nyata-ish; Kawah Ratu berkabut; lembah Bandung selatan.",
    sightlines: "Aerial diagonal dari barat daya; lapisan punggungan melayang (parallax).",
    paths: "Tidak ada tokoh; burung pagi melintas sekali; kabut kawah bergerak barat->timur.",
    obstacles: "Title card tengah-atas tidak menutupi kawah.",
    lightSources: "Matahari pagi timur laut; kontras tertinggi film.",
    windWater: "Angin ketinggian barat->timur; petak sawah lembah organik, bukan kota dominan.",
    scaleNote: "Gunung lebar +-1400 m terkompresi aerial; kamera h_c +-120 m di atas lembah.",
    extentM: 900, waterLevelM: null,
    groundPalette: ["#557D58", "#82A06C", "#AEC6B4"],
  },
  {
    id: "peta", name: "Kartu peta tanah Sunda", shots: ["2A", "5B"],
    landmark: "Alur Citarum Cisanti->barat laut->muara; titik Tangkuban Parahu utara Bandung.",
    sightlines: "Frontal datar; push-in ke titik pondok (2A), pan mengikuti rute (5B).",
    paths: "Rute tergambar hulu->hilir; genangan cekungan terisi perlahan (5B).",
    obstacles: "Label tidak menutupi rute; tanpa waduk/kota modern.",
    lightSources: "Grafis datar; titik lokasi berdenyut emas kusam sekali.",
    windWater: "Sungai sebagai garis gading mengikuti alur nyata.",
    scaleNote: "Bentuk/alur geografi akurat, skala peta tidak diklaim akurat.",
    extentM: 20, waterLevelM: null,
    groundPalette: ["#3A5A44", "#557D58", "#8E9C68"],
  },
];

export const locationById = (id: LocationId): LocationMap => {
  const found = LOCATIONS.find((l) => l.id === id);
  if (!found) throw new Error(`unknown location ${id}`);
  return found;
};

// ---------- deterministic height field ----------

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const sstep = (a: number, b: number, v: number): number => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const gauss = (x: number, z: number, cx: number, cz: number, r: number): number => {
  const dx = x - cx;
  const dz = z - cz;
  return Math.exp(-(dx * dx + dz * dz) / (r * r));
};
/** smooth deterministic relief, ~[-1,1]; no Math.random anywhere */
const relief = (x: number, z: number, seed: number): number =>
  0.55 * Math.sin(x * 0.11 + seed) * Math.cos(z * 0.13 - seed * 0.7) +
  0.3 * Math.sin(x * 0.23 - seed * 1.3 + z * 0.07) +
  0.15 * Math.sin((x + z) * 0.41 + seed * 2.1);
/** 0 at origin staging, 1 away from it */
const away = (x: number, z: number, r: number): number =>
  sstep(r * 0.45, r, Math.hypot(x, z));

const heights: Record<LocationId, (x: number, z: number) => number> = {
  "danau-perahu": (x, z) => {
    const shore = -1.6 * sstep(-2, -10, z) + 0.9 * sstep(6, 26, z);
    const ridge = 7 * sstep(-26, -58, z) + 3.2 * gauss(x, z, -42, -38, 30);
    return shore + ridge + 0.35 * relief(x, z, 1.7) * away(x, z, 9);
  },
  "bendungan-danau": (x, z) => {
    const valley = 9 * sstep(14, 44, Math.abs(x)) + 6 * sstep(-30, -70, z);
    const dam = 3.2 * Math.exp(-((z + 8) * (z + 8)) / 9) * (1 - sstep(16, 26, Math.abs(x)));
    const basin = -1.4 * sstep(-10, -20, z) * (1 - sstep(18, 30, Math.abs(x)));
    return valley + dam + basin + 0.4 * relief(x, z, 3.1) * away(x, z, 12);
  },
  "pondok-dayang": (x, z) => {
    const north = 5.5 * sstep(-8, -34, z);
    const stream = -0.9 * Math.exp(-((x - 9) * (x - 9)) / 4);
    return north + stream + 0.3 * relief(x, z, 5.3) * away(x, z, 8);
  },
  "hutan-merantau": (x, z) => {
    // path along diagonal z = -0.35x flattened
    const pathDist = Math.abs(z + 0.35 * x);
    const rolling = 2.6 * relief(x * 0.6, z * 0.6, 7.9) + 6 * sstep(-24, -60, z);
    return rolling * sstep(1.2, 5, pathDist) + 0.12 * relief(x, z, 2.2);
  },
  "pertemuan-mata-air": (x, z) => {
    const pool = -0.85 * gauss(x, z, 4.2, -1.5, 2.6);
    const rim = 4.5 * sstep(10, 34, Math.hypot(x, z));
    return pool + rim + 0.25 * relief(x, z, 4.4) * away(x, z, 8);
  },
  "sungai-citarum": (x, z) => {
    const riverX = -11 + 5 * Math.sin(z * 0.045); // channel west of the staging bank (origin = tebing)
    const channel = -6.5 * Math.exp(-((x - riverX) * (x - riverX)) / 26);
    const walls = 11 * sstep(16, 52, Math.abs(x - riverX)) + 5 * sstep(14, 40, z);
    return channel + walls + 0.8 * relief(x, z, 6.6) * away(x, z, 10);
  },
  "pembangunan-malam": (x, z) => {
    const shore = -1.6 * sstep(-4, -12, z) + 0.7 * sstep(8, 28, z);
    const ridge = 8 * sstep(-28, -60, z) + 3.6 * gauss(x, z, 38, -34, 27);
    return shore + ridge + 0.3 * relief(x, z, 8.8) * away(x, z, 10);
  },
  "bukit-kain-merah": (x, z) => {
    // Punggungan memanjang barat-timur, BUKAN kubah gauss (audit R6)
    const dome = 6 * Math.exp(-(z * z) / 190) * Math.exp(-(x * x) / 1100);
    const valleyWest = -7 * sstep(-14, -52, x);
    const eastRidge = 4 * sstep(18, 55, x);
    return dome + valleyWest + eastRidge + 0.4 * relief(x, z, 9.4) * away(x, z, 7) - 6;
  },
  gunung: (x, z) => {
    // Punggungan pelana memanjang barat-timur (skala mitos 52x14 m):
    // profil datar + pelana tengah + DUA mangkuk kawah (Ratu timur
    // lebar, Upas barat sempit), penampang plateau berlereng curam.
    // Bukan kerucut/kubah mulus (audit R6 8B/9A).
    const t = Math.min(1, Math.abs(x / 26));
    const profile =
      Math.pow(Math.max(0, 1 - Math.pow(t, 3.6)), 0.42) *
      (1 - 0.1 * Math.exp(-Math.pow(x / 26 / 0.13, 2))) *
      (1 - 0.15 * Math.exp(-Math.pow((x / 26 - 0.2) / 0.11, 2))) *
      (1 - 0.12 * Math.exp(-Math.pow((x / 26 + 0.24) / 0.085, 2)));
    const u = Math.min(1, Math.abs(z / 12.5));
    const cross = Math.pow(Math.max(0, 1 - Math.pow(u, 3.1)), 0.4);
    let h = 14 * profile * (0.1 + 0.9 * cross);
    h -= 2.4 * gauss(x, z, 5.2, 0, 4.6); // Kawah Ratu
    h -= 1.9 * gauss(x, z, -6.2, 0, 3.4); // Kawah Upas
    h += 0.7 * gauss(x, z, 5.2, 5.4, 3.2) + 0.6 * gauss(x, z, -6.2, -4.2, 2.6);
    const r = Math.hypot(x / 26, z / 13);
    const foothills = 2.0 * relief(x * 0.5, z * 0.5, 11.1) * sstep(0.75, 1.7, r);
    const valley = -2.2 * sstep(10, 34, z); // lembah Bandung di selatan
    return h + foothills + valley - 0.4;
  },
  "aerial-gunung": (x, z) => heights.gunung(x / 16, z / 16) * 16,
  peta: () => 0,
};

/** THE ground height. Mesh, IK and gates sample this and only this. */
export const groundHeightAt = (x: number, z: number, locationId: LocationId = "danau-perahu"): number =>
  heights[locationId](x, z);

export const groundNormalAt = (
  x: number,
  z: number,
  locationId: LocationId = "danau-perahu",
  eps = 0.15,
): readonly [number, number, number] => {
  const dx = groundHeightAt(x + eps, z, locationId) - groundHeightAt(x - eps, z, locationId);
  const dz = groundHeightAt(x, z + eps, locationId) - groundHeightAt(x, z - eps, locationId);
  const nx = -dx / (2 * eps);
  const nz = -dz / (2 * eps);
  const l = Math.hypot(nx, 1, nz);
  return [nx / l, 1 / l, nz / l];
};

export const waterLevelAt = (locationId: LocationId): number | null =>
  locationById(locationId).waterLevelM;
