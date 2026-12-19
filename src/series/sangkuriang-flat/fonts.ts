import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/**
 * Font serif lokal (OFL, di public/fonts/):
 * - Playfair Display (variable) — judul display
 * - EB Garamond (variable) — subtitle & label
 * Dimuat sekali di Root; render ditahan sampai font siap supaya tidak ada
 * frame dengan font fallback.
 */
const FACES: Array<{family: string; file: string; weight: string; style: string}> = [
  {family: 'Playfair Display', file: 'fonts/PlayfairDisplay.woff2', weight: '400 900', style: 'normal'},
  {family: 'Playfair Display', file: 'fonts/PlayfairDisplay-Italic.woff2', weight: '400 900', style: 'italic'},
  {family: 'EB Garamond', file: 'fonts/EBGaramond.woff2', weight: '400 800', style: 'normal'},
  {family: 'EB Garamond', file: 'fonts/EBGaramond-Italic.woff2', weight: '400 800', style: 'italic'},
];

let started = false;

export const useLoadFonts = (): void => {
  const [handle] = useState(() => delayRender('Memuat font serif lokal'));

  useEffect(() => {
    if (started) {
      continueRender(handle);
      return;
    }
    started = true;
    Promise.all(
      FACES.map(async ({family, file, weight, style}) => {
        const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {
          weight,
          style,
        });
        await face.load();
        document.fonts.add(face);
      }),
    )
      .then(() => continueRender(handle))
      .catch((err) => {
        // Jangan gantung render selamanya bila font gagal — fallback serif sistem.
        console.error('Gagal memuat font lokal, pakai fallback:', err);
        continueRender(handle);
      });
  }, [handle]);
};
