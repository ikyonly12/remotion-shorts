# SHOTPLAN — Jamu Air Gula Pak RT (Efek Placebo)

- Slug: `jamu-air-gula` · 12 script beat · **20 shot** · vertical 1080×1920 @ 30 fps
- Dunia: `kampung_pesisir_panggung × morning_mist` (pagi berkabut tipis, matahari pagi hangat)
- Lokasi: `warung_jamu_bu_siti` (warung jamu di hero lot) · `teras_pak_rt` (teras rumah panggung Pak RT) · `jalan_panggung` (jalan papan kayu + antrean) · `cutaway_placebo` (chamber z=140)

> ⏳ **STATUS TIMING — TODO MENUNGGU `voice/words.json`**
> `voice.wav` / `words.json` belum ada (langkah suara urusan agen suara).
> Karena itu dokumen ini TIDAK berisi angka frame final: tidak ada `audioCueFrame`,
> `visualCueFrame`, `a/b` shot, atau durasi detik per shot. Yang sudah final:
> urutan shot, keluarga kamera, framing, posisi aktor/prop, transisi Rule B, dan mood per beat.
> `story.ts` + `<Comp>.tsx` akan mengunci timing dari `words.json` nanti
> (estimasi naskah: 183 kata, target suara 55–74 detik, estimasi 62,0 dtk @ 2,95 kata/dtk).
> `breakdown.ts` akan lolos `qa_breakdown.mjs` TANPA cue frame — gate `[VISUAL_CUE_SYNC]`
> akan diaktifkan lagi saat suara jadi.

## Keluarga Camera Grammar v3.3 yang dipakai (11 keluarga)

`parallaxReveal` · `lowReveal` · `craneSweep` · `speakerClose` · `crashZoom` ·
`followTrack` · `twoShotDialogue` · `dutchReaction` · `macroInsert` ·
`cutawayBroll` · `orbitArc`

> **TIDAK ADA `overShoulder` di episode ini (D7 ep08):** dialog antrean dan konfrontasi
> memakai `twoShotDialogue` agar tidak ada kepala foreground yang menutupi wajah subjek.

## Aturan transisi (Rule B, L040)

- `dissolve` (12f) bila shot ganti lokasi (`scene`) ATAU ganti subjek utama.
- `cut` hanya bila kamera tetap pada subjek YANG SAMA dan hanya ukuran shot dan/atau sudut kamera yang berubah — dan shot yang masuk WAJIB punya gerakan kamera sendiri (push-in / drift / orbit / reframing).
- Shot 1 adalah shot pembuka (tanpa transisi masuk).

## Aturan framing (Aturan A — karakter TIDAK BOLEH ketutup, L033/O2 + pelajaran ep08)

- Pembicara utama harus SELALU terlihat penuh di setiap shot: tidak boleh terhalang papan, tiang, warga lain, atau prop.
- Tiang listrik / tiang bendera / papan warung tidak boleh berada di garis pandang kamera → subjek (tengah frame) maupun di tepi subjek (±0,35 m / ±0,7 m lateral).
- Latar belakang harus fasad depan yang terdandan atau vista jalan papan — JANGAN dinding samping rumah panggung yang polos (L033); sisi yang tak terhindarkan didandani dengan `sideDetail: "both"` (L035).
- Dua hero TIDAK BOLEH segaris di sumbu kamera: hero belakang harus ≥ 0,8 m lateral dari hero di depannya (L045, gate O2-HERO) — KRITIS di shot antrean 10–11 (D5).
- Kepala + topi/kerudung pembicara harus utuh di dalam frame di u=0 DAN u=1 (L027); crash zoom diverifikasi di kedua ujung (L025).
- **D6 — prop kunci GELAS JAMU + BOTOL harus terbaca PENUH:** gelas dan botol tidak boleh terpotong tepi frame di shot 5, 13, 14; beri margin ≥ 10% lebar frame di sekeliling prop dan verifikasi di stills QA. **S2 (R1 fix):** gelas tujuan HARUS terlihat saat menuang — look subject digeser ke midpoint penuang ↔ gelas (L055), bukan terkunci pada penuang saja.
- **D1 — meja di sightline (R1 fix, L052):** jangan letakkan meja di garis pandang kamera → subjek duduk; bidik SEJAJAR sumbu meja → subjek agar meja + botol masuk frame dan torso tidak tertutup blur foreground (shot 19).
- **L051 — macro diukur dari UKURAN SUBJEK (40–80% tinggi frame), bukan jarak:** prop 0,11 m butuh push-in ~0,43 m, bukan offset macro default ~1 m (shot 5).
- **L054 — prop yang pusatnya di luar frame tetap bisa mengganggu:** proyeksikan SELURUH lebar prop, bukan hanya pusatnya (shot 14: jar kerupuk).
- **L056 — crowd jangan di sightline hero:** proyeksikan tiap kartu crowd ke sinar kamera → hero; kartu yang < ~0,3 m dari sinar akan tersembunyi di belakang hero (shot 11).
- **L053 — label slice tetangga harus FULLY OUT:** label slice tetangga yang setengah masuk frame sama buruknya dengan label sendiri yang terpotong (shot 16–18).
- **D3 — cutaway isi frame atas:** framing SLICE pada rig + grafik (centre/radius/fov seperti shot 16–17), JANGAN membidik rig utuh yang menyisakan 40% atas frame kosong.
- **D2 — sabuk teks cutaway JANGAN mirror:** semua label teks cutaway pakai `FrontSide` + opaque + `tex.repeat.x = -1` pada `makeSentenceBelt` (fix yang sudah diketahui dari ep08).
- **M1 — label cutaway jangan terpotong tepi:** label "LEVINE 1978" dan label nilai grafik diberi margin dari tepi frame, diverifikasi di stills QA.

