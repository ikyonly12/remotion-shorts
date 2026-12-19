# CHARACTER-API — Karakter Ronde 5 (arah B: kartu 2D di dunia 3D)

Basis ronde 4 (skeleton Drillis & Contini, siluet SDF menyatu, gate D5)
diperbaiki kritik ronde 5: tangan belah ketupat → telapak + jari 3 ruas
+ ibu jari sisi + 8 pose; leher tabung → ±½ lebar kepala menyatu
trapezius; wajah oval datar → bervolume mengikuti rig cahaya; luka
stiker geser → ruang lokal kepala + oklusi kulit→luka→alis→rambut→iket;
alis pop → visibilitas kontinu.

## Komponen kartu (di dalam ThreeCanvas scene)

```tsx
import {CharacterCard, presetPose, EXPRESSIONS, recognitionAt,
  recognitionPose, characterWorldJoints} from './r5/character';

<CharacterCard
  kind="sangkuriang"                 // 'dayang' | 'sangkuriang' | 'anak'
  position={[x, groundY, z]}         // meter; y = permukaan kontak
  yawDeg={35}                        // 0=+z, 90=+x
  heightM={1.72}                     // opsional (default per tokoh)
  pose={presetPose('berdiri', 'sangkuriang')}
  expression={EXPRESSIONS.netral}
  eyeline={{x: 0.4, y: -0.2}} blink={0}
  handL="santai" handR="menunjuk"    // 8 pose tangan / HandPoseDef blend
  iketShift={0.15}                   // iket bergeser, luka terlihat
  lightRig={rigShot}                 // kontrak R5-BRIEF {key,fill,rim,practicals}
  jointsRef={jointsRef}              // opsional: sendi dunia frame ini
/>
```

- Kartu cylindrical billboard: bidang menghadap kamera, texture
  digambar pada viewYaw = yaw − azimuth kamera (¾/profil/belakang
  benar, tanpa foreshortening ganda). Posisi 3D nyata → parallax +
  oklusi depth sungguhan.
- `castShadow` siluet via `customDepthMaterial` +
  `customDistanceMaterial` alphaTest (bayangan obor point-light juga
  berbentuk tokoh); `receiveShadow` aktif. Scene wajib
  `shadows` + DirectionalLight/PointLight dari rig yang sama.
- Texture canvas 832×728, pose terkuantisasi (sudut 1°) + cache LRU
  192 entri (`characterTextureCacheStats()`). Biaya ukur node:
  buildBody+contour ±8,3 ms/tokoh/frame baru; frame cache-hit ≈0.
- Shading sisi terang/gelap + rim dari rig (`lightCardParams`), bukan
  cahaya layar tetap. `lightResponse` mengatur timpaan cahaya scene.

## Sendi dunia (gate grounding/kontak)

```ts
const j = characterWorldJoints(kind, pose, position, yawDeg, heightM);
// j.soleL/R (bawah telapak), heel/toe/ankle/knee/hip/pelvis,
// wristL/R, fingertipL/R, headCenter, scar — semua meter dunia.
```

## Pose tangan (Bagian 8)

`santai, menggenggam, menunjuk, membuka, mencubit-kain,
memegang-busur, menyentuh-wajah, mendorong` — data sudut sendi,
`blendHandPose(a, b, t)` untuk transisi. Nama lama r4
(open/grip/point/fist) tetap diterima.

## Akting pengenalan luka (Bagian 1.2)

`recognitionAt(tDetik)` → ekspresi/eyeline/blink/breathHold/handR/
iketShift 5 langkah (senyum 0,00 → mata berhenti 0,55 → napas
tertahan 1,05 → tangan berhenti 1,55 → wajah berubah 2,15; celah
min 0,50 dtk, tanpa BUSY_BEAT). `recognitionPose(basePose, t)`
menerapkannya ke pose Dayang. Idle: `withIdle`, `blinkAt`,
gerak sekunder kain: `clothSwayAt(t, wind, yawVel)`.

## Bukti untuk still koordinator

`HandPoseSheet` (8 pose + pembanding wajah) dan `ScarTurnSheet`
(putaran kepala −60..60°) dari `proof-hands.tsx` — SVG deterministik,
render di proof composition koordinator.

## Gate

```bash
node src/series/sangkuriang-flat/r5/character/gate-character.mjs [--alpha proof.png]
```

15 cek: sapu sendi 1.287 masker 1 komponen, segmen D1, leher,
tangan 8 pose, luka simpangan/lompatan + self-test stiker r4 harus
gagal, alis kontinu, oklusi, akting, rig cahaya, sendi dunia.
Menulis grafik + JSON ke `~/workspace/flat-story/shared/produksi/`.
