# REF_ANALYSIS — video referensi perjalanan kertas (17 shot), diterjemahkan ke Nusantara

Fase 0 MASTER_PLAN. Angka: `python scripts/ref_scan.py local/ref/paperworld_travel/odyssey_travel.mp4 --bench
docs/style_lab/paperworld/travel/ref_bench_odyssey.json` (hanya angka yang di-commit; video dan frame referensi
tinggal di `local/`, gitignored, repo publik + hak cipta). Pemindaian ulang memberi angka yang sama (k-means diberi seed).
Deskripsi kejadian di bawah adalah ringkasan kita sendiri, bukan salinan isi video.

## 1. Angka keseluruhan (bench, sampel = frame tengah tiap shot)

| dimensi | metrik | referensi | catatan |
|---|---|---|---|
| ritme | shot / rata-rata | 17 / 3,51 s | modul 2,5 s (9 dari 17 shot = 2,4–2,6 s), shot panjang 4,7–10 s hanya untuk sapuan dunia |
| detail | `detail_band` / `grad` | 15,0 / 7,3 | tiap shot 9,4–21,9: tidak ada shot "polos" |
| warna | `sat` / `colourful` | 116 / 40,3 | per shot 59–162: color script, bukan satu grade |
| tonal | `luma_p5` / p50 / p95 | 17,9 / 92 / 174 | p5 per shot 4–61: shot berkabut (7, 13) sengaja lebih terang hitamnya |
| lensa | `dof_sharp_rows` / `dof_peak_med` | 0,47 / 2,27 | per shot 0,25–0,60: tilt-shift selalu ada, tidak pernah tajam penuh |
| palet | `pal_chroma` / `pal_L_range` | 20,3 / 175 | |
| gerak | kamera / flow (video_bench) | 18,7 / 26,2 %w/s | parallax 0,64, static_share 0, kadens mulus (held 0 %) |
| audio | LUFS / sub-bass 20–80 Hz / flatness | −14,1 / 46 % / 0,023 | musik bernada penuh; lebar stereo −2,8 dB; onset 1,7/s; lembah −34 dB di 42 s (dunia arwah) |

Angka §1.1 MASTER_PLAN (sampel 11 waktu tetap) tereproduksi: `--times 3,9.5,12,16,24,31,36,41,47.5,52,57` memberi
detail 13,86 · grad 6,69 · sat 117 · colourful 39,6 · p5 16,2 · p50 84 · DOF 0,47 · kamera 18,7 · flow 26,2 · audio sama persis.

## 2. Tabel 17 shot

Kolom angka = frame tengah shot (`detail` · `sat` · `p5` · `dof` · kamera-dalam-shot %w/s, diagnostik). Tingkat = §6.1
(T-A antar-pulau oblik, T-B world-building pulau, T-C dunia dongeng sejajar mata).

