// Biji Kurma yang Tumbuh — PENUTUP RAJAB — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is ESTIMASI Fase 1
// (TOTAL 2654f, 88,47 dtk — retime dari words.json RIIL di Fase 2;
// 154 kata script / 157 entri aligner incl. 3 token "—"; shot starts
// mengikuti estimasi durasi line: narator v2 ~2,6 kata/dtk, dialog v3
// ~1,8 kata/dtk + jeda base 0,3 dtk + beat visual — lihat story.ts).
//
// JAWABAN MISTERI REMAKE — DIUNGKAP DI EPISODE INI, DETIK 1-2, DALAM
// GAMBAR: fajar pecah, sosok berlantera membuka lenteranya — PAK
// USTADZ. Sudah bertahun-tahun dia jalanin anak-anak ke musala tiap
// subuh, lentera di tangan, biar mereka nggak jalan gelap sendirian.
// (Also recorded in SCRIPT.md, story.ts, comms/muse.md.)
//
// JAWABAN MISTERI EPISODE INI — DIJAWAB DI EPISODE INI JUGA: siapa yang
// nanam tiga biji kurma di depan musala? BUDI, 9 tahun — biji dari 3
// kurma yang dia sedekahkan ke Pak RT (ep 4).
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; kotak dibuka awal Ramadan (8 Feb 2027). Petunjuk BARU episode
// ini: gembok kotak MENGKILAP (baru diminyaki) + tulisan kapur "8 FEB"
// di atas tutup kotak, di samping tasbih. Kotak TETAP tidak dibuka.
//
// JEMBATAN SERIAL (bukan misteri Rajab): flash sangkar burung +
// kicau jam 3 pagi SETELAH CTA, gambar tanpa penjelasan — benang
// pertama serial "Selangkah di Depan" / "Musim Gantangan".
//
// kampung_jawa_pekarangan (SitePlan v2, ESTIMASI Fase 1 — roll NYATA di
// Fase 2 via plan_site.mjs, typology + seed BARU; JANGAN reuse seed
// episode lama) x golden_warm (fajar → pagi + god rays + morning_mist):
// jalan lurus 52 m di pekarangan Jawa, tepi kebun — layout "straight",
// hero lot LEFT z=-17 (musala — KEBALIKAN 4/4 episode lama yang hero
// lot-nya KANAN; lihat rootcause layout-report), staging north, vista
// house (-8, 0, -31) (off-centre), light pair warm "lampu sodium
// musala" / cool "kabut pagi biru". Far field theme "pekarangan_jawa",
// landmarks pohon_mangga / beringin / menara_musala. SATU transisi
// cahaya fajar → pagi, DITANDAI cahaya (bukan timeJump): S1–S2 golden
// fajar, S3–S35 golden pagi. Dalil Cutaway adalah diorama (exempt dari
// time continuity — scene mengandung "cutaway").
//
// GEOMETRY — ESTIMASI Fase 1 (bukan hasil ukur; replay
// createVillageStreet + qa_world_audit di Fase 2): street 52 m, alley
// 3.7 m (carriageway |x| <= 1.85, road surface x -2.75..2.75); hero lot
// anchor [-5.2, 0, -17.5] (lot x -7.3..-3.1, z -20.1..-13.9); musala
// body x -7.2..-3.2, z -20.5..-14.5 (rotY +PI/2, front faces EAST
// toward the street); pintu rumah Pak RT di sisi timur [2.5, -6.0]
// (door set piece menjorok dari deret rumah timur ke tepi jalan);
// tunas di halaman musala [-2.6, -14.5] (di tepi barat jalan, DI LUAR
// carriageway |x| <= 1.85 — bed bunga, bukan penghalang jalan).
//
// PAK RT BERPINDAH (off-screen, selama dissolve — preseden ep 4 S17):
// pintu [2.5, -6.0] (S1–S4) → tunas [-1.2, -13.5] (S5–S14, selama
// dissolve S4→S5) → ngumpet [1.8, -12.5] (S15–S17, selama dissolve
// S14→S15) → tanam [-1.4, -14.2] (S26–S27, selama dissolve S25→S26)
// → tunas [-1.2, -13.5] (S28–S31, selama dissolve S27→S28). TIDAK ADA
// teleport di tengah shot.
//
// GARAM (jujur, bukan hilang): garam HANYA 2D HeldProp di tangan Pak RT
// di S17 (L10 arc beat — dia bawa garam lalu BERHENTI sendiri, garam
// tetap di tangan, tidak jadi dipakai, TIDAK ada garis garam). TIDAK ADA
// prop 3D garam (prop yang tak pernah terlihat di tanah akan gagal
// [PROP_NEVER_VISIBLE]); TIDAK ADA shot dengan subject garam. Bukan
// adegan menabur: tidak ada garam yang keluar dari tangan di shot mana
// pun — klausa lama "garam TIDAK ditabur" adalah false positive gate
// [ACTION_NOT_STAGED] (verba dalam negasi), diperbaiki 2026-12-10.
// Meteran juga 2D HeldProp (S13–S14). Lentera Pak Ustadz 2D-welded
// HeldProp + PointLight hangat (L019 — lentera ada di daftar 2D-welded
// AGENTS.md); TIDAK ADA prop 3D lentera. Sangkar burung 3D (flash S35)
// — digantung di pohon mangga, BUKAN dipegang.
//
// DALIL CUTAWAY (rig — desain di sini supaya gate qa_edu_cutaway
// lolos; dibangun worker cutaway paralel di cutaway.ts):
// diorama tunas tumbuh (biji → tunas → pohon kurma) + label
// "HR MUSLIM 1631" + "SEDEKAH JARIYAH" + pepatah "Rajab menanam,
// Sya'ban menyiram, Ramadan menuai" (label kecil "pepatah ulama" —
// JUJUR BUKAN hadits) — narasi L14 memparafrase hadits shahih
// (HR Muslim 1631) dengan akurat + atribusi "Nabi bersabda" — BENAR.
// Label >= 0,5 m, font >= 40, backdrop >= 2 m, mekanisme HARUS
// bergerak (tunas tumbuh bertahap + cahaya bergiliran —
// [EDU_MECHANISM_STATIC]). TIDAK ADA otak/belt di rig ini.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  BOTOL_POS,
  BUDI_POS,
  KOTAK_POS,
  MUSALA_POS,
  PAK_RT_DOOR,
  PAK_RT_NGUMPET,
  PAK_RT_TANAM,
  PAK_RT_TUNAS,
  PAK_USTADZ_FAJAR,
  PAK_USTADZ_POS,
  PAPAN_JARIYAH_POS,
  RAFIA_POS,
  SANGKAR_POS,
  TASBIH_POS,
  TUNAS_POS,
} from "./story";

