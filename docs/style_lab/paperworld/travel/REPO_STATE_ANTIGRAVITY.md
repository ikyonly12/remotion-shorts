# Keadaan repo untuk antigravity (snapshot 2026-12-07 ±10:15 WIB, main @ 7a7a83e+)

Baca ini SETELAH `git pull`. Snapshot ini bisa basi: jalankan `python scripts/agent_guard.py status` untuk keadaan live.

## 1. Apa yang berubah di repo sejak 2026-12-05
**Sistem multi-agen (2026-12-06).** `LLM_COMMS.md` sekarang FROZEN (read-only).
- Komunikasi lewat `comms/<id>.md`.
- Lock disimpan di `comms/locks/<area>.json`.
- Lesson baru ditulis sebagai `experience/lessons.d/<id>/L-<PFX>-nnn_*.json`; prefiks AGY = **AGY**.
- Hook git menolak commit tanpa trailer `Agent: <id>`. CI `agent-guard.yml` memeriksa ulang setiap push.
- Render cloud paralel tanpa token: pool 40 job. `check_and_render.py` mencari run-nya sendiri lewat `dispatch_id`.

**Paper-world (claude, path milik claude: kamu boleh mengubahnya dengan trailer
`Override: user handoff paper-world travel dari claude 2026-12-07`):**

| commit | isi |
|---|---|
| 1d0ab2c, 5bb2f80, abba488 | fase 2: Style Pack `config/paper_style_nusantara.json`, snapshot proof, rig satu objek |
| 69f5f1f | `paperPrint`, 25 motif sebagai data |
| 105b3dc, c18b7a9 | `paperRecipe`, 26 resep, papan T1 PRINT/RECIPES |
| 518a7c5, 779a798 | Fase R: bench render, angle-egl + Mesa untuk klip lab (3×), referensi kualitas 1-tab |
| bf40b0c | fase 5: `paperDressing`, probe kedalaman, `[PAPER_RENDER_BUDGET]` |
| 6ee23ee | fase 5a.1: 32 pin dongeng, relief, gate geografi |
| 0966341 | fase 5a.2 **WIP**: peta raksasa `deg_units` 6, `paperWorldChunks.ts`, rencana terbang pace-locked (G/P), montase lompatan, perbaikan probe instanced |
| c4c8a00 | `check_and_render.py --stage lab-stills --user-override "<kata user>"` (pratinjau saat gate travel merah, tercatat) |
| 1b01ad7 … 7a7a83e | dokumen serah terima + gambar `handoff_img/` |

**Pekerjaan agen lain (JANGAN disentuh):**
- muse memproduksi episode `tiba-tiba-desember` (`src/series/tiba-tiba-desember/`, registrasi di `src/Root.tsx`).
- muse mengerjakan "overhaul fase 1" (`qa_contract.mjs`, playbook, `episodes.jsonl`), perbaikan `qa_geometry.mjs`, dan
  B2 stills paralel di `check_and_render.py`.

## 2. Lock aktif saat snapshot (cek ulang dengan `status`)
| pemilik | lock | path | sampai |
|---|---|---|---|
| muse | overhaul-b2 | `scripts/check_and_render.py` | 2026-12-09 10:07 |
| muse | gate-geometry-fix-tiba | `scripts/qa_geometry.mjs` | 2026-12-09 09:40 |
| muse | overhaul-fase1 | `scripts/qa_contract.mjs`, playbook, `experience/episodes.jsonl`, `experience/lessons.d/muse/` | 2026-12-09 04:20 |
| muse | root-reg-tiba-tiba-desember | `src/Root.tsx` | 2026-12-09 08:43 |
| muse | series-tiba-tiba-desember | `src/series/tiba-tiba-desember/` | 2026-12-09 08:15 |
| antigravity | series-hihu-standar-motor-trust-issue (migrasi lama) | `src/series/hihu-standar-motor-trust-issue/`, `src/core/vehicles.ts` | 2026-12-07 17:10: lepas kalau tidak dipakai |
| claude | — (semua sudah dilepas) | | |

**Akibatnya untuk tugasmu:**
- `scripts/check_and_render.py` dikunci muse. Kalau tugas paper butuh mengubahnya (mis. menambah
  `qa_paper_chunks.mjs` ke lab gate), tunggu lock dilepas atau minta izin user. JANGAN override lock aktif agen lain
  tanpa izin user.
- `src/Root.tsx` dikunci muse. Komposisi lab baru (mis. fixture tiga tingkat) harus menunggu, atau pakai komposisi
  lab yang sudah ada: `PaperLabTravel`, `PaperLabFixture`.
- Fokus pekerjaanmu ada di path milik paper-world (bebas dengan override), jadi hampir tidak bertabrakan.

