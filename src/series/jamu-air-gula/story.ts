// Story timeline, 20 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops,
// & impact kicks for "Jamu Air Gula Pak RT (Efek Placebo)"
// (`jamu-air-gula`, 62.40s @ 30fps = 1872f).
//
// TIMING: `voice/words.json` is now the REAL ElevenLabs timing (voice
// agent, commit 792552d — 183 words, last word ends 63.996 s, voice 64.06 s),
// restored over the earlier estimate from `voice/estimate_words.py`
// (62.0 s). BUT the frame table below (shot boundaries, kicks, DoF stops)
// is still locked to the OLD estimate (TOTAL 1872f = 62.40 s) — the retime
// pass must re-lock it to the real timings and extend TOTAL to ~1920f+,
// otherwise the last ~1.6 s of voice is cut off. Shot order, camera
// families, framing, transitions and moods are FINAL.
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's tail.
// Two-shot beats split at a clause boundary (see SHOT_BEATS):
//   beat 1 -> shots 1-2 (split at "Besoknya"), beat 2 -> 3-4 (split at "Bu"),
//   beat 3 -> 5-6 (split at "Sekali"), beat 4 -> 7, beat 5 -> 8-9
//   (split at "Jamu"), beat 6 -> 10-11 (split at "Ada"), beat 7 -> 12,
//   beat 8 -> 13-14 (split at "Tidak"), beat 9 -> 15-16 (split at "Ternyata"),
//   beat 10 -> 17-18 (split at "Penelitian"), beat 11 -> 19, beat 12 -> 20.
//
// Rule B (L040): every shot declares `transition` — `dissolve` (12f) on a
// location/subject change, `cut` ONLY on the same subject with a shot-size
// and/or angle change, paired with camera movement inside the incoming shot.
// Morning-mist sun az -18 / el 16 (L020: bright warm morning, never grey),
// 2D-welded handheld props only (gelas jamu / kantong gula live in `world.ts`
// via `HeldProp`, never a 3D socket), zero green-white signboards.
// Shots 16-18 drive the `createPlaceboBrainRig` diorama (brain glow +
// endorphin/dopamine bubbles, LEVINE 1978 receptor diagram with naloxone
// block) via `cutawayBrollShot` / `orbitArcShot`.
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
  followTrackShot,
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
  BU_SITI_TERAS_BASE,
  BU_SITI_WARUNG_BASE,
  CUTAWAY_CORE,
  JAMU_GLASS_POS,
  PAK_RT_GANG_BASE,
  PAK_RT_TERAS_BASE,
  PAK_RT_WALK_END,
  PAK_RT_WALK_START,
  PAK_UDIN_BASE,
  SUGAR_POUR_POS,
  WARGA_ANTRE_BASE,
  WARGA_LEGA2_BASE,
  WARGA_LEGA_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 1872; // 62.40s @ 30fps (ESTIMATED timing — see header)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

/** Shot id -> script beat id (12 beats, 20 shots). */
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6,
  11: 6, 12: 7, 13: 8, 14: 8, 15: 9, 16: 9, 17: 10, 18: 10, 19: 11, 20: 12,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

const SUN_AZ = -18; // L020: warm morning sun, az -18 deg, el 16 deg
const SUN_EL = 16;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 66, light: "day", scene: "warung_jamu_bu_siti", subject: "warung_jamu_bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL },
  { id: 2, a: 66, b: 131, light: "day", scene: "warung_jamu_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 131, b: 233, light: "day", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 233, b: 296, light: "day", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 5, a: 296, b: 359, light: "day", scene: "teras_pak_rt", subject: "gelas_jamu", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 359, b: 416, light: "day", scene: "teras_pak_rt", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 416, b: 580, light: "day", scene: "jalan_panggung", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 580, b: 613, light: "day", scene: "jalan_panggung", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 613, b: 710, light: "day", scene: "jalan_panggung", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 10, a: 710, b: 789, light: "day", scene: "jalan_panggung", subject: "antrean_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 789, b: 895, light: "day", scene: "jalan_panggung", subject: "antrean_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 12, a: 895, b: 1015, light: "day", scene: "jalan_panggung", subject: "pak_udin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1015, b: 1104, light: "day", scene: "warung_jamu_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1104, b: 1160, light: "day", scene: "warung_jamu_bu_siti", subject: "gula_jamu", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1160, b: 1238, light: "day", scene: "jalan_panggung", subject: "warga_lega", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1238, b: 1286, light: "night", scene: "cutaway_placebo", subject: "otak_endorfin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1286, b: 1397, light: "night", scene: "cutaway_placebo", subject: "reseptor_opioid", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1397, b: 1524, light: "night", scene: "cutaway_placebo", subject: "reseptor_opioid", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 19, a: 1524, b: 1750, light: "day", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1750, b: TOTAL, light: "day", scene: "warung_jamu_bu_siti", subject: "warung_jamu_bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 21.57, amp: 0.05, dur: 7 }, // Crash zoom: "Jamu Bu Siti memang sakti!"
  { t: 30.98, amp: 0.04, dur: 6 }, // Dutch: "jamu buat motor mogok ada tidak?"
  { t: 61.63, amp: 0.045, dur: 7 }, // Callback crane: "ah, langsung enakan."
];

