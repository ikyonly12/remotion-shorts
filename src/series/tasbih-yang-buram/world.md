# WORLD — Tasbih yang Buram (season C Ep2)

- **Set:** Kontrakan Adi, Hari 1 siang — SATU set utama, 6 zona, 29 shot, 2460f = 82,00 dtk
- **File:** `world.ts` + `props.ts` + `TasbihYangBuram.tsx` (komposisi; registrasi `Root.tsx` + audio mix = Fase 2)
- **Builder:** MUS (world builder) · **Mulai:** ~02:13 WIB 2026-12-11 · **Selesai:** ~02:22 WIB 2026-12-11

## 1. Denah (terukur dari story.ts, bukan estimasi)

Ruang x −2,6..3,4 (6,0 m) · z −3,0..2,5 (5,5 m) · plafon y 3,0. Teras z 2,5..4,6 (atap + 2 tiang).

| Zona | Isi | Shot |
|------|-----|------|
| Z1 Ruang tengah | Tikar anyaman 1,9×1,3; Ayah + Adi duduk | S1–S3, S10–S12 |
| Z2 Meja tasbih + lampu | Meja kayu 0,62×0,46 (top y 0,75); tasbih di atas kain lipat; lampu gantung (bohlam y 2,3) | S6–S9, S11–S12, S28–S29 |
| Z3 Dinding surat | Amplop + kertas tunggakan di dinding barat (x −2,58, y 1,5) | S13–S14 |
| Z4 Pintu / teras | Pintu ganda 1,6 m di dinding selatan; sandal Mint di ambang; Kang Udin masuk, Bu Ratna di ambang | S16–S21 |
| Z5 Jendela atas | Jendela barat-atas (z −3,0..−1,8, y 1,35..2,25) + 3 shaft god ray + debu | S4, S15 |
| Z6 Sudut dapur / amben | Amben bambu + panci + piring + ember + sapu lidi | Wide S4, S15, S28 |

## 2. Koreksi terukur (header world.ts §1–§7)

1. **Shell custom** (bukan `createPBRRoomShell` — kit itu 6,8×8,5 m, story minta ~6×6 m).
2. **Kamera S17–S21 di TERAS** (z 3,25–4,2, di selatan dinding z 2,5), memotret ke utara lewat pintu terbuka.
3. **Pintu Ganda 1,6 m (x 0,9..2,5)** — pintu 1,0 m GAGAL: sinar kepala S18 menembus dinding di x 1,02 (geomcheck). Pintu kupu-tarung, dua daun buka ke dalam dari S16. Semua sinar pintu kini di dalam bukaan (S17 1,74 · S18 1,02 · S19 2,19 · S20 2,20 · S21 1,68).
4. **Tasbih di atas kain lipat** — manik y ~0,81 ≈ `TASBIH_POS` y 0,82 (titik fokus macro), bukan melayang.
5. **S29:** Adi berlutut di meja [0,35, 0, −1,95]; tasbih 3D TETAP di meja (target kamera = `TASBIH_POS`); tanpa 2D prop.
6. **S25:** HP 3D saja, tanpa aktor (aturan macro L-035); layar = foto lukis Adi berbaju BIRU.
7. **Tasbih di tangan = 2D HeldProp** (S6, S7, S26–S28); tasbih 3D disembunyikan di shot itu (tidak pernah ganda). S1–S5 tasbih masih di saku (3D hidden).

## 3. Kualitas (gate yang dicek sendiri)

