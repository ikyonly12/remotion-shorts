# Sosmed Uploader — aplikasi desktop Windows (lokal)

Aplikasi **desktop Windows yang berjalan di komputer Anda sendiri** dan menyambung langsung ke akun sosial media
Anda (YouTube Shorts, TikTok, Instagram Reels, Facebook Reels) lewat **API resmi** masing-masing platform.
Bukan layanan cloud, bukan server, bukan sistem LLM: tidak ada data yang lewat pihak ketiga, tidak ada scraping,
tidak ada automasi browser.

> **Status jujur:** antarmuka, antrian, jadwal, penyimpanan kredensial terenkripsi, dan alur "Hubungkan YouTube"
> sudah diuji (22 tes otomatis + aplikasi Electron sungguhan dijalankan, termasuk enkripsi Windows DPAPI).
> **Pengiriman ke API platform belum pernah dicoba dengan akun sungguhan** — endpoint dan nama field ditulis dari
> dokumentasi publik dan harus dicoba dulu dengan akun uji dan privasi `private`.

## Menjalankan

**Mode pengembangan** (dari folder proyek): klik dua kali `uploader\desktop\Jalankan-Uploader.cmd`
(pertama kali ia menjalankan `npm install` untuk Electron).

**Aplikasi mandiri (.exe):**

```powershell
cd uploader\desktop
npm install
npm run pack
```

Hasil: `out\uploader-app\SosmedUploader-win32-x64\SosmedUploader.exe` (± 326 MB, bisa disalin ke mana saja,
tidak perlu Node). Folder `out/` tidak masuk git.

Aplikasi tetap berjalan di **tray** saat jendela ditutup supaya jadwal unggah jalan; pilih *Keluar* dari menu tray
untuk benar-benar menghentikannya. Di *Pengaturan* ada opsi mulai otomatis saat Windows menyala (hanya untuk build `.exe`).

## Cara pakai

1. **Akun** — untuk tiap channel dan platform, klik *Atur*, tempel kredensial akun Anda sendiri, *Simpan*.
   Untuk YouTube klik *Hubungkan YouTube*: browser terbuka, pilih channel yang benar, izinkan.
2. **Unggah baru** — pilih channel, file video (`.mp4/.mov`, vertikal 9:16), judul, platform, jadwal
   (slot otomatis atau waktu manual) dan privasi → masuk **Antrian**.
3. **Antrian** — pantau status per platform; *Batal* / *Coba lagi* tersedia.
4. Aplikasi mulai dalam **mode uji (dry-run)**: memeriksa video + caption tetapi **tidak mengunggah apa pun**.
   Setelah yakin, aktifkan **mode LIVE** (ada konfirmasi) di banner Antrian atau di Pengaturan.

### Kredensial per platform (milik akun Anda sendiri)

| Platform | Yang dibutuhkan | Catatan |
|---|---|---|
| YouTube | Google Cloud → YouTube Data API v3 → OAuth client tipe *Desktop app* (Client ID + secret), lalu tombol *Hubungkan YouTube* | API yang belum diaudit Google memaksa video **private** |
| TikTok | App di developers.tiktok.com dengan Content Posting API, access token (`video.publish`) | App yang belum diaudit hanya bisa posting **SELF_ONLY** |
| Instagram | Akun Professional tertaut ke Facebook Page: user ID + access token (`instagram_content_publish`) | |
| Facebook | Page ID + Page access token (`pages_manage_posts`, `pages_read_engagement`) | |

## Model keamanan

| Aspek | Perilaku |
|---|---|
| Penyimpanan kredensial | Terenkripsi dengan **Windows DPAPI** (Electron `safeStorage`) di `%APPDATA%\Sosmed Uploader\vault.bin`, terikat ke akun Windows Anda. Jika enkripsi tidak tersedia, kredensial **tidak disimpan** (tidak ada fallback teks biasa). |
| Rahasia ke UI | Halaman UI tidak pernah menerima nilai rahasia — hanya status "tersimpan". Token, secret, dan nilai rahasia disamarkan di log dan pesan error. |
| Vault rusak / milik user lain | Aplikasi menolak menimpanya (data lama tidak hilang diam-diam) dan menampilkan peringatan. |
| Default aman | Dry-run, privasi `private`, tidak ada unggahan tanpa Anda mengaktifkan mode LIVE. |
| Isolasi | `contextIsolation`, `sandbox`, tanpa `nodeIntegration`, CSP ketat, tanpa navigasi/jendela baru, tanpa izin kamera/mikrofon, IPC hanya menerima pesan dari halaman aplikasi. Hanya membuka browser untuk halaman login Google (OAuth) dan tautan video platform. |
| Idempoten | Satu target = satu (video, platform); yang sudah `tayang` tidak diunggah ulang. Unggahan yang terputus ditandai `[INTERRUPTED]` dan **tidak** dicoba ulang otomatis (mungkin sudah tayang). |
| Retry | Backoff 2m → 10m → 1j → 6j, maksimal 5 percobaan, hanya untuk error yang memang bisa dicoba ulang. |
| Antrian | JSON atomik (`%APPDATA%\Sosmed Uploader\state\queue.json`) + kunci satu-pekerja. |

## Konfigurasi channel

Daftar channel, handle, slot jadwal, zona waktu, template judul/caption, dan akun per platform dibaca dari
`config/channels.json` (atau `channels.json` di folder data aplikasi bila ingin menimpa tanpa mengubah repo).
**Catatan:** nama/handle channel selain `cerita.kampung` di file itu hanya *placeholder* sampai gaya film masing-masing
channel dibahas — aplikasi tidak bergantung pada nama tersebut.

## Opsi lain (tanpa jendela): CLI

Modul inti yang sama bisa dijalankan dari terminal, berguna untuk Task Scheduler/otomasi:

```powershell
node uploader/cli.mjs doctor
node uploader/cli.mjs enqueue --channel cerita.kampung --slug nama-episode --at "2026-12-07 19:30"
node uploader/cli.mjs run --publish --watch --every 60
```

CLI membaca kredensial dari `uploader/.env.uploader` (lihat `.env.example`), bukan dari vault aplikasi desktop; keduanya
memakai antrian yang terpisah.

## Pengujian

```powershell
node --test uploader/test/uploader.test.mjs        # inti: jadwal, antrian, retry, chunking, redaksi
node --test uploader/desktop/test/desktop.test.mjs # vault, service, OAuth YouTube, dry-run/LIVE
```

## Batasan yang diketahui

- Endpoint/field platform belum diverifikasi live (lihat status di atas).
- Hanya mengunggah: tidak ada analitik, komentar, atau penghapusan video.
- Kuota (mis. YouTube ±1.600 unit per unggahan, default 10.000/hari) ditentukan platform.
- Token TikTok/Instagram/Facebook ditempel manual; alur login satu-klik baru tersedia untuk YouTube.
- Build `.exe` belum ditandatangani, jadi Windows SmartScreen bisa memberi peringatan saat pertama dibuka.
