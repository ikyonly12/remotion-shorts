# Backlog upgrade gaya "Dunia Bungkus" (disimpan 5 Desember 2026, belum diterapkan)

Dasar: kloning gaya paper-world (lihat `LAPORAN_REVERSE_ENGINEERING.md`). Lima upgrade di bawah ini disetujui user untuk diterapkan nanti.

| # | Upgrade | Inti | Implementasi di stack kita | Biaya |
|---|---|---|---|---|
| 1 | Bayangan Jujur | Bayangan tokoh di dinding bertindak sebagai suara hati (beda dari tokohnya), menyambung ke wayang kulit | Mesh kedua khusus bayangan: `colorWrite: false`, `castShadow: true`, pose sendiri | Mudah |
| 2 | Bahan campuran Indonesia | Plastik kresek bening untuk air/minyak, kertas minyak tembus cahaya, koran bekas bungkus gorengan, kain perca/batik, anyaman bambu, kertas krep berkibar, kertas emas | `MeshPhysicalMaterial` + `transmission`; tekstur canvas untuk koran/anyaman; vertex shader untuk kibaran | Sedang |
| 3 | Dunia di dalam benda rumah | Tiap episode hidup di satu wadah: kaleng biskuit, rantang, kotak bekal, laci, bungkus nasi (tanpa merek). Tutup = pembuka/penutup | Set modul per wadah di `src/core/` | Sedang |
| 4 | Dunia dibangun di depan mata | Detik pertama set terlipat berdiri ala pop-up; ganti lokasi lewat balik halaman/lipatan; akhir terlipat jadi logo | Pivot berengsel per panel + vertex shader lengkung | Sedang |
| 5 | Kamera "difilmkan sungguhan" + tokoh on twos | Kamera halus 30 fps, tokoh/mulut 12 fps; tilt-shift, focus breathing, goyang tangan, debu lensa, CA tipis | Kuantisasi waktu tokoh `floor(frame / 2.5) * 2.5`; post-processing | Mudah |

Pendukung (opsional): lip-sync potongan mulut, jejak pembuat (sketsa pensil, selotip, staples), figuran bertongkat ala wayang golek, partikel dari bahan (hujan kertas, asap kapas), tipografi fisik, palet "set kertas" per episode + aksen emas, foley kertas sebagai logo suara, musik kotak musik/gamelan mini dimaster −14,2 LUFS.
