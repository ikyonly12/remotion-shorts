/**
 * SAFE ZONE RONDE 4 — Bagian C PROMPT-RONDE4 (sistem, bukan perkiraan).
 *
 * Sumber angka: panduan safe zone 2026–2027 (AdaptlyPost) seperti dikutip
 * PROMPT-RONDE4 Bagian C. Semua koordinat px di kanvas portrait 1080×1920,
 * asal (0,0) kiri-atas, y membesar ke bawah.
 *
 * Turunan kotak per platform dari angka riset:
 * - TikTok : zona tengah 900×1492, atas tertutup ±108
 *            → x dipusatkan (1080−900)/2 = 90 … 990
 *            → y 108 … 108+1492 = 1600  (bawah tertutup 320)
 * - Reels  : 996×1400, atas tertutup ±210
 *            → x dipusatkan (1080−996)/2 = 42 … 1038
 *            → y 210 … 210+1400 = 1610  (bawah tertutup 310)
 * - Shorts : 984×1500, atas ±120, bawah ±300, kanan ±96
 *            → x 0 … 1080−96 = 984
 *            → y 120 … 120+1500 = 1620  (= 1920−300 ✓ konsisten)
 * - Universal (gabungan paling ketat menurut riset, DIWAJIBKAN Bagian C):
 *            900×1400 di tengah → x 90 … 990, y 260 … 1660.
 *
 * CATATAN JUJUR soal universal: kotak universal yang diwajibkan itu BUKAN
 * irisan matematis persis ketiga platform. Irisan persisnya x 90…984
 * (lebar 894) dan y 210…1600 (tinggi 1390) — lihat STRICT_INTERSECTION.
 * Universal melampaui tepi kanan Shorts sebesar 6px (990 > 984) dan tepi
 * bawah semua platform sebesar 40–60px (1660 > 1600/1610/1620), tetapi
 * lebih ketat di atas (260 > 210). Gate ronde 4 memakai UNIVERSAL sesuai
 * perintah Bagian C; untuk elemen yang kritis di tepi kanan/bawah,
 * worker scene disarankan tetap menahan diri di ≤984 / ≤1600.
 * Zona subtitle (x 90…984, y 1200…1600) sudah mengikuti batas ketat itu.
 *
 * Yang dibatasi HANYA informasi penting: bbox subtitle, wajah/mata tokoh
 * utama di shot dialog, teks judul, label peta. Elemen sinematik (langit,
 * foreground, efek, badan tokoh) boleh dan sebaiknya mengisi penuh
 * 1080×1920 (Bagian C butir 5).
 */

/** Kanvas ronde 4 — portrait mutlak (assertion format di entry/scene). */
export const R4_CANVAS = {width: 1080, height: 1920, fps: 30} as const;

/** Kotak aman: x/y = sudut kiri-atas; right/bottom = tepi eksklusif-ish
 *  (elemen boleh menyentuh tepat tepi ini, tidak boleh melewatinya). */
export type SafeBox = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly right: number;
  readonly bottom: number;
};

/** Bounding box elemen penting di kanvas (px). */
export type BBox = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/** Jenis elemen yang wajib di dalam kotak universal (gate Bagian C.3). */
export type SafeElementKind =
  | 'subtitle'
  | 'face'
  | 'eyes'
  | 'title'
  | 'map_label';

export type SafeElement = {
  readonly kind: SafeElementKind;
  readonly label?: string;
  readonly bbox: BBox;
  /** Khusus subtitle: jumlah baris ter-render (maks 2). */
  readonly lines?: number;
};

const box = (x: number, y: number, width: number, height: number): SafeBox => ({
  x,
  y,
  width,
  height,
  right: x + width,
  bottom: y + height,
});

export type PlatformId = 'tiktok' | 'reels' | 'shorts';

/** Kotak aman per platform (turunan di header file ini). */
export const PLATFORM_SAFE_ZONES: Readonly<Record<PlatformId, SafeBox>> = {
  tiktok: box(90, 108, 900, 1492), // x 90–990,  y 108–1600
  reels: box(42, 210, 996, 1400), //  x 42–1038, y 210–1610
  shorts: box(0, 120, 984, 1500), //  x 0–984,   y 120–1620
};

