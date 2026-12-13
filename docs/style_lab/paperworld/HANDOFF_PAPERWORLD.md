# HANDOFF: Paper-world 3D (Remotion + Three.js): semua yang sudah dikerjakan, cara melanjutkan

Ditulis oleh Claude (Opus 5.5), 2026-12-13. Untuk agent mana pun (claude, muse, antigravity, model lain) yang melanjutkan gaya paper-world. Baca dokumen ini SEBELUM menyentuh `src/core/paper*.ts` atau `config/paper_*.json`.

**Tujuan akhir (user):** semua LLM yang memakai skill bisa memproduksi video dongeng Nusantara dengan gaya paper-world yang sudah di-tuning, untuk cerita APA PUN, tanpa template yang membuat video repetitif.

---

## 0. Baca dulu (urutan)

1. `AGENTS.md` (repo), bagian "Developing or adding a style" + aturan cloud-only.
2. Dokumen ini.
3. `.agents/skills/style-lab/references/PAPER_PRODUCTION.md`: panduan produksi naskah → render (brief, plan_tale, gate, still, suara, render). Bagian **1b** (budaya, building brief, biome brief, landmark, interior) dan **1c** (karakter, kostum, akting, transformasi, figuran) ditulis di Paket 2/3.
4. `docs/style_lab/paperworld/STYLE_CARD_paperworld3d.md` dan `TUNING_LOG.md` (riwayat tuning look T000–T012 + aturan "2x gagal").
5. `comms/claude.md` (log per push) dan `experience/lessons.d/claude/L-CLA-0xx_*.json` (pelajaran ber-gate).

## 1. Keputusan user yang mengikat (jangan dilanggar, jangan ditanya ulang)

| Topik | Keputusan | Tanggal |
|---|---|---|
| Format channel | Kirana (host remaja, topi pilot + kacamata) + Bangau (origami, tidak bicara) + Si Kancil (narator tetap). Model: Nicomeetssiren, tapi BUKAN salinan; dunia tetap diorama kertas 3D. | 2026-12-06 |
| Tulang punggung episode | Ep 1 dibuka di STUDIO Kirana (pintu → pesawat kertas → T-A → T-B → T-C). Ep 2+ berangkat dari lokasi dongeng sebelumnya → T-A → T-B → T-C. Studio hanya ep 1. | 2026-12-12 |
| T-A / T-B / T-C | T-A terbang di atas peta, T-B mendarat di set dongeng, T-C = dunia dongeng gaya Nicomeetssiren. Transisi antar-T = awan menutup layar. | 2026-12-12 |
| Editing | TIDAK ada cut di dalam satu T: kamera bergerak terus dari shot ke shot (oner). Bridge adegan (lihat §4) untuk pindah tempat / lompatan waktu. | 2026-12-12 |
| T-C directing | Trio = saksi tak terlihat. Tokoh dongeng tidak pernah melihat, menyebut, atau berinteraksi dengan trio. Tiap shot T-C punya 1 mode: `tale` (tokoh dongeng bicara, lensa ke dia), `witness` (trio bereaksi, lensa ke wajah trio), `kancil_narrates` (adegan main, Kancil voice-over, mulut tokoh tertutup). | 2026-12-12 |
| Bench | T-C diukur terhadap Nicomeetssiren (`local/ref/paperworld_tale/contoh nicomeetsirrens.mp4`); Odyssey tetap bench T-A/T-B. | 2026-12-12 |
| Set | Set tiap dongeng dirancang dari ceritanya sendiri, BUKAN template. Bangunan suku lain tidak boleh dipinjam. | 2026-12-11/12 |
| Bridge library | Semua jenis bridge dibangun; pemakaiannya diklasifikasi menurut kelayakan cerita (situation → kinds). | 2026-12-12 |
| Durasi per T | BELUM diputuskan: dibahas dengan user setelah tuning. Simpan sebagai nilai config, jangan hard-code. | 2026-12-12 |
| 2.5D painter | PENSIUN (`studios/dunia-bungkus/previz/`): jangan di-tune, jangan dipakai. | 2026-12-05 |
| Awan kertas di rumput | Diterima, tidak diperbaiki. | 2026-12-12 |
| Verdict still | User mendelegasikan verdict still ke mata Claude; catat di `grid_status.json` / log. | 2026-12-06 |
| Kepemilikan | Sistem paper-world dimiliki `antigravity` di `config/agent_ownership.json`, tetapi user menyetujui claude mengerjakannya ("jangan ke antigravity dulu", 2026-12-12). Commit claude memakai trailer `Override: user approved claude working the paper-world system (antigravity-owned) in chat 2026-12-12: "jangan ke antigravity dulu"`. Agent lain: minta persetujuan user dulu. | 2026-12-12 |

