// breakdown.ts — Lembar Yang Robek (Ep7 season C "Anak yang Difitnah")
// INTEGRASI 2026-12-11 (MUS): ditulis saat integrasi karena check_preflight
// (anti-laziness v3.3) WAJIB punya breakdown.ts + worldContext +
// roadZoningApplied + hazardCorridors + signStylesUsed. Posisi prop diambil
// dari story.ts (POS consts) + world.ts (posisi build riil) — jangan
// redeclare, jangan tebak.
//
// SET (reuse geometri Ep1, BUKAN reuse staging): musala SUBUH GELAP —
// satu lampu sodium dari ATAS + biru subuh tipis lewat jendela ATAS.
// Aksi 100% di DALAM aula (19 beat, semua locationId musala_subuh);
// halaman/sawah/jalan hanya konteks luar (location 2, tanpa beat —
// tidak ada shot yang staged di luar; street group di-offset +32 m di z,
// di belakang semua kamera yang menghadap utara).
//
// KAMERA BEAT = kamera RIIL story.ts (kasus pertama tiap beat; beat 12
// memakai S19 CU sebagai representasi dialog — beat itu berisi S18 macro
// HP + S19/S20 CU, dan gate SPEAKER_FRAMING butuh kamera dialog, bukan
// macro tangan). Beat 1 (hook wide fov 56, jarak 7 m) + beat 16 (wide
// pintu push-in, Bu Ratna 6,3 m) SENGAJA wide — speakingActor-nya TANPA
// isDialogue (framing wide diverifikasi proof-stills, bukan gate MCU).
//
// POSE (integrasi): S9 gossip_whisper (Kang Udin membisik di kotak amal),
// S21 shrug (dilema Adi), S25 arms_crossed (Bu Ratna stern di pintu) —
// 3 pose + two_hand_hold yang sudah ada = 4 >= 3 [ACTING_VARIETY].
// Kamera ke-4: S3 lowRevealShot (low hero reveal satu lampu).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_POS,
  BU_RATNA_POS,
  KANG_UDIN_POS,
  KOTAK_AMAL_POS,
  LAMPU_POS,
  LEMBAR_POS,
  SAJADAH_IMAM_POS,
} from "./story";

const NIGHT: StoryBeat["mood"] = { timeOfDay: "night", weather: "clear", tone: "warm" };

export const MUSALA_CENTRE: V3 = [5.2, 0, -14.5];

