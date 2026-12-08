// Kampung Ini Berubah Sendiri (Ramadan Transition Opener) — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (164 aligner words, retimed total 2070f =
// 69.01 s @ 30fps; 2.45 w/s; shot starts are round(word.s * 30), split
// lines cut at the phrase boundary — see story.ts header). NOTE: the
// voice track carries a 2.0 s leading silence (visual-only hook S1,
// f0-60, no words) — words.json + voice.wav were both shifted +2.0 s
// after TTS so subtitles, mix and story stay in sync (see SCRIPT.md).
//
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2, seed
// 366353, tag kampung-ini-berubah-sendiri, fingerprint computed by
// qa_floor_plan) x morning mist -> night -> rewind mornings -> night:
// jalan lurus 50 m di tepi pondok & masjid — layout "straight", hero lot
// RIGHT z=-16 (rumah Pak RT, pagar + lampion ketupat, front faces WEST
// toward the street), staging north, vista house (8, 0, -30)
// (off-centre), light pair warm "lampu minyak di serambi masjid" / cool
// "cahaya bulan di kubah" — the cool source is built as a VISIBLE MOON
// DISC + cool spill (light_cool_bulan), NOT a second warm lamp.
// Far field theme "kampung", landmarks pohon_rimbun / minaret / kelapa.
// NO edu beat, NO cutaway rig, NO moral line (user order 2026-12-08).
//
// GEOMETRY (from SITE_PLAN.md — SitePlan v2 roll, NOT measured from a
// built street yet; the world worker MUST verify every base against the
// real `createVillageStreet` replay before stills):
// Hero lot (rumah Pak RT) x 2.2..8.4, z -19.1..-12.9, centre
// [5.3, 0, -16.0] (front faces WEST), gate + lampion ketupat on the lot's
// west edge [2.5, 1.7, -16.0]. Main road x -2.2..2.2, z -25..25;
// carriageway |x| <= 2.2. Vista house (8, 0, -30). Pos ronda + bedug
// [4.0, 0, -24.0] + post [6.2, 0, -24.6] on the east shoulder north of
// the lot; tenda takjil [-3.2, 0, -20.0] against the pondok wall (west
// side); gerbang pondok [-2.8, 0, -26.0] in the west wall at the north end.
// Time: S1-S10 morning mist -> S11-S16 night (timeJump S11, "Maka malam
// itu") -> S17-S19 rewind mornings, three days earlier (timeJump S17,
// "tiga hari sebelumnya") -> S20-S22 night, present (timeJump S20,
// "dalam semalam"). All time steps are FORWARD except S17, which is a
// marked backward rewind.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2): 4.4 m
// alley (|x| <= 2.2), straight 50 m, edgeLeft tembok, edgeRight houses,
// hero lot right x 2.2..8.4, z -19.1..-12.9, lot centre [5.3, 0, -16.0]
// (front faces WEST), vista house (8, 0, -30).
// Pak RT stands at the GATE [3.0, -16.0] for the hook — 0.5 m east of
// the lampion [2.5, -16.0], so the S3 lampion close-up (NOT a macro —
// the shot wants Pak RT + lampion together) and the S7 bedug macro
// (target 0.85 m from the nearest hero base PAK_RT_RONDA) both clear
// the 0.5 m G9 macro clearance. Speakers stand on the CUSTOMER side
// (road east edge / lot edge), never behind a table or tent.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [3.0, 0, -16.0];
export const PAK_RT_JALAN: V3 = [0.8, 0, -18.0]; // street spot for the S5 wide + S11 ronda walk start
export const PAK_RT_RONDA: V3 = [3.4, 0, -23.4]; // night stakeout spot, crouched BEHIND the becak (east of it)
export const BECAK_POS: V3 = [2.6, 0, -22.6]; // becak parked on the east shoulder, clear of the carriageway (|x| <= 2.2); 1.98 m from the bedug (clearance needs 1.82)
export const BEDUG_POS: V3 = [4.0, 0, -24.0]; // bedug at the pos ronda, faces WEST toward the road
export const POS_RONDA_POS: V3 = [6.2, 0, -24.6]; // ronda post EAST of the bedug (2.28 m — clearance needs 2.12; and east, not on the south-west cameras' bedug ray, so the two never merge in silhouette)
export const TENDA_TAKJIL_POS: V3 = [-3.2, 0, -20.0]; // takjil tent against the pondok wall (west side), faces EAST
export const LAMPION_PAGAR_POS: V3 = [2.5, 1.7, -16.0]; // ketupat lampion on Pak RT's gate — 0.3 m inside the lot edge (x 2.5 - r 0.25 = 2.25 >= 2.2, no deck overhang, clear of the carriageway)
export const GERBANG_PONDOK_POS: V3 = [-2.8, 0, -26.0]; // arched pondok gate in the west wall (SitePlan signature) — 2.8 m from the road centre (HAZARD_ZONE needs >= halfWidth 2.2 + radius*0.5 = 2.7)
export const TEMPAT_WUDU_POS: V3 = [-3.8, 0, -23.5]; // outdoor ablution place by the west wall (SitePlan signature); 3.55 m from the tent (clearance needs 2.52)
export const JEMUR_GABAH_POS: V3 = [6.2, 0, -22.0]; // grain drying in the neighbour yard (SitePlan signature)
export const LAMPU_MINYAK_POS: V3 = [-2.8, 1.8, -26.0]; // warm oil lamp at the pondok gate (warm half of the light pair)
export const VISTA_HOUSE_POS: V3 = [8, 0, -30]; // vista house closing the north end (off-centre by design)
// The S5/S6 wide cameras stand south (z -11..-14) looking north; the
// crowd stays NORTH of z=-17 and WEST of the camera->Pak RT ray, so no
// villager ever covers Pak RT (L045). The S20 cross-axis camera stands
// north (z=-26) looking south — the same crowd reads as foreground
// backs, 1.2+ m clear of the ray.
export const CROWD_POS: V3[] = [
  [-0.8, 0, -17.5],
  [0.6, 0, -19.5],
  [-1.4, 0, -22.0],
  [-1.6, 0, -17.0],
];

