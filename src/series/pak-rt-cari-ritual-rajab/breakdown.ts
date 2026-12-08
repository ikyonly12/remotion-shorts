// Pak RT Nyari Ritual Rajab — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (take 6 FINAL, 153 aligner words / 150 script
// words, last word ends 64.57 s, 2.37 w/s; shot starts are
// round(word.s * 30), split lines cut at the phrase boundary — see
// story.ts header). Words start at f0 (NO leading silence — the hook is
// the mystery paper in seconds 1-2, with narration from the first frame).
//
// MISTERI A — JANGAN DIUNGKAP DI EPISODE INI (jawaban untuk episode 2):
// siapa yang nempelin kertas "RITUAL RAJAB"? Ternyata PAK RT SENDIRI
// yang nulis waktu ketiduran di pos ronda malam sebelumnya. Petunjuk
// yang disebar (adil, penonton BISA menebak): (1) tulisan tangan di
// kertas mirip coretan Pak RT di papan JADWAL RONDA di sebelahnya +
// spidol pos ronda (S1/S2/S19/S20 visual); (2) tuduhan Pak RT ke Pak
// Darto tidak berdasar — Pak Darto cuma menjawab waktu ditanya (L5
// adalah jawaban, bukan inisiatif); (3) L13 memberi petunjuk penentu
// secara eksplisit: "semalam Pak RT ketiduran di pos ronda".
//
// perumahan_klaster_tua (SitePlan v2, seed 175414, tag
// pak-rt-cari-ritual-rajab) x morning mist (pagi buta): jalan lurus
// 48 m di perumahan klaster lama — layout "straight", hero lot RIGHT
// z=-15.5 (rumah Pak RT), staging north, vista house (-8, 0, -29)
// (off-centre), light pair warm "lampu teras kuning" / cool "langit
// senja ungu" (dibaca sebagai fajar: langit ungu sebelum matahari
// terbit + lampu teras masih menyala). Far field theme "kampung",
// landmarks menara_air / tower_bts / baliho. SATU garis waktu (satu
// pagi, TIDAK ADA timeJump — cutaway diorama dikecualikan dari time
// continuity).
//
// GEOMETRY — Fase 1 ESTIMASI dari SitePlan (street 48 m, alley 5.2 m,
// edges houses|houses): hero lot RIGHT x 2.6..8.8, z -18.6..-12.4, lot
// centre [5.7, 0, -15.5]; carriageway |x| <= 2.6, z -24..24; pos ronda
// + papan pengumuman di ujung utara, bahu timur [4.2, -21.5]; lapak
// sayur di bahu barat [-4.2, -19.5]; portal satpam melengkung di
// ujung utara jalan [0, -23.0]. VERIFIKASI AKURAT MENUNGGU Fase 2
// (replay createVillageStreet sungguhan + qa_world_audit).
//
// DALIL CUTAWAY (Fase 2 rig — desain di sini supaya gate
// qa_edu_cutaway lolos): diorama kalender 12 bulan (4 petak bulan
// haram MENYALA BERGILIRAN = stepped state change pada material
// emissive — memenuhi [EDU_MECHANISM_STATIC]) + cincin sorot kuning
// berputar pelan di atas kalender (rotasi kontinu) + backdrop langit
// gradien + label >= 0,5 m font >= 40 (judul + nama 4 bulan + teks
// ayat QS At-Taubah 9:36 + nomor hadits Bukhari 4662 / Muslim 1679).
// TIDAK ADA otak/belt di rig ini (token terkait SKIP). Teks ayat di
// layar HARUS cocok kata-per-kata dengan riset §4.1; narasi L9 hanya
// menyampaikan maknanya. Caption cutaway (Fase 2): "Tidak ada
// puasa/shalat khusus Rajab — Ibn Uthaymin" (poin yang dipotong dari
// L10 demi budget kata, tetap hidup sebagai teks layar).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// perumahan_klaster_tua (SitePlan v2, seed 175414): 5.2 m alley
// (|x| <= 2.6), straight 48 m, edges houses|houses, hero lot right
// x 2.6..8.8, z -18.6..-12.4, lot centre [5.7, 0, -15.5], staging
// north, vista house (-8, 0, -29).
// Pak RT stands at the board [3.2, -21.0] for the hook — 1.1 m west
// of the kertas [4.2, -21.5], so the S1 paper macro (target 0.15 m
// west of the paper face) and the S19/S20 clue close-ups both clear
// the 0.5 m G9 macro clearance. Speakers stand on the CUSTOMER side
// (road edge), never behind a table or cart.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [3.2, 0, -21.0];
export const PAK_RT_JALAN: V3 = [0.8, 0, -18.0]; // street spot for the S5 walk start
export const PAK_RT_LAPAK: V3 = [-2.4, 0, -18.2]; // Pak RT at the lapak (beats 5-7) — road west edge, 0.8 m SOUTH of Pak Darto (never the same spot as another actor)
export const BU_RT_BASE: V3 = [-3.4, 0, -17.5]; // Bu RT on her west terrace
export const LAPAK_SAYUR_POS: V3 = [-4.2, 0, -19.5]; // lapak sayur keliling (SitePlan signature), west shoulder — east edge -3.2, i.e. 3.2 m from the road centre (gate [ROAD_RIGHT_OF_WAY] requires >= 3.05 m)
export const PAK_DARTO_BASE: V3 = [-2.4, 0, -19.0]; // Pak Darto at his cart, road west edge (same spot as PAK_RT_LAPAK — they stand together; Pak RT is the listener here)
export const PAK_USTADZ_BASE: V3 = [1.2, 0, -22.5]; // Pak Ustadz enters through the portal, stops on the road north
export const PAPAN_POS_RONDA_POS: V3 = [4.2, 0, -21.5]; // pos ronda board, east shoulder north — faces WEST (toward the road)
export const KERTAS_RITUAL_POS: V3 = [4.2, 1.6, -21.5]; // "RITUAL RAJAB???" paper pinned on the board's west face
export const JADWAL_RONDA_POS: V3 = [4.2, 1.6, -22.2]; // "JADWAL RONDA" in Pak RT's handwriting, pinned 0.7 m north of the kertas (CLUE 1) — 0.7 m clears the [CLEARANCE] 0.52 m paper-paper requirement
export const SPIDOL_POS: V3 = [3.7, 1.2, -21.5]; // pos ronda marker hanging on a string from the board's west face, 0.5 m proud of the face (CLUE 1 — same marker that wrote the kertas; 0.5 m west clears the [CLEARANCE] 0.42 m paper-marker requirement)
export const RUMAH_PAK_RT_POS: V3 = [5.7, 0, -15.5]; // Rumah Pak RT on the reserved right lot (centre)
export const PORTAL_POS: V3 = [0, 0, -23.0]; // portal satpam (SitePlan signature) — arched gate over the road at the north end
export const PAPAN_IURAN_POS: V3 = [-4.2, 0, -21.5]; // papan iuran warga (SitePlan signature) on the west fence — [FIX 2026-12-08 integrasi #2: [-3.35,-17.7] berdiri di belakang Bu RT → BOARD_CLIPPED S6/S7 86% + S10 14%; baru 2,0 m di utara lapak, terbaca penuh di S9]
export const VISTA_HOUSE_POS: V3 = [-8, 0, -29]; // vista house closing the north end (off-centre by design)
export const LAMPU_TERAS_POS: V3 = [5.2, 2.2, -15.5]; // warm terrace lamp on Pak RT's house (warm half of the light pair)
export const KALENDER_DALIL_POS: V3 = [0, 0, -2.0]; // Dalil Cutaway diorama centre (isolated group, NOT street coordinates)
// S6/S21 wides: the crowd stays NORTH of z=-17 and clear of the
// camera->speaker rays, so no villager ever covers a speaker (L045).
export const CROWD_POS: V3[] = [
  [-1.0, 0, -20.0],
  [1.5, 0, -17.0],
  [-0.5, 0, -22.0],
  [2.0, 0, -14.5],
];

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_kampung_klaster",
    name: "Jalan Perumahan Klaster Tua — Pos Ronda di Ujung Utara (Pagi Buta)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "05:30",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.6, xMax: 2.6, zMin: -24, zMax: 24 },
      { id: "tanah_barat", kind: "ground", topY: 0, xMin: -13, xMax: -2.6, zMin: -24, zMax: 24 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.6, xMax: 13, zMin: -24, zMax: 24 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -32, zMax: -24 },
      { id: "tanah_selatan", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: 24, zMax: 32 },
      { id: "lot_rumah_pak_rt", kind: "terrace", topY: 0, xMin: 2.6, xMax: 8.8, zMin: -18.6, zMax: -12.4 },
    ],
    heroProps: [
      // Rumah Pak RT (SitePlan hero lot): pelana_genteng roof, plaster
      // wall, teras_tertutup facade (house DNA from SITE_PLAN.md).
      // Front faces WEST toward the street; the terrace lamp hangs on
      // its front wall. The declared circle [5.7, -15.5] r 2.0 is the
      // CLEARANCE CORE — the real footprint is measured in Fase 2 and
      // every prop was placed against the lot terrace, west of the
      // front wall, so [DECK_OVERHANG] stays green.
      { id: "rumah_pak_rt", role: "hero", kind: "house", x: 5.7, y: 0, z: -15.5, radius: 2.0, height: 5.8, explicitColor: "#d8cbb2" },
      // Papan pos ronda: the mystery board. Wooden board (papan_kayu_cat)
      // on the east shoulder north, faces WEST. The kertas, the jadwal
      // and the spidol all hang on it (attached-to, L066).
      { id: "papan_pos_ronda", role: "hero", kind: "board", x: PAPAN_POS_RONDA_POS[0], y: 0, z: PAPAN_POS_RONDA_POS[2], radius: 0.8, height: 2.2, explicitColor: "#8a6a45" },
      // Kertas "RITUAL RAJAB???": the hook prop. Paper sheet
      // (poster_kertas) pinned on the board's west face. The text MUST
      // read in pixels — verify via high-magnification glyph inspection
      // (L060: "RITUAL RAJAB???" + the ritual list, NOT mirrored).
      // Attached to the board (L066 — exempt from [CLEARANCE] against
      // its carrier).
      { id: "kertas_ritual_rajab", role: "hero", kind: "paper", x: KERTAS_RITUAL_POS[0], y: 1.6, z: KERTAS_RITUAL_POS[2], radius: 0.15, height: 0.4, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Papan baru "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL": the callback
      // prop — a fresh paper sheet pasted on the board BESIDE the kertas
      // (0.7 m south, slightly lower — the kertas stays up for the
      // closing mystery S19-S20) from beat 11 (propTimeline: absent
      // beats 1-10, parked 11-13). Same style as the kertas
      // (poster_kertas), attached to the board.
      { id: "papan_baru_rajab", role: "hero", kind: "paper", x: KERTAS_RITUAL_POS[0], y: 1.55, z: -20.8, radius: 0.15, height: 0.4, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Spidol pos ronda: the clue marker (CLUE 1). Hangs on the board
      // with its cap off — the same marker that wrote the kertas.
      // Attached to the board (L066).
      { id: "spidol_pos_ronda", role: "hero", kind: "prop", x: SPIDOL_POS[0], y: 1.2, z: SPIDOL_POS[2], radius: 0.05, height: 0.2, explicitColor: "#1a1a1a", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Lapak sayur keliling (SitePlan signature): vegetable cart on
      // the west shoulder, faces EAST (open to the road). Pak Darto's
      // pitch spot (S8-S9). Real footprint x -4.8..-2.8 — clear of the
      // carriageway (east edge -2.8 < -2.6).
      { id: "lapak_sayur_keliling", role: "hero", kind: "cart", x: LAPAK_SAYUR_POS[0], y: 0, z: LAPAK_SAYUR_POS[2], radius: 1.0, height: 1.6, explicitColor: "#4d7a45" },
      // Portal satpam (SitePlan signature): arched gate over the road
      // at the north end (z -23.0). Kind "barrier" — the shipped
      // precedent for a road-spanning portal (fakta-unik-pak-rt,
      // ini-pernah-terjadi): the arch clears the carriageway overhead
      // and the posts stand at the road edges, so the corridor check
      // exempts it. Pak Ustadz walks through it in S12.
      { id: "portal_satpam", role: "hero", kind: "barrier", x: PORTAL_POS[0], y: 0, z: PORTAL_POS[2], radius: 1.0, height: 3.2, explicitColor: "#3c677d" },
      // Papan iuran warga (SitePlan signature): dues board on the west
      // fence, faces EAST. Reads in the S6/S21 wides.
      { id: "papan_iuran_warga", role: "hero", kind: "board", x: PAPAN_IURAN_POS[0], y: 0, z: PAPAN_IURAN_POS[2], radius: 0.6, height: 1.8, explicitColor: "#8a6a45" },
    ],
    ambientProps: [
      // Jadwal ronda (CLUE 1): "JADWAL RONDA" in Pak RT's handwriting,
      // pinned 0.7 m north of the kertas on the same board — the camera
      // shows both handwritings side by side in S1/S19/S20. Attached
      // to the board (L066).
      { id: "jadwal_ronda", role: "ambient", kind: "paper", x: JADWAL_RONDA_POS[0], y: 1.6, z: JADWAL_RONDA_POS[2], radius: 0.15, height: 0.4, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Warm terrace lamp (warm half of the SitePlan light pair). Hangs
      // on the house front (attached-to, L066). Still lit at dawn.
      { id: "lampu_teras_kuning", role: "ambient", kind: "lantern", x: LAMPU_TERAS_POS[0], y: 2.2, z: LAMPU_TERAS_POS[2], radius: 0.15, height: 0.4, explicitColor: "#e8b64c", support: { relation: "attached-to", targetId: "rumah_pak_rt" } },
      // [LIVED_IN_DENSITY]: 5 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot terrace or the west
      // ground, never on a sightline, never in the carriageway.
      { id: "pot_bunga_teras", role: "ambient", kind: "potted_plant", x: 2.9, y: 0, z: -17.6, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "kursi_kayu_teras", role: "ambient", kind: "chair", x: 5.0, y: 0, z: -18.2, radius: 0.3, height: 0.9, explicitColor: "#7a5a38" }, // [FIX 2026-12-08 integrasi: x 4.6→5.0 (clip pagar depan x 4.33..4.51), z -17.8→-18.2 (clearance rumah 2,40→2,79 m ≥ 2,52 m)]
      { id: "tong_sampah_rumah", role: "ambient", kind: "trash_can", x: 3.6, y: 0, z: -18.2, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "jemuran_baju", role: "ambient", kind: "prop", x: 4.0, y: 0, z: -13.0, radius: 0.8, height: 1.8, explicitColor: "#c9b458" }, // [FIX 2026-12-08 integrasi: x 3.4→4.0, jemuran lama straddle tepi carriageway (terrace mulai x 3.85)]
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: -3.6, y: 0, z: -16.0, radius: 0.7, height: 1.1, explicitColor: "#3e627a" },
    ],
    baseMaterialPalette: [
      { id: "aspal_klaster", albedoHex: "#6e6e6a", roughness: 0.86 },
      { id: "plaster_klaster", albedoHex: "#d8cbb2", roughness: 0.85 },
      { id: "kayu_papan", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "genteng_pelana", albedoHex: "#9e593d", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Hero lot (rumah Pak RT) x 2.6..8.8, z -18.6..-12.4 — the house, gate and terrace lamp sit on it, never in the 5.2 m carriageway (|x| <= 2.6). Speakers stand at the lot edge [3.2, -21.0] (board) or on the road, never behind the board. The Fase 1 house circle [5.7, -15.5] r 2.0 is the CLEARANCE CORE — the real footprint is measured in Fase 2; the pot [2.9, -17.6], chair [4.6, -17.8], trash can [3.6, -18.2] and jemuran [3.4, -13.0] all sit WEST of the front wall, clear of the body.",
      "Papan pos ronda [4.2, -21.5] stands on the east SHOULDER (x > 2.6), clear of the carriageway; Pak RT reads it from [3.2, -21.0] — 1.1 m west of the board, on the S1/S2/S19/S20 camera rays but never blocking the paper (the cameras look at the paper PAST his shoulder, or at him with the paper at the frame edge).",
      "Lapak sayur [-4.2, -19.5] is a cart on the west SHOULDER — its east edge (-3.2) stays 3.2 m from the road centre ([ROAD_RIGHT_OF_WAY] requires >= 3.05 m); Pak Darto stands EAST of it on the road edge [-2.4, -19.0] (customer side), never behind the cart, so the cart occludes his lower body only, never his face.",
      "Portal satpam [0, -23.0] is an ARCHED gate over the road (kind 'barrier' per the shipped fakta-unik-pak-rt precedent — the arch clears the carriageway overhead, posts at the road edges) — the carriageway stays clear underneath; Pak Ustadz walks through it in S12. The S21 cross-axis camera stands just SOUTH of the portal [0.5, -22.6] so the portal stays BEHIND the camera, never on the S21 ray.",
      "Kertas 'RITUAL RAJAB???' text MUST read in pixels (L060: high-magnification glyph inspection before stills) — a mirrored or unreadable paper kills the hook, the clues AND the CTA. The paper is a poster_kertas signBoardTex, never a flipped canvas (repeat.x = 1).",
      "House side walls facing the street WAJIB have terrace/fence/carport detail (L033) — never a bare plaster side filling the frame. The east houses face WEST (detailed fronts toward the road); the S6/S21 wides show fronts, not blank sides.",
      "Pak RT walks from the street spot [0.8, -18.0] to Bu RT [-2.5, -17.8] during S5 (follow-track, on screen) — the remaining steps are covered off-screen during the S5->S6 cut. He moves from the lapak [-2.4, -19.0] back to the board [3.2, -21.0] OFF-SCREEN during the S15->S16 dissolve (fakta-unik precedent: repositioning off-screen between shots, never a visible teleport mid-shot).",
      "Morning mist + dawn: the cool 'langit senja ungu' source is the DAWN SKY (purple-blue before sunrise), built as a visible sky gradient + cool wash — NOT a second lamp that could be mistaken for the warm terrace lamp.",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.6 }],
  },
  {
    // Dalil Cutaway diorama — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates, no street,
    // no horizon ring, no second seed. scene label "cutaway_dalil" in
    // story.ts; the two cutaway shots (S13-S14) are the ONLY shots that
    // show it. biome "indoor_enclosed" exempts it from the exterior
    // hazardCorridors requirement.
    id: "cutaway_dalil",
    name: "Dalil Cutaway — Kalender 12 Bulan, 4 Bulan Haram Menyala",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "05:30",
    surfaces: [
      { id: "diorama_floor", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Kalender dalil: the cutaway rig. A 12-month calendar board
      // (4x3 tiles: Dzulqaidah, Dzulhijjah, Muharram, Rajab + 8
      // others) at diorama centre. The 4 haram tiles LIGHT UP IN
      // SEQUENCE during S13-S14 (stepped state change on the tile
      // materials' emissiveIntensity — satisfies
      // [EDU_MECHANISM_STATIC]). Backdrop: a >= 2 m gradient sky
      // panel behind the board (no void). All labels >= 0.5 m wide,
      // fontSize >= 40 (title + month names + QS 9:36 text + hadits
      // numbers). NO brain, NO belt (those tokens SKIP).
      { id: "kalender_dalil", role: "hero", kind: "prop", x: 0, y: 0, z: -2.0, radius: 1.8, height: 2.4, explicitColor: "#2e4a6b" },
      // Cincin sorot: a golden highlight ring that rotates slowly
      // around the calendar (continuous rotation in update(t) —
      // second mechanism for [EDU_MECHANISM_STATIC]). Attached to
      // the calendar (L066).
      { id: "cincin_sorot", role: "hero", kind: "prop", x: 0, y: 1.2, z: -1.9, radius: 0.4, height: 0.1, explicitColor: "#facc15", support: { relation: "attached-to", targetId: "kalender_dalil" } },
    ],
    ambientProps: [
      // Papan ayat: the QS At-Taubah 9:36 translation board as a side
      // placard EAST of the calendar ("Sesungguhnya bilangan bulan di
      // sisi Allah ialah dua belas bulan… di antaranya ada empat bulan
      // haram." — terjemahan Kemenag, kata-per-kata dari riset §4.1) +
      // caption "Tidak ada puasa/shalat khusus Rajab — Ibn Uthaymin".
      // 1.8 m east of the rotating ring in XZ (clears the [CLEARANCE]
      // 1.52 m ring-board requirement). Attached to the calendar (L066).
      // Label >= 0.5 m wide, fontSize >= 40.
      { id: "papan_ayat", role: "ambient", kind: "prop", x: 1.8, y: 0.3, z: -1.9, radius: 0.9, height: 0.5, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "kalender_dalil" } },
    ],
    baseMaterialPalette: [
      { id: "kalender_biru", albedoHex: "#2e4a6b", roughness: 0.7 },
      { id: "kertas_ayat", albedoHex: "#f5efdc", roughness: 0.85 },
      { id: "emas_sorot", albedoHex: "#facc15", roughness: 0.4 },
    ],
    hazardWatchlist: [
      "Cutaway labels MUST be >= 0.5 m wide with fontSize >= 40 ([EDU_LABEL_TOO_SMALL]) — the month names, the QS 9:36 text and the hadits numbers (Bukhari 4662, Muslim 1679) must read in pixels at 1080p.",
      "Cutaway rig MUST have a >= 2 m sky/backdrop panel ([EDU_VOID_BACKDROP]) — never a beige void.",
      "Cutaway update(t) MUST move a mechanism visibly ([EDU_MECHANISM_STATIC]): the 4 haram tiles light up in sequence (stepped emissive change) AND the golden ring rotates continuously. A static calendar fails the gate.",
      "Ayat/hadits text on screen MUST match riset §4 kata-per-kata — never invent a hadits number. If in doubt, drop the citation and keep the meaning only.",
    ],
  },
];

const MORNING_MIST = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Kertas RITUAL RAJAB di Papan Pos Ronda", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [2.45, 1.7, -21.2], look: [4.05, 1.6, -21.5], fov: 40, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1-S2): macro close-up kertas 'RITUAL RAJAB???' di papan pos ronda (S1) — lalu CU Pak RT menatap tegang (S2). Narator L1 dari frame pertama (TIDAK ADA opening pagi yang lambat): 'Di papan pos ronda pagi ini — ada kertas yang tidak ada kemarin.' CLUE 1 visual: jadwal ronda di sebelah kertas, tulisan tangan yang sama.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: false }, // NOTE: world.ts stages him 1 m south in S1 only ([3.2,-20.0], R1 fix 2026-12-08 — his peci covered the hook paper in the S1 macro). Breakdown keeps PAK_RT_BASE here: qa_camera maps story f48 to this entry's range end, so a different pos here breaks S2's head-box check ([CAMERA_HEAD_CROP] false fail). The S1 world/breakdown drift is a qa_world_audit WARNING only.
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "baca_kertas_tegang" },
  },
  {
    id: 2, label: "Ritual Rajab? Daftar Apa Ini?!", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [2.0, 1.55, -19.3], look: [3.6, 1.5, -21.3], fov: 44, roll: 0 },
    beatIntent: "Pak RT gasps membaca daftar di kertas (S3-S4): '[gasps] Ritual Rajab? Puasa sepuluh hari, salat dua belas rakaat?!' — S3 paper read, S4 crash-zoom reaction (CUT: same subject, size change + crash-zoom movement).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_daftar" },
  },
  {
    id: 3, label: "Keliling Kampung Bertanya", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [0.8, 1.5, -15.6], look: [0.8, 1.15, -18.0], fov: 46, roll: 0 },
    beatIntent: "Narrator VO 'Pak RT yakin dia ketinggalan ritual wajib. Maka dia keliling kampung bertanya.' — S5 follow-track: Pak RT walks from the street spot [0.8, -18.0] toward Bu RT [-2.5, -17.8]; S6 he arrives at Bu RT's terrace. Footstep SFX on 'Maka dia keliling'.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "jalan_bertanya" },
    actorMotions: [{ id: "pak_rt", mode: "walk", from: PAK_RT_JALAN, to: [-2.5, 0, -17.8], durationSec: 4.0 }],
  },
  {
    id: 4, label: "Bu RT — Puasa Sepuluh Hari", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [-1.6, 1.5, -15.9], look: [-3.4, 1.4, -17.5], fov: 36, roll: 0 },
    beatIntent: "Bu RT (S7 CU): 'Puasa sepuluh hari berturut-turut, Pak!' — ritual #1. Pak RT listens beside her, mouth closed (dash), taking notes.",
    speakingActor: { id: "bu_rt", pos: BU_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "catat_ritual", bu_rt: "jawab_puasa" },
    passiveActors: [{ id: "pak_rt", pos: [-2.5, 0, -17.8] }],
  },
  {
    id: 5, label: "Pak Darto — Salat 12 Rakaat + Kurma Tengah Malam", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [-1.2, 1.5, -17.6], look: [-2.4, 1.4, -19.0], fov: 36, roll: 0 },
    beatIntent: "Pak Darto at his lapak (S8-S9): '[excited] Salat dua belas rakaat malam pertama! Terus makan kurma tujuh biji tengah malam!' — ritual #2 + #3, makin absurd. S8 CU, S9 medium with the cart + kurma in frame (CUT: same subject, size change + drift movement). Kendang sting on 'pertama!'.",
    speakingActor: { id: "pak_darto", pos: PAK_DARTO_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "catat_ritual", pak_darto: "jawab_antusias" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_LAPAK }],
  },
  {
    id: 6, label: "Daftar Sudah Sepanjang Lengan", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [-0.8, 1.5, -17.2], look: [-2.4, 1.2, -19.0], fov: 46, roll: 0 },
    beatIntent: "Narrator VO deadpan (S10): 'Dilarang potong kuku sebulan? Daftarnya sudah sepanjang lengan!' — Pak RT unrolls the long list (2D-welded HeldProp paper scroll, L019) at the lapak; his mouth stays CLOSED (dash) — the narrator speaks, not him. Ritual #4 (the absurd peak).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buka_daftar_panjang" },
  },
  {
    id: 7, label: "Salah Nebak #1 — Nuduh Pak Darto", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [-0.6, 1.5, -17.0], look: [-2.4, 1.45, -18.2], fov: 42, roll: 0 },
    beatIntent: "Detektif salah nebak #1 (S11, Dutch tilt): '[whispers] Pasti ini ulah Pak Darto! Cuma dia yang hafal ritual aneh-aneh begini!' — Pak RT points at Pak Darto, who stands beside him looking confused. Drum-hit punch on 'Pasti!'.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_LAPAK, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tuduh_darto", pak_darto: "bingung_dituduh" },
    passiveActors: [{ id: "pak_darto", pos: PAK_DARTO_BASE }],
  },
  {
    id: 8, label: "Pak Ustadz Datang — Bukan Ritual Rahasia", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [0.2, 1.5, -20.0], look: [1.2, 1.4, -22.5], fov: 46, roll: 0 },
    beatIntent: "Pak Ustadz walks through the portal (S12): '[chuckles] Pak RT, Rajab istimewa bukan karena ada ritual rahasia.' — he enters from the north [1.2, -24.5] through the portal arch and stops at [1.2, -22.5]. Pak RT listens, mouth closed (dash).",
    speakingActor: { id: "pak_ustadz", pos: PAK_USTADZ_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_ustadz", pak_ustadz: "datang_ketawa" },
    actorMotions: [{ id: "pak_ustadz", mode: "walk", from: [1.2, 0, -24.5], to: PAK_USTADZ_BASE, durationSec: 4.3 }],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_LAPAK }],
  },
  {
    id: 9, label: "Dalil Cutaway — Empat Bulan Haram", locationId: "cutaway_dalil", mood: CUTAWAY_MOOD,
    camera: { pos: [0, 2.25, 0.6], look: [0, 1.65, -2.0], fov: 38, roll: 0 },
    beatIntent: "DALIL CUTAWAY (S13-S14, single_mid, mulai 52.8% runtime): narrator v2 tenang — 'Dalam Al-Qur'an, Allah menyebut empat bulan haram — Rajab salah satunya. Di bulan haram, dosa lebih berat, pahala lebih besar.' Visual: kalender 12 bulan, 4 petak (Dzulqaidah, Dzulhijjah, Muharram, Rajab) MENYALA BERGILIRAN + cincin sorot berputar + papan ayat QS At-Taubah 9:36 + nomor hadits Bukhari 4662 / Muslim 1679. Gong sting on the cutaway open. NO science mechanism — this is a dalil visualisation (qa_edu_cutaway checked Fase 1: NOT a blocker).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
  },
  {
    id: 10, label: "Cuma Dua — Perbanyak Baik, Jangan Zalimi Diri", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [0.0, 1.5, -20.6], look: [1.2, 1.4, -22.5], fov: 36, roll: 0 },
    beatIntent: "Pak Ustadz (S15 CU): 'Cuma dua: perbanyak amal baik, jangan zalimi diri sendiri.' — the teaching lands. Pak RT listens, mouth closed (dash), the list still in his hand.",
    speakingActor: { id: "pak_ustadz", pos: PAK_USTADZ_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_ustadz", pak_ustadz: "jelaskan_dua" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_LAPAK }],
  },
  {
    id: 11, label: "Twist — Buang Daftar, Papan Baru", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [1.4, 1.5, -19.2], look: [3.2, 1.3, -21.0], fov: 42, roll: 0 },
    beatIntent: "TWIST dalam episode (S16-S17): Pak RT is BACK at the board (moved off-screen during the S15->S16 dissolve) — 'Baik! Daftar ritual saya buang — ganti papan baru: banyakin baik, kurangin nakal!' S16 he tears/throws the list (thud SFX on 'buang'); S17 parallax reveal of the NEW paper on the board (chime SFX on 'baru:'). Callback to the hook board.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buang_daftar_pasang_baru" },
  },
  {
    id: 12, label: "Salah Nebak #2 — Nuduh Bu RT", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [1.8, 1.5, -19.4], look: [3.2, 1.4, -21.0], fov: 40, roll: 0 },
    beatIntent: "Detektif salah nebak #2 (S18): '[laughs] Pasti Bu RT yang nempelin! Tulisannya rapi, kayak tulisan Bu RT!' — Pak RT laughs, pointing south toward Bu RT's house (she is off-frame). The accusation is ALSO wrong — the handwriting clue points at himself, but he cannot see it.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tuduh_bu_rt" },
  },
  {
    id: 13, label: "Misteri Penutup + CTA Tebak", locationId: "jalan_kampung_klaster", mood: MORNING_MIST,
    camera: { pos: [0.5, 1.8, -22.6], look: [2.0, 1.4, -16.0], fov: 52, roll: 0 },
    beatIntent: "CLOSING MYSTERY + CTA (S19-S21): narrator — 'Siapa yang nempelin kertas itu? Petunjuk: semalam Pak RT ketiduran di pos ronda. Komen tebakan kalian — jawabannya besok!' S19 macro CU of the kertas again; S20 the clue visual (kertas + jadwal ronda + spidol side by side); S21 CROSS-AXIS wide looking SOUTH down the street with on-screen text 'SIAPA YANG NEMPELIN KERTAS INI? KOMEN TEBAKAN KALIAN — JAWABANNYA BESOK'. Angklung sting on 'besok!'. The mystery is NOT resolved in this episode.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tunggu_tebakan" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Pak RT Nyari Ritual Rajab",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "baca_kertas_tegang", toState: "kaget_daftar", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "kaget_daftar", toState: "jalan_bertanya", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "jalan_bertanya", toState: "catat_ritual", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "catat_ritual", toState: "buka_daftar_panjang", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "buka_daftar_panjang", toState: "tuduh_darto", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "tuduh_darto", toState: "dengar_ustadz", triggerBeatId: 8 },
    { actorId: "pak_rt", fromState: "dengar_ustadz", toState: "buang_daftar_pasang_baru", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "buang_daftar_pasang_baru", toState: "tuduh_bu_rt", triggerBeatId: 12 },
    { actorId: "pak_rt", fromState: "tuduh_bu_rt", toState: "tunggu_tebakan", triggerBeatId: 13 },
  ],
  propTimelines: [
    // The kertas stays on the board the whole episode (the mystery is
    // never solved on screen); the papan baru appears only from beat
    // 11 (Pak RT pastes it over the board). The portal, lapak, house
    // and board are parked throughout. The daftar (long list) is a
    // 2D-welded HeldProp (L019), not a placed 3D prop — it lives in
    // the beat intents, not in this timeline.
    { propId: "rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kertas_ritual_rajab", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_baru_rajab", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, b.id >= 11 ? "parked" : "absent"])) },
    { propId: "spidol_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lapak_sayur_keliling", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "portal_satpam", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_iuran_warga", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "perumahan_klaster_tua", // SitePlan v2 (seed 175414, tag pak-rt-cari-ritual-rajab)
    villageArchetype: "perumahan_lama_80an",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "perumahan_klaster_tua straight street (5.2 m alley, 48 m; edges houses|houses; hero lot RIGHT z -15.5, staging north, vista house x -8 z -29; SitePlan v2 seed 175414)",
      "Rumah Pak RT on the reserved right lot (pelana_genteng roof, plaster wall, teras_tertutup facade; terrace lamp still lit at dawn)",
      "Pos ronda board on the east shoulder north (wooden board + 'RITUAL RAJAB???' paper + jadwal ronda + hanging marker — the mystery set)",
      "Lapak sayur keliling on the west shoulder + portal satpam arched gate at the north end + papan iuran warga on the west fence — the three SitePlan signatures",
      "Dawn light: warm terrace lamp ('lampu teras kuning', visible fixture) vs cool purple-blue dawn sky ('langit senja ungu' as pre-sunrise sky + cool wash); morning mist; far field kampung with menara_air / tower_bts / baliho silhouettes",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Kertas ritual set (poster_kertas 'RITUAL RAJAB???' paper + jadwal ronda + spidol pos ronda on the board — hero props, defineHeroProp kertas_ritual_rajab / papan_pos_ronda / spidol_pos_ronda)",
      "Papan baru set (poster_kertas 'RAJAB: BANYAKIN BAIK, KURANGIN NAKAL' — hero prop, defineHeroProp papan_baru_rajab, appears beat 11)",
      "Daftar ritual scroll (2D-welded HeldProp paper scroll in toon.ts — L019, NOT a 3D socket prop)",
      "Lapak sayur set (vegetable cart + kurma prop — SitePlan signature, defineHeroProp lapak_sayur_keliling)",
      "Portal satpam set (arched gate over the road — SitePlan signature, defineHeroProp portal_satpam)",
      "Papan iuran warga set (dues board on the west fence — SitePlan signature, defineHeroProp papan_iuran_warga)",
      "Kalender dalil set (12-month calendar rig + rotating golden ring + ayat board — Dalil Cutaway rig for qa_edu_cutaway)",
      "Rumah Pak RT set (pelana house + terrace on the hero lot)",
    ],
    surpriseDevices: ["dutch_action_snap_punch", "golden_hour_long_shadows", "mystery_paper_macro_hook", "deadpan_list_gag", "dalil_calendar_cutaway", "wrong_guess_callback"],
    signStylesUsed: ["papan_kayu_cat", "poster_kertas", "papan_kapur"],
    roadZoningApplied: true,
  },
};
