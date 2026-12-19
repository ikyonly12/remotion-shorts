/** Palet tokoh dari Production Bible §4 (kulit sawo matang, pakaian Sunda). */
import {mix, shade} from './util';

export interface CharPalette {
  skin: string;
  skinLight: string;
  skinShadow: string; // hangat jenuh, bukan abu
  hair: string;
  hairSheen: string;
  clothMain: string;
  clothLight: string;
  clothShadow: string;
  clothAccent: string;
  gold: string;
}

export const DAYANG_PALETTE: CharPalette = {
  skin: '#B87A52', skinLight: '#D29A6E', skinShadow: '#8A5636',
  hair: '#1E1712', hairSheen: '#4A3626',
  clothMain: '#E8DCC2', clothLight: '#F6EED8', clothShadow: '#C4B28E',
  clothAccent: '#2E4057', gold: '#C9A227',
};

export const SANGKURIANG_PALETTE: CharPalette = {
  skin: '#9C5F3B', skinLight: '#BC7F52', skinShadow: '#6F4028',
  hair: '#1B130E', hairSheen: '#42301F',
  clothMain: '#2E3238', clothLight: '#3E434B', clothShadow: '#1F2226',
  clothAccent: '#7A4E2C', gold: '#C9A227',
};

export const ANAK_PALETTE: CharPalette = {
  skin: '#A96B44', skinLight: '#C78C5E', skinShadow: '#7A4A2C',
  hair: '#1B130E', hairSheen: '#42301F',
  clothMain: '#5A4632', clothLight: '#755C42', clothShadow: '#3E2F20',
  clothAccent: '#8A5A33', gold: '#C9A227',
};

export const SILHOUETTE_PALETTE: CharPalette = {
  skin: '#161210', skinLight: '#161210', skinShadow: '#161210',
  hair: '#161210', hairSheen: '#161210',
  clothMain: '#161210', clothLight: '#161210', clothShadow: '#161210',
  clothAccent: '#161210', gold: '#161210',
};

/** Warna bayangan kulit mengikuti cahaya adegan (tetap hangat di dasarnya). */
export const tintedShadow = (base: string, shadowColor: string, strength: number) =>
  mix(base, shadowColor, strength * 0.38);

export const tintedLight = (base: string, keyColor: string) => mix(shade(base, 0.08), keyColor, 0.22);
