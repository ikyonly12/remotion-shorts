// Kurma di Pintu Pak RT — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (take id_male_warm FINAL, restruktur Opsi A,
// 99 aligner words / 95 script words, last word ends 44.09 s, 2.26 w/s;
// shot starts are round(word.s * 30), split lines cut at the phrase
// boundary — see story.ts header). Words start at f11 (0.35 s) — f0-f11
// is the [gasps] tag audio over the S1 reveal (no words in S1's first 11f).
//
// JAWABAN MISTERI EP 3 — DIUNGKAP DI EPISODE INI: siapa yang mukul
// bedug jam 2 pagi? PAK SLAMET latihan tabuh bedug diam-diam tiap malam
// buat bangunin sahur pas Ramadan — dia malu ngaku, soalnya dulu
// ketukannya pernah diketawain warga berantakan. (Also recorded in
// SCRIPT.md, BLUEPRINT.md, story.ts, comms/muse.md.)
//
// JAWABAN MISTERI EP 4 — DIUNGKAP DI EPISODE 5, JANGAN DIUNGKAP DI
// EPISODE INI: siapa yang naruh kurma di pintu Pak RT? BUDI, anak
// 9 tahun, sedekah diam-diam dari uang jajannya.
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
// Petunjuk ep 4: kertas pembungkus kurma = SOBEKAN buku catatan lama
// + coretan "1. … 2. …" kayak potongan checklist.
//
// kampung_pinggir_hutan_kebun + kampung_pasar_tradisional (SitePlan v2,
// seed 660497, tag kurma-di-pintu-pak-rt) x teal_orange_cinema (subuh
// sodium_vapor_night → pagi god rays): jalan lurus 52 m di kampung
// pinggir kebun, tepi kebun — layout "straight", hero lot RIGHT z=-17
// (musala), staging north, vista house (-8, 0, -31) (off-centre), light
// pair warm "lampu minyak di saung" / cool "cahaya bulan di antara
// pohon". Far field theme "hutan_bukit", landmarks beringin /
// pohon_rimbun / tower_bts. SATU transisi cahaya subuh → pagi, DITANDAI
// cahaya (bukan timeJump): S1–S6 night, S7–S17 day. Dalil Cutaway
// adalah diorama (exempt dari time continuity — scene mengandung
// "cutaway").
//
// SITE PLAN RE-ROLL (world build, 2026-12-09 — lihat BLUEPRINT.md):
// roll pertama layout `bend` (bendAt +12,67, ujung selatan) TIDAK MUNGKIN
// difilmkan kamera story.ts yang terkunci (bendAt selalu positif untuk
// layout bend; tidak ada sampel kamera di side leg / look ke selatan
// sejauh itu) — re-roll sah `--avoid-layout bend,dead_end --force`:
// layout `straight`, staging `north`, seed/typologi/hero/vista/light
// pair/signatures TETAP SAMA (660497). Tidak ada hand-edit site.ts.
//
// GEOMETRY — MEASURED (replay createVillageStreet + createModularBuilding,
// Box3, 2026-12-09 — BUKAN estimasi): street 52 m, alley 3.7 m
// (carriageway |x| <= 1.85, road surface x -2.75..2.75); hero lot anchor
// [5.2, 0, -17] rotY -PI/2, curbPos [2.5, 0, -17], terrace zone
// x 3.1..7.3, z -20.1..-13.9; musala body x 5.20..9.61, z -19.92..-14.08,
// y 0..3.55, roof to 5.08, front canopy x 3.67..4.85, y 2.29..2.54
// (sodium lamp hangs BELOW it, y 2.0); east houses b1 [4.00, -11.03]
// (box x 2.5..9.84, z -13.89..-8.17) and b2 [5.92, -4.27] (box
// x 4.84..11.4, z -7.55..-1.1); west edge is KEBUN (trees to ~10 m,
// box x -12.8..-1.72). Bedug di serambi [4.0, -21.0] — 0.58 m di utara
// dinding utara musala (z -20.42 setelah anchor digeser), serambi
// world-built memanjang ke utara menutupinya.
// Pintu rumah Pak RT [0.5, -8.0] adalah teras depan + daun pintu yang
// MENJOROK dari deret rumah timur (b1) ke tepi jalan — posisi ini
// DIKUNCI story.ts (DOOR_POS / PAK_RT_DOOR / semua kamera S4–S17 +
// DOF stops); world.ts membangun set piece teras + pintu DI SANA
// (bukan memindah pintu ke dinding b1 — itu akan mengeluarkan pintu
// dari semua frame terkunci). Teras: x -0.3..2.75, z -9.4..-6.6, top
// y 0.02 (apron beton tipis di atas permukaan jalan y 0.01 — bukan
// bangunan di tengah jalan: tidak ada collider role "building", badan
// rumah b1 tetap bersih dari ROW). Anak tangga pintu [0.5, 0.15, -8.3]
// adalah batu pijakan 0.15 m di depan pintu — bungkusan duduk DI
// ATASNYA (y 0.15).
//
// MUSALA ANCHOR DIGESER 0,5 m (world-build call, terukur): lot anchor
// [5.2, -17] menaruh lis atap selatan musala (z -13.54) 0.35 m di dalam
// atap rumah b1 (z -13.89..-8.17) — dua atap akan bersinggungan.
// Anchor [5.2, -17.5]: body z -20.42..-14.58, lis atap selatan z -14.04
// (celah 0.15 m dari b1) — badan musala 0.32 m di utara tepi lot
// (seperti preseden ep 3: bedug 0.4 m di utara tepi lot). Breakdown +
// world.ts memakai [5.2, -17.5] yang SAMA.
//
// S1 RISIKO FRAMING (dihitung, bukan ditebak — lihat BLUEPRINT.md):
// kamera S1 [1.2, 1.5, -18.6] hanya 0.89 m dari Pak Slamet [2.0, -19.0]
// — kepala Slamet (±0.25 m = ±15.7°) berisiko terpotong di tepi kanan
// frame (half-FOV horizontal 12.80°, kepala di +8.13° off-axis).
// story.ts terkunci — world build TIDAK BOLEH menggeser aktor/kamera
// diam-diam. VERIFIKASI di pre-viz S1; keputusan koordinator bila
// terbukti (geser kamera S1 di story.ts / terima S1 ketat).
// S3 two-shot (L-034 DIHITUNG): separasi 3.42° vs horizontal half-FOV
// 13.43° — kedua wajah muat dengan margin ~11°.
// S17 REPOSISI: Pak RT kembali dari [0.5, -10.0] (ujung walk S15/S16)
// ke pintu [0.5, -8.0] OFF-SCREEN selama dissolve S16→S17 (fakta-unik
// precedent) — S17 mengunci look ke Pak RT di pintu.
//
// GARAM + KOTAK (jujur, bukan hilang): lelucon garam (L4) DIPOTONG di
// restruktur Opsi A — garam_hantu TIDAK TAMPIL di episode ini (tidak
// dibangun; prop yang tak pernah terlihat akan gagal
// [PROP_NEVER_VISIBLE]). Kotak loteng musala HANYA disebut di CTA —
// TIDAK dibangun ulang di episode ini (per tugas Fase 2).
//
// DALIL CUTAWAY (rig — desain di sini supaya gate qa_edu_cutaway
// lolos; dibangun worker cutaway paralel di cutaway.ts):
// diorama tangan memberi sedekah dalam gelap + payung naungan
// (7 golongan) + label "HR BUKHARI 1423 · MUSLIM 1031" + "SEDEKAH
// DIAM-DIAM" — narasi N8 memparafrase hadits shahih (HR Bukhari 1423,
// Muslim 1031) dengan akurat + atribusi "Nabi bersabda" — BENAR.
// Label >= 0,5 m, font >= 40, backdrop >= 2 m, mekanisme HARUS
// bergerak (tangan/payung/cahaya bergiliran —
// [EDU_MECHANISM_STATIC]). TIDAK ADA otak/belt di rig ini.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  BEDUG_POS,
  BUNGKUS_POS,
  PAK_RT_BASE,
  PAK_RT_DOOR,
  PAK_SLAMET_BASE,
  PAPAN_SEDEKAH_POS,
} from "./story";