export const LOCATIONS: LocationBible[] = [
  {
    // TWO exterior stagings on the ONE rolled street (L090): the house
    // gate, the road, the pos ronda and the pondok wall are adjacent
    // areas of a single kampung_pesantren_masjid street, not two distinct
    // settings — so there is ONE LocationBible here (a second bible
    // would fail [EXTERIOR_LOCATION_COLLAPSE] on overlapping XZ).
    // story.ts stages the street as three scene labels (rumah_pak_rt,
    // jalan_kampung, pos_ronda) plus the rewind + closing on the same
    // street (jalan_kampung) — ini-pernah-terjadi OPSI A / fakta-unik
    // OPSI A precedent (2-3 scene labels inside one rolled site). The
    // rewind (S17-S19) is the SAME street three mornings earlier —
    // timeJump, NOT a new location. NO cutaway bible: this episode has
    // no edu cutaway (user order 2026-12-08).
    id: "jalan_kampung_ramadan",
    name: "Jalan Kampung di Tepi Pondok & Masjid — Menjelang Ramadan",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "05:45",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.2, xMax: 2.2, zMin: -25, zMax: 25 },
      { id: "tanah_barat", kind: "ground", topY: 0, xMin: -13, xMax: -2.2, zMin: -25, zMax: 25 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.2, xMax: 13, zMin: -25, zMax: 25 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -32, zMax: -25 },
      { id: "tanah_selatan", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: 25, zMax: 32 },
      { id: "lot_rumah_pak_rt", kind: "terrace", topY: 0, xMin: 2.2, xMax: 8.4, zMin: -19.1, zMax: -12.9 },
    ],
    heroProps: [
      // Rumah Pak RT (SitePlan hero lot): limasan roof, plaster wall,
      // open terrace facade (house DNA from SITE_PLAN.md). Front faces
      // WEST toward the street; the gate + lampion ketupat sit on the
      // lot's west edge. The house itself is built by the street
      // builder (createVillageStreet house grammar) — this bible entry
      // declares its footprint for the clearance/occlusion gates.
      // radius 2.0 (teras_rumah_rt precedent): west edge 5.3-2.0 = 3.3,
      // clear of the carriageway (needs >= 2.65); the world worker
      // MUST verify it against the real built house before stills.
      { id: "rumah_pak_rt", role: "hero", kind: "house", x: 5.3, y: 0, z: -16.0, radius: 2.0, height: 4.2, explicitColor: "#d8cbb2" },
      // Lampion ketupat on the gate: a woven ketupat lantern (readable
      // weave + tassel, NOT a plain ball — L-MUS-012 prop readability).
      // Hangs on the gate at the lot's west edge, 0.8 m west of Pak RT.
      { id: "lampion_pagar", role: "hero", kind: "lantern", x: LAMPION_PAGAR_POS[0], y: 1.7, z: LAMPION_PAGAR_POS[2], radius: 0.25, height: 0.5, explicitColor: "#c98a2e" },
      // Bedug: big drum with skin + stand at the pos ronda, faces WEST.
      // The interrogation subject (S15-S16); the S7 macro target.
      { id: "bedug_ronda", role: "hero", kind: "drum", x: BEDUG_POS[0], y: 0, z: BEDUG_POS[2], radius: 0.7, height: 1.3, explicitColor: "#7a4a28" },
      // Tenda takjil (SitePlan-adjacent hero set piece): tent + table +
      // "TAKJIL" label board against the pondok wall, faces EAST.
      { id: "tenda_takjil", role: "hero", kind: "tent", x: TENDA_TAKJIL_POS[0], y: 0, z: TENDA_TAKJIL_POS[2], radius: 1.5, height: 2.6, explicitColor: "#2e6b4f" },
      // Pos ronda: small guard post behind the bedug (SitePlan-adjacent;
      // the bedug is the hero, the post is its shelter).
      { id: "pos_ronda", role: "hero", kind: "guard_post", x: POS_RONDA_POS[0], y: 0, z: POS_RONDA_POS[2], radius: 1.2, height: 2.6, explicitColor: "#8a6a45" },
      // Gerbang pondok (SitePlan signature gerbang_pondok_lengkung):
      // arched gate in the west wall at the north end. NOT road-spanning
      // (it sits in the wall line x=-2.2), so it is kind "gate", not
      // "barrier" — the carriageway stays clear.
      { id: "gerbang_pondok", role: "hero", kind: "gate", x: GERBANG_PONDOK_POS[0], y: 0, z: GERBANG_PONDOK_POS[2], radius: 1.0, height: 3.0, explicitColor: "#3c677d" },
    ],
    ambientProps: [
      // Becak (parked vehicle, east shoulder — clear of the carriageway).
      // Pak RT hides BEHIND it (S12-S14): the becak is a deliberate
      // foreground occluder for his lower body, never for his face — the
      // S12/S13 sightlines run at head height (y 1.3-1.35) over the
      // becak's ~1.1 m top.
      { id: "becak_ronda", role: "ambient", kind: "vehicle", x: BECAK_POS[0], y: 0, z: BECAK_POS[2], radius: 0.9, height: 1.1, explicitColor: "#3e627a" },
      // Tempat wudu luar (SitePlan signature): ablution trough + taps
      // by the west wall. Water is a registered SurfaceZone kind "water"
      // in world.ts (a shallow trough, NOT a gutter) — the trough sits
      // on tanah_barat, clear of every staging position and sightline.
      { id: "tempat_wudu_luar", role: "ambient", kind: "prop", x: TEMPAT_WUDU_POS[0], y: 0, z: TEMPAT_WUDU_POS[2], radius: 0.8, height: 0.9, explicitColor: "#7d9aa5" },
      // Jemur gabah (SitePlan signature): drying grain on mats in the
      // neighbour yard, east side north of the hero lot.
      { id: "jemur_gabah", role: "ambient", kind: "prop", x: JEMUR_GABAH_POS[0], y: 0, z: JEMUR_GABAH_POS[2], radius: 1.0, height: 0.25, explicitColor: "#c9a44a" },
      // Warm oil lamp at the pondok gate (warm half of the SitePlan
      // light pair). The cool half (moon disc + cool spill) is a sky
      // object, declared in worldContext, not a ground prop. The lamp
      // HANGS on the gate (attached-to, L066) — exempt from [CLEARANCE]
      // against its carrier.
      { id: "lampu_minyak_masjid", role: "ambient", kind: "lantern", x: LAMPU_MINYAK_POS[0], y: 1.8, z: LAMPU_MINYAK_POS[2], radius: 0.15, height: 0.4, explicitColor: "#b08a3e", support: { relation: "attached-to", targetId: "gerbang_pondok" } },
      // [LIVED_IN_DENSITY]: 3 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot terrace / east shoulder,
      // north of every hero from every south camera, never on a sightline.
      { id: "pot_anthurium_rumah", role: "ambient", kind: "potted_plant", x: 6.0, y: 0, z: -13.5, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_rumah", role: "ambient", kind: "trash_can", x: 7.8, y: 0, z: -18.0, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "kursi_kayu_rumah", role: "ambient", kind: "chair", x: 4.6, y: 0, z: -13.2, radius: 0.3, height: 0.9, explicitColor: "#7a5a38" },
    ],
    baseMaterialPalette: [
      { id: "aspal_kampung", albedoHex: "#6e6e6a", roughness: 0.86 },
      { id: "plaster_limasan", albedoHex: "#d8cbb2", roughness: 0.85 },
      { id: "kayu_pondok", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "genteng_limasan", albedoHex: "#9e593d", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Pondok wall (tembok) runs the whole west edge — a bare plaster side filling the frame is a defect (L033). The S8 tenda camera looks at the tent + wall WITH the gerbang + wudu + lamp dressing it; never frame the bare wall alone. The east houses face WEST (detailed fronts toward the road).",
      "Hero lot (rumah Pak RT) x 2.2..8.4, z -19.1..-12.9 — the house, gate and lampion sit on it, never in the 4.4 m carriageway (|x| <= 2.2). Speakers stand at the lot edge [3.0, -16.0], never behind the gate.",
      "Becak [2.6, -22.6] sits on the east SHOULDER (x > 2.2), clear of the carriageway; Pak RT crouches BEHIND it [3.4, -23.4] — 1.13 m east-north of it, on the S12 camera's ray through the becak (the becak sits dead-centre between the S12 camera [0.6, -20.6] and Pak RT). The S12/S13 sightlines run at head height (y 1.3-1.35) over the becak's ~1.1 m top, so the becak occludes his lower body only, never his face.",
      "Pos ronda [6.2, -24.6] stands EAST of the bedug [4.0, -24.0] (2.28 m apart) — east, not on the south-west cameras' bedug ray, so the two never merge in silhouette (the old [4.8, -24.8] sat dead on the bedug's 45-degree ray from the S12-S14 cameras).",
      "Tenda takjil [-3.2, -20.0] stands against the pondok wall (west side) — clear of the carriageway; its guy ropes must not cross the road.",
      "Tempat wudu [-3.8, -23.5] holds a shallow water trough — register it as a SurfaceZone kind 'water' in world.ts; no staging position or camera stands in it.",
      "S7 macro camera [4.0, 1.5, -26.5] stands 2.9 m from the pos ronda [6.2, -24.6] — clear of the post (radius 1.2).",
      "S20 cross-axis camera (0.5, 1.8, -26.0) looks south down the whole street — the gerbang pondok [-2.8, -26.0] is 3.3 m west of the camera, the vista house (8, 0, -30) is behind the camera; the crowd at z -17..-22 reads as foreground backs, 1.2+ m clear of the camera->Pak RT ray.",
      "Night shoot: the warm oil lamp [-2.6, -26.0] + lampion glow are the warm practicals; the cool moonlight (light_cool_bulan) is a sky disc + ground wash, never a second lamp post that could be mistaken for the warm one.",
      "Pak RT walks from the street spot [0.8, -18.0] to the becak [3.4, -23.4] during S11 (follow-track, on screen) — the remaining 3.4 m are covered off-screen during the S11->S12 cut (fakta-unik precedent: repositioning off-screen between shots, never a visible teleport mid-shot).",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.2 }],
  },
];

