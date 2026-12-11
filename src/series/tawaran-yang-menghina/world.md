# World — tawaran-yang-menghina (Ep3 season C "Anak yang Difitnah")

- Slug: `tawaran-yang-menghina` · 1 set utama: WARUNG sore (SET BARU)
- 27 shot, 18 beat, 6 zona, 2160 frame = 72,00 dtk @30fps, mean shot 2,67 dtk
- Builder: MUS (muse) · mulai ~02:22 WIB 2026-12-11, selesai ~03:10 WIB 2026-12-11
- File: `src/series/tawaran-yang-menghina/world.ts` (~52,5 KB), `props.ts` (~35,7 KB),
  `BLUEPRINT.md`, `site.ts` + `SITE_PLAN.md`, `world.md` (file ini)
- Komposisi `.tsx` + registrasi `Root.tsx` TIDAK dibuat di sini (Root.tsx di-lock
  agen lain) — follow-up koordinator. `story.ts` HANYA diubah 1 kamera (S15,
  lihat § Koreksi terukur 6) + koreksi komentar header; tidak ada perubahan
  naskah/frame/beat.

## Layout (SitePlan roll, seed 173977)

- Typology `kampung_pasar_tradisional` + `kampung_betawi_pinggir_kota`, street
  `variable_width` 46 m, alley 5 m, edges houses|kali, hero lot LEFT z=-3,5,
  staging north, vista house [8,0,-28], fingerprint `cee3add2`.
- Light pair: warm "lampu petromak los pasar" / cool "langit senja ungu".
  Far field `pasar_kota`: ruko, minaret, kelapa. Signature: gerobak dorong
  parkir, lapak terpal biru, spanduk acara warga.
- Palette: dinding #e4d6c7/#cfd4c2/#e6d0ac/#bfcbd3, atap #835c4f/#72777e/#a54c39,
  roadPbr asphalt_02.
- Matahari sore: sunAz 270 (barat), sunEl 28 (golden hour), sun #ffb84a 1.6;
  fog #b8a8c8 density 0.004; hemi sky #8a7ab8 / ground #8a7a5a 0.55;
  envIntensity 0.6; godRaysOpacity 0.7 (DIHAPUS v6 — built-in sunRays dimatikan, diganti 3 cone createLightBeam op 0,10; core clamp 0,14).
- HDRI `pbr/hdri/bambanani_sunset_1k.hdr`; PBR concrete_moss, clay_plaster,
  brown_planks_05, corrugated_iron, brick_moss_001, bamboo_wall, asphalt_02.

## 6 zona warung (jumlah shot)

| Zona | Isi | Shot |
|---|---|---|
| 1 Warung (etalase + rak) | kios + etalase + rak dagangan + petromak | S1, S2, S6, S7, S22 (5) |
| 2 Depan warung (amplop) | Adi + Bu Ratna + amplop damai | S1, S3, S4, S5, S11, S12, S13, S23, S24 (9) |
| 3 Bangku gosip | bangku + 2 ibu (gosip vs simpan) | S9, S10, S15, S19, S20 (5) |
| 4 Kerupuk jatuh | kerupuk berserakan + keranjang | S11, S12, S13, S14 (4) |
| 5 Jalan + kali | jalan, gerobak, lapak, spanduk, kali | S7, S21, S22, S25–S27 (6) |
| 6 Telepon arisan | Bu Ratna + HP (2D HeldProp) | S16, S17, S18 (3) |

Shot bisa masuk 2 zona (mis. S7 wide warung + jalan). Total per-shot unik tetap 27.

## Warung (bespoke, di slot rumah b2 yang disembunyikan)

- Kios x -7,4..-2,6, z -16,0..-12,2 + ruang belakang barat x -9,0..-7,4,
  z -15,5..-12,5 + halaman samping selatan (tumpukan kayu, jemuran, lapak terpal).
- Dinding utara plester + wainscot bata, dinding barat plester; muka SELATAN
  terbuka (2 tiang sudut + rel bambu rendah y 0..0,45 + balok atas); muka TIMUR
  terbuka (meja kasir + balok atas + braket diagonal, TANPA tiang timur).