// Re-exported so the world audit can corroborate the declared bedug
// position (the bedug group in world.ts is placed from BEDUG_POS);
// BEDUG_POS itself is the single source of truth in story.ts.
export { BEDUG_POS };

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// kampung_pinggir_hutan_kebun + kampung_pasar_tradisional (SitePlan v2,
// seed 660497): 3.7 m alley (|x| <= 1.85), straight 52 m, edges
// kebun|houses, hero lot right x 3.1..7.3, z -20.1..-13.9, lot centre
// [5.2, 0, -17], staging north, vista house (-8, 0, -31).
// Bedug stands in the serambi at the lot's north edge [4.0, -21.0] —
// 0.58 m north of the musala body, covered by the world-built serambi
// roof. Pak RT + Pak Slamet stand on the lot forecourt; the door set
// (terrace + door leaf) juts from the b1 house row to the road edge at
// [0.5, -8.0]. Speakers stand on the terrace / forecourt / road edge,
// never behind a table or cart.
// ---------------------------------------------------------------------------
export const MUSALA_POS: V3 = [5.2, 0, -17.5]; // Musala LOT ANCHOR (measured replay, createVillageStreet heroLots + createModularBuilding Box3 — world.ts places the building HERE, literal, rotY -PI/2; front faces WEST toward the street). MEASURED body: x 5.20..9.61, z -20.42..-14.58, y 0..3.55; roof to 5.08; front canopy x 3.67..4.85, y 2.29..2.54, z -20.54..-14.46 (sodium lamp hangs BELOW it, y 2.0). Anchor shifted 0.5 m north of the lot anchor [5.2, -17] so the south roof eave (z -14.04) clears house b1 (z -13.89..-8.17) — see header.
export const MUSALA_CENTRE: V3 = [7.4, 0, -17.5]; // Musala VISUAL CENTRE (body x 5.20..9.61 -> centre 7.4) — for world.ts (dome / serambi placement); the heroProps entry uses the ANCHOR (see musala comment) because the gates model a house by its anchor point.
export const PINTU_POS: V3 = [0.5, 0, -8.0]; // Pintu rumah Pak RT (door set piece — terrace + front wall + door leaf, world-built at the story.ts DOOR_POS; front wall plane x ~1.0, door leaf hinged at the north jamb, opens INWARD (east) during S4 — the bungkus [0.5, -8.3] sits 0.52 m from the north hinge, inside the 0.88 m outward swing arc, so an outward swing would sweep through the bundle).
export const TERAS_PINTU_POS: V3 = [1.2, 0, -8.0]; // Teras pintu centre (apron x -0.3..2.75, z -9.4..-6.6, top y 0.02).
export const ANAK_TANGGA_POS: V3 = [0.5, 0.15, -8.3]; // Doorstep stone (0.15 m) at the door — the bungkus sits ON it (BUNGKUS_POS, story.ts).
export const TEPUNG_POS: V3 = [0.5, 0, -8.3]; // Flour spread + small footprints on the doorstep/apron in front of the door (S9/S10/S11 macro target [0.5, 0.2, -8.3]).
export const SOBEKAN_POS: V3 = [0.5, 1.2, -8.0]; // Torn checklist scrap held by Pak RT at chest height (S14 macro target; 3D prop visible ONLY in S14, 2D HeldProp in S15–S17 — ep3 hp_cctv precedent).
export const BU_RT_POS: V3 = [0, 0, -8.0]; // Bu RT at the door (montase interogasi S7 + CU S8).
export const PAK_DARTO_POS: V3 = [1.35, 0, -5.5]; // Pak Darto (montase interogasi S7, non-speaking). MOVED 2026-12-10 (2nd move): [-0.15, -7.3] was HIDDEN behind Bu RT [0, -8] — qa_occlusion O2 [HERO_OCCLUSION] 5/5 (same sightline from the north camera, 0.15 m lateral). The WEST side is unfilmable in S7 (Bu RT sits on every west sightline), so Darto goes EAST, far end of the walk: [1.35, -5.5] is in frame throughout S7 (right edge, 1.35 vs frame edge 1.49 at u=0), 0.85 m east of Pak RT's walk start, on the road (groundY 0). His sightline clears Pak RT's east shoulder by ≥0.13 m at the closest pass (f552) — verified by qa_occlusion re-run, not by hand math alone.
export const MBAK_RINI_POS: V3 = [1.45, 0, -7.5]; // Mbak Rini (montase interogasi S7, non-speaking). MOVED 2026-12-10 by prebuild_probe Check 1: [1.6, -7.0] was 25.2° off-axis at u=0 — out of frame; [1.45, -7.5] enters the frame at u≈0.8 (12.6° off-axis at u=1, right edge) and clears the door-wall face (x 1.15) by 0.075 m with a 0.45 m shoulder width. On the door terrace (groundY 0.02).
export const PAK_RT_WALK_END: V3 = [0.5, 0, -10.0]; // Pak RT's walk end (S15 walk + S16 medium — he stops here and looks north to the musala; returns to the door off-screen during the S16→S17 dissolve).
export const SAUNG_POS: V3 = [4.6, 0, -23.5]; // Saung istirahat kebun (SitePlan signature) in the north yard — reads in the S2/S3 wides (the only filmable zone for a west-edge typology signature; see header).
export const TEPLOK_POS: V3 = [4.6, 1.9, -23.5]; // Lampu teplok gantung (SitePlan signature) hanging in the saung — the warm half of the rolled light pair ("lampu minyak di saung").
export const GEROBAK_POS: V3 = [2.6, 0, -22.2]; // Gerobak dorong parkir (SitePlan signature) in the north yard — reads in the S2/S3 wides. MOVED 2026-12-10: [3.4, -22.0] was 1.41 m from the bedug [4.0, -21.0] (r 0.55 + r 0.75 + 0.22 = 1.52) and 1.84 m from the saung [4.6, -23.5] (r 1.1 + 0.75 + 0.22 = 2.07) — qa_breakdown CLEARANCE; [2.6, -22.2] clears both (1.84 / 2.39 m) and stays in the S2/S3 wides (verify pre-viz S2/S3).
export const LAMPU_SODIUM_POS: V3 = [4.8, 2.0, -17.5]; // Sodium lamp on the musala front (warm half of the night look — sodium orange, NOT a morning hanging lamp; hangs BELOW the canopy slab y 2.29).
export const VISTA_HOUSE_POS: V3 = [-8, 0, -31]; // Vista house closing the north end (off-centre by design).
export const PAPAN_SEDEKAH_CENTER: V3 = [PAPAN_SEDEKAH_POS[0], 0, PAPAN_SEDEKAH_POS[2]]; // Dalil Cutaway diorama centre (isolated group, NOT street coordinates).
export const POT_BUNGA_POS: V3 = [2.6, 0, -13.2]; // Terracotta pot + plant on the east shoulder south of the lot.
export const TONG_SAMPAH_POS: V3 = [2.4, 0, -20.6]; // Grey metal bin north of the lot. MOVED 2026-12-10: [3.3, -21.8] was 0.58 m from the gerobak [3.4, -22.0] (r 0.75 + r 0.2 + 0.22 = 1.17) — qa_breakdown CLEARANCE; [2.4, -20.6] clears the gerobak (1.61 m), the bedug (1.65 m) and the saung (3.64 m).
export const BALE_BAMBU_POS: V3 = [2.7, 0, -11.8]; // Bamboo daybed on the east shoulder.
export const TUMPUKAN_KAYU_POS: V3 = [4.9, 0, -12.6]; // Firewood stack on the east ground.
export const SEPEDA_POS: V3 = [-3.4, 0, -14.0]; // Bicycle leaning at the kebun edge (west).
export const JEMURAN_POS: V3 = [5.6, 0, -6.2]; // Clothesline in the b2 yard (east ground).
export const AYAM_1_POS: V3 = [-3.0, 0, -9.0]; // Chicken on the kebun edge (typology: ayam berkeliaran).
export const AYAM_2_POS: V3 = [-3.6, 0, -18.0]; // Chicken on the kebun edge north.
export const KESET_POS: V3 = [0.5, 0.02, -7.0]; // Doormat on the terrace in front of the door. MOVED 2026-12-10: [0.5, -7.6] overlapped the flour spread (0.70 m from tepung [0.5, -8.3], needs 1.17 m) and the bundle (0.70 m, needs 0.75 m) — qa_breakdown CLEARANCE; [0.5, -7.0] slides 0.6 m south on the OPEN apron (still a visible doormat in front of the door, on Pak RT's walk path — he steps over it, natural), clearing tepung (1.30 m), bungkus (1.30 m) and sobekan (1.00 m). NOT moved east of the front wall (x >= 2.0): that is INSIDE the dark room (front wall x 0.95..1.15, returns to x 2.0, back wall x 2.85) — a mat there would be invisible gate-gaming.
export const TEMPAYAN_POS: V3 = [1.9, 0, -9.0]; // Water jar on the terrace beside the door. DELIBERATELY NOT moved 2026-12-10: it fails HAZARD_ZONE by 0.075 m (x 1.9 < 1.85 + 0.25/2 = 1.975), but x >= 2.0 is INSIDE the dark room (front wall x 0.95..1.15, returns to x 2.0, back wall x 2.85) — moving it east to pass the gate would hide it where no camera can see it. The jar stays a visible doorstep prop; the HAZARD residual is structural (see the door-cluster note in the musala_malam/jalan_pagi headers).

