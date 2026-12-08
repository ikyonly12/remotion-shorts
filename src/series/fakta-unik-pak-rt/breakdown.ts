// Fakta Unik Pak RT (Illusory Truth Effect) — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (165 aligner words, retimed total 2007f =
// 66.89 s @ 30fps; 2.47 w/s; shot starts are round(word.s * 30), split
// lines cut at the phrase boundary — see story.ts header).
//
// perumahan_klaster_tua (SitePlan v2, seed 120742, tag fakta-unik-pak-rt,
// fingerprint computed by qa_floor_plan) x night -> morning:
// pos ronda di lot kanan jalan klaster t_junction malam hari — layout
// "t_junction", hero lot RIGHT z=-9 (front faces WEST toward the street),
// staging south, vista house x=-6 z=-27 (off-centre), light pair warm
// "lampu jalan oranye" / cool "cahaya bulan di aspal" — the cool source
// is built as a VISIBLE MOON DISC + cool spill on the asphalt
// (light_cool_bulan), NOT a second warm lamp, NOT dusk.
// Far field theme "kampung", landmarks tower_bts / baliho / menara_air.
//
// GEOMETRY (from SITE_PLAN.md — SitePlan v2 roll, NOT measured from a
// built street yet; the world worker MUST verify every base against the
// real `createVillageStreet` replay before stills):
// Hero lot (pos ronda) x 2.4..8.6, z -12.1..-5.9, centre [5.0, 0, -9.0]
// (front faces WEST), terrace x 2.4..8.6, z -12.1..-5.9. Main road
// x -2.4..2.4, z -22..22; carriageway |x| <= 2.4. Vista house
// (-6, 0, -27). Cluster gate (portal) at z=-20, posts at x=+-2.6
// (clear of the carriageway).
// Time: S1-S14 night (21:30, clear) -> S15 morning (timeJump, "Bangun
// pagi") -> S16-S19 cutaway overlay (timeless, exempt) -> S20-S22 the
// morning after, same pos ronda. The backward step (S15) carries
// timeJump: true in story.ts AND is said in the narration ("Bangun
// pagi").
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// perumahan_klaster_tua (SitePlan v2): 4.8 m alley (|x| <= 2.4),
// t_junction 44 m, edgeLeft houses, edgeRight houses, hero lot right
// x 2.4..8.6, z -12.1..-5.9, lot centre [5.0, 0, -9.0] (front faces
// WEST), vista house (-6, 0, -27).
// Speakers stand on the CUSTOMER side (road east edge x=2.0), never
// behind the ronda table — body rays through the table are an occlusion
// fail. Pak RT's S1 hook is AT the lot edge (phone raised high), not
// inside the ronda post.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [2.0, 0, -9.0];
export const PAK_DARTO_BASE: V3 = [3.6, 0, -10.5]; // 1.6 m EAST + 1.5 m south of Pak RT — the pair is DIAGONAL, never on his camera axis (L045). [FIX 2026-12-08 pre-viz S3 f240] the Fase 1 base [2.0, -10.5] sat dead on the S3/S4 south cameras' ray through Pak RT, hiding ~60-70% of Darto (breakdown.ts:162 already warned a hero directly behind another is ~70% covered — the "1.5 m south" placement WAS that case: from a south camera, south IS the axis). The east offset puts him clear of the bench's east edge (bench x ends 3.425) and south of the post's south face (post z ends -10.05), on the plaza curb.
export const PAK_DARTO_SOLO: V3 = [2.0, 0, -10.5]; // solo-shot spot for S7/S8 ONLY (his close-ups). The group base [3.6, -10.5] puts the ronda bench [3.2, -10.5] in the S7 foreground — the bench fills the lower 60% of the close-up and hides Darto's drinking action (pre-viz S7 f535, 2026-12-08). At [2.0, -10.5] the bench is 16.6 deg off the S7 look axis (out of frame) and 12.4 deg off the S8 axis (out). The re-block is masked: S6->S7 is a subject change + dissolve, S8->S9 a scene change, S19->S20 a cutaway + time jump — Darto never jumps within a continuous sequence (S3/S4/S20 use the group base, S7/S8 the solo spot, S22 the S22 spot below).
export const PAK_DARTO_S22: V3 = [2.9, 0, -10.2]; // final-shot spot for S22 ONLY. The group base [3.6, -10.5] cannot be framed with Pak RT from the south-west: a look at the pair midpoint [2.8, ...] swings the frame's right edge across the iuran board (79% in frame, cut mid-word, f1977) and the papan uji (24%, f2004) — qa_prop_readability [BOARD_CLIPPED]; and the pair-midpoint look from the east put the papan uji board on the camera->Darto ray (qa_occlusion fail). At [2.9, -10.2] (0.9 m east of Pak RT, still diagonal) the S22 camera can look west of the pair (look x 1.8) with BOTH actors in frame and BOTH east boards clear of the frame (iuran ~24 deg off-axis, papan uji ~28 deg). The re-block is masked: S21 is a phone close-up insert + dissolve between the S20 two-shot and S22 — Darto never jumps within a continuous sequence.
export const PAK_RT_JALAN: V3 = [1.0, 0, -5.0]; // street spot for trial 2 (holds the plate of rice)
export const PAK_RT_SLEEP: V3 = [3.2, 0, -10.5]; // lying on the ronda bench (trial 3)
export const NASI_POS: V3 = [0.5, 0, -5.0]; // rice on the asphalt, road centre-east
export const POS_RONDA_POS: V3 = [5.0, 0, -9.0]; // small ronda/guard post (SitePlan signature pos_satpam_kecil)
export const MEJA_RONDA_POS: V3 = [3.3, 0, -7.7]; // ronda table with the glass of iced tea — [FIX 2026-12-08 preflight 6] was [3.2, 0, -8.0], inside the staging-corridor keep-out (x 0..5.75, z -10.2..-7.8) → [SET_KEEPOUT]. A grid search over the lot (exact THREE projection + ray-box occlusion, all 3 silhouette cameras + visibility) found [3.3, -7.7]: centre 0.1 m south of the corridor (keep-out is a centre-point test), post clearance 2.14 m vs 1.92 m, board 1.50 m vs 1.12 m, silhouette separations 0.21 (beat 2/S3 vs board) / 0.13 (beat 5/S10 vs post) / 0.11 (beat 8/S15 vs board), and visible in the S3 wide (85 px, rays pass west of the board). [5.6, -7.0] (tried first) passed the contract checks but failed [PROP_NEVER_VISIBLE] — occluded by the board in S10/S12 and by the post in S15, out of frame in S3. [3.3, -7.7] restores the table to the S3/S4 foreground beside the heroes (1.8 m from Pak RT), as originally staged.
export const BANGKU_RONDA_POS: V3 = [3.2, 0, -10.5]; // ronda bench (sleep spot)
export const KIPAS_POS: V3 = [4.2, 0, -11.5]; // standing fan east of the bench, facing Pak RT
export const PAPAN_UJI_POS: V3 = [3.3, 0, -6.2]; // scoreboard chalkboard, lot south edge, faces WEST. [FIX 2026-12-08 pre-viz S4 f320] was [2.9, -6.2]: its near leg sat dead-centre on the S4 two-shot ray (camera [2.8, -3.36] → look [2.8, -9.75]) and split Pak RT from Pak Darto with a brown bar. At x=3.3 the near leg is ~12 deg off-axis (right frame edge, clear of Darto) and the S9 board fits the frame better (2.7 m vs 2.3 m); still on the cross road (lot terrace starts x=3.65).
export const GERBANG_POS: V3 = [0, 0, -20]; // cluster gate (portal) at the north end
export const LAMPU_JALAN_POS: V3 = [-2.8, 0, -6.0]; // orange street lamp, west road edge
// The S3 wide is a north-facing camera at [0.0, 1.6, -2.0] looking at
// Pak RT [2.0, -9.0]; the southern pair sits almost exactly ON the
// camera->look ray (angle -1.3..+6.3 deg vs the crowd's +4.3..+5.6 deg)
// and would cover Pak RT's torso/face (figure half-width ~4.45 deg at
// that distance). These positions keep every villager WEST of the ray,
// on the road (southern pair) or the curb (northern pair), while
// leaving the 1.5 m gap that S3 frames behind Pak RT — verified in
// pre-viz S3 f240. The north pair sits on the plaza curb (groundY
// 0.14), the south pair on the road (groundY 0).
export const CROWD_POS: V3[] = [
  [1.0, 0, -11.0],
  [0.2, 0, -7.5],
  [0.5, 0, -10.0],
  [0.6, 0, -7.0],
];
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    // TWO exterior stagings on the ONE rolled street (L090): the ronda
    // post, the road, the gate and the cluster front are adjacent areas
    // of a single perumahan_klaster_tua street, not two distinct settings
    // — so there is ONE LocationBible here (a second bible would fail
    // [EXTERIOR_LOCATION_COLLAPSE] on overlapping XZ). story.ts stages
    // the street beat as its own scene (jalan_kampung, S10-S11): trial 2
    // happens on the asphalt south of the post, a distinct staging with
    // its own camera grammar — ini-pernah-terjadi OPSI A precedent (2
    // scene labels inside one rolled site). The papan uji board is a
    // PHYSICAL chalkboard at the lot's south edge (filmed as an insert,
    // scene cutaway_papan_uji; hampir-menang papan_skor precedent).
    id: "pos_ronda",
    name: "Pos Ronda di Jalan Klaster — Perumahan Lama, Malam",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "21:30",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.4, xMax: 2.4, zMin: -22, zMax: 22 },
      { id: "tanah_barat", kind: "ground", topY: 0, xMin: -13, xMax: -2.4, zMin: -22, zMax: 22 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.4, xMax: 13, zMin: -22, zMax: 22 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -27, zMax: -22 },
      { id: "lot_pos_ronda", kind: "terrace", topY: 0, xMin: 2.4, xMax: 8.6, zMin: -12.1, zMax: -5.9 },
    ],
    heroProps: [
      // Papan iuran warga (SitePlan signature) is part of the ronda-post
      // builder (a board on the post's west face, world pos ~[3.8, 1.6,
      // -9.0]) — not a separate bible prop (its 1.2 m width would
      // false-trip the clearance checks as a ground circle against the
      // post itself). Same pattern as the warung spanduk in
      // ini-pernah-terjadi.
      { id: "pos_satpam_kecil", role: "hero", kind: "guard_post", x: POS_RONDA_POS[0], y: 0, z: POS_RONDA_POS[2], radius: 1.2, height: 2.6, explicitColor: "#8a6a45" },
      // kind "barrier" (not "gate"): a road-spanning portal IS a barrier-class
      // structure — propContract exempts barrier/sign/vehicle from
      // [HAZARD_ZONE], and the precedent is gerbang_halaman (kind barrier)
      // in kampung-bentar-doang. The arch posts stand at x=+-2.6, OUTSIDE
      // the carriageway (|x| <= 2.4); the opening clears the 4.8 m road.
      // world.ts must still build a proper portal ARCH (SitePlan signature
      // portal_satpam_portal), not a generic barrier mesh.
      { id: "portal_satpam", role: "hero", kind: "barrier", x: GERBANG_POS[0], y: 0, z: GERBANG_POS[2], radius: 1.2, height: 3.2, explicitColor: "#3c677d" },
      // Scoreboard: kind "sign" (hampir-menang papan_skor precedent).
      // Faces WEST toward the road; the S9/S12 cameras stand due west
      // on the road centre.
      { id: "papan_uji", role: "hero", kind: "sign", x: PAPAN_UJI_POS[0], y: 0, z: PAPAN_UJI_POS[2], radius: 0.4, height: 1.8, explicitColor: "#5c3f28" },
      { id: "meja_ronda", role: "hero", kind: "table", x: MEJA_RONDA_POS[0], y: 0, z: MEJA_RONDA_POS[2], radius: 0.5, height: 0.75, explicitColor: "#7a5838" },
      { id: "bangku_ronda", role: "hero", kind: "bench", x: BANGKU_RONDA_POS[0], y: 0, z: BANGKU_RONDA_POS[2], radius: 0.7, height: 0.8, explicitColor: "#8a6a45" },
    ],
    ambientProps: [
      // The fan is an AMBIENT prop, not a hero set piece: it is a small
      // 0.3 m appliance beside the bench (the hero set pieces are the
      // post, portal, board, table and bench). The [SILHOUETTE] rule
      // scopes to hero-hero pairs only, and a fan standing 1.41 m from
      // the bench would otherwise false-trip it in the S1/S3 wides
      // (the two are on near-identical bearings from the southern
      // cameras) — the fan is still built, still positioned, and still
      // filmed spinning in S13/S14.
      { id: "kipas_angin", role: "ambient", kind: "fan", x: KIPAS_POS[0], y: 0, z: KIPAS_POS[2], radius: 0.3, height: 1.1, explicitColor: "#505a64" },
      // Orange street lamp (warm half of the SitePlan light pair).
      // West road edge, SOUTH of the post — clear of every S1-S8
      // sightline (the lamp head never grows out of a speaker's head:
      // S1/S2 cameras look north-east, the lamp sits ~85° off-axis).
      { id: "lampu_jalan_oranye", role: "ambient", kind: "street_lamp", x: LAMPU_JALAN_POS[0], y: 0, z: LAMPU_JALAN_POS[2], radius: 0.18, height: 3.0, explicitColor: "#3a4048" },
      // The glass of iced tea (on the ronda table) and the plate of rice
      // (on the asphalt in trial 2) are NOT separate bible props: the
      // glass sits at the table's exact XZ (a separate prop would
      // false-trip [CLEARANCE] against its own table) and the plate
      // stands inside the carriageway corridor by design (the rice falls
      // ON the road). Both are built as part of their parent
      // (meja_ronda builder / NASI_POS story const, like the chicken in
      // ini-pernah-terjadi which is a trajectory const, not a bible prop).
      { id: "tong_sampah_ronda", role: "ambient", kind: "trash_can", x: 7.6, y: 0, z: -11.5, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "pot_anthurium_ronda", role: "ambient", kind: "potted_plant", x: 4.6, y: 0, z: -6.4, radius: 0.2, height: 0.68, explicitColor: "#4d6646" }, // [FIX 2026-12-08] was x=4.2 — moved east with the papan uji board ([2.9,-6.2]->[3.3,-6.2]) so the plant stays 1.3 m clear of it
      // [FIX 2026-12-08 preflight 4] [LIVED_IN_DENSITY]: the episode
      // declared only 4 ambient props (< 6). Two more real CC0 pieces
      // on the lot's north edge (plaza curb, top 0.14 — hence y 0.14):
      // a spare wooden chair west of the bench and a water barrel east
      // of the fan. Both read in the S3/S13 wides behind the bench and
      // sit north of every hero from every south camera, so they never
      // touch a sightline.
      { id: "kursi_kayu_ronda", role: "ambient", kind: "chair", x: 2.8, y: 0.14, z: -11.75, radius: 0.3, height: 0.9, explicitColor: "#7a5a38" },
      { id: "tong_kayu_ronda", role: "ambient", kind: "barrel", x: 5.6, y: 0.14, z: -11.6, radius: 0.35, height: 0.9, explicitColor: "#7a5a38" },
    ],
    baseMaterialPalette: [
      { id: "aspal_klaster", albedoHex: "#6e6e6a", roughness: 0.86 },
      { id: "kayu_ronda", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "plaster_klaster", albedoHex: "#c9d4dc", roughness: 0.85 },
      { id: "genteng_klaster", albedoHex: "#9e593d", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Cluster gate (portal) at z=-20 spans the road — posts at x=+-2.6, OUTSIDE the carriageway (|x| <= 2.4); the opening clears the 4.8 m road. Never stage a camera or actor inside a post.",
      "Ronda post stands on the reserved right lot (x 2.4..8.6, z -12.1..-5.9), never blocking the 4.8 m carriageway; speakers stand on the CUSTOMER side (road east edge x=2.0), never behind the 0.75 m ronda table.",
      "S5 camera (4.0, 1.55, -7.0) stands on the lot terrace — the papan uji board [3.3, -6.2] is 0.7 m west of it; the sightline to Pak RT crosses the board plane (x=3.3) at z=-7.7, 0.85 m clear of the board's south edge, and the board sits ~94° off the S5 look axis (out of the 9:16 frame at fov 42). [The old S5 camera (3.5, 1.55, -6.5) was 0.34 m from the board and the sightline crossed it — 15x [HERO_OCCLUSION] in preflight 2, 2026-12-08; the board's east move (pre-viz fix for S4) broke S5, so the CAMERA moved, not the board.]",
      "S10 camera (-1.5, 1.55, -3.0) stands on the road WEST side — clear of the east house plots and the bench (3.2, -10.5).",
      "S11 low close: the camera [0.5, 0.9, -7.5] looks SOUTH at the rice [0.5, -5.0] — the t_junction mouth is south of the rice; the camera never enters the junction.",
      "S15 north camera (1.0, 1.8, -18) looks south down the whole street — the vista house (-6, 0, -27) is behind the camera; the gate portal (z=-20) is 2 m north of the camera, the lens looks UNDER it (portal height 3.2 m, camera 1.8 m).",
      "S13/S14 bench zone: Pak RT lies on the bench [3.2, -10.5] (radius 0.7, fully inside the lot terrace x 2.4..8.6); the fan [4.2, -11.5] stands 1.41 m from the bench centre (clear of bench 0.7 + fan 0.3) and east of it, so the two never merge in the S15 north camera (beat 8 [SILHOUETTE] fix); the S14 camera [1.2, 1.3, -8.5] is clear of the table [3.3, -7.7] (south of the camera, below its sightline to the bench) and the crowd.",
      "Pak Darto (S20/S22) stands at [3.6, 0, -10.5], 1.6 m east + 1.5 m south of Pak RT [2.0, 0, -9.0] — the pair is diagonal, never on his camera axis (L045: a hero directly behind another on the axis is ~70% covered; the old [2.0, -10.5] base was exactly that case from the south cameras — fixed in pre-viz, 2026-12-08).",
      "Night shoot: the orange street lamp [-2.8, -6.0] is the ONLY warm practical in the street shots; the cool moon spill (light_cool_bulan) is a sky disc + ground wash, never a second lamp post that could be mistaken for the warm one.",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.4 }],
  },
  {
    id: "cutaway_ilusi",
    name: "Cutaway Overlay — Diorama Efek Kebenaran Ilusi: Fakta Unik",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "rig_efek_kebenaran_ilusi", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "panel_oranye_malam", albedoHex: "#4a3423", roughness: 0.9 },
      { id: "kayu_diorama", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "lampu_hangat", albedoHex: "#ffb35c", roughness: 0.6 },
    ],
    hazardWatchlist: [
      "Backdrop REQUIRED (never void) — warm orange-night gradient panel + warm hanging lamp behind the rig; [EDU_VOID_BACKDROP] fails without it",
      "Max 2 big labels per block, each >= 0.5 m wide, fontSize >= 40, away from the subtitle band (bottom 25%) and frame edges: S17 'EFEK KEBENARAN ILUSI', S18 'FAMILIAR ≠ BENAR', S19 caption 'Pengulangan ≠ kebenaran'",
      "Mechanism MUST visibly move — S16 the 'FAKTA' stamp presses down repeatedly, each press lighting one dot; S17 the 'TERASA BENAR' lamp brightens with every stamp; S18 the balance scale tips (SERING DIDENGAR pan sinks, BUKTI pan floats empty); S19 all three together; [EDU_MECHANISM_STATIC] fails on a frozen rig",
      "Slice framing: look at the rig centre ~1.5 m, radius ~5.0, fov 48-52 — never fit the whole rig (L043)",
      "No brain, no belt text, no Diderot rig, no plinth jati, no alarm bell — this is a NEW Efek Kebenaran Ilusi rig (createIlusiTruthRig), stamp + lamp + balance scale on a warm orange-night panel",
    ],
  },
];