## 2. Aturan kerja keras (keamanan + repo)

- **Tidak ada render lokal** (kecuali pre-viz Muse dan QA level-3 yang tak pernah ditampilkan). Still dan video hanya lewat GitHub Actions:
  - still lab: `python scripts/check_and_render.py --stage lab-stills --lab paperworld/travel --comp <Comp> --sweep <board.json> --scale 0.5` (skala 1 hanya di putaran akhir);
  - video: hanya `--stage render` setelah checklist still hijau (L140). JANGAN pernah `gh workflow run render-sharded.yml` langsung.
- `src/Root.tsx` dan `scripts/check_and_render.py` dikunci Muse: jangan diedit. Akibatnya `PaperLabFixtureC` masih 420 frame, padahal tale 472–479 frame. Frame still terakhir disampel di 412 (lihat §8).
- Download (npx install, `fetch_cc0_sfx.py`, ElevenLabs) hanya dengan "ya" eksplisit user. Jangan baca/cetak `.env`. Jangan upload.
- Git: `AGENT_ID=claude`; lock dulu (`python scripts/agent_guard.py lock claim <area> --paths ... --push`); stage path sendiri saja (checkout berisi file agent lain: jangan stash, revert, atau `add -A`). Push lewat worktree: `git worktree add --detach $W origin/main` → cherry-pick → `git push origin HEAD:main`, retry 3x → `git reset --keep origin/main`. Jangan `--force` / `--no-verify`.
- Lapor blocker ke user SEGERA (aturan 2026-12-13): lock orang lain, dua sesi di file yang sama, pool 40 job penuh oleh render peer, sesi macet. Sebut apa yang tertahan, penyebabnya, dan cara membukanya.

## 3. Peta sistem (file → tanggung jawab)

| Area | File |
|---|---|
| Kit kertas, lampu, look | `src/core/paperWorld.ts`, `paperStylePack.ts`, `config/looks.json` (`engine_looks.paper_diorama3d`), `config/paper_style_nusantara.json` |
| Resep aset (bangunan/flora/kapal) | `src/core/paperRecipe.ts`, `config/paper_recipes.json` (ops box/card/stack/cyl/dome/prism/repeat/use; `part_*` = pustaka bagian; `brief`/`culture`/`name`) |
| Motif kain | `src/core/paperPrint.ts`, `config/paper_motifs.json` (motif.region = keluarga budaya) |
| Tokoh | `src/core/paperCharacter.ts`, `config/paper_characters.json` (body_plans, face_print, actions per plan, characters dengan axes → varian, `selected`) |
| Travel T-A/T-B | `src/core/paperTravel.ts`, `paperJourney.ts`, `paperDressing.ts`, `config/paper_journey.json`, `paper_map.json`, `paper_dressing.json`, `paper_tiers.json` |
| T-C tale | `src/core/paperTale.ts` (dunia, update loop, gate data `checkTale`, `checkTaleCharacters`, probe `probeTale`), `paperTaleWorld.ts` (biome, skala, environment, `checkBiome`), `paperTaleSolve.ts` (solver kamera + trio, timing dari kata), `paperTalePlan.ts` (brief → tale.json), `config/paper_tale_world.json` (timing, framing, solver, probe, flow, bridges, biomes, transforms, acting, culture_family, region_family) |
| Data dongeng | `src/lab/paperworld/tales/<id>/tale.json` (malin_kundang, sawerigading) |
| Mood/atmosfer | `src/core/paperMood.ts`, `paperAtmos.ts`, `config/paper_moods.json` |
| Suara | `src/core/paperSound.ts`, `paperTravelSound.ts`, `config/paper_sound.json` (`biome_ambience`), `paper_score.json` (skor per region + mood), `paper_voice.json`; `scripts/qa_paper_sound.py` |
| Lab / probe | `src/lab/paperworld/*Probe.ts` (taleProbe, recipeProbe, travelProbe, framingProbe), board di `docs/style_lab/paperworld/sweeps/*.json` |
| CLI | `scripts/plan_tale.mjs` (`--brief`, `--brief-of`, `--write`), `scripts/qa_paper_*.mjs` |

