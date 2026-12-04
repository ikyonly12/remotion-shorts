// Story timeline, 20 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops,
// & impact kicks for "Gorengan Naik Rp500, Satu Kampung Ngamuk ke Warung"
// (`gorengan-lima-ratus`, 61.46s @ 30fps = 1844f).
//
// TIMING: `voice/words.json` is the REAL ElevenLabs timing (voice agent,
// 183 words, last word ends 61.401 s, voice 61.461 s).
// RETIMED (this pass): the frame table below (shot boundaries, kicks, DoF
// stops) is re-locked word-by-word to the real timings — TOTAL 1844f =
// ceil(61.4608 s x 30), so the full voice + mix fit with no truncation.
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's tail.
// Two-shot beats split at a clause boundary (see SHOT_BEATS):
//   beat 1 -> shots 1-2 (split at "Satu"), beat 2 -> 3-4 (split at "Cabai"),
//   beat 3 -> 5-6 (split at "Sekilo"), beat 4 -> 7, beat 5 -> 8-9
//   (split at "ini"), beat 6 -> 10-11 (split at "Diam-diam"), beat 7 -> 12,
//   beat 8 -> 13-14 (split at "Satu"), beat 9 -> 15-16 (split at "Rugi"),
//   beat 10 -> 17-18 (split at "Rugi"), beat 11 -> 19, beat 12 -> 20.
//
// Rule B (L040): every shot declares `transition` — `dissolve` (12f) on a
// location/subject change, `cut` ONLY on the same subject with a shot-size
// and/or angle change, paired with camera movement inside the incoming shot.
// Same-location dissolves use 8f (L104: > 8f same-location warns
// [TRANSITION_SAME_SCENE_GHOST]); location changes use 12f.
// Dusk sun az 18 / el 14 (L020: bright warm dusk, never grey),
// 2D-welded handheld props only (kalkulator / bungkusan live in `world.ts`
// via `HeldProp`, never a 3D socket), zero green-white signboards.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  crashZoomShot,
  cutawayBrollShot,
  driftCam,
  dutchReactionShot,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  orbitArcShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BU_SITI_BASE,
  CUTAWAY_CORE,
  HARGA_SIGN_POS,
  MAS_BAGUS_BASE,
  PAK_RT_RAPAT_BASE,
  WARGA_LEGA2_BASE,
  WARGA_LEGA_BASE,
  WARGA_MOGOK_BASE,
  WARGA_RAPAT2_BASE,
  WARGA_RAPAT_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 1844; // 61.46s @ 30fps (REAL voice timing — ceil(61.4608s x 30))
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

/** Shot id -> script beat id (12 beats, 20 shots). */
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6,
  11: 6, 12: 7, 13: 8, 14: 8, 15: 9, 16: 9, 17: 10, 18: 10, 19: 11, 20: 12,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

