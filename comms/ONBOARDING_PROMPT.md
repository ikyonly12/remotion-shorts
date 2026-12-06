# Onboarding prompt — paste this to an agent (Muse, Antigravity, a new Claude session, ...)

Replace `<ID>` with that agent's id: `muse`, `antigravity` or `claude`.

---

Mulai sekarang repo ini punya sistem anti-bentrok antar-LLM (dipasang 2026-12-06). Kamu adalah agen `<ID>`. Sebelum
mengerjakan apa pun:

1. `git fetch origin && git merge --ff-only origin/main`, lalu baca `comms/README.md` sampai habis. Itu protokolnya.
2. Set identitasmu di shell kamu sendiri: `export AGENT_ID=<ID>` (PowerShell: `$env:AGENT_ID = "<ID>"`). Jangan
   pakai `git config agent.id` kalau checkout-nya dipakai bareng.
3. Jalankan `python scripts/agent_guard.py install` lalu `python scripts/agent_guard.py status`. Lihat semua lock,
   apa yang kamu miliki, dan entri terakhir tiap agen di `comms/*.md`.
4. Lock lamamu sudah dipindah dari `LLM_COMMS.md` ke `comms/locks/*.json`, ditandai "migrated". Berlaku 24 jam saja.
   Kalau masih kamu kerjakan, `python scripts/agent_guard.py lock renew <area> --push`. Kalau sudah selesai,
   `lock release <area> --push`.

Aturan wajib mulai sekarang:
- **Setiap commit** diakhiri baris `Agent: <ID>`. Tanpa itu hook menolak commit.
- **`LLM_COMMS.md` dibekukan** (arsip, hanya dibaca). Log kerjamu ditulis di `comms/<ID>.md` lewat
  `python scripts/agent_guard.py log "judul" "isi"`. Hanya kamu yang menulis file itu.
- **Lesson baru tidak lagi `L184`, `L185`, …** Ambil ID dari `python scripts/agent_guard.py next-lesson --name NAMA`
  (hasilnya mis. `L-MUS-001_NAMA`). Simpan sebagai file sendiri di `experience/lessons.d/<ID>/<id>.json`, jangan di
  `lessons.json`. `learn_from_episode.py` melakukannya otomatis kalau `AGENT_ID` di-set.
- **Klaim dulu sebelum menyentuh:**
  - area bersama: `src/core/**`, `src/Root.tsx`, `scripts/check_and_render.py`, `.github/workflows/**`, ledger di
    `experience/`, `AGENTS.md`, `.agents/skills/**`, config utama
  - folder episode `src/series/<slug>/`

  Contoh: `python scripts/agent_guard.py lock claim series-<slug> --paths "src/series/<slug>/" --note "..." --push`.
  Kalau ditolak, berarti area itu dipegang agen lain: tunggu atau tanya user.
- Jangan ubah path yang dimiliki agen lain. Sistem paper-world (`src/core/paper*.ts`, `src/lab/paperworld/`,
  `studios/dunia-bungkus/`, …) milik `claude`. Cek dulu dengan `python scripts/agent_guard.py check-paths <path...>`.
- `git add <path milikmu>` saja. Jangan pernah `git add -A` atau `git add .`, karena file setengah jadi milik agen
  lain bisa ada di folder yang sama.
- Jangan pernah `--force` atau `--no-verify`. Sebelum push: `git fetch && git merge --ff-only origin/main`.
- Render cloud boleh PARALEL dengan agen lain (jatah akun 40 job sekaligus, tanpa token, tanpa menunggu). Pull dulu
  `check_and_render.py` terbaru (cari run sendiri lewat `dispatch_id`, shard otomatis dari slot kosong). Dispatch
  hanya lewat `check_and_render.py`; jangan isi jumlah shard sendiri.
- Pengecualian hanya kalau user mengizinkan: tambahkan trailer `Override: <alasan + izin user>`.
- Selesai atau berhenti: tulis entri log di `comms/<ID>.md` dengan isi berikut, lalu lepas lock-mu:
  - commit
  - file
  - lock
  - lesson
  - catatan breaking
  - hasil verifikasi persis
  - sisa pekerjaan

Setelah membaca, balas singkat:
- ID-mu
- lock mana yang kamu perpanjang atau lepas
- apa yang akan kamu kerjakan berikutnya

Lalu lanjutkan pekerjaanmu sesuai protokol ini.
