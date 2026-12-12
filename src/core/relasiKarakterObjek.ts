// Kontrak relasi karakter-objek (season "RUMAH EMAK DIJUAL KAKAKKU",
// perintah user 2026-12-12 15:31: NOL tembus/bertumpuk kasur/kursi/tikar/
// meja/prop). Builder WAJIB mendeklarasikan relasi tiap aktor/prop sebagai
// DATA (RelasiScene di story.ts: `export const RELASI_KARAKTER_OBJEK = [...]`)
// dan gate scripts/qa_relasi_karakter_objek.mjs memvalidasi angka itu
// SEBELUM voice/render. Modul ini murni (tanpa three) supaya gate .mjs bisa
// memuatnya via loadTs dan menjalankan validator yang SAMA dengan builder.
//
// ANGKA RIG (diukur dari code, adult scale=1, seed nominal):
// - cast.ts:100-101 SU=0.00216 m/px, kartu billboard 600x1000px =
//   1,296x2,16 m, translate y +1,026 -> kartu y = actorY-0,054..actorY+2,106.
//   Canvas sole y=975 -> world actorY PERSIS (offset (975-975)*SU=0).
// - toon.ts:627-631 BUILD adult a=118, torso=1,1, legs=1,4 (satuan HH).
//   headBlob b~0,94*a -> HH=2*b~221,8px = 0,479 m (seed +-2%).
// - stand (toon.ts:1071): torsoBot=sole-1,4HH -> pinggul 0,73 m di atas
//   actorY, mahkota ~1,68 m. Silinder logis r=0,32 (qa_penetration).
// - sit (toon.ts:1071,1078-1084) = LESEHAN, BUKAN duduk kursi:
//   torsoBot=sole-0,2HH -> pantat 0,095 m, pinggul 0,153 m, mahkota
//   1,10 m di atas actorY; kaki terlipat di sole+0,04, lateral +-0,225 m.
//   Ditaruh di bangku/kursi seat 0,32-0,45 = pantat tenggelam 0,23-0,36 m
//   (akar bug Season C Ep3/Ep6). Kursi WAJIB mode "sit_chair".
// - sit_chair (baru 2026-12-12): torsoBot=sole-0,94HH -> pantat PERSIS
//   0,45 m di atas actorY, kaki menapak sole. Kontrak: seatTopY-actorY =
//   0,45*scale +-0,02 DAN actorY=groundY +-0,02 (kaki ke lantai).
// - kneel: crouchDrop 1,0HH -> pantat 0,19 m; lutut di sole-0,12HH.
// - sleep_lying (toon.ts:1016-1050): badan canvas x165..445 (lateral
//   -0,29..+0,31 m dari sumbu aktor), y693..967 -> bawah badan
//   actorY+0,017, atas selimut actorY+0,61, pusat kepala lateral -0,27 m,
//   tinggi actorY+0,352. Kontrak kasur: actorY=kasurTopY-0,02..kasurTopY,
//   bantal top = actorY+0,08..0,20, azimuth kamera tegak lurus sumbu
//   kasur +-25 deg (kartu billboard berputar ikut kamera!).
// - held prop: HANYA 2D welded ke wrist (toon.ts drawHeldProp:753,
//   cast.ts attachPropToActorSocket THROW sejak 2026-12-12). Grip 3D =
//   FAIL. Tongkat/meterang/mukena = HeldProp custom 2D, ujung tongkat
//   menyentuh sole plane di dalam kartu.

export const RIG = {
  suMPerPx: 0.00216,
  cardW: 1.296,
  cardH: 2.16,
  actorRadiusM: 0.32,
  standHipM: 0.73,
  standCrownM: 1.68,
  lesehanButtM: 0.095,
  lesehanHipM: 0.153,
  lesehanCrownM: 1.1,
  lesehanFootLateralM: 0.225,
  sitChairButtM: 0.45,
  sitChairCrownM: 1.456,
  kneelButtM: 0.19,
  lyingBodyBottomM: 0.017,
  lyingBlanketTopM: 0.61,
  lyingHeadLateralM: -0.27,
  lyingHeadCenterM: 0.352,
} as const;

