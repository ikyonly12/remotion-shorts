# Kenapa Bass Dangdut Hajatan Kedengeran Sampai Tiga Kampung

- Slug: `dangdut-tiga-kampung`
- Arketipe: `gang_padat_kota` (gang sempit kota, 3,2–4,2 m — lihat catatan)
- Mood: `dusk_twilight` (senja ke malam)
- Naskah: 203 kata · target suara 55–72 detik · pacing ≥ 2,95 kata/detik
- Peran: narator, Pak RT (tuan rumah hajatan), warga kampung sebelah

## Naskah

### 1. Hook — paradoks (0–4 dtk)

**Narator:** Hajatan Pak RT baru mulai sejam, tapi yang joget duluan malah warga kampung sebelah — padahal mereka tidak diundang.

### 2. Setting — tokoh biasa, tempat spesifik

**Narator:** Senja di gang padat kota, tenda hajatan berdiri di depan rumah Pak RT, sound system sudah dipanaskan sejak magrib.

### 3. Eskalasi — beat dialog 1

**Pak RT:** Tenang, sound saya paling kencang se-RT! Bass-nya dijamin nendang sampai ke ujung gang!

### 4. Eskalasi — beat dialog 2 (suara dari kejauhan)

**Warga kampung sebelah:** Lho, kok dangdutnya kedengeran sampai sini? Ayo joget, gratis tidak usah kondangan!

### 5. Eskalasi — beat visual joke

**Narator:** Satu kampung ikut bergoyang. Di kampung sebelah, kambing tetangga ikut mengangguk-angguk mengikuti bass, seolah jadi penonton paling setia.

### 6. Eskalasi — beat dialog 3

**Pak RT:** Eh, itu suara dari mana? Kok tamu saya malah nambah dari kampung sebelah?

### 7. Eskalasi — beat dialog 4

**Warga kampung sebelah:** Pak RT, besok hajatan lagi ya? Kami siap joget dari rumah saja, tidak usah diundang!

### 8. Creative World Cutaway 3D — inversi suhu

**Narator:** Lihat ini: malam hari, udara dingin terperangkap di bawah, udara hangat di atas. Gelombang suara membelok, kembali ke tanah, lalu merambat jauh.

### 9. Creative World Cutaway 3D — bass merambat paling jauh

**Narator:** Dan bass paling jauh jalannya, karena frekuensi rendah paling sedikit diserap udara. Bass bisa terdengar sampai berkilo-kilometer.

### 10. Pivot — penjelasan mekanisme

**Narator:** Ternyata bukan mistis, bukan undangan gaib. Ini inversi suhu: suara malam dibelokkan langit, lalu bass mengantarnya pulang ke kampung sebelah.

### 11. Callback — punchline kembali ke hook

**Pak RT:** Ya sudah, kalau begitu hajatan saya resmi punya penonton tiga kampung. Yang penting jangan minta berkat dua kali!

### 12. Pelajaran / moral

**Narator:** Suara tidak mengenal batas kampung. Kalau mau pesta, ingat tetangga — karena bass pasti ikut mengundang mereka.

## Catatan produksi (bukan naskah)

- **Arketipe `gang_padat_kota`:** hasil recall merekomendasikannya sebagai arketipe belum dipakai, dan ledger membenarkan — yang sudah dipakai adalah `kampung_default_box`, `kampung_tikungan_malam_box`, `kampung_jawa_tradisional`, `desa_lereng_gunung`, dan `perumahan_lama_80an` (episode `wrapped-akun-patungan-rt05`). Jadi hanya `perumahan_lama_80an` yang benar-benar bentrok dari dua kandidat studi sebelumnya; `gang_padat_kota` aman dan tidak perlu mendaftarkan arketipe baru. Setidaknya 3 tipe bangunan berbeda wajib dipakai di dunia 3D (L004).
- **Mood `dusk_twilight`:** sesuai brief cerita (senja ke malam, saat inversi suhu terjadi). Dicatat: mood ini pernah dipakai episode `kentongan-salah-kode-ronda`, tetapi pasangan (arketipe, mood) tidak bentrok dengan dua episode terakhir di ledger, dan cerita ini memang menuntut malam hari.
- **Surprise devices (recall, pilih ≥ 2):** `ambient_animal_cameo` (kambing mengangguk mengikuti bass, beat 5) dan `golden_hour_long_shadows` (cahaya senja di gang, beat 2).
- **Fakta terverifikasi, dipakai apa adanya:** inversi suhu malam hari (dingin di bawah, hangat di atas) membelokkan gelombang suara kembali ke tanah sehingga merambat jauh; bass (frekuensi rendah) merambat paling jauh karena paling sedikit diserap atmosfer. Tidak ada angka jarak spesifik — hanya frasa aman "bass bisa terdengar sampai berkilo-kilometer".
- **Casting (matriks repo, L001):** narator `id_male_doc` (DQ, Documenter); Pak RT `id_bapak_tegas` (Tigor — peran `pak_rt`, tegas, bukan suara kalem); warga kampung sebelah `id_warga_heboh` (Arsal — energetik, bukan suara kalem). Suara warga pada beat 4 diberi `voice_fx: outside_muffled` karena terdengar dari kampung sebelah. `tts_engine.py --check-casting` lolos (VOICE_CAST_FIT PASS).
- **Hard gates yang paling memengaruhi naskah:** L001 (casting per emosi, tanpa suara kalem untuk dialog), L004 (arketipe belum dipakai + variasi bangunan), L021 (jumlah peran bervariasi — di sini 3 peran, bukan 4 baku), L005 (tidak ada tokoh beku > 2,5 dtk — setiap beat ganti gestur/pose), L009 (dilarang papan hijau-putih; pakai `spanduk_warung`/`papan_kayu_cat` bila ada papan nama hajatan).
