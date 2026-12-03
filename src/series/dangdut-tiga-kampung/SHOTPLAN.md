# SHOTPLAN — Kenapa Bass Dangdut Hajatan Kedengeran Sampai Tiga Kampung

- Slug: `dangdut-tiga-kampung` · 12 script beat · **20 shot** · vertical 1080×1920 @ 30 fps
- Dunia: `gang_padat_kota × dusk_twilight` (senja 18:05 → malam 18:40)
- Lokasi: `hajatan_gang` (tenda Pak RT) · `kampung_sebelah` (ujung gang, gapura + kambing) · `cutaway_inversi` (chamber z=140)

> ⏳ **STATUS TIMING — TODO MENUNGGU `voice/words.json`**
> `voice.wav` / `words.json` belum ada (langkah suara terblokir soal key).
> Karena itu dokumen ini TIDAK berisi angka frame final: tidak ada `audioCueFrame`,
> `visualCueFrame`, `a/b` shot, atau durasi detik per shot. Yang sudah final:
> urutan shot, keluarga kamera, framing, posisi aktor/prop, dan mood per beat.
> `story.ts` + `<Comp>.tsx` akan mengunci timing dari `words.json` nanti
> (estimasi naskah: 203 kata, target suara 55–72 detik).
> `breakdown.ts` sudah lolos `qa_breakdown.mjs` (valid, 0 violation) TANPA
> cue frame — gate `[VISUAL_CUE_SYNC]` akan diaktifkan lagi saat suara jadi.

## Keluarga Camera Grammar v3.3 yang dipakai (12 keluarga)

`parallaxReveal` · `lowReveal` · `craneSweep` · `macroInsert` · `speakerClose` ·
`crashZoom` · `twoShotDialogue` · `overShoulder` · `dutchReaction` ·
`followTrack` · `cutawayBroll` · `orbitArc`

## Rencana shot per beat

| Shot | Beat naskah | Lokasi | Keluarga kamera | Isi / aksi | Mood |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 Hook | hajatan_gang | parallaxReveal | Establish gang senja; tenda + speaker masuk frame | dusk warm |
| 2 | 1 Hook | kampung_sebelah | lowReveal | Siluet warga sudah joget di ujung gang (silhouette reveal) | dusk warm |
| 3 | 2 Setting | hajatan_gang | craneSweep | Crane di atas tenda hajatan Pak RT | dusk warm |
| 4 | 2 Setting | hajatan_gang | macroInsert | Macro tumpukan speaker; woofer berdenyut ikut bass | dusk warm |
| 5 | 3 Dialog Pak RT | hajatan_gang | speakerClose | Pak RT pamer: sound paling kencang se-RT (megaphone 2D) | dusk tense |
| 6 | 3 Dialog Pak RT | hajatan_gang | crashZoom | Crash zoom: "bass nendang sampai ujung gang" | dusk tense |
| 7 | 4 Dialog warga | kampung_sebelah | twoShotDialogue | Warga kaget lalu joget: gratis, tidak usah kondangan | night hopeful |
| 8 | 4 Dialog warga | kampung_sebelah | overShoulder | Dari bahu warga: suara datang dari balik gapura | night hopeful |
| 9 | 5 Visual joke | kampung_sebelah | macroInsert | **Kambing mengangguk ikut bass** (kepala pivot 120 BPM) | night hopeful |
| 10 | 5 Visual joke | kampung_sebelah | dutchReaction | Warga ngakak lihat kambing joget | night hopeful |
| 11 | 6 Dialog Pak RT | hajatan_gang | speakerClose | Pak RT bingung: kok tamu nambah dari kampung sebelah? | dusk tense |
| 12 | 7 Dialog warga | kampung_sebelah | followTrack | Warga joget minta hajatan lagi besok | night hopeful |
| 13 | 8 Cutaway inversi | cutaway_inversi | **cutawayBroll** | Orbit rig: dingin di bawah, hangat di atas, gelombang membelok | night mystery |
| 14 | 8 Cutaway inversi | cutaway_inversi | lowReveal | Sudut rendah: gelombang naik lalu membelok turun ke tanah | night mystery |
| 15 | 9 Cutaway bass | cutaway_inversi | **cutawayBroll** | Bass merambat paling jauh — pulsa sampai Kampung 3 | night mystery |
| 16 | 9 Cutaway bass | cutaway_inversi | craneSweep | Crane di atas tiga kampung: bass sampai berkilo-kilometer | night mystery |
| 17 | 10 Pivot | hajatan_gang | orbitArc | Kembali ke gang: bukan mistis, ini inversi suhu | night warm |
| 18 | 11 Callback | hajatan_gang | speakerClose | Punchline: hajatan resmi penonton tiga kampung | night warm |
| 19 | 11 Callback | hajatan_gang | twoShotDialogue | Warga mendekat ke tenda; Pak RT pasrah tertawa | night warm |
| 20 | 12 Moral | hajatan_gang | craneSweep | Crane malam di atas gang: suara tidak mengenal batas kampung | night warm |