## 4. Riwayat kerja (semua sesi paper-world, ringkas)

| Fase | Isi | Commit / run |
|---|---|---|
| T000–T012 (2026-12-05/06) | Look-dev: tone, warna, vinyet, grain, bloom, exposure, material, DoF, malam. T011/T012: jarak ke referensi didominasi ISI SET, bukan grade. | TUNING_LOG.md |
| MASTER_PLAN 0–7 (12-06 s/d 12-11) | Style Pack, motif print, resep aset, chunk peta, travel T-A/T-B, cast engine (varian), gate fase, suara dari data. | lihat comms/claude.md |
| Round E (12-12) | T-C: directing per mode narasi, verdict still 2, pustaka bridge 12 jenis (`021e9f4`) + perbaikan runtime (`e98ba0d`). | runs 48966834046, 48975175779 |
| Paket 1 (12-12) | Solver kamera + trio (`paperTaleSolve.ts`), panjang shot dari kata, tale.json dipakai di journey, `plan_tale.mjs`, PAPER_PRODUCTION.md. | `6368db1`, verdict R3 `ec2a5d6` |
| Paket 4 (12-12) | Suara adaptif: skor per region+mood, biome ambience, casting + arahan suara, gate. | `fb7570c` |
| Paket 2 (12-12) | Dunia adaptif: kedua tale diframe solver; gate lensa tertutup tanaman/bangunan (per-mesh), aktor gelap (+ reflektor), semua membelakangi lensa; biome sebagai data lengkap + `hutan_sungai`; building brief + pustaka `part_*` + `rumah_bola_bugis`; gate budaya bangunan; landmark bernama; cue sheet tale dari biome. | `0c1a190`, lesson L-CLA-032 |
| Paket 3 (12-13) | Karakter adaptif: 6 aksi baru (kneel_pray, kneel_plead, refuse, weep, sembah, arms_open); gate aksi tak dikenal + akting datar; transformasi sebagai data (batu/emas/kayu/garam/menjadi); budaya + kostum per keluarga motif (Mande & Sawerigading diperbaiki); figuran `warga_minang`/`warga_bugis`; planner menyimpan culture + extras + akting per mood. | `86a06aa`, still run 49007657315 |
| Paket 3 ronde 2 (12-13) | Lihat §7: hasil verdict still dan perbaikan. | (lihat §7) |
| Papercraft (12-13) | Tanpa template: tiap tale punya `world {palette, pieces, biomes}` sendiri (`paperTaleOwn.ts`); primitif `deck/stairs/layers/vfold`; 12 hukum papercraft jadi gate pra-render dari data + geometri (`paperCraftLaws.ts`, `qa_paper_craft.mjs`, uji-diri 14/14); gate anti-template (nama tale di kode = gagal); penata set otomatis di `plan_tale` (`paperTaleDress.ts`); MK + SW dibangun ulang; SKILL `references/PAPERCRAFT_METHOD.md`; audit `PAPERCRAFT_AUDIT.md`. | (lihat comms/claude.md) |

## 5. Alur produksi dongeng baru (ringkas; detail di PAPER_PRODUCTION.md)

1. Brief JSON (fakta cerita saja): `region`, `culture`, `places` (biome, shore_z, sun_az_deg, `landmarks` bernama), `cast`, `set` (≥ 2 `sig`), `beats` (mode, mood, cast, lines, situation, transform, actions opsional), `extras`.
2. Kalau bangunan / biome / tokoh / gerakan belum ada: buat row data baru (building brief + `part_*`, biome lengkap, karakter dengan `culture` + kostum dari motif keluarganya, aksi baru). Jangan pinjam; gate menolak.
3. `node scripts/plan_tale.mjs --brief <brief.json> --write`: planner menempatkan set per zona, kamera dari solver, akting per mood.
4. Gate statis (semua, sekali, paralel): lihat §6.
5. Satu job still cloud per putaran (board di `sweeps/`), nilai dengan mata, catat. Perbaikan masuk ke SISTEM (config/kode/gate), bukan tambal per episode.
6. Klip T2 → render T3 lewat jalur sah.

