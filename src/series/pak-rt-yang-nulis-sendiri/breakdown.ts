// Pak RT Yang Nulis Sendiri?! — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (take 3 FINAL, 111 aligner words / 107 script
// words, last word ends 53.29 s, 2.10 w/s; shot starts are
// round(word.s * 30), split lines cut at the phrase boundary — see
// story.ts header). Words start at f15 (0.50 s) — f0-f15 is the [gasps]
// tag audio over the S1 macro (no words in S1).
//
// JAWABAN MISTERI EP 1 — DIUNGKAP DI EPISODE INI: siapa yang nempelin
// kertas "RITUAL RAJAB"? PAK RT SENDIRI yang nulis waktu ketiduran di
// pos ronda malam sebelumnya, ngigau sambil nulis pakai spidol pos
// ronda. Petunjuk yang disebar di ep 1 dan dicocokkan di sini: (1)
// tulisan tangan di kertas SAMA PERSIS dengan coretan Pak RT di papan
// JADWAL RONDA 0,6 m di sebelahnya (S1/S2/S7 visual); (2) spidol yang
// dipakai = spidol pos ronda, tutupnya hilang (S7 visual); (3) N3
// mengatakannya eksplisit: "Semalam dia ketiduran di pos ronda."
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): pas bersih-bersih musala, Pak RT nemu kotak
// terkunci di loteng — berdebu, gembok tua berkarat, label pudar TIDAK
// terbaca. Jawaban musim: surat + checklist persiapan Ramadan dari
// generasi dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan
// (8 Feb 2027). JANGAN pakai lampion (user menolak 2026-12-08).
//
// kampung_pesantren_masjid + kampung_pinggir_rel (SitePlan v2, seed
// 725766, tag pak-rt-yang-nulis-sendiri) x fresh_green_daylight (pagi
// cerah, kabut pagi biru menipis): jalan lurus 58 m di kampung dekat
// pondok & masjid — layout "straight", hero lot RIGHT z=2.5 (musala),
// staging north, vista house (6, 0, -34) (off-centre), light pair warm
// "lampu gantung mushola" / cool "kabut pagi biru". Far field theme
// "kampung", landmarks baliho / minaret / cerobong. SATU pagi + SATU
// FLASHBACK semalam (S5-S7, night) di tengah episode — timeJump: true
// di beat 3 (lompatan terjadi di tengah beat, kata "Semalam"), beat 4
// (seluruhnya di dalam flashback) dan beat 5 (kembali ke pagi — G14
// [TIME_JUMP_UNMARKED] mengharuskan marker di shot S8 juga; catatan
// SCRIPT.md yang bilang kembali tidak perlu timeJump DIKOREKSI di sini
// karena gate yang menentukan).
//
// GEOMETRY — Fase 1 ESTIMASI dari SitePlan (street 58 m, alley 4.6 m,
// edges rel|houses): hero lot RIGHT x 2.3..8.8, z -0.6..5.6, lot centre
// [5.4, 0, 2.5]; carriageway |x| <= 2.3, z -29..29; pos ronda + papan
// pengumuman di ujung utara, bahu timur [4.0, -21.0]; meja ronda 1.7 m
// di selatan papan [3.5, -19.3] (clearance board-table 1.62 m);
// musala di lot kanan [5.4, 2.5]; jemuran sarung di bahu timur [-14.0].
// VERIFIKASI AKURAT MENUNGGU Fase 2 (replay createVillageStreet
// sungguhan + qa_world_audit).
//
// DALIL CUTAWAY (Fase 2 rig — desain di sini supaya gate
// qa_edu_cutaway lolos): diorama papan doa — teks doa "Allahumma barik
// lana fi Rajab wa Sya'ban wa ballighna Ramadan" + label status "DHAIF
// — kata para ulama" yang MENYALA BERGILIRAN (stepped state change
// pada material emissive — memenuhi [EDU_MECHANISM_STATIC]) + nomor
// riwayat Musnad Ahmad 2346 / At-Thabrani Al-Ausath 3939 + backdrop
// musala >= 2 m + label >= 0,5 m font >= 40. TIDAK ADA otak/belt di
// rig ini (token terkait SKIP). Teks doa di layar HARUS cocok
// kata-per-kata dengan riset §4.3; narasi N8 hanya menyampaikan
// statusnya. "Harus dibaca tujuh kali" (N6) adalah KARANGAN Pak RT
// yang panik — bukan ajaran; N7 + N8 meluruskannya.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// kampung_pesantren_masjid + kampung_pinggir_rel (SitePlan v2, seed
// 725766): 4.6 m alley (|x| <= 2.3), straight 58 m, edges rel|houses,
// hero lot right x 2.3..8.8, z -0.6..5.6, lot centre [5.4, 0, 2.5],
// staging north, vista house (6, 0, -34).
// Pak RT stands at the board [3.0, -21.0] for the hook — 1.0 m west
// of the kertas [4.0, -21.0], so the S1 two-paper macro (target the
// MIDPOINT [3.85, 1.6, -21.3], camera [1.2, 1.77, -21.8], 2.70 m —
// S1 FIX Fase 2, 2026-12-09, see story.ts header) clears the
// 0.5 m G9 macro clearance AND the camera ray passes ~0.49 m from
// Pak RT's spot — no actor stands between the macro camera and the
// papers (L-035: Pak RT enters the frame in S2, never in S1 — during
// the 15-frame S1 macro he is stepping up to the board just out of
// frame, gasping as he reads). Speakers stand on the CUSTOMER side
// (road edge), never behind a table or cart.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [3.0, 0, -21.0];
export const PAK_RT_TIDUR: V3 = [3.0, 0, -19.3]; // Pak RT asleep at the ronda table (flashback S4-S6) — slumped over the table, marker in hand
export const PAK_RT_DENGAR: V3 = [2.8, 0, -17.5]; // Pak RT listening at Bu RT's terrace (beats 5-6) — road east edge, 1.7 m WEST of Bu RT (never the same spot as another actor)
export const BU_RT_BASE: V3 = [4.5, 0, -17.0]; // Bu RT on her east terrace
export const PAK_DARTO_BASE: V3 = [2.0, 0, -18.5]; // Pak Darto laughing visually (no line this episode) — road east edge, south of Pak RT
export const PAK_USTADZ_BASE: V3 = [1.0, 0, -22.5]; // Pak Ustadz stops on the road north (walks in from [1.0, -21.0] during S10, from the south toward the camera — R1 fix 2026-12-09)
export const PAPAN_POS_RONDA_POS: V3 = [4.0, 0, -21.0]; // pos ronda board, east shoulder north — faces WEST (toward the road)
export const KERTAS_RITUAL_POS: V3 = [4.0, 1.6, -21.0]; // "RITUAL RAJAB" paper pinned on the board's west face
export const JADWAL_RONDA_POS: V3 = [4.0, 1.6, -21.6]; // "JADWAL RONDA" in Pak RT's handwriting, pinned 0.6 m north of the kertas (CLUE 1) — 0.6 m clears the [CLEARANCE] 0.52 m paper-paper requirement. S1 FIX (Fase 2, 2026-12-09): was 0.7 m / z -21.7 — tightened so the S1 macro fits both papers (span 1.00 m, h/span 0.85) at the 2.70 m camera.
export const SPIDOL_POS: V3 = [3.2, 1.2, -20.5]; // pos ronda marker hanging on a long string from the board's west face, 0.8 m proud of the face, cap LOST (CLUE 1 — same marker that wrote the kertas; south end of the board, 0.8 m west so it does not merge with the kertas in the S3 wide camera [SILHOUETTE]; 0.8 m west clears the [CLEARANCE] 0.42 m paper-marker requirement)
export const MEJA_RONDA_POS: V3 = [3.5, 0, -19.3]; // small ronda table, 1.7 m south of the board (clears the [CLEARANCE] 1.62 m board-table requirement) — Pak RT sleeps on it in the flashback and finds the doa book on it in S9
export const MUSALA_POS: V3 = [5.4, 0, 2.5]; // Musala on the reserved right lot (centre) — front faces WEST toward the street
export const JEMURAN_SARUNG_POS: V3 = [4.6, 0, -14.0]; // jemuran sarung panjang (SitePlan signature) on the east shoulder — long sarong clothesline, reads in the S3/S7 wides
export const VISTA_HOUSE_POS: V3 = [6, 0, -34]; // vista house closing the north end (off-centre by design)
export const LAMPU_GANTUNG_POS: V3 = [5.0, 2.4, 2.5]; // warm hanging lamp on the musala front (warm half of the light pair)
export const PAK_RT_MUSALA: V3 = [0, 0, -1.0]; // Pak RT in the musala interior (LOCAL coords) — reading the doa calmly, then cleaning
export const RAK_SANDAL_POS: V3 = [2.5, 0, 1.5]; // rak sandal santri (SitePlan signature) in the musala interior (LOCAL coords)
export const KOTAK_LOTENG_POS: V3 = [0, 2.6, -3.0]; // locked wooden box in the musala attic (LOCAL coords — loft floor y 2.4, north end)
export const PAPAN_DOA_POS: V3 = [0, 0, -2.0]; // Dalil Cutaway diorama centre (isolated group, NOT street coordinates)

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_pesantren_rel",
    name: "Jalan Kampung Pesantren — Pos Ronda di Ujung Utara, Musala di Lot Kanan (Pagi Cerah)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.3, xMax: 2.3, zMin: -29, zMax: 29 },
      { id: "tanah_barat_rel", kind: "ground", topY: 0, xMin: -13, xMax: -2.3, zMin: -29, zMax: 29 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.3, xMax: 13, zMin: -29, zMax: 29 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -37, zMax: -29 },
      { id: "tanah_selatan", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: 29, zMax: 37 },
      { id: "lot_musala", kind: "terrace", topY: 0, xMin: 2.3, xMax: 8.5, zMin: -0.6, zMax: 5.6 },
    ],
    heroProps: [
      // Musala (SitePlan hero lot): pelana_genteng roof, plaster wall,
      // jendela_nako facade (house DNA from SITE_PLAN.md). Front faces
      // WEST toward the street; the hanging lamp hangs on its front
      // wall. The declared circle [5.4, 2.5] r 2.0 is the CLEARANCE
      // CORE — the real footprint is measured in Fase 2 and every prop
      // was placed against the lot terrace, west of the front wall, so
      // [DECK_OVERHANG] stays green.
      { id: "musala", role: "hero", kind: "house", x: 5.4, y: 0, z: 2.5, radius: 2.0, height: 6.5, explicitColor: "#e9dfca" },
      // Papan pos ronda: the mystery board. Wooden board (papan_kayu_cat)
      // on the east shoulder north, faces WEST. The kertas, the jadwal
      // and the spidol all hang on it (attached-to, L066).
      { id: "papan_pos_ronda", role: "hero", kind: "board", x: PAPAN_POS_RONDA_POS[0], y: 0, z: PAPAN_POS_RONDA_POS[2], radius: 0.8, height: 2.2, explicitColor: "#8a6a45" },
      // Kertas "RITUAL RAJAB": the hook prop. Paper sheet
      // (poster_kertas) pinned on the board's west face. The text MUST
      // read in pixels — verify via high-magnification glyph inspection
      // (L060: "RITUAL RAJAB" + the ritual list, NOT mirrored).
      // Attached to the board (L066 — exempt from [CLEARANCE] against
      // its carrier). S1 films it SIDE BY SIDE with the jadwal ronda
      // (same handwriting — the reveal depends on it).
      { id: "kertas_ritual_rajab", role: "hero", kind: "paper", x: KERTAS_RITUAL_POS[0], y: 1.6, z: KERTAS_RITUAL_POS[2], radius: 0.15, height: 0.4, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Jadwal ronda (CLUE 1): "JADWAL RONDA" in Pak RT's handwriting,
      // pinned 0.6 m north of the kertas on the same board — the camera
      // shows both handwritings side by side in S1/S2. Attached to the
      // board (L066). The handwriting MUST LOOK THE SAME as the kertas
      // (same hand — the reveal depends on it).
      { id: "jadwal_ronda", role: "hero", kind: "paper", x: JADWAL_RONDA_POS[0], y: 1.6, z: JADWAL_RONDA_POS[2], radius: 0.15, height: 0.4, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Spidol pos ronda: the clue marker (CLUE 1). Hangs on the board
      // with its cap LOST — the same marker that wrote the kertas.
      // Attached to the board (L066).
      { id: "spidol_pos_ronda", role: "hero", kind: "prop", x: SPIDOL_POS[0], y: 1.2, z: SPIDOL_POS[2], radius: 0.05, height: 0.2, explicitColor: "#1a1a1a", support: { relation: "attached-to", targetId: "papan_pos_ronda" } },
      // Meja ronda: small table 1.7 m south of the board — Pak RT
      // sleeps on it in the flashback (S4-S6) and finds the doa book
      // on it in S9. Real footprint x 2.9..4.1 — clear of the
      // carriageway (west edge 2.9 > 2.3). The doa book itself is NOT
      // a separate placed prop: it is a 2D-welded HeldProp (L019) once
      // picked up, and before that it is dressing ON the table (a
      // co-located prop would fail [CLEARANCE] against the table).
      { id: "meja_ronda", role: "hero", kind: "prop", x: MEJA_RONDA_POS[0], y: 0, z: MEJA_RONDA_POS[2], radius: 0.6, height: 0.8, explicitColor: "#674d31" },
      // Jemuran sarung panjang (SitePlan signature): long sarong
      // clothesline on the east shoulder, faces the road. Reads in the
      // S3/S8 wides. Real footprint x 4.0..5.2 — clear of the
      // carriageway.
      { id: "jemuran_sarung_panjang", role: "hero", kind: "prop", x: JEMURAN_SARUNG_POS[0], y: 0, z: JEMURAN_SARUNG_POS[2], radius: 1.2, height: 1.8, explicitColor: "#3c6b66" },
      // Pos jaga penjaga (SitePlan signature) is NOT a separate placed
      // prop here: the shelter roof CONTAINS the board + table, so any
      // clearance radius would overlap them ([CLEARANCE] cannot express
      // containment). It is built in world.ts (Fase 2) as a roof
      // structure over the board + table geometry above, and filmed in
      // S1/S2/S5-S7 — a signature nobody sees is not a signature.
      // (Removed from heroProps 2026-12-09 after qa_breakdown flagged
      // 8x [CLEARANCE] pos_jaga vs board/table/spidol/kursi.)
    ],
    ambientProps: [
      // Warm hanging lamp (warm half of the SitePlan light pair).
      // Hangs on the musala front (attached-to, L066). Still lit in
      // the early morning.
      { id: "lampu_gantung_mushola", role: "ambient", kind: "lantern", x: LAMPU_GANTUNG_POS[0], y: 2.4, z: LAMPU_GANTUNG_POS[2], radius: 0.15, height: 0.4, explicitColor: "#e8b64c", support: { relation: "attached-to", targetId: "musala" } },
      // [LIVED_IN_DENSITY]: 6 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot terrace or the east
      // ground, never on a sightline, never in the carriageway.
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: 2.9, y: 0, z: 0.5, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "kursi_kayu_pos", role: "ambient", kind: "chair", x: 4.8, y: 0, z: -19.0, radius: 0.3, height: 0.9, explicitColor: "#7a5a38" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: 3.6, y: 0, z: 4.8, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "bale_bambu", role: "ambient", kind: "prop", x: 3.0, y: 0, z: -10.0, radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: 6.0, y: 0, z: -18.0, radius: 0.7, height: 0.9, explicitColor: "#674d31" },
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: -3.6, y: 0, z: -16.0, radius: 0.7, height: 1.1, explicitColor: "#3e627a" },
    ],
    baseMaterialPalette: [
      { id: "aspal_pesantren", albedoHex: "#807e75", roughness: 0.86 },
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "kayu_papan", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "genteng_pelana", albedoHex: "#b56f3b", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Hero lot (musala) x 2.3..8.5, z -0.6..5.6 — the musala, hanging lamp and terrace props sit on it, never in the 4.6 m carriageway (|x| <= 2.3). Speakers stand at the lot edge [3.0, -21.0] (board) or on the road, never behind the board. The Fase 1 musala circle [5.4, 2.5] r 2.0 is the CLEARANCE CORE — the real footprint is measured in Fase 2; the pot [2.9, 0.5], trash can [3.6, 4.8] and bale [4.0, -12.0] all sit WEST of the front wall, clear of the body.",
      "Papan pos ronda [4.0, -21.0] stands on the east SHOULDER (x > 2.3), clear of the carriageway; Pak RT reads it from [3.0, -21.0] — 1.0 m west of the board, on the S2 camera ray but never blocking the paper (the S2 camera looks at him with the paper at the frame edge). S1 has NO actor in frame (L-035).",
      "Rel (railway) on the WEST edge (x < -2.3): an active rail embankment — no actor, prop or camera may stand on the track bed; the sepeda_onthel [-3.6, -16.0] sits on the west GROUND clear of the rails (hazardCorridors below).",
      "Meja ronda [3.5, -19.3] is a table on the east SHOULDER — its west edge (2.9) stays clear of the carriageway (|x| <= 2.3); Pak RT sleeps on its WEST side [3.0, -19.3] in the flashback, never behind the table from the S5/S6 cameras (cameras look from the south-west). The meja sits 1.7 m south of the board (clearance board-table 1.62 m) so the board props never merge with it in the S1/S2 cameras.",
      "Kertas 'RITUAL RAJAB' text MUST read in pixels (L060: high-magnification glyph inspection before stills) — a mirrored or unreadable paper kills the hook, the reveal AND the CTA. The paper is a poster_kertas signBoardTex, never a flipped canvas (repeat.x = 1). The jadwal ronda handwriting MUST LOOK THE SAME as the kertas (same hand — the S2 reveal depends on it).",
      "House side walls facing the street WAJIB have terrace/fence/carport detail (L033) — never a bare plaster side filling the frame. The east houses face WEST (detailed fronts toward the road); the S3/S7 wides show fronts, not blank sides.",
      "Pak Ustadz walks from [1.0, -21.0] to [1.0, -22.5] during S10 (walk, on screen) — the camera stands NORTH of him [1.0, -26.5] looking SOUTH, so he walks TOWARD the camera into his mark, face visible the whole shot; he never crosses the camera ray. (R1 fix 2026-12-09: the north-to-south walk showed only his back while speaking.) Pak RT moves from the ronda table (flashback) to Bu RT's terrace [2.8, -17.5] OFF-SCREEN during the S7->S8 dissolve (fakta-unik precedent: repositioning off-screen between shots, never a visible teleport mid-shot).",
      "Fresh green daylight + morning fog: the cool 'kabut pagi biru' source is the MORNING FOG (blue haze + cool wash) — NOT a second lamp that could be mistaken for the warm hanging lamp.",
      "Night flashback (S5-S7): the pos ronda lamp is the warm source (still lit at night); the cool source is moonlight. The flashback is a DIFFERENT TIME (semalam) — timeJump: true on shots S5 + S8 and beats 3 + 4 + 5 (G14).",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.3 },
      { id: "rel_kereta_barat", axis: "x", centerCoord: -3.5, halfWidth: 1.2 },
    ],
  },
  {
    // Musala interior — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates (built
    // Fase 2 via createPBRRoomShell, NOT a second SitePlan roll),
    // no street, no horizon ring, no second seed. scene label
    // "musala_interior" in story.ts; shots S14-S17 are the ONLY shots
    // that show it. biome "indoor_enclosed" exempts it from the
    // exterior hazardCorridors requirement.
    id: "musala_interior",
    name: "Musala Interior — Ruang Salat + Loteng (Pagi)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "lantai_musala", kind: "interior_floor", topY: 0, xMin: -4, xMax: 4, zMin: -4, zMax: 4 },
      { id: "loteng_musala", kind: "interior_floor", topY: 2.4, xMin: -2, xMax: 2, zMin: -4, zMax: -2 },
    ],
    heroProps: [
      // Rak sandal santri (SitePlan signature): sandal rack near the
      // musala entrance, reads in the S14/S15 interior shots.
      { id: "rak_sandal_santri", role: "hero", kind: "prop", x: RAK_SANDAL_POS[0], y: 0, z: RAK_SANDAL_POS[2], radius: 0.9, height: 1.2, explicitColor: "#674d31" },
      // Kotak loteng musala (SEASON MYSTERY): locked wooden box in
      // the attic — dusty, old rusty padlock, faded label that does
      // NOT read (deliberate — a clue, not an answer). The box is the
      // S16-S17 subject; its contents (letter + old Ramadan checklist)
      // are NOT shown and NOT revealed until the start of Ramadan.
      { id: "kotak_loteng_musala", role: "hero", kind: "prop", x: KOTAK_LOTENG_POS[0], y: 2.6, z: KOTAK_LOTENG_POS[2], radius: 0.5, height: 0.4, explicitColor: "#674d31" },
      // Mimbar kecil: the small pulpit at the north end of the prayer
      // hall — gives the interior its musala identity in the S15 wide.
      // Offset x 1.5 so it does NOT sit directly below the attic box
      // from the S14/S16 cameras ([SILHOUETTE] kotak & mimbar).
      { id: "mimbar_musala", role: "hero", kind: "prop", x: 1.5, y: 0, z: -3.5, radius: 0.6, height: 2.0, explicitColor: "#285741" },
    ],
    ambientProps: [
      // [LIVED_IN_DENSITY]: 6 real pieces — sajadah rows, cleaning
      // tools (the S15 bersih-bersih), books, interior lamp, fan.
      { id: "sajadah_barisan", role: "ambient", kind: "prop", x: 0, y: 0.02, z: -0.5, radius: 1.5, height: 0.05, explicitColor: "#3c6b66" },
      { id: "sapu_lidi", role: "ambient", kind: "prop", x: -2.2, y: 0, z: 0.0, radius: 0.15, height: 1.2, explicitColor: "#c9b458" },
      { id: "ember_air", role: "ambient", kind: "prop", x: 0.5, y: 0, z: 2.8, radius: 0.25, height: 0.35, explicitColor: "#505a64" },
      { id: "kitab_doa_rak", role: "ambient", kind: "prop", x: -2.5, y: 0.5, z: -2.5, radius: 0.5, height: 1.0, explicitColor: "#285741" },
      { id: "lampu_gantung_interior", role: "ambient", kind: "lantern", x: -2.0, y: 2.8, z: 1.5, radius: 0.2, height: 0.4, explicitColor: "#e8b64c" },
      { id: "kipas_angin", role: "ambient", kind: "prop", x: 2.8, y: 0, z: -2.8, radius: 0.3, height: 1.4, explicitColor: "#3e627a" },
    ],
    baseMaterialPalette: [
      { id: "lantai_musala", albedoHex: "#c9bfa5", roughness: 0.8 },
      { id: "dinding_musala", albedoHex: "#f2ecdf", roughness: 0.85 },
      { id: "kayu_mimbar", albedoHex: "#285741", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Interior is a per-shot .visible group with LOCAL coordinates (L090) — never co-visible with the street; the prayer hall and the attic are two zones of the SAME interior location (attic floor y 2.4, north end z -4..-2).",
      "Kotak label MUST NOT read (deliberate — the faded label is a clue, not the answer). If the label accidentally reads in stills, blur/fade it in world.ts.",
      "Pak RT climbs to the attic during the S15->S16 dissolve (off-screen) — never a visible teleport mid-shot. The S16 camera is raised to y 2.35 (was 1.2 low angle — the box was hidden behind the loft edge); the ladder must read in frame so the climb is believable.",
      "Rak sandal santri MUST read in S14/S15 (SitePlan signature — a signature nobody sees is not a signature).",
    ],
  },
  {
    // Dalil Cutaway diorama — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates, no street,
    // no horizon ring, no second seed. scene label "cutaway_doa" in
    // story.ts; the two cutaway shots (S12-S13) are the ONLY shots that
    // show it. biome "indoor_enclosed" exempts it from the exterior
    // hazardCorridors requirement.
    id: "cutaway_doa",
    name: "Dalil Cutaway — Papan Doa Rajab + Status DHAIF",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "diorama_floor", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Papan doa: the cutaway rig. A prayer board (2.4 m wide) at
      // diorama centre with the full doa text ("Allahumma barik lana
      // fi Rajab wa Sya'ban wa ballighna Ramadan") in large type.
      // Backdrop: a >= 2 m musala-gradient panel behind the board (no
      // void). All labels >= 0.5 m wide, fontSize >= 40 (title + doa
      // text + status + riwayat numbers). NO brain, NO belt (those
      // tokens SKIP).
      { id: "papan_doa", role: "hero", kind: "prop", x: 0, y: 0, z: -2.0, radius: 1.8, height: 2.4, explicitColor: "#2e4a6b" },
      // Label DHAIF: the status label EAST of the board ("DHAIF —
      // kata para ulama") that LIGHTS UP IN SEQUENCE during S12-S13
      // (stepped state change on the label material's
      // emissiveIntensity — satisfies [EDU_MECHANISM_STATIC]).
      // Attached to the board (L066).
      { id: "label_dhaif", role: "hero", kind: "prop", x: 1.8, y: 0.3, z: -1.9, radius: 0.9, height: 0.5, explicitColor: "#facc15", support: { relation: "attached-to", targetId: "papan_doa" } },
    ],
    ambientProps: [
      // Papan riwayat: the riwayat placard WEST of the board ("Musnad
      // Ahmad 2346, At-Thabrani Al-Ausath 3939") + the meaning line
      // ("Doa minta sampai ke Ramadan — boleh dibaca sebagai doa").
      // 1.8 m west of the board in XZ (clears the [CLEARANCE] 1.52 m
      // board-placard requirement). Attached to the board (L066).
      // Label >= 0.5 m wide, fontSize >= 40.
      { id: "papan_riwayat", role: "ambient", kind: "prop", x: -1.8, y: 0.3, z: -1.9, radius: 0.9, height: 0.5, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_doa" } },
    ],
    baseMaterialPalette: [
      { id: "papan_biru", albedoHex: "#2e4a6b", roughness: 0.7 },
      { id: "kertas_riwayat", albedoHex: "#f5efdc", roughness: 0.85 },
      { id: "emas_dhaif", albedoHex: "#facc15", roughness: 0.4 },
    ],
    hazardWatchlist: [
      "Cutaway labels MUST be >= 0.5 m wide with fontSize >= 40 ([EDU_LABEL_TOO_SMALL]) — the doa text, the DHAIF status and the riwayat numbers (Musnad Ahmad 2346, At-Thabrani Al-Ausath 3939) must read in pixels at 1080p.",
      "Cutaway rig MUST have a >= 2 m sky/backdrop panel ([EDU_VOID_BACKDROP]) — never a beige void.",
      "Cutaway update(t) MUST move a mechanism visibly ([EDU_MECHANISM_STATIC]): the DHAIF label lights up in sequence (stepped emissive change) AND the camera orbits the board. A static board fails the gate.",
      "Doa/hadits text on screen MUST match riset §4.3 kata-per-kata — never invent a riwayat number. If in doubt, drop the citation and keep the meaning only. NEVER present the doa as 'Nabi bersabda' without the dhaif qualification.",
    ],
  },
];

