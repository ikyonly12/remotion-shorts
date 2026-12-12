# BLUEPRINT — meteran-di-kamar-emak (Ep2 dapur pagi)

Naskah ep02 final persis (18 line, 158 kata terukur words.json,
voice take-1 72,09dtk WPS 2,20 waiver di story.ts). 26 shot retime
dari words.json riil, TOTAL 2232f/74,4dtk. Nol tulisan 0-3, shake 0,
dissolve 8/11f, angleDeg+padFrames 6, lighting_intent front + beam
jendela dapur riil. Relasi: relations.ts RELASI_KARAKTER_OBJEK
(qa_relasi PASS 2 scene 0 pelanggaran).

Denah core rumahEmakWorld: dapur x[-4.2,-1.8] z[-4.4,-1.6], partisi
kamar x=-1.8 lubang pintu riil z[-3.4,-2.5] h2.05, jendela belakang
cx-3.7 w1.0 sill1.1. Counter top0.85, kompor top0.91 panci support,
meja kecil Emak top0.72 mangkuk support, meja permak top0.72 daster+
mesin jahit support, kursi seatTop0.45 sit_chair actorY=groundY0
kaki lantai backDist0.34, kardus kedua tepi timur luar disc.

Staging terkunci: Laras kompor (-3.3,-3.32) mejaEdge0.40 sendok
custom2d; Emak kursi dapur (-2.5,-2.7) sit_chair mejaEdge0.425;
makelar (-3.25,-2.15) meteran custom2d ujung lantai (-2.85,0.02,
-2.45); Hendra ambang (-2.2,-1.25); Bu Wati pintu (-3.6,-1.25).
Ambang kamar: Laras (-2.2,-2.95) halangi lubang, makelar (-3.15,
-2.95) berhenti 0.95m meteran turun, Hendra (-3.3,-1.7), Emak
kursi kamar (-1.05,-2.95) sit_chair meteran jahit custom2d gag
ukur balik tanpa kontak tembus. Jarak aktor >=0.93m semua staging.

Shot-line: S1-2 L1, S3 L2, S4-5 L3, S6-7 L4, S8 L5, S9 L6,
S10-11 L7, S12 L8, S13 L9, S14-15 L10, S16-17 L11, S18 L12,
S19 L13, S20-21 L14, S22 L15, S23 L16, S24 L17, S25-26 L18.

Belum siap render: world.ts/props/breakdown/component/audio mix/
Root belum dibangun; gate L15 ACTING_NO_VOCALIZATION (makelar v2
energy4 tanpa tag) perlu keputusan koordinator; taxonomy carrier
qa_story_v6 belum kenal bu_wati/emak. Render nanti shard 20 saja
paralel Ep1 20+20.
