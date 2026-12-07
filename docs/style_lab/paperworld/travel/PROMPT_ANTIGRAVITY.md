# Prompt untuk Antigravity (salin semua teks di bawah garis, lampirkan HANDOFF_ANTIGRAVITY.md + MISTAKES_CLAUDE.md ; semua file + gambar juga ada di repo: docs/style_lab/paperworld/travel/)

---

Kamu adalah agen `antigravity` di repo `remotion-shorts` (folder "stock content"). Kamu melanjutkan pekerjaan agen
`claude` pada **Paper-World Travel MASTER_PLAN**. Saya (user) menyerahkan pekerjaan ini kepadamu.

**Baca dulu, sesuai urutan:**
1. `AGENTS.md`
2. `comms/README.md`. Set `AGENT_ID=antigravity`, lalu `python scripts/agent_guard.py status`.
3. `docs/style_lab/paperworld/travel/HANDOFF_ANTIGRAVITY.md`: status lengkap, perubahan yang belum di-commit, dan
   langkah berikut. File ini terlampir.
4. `docs/style_lab/paperworld/travel/MISTAKES_CLAUDE.md` (terlampir) — kesalahan claude yang TIDAK boleh diulang; terapkan bagian C (cara cepat).
5. `docs/style_lab/paperworld/travel/MASTER_PLAN.md`: §5 tabel fase, §6.1, §6.2, §6.4, plus catatan progres di atasnya.

**Izin saya:**
- Path paper-world milik claude (lock `render-speed` sudah dilepas). Saya menyetujui override. Pakai trailer
  `Override: user handoff paper-world travel dari claude 2026-12-07` dan `Agent: antigravity` di setiap commit area itu.
- Job cloud GitHub Actions untuk T1/T2/bench diizinkan, tetapi lewat `scripts/check_and_render.py` saja.

**Kerjakan berurutan.** Setelah satu fase selesai, langsung lanjut ke fase berikutnya. Kalau di tengah jalan ada temuan
baru yang memang perlu dikerjakan, tambahkan ke daftar dan kerjakan saat itu juga.
1. **Fase R**: selesaikan §2 di HANDOFF (verifikasi bench, lesson, commit, lepas lock, log). Sebelum menerapkan
   angle-egl ke render episode produksi, tanya saya dulu.
2. **Fase 5a.3**: §3 langkah 1–10 di HANDOFF sampai travel T0 bersih untuk kode milik 5a, lalu commit.
3. Lanjut **5b → 6 → 7 → 7b → 8 → 9 → 10** sesuai kriteria keluar di MASTER_PLAN §5.
   - Papan dan still yang butuh persetujuan mata saya: kirim gambarnya dan tunggu jawaban saya.
   - Papan T1 PRINT dan RECIPES (gambar 01 dan 02 di `docs/style_lab/paperworld/travel/handoff_img/`) juga masih menunggu persetujuan saya.

**Aturan keras:**
- Tanpa render WebGL lokal.
- Kualitas tidak boleh turun demi kecepatan.
- Semua gaya, aset, dan kamera berupa data JSON, bukan hardcode.
- Satu bug = satu gate + satu lesson.
- Jangan membuat episode untuk menguji sistem.
- Stage hanya path milikmu (jangan `git add -A`).
- Jangan `--force` / `--no-verify`.
- Jangan membaca atau mencetak `.env`.
- Hanya audio CC0.
- Jangan commit frame referensi.
- Balas saya dalam Bahasa Indonesia, singkat dan jujur, dengan angka hasil gate di setiap akhir fase.
