// Bedug Bunyi Sendiri — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (take id_male_doc FINAL SEMENTARA, 119 aligner
// words / 114 script words, last word ends 52.65 s, 2.28 w/s; shot starts
// are round(word.s * 30), split lines cut at the phrase boundary — see
// story.ts header). Words start at f15 (0.50 s) — f0-f15 is the [gasps]
// tag audio over the S1 bedug macro (no words in S1).
//
// JAWABAN MISTERI EP 3 — DIUNGKAP DI EPISODE 4, JANGAN DIUNGKAP DI
// EPISODE INI: siapa yang mukul bedug jam 2 pagi? PAK SLAMET latihan
// tabuh bedug diam-diam tiap malam buat bangunin sahur pas Ramadan —
// dia malu ngaku, soalnya dulu ketukannya pernah diketawain warga
// berantakan. Petunjuk yang disebar di ep 3 dan dicocokkan di ep 4:
// (1) sarung ketinggalan di dekat bedug — sarung Pak Slamet (kain/pola
// SAMA dengan sarung yang dipakainya di S7, Outfit pattern 'stripes' #2e4a6b + gold #e8c95a (SARUNG_SLAMET_*, props.ts));
// (2) jejak sandal basah di tangga musala; (3) ketukan makin rapi tiap
// malam — kayak orang latihan; (4) Pak Slamet paling ketakutan —
// pura-pura (dia pelakunya).
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): Pak RT naik loteng cari "hantu" — malah nemu kotak
// terkunci. Gembok berdebu tebal, TAPI ada goresan baru di sampingnya,
// kayak ada yang nyoba buka pakai kunci. Jawaban musim: surat +
// checklist persiapan Ramadan dari generasi dulu; tiap episode 1
// petunjuk; kotak dibuka awal Ramadan (8 Feb 2027). Petunjuk ep 3
// (visual saja, tanpa jawaban): kotak kayu berdebu, gembok tua berkarat
// + GORESAN BARU di samping gembok. JANGAN pakai lampion (user menolak
// 2026-12-08).
//
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2, seed
// 695774, tag musala-bedug) x sodium_vapor_night (malam jam 2 pagi,
// lampu sodium musala + senter Pak RT sebagai key light): jalan lurus
// 54 m di kampung dekat pondok & masjid, tepi sawah — layout
// "straight", hero lot RIGHT z=-17.5 (musala), staging north, vista
// house (6, 0, -32) (off-centre), light pair warm "lampu sodium
// musala" / cool "cahaya bulan + kabut malam". Far field theme
// "kampung", landmarks teras_sawah / beringin / lumbung. SATU malam +
// SATU mood cahaya — TIDAK ADA flashback, TIDAK ADA timeJump.
//
// GEOMETRY — MEASURED (replay createVillageStreet + createModularBuilding,
// Box3, 2026-12-09 — BUKAN estimasi): street 54 m, alley 4.0 m, edges
// sawah|houses; hero lot anchor [5.35, 0, -17.5] rotY -PI/2, curbPos
// [2.65, 0, -17.5], terrace zone x 3.25..7.45, z -20.6..-14.4; musala
// body x 5.35..10.07, z -20.02..-14.98, y 0..3.55, roof to 5.08, front
// canopy x 3.82..5.0, y 2.29..2.54 (sodium lamp hangs BELOW it, y 2.0),
// visual centre [7.71, -17.5]; carriageway |x| <= 2.0, z -27..27.
// Bedug di serambi [4.0, -21.0] — 0.86 m di utara tepi canopy (-20.14),
// serambi world-built memanjang ke utara menutupinya. North stretch
// z -27..-14 TIDAK ADA rumah timur (rumah timur pertama x 6.1..11.2,
// z -13.9..-8.1 — bale [2.8, -10.6] + tumpukan [4.6, -11.4] dipindah
// menghindarinya + pagar x 4.13/6.0); jemuran sarung + jemur gabah +
// pos ronda di tanah terbuka. Sawah barat: 1 pohon tinggi [-2.45, -21.6]
// (y sampai 6.4) — dicek: TIDAK menghalangi kamera mana pun.
//
// [SILHOUETTE] FALSE POSITIVE — BEAT 4 ONLY (qa_breakdown, TERBUKTI,
// bukan ditebak): gate memproyeksikan bedug_musala & jejak_sandal_basah
// di kamera S7 dan gagal karena ndcDx=0.074 < 0.08 — TAPI gate itu
// hanya membandingkan NDC x (propContract.ts: tidak pernah memeriksa
// NDC y). Proyeksi nyata (THREE.PerspectiveCamera, 1080x1920, fov 46):
// bedug centre NDC (0.273, -0.066), bedug membentang y -0.325..+0.212;
// jejak NDC (0.199, -0.606). Jarak vertikal antara tepi bawah bedug
// (-0.325) dan jejak (-0.606) = 0.28 NDC — keduanya TIDAK PERNAH
// bertumpuk di frame. Posisi bedug + jejak + kamera S7 SEMUANYA
// dikunci story.ts (BEDUG_POS, target macro S9, cameraFor S7) — tidak
// ada tuas sah di tangan worker world untuk mengubahnya; mengubah angka
// deklarasi demi gate = fake hijau. Perbaikan jujur adalah gate yang
// memeriksa jarak NDC 2D (x DAN y), bukan hanya kolom x — keputusan
// koordinator (waiver / perbaikan gate / geser kamera S7).
// (BEAT 6 [SILHOUETTE] musala-vs-jejak LULUS SECARA SAH: anchor musala
// terukur [5.35, -17.5] — bukan estimasi Fase 1 [5.4, -17.5] —
// memproyeksikan NDC x 0.107 vs jejak 0.0 (ndcDx 0.107 >= 0.08); 5 cm
// itu yang menentukan. Titik pusat musala sendiri tetap di luar frame
// vertikal (NDC y 4.25), jadi tidak ada merge di sana juga.)
//
// REKONSILIASI KOORDINAT (koordinator, 2026-12-09): roll SitePlan
// PERTAMA (tag = slug) menaruh hero lot di z=-10.5 — ~10 m dari zona
// aksi story.ts (bedug z -21.0). Re-roll dengan tag "musala-bedug"
// memberi bucket terjauh -0.65 x L/2 = -17.5 (lot z -20.6..-14.4):
// bedug [4.0, -21.0] kini 0.4 m di utara tepi lot, Pak RT [3.0, -20.0]
// + Pak Slamet [2.0, -19.0] di dalam zona lot, Pak Ustadz [1.0, -22.5]
// di jalan tepat di utara lot. TIDAK ADA kamera story.ts yang
// dipindah dan TIDAK ADA hand-edit site.ts — ini bucket maksimum yang
// bisa di-roll (L=54 m). Serambi musala dibangun memanjang ke utara
// supaya bedug tetap terbaca "di serambi".
//
// DALIL CUTAWAY (Fase 2 rig — desain di sini supaya gate
// qa_edu_cutaway lolos): diorama papan kebun — tiga petak kebun
// (Rajab: bibit, Sya'ban: disiram, Ramadan: panen) + label "KATA ULAMA
// — BUKAN HADITS" yang MENYALA BERGILIRAN (stepped state change pada
// material emissive — memenuhi [EDU_MECHANISM_STATIC]) + strip
// "Senin-Kamis · Ayyamul Bidh" + backdrop musala >= 2 m + label
// >= 0,5 m font >= 40. TIDAK ADA otak/belt di rig ini (token terkait
// SKIP). "Rajab bulan menanam, Sya'ban menyiram, Ramadan menuai" =
// kata ulama (Abu Bakr al-Balkhi / Dzun-Nun al-Mishri), BUKAN hadits;
// narasi N9 mengatakannya persis begitu. Puasa Senin-Kamis dan Ayyamul
// Bidh = sunnah umum (latihan), BUKAN "puasa Rajab" khusus.
//
// S6 DUA HELD PROP — KEPUTUSAN (world build, 2026-12-09, open question
// props worker): S6 butuh Pak RT pegang kantong garam + HP CCTV
// sekaligus, tapi toon.ts hanya mendukung 1 HeldProp per hero. DIPILIH
// opsi (a): SATU custom draw gabungan (SALT_PHONE_PROP di world.ts) —
// HP di tangan (stock phone: body gelap + layar biru menyala #8cd3ff)
// dengan kantong garam MENGGANTUNG dari pergelangan yang SAMA pada
// tali. Callback draw hanya menerima (p, hx, hy, u) — tanpa titik
// tengah kartu — jadi varian "pouch di wrist cermin" tidak bisa
// dihitung langsung; varian gantung adalah bentuk yang bisa
// diimplementasi dari (a) dan terbaca jelas. story.ts TIDAK diubah.
//
// TANGGA + LANTAI SERAMBI — RESOLUSI (world build, 2026-12-09):
// lima jejak menuntut step tops 0,15/0,30/0,45 + lantai serambi y 0,45
// beyond z -19,45 (P5 di [2.43, -19,6] — lihat props.ts), TAPI lantai
// 0,45 TIDAK BOLEH menutupi mark Pak RT [3.0, -20.0] (kepalanya naik ke
// y 1,90 — kamera S10 sudah di-reframe koordinator 2026-12-09 supaya
// head box masuk frame, lihat story.ts case 10 + L-MUS-039). world.ts membangun:
// landing sempit x 1,9..3,1, z -19,9..-19,45 (menopang P5) + platform
// timur x 3,1..5,35, z -21,3..-19,45 dengan cutout tanah x 3,1..4,6,
// z -21,6..-20,2 (bedug + sarung + garam + tripod HP tetap di tanah
// y 0). Pak RT tetap di tanah (y 0). Pak Slamet [2.0, -19.0] berdiri DI
// ATAS anak tangga 2 (top y 0,30) — world.ts men-stage card base-nya
// di y 0,30 (groundY 0,30); kepala di y 1,72, tetap dalam frame S7.
// Konsekuensi jujur: tepi landing/platform menutupi kaki Pak RT di
// S3/S4/S5/S7 (wajah + torso tetap jelas) — verifikasi pre-viz S7.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  BEDUG_POS,
  PAK_RT_BASE,
  PAK_SLAMET_BASE,
  PAK_USTADZ_BASE,
  PAPAN_KEBUN_POS,
} from "./story";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2, seed
// 695774): 4.0 m alley (|x| <= 2.0), straight 54 m, edges sawah|houses,
// hero lot right x 2.0..8.2, z -20.6..-14.4, lot centre [5.4, 0, -17.5],
// staging north, vista house (6, 0, -32).
// Bedug stands in the serambi at the lot's north edge [4.0, -21.0] —
// 0.4 m north of the lot line, covered by the world-built serambi roof.
// Pak RT + Pak Slamet stand on the lot forecourt; Pak Ustadz walks in
// on the road just north of the lot. Speakers stand on the CUSTOMER
// side (road edge / forecourt), never behind a table or cart.
// ---------------------------------------------------------------------------
export const SARUNG_BEDUG_POS: V3 = [3.8, 0, -20.5]; // forgotten sarong on the ground by the bedug (S8 macro target [3.9, 0.25, -20.45], R1 fix 2026-12-09) — THE SAME cloth as Pak Slamet's sarung (Outfit pattern 'stripes' #2e4a6b + gold #e8c95a (SARUNG_SLAMET_*, props.ts), S7); the re-watch clue
export const JEJAK_SANDAL_POS: V3 = [2.5, 0, -19.0]; // wet sandal footprints at the foot of the musala stairs (S9 macro target [2.5, 0.3, -19.0])
export const MUSALA_POS: V3 = [5.35, 0, -17.5]; // Musala LOT ANCHOR (measured replay, createVillageStreet heroLots — world.ts places the building HERE, literal, rotY -PI/2; front faces WEST toward the street). MEASURED body: x 5.35..10.07, z -20.02..-14.98, y 0..3.55; roof to 5.08; front canopy x 3.82..5.0, y 2.29..2.54, z -20.14..-14.86 (sodium lamp hangs BELOW it, y 2.0). Terrace zone x 3.25..7.45, z -20.6..-14.4.
export const MUSALA_CENTRE: V3 = [7.71, 0, -17.5]; // Musala VISUAL CENTRE (body x 5.35..10.07 -> centre 7.71) — for world.ts (dome / serambi placement); the heroProps entry uses the ANCHOR (see musala comment) because the gates model a house by its anchor point.
export const POS_RONDA_POS: V3 = [4.4, 0, -27.2]; // guard-post shelter at the street's north end (world-built roof structure, NOT a clearance-checked prop — a shelter contains its bench/lamp so [CLEARANCE] cannot express it; ep2 pos-jaga precedent)
export const JEMURAN_SARUNG_POS: V3 = [4.8, 0, -23.0]; // jemuran sarung panjang (SitePlan signature) on the east shoulder north — reads in the S3/S4 wides
export const JEMUR_GABAH_POS: V3 = [5.4, 0, -25.4]; // jemur gabah halaman (SitePlan signature) in the north-east yard — reads in the S3/S4 wides
export const VISTA_HOUSE_POS: V3 = [6, 0, -32]; // vista house closing the north end (off-centre by design)
export const LAMPU_SODIUM_POS: V3 = [5.0, 2.0, -17.5]; // sodium lamp on the musala front (warm half of the light pair — sodium orange, NOT a morning hanging lamp)
export const LAMPU_POS_POS: V3 = [4.4, 2.05, -27.2]; // warm pos ronda lantern under the shelter roof
export const RAK_SANDAL_POS: V3 = [2.5, 0, 1.5]; // rak sandal santri (SitePlan signature) in the musala interior (LOCAL coords)
export const KOTAK_LOTENG_POS: V3 = [0, 2.6, -3.0]; // locked wooden box in the musala attic (LOCAL coords — loft floor y 2.4, north end)
export const PAPAN_KEBUN_CENTER: V3 = [PAPAN_KEBUN_POS[0], 0, PAPAN_KEBUN_POS[2]]; // Dalil Cutaway diorama centre (isolated group, NOT street coordinates)
export const PAK_RT_TANGGA: V3 = [0, 0, -1.75]; // Pak RT on the attic ladder (LOCAL coords) — centred on the stair notch, LOW (card base y 0.4, head ~y 2.0) so he never covers the box

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_musala_malam",
    name: "Jalan Kampung Musala — Musala di Lot Kanan, Bedug di Serambi (Malam Jam 2 Pagi)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "02:00",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.0, xMax: 2.0, zMin: -27, zMax: 27 },
      { id: "tanah_barat_sawah", kind: "ground", topY: 0, xMin: -13, xMax: -2.0, zMin: -27, zMax: 27 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.0, xMax: 13, zMin: -27, zMax: 27 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -37, zMax: -27 },
      { id: "tanah_selatan", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: 27, zMax: 37 },
      { id: "lot_musala", kind: "terrace", topY: 0, xMin: 2.0, xMax: 8.2, zMin: -20.6, zMax: -14.4 },
    ],
    heroProps: [
      // Musala (SitePlan hero lot): pelana_genteng roof, plaster wall,
      // teras_terbuka facade (house DNA from SITE_PLAN.md). Front faces
      // WEST toward the street; the sodium lamp hangs on its front
      // wall; the serambi (world-built) extends north to cover the
      // bedug. Declared at the LOT ANCHOR (MUSALA_POS [5.35, -17.5],
      // measured) — the ep2-consistent placement point, inside the lot
      // surface (DECK) and within support range of its lamp. (The
      // visual centre [7.71, -17.5] is recorded as MUSALA_CENTRE for
      // world.ts — declaring the centre instead trades the BEAT 6
      // [SILHOUETTE] flag for 16 [DECK_OVERHANG]/[SUPPORT_ATTACHED]
      // flags, because the gates model a house by its anchor point;
      // measured 2026-12-09. Both [SILHOUETTE] flags are documented
      // false positives below — NOT hidden by moving the point.)
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.0, height: 6.5, explicitColor: "#e9dfca" },
      // Bedug musala: the hook prop. Big drum on its stand in the
      // serambi, drum-face centre at y 1.2 (BEDUG_POS, story.ts —
      // the S1/S11 macro target [3.85, 1.2, -21.0] is the face).
      // Declared y 0 / height 1.8 = the whole stand + drum; the
      // props worker places the drum face at y 1.2. The pemukul
      // (beater) moves — the bedug must READ as sounding.
      { id: "bedug_musala", role: "hero", kind: "prop", x: BEDUG_POS[0], y: 0, z: BEDUG_POS[2], radius: 0.6, height: 1.8, explicitColor: "#7a4a28" },
      // Sarung ketinggalan (CLUE 1): the forgotten sarong on the
      // ground by the bedug — Pak Slamet's sarong, the SAME cloth
      // (#2e4a6b + gold stripes #e8c95a, pattern 'stripes') as the sarung he wears in S7. Attached to the
      // bedug (L066 — it lies against the bedug stand, so [CLEARANCE]
      // against its carrier is exempt; without the support it would
      // fail at 0.54 m).
      { id: "sarung_bedug", role: "hero", kind: "prop", x: SARUNG_BEDUG_POS[0], y: 0, z: SARUNG_BEDUG_POS[2], radius: 0.25, height: 0.4, explicitColor: "#2e4a6b", support: { relation: "attached-to", targetId: "bedug_musala" } },
      // Jejak sandal basah (CLUE 2): wet sandal footprints at the foot
      // of the musala stairs — flat decal-like prints on the road edge
      // (y 0, height 0.05), clear of the carriageway (|x| 2.5 > 2.0).
      { id: "jejak_sandal_basah", role: "hero", kind: "prop", x: JEJAK_SANDAL_POS[0], y: 0, z: JEJAK_SANDAL_POS[2], radius: 0.3, height: 0.05, explicitColor: "#5a4632" },
      // Jemuran sarung panjang (SitePlan signature): long sarong
      // clothesline on the east shoulder north, faces the road. Reads
      // in the S3/S4 wides (2.5-3.4 deg off-axis). Real footprint
      // x 4.0..5.6 — clear of the carriageway.
      { id: "jemuran_sarung_panjang", role: "hero", kind: "prop", x: JEMURAN_SARUNG_POS[0], y: 0, z: JEMURAN_SARUNG_POS[2], radius: 1.2, height: 1.8, explicitColor: "#3c6b66" },
      // Jemur gabah halaman (SitePlan signature): grain drying on a
      // woven mat in the north-east yard. Reads in the S3/S4 wides
      // (0.4-1.5 deg off-axis — near the look axis). Real footprint
      // x 4.6..6.2 — clear of the carriageway.
      { id: "jemur_gabah_halaman", role: "hero", kind: "prop", x: JEMUR_GABAH_POS[0], y: 0, z: JEMUR_GABAH_POS[2], radius: 0.75, height: 0.3, explicitColor: "#c9b458" },
      // Pos ronda is NOT a separate placed prop here: the shelter roof
      // CONTAINS the bench + lamp, so any clearance radius would
      // overlap them ([CLEARANCE] cannot express containment). It is
      // built in world.ts (Fase 2) as a roof structure at POS_RONDA_POS
      // and filmed in S3/S4 — a signature nobody sees is not a
      // signature. (Ep2 pos-jaga precedent.)
    ],
    ambientProps: [
      // Sodium lamp (warm half of the SitePlan light pair — sodium
      // orange #ff9a3c, the look's dominant light). Hangs on the
      // musala front (attached-to, L066). Lit all night — it IS the
      // night. Declared y 2.0 (ep2 lesson: a fixture at 2.4 embeds in
      // the canopy slab; verify against the real canopy in Fase 2).
      { id: "lampu_sodium_musala", role: "ambient", kind: "lantern", x: LAMPU_SODIUM_POS[0], y: 2.0, z: LAMPU_SODIUM_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ff9a3c", support: { relation: "attached-to", targetId: "musala" } },
      // Pos ronda lantern (warm practical at the north end): hangs
      // under the pos ronda shelter roof (world-built structure).
      { id: "lampu_pos_ronda", role: "ambient", kind: "lantern", x: LAMPU_POS_POS[0], y: 2.05, z: LAMPU_POS_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ffb35c" },
      // [LIVED_IN_DENSITY]: 5 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot terrace or the east
      // ground, never on a sightline, never in the carriageway.
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: 2.9, y: 0, z: -15.2, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: 3.6, y: 0, z: -14.8, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "bale_bambu", role: "ambient", kind: "prop", x: 2.8, y: 0, z: -10.6, radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: 4.6, y: 0, z: -11.4, radius: 0.7, height: 0.9, explicitColor: "#674d31" },
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: -3.2, y: 0, z: -16.0, radius: 0.7, height: 1.1, explicitColor: "#3e627a" },
    ],
    baseMaterialPalette: [
      { id: "aspal_musala", albedoHex: "#827f76", roughness: 0.86 },
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "kayu_bedug", albedoHex: "#7a4a28", roughness: 0.88 },
      { id: "genteng_pelana", albedoHex: "#864630", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Hero lot (musala) x 3.25..7.45, z -20.6..-14.4 (terrace terukur) — the musala, sodium lamp and terrace props sit on it, never in the 4.0 m carriageway (|x| <= 2.0). Speakers stand at the lot forecourt [3.0, -20.0] / [2.0, -19.0] or on the road, never behind the bedug. The musala circle is the LOT ANCHOR [5.35, -17.5] r 2.0 (measured body x 5.35..10.07, visual centre [7.71, -17.5]); the pot [2.9, -15.2], trash can [3.6, -14.8] and bale [2.8, -10.6] all sit WEST of the front wall, clear of the body.",
      "Bedug [4.0, -21.0] stands 0.4 m NORTH of the lot's north edge (z -20.6) — the world-built serambi roof MUST extend north to cover it, or the bedug reads as standing in the street, not 'di serambi'. The S1/S11 macro cameras (west of the bedug, looking east) must have a clear ray: no actor, no jemuran pole, no yard tree between camera and bedug face (L-035).",
      "Pos ronda [4.4, -27.2] is a shelter at the street's north end — no actor, prop or camera may stand inside its roof footprint except the bench + lamp it contains; the S12/S13 cameras sit just south of it (z -24.5/-24.8) looking SOUTH, so the shelter is behind them, never in frame.",
      "Sarung ketinggalan [3.9, -20.45] is a FLAT cloth (height 0.4) against the bedug stand — the S8 macro (camera [4.0, 0.6, -19.05] SOUTH of the sarung, looking north face-on to the south panel, 1.44 m; R1 fix 2026-12-09 — the old west camera [2.6, 0.7, -20.8] saw the panels edge-on at ~14 deg and the cloth read as nothing) must frame the cloth FULLY with margin; the cloth's kain/pola MUST match Pak Slamet's sarung in S7 (#2e4a6b + gold stripes #e8c95a, pattern 'stripes') or the re-watch clue dies.",
      "Jejak sandal basah [2.5, -19.0] are flat prints (height 0.05) at the foot of the musala stairs — the S9 macro (camera [1.8, 1.8, -17.9], 1.99 m, looking down ~49 deg; R1 fix 2026-12-09 — the old low camera [1.5, 0.7, -19.5] looked down only ~22 deg and the flat prints foreshortened to invisible slivers) must frame them FULLY; they sit on the road EAST edge (|x| 2.5 > 2.0), clear of the carriageway, and clear of Pak Slamet's feet [2.0, -19.0] by 0.5 m.",
      "West edge is SAWAH (x < -2.0): a wet field, not a hazard corridor — no actor, prop or camera may stand IN the sawah water; the sepeda_onthel [-3.2, -16.0] sits on the west GROUND strip clear of the field (hazardCorridors below list only the carriageway).",
      "S7 two-shot (L-034, DIHITUNG bukan ditebak): kepala Pak Slamet [2.0, 1.42, -19.0] dan Pak RT [3.0, 1.45, -20.0] berjarak 1,41 m; dari kamera [-0.5, 1.5, -14.5] angular separation = 3,42°, jarak kamera→Slamet 5,15 m; horizontal FOV pada fov 46 = 26,84° — kedua wajah + lebar kepala (~2,7° + ~2,1°) = ~8,2° < 26,84° ✓ muat dengan margin ~9° tiap sisi, TAPI kepala rapat (jarak antar tepi ~1,0°) dan bahu Slamet (±3,1°) hampir menyentuh tepi kiri wajah Pak RT — VERIFIKASI di pre-viz S7: wajah Pak RT jangan sampai tertutup bahu Slamet.",
      "Pak Ustadz walks from [1.0, -21.0] to [1.0, -22.5] during S12 (walk, on screen) — the camera stands NORTH of him [0.5, -24.5] looking SOUTH, so he walks TOWARD the camera into his mark, face visible the whole shot; he never crosses the camera ray. (Ep 2 S10 lesson: never film a speaking walker from behind.) Pak RT moves from the street (S13) to the musala interior ladder (S16) OFF-SCREEN during the S15->S16 dissolve (fakta-unik precedent: repositioning off-screen between shots, never a visible teleport mid-shot).",
      "Sodium-vapor night: the WARM sodium lamp + Pak RT's flashlight are the key lights; the COOL source is moonlight + night fog (blue wash, NOT a second lamp). MALAM HARUS TETAP TERBACA — faces must never become dark blobs (residual ep 2 S16): the sodium lamp at [5.0, 2.0, -17.5] + the flashlight HeldProp + the pos ronda lantern keep every speaking face lit; verify at pre-viz S1/S7/S12.",
      "S13 note (measured, story.ts comment overstates it): Pak RT 'listens at the frame edge' — but from the S13 camera [1.0, 1.5, -24.8] he sits 22.6 deg off-axis vs 9.16 deg half-FOV (fov 32): he is OUT of frame, not at the edge. Harmless (he is not the speaker), but the beat intent must not claim his presence in S13.",
      "House side walls facing the street WAJIB have terrace/fence/carport detail (L033) — never a bare plaster side filling the frame. The east houses face WEST (detailed fronts toward the road); the S3/S4 wides show fronts, not blank sides.",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.0 },
    ],
  },
  {
    // Musala interior — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates (built
    // Fase 2 via createPBRRoomShell, NOT a second SitePlan roll),
    // no street, no horizon ring, no second seed. scene label
    // "musala_interior" in story.ts; shots S16-S19 are the ONLY shots
    // that show it. biome "indoor_enclosed" exempts it from the
    // exterior hazardCorridors requirement.
    id: "musala_interior",
    name: "Musala Interior — Ruang Salat + Loteng (Malam Jam 2 Pagi)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "02:00",
    surfaces: [
      { id: "lantai_musala", kind: "interior_floor", topY: 0, xMin: -4, xMax: 4, zMin: -4, zMax: 4 },
      { id: "loteng_musala", kind: "interior_floor", topY: 2.4, xMin: -2, xMax: 2, zMin: -4, zMax: -2 },
    ],
    heroProps: [
      // Rak sandal santri (SitePlan signature): sandal rack near the
      // musala entrance. KNOWN LIMIT (ep2 precedent, same residual):
      // the locked interior cameras look due north with fov 40-46
      // (horizontal half-FOV ~11.6-12.7 deg), so a rack at x 2.5
      // reads in NO interior shot — it is built (honest architecture,
      // near the entrance) and the gate text-check passes, but its
      // on-screen visibility needs a camera-look tweak or a prop move
      // — coordinator's call; the stills checklist will confirm.
      { id: "rak_sandal_santri", role: "hero", kind: "prop", x: RAK_SANDAL_POS[0], y: 0, z: RAK_SANDAL_POS[2], radius: 0.9, height: 1.2, explicitColor: "#674d31" },
      // Kotak loteng musala (SEASON MYSTERY): locked wooden box in
      // the attic — dusty, old rusty padlock, faded label that does
      // NOT read (deliberate — a clue, not an answer) + GORESAN BARU
      // beside the padlock (THIS episode's clue — MUST read in S18/S19
      // stills). The box is the S17-S19 subject; its contents (letter
      // + old Ramadan checklist) are NOT shown and NOT revealed until
      // the start of Ramadan.
      { id: "kotak_loteng_musala", role: "hero", kind: "prop", x: KOTAK_LOTENG_POS[0], y: 2.6, z: KOTAK_LOTENG_POS[2], radius: 0.5, height: 0.4, explicitColor: "#674d31" },
      // Mimbar kecil: the small pulpit at the north end of the prayer
      // hall — gives the interior its musala identity. Offset x 1.5 so
      // it does NOT sit directly below the attic box from the S16/S17
      // cameras ([SILHOUETTE] kotak & mimbar).
      { id: "mimbar_musala", role: "hero", kind: "prop", x: 1.5, y: 0, z: -3.5, radius: 0.6, height: 2.0, explicitColor: "#285741" },
    ],
    ambientProps: [
      // [LIVED_IN_DENSITY]: 6 real pieces — sajadah rows, cleaning
      // tools, books, interior lamp, fan.
      { id: "sajadah_barisan", role: "ambient", kind: "prop", x: 0, y: 0.02, z: -0.5, radius: 1.5, height: 0.05, explicitColor: "#3c6b66" },
      { id: "sapu_lidi", role: "ambient", kind: "prop", x: -2.2, y: 0, z: 0.0, radius: 0.15, height: 1.2, explicitColor: "#c9b458" },
      { id: "ember_air", role: "ambient", kind: "prop", x: 0.5, y: 0, z: 2.8, radius: 0.25, height: 0.35, explicitColor: "#505a64" },
      { id: "kitab_doa_rak", role: "ambient", kind: "prop", x: -2.5, y: 0.5, z: -2.5, radius: 0.5, height: 1.0, explicitColor: "#285741" },
      { id: "lampu_gantung_interior", role: "ambient", kind: "lantern", x: -2.0, y: 2.8, z: 1.5, radius: 0.2, height: 0.4, explicitColor: "#e8b64c" },
      { id: "kipas_angin", role: "ambient", kind: "prop", x: 2.45, y: 0, z: -2.8, radius: 0.3, height: 1.4, explicitColor: "#3e627a" },
    ],
    baseMaterialPalette: [
      { id: "lantai_musala", albedoHex: "#c9bfa5", roughness: 0.8 },
      { id: "dinding_musala", albedoHex: "#f2ecdf", roughness: 0.85 },
      { id: "kayu_mimbar", albedoHex: "#285741", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Interior is a per-shot .visible group with LOCAL coordinates (L090) — never co-visible with the street; the prayer hall and the attic are two zones of the SAME interior location (attic floor y 2.4, north end z -4..-2).",
      "Kotak label MUST NOT read (deliberate — the faded label is a clue, not the answer). If the label accidentally reads in stills, blur/fade it in world.ts. The GORESAN BARU beside the padlock MUST read (S18/S19) — it is this episode's clue, not the label.",
      "Pak RT climbs to the attic during the S15->S16 dissolve (off-screen) — never a visible teleport mid-shot. The ladder is CENTRED on the stair notch [0, -1.75] (ep2 pre-viz lesson: x -1.3 put him ~40 deg off the locked S16 camera axis, out of frame). Pak RT stays LOW on the ladder (card base y 0.4, head ~y 2.0) so his head stays BELOW the box sightline in S17.",
      "Kipas angin at [2.45, -2.8], NOT [2.8, -2.8]: the room shell's east wall inner face is x 2.8, so the breakdown spot clips the wall (ep2 measured deviation, kept).",
      "Interior at 02:00 is lit by the hanging lamp + Pak RT's flashlight (warm practicals) — the attic box must stay readable in the dark (residual ep 2 S16: Pak RT's head was a dark blob); verify at pre-viz S17/S18.",
      "Rak sandal santri MUST be built (SitePlan signature) even though the locked interior cameras cannot see it from x 2.5 — see heroProps note; coordinator's call on a camera tweak.",
    ],
  },
  {
    // Dalil Cutaway diorama — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates, no street,
    // no horizon ring, no second seed. scene label "cutaway_kebun" in
    // story.ts; the two cutaway shots (S14-S15) are the ONLY shots that
    // show it. biome "indoor_enclosed" exempts it from the exterior
    // hazardCorridors requirement.
    id: "cutaway_kebun",
    name: "Dalil Cutaway — Tiga Petak Kebun Tanam–Siram–Panen",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "diorama_floor", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Papan kebun: the cutaway rig. One garden bed with three plots
      // side by side (Rajab: bibit, Sya'ban: disiram, Ramadan: panen)
      // on its face, at diorama centre. Backdrop: a >= 2 m musala-gradient
      // panel behind the board (no void). All labels >= 0.5 m wide,
      // fontSize >= 40. NO brain, NO belt (those tokens SKIP).
      { id: "papan_kebun", role: "hero", kind: "prop", x: PAPAN_KEBUN_CENTER[0], y: 0, z: PAPAN_KEBUN_CENTER[2], radius: 1.8, height: 2.4, explicitColor: "#2e4a6b" },
      // Label "KATA ULAMA — BUKAN HADITS": the status label EAST of
      // the board that LIGHTS UP IN SEQUENCE during S14-S15 (stepped
      // state change on the label material's emissiveIntensity —
      // satisfies [EDU_MECHANISM_STATIC]). Attached to the board (L066).
      { id: "label_kata_ulama", role: "hero", kind: "prop", x: 1.8, y: 0.3, z: -1.8, radius: 0.9, height: 0.5, explicitColor: "#facc15", support: { relation: "attached-to", targetId: "papan_kebun" } },
    ],
    ambientProps: [
      // Strip latihan: the practice placard WEST of the board
      // ("Senin-Kamis · Ayyamul Bidh"). Attached to the board (L066).
      // Label >= 0.5 m wide, fontSize >= 40.
      { id: "papan_latihan", role: "ambient", kind: "prop", x: -1.8, y: 0.3, z: -1.8, radius: 0.9, height: 0.5, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_kebun" } },
    ],
    baseMaterialPalette: [
      { id: "papan_biru", albedoHex: "#2e4a6b", roughness: 0.7 },
      { id: "kertas_latihan", albedoHex: "#f5efdc", roughness: 0.85 },
      { id: "emas_ulama", albedoHex: "#facc15", roughness: 0.4 },
    ],
    hazardWatchlist: [
      "Cutaway labels MUST be >= 0.5 m wide with fontSize >= 40 ([EDU_LABEL_TOO_SMALL]) — the 'KATA ULAMA — BUKAN HADITS' label, the three plot labels (Rajab / Sya'ban / Ramadan) and the 'Senin-Kamis · Ayyamul Bidh' strip must read in pixels at 1080p.",
      "Cutaway rig MUST have a >= 2 m sky/backdrop panel ([EDU_VOID_BACKDROP]) — never a beige void.",
      "Cutaway update(t) MUST move a mechanism visibly ([EDU_MECHANISM_STATIC]): the label lights up in sequence (stepped emissive change) AND the camera orbits the board. A static board fails the gate.",
      "Kata ulama / hadits text on screen MUST match SCRIPT.md §DALIL kata-per-kata — never write 'Nabi bersabda' for the tanam-siram-panen saying. If in doubt, drop the citation and keep the meaning only. NEVER present the doa as 'Nabi bersabda' without the dhaif qualification.",
      "FRAMING NOTE (cutaway worker, measured): the locked S14/S15 orbit (radius 3.0/4.2 m, fov 38) shows only ±0.58 m (S14) / ±0.81 m (S15) of horizontal iris at the diorama plane — the banner + strip + centre plot read full in S14, the side plot labels read full in S15 as the orbit sweeps each plot to the centre. Same pattern as ep 2's placard (out of iris S12, in via pan S13) — not a defect.",
    ],
  },
];