const MORNING_MIST = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true };
const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Satu Lampion di Pagar", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [0.6, 1.5, -13.2], look: [2.5, 1.6, -16.0], fov: 46, roll: 0 },
    beatIntent: "Hook visual_only: 2 s WITHOUT voice (S1, f0-60) — Pak RT opens the door in the morning mist, ONE ketupat lampion hangs on his gate, he blinks. Then the narrator (S2): 'Pagi itu, Pak RT membuka pintu — dan menemukan satu lampion ketupat tergantung di pagarnya.' The gate + lampion + house front whole in frame; the pondok wall is NOT the subject.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buka_pintu_heran" },
  },
  {
    id: 2, label: "Loh, Kemarin Pagar Masih Kosong", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [1.0, 1.5, -13.5], look: [3.0, 1.45, -16.0], fov: 36, roll: 0 },
    beatIntent: "Pak RT gasps, pointing at the gate: '[gasps] Loh... kemarin pagar saya masih kosong!' — crash-zoom shock (S4); the lampion swings gently on the gate behind him.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_pagar" },
  },
  {
    id: 3, label: "Jalan Sudah Bukan Jalan Kemarin", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [-1.6, 1.6, -11.0], look: [1.0, 1.3, -19.0], fov: 50, roll: 0 },
    beatIntent: "Narrator VO 'Dia berkedip. Lalu menoleh ke jalan — dan jalan itu sudah bukan jalan kemarin.' — parallax wide down the street: lampions everywhere, the pondok gate, the pos ronda, the crowd hanging decorations. Pak RT at the gate, right of frame.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menoleh_jalan" },
  },
  {
    id: 4, label: "Bukti: Lampion, Bedug, Tenda Takjil", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [-1.8, 1.9, -14.0], look: [0, 1.8, -20.0], fov: 52, roll: 0 },
    beatIntent: "Narrator VO counts the evidence in three shots — 'Lampion di mana-mana.' (S6 orbit wide of the lantern street) — 'Bedug di pos ronda.' (S7 macro close on the bedug) — 'Tenda takjil berdiri di ujung gang.' (S8 the tent against the pondok wall).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "hitung_bukti" },
  },
  {
    id: 5, label: "Semalam! Pasti Semalam!", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [0.8, 1.5, -13.0], look: [3.0, 1.45, -16.0], fov: 36, roll: 0 },
    beatIntent: "Pak RT's conspiracy theory, Dutch-tilted (S9): '[excited] Semalam! Pasti semalam! Kampung ini berubah diam-diam dalam semalam!' — then the tight CU (S10), both arms up, pointing down the lantern street.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "teori_semalam" },
  },
  {
    id: 6, label: "Ronda Menangkap Perubahan", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [2.4, 1.4, -15.4], look: [0.8, 1.15, -18.3], fov: 46, roll: 0 },
    beatIntent: "TimeJump to NIGHT ('Maka malam itu, Pak RT ronda. Bukan ronda biasa — ronda untuk menangkap perubahan itu.') — S11 follow-track: Pak RT walks north along the road east edge with his sarung over his shoulder; S12 he arrives at the becak and crouches behind it. Night: lampion glow + oil lamp warm, moon cool.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ronda_malam" },
  },
  {
    id: 7, label: "Tangkap Basah dari Balik Becak", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [1.4, 1.35, -21.2], look: [3.4, 1.35, -23.4], fov: 36, roll: 0 },
    beatIntent: "Tight CU behind the becak, whispering: '[whispers] Malam ini, saya tangkap basah siapa yang mengubah kampung saya.' — the becak's top edge sits at the bottom of the frame; his face is whole above it, sarung over his head like a night-vision hood.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_RONDA, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ngumpet_becak" },
  },
  {
    id: 8, label: "Sarung Jadi Teropong Malam", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [0.2, 1.5, -20.8], look: [3.4, 1.3, -23.4], fov: 44, roll: 0 },
    beatIntent: "Narrator VO, deadpan: 'Dia mengendap di balik becak. Memakai sarung seperti teropong malam.' — orbit around Pak RT: he holds the rolled sarung to his eye like a telescope, scanning the street; the becak + bedug in frame.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sarung_teropong" },
  },
  {
    id: 9, label: "Interogasi Bedug", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [1.8, 1.4, -21.6], look: [4.0, 1.2, -24.0], fov: 42, roll: 0 },
    beatIntent: "Pak RT interrogates the bedug like a suspect: '[curious] Bedug... kamu dari kapan di sini? Ngaku!' — he leans in close, finger pointed; the bedug sits silent on its stand, the pos ronda behind it.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_RONDA, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "interogasi_bedug" },
  },
  {
    id: 10, label: "Bedug Tidak Menjawab — Tiga Hari Sebelumnya", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [2.2, 1.6, -21.8], look: [3.7, 1.2, -23.8], fov: 48, roll: 0 },
    beatIntent: "Narrator VO: 'Tapi bedug itu tidak menjawab. Karena jawabannya ada tiga hari sebelumnya.' — Pak RT waits, ear to the bedug; the bedug says nothing. The rewind cue: the next shot jumps three days back (timeJump on S17).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tunggu_bedug" },
  },
  {
    id: 11, label: "Rewind — Tiga Hari Berturut-turut", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [-1.0, 1.6, -12.5], look: [2.5, 1.6, -16.0], fov: 46, roll: 0 },
    beatIntent: "Rewind montage, three mornings (timeJump S17): 'Hari pertama, satu lampion.' (S17 — ONE lampion on the gate, Pak RT walks past without noticing) — 'Hari kedua, dua lampion dan satu tenda.' (S18 parallax — the tent rises) — 'Hari ketiga, bedug datang diangkut becak.' (S19 follow-track — the becak carries the bedug up the street). Same street, three days earlier.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "lewat_tanpa_lihat" },
  },
  {
    id: 12, label: "Twist — Yang Berubah Hanya Perhatian", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [0.5, 1.8, -26.0], look: [2.6, 1.2, -16.0], fov: 50, roll: 0 },
    beatIntent: "TimeJump back to the PRESENT night (S20, cross-axis, camera north looking south): 'Tidak ada yang berubah dalam semalam. Yang berubah hanya satu hal — perhatian Pak RT.' — the whole lantern street behind him; Pak RT lowers his sarung-telescope, realization dawning.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sadar_perhatian" },
  },
  {
    id: 13, label: "Penutup — Enam Puluh Dua Hari Lagi", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [-1.8, 1.8, -12.0], look: [0, 1.6, -19.0], fov: 52, roll: 0 },
    beatIntent: "Warm closing wide (S21, parallax): 'Enam puluh dua hari lagi, Ramadan tiba. Dan kampung ini... sudah mulai menyambutnya.' — the lantern street glows, the minaret in the far field, villagers hanging the last lampions. An invitation, not a lecture.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sambut_ramadan" },
  },
  {
    id: 14, label: "Biar Genap — Pak RT Pasang Lampion", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [2.5, 1.7, -12.5], look: [2.8, 1.4, -16.0], fov: 50, roll: 0 },
    beatIntent: "Final pull-back (S22, glide): '[chuckles] Kalau begitu... saya pasang satu lampion lagi. Biar genap.' — Pak RT hangs one more ketupat lampion on his gate, chuckling; the camera pulls back to the whole lantern street. Last frame = the street, NO fade.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pasang_lampion" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kampung Ini Berubah Sendiri (Ramadan Transition Opener)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "buka_pintu_heran", toState: "kaget_pagar", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "kaget_pagar", toState: "menoleh_jalan", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "menoleh_jalan", toState: "hitung_bukti", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "hitung_bukti", toState: "teori_semalam", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "teori_semalam", toState: "ronda_malam", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "ronda_malam", toState: "ngumpet_becak", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "ngumpet_becak", toState: "sarung_teropong", triggerBeatId: 8 },
    { actorId: "pak_rt", fromState: "sarung_teropong", toState: "interogasi_bedug", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "interogasi_bedug", toState: "tunggu_bedug", triggerBeatId: 10 },
    { actorId: "pak_rt", fromState: "tunggu_bedug", toState: "lewat_tanpa_lihat", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "lewat_tanpa_lihat", toState: "sadar_perhatian", triggerBeatId: 12 },
    { actorId: "pak_rt", fromState: "sadar_perhatian", toState: "sambut_ramadan", triggerBeatId: 13 },
    { actorId: "pak_rt", fromState: "sambut_ramadan", toState: "pasang_lampion", triggerBeatId: 14 },
  ],
  propTimelines: [
    // All props are "parked" in every beat: the rewind (beat 11) is a
    // FLASHBACK, not a linear timeline — the bedug does not "arrive"
    // after already being parked (that trips [PROP_CONTINUITY]), and the
    // lampion growth is a staging note in the beat intent, not a prop
    // state. PropChronologySpec allows only absent/arriving/parked/
    // departing; the rewind's day-by-day growth is documented in
    // beat 11's intent + BLUEPRINT S17-S19.
    { propId: "rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lampion_pagar", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bedug_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tenda_takjil", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "gerbang_pondok", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "becak_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_pesantren_masjid", // SitePlan v2 (seed 366353, tag kampung-ini-berubah-sendiri)
    villageArchetype: "kampung_pesantren_masjid",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "kampung_pesantren_masjid straight street (4.4 m alley, 50 m; edges tembok|houses; hero lot RIGHT z -16, staging north, vista house x 8 z -30; SitePlan v2 seed 366353)",
      "Rumah Pak RT on the reserved right lot (limasan roof, plaster wall, open terrace facade; gate + ketupat lampion on the lot's west edge)",
      "Pos ronda on the east shoulder north of the lot (small guard post + big bedug drum on a stand, faces WEST)",
      "Tenda takjil against the pondok wall (west side) + gerbang pondok (arched gate in the west wall) + tempat wudu luar (ablution trough by the wall) + jemur gabah in the neighbour yard — the three SitePlan signatures",
      "Ramadan dressing: ketupat lampions along the whole street (woven, lit at night), takjil tent with 'TAKJIL' label, bedug, oil lamp at the pondok gate",
      "Night light: warm oil lamp ('lampu minyak di serambi masjid', visible fixture) + lampion glow vs cool moonlight on the kubah (light_cool_bulan — visible moon disc + cool spill, NOT a second warm lamp); morning light is misty dawn (morning_mist); far field kampung with pohon_rimbun / minaret / kelapa silhouettes",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Lampion ketupat set (woven ketupat lanterns on the gate + along the street, lit at night — hero prop, defineHeroProp lampion_pagar)",
      "Bedug ronda set (big drum with skin + stand at the pos ronda — hero prop, defineHeroProp bedug_ronda)",
      "Tenda takjil set (tent + table + 'TAKJIL' label board against the pondok wall — hero prop, defineHeroProp tenda_takjil)",
      "Becak ronda (parked becak on the east shoulder — Pak RT's hiding spot)",
      "Pondok set (gerbang_pondok_lengkung arched gate + tempat_wudu_luar ablution trough + jemur_gabah drying mats — the three SitePlan signatures)",
      "Rumah Pak RT set (limasan house + gate on the hero lot)",
    ],
    surpriseDevices: ["cold_open_visual_hook", "stakeout_paranoia", "bedug_interrogation", "rewind_montage", "ramadan_invitation_close"],
    signStylesUsed: ["papan_kayu_cat", "poster_kertas", "spanduk_warung"],
    roadZoningApplied: true,
  },
};