// TANAH BASAH (evidence MYSTERY, story.ts:163) — DEKLARASI STATE LOKASI,
// BUKAN prop geometris: tanah di sekitar bed tunas yang basah tiap pagi
// (disiram Budi sebelum Subuh), terbaca di macro S12. Sengaja TIDAK
// didaftarkan sebagai heroProps: ia adalah kondisi permukaan tanah (patch
// basah di sekeliling bed), bukan benda padat — mendaftarkannya sebagai
// prop akan false-fail [CLEARANCE] terhadap tunas_kurma (jarak 0,25 m)
// dan membalik realitas (tunas BERDIRI DI tanah basah, bukan sebaliknya).
// Fase 2 (world.ts): render sebagai patch material tanah basah di
// permukaan bed (kilau air pagi), bukan objek terpisah.
export const TANAH_BASAH_POS: V3 = [-2.4, 0, -14.35]; // Titik tengah patch basah (target macro S12) — state lokasi, bukan prop.

// Re-exported so the world audit can corroborate the declared tunas
// position (the tunas bed in world.ts is placed from TUNAS_POS);
// TUNAS_POS itself is the single source of truth in story.ts.
export { TUNAS_POS };

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// kampung_jawa_pekarangan (SitePlan v2, ESTIMASI Fase 1 — roll nyata
// Fase 2): 3.7 m alley (|x| <= 1.85), straight 52 m, edges kebun|houses,
// hero lot LEFT x -7.3..-3.1, z -20.1..-13.9, lot centre [-5.2, 0,
// -17.5], staging north, vista house (-8, 0, -31).
// Musala front faces EAST toward the street; the tunas bed sits in the
// forecourt strip at the road's west edge [-2.6, -14.5], clear of the
// carriageway. Pak RT's door set juts from the east house row to the
// road edge at [2.5, -6.0]. Speakers stand on the terrace / forecourt /
// road edge, never behind a table or cart.
// ---------------------------------------------------------------------------
export const MUSALA_CENTRE: V3 = [-5.2, 0, -17.5]; // Musala LOT ANCHOR + VISUAL CENTRE (sama — Fase 1 estimasi; world.ts places the building HERE, literal, rotY +PI/2; front faces EAST toward the street).
export const PINTU_POS: V3 = [2.5, 0, -6.0]; // Pintu rumah Pak RT (door set piece — terrace + front wall + door leaf, world-built at the story.ts PAK_RT_DOOR; front wall plane x ~1.9, door leaf opens INWARD (west) during S1 — Pak RT keluar dari pintu di fajar).
export const TERAS_PINTU_POS: V3 = [2.5, 0, -6.0]; // Teras pintu centre (apron x 1.0..4.0, z -7.4..-4.6, top y 0.02 — lebar 3,0 m supaya footprint pintu r1.5 (x 1.0..4.0) tidak overhang, [DECK_OVERHANG] DIPERBAIKI 2026-12-10).
export const BED_TUNAS_POS: V3 = [-2.6, 0.15, -14.5]; // Bed of 3 tunas (TUNAS_POS, story.ts) — three textured seedlings in a row, each tied with colourful raffia.
export const BOTOL_AIR_POS: V3 = [-2.2, 0.1, -12.8]; // Botol air mineral bekas, tutup dilubangi (BOTOL_POS, story.ts) — dropped at the road edge 1,75 m from the tunas bed (Budi's watering tool).
export const POHON_MANGGA_POS: V3 = [3.2, 0, -3.0]; // Pohon mangga sisi timur (flash S35: sangkar tergantung di dahannya).
export const POT_BUNGA_POS: V3 = [-2.6, 0, -19.5]; // Terracotta pot + plant on the musala forecourt (north of the lot front).
export const BALE_BAMBU_POS: V3 = [2.8, 0, -12.0]; // Bamboo daybed on the east shoulder — Pak RT ngumpet DI BALIKNYA (S15–S16).
export const TUMPUKAN_KAYU_POS: V3 = [4.8, 0, -13.0]; // Firewood stack on the east ground.
export const SEPEDA_POS: V3 = [-3.4, 0, -10.0]; // Bicycle leaning at the kebun edge (west).
export const TONG_SAMPAH_POS: V3 = [2.4, 0, -20.6]; // Grey metal bin north of the lot.
export const GEROBAK_POS: V3 = [2.6, 0, -22.2]; // Gerobak dorong parkir in the north yard.
export const LAMPU_SODIUM_POS: V3 = [-3.0, 2.0, -17.5]; // Sodium lamp on the musala front EAST wall (warm half of the morning look). x -3.0 = 0,2 m di depan muka timur musala (body x -7.2..-3.2) — BUKAN -4.8 (angka itu copy geometri ep 4 yang mukanya menghadap BARAT; di sini muka menghadap TIMUR, dan -4.8 menaruh lampu 0,4 m dari kotak loteng → CLEARANCE palsu).
export const VISTA_HOUSE_POS: V3 = [-8, 0, -31]; // Vista house closing the north end (off-centre by design).
export const AYAM_1_POS: V3 = [-3.0, 0, -8.5]; // Chicken on the kebun edge (typology: ayam berkeliaran).
export const AYAM_2_POS: V3 = [-3.0, 0, -20.5]; // Chicken on the musala forecourt north.
export const PAPAN_JARIYAH_CENTER: V3 = [PAPAN_JARIYAH_POS[0], 0, PAPAN_JARIYAH_POS[2]]; // Dalil Cutaway diorama centre (isolated group, NOT street coordinates).

