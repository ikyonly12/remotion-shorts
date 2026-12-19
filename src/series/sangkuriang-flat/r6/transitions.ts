/**
 * R6 transisi mengalir (PROMPT-RONDE5 Bagian 6 + 1.5).
 *
 * Setiap cut dirancang dengan jembatan tertulis (sebab/akibat/tatapan/
 * gerak/bentuk/warna/bunyi). Gate R6: >=95% cut berlanjut (19/20; satu-satunya hard cut = 7C->8A
 * kejutan bertanda), dissolve hanya lanskap/peta/figur jauh tanpa hantu wajah;
 * J/L-cut 6-15 frame; dissolve lompat waktu 12-24 frame; lompatan
 * kecerahan > 40 hanya cut kejutan bertanda.
 *
 * Frame-diff sisi cut di sini adalah ESTIMASI RANCANGAN dari anggaran gerak
 * shot (kecepatan layar probe kamera + kontribusi subjek/dunia yang
 * dinyatakan di data shot), bukan pengukuran piksel. Verifikasi piksel
 * menyusul di render final dengan metode Bagian 0 — jangan laporkan
 * estimasi ini sebagai hasil ukur.
 */

export type BridgeKind =
  | 'sebab'
  | 'akibat'
  | 'tatapan'
  | 'gerak'
  | 'bentuk'
  | 'warna'
  | 'bunyi';

export type TransitionKind =
  | 'cut-on-action'
  | 'match-cut'
  | 'motion-continue'
  | 'dissolve-waktu'
  | 'light-flash'
  | 'hard-cut-kejutan'
  | 'pembuka';

export type Transition = {
  kind: TransitionKind;
  bridge: BridgeKind;
  /** Jembatan tertulis: apa yang menghubungkan dua shot. */
  bridgeNote: string;
  /** J-cut (+) / L-cut (-) dalam frame, 6-15 bila ada. */
  jlCutFrames?: number;
  /** Dissolve lompat waktu 12-24 frame bila kind dissolve-waktu. */
  dissolveFrames?: number;
  /** Perkiraan lompatan luminansi rata-rata antar-shot (0-255). */
  brightnessJump: number;
  /** true hanya bila lompatan kecerahan memang kejutan yang dirancang. */
  shock?: boolean;
  /** R6: dissolve tidak boleh melarutkan wajah (wajib false/kosong). */
  faceGhost?: boolean;
};

/** Anggaran gerak rancangan per shot untuk gate frame-diff (Bagian 7). */
export type MotionBudget = {
  /**
   * Kontribusi frame-diff luma (metode Bagian 0: lebar 320px) dari gerak
   * subjek (idle+aksi+sekunder) rata-rata shot, di luar kamera.
   */
  subject: number;
  /** Kontribusi dari dunia bergerak (angin/air/api/asap/awan/hewan). */
  world: number;
  /** Persen frame shot yang dirancang nyaris diam (diff < 1). */
  lowMotionPct: number;
  /** Catatan sumber gerak (bukan partikel/grain). */
  note: string;
};

export type TransitionStats = {
  total: number;
  continuing: number;
  continuingPct: number;
  jlViolations: string[];
  dissolveViolations: string[];
  brightnessViolations: string[];
  missingBridge: string[];
  faceGhostViolations: string[];
  shockCount: number;
};

const CONTINUING: ReadonlySet<TransitionKind> = new Set([
  'cut-on-action',
  'match-cut',
  'motion-continue',
  'light-flash',
  // dissolve lompat waktu dengan gerak/bentuk berlanjut (figur jauh,
  // peta, lanskap) adalah cut berlanjut rancangan shotlist R6 19/20.
  'dissolve-waktu',
]);

export const isContinuing = (t: Transition): boolean => CONTINUING.has(t.kind);

/** Statistik + pelanggaran gate transisi untuk daftar transisi masuk shot. */
export const transitionStats = (
  entries: readonly {shotId: string; transition: Transition}[],
): TransitionStats => {
  // transisi pembuka (frame 0) bukan cut antar-shot
  const cuts = entries.filter((e) => e.transition.kind !== 'pembuka');
  const continuing = cuts.filter((e) => isContinuing(e.transition)).length;
  const jlViolations: string[] = [];
  const dissolveViolations: string[] = [];
  const brightnessViolations: string[] = [];
  const missingBridge: string[] = [];
  const faceGhostViolations: string[] = [];
  let shockCount = 0;
  for (const {shotId, transition: t} of cuts) {
    if (t.jlCutFrames !== undefined) {
      const a = Math.abs(t.jlCutFrames);
      if (a < 6 || a > 15) jlViolations.push(`${shotId}: J/L ${t.jlCutFrames}f di luar 6-15`);
    }
    if (t.kind === 'dissolve-waktu') {
      const d = t.dissolveFrames ?? 0;
      if (d < 12 || d > 24) dissolveViolations.push(`${shotId}: dissolve ${d}f di luar 12-24`);
    }
    if (t.brightnessJump > 40 && !t.shock) {
      brightnessViolations.push(
        `${shotId}: lompat kecerahan ${t.brightnessJump} > 40 tanpa tanda kejutan`,
      );
    }
    if (t.shock) shockCount++;
    if (t.faceGhost) faceGhostViolations.push(`${shotId}: dissolve hantu wajah dilarang`);
    if (!t.bridgeNote || t.bridgeNote.trim().length < 8) {
      missingBridge.push(`${shotId}: jembatan tidak tertulis`);
    }
  }
  return {
    total: cuts.length,
    continuing,
    continuingPct: cuts.length ? (continuing / cuts.length) * 100 : 0,
    jlViolations,
    dissolveViolations,
    brightnessViolations,
    missingBridge,
    faceGhostViolations,
    shockCount,
  };
};
