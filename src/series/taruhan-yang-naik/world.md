# WORLD — Taruhan yang Naik (Episode 5, season C "Anak yang Difitnah")

Balai warga, siang, Hari 2. Set BARU — pemakaian pertama balai (dipakai
ulang Ep8 + Ep10; reuse hanya set/geometri/registry/props/rig/light pair).
26 shot, 17 beat, 6 zona, 2340f = 78,00 dtk @30fps (retime Fase 2, lihat
BLUEPRINT.md). 1 set utama, kamera locked, NOL shake.

## Denah (dari story.ts — single source of truth)

- Balai: x -5..+5.5, z -16.5..-7; dinding y 0–3.1; atap pelana, bubung
  sepanjang X di z -11.75, lis y 3.1, bubung ~4.3.
- Dinding utara (z -16.5): jendela tinggi y 2.0–2.8, x -3.5..3.5
  (JENDELA_POS [0,2.5,-16.5]) — god rays masuk dari sini.
- Dinding selatan (z -7): pintu x -1.2..+1.2, y 0–2.1, daun terbuka ke
  teras (~100°). Spanduk "MUSYAWARAH WARGA / RT 05" di atas pintu
  (y 2.62, fasad selatan).
- Dinding timur (x 5.5): 2 jendela tinggi y 2.1–2.8 (z -13, -15).
  Dinding barat (x -5): solid.
- Lantai balai top y 0.06 (ubin terakota); teras (z -7..-4.5) top y 0.06
  flush; halaman tanah (z -4.5..-0.5) y 0.0; 1 anak tangga 0.06.
- Podium: dais x -2.2..2.2, z -16.5..-14.0, top y 0.12; meja pidato
  di [0,-14.5]; Pak RT di [0,-15] (y 0.12, di atas dais).
- Zona (shots.md): Z1 pintu/teras; Z2 tengah balai (Adi + ayah +
  pemilik); Z3 podium depan (Pak RT); Z4 deret ibu-ibu kiri (Ibu 1);
  Z5 deret ibu-ibu kanan (Ibu 2 + Bu Ratna); Z6 jendela tinggi.
- Posisi kunci (story.ts): BALAI [0,0,-14]; PINTU [0,0,-8]; PEMILIK
  [2,-11]; AYAH [-1,-11.5]; ADI [-0.5,-12]; PAK RT [0,-15]; BU RATNA
  [1.9,-13.8]; IBU1 [-0.8,-13]; IBU2 [0.8,-13.5]; SURAT [1.2,1.1,-10.8]. (KOREKSI INTEGRASI 2026-12-11 — lihat keputusan 10.)

## Keputusan terukur (didokumentasikan di world.ts header)

1. **Dais podium 0.06 m saja** (bukan 0.25 m): story.ts
   speakerCloseShot mengasumsikan kepala 1.48 m (aim 1.32 m).
   Panggung 0.25 m mengangkat kepala Pak RT ke ~1.75 m — nyaris
   terpotong di S16 CU (half-height 0.64 m). Dais 0.06 m: kepala
   ~1.62 m, aman. "Podium" dibaca dari meja pidato 1.05 m.
2. **Ibu 1 / Ibu 2 BERDIRI di semua shot** (bukan duduk di tikar):
   mereka pembicara (S8–S11); berdiri di ujung depan deretnya =
   "bangkit untuk bicara". Warga lain duduk di tikar (mode "sit" —
   pinggul ~0.11 m, cocok dengan tikar; bangku 0.45 m akan menembus
   torso duduk, jadi bangku di sisi dinding KOSONG).
3. **Surat kontrakan 3D hanya S1 + S4**: S4 macro membingkai kertas
   (pemilik di belakang kertas, bukan di antara kamera dan subjek);
   S5/S6 pemilik gestikulasi — surat sudah diturunkan. Tanpa custom
   HeldProp 2D di toon.ts (tidak menyentuh src/core bersama).
4. **Street +14 m timur** (`street.group.position.set(14, 0, 0)`,
   tanpa rotasi — replayable qa_world_audit): jalan di x ~11–17;
   dinding timur balai (x 5.5) berjarak ~3.35 m dari rumah deret
   barat. Balai TIDAK di hero lot (hero lot kiri z 2 = lot jalan).
5. **Light pair (rolled, bernuansa malam — episode SIANG)**:
   warm = lampu minyak FISIK di dinding teras (siang: tidak menyala,
   tanpa PointLight); cool = permukaan air selokan (pantul langit
   siang yang dingin). Key light: matahari tinggi (sunEl 55).
