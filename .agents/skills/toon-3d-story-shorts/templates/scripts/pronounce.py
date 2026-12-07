#!/usr/bin/env python3
"""Pronunciation layer for Indonesian TTS — what the ENGINE is sent vs what the SUBTITLES show.

Text-to-speech engines misread digits ("91.550" -> "sembilan satu titik lima lima nol"), "Rp500", acronyms ("RT") and
English terms ("loss aversion") spoken by an Indonesian voice. This module rewrites such tokens into how they are SPOKEN,
keeps a map back to the original tokens, and re-times the engine's word alignment onto the ORIGINAL words, so subtitles
and lip-sync keep the written form ("Rp500", "RT-nya") while the voice says "lima ratus rupiah", "er té-nya".

  python scripts/pronounce.py "Cabai Rp91.550 sekilo, kata RT-nya 50% naik."
  python scripts/pronounce.py --self-test

Lexicon: config/pronunciation.json (shared) + an optional per-episode `"pronounce": {"term": "spoken"}` in lines.json.
"""
from __future__ import annotations

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LEXICON_PATH = ROOT / "config" / "pronunciation.json"
_UNITS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"]
_PUNCT = ".,!?;:\"'()[]…“”‘’"


def terbilang(n: int) -> str:
    """Indonesian cardinal number in words (seratus, seribu, sebelas, dua belas, ... up to triliun)."""
    if n < 0:
        return "minus " + terbilang(-n)
    if n < 12:
        return _UNITS[n]
    if n < 20:
        return _UNITS[n - 10] + " belas"
    if n < 100:
        t, r = divmod(n, 10)
        return _UNITS[t] + " puluh" + (" " + _UNITS[r] if r else "")
    if n < 200:
        return "seratus" + (" " + terbilang(n - 100) if n > 100 else "")
    if n < 1000:
        h, r = divmod(n, 100)
        return _UNITS[h] + " ratus" + (" " + terbilang(r) if r else "")
    if n < 2000:
        return "seribu" + (" " + terbilang(n - 1000) if n > 1000 else "")
    for size, name in ((10**12, "triliun"), (10**9, "miliar"), (10**6, "juta"), (10**3, "ribu")):
        if n >= size:
            q, r = divmod(n, size)
            return terbilang(q) + " " + name + (" " + terbilang(r) if r else "")
    return " ".join(_UNITS[int(c)] for c in str(n))


def load_lexicon(extra: dict | None = None) -> dict:
    lex = json.loads(LEXICON_PATH.read_text(encoding="utf-8")) if LEXICON_PATH.exists() else {}
    terms = {k: v for k, v in lex.get("terms", {}).items()}
    terms.update(extra or {})
    return terms


def _split_punct(tok: str) -> tuple[str, str, str]:
    i, j = 0, len(tok)
    while i < j and tok[i] in _PUNCT:
        i += 1
    while j > i and tok[j - 1] in _PUNCT:
        j -= 1
    return tok[:i], tok[i:j], tok[j:]


def _number_words(core: str) -> str | None:
    m = re.fullmatch(r"(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(%)?", core)
    if not m:
        return None
    whole, frac, pct = m.groups()
    digits = whole.replace(".", "")
    if len(digits) > 1 and digits.startswith("0") and not frac:
        out = " ".join(_UNITS[int(c)] for c in digits)  # phone-like / zero-padded: digit by digit
    else:
        out = terbilang(int(digits))
    if frac:
        out += " koma " + " ".join(_UNITS[int(c)] for c in frac)
    if pct:
        out += " persen"
    return out


