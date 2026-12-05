# STYLE CARD: paperworld3d  (version 0.1.0, status: lookdev; engine v0.1 built, NOT yet rendered once)

Gaya "dunia kertas" dalam 3D sungguhan. Menggantikan painter 2,5D (`studios/dunia-bungkus/previz/`), yang DIPENSIUNKAN PENUH
(keputusan user 2026-12-05: tidak dituning, tidak ada episode 2,5D baru, tidak dipakai sebagai previs; kode tetap ada hanya agar episode lama bisa direproduksi),
karena batas kameranya. Proses pengembangan mengikuti skill `style-lab` (`.agents/skills/style-lab/SKILL.md`).

## 1. Identitas
- Satu kalimat: dunia dari potongan kertas tebal (ExtrudeGeometry) di ruang 3D dengan satu lampu hangat, bayangan lembut
  yang bereaksi pada kamera, dan kamera yang menjelajah menembus pintu atau lubang.
- Dikenali dalam 1 detik: (1) tepi potong krem pada setiap bentuk, (2) serat kertas matte tanpa specular,
  (3) kartu label kertas 3D berhuruf serif italik merah + sans kapital.
- Dipakai oleh: seri Dunia Bungkus (cerita berseri 7 hari, voting A/B). Channel lain menyusul lewat kartu gaya sendiri.

## 2. Referensi dan benchmark
- Referensi: `galeri-motion-paperworld (1) (1).mp4` (30 s, 60 fps). Analisis lengkap:
  `LAPORAN_REVERSE_ENGINEERING.md` (tool render Remotion 4.0.539 = TERBUKTI; scene 3D `@remotion/three` = SIMPULAN).
- Benchmark referensi: `ref_bench_galeri.json`. Baseline 2,5D kita: `baseline_25d_bench.json`.

| metrik (12 Hz, bebas fps) | referensi | baseline 2,5D | rasio |
|---|---|---|---|
| motion_energy | 15,55 | 3,65 | 0,23 |
| flow_pct_w_s (kecepatan benda) | 29,7 | 3,13 | 0,11 |
| camera_pct_w_s (kecepatan kamera) | 18,1 | 2,01 | 0,11 |
| parallax | 0,93 | 0,94 | 1,01 |
| cut keras per detik | 0,067 | 0,089 | - |

Pembacaan jujur: kedalaman (parallax) sudah sama; yang kurang adalah KECEPATAN kamera dan dunia (sekitar 9x lebih lambat).
Sebagian memang disengaja (cerita sedih = lambat), tapi baseline di bawah semua pita yang masuk akal.
- Pita target per genre (HIPOTESIS, rasio terhadap referensi; dikonfirmasi user di tahap S2):
  lucu/konyol 0,7-1,3 | hangat 0,45-0,8 | haru 0,3-0,6 (untuk flow dan camera). Parallax >= 0,85.
- Perbedaan yang disengaja: narasi + subtitle kata per kata (referensi hampir tanpa teks), 3 kartu paling banyak per
  Short di referensi vs kartu A/B di akhir episode kita.

## 3. Engine dan jalur render
- Stack: Remotion + `@remotion/three` (React Three Fiber), sama dengan mesin toon-3D di repo ini.
- ATURAN KERAS: render WebGL TIDAK boleh lokal (aturan `AGENTS.md` root). Tier: T0 gate statis lokal (`tsc`, gate data);
  T1 still cloud (`.github/workflows/render-stills.yml`, skala 0,5); T2 klip pendek cloud; T3 render penuh sharded
  (`render-sharded.yml`, hanya lewat `check_and_render.py`).
- Yang dipakai ulang dari repo: infrastruktur render cloud, voice (ElevenLabs, native id), tempo, canon seri, gate.
- Yang dibangun: `src/core/paperWorld.ts` (material kertas, extrude, tumpukan lembar), rig boneka kertas (varian
  2D-welded `toon.ts`), look `paper_diorama` di `config/looks.json`, grammar transisi (wipe oleh objek, push-through cahaya,
  kartu 3D, ganti skala, loop).

## 4. Model dunia (scene graph untuk gate continuity)
- Satu `scene.json` per episode: `places[]` (anchor tetap: rumah, pagar, kotak pos, pohon), `cast[]` (kostum),
  `props[]` (state + events), `time` per tempat, dan `shots[]` (tempat, tokoh di layar, kamera semantik, transisi).
