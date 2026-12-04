# Auto-Uploader (YouTube Shorts · TikTok · Instagram Reels · Facebook Reels)

Pengunggah otomatis untuk 5 channel di `config/channels.json`. **Hanya memakai API resmi** (YouTube Data API v3,
TikTok Content Posting API, Instagram Graph API, Facebook Page Reels API) — tidak ada scraping, tidak ada
automasi browser, tidak ada bypass.

> **Status: belum pernah dijalankan ke API sungguhan.** Logika (jadwal, antrian, retry, chunking, redaksi
> secret, validasi media) diuji dengan mock `fetch` (`node --test uploader/test/uploader.test.mjs`, 14 tes).
> Endpoint dan nama field per platform ditulis dari dokumentasi publik dan **belum diverifikasi live** —
> jalankan dulu dengan akun uji dan `privacy: private` sebelum dipakai serius.

## Model keamanan

| Aspek | Perilaku |
|---|---|
| Default | **Dry-run.** Tidak ada yang keluar dari mesin kecuali `run --publish`. |
| Privasi | Semua channel `privacy: "private"` di `config/channels.json`. Ubah per channel secara sadar. |
| Secret | Hanya dibaca dari `uploader/.env.uploader` (gitignored). **Tidak pernah** membaca `.env` root (isi: kunci ElevenLabs). Log meredaksi token/secret. |
| Dashboard | Hanya `127.0.0.1`, cek Host header, tombol cancel dilindungi token. |
| Idempoten | Satu target = satu (job, platform). Target yang sudah `done` tidak diunggah ulang. |
| Antrian | JSON atomik (tulis-rename) + lock single-worker; job yang terputus dipulihkan saat start. |
| Retry | Backoff 2m → 10m → 1j → 6j, maksimal 5 percobaan, hanya untuk error yang *retryable*. |
| AI disclosure | `ai_disclosure: true` per channel (konten animasi/TTS). Dikirim sebagai `containsSyntheticMedia` (YouTube) dan `is_aigc` (TikTok); Instagram/Facebook tidak punya field API-nya, atur manual di aplikasi bila perlu. |

## Langkah awal

```powershell
Copy-Item uploader\.env.example uploader\.env.uploader
node uploader/cli.mjs doctor
```

`doctor` menampilkan akun mana yang kredensialnya sudah lengkap dan apakah `ffprobe` tersedia.

### Kredensial per platform (milik akun Anda sendiri)

- **YouTube** — Google Cloud project → aktifkan *YouTube Data API v3* → OAuth client tipe *Desktop app*.
  Isi `<REF>_CLIENT_ID` / `<REF>_CLIENT_SECRET`, lalu `node uploader/cli.mjs auth-youtube <REF>`
  (loopback OAuth + PKCE; refresh token disimpan di `uploader/state/tokens.json`).
  *Catatan:* proyek API yang belum lolos audit Google memaksa video **private**.
- **TikTok** — app di developers.tiktok.com dengan Content Posting API (scope `video.publish`).
  *Catatan:* klien yang belum diaudit TikTok hanya boleh posting **SELF_ONLY**.
- **Instagram** — akun Professional yang terhubung ke Facebook Page; token dengan `instagram_content_publish`.
- **Facebook** — Page access token (`pages_manage_posts`, `pages_read_engagement`).

Nama variabel persis ada di `uploader/.env.example`; `<REF>` = `account_ref` di `config/channels.json`.

## Pemakaian

```powershell
node uploader/cli.mjs channels
node uploader/cli.mjs enqueue --channel kota.neon --slug nama-episode --at "2026-12-07 19:30"
node uploader/cli.mjs list
node uploader/cli.mjs run                      # dry-run: menampilkan apa yang AKAN diunggah
node uploader/cli.mjs run --publish            # unggah sungguhan (job yang sudah jatuh tempo)
node uploader/cli.mjs run --publish --watch --every 60
node uploader/cli.mjs serve --port 8787        # dashboard lokal
```

`enqueue` mengambil `out/final/<slug>/<slug>-1080p.mp4` (atau `--file`), judul/caption dari template channel + `FORMAT.json`, dan slot
jadwal berikutnya dari `publish.slots` + `publish.timezone` bila `--at` tidak diberikan. Video divalidasi
(durasi, rasio 9:16, ukuran) terhadap batas tiap platform sebelum masuk antrian.

### Menjalankan otomatis di Windows

Task Scheduler → *Create Task* → trigger tiap 5–10 menit → Action:
`node "C:\Users\Kenzie kafi\Documents\stock content\uploader\cli.mjs" run --publish`.
Atau biarkan satu terminal membuka `run --publish --watch --every 60`. Lock single-worker mencegah dua
proses berjalan bersamaan.

## Batasan yang diketahui

- Field/endpoint belum diverifikasi live (lihat status di atas).
- Tidak ada analitik, komentar, atau penghapusan video di platform — hanya unggah.
- Kuota YouTube (unggah ≈ 1.600 unit; default 10.000/hari) dibatasi platform, bukan oleh alat ini.
- Penjadwalan memakai jam lokal channel (`publish.timezone`), bukan jadwal native platform.