export type RelasiMode =
  | "stand" | "walk" | "run" | "sit" | "sit_chair" | "kneel" | "crouch"
  | "sleep_lying" | "sleep_desk" | "fall";

export type ColliderKind =
  | "lantai" | "tikar" | "bale" | "bangku" | "kursi" | "kasur" | "meja"
  | "kardus" | "tiang" | "dinding" | "ember" | "mesin_jahit" | "lemari"
  | "pagar" | "prop";

export interface ColliderBox {
  id: string;
  kind: ColliderKind;
  /** AABB dunia [x,y,z] min/max, meter. */
  min: [number, number, number];
  max: [number, number, number];
  /** Permukaan atas riil (seatTop/mejaTop/kasurTop/tikarTop). Default max[1]. */
  topY?: number;
  /** kursi: jarak bidang dalam sandaran ke sumbu aktor yang duduk (m). */
  backDistM?: number;
  /** kursi: jarak lateral sandaran tangan ke sumbu aktor (m). */
  armrestLateralM?: number;
  /** kasur: permukaan atas bantal. */
  pillowTopY?: number;
  /** kasur: azimuth sumbu panjang kasur (deg, 0=+x, 90=+z). */
  axisDeg?: number;
  /** tikar: tebal (m); topY = lantai + tebal. */
  thicknessM?: number;
}

export interface RelasiActor {
  id: string;
  shot?: string;
  mode: RelasiMode;
  x: number;
  z: number;
  /** y kartu aktor = bidang sole rig (lihat header). */
  actorY: number;
  /** Lantai pendukung blob shadow; WAJIB = groundY scene atau top tikar. */
  groundY: number;
  scale?: number;
  /** Collider pendukung (kursi/tikar/kasur/bale/meja-lean). */
  supportId?: string;
  /** Dingklik/pijakan kaki: HANYA untuk mode sit (lesehan) di kursi rendah
   *  (solusi Ep1: seat 0,38, sole di dingklik). Wajib = actorY +-0,01 dan
   *  seatTop-actorY = 0,095*scale +-0,03. Tanpa deklarasi ini sit di
   *  kursi = FAIL. Alternatif bersih: sit_chair seat 0,45*scale kaki lantai. */
  footrestTopY?: number;
  /** Meja yang tangannya menyentuh (edgeDistM diukur sumbu aktor ke tepi meja). */
  mejaId?: string;
  mejaEdgeDistM?: number;
  held?: {
    kind: string;
    /** HANYA "wrist2d" | "custom2d". "grip3d" = FAIL (prop 3D melayang). */
    grip: "wrist2d" | "custom2d" | "grip3d";
    /** tongkat: ujung bawah menyentuh sole plane di kartu. */
    tipToSole?: boolean;
  };
  /** Kamera shot ini (untuk corridor wajah vs tiang + azimuth kasur). */
  camera?: { x: number; z: number };
}

export interface SupportedProp {
  id: string;
  kind: string;
  x: number;
  z: number;
  /** Dasar prop; WAJIB = topY support +-0,01 (amplop di meja, mesin jahit). */
  bottomY: number;
  supportId: string;
  halfW?: number;
  halfD?: number;
}

export interface OpeningDecl {
  id: string;
  kind: "pintu" | "jendela";
  /** Volume lubang riil; tidak boleh ada collider dinding menembusnya. */
  min: [number, number, number];
  max: [number, number, number];
}

export interface RelasiScene {
  slug: string;
  /** SATU groundY untuk seluruh set. */
  groundY: number;
  /** Disc akting bebas prop r>=1,0 m. */
  actingDisc: { x: number; z: number; r: number };
  colliders: ColliderBox[];
  actors: RelasiActor[];
  supportedProps?: SupportedProp[];
  openings?: OpeningDecl[];
  /** Collider pendukung yang boleh berada di dalam acting disc (kursi Emak, tikar, meja). */
  discExemptIds?: string[];
}

