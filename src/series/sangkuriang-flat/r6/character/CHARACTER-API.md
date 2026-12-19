# CHARACTER-API — Karakter Ronde 6 (kartu 2,5D, dunia 3D)

Kontrak dimensi ronde 6: **manusia, jin, ayam, Tumang, burung, dan semua
properti yang dipegang = kartu 2,5D** (socket/weld, bukan mesh 3D).
Dunia/set/perahu = 3D (wilayah WORLD). Jangan pakai JinFigure/Chicken/
Tumang mesh atau Flower/Bow/Bundle/Plank/Stone/Log mesh pegang dari
Stage — semuanya lewat `CharacterCard` + `heldProps` di bawah.

Basis ronde 5 (skeleton Drillis & Contini, siluet SDF menyatu, tangan
3 ruas, luka ruang lokal, akting pengenalan) + ronde 6: jin 3 arketipe
folklor, ayam/Tumang/burung, properti pegang menyatu, shading komponen
Klaus, rim hanya siluet luar, AO kontak, sektor pandang eksplisit.

## Komponen kartu (di dalam ThreeCanvas scene)

```tsx
import {CharacterCard, presetPose, EXPRESSIONS} from './character';

<CharacterCard
  kind="sangkuriang"   // dayang|sangkuriang|anak|jin-guriang|jin-buta|
                       // jin-ipri|ayam|tumang|burung
  position={[x, groundY, z]}   // meter; y = permukaan kontak
  yawDeg={35}                  // 0=+z, 90=+x (timur)
  heightM={1.72}               // opsional, default per kind (di bawah)
  pose={presetPose('berdiri', 'sangkuriang')}
  expression={EXPRESSIONS.netral}
  viseme="A"                   // dialog: A|E|I|O|U|MBP|tutup
  eyeline={{x: 0.4, y: -0.2}} blink={0}
  handL="santai" handR="menunjuk"  // opsional; otomatis dari heldProps
  heldProps={[{kind: 'bunga', hand: 'R'}]}
  seed={3}                     // variasi individu deterministik
  eyeGlow={0.8}                // jin saja: mata pucat 0..1
  action={{name: 'berkokok', phase: 0.62}}  // hewan saja, lihat bawah
  iketShift={0.15} clothSway={0.05} sleeveRolled sarung silhouette
  lightRig={rigShot}           // {key,fill,rim,practicals} dari WORLD
  jointsRef={jointsRef}        // opsional: sendi dunia frame ini
  cameraPosition={[cx, cy, cz]} // bila kamera diatur sesudah kartu
/>
```

- Kartu cylindrical billboard **pivot kaki**: hanya berputar sumbu Y
  mengelilingi titik kontak tanah; texture digambar pada
  viewYaw = yaw − azimuth kamera. Sektor eksplisit dari viewYaw:
  `depan` ≤28°, `tiga-perempat` ≤68°, `profil` ≤118°, `belakang`
  >118° (`viewSector()` diekspor). Sektor belakang: nol wajah/mata/
  paruh/detail depan (kancing, kerah) — hanya rambut/punggung/ekor.
- Cutout **opak**: `alphaTest 0.5 + depthWrite`, tanpa transparansi
  urut. Bayangan siluet alpha via `customDepthMaterial` +
  `customDistanceMaterial` (bayangan obor point-light juga berbentuk
  tokoh); `receiveShadow` aktif. Scene wajib `shadows` + lampu dari
  rig yang sama.
- Bounds kartu dinamis mengikuti figur+properti (kain bentang/papan
  panjang muat, tidak terpotong); texture ±616 px/H, cache LRU 192
  (`characterTextureCacheStats()`).
- Tinggi default terkunci: dayang 1,58 · sangkuriang 1,72 · anak 1,18 ·
  jin-guriang 2,1 · jin-buta 2,9 · jin-ipri 2,0 · **ayam 0,46** ·
  tumang 0,58 · burung 0,24 m. Jangan ubah skala per shot.

## Properti pegang — `heldProps`

```ts
type HeldPropSpec = {
  kind: 'bunga'|'busur'|'buntelan'|'palu'|'papan'|'balok'|'batu'
      | 'toropong'|'kain-merah'|'boeh-rarang'|'obor-tangan';
  hand?: 'L'|'R'|'both';  // default per properti
  phase?: number;         // 0..1 fase gerak, digerakkan scene
  angleDeg?: number;      // orientasi tambahan (papan/palu/toropong)
  scale?: number; seed?: number;
};
```

Setiap properti berjangkar di **socket pergelangan** (titik grip di
dalam lingkaran jari, weld ≤2px terukur gate) dan disisipkan di antara
lapisan telapak (bawah) dan jari (atas) — **sandwich jari**, termasuk
patch grip per tangan untuk properti dua tangan. Pose tangan otomatis
menyesuaikan (busur: kiri `memegang-busur`, kanan `mencubit-kain`;
kain/bunga/toropong: `mencubit-kain`; sisanya `menggenggam`) kecuali
scene menentukan `handL/handR` sendiri.

