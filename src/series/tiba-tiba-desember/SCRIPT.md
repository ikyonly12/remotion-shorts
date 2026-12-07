# TIBA-TIBA DESEMBER — Setahun Ngapain Aja Ya

**Slug:** tiba-tiba-desember · **Channel:** cerita.kampung · **Format:** countdown_vignettes (Ranked Countdown of Vignettes)
**Hook:** number_shock · **Ending:** open_question · **Look:** monsoon_cool_rain
**Ilmu:** Holiday paradox — Claudia Hammond, *Time Warped* (2012): rutinitas yang sama persis tidak meninggalkan jejak memori, jadi setahun terasa hilang begitu saja. Fresh start effect — Dai, Milkman & Riis (2014): tanggal-tanggal batas waktu (1 Januari) membuat orang memisahkan diri lama dari diri baru dan memulai lagi dengan semangat baru.
**Viral anchor:** TikTok @abisukamieayamww, 30 Nov 2026, 2,3 jt views dalam sehari ("tiba-tiba Desember"); "Desember" trending terlama di X Indonesia 1 Des 2026 (16 jam). Format tren aslinya teks saja, tanpa lagu — aman hak cipta.
**Ritme (arahan user):** middle to fast — montase 12 bulan dipotong tiap ~1 detik, pattern interrupt tiap 8–12 detik (ganti bulan, ganti cahaya, ganti prop), tanpa adegan statis yang lama.

## Premis

Satu Desember, rapat akhir tahun di balai desa. Pak RT membuka buku
resolusi Januari 2026 dan membacakan satu-satu — semuanya belum kejadian.
Kilas balik 12 bulan membuktikan kenapa: adegannya sama persis setiap
bulan (ngopi, gosip, tidur siang), hanya props dan cahaya yang bergeser
sedikit. Twist: satu-satunya resolusi yang tercapai adalah yang ia lupa
pernah tulis — "beli sandal baru", karena sandal lamanya putus tadi pagi.
Payoff: ia menulis resolusi tahun depan — daftar yang sama persis.

## Perangkat visual BARU (surprise, wajib) — Montase 12 Bulan, Satu Kamera Tetap

Bukan montase biasa. SATU kamera tetap (locked-off, posisi dan framing
IDENTIK) merekam spot yang sama di balai desa — meja, dua kursi, kalender
dinding — bulan demi bulan, Januari sampai Desember. Tiap bulan terbaca
bedanya lewat delta KECIL (props/cahaya, lihat tabel di bawah), tapi
adegannya sama persis: ngopi / gosip / tidur siang. Itu inti komedi DAN
ilmunya: kalau harinya sama semua, memorinya tidak meninggalkan jejak —
setahun pun terasa hilang.

Aturan implementasi (lihat `breakdown.ts` § MONTASE — spesifikasi lengkap
di sana, jangan ditebak):

- Kamera montase: SATU posisi tetap `[0, 1.55, 1.2]`, look `[0, 1.2, -3.0]`,
  fov 42, untuk ke-12 bulan. TIDAK ada gerakan kamera di dalam shot bulan
  (locked-off); pergantian bulan = hard cut pada framing yang identik —
  cut-nya sendiri adalah leluconnya (waktu melompat, dunia tidak berubah).
- Penanda bulan ada DUA lapis (redundan, sengaja): (1) narasi menyebut nama
  bulan tiap pergantian; (2) halaman kalender dinding di foreground
  berbalik tiap bulan dan menampilkan nama bulan BESAR (≥ 0,5 m, huruf
  terbaca di still 540 px) — halaman dibalik = pattern interrupt visual.
- Tiap bulan = 1 shot ±1,0–1,2 detik. Total montase ±12–14 detik.
- Setiap shot bulan membawa `timeJump: true` (lompat waktu eksplisit) dan
  narasi menyebut bulannya — tidak ada lompat cahaya tanpa penanda.
- Delta per bulan (cahaya + prop + aksi — SATU aksi rutin per bulan,
  tidak pernah dua):

| Bulan | Cahaya | Delta prop | Aksi (sama) |
|---|---|---|---|
| Jan | pagi cerah | kopi panas beruap, buku resolusi baru | ngopi |
| Feb | hujan rintik di jendela | payung bersandar di pintu | ngopi |
| Mar | pagi terik | gelas es teh ganti cangkir kopi | ngopi |
| Apr | siang menyengat | tirai setengah tertutup | tidur siang |
| Mei | pagi | koran baru di meja | gosip |
| Jun | senja masuk jendela | teh hangat, cahaya jingga | tidur siang |
| Jul | siang | kipas angin menyala + es teh | ngopi |
| Agu | pagi | bendera kecil 17-an di dinding | gosip |
| Sep | sore mendung | sarung jadi selimut | tidur siang |
| Okt | pagi | daun kering di ambang jendela | ngopi |
| Nov | hujan deras | payung + jas hujan di pintu | gosip |
| Des | pagi rapat | meja penuh warga, buku resolusi terbuka | rapat lagi |

## Naskah (9 line, 148 kata — v3: 7 line / 89 kata, v2: 2 line / 59 kata; words.json: 149 token karena "RT" terbelah jadi dua token alignment)

