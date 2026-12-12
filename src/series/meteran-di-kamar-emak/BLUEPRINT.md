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

## Shot Synchronization Matrix

| Shot | Time / Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
|---|---|---|---|---|---|
| S1 | f0–f61 | Hendra L1a | wide dapur meteran melintasi; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | cut opening; DoF cInf 7-10 |
| S2 | f61–f123 | Hendra L1b | mcu Hendra perintah; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S3 | f123–f187 | Narator L2 | macro meteran/kardus kedua; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S4 | f187–f241 | Laras L3a | mcu Laras kompor sendok; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S5 | f241–f295 | Laras L3b | macro panci bubur; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S6 | f295–f356 | Emak L4a | mcu Emak kursi dapur; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S7 | f356–f417 | Emak L4b | medium Laras reaksi; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S8 | f417–f549 | Makelar L5 | mcu makelar meteran; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S9 | f549–f650 | Hendra L6 | mcu Hendra datar; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S10 | f650–f722 | Laras L7a | macro daster permak; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S11 | f722–f809 | Laras L7b | medium Laras; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S12 | f809–f927 | Laras L8 | cu Laras menahan; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S13 | f927–f1060 | Bu Wati L9 | mcu Bu Wati pintu celah; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S14 | f1060–f1121 | Hendra L10a | wide ambang kamar; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S15 | f1121–f1182 | Hendra L10b | mcu Hendra pintu; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S16 | f1182–f1289 | Laras L11a | mcu Laras halangi pintu; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S17 | f1289–f1376 | Laras L11b | cu makelar berhenti; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S18 | f1376–f1487 | Laras L12 | cu Laras minta maaf; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S19 | f1487–f1605 | Hendra L13 | mcu Hendra harga tanah; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S20 | f1605–f1669 | Emak L14a | medium Emak ukur balik; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S21 | f1669–f1722 | Emak L14b | macro meteran jahit; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S22 | f1722–f1810 | Makelar L15 | cu makelar kaget; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S23 | f1810–f1936 | Hendra L16 | medium Hendra janji; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S24 | f1936–f2066 | Emak L17 | mcu Emak celah pilihan; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S25 | f2066–f2166 | Narator L18a | wide kardus kedua; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
| S26 | f2166–f2232 | Narator L18b | medium kardus freeze; relasi relations.ts, aktor tidak terhalang | — (dash) non-pembicara mulut tertutup | dissolve 8/11f; DoF cInf 7-10 |