## 6. Gate (jalankan paralel, sekali per putaran)

```
node scripts/qa_paper_tale.mjs                 # ~1 menit: data + probe framing kedua tale
node scripts/qa_paper_tale.mjs --self-test     # setiap gate punya kasus rusak yang wajib tertangkap
node scripts/qa_paper_tale.mjs --solved        # kamera tangan dibuang → solver harus tetap lolos
node scripts/qa_paper_tale.mjs --cues          # cue sheet suara tale (bed tempat dari biome)
node scripts/qa_paper_recipe.mjs [--self-test] [--only <id>]
node scripts/qa_paper_character.mjs            # LAMBAT (>10 menit): jalankan di background
node scripts/qa_paper_lint.mjs
node scripts/qa_paper_travel.mjs
node scripts/qa_paper_journey.mjs --scene src/lab/paperworld/scene_journey.json --quality
node scripts/qa_paper_journey.mjs --scene src/lab/paperworld/scene_journey_sawerigading.json --quality
python scripts/qa_paper_sound.py --tales
npx tsc --noEmit --incremental --tsBuildInfoFile "$TEMP/tsc_p.tsbuildinfo" -p .   # grep paper|tale|recipe
```

Kode gate yang ditambahkan di Paket 2/3 (semuanya dengan kasus self-test):
- **Dunia:** `TALE_BIOME_INCOMPLETE`, `TALE_RECIPE_SUBSTITUTE`, `TALE_LANDMARK_UNNAMED`, `TALE_INTERIOR_UNBUILT`, `TALE_PLACE_BED_MISSING`, `TALE_LENS_BRUSH`, `TALE_ACTOR_DARK`, `TALE_CAST_BACK_TO_LENS`, `PAPER_RECIPE_BRIEF_MISSING`, `PAPER_RECIPE_FEATURE_MISSING`, `PAPER_RECIPE_TOO_SIMILAR`.
- **Karakter:** `TALE_ACTION_UNKNOWN`, `TALE_ACTING_FLAT`, `TALE_TRANSFORM_UNKNOWN`, `TALE_TRANSFORM_UNSEEN`, `TALE_CAST_CULTURE`, `TALE_COSTUME_FOREIGN`, `TALE_EXTRAS_UNKNOWN`, `TALE_CAST_COVERS_CAST` (ronde 2).

## 7. Status saat serah terima (Paket 3 ronde 2)

**Verdict still run 49007657315** (mata Claude, board `sweeps/P23_tale_world.json`):

| Elemen | Hasil |
|---|---|
| Figuran Bugis (baju bodo + lipa sabbe, bersorak) | Lulus: terbaca warga Luwu. Probe data: berdiri 5–7 m di belakang aksi. |
| Figuran Minang (kurung/songket) | Lulus. |
| Rumah bola Bugis | Lulus sebagian: kolong, tiang, tangga terbaca. Gable timpa laja tidak pernah terlihat karena lensa melihat sisi panjang. Badan polos dari sisi itu. Saran: jendela di kedua sisi panjang, timpa laja di kedua ujung. |
| Malin refuse / Mande weep (f194) | **Gagal:** weep terlalu membungkuk, rambut sanggul menutupi, terbaca seperti jatuh. Sudah diperbaiki di data (spine/neck/lengan lebih lunak). |
| Mande kneel_pray (f353/f412) | **Gagal keterbacaan:** berlutut tegak hanya menurunkan tinggi kepala ~6 %, sehingga terlihat berdiri. Diganti pose **bersimpuh** (duduk di atas tumit: hip −1.2, knee 2.6, root_y −0.36). |
| Sawerigading f353 | **Gagal:** Tenriabeng membelakangi lensa dan menutupi 87 % wajah Sawerigading. Gate baru `TALE_CAST_COVERS_CAST` menangkapnya, juga Mande menutupi wajah Malin saat ia jadi batu (f423). Marka shot 5/6 dibuka di data. |
| Sawerigading f412 | Frame pindah kamera menyorot rumput + daun pisang besar; belum ada trio. Perlu cek move frame: `TALE_LENS_BRUSH` sudah menjaga jarak ≥ 1.6 m, tapi "frame kosong saat move" belum punya gate. Kandidat gate: subjek (trio/aktor) harus ada di frame ≥ X % frame move. |
| Media gate | `PAPER_COLOR_SCRIPT_FLAT` (colour spread 0.47× ref): setiap beat butuh entri colour script sendiri (dikenal sejak A4/E10). |