| Properti | hand default | phase | Catatan |
|---|---|---|---|
| `bunga` | R | ayunan | bunga liar lamaran, tangkai di grip |
| `busur` | both | tarikan 0→1 | 3 kontak: grip kiri, tali∩jari kanan, nock∩jari kanan; pakai pose `busur` |
| `buntelan` | R | ayunan | tongkat bahu + kain tergantung; pose `merantau` |
| `palu` | R | ayunan | palu jin sungguhan: gagang + kepala silinder + cincin; pose `memalu` |
| `papan` | both | — | garis papan melewati kedua grip; memikul satu tangan: `hand:'R', angleDeg:-6` + pose `memikul` |
| `balok` | both | — | gelondongan tebal kulit kayu + cincin ujung |
| `batu` | both | — | dasar batu menyentuh kedua socket; pose `mengangkat` |
| `toropong` | R | — | bambu runcing + lilitan benang pakan; pose `menenun` |
| `kain-merah` | both | kibasan | sinjang merah ribbon; sudut atas = kedua socket, rumbai + border |
| `boeh-rarang` | both | kibasan | kain putih bentang = mekanisme cahaya fajar, lapisan glow |
| `obor-tangan` | R | kedip api | api berlapis + percik menyambung; practical light tetap dari rig WORLD |

Kain dua fungsi (keputusan terkunci): sinjang merah dipakai/dipegang
(`kain-merah`), boeh rarang putih dibentangkan untuk fajar palsu
(`boeh-rarang`). Keduanya berjangkar socket tangan, bukan mesh bebas.

Contoh per shot:

```tsx
// 1A/6A jin memikul papan melintas; jin lain memalu lambung
<CharacterCard kind="jin-guriang" seed={1} yawDeg={90}
  pose={presetPose('memikul', 'jin-guriang', f / 24)}
  heldProps={[{kind: 'papan', hand: 'R', angleDeg: -6}]} {...} />
<CharacterCard kind="jin-buta" seed={2} yawDeg={-30}
  pose={presetPose('memalu', 'jin-buta', (f % 18) / 18)}
  heldProps={[{kind: 'palu', hand: 'R', phase: (f % 18) / 18}]} {...} />
// 6A Buta Hejo mengangkat batu terbesar; guriang mendorong batu
<CharacterCard kind="jin-buta" pose={presetPose('mengangkat', 'jin-buta', t)}
  heldProps={[{kind: 'batu', hand: 'both'}]} {...} />
<CharacterCard kind="jin-ipri" pose={presetPose('mendorong-batu', 'jin-ipri')}
  action={{name: 'melata', phase: f / 30}} {...} />  // di air bendungan
// 2B Dayang menenun + toropong; Tumang duduk menatap
<CharacterCard kind="dayang" pose={presetPose('menenun', 'dayang', ph)}
  heldProps={[{kind: 'toropong', hand: 'R'}]} {...} />
<CharacterCard kind="tumang" action={{name: 'duduk'}}
  pose={presetPose('berdiri', 'sangkuriang')} {...} />
// 3A anak membidik busur; 3C buntelan merantau; 4B bunga lamaran
<CharacterCard kind="anak" pose={presetPose('busur', 'anak')}
  heldProps={[{kind: 'busur', hand: 'both', phase: drawT}]} {...} />
<CharacterCard kind="sangkuriang" pose={presetPose('melamar', 'sangkuriang')}
  heldProps={[{kind: 'bunga', hand: 'R'}]} {...} />
// 7A Dayang membentangkan boeh rarang (bukan kain merah!)
<CharacterCard kind="dayang" pose={presetPose('kibas', 'dayang', t)}
  heldProps={[{kind: 'boeh-rarang', hand: 'both', phase: t}]} {...} />
```

## Jin — 3 arketipe folklor (riset bentuk §6)

- `jin-guriang` pekerja (mayoritas): kurus 2,1 m, lengan sangat
  panjang (jangkauan 0,64H sampai lutut), kepala kecil, rambut panjang
  menutupi sebagian muka, **pangkal kabut** memudar menyentuh tanah
  (tanpa kaki jelas), mata dua titik pucat.
- `jin-buta` Buta Hejo (1–2 ekor): raksasa 2,9 m, bahu 0,42H, kepala
  0,09H tenggelam di bahu, kulit **hijau gelap kusam** (hijau hanya
  arketipe ini), lengan gorila, kaki kekar menapak, taring kecil.
- `jin-ipri`: torso manusiawi + **ekor ular** 16 segmen bersisik
  menggantikan kaki, gulungan di tanah; untuk beat bendungan/danau.
