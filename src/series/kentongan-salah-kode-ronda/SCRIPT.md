# Kentongan Salah Kode Ronda

**Judul**: Kenapa Sebelum Ada Grup WA RT, Satu Kampung Bisa Tahu Jenis Bahaya Cuma dari Bunyi Kentongan — dan Apa Jadinya Kalau Salah Mukul?  
**Slug**: `kentongan-salah-kode-ronda`  
**Composition ID**: `KentonganSalahKodeRonda`  
**Arketipe Dunia**: `desa_lereng_gunung` (`dusk_twilight`) + Cutaway 3D Akustik `loc_cutaway_akustik`  
**Bahasa**: Bahasa Indonesia (`id`)  
**Durasi Target**: ~62–66 detik (`1080×1920`, `30 fps`, `v3.2.0` Systemic Reality Engine Showcase)

## Fakta & Sumber Riset
- **Fisika Akustik Bambu (*Helmholtz Resonator*)**: Rongga dalam batang bambu + celah vertikal memperbesar resonansi gelombang frekuensi rendah–menengah sehingga bunyi kentongan merambat jauh menembus kabut & pepohonan dibanding teriakan manusia.
- **Sandi Tradisional Kentongan Jawa** (*kendalkab.go.id*, *etnis.id*, tradisi siskamling Jawa): *Titir* (pukulan cepat tanpa henti = kebakaran / bencana), *2 ketuk berulang* (pencurian / maling), *Dara Muluk* (berita duka), *Sambang* (irama tenang = aman).

## Karakter & Casting Suara (ElevenLabs v3.2 + `elder_gravel` + Voice DSP)
- **Narator** (`id_male` — Saos cocol): ekspresif, tajam, pacing cepat (`speed: 1.18`).
- **Doni** (`id_pemuda_enerjik` — Ryan): pendatang baru dari kota yang kelaparan dan asal memukul kentongan.
- **Bu Lasmi** (`id_ibu_gosip` — Arirang): ibu warga heboh yang langsung keluar lari bawa ember air.
- **Mbah RT** (`id_sesepuh_jawa` — Dk Tirta + **`weight: "elder_gravel"`**, `speed: 1.06`): sesepuh ketua RT 68 tahun yang tegas tapi bijak.
- **Mas Joko** (`id_warga_heboh` — Arsal + **`voice_fx: "muffled_next_room"`** saat membalas dari kejauhan di gang): tukang nasi goreng gerobak yang ikut panik bawa ember air!

## Alur Naskah & Visual Beat
1. **Hook — Notifikasi Bambu Anti-Hoaks** (`loc_pos_ronda_lereng`):  
   *Narator*: "Sebelum ada grup WA RT, kampung di Jawa sudah punya sistem notifikasi darurat cuma dari sepotong bambu! Tapi awas, kalau kamu salah mukul iramanya sekali saja, satu kampung bisa langsung geger total!"
2. **Setup & Kesalahan Doni** (`loc_pos_ronda_lereng`):  
   *Narator*: "Suatu senja di desa lereng gunung, Doni si anak baru pindahan lagi kelaparan berat nungguin gerobak nasi goreng."  
   *Doni*: "Wah Mas Joko jauh banget tuh, aku panggil pakai bambu pos ronda ini aja deh!"  
   *Narator*: "Tanpa tahu aturannya, Doni malah mukul kentongan sekuat tenaga cepat tanpa henti!"
3. **Kepanikan Warga & Kedatangan Mbah RT** (`loc_pos_ronda_lereng`):  
   *Bu Lasmi*: "Waduh suara titir! Kebakaran di mana nih, cepet bawa ember sama senter!"  
   *Narator*: "Dalam tiga puluh detik, seluruh warga langsung berhamburan lari menuju pos ronda sambil bawa ember air!"  
   *Mbah RT*: "Lho Le, mana apinya? Kok kamu malah santai nunjuk gerobak nasi goreng?!"  
   *Doni*: "Loh Mbah, bukannya ini cuma bel panggil kampung biasa ya?"
4. **Creative 3D Cutaway — Fisika Resonator Helmholtz & Sandi Jawa** (`loc_cutaway_akustik`):  
   *Narator*: "Ternyata, kentongan bambu bukan sekadar kayu bunyi. Rongga dalamnya bekerja seperti tabung resonator Helmholtz!"  
   *Narator*: "Celah vertikalnya memperkuat gelombang suara frekuensi rendah, jadi bunyinya tembus kabut dan pepohonan jauh lebih kuat daripada teriakan!"  
   *Mbah RT*: "Dan pukulannya ada sandinya Le! Dua ketuk berarti maling, dara muluk berita duka, kalau cepat terus tadi itu kode titir tanda kebakaran!"
5. **Callback Payoff — Tukang Nasi Goreng Bawa Ember** (`loc_pos_ronda_lereng`):  
   *Narator*: "Besok senjanya, Doni cuma berani ngetuk pelan sekali sambil bisik-bisik biar nggak bikin panik lagi."  
   *Mas Joko* (`voice_fx: "muffled_next_room"`): "Siap Mas Doni, nasi gorengnya bentar lagi, ini saya juga ikut bawa ember air buat jaga-jaga!"  
   *Narator*: "Sejak itu, setiap Doni mendekat ke pos ronda, satu kampung otomatis langsung siapin ember!"