export const LOCATIONS: LocationBible[] = [
  {
    id: "musala_pagi",
    name: "Musala di Lot Kiri + Jalan Kampung — Fajar ke Pagi, Misteri Tunas",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "05:45",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.75, xMax: 2.75, zMin: -26, zMax: 26 },
      { id: "tanah_barat_kebun", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.75, zMin: -26, zMax: 26 },
      { id: "tanah_timur", kind: "ground", topY: -0.02, xMin: 2.75, xMax: 13, zMin: -26, zMax: 26 },
      { id: "tanah_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: -37, zMax: -26 },
      { id: "tanah_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: 26, zMax: 37 },
      { id: "lot_musala", kind: "terrace", topY: 0, xMin: -7.3, xMax: -3.1, zMin: -20.1, zMax: -13.9 },
      { id: "teras_pintu", kind: "terrace", topY: 0.02, xMin: 1.0, xMax: 4.0, zMin: -7.4, zMax: -4.6 },
    ],
    heroProps: [
      // Musala (SitePlan hero lot KIRI): miring_tunggal roof, plaster
      // wall, kios facade. Front faces EAST toward the street; the
      // sodium lamp hangs on its front wall; the loteng (y 2.27) holds
      // the kotak + tasbih, seen through the south-facing loteng
      // window (S30–S32). Declared at the LOT ANCHOR (MUSALA_POS
      // [-5.2, -17.5], Fase 1 estimasi).
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.0, height: 6.5, explicitColor: "#e9dfca" },
      // Tunas kurma (CLUE 1 — the mystery object): bed of 3 textured
      // seedlings in a neat row + colourful raffia ties. The S7/S8/
      // S20/S21 macro target [-2.6, 0.15, -14.5] is the bed top.
      // Sits at the road's WEST EDGE, clear of the 3.7 m carriageway
      // (|x| <= 1.85) — a flower bed, not a road obstacle.
      { id: "tunas_kurma", role: "hero", kind: "prop", x: TUNAS_POS[0], y: 0.15, z: TUNAS_POS[2], radius: 0.5, height: 0.35, explicitColor: "#3f7a3a" },
      // Tali rafia (CLUE 1 + CLUE 2 — evidence MYSTERY, story.ts:163):
      // tiga tali warna-warni (merah/kuning/hijau, satu per tunas,
      // key biji_kurma_rafia_1/2/3, createRaffiaStrand di
      // src/core/texturedProps.ts, reuse tekstur ep 4) diikat di batang
      // tunas. Support on-top-of tunas_kurma (y 0,35 >= top tunas 0,5
      // minus toleransi 0,2 — tali melingkar di batang atas, BUKAN di
      // tanah). Jendela FISIK: "always" (parked set piece — rafia
      // terikat sejak sebelum Subuh, tidak pernah dilepas); jendela
      // BACA: S7 (Clue 1 macro) + S20–S21 (Clue 2 macro) via
      // requiredInFrameProps beat 5 + 14. Catatan Fase 2: deklarasi
      // shots: "always" + .visible di world.ts menyusul saat
      // PlacedPropSpec (src/core/propContract.ts, file BERSAMA) sudah
      // membawa field shots — menambahkannya sekarang memecahkan tsc.
      { id: "tali_rafia", role: "hero", kind: "prop", x: RAFIA_POS[0], y: 0.35, z: RAFIA_POS[2], radius: 0.5, height: 0.1, explicitColor: "#d43d2a", support: { relation: "on-top-of", targetId: "tunas_kurma" } },
      // Botol air berlubang (CLUE 2 pendukung): mineral-water bottle,
      // cap pierced — Budi's watering tool. Flat on the road edge
      // (height 0.1), 1,75 m from the tunas bed.
      { id: "botol_air_lubang", role: "hero", kind: "prop", x: BOTOL_POS[0], y: 0.1, z: BOTOL_POS[2], radius: 0.15, height: 0.25, explicitColor: "#7fb3d5" },
      // Pintu rumah Pak RT (door set piece): terrace + front wall +
      // door leaf at the story.ts PAK_RT_DOOR. Kind "house" (like ep4's
      // pintu) — the set piece is a house front, NOT furniture/plant;
      // it carries NO building collider (the house BODY stays clear
      // of the ROW — see header).
      { id: "pintu_rumah_pak_rt", role: "hero", kind: "house", x: PINTU_POS[0], y: 0, z: PINTU_POS[2], radius: 1.5, height: 3.0, explicitColor: "#cfc1a0" },
      // Kotak loteng (SEASON CLUE): old wooden box in the musala
      // loteng (y 2.6), seen ONLY through the loteng window (S32).
      // Declared y 2.6 / height 0.5 = the box itself; the gembok
      // (mengkilap) + kapur "8 FEB" are FEATURES of this prop (not
      // separate props — they sit on its lid, 0,2 m apart, and would
      // false-fail CLEARANCE as separate circles). Support "inside"
      // the musala (TRUE: the box is inside the hollow building).
      { id: "kotak_loteng", role: "hero", kind: "prop", x: KOTAK_POS[0], y: 2.6, z: KOTAK_POS[2], radius: 0.5, height: 0.5, explicitColor: "#6e5233", support: { relation: "inside", targetId: "musala" } },
      // Tasbih tua (SEASON CLUE): old prayer beads on the box lid,
      // next to the chalk "8 FEB". Support on-top-of the box (TRUE:
      // the beads lie ON the lid — preseden remake v2).
      { id: "tasbih_tua", role: "hero", kind: "prop", x: TASBIH_POS[0], y: 2.9, z: TASBIH_POS[2], radius: 0.15, height: 0.1, explicitColor: "#8a6d3b", support: { relation: "on-top-of", targetId: "kotak_loteng" } },
      // Pohon mangga (flash S35): mango tree on the east side — the
      // sangkar hangs from its branch (L066).
      { id: "pohon_mangga", role: "hero", kind: "prop", x: POHON_MANGGA_POS[0], y: 0, z: POHON_MANGGA_POS[2], radius: 0.4, height: 4.0, explicitColor: "#2f5d33" },
      // Sangkar burung (JEMBATAN SERIAL): birdcage hanging from the
      // mango branch, swaying gently (S35 flash, 3,0 dtk). Attached to
      // the tree (L066).
      { id: "sangkar_burung", role: "hero", kind: "prop", x: SANGKAR_POS[0], y: 2.0, z: SANGKAR_POS[2], radius: 0.3, height: 0.6, explicitColor: "#8a5a34", support: { relation: "attached-to", targetId: "pohon_mangga" } },
    ],
    ambientProps: [
      // Sodium lamp (warm half of the MORNING look — sodium orange
      // #ff9a3c, the dawn light). Hangs on the musala front wall
      // (attached-to, L066). Lit at dawn, off by late morning.
      { id: "lampu_sodium_musala", role: "ambient", kind: "lantern", x: LAMPU_SODIUM_POS[0], y: 2.0, z: LAMPU_SODIUM_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ff9a3c", support: { relation: "attached-to", targetId: "musala" } },
      // [LIVED_IN_DENSITY]: 8 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot forecourt, the east
      // ground or the kebun edge, never on a sightline, never in the
      // carriageway.
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: POT_BUNGA_POS[0], y: 0, z: POT_BUNGA_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "bale_bambu", role: "ambient", kind: "prop", x: BALE_BAMBU_POS[0], y: 0, z: BALE_BAMBU_POS[2], radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: TUMPUKAN_KAYU_POS[0], y: 0, z: TUMPUKAN_KAYU_POS[2], radius: 0.7, height: 0.9, explicitColor: "#674d31" },
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: SEPEDA_POS[0], y: 0, z: SEPEDA_POS[2], radius: 0.7, height: 1.1, explicitColor: "#3e627a" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: TONG_SAMPAH_POS[0], y: 0, z: TONG_SAMPAH_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "gerobak_dorong_parkir", role: "ambient", kind: "prop", x: GEROBAK_POS[0], y: 0, z: GEROBAK_POS[2], radius: 0.75, height: 1.2, explicitColor: "#8a5a34" },
      { id: "ayam_kebun_1", role: "ambient", kind: "prop", x: AYAM_1_POS[0], y: 0, z: AYAM_1_POS[2], radius: 0.2, height: 0.35, explicitColor: "#a85f42" },
      { id: "ayam_kebun_2", role: "ambient", kind: "prop", x: AYAM_2_POS[0], y: 0, z: AYAM_2_POS[2], radius: 0.2, height: 0.35, explicitColor: "#e8e2d2" },
    ],
    baseMaterialPalette: [
      { id: "jalan_beton_lumut", albedoHex: "#888577", roughness: 0.86 },
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "daun_tunas", albedoHex: "#3f7a3a", roughness: 0.7 },
      { id: "genteng_musala", albedoHex: "#864630", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Hero lot KIRI (musala) x -7.3..-3.1, z -20.1..-13.9 — the musala, sodium lamp and forecourt props sit on it, never in the 3.7 m carriageway (|x| <= 1.85). Speakers stand at the door terrace [2.5, -6.0], by the tunas [-1.2, -13.5] or on the road, never behind the tunas bed. The musala circle is the LOT ANCHOR [-5.2, -17.5] r 2.0; the pot [-2.6, -19.5], ayam_2 [-3.0, -20.5] and tong [2.4, -20.6] all sit clear of the body.",
      "Tunas bed [-2.6, -14.5] sits at the road's WEST EDGE (x -2.6, r 0.5 → edge -2.1, clear of the carriageway |x| <= 1.85) — a flower bed, NOT a road obstacle. S7/S8/S20/S21 macro cameras (1.1–1.5 m from the bed) must have NO actor between camera and tunas (L-035) — Pak RT + Budi enter only in the wider shots (S9/S11/S18/S28–S29).",
      "Pintu rumah Pak RT [2.5, -6.0] adalah teras + dinding depan yang menjorok dari deret rumah timur ke tepi jalan — DIKUNCI story.ts (PAK_RT_DOOR + kamera S1–S4 + DOF stops). Dinding depan (x ~1.9) TIDAK BOLEH menutupi Pak RT di S1 (kamera deep shot melihat ke utara, dinding ada di tepi kanan frame — verifikasi pre-viz S1). Daun pintu berayun ke DALAM (barat) SELAMA S1 — Pak RT berdiri di barat dinding, jauh dari busur ayun ke dalam — TIDAK bertabrakan.",
      "S1 DEEP SHOT (dihitung, bukan ditebak): kamera [2.5, 1.6, -3.0] fov 54, Pak RT [2.5, -6.0] 3 m di depan (kepala ~tengah frame), sosok berlantera [0, -13.0] 10 m di depan, 14° di kiri sumbu pandang vs horizontal half-FOV ~16,0° — sosok masuk frame dengan margin tipis; verifikasi pre-viz S1 (kalau sosok terpotong, geser kamera ke selatan 0,5 m, BUKAN naikkan fov di atas 54 — cap [SPEAKER_FRAMING]).",
      "S15 ngumpet: Pak RT [1.8, -12.5] jongkok DI BALIK bale bambu [2.8, -12.0] — bale 1,0 m di timurnya, kepala 1,0 m melewati bale 0,6 m (dia mengintip DI ATAS bale, bukan bersembunyi penuh). S16 ketiduran: sarung melorot menutupi mata — wajah TIDAK boleh hilang total (residual ep 2 S16: wajah jangan jadi blob gelap/tersembunyi — sarung menutupi mata, bukan seluruh wajah).",
      "S17 bangun: CU Pak RT saja — Budi menyusul di S18. Dua orang 3,6 m terpisah TIDAK muat dalam satu frame 9:16 fov 50 (dihitung: butuh jarak kamera 8 m — itu wide, bukan CU reaksi). Jangan paksa two-shot di S17.",
      "S32 kotak macro: kamera [-4.3, 1.5, -19.3] look [-5.2, 2.6, -17.5] fov 44 — sinar kamera HARUS lewat jendela loteng muka selatan (bukan menembus atap/dinding): jendela di muka selatan musala, sill y ~2.2, bukaan ≥0,8 m — verifikasi qa_sightline + pre-viz S32 (preseden remake S13/S24: aim di PARUH BAWAH bukaan supaya sinar tidak menyerempet lis atap).",
      "Pagi HARUS TERANG dengan light ray yang kelihatan (god rays/volumetric lewat sela musala + kabut tipis pagi — sunRays + SitePlan lightPair pagi; god rays JUGA di close-up); transisi fajar→pagi HARUS TERBACA di S1→S3 (langit memutih + kabut menipis). Wajah JANGAN jadi blob gelap — verifikasi pre-viz S1/S2/S4.",
      "Sangkar [3.2, 2.0, -3.0] tergantung di dahan pohon mangga [3.2, -3.0] (attached-to) — BUKAN dipegang, BUKAN melayang: [PROP_FLOATING] membaca dahan yang sebenarnya. S35 flash (3,0 dtk, tanpa kata): sangkar bergoyang pelan + kicau burung jam 3 pagi (SFX) — gambar tanpa penjelasan.",
      "House side walls facing the street WAJIB have terrace/fence/carport detail (L033) — never a bare plaster side filling the frame. The east houses face WEST (detailed fronts toward the road).",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.85 },
    ],
  },
  {
    // Dalil Cutaway diorama — NOT a second street (L090): an isolated
    // per-shot .visible group with its own local coordinates, no street,
    // no horizon ring, no second seed. scene label "cutaway_jariyah" in
    // story.ts; the two cutaway shots (S24–S25) are the ONLY shots that
    // show it. biome "indoor_enclosed" exempts it from the exterior
    // hazardCorridors requirement. Built by the parallel cutaway worker
    // (cutaway.ts, export buildDalilCutaway(root)) — world.ts only wires
    // it (import + call + per-shot .visible).
    id: "cutaway_jariyah",
    name: "Dalil Cutaway — Tunas Tumbuh, Sedekah Jariyah (HR Muslim 1631)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "diorama_floor", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Papan jariyah: the cutaway rig. A seedling growing stage by
      // stage (biji → tunas → pohon kurma) at diorama centre.
      // Backdrop: a >= 2 m panel behind the board (no void). All
      // labels >= 0.5 m wide, fontSize >= 40. NO brain, NO belt
      // (those tokens SKIP).
      { id: "papan_jariyah", role: "hero", kind: "prop", x: PAPAN_JARIYAH_CENTER[0], y: 0, z: PAPAN_JARIYAH_CENTER[2], radius: 1.8, height: 2.4, explicitColor: "#2e4a6b" },
      // Label "HR MUSLIM 1631": the citation label EAST of the board.
      // Attached to the board (L066).
      { id: "label_hr_muslim", role: "hero", kind: "prop", x: 1.8, y: 0.3, z: -1.8, radius: 0.9, height: 0.5, explicitColor: "#facc15", support: { relation: "attached-to", targetId: "papan_jariyah" } },
      // Label "SEDEKAH JARIYAH": the theme label WEST of the board.
      // Attached to the board (L066).
      { id: "label_sedekah_jariyah", role: "hero", kind: "prop", x: -1.8, y: 0.3, z: -1.8, radius: 0.9, height: 0.5, explicitColor: "#f5efdc", support: { relation: "attached-to", targetId: "papan_jariyah" } },
      // Label pepatah (kecil, di bawah): "Rajab menanam, Sya'ban
      // menyiram, Ramadan menuai — pepatah ulama". Attached to the
      // board (L066). Label ini JUJUR: pepatah, BUKAN hadits.
      { id: "label_pepatah_ulama", role: "hero", kind: "prop", x: 0, y: 0.3, z: -3.2, radius: 0.9, height: 0.4, explicitColor: "#d8cfc0", support: { relation: "attached-to", targetId: "papan_jariyah" } },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "papan_biru", albedoHex: "#2e4a6b", roughness: 0.7 },
      { id: "kertas_jariyah", albedoHex: "#f5efdc", roughness: 0.85 },
      { id: "emas_hr", albedoHex: "#facc15", roughness: 0.4 },
    ],
    hazardWatchlist: [
      "Cutaway labels MUST be >= 0.5 m wide with fontSize >= 40 ([EDU_LABEL_TOO_SMALL]) — the 'HR MUSLIM 1631' label and the 'SEDEKAH JARIYAH' label must read in pixels at 1080p.",
      "Cutaway rig MUST have a >= 2 m sky/backdrop panel ([EDU_VOID_BACKDROP]) — never a beige void.",
      "Cutaway update(t) MUST move a mechanism visibly ([EDU_MECHANISM_STATIC]): the seedling grows stage by stage (biji → tunas → pohon kurma) AND the camera orbits the board. A static board fails the gate.",
      "Hadits text on screen MUST match SCRIPT.md §DALIL kata-per-kata — 'Nabi bersabda: amal manusia terputus kecuali tiga — sedekah jariyah, ilmu yang bermanfaat, atau anak saleh yang mendoakannya' (HR Muslim 1631 — SHAHIH). NEVER present the pepatah 'Rajab menanam, Sya'ban menyiram, Ramadan menuai' as a hadits — it is labelled 'pepatah ulama' on screen.",
      "FRAMING NOTE (cutaway worker, measured): the locked S24/S25 orbit (radius 3.0/4.2 m, fov 38) shows only ±0.58 m (S24) / ±0.81 m (S25) of horizontal iris at the diorama plane — the centre of the rig reads full in S24, the side labels read full in S25 as the orbit sweeps each label to the centre. Same pattern as ep 2/ep 3's placard (out of iris S24, in via pan S25) — not a defect.",
    ],
  },
];

