/**
 * paperHeadless.ts — explicit opt-in guard for CPU Node geometry/framing/chunk QA probes.
 * Only enabled when QA scripts set PAPER_HEADLESS_GEOM=1 or globalThis.__PAPER_HEADLESS_GEOM = true.
 * Never enabled in snapshot QA, print QA, or real browser rendering.
 */
export function isHeadlessPaperGeom(): boolean {
  if (typeof globalThis !== "undefined" && (globalThis as { __PAPER_HEADLESS_GEOM?: boolean }).__PAPER_HEADLESS_GEOM === true) {
    return true;
  }
  if (typeof process !== "undefined" && process.env?.PAPER_HEADLESS_GEOM === "1") {
    return true;
  }
  return false;
}
