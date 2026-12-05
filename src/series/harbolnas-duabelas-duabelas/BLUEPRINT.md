# BLUEPRINT — harbolnas-duabelas-duabelas (L118 Shot Synchronization Matrix)

- **Format:** mockumentary_confessionals · dialogue_only (tanpa narator) · 14 line suara · 24 shot · 3 lokasi
- **TOTAL planning:** f0–f2092 (~69,75 dtk @30fps)
- **Lokasi:** `confessional` (bangku balai desa/warung, malam) · `market` (plaza pasar malam) · `cutaway_*` (diorama)
- **Cutaway blocks:** 3 (S5 macro HP, S17 diorama Diderot 1769, S19 diorama rantai barang) — format minta 3–6, interleaved.
- **Kamera:** speakerCloseShot, followTrackShot, macroInsertShot, crashZoomShot, dutchReactionShot, cutawayBrollShot, parallaxRevealShot, lowRevealShot, rackFocusDof, orbitArcShot, overShoulderShot, driftCam.
- **Aturan transisi (Rule B):** ganti lokasi/subjek = `dissolve` 12f; subjek sama, hanya ukuran/sudut berubah = `cut` + gerakan kamera di shot masuk.

> **STATUS — RETIMED KE VOICE ASLI.** Rentang frame di bawah di-lock word-by-word dari `voice/words.json`
> asli (176 kata, kata terakhir berakhir 69,7505 dtk; TOTAL 2092f = 69,75 dtk @30fps; mix −14,29 LUFS).
> Struktur (24 shot, urutan, speaker per shot, PI/OL) tidak berubah dari rencana; hanya angka frame yang
> di-retime. Satu split pindah vs estimasi: S13/S14 — line 7 final kehilangan pengulangan "atap", jadi S14
> mulai di "atap" (f1059) dan membawa frasa BLUEPRINT "atap balai desa. Diukur!"; split naif sebelum
> "Diukur!" akan membuat S14 hanya 14 frame. Pacing 2,52 kata/dtk (target 2,95 tidak tercapai — diterima;
> voice TIDAK dipercepat). Scene taxonomy juga diperbaiki di pass ini: label `scene` kini mengkode 3 lokasi
> rencana (confessional / pasar_malam / cutaway_*) — sebelumnya semua shot jalan berlabel `pasar_malam`,
> sehingga qa_story_variety mengukur 1 lokasi / 2 blok cutaway vs jendela format 2–4 / 3–6 (gagal sejak
> merge world+story, bukan regresi retime); S5 macro HP kini `cutaway_macro` sebagai blok cutaway ke-3.

## Shot Synchronization Matrix