/**
 * Kotak universal paling ketat yang DIWAJIBKAN Bagian C: 900×1400,
 * x 90–990, y 260–1660. Ini kotak yang dipakai gate.
 */
export const UNIVERSAL_SAFE_ZONE: SafeBox = box(90, 260, 900, 1400);

/**
 * Irisan matematis persis ketiga platform: x 90–984, y 210–1600.
 * Bukan pengganti universal (gate tetap universal), hanya referensi
 * kejujuran angka + pegangan ekstra-ketat untuk tepi kanan/bawah.
 */
export const STRICT_INTERSECTION: SafeBox = box(90, 210, 894, 1390);

/**
 * Zona subtitle Bagian C.4: y ±1200–1600, x 90–984, maks 2 baris.
 * Lebih ketat dari universal di kanan (984, ikut Shorts) dan bawah
 * (1600, ikut TikTok). Subtitle wajib di dalam zona ini DAN universal
 * (zona ini sudah subset universal, jadi cukup cek zona ini).
 */
export const SUBTITLE_ZONE: SafeBox & {readonly maxLines: number} = {
  ...box(90, 1200, 894, 400), // x 90–984, y 1200–1600
  maxLines: 2,
};

/**
 * Area UI platform (skema gabungan untuk overlay debug — BUKAN peta piksel
 * persis tiap aplikasi; posisi tombol berubah antar versi aplikasi).
 * - topBar    : judul/tab platform di atas (union atas terketat 260)
 * - rightRail : kolom tombol like/komentar/share (kanan Shorts 96px)
 * - bottomBar : caption/channel/tombol bawah (union bawah universal 260)
 */
export const UI_AREAS = {
  topBar: box(0, 0, R4_CANVAS.width, UNIVERSAL_SAFE_ZONE.y),
  rightRail: box(984, 780, R4_CANVAS.width - 984, 880), // x 984–1080, y 780–1660
  bottomBar: box(
    0,
    UNIVERSAL_SAFE_ZONE.bottom,
    R4_CANVAS.width,
    R4_CANVAS.height - UNIVERSAL_SAFE_ZONE.bottom,
  ),
} as const;

// ---------------------------------------------------------------- helper

export const bboxRight = (b: BBox): number => b.x + b.width;
export const bboxBottom = (b: BBox): number => b.y + b.height;

const isFiniteBox = (b: BBox): boolean =>
  [b.x, b.y, b.width, b.height].every((v) => Number.isFinite(v)) &&
  b.width > 0 &&
  b.height > 0;

/** Pelanggaran per sisi dalam px (0 = sisi itu aman). */
export type BoxViolations = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** bbox tidak valid (NaN / ukuran ≤0) — selalu dianggap gagal. */
  invalid: boolean;
};

/**
 * Hitung berapa px bbox keluar dari kotak, per sisi.
 * `margin` (default 0) menuntut jarak aman tambahan di dalam kotak.
 */
export function boxViolations(
  bbox: BBox,
  zone: SafeBox = UNIVERSAL_SAFE_ZONE,
  margin = 0,
): BoxViolations {
  if (!isFiniteBox(bbox)) {
    return {left: 0, top: 0, right: 0, bottom: 0, invalid: true};
  }
  return {
    left: Math.max(0, zone.x + margin - bbox.x),
    top: Math.max(0, zone.y + margin - bbox.y),
    right: Math.max(0, bboxRight(bbox) - (zone.right - margin)),
    bottom: Math.max(0, bboxBottom(bbox) - (zone.bottom - margin)),
    invalid: false,
  };
}

/** true kalau bbox utuh di dalam kotak (menyentuh tepi boleh). */
export function isInsideBox(
  bbox: BBox,
  zone: SafeBox = UNIVERSAL_SAFE_ZONE,
  margin = 0,
): boolean {
  const v = boxViolations(bbox, zone, margin);
  return !v.invalid && v.left === 0 && v.top === 0 && v.right === 0 && v.bottom === 0;
}

