// `node studio.mjs publish-kit [--arc <id> --episode <N>]`
// Writes publish.md next to the episode: title, caption, pinned comment and hashtags. The A/B vote only works
// when viewers know HOW to vote, so the pinned comment is generated from the episode's own decision.
import fs from "node:fs";
import path from "node:path";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { loadArc, loadBible, loadEpisode } from "../lib/content.mjs";
import { resolveUnit } from "../lib/ops.mjs";
import { findEpisode, epFiles } from "../lib/storyboard.mjs";

export function publishKit(argv) {
  const args = parseArgs(argv);
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("KIT_NONE", r.error, r.fix);
  const arc = loadArc(r.arc);
  const ep = findEpisode(r.arc, r.n);
  const e = ep ? loadEpisode(ep) : null;
  if (!e) die("KIT_NO_EPISODE", `${r.arc} ep ${r.n} has no episode.json`, "finish the script stage first");
  const lead = loadBible(arc.lead)?.display_name ?? arc.lead;
  const days = arc.episodes_planned;
  const tag = (s) => `#${s.replace(/[^a-zA-Z0-9]/g, "")}`;
  const base = ["ceritakecil", "shortsindonesia", "duniabungkus", tag(lead).slice(1), "kisahkeluarga"];
  const tags = [...new Set(base)].map((t) => (t.startsWith("#") ? t : `#${t}`));
  const L = [];
  L.push(`# Publish kit: ${arc.title}, hari ${e.number}/${days}`);
  L.push("", "## Title", `${e.title} | ${lead} hari ${e.number}/${days}`);
  if (e.ending?.type === "choice") {
    const d = e.ending.decision;
    L.push("", "## Caption", `${arc.premise.split(". ")[0]}.`, "", `${d.question}`, `A. ${d.options[0].label}`, `B. ${d.options[1].label}`, "", "Tulis A atau B di komentar. Pilihan terbanyak dijalankan besok.");
    L.push("", "## Pinned comment (post and pin it right after publishing)", `${d.question}\n🅰️ ${d.options[0].label}\n🅱️ ${d.options[1].label}\n\nBalas dengan satu huruf: A atau B. Satu akun, satu suara. Hasilnya kita lihat di video berikutnya.`);
    L.push("", "## Vote counting", `Next model: \`node studio.mjs vote --arc ${r.arc} --comments <export-of-comments> \` (default if tie or no votes: ${d.default}).`);
  } else {
    L.push("", "## Caption", `${e.ending.finale.choices_recap}`, "", `${e.ending.finale.next_teaser}`);
    L.push("", "## Pinned comment", `Terima kasih sudah ikut memilih sepanjang ${days} hari. ${e.ending.finale.next_teaser}`);
  }
  L.push("", "## Hashtags", tags.join(" "));
  L.push("", "## Cover frame", "Use the first shot (it carries the hook card). Export it from the cloud render at 0.5 s, not from the previz.");
  const f = path.join(epFiles(ep).dir, "publish.md");
  fs.writeFileSync(f, L.join("\n") + "\n");
  console.log(`✓ ${path.relative(process.cwd(), f)}`);
  return true;
}
