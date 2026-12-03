// LIP-SYNC TEST EPISODE (QA-only, NOT a shipped episode — delete after verification).
// Two real dialogue lines lifted verbatim from dangdut-tiga-kampung (words.json
// timestamps shifted by exactly -12.0 s to match the 12.0-21.0 s trim of its
// final voice.wav — no new TTS, no re-alignment, same verified timing source).
//   shot 1 (f0-149):   Pak RT solo — "Tenang, sound saya paling kencang se-RT!
//                      Bass-nya dijamin nendang sampai ke ujung gang!"
//   shot 2 (f150-269): Warga Sebelah solo — "Lho, kok dangdutnya kedengeran
//                      sampai sini? Ayo joget, gratis tidak usah kondangan!"
// Expected stills proof (see README.md): f88 mouth OPEN mid-word ("Bass-nya"),
// f16 mouth CLOSED in the pause after "Tenang,", f213 mouth OPEN mid-word
// ("joget,"), f269 mouth CLOSED after the last word.
import { FPS, ShotSpec } from "../../core/camera";
import { SpokenWord } from "../../core/toon";
import rawWords from "./voice/words.json";

export const TOTAL = 270; // 9.0 s @ 30 fps (trimmed voice.wav is 9.000 s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as SpokenWord[];
export { FPS };

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 150, light: "golden", scene: "lipsync_test", sunAz: -18, sunEl: 16, xfade: 0 },
  { id: 2, a: 150, b: 270, light: "golden", scene: "lipsync_test", sunAz: -18, sunEl: 16, xfade: 0 },
];