export const LOCATIONS: LocationBible[] = [
  {
    id: "musala_subuh",
    name: "Musala Subuh Gelap — Satu Lampu Sodium Melawan Gelap",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 200, center: [5.2, 0, -14.5] },
    worldClockTime: "05:00",
    surfaces: [
      // Lantai aula + serambi (satu zona; serambi di z -13..-9,5, pintu
      // z -10,5 — semua di dalam zona ini; topY 0,12 = SERAMBI_FLOOR_TOP).
      { id: "lantai_aula", kind: "ground", topY: 0.12, xMin: 0.5, xMax: 9.0, zMin: -20, zMax: -9.5 },
    ],
    heroProps: [
      // Kotak amal: lemari kecil menempel dinding TIMUR (x 8,7) — posisi
      // BARU Ep7 (Ep1: tengah aula [4,8, -15,5] — pre-viz pv_45 membuktikan
      // lemari tengah menutup Kang Udin di S1 + S28). Lemari 0,5x0,35 m.
      { id: "kotak_amal", role: "hero", kind: "prop", x: KOTAK_AMAL_POS[0], y: 0.9, z: KOTAK_AMAL_POS[2], radius: 0.25, height: 0.78, explicitColor: "#7a5a3a", shots: "always" },
      // Lembar arisan HERO: setengah terselip di tepi selatan sajadah
      // imam (utara 0,14 m di bawah sajadah, selatan 0,14 m menyembul).
      // Support on-top-of sajadah_imam: audit XZ 2D tidak boleh menuntut
      // jarak terhadap alasnya sendiri. 3D HANYA di S12/S13/S16
      // (world.ts: lembar.visible = shotId === 12 || 13 || 16; di shot
      // lain lembar dipegang = HeldProp 2D) — shots: "always" SALAH dan
      // di-FAIL-kan qa_prop_gated (integrasi 2026-12-11 MUS).
      { id: "lembar_arisan", role: "hero", kind: "prop", x: LEMBAR_POS[0], y: 0.13, z: LEMBAR_POS[2], radius: 0.3, height: 0.02, explicitColor: "#e8ddc0", shots: [12, 13, 16], support: { relation: "on-top-of", targetId: "sajadah_imam" } },
      // Sajadah imam (Z4, depan mihrab) + flap tersingkap ~28 derajat.
      { id: "sajadah_imam", role: "hero", kind: "prop", x: SAJADAH_IMAM_POS[0], y: 0.12, z: SAJADAH_IMAM_POS[2], radius: 0.9, height: 0.02, explicitColor: "#2e5a4a", shots: "always" },
      // Lampu gantung sodium — SATU-SATUNYA cahaya hidup di musala
      // (bohlam y 2,6; gantung y 2,74). XZ-nya di atas matras baris 1 —
      // jarak vertikal 2,5 m, BUKAN tumpukan di lantai (lihat waiver).
      { id: "lampu_sodium", role: "hero", kind: "prop", x: LAMPU_POS[0], y: 2.6, z: LAMPU_POS[2], radius: 0.2, height: 0.35, explicitColor: "#ff9a3c", shots: "always" },
      // HP MATI 3D — HANYA S18 (macro HP di tangan Kang Udin); S19/S20
      // HP dipegang = HeldProp 2D (handoff, seperti lembar).
      { id: "hp_mati", role: "hero", kind: "prop", x: KANG_UDIN_POS[0] + 0.08, y: 0.98, z: KANG_UDIN_POS[2] + 0.12, radius: 0.15, height: 0.02, explicitColor: "#1a1a1a", shots: [18] },
    ],
    ambientProps: [
      // Sajadah biasa (world.ts koreksi 7): baris 1 z -15,9 (3 matras),
      // baris 2 z -17,4 (2 matras — kolom tengah diganti sajadah imam).
      { id: "sajadah_baris1_barat", role: "ambient", kind: "prop", x: 3.4, y: 0.1, z: -15.9, radius: 0.5, height: 0.02, explicitColor: "#2e5a4a" },
      { id: "sajadah_baris1_tengah", role: "ambient", kind: "prop", x: 5.2, y: 0.1, z: -15.9, radius: 0.5, height: 0.02, explicitColor: "#5a2e3e" },
      { id: "sajadah_baris1_timur", role: "ambient", kind: "prop", x: 7.0, y: 0.1, z: -15.9, radius: 0.5, height: 0.02, explicitColor: "#2e4a6a" },
      { id: "sajadah_baris2_barat", role: "ambient", kind: "prop", x: 3.4, y: 0.1, z: -17.4, radius: 0.5, height: 0.02, explicitColor: "#5a2e3e" },
      { id: "sajadah_baris2_timur", role: "ambient", kind: "prop", x: 7.0, y: 0.1, z: -17.4, radius: 0.5, height: 0.02, explicitColor: "#2e5a4a" },
      // Rehal + mushaf dekat mihrab (utara aula).
      { id: "rehal_mushaf", role: "ambient", kind: "prop", x: 4.0, y: 0.1, z: -19.6, radius: 0.3, height: 0.4, explicitColor: "#7a5a34" },
    ],
    baseMaterialPalette: [
      { id: "kayu_lemari", albedoHex: "#7a5a3a", roughness: 0.8 },
      { id: "kertas_lembar", albedoHex: "#e8ddc0", roughness: 0.9 },
      { id: "kain_sajadah_hijau", albedoHex: "#2e5a4a", roughness: 0.85 },
      { id: "logam_lampu", albedoHex: "#4a4038", roughness: 0.65 },
      { id: "baju_biru_adi", albedoHex: "#1c5fa8", roughness: 0.85 },
      { id: "kain_hijau_kang_udin", albedoHex: "#5a6b4a", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Dinding timur x 8,7: kotak amal menempel dinding — kamera S9 dari barat-daya (x 5,5) TIDAK BOLEH geser ke timur (masuk lemari/dinding).",
      "Lampu y 2,6: kamera S3 low-reveal di y 0,85 menengadah — jangan naikkan kamera S3 (kehilangan sudut rendah + shaft biru jendela atas).",
      "Sajadah imam + lembar di level lantai (y 0,12-0,13): macro S13/S16 harus rendah (y <= 0,5) supaya teks BUKU ARISAN + RATNA + 12 DES terbaca, bukan terpotong sajadah.",
      "Pintu serambi z -10,5: Bu Ratna di -10,8 (0,3 m di utara pintu) — di dalam busur ayun daun pintu; jangan staging aktor lain di ambang pintu S25.",
      "Dinding utara/mihrab z -20: kamera S1 di z -19,0 hanya 1,0 m dari dinding — jangan tarik kamera S1 ke utara (masuk dinding).",
      "Kang Udin jongkok di kotak amal [7,45, -15,5] hanya 0,45 m dari dinding timur — close-up S9 TIDAK BOLEH dari timur (tidak ada ruang kamera).",
    ],
  },
  {
    id: "halaman_sawah_subuh",
    name: "Halaman Musala + Jalan Kampung Tepi Sawah (Subuh Gelap)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -12] },
    worldClockTime: "05:00",
    surfaces: [
      { id: "halaman_tanah", kind: "ground", topY: 0, xMin: -8, xMax: 12, zMin: -9, zMax: 0 },
      { id: "tanah_sawah_timur", kind: "ground", topY: -0.02, xMin: 2, xMax: 13, zMin: -20, zMax: -9 },
      { id: "tanah_barat", kind: "ground", topY: -0.02, xMin: -8, xMax: 2, zMin: -20, zMax: -9 },
    ],
    heroProps: [
      // Signatures SitePlan (kampung_sawah_pematang, seed 876998) — semua
      // di halaman/selatan, di belakang kamera yang menghadap utara.
      { id: "sig_gubuk_jaga_sawah", role: "hero", kind: "house", x: 9.5, y: 0, z: -6.5, radius: 1.2, height: 2.6, explicitColor: "#8a6a42", shots: "always" },
      { id: "sig_warung_rokok_pinggir", role: "hero", kind: "warung", x: 7.8, y: 0, z: -1.2, radius: 1.0, height: 2.8, explicitColor: "#7a5a34", shots: "always" },
      { id: "sig_saluran_irigasi_kecil", role: "hero", kind: "prop", x: 10.4, y: 0, z: -7.0, radius: 0.8, height: 0.15, explicitColor: "#5a6a7a", shots: "always" },
      // Petromak DI DALAM gubuk (light_warm pair) — support inside.
      { id: "light_warm_petromak", role: "hero", kind: "prop", x: 9.5, y: 1.6, z: -6.5, radius: 0.1, height: 0.4, explicitColor: "#ff9a3c", shots: "always", support: { relation: "inside", targetId: "sig_gubuk_jaga_sawah" } },
      // Rumah tetangga barat (satu-satunya rumah di sisi barat — timur
      // adalah sawah terbuka, sesuai edgeLeft houses / edgeRight sawah).
      { id: "rumah_tetangga_barat", role: "hero", kind: "house", x: -6.5, y: 0, z: -19, radius: 3.5, height: 4.5, explicitColor: "#d8cfae", shots: "always" },
    ],
    ambientProps: [
      { id: "ketapang_halaman", role: "ambient", kind: "prop", x: -2.5, y: 0, z: -5.0, radius: 0.9, height: 4.0, explicitColor: "#2e5a2e" },
      { id: "papan_pengumuman", role: "ambient", kind: "prop", x: 5.6, y: 0, z: -4.2, radius: 0.5, height: 1.8, explicitColor: "#7a5a34" },
    ],
    baseMaterialPalette: [
      { id: "kayu_gubuk", albedoHex: "#8a6a42", roughness: 0.85 },
      { id: "tanah_halaman", albedoHex: "#6a5a42", roughness: 0.95 },
      { id: "daun_ketapang", albedoHex: "#2e5a2e", roughness: 0.9 },
      { id: "dinding_barat", albedoHex: "#d8cfae", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Jalan kampung 3,6 m di depan halaman (selatan, z > 0): semua bangunan di hero lot kiri — TIDAK ADA bangunan di tengah jalan (reserveHeroLot kiri z -11,7 — digeser 0,2 m ke utara dari SitePlan -11,5 supaya rumah jalan tidak menabrak lot, qa_archetype 2026-12-11 MUS).",
      "Saluran irigasi di tepi timur halaman (x 10,4): gubuk 0,9 m di baratnya — jangan geser gubuk ke timur (masuk saluran).",
      "Ketapang x -2,5 dekat tepi jalan (jarak 2,5 m dari sumbu jalan): tajuk di atas jalan, batang di luar koridor — jangan pindah ke timur.",
    ],
    hazardCorridors: [
      { id: "jalan_kampung_sawah", axis: "x", centerCoord: 0, halfWidth: 1.8 },
    ],
  },
];

// [NARRATED_ENTITIES — migrasi P2 qa_mystery, integrasi 2026-12-11 MUS]
// Tanpa deklarasi ini qa_mystery memakai kamus hardcode MYSTERY_ENTITIES
// (fallback pra-P2) dan men-FAIL-kan "tasbih_tua" — padahal tasbih BUKAN
// clue Ep7 (v6: tidak ditampilkan/ditanyakan di sini); clue episode ini SATU-SATUNYA
// adalah LEMBAR ARISAN (S12/S13/S16). Tasbih sengaja TIDAK dideklarasi:
// prop-nya tidak ada di breakdown heroProps (HeldProp 2D).
// Catatan: [CLUE_2_REFRAMES] turunan tetap FAIL — reframe cerita Ep7
// adalah HP MATI (S18-S20: lembar jadi SATU-SATUNYA bukti), bukan
// penayangan-ulang lembar dengan framing berbeda; model gate yang
// menuntut subject sama + keluarga kamera berbeda tidak bisa mewakili
// reframe itu. Didokumentasi, bukan di-override diam-diam.
export const NARRATED_ENTITIES = [
  { alias: ["lembar", "lembar arisan", "kertas", "sobekan", "buku arisan"], prop: "lembar_arisan", kind: "clue", shots: [12, 13, 16] },
];

export const STORY_BEATS: StoryBeat[] = [
  { id: 1, label: "Hook — Pelan, Di. Jangan nyalain lampu lain.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [5.6, 1.1, -19.0], look: [4.0, 1.3, -10.5], fov: 56, roll: 0 },
    beatIntent: "HOOK detik 0-3 (S1): low wide dari mihrab — Kang Udin + Adi menyelinap masuk lewat pintu serambi; satu lampu sodium di ujung aula. NOL tulisan f0-90.",
    // Pos aktor = TITIK AWAL jalan S1 (pintu serambi), BUKAN KANG_UDIN_POS/
    // ADI_POS (posisi AKHIR mereka di tengah aula, shot-shot berikut).
    // qa_ndc_subject memakai pos statis beat ini: pos akhir menaruh Kang
    // Udin 6 m dari pintu (ndc 1,59 = luar frame) padahal di render S1
    // dia masuk lewat pintu, tepat di tengah frame (pre-viz pv_45).
    // (Integrasi 2026-12-11 MUS.)
    speakingActor: { id: "kang_udin", pos: [4.0, 0, -11.0], headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 0,
    characterStates: { kang_udin: "menyelinap", adi: "menyelinap" },
    passiveActors: [{ id: "adi", pos: [4.4, 0, -11.8], headHeight: 1.25 }] },
  { id: 2, label: "Hari ketiga, subuh. Musala gelap, cuma satu lampu nyala.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [2.0, 1.6, -9.5], look: [5.0, 1.4, -17.5], fov: 52, roll: 0 },
    beatIntent: "L2 narator VO (S2-S3): wide aula gelap + low-reveal satu lampu sodium. Narator VO — tidak ada speakingActor.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "menoleh_lampu", adi: "menoleh_lampu" } },
  { id: 3, label: "Kalian lihat sesuatu yang aneh?", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [4.88, 1.17, -15.4], look: [4.63, 1.09, -17.6], fov: 40, roll: 0 },
    beatIntent: "L3 narator VO (S4, CELAH 1 spot v6): Adi CU menoleh memperhatikan aula gelap, tangan kosong. Narator VO.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "menoleh_lampu" } },
  { id: 4, label: "Semalam saya pulang, tapi saya nggak bisa tidur.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [4.28, 1.37, -14.2], look: [4.03, 1.29, -16.8], fov: 42, roll: 0 },
    beatIntent: "L4 Kang Udin (S5-S6): MCU menunduk, senter MATI di tangan, lalu two-shot menoleh ke Adi. Kang Udin kembali menemani Adi.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "menyesal", adi: "mendengarkan" } },
  { id: 5, label: "Kang Udin balik nemenin saya. Saya nggak sendirian lagi.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [3.6, 1.17, -15.0], look: [4.48, 1.09, -17.6], fov: 42, roll: 0 },
    beatIntent: "L5 Adi (S7): MCU lega menatap Kang Udin — dia tidak sendirian lagi menghadapi sidang.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "lega", kang_udin: "menemani" } },
  { id: 6, label: "Mereka nyari bukti, sebelum sidang jam tujuh malam.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [6.4, 1.6, -14.0], look: [3.0, 1.0, -16.0], fov: 52, roll: 0 },
    beatIntent: "L6 narator VO (S8): wide pencarian — keduanya JONGKOK memeriksa sudut aula, senter mati di tangan Kang Udin. Narator VO.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "mencari", adi: "mencari" } },
  { id: 7, label: "Kotak amal udah kosong dari kemarin. Cari yang lain.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [5.5, 1.25, -14.2], look: [7.6, 0.85, -15.5], fov: 42, roll: 0 },
    beatIntent: "L7 Kang Udin (S9-S10): jongkok di kotak amal dinding TIMUR, berbisik (gossip_whisper) — kotak TERBUKA KOSONG (macro S10). Jalan buntu.",
    speakingActor: { id: "kang_udin", pos: [7.45, 0, -15.5], isDialogue: true, headHeight: 0.95 },
    requiredInFrameProps: ["kotak_amal"],
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "buntu", adi: "mencari" } },
  { id: 8, label: "Kang, lihat! Di bawah sajadah imam, ada kertas nyelip.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [3.8, 0.87, -15.4], look: [4.5, 0.79, -17.6], fov: 40, roll: 0 },
    beatIntent: "L8 Adi (S11-S12): CU jongkok menunjuk ke sajadah imam, lalu macro flap sajadah imam yang tersingkap — ujung kertas menyembul. (Koreksi 2026-12-11 MUS: teks lama 'tangan mengangkat flap' SALAH — tidak ada tangan di S12; flap statis ~28° geometri matras, qa_text_checks benar bahwa aksi 'mengangkat' tidak di-stage aktor.)",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "menemukan", kang_udin: "menoleh" } },
  { id: 9, label: "Selembar kertas, robek dari buku. Terselip di bawah sajadah.", locationId: "musala_subuh", mood: NIGHT,
    // Kamera = S13 RIIL (macro dari barat-daya, offset x -0,7 — kontras
    // azimuth vs S12; integrasi 2026-12-11 MUS).
    camera: { pos: [4.5, 0.43, -16.875], look: [5.2, 0.13, -17.625], fov: 40, roll: 0 },
    beatIntent: "L9 narator VO (S13-S14): macro lembar di bawah sajadah (CLUE 1, VISUAL bukan narasi), lalu Adi jongkok menarik lembar. Narator VO.",
    requiredInFrameProps: ["lembar_arisan"],
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "mengangkat_lembar", kang_udin: "menatap" } },
  { id: 10, label: "Ini... buku arisan. Nama Bu Ratna ada di sini.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [3.0, 1.17, -14.4], look: [3.88, 1.09, -16.8], fov: 42, roll: 0 },
    beatIntent: "L10 Kang Udin (S15-S16): CU gasps membaca lembar di bawah lampu, lalu macro lembar TERBUKA PENUH di lantai — BUKU ARISAN + RATNA + lingkaran merah 12 DES TERBACA.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "tersentak", adi: "menatap" } },
  { id: 11, label: "Satu lembar sobekan. Nggak ada salinannya.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [4.3, 1.31, -12.45], look: [4.3, 1.25, -17.2], fov: 44, roll: 0 },
    beatIntent: "L11 narator VO (S17): two-shot — lembar dipegang Kang Udin di antara mereka. Reframe: bukti ini rapuh, satu-satunya. Narator VO.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "menimbang", adi: "menimbang" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }] },
  { id: 12, label: "Sebentar, saya salin dulu. HP saya... mati.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [3.0, 1.27, -14.4], look: [3.88, 1.19, -16.8], fov: 42, roll: 0 },
    beatIntent: "L12 Kang Udin (S18-S20): macro HP di tangan (layar HITAM, S18) + CU 'HP saya...' (S19) + slow push 'mati.' 4,7 dtk (S20). Kamera beat = S19 CU (representasi dialog; S18 macro tangan). Salinan/backup GAGAL — HP mati.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.35 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { kang_udin: "kecewa", adi: "menatap" } },
  { id: 13, label: "Kalau kita bawa, ini bukti. Kalau kita tinggal, dia bisa hilangin.", locationId: "musala_subuh", mood: NIGHT,
    // Kamera = S21 RIIL (sideOffset -0,6, dari barat — kontras azimuth vs
    // S20; integrasi 2026-12-11 MUS).
    camera: { pos: [4.0, 1.17, -15.4], look: [4.53, 1.09, -17.6], fov: 40, roll: 0 },
    beatIntent: "L13 Adi (S21-S22): CU dilema (shrug) menatap lembar lalu pintu — bawa berarti bukti, tinggal berarti bisa dihilangkan.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "dilema", kang_udin: "menatap" } },
  { id: 14, label: "Kalian jadi aku, bawa atau tinggal?", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [3.6, 1.17, -15.75], look: [4.48, 1.09, -17.6], fov: 38, roll: 0 },
    beatIntent: "L14 Adi (S23, CELAH 2): CU menatap kamera, fourth wall — pilihan moral ke penonton. Lembar di tangan.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "bertanya" } },
  { id: 15, label: "Adi melipat lembar itu, masukin ke saku.", locationId: "musala_subuh", mood: NIGHT,
    // Kamera = S24 RIIL (sideOffset +1,2, dari timur — kontras azimuth
    // vs S23; integrasi 2026-12-11 MUS).
    camera: { pos: [5.8, 0.87, -15.6], look: [4.74, 0.79, -17.6], fov: 40, roll: 0 },
    beatIntent: "L15 narator VO (S24): CU tangan melipat + masuk saku. Narator VO.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "menyimpan_bukti" } },
  { id: 16, label: "Subuh-subuh... kalian cari apa di musala saya?", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [5.0, 1.6, -17.0], look: [4.0, 1.4, -10.5], fov: 52, roll: 0 },
    beatIntent: "L16 Bu Ratna (S25): wide pintu push-in — Bu Ratna di ambang pintu, lengan terlipat (arms_crossed), berbisik tajam. Dia sudah tahu. Wide SENGAJA (jarak 6,3 m, bukan MCU).",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, headHeight: 1.48 },
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { bu_ratna: "stern", adi: "membeku", kang_udin: "membeku" } },
  { id: 17, label: "Lembar itu di tangan Adi. Bu Ratna berdiri di pintu. Sidang jam tujuh malam.", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [1.8, 1.6, -9.8], look: [4.3, 1.2, -14.0], fov: 50, roll: 0 },
    beatIntent: "L17 narator VO (S26): three-shot freeze — ketiganya membeku, tidak bergerak. Tiga fakta berdampingan, tanpa kesimpulan. Narator VO.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "membeku", kang_udin: "membeku", bu_ratna: "stern" } },
  { id: 18, label: "Menurut kalian, Bu Ratna bakal ngapain duluan?", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [4.88, 1.17, -15.4], look: [4.63, 1.09, -17.6], fov: 40, roll: 0 },
    beatIntent: "L18 narator VO (S27, CELAH 3 / CTA): Adi CU prediksi — pertanyaan menggantung sebelum freeze akhir 5 detik. Narator VO.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "menatap_kamera" } },
  { id: 19, label: "Freeze tiga sosok di bawah satu lampu (sunyi 5,0 dtk).", locationId: "musala_subuh", mood: NIGHT,
    camera: { pos: [0.5, 1.65, -7.0], look: [4.0, 1.5, -14.0], fov: 53, roll: 0 },
    beatIntent: "S28 FREEZE wide (f1968-2119, TANPA KATA): crane naik pelan — Adi + Kang Udin di dekat mihrab, Bu Ratna di pintu; aula gelap, biru subuh tipis di jendela atas. Ruang prediksi penonton.",
    maxSinglePoseSec: 1.7, xfade: 12, transition: "dissolve",
    characterStates: { adi: "membeku", kang_udin: "membeku", bu_ratna: "stern" } },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Lembar Yang Robek",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "musala_kampung_subuh_gelap",
    villageArchetype: "ks_kampung_sawah_pematang_76998",
    primaryTimeMood: "subuh_gelap_sodium",
    contextualStructures: [
      "Musala 1F atap perisai (hero lot KIRI z -11,5, SitePlan kampung_sawah_pematang seed 876998, layout variable_width, 58 m) — aula + serambi + mihrab utara, dinding plaster, teras terbuka",
      "Rumah tetangga barat 1F (createModularBuilding house_1f_classic, seed 876901, dinding #d8cfae, atap #8a4c34) — satu-satunya rumah barat; timur sawah terbuka",
      "Gubuk jaga sawah (sig SitePlan) + petromak nyala redup di dalamnya (light_warm pair) — tepi sawah timur halaman",
      "Warung rokok pinggir (sig SitePlan) — tepi jalan selatan dekat gerbang",
      "Saluran irigasi kecil (sig SitePlan) — tepi timur halaman, di samping gubuk",
      "Papan pengumuman kayu + pohon ketapang di halaman musala",
      "Malam light: lampu sodium hangat dari ATAS (y 2,6 m, SATU-SATUNYA lampu yang menyala) + biru subuh dingin tipis dari jendela ATAS (shaft biru, bukan god rays siang) — TIDAK PERNAH cahaya dari tanah",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi + Kang Udin, biru, CC0 terverifikasi, placeCC0Model)",
      "Poly Haven glTF micro-clutter via createVillageStreet (seed 876998: AC/PLN box/trash can/plants)",
      "Poly Haven PBR maps via createVillageStreet/createModularBuilding (weathered plaster, mossy brick, planks, corrugated iron)",
    ],
    newAssetsAdded: [
      "Lembar arisan set (kertas sobekan BERTEKSTUR: serat + tepi robek + lipatan + tulisan tangan BUKU ARISAN / RATNA / lingkaran merah 12 DES — hero prop, createLembarArisan di props.ts)",
      "Sajadah imam set (flap tersingkap ~28 derajat, lembar menyembul — hero prop, createSajadahImam di props.ts)",
      "HP mati set (layar HITAM total, tanpa UI/emissive — hero prop S18, createHpMati di props.ts)",
      "Senter mati set (tidak dinyalakan — L1 'Jangan nyalain lampu lain', createSenterMati di props.ts)",
      "Lampu gantung sodium set (bohlam oranye menyala + kap — hero prop, createLampuGantungSodium di props.ts)",
      "Gubuk jaga sawah + saluran irigasi + warung rokok + petromak set (3 signature SitePlan, createGubukJagaSawah/createSaluranIrigasi/createWarungRokok/createPetromak di props.ts)",
    ],
    surpriseDevices: ["macro_lembar_arisan_clue", "hp_mati_reframe_tanpa_salinan", "low_reveal_satu_lampu", "freeze_cta_tiga_sosok", "bisikan_subuh_hook"],
    signStylesUsed: ["papan_kayu_cat"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "kang_udin", fromState: "menyelinap", toState: "mencari", triggerBeatId: 6 },
    { actorId: "kang_udin", fromState: "mencari", toState: "buntu", triggerBeatId: 7 },
    { actorId: "kang_udin", fromState: "buntu", toState: "tersentak", triggerBeatId: 10 },
    { actorId: "kang_udin", fromState: "tersentak", toState: "kecewa", triggerBeatId: 12 },
    { actorId: "kang_udin", fromState: "kecewa", toState: "membeku", triggerBeatId: 16 },
    { actorId: "adi", fromState: "menyelinap", toState: "lega", triggerBeatId: 5 },
    { actorId: "adi", fromState: "lega", toState: "mencari", triggerBeatId: 6 },
    { actorId: "adi", fromState: "mencari", toState: "menemukan", triggerBeatId: 8 },
    { actorId: "adi", fromState: "menemukan", toState: "dilema", triggerBeatId: 13 },
    { actorId: "adi", fromState: "dilema", toState: "membeku", triggerBeatId: 16 },
    // Bu Ratna TIDAK punya transisi: dia MUNCUL pertama kali di beat 16
    // sudah stern (tidak ada state sebelumnya di episode ini).
  ],
};