const topOf = (c: ColliderBox) => c.topY ?? c.max[1];
const distXZToBox = (x: number, z: number, c: ColliderBox) => {
  const cx = Math.max(c.min[0], Math.min(x, c.max[0]));
  const cz = Math.max(c.min[2], Math.min(z, c.max[2]));
  return Math.hypot(x - cx, z - cz);
};
const segDistXZ = (
  px: number, pz: number, ax: number, az: number, bx: number, bz: number,
) => {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
};
const f2 = (n: number) => n.toFixed(2);

/** Registry collider bersama: builder mendaftarkan SEMUA solid set di sini. */
export class ColliderRegistry {
  private boxes = new Map<string, ColliderBox>();
  register(c: ColliderBox): ColliderBox {
    if (this.boxes.has(c.id)) throw new Error(`[COLLIDER_DUP] ${c.id}`);
    if (!(c.max[0] > c.min[0] && c.max[1] > c.min[1] && c.max[2] > c.min[2]))
      throw new Error(`[COLLIDER_DEGENERATE] ${c.id} min=${c.min} max=${c.max}`);
    this.boxes.set(c.id, c);
    return c;
  }
  get(id: string) { return this.boxes.get(id); }
  all(): ColliderBox[] { return [...this.boxes.values()]; }
  /** Pasangan solid yang saling menembus >0,03 m tiap sumbu (di luar support kontak). */
  overlaps(exemptPairs: Array<[string, string]> = []): string[] {
    const out: string[] = [];
    const list = this.all().filter((c) => c.kind !== "lantai" && c.kind !== "tikar");
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (exemptPairs.some(([p, q]) => (p === a.id && q === b.id) || (p === b.id && q === a.id))) continue;
      const d = [0, 1, 2].map((k) => Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]));
      if (d[0] > 0.03 && d[1] > 0.03 && d[2] > 0.03 &&
        Math.abs(a.min[1] - topOf(b)) > 0.02 && Math.abs(b.min[1] - topOf(a)) > 0.02)
        out.push(`[COLLIDER_OVERLAP] ${a.id} x ${b.id} tembus ${d.map(f2).join("/")} m`);
    }
    return out;
  }
}

/**
 * Validator kontrak. Mengembalikan daftar pelanggaran (kosong = PASS).
 * Setiap token menyebut angka riil vs kontrak supaya builder memperbaiki
 * angka, bukan menebak.
 */
