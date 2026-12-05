# BRIEF: Surat untuk Mbah Sum — episode 1 of 7
arc `surat-mbah-sum` · lead **Mbah Sum** (female, elder) · world `kampung-kaleng-biskuit` · container `kaleng_biskuit` · language id
goal of the arc: Surat-surat Mbah Sum sampai ke Dimas, cucunya, dan Dimas pulang di ulang tahun Mbah ke-70 di hari ke-7.

## 1. What happens today (planned, do not change the destination)
**40 Hari Kotak Posnya Kosong** — Mbah Sum (69) menunggu Pak Anwar di pagar tiap pagi dan tiap pagi Pak Anwar lewat tanpa berhenti. Di depan Laras ia tersenyum, tapi bayangannya menangis di dinding. Malam itu ia menulis surat 'Untuk: Kamu' kepada siapa saja yang mau membaca, tanpa alamat, lalu menaruhnya di kaleng biskuit yang sudah berisi 40 surat lain.
mood at the end of the day: lonely · milestone reached today: m1
honest shadow beat (the style's signature): Mbah tersenyum ke Laras; bayangannya di dinding menunduk dan menangis.

## 2. How the episode ENDS
question: "Surat 'Untuk: Kamu' itu dikirim lewat siapa?" · default if tie/no votes: **B** (Menunggu di pagar sudah kebiasaan Mbah, jadi itu pilihan paling mungkin kalau tak ada suara.)
- **A** "Titip Laras ke kantor pos" → tomorrow opens on: Laras mengayuh sepeda ke kantor pos dan pulang bingung: petugas bilang surat tanpa alamat tidak bisa dikirim, lalu bertanya, 'Untuk siapa?'
- **B** "Cegat Pak Anwar besok pagi" → tomorrow opens on: Mbah berdiri di pagar sejak subuh; Pak Anwar berhenti, membaca amplopnya, lalu bertanya pelan, 'Untuk: Kamu itu siapa, Mbah?'
ending.decision in episode.json must use exactly these labels and consequences. card = "A atau B? Tulis di komentar" (max 8 words).

## Choices so far
- (none yet)

## Canon you must never contradict
mood now: lonely; situation: Menunggu surat di pagar; HP rusak dan nomor Dimas hilang
- mbah-sum.umur = 69 tahun; ulang tahun ke-70 jatuh di hari ke-7 (since ep 0)
- dimas.tinggal = Bekasi; alamat barunya belum diketahui Mbah (since ep 0)
- hp-mbah.kondisi = layar pecah sejak 40 hari lalu; nomor Dimas ikut hilang (since ep 0)
- kotak-pos.warna = merah, bendera kecil, di pagar depan rumah (since ep 0)
- kaleng-biskuit.isi = 40 surat Mbah yang tak pernah terkirim (since ep 0)
open promises to viewers (keep by the due episode, then list their id in canon_updates.promises_kept):
- (none)
milestones:
- [ ] m1 Mbah menulis surat pertama untuk 'Kamu' dan berniat mengirimnya
- [ ] m2 Mbah mengaku suratnya untuk Dimas, cucunya
- [ ] m3 Alamat Dimas ditemukan: Kos Melati, Jl. Melati 3, Bekasi
- [ ] m4 Surat berangkat ke Kos Melati dengan resi kilat khusus
- [ ] m5 Dimas membaca surat Mbah dan menelepon
- [ ] m6 Dimas pulang dan membaca surat-surat Mbah di hari ulang tahunnya

## Story so far
- (none)

## The cast
**Mbah Sum** — sabar, keras kepala halus, suka melucu untuk menutupi sepi, teliti. Speech: Bahasa Indonesia berlogat Jawa lembut: 'nggih', 'toh', 'ndhuk', 'ora popo'. Kalimat pendek, sering bercanda, tidak pernah mengatakan 'aku kesepian' secara langsung.
NEVER: marah pada Dimas; meminta dikasihani; mengaku kesepian dengan kata-kata langsung
voice: ElevenLabs `37ZTcFBU288KqDf2Y681` (locked, never change)
**Laras** (female, child) — ceria, suka ikut campur, setia, tak bisa menyimpan rahasia lama. Speech: Anak sembilan tahun yang bicara cepat dan memotong kalimat, memanggil 'Mbah' dengan nada tinggi, suka bilang 'kok bisa sih?'.. NEVER: berbohong kepada Mbah; menertawakan Mbah
**Pak Anwar** (male, adult) — ramah, selalu terburu-buru, diam-diam perhatian. Speech: Logat Betawi ringan, cepat, sering menyelipkan 'Mbah, maaf, buru-buru ya' sambil tetap berhenti lebih lama dari yang ia akui.. NEVER: membuka surat orang; membentak Mbah
**Pak RT** (male, adult) — tegas, senang mengurus orang, hatinya lebih lembut dari suaranya. Speech: Suara besar dan nada memerintah yang berubah lembut kalau menyangkut Mbah; sering memulai dengan 'Warga sekalian'.. NEVER: mempermalukan Mbah di depan orang
**Dimas** (male, adult) — sibuk, penyayang yang canggung, mudah merasa bersalah. Speech: Bahasa Indonesia anak kota yang diselipi 'Mbah' dengan nada ragu; kalimat pendek, sering meminta maaf lebih dulu.. NEVER: membentak Mbah; menyalahkan Mbah soal HP

## Plan notes
tone: Hangat, pelan, lucu kecil-kecil. Tanpa penjahat, tanpa tangis keras: kesedihan hanya muncul di bayangan. Mbah tidak pernah mengeluh langsung.
how both branches converge: Apa pun pilihan penonton, alamat Kos Melati ditemukan di hari 3, kabar sampai ke Dimas di hari 6 lewat Pak RT atau lewat foto di grup, dan Dimas pulang di hari 7. Cabang hanya mengubah rute dan harga yang dibayar Mbah (rasa malu, rahasia, jarik, privasi), bukan tujuannya.

## Episode shape (format tujuh_hari)
- hook (0-2 s): the consequence of yesterday's choice is already happening on screen
- recap in one line: "Kemarin kalian pilih B..." (day 1: the goal in one line)
- today's event
- turn: something changes the plan
- dilemma: two roads, both reasonable, both with a price
- choice card A / B + "Tulis A atau B di komentar" (finale: goal reached + next character teaser)
duration 25–40 s. Lines are spoken: short, one idea each, no line over 200 chars, 6–12 beats.

## Rules for this step
- You may edit ONLY files inside this episode folder. Never touch canon/, other arcs, other episodes, engine/, previz/, library/.
- Write `episode.json` (rules + fields: `node studio.mjs explain episode`). It needs `canon_updates` (what changes in the story) because `close` applies it.
- After `episode.json`: `node studio.mjs gate schema story-format plan` must PASS, then `node studio.mjs next`.