| # | waktu (s) | kejadian (ringkasan kita) | kamera + ukuran subjek | transisi masuk | cahaya / palet | lapis | angka | terjemahan Nusantara | tingkat |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0,0–4,7 | kota benteng malam terbakar; patung kuda kayu raksasa didorong masuk, prajurit keluar | crane turun oblik ~40° → dekat ke roda/tangga; subjek 30–60 % | buka | malam ungu-biru + api oranye, bara melayang | depan blur bara, subjek, rumah terbakar, kabut | 11,4 · 138 · 9 · 0,55 · 2,2 | pembuka di tempat asal: kampung pesisir malam dengan obor & lentera; pesawat kertas disiapkan di dermaga | T-B |
| 2 | 4,7–7,2 | pertempuran di depan tembok: prajurit perisai, pahlawan mengangkat tombak | eye-level rendah, track samping; tokoh 25–40 % | cut (subjek sama, ukuran beda) | api praktis menyinari tembok bata ungu | gerabah depan, tokoh, tembok, api belakang | 11,3 · 133 · 13 · 0,50 · 4,1 | Kirana & Kancil berpamitan, warga melambai obor; aksi tokoh menghadap kamera | T-C |
| 3 | 7,2–17,2 | SATU sapuan kamera: kota terbakar → kapal kabur di laut berukir → masuk gua raksasa | sweep panjang oblik 30–45° melintasi diorama; kapal 35–45 % | cut | malam → krem laut siang → ungu gua (color script dalam satu shot) | laut berlapis kartu, ombak berpuncak krem, tebing | 21,9 · 115 · 4 · 0,45 · 10,9 | pesawat lepas landas dari pesisir, menyusuri laut Jawa berlapis motif ombak, menuju pulau berikut — BUKTI dunia menyambung | T-A |
| 4 | 17,2–22,2 | raksasa bermata satu di gua; tombak membara ditusukkan ke matanya | statis-ke-push pelan, sudut sedikit rendah; wajah raksasa 45 % | cut | ungu gua + api tungku hangat | batu depan blur, domba, raksasa, dinding gua | 10,6 · 162 · 9 · 0,55 · 1,6 | singgah: makhluk penjaga raksasa (mis. buto/raksasa penjaga gua) — kontras skala besar vs tokoh kecil | T-B |
| 5 | 22,2–24,7 | batu penutup gua bergeser; tangan raksasa meraba domba, tokoh lolos di bawah domba | eye-level rendah di rumput, rack-focus; domba 30 % | cut | bulan ungu + cahaya oranye dari gua | semak depan blur, domba, gua, langit | 9,4 · 142 · 5 · 0,25 · 2,5 | lolos dengan akal (gaya Kancil) — beat cerdik khas dongeng kita | T-C |
| 6 | 24,7–27,2 | kartu awan menyapu → close-up pahlawan mendayung | close, sedikit oblik; tokoh 50 % | **wipe kartu awan** (tepi bergelombang, bertekstur) | siang krem-biru | kartu awan depan, tokoh, layar, laut | 16,4 · 97 · 6 · 0,40 · 1,6 | wipe awan kertas → close-up Kirana di pesawat, rambut/syal berkibar | T-A |
| 7 | 27,2–29,7 | makhluk bersayap berwajah perempuan terbang di atas karang | low oblik di permukaan laut, track; makhluk 20 % ×3 | cut | siang berkabut pucat (sengaja p5 tinggi) | karang depan blur, makhluk, kapal, karang jauh | 13,5 · 59 · 61 · 0,55 · 12,1 | godaan di laut: burung-burung berkepala manusia / bidadari pemikat; Bangau bereaksi | T-A |
| 8 | 29,7–32,1 | pahlawan terikat di tiang, tali tegang, makhluk menarik → kartu ombak | dekat, oblik rendah; tokoh 35 % | cut | kabut pucat → teal | tali depan, tokoh, makhluk, kabut | 18,7 · 77 · 26 · 0,50 · 4,3 | Kirana berpegangan pada pesawat yang ditarik angin | T-A |
| 9 | 32,1–34,7 | panel ombak berukir menutup layar → badai: dewa laut raksasa dengan trisula, petir | sapuan panel lalu wide oblik ~20°; dewa 50 % tinggi | **wipe panel ombak** (kartu berlapis + motif) | biru badai, petir putih, hujan | ombak depan, kapal, dewa, langit pusaran | 20,1 · 62 · 32 · 0,40 · 2,4 | panel ombak bermotif mega-mendung → badai Laut Selatan, sosok penguasa laut raksasa (tanpa meniru figur sakral secara literal) | T-A |
| 10 | 34,7–37,2 | ular berkepala banyak keluar dari tebing menyerang kapal di hujan | wide oblik 15°, track; makhluk 40 % | cut | biru-abu hujan, aksen hijau-ungu sisik | ombak depan, kapal, makhluk, tebing | 14,0 · 90 · 12 · 0,60 · 5,2 | naga laut / ular raksasa bermotif sisik songket menyerang; aksen warna kontras | T-A |
| 11 | 37,2–42,2 | pusaran laut raksasa menelan kapal; kapal hancur, pahlawan berpegang pada puing | top-oblik 50° turun → close; pusaran mengisi frame | cut | biru tua + krem garis | pusaran berlapis cincin, puing, tokoh | 16,6 · 96 · 6 · 0,50 · 4,7 | pusaran di selat (cincin kertas berlapis) — klimaks perjalanan | T-A |
| 12 | 42,2–46,9 | dunia arwah: pusaran ungu, roh-roh pucat, api unggun, asap roh naik | oblik turun, push pelan; tokoh 30 % | cut (audio lembah −34 dB) | violet + putih roh + api kecil | roh depan blur, tokoh, pusaran, kerumunan roh | 18,8 · 100 · 8 · 0,50 · 1,5 | alam gaib / dunia lelembut: momen sunyi (lembah dinamik audio) sebelum tiba | T-B |
| 13 | 46,9–49,7 | kartu awan ungu menyapu → rakit tiba di kolam melingkar di depan kota | wipe lalu oblik 40° tinggi; rakit 25 % | **wipe kartu awan** | kabut ungu → krem emas | kartu awan, air cincin, kota padat jauh | 13,4 · 110 · 42 · 0,50 · 9,4 | wipe → pesawat mendarat di titik pin dongeng; kota/desa tujuan padat di belakang (pindah T-A → T-B) | T-B |
| 14 | 49,7–52,2 | atap aula terangkat (cutaway diorama) → pesta di dalam, deretan kapak | crane ke dalam bangunan terpotong; tokoh 10–20 % banyak | cut | emas hangat interior, obor | atap/tiang depan, kerumunan, dinding bermotif | 16,8 · 150 · 22 · 0,40 · 13,1 | kamera menembus atap rumah adat (joglo/rumah gadang) → masuk dunia dongeng (T-B → T-C) | T-C |
| 15 | 52,2–54,7 | pahlawan menyamar menarik busur; burung terbang | eye-level, push; tokoh 40 % | cut | emas, rim hangat | tiang depan blur, tokoh, kerumunan, dinding | 13,5 · 159 · 12 · 0,50 · 3,1 | tokoh dongeng beraksi (mis. memanah/menari) dengan Kirana sebagai saksi | T-C |
| 16 | 54,7–57,2 | panah melesat menembus deretan kapak | tracking cepat mengikuti panah (kamera tercepat 20 %w/s) | cut | emas + kilau | kapak depan lewat cepat (parallax), panah, aula | 15,7 · 142 · 22 · 0,40 · 20,2 | kamera mengikuti benda yang melesat (panah/selendang/burung) — puncak tempo | T-C |
| 17 | 57,2–59,7 | reuni; papan judul di dinding, merpati beterbangan | eye-level medium, push pelan; dua tokoh 40 % | cut | emas hangat, partikel | api depan, tokoh, papan judul, dinding | 13,2 · 150 · 16 · 0,45 · 5,3 | resolusi + kartu judul dongeng di dalam set (papan kayu ukir), Bangau terbang | T-C |