const DAYLIGHT = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const NIGHT_FLASHBACK = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MUSALA_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Dua Kertas, Tulisan Sama Persis?!", locationId: "jalan_pesantren_rel", mood: DAYLIGHT,
    camera: { pos: [1.2, 1.5, -18.6], look: [3.2, 1.45, -21.0], fov: 38, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1-S2): S1 macro DUA kertas berdampingan (kertas 'RITUAL RAJAB' + papan 'JADWAL RONDA', tulisan SAMA PERSIS) + teks layar 'TULISAN YANG SAMA' + overlay tipografi 'KAMPUNG RAMADHAN' (~0,5-1 dtk) + gasp Pak RT [gasps] (audio tag, tanpa kata, f0-f15); S2 Pak RT CU '[gasps] Tulisannya... sama persis kayak tulisan saya?!' (f15-f118, dia bicara). Beat camera = S2 CU (kamera dialog beat ini — S1 macro tidak punya aktor; L-035: Pak RT masuk frame di S2, bukan S1; ray macro S1 lewat 0,51 m dari posisinya).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_tulisan_sama" },
  },
  {
    id: 2, label: "Setup — Kemarin Kalian Nebak", locationId: "jalan_pesantren_rel", mood: DAYLIGHT,
    camera: { pos: [0.5, 1.8, -17.5], look: [3.0, 1.3, -21.0], fov: 52, roll: 0 },
    beatIntent: "SETUP 2-6 dtk (S3): narrator VO 'Kemarin kalian nebak siapa yang nempelin kertas ini.' (S3, wide pagi: Pak RT + papan + jemuran sarung) — Pak RT tetap menatap papan dengan muka kaget (state kaget_tulisan_sama dipertahankan dari beat 1).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_tulisan_sama" },
  },
  {
    id: 3, label: "Banyak yang Nebak Pak RT Sendiri — Bener!", locationId: "jalan_pesantren_rel", mood: DAYLIGHT,
    camera: { pos: [1.0, 1.6, -18.0], look: [3.0, 1.35, -21.0], fov: 44, roll: 0 },
    beatIntent: "REVEAL (S4-S5): narrator VO 'Jawabannya bikin Pak RT sendiri kaget.' (S4, medium Pak RT di papan) lalu 'Banyak yang nebak Pak RT sendiri — bener!' (S4) lalu 'Semalam dia ketiduran di pos ronda.' (S5) — kata 'Semalam' MEMICU flashback: S5 sudah MALAM (pos ronda gelap, Pak RT terlelap di meja ronda). timeJump: true karena lompatan waktu terjadi DI TENGAH beat ini.",
    timeJump: true,
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ungkap_jawaban" },
  },
  {
    id: 4, label: "Flashback — Ngigau Menulis Daftar Ritual", locationId: "jalan_pesantren_rel", mood: NIGHT_FLASHBACK,
    camera: { pos: [3.3, 1.45, -17.5], look: [3.25, 0.9, -19.3], fov: 44, roll: 0 }, // S6 FIX (Fase 2, 2026-12-09, pre-viz f472): camera due south so the head no longer blocks the hand/paper; fov 44 so the whole head stays in frame ([CAMERA_HEAD_CROP] at fov 40)
    beatIntent: "FLASHBACK semalam (S6-S7, night): Pak RT tertidur di meja ronda, ngigau sambil menulis — '[whispers] Puasa sepuluh hari... salat dua belas rakaat... jangan potong kuku...' S6 CU tangan menulis pakai spidol pos ronda (tutup hilang); S7 close-up kertas di meja + spidol — kertas yang SAMA dengan S1. timeJump: true (seluruh beat ini di dalam flashback).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TIDUR, isDialogue: true, headHeight: 1.0 }, // slumped asleep — head rests ~1.0 m, NOT the standing 1.45 m ([SPEAKER_FRAMING] MCU check)
    timeJump: true,
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tidur_ngigau_nulis" },
  },
  {
    id: 5, label: "Bu RT Ngakak — Dua Tuduhan Salah", locationId: "jalan_pesantren_rel", mood: DAYLIGHT,
    camera: { pos: [-0.5, 1.5, -14.5], look: [3.65, 1.42, -17.25], fov: 46, roll: 0 },
    beatIntent: "KEMBALI KE PAGI (S8): Bu RT (v3) '[laughs] Pak RT nuduh saya, nuduh Pak Darto — ternyata dia sendiri!' — two-shot Bu RT + Pak RT, Pak Darto tertawa visual di tepi frame. L-034 (DIHITUNG, bukan ditebak): kepala Bu RT [4.5, 1.4, -17.0] dan Pak RT [2.8, 1.45, -17.5] berjarak 1,77 m; dari kamera [-0.5, 1.5, -14.5] angular separation = 15,71°, jarak kamera→Bu RT 5,59 m (di bawah batas [SPEAKER_FRAMING] 5,8 m); horizontal FOV pada fov 46 = 2*atan(tan(23°)*1080/1920) = 26,86° — kedua wajah + lebar kepala (~5,4°) = ~21,1° < 26,86° ✓ muat dengan margin ~2,9° tiap sisi. timeJump: true (kembali ke masa kini — G14 mengharuskan marker di shot S8).",
    speakingActor: { id: "bu_rt", pos: BU_RT_BASE, isDialogue: true },
    timeJump: true,
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "malu_dituduh", bu_rt: "ngakak_nuduh", pak_darto: "ngakak" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_DENGAR }, { id: "pak_darto", pos: PAK_DARTO_BASE }],
  },
  {
    id: 6, label: "Nemu Doa — Dijadikan Password Ritual", locationId: "jalan_pesantren_rel", mood: DAYLIGHT,
    camera: { pos: [3.28, 1.4, -18.35], look: [3.03, 1.32, PAK_RT_BASE[2]], fov: 42, roll: 0 }, // CAMERA_ENTROPY fix (2026-12-09): speakerCloseShot u=0 pose
    beatIntent: "RE-HOOK ~25 dtk (S9): Pak RT menemukan buku doa kecil di meja ronda dan mengangkatnya, panik lagi: '[gasps] Nah! Ini ritualnya! Harus dibaca tujuh kali, kalau salah nggak sah!' — dia memperlakukan doa kayak password. 'Tujuh kali' adalah KARANGAN Pak RT yang panik, bukan ajaran — diluruskan N7+N8. (Buku doa = 2D-welded HeldProp, L019 — bukan placed 3D prop.)",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "panik_nemu_doa" },
  },
  {
    id: 7, label: "Pak Ustadz Datang — Doa Boleh Dibaca, Sanad Lemah", locationId: "jalan_pesantren_rel", mood: DAYLIGHT,
    camera: { pos: [0.5, 1.4, -26.4], look: [1.0, 1.15, -23.7], fov: 46, roll: 0 }, // CAMERA_ENTROPY fix (2026-12-09): followTrackShot u=0 pose, north-side offset preserves cross-axis
    beatIntent: "Pak Ustadz masuk dari selatan sambil ketawa (S10-S11): '[chuckles] Doa ini terkenal, isinya baik — boleh dibaca. Tapi sanadnya lemah.' S10 medium (dia jalan 1,5 m ke mark-nya sambil bicara, menghadap kamera; kamera utara melihat ke SELATAN — cross-axis); S11 CU lebih ketat (cut, size x2,58). Pak RT mendengarkan di tepi frame (mulut tertutup, dash).",
    speakingActor: { id: "pak_ustadz", pos: PAK_USTADZ_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_ustadz", pak_ustadz: "datang_ketawa" },
    actorMotions: [{ id: "pak_ustadz", mode: "walk", from: [1.0, 0, -21.0], to: PAK_USTADZ_BASE, durationSec: 3.8 }],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
  },
  {
    id: 8, label: "Dalil Cutaway — Doa Rajab Itu Dhaif", locationId: "cutaway_doa", mood: CUTAWAY_MOOD,
    camera: { pos: [0, 2.25, 0.6], look: [0, 1.65, -2.0], fov: 38, roll: 0 },
    beatIntent: "DALIL CUTAWAY (S12-S13, single_mid, mulai 70.7% runtime): narrator v2 tenang — 'Doa ini dhaif kata ulama — tapi isinya baik, jadi boleh dibaca.' Visual: papan doa dengan teks doa lengkap + label 'DHAIF — kata para ulama' MENYALA BERGILIRAN + placard riwayat (Musnad Ahmad 2346, At-Thabrani Al-Ausath 3939). NO science mechanism — this is a dalil visualisation (qa_edu_cutaway checked Fase 1: NOT a blocker).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
  },
  {
    id: 9, label: "Baca Doa Pelan-Pelan Bareng Warga", locationId: "musala_interior", mood: MUSALA_MOOD,
    camera: { pos: [0, 1.5, 1.5], look: [0, 1.2, -1.0], fov: 38, roll: 0 },
    beatIntent: "Musala interior (S14-S15): Pak RT baca doa pelan-pelan dengan tenang — 'Baik... saya baca pelan-pelan saja, bareng warga di musala.' S14 CU membaca (warga di sekeliling, rak sandal santri terbaca); S15 wide bersih-bersih (warga menyapu, ember, Pak RT ikut membersihkan).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_MUSALA, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "baca_doa_tenang" },
  },
  {
    id: 10, label: "Misteri Penutup — Kotak Terkunci di Loteng", locationId: "musala_interior", mood: MUSALA_MOOD,
    camera: { pos: [-0.4, 2.35, 0.5], look: [0, 2.6, -3.0], fov: 46, roll: 0 }, // CAMERA_ENTROPY fix (2026-12-09): parallaxRevealShot u=0 pose, slide ±0.4 m at y 2.35 (capped from ±0.6: box hidden at camera x +0.60, f1527; reads at +0.50, f1510). S16 FIX (Fase 2, 2026-12-09, pre-viz f1490): camera raised so the box clears the loft edge (was y 1.2 — box hidden behind the loft)
    beatIntent: "CLOSING MYSTERY + CTA (S16-S17): narrator — 'Pak RT nemu kotak terkunci di loteng musala. Isinya apa? Komen tebakan kalian!' S16 medium look-up: Pak RT di tangga loteng menatap kotak kayu berdebu bergembok tua; S17 CU kotak + teks layar 'KOTAK LOTENG MUSALA — ISINYA APA? KOMEN TEBAKAN KALIAN'. Misteri TIDAK diungkap di episode ini (jawaban musim: surat + checklist persiapan Ramadan generasi dulu, dibuka awal Ramadan).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "nemu_kotak" },
    requiredInFrameProps: ["kotak_loteng_musala"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Pak RT Yang Nulis Sendiri?!",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "kaget_tulisan_sama", toState: "ungkap_jawaban", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "ungkap_jawaban", toState: "tidur_ngigau_nulis", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "tidur_ngigau_nulis", toState: "malu_dituduh", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "malu_dituduh", toState: "panik_nemu_doa", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "panik_nemu_doa", toState: "dengar_ustadz", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "dengar_ustadz", toState: "baca_doa_tenang", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "baca_doa_tenang", toState: "nemu_kotak", triggerBeatId: 10 },
  ],
  propTimelines: [
    // The kertas stays pinned on the board the whole episode EXCEPT the
    // flashback (beats 3-4), where the SAME paper is on the meja ronda
    // being written — it is "parked" in both stagings (board vs table),
    // never absent: the mystery paper is the episode's through-line.
    // The doa book is a 2D-welded HeldProp (L019), not a placed prop,
    // so it has no timeline entry; the kotak appears only in beat 10
    // (the closing mystery). The pos jaga shelter is a world.ts
    // structure, not a placed prop (see heroProps note).
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kertas_ritual_rajab", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "jadwal_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "spidol_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "meja_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "jemuran_sarung_panjang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rak_sandal_santri", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kotak_loteng_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, b.id >= 10 ? "parked" : "absent"])) },
  ],
  worldContext: {
    settingType: "kampung_pesantren_masjid", // SitePlan v2 (seed 725766, tag pak-rt-yang-nulis-sendiri)
    villageArchetype: "kampung_pesantren_masjid",
    primaryTimeMood: "fresh_green_daylight",
    contextualStructures: [
      "kampung_pesantren_masjid + kampung_pinggir_rel straight street (4.6 m alley, 58 m; edges rel|houses; hero lot RIGHT z 2.5, staging north, vista house x 6 z -34; SitePlan v2 seed 725766)",
      "Musala on the reserved right lot (pelana_genteng roof, plaster wall, jendela_nako facade; hanging lamp still lit in the early morning)",
      "Pos ronda board on the east shoulder north (wooden board + 'RITUAL RAJAB' paper + jadwal ronda + hanging marker with lost cap + ronda table — the mystery set)",
      "Jemuran sarung panjang on the east shoulder + rak sandal santri in the musala interior + pos jaga penjaga shelter — the three SitePlan signatures",
      "Morning light: warm hanging lamp ('lampu gantung mushola', visible fixture) vs cool blue morning fog ('kabut pagi biru' as haze + cool wash); fresh green daylight; far field kampung with baliho / minaret / cerobong silhouettes; night flashback lit by the pos ronda lamp + moonlight",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Kertas ritual set (poster_kertas 'RITUAL RAJAB' paper + jadwal ronda + spidol pos ronda with lost cap on the board — hero props, defineHeroProp kertas_ritual_rajab / papan_pos_ronda / spidol_pos_ronda)",
      "Meja ronda set (small table at the board — hero prop, defineHeroProp meja_ronda; flashback sleep spot + doa book find spot)",
      "Buku doa set (small doa book — hero prop, defineHeroProp buku_doa_rajab; 2D-welded HeldProp once picked up, L019)",
      "Musala set (pelana house + hanging lamp + terrace on the hero lot — defineHeroProp musala)",
      "Jemuran sarung set (long sarong clothesline — SitePlan signature, defineHeroProp jemuran_sarung_panjang)",
      "Pos jaga set (guard-post shelter over the ronda table — SitePlan signature, built in world.ts as a roof structure over the board + table, NOT a clearance-checked prop — a shelter contains its board/table so [CLEARANCE] cannot express it)",
      "Rak sandal santri set (sandal rack in the musala interior — SitePlan signature, defineHeroProp rak_sandal_santri)",
      "Kotak loteng set (locked dusty wooden box + rusty padlock + faded unreadable label in the attic — hero prop, defineHeroProp kotak_loteng_musala; season mystery)",
      "Papan doa set (doa board + DHAIF status label + riwayat placard — Dalil Cutaway rig for qa_edu_cutaway)",
    ],
    surpriseDevices: ["dutch_action_snap_punch", "golden_hour_long_shadows", "mystery_paper_macro_hook", "sleepwriting_flashback_reveal", "password_doa_gag", "dalil_doa_cutaway", "attic_box_cliffhanger"],
    signStylesUsed: ["papan_kayu_cat", "poster_kertas", "papan_kapur"],
    roadZoningApplied: true,
  },
};
