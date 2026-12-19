/**
 * FORMAT RONDE 3 — hukum §1 PROMPT-RONDE3: kanvas PORTRAIT mutlak.
 *
 * 1080×1920 (9:16), 30fps. Bukan crop landscape: komposisi vertikal
 * dipikir ulang (subjek bertumpuk vertikal, two-shot diagonal/OTS,
 * gerak kamera tilt/pedestal, CU wajah 35–55% tinggi frame).
 *
 * Assertion: render GAGAL kalau width >= height. Panggil assertPortrait
 * di setiap entry/composition ronde 3 (DepthScene & SubtitleR3 sudah
 * memanggilnya dari useVideoConfig, jadi scene yang memakai keduanya
 * otomatis terlindungi).
 */

export const R3_CANVAS = {width: 1080, height: 1920, fps: 30} as const;

/**
 * Zona aman UI Shorts/Reels/TikTok (px, koordinat kanvas 1080×1920):
 * - atas    y 0–220        : bebas teks/wajah penting
 * - bawah   y 1540–1920    : bebas teks/wajah penting
 * - kanan   x 960–1080     : bebas elemen penting (tombol UI)
 * - subtitle y 1180–1450, lebar maks 900, maks 2 baris
 *
 * `bottom`/`right` adalah batas AWAL zona terlarang (elemen penting
 * harus berakhir sebelum nilai itu), bukan tinggi/lebar zonanya.
 */
export const SAFE = {
  top: 220,
  bottom: 1540,
  right: 960,
  subtitleTop: 1180,
  subtitleBottom: 1450,
  subtitleMaxWidth: 900,
} as const;

/** Throw kalau kanvas bukan portrait. Ini gate format §8: gagal = stop. */
export function assertPortrait(width: number, height: number): void {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error(
      `[R3 FORMAT] Dimensi kanvas tidak valid: ${width}×${height}. ` +
        `Ronde 3 wajib ${R3_CANVAS.width}×${R3_CANVAS.height} (portrait 9:16).`,
    );
  }
  if (width >= height) {
    throw new Error(
      `[R3 FORMAT] Kanvas ${width}×${height} BUKAN portrait (width >= height). ` +
        `Ronde 3 mutlak ${R3_CANVAS.width}×${R3_CANVAS.height} (9:16) — ` +
        `komposisi vertikal dipikir ulang, bukan crop landscape. Render dihentikan.`,
    );
  }
}

/** Assertion lebih ketat: portrait DAN persis 1080×1920. */
export function assertR3Canvas(width: number, height: number): void {
  assertPortrait(width, height);
  if (width !== R3_CANVAS.width || height !== R3_CANVAS.height) {
    throw new Error(
      `[R3 FORMAT] Kanvas ${width}×${height} portrait tapi bukan ` +
        `${R3_CANVAS.width}×${R3_CANVAS.height}. Gate format ronde 3 gagal.`,
    );
  }
}

/** true kalau titik (x,y) berada di area aman elemen penting. */
export function isInSafeArea(x: number, y: number): boolean {
  return x >= 0 && x < SAFE.right && y >= SAFE.top && y < SAFE.bottom;
}