6. **S21**: Pak RT + Bu Ratna + Ibu 2 di luar frame (di luar
   half-FOV 16°) — tetap di-stage; "sunyi" dibaca dari Adi + ayah +
   pemilik + Ibu 1 + deret kiri yang terlihat. (KOREKSI INTEGRASI:
   pemilik yang tadinya di luar frame kini MASUK — kamera ronde 4
   dari dinding timur, pemilik ndc -0,55.)
7. **S18 terbelah dibaca lewat ekspresi, bukan profil**: bodySide
   TIDAK punya cabang sit — warga duduk tidak bisa di-facing "side"
   (akan tergambar berdiri). Deret kiri expr "shock" (ragu), kanan
   "neutral" (mengangguk). Ibu 1 vs Ibu 2 berdiri di sisi berlawanan
   sebagai jangkar split.
8. **Expr "angry" TIDAK ADA di union Expr rig** (neutral/stern/grin/
   laugh/whistle/nervous/shock/relief/dazed/pained/smile/smug/dll):
   pemilik memakai "stern" — amarahnya dibawa suara + pose point.
9. **mode "sit" di crowd di-cast `as never`**: runtime bodyFront/
   bodyBack punya cabang sit (toon.ts), tapi CrowdVillagerSpec.mode
   hanya mengetik "stand"|"walk"|"run". Cast jujur + terdokumentasi.
10. **KOREKSI TERUKUR INTEGRASI 2026-12-11 (re-stage 9:16)**:
    blocking Fase 1/2 dirancang seolah 16:9 — di 9:16 (fov vertikal
    52–54 = horizontal ~32°) SEMUA wide gagal memuat subjeknya
    (terukur projectNdc: S1 pemilik 2,14; S2 ibu1 1,30/ibu2 -1,62;
    S18 split tidak terbaca; S9 ibu2 1,68; S21 pemilik -1,50).
    Perbaikan: trio dirapatkan (pemilik 2,0→1,2; ayah -1,0→-0,7;
    surat ikut tangan pemilik 2,0→1,2); jangkar split Ibu1/Ibu2 ke
    ±0,8 (dari ±2,5/2,8 — mereka bangkit ke depan deret untuk
    bicara); Bu Ratna 1,5→1,9; 4 warga dalam deret ke ±1,4
    (world.ts, warga_3/6/7/10); kamera wide pindah ke teras/pintu/
    dinding timur (jarak 5–7 m): S1 teras [0,5, 1,5, -5,6] f50,
    S2 teras [0, 1,7, -6] f54, S18 teras [0, 1,8, -5] f56,
    S21 dinding timur [5,2, 1,8, -11,5] f54. Ronde 3 (L131
    head-box): S4 kamera mundur/naik ke [1,3, 1,6, -9] (wajah
    pemilik masuk penuh di atas surat); S9 look -0,15; S21 look
    -0,75; S22 target y 0,78 (kepala Adi keluar penuh dari frame).
    Ronde 4 ([NO_CROSS_AXIS]): S21 ke dinding timur (dz -0,2 =
    east-west murni — S2 + S18 yang pindah ke teras menghadap utara
    membuat cross-axis tinggal S21). S7 tidak berubah (sudah benar
    dengan posisi baru). MCU/CU speakerCloseShot menyesuaikan
    otomatis dari posisi baru. qa_breakdown PASS (241 waived:
    CLEARANCE 238 + SILHOUETTE 3, deklarasi di story.ts).
    qa_floor_plan PASS (125 north / 5 east-west).

## Set dressing (semua bertekstur — aturan user 2026-12-10)

- Surat kontrakan: kop "SURAT KONTRAKAN" + stempel merah "RT 05" +
  lipatan + garis tanda tangan; TANPA jumlah tunggakan (kanon v5:
  Rp500.000 hanya Bu Ratna yang tahu, baru disebut Ep10).
- Meja podium (kayu jati + plat kuningan), teko tanah + 2 gelas air,
  4 tikar pandan, 2 bangku kayu (sarung lipat di satu ujung),
  keranjang kerupuk tegak (3 kerupuk di atas), papan pengumuman
  ("SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA").
- Signature SitePlan: `sig_selokan_terbuka_papan` (selokan + air +
  papan, z -1.5), `sig_tenda_hajatan_terpasang` (tenda loreng
  biru-putih, halaman tenggara), `sig_spanduk_acara_warga` (di atas
  pintu). Light pair: `light_warm_lampu_minyak_di_teras`,
  `light_cool_cahaya_bulan_di_kali_kecil` (air selokan).
- Sandal Adi: Mint GLB biru (`models/mint/rubber-flip-flops/`,
  terverifikasi via Ep1 + LICENSES.md) di ambang pintu [1.0,-7.6]
  + fallback prosedural biru bila GLB hilang. BUKAN silver slide.