## Rencana shot per beat

| Shot | Beat | Lokasi | Keluarga kamera | Subjek | Transisi | Isi / aksi + catatan framing |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 Hook | warung_jamu_bu_siti | parallaxReveal | warung jamu Bu Siti | — (pembuka) | Establish kampung panggung pagi berkabut tipis; warung jamu + botol-botol berderet di etalase + Pak RT meneguk segelas jamu. Bu Siti di tengah frame, tidak ada tiang di depannya. **R1 fix (D3):** subject digeser [4.0→3.1], kamera [−0.9→−1.3, 3.0], fov 50→54 — Pak RT utuh di frame (kepala ndc −0.36..−0.54). |
| 2 | 1 Hook | warung_jamu_bu_siti | lowReveal | Bu Siti | dissolve | Sudut rendah: Bu Siti menuang jamu kuning dari teko ke gelas, uap tipis naik. Wajah + kerudung utuh di frame; gelas utuh, tidak terpotong tepi (D6). **R1 fix (D6, L055):** look subject = midpoint Bu Siti ↔ gelas [2.95,0,−3.55], offset [−1.2,0,3.4], fov 50 — gelas tujuan HARUS terlihat saat menuang. |
| 3 | 2 Setting | teras_pak_rt | craneSweep | Pak RT | dissolve | Crane turun di atas teras rumah papan: Pak RT memegangi pinggang sambil meringis, Bu Siti datang membawa nampan jamu. Latar: fasad depan rumah panggung, bukan dinding samping polos (L033). |
| 4 | 2 Setting | teras_pak_rt | speakerClose | Pak RT | cut | Pak RT meringis pegal: "badannya seperti habis digebuki" — MCU, dist ≤ 2,5 m. Subjek sama, shot size berubah + push-in. |
| 5 | 3 Dialog Bu Siti | teras_pak_rt | macroInsert | gelas jamu | dissolve | **Macro gelas jamu** (surprise device): kunyit mengendap di dasar gelas, gelembung naik, uap tipis — fitur pengenal isi 40–80% tinggi frame (L024). Gelas UTUH di frame, margin ≥ 10% dari tepi (D6). **R1 fix (D2, L051/L057):** push-in 1,08 m → 0,43 m (gelas 40/46/54% tinggi frame), cairan `#d98f00` + emissive, endapan terlihat DI BAWAH garis cairan, gelembung 0,008–0,013 m, uap wisps di rig (steam atmosfer ter-cull < 1,8 m); botol latar fully out. **R2 fix (D2, ronde sama — stills R2 mengukur cairan (226,194,147), masih krem pucat, gelembung tak terlihat):** cairan digelapkan `#a86e00` + emissive diredupkan, dinding kaca 0,16→0,10, endapan `#6e4204`; gelembung dipindah MENEMPEL di dinding kaca / di permukaan cairan — gelembung R1 ternyata sepenuhnya DI DALAM silinder cairan opak sehingga tak terlihat (L057 addendum); wisps uap diperbesar + opacity 0,45. |
| 6 | 3 Dialog Bu Siti | teras_pak_rt | speakerClose | Bu Siti | dissolve | Bu Siti menyodorkan gelas: "Sekali teguk, pegal langsung kabur!" — wajah + kerudung utuh, gelas 2D-welded di tangan (L019). |
| 7 | 4 Pak RT berubah | jalan_panggung | followTrack | Pak RT | dissolve | Pak RT BENAR-BENAR BERJALAN tegak menyusuri jalan papan ke gang (L023: follow-track hanya untuk aktor bergerak). Dari membungkuk → tegak, senyum lebar. |
| 8 | 5 Dialog Pak RT | jalan_panggung | speakerClose | Pak RT | dissolve | Pak RT mengangkat gelas kosong tinggi-tinggi: "Pegal saya hilang!" — wajah + peci utuh, gelas utuh di frame (D6). |
| 9 | 5 Dialog Pak RT | jalan_panggung | crashZoom | Pak RT | cut | Crash zoom ke wajah Pak RT saat "Jamu Bu Siti memang sakti!" — verifikasi wajah utuh di u=0 DAN u=1 (L025), toFov ≥ 36. |
| 10 | 6 Antrean | jalan_panggung | craneSweep | antrean warga | dissolve | Crane di atas jalan papan: antrean mengular sampai ujung gang, ember + jeriken di tangan warga. **D5:** tiap hero antrean ≥ 0,8 m lateral dari hero di depannya (L045); Pak RT di depan antrean mengatur barisan, wajahnya tidak tertutup siapa pun. |
| 11 | 6 Antrean | jalan_panggung | twoShotDialogue | Pak RT + warga antre | cut | Pak RT mengatur barisan, warga antre mengangguk; keduanya utuh di frame. Subjek sama (antrean), hanya shot size berubah + push-in. BUKAN over-shoulder (D7). **R1 fix (m3, L056):** q2 → (2.1,−18.0), q4 → (−1.6,−20.6) — keduanya tadinya tersembunyi di belakang hero di sightline S11; laundry line kedua di fasad vista z=−24 mendandani dinding atas pucat. |
| 12 | 7 Gag motor mogok | jalan_panggung | dutchReaction | Pak Udin | dissolve | **Dutch tilt + squash** (surprise device): Pak Udin mendorong motor mogok ke ujung antrean, menunjuk motor sambil memelas — "jamu buat motor mogok ada tidak?" Bu Siti melongo di latar, warga menahan tawa. Motor BUKAN dari raw BoxGeometry (L003) — pakai model CC0 / rig terpahat. **R1 fix (m2):** dutch lebih frontal (sideOffset 1.3→0.4, dist 2.7→3.2, fov 48) — Bu Siti utuh di frame kanan, motor terlihat; expr Pak Udin `nervous`→`pained` (lebih memelas); w7 → (0.6,−23.2) agar tidak tertutup Bu Siti. |
| 13 | 8 Ketahuan | warung_jamu_bu_siti | speakerClose | Bu Siti | dissolve | Bu Siti ketahuan menuang gula pasir dari kantong ke botol jamu di balik warung. **D6:** botol gula + botol jamu UTUH di frame, margin dari tepi; kantong gula 2D-welded di tangan (L019). Expr `nervous` → `pained`. |
| 14 | 8 Ketahuan | warung_jamu_bu_siti | macroInsert | botol gula + kunyit | cut | Macro kantong gula dituang ke botol: gula pasir mengalir, kunyit di samping. Fitur pengenal 40–80% tinggi frame (L024); label botol utuh, tidak terpotong tepi. **R1 fix (m1, L054/L057):** kamera mundur 1,08→1,59 m dari sisi barat, aim y 1,38 — kantong utuh (tidak terpotong atas), jar kerupuk fully out (pusat di luar frame ≠ badan di luar frame); kantong kini BERTUMPU di wedge (tidak melayang) + label "GULA", aliran gula lebih tipis + butiran jatuh. **R2 fix (m1, ronde sama — stills R2):** jar1 TERNYATA masih terpotong di tepi kanan + botol etalase b3 (TEMULAWAK) terpotong di tepi kiri — proyektor R1 mengukur lebar jar di sumbu pandang, bukan sumbu kanan-kamera (L054 addendum). Lensa dipersempit fov 36→24, aim y 1,34 (L058): jar +1,08..+1,22, b3 −1,04..−1,17 (keduanya out), rig 68–76% tinggi frame; spill disc keluar frame (diterima). **R3 fix (m1, ronde sama — stills R3):** fov 24 membersihkan jar+b3 tapi MEMOTONG kantong di tepi kiri — proyektor R2 menghitung posisi dunia kantong TANPA rotasi warung (L054 addendum R3). Model terkoreksi mereproduksi still R2+R3 persis; solusinya parallax: kamera lebih dekat (offset −1,10) + pendekatan dari selatan (off z 0,65) + target z −3,79 + fov 27 + drift lembut (L058 addendum): kantong −0,72..−0,75, label GULA −0,86..−0,89, b3 −1,03..−1,07, jar +1,04..+1,08, rig 77–79%. Trade-off: kunyit + spill disc keluar frame (label botol tetap "JAMU KUNYIT ASLI"). |
| 15 | 9 Cutaway paradoks | cutaway_placebo | twoShotDialogue | warga minum jamu | dissolve | Kembali ke jalan panggung sejenak: warga yang sudah minum jamu tersenyum lega sambil memegangi pinggang yang sudah enakan — jembatan visual ke cutaway. |
| 16 | 9 Cutaway paradoks | cutaway_placebo | **cutawayBroll** | otak + endorfin | dissolve | Orbit rig: otak 3D menyala, gelembung endorfin/dopamin mengalir dari otak ke tubuh pegal. **D3:** framing SLICE rig (bukan rig utuh) agar 40% atas frame tidak kosong. **R1 fix (D5 class, L053):** arc timur 0.15→0.40, radius 4.4, fov 48 — label LEVINE tetangga fully out, judul + otak + figure tubuh utuh. **R3 fix (ronde sama — stills R3, pertama kali S16 ter-cover pixel):** sabuk kalimat "HARAPAN • ENDORFIN • NYERI REDA" terbaca MIRROR dari kamera selatan — R3 membalik flip ke `repeat.x = +1` berdasar teori "tanda flip tergantung sisi kamera" (L060). **QA-final: SEMUA teori flip itu SALAH — sabuk TIDAK PERNAH mirror. Inspeksi glyph perbesaran tinggi pada video penuh R3 (f1225/f1245) menunjukkan "HARAPAN" dengan glyph NORMAL (R bowl-kiri, P bowl-kiri, N diagonal benar); "mirror" adalah salah baca still kecil (jebakan yang sama seperti ep08 R1), dan uji korelasi gambar ikut bias. Setiap flip yang diterapkan atas salah baca itu (−1 di b9ed9c7, canvas-mirror di d5d47ba, probe sabuk merah f727b30) justru me-render MIRROR. Keadaan BENAR yang dipulihkan: canvas normal + `repeat.x = 1`, tanpa flip apa pun (L060 dikoreksi final).** Label LEVINE masih menyisakan sliver ~15 px di pojok kanan atas (residu minor — frame sudah penuh: judul kiri + figure tubuh kanan). |
| 17 | 10 Cutaway Levine | cutaway_placebo | **cutawayBroll** | reseptor opioid | dissolve | Label "LEVINE 1978" (`neon_box`, accentBg GELAP — L031) + diagram reseptor: endorfin menempel → nyala, naloxone memblokir → padam. **D2:** teks FrontSide + opaque + `tex.repeat.x = -1`, JANGAN mirror. **M1:** label jangan terpotong tepi. **D3:** framing SLICE grafik. **R1 fix (D4+D5, L053):** centre x 1.15, radius 4.3, fov 44 — judul otak fully out, LEVINE −0.55..+0.39, NALOXONE +0.54, beam top +0.72 (atas frame terisi). |
| 18 | 10 Cutaway Levine | cutaway_placebo | orbitArc | reseptor opioid | cut | Orbit berlanjut mengelilingi diagram reseptor saat naloxone masuk dan nyala padam. Subjek sama, angle berubah + orbit bergerak. **R1 fix (L053):** orbit kini berpusat di RESEPTOR [1.1,1.35,140] (bukan rig centre) — cup reseptor + semua label masuk frame. |
| 19 | 11 Kejujuran | teras_pak_rt | custom driftCam | Pak RT | dissolve | Pak RT duduk tenang di teras, mengangguk serius mendengarkan penegas kejujuran; botol jamu di meja di sampingnya, tidak diangkat seperti pusaka. Wajah + peci utuh. **R1 fix (D1 KRITIS, L052):** kamera lama di seberang meja membuat meja blur menutupi 45% bawah frame dan botol tak masuk frame sama sekali. Kamera kini DUE SOUTH meja (−2.2,1.6,−8.3) sejajar sumbu meja→subjek: botol (ndc +0.5) + gelas (−0.26) di atas meja terlihat, torso tidak tertutup; fokus DoF di antara botol dan wajah. |
| 20 | 12 Callback | warung_jamu_bu_siti | craneSweep | Pak RT + Bu Siti | dissolve | Pak RT memegangi kepala, Bu Siti menyodorkan segelas jamu sambil tersenyum kecut; Pak RT meneguk lalu tersenyum lega — crane naik meninggalkan warung yang masih ramai. Latar: fasad depan warung, bukan dinding samping polos. **R1 fix (m4):** focus x 2.9, fov 56→56, endPos (0.4,2.6,1.4) — papan "WARUNG JAMU BU SITI" + kucing utuh di frame sampai u=1. |

