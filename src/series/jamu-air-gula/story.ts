// Story timeline, 20 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops,
// & impact kicks for "Jamu Air Gula Pak RT (Efek Placebo)"
// (`jamu-air-gula`, 64.07s @ 30fps = 1922f).
//
// TIMING: `voice/words.json` is the REAL ElevenLabs timing (voice agent,
// commit 792552d — 183 words, last word ends 63.996 s, voice 64.056 s).
// RETIMED (this pass): the frame table below (shot boundaries, kicks, DoF
// stops) is re-locked word-by-word to the real timings — TOTAL 1922f =
// ceil(64.056375 s x 30), so the full voice + mix fit with no truncation.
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

export const TOTAL = 1922; // 64.07s @ 30fps (REAL voice timing — ceil(64.056375s x 30))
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
  { id: 2, a: 66, b: 123, light: "day", scene: "warung_jamu_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 123, b: 239, light: "day", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 239, b: 305, light: "day", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 5, a: 305, b: 382, light: "day", scene: "teras_pak_rt", subject: "gelas_jamu", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 382, b: 442, light: "day", scene: "teras_pak_rt", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 442, b: 591, light: "day", scene: "jalan_panggung", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 591, b: 621, light: "day", scene: "jalan_panggung", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 621, b: 704, light: "day", scene: "jalan_panggung", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 10, a: 704, b: 773, light: "day", scene: "jalan_panggung", subject: "antrean_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 773, b: 869, light: "day", scene: "jalan_panggung", subject: "antrean_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 12, a: 869, b: 961, light: "day", scene: "jalan_panggung", subject: "pak_udin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 961, b: 1062, light: "day", scene: "warung_jamu_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1062, b: 1110, light: "day", scene: "warung_jamu_bu_siti", subject: "gula_jamu", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1110, b: 1201, light: "day", scene: "jalan_panggung", subject: "warga_lega", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1201, b: 1250, light: "night", scene: "cutaway_placebo", subject: "otak_endorfin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1250, b: 1382, light: "night", scene: "cutaway_placebo", subject: "reseptor_opioid", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1382, b: 1554, light: "night", scene: "cutaway_placebo", subject: "reseptor_opioid", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 19, a: 1554, b: 1801, light: "day", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1801, b: TOTAL, light: "day", scene: "warung_jamu_bu_siti", subject: "warung_jamu_bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 21.47, amp: 0.05, dur: 7 }, // Crash zoom: "Jamu Bu Siti memang sakti!" (sakti! @ 21.466s)
  { t: 29.91, amp: 0.04, dur: 6 }, // Dutch: "jamu buat motor mogok ada tidak?" (mogok @ 29.907s)
  { t: 63.64, amp: 0.045, dur: 7 }, // Callback crane: "ah, langsung enakan." (enakan. @ 63.643s)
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
  { f: 0, cInf: 11.0, focus: () => [3.1, 1.5, -4.0] },
  { f: 66, cInf: 14.5, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 123, cInf: 10.5, focus: () => [-2.3, 1.2, -11.3] },
  { f: 239, cInf: 15.5, focus: () => [PAK_RT_TERAS_BASE[0], 1.45, PAK_RT_TERAS_BASE[2]] },
  { f: 305, cInf: 15.0, focus: () => [JAMU_GLASS_POS[0], JAMU_GLASS_POS[1], JAMU_GLASS_POS[2]] },
  { f: 382, cInf: 15.0, focus: () => [BU_SITI_TERAS_BASE[0], 1.45, BU_SITI_TERAS_BASE[2]] },
  { f: 442, cInf: 14.0, focus: (f) => { const p = rtWalkPos(f); return [p[0], 1.35, p[2]]; } },
  { f: 591, cInf: 14.5, focus: () => [PAK_RT_GANG_BASE[0], 1.45, PAK_RT_GANG_BASE[2]] },
  { f: 621, cInf: 14.0, focus: () => [PAK_RT_GANG_BASE[0], 1.45, PAK_RT_GANG_BASE[2]] },
  { f: 704, cInf: 10.5, focus: () => [0, 1.2, -17.5] },
  { f: 773, cInf: 12.5, focus: () => [0.65, 1.35, -15.75] },
  { f: 869, cInf: 14.0, focus: () => [PAK_UDIN_BASE[0], 1.45, PAK_UDIN_BASE[2]] },
  { f: 961, cInf: 14.5, focus: () => [BU_SITI_WARUNG_BASE[0], 1.45, BU_SITI_WARUNG_BASE[2]] },
  { f: 1062, cInf: 15.5, focus: () => [SUGAR_POUR_POS[0], SUGAR_POUR_POS[1], SUGAR_POUR_POS[2]] },
  { f: 1110, cInf: 12.5, focus: () => [0, 1.35, -17.4] },
  { f: 1201, cInf: 10.5, focus: () => [-0.55, 1.5, CUTAWAY_CORE[2]] },
  { f: 1250, cInf: 12.0, focus: () => [1.15, 1.5, CUTAWAY_CORE[2]] },
  { f: 1382, cInf: 10.0, focus: () => [1.1, 1.1, CUTAWAY_CORE[2]] },
  // R1 FIX (D1): S19 focus sits BETWEEN the table bottle and Pak RT's face
  // ([-2.2,0.95,-10.6], cInf 11.0) so the bottle is recognisable instead of
  // a blur smear, while the face stays sharp — the old face-only focus
  // (cInf 14.5) left the 1.35 m-distant bottle fully defocused.
  { f: 1554, cInf: 11.0, focus: () => [-2.2, 0.95, -10.6] },
  { f: 1801, cInf: 10.5, focus: () => [2.9, 1.15, -3.8] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Parallax reveal: lateral slide past the plank-road foreground onto
      // Warung Jamu Bu Siti — bottles on the etalase, Pak RT sipping jamu.
      // R1 FIX (D3): the old subject x=4.0 put Pak RT (x=1.7) at ndc -0.99,
      // half out of frame left. Subject x=3.1 + fov 54 + pulled-back slide
      // keeps BOTH heroes whole at u=0/0.5/1 with the sign inside (verified
      // by projection: Pak RT head -0.36..-0.54, sign near +0.57..+0.67).
      return parallaxRevealShot({
        subject: [3.1, 1.5, -4.0],
        startPos: [-1.3, 2.0, 3.0],
        endPos: [0.0, 1.9, 2.2],
        progress: u,
        fov: 54,
        t,
      });
    case 2:
      // Low reveal: Bu Siti pours yellow jamu from the teko into the glass
      // on the bench — thin steam rising. Camera from the street front-left
      // so the warung saung never blocks her; glass whole in frame (D6).
      // R1 FIX (D6): the old look locked on Bu Siti put the bench glass
      // (1.05 m lateral, 23 deg off-axis) OUT of frame right. The look
      // subject is now the Bu Siti <-> glass midpoint [2.95,0,-3.55] with
      // a pulled-back/wider camera, so pourer AND pour target share the
      // frame (verified by projection at u=0/0.5/1).
      return lowRevealShot({
        subject: [2.95, 0, -3.55],
        camOffset: [-1.2, 0, 3.4],
        height: 0.8,
        fov: 50,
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
      // R1 FIX (D2): the old 1.08 m offset rendered the 0.11 m glass at
      // ~17% of frame height (L024 wants 40-80%) in pale cream, with the
      // teras bottle slashing the right edge. Push-in to 0.43 m puts the
      // glass at 40/46/54% of frame height (u=0/0.5/1) and the bottle
      // fully out of frame (verified by projection).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [JAMU_GLASS_POS[0], JAMU_GLASS_POS[1], JAMU_GLASS_POS[2]],
            offset: [0.17, 0.10, 0.38],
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
      // R1 FIX (m2): the old sideOffset 1.3 / dist 2.7 put Bu Siti
      // (1.9,-22.8, 2 m behind Pak Udin on the view axis) at ndc_x 1.17 —
      // a cut sliver at the right edge. A more frontal, pulled-back dutch
      // (sideOffset 0.4, dist 3.2, fov 48) puts her at ndc_x 0.5, whole,
      // with the motor at -0.39 and w7 visible left of Pak Udin.
      return dutchReactionShot({
        subjectHead: [PAK_UDIN_BASE[0], 1.48, PAK_UDIN_BASE[2]],
        sideOffset: 0.4,
        dist: 3.2,
        fov: 48,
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
      // R1 FIX (m1): the old 1.08 m camera cut the sugar sack at the top
      // (sack top ndc_y 1.21) and let the kerupuk jar intrude at the right
      // edge (centre 17 deg off-axis, body sliver in frame). Pull back to
      // 1.59 m on a more westerly approach, aim at the rig mid-height.
      // R2 FIX (m1, same round — R2 stills): the R2 still STILL showed
      // jar1 cut at the right edge AND etalase bottle b3 (TEMULAWAK) cut
      // at the left edge. Root cause: the projector had modelled jar1's
      // extent along the VIEW axis instead of the camera-right axis, so
      // its true left edge (ndc +0.72) was missed (L054: centre-out does
      // not mean body-out — verify the FULL extent on the camera-right
      // axis). The two neighbours sit on OPPOSITE sides of the rig, so
      // only a tighter lens clears both: fov 36 -> 24, aim y 1.38 -> 1.34
      // (aiming HIGHER pushes the bottle base out the bottom — verified).
      // R3 FIX (m1, same round — R3 stills): fov 24 cleared jar + b3 but
      // CUT THE SACK at the left edge. Second projector bug: the sack's
      // world position had been computed by adding its rig-local offset
      // UNROTATED — the warung's rotY -pi/2 maps rig-local (dx,dz) to
      // world (-dz,dx), so the sack truly sits at (4.84,1.465,-3.89),
      // 0.21 m east / 0.17 m north of the old model. The corrected model
      // reproduces the R2 AND R3 stills exactly. The sack and b3 share
      // latitude (z -3.89) but differ in depth, so only parallax
      // separates them: closer camera (offset -1.10, dist ~1.3 m) +
      // southerly approach (off z 0.65) + target z -3.79 + fov 27 +
      // gentle drift (push 0.02, fovDelta -0.4). Re-projected at
      // u=0/0.5/1: sack north edge -0.72..-0.75, GULA label north edge
      // -0.86..-0.89, b3 right edge -1.03..-1.07, jar1 left edge
      // +1.04..+1.08, rig 77-79% of frame height, bottle base -0.85..-0.88.
      // Trade-off: the kunyit pieces + spill disc fall out of frame at
      // this framing (accepted — the bottle label still reads
      // "JAMU KUNYIT ASLI"; the pour + sack + bottle carry the beat).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [SUGAR_POUR_POS[0], 1.34, -3.79],
            offset: [-1.10, 0.22, 0.65],
            fov: 27,
          }),
        ),
        u,
        { push: 0.02, fovDelta: -0.4 },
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
      // the whole 4.2 m rig (look y=1.6 = rig centre, radius 4.4, fov 48).
      // R1 FIX (D5 class, neighbour label): radius 5.0 left ~20% empty
      // gradient above the beam and let the LEVINE label half-cut in from
      // the right. Eastern arc (0.15->0.40) + tighter radius pushes the
      // neighbour label fully out while the title, brain, belt, Parkinson
      // label and body figure all stay in (verified by projection).
      return cutawayBrollShot({
        center: [-0.55, 1.15, CUTAWAY_Z],
        radius: 4.4,
        height: 0.55,
        arcStartRad: 0.15,
        arcEndRad: 0.40,
        fov: 48,
        progress: u,
      });
    case 17:
      // Cutaway B-roll orbit: the receptor slice — "LEVINE 1978" + opioid
      // receptor diagram, endorphin docking and lighting it. D2: belt/label
      // text FrontSide + opaque + tex.repeat.x = -1, never mirrored. M1:
      // labels centred on the slice with margin from the frame edges. D3:
      // SLICE framing, look y=1.7.
      // R1 FIX (D4+D5): the old centre x=0.9 / radius 5.0 left the brain
      // title label half-cut at the left edge ("...AS ENDORFIN / ...PAMIN",
      // title_r ndc -0.57) and ~25% empty gradient above LEVINE 1978.
      // Centre x=1.15 / radius 4.3 puts the title fully out, LEVINE at
      // -0.55..+0.39, NALOXONE at +0.54, beam top at +0.72 — the top band
      // is filled (verified by projection at u=0/0.5/1).
      return cutawayBrollShot({
        center: [1.15, 1.25, CUTAWAY_Z],
        radius: 4.3,
        height: 0.55,
        arcStartRad: 0.25,
        arcEndRad: 0.55,
        fov: 44,
        progress: u,
      });
    case 18:
      // Orbit arc continues around the receptor as naloxone arrives and the
      // glow dies. Same subject, angle changes + orbit moves (cut, Rule B).
      // R1 FIX (D5 class + receptor off-frame): the old orbit centred on
      // the RIG centre [0,1.35,140] put the receptor cup at ndc_x ~0.99 —
      // on the very edge — and the same ~20% empty top as S17. The orbit
      // now centres on the receptor [1.1,1.35,140] (radius 4.2, look y 1.9,
      // fov 46): cup, LEVINE, ENDORFIN, NALOXONE and the receptor label all
      // stay in frame, beam top at +0.62 (verified by projection).
      return orbitArcShot({
        center: [1.1, 1.35, CUTAWAY_Z],
        radius: 4.2,
        height: 1.2,
        startDeg: -30,
        endDeg: 25,
        progress: u,
        fov: 46,
        lookYOffset: 0.55,
        t,
      });
    case 19:
      // Honesty beat: Pak RT sits calm on the terrace, nodding seriously
      // at the honesty beat; the jamu bottle rests on the table beside him,
      // no longer raised like a relic. Seated head is lower (headHeight 1.05).
      // R1 FIX (D1, CRITICAL): the old speakerCloseShot (sideOffset 1.6,
      // dist 2.5, headHeight 1.05) put the camera at (-0.72,0.97,-8.85)
      // looking across the table: the tabletop 1.9 m from the camera filled
      // the bottom 45% of the frame as an opaque blur band, and the bottle
      // (21.6 deg off-axis) never entered the frame at all. The camera now
      // sits DUE SOUTH of the table (-2.2,1.6,-8.3) on the table->subject
      // axis, looking slightly down at Pak RT: the tabletop reads as a
      // tabletop in the lower frame WITH the bottle (ndc +0.5) and the
      // glass (ndc -0.26) on it, and the sightline to his torso passes
      // 0.34 m above the table top, so nothing covers him (verified by
      // projection at u=0/0.5/1; head + peci whole, serious expr kept).
      return driftCam(
        fullCam({ pos: [-2.2, 1.6, -8.3], look: [-2.25, 0.95, -10.9], fov: 42 }),
        u,
        { push: 0.12, fovDelta: -1.0 },
      );
    default: {
      // Shot 20: crane lifts away from the warung as Pak RT sips his jamu
      // with relief and the warung stays busy behind him.
      // R1 FIX (m4): the old endPos (0.2,2.2,-0.6) / fovEnd 46 let the
      // "WARUNG JAMU BU SITI" sign's near end (ndc_x 1.22) and the cat
      // (1.14) exit the frame right by u=1. Focus x 2.9 + wider fov
      // (56->56) + an endPos that stays further south (0.4,2.6,1.4) hold
      // the sign (0.81) and the cat (0.72) inside at u=0/0.5/1.
      return craneSweepShot({
        focusPoint: [2.9, 1.25, -3.8],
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