- Adapter yang harus ditulis: `scene.json` -> board ternormalisasi (`CONTINUITY_RULES.md`).

## 5. Look
- Material: matte, roughness ~1, serat kertas (noise + anisotropik), sisi potong krem; warna rata per potongan.
- Cahaya: satu directional hangat sudut rendah + fill sejuk; bayangan lembut (PCF/VSM) di semua objek; spotlight
  malam memproyeksikan bayangan potongan; pintu emissive + bloom.
- Grade (terukur pada referensi): luma p1 32-40, p50 ~153-175, p99 ~237; saturasi 0,40-0,60; filmic, hitam diangkat.
- Satu file parameter: `config/looks.json` entri `paper_diorama` (belum ada versi 3D).

## 6. Kamera dan transisi
- Gerak: dolly maju, crane naik, orbit pelan, top-down reveal, pull-back skala; kecepatan mengikuti pita genre.
- Transisi: wipe oleh objek (kamera tetap pada subjek), push-through cahaya (pindah tempat), kartu 3D, ganti skala, loop.

## 7. Tokoh
- Boneka kertas berengsel: potongan tebal dengan pivot sendi; wajah = potongan yang diganti; tanpa lip-sync mulut
  detail (mulut buka-tutup saat bicara). Tampak depan dan belakang terpisah (`bodyBack`). Properti di tangan = potongan 2D
  yang menempel pada pergelangan (aturan `[V3.3_HANDHELD_2D_ONLY]`).

## 8. Teks, audio, tempo
- Kartu label 3D (bukan overlay), maksimal 5 per video. Subtitle kata per kata tetap (penonton menonton tanpa suara).
- Suara: hanya ElevenLabs, hanya suara native Indonesia; narator jelas berbeda dari tokoh. Musik kotak musik; -14,5 LUFS.
- Tempo: satu tempo per cerita (`studios/dunia-bungkus/library/tempo.json`), berlaku juga untuk kamera 3D.

## 9. Gate dan tes
- Ada: gate tempo/narator/format di studio (data, tidak tergantung engine); gate toon-3D (`qa_*.mjs`) untuk bagian 3D.
- Harus ditambah: modul `continuity` (semua CODE di `CONTINUITY_RULES.md`) + adapter untuk `scene.json`;
  `video_bench.py --against` pada klip T2.
- Fixture: satu scene uji berisi tokoh pergi dan kembali, sepeda dengan penunggang, dua tempat + siang ke malam,
  prop yang berubah state, ganti kostum, percakapan dua orang, loop. Plus varian rusak per rule untuk `--self-test`.

## 10. Checklist look-dev (S2) dan kunci (S3)
Prosedur: `.agents/skills/style-lab/references/TUNING_LOOP.md`. Log: `TUNING_LOG.md` (baris baseline sudah diisi).
Set probe (tetap, dipasangkan dengan frame referensi di `ref_frames/`): hero close-up, dunia lebar, interior, malam, tengah transisi, kartu, frame loop.
Urutan dimensi dari baseline: motion, light, tone, material, grain.
1. Satu dunia kecil (kaleng + kampung) tampil dengan material kertas dan tepi potong: still T1 dibandingkan dengan referensi.
2. Satu tokoh boneka berjalan dan berputar 360 derajat tanpa celah.
3. Satu gerak kamera menembus lubang (T2), `video_bench` di dalam pita genre, parallax >= 0,85.
4. Grade di dalam rentang luma/saturasi referensi.
5. User menilai selera pada T2. Setelah itu: kunci versi, bekukan file parameter.
- Status kunci: BELUM.
- Jalur lab (2026-12-05): T0 `node scripts/qa_paperworld.mjs` + `node scripts/qa_paperlab_framing.mjs` + `node scripts/qa_continuity.mjs`;
  T1 `python scripts/check_and_render.py --stage lab-stills --lab paperworld [--sweep f.json]`; T2 `--stage clip` (ditolak sampai
  `grid_status.json` semua `pass`). File: `src/core/paperWorld.ts`, `src/core/paperPuppet.ts`, `src/lab/paperworld/{PaperLab.tsx,scene.json}`.

## 11. Gap yang diketahui
- Engine belum ada; perkiraan biaya tahap S2 belum diukur.
- Hanya satu referensi (30 detik); pita genre masih hipotesis.
- Boneka kertas yang halus (potongan tipis, syal terpisah, ikal rambut) lebih sulit daripada yang dilihat; tokoh kita
  sekarang lebih kotak.