| Shot | Time / Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target | Retention |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | f0-f139 | pak_rt: "Jam dua belas malam, sekampung begadang. Bukan ronda, nungguin diskon sembilan puluh sembilan persen!" | Pak RT confessional medium close-up, menatap langsung ke kamera; wajah diterangi cahaya biru layar HP; latar bangku balai desa malam | Bu Ratna & Bang Jali tidak di frame; semua karakter non-pembicara mouth='dash' tertutup | speakerCloseShot, dissolve masuk dari hitam 12f, DoF focus pada Pak RT f0 | [HOOK] [OL-1 buka] |
| 2 | f139-f246 | bu_ratna: "Harbolnas, warung saya tengah malam penuh. Yang beli kopi nol," (awal) | Bu Ratna confessional medium close-up di warung, menatap kamera; di belakangnya lampu warung hangat menyala | Pak RT & Bang Jali mouth='dash' tertutup, diam di luar frame | speakerCloseShot, dissolve 12f, DoF focus pada Bu Ratna f139 | [HOOK-VALIDATE] |
| 3 | f246-f294 | bu_ratna (VO atas B-roll): "...yang nunduk lihat HP semua." | B-roll kerumunan warung: warga nunduk, layar HP biru menyala berderet; kamera bergerak menyusuri meja warung | Semua warga di layar mouth='dash' tertutup; pembicara off-screen | followTrackShot, dissolve 12f, DoF focus pada deret layar HP f246 | [PI-1] [HOOK-VALIDATE] |
| 4 | f294-f409 | pak_rt: "Saya incar casing HP. Harganya tinggal satu persen. Jari saya gemetar," (awal) | Pak RT confessional, medium shot; tangan kanannya memegang HP, ibu jari di atas tombol beli | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Pak RT f294 | [OL-1] berjalan |
| 5 | f409-f446 | pak_rt (VO): "...karena takut kehabisan!" | Macro insert layar HP: harga coret, label "tinggal satu persen", jari gemetar menekan tombol beli; cahaya biru memenuhi frame | Semua karakter mouth='dash' tertutup; pembicara off-screen | macroInsertShot, dissolve 12f, DoF focus pada tombol beli f409 | [PI-2] [OL-1 tutup: casing] |
| 6 | f446-f541 | bang_jali: "Katanya sih casing. Tapi Pak RT itu bayar sambil sujud syukur." (awal) | Bang Jali confessional medium close-up, menatap kamera sambil setengah berbisik, alis naik | Pak RT & Bu Ratna mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Bang Jali f446 | — |
| 7 | f541-f573 | bang_jali (VO): "...sujud syukur." | Reenactment: Pak RT berdiri di plaza, HP di tangan, teriak lalu sujud syukur; warga menoleh | Semua warga di layar mouth='dash' tertutup kecuali pembicara off-screen | driftCam, dissolve 12f, DoF focus pada Pak RT f541 | — |
| 8 | f573-f688 | pak_rt: "Casing sampai, saya pasang. HP saya kelihatan tua." (awal) | Pak RT confessional, medium shot; memasang casing ke HP dengan dua tangan, menatap kamera | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Pak RT + HP f573 | [OL-2 buka] |
| 9 | f688-f740 | pak_rt (VO): "Padahal kemarin masih gagah." | Crash-zoom: casing terpasang berkilau, lalu HP di sampingnya mendadak terlihat kusam/tua; kontras sebelum-sesudah | Semua karakter mouth='dash' tertutup; pembicara off-screen | crashZoomShot, dissolve 12f, DoF focus pada HP f688 | [PI-3] |
| 10 | f740-f885 | bu_ratna: "Itu mata sudah pindah standar. Barang baru satu, yang lama mendadak salah." | Bu Ratna confessional, medium close-up; mengangguk pelan seperti sudah dua puluh tahun melihat pola ini | Pak RT & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Bu Ratna f740 | [OL-2 tutup] |
| 11 | f885-f972 | pak_rt: "Saya beli baju baru. Rumah saya kelihatan kusam." (awal) | Pak RT confessional, medium shot; merapikan kerah baju barunya, menatap kamera | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Pak RT f885 | — |
| 12 | f972-f1002 | pak_rt (VO): "Rumah saya, lho." | Reenactment over-shoulder: baju baru rapi di depan, rumah di belakangnya tampak kusam di bawah lampu warung | Semua karakter di layar mouth='dash' tertutup; pembicara off-screen | overShoulderShot, dissolve 12f, DoF focus pada baju baru f972 | — |
| 13 | f1002-f1059 | bang_jali: "Jam tiga pagi, bawa meteran, ngukur" (awal) | Bang Jali confessional, medium close-up; mata melotot, menunjuk ke arah balai desa | Pak RT & Bu Ratna mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Bang Jali f1002 | [OL-3 buka] |
| 14 | f1059-f1101 | bang_jali (VO): "atap balai desa. Diukur!" | Reenactment Dutch tilt: Pak RT di atap balai desa jam tiga pagi, meteran terulur, string lights miring di frame; squash saat dia mengukur | Semua karakter di layar mouth='dash' tertutup; pembicara off-screen | dutchReactionShot, dissolve 12f, DoF focus pada Pak RT di atap f1059 | [PI-4] |
| 15 | f1101-f1179 | pak_rt: "Balai desa itu wajah kampung. Saya renovasi." (awal) | Pak RT confessional, medium shot; dada tegak membela diri seperti sidang warga | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Pak RT f1101 | [OL-3] berjalan |
| 16 | f1179-f1233 | pak_rt (VO): "Pakai voucher semua, hemat." | Reenactment parallax reveal: balai desa dipasang cat + spanduk voucher, kamera bergerak menyamping memperlihatkan renovasi | Semua pekerja di layar mouth='dash' tertutup; pembicara off-screen | parallaxRevealShot, dissolve 12f, DoF focus pada dinding balai desa f1179 | [OL-3 tutup] |
| 17 | f1233-f1401 | bu_ratna (VO, edu): "[pause 0.3 dtk] Namanya Efek Diderot. Tahun tujuh belas enam sembilan, Diderot dapat jubah baru," (awal) | Cutaway diorama 1769: Diderot menerima jubah baru, perabot lama di sekitarnya memudar warnanya; dunia diorama terisolasi | Semua figur diorama mouth='dash' tertutup; pembicara off-screen | cutawayBrollShot, dissolve 12f, DoF focus pada jubah baru f1233 | [PI-5] [EDU] |
| 18 | f1401-f1458 | bu_ratna (confessional, edu): "...semua isi rumahnya diganti." | Bu Ratna confessional, medium close-up; menatap kamera, tangan menekankan tiap kata | Pak RT & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Bu Ratna f1401 | [EDU] |
| 19 | f1458-f1641 | bu_ratna (VO, edu): "Satu barang baru masuk, semua barang lama kelihatan salah. Bukan barangnya yang rusak, standarnya." | Cutaway diorama rantai barang: satu kotak baru masuk, kotak-kotak lama di belakangnya jatuh berurutan seperti domino | Semua figur diorama mouth='dash' tertutup; pembicara off-screen | cutawayBrollShot, dissolve 12f, DoF focus pada kotak baru f1458 | [EDU] visual per edu-redesign spec |
| 20 | f1641-f1722 | pak_rt (VO): "Kurir datang. Bawa kardus segede lemari." | Reenactment low reveal: kurir masuk plaza dari balik kardus raksasa, kamera rendah mengikuti; kardus segede lemari | Kurir dan warga di layar mouth='dash' tertutup; pembicara off-screen | lowRevealShot, dissolve 12f, DoF focus pada kardus f1641 | [PI-6] [OL-4 buka] |
| 21 | f1722-f1816 | pak_rt (confessional): "Saya buka, saya diam. Semua ukurannya salah." | Pak RT confessional close-up; membuka kardus di pangkuan, lalu diam menatap kamera; beat sunyi 0.4 dtk | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Pak RT f1722 | [OL-4] berjalan |
| 22 | f1816-f1907 | bang_jali: "Casingnya buat HP orang lain. Catnya pink. Pink!" | Bang Jali confessional, medium close-up; tertawa mendaftar satu per satu, puncaknya "Pink!" | Pak RT & Bu Ratna mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Bang Jali f1816 | [OL-4 tutup: callback] |
| 23 | f1907-f2006 | pak_rt (confessional, button): "[pause 0.5 dtk] Saya simpan semua di lemari, sama-sama tidak terpakai." | Pak RT confessional, medium shot; jeda 0.5 dtk, lalu datar menutup pintu lemari berisi barang salah ukuran | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | speakerCloseShot, dissolve 12f, DoF focus pada Pak RT f1907 | [DEADPAN BUTTON] |
| 24 | f2006-f2092 | pak_rt (confessional, button): "Cek lemari kalian, barangkali kalian juga kena." | Pak RT confessional, slow push-in ke close-up; menatap kamera, senyum tipis kering; tanpa fade, potong di tatapan | Bu Ratna & Bang Jali mouth='dash' tertutup, diam | rackFocusDof, cut (subjek sama, hanya ukuran shot berubah + push-in), DoF focus pada mata Pak RT f2006 | [REWATCH] akhir tanpa fade |

