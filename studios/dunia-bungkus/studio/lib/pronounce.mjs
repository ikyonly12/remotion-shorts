// Written Indonesian -> text the TTS reads correctly. The subtitle keeps the written token;
// only the voice gets the spoken form. Works per token so word timings can map back 1:1.
const ONES = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];

export function numberWords(n) {
  n = Math.floor(n);
  if (n < 0) return `minus ${numberWords(-n)}`;
  if (n <= 11) return ONES[n];
  if (n < 20) return `${ONES[n - 10]} belas`;
  if (n < 100) return `${ONES[Math.floor(n / 10)]} puluh${n % 10 ? " " + ONES[n % 10] : ""}`;
  if (n < 200) return `seratus${n % 100 ? " " + numberWords(n % 100) : ""}`;
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} ratus${n % 100 ? " " + numberWords(n % 100) : ""}`;
  if (n < 2000) return `seribu${n % 1000 ? " " + numberWords(n % 1000) : ""}`;
  if (n < 1e6) return `${numberWords(Math.floor(n / 1000))} ribu${n % 1000 ? " " + numberWords(n % 1000) : ""}`;
  if (n < 1e9) return `${numberWords(Math.floor(n / 1e6))} juta${n % 1e6 ? " " + numberWords(n % 1e6) : ""}`;
  return String(n);
}

const ABBR = { "jl.": "jalan", "no.": "nomor", "rt": "R T", "rw": "R W", "pak": "pak", "dr.": "dokter", "wib": "wib", "tv": "T V", "hp": "ha pe", "sd": "S D", "smp": "S M P" };

/** Split a written line into subtitle tokens (merging "Rp" + amount) with their spoken forms. */
export function tokenize(line) {
  const raw = line.trim().split(/\s+/);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    let w = raw[i];
    if (/^rp\.?$/i.test(w) && raw[i + 1] && /^[\d.,]+/.test(raw[i + 1])) {
      w = `${w} ${raw[i + 1]}`;
      i++;
    }
    out.push({ written: w, spoken: speak(w) });
  }
  return out;
}

function speak(tok) {
  const m = tok.match(/^(.*?)([.,!?;:…"')\]]*)$/);
  let core = m[1].replace(/^["'(\[]+/, "");
  const tail = m[2];
  const rp = core.match(/^rp\.?\s*([\d.]+)(?:,(\d+))?$/i);
  if (rp) return `${numberWords(Number(rp[1].replace(/\./g, "")))} rupiah${tail}`;
  const time = core.match(/^(\d{1,2})[.:](\d{2})$/);
  if (time) return `${numberWords(Number(time[1]))} lewat ${Number(time[2]) ? numberWords(Number(time[2])) : "nol"}${tail}`.replace("lewat nol", "").trim() + tail;
  if (/^\d+(\.\d{3})*$/.test(core)) return `${numberWords(Number(core.replace(/\./g, "")))}${tail}`;
  if (/^\d+$/.test(core)) return `${numberWords(Number(core))}${tail}`;
  const ordinal = core.match(/^ke-?(\d+)$/i);
  if (ordinal) return `ke${numberWords(Number(ordinal[1]))}${tail}`;
  const pct = core.match(/^(\d+)%$/);
  if (pct) return `${numberWords(Number(pct[1]))} persen${tail}`;
  const low = core.toLowerCase();
  if (ABBR[low]) return `${ABBR[low]}${tail}`;
  return tok;
}