export function validateRelasiScene(scene: RelasiScene): string[] {
  const v: string[] = [];
  const reg = new ColliderRegistry();
  for (const c of scene.colliders) {
    try { reg.register(c); } catch (e) { v.push(String((e as Error).message)); }
  }
  const exempt = new Set(scene.discExemptIds ?? []);
  const disc = scene.actingDisc;
  if (disc.r < 1.0) v.push(`[RELASI_DISC] acting disc r=${f2(disc.r)} < 1.00 m`);

  // Disc akting bebas prop + kardus di tepi set.
  for (const c of scene.colliders) {
    if (c.kind === "lantai" || c.kind === "tikar" || c.kind === "dinding" || exempt.has(c.id)) continue; // dinding = batas set, bukan prop
    const d = distXZToBox(disc.x, disc.z, c);
    if (d < disc.r)
      v.push(`[RELASI_DISC_PROP] ${c.id} (${c.kind}) masuk acting disc: jarak tepi ${f2(d)} < r ${f2(disc.r)} — kardus/tiang/ember wajib di tepi set`);
    if (c.kind === "kardus") {
      const bottom = c.min[1];
      const onFloor = Math.abs(bottom - scene.groundY) <= 0.01;
      const onStack = scene.colliders.some((o) => o !== c && o.kind === "kardus" &&
        Math.abs(bottom - topOf(o)) <= 0.01 && distXZToBox((c.min[0] + c.max[0]) / 2, (c.min[2] + c.max[2]) / 2, o) === 0);
      if (!onFloor && !onStack)
        v.push(`[RELASI_KARDUS_SUPPORT] ${c.id} bottomY=${f2(bottom)} bukan groundY ${f2(scene.groundY)} / atas kardus lain — melayang/tenggelam`);
    }
  }

  // Lubang riil: dinding tidak boleh menembus volume pintu/jendela.
  for (const o of scene.openings ?? []) {
    const w = Math.max(o.max[0] - o.min[0], o.max[2] - o.min[2]);
    const h = o.max[1] - o.min[1];
    if (o.kind === "pintu" && (w < 0.85 || h < 2.0))
      v.push(`[RELASI_OPENING] pintu ${o.id} ${f2(w)}x${f2(h)} m < 0.85x2.00`);
    if (o.kind === "jendela" && (w < 0.8 || h < 0.9))
      v.push(`[RELASI_OPENING] jendela ${o.id} ${f2(w)}x${f2(h)} m < 0.80x0.90`);
    for (const c of scene.colliders) {
      if (c.kind !== "dinding") continue;
      const d = [0, 1, 2].map((k) => Math.min(c.max[k], o.max[k]) - Math.max(c.min[k], o.min[k]));
      if (d[0] > 0.01 && d[1] > 0.01 && d[2] > 0.01)
        v.push(`[RELASI_OPENING_BLOCKED] dinding ${c.id} menembus lubang ${o.kind} ${o.id} (${d.map(f2).join("/")} m) — wajib slab-cells, bukan tempelan`);
    }
  }

  const poles = scene.colliders.filter((c) => c.kind === "tiang");

  for (const a of scene.actors) {
    const scale = a.scale ?? 1;
    const tag = `${a.shot ? a.shot + " " : ""}${a.id} (${a.mode})`;
    const support = a.supportId ? reg.get(a.supportId) : undefined;
    if (a.supportId && !support) v.push(`[RELASI_SUPPORT_MISSING] ${tag} supportId=${a.supportId} tidak terdaftar di collider registry`);

    // groundY tunggal: lantai scene, atau permukaan tikar tempat ia duduk/berdiri.
    const groundOk = Math.abs(a.groundY - scene.groundY) <= 0.02 ||
      (support?.kind === "tikar" && Math.abs(a.groundY - topOf(support)) <= 0.02);
    if (!groundOk)
      v.push(`[RELASI_GROUNDY] ${tag} groundY=${f2(a.groundY)} != groundY scene ${f2(scene.groundY)} (blob shadow terkubur/melayang)`);

    if (a.mode === "stand" || a.mode === "walk" || a.mode === "run") {
      const soleTarget = support?.kind === "tikar" ? topOf(support) : scene.groundY;
      if (Math.abs(a.actorY - soleTarget) > 0.02)
        v.push(`[RELASI_SOLE] ${tag} actorY=${f2(a.actorY)} != permukaan pijakan ${f2(soleTarget)} (tenggelam/melayang ${f2(a.actorY - soleTarget)} m)`);
    } else if (a.mode === "sit") {
      // LESEHAN: pantat 0,095*scale di atas actorY.
      if (!support) v.push(`[RELASI_LESEHAN_SUPPORT] ${tag} sit/lesehan wajib supportId tikar/bale/lantai`);
      else if (support.kind === "tikar" || support.kind === "lantai") {
        if (Math.abs(a.actorY - topOf(support)) > 0.01)
          v.push(`[RELASI_TIKAR] ${tag} actorY=${f2(a.actorY)} != tikarTop ${f2(topOf(support))} (lantai+tebal ${f2(support.thicknessM ?? 0)}) — sole harus di permukaan tikar`);
        const edge = Math.min(a.x - support.min[0], support.max[0] - a.x, a.z - support.min[2], support.max[2] - a.z);
        if (support.kind === "tikar" && edge < 0.35)
          v.push(`[RELASI_TIKAR_EDGE] ${tag} jarak sumbu ke tepi tikar ${f2(edge)} < 0.35 (kaki terlipat lateral 0.225 + margin)`);
      } else if (support.kind === "bale" || support.kind === "bangku") {
        const seat = topOf(support) - a.actorY;
        if (seat > 0.16)
          v.push(`[RELASI_SIT_ON_CHAIR] ${tag} mode sit=LESEHAN (pantat ${f2(RIG.lesehanButtM * scale)} m) di ${support.kind} seat ${f2(seat)} m di atas actorY -> tenggelam ${f2(seat - RIG.lesehanButtM * scale)} m. Pakai mode sit_chair untuk kursi/bangku 0.45, atau bale <=0.13`);
        else if (Math.abs(seat - RIG.lesehanButtM * scale) > 0.04)
          v.push(`[RELASI_BALE_SEAT] ${tag} seat-actorY=${f2(seat)} != pantat lesehan ${f2(RIG.lesehanButtM * scale)} +-0.04`);
        if (Math.abs(a.actorY - scene.groundY) > 0.02)
          v.push(`[RELASI_FEET] ${tag} actorY=${f2(a.actorY)} != groundY ${f2(scene.groundY)} — kaki lesehan di bale wajib menapak lantai`);
      } else if (support.kind === "kursi" && a.footrestTopY !== undefined) {
        const seat = topOf(support) - a.actorY;
        if (Math.abs(seat - RIG.lesehanButtM * scale) > 0.03)
          v.push(`[RELASI_DINGKLIK] ${tag} seatTop-actorY=${f2(seat)} != pantat lesehan ${f2(RIG.lesehanButtM * scale)} +-0.03 — pantat tenggelam/melayang di kursi rendah`);
        if (Math.abs(a.footrestTopY - a.actorY) > 0.01)
          v.push(`[RELASI_DINGKLIK] ${tag} footrestTopY=${f2(a.footrestTopY)} != actorY ${f2(a.actorY)} — kaki tidak menapak dingklik`);
        if (support.backDistM !== undefined && support.backDistM < 0.34)
          v.push(`[RELASI_BACKREST] ${tag} sandaran ${support.id} backDist=${f2(support.backDistM)} < 0.34`);
      } else {
        v.push(`[RELASI_SIT_ON_CHAIR] ${tag} mode sit=LESEHAN di support ${support.kind} (${support.id}) tanpa footrestTopY — pakai sit_chair (seat 0,45*scale, kaki lantai) atau deklarasikan dingklik`);
      }
    } else if (a.mode === "sit_chair") {
      if (!support || (support.kind !== "kursi" && support.kind !== "bangku"))
        v.push(`[RELASI_CHAIR_SUPPORT] ${tag} sit_chair wajib supportId kursi/bangku terdaftar`);
      else {
        const seat = topOf(support) - a.actorY;
        if (Math.abs(seat - RIG.sitChairButtM * scale) > 0.02)
          v.push(`[RELASI_SEATY] ${tag} seatTop-actorY=${f2(seat)} != 0.45*scale=${f2(RIG.sitChairButtM * scale)} +-0.02 (pantat rig sit_chair persis 0.45 m)`);
        if (support.backDistM !== undefined && support.backDistM < 0.34)
          v.push(`[RELASI_BACKREST] ${tag} sandaran ${support.id} backDist=${f2(support.backDistM)} < 0.34 — silinder aktor r0.32 menembus sandaran (bug tiang sandaran Ep6)`);
        if (support.armrestLateralM !== undefined && support.armrestLateralM < 0.34)
          v.push(`[RELASI_ARMREST] ${tag} sandaran tangan ${support.id} lateral ${f2(support.armrestLateralM)} < 0.34`);
      }
      if (Math.abs(a.actorY - scene.groundY) > 0.02)
        v.push(`[RELASI_FEET] ${tag} actorY=${f2(a.actorY)} != groundY ${f2(scene.groundY)} — kaki sit_chair wajib menapak lantai, bukan melayang di seat`);
    } else if (a.mode === "sleep_lying") {
      if (!support || support.kind !== "kasur")
        v.push(`[RELASI_KASUR_SUPPORT] ${tag} sleep_lying wajib supportId kasur terdaftar`);
      else {
        const d = topOf(support) - a.actorY;
        if (d < -0.02 || d > 0.04)
          v.push(`[RELASI_KASUR] ${tag} kasurTop-actorY=${f2(d)} di luar -0.02..0.04 (bawah badan rig actorY+0.017) — badan tenggelam/melayang di kasur`);
        if (support.pillowTopY === undefined)
          v.push(`[RELASI_BANTAL] ${tag} kasur ${support.id} wajib deklarasi pillowTopY (pusat kepala rig actorY+0.352, lateral -0.27)`);
        else {
          const p = support.pillowTopY - a.actorY;
          if (p < 0.08 || p > 0.2)
            v.push(`[RELASI_BANTAL] ${tag} pillowTop-actorY=${f2(p)} di luar 0.08..0.20 — kepala tembus/melayang di bantal`);
        }
        if (a.camera && support.axisDeg !== undefined) {
          const camAz = (Math.atan2(a.z - a.camera.z, a.x - a.camera.x) * 180) / Math.PI;
          let diff = Math.abs(((camAz - support.axisDeg) % 180 + 180) % 180);
          if (diff > 90) diff = 180 - diff;
          if (Math.abs(diff - 90) > 25)
            v.push(`[RELASI_KASUR_CAMERA] ${tag} azimuth kamera ke aktor ${f2(camAz)}deg vs sumbu kasur ${support.axisDeg}deg: kartu billboard berbaring wajib tegak lurus sumbu kasur +-25deg (selisih ${f2(diff)}deg)`);
        }
      }
    } else if (a.mode === "kneel" || a.mode === "crouch") {
      const soleTarget = support ? topOf(support) : scene.groundY;
      if (Math.abs(a.actorY - soleTarget) > 0.02)
        v.push(`[RELASI_SOLE] ${tag} actorY=${f2(a.actorY)} != permukaan ${f2(soleTarget)}`);
    }

    // Silinder aktor vs solid tinggi (meja/dinding/kardus/tiang/lemari):
    // permukaan <= actorY+0,50 = kontak seat/lantai, bukan penetrasi torso.
    for (const c of scene.colliders) {
      if (c.id === a.supportId || c.kind === "lantai" || c.kind === "tikar") continue;
      if (topOf(c) <= a.actorY + 0.5) continue;
      if (c.max[1] <= a.actorY + 0.03) continue;
      const d = distXZToBox(a.x, a.z, c);
      if (d < RIG.actorRadiusM * scale - 0.02)
        v.push(`[RELASI_ACTOR_PEN] ${tag} silinder r${f2(RIG.actorRadiusM * scale)} menembus ${c.id} (${c.kind}, top ${f2(topOf(c))}): jarak sumbu ke AABB ${f2(d)} m`);
    }

    // Tiang: margin corridor wajah >0,35 m.
    for (const p of poles) {
      const pcx = (p.min[0] + p.max[0]) / 2, pcz = (p.min[2] + p.max[2]) / 2;
      const poleR = Math.max(p.max[0] - p.min[0], p.max[2] - p.min[2]) / 2;
      const dActor = Math.hypot(a.x - pcx, a.z - pcz);
      if (dActor < 0.35 + poleR)
        v.push(`[RELASI_POLE_FACE] ${tag} tiang ${p.id} jarak sumbu ${f2(dActor)} < 0.35+poleR ${f2(0.35 + poleR)} — tiang motong wajah/badan`);
      if (a.camera) {
        const dSeg = segDistXZ(pcx, pcz, a.camera.x, a.camera.z, a.x, a.z);
        if (dSeg < 0.35 + poleR)
          v.push(`[RELASI_POLE_CORRIDOR] ${tag} tiang ${p.id} di corridor kamera-wajah: jarak ke segmen ${f2(dSeg)} < ${f2(0.35 + poleR)}`);
      }
    }

    if (a.mejaId) {
      const meja = reg.get(a.mejaId);
      if (!meja || meja.kind !== "meja") v.push(`[RELASI_MEJA] ${tag} mejaId=${a.mejaId} bukan collider meja terdaftar`);
      else if (a.mejaEdgeDistM === undefined)
        v.push(`[RELASI_MEJA] ${tag} wajib deklarasi mejaEdgeDistM (jendela kontak tangan 0.34..0.55)`);
      else if (a.mejaEdgeDistM < 0.34 || a.mejaEdgeDistM > 0.55)
        v.push(`[RELASI_MEJA] ${tag} mejaEdgeDist=${f2(a.mejaEdgeDistM)} di luar 0.34..0.55 (<0.34 silinder tembus meja top ${f2(topOf(meja))}; >0.55 tangan tidak sampai)`);
    }

    if (a.held) {
      if (a.held.grip === "grip3d")
        v.push(`[RELASI_HELD_3D] ${tag} held ${a.held.kind} grip3d DILARANG — prop 3D dipegang melayang/tembus (attachPropToActorSocket throw); gambar 2D welded ke wrist`);
      if ((a.held.kind === "tongkat" || a.held.kind === "cane") && !a.held.tipToSole)
        v.push(`[RELASI_TONGKAT] ${tag} tongkat wajib tipToSole=true (ujung menyentuh sole plane di kartu, grip di wrist)`);
    }
  }

  // Jarak antar aktor.
  for (let i = 0; i < scene.actors.length; i++) for (let j = i + 1; j < scene.actors.length; j++) {
    const a = scene.actors[i], b = scene.actors[j];
    if (a.shot && b.shot && a.shot !== b.shot) continue;
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    const need = a.mode === "sleep_lying" || b.mode === "sleep_lying" ? 0.8
      : a.mode === "sit" || b.mode === "sit" ? 0.65 : 0.45;
    if (d < need)
      v.push(`[RELASI_ACTOR_DIST] ${a.id} x ${b.id} jarak ${f2(d)} < ${f2(need)} m (mode ${a.mode}/${b.mode})`);
  }

  // Prop di atas support: amplop/mesin jahit/buku di meja, ember di lantai.
  for (const p of scene.supportedProps ?? []) {
    const s = reg.get(p.supportId);
    if (!s) { v.push(`[RELASI_PROP_SUPPORT] ${p.id} supportId=${p.supportId} tidak terdaftar`); continue; }
    if (Math.abs(p.bottomY - topOf(s)) > 0.01)
      v.push(`[RELASI_PROP_FLOAT] ${p.id} (${p.kind}) bottomY=${f2(p.bottomY)} != topY ${s.id}=${f2(topOf(s))} (selisih ${f2(p.bottomY - topOf(s))} m) — melayang/tenggelam di support`);
    const hw = p.halfW ?? 0, hd = p.halfD ?? 0;
    if (p.x - hw < s.min[0] - 0.01 || p.x + hw > s.max[0] + 0.01 ||
        p.z - hd < s.min[2] - 0.01 || p.z + hd > s.max[2] + 0.01)
      v.push(`[RELASI_PROP_EDGE] ${p.id} footprint keluar dari support ${s.id} — separuh prop menggantung di udara`);
  }

  v.push(...reg.overlaps(
    (scene.supportedProps ?? []).map((p) => [p.id, p.supportId] as [string, string]),
  ));
  return v;
}

/** Helper staging: angka actorY/groundY yang BENAR untuk mode+support. */
export function stagingFor(
  mode: RelasiMode,
  opts: { groundY: number; support?: ColliderBox; scale?: number },
): { actorY: number; groundY: number } {
  const { groundY, support } = opts;
  if (mode === "sit" && support?.kind === "tikar")
    return { actorY: topOf(support), groundY: topOf(support) };
  if (mode === "sleep_lying" && support?.kind === "kasur")
    return { actorY: topOf(support), groundY };
  // stand/walk/sit_chair/sit-bale/kneel: sole di lantai scene.
  return { actorY: groundY, groundY };
}