- God rays: 6 shaft eksplisit (pola Ep1) dari jendela utara + timur,
  miring TURUN, bottomY ≥ 0 (A: 0.17, B: 0.07). Matahari sunEl 55,
  sunAz 100, godRaysOpacity 0.7 di SEMUA shot siang.
- Far field: `createHorizonEnvironment` setting "kampung betawi
  pinggir kota", tema kampung, landmark baliho/kelapa/tower_bts.

## Staging per shot (ringkas — detail di world.ts updateScene)

- S1 hook: pemilik point + surat, ayah nervous, Adi shock; warga
  punggung ke kamera. S2 wide kerumunan (dari teras, UTARA):
  semua hero + 12 warga menghadap kamera. S3 ayah MCU. S4 macro
  surat (ayah VO). S5/S6 pemilik MCU/CU. S7 wide balai (narator VO).
  S8/S9 Ibu 1 MCU + two-shot (S8 shrug, S9 gossip_whisper). S10/S11 Ibu 2 MCU/CU. S12/S13 Bu
  Ratna MCU/CU (S12 akimbo, S13 arms_crossed, smug). S14–S17 Pak RT MCU/wider/CU/wider
  (di dais, y 0.12). S18 wide terbelah (shock kiri / neutral kanan).
  S19 Adi MCU (two_hand_hold). S20 Adi + ayah two-shot. S21 wide sunyi 2,0 dtk
  TANPA KATA (crane turun y 2,1 → 1,6, fov 56 → 52, kamera timur → barat). S22 CU baju BIRU (narator VO
  recall). S23 Adi MCU. S24 Pak RT MCU. S25/S26 Adi MCU + CU
  push-in + freeze tail 52f.
- FIX-5 2026-12-11 (MUS): worldContext + roadZoningApplied +
  hazardCorridors di breakdown.ts; S21 craneSweepShot (family kamera
  ke-4); idleBreath didelegasikan ke shared createMakeHero (hero.ts
  L98); 4 pose ekspresif nyata (shrug S8, gossip_whisper S9,
  arms_crossed S13, two_hand_hold S19) — semua hero BERDIRI (bukan
  sit), jadi pose tidak ditelan cabang sit toon.ts.
- Lip-sync: speechLipAt(t, WORDS, id) untuk 7 pembicara (id VERBATIM
  words.json: pemilik_kontrakan, ayah, ibu_ibu_1, ibu_ibu_2,
  bu_ratna, pak_rt, adi); narator VO = lip null. mouthOverride +
  lip.key diurus shared createMakeHero (hero.ts L103–169).
- Transisi: Rule B (dissolve 12f ganti subjek, 8f subjek sama) —
  di story.ts; world.ts staging per shotId (independen dari retime).

## Gate yang dicek sendiri (2026-12-11)

| Gate | Hasil |
|---|---|
| `tsc --noEmit` (file saya) | PASS — 0 error |
| `qa_site_plan` | PASS |
| `qa_floor_plan` | PASS (staging terukur "north", centroid [0.14,-12.92]; cross-axis 125 north / 5 east-west dari 130 sampel — S21 dinding timur; S2 + S18 dari teras menghadap utara) |
| `qa_shake_zero` | PASS (KICKS=0) |
| `qa_light_above_only` | PASS (7 deklarasi, 7 posisi, 0 FAIL) |
| `qa_cast_gender` | PASS (7 hero, gender cocok) |
| `qa_lipsync` | WARN (sama seperti Ep1 — hanya TAG_GAP warnings, vokalisasi tag; 0 FAIL) |
| `qa_camera` | 0 FAIL, 11 WARN (macro readability + close-MCU headroom notes; G11 geometrik skip — butuh breakdown.ts) |
| `qa_blueprint` | **FAIL — BLOKIR RESTITCH** (10 SPEAKER_OMISSION + 1 WARN; words.json masih RAW, BLUEPRINT sudah retime — terbukti benar via simulasi /tmp/words_retimed.json: 0 fail) |
| `qa_world_audit` | N/A — butuh breakdown.ts (Ep5 belum punya) |

## Batasan yang diketahui

- story.ts BELUM di-retime koordinator (SHOTS + DOF_STOPS masih
  batas Fase 1). world.ts staging per shotId jadi tetap benar di
  kedua versi timing; retime tidak mengubah world.ts.
- audioSrc BELUM dipasang di TaruhanYangNaik.tsx (mix belum ada —
  voice engineer paralel). Pasang `audio/mix.wav` begitu tersedia.
- Root.tsx BELUM diregistrasi (di bawah lock agen lain) — tugas
  koordinator.
- S21: Pak RT/Bu Ratna/Ibu 2 di luar frame (lihat keputusan 6).
- G11 geometrik + qa_world_audit menunggu breakdown.ts (bukan
  lingkup world builder ini).