**Perbaikan solver ronde 2:** shot pembuka yang di-solve kini mundur sampai ≥ `open_wide` × lensa terjauh berikutnya (`resolveTale`). Sebelumnya jaraknya tetap, sehingga melebarkan staging di shot lain membuat gate "pembuka paling lebar" gagal.

Percobaan yang DIBATALKAN: memutar lensa otomatis supaya pasangan aktor terpisah. Itu memicu 3 masalah lain (trio menutup cast, lensa tertutup daun pisang, trio teleport). Pemisahan aktor harus lewat staging (marka), bukan putaran kamera.

**Commit ronde 2:** commit "paper Paket 3 round 2" (cek `git log --grep 'Paket 3 round 2'`). Gate setelah perbaikan: qa_paper_tale PASS (2 tale), self-test PASS (termasuk regresi nyata f353), --solved + --cues PASS, journey kedua sheet PASS, lint PASS, tsc bersih. **Still ronde 2 sudah dikirim** di board yang sama; run id ada di entri `comms/claude.md`. Lock `paper-paket3` sudah dilepas, jadi agent berikut boleh langsung menilai still ronde 2 dan melanjutkan §8.

**Verdict still ronde 2 (run 49012078030, mata Claude, 2026-12-13):**

| Elemen | Hasil |
|---|---|
| Mande bersimpuh (f353) | **Lulus:** terbaca berlutut/duduk di atas tumit. |
| Wajah Sawerigading tidak lagi tertutup Tenriabeng (f353) | Lulus sebagian: tidak saling menutupi. Tangga rumah bola (part_tangga) berdiri di depan kedua aktor dan menutupi sebagian tubuh mereka. Gap baru: **set piece menutupi aktor** belum punya gate. Kandidat `TALE_SET_COVERS_CAST`: per-mesh box set di antara lensa dan kepala aktor mid. |
| Mande f194 (blend shot 3→4) | **Masih miring** seperti ronde 1, padahal key `weep` sudah diubah. Jadi penyebabnya BUKAN key weep. Dugaan: pose saat blend/jalan (putar badan + kartu tipis dilihat dari samping). Langkah berikut: probe headless rotasi joint + `root.rotation` Mande di f185–200 sebelum mengubah apa pun. |
| Sawerigading f412 | Frame move masih menyorot sawah kosong (trio/aktor tidak ada) → gate "frame kosong saat move" tetap sisa §8.2. |
| Media | `PAPER_COLOR_SCRIPT_FLAT` 0.50× ref (sedikit naik dari 0.47×). |

**Ronde 3 (2026-12-13, Claude, sesi lanjutan; tanpa still):**

| Item | Hasil |
|---|---|
| Gate `TALE_SET_COVERS_CAST` | Baru (probeTale): sinar lensa → grid 3×5 di badan tiap aktor mid (dari 35 % tinggi ke atas), semua mesh `set:/fill:/scatter:` termasuk signature; > 30 % terhalang = temuan. Config `probe.set_cover`. Menangkap tangga rumah bola Sawerigading shot 5 (f339 Tenriabeng, f351 Sawerigading, 33 %). Self-test: rumah gadang di antara lensa dan aktor. |
| Gate `TALE_MOVE_EMPTY` | Baru: tiap gerak kamera (run frame move tersampel) harus ≥ 50 % frame berisi aktor/trio (luas NDC ≥ 0.01). Config `probe.move_subject`. Menangkap swing witness ↔ tale: Malin f195–261 (masuk shot 4), Sawerigading f219–267 (masuk shot 4). Self-test: move yang menghadap balik. |
| Utang terbuka | Kedua kode ada di `probe.open_codes`: dicetak `[OPEN]`, tidak menggagalkan run (main tetap hijau). Hapus kode dari daftar begitu diperbaiki. |
| Perbaikan kamera dicoba 5x, DIBATALKAN | Tarik lensa ke subjek (hold di tepi, pull lembut, centroid subjek A→B) dan auto look_trio saat swing → `TALE_CAMERA_CUT` 6–40°/frame. Akar: swing witness ↔ tale memutar lensa ~150° dalam batas panjang shot (blend sudah ~6°/frame, `per_180` tidak berpengaruh karena blend dibatasi `min(ln)-2`). Perbaikan yang benar: planner memilih bridge (mis. `hidden_cut`) untuk pembalikan mode witness ↔ tale, atau shot lebih panjang. |
| Mande f194 "miring" | Probe headless f180–206: badan TEGAK (kepala condong 3–4°, root.up vertikal, spine 0.12, neck 0.25 rad, root.rotation hanya yaw 1.10). Jadi penyebabnya BUKAN pose; f194 = frame pertama swing shot 3→4 (witness). Kemungkinan perspektif lensa di awal swing. Jangan ubah pose lagi; selesaikan lewat bridge di atas. |