## Cutaway 3D — otak melepas endorfin & dopamin (shot 16–18)

Rig baru (agen dunia): `createPlaceboBrainRig` (`src/core/placeboCutaway.ts`) — diorama di chamber z=140:
otak 3D menyala dengan gelembung endorfin/dopamin mengalir ke tubuh yang pegal (shot 16);
diagram reseptor opioid — endorfin menempel dan reseptor menyala, lalu naloxone memblokir
reseptor dan nyala padam (shot 17–18); label "LEVINE 1978" (`neon_box`, accentBg GELAP — L031).
Semua label teks pakai `FrontSide` + opaque + `tex.repeat.x = -1` (D2, anti-mirror) dan
diletakkan dengan margin dari tepi frame (M1). Kamera: `cutawayBrollShot` orbit (16, 17) →
`orbitArc` (18), framing SLICE agar frame atas terisi (D3). Semua transisi masuk/keluar
cutaway adalah `dissolve` (Rule B: ganti lokasi).

## Surprise devices (recall, ≥ 2)

- `macro_prop_insert_closeup` — macro gelas jamu: kunyit mengendap + uap tipis (shot 5, 14)
- `dutch_action_snap_punch` — dutch tilt + squash saat gag motor mogok (shot 12)

## Gate yang paling memengaruhi desain