def convert(text: str, terms: dict | None = None) -> list[tuple[list[str], list[str]]]:
    """-> units [(source_tokens, spoken_words)] covering the whole text in order."""
    terms = terms if terms is not None else load_lexicon()
    toks = text.split()
    lower = {k.lower(): (k, v) for k, v in terms.items()}
    multi = sorted((k for k in terms if " " in k), key=lambda k: -len(k.split()))
    units: list[tuple[list[str], list[str]]] = []
    i = 0
    while i < len(toks):
        # multi-word phrases ("loss aversion"): match on cores, case-insensitive
        hit = None
        for key in multi:
            n = len(key.split())
            cores = [_split_punct(t)[1].lower() for t in toks[i:i + n]]
            if len(cores) == n and " ".join(cores) == key.lower():
                hit = (n, terms[key])
                break
        if hit:
            n, spoken = hit
            pre, _, _ = _split_punct(toks[i])
            _, _, post = _split_punct(toks[i + n - 1])
            sw = spoken.split()
            sw[0] = pre + sw[0]
            sw[-1] = sw[-1] + post
            units.append((toks[i:i + n], sw))
            i += n
            continue
        tok = toks[i]
        pre, core, post = _split_punct(tok)
        # "Rp 1.500" / "Rp1.500" -> "<number> rupiah"
        mrp = re.fullmatch(r"Rp\.?(\d[\d.,]*)", core)
        if core in ("Rp", "Rp.") and i + 1 < len(toks):
            npre, ncore, npost = _split_punct(toks[i + 1])
            nw = _number_words(ncore)
            if nw:
                sw = (pre + nw + " rupiah" + npost).split()
                units.append((toks[i:i + 2], sw))
                i += 2
                continue
        if mrp and _number_words(mrp.group(1)):
            units.append(([tok], (pre + _number_words(mrp.group(1)) + " rupiah" + post).split()))
            i += 1
            continue
        nw = _number_words(core)
        if nw:
            units.append(([tok], (pre + nw + post).split()))
            i += 1
            continue
        base, dash, suffix = core.partition("-")
        def lookup(word: str):
            if word in terms:
                return terms[word]
            hit_key, hit_val = lower.get(word.lower(), (None, None))
            # all-caps keys are acronyms: only an exact-case match counts ("RT" yes, "rt" no)
            return hit_val if hit_key is not None and hit_key != hit_key.upper() else None
        spoken = lookup(core)
        if spoken is None and dash and lookup(base):
            spoken = lookup(base) + dash + suffix
        if spoken:
            sw = (pre + spoken + post).split()
            units.append(([tok], sw))
        else:
            units.append(([tok], [tok]))
        i += 1
    return units


def spoken_text(units: list[tuple[list[str], list[str]]]) -> str:
    return " ".join(w for _, sw in units for w in sw)


def _is_tag_unit(src: list[str]) -> bool:
    # A [...] audio-tag token is its own unit in convert(); the tag's
    # characters are filtered out of the alignment before regroup
    # (_words_from_alignment / filter_alignment_tags), so it consumes no
    # alignment token and emits no word.
    return len(src) == 1 and bool(re.fullmatch(r"\[[^\]]*\]", src[0]))


def regroup(units: list[tuple[list[str], list[str]]], aligned: list[dict]) -> list[dict]:
    """Map the engine's aligned SPOKEN words back onto the ORIGINAL words (same count in == same count out per unit).
    If the alignment word count differs from what we sent, return it untouched (never invent timings).
    Tag units are skipped: the alignment reaching here has tags filtered out, so counting them in `need`
    used to count-mismatch on every tagged line — invisible when spoken == written, but on a tagged line
    with a pronunciation expansion (L7 tiba-tiba-desember: "[laughs] Pak RT ..." -> "er té") the spoken
    tokens leaked into words.json as "er"/"té" instead of regrouping to the written "RT"."""
    need = sum(len(sw) for src, sw in units if not _is_tag_unit(src))
    if len(aligned) != need:
        return aligned
    out, k = [], 0
    for src, sw in units:
        if _is_tag_unit(src):
            continue
        chunk = aligned[k:k + len(sw)]
        k += len(sw)
        s, e = float(chunk[0]["s"]), float(chunk[-1]["e"])
        if len(src) == 1:
            out.append({"word": src[0], "s": s, "e": e})
        else:
            step = (e - s) / len(src)
            for j, t in enumerate(src):
                out.append({"word": t, "s": s + j * step, "e": s + (j + 1) * step})
    return out


def unknown_tokens(text: str, terms: dict | None = None) -> list[str]:
    """ALL-CAPS tokens (2+ letters) that the lexicon does not cover: the engine will guess how to say them."""
    terms = terms if terms is not None else load_lexicon()
    known = {k.lower() for k in terms}
    out = []
    for t in text.split():
        core = _split_punct(t)[1].split("-")[0]
        if len(core) >= 2 and core.isalpha() and core.isupper() and core.lower() not in known and core != "Rp":
            out.append(core)
    return sorted(set(out))