Gate setelah ronde 3: qa_paper_tale PASS (2 tale, 4 open debt), --self-test PASS, --solved PASS (1 open), --cues PASS, lint/travel/journey ×2 PASS, sound --tales PASS, tsc bersih.

**Ronde 3b (2026-12-13 18:45 WIB, Claude; tanpa render):**

| Item | Hasil |
|---|---|
| Ayunan kamera witness ↔ tale | `flow.reversal` (occluder, ≥100°): bridge otomatis bila tak dideklarasikan. `TALE_MOVE_EMPTY` tertutup di kedua dongeng. |
| Rumah bola menutupi Tenriabeng | Marka cast Sawerigading shot 5 digeser (−0.6, +1.0). `probe.open_codes` kosong; kedua dongeng 0 issue. |
| Panjang dongeng | Komposisi `PaperLabTale` (props fixture `tale:<id>`), durasi = `taleTimeline` (MK 472 f, SW 479 f). PaperLabFixtureC tetap 420 f (itu scene C generik). |
| Jalur episode | `planEpisode()` di paperJourney.ts + komposisi `PaperEpisode` (props episode, journey): T-A → T-B → dongeng penuh sampai habis, subtitle dongeng ikut di jam episode. MK 1102 f, SW 1109 f. Opening studio ep 1 BELUM ada scene-nya (gate opening tetap menuntut). |
| Colour script | `color_script` di config: gain grade mood per beat (tint ×3, exposure ×1.5) + gate data `TALE_COLOR_SCRIPT_FLAT` (prediksi ΔE ≥ 15, kalibrasi di batch still berikut). Garis tinta/detail tipis belum disentuh. |
| Jalur render still | Cloud ini TIDAK merender: Chrome diblok proxy dan pemasangan Chromium diblok cek keamanan (final, jangan cari jalan lain). Still dirender di komputer iky sendiri, hanya frame target. Suara ElevenLabs ditunda (iky). |

Sisa setelah 6516972: adegan pembuka studio ep 1, ketebalan garis tinta/detail, still untuk dinilai iky (render di komputernya), narasi (ditunda iky).

## 8. Sisa pekerjaan (urut nilai tertinggi)

-2. (Papercraft ronde 2, 13-12) `plan_tale` sekarang juga menjalankan gate geometri resep untuk piece milik tale (`PAPER_PART_DETACHED`, `PAPER_RECIPE_SIZE/BUDGET/TOO_SIMILAR/NONDETERMINISTIC`), mengukur `size_m`/`budget` otomatis, dan penata set tidak lagi menyalin benda yang sudah terlihat di shot lain (`TALE_FRAME_CLONES`). Uji buta ronde 2 (Si Lancang, La Dana, Batu Batangkup) PASS dari kode. Batas yang tersisa: satu tempat per tale; bangsa/tokoh baru masih butuh baris config karakter; belum ada transformasi kapal karam/ditelan; sidik jari TOO_SIMILAR peka pada tapak (footprint), bukan detail.

-1. (Papercraft, 12-13) Penata set masih best-effort: di brief contoh SW dua shot tersisa `TALE_FRAME_SPARSE` (3 benda, kurang 1) bila dressing tale.json dibuang; penulis menambah entri `set` dengan `zone/side/x`. `TALE_CAST_COVERS_CAST` f429 di brief contoh MK sudah ada sebelum papercraft (planner). 8 gate python suite gagal di cloud ini karena cv2/scipy tidak terpasang (lingkungan, bukan kode). Tale lama yang berdiri di biome config sudah dipindah; biome config sekarang kosong (`_doc`).