## Cutaway 3D — inversi suhu + bass (shot 13–16)

Rig: `createInversionCutawayRig` (`src/core/inversionCutaway.ts`) — diorama malam:
lapisan udara dingin (biru, bawah) / hangat (amber, atas), tiga jalur gelombang
TubeGeometry dari speaker mini: treble mati di lapisan hangat, mid sampai
Kampung 2, **bass membelok pulang sampai Kampung 3**; pulsa berjalan +
denyut woofer 120 BPM via `update(t)`. Kamera: `cutawayBrollShot` orbit
(13, 15) → `lowReveal` (14) → `craneSweep` (16). Semua transisi masuk/keluar
cutaway hard cut (`xfade: 0`, anti-ghosting 2D).

## Surprise devices (recall, ≥ 2)

- `ambient_animal_cameo` — kambing mengangguk ikut bass (shot 9–10)
- `golden_hour_long_shadows` — sinar senja + bayangan panjang di gang (shot 1–6)
- `silhouette_or_reflection_reveal` — siluet warga joget dari kejauhan (shot 2)

## Gate yang paling memengaruhi desain

- **L004** — arketipe `gang_padat_kota` belum dipakai; ≥ 3 tipe bangunan
  (`house_1f_classic`, `house_2f_balkon`, `warung_shophouse`, `house_2f_kontrakan`).
- **L020** — senja harus terang keemasan, bukan abu-abu: matahari `az -18°`,
  `el 16°`, god-rays 0.16 + sun flare 0.25, HDRI `aarfontein_dusk`.
- **L010 / L011** — tenda di hero lot kanan (x=5.15), speaker/TOA/flood di
  bahu kanan; gapura hanya melintas di atas (tiang ±2.55, balok y≥2.95);
  semua hero prop ter-grounding (cek Box3 headless: minY = 0.00).
- **L003** — tenda (kanopi silinder parsial + tirai sine-displaced), speaker
  (Extrude + Lathe woofer/horn), kambing (Lathe + Tube), gapura (Lathe +
  Tube) — semuanya dipahat, tanpa Box mentah.
- **L009** — tanpa papan hijau-putih: `papan_kayu_cat` (gapura + signpost),
  `spanduk_warung` (banner tenda), `poster_kertas` (label cutaway + panah),
  `plat_nomor_rumah` (RT 05), `neon_box` (DANGDUT BASS NENDANG).
- **L019** — megaphone Pak RT & tas kresek warga di-2D-welded di pergelangan
  (`HeldProp` di `toon.ts`), tanpa 3D socket.
- **L005 + feedback ep05** — pose hero/crowd bersiklus ≤ 1,7 dtk (denyut bass
  120 BPM); crowd pakai `avoidOutfits` + `excludeKeys: ["peci_plaid_sarung"]`
  supaya tidak ada yang mengkloning outfit Pak RT.
- **L002** — grain temporal tetap mati; target akhir ≤ 55 MB / ≤ 7,0 Mbps
  (urusan agen render nanti).

## Yang masih menunggu `words.json`

1. `story.ts`: tabel `SHOTS` (`a/b` frame), `evalCam()`, `DOF_STOPS`, `KICKS`,
   `TOTAL` — dari durasi kata per baris.
2. Lip-sync: `speechLipAt(t, WORDS, id)` di `world.ts` menggantikan ekspresi
   + pose absolut saat ini (pose sudah bersiklus, jadi aman sementara).
3. `audioCueFrame` / `visualCueFrame` di `breakdown.ts` (gate
   `[VISUAL_CUE_SYNC]` ≤ 3 frame) + `qa_breakdown.mjs` ulang.
4. `<Comp>.tsx` + registrasi `src/Root.tsx` + preflight/render (agen lain).
