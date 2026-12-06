# BLUEPRINT — ADU SAWER (Duel Live, Hadiahnya Ayam Beneran)

**Slug:** adu-sawer · **Channel:** cerita.kampung · **Format:** one_take_chase
**Hook:** result_first · **Ending:** loop_to_hook · **Look:** teal_orange_cinema
**Runtime:** 55.0 dtk / 1650 frame @ 30fps · **Shots:** 18 (mean 3.06 dtk) · **Lokasi:** 3 (pos_ronda, gang, warung_pojok)
**Cast bicara:** 4 + narator (id_male_doc, voice-only) · **Lines:** 11 (130 kata, 2.38 w/s)
**Ilmu:** competitive altruism — Hardy & Van Vugt (2006).

## Site (SITE_PLAN.md verbatim — JANGAN edit site.ts)

- Typology `gang_padat_kota`, layout `variable_width`, 42 m, alley 3.2 m, edges houses|houses,
  seed 781344, hero lot KIRI z=-13.5, staging south, vista house x=6 z=-26.
- Geometri terukur (probe headless `createVillageStreet`, seed 781344):
  - Ruas SEMPIT z -21..-7 (|x| koridor ≤1.66, jalan |x|≤2.56) dan z 7..21 (|x|≤1.68);
    ruas LEBAR z -7..7 (|x| koridor ≤2.39, jalan |x|≤3.29).
  - Hero lot terrace x -7.11..-2.91, z -16.6..-10.4; lot centre [-5.01, 0, -13.5], rotY +PI/2
    (fasad menghadap TIMUR ke jalan); curb [-2.31, 0, -13.5].
  - Koridor staging (keep-out furnitur/tanaman, BOLEH aktor): x -5.01..0, z -14.7..-12.3.
  - Rumah barat: b1 fasad timur x=-2.32 (z -10.02..-5.76) — kamera di jalan harus x ≥ -2.0 di z itu;
    b5/b6 fasad x=-3.46 (z -6.86..4.51); b7 fasad x=-4.38 (z 4.22..9.97).
  - Rumah timur: b3 fasad x=3.65 (z -15.85..-10.46); b4 x=3.49 (z -10.48..-5.84);
    b8 x=3.28 (z -6.28..-1.06); b10 x=3.65 (z 4.57..9.57).
  - Tiang listrik 6.4 m: (-2.08, -16.80), (-2.81, -2.80), (-2.10, 11.20) — ujung tiang
    HARUS penuh masuk frame atau penuh keluar (L-MUS-010); kamera orbit S7/S9b dijaga
    ≥1.5 m dari tiang (-2.08, -16.80) dan tidak pernah memandang ke arahnya.
  - Vista house (6, 0, -26); far-field tema pasar_kota (baliho / tower_bts / ruko).
- Light pair (objek terlihat): warm "lampu warung kuning" (lampu gantung pos ronda +
  lampu warung pojok) / cool "langit senja ungu" (cakram langit senja di utara).
  Senja 19:00 → LightKey `golden` di semua shot luar; mood `dusk_twilight`.

## Cast & outfit (rotasi N=3 — qa_set_novelty)

- pak_rt (pria, id_bapak_tegas): preset `pak_dhe_kumis_batik` + override jaket marun
  (`{...preset, jacket: "#5a2e3a", patternCol: "#d8c49a"}`) — preset dipakai mau-uduk-gak,
  jadi dibedakan warnanya; peci + kumis + stubble dipertahankan (series regular).
- bu_rt (wanita, id_female_alt): preset `bu_rt_kebaya_kuning` (FRESH — terakhir gorengan,
  4 episode lalu; di luar jendela rotasi N=3). Kebaya kuning + hijab dots.
- joko (pemuda, id_male_young): preset `mas_bagus_headband` + override jaket
  (`{...preset, jacket: "#8a3a2e", hatCol: "#2e2a26"}`) — preset dipakai mau-uduk-gak
  (Pak Udin), jadi dibedakan warnanya; headband + kacamata bulat dipertahankan.
- pak_slamet (tua, id_sesepuh_jawa): preset `pak_tua_botak_sarung` (FRESH sebagai hero —
  di mau-uduk-gak hanya dipakai inline sebagai crowd rider, bukan const hero).
  Botak + kumis abu + syal plaid — wajah tertua untuk pemberi termiskin.
- Narator id_male_doc: voice-only, tanpa mulut (tidak pernah dipanggil lipSyncAt).