const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MORNING_CLEAR = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Tiga Fakta Unik di HP", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [-0.2, 1.55, -6.8], look: [2.0, 1.45, -9.0], fov: 44, roll: 0 },
    beatIntent: "Hook claim_challenge: Pak RT raises his phone high at the pos ronda, orange street-lamp light on his face — 'Warga! Saya nemu tiga fakta unik di HP! Semuanya... katanya sih, bener!' No narrator, no explanation; the ronda post whole behind him.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pede_hp" },
  },
  {
    id: 2, label: "Hipotesis — Tiga Fakta Diuji Satu-Satu", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [0, 1.8, 2.0], look: [2.5, 1.2, -9.0], fov: 50, roll: 0 },
    beatIntent: "Narrator VO 'Malam ini di pos ronda, Pak RT mau membuktikan tiga fakta itu. Satu-satu, di depan warga.' — wide pos ronda night; the post + bench + table + portal + orange lamp in frame; Pak RT + Pak Darto side by side on the road east edge.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "hipotesis", pak_darto: "dengar_hipotesis" },
  },
  {
    id: 3, label: "Fakta 1 — Air Es Bikin Lemak Beku", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [3.5, 1.55, -6.5], look: [2.0, 1.45, -9.0], fov: 42, roll: 0 },
    beatIntent: "Pak RT points at the glass of iced tea on the ronda table: 'Fakta satu! Minum air es habis makan, lemak di perut langsung membeku!' — then the tight CU, both arms up.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "klaim_fakta_satu" },
  },
  {
    id: 4, label: "Uji 1 — Yang Beku Cuma Gigi", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [0.5, 1.5, -8.5], look: [2.0, 1.4, -10.5], fov: 42, roll: 0 },
    beatIntent: "Pak Darto drinks the iced tea — 'Pak Darto coba. Lemaknya tidak beku.' — then the CU, clutching his jaw: 'Yang beku cuma giginya, ngilu sampai ke ubun-ubun.' — the first fact fails backwards on screen.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_darto: "minum_es_ngilu", pak_rt: "nonton_uji" },
  },
  {
    id: 5, label: "Papan Uji 1 + Fakta 2 Mulai", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [-1.5, 1.55, -3.0], look: [1.0, 1.4, -5.0], fov: 44, roll: 0 },
    beatIntent: "Cutaway insert: the chalkboard reads 'FAKTA 1 — SALAH' (S9) — then on the street, Pak RT holds the plate of rice: 'Fakta dua! Nasi jatuh belum lima detik, masih bersih, boleh dimakan!' — beat camera is the S10 street shot (the board is the S9 insert).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_JALAN, isDialogue: true },
    requiredInFrameProps: ["papan_uji"],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "klaim_fakta_dua" },
  },
  {
    id: 6, label: "Uji 2 — Semut Antre Duluan", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [0.5, 0.9, -7.5], look: [0.5, 0.3, -5.0], fov: 44, roll: 0 },
    beatIntent: "Low close, CROSS-AXIS (camera north looking south): the rice on the asphalt — 'Nasinya jatuh. Belum dua detik, semut sudah antre duluan.' — then the cutaway insert: the board now reads 'FAKTA 1 — SALAH / FAKTA 2 — SALAH' (S12).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "gagal_lagi" },
  },
  {
    id: 7, label: "Fakta 3 — Kipas Semalaman", locationId: "pos_ronda", mood: NIGHT,
    camera: { pos: [0, 1.7, -6.0], look: [3.2, 0.9, -10.5], fov: 50, roll: 0 },
    beatIntent: "Pak RT points at the fan, then lies down on the ronda bench — 'Fakta tiga! Tidur pakai kipas semalaman, angin masuk badan, bisa gawat!' — the fan spinning beside him.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "klaim_fakta_tiga" },
  },
  {
    id: 8, label: "Uji 3 — Bangun Pagi, Sehat", locationId: "pos_ronda", mood: MORNING_CLEAR,
    camera: { pos: [1.0, 1.8, -18.0], look: [2.5, 1.0, -10.0], fov: 46, roll: 0 },
    beatIntent: "Night: Pak RT ASLEEP on the bench, fan blades turning — 'Pak RT coba tidur pakai kipas semalaman.' — TimeJump to MORNING: he wakes up shivering, blanket missing — 'Bangun pagi, dia sehat. Cuma kedinginan, selimutnya ketinggalan di pos ronda.' — beat camera is the S15 morning wide (camera north looking south).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tidur_kipas_bangun" },
  },
  {
    id: 9, label: "Edukasi 1 — Kenapa Terasa Benar", locationId: "cutaway_ilusi", mood: CUTAWAY_MOOD,
    camera: { pos: [-3.6, 1.7, 145.4], look: [0, 1.35, 140], fov: 52, roll: 0 },
    beatIntent: "Cutaway EFEK KEBENARAN ILUSI slice 1: the 'FAKTA' stamp presses down again and again — 'Tiga fakta, tiga kali salah. Tapi kenapa terasa benar?' — slice 2: the 'TERASA BENAR' lamp lights brighter with every stamp, label 'EFEK KEBENARAN ILUSI' — 'Karena sering didengar. Otak mengira yang familiar itu benar.'",
    requiredInFrameProps: ["rig_efek_kebenaran_ilusi"],
    xfade: 0,
    characterStates: { pak_rt: "tidur_kipas_bangun" },
  },
  {
    id: 10, label: "Edukasi 2 — Timbangan + Sitasi", locationId: "cutaway_ilusi", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.2, 1.6, 145.2], look: [0.9, 1.25, 140], fov: 48, roll: 0 },
    beatIntent: "Cutaway EFEK KEBENARAN ILUSI slice 3: close on the balance scale — the 'SERING DIDENGAR' pan sinks heavy, the 'BUKTI' pan floats empty, caption 'FAMILIAR ≠ BENAR' — 'Namanya illusory truth effect. Pengulangan bikin terasa benar, bukan bikin jadi benar.' — slice 4 (wide): all three mechanisms together, caption 'Pengulangan ≠ kebenaran' — 'Hasher dan kawan-kawan, tahun seribu sembilan ratus tujuh puluh tujuh.'",
    requiredInFrameProps: ["rig_efek_kebenaran_ilusi"],
    xfade: 0,
    characterStates: { pak_rt: "tidur_kipas_bangun" },
  },
  {
    id: 11, label: "Twist — Grup WA Ngirim Fakta Baru", locationId: "pos_ronda", mood: MORNING_CLEAR,
    camera: { pos: [2.0, 1.24, -4.68], look: [2.0, 1.18, -9.75], fov: 50, roll: 0 }, // twoShotDialogue position for the pair ([2.0,-9.0] + [2.0,-10.5], sep 1.5, fov 50 -> reqDist 5.07 m): camera SOUTH of the pair looking NORTH; speaker dist 4.32 m, under the 5.8 m [SPEAKER_FRAMING] cap.
    beatIntent: "Morning two-shot: the phone BUZZES in Pak RT's hand — 'Eh! Grup WA ngirim fakta baru! Yang ini... pasti bener!' — Pak Darto beside him, already suspicious. Beat camera is the S20 two-shot (the S21 phone close is the insert).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "percaya_lagi", pak_darto: "curiga" },
  },
  {
    id: 12, label: "Moral — Grup yang Sama", locationId: "pos_ronda", mood: MORNING_CLEAR,
    camera: { pos: [2.5, 1.7, -5.0], look: [1.8, 1.35, -9.75], fov: 50, roll: 0 },
    beatIntent: "Phone close-up: Pak RT holds the phone HIGH, grinning — the SAME WA group that sent the first three facts (screen shows no text: HeldProp phone has no text channel; R1 fix 2026-12-08) — 'Dan sumber ketiga fakta itu? Grup yang sama.' — then the final pull-back: Pak RT grinning with the phone, Pak Darto facepalming — 'Cek dulu sebelum percaya.'",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "percaya_lagi", pak_darto: "facepalm" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Fakta Unik Pak RT (Illusory Truth Effect)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "pede_hp", toState: "hipotesis", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "hipotesis", toState: "klaim_fakta_satu", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "klaim_fakta_satu", toState: "nonton_uji", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "nonton_uji", toState: "klaim_fakta_dua", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "klaim_fakta_dua", toState: "gagal_lagi", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "gagal_lagi", toState: "klaim_fakta_tiga", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "klaim_fakta_tiga", toState: "tidur_kipas_bangun", triggerBeatId: 8 },
    { actorId: "pak_rt", fromState: "tidur_kipas_bangun", toState: "percaya_lagi", triggerBeatId: 11 },
    { actorId: "pak_darto", fromState: "dengar_hipotesis", toState: "minum_es_ngilu", triggerBeatId: 4 },
    { actorId: "pak_darto", fromState: "minum_es_ngilu", toState: "curiga", triggerBeatId: 11 },
    { actorId: "pak_darto", fromState: "curiga", toState: "facepalm", triggerBeatId: 12 },
  ],
  propTimelines: [
    { propId: "pos_satpam_kecil", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "portal_satpam", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_uji", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "meja_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bangku_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kipas_angin", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rig_efek_kebenaran_ilusi", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "perumahan_lama_80an", // SitePlan v2 (seed 120742, tag fakta-unik-pak-rt)
    villageArchetype: "perumahan_lama_80an",
    primaryTimeMood: "night_clear",
    contextualStructures: [
      "perumahan_lama_80an T_JUNCTION street (4.8 m alley, 44 m; edges houses|houses; hero lot RIGHT z -9, staging south, vista house x -6 z -27; SitePlan v2 seed 120742)",
      "Pos ronda on the reserved right lot (small guard post + bench + table + standing fan + scoreboard chalkboard + orange street lamp 'lampu jalan oranye'; papan iuran warga board on the post's west face)",
      "Cluster gate (portal_satpam, posts at x=+-2.6 clear of the carriageway) at the north end",
      "Street beat (jalan_kampung, second location): trial 2 happens on the asphalt south of the post — the rice falls at [0.5, -5.0], ants queue up",
      "3D Efek Kebenaran Ilusi Cutaway Chamber 'EFEK KEBENARAN ILUSI' ('FAKTA' stamp that presses repeatedly + 'TERASA BENAR' lamp that brightens + balance scale (SERING DIDENGAR sinks, BUKTI floats empty) + warm orange-night backdrop panel + warm hanging lamp)",
      "Night light: warm orange street lamp ('lampu jalan oranye', visible fixture) vs cool moonlight on the asphalt (light_cool_bulan — visible moon disc + cool spill, NOT a second warm lamp); morning light (day) for the wake-up + twist; far field kampung with tower_bts / baliho / menara_air silhouettes",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "barrel_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "createIlusiTruthRig (in-world bespoke rig: 'FAKTA' stamp + 'TERASA BENAR' lamp + balance scale + warm orange-night backdrop + warm hanging lamp, L152-L156 pattern)",
      "Pos ronda set (guard post + bench + table + standing fan + scoreboard chalkboard 'FAKTA 1 — SALAH' + papan iuran warga board — the three SitePlan signatures)",
      "Cluster gate set (portal_satpam at z=-20 — SitePlan signature portal_satpam_portal)",
      "Rice + ants on the asphalt (trial 2: the five-second rule fails) + the glass of iced tea (trial 1) + the fan (trial 3)",
    ],
    surpriseDevices: ["live_experiment", "scoreboard_inserts", "same_wa_group_twist", "creative_world_cutaway"],
    signStylesUsed: ["papan_kayu_cat", "papan_kapur", "poster_kertas"],
    roadZoningApplied: true,
  },
};