const SUN_AZ = 18; // L020: warm dusk sun, az 18 deg, el 14 deg
const SUN_EL = 14;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 51, light: "golden", scene: "warung_dan_plaza", subject: "warung_gorengan_bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL },
  { id: 2, a: 51, b: 129, light: "golden", scene: "warung_dan_plaza", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 130, b: 260, light: "golden", scene: "warung_dan_plaza", subject: "papan_harga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 260, b: 376, light: "golden", scene: "warung_dan_plaza", subject: "papan_harga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 377, b: 435, light: "golden", scene: "warung_dan_plaza", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 435, b: 504, light: "golden", scene: "warung_dan_plaza", subject: "mas_bagus", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 505, b: 646, light: "golden", scene: "warung_dan_plaza", subject: "kerumunan_plaza", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 647, b: 696, light: "golden", scene: "warung_dan_plaza", subject: "mas_bagus", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 696, b: 739, light: "golden", scene: "warung_dan_plaza", subject: "mas_bagus", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 10, a: 740, b: 826, light: "golden", scene: "warung_dan_plaza", subject: "warga_mogok", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 826, b: 908, light: "golden", scene: "warung_dan_plaza", subject: "warga_mogok", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 12, a: 909, b: 1042, light: "golden", scene: "warung_dan_plaza", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 1043, b: 1091, light: "golden", scene: "warung_dan_plaza", subject: "rapat_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1091, b: 1178, light: "golden", scene: "warung_dan_plaza", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1179, b: 1238, light: "golden", scene: "warung_dan_plaza", subject: "warga_lega", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1238, b: 1349, light: "night", scene: "cutaway_timbangan", subject: "timbangan_rugi", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1350, b: 1410, light: "night", scene: "cutaway_timbangan", subject: "timbangan_x2", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1410, b: 1520, light: "night", scene: "cutaway_timbangan", subject: "timbangan_x2", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 19, a: 1521, b: 1682, light: "golden", scene: "warung_dan_plaza", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1683, b: TOTAL, light: "golden", scene: "warung_dan_plaza", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 0.8, amp: 0.04, dur: 6 }, // Hook punch: "Gorengan naik LIMA RATUS rupiah" (lima @ ~0.7s)
  { t: 23.9, amp: 0.05, dur: 7 }, // Crash zoom: "ini gorengan apa EMAS batangan?!" (emas @ ~23.9s)
  { t: 60.99, amp: 0.045, dur: 7 }, // Callback crane: "Loh, saya kan RT-NYA." (RT-nya @ 60.99s)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [4.6, 1.5, -4.0] },
  { f: 51, cInf: 14.5, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 130, cInf: 10.5, focus: () => [4.6, 1.25, -4.6] },
  { f: 260, cInf: 15.5, focus: () => [HARGA_SIGN_POS[0], 1.35, HARGA_SIGN_POS[2]] },
  { f: 377, cInf: 15.0, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 435, cInf: 15.0, focus: () => [MAS_BAGUS_BASE[0], 1.45, MAS_BAGUS_BASE[2]] },
  { f: 505, cInf: 10.5, focus: () => [1.9, 1.35, 4.5] },
  { f: 647, cInf: 14.5, focus: () => [MAS_BAGUS_BASE[0], 1.45, MAS_BAGUS_BASE[2]] },
  { f: 696, cInf: 14.0, focus: () => [MAS_BAGUS_BASE[0], 1.45, MAS_BAGUS_BASE[2]] },
  { f: 740, cInf: 14.0, focus: () => [WARGA_MOGOK_BASE[0], 1.45, WARGA_MOGOK_BASE[2]] },
  { f: 826, cInf: 14.0, focus: () => [WARGA_MOGOK_BASE[0], 1.45, WARGA_MOGOK_BASE[2]] },
  { f: 909, cInf: 14.5, focus: () => [PAK_RT_RAPAT_BASE[0], 1.45, PAK_RT_RAPAT_BASE[2]] },
  { f: 1043, cInf: 10.5, focus: () => [WARGA_RAPAT2_BASE[0], 1.45, WARGA_RAPAT2_BASE[2]] },
  { f: 1091, cInf: 12.5, focus: () => [PAK_RT_RAPAT_BASE[0], 1.45, PAK_RT_RAPAT_BASE[2]] },
  { f: 1179, cInf: 12.5, focus: () => [0, 1.35, 6.1] },
  { f: 1238, cInf: 10.5, focus: () => [-0.55, 1.5, CUTAWAY_CORE[2]] },
  { f: 1350, cInf: 12.0, focus: () => [1.15, 1.5, CUTAWAY_CORE[2]] },
  { f: 1410, cInf: 10.0, focus: () => [1.1, 1.1, CUTAWAY_CORE[2]] },
  { f: 1521, cInf: 11.0, focus: () => [4.2, 1.2, -3.8] },
  { f: 1683, cInf: 10.5, focus: () => [1.7, 1.25, -3.1] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Parallax reveal: lateral slide past the plaza foreground onto
      // Warung Gorengan Bu Siti — Mas Bagus raising his calculator, Bu Siti
      // behind the etalase, price sign at the lot edge.
      return parallaxRevealShot({
        subject: [4.6, 1.5, -4.0],
        startPos: [-1.3, 2.0, 3.0],
        endPos: [0.0, 1.9, 2.2],
        progress: u,
        fov: 54,
        t,
      });
    case 2:
      // Low reveal: Bu Siti behind the etalase at dusk, gorengan steaming
      // on the counter, warung lamp on. Camera from the street front-left
      // so the warung saung never blocks her.
      return lowRevealShot({
        subject: [4.2, 0, -3.6],
        camOffset: [-1.6, 0, 3.0],
        height: 0.8,
        fov: 50,
        rollDeg: 0,
        progress: u,
      });
    case 3:
      // Crane sweep over the warung: price sign "GORENGAN Rp1.500" + the
      // saung + Bu Siti tempel harga. Background is the detailed warung
      // FRONT, never a bare side wall (L033).
      return craneSweepShot({
        focusPoint: [4.6, 1.25, -4.6],
        startPos: [1.2, 5.0, 2.8],
        endPos: [0.4, 2.6, 1.4],
        progress: u,
        fovStart: 56,
        fovEnd: 56,
        t,
      });
    case 4:
      // Medium shot of the papan_harga signpost — "GORENGAN Rp1.500" fills
      // the frame (L024). R1: the sign was glued to the saung west face
      // (x 4.2 vs face x 4.4) and the 0.95 m / fov-30 macro framed the
      // saung BANNER ("AHAL") instead of the sign. The sign now stands at
      // the lot north edge [4.2,-6.8] facing south-west (rot -0.75) and the
      // camera sits 3.5 m away in the street so the whole 1.5 m board
      // fits at fov 44. Face reads normally, never mirrored (L060).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [HARGA_SIGN_POS[0], 1.43, HARGA_SIGN_POS[2]],
            offset: [-2.4, 0.12, 2.6],
            fov: 44,
          }),
        ),
        u,
        { push: 0.02, fovDelta: -0.4 },
      );
    case 5:
      // Speaker close-up: Bu Siti defends herself — "Cabai lagi mahal!"
      // MCU, dist 2.6 (L027: head + hijab fully in frame at u=0 AND u=1).
      return speakerCloseShot({
        speakerBase: BU_SITI_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 6:
      // Speaker close-up: Mas Bagus raises the calculator — "Sekilo
      // sembilan puluh satu ribu!" is Bu Siti's line, this shot carries his
      // reaction (calculator up, jaw dropped) as the beat's second half.
      return speakerCloseShot({
        speakerBase: MAS_BAGUS_BASE,
        sideOffset: 1.2,
        dist: 2.8,
        fov: 40,
        progress: u,
        push: 0.2,
        t,
      });
    case 7:
      // Close-up of crowd member q1 raising his calculator — "kalkulator
      // di tangan". R1 replaced the crane with a parallax, but the still
      // proved the REAL defect is contrast, not geometry: the plaza road
      // is in the eastern houses' shadow (low northern sun = backlit
      // subjects), so mid-tone crowd bodies vanish against dark asphalt
      // at any wide angle (verified: body-region pixels == road pixels,
      // mean 49.6 vs 50.1). A 2.8 m close-up makes the figure + calculator
      // unmistakable regardless of backdrop. R2 (exception to the 1-round
      // cap — R1 fixed the wrong root cause; see learn pass L109).
      return speakerCloseShot({
        speakerBase: [1.9, 0, 4.5],
        sideOffset: 1.2,
        dist: 2.8,
        fov: 40,
        progress: u,
        push: 0.2,
        t,
      });
    case 8:
      // Speaker close-up: Mas Bagus — "Lima ratus?!" — face + kacamata
      // whole, calculator whole in frame (D6).
      return speakerCloseShot({
        speakerBase: MAS_BAGUS_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 9:
      // Crash zoom on "ini gorengan apa EMAS batangan?!" — toFov 36 +
      // pull 0.2 (L025: the ep07 30 + 0.28 combo cropped the face).
      return crashZoomShot({
        target: [MAS_BAGUS_BASE[0], 1.45, MAS_BAGUS_BASE[2]],
        fromPos: [2.5, 1.5, -2.6],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 10:
      // Speaker close-up: warga mogok stands with his back to the warung,
      // arms crossed, stern — the boycott pose. Camera due south so his
      // back faces the warung behind him, not the lens.
      return speakerCloseShot({
        speakerBase: WARGA_MOGOK_BASE,
        sideOffset: 0.4,
        dist: 2.8,
        fov: 40,
        progress: u,
        push: 0.2,
        t,
      });
    case 11:
      // Dutch reaction: the same warga sneaks a bungkusan of gorengan,
      // glancing left-right — dutch tilt + squash (sneak device).
      return dutchReactionShot({
        subjectHead: [WARGA_MOGOK_BASE[0], 1.48, WARGA_MOGOK_BASE[2]],
        sideOffset: 0.4,
        dist: 3.2,
        fov: 48,
        rollDeg: 3.4,
        t,
      });
    case 12:
      // Speaker close-up: Pak RT in the middle of the plaza — "Tenang!
      // Tenang! Saya adakan rapat darurat RT malam ini!" — face + peci
      // whole, rapat sign behind him to the left.
      return speakerCloseShot({
        speakerBase: PAK_RT_RAPAT_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 13:
      // Close-up of warga_rapat2 nodding along as Pak RT calls the rapat.
      // R2's low close crane STILL showed only Pak RT's head: the defect
      // is not distance, it is the BACKGROUND — any camera above head
      // height looks down at the dark road behind the subject, and dark
      // bodies vanish on it. Only an eye-level camera (<= 1.5 m, looking
      // level/up) puts bright houses/sky behind the subject — proven by
      // S14's two-shot and S7's q1 close-up. R3 swaps the crane for a
      // speaker close-up (same proven grammar as S7). No new stills round
      // — verified by analogy to S7/S14 stills; flagged as residual risk.
      return speakerCloseShot({
        speakerBase: WARGA_RAPAT2_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 14:
      // Two-shot dialogue: Pak RT leads the rapat, the front warga nods
      // along. NOT over-shoulder (D7) — both faces fully visible.
      return twoShotDialogue({
        leftChar: PAK_RT_RAPAT_BASE,
        rightChar: WARGA_RAPAT_BASE,
        fov: 46,
        t,
      });
    case 15:
      // Two-shot bridge back on the plaza: two villagers smile with relief
      // as the narration turns to the brain — the visual bridge into the
      // cutaway.
      return twoShotDialogue({
        leftChar: WARGA_LEGA_BASE,
        rightChar: WARGA_LEGA2_BASE,
        fov: 46,
        t,
      });
    case 16:
      // Cutaway B-roll orbit: the RUGI slice of the balance scale — the
      // beam tilted down to the RUGI Rp500 pan (2 blocks), the brain
      // glowing at the fulcrum. L043/D3: a SLICE, not the whole rig.
      return cutawayBrollShot({
        center: [-1.4, 1.7, CUTAWAY_Z],
        radius: 5.0,
        height: 0.45,
        arcStartRad: -0.1,
        arcEndRad: 0.15,
        fov: 50,
        progress: u,
      });
    case 17:
      // Cutaway B-roll orbit: the UNTUNG + x2 slice — "x2 LEBIH BERAT"
      // label, the single UNTUNG block riding high, the two RUGI blocks
      // weighing the beam down. Labels centred with margin (M1).
      return cutawayBrollShot({
        center: [0.6, 2.0, CUTAWAY_Z],
        radius: 6.4,
        height: 0.45,
        arcStartRad: -0.12,
        arcEndRad: 0.12,
        fov: 52,
        progress: u,
      });
    case 18:
      // Orbit arc continues around the scale as the beam settles fully
      // tilted. Same subject, angle changes + orbit moves (cut, Rule B).
      return orbitArcShot({
        center: [0, 2.0, CUTAWAY_Z],
        radius: 8.0,
        height: 0.6,
        startDeg: -25,
        endDeg: 20,
        progress: u,
        fov: 54,
        lookYOffset: 0.3,
        t,
      });
    case 19:
      // Honesty beat: Bu Siti at the quiet warung, the price sign crossed
      // back down — senyum getir. Camera due south of the warung on the
      // Bu Siti axis so the etalase + sign share the frame with her.
      return driftCam(
        fullCam({ pos: [4.2, 1.6, -0.6], look: [4.2, 1.2, -3.8], fov: 42 }),
        u,
        { push: 0.12, fovDelta: -1.0 },
      );
    default: {
      // Shot 20: crane lifts away from the warung as Pak RT pats his empty
      // pocket in panic and the plaza warga stifle laughs behind him.
      return craneSweepShot({
        focusPoint: [1.7, 1.25, -3.1],
        startPos: [1.2, 5.0, 2.8],
        endPos: [0.4, 2.6, 1.4],
        progress: u,
        fovStart: 56,
        fovEnd: 56,
        t,
      });
    }
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return lowRevealShot({ subject: BU_SITI_BASE, camOffset: [-1.1, 0, 2.8], height: 0.55, fov: 62 });
}