## Hero props (defineHeroProp SEKALI, id konsisten)

- `pos_ronda` — createPosRonda di lot centre [-5.01, 0, -13.5], rotY +PI/2 (sign menghadap timur).
- `papan_skor` — papan tulis 1.6×1.2 m di strip utara lot [-5.6, 0, -15.9], menghadap timur;
  teks kapur: "PAK RT 12 — BU RT 15 — PAK SLAMET ∞" + "MAKIN BESAR MEMBERI, MAKIN TINGGI STATUS"
  (style papan_kapur, repeat.x=1, verifikasi glyph hanya via high-magnification, L060).
  OFF di shot 3 dan 18 (L-MUS-012: papan di jalur zoom crash — utuh di wide start, terpotong
  di tengah zoom; tidak ada kamera yang bisa menjaganya utuh-di-luar sepanjang shot).
- `tumpukan_hadiah` — tumpukan di sudut tenggara lot [-3.7, 0, -11.0]: 2 karung beras (alas),
  3 durian; ayam bertengger di atas BARU dari S5 (shot 8, setelah kejar-kejaran — ayam kabur lalu
  bertengger di tumpukan, lihat `chickenPosAt`); kambing diikat di papan skor
  (visible shot 9+, baru tiba di L6 — L-MUS-013: dulu shot 10+); kucing kostum singa BUKAN di tumpukan — dia di konter
  warung pojok (visible shot 8+, lihat `kucing_singa` di bawah).
- `ember_lele` + `durian_tiga` + `karung_beras_jatuh` — tableau transit di bahu timur ruas lebar
  (2.85, 0, -2.5): ember lele (lele melonjak) + 3 durian + karung terguling; shot 7 B-roll, tanpa aktor.
- `ayam_jago_slamet` — ayam jago Pak Slamet: dipegang di SISI kanan Pak Slamet setinggi pinggang
  di shot 12 (L-MUS-013: dulu di dada — menutupi muka), lalu bertengger di puncak tumpukan
  (shot 13+). Ayam S1/S4/S11 adalah ayam Joko (ayamPosAt).
- `kucing_singa` — kucing kostum singa di konter warung pojok (-3.6, 1.0, 5.5), visible shot 8+.
- `papan_larangan` — "AYAM HIDUP DILARANG", disandarkan di tiang timur pos ronda (-4.1, 0, -12.9),
  visible S10–S11 SAJA (shot 16–17, baru dipasang "minggu depan"). OFF di shot 18 (L-MUS-012:
  papan di samping subjek crash zoom — utuh di wide start, terpotong di u=0.5).
- HP Pak RT — 2D-welded HeldProp kind "phone" (bukan 3D).
- Karung beras yang dibawa Joko saat kejar-kejaran S4: HeldProp CUSTOM `KARUNG_PROP` (karung besar
  140u, leher terikat + label — L-MUS-013: kind "basket" bawaan hanya 40u dan terbaca seperti tas
  tangan kecil); karung 3D asli ada di tumpukan + tableau shot 7.

## Signatures (objek sig_<id>, tampil di shot)

- `sig_kabel_semrawut_persimpangan` — simpul kabel semrawut di tiang (-2.81, -2.80):
  kabel catenary ke rumah barat + timur + gulungan serat; tampil shot 7 (ruas lebar).
- `sig_papan_info_rt` — papan pengumuman RT di tepi lot (-2.7, 0, -16.0), menghadap timur;
  teks "PENGUMUMAN RT 05 — DUEL PK LIVE MALAM INI"; tampil shot 1/10/14. OFF di shot 4
  (L-MUS-012: di shot 4 papan ini hanya sliver 9-15% di tepi frame, dan tidak ada kamera
  yang bisa menjaganya utuh-di-luar di kedua ujung dolly S3a tanpa mendorong Bu RT keluar frame).
- `sig_warung_pojok_gang` — warung pojok di depan fasad b7 (-3.75, 0, 5.5), konter + atap +
  spanduk "WARUNG POJOK"; tampil shot 8 (subjek) + shot 7 (latar).

## Shot Synchronization Matrix

