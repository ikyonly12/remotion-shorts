# SHOTPLAN — Gosip yang Diulang Tiga Kali Jadi Terasa Benar

- Slug: `gosip-tiga-kampung` · 12 script beat · **20 shot** · vertical 1080×1920 @ 30 fps
- Dunia: `gang_padat_kota × golden_afternoon` (sore hari, matahari sore keemasan)
- Lokasi: `warung_bu_siti` (warung + teras) · `pos_ronda` (pos ronda ujung gang) · `teras_pak_rt` (teras rumah Pak RT) · `balai_warga` (balai warga) · `cutaway_gosip` (chamber z=140)

> ⏳ **STATUS TIMING — TODO MENUNGGU `voice/words.json`**
> `voice.wav` / `words.json` belum ada (langkah suara urusan agen suara).
> Karena itu dokumen ini TIDAK berisi angka frame final: tidak ada `audioCueFrame`,
> `visualCueFrame`, `a/b` shot, atau durasi detik per shot. Yang sudah final:
> urutan shot, keluarga kamera, framing, posisi aktor/prop, transisi Rule B, dan mood per beat.
> `story.ts` + `<Comp>.tsx` akan mengunci timing dari `words.json` nanti
> (estimasi naskah: 170 kata, target suara 55–74 detik, estimasi 57,6 dtk @ 2,95 kata/dtk).
> `breakdown.ts` akan lolos `qa_breakdown.mjs` TANPA cue frame — gate `[VISUAL_CUE_SYNC]`
> akan diaktifkan lagi saat suara jadi.

## Keluarga Camera Grammar v3.3 yang dipakai (12 keluarga)

`parallaxReveal` · `lowReveal` · `craneSweep` · `speakerClose` · `crashZoom` ·
`followTrack` · `twoShotDialogue` · `dutchReaction` · `macroInsert` ·
`overShoulder` · `cutawayBroll` · `orbitArc`

## Aturan transisi (Rule B, L040)

- `dissolve` (12f) bila shot ganti lokasi (`scene`) ATAU ganti subjek utama.
- `cut` hanya bila kamera tetap pada subjek YANG SAMA dan hanya ukuran shot dan/atau sudut kamera yang berubah — dan shot yang masuk WAJIB punya gerakan kamera sendiri (push-in / drift / orbit / reframing).
- Shot 1 adalah shot pembuka (tanpa transisi masuk).

## Aturan framing (Aturan A — karakter TIDAK BOLEH ketutup, L033/O2)

- Pembicara utama harus SELALU terlihat penuh di setiap shot: tidak boleh terhalang papan, tiang, warga lain, atau prop.
- Tiang listrik / tiang bendera / papan warung tidak boleh berada di garis pandang kamera → subjek (tengah frame) maupun di tepi subjek (±0,35 m / ±0,7 m lateral).
- Latar belakang harus fasad depan yang terdandan atau vista jalan — JANGAN dinding samping rumah yang polos (L033); sisi yang tak terhindarkan didandani dengan `sideDetail: "both"` (L035) — dandanan harus di depan muka sisi + menutup pita atas (L044).
- Dua hero TIDAK BOLEH segaris di sumbu kamera: hero belakang harus ≥ 0,8 m lateral dari hero di depannya (L045, gate O2-HERO).
- Kepala + topi/kerudung pembicara harus utuh di dalam frame di u=0 DAN u=1 (L027); crash zoom diverifikasi di kedua ujung (L025).

## Rencana shot per beat