- Lantai ubin terakota; atap seng satu lereng, tinggi barat y~3,15 → rendah
  timur y~2,7, overhang selatan s/d z=-11,1, timur s/d x=-1,75.
- Papan "WARUNG" menghadap timur; etalase di ETALASE_POS; rak dagangan di
  dinding utara; petromak + PointLight #ffb84a intensity 8 range 6 di
  [-2,9, 2,2, -11,6] bernama `light_warm_petromak_los`.
- Halaman tanah y 0,012 + anak tangga batu y 0,05; bangku di [-4,2, 0, -11,0].

## Hero props (semua bertekstur, `props.ts`, prefix `taw_`)

- Amplop damai: serat kertas + lipatan + noda jempol + noda kopi + tepi
  uang hijau mengintip. 3D hanya terlihat di shot 3 (S2/S6 pakai 2D
  AMPLOP_HP_PROP di kartu Bu Ratna). Adi TIDAK PERNAH menyentuh amplop (S3).
- Kerupuk: tekstur kerupuk + bungkus sobek label "KERUPUK" + scatter 12 keping
  + bungkus; scatter terlihat shotId ≥ 11; kerupuk simpan terlihat shotId ≥ 14.
- Keranjang kerupuk anyaman (penuh/kosong), toples kerupuk, bungkus dagangan
  (KOPI/GULA/MIE/TEH), etalase warung, rak dagangan, bangku warung.
- Spanduk "ARISAN RT 05" kain merah (BUKAN hijau-putih), gerobak dorong,
  lapak terpal biru, petromak (globe emissive hangat), keranjang belanja
  (kain batik + bungkus tersimpan), tumpukan kayu, jemuran.
- Sandal Adi: GLB Mint `models/mint/rubber-flip-flops/rubber-flip-flops.glb`
  (path langsung), sepasang di [-2,15/-1,85, 0, -10,75]; fallback bila GLB
  hilang = prosedural biru bertekstur (JANGAN PERNAH silver slide /
  3DAssets Flip Flop Pair).

## Aktor & pakaian (kontinuitas)

- ADI: jaket BIRU #1c5fa8 (kontinuitas Ep1), 12 thn. BU RATNA: marun/bob/
  hijab #4a2e3e. PAK RT: marun/peci/kumis/gemuk, voice `id_bapak_tegas`.
- IBU GOSIP: jaket ungu #5a3a6a + hijab coklat #8a6a42. IBU SIMPAN (ibu
  kedua, dibedakan visual): hijau sage #3b6549 + hijab biru #295369 +
  keranjang belanja — BUKAN ibu gosip.
- HeldProps: KERANJANG_HP_PROP (Adi), AMPLOP_HP_PROP (Bu Ratna S1/S2/S6),
  HP_HP_PROP stock phone + head_scratch (S16/S17), idle+phone S18,
  gossip_whisper S9/S19. Macro S3/S11/S14/S23 tanpa aktor.
- Crowd hanya S1/S7/S22 di tepi jalan timur [1,8, -5,5] / [2,2, -15,5].

## God rays (hanya dari atas)

- 4 shaft eksplisit di z -15,8 / -14,6 / -13,4 / -12,4 — SEMUA di belakang
  garis aktor, tidak ada yang lewat antara kamera dan wajah.
- Plane 0,55×5,4, centre [-4,45, 1,7, z], rotation.set(0, ry, 1,08)
  (rz 62° dari vertikal = sun el 28°); bottomY 0,19 ≥ 0; tekstur gradien
  horizontal + fade vertikal destination-in.

## Koreksi terukur (root cause, bukan patch)

1. **Tabrakan WARUNG vs rumah b2**: WARUNG_POS story jatuh DI DALAM rumah
   b2 hasil generate (b2 x -9,07..-3,76 z -15,60..-9,33). Keputusan: b2
   `visible=false` (plot itu memang warung) + warung bespoke di slot b2.
   b1/b3 tetap; hero lot tetap kosong sebagai halaman samping (gerobak parkir).
   Vista TETAP [8,0,-28] verbatim (gate cek drift vista).
2. **Yard z-fighting**: plane halaman y 0,005 → 0,012 (jalan y 0,006);
   anak tangga y 0,04 → 0,05.