| Shot | Time / Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
| --- | --- | --- | --- | --- | --- |
| 1 (S1a) | f0-f88 | narrator: "Pos ronda. Jam tujuh malam. Pak RT menantang Bu RT duel PK live. Yang kalah, cuci pos ronda seminggu." | RESULT FIRST: medium pos ronda — Pak RT di depan pos ronda pegang HP (2D phone), tumpukan hadiah menjulang di kanan, Joko + ayam di tepi atas-kanan frame (utara Pak RT). Kamera timur di jalan memandang barat ke fasad pos ronda. | Semua karakter non-pembicara mouth='dash' tertutup; narator voice-only, tidak ada mulut di layar. | driftCam push-in pelan (1.2,1.65,-11.0)->(1.15,1.62,-11.05), look (-4.0,1.3,-13.6), fov 46->45; shot pertama — cut-in dari hitam (tanpa dissolve); DoF f0 fokus Pak RT (-3.3,1.45,-13.5) |
| 2 (S1b) | f88-f175 | narrator: "Pos ronda. Jam tujuh malam. Pak RT menantang Bu RT duel PK live. Yang kalah, cuci pos ronda seminggu." | Kamera UTARA di ujung ruas sempit memandang SELATAN: Pak RT di tengah frame, tumpukan hadiah menjulang di belakangnya, Joko di tepi frame (1.06 m dari sightline — tidak bisa menutupi Pak RT). | Semua karakter mouth='dash' tertutup; narator voice-only, tidak ada mulut di layar. | driftCam north camera (-0.5,1.6,-15.0)->(-0.8,1.58,-14.6), look (-3.5,1.4,-13.0), fov 36->35; CUT (subjek sama S1a pak_rt, ukuran 1.60x + sudut 52 deg); DoF f88 fokus Pak RT |
| 3 (S2) | f175-f308 | pak_rt: "KIRIM GIFT! KIRIM GIFT! Siapa paling banyak gift, dia juaranya!" | MCU Pak RT teriak ke HP, lengan terangkat; Joko + ayam di belakang bahu kirinya (-3.9,-14.3, sisi utara). Kamera timur memandang barat. | Joko mouth='dash' tertutup (diam, hanya Pak RT bicara); semua karakter lain diam. | crashZoomShot target Pak RT (-3.3,1.45,-13.5), fromPos (0.8,1.55,-11.2), fromFov 54 toFov 36, pull 0.2; CUT (subjek sama S1b, ukuran medium->MCU + kamera bergerak); DoF f175 fokus Pak RT |
| 4 (S3a) | f308-f414 | bu_rt: "Duel diterima. Tapi di sini gift bukan angka di layar. Gift di sini nyata." | Bu RT di papan skor, menghadap kamera (front — kedua mata terlihat, L-MUS-013: dulu profil 3/4 satu mata), menunjuk skor; papan tulis di belakang bahunya. Kamera timur di jalan, parallax lateral ke tenggara. | Pak RT + Joko (di luar frame) mouth='dash' tertutup; hanya Bu RT bicara. | parallaxRevealShot subject (-4.9,1.4,-15.9), startPos (-0.4,1.55,-14.0) endPos (0.1,1.58,-14.1), fov 44 (jalur geser ke tenggara, tidak ke utara — papan info RT di (-2.7,-16.0) tidak memotong sightline); DISSOLVE 12f (ganti subjek pak_rt->bu_rt); DoF f308 fokus Bu RT (-4.5,1.45,-15.6) |
| 5 (S3b) | f414-f520 | bu_rt: "Duel diterima. Tapi di sini gift bukan angka di layar. Gift di sini nyata." | Parallax lebih dekat dari barat: kamera geser ke barat mendekati Bu RT, papan tulis makin memenuhi frame; kapur menunjuk skor. | Pak RT + Joko (di luar frame) mouth='dash' tertutup; hanya Bu RT bicara. | parallaxRevealShot subject (-4.9,1.4,-15.9), startPos (-0.8,1.6,-14.4) endPos (-1.6,1.6,-14.8), fov 38 (tidak ke utara melewati z -14.8 — papan info RT tetap di belakang Bu RT); CUT (subjek sama S3a bu_rt, ukuran 1.45x + kamera bergerak); DoF f414 fokus Bu RT |
| 6 (S4a) | f520-f599 | joko: "Ayam satu! Beras sekarung! Durian tiga! Lele raksasa, itu gift paus!" | KEJAR AYAM di ruas SEMPIT utara (z -14 -> -11.3): ayam lari ke selatan di tengah jalan, Joko kejar 1.6 m di belakang bawa karung beras besar (custom KARUNG_PROP), mode run, wajah menghadap kamera (selatan). Kamera tracking dari timur-selatan. | Ayam bukan pembicara (diam); semua karakter lain di luar frame mouth='dash' tertutup. | followTrackShot actorPos ayamPosAt(f), offset (1.2,1.8,3.2), lookOffset (0,0.9,0.3), fov 46; DISSOLVE 12f (ganti lokasi pos_ronda->gang); DoF f520 fokus ayam (0.3,0.5,-14.0) |
| 7 (S5) | f599-f678 | joko: "Ayam satu! Beras sekarung! Durian tiga! Lele raksasa, itu gift paus!" | B-ROLL ruas LEBAR (L-MUS-013 — dulu S4b rear-follow ayam): cutaway arc mengelilingi tableau transit — ember lele (lele melonjak, kini lebih besar + berkepala) + 3 durian (kini di belakang ember) + karung terguling di bahu timur jalan (2.85, -2.5); ayam lari ke selatan di latar utara, Joko mengejar di belakangnya. TANPA AKTOR (L041). | Semua karakter mouth='dash' tertutup — Joko hanya VO, tidak ada mulut di layar. | cutawayBrollShot center (2.85,0,-2.5), radius 2.6, height 1.05, fov 38 (look di udara terbuka tengah tableau (2.85,0.45,-2.5) — selatan ember, durian kini di utara ember jadi tidak memblokir); DISSOLVE 12f (ganti lokasi gang sempit->lebar); DoF f599 fokus tableau (2.85,0.9,-2.8) |
| 8 (S6) | f678-f765 | bu_rt (VO): "Kucing tetangga pakai kostum singa! Gift singa! Saya masih unggul!" | B-ROLL warung pojok (L-MUS-013 — dulu S5 tableau): parallax reveal kucing kostum singa di konter warung (-3.6, 1.0, 5.5) — kini bersurai cincin + bermuka (mata, hidung, mulut, kumis); spanduk WARUNG POJOK + fasad b7 di latar. TANPA AKTOR (L041). | Semua karakter mouth='dash' tertutup — Bu RT hanya VO, tidak ada mulut di layar. | parallaxRevealShot subject (-3.6,1.35,5.5), startPos (2.0,1.6,1.0) endPos (2.0,1.6,8.5), fov 46; DISSOLVE 12f (ganti lokasi gang->warung); DoF f678 fokus kucing (-3.6,1.35,5.5) |
| 9 (S7) | f765-f850 | joko (VO): "Kambing! Ada yang kirim kambing! Diikat di papan skor!" | KAMBING REVEAL (L-MUS-013 — shot BARU, dulu S6 kucing): kamera tenggara pos ronda memandang barat-laut — kambing putih bertanduk di tengah frame, terikat di tiang selatan papan skor; papan skor di latar belakang (teks mengintip di kiri-kanan kambing). TANPA AKTOR (L041). | Semua karakter mouth='dash' tertutup — Joko hanya VO, tidak ada mulut di layar. | parallaxRevealShot subject (-4.6,0.8,-15.2), startPos (-1.2,1.6,-12.8) endPos (-1.6,1.5,-13.2), fov 42; DISSOLVE 12f (ganti lokasi warung->pos_ronda); DoF f765 fokus kambing (-4.2,0.8,-15.0) |
| 10 (S7a) | f850-f937 | narrator: "Hadiah menumpuk sampai juara hampir tertimbun. Tapi perhatikan siapa yang memberi." | ORBIT mengelilingi tumpukan hadiah (55->97 deg): Pak RT hampir tertimbun di balik karung, kambing kini terikat di papan skor (tampak di latar utara); kamera orbit timur pos ronda, foreground karung + papan info RT dalam 6 m. | Pak RT mouth='dash' tertutup (diam, narator VO); kambing + ayam diam; narator voice-only. | orbitArcShot center (-4.6,0,-11.8), radius 4.0, height 1.7, startDeg 55 endDeg 97, fov 48, lookYOffset 1.1; DISSOLVE 12f (ganti subjek kambing->tumpukan_hadiah); DoF f850 fokus tumpukan (-4.0,1.2,-11.8) |
| 11 (S7b) | f937-f1024 | narrator: "Hadiah menumpuk sampai juara hampir tertimbun. Tapi perhatikan siapa yang memberi." | LOW CLOSE-UP dasar tumpukan: karung + durian + ayam + ayam jago bertengger memenuhi frame; Pak RT mengintip di tepi atas frame. Kamera rendah (y 0.9) tapi fov 44 — tumpukan 2.66 m di depan, dalam aturan foreground 6 m. Look di permukaan muka timur karung atas (-3.43,0.72,-10.88), bukan di tengah tumpukan (titik tengah ada DI DALAM karung — O2). | Pak RT mouth='dash' tertutup (diam, narator VO); kambing + ayam diam; narator voice-only. | driftCam low close-up (-1.0,0.9,-9.8) look (-3.43,0.72,-10.88), fov 44->43; CUT (subjek sama S7a tumpukan_hadiah, ukuran 1.51x + sudut 30.5 deg); DoF f937 fokus muka karung (-3.43,0.72,-10.88) |
| 12 (S8) | f1024-f1133 | pak_slamet: "Ini ayam jago saya. Satu-satunya yang saya punya." | CROSS-AXIS: kamera ujung utara memandang SELATAN; Pak Slamet masuk pelan dari selatan (0.3,-12.2) ke utara (-1.2,-14.0) sambil gendong ayam jago di sisi kanan (pinggang, tidak menutupi muka), lalu berhenti menghadap kamera; jalan lurus + rumah di latar. | Kerumunan belum ada; semua karakter lain mouth='dash' tertutup; hanya Pak Slamet bicara. | parallaxRevealShot subject (-1.2,1.45,-14.0), startPos (1.0,1.7,-18.5) endPos (0.0,1.6,-16.8), fov 46 (axis dibalik: kamera utara, look selatan); DISSOLVE 8f (ganti subjek, lokasi sama); DoF f1024 fokus Pak Slamet (-1.2,1.45,-14.0) |
| 13 (S9a) | f1133-f1280 | narrator: "Namanya competitive altruism. Makin besar memberi di depan umum, makin tinggi statusmu." | RACK FOCUS ke papan skor: kamera close di depan papan tulis, teks kapur "MAKIN BESAR MEMBERI, MAKIN TINGGI STATUS" + skor "PAK RT 12 — BU RT 15 — PAK SLAMET ∞"; fokus merayap dari headline ke baris skor. | Semua karakter mouth='dash' tertutup — narator VO, tidak ada mulut di layar. | driftCam close (-1.0,1.5,-14.8) look (-5.6,1.5,-15.6), fov 40 + rackFocusDof headline (-5.6,1.75,-15.6) -> skor (-5.6,1.15,-15.6) f1140-f1230 (kamera di tenggara — sightline lewat 0.4 m di selatan papan info RT); DISSOLVE 12f (ganti subjek); DoF f1133 fokus papan (-5.6,1.5,-15.6) |
| 14 (S9ba) | f1280-f1362 | narrator: "Yang paling dermawan, dialah yang paling dihormati. Bukan yang menerima terbanyak." | ORBIT pelan kerumunan menghormati Pak Slamet (45->90 deg): 5 warga setengah lingkaran menghadap Pak Slamet di depan pos ronda; ayam jago kini bertengger di puncak tumpukan. Kamera orbit timur. | Kerumunan mouth='dash' tertutup (mendengarkan, narator VO); Pak Slamet diam menunduk hormat. | orbitArcShot center (-2.6,0,-13.2), radius 4.0, height 1.7, startDeg 45 endDeg 90, fov 48, lookYOffset 1.2; DISSOLVE 12f (ganti subjek papan->kerumunan); DoF f1280 fokus Pak Slamet (-3.3,1.45,-13.5) |
| 15 (S9bb) | f1362-f1445 | narrator: "Yang paling dermawan, dialah yang paling dihormati. Bukan yang menerima terbanyak." | HIGH ANGLE atas kerumunan: dari 3.8 m seluruh lingkaran penghormatan terbaca — Pak Slamet di tengah menunduk, 5 warga mengelilinginya; sightline lewat 0.20 m di atas kepala warga terdekat. | Kerumunan mouth='dash' tertutup (mendengarkan, narator VO); Pak Slamet diam menunduk hormat. | driftCam high angle (0.5,3.8,-11.0) look (-2.6,1.2,-13.2), fov 44->43; CUT (subjek sama S9ba kerumunan, tilt 27 deg); DoF f1362 fokus kerumunan (-2.6,1.3,-13.2) |
| 16 (S10a) | f1445-f1508 | pak_rt: "Minggu depan, duel PK lagi. Tapi ayam hidup dilarang." | CALLBACK minggu depan (timeJump): Pak RT deadpan di depan papan larangan "AYAM HIDUP DILARANG" yang disandarkan di tiang pos ronda; cahaya senja sama, suasana seminggu kemudian. | Semua karakter lain mouth='dash' tertutup; hanya Pak RT bicara. | driftCam medium (0.2,1.55,-12.6) look (-3.9,1.4,-13.1), fov 42; DISSOLVE 12f + timeJump: true (narasi "Minggu depan"); DoF f1445 fokus Pak RT (-3.3,1.45,-13.5) |
| 17 (S10b) | f1508-f1571 | pak_rt: "Minggu depan, duel PK lagi. Tapi ayam hidup dilarang." | Kamera BARAT dari teras memandang tenggara: Pak RT deadpan di tengah, tiang papan larangan di foreground kiri bawah (papan 0.9 m — ray lewat 0.54 m di atasnya, tidak menutupi). | Semua karakter lain mouth='dash' tertutup; hanya Pak RT bicara. | driftCam west camera (-4.6,1.5,-11.2) look (-3.6,1.4,-13.3), fov 38->37; CUT (subjek sama S10a pak_rt, ukuran 1.65x + sudut 115 deg); DoF f1508 fokus Pak RT |
| 18 (S11) | f1571-f1650 | joko: "Pak! Ada yang bawa ayam lagi!" | LOOP ke hook: Joko masuk lagi dari selatan bawa ayam; crash zoom reaksi Pak RT (mata melotot, mulut terbuka). Frame terakhir = frame pertama (loop_to_hook). | Pak RT + Joko: hanya Joko bicara (lip-sync Joko); Pak RT mouth='dash' tertutup sampai reaksi kaget di akhir. | crashZoomShot target Pak RT (-3.3,1.45,-13.5), fromPos (2.0,1.55,-10.2), fromFov 54 toFov 36, pull 0.2; CUT (subjek sama S10b pak_rt, ukuran medium->MCU + kamera bergerak); DoF f1571 fokus Pak RT |