## 3. Aturan yang diturunkan dari tabel (masuk data Style Pack, bukan kode)

1. **Setiap shot punya kejadian** (17/17). Shot "pesawat cuma terbang" tidak ada di referensi → `[PAPER_SHOT_NO_BEAT]`.
2. **Modul ritme 2,5 s**, shot panjang hanya untuk sapuan dunia yang menyambung (shot 3: 10 s melintasi 3 lokasi).
   → `camera.json`: `beat_s` 2,5, `sweep_max_s` 10.
3. **Transisi**: 14 cut + 3 wipe kartu (awan, panel ombak, awan ungu). Wipe selalu bertekstur dan bertepi gelombang,
   tidak pernah persegi keras → `[PAPER_WIPE_HARD_EDGE]`; wipe dipakai saat pindah lokasi/dunia, cut di dalam lokasi.
4. **Hitam & saturasi per mood**, bukan global: p5 4–61, sat 59–162. Pita gate harus per mood (`color_script.json`),
   kalau tidak shot kabut yang benar akan gagal. Rata-rata tetap: p5 ≈ 18, sat ≈ 116.
5. **Tilt-shift selalu ada**: `dof_sharp_rows` 0,25–0,60 (tidak pernah 1,0); pita 0,8–1,2× terhadap 0,47.
6. **Detail tidak pernah rendah**: `detail_band` minimum 9,4 → pita bawah 0,7× bench (≈ 10,5) aman untuk semua shot ref.
7. **Ukuran subjek 20–60 %** (bukan 10–15 % aturan papercraft lama). Kerumunan kecil hanya di shot cutaway interior.
8. **Lapis**: setiap shot punya benda depan blur + subjek + set + jauh (4 lapis) → `[PAPER_DEPTH_LAYERS]` ≥ 4,
   `[PAPER_NO_FOREGROUND]`.
9. **Kontras skala** di 4 shot (raksasa, dewa laut, ular, pusaran) → resep makhluk punya parameter skala relatif.
10. **Audio arc**: lembah sunyi sekali (shot 12) sebelum resolusi; musik bernada (flatness 0,02), sub-bass 46 %.
11. **Kamera tercepat = mengikuti benda melesat** (shot 16, 20 %w/s); rata-rata video 18,7 %w/s datang dari sapuan
    + track, bukan dari semua shot cepat (median dalam-shot 4,3 %w/s). Pita kamera per jenis shot, bukan satu angka.

## 4. Untuk fase berikutnya

- Fase 1 memakai `ref_bench_odyssey.json` sebagai sumber pita still (bukan angka tertanam di kode).
- Shot 3, 13, 14 adalah pola 3 tingkat §6.1 yang sudah terbukti di referensi: sapuan T-A → wipe + mendarat T-B →
  menembus atap ke T-C.