3. **Spanduk**: rotation.y 1,39 → -0,18 (1,39 akan lari utara-selatan);
   sumbu panjang diagonal warung→tepi kali, muka menghadap selatan, teks
   terbaca benar; ujung barat diikat sudut atap, tiang timur di [3,5, 1,65, -10,5]
   di tepi kali. Tiang di [-4,2, -11] DITOLAK (tepat di belakang kepala ibu
   gosip di S10).
4. **Tiang timur warung dihapus**: tiang di x=-2,0 akan berdiri tepat di
   belakang kepala Adi di S1 — muka timur terbuka tanpa tiang (braket saja).
5. **Keranjang melayang**: story y 0,3 → dikoreksi 0,13 di world.ts.
6. **Cross-axis PALSU (koreksi story.ts, 2026-12-11)**: klaim Fase 1 "S7
   menghadap barat + S22 menghadap timur" salah ukur — keduanya menghadap
   utara (S7 dz -6,0; S22 dz -2,7; gate `classifyLook` butuh |dz| ≤ 0,5
   untuk east-west). S15 diubah jadi cross-axis: kamera [-1,0, 1,5, -10,6]
   → look [-4,4, 1,2, -10,6] (dz 0,0), dari sisi timur jalan menghadap
   barat. Subjek + ukuran shot tidak berubah (ibu wider, fov 48, DoF 9.0).
   Alternatif S22-dari-timur DITOLAK: tiang sudut SE [-2,8, -12,2] akan
   menutupi wajah Bu Ratna dari arah timur (jarak sudut ~0,1°).
   Header story.ts + komentar S15 + baris BLUEPRINT S15 diperbarui.

## Gate yang dicek sendiri (semua PASS)

- `npx tsc --noEmit`: exit 0 (setelah perbaikan TS6133 `trimMat` tak terpakai).
- `node scripts/qa_blueprint.mjs src/series/tawaran-yang-menghina`: PASS
  (27 shot, speaker nyata per span, mulut tertutup, DoF).
- `node scripts/qa_site_plan.mjs tawaran-yang-menghina`: PASS.
- `node scripts/qa_floor_plan.mjs tawaran-yang-menghina`: PASS
  (130 north / 0 south / 5 east-west dari S15; sebelumnya FAIL 135 north).
- `node scripts/qa_shake_zero.mjs tawaran-yang-menghina`: PASS
  (27 shot, KICKS=0).
- `node scripts/qa_light_above_only.mjs tawaran-yang-menghina`: PASS
  (6 deklarasi, 6 posisi, 0 FAIL).
- `npx eslint` world.ts + props.ts + story.ts: 0 error, 26 warning
  (@remotion/non-pure-animation — pola yang sama dipakai file world lain).
- Replay `out/replay_tawaran.mjs`: b2 terkonfirmasi di slot yang sama
  (x -9,07..-3,76 z -15,60..-9,33).

## Masalah yang ditemukan (untuk Fase 2 / koordinator)

1. **RETIME DRIFT (serius)**: audio nyata berakhir 64,68 dtk vs tabel SHOTS
   72,00 dtk. Dialog meluber melewati batas shot Fase 1: L4 mulai di S3, L5
   di S5, L7 terdengar saat S8, L10 di S11, L12 di S13, L17 di S22 dan
   berakhir di S24. S25–S27 SUNYI di audio nyata. Peta speaker nyata per
   shot ada di BLUEPRINT.md (§ Retime). Lip-sync world.ts tetap benar karena
   `speechLipAt` membaca words.json langsung — tapi Fase 2 HARUS retime
   SHOTS di story.ts (bukan kewenangan world builder).
2. **Registrasi `experience/verified_props.json` TIDAK dilakukan**: preseden
   Ep1 butuh (1) builder bersama, (2) stills checklist hijau, (3) lesson —
   ketiganya belum ada untuk Ep3; ini kerja Fase 2/pasca-stills.
3. **Komposisi `.tsx` + registrasi Root.tsx TIDAK dibuat**: Root.tsx di-lock
   agen lain; follow-up koordinator.
4. `voice/` tidak disentuh (lock voice agent). `scripts/qa_*.mjs`,
   `scripts/preflight_unified.mjs`, `scripts/check_and_render.py` tidak
   disentuh. Path paper-world milik AGY tidak disentuh.
