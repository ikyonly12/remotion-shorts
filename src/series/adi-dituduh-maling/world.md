# WORLD — Adi Dituduh Maling (Ep1 season C "Anak yang Difitnah")

- **Set:** 1 set utama — musala siang + serambi + halaman · **6 zona** · **30 shot** (shots.md) · 2340f = 78,00 dtk · mean shot 2,60 dtk
- **Dunia:** BARU total (seed 121106; musala lot KANAN/timur x +5,2) — bukan copy episode mana pun
- **File:** `world.ts` (builder + updateScene), `props.ts` (prop bertekstur), `AdiDituduhMaling.tsx` (komposisi, tanpa audio — mix Fase 2)

## Zona + shot

| Zona | Isi | Shot |
|------|-----|------|
| Z1 serambi/pintu | Teras ubin terakota, pintu terbuka, rak sandal, papan di sisi | S1, S2, S3, S8, S9, S13, S14, S17 |
| Z2 lantai tengah | Adi + kerupuk berserakan + keranjang terbalik + tasbih | S4, S5, S6, S7, S10, S11, S12, S15, S16, S18, S19, S22, S23, S24, S25, S26, S27, S28, S29 |
| Z3 kotak amal | Lemari kecil + kotak amal kayu TERBUKA KOSONG (dalam, dekat pintu) | S3, S14 |
| Z4 tangga lampu timur | Tangga lipat A-frame + Kang Udin (y 0,9) + lampu gantung | S20, S21 |
| Z5 jendela atas | Pita kisi selatan [5,2, 2,2, -14,0] + 2 jendela tinggi timur (god rays) | S4, S29 (+ semua shot via shaft) |
| Z6 halaman depan | Tanah padat + jalan batu + pagar bambu + ketapang + papan pengumuman + 2 rumah tetangga | S30 (+ S1 latar) |

## Geometri kunci (koreksi terukur dari sightline kamera story.ts)

1. **Dinding selatan (z -14,0) bukan penuh:** bukaan x 2,9..7,5 y 0..2,0 + pita jendela kisi x 4,5..5,9 y 2,0..2,4 (pusat = JENDELA_POS persis) + ambang y 2,4..3,1. Ray S21 melintasi z -14 di (x 6,03, y 2,28) — lewat di samping pita jendela, di bawah ambang. Dinding penuh = Kang Udin tertutup di S21.
2. **Sisi barat TERBUKA** (3 tiang kayu + pagar bambu rendah 0,45 m) — kamera di x 0,1..1,5 harus melihat masuk ke serambi.
3. **Kotak amal di atas lemari kecil** (alas y 0,78, pusat kotak y 0,9 = KOTAK_AMAL_POS) — bukan melayang.
4. **Tangga = tangga lipat A-frame** di [5,8, -16,0] (bukan sandar dinding timur x 8,7); lampu gantung tepat di atasnya [5,8, 2,6, -16,0].
5. **Sandal Adi** (Mint GLB biru, sepasang anak 0,15 m) di tepi serambi [1,7, 0, -12,2], menghadap halaman.
6. Lantai serambi y atas 0,12 — aktor berdiri y 0 (selisih 0,12 m di bawah kaki = toleransi blob shadow).

## Gate yang dicek sendiri (2026-12-11)

| Gate | Hasil |
|------|-------|
| `npx tsc --noEmit` (dengan stub words.json sementara — file itu milik voice engineer, stub SUDAH dihapus) | **0 error** pada file saya; tanpa stub, tsc gagal hanya pada import `./voice/words.json` di story.ts (diketahui, bukan blocker world) |
| `npx eslint` world.ts + props.ts + AdiDituduhMaling.tsx | **bersih** |
| `node scripts/qa_shake_zero.mjs adi-dituduh-maling` | **PASS** — 30 shot, KICKS=0 |
| `node scripts/qa_light_above_only.mjs adi-dituduh-maling` | **PASS** — 7 deklarasi, 7 posisi dicek, 0 FAIL (6 shaft + sunEl 55). Sempat SKIP 1x karena komentar di dalam array `raySpots` — DIPERBAIKI: komentar dipindah ke luar array + tuple 6 elemen + arah tilt dibetulkan (rx negatif = puncak shaft ke utara menuju jendela) |
| `node scripts/qa_texture.mjs adi-dituduh-maling` | **PASS** — 0 FAIL |