/** true kalau titik (x,y) di dalam kotak universal (atau kotak lain). */
export function isPointInside(
  x: number,
  y: number,
  zone: SafeBox = UNIVERSAL_SAFE_ZONE,
): boolean {
  return (
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    x >= zone.x &&
    x <= zone.right &&
    y >= zone.y &&
    y <= zone.bottom
  );
}

/** true kalau dua bbox bertumpuk (menyentuh tepi = tidak bertumpuk). */
export function bboxesOverlap(a: BBox, b: BBox): boolean {
  return (
    a.x < bboxRight(b) &&
    bboxRight(a) > b.x &&
    a.y < bboxBottom(b) &&
    bboxBottom(a) > b.y
  );
}

/**
 * Geser bbox seminimal mungkin supaya masuk kotak (ukuran dipertahankan;
 * kalau bbox lebih besar dari kotak, dipusatkan dan tetap akan gagal cek).
 * Berguna untuk label peta/judul yang posisinya fleksibel — BUKAN untuk
 * wajah (wajah digeser lewat komposisi/kamera, bukan clamp diam-diam).
 */
export function clampBBoxToBox(
  bbox: BBox,
  zone: SafeBox = UNIVERSAL_SAFE_ZONE,
  margin = 0,
): BBox {
  const minX = zone.x + margin;
  const minY = zone.y + margin;
  const maxX = zone.right - margin - bbox.width;
  const maxY = zone.bottom - margin - bbox.height;
  return {
    ...bbox,
    x: maxX < minX ? (minX + maxX) / 2 : Math.min(Math.max(bbox.x, minX), maxX),
    y: maxY < minY ? (minY + maxY) / 2 : Math.min(Math.max(bbox.y, minY), maxY),
  };
}

/** Throw dengan laporan px kalau bbox keluar kotak — gate di kode scene. */
export function assertInsideBox(
  bbox: BBox,
  zone: SafeBox = UNIVERSAL_SAFE_ZONE,
  label = 'elemen',
): void {
  const v = boxViolations(bbox, zone);
  if (v.invalid) {
    throw new Error(
      `[SAFEZONE] ${label}: bbox tidak valid ${JSON.stringify(bbox)} ` +
        `(harus finite, width/height > 0). Render dihentikan.`,
    );
  }
  const parts: string[] = [];
  if (v.left > 0) parts.push(`kiri keluar ${v.left}px (x=${bbox.x} < ${zone.x})`);
  if (v.top > 0) parts.push(`atas keluar ${v.top}px (y=${bbox.y} < ${zone.y})`);
  if (v.right > 0)
    parts.push(`kanan keluar ${v.right}px (right=${bboxRight(bbox)} > ${zone.right})`);
  if (v.bottom > 0)
    parts.push(`bawah keluar ${v.bottom}px (bottom=${bboxBottom(bbox)} > ${zone.bottom})`);
  if (parts.length > 0) {
    throw new Error(
      `[SAFEZONE] ${label} keluar kotak aman ` +
        `(x ${zone.x}–${zone.right}, y ${zone.y}–${zone.bottom}): ` +
        `${parts.join('; ')}. Render dihentikan.`,
    );
  }
}

/**
 * Cek satu elemen penting sesuai aturan Bagian C.3–C.4.
 * Mengembalikan daftar masalah (kosong = lulus) supaya pemanggil bisa
 * mengumpulkan semua kegagalan shot, bukan berhenti di yang pertama.
 */