| Shot | Beat | Lokasi | Keluarga kamera | Subjek | Transisi | Isi / aksi + catatan framing |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 Hook | warung_bu_siti | parallaxReveal | warung Bu Siti | — (pembuka) | Establish gang sore; warung + teras + kucing oranye di teras. Bu Siti di tengah frame, tidak ada tiang di depannya. |
| 2 | 1 Hook | warung_bu_siti | lowReveal | Bu Siti | dissolve | Sudut rendah: Bu Siti membungkuk bisik-bisik, tangan menutup mulut setengah. Wajah + kerudung utuh di frame. |
| 3 | 2 Setting | warung_bu_siti | craneSweep | Bu Siti | cut | Crane turun di atas warung: etalase, toples kerupuk, sarung terlipat di meja. Subjek sama (Bu Siti), hanya angle berubah + crane bergerak. |
| 4 | 3 Dialog Bu Siti | warung_bu_siti | speakerClose | Bu Siti | cut | Bu Siti pamer sarung: "beli sarung baru!" — MCU, dist ≤ 2,5 m. Subjek sama, shot size berubah + push-in. R1: sarung 60u dibingkai utuh di dalam frame (sideOffset −0,6, bukan −1,2 — L046); `grin` dipertahankan sampai f350, ganti ke `laugh` baru di 2,2 dtk agar ekspresi terbaca di still (L048). |
| 5 | 3 Dialog Bu Siti | warung_bu_siti | crashZoom | Bu Siti | cut | Crash zoom ke wajah Bu Siti saat "Mahal katanya!" — verifikasi wajah utuh di u=0 DAN u=1 (L025), toFov ≥ 36. |
| 6 | 4 Telepon rusak 1 | pos_ronda | followTrack | Pak Udin | dissolve | Pak Udin BENAR-BENAR BERJALAN menyusuri gang ke pos ronda (L023: follow-track hanya untuk aktor bergerak). Gosip diulang sambil jalan. R1: dinding samping rumah kiri di latar sudah didandani depan + vent atas (L044) — bukan plester polos. |
| 7 | 5 Dialog Pak Udin | pos_ronda | twoShotDialogue | Pak Udin + warga | dissolve | Pak Udin mengacungkan kunci mobil ke warga pos ronda; keduanya utuh di frame, tidak ada yang menutupi wajah. R1: kunci mobil ~2× lebih besar + fob merah (L046); warga oranye digeser ke dalam frame (z=−24,6). |
| 8 | 5 Dialog Pak Udin | pos_ronda | dutchReaction | Pak Udin | dissolve | Dutch tilt: Pak Udin "kaya mendadak dia!" — warga di latar tertawa. Subjek berubah (pasangan → Pak Udin). R1: warga2 digeser 0,3 m ke kiri ([−0,1, −20,2]) agar tidak tertutup warga di depan (L045, ketangkap gate O2-HERO). |
| 9 | 6 Telepon rusak 2 | pos_ronda | macroInsert | HP grup RT | dissolve | Macro layar HP: chat grup RT, teks "mobil" terhapus → "LOTRE". Fitur pengenal (layar + teks) isi 40–80% tinggi frame (L024). R1 (L041): subjek macro adalah HP 3D mandiri di dock kayu di bahu kanan (x=+2,15, z=−16,0), BUKAN HP 2D di tangan Pak Udin — build pertama membidik dada aktor dan yang tampil justru close-up wajah. Macro mendekat dari +x, fov 35. |
| 10 | 7 Dialog Pak Udin | pos_ronda | speakerClose | Pak Udin | dissolve | Pak Udin membacakan HP: "menang lotre! mau nikah lagi!" — HP 2D-welded di tangan (L019), wajah + peci utuh. |
| 11 | 7 Dialog Pak Udin | pos_ronda | overShoulder | Pak Udin | cut | Dari bahu warga ke Pak Udin: warga mendengarkan, Pak Udin tetap subjek. Subjek sama, hanya angle berubah + drift. |
| 12 | 8 Pak RT percaya | teras_pak_rt | speakerClose | Pak RT | dissolve | Siluet bayangan Pak RT di teras dulu, lalu wajahnya muncul: "masa sih saya menang lotre?" — garuk kepala, dompet kosong di tangan. R1 (L046): dompet TERBUKA, interior pucat + gesper emas, ~2× lebih besar, tangan diturunkan di 1,5 dtk agar dompet terlihat di f975. |
| 13 | 9 Cutaway meter | cutaway_gosip | **cutawayBroll** | meter kebenaran | dissolve | Orbit rig: kalimat "PAK RT MENANG LOTRE" berputar, tiap putaran meter naik 1 tingkat, kalimat makin terang. R1 (L042/L043): sabuk teks `FrontSide` + opaque (tidak mirror); framing SLICE sabuk+meter (centre [−0,35, 1,05], radius 5,0, fov 50) — bukan rig utuh, agar 40% atas frame tidak kosong. |
| 14 | 9 Cutaway meter | cutaway_gosip | orbitArc | meter kebenaran | cut | Orbit berlanjut mengelilingi meter di putaran ke-3 (meter penuh, kalimat menyala penuh). Subjek sama, angle berubah + orbit bergerak. |
| 15 | 10 Cutaway Hasher | cutaway_gosip | **cutawayBroll** | kalimat berputar | dissolve | Label "HASHER 1977" (neon_box, accentBg GELAP — L031) + grafik skor 4,2 → 4,6 → 4,7 menyala berurutan. Label di atas sapuan gelombang, tidak tertutup. R1 (L043/L047): framing SLICE grafik (centre [0,85, 1,05], radius 5,0, fov 48); batang grafik 0,55/0,85/1,15 (naik jelas, bukan 0,84/0,92/0,94) + label nilai `papan_kayu_cat` 0,36 m di atas tiap batang. |
| 16 | 10 Cutaway Hasher | cutaway_gosip | lowReveal | kalimat berputar | cut | Sudut rendah: kalimat berputar makin terang sampai silau. Subjek sama, angle berubah + push-in. |
| 17 | 11 Konfrontasi | balai_warga | twoShotDialogue | Pak RT + warga | dissolve | Balai warga: Bu Siti pegang sarung, Pak Udin pegang kunci mobil, warga lain pegang koran lotre — ketiganya utuh di frame, Pak RT di tengah. R1 (L045/L046): warga lotre digeser ke [1,6, −22,8] (≥ 0,8 m lateral dari Pak RT — build pertama [0,3, −23,6] tertutup ~70%); prop koran kustom (kertas putih + masthead merah). Latar: fasad balai hall yang didandani (M6), bukan kabut pucat. |
| 18 | 11 Konfrontasi | balai_warga | crashZoom | Pak RT | dissolve | Crash zoom ke Pak RT: "tidak satu pun benar!" — wajah + peci utuh di u=0 DAN u=1 (L025/L027). |
| 19 | 12 Callback | balai_warga | speakerClose | Bu Siti | dissolve | Bu Siti protes, tangan di pinggang: "itu tidak benar!" — wajah + kerudung utuh, tidak ada warga menutupi. |
| 20 | 12 Callback | balai_warga | craneSweep | balai warga | dissolve | Crane malam-sore naik meninggalkan balai: warga serentak menoleh ke Bu Siti sambil mengangkat bahu — "tapi katanya…" menggema sebagai narasi. Latar: fasad depan balai, bukan dinding samping polos. |