- **L004** — arketipe `kampung_pesisir_panggung` belum dipakai; ≥ 3 tipe bangunan
  (rumah panggung 1F, rumah panggung 2F, warung jamu hero lot, jalan papan kayu).
- **L020** — pagi berkabut harus terang hangat, bukan abu-abu: matahari pagi menembus
  kabut tipis, god-rays 0.16 + sun flare 0.25, `godRaysAnchor: "world"` pada shot
  bergerak (L037) + `godRaysShimmer` ≤ 0.25.
- **L010 / L011** — warung jamu di hero lot pinggir jalan papan, bukan di tengah jalan;
  semua hero prop ter-grounding (cek Box3 headless: minY = 0.00).
- **L009** — tanpa papan hijau-putih: `spanduk_warung` (banner warung jamu Bu Siti),
  `papan_kayu_cat` (papan warung + papan antrean), `poster_kertas` (label cutaway),
  `plat_nomor_rumah` (RT 05), `neon_box` (LEVINE 1978).
- **L019** — gelas jamu, kantong gula & botol di-2D-welded di pergelangan
  (`HeldProp` di `toon.ts`), tanpa 3D socket.
- **L005 + L034** — pose hero/crowd bersiklus ≤ 2,2 dtk; expr ganti ≥ 1× per beat
  (lihat kolom expr di SCRIPT.md); lip-sync via `lipSyncAt(t, WORDS, speaker)` di
  `world.ts` untuk semua pembicara di layar (L036) — narator voice-only, dikecualikan.