const DAY = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — TERNYATA... PAK USTADZ?!", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [2.5, 1.6, -3.0], look: [1.0, 1.4, -13.0], fov: 54, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1): fajar pecah — Pak RT foreground di pintu (terkejut), sosok berlantera di ujung jalan membuka lenteranya. L1: '[gasps] Ternyata... Pak Ustadz?!' + teks layar 'TERNYATA... PAK USTADZ?!' + overlay tipografi 'KAMPUNG RAMADHAN' (f0-24). Deep shot DIHITUNG: RT 3 m di depan kamera (kepala ~tengah frame), sosok 10 m, 14° di kiri sumbu pandang vs horizontal half-FOV ~16,0° (fov 54 — DIPERBAIKI dari 56, [SPEAKER_FRAMING] cap fov 54) — masuk dengan margin tipis; verifikasi pre-viz S1.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_ustadz", pak_ustadz: "buka_lentera" },
    passiveActors: [{ id: "pak_ustadz", pos: PAK_USTADZ_FAJAR }],
  },
  {
    id: 2, label: "Callback — Kemarin Nebak Hantu", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-2.0, 1.5, -13.5], look: [-3.8, 1.4, -16.0], fov: 40, roll: 0 }, // S2 Pak Ustadz senyum CU (the beat's wide; S3 is Pak RT listening)
    beatIntent: "CALLBACK (S2-S3): narator VO 'Kemarin banyak yang nebak hantu... ternyata Pak Ustadz.' S2 CU Pak Ustadz senyum teduh, lentera hangat di tangan (2D HeldProp + PointLight); S3 Pak RT di pintu menoleh, senyum malu mulai muncul. Jawaban remake DIBUKA di sini — bukan misteri baru.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "malu_ketawa", pak_ustadz: "senyum_teduh" },
    passiveActors: [{ id: "pak_ustadz", pos: PAK_USTADZ_POS }],
  },
  {
    id: 3, label: "Garam Buat Guru Ngaji", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [1.0, 1.5, -3.5], look: [2.5, 1.35, -6.0], fov: 40, roll: 0 }, // S4 chuckles CU u=0 pose
    beatIntent: "KOMEDI (S4): Pak RT (v3) '[chuckles] Saya siapin garam... ternyata guru ngaji!' — CU, ejek diri. Garam TIDAK terlihat (sudah disimpan — leluconnya di kata, bukan di prop).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ketawa_garam" },
  },
  {
    id: 4, label: "Hook Misteri Baru — Pohon Apa?!", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.5, 1.5, -11.0], look: [-1.5, 1.2, -14.0], fov: 46, roll: 0 }, // S5 look u=0 pose (S6 is the tighter gasp)
    beatIntent: "HOOK BARU (S5-S6): Pak RT pulang dari musala, berhenti di depan tunas (pindah pintu→tunas OFF-SCREEN selama dissolve S4→S5). L4: '[gasps] Ini... pohon apa?! Siapa yang nanam ini?!' — S5 look, S6 tighter gasp + tunas masuk tepi bawah frame. Teks layar 'SIAPA YANG NANAM INI?!'.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TUNAS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_tunas" },
  },
  {
    id: 5, label: "Clue 1 — Macro Tunas + Rafia", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-2.5, 0.5, -13.1], look: [-2.6, 0.15, -14.5], fov: 40, roll: 0 }, // S7 macro u=0 pose
    beatIntent: "CLUE 1 (S7, 3,0 dtk, TANPA KATA): macro tiga tunas hijau berbaris rapih + tali rafia warna-warni. L-035: TIDAK ADA aktor di antara kamera macro dan tunas. Penonton kenal rafia itu dari ep 4 SEBELUM Pak RT sadar (superior knowledge — 'Selangkah di Depan').",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "periksa_tunas" },
    requiredInFrameProps: ["tunas_kurma", "tali_rafia"],
  },
  {
    id: 6, label: "Clue 1 Dinamai — Tiga Tunas", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-3.2, 0.65, -13.3], look: [-2.6, 0.2, -14.5], fov: 40, roll: 0 }, // S8 macro rafia u=0 pose (S9 is the RT react)
    beatIntent: "CLUE 1 DINAMAI (S8-S9): narator VO 'Tiga tunas hijau berbaris rapih, ditandai tali rafia warna-warni.' S8 macro bergeser ke tali rafia (sudut beda dari S7); S9 Pak RT jongkok, menyipitkan mata, jari menunjuk barisan tunas. STAGING Fase 2 (world.ts): S9 Pak RT mode kneel (preseden remake: 'kneel', bukan 'crouch', karena crouch terbaca berdiri; kepala ~1,15 m, cocok headHeight speakerCloseShot S9) + poseAtBeat pose point (jari ke arah barisan tunas).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "hitung_tunas" },
    requiredInFrameProps: ["tunas_kurma"],
  },
  {
    id: 7, label: "Tebakan Salah — Patok Batas!", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.3, 1.5, -11.5], look: [-1.2, 1.3, -13.5], fov: 42, roll: 0 }, // S10 teori MCU u=0 pose (S11 is the wider with tunas foreground)
    beatIntent: "TEBAKAN SALAH (S10-S11): Pak RT (v3) 'Ada yang mau ngerebut tanah musala! Ini patok batas!' — S10 MCU yakin; S11 wider: barisan tunas di foreground bawah frame, Pak RT di belakangnya menunjuk. Teori + 'bukti'nya dalam satu frame — yang akan dibaca ulang oleh Clue 2. STAGING Fase 2 (world.ts): S11 Pak RT tetap mode kneel (posisi sama seperti S9) + poseAtBeat pose point (jari ke arah barisan tunas).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TUNAS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "yakin_patok" },
    requiredInFrameProps: ["tunas_kurma"],
  },
  {
    id: 8, label: "Petunjuk Pendukung — Tanah Basah", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-2.3, 0.65, -13.05], look: [-2.4, 0.15, -14.35], fov: 40, roll: 0 }, // S12 tanah basah macro u=0 pose — DIPERBAIKI 2026-12-10: bidikan lama [-2.2, 0.1, -14.2] menaruh anchor tunas 17° di kiri sumbu pandang (di luar horizontal half-FOV 11,6°) → [SCRIPT_VISUAL_MATCH]; bidikan baru di titik tengah tunas–tanah basah, keduanya masuk frame
    beatIntent: "PETUNJUK PENDUKUNG (S12): narator VO 'Tapi tanahnya basah tiap pagi, sebelum Subuh.' — macro menunduk ke tanah basah di sekitar tunas (kilau air pagi, god rays) + tunas tetap masuk frame (anchor tunas 5,7° dari sumbu pandang). Ada yang nyiram diam-diam.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "cium_tanah" },
    requiredInFrameProps: ["tunas_kurma"],
  },
  {
    id: 9, label: "Detektif Tanah — Meteran + Jari", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.0, 1.4, -11.8], look: [-1.6, 0.8, -14.2], fov: 44, roll: 0 }, // S13 meteran MCU u=0 pose (S14 is the meter CU)
    beatIntent: "KOMEDI DETEKTIF TANAH (S13-S14): Pak RT (v3) 'Tanah, kamu saksi! Saya tunggu semalaman!' — S13 MCU: jongkok, meteran (2D HeldProp) di tangan, ngukur tunas pakai jari; S14 CU jari + meteran di samping tunas, angka meteran terbaca. STAGING Fase 2 (world.ts): S13 Pak RT mode kneel (mengukur — kepala 1,15 m, sudah dideklarasi headHeight di speakingActor) + meteran 2D HeldProp.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TUNAS, isDialogue: true, headHeight: 1.15 }, // jongkok mengukur — kepala RIIL ~1,15 m, BUKAN default berdiri 1,48 (gate [SPEAKER_FRAMING_BOX] membaca field ini)
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ukur_tunas" },
  },
  {
    id: 10, label: "Ngumpet Semalaman (Visual)", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-1.5, 1.6, -9.0], look: [2.0, 1.0, -12.3], fov: 50, roll: 0 }, // S15 ngumpet wide u=0 pose
    beatIntent: "JEBAKAN (S15, 2,5 dtk, TANPA KATA): Pak RT ngumpet di balik bale bambu, sarung di kepala (komedi VISUAL), mengintip ke arah tunas. Cahaya fajar naik di dalam shot (transisi gelap→terang TERBACA). Pak RT pindah tunas→ngumpet OFF-SCREEN selama dissolve S14→S15.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ngumpet_intip" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_NGUMPET }],
    requiredInFrameProps: ["bale_bambu"],
  },
  {
    id: 11, label: "Ketiduran", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.8, 1.2, -10.8], look: [1.8, 0.9, -12.5], fov: 42, roll: 0 }, // S16 ketiduran CU u=0 pose
    beatIntent: "TRY/FAIL (S16): narator VO (deadpan) 'Pak RT ngumpet semalaman... lalu ketiduran.' — CU Pak RT terkulai, sarung melorot menutupi MATA (bukan seluruh wajah — wajah jangan hilang total).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ketiduran" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_NGUMPET, headHeight: 1.0 }], // terkulai/tertidur — kepala RIIL ~1,0 m (S16 speakerCloseShot headHeight 1.0)
  },
  {
    id: 12, label: "Arc Beat — Bukan Hantu, Tanaman", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [1.0, 1.5, -10.8], look: [1.8, 1.1, -12.5], fov: 42, roll: 0 }, // S17 bangun CU u=0 pose (S18 is Budi watering)
    beatIntent: "ARC BEAT (S17-S18): Pak RT (v3) '[chuckles] Eh, nggak. Ini bukan hantu. Ini... tanaman.' — S17 CU Pak RT terbangun (tangan pegang garam 2D HeldProp BERHENTI lalu turun — garam tetap di tangan, tidak jadi dipakai); S18 CU Budi jongkok menyiram tunas dengan botol air, ketawa kecil. Budi TIDAK bicara — pengakuannya lewat narator + visual. STAGING Fase 2 (world.ts): S18 Budi mode kneel (menyiram — preseden remake: Budi kneeling on the step) + botol air 2D HeldProp; S17 Pak RT mode stand (terbangun), garam 2D HeldProp tetap di tangan — tidak ada aksi garam yang di-stage (garam memang tidak dipakai).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_NGUMPET, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sadar_tanaman", budi: "siram_ketawa" },
  },
  {
    id: 13, label: "Botol Air Berlubang", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-2.1, 0.45, -11.6], look: [-2.2, 0.1, -12.8], fov: 40, roll: 0 }, // S19 macro botol u=0 pose
    beatIntent: "BUKTI PENDUKUNG (S19): narator VO 'Budi datang membawa botol air, tutupnya dilubangi.' — macro botol air mineral bekas, tutup dilubangi, tetesan air jatuh ke tanah.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "lihat_botol", budi: "siram" },
    requiredInFrameProps: ["botol_air_lubang"],
  },
  {
    id: 14, label: "Clue 2 — Rafia = Tali Bungkusan Kurma", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-2.2, 0.6, -13.4], look: [-2.6, 0.2, -14.5], fov: 40, roll: 0 }, // S20 macro rafia u=0 pose (S21 is the ep-4 replay angle)
    beatIntent: "CLUE 2 MEREFRAME CLUE 1 (S20-S21): narator VO 'Rafia itu tali bungkusan kurma yang dia sedekahkan.' — S20 macro tali rafia di tunas (simpul anak-anak); S21 sudut replay komposisi macro bungkusan ep 4 — penonton MENGENALI tali yang sama. Bukan patok batas: hadiah yang ditanam.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sadar_rafia" },
    requiredInFrameProps: ["tunas_kurma", "tali_rafia"],
  },
  {
    id: 15, label: "Rajab Itu Bulan Menanam", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [-2.0, 1.5, -13.5], look: [-3.8, 1.4, -16.0], fov: 40, roll: 0 }, // S22 Pak Ustadz MCU u=0 pose (S23 is the wider with Budi + tunas)
    beatIntent: "KALIMAT PENUTUP (S22-S23): Pak Ustadz (v3, id_sesepuh_jawa) 'Rajab itu bulan menanam — dan sebulan ini, kampung kita sudah menanam.' — S22 MCU teduh, god rays pagi di belakang; S23 wider: Pak Ustadz + Budi + tunas dalam satu frame. Identitasnya SUDAH dibuka di S1, jadi suaranya penutup, bukan pengungkapan.",
    speakingActor: { id: "pak_ustadz", pos: PAK_USTADZ_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_ustadz", pak_ustadz: "bijak_menanam", budi: "senyum" },
  },
  {
    id: 16, label: "Dalil Cutaway 1 — Amal Terputus Kecuali Tiga", locationId: "cutaway_jariyah", mood: CUTAWAY_MOOD,
    camera: { pos: [-1.03, 2.25, 0.92], look: [0, 1.65, -1.9], fov: 38, roll: 0 }, // cutawayBrollShot u=0 pose (S24)
    beatIntent: "DALIL CUTAWAY bag. 1 (S24, mulai 61,0% runtime — DI LUAR posisi Clue 2 33–60%): narator v2 tenang — 'Nabi bersabda: amal manusia terputus kecuali tiga —' Visual: diorama tunas tumbuh, tahap biji. NO science mechanism — this is a dalil visualisation (qa_edu_cutaway checked Fase 2).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["papan_jariyah"],
  },
  {
    id: 17, label: "Dalil Cutaway 2 — Sedekah Jariyah", locationId: "cutaway_jariyah", mood: CUTAWAY_MOOD,
    camera: { pos: [0.42, 2.25, 2.28], look: [0, 1.65, -1.9], fov: 38, roll: 0 }, // cutawayBrollShot u=0 pose (S25, radius 4.2 arc 0.1 — dihitung dari rumus ep 4: x = r*sin(0.1), z = -1.9 + r*cos(0.1))
    beatIntent: "DALIL CUTAWAY bag. 2 (S25): narator v2 tenang — 'Sedekah jariyah, ilmu yang bermanfaat, atau anak saleh yang mendoakannya.' Visual: tunas tumbuh lanjut (tunas → pohon kurma) + label 'HR MUSLIM 1631' + 'SEDEKAH JARIYAH' (teks total ~8 dtk incl. S24, ≥5 dtk) + pepatah ulama (label jujur, BUKAN hadits).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["papan_jariyah"],
  },
  {
    id: 18, label: "Pak RT Menanam Biji Keempat", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.0, 1.4, -11.5], look: [-1.4, 0.8, -14.2], fov: 44, roll: 0 }, // S26 menanam MCU u=0 pose (S27 is the hands macro)
    beatIntent: "BEAT PERUBAHAN KARAKTER (S26-S27): Pak RT (v3) 'Saya nyari ritual... ternyata ritualnya ya ini: nanam, tiap hari, diam-diam.' — S26 MCU: jongkok, tangan menggali tanah di samping tiga tunas Budi (pindah ngumpet→tanam OFF-SCREEN selama dissolve S25→S26); S27 macro tangan meletakkan biji keempat + menutupnya pelan. Aksi ditunjukkan JELAS. STAGING Fase 2 (world.ts): S26 Pak RT mode kneel (menanam — kepala 1,15 m, sudah dideklarasi headHeight di speakingActor).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TANAM, isDialogue: true, headHeight: 1.15 }, // jongkok menanam — kepala RIIL ~1,15 m (S26/S27 speakerCloseShot headHeight 1.15)
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menanam_keempat" },
  },
  {
    id: 19, label: "Tiga Tunas + Biji Keempat", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.5, 1.6, -10.5], look: [-2.0, 1.0, -14.5], fov: 48, roll: 0 }, // S28 tunas wide u=0 pose (S29 is RT + Budi)
    beatIntent: "PENUTUP ARC (S28-S29): narator VO (tender) 'Pak RT menanam biji keempat sendiri, di samping tiga tunas Budi.' — S28 wide halaman musala pagi: 3 tunas + gundukan biji keempat, god rays lewat sela musala; S29 Pak RT + Budi berdiri di samping tunas. (Pak RT pindah tanam→tunas OFF-SCREEN selama dissolve S27→S28.)",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "bangga_tunas", budi: "senyum" },
    passiveActors: [
      { id: "pak_rt", pos: PAK_RT_TUNAS },
      { id: "budi", pos: BUDI_POS },
    ],
    requiredInFrameProps: ["tunas_kurma"],
  },
  {
    id: 20, label: "Kotak Loteng — 8 FEB", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.0, 1.5, -11.0], look: [-2.4, 1.7, -15.5], fov: 52, roll: 0 }, // S30 menengadah u=0 pose (S31 tighter, S32 kotak macro) — DIPERBAIKI 2026-12-10: bidikan lama [0.0, 1.5, -12.0] look [-3.5, 2.2, -17.0] fov 46 menaruh badan Pak RT di bawah frame (ndc y -1,09..-1,13, [NDC_SUBJECT_SIZE] FAIL 5); putaran 1 (fov 50) hijau NDC tapi S30→S31 x1,30 [SHOT_TOO_SIMILAR]; putaran 2 (fov 48) hijau NDC + kontras tapi dp 0,10 m / dfov 2 vs beat 21 [CAMERA_DIVERSITY]; bidikan akhir fov 52 (dfov 6 vs beat 21) — NDC hijau + S30→S31 x1,59
    beatIntent: "PETUNJUK KOTAK (S30-S32): Pak RT (v3) 'Delapan Februari? Ada yang tahu kapan kotak ini dibuka?' — S30 menengadah ke jendela loteng (kamera tilt up — DIPERBAIKI 2026-12-10: bidikan lama menaruh badan Pak RT di bawah frame, ndc y -1,09..-1,13 [NDC_SUBJECT_SIZE] FAIL 5; bidikan akhir fov 52 + look [-2.4, 1.7, -15.5], badan + kepala + jendela sama-sama masuk frame, S30→S31 x1,59, dfov 6 vs beat 21); S31 WIDER (Pak RT kecil di bawah + jendela loteng di atas, kamera mundur ke [0.3, 1.5, -9.5] — bidikan lama menaruh kepala Pak RT di bawah frame, DIPERBAIKI); S32 MACRO lewat jendela loteng (2,0 dtk, TANPA KATA): kotak tua, gembok MENGKILAP, tulisan kapur '8 FEB' di atas tutup, di samping tasbih. Kotak TIDAK dibuka.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TUNAS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menengadah_kotak" },
    requiredInFrameProps: ["musala"],
  },
  {
    id: 21, label: "CTA + Flash Sangkar", locationId: "musala_pagi", mood: DAY,
    camera: { pos: [0.1, 1.5, -11.0], look: [-2.0, 1.0, -14.5], fov: 46, roll: 0 }, // S33 parallax reveal u=0 pose (S34 push-in, S35 flash sangkar)
    beatIntent: "CTA + JEMBATAN SERIAL (S33-S35): narator VO 'Tiga biji jadi tiga tunas — biji keempat jadi apa? Komen tebakan kalian!' — S33 parallax freeze tunas + biji keempat (bukti untuk ditebak, 1 pertanyaan, tanpa fakta baru); S34 push-in ke tunas (last frame sebelum flash = tunas yang hidup); S35 FLASH SANGKAR (3,0 dtk, TANPA KATA): sangkar burung tergantung di pohon mangga, bergoyang pelan + kicau jam 3 pagi (SFX) — gambar tanpa penjelasan, benang pertama serial 'Selangkah di Depan'.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "cta_tunas" },
    requiredInFrameProps: ["tunas_kurma"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Biji Kurma yang Tumbuh",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "kaget_ustadz", toState: "malu_ketawa", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "malu_ketawa", toState: "ketawa_garam", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "ketawa_garam", toState: "kaget_tunas", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "kaget_tunas", toState: "hitung_tunas", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "hitung_tunas", toState: "yakin_patok", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "yakin_patok", toState: "ukur_tunas", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "ukur_tunas", toState: "ngumpet_intip", triggerBeatId: 10 },
    { actorId: "pak_rt", fromState: "ngumpet_intip", toState: "ketiduran", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "ketiduran", toState: "sadar_tanaman", triggerBeatId: 12 },
    { actorId: "pak_rt", fromState: "sadar_tanaman", toState: "sadar_rafia", triggerBeatId: 14 },
    { actorId: "pak_rt", fromState: "sadar_rafia", toState: "dengar_ustadz", triggerBeatId: 15 },
    { actorId: "pak_rt", fromState: "dengar_ustadz", toState: "menanam_keempat", triggerBeatId: 18 },
    { actorId: "pak_rt", fromState: "menanam_keempat", toState: "bangga_tunas", triggerBeatId: 19 },
    { actorId: "pak_rt", fromState: "bangga_tunas", toState: "menengadah_kotak", triggerBeatId: 20 },
    { actorId: "pak_rt", fromState: "menengadah_kotak", toState: "cta_tunas", triggerBeatId: 21 },
    { actorId: "pak_ustadz", fromState: "buka_lentera", toState: "senyum_teduh", triggerBeatId: 2 },
    { actorId: "pak_ustadz", fromState: "senyum_teduh", toState: "bijak_menanam", triggerBeatId: 15 },
    { actorId: "budi", fromState: "siram_ketawa", toState: "siram", triggerBeatId: 13 },
    { actorId: "budi", fromState: "siram", toState: "senyum", triggerBeatId: 15 },
  ],
  propTimelines: [
    // The tunas bed + raffia + bottle were there before dawn (Budi
    // planted/watered before Subuh) — they exist from the start,
    // revealed in beat 5. The box + tasbih have been in the loteng all
    // season — they exist from the start, shown in beat 19. The
    // sangkar has hung on the mango tree all along — it exists from
    // the start, shown in beat 20 (flash). The cutaway rig shows only
    // in beat 16.
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tunas_kurma", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tali_rafia", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "botol_air_lubang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pintu_rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kotak_loteng", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tasbih_tua", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pohon_mangga", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sangkar_burung", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_jariyah", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "label_hr_muslim", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "label_sedekah_jariyah", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "label_pepatah_ulama", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_jawa_pekarangan", // SitePlan v2, ESTIMASI Fase 1 — roll nyata di Fase 2 via plan_site.mjs (typology + seed BARU; bukan ep 4 kampung_pinggir_hutan_kebun, bukan remake kampung_pesantren_masjid)
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "golden_warm (fajar → pagi + god rays + morning_mist)",
    contextualStructures: [
      "kampung_jawa_pekarangan straight street (3.7 m alley, 52 m; edges kebun|houses; hero lot LEFT z -17, staging north, vista house x -8 z -31; SitePlan v2 ESTIMASI Fase 1 — roll nyata Fase 2)",
      "Musala on the reserved LEFT lot (miring_tunggal roof, plaster wall, kios facade; sodium lamp on its front; loteng y 2.27 dengan kotak + tasbih; JENDELA LOTENG muka selatan — requirement untuk S30–S32)",
      "Rumah Pak RT door set — teras + dinding depan + daun pintu di sisi timur [2.5, -6.0], anak tangga di tepi jalan",
      "Bed tunas kurma + tali rafia warna-warni + botol air berlubang di halaman musala (tepi barat jalan) + tanah basah di sekitar bed tunas (state lokasi, macro S12) + pohon mangga + sangkar burung di sisi timur — hero props episode ini",
      "Pagi light: golden hour pagi + god rays lewat sela musala + kabut tipis pagi (sunRays, world-anchored) + light-pair lampu sodium fajar / kabut pagi biru; far field pekarangan_jawa dengan pohon_mangga / beringin / menara_musala",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
    ],
    newAssetsAdded: [
      "Tunas kurma set (bed of 3 textured seedlings + colourful raffia ties — hero prop, defineHeroProp tunas_kurma; CC0 seedling/sprout GLB atau textured procedural — daun hijau BERTEKSTUR, bukan kotak hijau flat; verifikasi macro di pre-viz)",
      "Botol air berlubang set (mineral-water bottle, pierced cap — hero prop, defineHeroProp botol_air_lubang; tetesan air jatuh ke tanah di S19)",
      "Kotak loteng set (old wooden box + gembok MENGKILAP + kapur '8 FEB' di atas tutup + tasbih tua — hero prop, defineHeroProp kotak_loteng + tasbih_tua; terlihat HANYA lewat jendela loteng S32; kotak TIDAK dibuka)",
      "Sangkar burung set (birdcage hanging from the mango branch — hero prop, defineHeroProp sangkar_burung; bergoyang pelan di S35 + kicau jam 3 pagi SFX)",
      "Pohon mangga set (mango tree, east side — defineHeroProp pohon_mangga; sangkar attached-to dahannya)",
      "Papan jariyah set (seedling growing stage by stage biji → tunas → pohon kurma + 'HR MUSLIM 1631' + 'SEDEKAH JARIYAH' + pepatah ulama labels — Dalil Cutaway rig for qa_edu_cutaway, built by the parallel cutaway worker in cutaway.ts)",
      "Pintu rumah Pak RT set (terrace apron + front wall + door leaf at the story.ts PAK_RT_DOOR — hero prop, defineHeroProp pintu_rumah_pak_rt)",
      "Musala set (miring_tunggal house + sodium lamp + loteng + dome/finial + terrace on the LEFT hero lot — defineHeroProp musala)",
    ],
    surpriseDevices: ["fajar_reveal_hook", "tunas_macro_clue", "detektif_tanah", "garam_berhenti_sendiri", "ngumpet_ketiduran", "rafia_reframe", "dalil_tunas_tumbuh", "kotak_8_feb", "sangkar_flash_serial"],
    signStylesUsed: ["papan_kapur", "poster_kertas"],
    roadZoningApplied: true,
  },
};
