/**
 * Tipe publik sistem karakter ronde 3 (§2 PROMPT-RONDE3).
 * Satuan internal: 1 H (tinggi kepala) = 100 unit lokal.
 * Dewasa 6,7 H, anak 4,6 H. Leher terlihat 0,32–0,36 H.
 */

export type Angle = 'depan' | 'tiga-perempat' | 'samping' | 'belakang';

export type Expression =
  | 'netral'
  | 'senang'
  | 'sedih'
  | 'terkejut'
  | 'takut'
  | 'marah'
  | 'cinta'
  | 'ragu'
  | 'tegas';

export type PoseName =
  | 'berdiri'
  | 'jalan'
  | 'menenun'
  | 'berburu'
  | 'merantau'
  | 'melamar'
  | 'menunjuk'
  | 'memimpin'
  | 'kibas-kain'
  | 'menendang'
  | 'panik'
  | 'sedih'
  | 'marah'
  | 'berlutut'
  | 'duduk';

export type HandPose =
  | 'santai'
  | 'genggam'
  | 'tunjuk'
  | 'terbuka'
  | 'pegang-kain'
  | 'pegang-benda';

export interface Wind {
  /** -1 angin bertiup ke kiri layar, 1 ke kanan */
  dir: -1 | 1;
  /** 0..1 */
  strength: number;
}

/**
 * Cahaya adegan yang memengaruhi karakter (rim, warna bayangan/highlight).
 * Bentuk ini kompatibel struktural dengan ShotLight worker cahaya:
 * scene cukup meneruskan {keyDir, keyColor, rimColor, shadowColor, wind}.
 */
export interface CharacterLight {
  /** arah datang key light di layar: -1 dari kiri, 0 depan, 1 dari kanan */
  keyDir?: -1 | 0 | 1;
  /** warna key (highlight kulit/pakaian mengikuti ini) */
  keyColor?: string;
  /** warna rim light di sisi menghadap key */
  rimColor?: string;
  /** warna tint bayangan (bulan kebiruan, obor jingga, fajar merah-jingga) */
  shadowColor?: string;
  /** 0..1 kekuatan tint bayangan, default 0.35 */
  shadowStrength?: number;
  wind?: Wind;
}

export interface CharacterProps {
  pose?: PoseName;
  expression?: Expression;
  angle?: Angle;
  /** hadap kiri layar (default kanan) */
  flip?: boolean;
  /** tinggi total figur dalam px (default 900) */
  height?: number;
  /** frame eksplisit; default useCurrentFrame() */
  frame?: number;
  fps?: number;
  light?: CharacterLight;
  wind?: Wind;
  /** seed idle (kedip/napas) supaya antar tokoh tidak sinkron */
  seed?: number;
  /** 0..1 amplitudo gerak mulut bicara */
  talking?: number;
  /** matikan idle (napas/kedip/geser berat) */
  still?: boolean;
  /** kecepatan siklus jalan (langkah/detik) untuk pose jalan/merantau */
  walkSpeed?: number;
  /** selendang hijau daun di bahu (Dayang pertemuan 4A–5C) */
  selendang?: boolean;
  /** sarung poleng diselempangkan (Sangkuriang merantau/pulang) */
  sarung?: boolean;
  /** lengan pangsi digulung (Sangkuriang membangun) */
  sleevesRolled?: boolean;
  /** semua isi hitam (uji siluet §2.7) */
  silhouette?: boolean;
  /** bayangan kontak elips di bawah kaki (default true) */
  groundShadow?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export type TumangPose = 'duduk' | 'berdiri' | 'waspada' | 'jalan';
export interface TumangProps {
  pose?: TumangPose;
  flip?: boolean;
  /** tinggi ke puncak kepala px (default 420) */
  height?: number;
  frame?: number;
  fps?: number;
  light?: CharacterLight;
  wind?: Wind;
  seed?: number;
  silhouette?: boolean;
  groundShadow?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export type JinVariant = 1 | 2 | 3 | 4 | 5;
export type JinPose = 'angkut' | 'jalan' | 'berdiri' | 'buyat';
export interface JinProps {
  /** 1 tinggi ramping, 2 pendek gempal, 3 bertanduk kecil, 4 berekor, 5 membungkuk lengan panjang */
  variant?: JinVariant;
  pose?: JinPose;
  flip?: boolean;
  height?: number;
  frame?: number;
  fps?: number;
  light?: CharacterLight;
  wind?: Wind;
  seed?: number;
  /** 0..1 buyar jadi kabut/titik cahaya (fajar buatan) */
  dissolve?: number;
  silhouette?: boolean;
  groundShadow?: boolean;
  style?: React.CSSProperties;
  className?: string;
}