- Pose kerja jin: `mengangkat`, `memalu`, `mendorong-batu`, `memikul`
  (t = fase siklus) + semua pose manusia. `eyeGlow` naik di fase
  mencekam; `seed` membedakan rambut/kabut antar-jin pasukan.
- Sendi dunia: sole guriang/ipri = permukaan kontak persis (kabut/
  gulungan), Buta Hejo = telapak.

## Ayam, Tumang, burung — `action`

Pose manusia diabaikan hewan (kirim `presetPose('berdiri',
'sangkuriang')` sebagai pengisi); gerak dinyatakan lewat `action`:

```tsx
// 7C ayam berkokok di pagar: phase 0..1 selama kokok ±0,8 dtk
<CharacterCard kind="ayam" yawDeg={-90}   // profil menghadap barat
  position={[fenceX, fenceTopY, fenceZ]}
  pose={presetPose('berdiri', 'sangkuriang')}
  expression={EXPRESSIONS.netral}
  action={{name: 'berkokok', phase: crowT}} {...} />
```

- Ayam kampung jantan 0,46 m: jengger gerigi 5–7, pial, paruh dua
  bagian, hackle, sayap tetes, ekor sickle 142°, taji, **jari 3+1
  mencengkeram palang** (lilit 205°; `position.y` = atas palang pagar
  dunia, jari melilit mengelilinginya). `action {name:'berdiri'}`
  = jari rata di tanah; default/`mencengkeram`/`berkokok` = grip.
- Urutan berkokok terukur (`crowPoseAt(phase)` diekspor): kepak sayap
  (puncak t≈0,12) → dada membusung → leher 48°→108° → paruh membuka
  44° (puncak t≈0,58) → tahan → turun. Kokok foley J-cut dari 7B;
  phase mulai saat kokok terdengar.
- Tumang: `action {name:'duduk'|'berdiri'|'berlari', phase}` —
  telinga terkulai, kalung tali, 4 kontak telapak.
- Burung pagi: `action {name:'terbang', phase}` (kepakan; phase =
  siklus kepak) atau tanpa action = bertengger mencengkeram.

## Shading komponen Klaus + layer

`lightCardParams(rig, yawDeg)` memecah rig jadi komponen tergate:
**key** (arah+intensitas), **shadow** berwarna (dari fill rig, bukan
hitam), **ambient** lantai sisi gelap, **rim** hanya kontur siluet
luar sisi key, **bounce** pantulan tanah dari bawah. **Fill tidak
pernah mengalahkan key** (fill efektif dijepit ≤0,6×key di
`LIGHT_LIMITS`), **wajah dilindungi** (faceShade ≤0,38 dan gradient
wajah separuh kekuatan badan). Layer per segmen tubuh diurutkan
band+kedalaman; AO kontak di grip jari, dagu, ketiak, kaki/palang.
Detail tekstur ruang objek per lapisan (bulu, sisik, serat kayu,
anyaman, faset batu, kabut) mengikuti spine objek.

## Akting, luka, tangan (warisan ronde 5, tetap berlaku)

- `recognitionAt(t)` / `recognitionPose(base, t)`: pengenalan luka
  5 langkah berurutan (senyum → mata berhenti → napas tertahan →
  tangan berhenti → wajah berubah), celah ≥0,5 dtk, tanpa BUSY_BEAT.
- Luka Sangkuriang di ruang lokal kepala (simpangan ≤1px), urutan
  oklusi kulit→luka→alis→rambut→iket; `iketShift` menggeser iket,
  bukan luka. Alis kontinu, tidak pop.
- Tangan: telapak + 4 jari × 3 ruas + ibu jari sisi, 8 pose
  (`santai, menggenggam, menunjuk, membuka, mencubit-kain,
  memegang-busur, menyentuh-wajah, mendorong`), `blendHandPose`.
- `characterWorldJoints(kind, pose, position, yawDeg, heightM?)`:
  telapak/sole, pergelangan, kepala, luka — semua kind termasuk hewan.
- Lembar bukti: `HandPoseSheet`, `ScarTurnSheet`, `CreatureSheet`,
  `HeldPropSheet` dari `proof-hands.tsx`.

## Gate

```bash
node src/series/sangkuriang-flat/r6/character/gate-character.mjs
```

24 cek: sapu sendi 2.160 masker 1 komponen, sapu yaw 0–360° 216 figur
9 kind, sektor belakang tanpa wajah, weld socket ≤2px + overlap
jari∩prop >0 + sandwich untuk 11 properti × 4 yaw, busur 3 kontak,
kain dua socket, 3 arketipe jin, ayam (jengger/sickle/jari/urutan
berkokok), Tumang/burung, tangan 3 ruas, luka ≤1px, alis kontinu,
aktng pengenalan, viseme, komponen Klaus, sendi dunia, dan self-test
bug lama yang wajib gagal (stiker luka r4, properti 3D lepas socket,
jin kerucut hijau, ayam oval). Angka ditulis ke
`r6-character-gate.json` di folder ini.