## Catatan deviasi dari brief koordinator (dicatat, bukan disembunyikan)

- Shot ranges dibuat CONTIGUOUS (S1 f0–175, S2 f175–308, S3 f308–520, dst.) — brief memberi
  rentang aproksimasi dengan gap (S1 f0–170 lalu S2 f175–292); gap antar shot membuat
  shotAt() jatuh kembali ke S1. Semua boundary tetap di awal kata persis (round(word.s*30)).
- RE-CUT 12 -> 18 shot (2026-12-06, preflight run 2): cut 12 shot punya mean 4.58 dtk dan
  FAIL [CHANNEL_PACING] (cerita.kampung memotong tiap 2.5–3.0 dtk, tol 0.2). Enam shot terpanjang
  dibelah dua (S1, S3, S4, S7, S9b, S10) — mean jadi 3.06 dtk, masih dalam window format
  [10,18]. Tidak ada line/kata/frame yang berubah — hanya titik potong. Tiap pasangan split
  adalah cut NYATA (size ≥1.35x, atau angle ≥30°, atau tilt ≥15° — terukur di story.ts).
- S3 kini dua shot 106f (3.53 dtk) — di bawah cap info [CHECK SHOTS] 6.5 dtk; shot terpanjang
  kini S9a 147f (4.9 dtk).