## Kualitas (aturan user)

- **Zero shake TOTAL:** KICKS=[] (story.ts), kx=ky=0 di updateScene.
- **Light ray HANYA dari atas:** matahari sunEl 55, sunAz 100 (ESE tinggi); 6 shaft eksplisit dari jendela atas ke lantai (pita kisi selatan -> serambi, jendela timur -> aula, atas pintu -> serambi); godRaysOpacity 0,7 di semua shot siang termasuk close-up. Tidak ada cahaya dari tanah; sodium_vapor_night tidak dipakai.
- **Semua objek bertekstur:** props.ts (ctex + canvasToPBRMaps) — tasbih 33 butir serat kayu, kerupuk blister renyah, kotak amal serat kayu + label, keranjang anyaman, sajadah pola mihrab, ubin + tanah + atap genteng. Sandal Adi = Mint GLB `models/mint/rubber-flip-flops/rubber-flip-flops.glb` (targetHeight 0,033, sepasang) + fallback prosedural biru bila GLB hilang. JANGAN silver slide / 3DAssets Flip Flop Pair.
- **Karakter tak terhalang:** tidak ada tiang/papan di antara kamera story.ts dan subjek (lihat koreksi 1–2).
- **Baju Adi BIRU** (#1c5fa8) — S10–S11 CU/MS.
- **Tasbih coklat macro S23:** butiran + simpul tali bertekstur; manik ujung POLOS — inisial R TIDAK terbaca di Ep1 (baru Ep10).
- **Kang Udin S20–S21:** di tangga (y 0,9), obeng 2D HeldProp, diam, tanam visual saja.
- **Kerupuk jatuh berserakan** = harga diri jatuh (S7 macro + S29 freeze, tanpa narasi).

## Yang BELUM / bukan scope world builder

- **SitePlan belum di-roll** (Fase 2, `plan_site.mjs`) — dunia ini mandiri tanpa `site.ts`; Fase 2 WAJIB verifikasi ulang semua posisi setelah roll.
- **`voice/words.json` belum ada** (voice engineer paralel; `lines.json` sudah ada — speaker key `bu_ratna`/`adi`/`pak_rt`/`narrator` cocok dengan `speechLipAt` di world.ts). Tanpa file itu `tsc` global gagal pada import story.ts — diketahui, bukan blocker world.
- **`audio/mix.wav` belum ada** — komposisi sengaja tanpa `audioSrc` (opsional di ShortComposition).
- **Root.tsx belum diregistrasi** — file bersama, butuh lock area bersama + words.json/audio; diserahkan ke koordinator/Fase 2.
- **`experience/verified_props.json` belum diisi** — prosedurnya menuntut (1) builder di `src/core/`, (2) stills checklist hijau, (3) lesson; ketiganya belum ada untuk Ep1. Prop builder saat ini episode-lokal di `props.ts` (pola episode penutup).
- **Look komposisi:** `fresh_green_daylight` (script.md) — bila `plan_episode` menetapkan lain, ubah 1 baris di `AdiDituduhMaling.tsx`.
- **Teks papan pengumuman** ("JADWAL PENGAJIAN" + hari) — teks asli, BUKAN placeholder; verifikasi glyph di stills (L060).
- **S16 two-shot:** `twoShotDialogue` menghitung dist ~5,4 m dari separasi 1,28 m — verifikasi kedua kepala di frame di pre-viz (catatan shots.md).
