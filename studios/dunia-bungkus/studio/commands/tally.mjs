// `node studio.mjs tally <comments file> --default <A|B> [--episode N]`
// Counts the viewers' A/B choice. Input: a JSON array of {"author","text"} (or plain
// strings), or a .txt file with "author<TAB>text" / "text" per line. Read-only: it never
// talks to YouTube. One vote per account (its first A/B vote); comments without a clear A
// or B are ignored. Prints the `previous_decision` block for the next episode.
import fs from "node:fs";
import { winner } from "../gates/story-format.mjs";

// counted: "A", "b!", "#A", "pilih B", "opsi a", "B aja", "A, karena ..."
// not counted: the word "a" inside a sentence ("a lot"), anything without a clear A/B
const SHORT_RE = /^\s*#?([AB])\s*[.!?]*\s*$/i;
const KEYWORD_RE = /(?:pilih(?:an)?|opsi|option|jawab(?:an)?|vote)\s*:?\s*#?([AB])\b/i;
const LEAD_RE = /^\s*#?([AB])(?:[\s,.!:;-]|$)/; // uppercase only

export function voteOf(text) {
  const t = String(text || "");
  const m = SHORT_RE.exec(t) || KEYWORD_RE.exec(t) || LEAD_RE.exec(t);
  return m ? m[1].toUpperCase() : null;
}

export function readComments(file) {
  const raw = fs.readFileSync(file, "utf8");
  if (file.endsWith(".json")) {
    return JSON.parse(raw).map((c, i) => (typeof c === "string" ? { author: `#${i}`, text: c } : { author: c.author ?? `#${i}`, text: c.text ?? "" }));
  }
  return raw.split(/\r?\n/).filter(Boolean).map((l, i) => {
    const [a, ...rest] = l.split("\t");
    return rest.length ? { author: a, text: rest.join("\t") } : { author: `#${i}`, text: l };
  });
}

export function tally(args) {
  const file = args.find((a) => !a.startsWith("--"));
  const opt = (k) => {
    const i = args.indexOf(k);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const def = (opt("--default") || "").toUpperCase();
  if (!file || !fs.existsSync(file) || !["A", "B"].includes(def)) {
    console.log("✗ [TALLY_USAGE] node studio.mjs tally <comments.json|.txt> --default <A|B> [--episode N]");
    console.log("  FIX: --default is the ending.decision.default of the episode the comments belong to");
    return false;
  }
  const seen = new Set();
  const votes = { A: 0, B: 0 };
  let ignored = 0;
  for (const c of readComments(file)) {
    const v = voteOf(c.text);
    if (!v || seen.has(c.author)) {
      ignored++;
      continue;
    }
    seen.add(c.author);
    votes[v]++;
  }
  const w = winner(votes, def);
  const block = { episode: Number(opt("--episode") || 0) || "<N of the episode that asked>", chosen: w.chosen, votes, source: w.source };
  console.log(`votes A ${votes.A} · B ${votes.B} · ignored ${ignored} (no clear A/B or a repeat voter)`);
  console.log(`winner: ${w.chosen}${w.source === "default" ? " (tie/no votes -> default)" : ""}`);
  console.log("paste into the next episode.json:");
  console.log(JSON.stringify({ previous_decision: block }, null, 2));
  return true;
}