export function checkSafeElement(el: SafeElement): string[] {
  const name = el.label ? `${el.kind} "${el.label}"` : el.kind;
  const problems: string[] = [];
  const describe = (zone: SafeBox, zoneName: string): void => {
    const v = boxViolations(el.bbox, zone);
    if (v.invalid) {
      problems.push(`${name}: bbox tidak valid ${JSON.stringify(el.bbox)}`);
      return;
    }
    if (v.left > 0) problems.push(`${name}: kiri keluar ${zoneName} ${v.left}px`);
    if (v.top > 0) problems.push(`${name}: atas keluar ${zoneName} ${v.top}px`);
    if (v.right > 0) problems.push(`${name}: kanan keluar ${zoneName} ${v.right}px`);
    if (v.bottom > 0) problems.push(`${name}: bawah keluar ${zoneName} ${v.bottom}px`);
  };
  describe(UNIVERSAL_SAFE_ZONE, 'universal');
  if (el.kind === 'subtitle') {
    describe(SUBTITLE_ZONE, 'zona subtitle');
    if (el.lines !== undefined && el.lines > SUBTITLE_ZONE.maxLines) {
      problems.push(
        `${name}: ${el.lines} baris > maks ${SUBTITLE_ZONE.maxLines} baris`,
      );
    }
  }
  return problems;
}

/**
 * Pilih posisi atas (top) panel subtitle di dalam zona subtitle yang
 * tidak menutupi wajah mana pun (Bagian C.4: geser bila menutupi wajah).
 *
 * Strategi: kandidat top dari `preferredTop` (default: panel menempel
 * dekat bawah zona, y=1600−height) lalu menyapu seluruh rentang sah
 * 1200…1600−height; kandidat pertama yang tidak overlap wajah dan
 * paling dekat ke preferensi yang dipilih. Kalau semua kandidat
 * menutupi wajah, kembalikan kandidat dengan overlap terkecil dan
 * `coversFace: true` — pemanggil WAJIB menggeser komposisi wajah,
 * bukan menerima subtitle menutupi wajah diam-diam.
 */
export function chooseSubtitleTop(opts: {
  /** Tinggi panel subtitle ter-render (px, termasuk padding). */
  height: number;
  /** Lebar panel (default: lebar penuh zona subtitle). */
  width?: number;
  /** x panel (default: dipusatkan di zona subtitle). */
  x?: number;
  /** bbox wajah yang tidak boleh tertutup. */
  faces?: readonly BBox[];
  /** top pilihan pertama (default: menempel bawah zona). */
  preferredTop?: number;
}): {top: number; bbox: BBox; coversFace: boolean} {
  const width = opts.width ?? SUBTITLE_ZONE.width;
  const x = opts.x ?? SUBTITLE_ZONE.x + (SUBTITLE_ZONE.width - width) / 2;
  const minTop = SUBTITLE_ZONE.y;
  const maxTop = SUBTITLE_ZONE.bottom - opts.height;
  const preferred = Math.min(
    Math.max(opts.preferredTop ?? maxTop, minTop),
    Math.max(minTop, maxTop),
  );
  const faces = opts.faces ?? [];

  const overlapArea = (top: number): number => {
    const panel: BBox = {x, y: top, width, height: opts.height};
    return faces.reduce((sum, f) => {
      if (!bboxesOverlap(panel, f)) return sum;
      const ox = Math.min(bboxRight(panel), bboxRight(f)) - Math.max(panel.x, f.x);
      const oy = Math.min(bboxBottom(panel), bboxBottom(f)) - Math.max(panel.y, f.y);
      return sum + ox * oy;
    }, 0);
  };

  // Sapu kandidat tiap 4px + titik-titik persis di tepi wajah (±1px),
  // supaya posisi "persis di atas/bawah wajah" tidak terlewat sapuan.
  const candidates = new Set<number>([preferred, minTop, maxTop]);
  for (let t = minTop; t <= maxTop; t += 4) candidates.add(t);
  for (const f of faces) {
    candidates.add(Math.round(f.y - opts.height - 1));
    candidates.add(Math.round(bboxBottom(f) + 1));
  }
  const sorted = [...candidates]
    .filter((t) => t >= minTop && t <= maxTop)
    .sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred));

  let best: {top: number; area: number} | null = null;
  for (const top of sorted) {
    const area = overlapArea(top);
    if (area === 0) {
      return {top, bbox: {x, y: top, width, height: opts.height}, coversFace: false};
    }
    if (best === null || area < best.area) best = {top, area};
  }
  const top = best?.top ?? preferred;
  return {
    top,
    bbox: {x, y: top, width, height: opts.height},
    coversFace: true,
  };
}