def self_test() -> int:
    t = {"RT": "er té", "RW": "er wé", "loss aversion": "los aversyen", "TV": "té vé"}
    cases = {
        "500": "lima ratus", "1500": "seribu lima ratus", "91.550": "sembilan puluh satu ribu lima ratus lima puluh", "17": "tujuh belas",
        "100": "seratus", "2024": "dua ribu dua puluh empat", "1000000": "satu juta", "0812": "nol delapan satu dua", "3,5": "tiga koma lima",
        "50%": "lima puluh persen", "11": "sebelas", "12": "dua belas", "101": "seratus satu", "2000": "dua ribu",
    }
    for src, want in cases.items():
        got = _number_words(src)
        assert got == want, (src, got, want)

    def say(s):
        return spoken_text(convert(s, t))
    assert say("Harga Rp1.500, naik!") == "Harga seribu lima ratus rupiah, naik!", say("Harga Rp1.500, naik!")
    assert say("Rp 500 saja") == "lima ratus rupiah saja"
    assert say("kata RT-nya") == "kata er té-nya", say("kata RT-nya")
    assert say("Para ilmuwan menyebutnya loss aversion.") == "Para ilmuwan menyebutnya los aversyen."
    assert say("Loss aversion, katanya") == "los aversyen, katanya"
    assert say("cabai 91.550 sekilo") == "cabai sembilan puluh satu ribu lima ratus lima puluh sekilo"
    assert say("Pak RW") == "Pak er wé" and say("rt") == "rt", "acronym keys are case-sensitive: lowercase 'rt' is left alone"
    assert say("tidak ada angka") == "tidak ada angka"
    # regroup: written form + original tokens survive, timings come from the spoken words
    units = convert("Cabai Rp1.500 naik", t)
    sw = spoken_text(units).split()
    aligned = [{"word": w, "s": i * 0.3, "e": i * 0.3 + 0.25} for i, w in enumerate(sw)]
    back = regroup(units, aligned)
    assert [w["word"] for w in back] == ["Cabai", "Rp1.500", "naik"], back
    assert back[1]["s"] == 0.3 and back[1]["e"] == (len(sw) - 2) * 0.3 + 0.25, back
    units2 = convert("itu loss aversion lho", t)
    sw2 = spoken_text(units2).split()
    back2 = regroup(units2, [{"word": w, "s": i * 0.2, "e": i * 0.2 + 0.18} for i, w in enumerate(sw2)])
    assert [w["word"] for w in back2] == ["itu", "loss", "aversion", "lho"] and back2[1]["e"] <= back2[2]["s"] + 1e-9, back2
    assert regroup(units, aligned[:-1]) == aligned[:-1], "count mismatch -> untouched, never invented"
    # tagged line + acronym expansion: the tag consumes no alignment token
    # (alignment has tags filtered out), so RT still regroups to one word.
    # (L7 tiba-tiba-desember: "[laughs] Pak RT nulis lagi" used to leak "er"/"té".)
    units3 = convert("[laughs] Pak RT nulis lagi", t)
    sw3 = [w for w in spoken_text(units3).split() if not w.startswith("[")]
    back3 = regroup(units3, [{"word": w, "s": i * 0.2, "e": i * 0.2 + 0.18} for i, w in enumerate(sw3)])
    assert [w["word"] for w in back3] == ["Pak", "RT", "nulis", "lagi"], back3
    assert back3[1]["s"] == 0.2 and abs(back3[1]["e"] - 0.58) < 1e-9, back3  # RT spans er + té
    unfiltered = [{"word": w, "s": i * 0.2, "e": i * 0.2 + 0.18} for i, w in enumerate(spoken_text(units3).split())]
    assert regroup(units3, unfiltered) == unfiltered, "unfiltered alignment (tag present) still fails closed, untouched"
    assert unknown_tokens("Pak RT dan BPJS di ATM", t) == ["ATM", "BPJS"]
    lex = load_lexicon()
    assert "RT" in lex and "loss aversion" in lex, "shipped lexicon must cover the basics"
    print("[PRONOUNCE SELF-TEST PASS] terbilang, Rp/percent/decimal/phone numbers, acronym + suffix, multi-word terms, regroup to written form, count-mismatch safety, unknown-acronym detection.")
    return 0


def main(argv: list[str]) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--self-test":
        return self_test()
    units = convert(" ".join(argv))
    print(spoken_text(units))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