## Retention — ringkasan penanda

- **[HOOK]** S1 (0–3 dtk): visual konkret (cahaya biru HP di wajah) + kalimat hook + [OL-1].
- **[HOOK-VALIDATE]** S2–S3 (dtk 3–15): Bu Ratna + B-roll warung membuktikan "sekampung begadang".
- **Pattern interrupt:** [PI-1] S3 (8,2 dtk) · [PI-2] S5 (13,6 dtk) · [PI-3] S9 (22,9 dtk) · [PI-4] S14 (35,3 dtk) · [PI-5] S17 (41,1 dtk) · [PI-6] S20 (54,7 dtk). Dua jeda PI melebihi 12 dtk (S9→S14: 12,4 dtk; S17→S20: 13,6 dtk) — diisi pemecah visual efektif: S12 reenactment cross-axis (32,4 dtk) sebelum S14, dan S19 pindah lokasi ke cutaway (48,6 dtk) di antara S17–S20.
- **Open loop bersarang:** [OL-1] S1→S5 · [OL-2] S8→S10 · [OL-3] S13→S16 · [OL-4] S20→S22.
- **Mikro-visual tiap 2–3 dtk:** 24 shot / 69,75 dtk = rata-rata 2,9 dtk/shot (terpendek S12 1,0 dtk, terpanjang S19 6,1 dtk); tidak ada shot statis >12 dtk.
- **Tanpa dead air:** dialog kontinu; jeda hanya [beat] ≤0,45 dtk dan pause_before deklarasi (S17 0,3 dtk; S23 0,5 dtk).
- **[REWATCH]** S24: "Cek lemari kalian, barangkali kalian juga kena." — alasan re-watch/save, tanpa fade.