/** Pak RT's true walking position during shot 7 (L023: the follow-track
 *  camera in `cameraFor` tracks THIS — never a drifted phantom base). */
export function rtWalkPos(f: number): [number, number, number] {
  const s = SHOTS[6];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return [
    PAK_RT_WALK_START[0] + (PAK_RT_WALK_END[0] - PAK_RT_WALK_START[0]) * u,
    0,
    PAK_RT_WALK_START[2] + (PAK_RT_WALK_END[2] - PAK_RT_WALK_START[2]) * u,
  ];
}

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [4.0, 1.5, -4.0] },
  { f: 66, cInf: 14.5, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 131, cInf: 10.5, focus: () => [-2.3, 1.2, -11.3] },
  { f: 233, cInf: 15.5, focus: () => [PAK_RT_TERAS_BASE[0], 1.45, PAK_RT_TERAS_BASE[2]] },
  { f: 296, cInf: 15.0, focus: () => [JAMU_GLASS_POS[0], JAMU_GLASS_POS[1], JAMU_GLASS_POS[2]] },
  { f: 359, cInf: 15.0, focus: () => [BU_SITI_TERAS_BASE[0], 1.45, BU_SITI_TERAS_BASE[2]] },
  { f: 416, cInf: 14.0, focus: (f) => { const p = rtWalkPos(f); return [p[0], 1.35, p[2]]; } },
  { f: 580, cInf: 14.5, focus: () => [PAK_RT_GANG_BASE[0], 1.45, PAK_RT_GANG_BASE[2]] },
  { f: 613, cInf: 14.0, focus: () => [PAK_RT_GANG_BASE[0], 1.45, PAK_RT_GANG_BASE[2]] },
  { f: 710, cInf: 10.5, focus: () => [0, 1.2, -17.5] },
  { f: 789, cInf: 12.5, focus: () => [0.65, 1.35, -15.75] },
  { f: 895, cInf: 14.0, focus: () => [PAK_UDIN_BASE[0], 1.45, PAK_UDIN_BASE[2]] },
  { f: 1015, cInf: 14.5, focus: () => [BU_SITI_WARUNG_BASE[0], 1.45, BU_SITI_WARUNG_BASE[2]] },
  { f: 1104, cInf: 15.5, focus: () => [SUGAR_POUR_POS[0], SUGAR_POUR_POS[1], SUGAR_POUR_POS[2]] },
  { f: 1160, cInf: 12.5, focus: () => [0, 1.35, -17.4] },
  { f: 1238, cInf: 10.5, focus: () => [CUTAWAY_CORE[0], 1.35, CUTAWAY_CORE[2]] },
  { f: 1286, cInf: 12.0, focus: () => [CUTAWAY_CORE[0], 1.5, CUTAWAY_CORE[2]] },
  { f: 1397, cInf: 10.0, focus: () => [CUTAWAY_CORE[0], 1.1, CUTAWAY_CORE[2]] },
  { f: 1524, cInf: 14.5, focus: () => [PAK_RT_TERAS_BASE[0], 1.05, PAK_RT_TERAS_BASE[2]] },
  { f: 1750, cInf: 10.5, focus: () => [2.6, 1.1, -3.8] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Parallax reveal: lateral slide past the plank-road foreground onto
      // Warung Jamu Bu Siti — bottles on the etalase, Pak RT sipping jamu.
      return parallaxRevealShot({
        subject: [4.0, 1.5, -4.0],
        startPos: [-0.9, 1.9, 2.2],
        endPos: [0.4, 1.85, 1.4],
        progress: u,
        fov: 50,
        t,
      });
    case 2:
      // Low reveal: Bu Siti pours yellow jamu from the teko into the glass
      // on the bench — thin steam rising. Camera from the street front-left
      // so the warung saung never blocks her; glass whole in frame (D6).
      return lowRevealShot({
        subject: BU_SITI_BASE,
        camOffset: [-0.9, 0, 2.6],
        height: 0.7,
        fov: 46,
        rollDeg: 0,
        progress: u,
      });
    case 3:
      // Crane sweep down over the stilt-house terrace: Pak RT clutching his
      // waist, Bu Siti arriving with the jamu tray. Background is the
      // detailed stilt-house FRONT, never a bare side wall (L033).
      return craneSweepShot({
        focusPoint: [-2.3, 1.2, -11.3],
        startPos: [0.5, 4.5, -5.0],
        endPos: [-0.8, 2.2, -8.0],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
        t,
      });
    case 4:
      // Speaker close-up: Pak RT wincing — "badannya seperti habis digebuki"
      // — MCU, dist 2.5 (L027: head + peci fully in frame at u=0 AND u=1).
      return speakerCloseShot({
        speakerBase: PAK_RT_TERAS_BASE,
        sideOffset: 1.6,
        dist: 2.5,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 5:
      // Macro insert: the standalone 3D jamu glass on the teras table (L041)
      // — turmeric sediment at the bottom, bubbles rising, thin steam.
      // The glass is 1.07 m from Pak RT and 1.76 m from Bu Siti (G9).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [JAMU_GLASS_POS[0], JAMU_GLASS_POS[1], JAMU_GLASS_POS[2]],
            offset: [0.46, 0.06, 0.98],
            fov: 35,
          }),
        ),
        u,
        { push: 0.1, fovDelta: -1.6 },
      );
    case 6:
      // Speaker close-up: Bu Siti offers the glass — "Sekali teguk, pegal
      // langsung kabur!" — 2D-welded glass in hand (L019), face + kerudung
      // whole, more frontal (-0.6) so the glass stays inside the frame (D6).
      return speakerCloseShot({
        speakerBase: BU_SITI_TERAS_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 7: {
      // Follow track: Pak RT GENUINELY WALKS from the terrace down the plank
      // road to the gang (L023) — the camera tracks `rtWalkPos(f)`, his true
      // position, with zero drift on a fixed base. Shot life comes from
      // swayAmp + squash + pose cycling, never from a phantom dolly.
      const ap = rtWalkPos(f);
      return followTrackShot({
        actorPos: [ap[0], 0, ap[2]],
        offset: [1.3, 1.5, 2.6],
        lookOffset: [0, 1.3, -0.5],
        fov: 44,
        swayAmp: 0.012,
        t,
      });
    }
    case 8:
      // Speaker close-up: Pak RT raises the empty glass — "Pegal saya
      // hilang!" — face + peci whole, glass whole in frame (D6).
      return speakerCloseShot({
        speakerBase: PAK_RT_GANG_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 9:
      // Crash zoom on "Jamu Bu Siti memang sakti!" — toFov 36 + pull 0.2
      // (L025: the ep07 30 + 0.28 combo cropped the face at both edges).
      return crashZoomShot({
        target: [PAK_RT_GANG_BASE[0], 1.45, PAK_RT_GANG_BASE[2]],
        fromPos: [1.6, 1.5, -13.6],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 10:
      // Crane over the plank road: the queue snakes to the end of the gang,
      // buckets + jerrycans in hand. D5: every queue hero keeps >= 0.8 m
      // lateral separation from the hero in front (L045).
      return craneSweepShot({
        focusPoint: [0, 1.2, -17.5],
        startPos: [0.6, 4.6, -9.0],
        endPos: [1.4, 2.4, -13.2],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
        t,
      });
    case 11:
      // Two-shot dialogue: Pak RT directs the queue, the front warga nods
      // along. NOT over-shoulder (D7) — both faces fully visible.
      return twoShotDialogue({
        leftChar: PAK_RT_GANG_BASE,
        rightChar: WARGA_ANTRE_BASE,
        fov: 46,
        t,
      });
    case 12:
      // Dutch reaction: Pak Udin pushes the broken motorbike to the queue
      // end — "jamu buat motor mogok ada tidak?" — dutch tilt + squash
      // (surprise device). The motorbike rig sits in frame to his left;
      // Bu Siti gapes in the background, a warga stifles a laugh.
      return dutchReactionShot({
        subjectHead: [PAK_UDIN_BASE[0], 1.48, PAK_UDIN_BASE[2]],
        sideOffset: 1.3,
        dist: 2.7,
        fov: 44,
        rollDeg: 3.4,
        t,
      });
    case 13:
      // Speaker close-up (wider, dist 3.4 / fov 48): Bu Siti caught pouring
      // sugar from the bag into the jamu bottle behind the warung counter.
      // D6: the pour bottle + sugar bag stay whole in frame with margin.
      return speakerCloseShot({
        speakerBase: BU_SITI_WARUNG_BASE,
        sideOffset: -1.6,
        dist: 3.4,
        fov: 48,
        progress: u,
        push: 0.2,
        t,
      });
    case 14:
      // Macro insert: the standalone 3D sugar-pour rig on the counter (L041)
      // — sugar streaming into the bottle mouth, turmeric beside it. The
      // rig is 0.81 m from Bu Siti's warung base (G9).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [SUGAR_POUR_POS[0], SUGAR_POUR_POS[1], SUGAR_POUR_POS[2]],
            offset: [-0.98, 0.06, 0.46],
            fov: 35,
          }),
        ),
        u,
        { push: 0.1, fovDelta: -1.6 },
      );
    case 15:
      // Two-shot bridge back on the street: two villagers who drank the jamu
      // smile with relief, holding their now-comfortable waists — the visual
      // bridge into the cutaway.
      return twoShotDialogue({
        leftChar: WARGA_LEGA_BASE,
        rightChar: WARGA_LEGA2_BASE,
        fov: 46,
        t,
      });
    case 16:
      // Cutaway B-roll orbit: the brain slice — glowing brain, endorphin /
      // dopamine bubbles flowing to the aching body. L043/D3: a SLICE, not
      // the whole 4.2 m rig (look y=1.5 = rig centre, radius 5.0, fov 50).
      return cutawayBrollShot({
        center: [-0.4, 1.05, CUTAWAY_Z],
        radius: 5.0,
        height: 0.55,
        arcStartRad: -0.35,
        arcEndRad: 0.15,
        fov: 50,
        progress: u,
      });
    case 17:
      // Cutaway B-roll orbit: the receptor slice — "LEVINE 1978" + opioid
      // receptor diagram, endorphin docking and lighting it. D2: belt/label
      // text FrontSide + opaque + tex.repeat.x = -1, never mirrored. M1:
      // labels centred on the slice with margin from the frame edges. D3:
      // SLICE framing, look y=1.5.
      return cutawayBrollShot({
        center: [0.9, 1.05, CUTAWAY_Z],
        radius: 5.0,
        height: 0.55,
        arcStartRad: 0.25,
        arcEndRad: 0.55,
        fov: 48,
        progress: u,
      });
    case 18:
      // Orbit arc continues around the receptor as naloxone arrives and the
      // glow dies. Same subject, angle changes + orbit moves (cut, Rule B).
      return orbitArcShot({
        center: CUTAWAY_CORE,
        radius: 5.2,
        height: 1.2,
        startDeg: -30,
        endDeg: 25,
        progress: u,
        fov: 48,
        lookYOffset: 0.35,
        t,
      });
    case 19:
      // Speaker close-up: Pak RT sits calm on the terrace, nodding seriously
      // at the honesty beat; the jamu bottle rests on the table beside him,
      // no longer raised like a relic. Seated head is lower (headHeight 1.05).
      return speakerCloseShot({
        speakerBase: PAK_RT_TERAS_BASE,
        headHeight: 1.05,
        sideOffset: 1.6,
        dist: 2.5,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    default: {
      // Shot 20: crane lifts away from the warung as Pak RT sips his jamu
      // with relief and the warung stays busy behind him.
      return craneSweepShot({
        focusPoint: [2.6, 1.2, -3.8],
        startPos: [0.8, 4.8, 2.0],
        endPos: [0.2, 2.2, -0.6],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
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