- Shot 7–9 adalah B-roll tanpa aktor (L041): pembicara (Joko / Bu RT / Joko) hanya VO.
  Shot 7 tableau, shot 8 kucing, shot 9 kambing (L-MUS-013: dulu shot 7 rear-follow ayam,
  shot 8 tableau, shot 9 kucing — visual hadiah tertinggal satu shot dari suara).
- Ayam Joko, ayam jago Slamet, dan ayam tumpukan adalah 3 mesh ayam berbeda (momen berbeda,
  tidak pernah co-visible sebagai "ayam yang sama"); kambing visible shot 9+, kucing shot 8+,
  papan larangan S10a–S11 saja (shot 16–18, visibility toggle di update()).
- Semua shot luar fov ≤ 54 (ROAD_FRACTION L-MUS-010 hanya berlaku fov ≥ 55 + light day/golden);
  shot lebar S7/S9b fov 48 dengan foreground < 6 m (tumpukan / kerumunan / papan info).
- L-MUS-009 (tangan rider di grip): tidak ada adegan motor di episode ini; tidak ada pose
  tangan menggantung tanpa penopang — semua aktor berdiri/berjalan dengan kedua tangan
  memegang prop (HP / kapur / karung / ayam) atau pose two_hand_hold.
- L033: semua kamera memandang fasad depan (pos ronda / papan / warung / rumah) — tidak ada
  framing dinding samping polos; street dibangun dengan sideDetail "both".