const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };
const MUSALA_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Bedug Bunyi Sendiri?!", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [1.2, 1.5, -18.6], look: [3.0, 1.45, -20.0], fov: 38, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1-S2): S1 macro bedug berbunyi sendiri di serambi gelap (pemukul bergerak) + teks layar 'SIAPA YANG MUKUL BEDUG?' + overlay tipografi 'KAMPUNG RAMADHAN' (~0,5-1 dtk) + gasp Pak RT [gasps] (audio tag, tanpa kata, f0-f15); S2 Pak RT CU '[gasps] Bedugnya... bunyi sendiri?!' (f15-f82, dia bicara, senter di tangan). Beat camera = S2 CU (kamera dialog beat ini — S1 macro tidak punya aktor; L-035: Pak RT masuk frame di S2, bukan S1).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "bangun_panik" },
  },
  {
    id: 2, label: "Setup — Tiga Malam Berturut-turut", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [0.5, 1.8, -17.5], look: [3.0, 1.3, -21.0], fov: 52, roll: 0 },
    beatIntent: "SETUP 2-6 dtk (S3): narrator VO 'Tiga malam berturut-turut, bedug musala bunyi jam dua pagi —' (S3, wide malam: Pak RT + bedug + jemuran sarung + jemur gabah + jalan musala) — Pak RT tetap menatap bedug dengan muka panik (state bangun_panik dipertahankan dari beat 1).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "bangun_panik" },
  },
  {
    id: 3, label: "Pasti Hantu Penunggu Musala!", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [3.28, 1.4, -17.35], look: [3.03, 1.32, -20.0], fov: 42, roll: 0 }, // speakerCloseShot u=0 pose (S6)
    beatIntent: "KEYAKINAN SALAH (S4-S6): narrator VO 'tiap Pak RT sampai, suaranya berhenti, musala kosong.' (S4 wide kedatangan + S5 medium kedatangan — dua sudut pada satu kedatangan) lalu Pak RT (v3) '[gasps] Pasti hantu penunggu musala! Bawa garam, pasang CCTV!' (S6, speaker MCU: kantong garam di tangan + HP bekas CCTV). Dugaan hantu adalah KESALAHAN Pak RT — bukan ajaran; Pak Ustadz (beat 8) + narator (beat 9) mengalihkan ke latihan ibadah.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "yakin_hantu" },
  },
  {
    id: 4, label: "Pak Slamet Paling Takut — Pura-pura", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [-0.5, 1.5, -14.5], look: [2.5, 1.42, -19.5], fov: 46, roll: 0 },
    beatIntent: "PETUNJUK PERILAKU (S7): Pak Slamet (v3) '[gasps] Saya paling takut, Pak RT! Jangan tinggalin saya sendiri!' — two-shot Pak Slamet + Pak RT; Slamet PALING ketakutan — PURA-PURA (dia pelakunya, menutupi dengan ikut panik). L-034 DIHITUNG: separasi angular 3,42° vs horizontal FOV 26,84° — kedua wajah muat, kepala rapat (verifikasi pre-viz). Sarung yang dipakai Slamet di sini (#2e4a6b + gold stripes #e8c95a, pattern 'stripes') adalah kain yang SAMA dengan sarung ketinggalan di S8.",
    speakingActor: { id: "pak_slamet", pos: PAK_SLAMET_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_slamet", pak_slamet: "takut_pura_pura" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
  },
  {
    id: 5, label: "Petunjuk 1 — Sarung Ketinggalan", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [4.0, 0.6, -19.05], look: [3.9, 0.25, -20.45], fov: 40, roll: 0 }, // S8 macro u=0 pose (R1 fix 2026-12-09: south face-on, was west grazing [2.6, 0.7, -20.8])
    beatIntent: "PETUNJUK VISUAL 1 (S8): narrator VO 'Petunjuknya aneh: sarung ketinggalan dekat bedug, ...' — MACRO sarung ketinggalan di dekat bedug (sarung Pak Slamet — kain/pola SAMA dengan yang dipakainya di S7; penonton yang menonton ulang akan sadar). TIDAK ADA aktor di frame (macro prop saja).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
  },
  {
    id: 6, label: "Petunjuk 2+3 — Jejak Sandal + Ketukan Rapi", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [1.8, 1.8, -17.9], look: [2.5, 0.3, -19.0], fov: 42, roll: 0 }, // S9 macro u=0 pose (R1 fix 2026-12-09: steep ~49 deg down, was low grazing [1.5, 0.7, -19.5])
    beatIntent: "PETUNJUK VISUAL 2+3 (S9): narrator VO '...jejak sandal basah di tangga.' (ekor N5) lalu 'Ketukannya makin rapi tiap malam — kayak orang latihan.' (N6) — MACRO jejak sandal basah di tangga musala; ketukan rapi = orang latihan, bukan hantu. TIDAK ADA aktor di frame (macro prop saja).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
  },
  {
    id: 7, label: "Re-hook — HP Ngerekam Kosong, Bedug Tetap Bunyi!", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [2.5, 1.45, -18.4], look: [3.0, 1.32, -20.0], fov: 42, roll: 0 }, // S10 MCU u=0 pose (R1 fix 2026-12-09: pulled back + widened so the phone reads; Fase 1 pose [2.5, 1.4, -19.0]/fov 36 was the tight phone CU)
    beatIntent: "RE-HOOK ~26 dtk (S10-S11): Pak RT (v3) '[gasps] HP ngerekam kosong, tapi bedugnya tetap bunyi!' — S10 CU HP bekas: rekaman CCTV menunjukkan KOSONG (Pak RT memegang HP, muka panik); S11 macro bedug berbunyi LAGI, close-up, tidak ada siapa-siapa di sana (narasi Pak RT jadi VO atas macro).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "panik_hp_kosong" },
  },
  {
    id: 8, label: "Pak Ustadz Datang — Bedug Itu Tradisi Sahur", locationId: "jalan_musala_malam", mood: NIGHT,
    camera: { pos: [0.5, 1.4, -24.5], look: [1.0, 1.15, -20.7], fov: 46, roll: 0 }, // followTrackShot u=0 pose (S12)
    beatIntent: "PELURUSAN (S12-S13): Pak Ustadz masuk dari selatan sambil ketawa (v3) '[chuckles] Bedug itu tradisi bangunin sahur. Rajab ini waktunya latihan.' S12 medium (dia jalan 1,5 m ke mark-nya sambil bicara, menghadap kamera; kamera utara melihat ke SELATAN — cross-axis); S13 CU lebih ketat (cut, size x2,58). Pak RT mendengarkan (mulut tertutup, dash) — di S13 dia TERUKUR di luar frame (22,6° off-axis vs half-FOV 9,16°), bukan 'tepi frame'.",
    speakingActor: { id: "pak_ustadz", pos: PAK_USTADZ_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_ustadz", pak_ustadz: "datang_ketawa" },
    actorMotions: [{ id: "pak_ustadz", mode: "walk", from: [1.0, 0, -21.0], to: PAK_USTADZ_BASE, durationSec: 2.77 }],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
  },
  {
    id: 9, label: "Dalil Cutaway — Tanam, Siram, Panen", locationId: "cutaway_kebun", mood: CUTAWAY_MOOD,
    camera: { pos: [-1.03, 2.25, 0.92], look: [0, 1.65, -1.9], fov: 38, roll: 0 }, // cutawayBrollShot u=0 pose (S14)
    beatIntent: "DALIL CUTAWAY (S14-S15, mulai 68% runtime): narrator v2 tenang — 'Kata ulama, Rajab bulan menanam, Sya'ban menyiram, Ramadan menuai — latihannya puasa Senin-Kamis dan Ayyamul Bidh.' Visual: tiga petak kebun (Rajab bibit, Sya'ban disiram, Ramadan panen) + label 'KATA ULAMA — BUKAN HADITS' MENYALA BERGILIRAN + strip 'Senin-Kamis · Ayyamul Bidh'. NO science mechanism — this is a dalil visualisation (qa_edu_cutaway checked Fase 2).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
  },
  {
    id: 10, label: "Naik Loteng Cari Hantu — Nemu Kotak Terkunci", locationId: "musala_interior", mood: MUSALA_MOOD,
    camera: { pos: [0, 1.5, 1.5], look: [0, 1.8, -1.0], fov: 40, roll: 0 },
    beatIntent: "LOTENG (S16): narrator VO 'Naik loteng cari hantunya, Pak RT malah nemu kotak terkunci.' — Pak RT di tangga loteng (naik off-screen selama dissolve S15->S16), senter di tangan, menatap ke atas ke arah kotak. Kamera melihat ke atas (look-up); tangga + loteng terbaca; kepala Pak RT RENDAH (card base y 0.4) supaya tidak menutupi kotak.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "nemu_kotak" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_TANGGA }],
    requiredInFrameProps: ["kotak_loteng_musala"],
  },
  {
    id: 11, label: "Goresan Baru — Isinya Apa? Komen Tebakan Kalian!", locationId: "musala_interior", mood: MUSALA_MOOD,
    camera: { pos: [0, 2.0, 0.5], look: [0, 2.6, -3.0], fov: 44, roll: 0 },
    beatIntent: "CLOSING MYSTERY + CTA (S17-S19): narrator — 'Gembok berdebu tebal, tapi ada goresan baru — ada yang nyoba buka kotak ini. Isinya apa? Komen tebakan kalian!' S17 medium: Pak RT di tangga menatap kotak kayu berdebu bergembok tua; S18 parallax reveal: gembok + GORESAN BARU di sampingnya HARUS TERBACA; S19 CU kotak + teks layar 'ISINYA APA? KOMEN TEBAKAN KALIAN'. Misteri TIDAK diungkap di episode ini (jawaban musim: surat + checklist persiapan Ramadan generasi dulu, dibuka awal Ramadan).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "nemu_kotak" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_TANGGA }],
    requiredInFrameProps: ["kotak_loteng_musala"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Bedug Bunyi Sendiri",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "bangun_panik", toState: "yakin_hantu", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "yakin_hantu", toState: "dengar_slamet", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "dengar_slamet", toState: "panik_hp_kosong", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "panik_hp_kosong", toState: "dengar_ustadz", triggerBeatId: 8 },
    { actorId: "pak_rt", fromState: "dengar_ustadz", toState: "nemu_kotak", triggerBeatId: 10 },
  ],
  propTimelines: [
    // The bedug sounds all episode (its beater moves in S1/S11); the
    // sarung + jejak are already there when the episode opens (left
    // there before — the clues predate Pak RT's arrival). The kotak
    // appears only in beats 10-11 (the closing mystery).
    // The HP CCTV + kantong garam are 2D-welded HeldProps (L019), not
    // placed props, so they have no timeline entry; the pos ronda
    // shelter is a world.ts structure, not a placed prop.
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bedug_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sarung_bedug", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "jejak_sandal_basah", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "jemuran_sarung_panjang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "jemur_gabah_halaman", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rak_sandal_santri", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "mimbar_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kotak_loteng_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, b.id >= 10 ? "parked" : "absent"])) },
    { propId: "papan_kebun", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "label_kata_ulama", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_pesantren_masjid", // SitePlan v2 (seed 695774, tag musala-bedug)
    villageArchetype: "kampung_pesantren_masjid",
    primaryTimeMood: "sodium_vapor_night",
    contextualStructures: [
      "kampung_pesantren_masjid + kampung_sawah_pematang straight street (4.0 m alley, 54 m; edges sawah|houses; hero lot RIGHT z -17.5, staging north, vista house x 6 z -32; SitePlan v2 seed 695774)",
      "Musala on the reserved right lot (pelana_genteng roof, plaster wall, teras_terbuka facade; sodium lamp on its front; serambi extending north to cover the bedug)",
      "Bedug besar di serambi musala + sarung ketinggalan + jejak sandal basah di tangga — the mystery set (S1/S8/S9/S11)",
      "Pos ronda shelter at the street's north end + jemuran sarung panjang + jemur gabah halaman — the north-end set + two of the three SitePlan signatures (third: rak sandal santri, interior)",
      "Night light: warm sodium lamp ('lampu sodium musala', visible fixture) + Pak RT's flashlight (key light) + pos ronda lantern vs cool moonlight + night fog (blue wash); far field kampung with teras_sawah / beringin / lumbung silhouettes",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Bedug set (big bedug drum + stand + moving beater in the musala serambi — hero prop, defineHeroProp bedug_musala; drum-face centre y 1.2)",
      "Sarung set (forgotten sarong on the ground by the bedug — hero prop, defineHeroProp sarung_bedug; SAME cloth #2e4a6b + gold stripes #e8c95a (pattern 'stripes') as Pak Slamet's sarung in S7)",
      "Jejak sandal set (wet sandal footprints at the foot of the musala stairs — hero prop, defineHeroProp jejak_sandal_basah)",
      "HP CCTV set (old phone, screen lit — hero prop, defineHeroProp hp_cctv; 2D-welded HeldProp once held, L019)",
      "Garam set (small salt pouch — hero prop, defineHeroProp garam_hantu; 2D-welded HeldProp, L019)",
      "Musala set (pelana house + sodium lamp + serambi + terrace on the hero lot — defineHeroProp musala)",
      "Jemuran sarung set (long sarong clothesline — SitePlan signature, defineHeroProp jemuran_sarung_panjang)",
      "Jemur gabah set (grain drying on a woven mat — SitePlan signature, defineHeroProp jemur_gabah_halaman)",
      "Pos ronda set (guard-post shelter at the north end — SitePlan-adjacent structure, built in world.ts as a roof structure over the bench + lamp, NOT a clearance-checked prop — a shelter contains its bench/lamp so [CLEARANCE] cannot express it)",
      "Rak sandal santri set (sandal rack in the musala interior — SitePlan signature, defineHeroProp rak_sandal_santri)",
      "Kotak loteng set (locked dusty wooden box + rusty padlock + faded unreadable label + FRESH SCRATCH beside the padlock in the attic — hero prop, defineHeroProp kotak_loteng_musala; season mystery)",
      "Papan kebun set (three garden plots Rajab/Sya'ban/Ramadan + 'KATA ULAMA — BUKAN HADITS' label + 'Senin-Kamis · Ayyamul Bidh' strip — Dalil Cutaway rig for qa_edu_cutaway)",
    ],
    surpriseDevices: ["bedug_macro_hook", "ghost_scare_gag", "clue_macro_pair", "rehook_empty_recording", "bedug_sounds_again", "dalil_garden_cutaway", "attic_box_scratch_cliffhanger"],
    signStylesUsed: ["papan_kayu_cat", "poster_kertas", "papan_kapur"],
    roadZoningApplied: true,
  },
};