export const LOCATIONS: LocationBible[] = [
  {
    id: "musala_malam",
    name: "Musala di Lot Kanan + Jalan Kampung — Pembuka Reveal Jam 2 Pagi (Malam)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "02:00",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.75, xMax: 2.75, zMin: -26, zMax: 26 },
      { id: "tanah_barat_kebun", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.75, zMin: -26, zMax: 26 },
      { id: "tanah_timur", kind: "ground", topY: -0.02, xMin: 2.75, xMax: 13, zMin: -26, zMax: 26 },
      { id: "tanah_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: -37, zMax: -26 },
      { id: "tanah_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: 26, zMax: 37 },
      { id: "lot_musala", kind: "terrace", topY: 0, xMin: 3.1, xMax: 7.3, zMin: -20.1, zMax: -13.9 },
    ],
    heroProps: [
      // Musala (SitePlan hero lot): miring_tunggal roof, plaster wall,
      // kios facade (house DNA from SITE_PLAN.md). Front faces WEST
      // toward the street; the sodium lamp hangs on its front wall;
      // the serambi (world-built) extends north to cover the bedug.
      // Declared at the LOT ANCHOR (MUSALA_POS [5.2, -17.5], measured
      // — 0.5 m north of the lot anchor so the south roof eave clears
      // house b1; see header).
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.0, height: 6.5, explicitColor: "#e9dfca" },
      // Bedug musala: the hook prop. Big drum on its stand in the
      // serambi, drum-face centre at y 1.2 (BEDUG_POS, story.ts).
      // Declared y 0 / height 1.8 = the whole stand + drum; the
      // pemukul (beater) is a 2D-welded HeldProp in Pak Slamet's hand
      // (L019) — NEVER a separate 3D prop (ep3 precedent: "the mallet
      // is part of the bedug group — never a separate prop"; here
      // Slamet HOLDS it, so there is no 3D mallet at all — a hanging
      // 3D mallet next to the held 2D one would be two mallets in S1).
      { id: "bedug_musala", role: "hero", kind: "prop", x: BEDUG_POS[0], y: 0, z: BEDUG_POS[2], radius: 0.55, height: 1.8, explicitColor: "#7a4a28" }, // radius 0.55 (2026-12-10): the real drum is 1.1 m wide (world.ts) — 0.6 overstated it.
      // Saung istirahat kebun (SitePlan signature): bamboo rest hut
      // in the north yard — reads in the S2/S3 wides (the west kebun
      // edge itself is never filmed by the locked cameras; the north
      // yard is the only filmable signature zone — see header).
      { id: "saung_istirahat_kebun", role: "hero", kind: "prop", x: SAUNG_POS[0], y: 0, z: SAUNG_POS[2], radius: 1.1, height: 2.6, explicitColor: "#c9b458" }, // radius 1.1 (2026-12-10): the real hut is 2.2 m wide (roof, world.ts) — 1.4 overstated it.
      // Lampu teplok gantung (SitePlan signature): oil lamp hanging
      // in the saung — the WARM half of the rolled light pair ("lampu
      // minyak di saung"). Attached to the saung (L066).
      { id: "lampu_teplok_gantung", role: "hero", kind: "lantern", x: TEPLOK_POS[0], y: 1.9, z: TEPLOK_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ffb35c", support: { relation: "attached-to", targetId: "saung_istirahat_kebun" } },
      // Gerobak dorong parkir (SitePlan signature): wooden pushcart
      // parked in the north yard — reads in the S2/S3 wides.
      { id: "gerobak_dorong_parkir", role: "hero", kind: "prop", x: GEROBAK_POS[0], y: 0, z: GEROBAK_POS[2], radius: 0.75, height: 1.2, explicitColor: "#8a5a34" }, // radius 0.75 (2026-12-10): the real cart is 1.5 m long (world.ts) — 0.9 overstated it.
    ],
    ambientProps: [
      // Sodium lamp (warm half of the NIGHT look — sodium orange
      // #ff9a3c, the look's dominant light). Hangs below the musala
      // canopy (attached-to, L066). Lit all night — it IS the night.
      // Declared y 2.0 (a fixture at 2.4 would embed in the canopy
      // slab y 2.29..2.54 — ep2/ep3 measured lesson).
      { id: "lampu_sodium_musala", role: "ambient", kind: "lantern", x: LAMPU_SODIUM_POS[0], y: 2.0, z: LAMPU_SODIUM_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ff9a3c", support: { relation: "attached-to", targetId: "musala" } },
      // [LIVED_IN_DENSITY]: 8 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot terrace, the east
      // ground or the kebun edge, never on a sightline, never in the
      // carriageway.
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: POT_BUNGA_POS[0], y: 0, z: POT_BUNGA_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: TONG_SAMPAH_POS[0], y: 0, z: TONG_SAMPAH_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "bale_bambu", role: "ambient", kind: "prop", x: BALE_BAMBU_POS[0], y: 0, z: BALE_BAMBU_POS[2], radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: TUMPUKAN_KAYU_POS[0], y: 0, z: TUMPUKAN_KAYU_POS[2], radius: 0.7, height: 0.9, explicitColor: "#674d31" },
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: SEPEDA_POS[0], y: 0, z: SEPEDA_POS[2], radius: 0.7, height: 1.1, explicitColor: "#3e627a" },
      { id: "jemuran_baju", role: "ambient", kind: "prop", x: JEMURAN_POS[0], y: 0, z: JEMURAN_POS[2], radius: 1.0, height: 1.8, explicitColor: "#3c6b66" },
      { id: "ayam_kebun_1", role: "ambient", kind: "prop", x: AYAM_1_POS[0], y: 0, z: AYAM_1_POS[2], radius: 0.2, height: 0.35, explicitColor: "#a85f42" },
      { id: "ayam_kebun_2", role: "ambient", kind: "prop", x: AYAM_2_POS[0], y: 0, z: AYAM_2_POS[2], radius: 0.2, height: 0.35, explicitColor: "#e8e2d2" },
    ],
    baseMaterialPalette: [
      { id: "jalan_beton_lumut", albedoHex: "#888577", roughness: 0.86 },
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "kayu_bedug", albedoHex: "#7a4a28", roughness: 0.88 },
      { id: "genteng_musala", albedoHex: "#864630", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Hero lot (musala) x 3.1..7.3, z -20.1..-13.9 (terrace terukur) — the musala, sodium lamp and terrace props sit on it, never in the 3.7 m carriageway (|x| <= 1.85). Speakers stand at the lot forecourt [3.0, -20.0] / [2.0, -19.0] or on the road, never behind the bedug. The musala circle is the LOT ANCHOR [5.2, -17.5] r 2.0 (measured body x 5.20..9.61, z -20.42..-14.58, visual centre [7.4, -17.5]); the pot [2.6, -13.2], bin [3.3, -21.8] and bale [2.7, -11.8] all sit WEST of the front wall, clear of the body.",
      "Bedug [4.0, -21.0] stands 0.58 m NORTH of the musala body (z -20.42) — the world-built serambi roof MUST extend north to cover it, or the bedug reads as standing in the street, not 'di serambi'. The S1 two-shot (camera [-0.5, 1.5, -19.0] fov 54, diperbaiki 2026-12-10) must have a clear ray to the bedug face: no actor, no saung post, no yard prop between camera and bedug.",
      "S1 FRAMING — DIPERBAIKI 2026-12-10 (L-034 DIHITUNG, bukan tebak): kamera lama [1.2, 1.5, -18.6] fov 44 hanya 0.89 m dari Slamet — kepala ±15.7° vs half-FOV 12.8° (pre-viz pv_60: satu wajah raksasa memenuhi frame). Kamera baru [-0.5, 1.5, -19.0] fov 54: separasi angular kedua kepala 15.9°, wajah RT 13% / Slamet 20% tinggi frame, bedug center ndc 0.93 — verifikasi pre-viz S1 baru.",
      "Saung [4.6, -23.5] + gerobak [2.6, -22.2] are in the north yard — clear of the musala body (x >= 5.2) and of the bedug stand [4.0, -21.0] (gerobak 1.84 m from the bedug, 2.39 m from the saung — dipindah 2026-12-10, posisi lama [3.4, -22.0] melanggar CLEARANCE); the serambi roof extension (x 3.67..4.85, y 2.29..2.54) passes ABOVE the gerobak (height 1.2 m) with clearance.",
      "West edge is KEBUN (x < -2.75): dense banana/cassava/bamboo, trees to ~10 m — no actor, prop or camera may stand IN the kebun planting; the sepeda_onthel [-3.4, -14.0] and the chickens sit on the west GROUND strip at the kebun edge, clear of the planting (hazardCorridors below list only the carriageway).",
      "Sodium-vapor night: the WARM sodium lamp + Pak RT's flashlight are the key lights; the COOL source is moonlight through the trees + night fog (blue wash, NOT a second lamp). MALAM HARUS TETAP TERBACA — faces must never become dark blobs (residual ep 2 S16): the sodium lamp at [4.8, 2.0, -17.5] + the flashlight HeldProp + the teplok lamp in the saung keep every speaking face lit; verify at pre-viz S1/S2/S3.",
      "S3 two-shot (L-034, DIHITUNG bukan ditebak): kepala Pak Slamet [2.0, 1.42, -19.0] dan Pak RT [3.0, 1.45, -20.0] berjarak 1,41 m; dari kamera [-0.5, 1.5, -14.5] angular separation = 3,42°, jarak kamera→Slamet 5,15 m; horizontal FOV pada fov 46 = 26,84° — kedua wajah + lebar kepala (~2,7° + ~2,1°) = ~8,2° < 26,84° ✓ muat dengan margin ~11° tiap sisi — VERIFIKASI di pre-viz S3: wajah Pak RT jangan sampai tertutup bahu Slamet.",
      "House side walls facing the street WAJIB have terrace/fence/carport detail (L033) — never a bare plaster side filling the frame. The east houses face WEST (detailed fronts toward the road); the S3 wide shows fronts, not blank sides.",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.85 },
    ],
  },
  {
    // Rumah Pak RT + jalan kampung subuh→pagi — the SAME rolled site
    // as "musala_malam" (ONE SitePlan, NOT a second roll), at a later
    // time (05:30 → 06:30). The surfaces are the same street + the
    // door terrace; the heroProps are the door set + the morning
    // clues. The musala stays declared (Pak RT looks north toward it
    // in S16, though the musala body itself is out of the S16 frame —
    // see the S16 hazardWatchlist note).
    id: "jalan_pagi",
    name: "Rumah Pak RT + Jalan Kampung — Misteri Kurma Subuh ke Pagi",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "05:30",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.75, xMax: 2.75, zMin: -26, zMax: 26 },
      { id: "tanah_barat_kebun", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.75, zMin: -26, zMax: 26 },
      { id: "tanah_timur", kind: "ground", topY: -0.02, xMin: 2.75, xMax: 13, zMin: -26, zMax: 26 },
      { id: "tanah_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: -37, zMax: -26 },
      { id: "tanah_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: 26, zMax: 37 },
      { id: "lot_musala", kind: "terrace", topY: 0, xMin: 3.1, xMax: 7.3, zMin: -20.1, zMax: -13.9 },
      { id: "teras_pintu", kind: "terrace", topY: 0.02, xMin: -0.3, xMax: 2.75, zMin: -9.4, zMax: -6.6 },
    ],
    heroProps: [
      // Musala (same building as in "musala_malam" — the same site,
      // later time; Pak RT looks north toward it in S16). Declared at the
      // same anchor so the two locations agree.
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.0, height: 6.5, explicitColor: "#e9dfca" },
      // Pintu rumah Pak RT (door set piece): terrace + front wall +
      // door leaf at the story.ts DOOR_POS. The front wall plane is
      // x ~1.0 with the door leaf hinged, opening westward during S4
      // (the leaf swings out toward the road, toward the camera).
      // Kind "house" (like ep3's musala) — the set piece is a house
      // front, NOT furniture/plant, so no keep-out rule applies; it
      // carries NO building collider (the house BODY b1 stays clear
      // of the ROW — see header).
      { id: "pintu_rumah_pak_rt", role: "hero", kind: "house", x: PINTU_POS[0], y: 0, z: PINTU_POS[2], radius: 1.5, height: 3.0, explicitColor: "#cfc1a0" },
      // Bungkusan kurma (CLUE 0 — the mystery object): paper-wrapped
      // bundle on the doorstep stone — 3 dates + the "BUAT PAK RT"
      // paper + colourful raffia string. The S5/S10/S11 macro target
      // [0.5, 0.15, -8.3] is the bundle top (doorstep y 0.15).
      { id: "bungkus_kurma", role: "hero", kind: "prop", x: BUNGKUS_POS[0], y: 0.15, z: BUNGKUS_POS[2], radius: 0.18, height: 0.25, explicitColor: "#b59f88", support: { relation: "on-top-of", targetId: "tepung_jejak" } }, // radius 0.18 (2026-12-10): the real bundle is 0.35 x 0.25 m (world.ts) — 0.25 overstated it. Support TRUE: the bundle sits ON the flour spread on the doorstep stone.
      // Tepung + jejak kaki kecil (CLUE 1+2): white flour spread on
      // the doorstep/apron + small child footprints in it. Flat
      // (height 0.05) on the terrace — the S9/S10/S11 macro target
      // [0.5, 0.2, -8.3] is just above it.
      { id: "tepung_jejak", role: "hero", kind: "prop", x: TEPUNG_POS[0], y: 0, z: TEPUNG_POS[2], radius: 0.6, height: 0.05, explicitColor: "#f5f0e6", support: { relation: "inside", targetId: "pintu_rumah_pak_rt" } }, // radius 0.6 kept: the patch (r 0.3) + the footprint trail to z -7.55. Support TRUE: the flour is spread ON the door set's terrace, contained by it.
      // Sobekan checklist lama (SEASON CLUE): torn old paper scrap
      // with the partial checklist "1. … 2. …" in aged handwriting.
      // 3D prop visible ONLY in S14 (the macro); in S15–S17 Pak RT
      // holds a 2D-welded HeldProp paper instead (ep3 hp_cctv
      // precedent — never two papers co-visible).
      { id: "sobekan_checklist", role: "hero", kind: "prop", x: SOBEKAN_POS[0], y: 1.2, z: SOBEKAN_POS[2], radius: 0.2, height: 0.3, explicitColor: "#e8ddc0", support: { relation: "attached-to", targetId: "bungkus_kurma" } }, // Support TRUE: the scrap IS the bundle's wrapping paper (attached to it). NOTE: the schema allows ONE support per prop; the scrap is ALSO on the door face, so sobekan-pintu CLEARANCE cannot be exempted by the same field — structural residual, see header.
    ],
    ambientProps: [
      // Saung (same hut as in "musala_malam" — the same site, later
      // time). Declared here so the teplok lamp's support target
      // exists in THIS location (qa_breakdown SUPPORT_TARGET: the
      // target must be declared in the same location — 6 violations
      // before this declaration, 2026-12-10).
      { id: "saung_istirahat_kebun", role: "ambient", kind: "prop", x: SAUNG_POS[0], y: 0, z: SAUNG_POS[2], radius: 1.1, height: 2.6, explicitColor: "#c9b458" },
      // Sodium lamp stays on into the dawn (it IS the subuh light
      // until the sun takes over in S7); the teplok lamp in the saung
      // burns out by morning (its PointLight is off in day shots).
      { id: "lampu_sodium_musala", role: "ambient", kind: "lantern", x: LAMPU_SODIUM_POS[0], y: 2.0, z: LAMPU_SODIUM_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ff9a3c", support: { relation: "attached-to", targetId: "musala" } },
      { id: "lampu_teplok_gantung", role: "ambient", kind: "lantern", x: TEPLOK_POS[0], y: 1.9, z: TEPLOK_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ffb35c", support: { relation: "attached-to", targetId: "saung_istirahat_kebun" } },
      // The door terrace's own dressing: a doormat + a water jar by
      // the door (never on a sightline, never in the carriageway).
      // Both stand ON the door set's terrace — support "inside" the
      // pintu set piece (TRUE: the terrace is part of the door set).
      { id: "keset_pintu", role: "ambient", kind: "prop", x: KESET_POS[0], y: 0.02, z: KESET_POS[2], radius: 0.35, height: 0.03, explicitColor: "#8a3a4a", support: { relation: "inside", targetId: "pintu_rumah_pak_rt" } },
      { id: "tempayan_air_pintu", role: "ambient", kind: "prop", x: TEMPAYAN_POS[0], y: 0, z: TEMPAYAN_POS[2], radius: 0.25, height: 0.6, explicitColor: "#6e5233", support: { relation: "attached-to", targetId: "pintu_rumah_pak_rt" } }, // support "attached-to" (2026-12-10): the jar stands at the door set's edge (1.72 m from the pintu centre, within 1.5 + 0.25 + 0.2 = 1.95 m). "inside" was WRONG here — the gate's SUPPORT_INSIDE requires the centre within the carrier radius (1.5 m) and the jar sits 0.22 m outside the set's circle.
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: POT_BUNGA_POS[0], y: 0, z: POT_BUNGA_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "bale_bambu", role: "ambient", kind: "prop", x: BALE_BAMBU_POS[0], y: 0, z: BALE_BAMBU_POS[2], radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: TUMPUKAN_KAYU_POS[0], y: 0, z: TUMPUKAN_KAYU_POS[2], radius: 0.7, height: 0.9, explicitColor: "#674d31" },
      { id: "jemuran_baju", role: "ambient", kind: "prop", x: JEMURAN_POS[0], y: 0, z: JEMURAN_POS[2], radius: 1.0, height: 1.8, explicitColor: "#3c6b66" },
    ],
    baseMaterialPalette: [
      { id: "jalan_beton_lumut", albedoHex: "#888577", roughness: 0.86 },
      { id: "plaster_pintu", albedoHex: "#cfc1a0", roughness: 0.85 },
      { id: "kertas_bungkus", albedoHex: "#b59f88", roughness: 0.9 },
      { id: "tepung_putih", albedoHex: "#f5f0e6", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Pintu rumah Pak RT [0.5, -8.0] adalah teras + dinding depan yang menjorok dari deret rumah timur (b1) ke tepi jalan — DIKUNCI story.ts (DOOR_POS + semua kamera S4–S17 + DOF stops). Dinding depan (x ~1.0) + daun pintu TIDAK BOLEH menutupi Pak RT di S7/S15 (kamera follow-track melihat ke selatan, dinding ada di tepi kiri frame — verifikasi pre-viz S7/S15). Daun pintu berayun ke DALAM (timur) SELAMA S4 — bungkus [0.5, -8.3] duduk 0,52 m dari engsel utara, di dalam busur ayun 0,88 m ke barat, jadi ayunan ke luar akan menyapu bungkusan; Pak RT di [0.5, -8.0] berdiri di barat dinding, jauh dari busur ayun ke dalam — TIDAK bertabrakan.",
      "Bungkusan kurma [0.5, 0.15, -8.3] duduk di ATAS batu pijakan pintu (top y 0.15) — BUKAN melayang: [PROP_FLOATING] membaca pijakan yang sebenarnya. S5 macro (kamera [0.6, 0.5, -6.9]) TIDAK BOLEH ada aktor di antara kamera dan bungkusan (L-035) — Pak RT TIDAK di-stage di S5 (dia masuk lagi di S6).",
      "Tepung [0.5, -8.3] adalah hamparan DATAR (height 0.05) di atas teras — macro S10/S11 menunduk cukup curam (kamera S11 [−0.2, 1.7, −7.2], ~49° ke bawah) supaya jejak datar terbaca, bukan foreshorten jadi garis (pelajaran ep 3 S9).",
      "S7 follow-track: Pak RT jalan 2 m [0.5, -6.0]→[0.5, -8.0] KE ARAH kamera (kamera utara melihat ke SELATAN) — wajah terlihat penuh (pelajaran ep 2 S10: jangan film pembicara yang jalan dari belakang). Bu RT [0, -8.0] (tengah, dekat kamera) + Pak Darto [1.35, -5.5] (kanan jauh, di jalan) + Mbak Rini [1.45, -7.5] (kanan dekat, masuk frame u≈0.8) mengapit jalur jalannya — mereka di LATAR, tidak menutupi Pak RT (Rule A); sisi BARAT tidak bisa difilmkan di S7 (Bu RT menutupi semua sightline barat — O2 [HERO_OCCLUSION] 5/5 pada posisi [-0.15, -7.3], dipindah ke timur 2026-12-10); posisi awal [-1.2, -7.0]/[1.6, -7.0] tidak pernah masuk frame (prebuild_probe Check 1: 25.6°/25.2° off-axis); verifikasi pre-viz S7.",
      "S15 walk [0.5, -8.0]→[0.5, -10.0] pola sama dengan S7 (follow-track, ke arah kamera). S16: Pak RT berhenti di [0.5, -10.0], menengok ke utara — arah pandangnya ke musala, TAPI musala TIDAK masuk frame S16 (kamera [0.5, 1.6, -6.5] look [1.5, 2.2, -18.0] fov 44, half-FOV 12,8°; dinding depan musala x 5.2 ada di az ~23° — di luar frame). Latar S16 yang TERBACA: jalan ke utara + kebun barat + halaman utara (saung [4.6, -23.5] az ~13,5° dan gerobak [2.6, -22.2] az ~10,6° di tepi kanan frame). 'Menengok musala' terbaca lewat arah kepala Pak RT, bukan lewat musala di frame — verifikasi pre-viz S16. FOKUS S16 DIPERBAIKI 2026-12-10: DofStop fokus lama [1.5, 2.2, -18.0] ~11,5 m dari kamera (RT blur, pv_1263) → fokus baru kepala Pak RT [0.5, 1.35, -10.0] ~3,5 m.",
      "S17: Pak RT KEMBALI ke pintu [0.5, -8.0] off-screen selama dissolve S16→S17 — bukan teleport di tengah shot. Parallax reveal slide lateral ±0.4 m — teras + musala menyapu foreground.",
      "Pagi HARUS TERANG dengan light ray yang kelihatan (god rays/volumetric lewat pintu/gang — sunRays + SitePlan lightPair pagi); transisi gelap→terang HARUS TERBACA di S5 (pintu dibuka, cahaya pagi masuk — dawn blend di world.ts). Wajah JANGAN jadi blob gelap (residual ep 2 S16) — verifikasi pre-viz S5/S7/S9.",
      "Sobekan checklist 3D HANYA tampil di S14 (macro) — di S15–S17 kertasnya adalah 2D HeldProp di tangan Pak RT (ep3 hp_cctv precedent). Jangan sampai dua kertas tampil bersamaan.",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.85 },
    ],
  },
  {
    // Dalil Cutaway diorama — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates, no street,
    // no horizon ring, no second seed. scene label "cutaway_sedekah" in
    // story.ts; the two cutaway shots (S12-S13) are the ONLY shots that
    // show it. biome "indoor_enclosed" exempts it from the exterior
    // hazardCorridors requirement. Built by the parallel cutaway worker
    // (cutaway.ts, export buildDalilCutaway(root)) — world.ts only wires
    // it (import + call + per-shot .visible).
    id: "cutaway_sedekah",
    name: "Dalil Cutaway — Sedekah Diam-Diam, 7 Golongan Dinaungi",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "diorama_floor", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Papan sedekah: the cutaway rig. A giving hand in the dark +
      // a shade canopy (7 golongan) at diorama centre. Backdrop: a
      // >= 2 m panel behind the board (no void). All labels >= 0.5 m
      // wide, fontSize >= 40. NO brain, NO belt (those tokens SKIP).
      { id: "papan_sedekah", role: "hero", kind: "prop", x: PAPAN_SEDEKAH_CENTER[0], y: 0, z: PAPAN_SEDEKAH_CENTER[2], radius: 1.8, height: 2.4, explicitColor: "#2e4a6b" },
      // Label "HR BUKHARI 1423 · MUSLIM 1031": the citation label
      // EAST of the board. Attached to the board (L066).
      { id: "label_hr_bukhari", role: "hero", kind: "prop", x: 1.8, y: 0.3, z: -1.8, radius: 0.9, height: 0.5, explicitColor: "#facc15", support: { relation: "attached-to", targetId: "papan_sedekah" } },
      // Label "SEDEKAH DIAM-DIAM": the theme label WEST of the board.
      // Attached to the board (L066).
      { id: "label_sedekah_diam", role: "hero", kind: "prop", x: -1.8, y: 0.3, z: -1.8, radius: 0.9, height: 0.5, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_sedekah" } },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "papan_biru", albedoHex: "#2e4a6b", roughness: 0.7 },
      { id: "kertas_sedekah", albedoHex: "#f5efdc", roughness: 0.85 },
      { id: "emas_hr", albedoHex: "#facc15", roughness: 0.4 },
    ],
    hazardWatchlist: [
      "Cutaway labels MUST be >= 0.5 m wide with fontSize >= 40 ([EDU_LABEL_TOO_SMALL]) — the 'HR BUKHARI 1423 · MUSLIM 1031' label and the 'SEDEKAH DIAM-DIAM' label must read in pixels at 1080p.",
      "Cutaway rig MUST have a >= 2 m sky/backdrop panel ([EDU_VOID_BACKDROP]) — never a beige void.",
      "Cutaway update(t) MUST move a mechanism visibly ([EDU_MECHANISM_STATIC]): the giving hand / shade canopy / label light must move or light up in sequence AND the camera orbits the board. A static board fails the gate.",
      "Hadits text on screen MUST match SCRIPT.md §DALIL kata-per-kata — 'Nabi bersabda: tujuh golongan dinaungi Allah — salah satunya bersedekah diam-diam, sampai tangan kirinya tak tahu' (HR Bukhari 1423, Muslim 1031 — SHAHIH). NEVER present the 'tiga biji = pas buka puasa latihan' line as a dalil — it is the narrator's reasoning from a clue, not a ruling.",
      "FRAMING NOTE (cutaway worker, measured): the locked S12/S13 orbit (radius 3.0/4.2 m, fov 38) shows only ±0.58 m (S12) / ±0.81 m (S13) of horizontal iris at the diorama plane — the centre of the rig reads full in S12, the side labels read full in S13 as the orbit sweeps each label to the centre. Same pattern as ep 2/ep 3's placard (out of iris S12, in via pan S13) — not a defect.",
    ],
  },
];