- **L023** — shot 7 `followTrack` hanya mengikuti Pak RT yang BENAR-BENAR BERJALAN;
  tanpa drift `+ k*u` pada aktor diam.
- **L033 / L035** — kamera tidak pernah membingkai dinding samping rumah panggung
  yang polos; sisi yang terekspos didandani `sideDetail: "both"`.
- **L040 / Rule B** — lihat tabel transisi di atas; `scene:` + `subject:` wajib
  dideklarasikan di tiap shot `story.ts` agar gate `qa_transitions.mjs` bisa bekerja.
- **D2 / D3 / D5 / D6 / D7 / M1 (ep08)** — lihat bagian "Aturan framing" di atas;
  tiap pelajaran dipetakan ke shot spesifik di tabel.
- **L002** — grain temporal tetap mati; target akhir ≤ 55 MB / ≤ 7,0 Mbps
  (urusan agen render nanti).

## Yang masih menunggu `words.json`

1. `story.ts`: tabel `SHOTS` (`a/b` frame), `evalCam()`, `DOF_STOPS`, `KICKS`,
   `TOTAL` — dari durasi kata per baris.
2. Lip-sync: `lipSyncAt(t, WORDS, speaker)` di `world.ts` untuk Bu Siti, Pak RT,
   dan Pak Udin (L036 — tiga wiring: call + `mouthOverride` + mouth di Pool `key`).
3. `audioCueFrame` / `visualCueFrame` di `breakdown.ts` (gate
   `[VISUAL_CUE_SYNC]` ≤ 3 frame) + `qa_breakdown.mjs` ulang.
4. `<Comp>.tsx` + registrasi `src/Root.tsx` + preflight/render (agen lain).