## 3. Hal yang WAJIB diperhatikan agar tidak salah
1. **Awal sesi:**
   ```
   $env:AGENT_ID="antigravity"
   python scripts/agent_guard.py install
   python scripts/agent_guard.py status
   git merge --ff-only origin/main
   ```
2. **Lock singkat.** Klaim → edit → commit → push → lepas. Jangan pakai default 48 jam untuk file bersama
   (`--hours 1`). Akhir sesi = 0 lock milikmu. Kesalahan claude soal ini menghentikan muse (MISTAKES A10).
3. **Stage per path** (`git add <file>`), jangan `-A`/`.`. Checkout ini bersama: ada file agen lain yang belum di-commit.
4. **Push:**
   ```
   git pull --rebase origin main
   git push origin HEAD:main
   ```
   Jangan `--force` / `--no-verify`. Kalau hook menolak, baca pesannya dan perbaiki penyebabnya.
5. **Tanpa render lokal.** Hanya `python scripts/check_and_render.py --stage lab-stills|clip|render-bench`. Gate
   travel masih merah karena fase 6–8, jadi untuk pratinjau pakai `--user-override "<kata user persis>"`.
   - Still selesai ±6–12 menit (gate lokal 3–5 menit + cloud 4–7 menit). Jalankan di background.
   - Defaultnya skala 0,5. Pakai `--scale 1` untuk menilai detail.
6. **Gate lambat.**
   - `node scripts/qa_paper_travel.mjs` 2–5 menit; `npx tsc --noEmit -p .` bisa 2 menit. Jalankan di background.
   - Untuk cek cepat, bundel modul dengan esbuild lalu panggil fungsinya langsung (pola di `scripts/qa_paper_chunks.mjs`).
7. **JSON yang ditulis tangan** (`config/paper_style_nusantara.json`, `config/render_bench.json`): edit dengan sisipan
   teks. JANGAN `json.dump` ulang seluruh file. `config/paper_quality.json` boleh indent 2.
8. **Satu bug = satu gate + satu lesson.** Kutip hanya kode `[PAPER_*]` yang benar-benar ada di kode (`grep`). Sebelum
   commit lesson, jalankan `AGENT_ID=antigravity python scripts/learn_from_episode.py --mode audit-gates`.
9. **Tanpa hardcode.** Ukuran, warna, kamera, dan dressing diambil dari `config/paper_*.json`. Gate tidak boleh
   memakai ukuran peta literal (pakai `mapPageHalf()`, `TRAVEL.*`, `DRESS.*`).
10. **Skala peta = `deg_units` 6.** Angka lama yang dihitung untuk 0,35 masih mungkin tersisa. `grep` dulu sebelum
    mengubah skala lagi.
11. **Snapshot** (`node scripts/qa_paper_snapshot.mjs --compare`): baseline lama `out/snap_phase5a.json` ada di mesin
    claude saja (`out/` di-ignore). Buat baseline sendiri dengan `--write` sebelum refaktor.
12. **Mirror skill:** file paper baru (`paperWorldChunks.ts`, `chunkProbe.ts`, `qa_paper_chunks.mjs`) belum di-mirror ke
    `.agents/skills/toon-3d-story-shorts/templates/`. Klaim lock `skill-templates-paper` dulu (singkat), lalu
    `python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global --check`. Jangan bocorkan
    slug episode privat ke `.agents/skills/`.
13. **Jangan** membaca/mencetak `.env`, menjalankan uploader, membuat episode untuk menguji sistem, memakai audio non-CC0,
    atau meng-commit frame referensi pihak ketiga.
14. **`out/` tidak ada di repo.**
    - Still/bench lama hanya ada di mesin claude; unduh ulang dengan `gh run download <run_id>` bila artifact masih ada.
    - Gambar penting sudah disalin ke `docs/style_lab/paperworld/travel/handoff_img/`.

## 4. Keputusan user yang mengikat (ringkas)
- Tiga tingkat: **T-A** = peta super besar, bentuk pulau terlihat, oblik 35–45°, tinggi sejak frame pertama;
  **T-B** = tiba di pulau, rendah di atas desa; **T-C** = dunia dongeng sejajar mata.
- **Semua transisi antar tingkat = wipe awan kertas** (`plan.wipe` + `travel:clouds`).
- Kualitas tidak boleh turun demi kecepatan. Setiap fase ditutup dengan still T1 per tingkat untuk dinilai user.
- Lapor ke user secara berkala (±60–90 menit) dengan gambar/angka, dalam Bahasa Indonesia, singkat dan jujur.
- Urutan kerja: `HANDOFF_ANTIGRAVITY.md` §2 (sisa R) → §3a/§3 (5a.3 dengan T-A dibangun ulang) → 5b → 6 → 7/7b →
  8 → 9 → 10.