const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const DAY = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — TERNYATA... PAK SLAMET?!", locationId: "musala_malam", mood: NIGHT,
    camera: { pos: [-0.5, 1.5, -19.0], look: [2.5, 1.45, -19.5], fov: 54, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1): Pak RT mergokin Pak Slamet jam 2 pagi + teks layar 'TERNYATA... PAK SLAMET?!' + overlay tipografi 'KAMPUNG RAMADHAN' (f0-24) + gasp Pak RT [gasps] (audio tag f0-11, tanpa kata). Two-shot reveal — Pak RT foreground gasping, Pak Slamet di belakang ketahuan dengan pemukul bedug di tangan. KAMERA DIPERBAIKI 2026-12-10 (L-034 DIHITUNG): kamera lama [1.2, 1.5, -18.6] fov 44 hanya 0.89 m dari Slamet (kepala ±15.7° vs half-FOV 12.8° — pre-viz pv_60: satu wajah raksasa); kamera baru [-0.5, 1.5, -19.0] fov 54: separasi angular kedua kepala 15.9°, wajah RT 13% / Slamet 20% tinggi frame, bedug center ndc 0.93, kontras S1→S2 size x2.04 + angle 54°.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_mergokin", pak_slamet: "ketahuan" },
    passiveActors: [{ id: "pak_slamet", pos: PAK_SLAMET_BASE }],
    requiredInFrameProps: ["bedug_musala"],
  },
  {
    id: 2, label: "Pengakuan Slamet — Latihan Diam-diam", locationId: "musala_malam", mood: NIGHT,
    camera: { pos: [-0.5, 1.5, -14.5], look: [2.5, 1.42, -19.5], fov: 46, roll: 0 }, // S3 two-shot pose (the beat's wide; S2 is the tighter CU of the same confession)
    beatIntent: "PENGAKUAN (S2-S3): Pak Slamet (v3) 'Ketukan saya dulu diketawain... jadi saya latihan diam-diam buat sahur.' S2 CU Slamet (dia saja — Pak RT di luar frame kanan); S3 two-shot (Slamet center, Pak RT mendengarkan). L-034 DIHITUNG S3: separasi 3.42° vs half-FOV 13.43° — kedua wajah muat. Sarung yang dipakai Slamet (scarf #2e4a6b + gold stripes #e8c95a) adalah kain yang SAMA dengan sarung ketinggalan ep 3 S8.",
    speakingActor: { id: "pak_slamet", pos: PAK_SLAMET_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_slamet", pak_slamet: "ngaku_malu" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
  },
  {
    id: 3, label: "Subuh — Bungkusan Kurma di Pintu", locationId: "jalan_pagi", mood: NIGHT,
    camera: { pos: [-1.5, 1.8, -5.5], look: [0.5, 1.3, -8.0], fov: 50, roll: 0 }, // S4 door wide u=0 pose
    beatIntent: "HOOK BARU (S4-S5): narrator VO 'Subuh, Pak RT buka pintu — bungkusan kurma, kertas 'Buat Pak RT'.' S4 wide: Pak RT BUKA PINTU (daun pintu berayun selama shot) di gelap subuh; S5 MACRO bungkusan kurma di anak tangga pintu — pintu terbuka di belakang, CAHAYA PAGI MASUK (dawn blend: night base + sun shaft hangat di ambang pintu — transisi gelap→terang TERBACA di S5). TIDAK ADA aktor di S5 (L-035).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buka_pintu" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_DOOR }],
    requiredInFrameProps: ["pintu_rumah_pak_rt", "bungkus_kurma"],
  },
  {
    id: 4, label: "Gasp — SIAPA YANG NARUH KURMA?!", locationId: "jalan_pagi", mood: NIGHT,
    camera: { pos: [0.0, 1.5, -6.0], look: [0.5, 1.35, -8.0], fov: 40, roll: 0 }, // S6 gasp CU u=0 pose
    beatIntent: "GASP (S6): Pak RT (v3) '[gasps] Kurma? Siapa yang naruh kurma di pintu saya?!' — CU Pak RT di pintu, cahaya pagi mulai pecah; teks layar 'SIAPA YANG NARUH KURMA?'. (requiredInFrameProps bungkus_kurma DIHAPUS 2026-12-10: S6 adalah face CU — bungkusan di anak tangga, di kaki Pak RT, di luar frame; bungkusan terbaca di S4/S5 lewat beat 3. SCRIPT_VISUAL_MATCH tidak boleh menuntut prop yang shot-nya memang tidak menunjukkan.)",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_kurma" },
  },
  {
    id: 5, label: "Montase Interogasi — Bukan Semua", locationId: "jalan_pagi", mood: DAY,
    camera: { pos: [0.0, 1.4, -9.5], look: [0.5, 1.15, -5.7], fov: 46, roll: 0 }, // S7 follow-track u=0 pose
    beatIntent: "INTEROGASI GAGAL (S7-S8): narrator VO 'Tiap pagi tiga biji kurma muncul. Bu RT, Pak Darto, Mbak Rini — bukan semua.' S7 follow-track wide pagi (god rays): Pak RT jalan KE ARAH kamera ke arah tetangga (Bu RT, Pak Darto, Mbak Rini di latar); S8 CU Bu RT menggeleng (Pak RT di tepi frame, out of focus). Ketiga tetangga NON-SPEAKING — hanya tampil visual.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "interogasi_gagal", bu_rt: "geleng_bukan_saya", pak_darto: "geleng_bukan_saya", mbak_rini: "geleng_bukan_saya" },
    actorMotions: [{ id: "pak_rt", mode: "walk", from: [0.5, 0, -6.0], to: PAK_RT_DOOR, durationSec: 2.07 }],
    passiveActors: [
      // pak_rt di WALK START [0.5, 0, -6.0] (2026-12-10): qa_camera
      // G11 memakai posisi statis ini untuk head-box S7 — posisi lama
      // PAK_RT_DOOR [0.5, 0, -8.0] adalah walk END, sementara kamera
      // u=0 mengikuti walk START, jadi kepala statis 11° di kiri
      // tengah (ndc -1.11, [CAMERA_HEAD_CROP] palsu). Konvensi sama
      // dengan beat 9 (walk START dideklarasikan). Render tidak
      // berubah — world.ts S7 memakai locomotionPhase(start, end, u).
      { id: "pak_rt", pos: [0.5, 0, -6.0] },
      { id: "bu_rt", pos: BU_RT_POS },
      { id: "pak_darto", pos: PAK_DARTO_POS },
      { id: "mbak_rini", pos: MBAK_RINI_POS },
    ],
  },
  {
    id: 6, label: "Re-hook — Tepung Keinjak Sendiri!", locationId: "jalan_pagi", mood: DAY,
    camera: { pos: [0.78, 1.4, -4.8], look: [0.53, 1.32, -8.0], fov: 46, roll: 0 }, // S9 speaker MCU u=0 pose (nudge 2026-12-10: dist 3.2 / fov 46 — tepung di ndc.y -0.77, masuk frame bawah)
    beatIntent: "RE-HOOK ~21,6 dtk (S9): Pak RT (v3) '[chuckles] Tepungnya keinjak... sama saya sendiri!' — MCU Pak RT menunduk melihat kaki sendiri bertepung di anak tangga + jejak kaki kecil di tepung.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ketawa_tepung" },
    requiredInFrameProps: ["tepung_jejak"],
  },
  {
    id: 7, label: "Petunjuk — Rafia + Jejak + Tiga Kurma", locationId: "jalan_pagi", mood: DAY,
    camera: { pos: [0.6, 0.55, -6.9], look: [0.5, 0.2, -8.3], fov: 40, roll: 0 }, // S10 macro rafia u=0 pose
    beatIntent: "PETUNJUK VISUAL (S10-S11): narrator VO 'Petunjuknya: tali rafia warna-warni, jejak kaki kecil, kurma selalu tiga biji.' S10 MACRO tali rafia warna-warni (tali mainan anak — petunjuk re-watch); S11 MACRO jejak kaki kecil di tepung + 3 biji kurma, light ray pagi menyapu. TIDAK ADA aktor di frame (macro prop saja).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "periksa_petunjuk" },
    requiredInFrameProps: ["bungkus_kurma", "tepung_jejak"],
  },
  {
    id: 8, label: "Dalil Cutaway — Sedekah Diam-Diam", locationId: "cutaway_sedekah", mood: CUTAWAY_MOOD,
    camera: { pos: [-1.03, 2.25, 0.92], look: [0, 1.65, -1.9], fov: 38, roll: 0 }, // cutawayBrollShot u=0 pose (S12)
    beatIntent: "DALIL CUTAWAY (S12-S13, mulai 67,6% runtime): narrator v2 tenang — 'Nabi bersabda: tujuh golongan dinaungi Allah — salah satunya bersedekah diam-diam, sampai tangan kirinya tak tahu.' Visual: tangan memberi sedekah dalam gelap + payung naungan (7 golongan) + label 'HR BUKHARI 1423 · MUSLIM 1031' + 'SEDEKAH DIAM-DIAM'. NO science mechanism — this is a dalil visualisation (qa_edu_cutaway checked Fase 2).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["papan_sedekah"],
  },
  {
    id: 9, label: "Sobekan Checklist + CTA Tebak Isi Kotak", locationId: "jalan_pagi", mood: DAY,
    camera: { pos: [0.1, 1.5, -6.4], look: [0.5, 1.35, -8.0], fov: 46, roll: 0 }, // S17 parallax reveal u=0 pose (the beat's climax; S14 is the macro, S15 the walk, S16 the medium)
    beatIntent: "PENUTUP + CTA (S14-S17): narrator — 'Kertas pembungkusnya sobekan buku lama — 'satu... dua...' kayak potongan checklist. Isinya apa? Komen tebakan kalian!' S14 MACRO sobekan kertas tua (coretan '1. … 2. …'); S15 walk Pak RT memegang kertas [0.5, -8.0]→[0.5, -10.0] (god rays); S16 medium: Pak RT berhenti, menengok ke utara ke arah musala; S17 parallax reveal CTA: Pak RT KEMBALI di pintu [0.5, -8.0] (pindah off-screen selama dissolve S16→S17) + teks layar 'KERTAS INI DARI MANA? ISINYA APA? KOMEN TEBAKAN KALIAN'. Misteri TIDAK diungkap di episode ini.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "baca_sobekan" },
    actorMotions: [{ id: "pak_rt", mode: "walk", from: PAK_RT_DOOR, to: PAK_RT_WALK_END, durationSec: 1.67 }],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_DOOR }],
    requiredInFrameProps: ["sobekan_checklist"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kurma di Pintu Pak RT",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "kaget_mergokin", toState: "dengar_slamet", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "dengar_slamet", toState: "buka_pintu", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "buka_pintu", toState: "kaget_kurma", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "kaget_kurma", toState: "interogasi_gagal", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "interogasi_gagal", toState: "ketawa_tepung", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "ketawa_tepung", toState: "periksa_petunjuk", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "periksa_petunjuk", toState: "baca_sobekan", triggerBeatId: 9 },
    { actorId: "pak_slamet", fromState: "ketahuan", toState: "ngaku_malu", triggerBeatId: 2 },
  ],
  propTimelines: [
    // The bedug + pemukul are already there when the episode opens
    // (Slamet has been practising every night). The bungkus was left
    // before dawn by the mystery giver — it exists from the start,
    // revealed in beat 3. The flour + footprints are Pak RT's trap
    // (laid before beat 6, shown in beats 6-7). The sobekan is the
    // bungkus's wrapping — it exists from beat 3, shown in beat 9.
    // The 3D sobekan prop is visible ONLY in S14 (the macro); in
    // S15–S17 Pak RT holds the 2D HeldProp paper (ep3 hp_cctv
    // precedent). The cutaway rig shows only in beat 8.
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bedug_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pintu_rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bungkus_kurma", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tepung_jejak", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sobekan_checklist", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "saung_istirahat_kebun", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lampu_teplok_gantung", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "gerobak_dorong_parkir", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_sedekah", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "label_hr_bukhari", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "label_sedekah_diam", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_pinggir_hutan_kebun", // SitePlan v2 (seed 660497, tag kurma-di-pintu-pak-rt)
    villageArchetype: "kampung_pinggir_hutan_kebun",
    primaryTimeMood: "teal_orange_cinema (subuh sodium_vapor_night → pagi god rays)",
    contextualStructures: [
      "kampung_pinggir_hutan_kebun + kampung_pasar_tradisional straight street (3.7 m alley, 52 m; edges kebun|houses; hero lot RIGHT z -17, staging north, vista house x -8 z -31; SitePlan v2 seed 660497)",
      "Musala on the reserved right lot (miring_tunggal roof, plaster wall, kios facade; sodium lamp on its front; serambi extending north to cover the bedug; dome + finial on the ridge)",
      "Rumah Pak RT door set — terrace + front wall + opening door leaf jutting from the b1 house row to the road edge at [0.5, -8.0] (story.ts-locked position) + doorstep stone with the kurma bundle",
      "Saung istirahat kebun + lampu teplok gantung + gerobak dorong parkir in the north yard — the three SitePlan signatures",
      "Subuh light: warm sodium lamp ('lampu sodium musala', visible fixture) + Pak RT's flashlight (key light) + teplok oil lamp in the saung vs cool moonlight through the trees + night fog (blue wash); pagi light: morning sun god rays through the door/gang (sunRays, world-anchored) + light-pair dawn break at the door in S5; far field hutan_bukit with beringin / pohon_rimbun / tower_bts silhouettes",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Bedug set (big bedug drum + stand in the musala serambi — hero prop, defineHeroProp bedug_musala; drum-face centre y 1.2; the beater is a 2D-welded HeldProp in Pak Slamet's hand, L019)",
      "Pemukul bedug (wooden beater in Pak Slamet's hand S1–S3 — 2D-welded HeldProp kind 'mallet', L019; NEVER a separate 3D prop, ep3 precedent)",
      "Bungkus kurma set (paper-wrapped bundle — 3 dates + 'BUAT PAK RT' paper + colourful raffia string — hero prop, defineHeroProp bungkus_kurma; sits on the doorstep stone y 0.15)",
      "Tepung + jejak set (white flour spread + small child footprints on the doorstep/apron — hero prop, defineHeroProp tepung_jejak; flat, height 0.05)",
      "Sobekan checklist set (torn old paper scrap, aged handwriting '1. … 2. …' — hero prop, defineHeroProp sobekan_checklist; 3D prop visible ONLY in S14, 2D HeldProp paper in S15–S17)",
      "Pintu rumah Pak RT set (terrace apron + front wall + opening door leaf + doorstep stone at the story.ts DOOR_POS — hero prop, defineHeroProp pintu_rumah_pak_rt; the leaf swings open during S4, morning light spills in)",
      "Musala set (miring_tunggal house + sodium lamp + serambi + dome/finial + terrace on the hero lot — defineHeroProp musala)",
      "Saung set (bamboo rest hut + hanging teplok oil lamp — SitePlan signatures, defineHeroProp saung_istirahat_kebun + lampu_teplok_gantung; the teplok is the warm half of the rolled light pair)",
      "Gerobak set (wooden pushcart, createNasiGorengCartRig — SitePlan signature, defineHeroProp gerobak_dorong_parkir)",
      "Papan sedekah set (giving hand in the dark + shade canopy (7 golongan) + 'HR BUKHARI 1423 · MUSLIM 1031' + 'SEDEKAH DIAM-DIAM' labels — Dalil Cutaway rig for qa_edu_cutaway, built by the parallel cutaway worker in cutaway.ts)",
    ],
    surpriseDevices: ["reveal_two_shot_hook", "door_open_dawn_break", "flour_trap_rehook", "clue_macro_pair", "dalil_sedekah_cutaway", "checklist_scrap_cliffhanger"],
    signStylesUsed: ["poster_kertas", "spanduk_warung"],
    roadZoningApplied: true,
  },
};