0. (Ronde 3) Bridge otomatis untuk pembalikan witness ↔ tale (menutup `TALE_MOVE_EMPTY` + Mande f194), planner keepClear set piece di garis lensa → aktor (menutup `TALE_SET_COVERS_CAST`), lalu hapus dari `probe.open_codes` dan ambil still board P23 (perlu izin user untuk jalur render: user melarang render GitHub Actions sejak 2026-12-11 kecuali sekali).

1. Ronde 3 Paket 3: probe pose Mande f194 (penyebab miring), gate `TALE_SET_COVERS_CAST`, lalu still di board P23 yang sama.
2. Gate "frame kosong saat move" (lihat §7) + perbaikan bulge/path kamera bila gagal.
3. Rumah bola: fitur terlihat dari sisi mana pun (jendela kedua sisi, timpa laja kedua ujung); umumnya: brief feature wajib terlihat di frame (probe `sig` per fitur bernama).
4. Colour script per beat (A4/E10) untuk T-C.
5. Ronde rencana A–G (`C:/Users/Kenzie kafi/.claude/plans/dreamy-prancing-gizmo-of-c44813e8-058a-4340-a56c-450167964a7b.md`): sisa R1 travel, opening studio vs depart, studio ep 1, set pendaratan T-B per dongeng, berangkat dari dongeng, T2 klip, T3 episode.
6. Tuning T-C vs Nicomeetssiren: garis tinta 0.33× dan detail 0.69× ref (diukur di skala 1).
7. `PaperLabFixtureC` 420 f vs tale 472–479 f: perlu Muse/user untuk `src/Root.tsx`.
8. Dua tale lama belum punya voice direction per baris.
9. Diskusi durasi per T dengan user.

## 9. KEBOCORAN METODE: jangan diulang

| # | Kesalahan | Akibat | Aturan pengganti |
|---|---|---|---|
| 1 | Tuning look untuk masalah isi set (T009/T010: "malam tidak biru" dikejar lewat lampu, lalu grade). | 2 putaran cloud terbuang. | Ukur dulu sumber jaraknya (gap audit / model warna). Kalau isi set dominan, ubah set, bukan look. |
| 2 | Parameter mati tidak dicek (T002: `exposure` tidak berefek, piksel identik). | Satu putaran sia-sia. | Sebelum sweep, buktikan parameter hidup: dua nilai ekstrem → piksel harus beda (`[SWEEP_LIVE]`). |
| 3 | Mengutak-atik data saat gejala berulang (ronde 2: marka Sawerigading 2x gagal bergantian `COVERS_CAST` ↔ `FRAMING_MONOTONE`). | Waktu habis; tiap tambalan memicu gate lain. | Stop di kegagalan ke-2, cari kopling akarnya (di sini: pembuka berjarak tetap) dan perbaiki di solver/sistem. |
| 4 | Memutar kamera untuk menyelesaikan masalah staging. | Kaskade 3 gate gagal. | Satu masalah, satu tuas yang sesuai (staging → marka/planner; framing → solver). |
| 5 | Kamera tangan di-tuning untuk satu cerita. | Cerita kedua gagal. | Buktikan solver dua kali: buang semua kamera tangan (`--solved`) dan plan ulang setiap tale dari brief-nya. |
| 6 | Bounding box grup untuk gate visual (tajuk kelapa). | False positive. | Ukur per mesh, di ketinggian lensa. |
| 7 | Gate lolos padahal bangunan dipinjam dari suku lain (rumah Melayu + lumbung Sasak di dongeng Bugis). | Hasil salah budaya tapi hijau. | Budaya dan keluarga region dijadikan gate (`TALE_RECIPE_SUBSTITUTE`, `TALE_COSTUME_FOREIGN`, `TALE_CAST_CULTURE`). |
| 8 | Fallback diam-diam (aksi tak dikenal → idle; planner menjatuhkan `culture`). | Bug tak terlihat sampai still. | Setiap fallback = gate atau error. Cek round-trip planner (brief → tale → brief) untuk setiap field baru. |
| 9 | Angka tidak melihat wajah (T008), pose yang benar secara fisik tetap terbaca salah (berlutut tegak). | Lolos gate, gagal di mata. | Temuan mata langsung dijadikan gate atau ukuran data (mis. tinggi kepala turun ≥ X % untuk aksi "kneel"). |
| 10 | Dua sesi mengerjakan file yang sama (Paket 1 dobel). | Konflik, kerja dobel. | Satu writer per set file; hentikan sesi lama sebelum memulai ulang; lock area. |
| 11 | `npx tsx` di sesi Paket 4 mengunduh paket tanpa izin. | Pelanggaran aturan unduhan. | Pakai bundler repo (`scripts/lib/paper_bundle.mjs`) untuk menjalankan TS; tidak ada npx install tanpa "ya". |
| 12 | Output Python di-pipe ke `tail` (buffer): `check_and_render` terlihat diam 15 menit. | Dikira macet, dibatalkan, waktu terbuang. | `python -u ... > log` lalu pantau log. Preflight lab-stills menjalankan seluruh suite gate (~10 menit) SEBELUM dispatch; itu normal. |
| 13 | Banyak job still per putaran / still sebelum gate hijau. | Kuota dan waktu terbuang. | Satu board per putaran, setelah SEMUA gate lokal hijau; skala 0.5 untuk komposisi, skala 1 hanya di akhir (detail/tinta tidak dinilai di 0.5). |
| 14 | Menunggu diam saat terhalang (render peer, lock). | User tidak tahu. | Lapor blocker segera (§2). |
| 15 | Brief sesi panjang / memecah pekerjaan kecil ke banyak sesi. | User: "metode kerjanya salah", terlalu lama. | Kerjakan inline dengan batch edit; sesi terpisah hanya untuk tugas independen yang besar. |
| 16 | Frame still di luar panjang komposisi (420 vs 479). | Shot terakhir tersampel di move. | Cek `--frames` dan panjang komposisi saat membuat board. |