- **[SHAKE_ZERO] PASS** — `KICKS=[]`, tanpa field shake, tanpa `shake()` (`node scripts/qa_shake_zero.mjs tasbih-yang-buram`).
- **[LIGHT_ABOVE_ONLY] PASS** — 5 deklarasi, 5 posisi dicek, 0 FAIL. Matahari el 55° barat-atas + lampu gantung dari atas; shaft god ray titik terendah y 0,31–0,41 + fade vertikal ke transparan; TIDAK ADA cahaya dari tanah.
- **Tekstur:** 173 mesh headless, 172 bermap/emissive (1 tanpa map = kaca jendela transparan — memang bukan permukaan bertekstur). Tasbih 33 manik serat kayu + manik ujung smudge BURAM (bukan huruf legibel — inisial R TIDAK dibuka Ep2). Surat hanya garis samar (teks tidak perlu terbaca). Semua dinding/dressing bertekstur (plester bernoda, ubin dingin, tikar anyaman, keranjang kerupuk).
- **Sandal Adi:** Mint GLB `models/mint/rubber-flip-flops/rubber-flip-flops.glb` (preload `flipflops`), anak 0,15 m → targetHeight 0,033; ayah 0,27 m → 0,06. Fallback prosedural biru bila GLB tidak termuat (headless). TIDAK ADA silver slide / 3DAssets Flip Flop Pair.
- **Karakter tidak terhalang:** Ayah/Adi duduk di tikar (mode `sit`); Kang Udin jalan masuk S16 via `locomotionPhase` stride 0,65 m (~1,8 langkah / 2,9 dtk — langkah jelas, bukan shuffle); Bu Ratna S20–S21 TANPA Kang Udin di frame (off-screen, sesuai shots.md).
- **Baju Adi BIRU** `#2e5fa8` (kemeja biru, kontinuitas Ep1). Bu Ratna hijab marun, gender female (qa_cast_gender).
- **Lip sync:** hanya pembicara yang bersuara dapat `lip` (`ayah`/`adi`/`kang_udin`/`bu_ratna` dari `voice/words.json`); semua line narator = `lip: null` (mulut tertutup, L119).
- **Transisi:** Rule B — semua shot mendeklarasikan `dissolve` di story.ts (12f ganti subjek / 8f subjek sama); 1 set, tidak ada pindah lokasi.

## 4. Verifikasi yang dijalankan

| Cek | Hasil |
|-----|-------|
| `npx tsc --noEmit` | 0 error di file episode ini (1 error tersisa milik Ep1 `adi-dituduh-maling/story.ts` — `voice/words.json` belum ada, kerja paralel agen voice) |
| `npx eslint` world.ts + props.ts + .tsx | 0 error |
| `qa_shake_zero.mjs tasbih-yang-buram` | PASS |
| `qa_light_above_only.mjs tasbih-yang-buram` | PASS (5/5 posisi) |
| Geomcheck `/tmp/mus-ep2-geomcheck.mjs` (cameraFor mid-shot ×29) | ALL PASS — kamera di ruang/teras; 5 sinar pintu di dalam bukaan; shaft > y 0 |
| Worldcheck `/tmp/mus-ep2-worldcheck.mjs` (konstruksi headless) | ALL PASS — 30/30 grup bernama; HP default hidden; sandal fallback 8 mesh |

## 5. Yang BELUM / untuk Fase 2 + koordinator

- **Registrasi `Root.tsx`** (import + `<Composition id="TasbihYangBuram">`) — butuh lock `Root.tsx` + commit; ditahan karena tugas ini tanpa commit. File `.tsx` sudah siap (tanpa `audioSrc` — mix Fase 2).
- **`experience/verified_props.json`** — TIDAK didaftarkan sekarang: prosedurnya menuntut (1) builder di `src/core/`, (2) stills checklist hijau di episode verifikasi, (3) lesson. Builder tasbih/sandal masih episode-lokal dan stills belum ada. Daftarkan setelah stills hijau (Mint GLB sendiri sudah terverifikasi di remake v2, tapi entrinya butuh lock ledger + lesson — scope koordinator).
- **Pre-viz / stills cloud** — belum (di luar tugas world builder; `preview-local.mjs` / stills grid = Fase 2).
- **Catatan untuk breakdown.ts Fase 2:** tasbih 3D visible S8–S24 + S29, hidden S1–S7/S25–S28 (lihat `TASBIH_TABLE_SHOTS` di world.ts); HP visible HANYA S25; pintu tertutup S1–S15, terbuka S16–S29; lampu 3.0 di S11–S12, 1.5 di shot lain.
- **Catatan untuk QA:** `qa_far_field` / `qa_site_plan` adalah gate jalanan (street) — episode ini interior murni tanpa far-field; koordinator memutuskan apakah gate itu skip/report-only untuk slug ini.