## Cutaway 3D — kalimat diulang, meter kebenaran naik (shot 13–16)

Rig baru (agen dunia): `createGossipTruthMeterRig` (`src/core/gossipCutaway.ts`) — diorama malam di chamber z=140:
kalimat "PAK RT MENANG LOTRE" sebagai sabuk teks berputar mengelilingi tiang meter vertikal;
tiap putaran penuh (3×, sesuai naskah) meter naik satu tingkat (1 → 2 → 3) dan kalimat makin terang
(redup → terang → silau); label "HASHER 1977" + grafik skor 4,2 → 4,6 → 4,7 menyala berurutan
di shot 15–16. Semua label pakai `neon_box` dengan `accentBg` GELAP (L031) dan diletakkan di atas
sapuan elemen bergerak. Kamera: `cutawayBrollShot` orbit (13, 15) → `orbitArc` (14) →
`lowReveal` (16). Semua transisi masuk/keluar cutaway adalah `dissolve` (Rule B: ganti lokasi).

## Surprise devices (recall, ≥ 2)

- `golden_hour_long_shadows` — sinar sore + bayangan panjang di gang (shot 1–8, 12, 17–20)
- `ambient_animal_cameo` — kucing oranye kampung di teras warung (shot 1–3)
- `silhouette_or_reflection_reveal` — bayangan Pak RT di teras sebelum wajahnya muncul (shot 12)

## Gate yang paling memengaruhi desain

- **L004** — arketipe `gang_padat_kota` belum dipakai; ≥ 3 tipe bangunan
  (`house_1f_classic`, `house_2f_balkon`, `warung_shophouse`, `house_2f_kontrakan`).
- **L020** — sore harus terang keemasan, bukan abu-abu: matahari `az -18°`,
  `el 16°`, god-rays 0.16 + sun flare 0.25, `godRaysAnchor: "world"` pada shot
  bergerak (L037) + `godRaysShimmer` ≤ 0.25.
- **L010 / L011** — warung di hero lot kanan, pos ronda di bahu kiri; semua hero prop
  ter-grounding (cek Box3 headless: minY = 0.00).
- **L009** — tanpa papan hijau-putih: `spanduk_warung` (banner warung Bu Siti),
  `papan_kayu_cat` (papan pos ronda + balai warga), `poster_kertas` (label cutaway),
  `plat_nomor_rumah` (RT 05), `neon_box` (HASHER 1977 + meter kebenaran).
- **L019** — HP Pak Udin & kunci mobil & sarung di-2D-welded di pergelangan
  (`HeldProp` di `toon.ts`), tanpa 3D socket.
- **L005 + L034** — pose hero/crowd bersiklus ≤ 2,2 dtk; expr ganti ≥ 1× per beat
  (lihat kolom expr di SCRIPT.md); lip-sync via `lipSyncAt(t, WORDS, speaker)` di
  `world.ts` untuk semua pembicara di layar (L036) — narator voice-only, dikecualikan.
- **L023** — shot 6 `followTrack` hanya mengikuti Pak Udin yang BENAR-BENAR BERJALAN;
  tanpa drift `+ k*u` pada aktor diam.
- **L033 / L035** — kamera tidak pernah membingkai dinding samping rumah yang polos;
  sisi yang terekspos didandani `sideDetail: "both"`; audit latar di stills QA.
- **L040 / Rule B** — lihat tabel transisi di atas; `scene:` + `subject:` wajib
  dideklarasikan di tiap shot `story.ts` agar gate `qa_transitions.mjs` bisa bekerja.
- **L002** — grain temporal tetap mati; target akhir ≤ 55 MB / ≤ 7,0 Mbps
  (urusan agen render nanti).

## Yang masih menunggu `words.json`

1. `story.ts`: tabel `SHOTS` (`a/b` frame), `evalCam()`, `DOF_STOPS`, `KICKS`,
   `TOTAL` — dari durasi kata per baris.
2. Lip-sync: `lipSyncAt(t, WORDS, speaker)` di `world.ts` untuk Bu Siti, Pak Udin,
   dan Pak RT (L036 — tiga wiring: call + `mouthOverride` + mouth di Pool `key`).
3. `audioCueFrame` / `visualCueFrame` di `breakdown.ts` (gate
   `[VISUAL_CUE_SYNC]` ≤ 3 frame) + `qa_breakdown.mjs` ulang.
4. `<Comp>.tsx` + registrasi `src/Root.tsx` + preflight/render (agen lain).