## 10. Cara TERCEPAT tuning style (yang terbukti)

1. **Keluhan → gate dulu (T0, lokal, gratis).** Setiap cacat dari still diubah menjadi kode gate + kasus self-test SEBELUM diperbaiki. Gate lalu menunjuk semua kasus serupa sekaligus (contoh: `TALE_CAST_COVERS_CAST` langsung menemukan 2 kasus, termasuk satu yang tidak ada di board).
2. **Probe data sebelum menebak.** Skrip kecil yang membangun dunia headless dan mencetak tinggi/posisi/jarak (pakai `loadBundledPaperModule`) menjawab dalam 1 menit, misalnya figuran di belakang atau tidak, berlutut turun berapa. Jangan menebak dari JPEG.
3. **Batch semua perubahan satu putaran dalam satu edit** (config + kode + data + self-test), lalu jalankan SEMUA gate paralel sekali (§6). Gate lambat (`qa_paper_character`) di background.
4. **Satu job still per putaran** pada board tetap (frame = tengah tiap shot dari `qa_paper_tale.mjs --frames`), skala 0.5. Nilai dari sheet, zoom crop area aksi (PIL crop → strip), bukan per gambar.
5. **Perbaiki di sistem, bukan episode.** Data episode hanya disentuh bila datanya sendiri salah (marka tangan). Kalau datanya benar tapi hasilnya salah, perbaikannya di solver/config.
6. **Aturan 2x gagal:** gejala yang sama gagal dua kali → berhenti, cari kopling akar.
7. **Kontrol dulu:** buktikan parameter hidup (sweep ekstrem) sebelum sweep halus; untuk desain, ubah satu tuas per masalah.
8. **Paralel yang aman:** cloud still berjalan sambil menulis gate/dokumen berikutnya. Jangan menunggu menganggur; jangan dua sesi menulis file yang sama.
9. **Ukur terhadap referensi yang benar:** T-C vs Nicomeetssiren, T-A/T-B vs Odyssey (`video_bench.py`, `look_compare.py`, media gate).
10. **Catat:** verdict di `grid_status.json` / log, lesson ber-gate di `experience/lessons.d/<agent>/` (L141: harus menyebut gate + commit), entri `comms/<agent>.md` per push.