| # | Speaker | Model | Line |
|---|---------|-------|------|
| 1 | narator | v3 | [gasps] Setahun ngapain aja ya... tiba-tiba Desember! |
| 2 | narator | v3 | Satu Desember, di balai desa, rapat akhir tahun. Pak RT membuka buku resolusi Januari di depan warga, lalu membacakan satu-satu. |
| 3 | pak_rt | v3 | [excited] Olahraga tiap pagi, berhenti ngopi, belajar bahasa Inggris, bangun subuh, nabung sepuluh juta, menanam cabai! |
| 4 | narator | v2 (deadpan list — lihat catatan di bawah) | Januari ngopi, Februari ngopi, Maret ngopi, April tidur siang. Mei gosip, Juni tidur siang, Juli ngopi lagi, Agustus gosip. September tidur siang, Oktober ngopi, November gosip. Desember rapat lagi. |
| 5 | bu_siti | v3 | [laughs] Hebat, Pak, resolusinya gagah semua, yang kejadian, nol besar! |
| 6 | pak_rt | v3 | [sighs] Eh, tunggu. Satu ada yang kejadian. Beli sandal baru... soalnya yang lama putus di jalan tadi pagi. |
| 7 | narator | v2 | Namanya holiday paradox. Hari yang sama tidak meninggalkan jejak memori, setahun terasa hilang. Dan setiap Januari, otak kita kena fresh start effect: halaman baru, semangat baru, daftar yang sama persis. |
| 8 | joko | v3 | [laughs] Pak RT nulis lagi, daftarnya... sama persis! |
| 9 | narator | v3 | [chuckles] Dan kamu? Coba cek: resolusi Januari kamu sudah kejadian belum, atau masih di buku juga? |

**Catatan model (keputusan gate, 2026-12-07):** L4 (daftar 12 bulan) memakai
v2, bukan v3 — v3 membaca daftar bulan ini 1,92 w/s dan menjatuhkan wps
episode ke 2,16 (< 2,3, gate `qa_voice_acting` FAIL dua kali); v2
`cheerful_casual`/`faster` terukur 3,4+ w/s di adu-sawer untuk daftar yang
sama bentuknya. Ini sesuai best setup yang didokumentasikan ("v2 untuk
narasi faktual/edukasi + deadpan + minor lines"): L4 adalah enumerasi
deadpan yang faktual, sementara dialog kampung dan narasi cerita lainnya
tetap v3. Tag `[chuckles]` L4 dicabut (v2 tidak bisa membaca audio tag)
dan dipindah ke L9, jadi line bertag tetap 5.

## Beat & ritme

- **Hook (S1, detik 0–2):** crash zoom ke muka Pak RT menatap kalender
  dinding "1 DESEMBER" — kalimat hook selesai sebelum detik ke-3.
- **Setup (S2–S3):** rapat akhir tahun; Pak RT membacakan resolusi dengan
  gagah (L3) sementara kamera memotong tiap resolusi — daftar makin gagah,
  wajah warga makin datar.
- **Montase (S4a–S4l, ±12 detik):** SATU kamera tetap, 12 bulan, 12 cut.
  Narasi menyebut tiap bulan; halaman kalender berbalik tiap cut. Pattern
  interrupt datang dari cut-nya sendiri + delta kecil (payung muncul,
  es teh ganti kopi, bendera 17-an, hujan).
- **Twist (S5–S6):** Bu Siti: "nol besar!" — hening — Pak RT sadar satu
  resolusi kejadian: sandal baru, karena yang lama putus. Yang paling
  remeh justru yang paling beres.
- **Mekanisme (S7):** narator di depan papan tulis balai ("RUTINITAS SAMA
  = JEJAK TIPIS" + "1 JANUARI = HALAMAN BARU") — holiday paradox lalu
  fresh start effect, tanpa cutaway rig terpisah: buktinya sudah tampil
  di montase barusan.
- **Callback + open question (S8–S9):** Pak RT menulis resolusi tahun
  depan, Joko melapor daftarnya sama persis; narator menoleh ke penonton:
  resolusi Januari kamu sudah kejadian belum?

## Lokasi

1. **balai_desa** — aula utama balai desa, spot tetap montase (meja +
   dua kursi + kalender dinding + jendela timur); hook, rapat, montase,
   twist.
2. **ruang_rapat** — ruang samping balai, papan tulis edukasi.
3. **teras_balai** — payoff: Pak RT menulis resolusi tahun depan, senja.
4. **halaman_balai** — wide penutup + open question ke penonton.

## Cast (3 peran bicara + narator)

- **pak_rt** (series regular, locked `id_bapak_tegas`) — hero, pembaca
  resolusi, penulis daftar baru.
- **bu_siti** (locked `id_ibu_gosip`) — penertawa resolusi ("nol besar!").
- **joko** (`id_male_young`) — pemuda, pelapor callback.
- **narator** (`id_male_doc`) — hook, montase, mekanisme, open question.

## Catatan varietas (plan_episode)

- `plan_episode` seed 5 melarang penulisan ulang peran `pak_rt` (sudah
  ≥2 dari 5 episode terakhir) — DITOLAK dengan sadar: brief koordinator
  (dan cerita viralnya) secara eksplisit menuntut Pak RT sebagai hero
  episode ini. Dicatat di sini agar build worker tidak mengganti cast.
- Format `countdown_vignettes` dipakai sebagai kerangka hitung-mundur
  12 bulan (Jan→Des), bukan sebagai countdown daftar biasa.
