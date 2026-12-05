// Tiny argument parser shared by every command: `--key value`, `--flag`, positionals.
// Returns { _: [positionals], key: value, flag: true }. No dependency, no surprises.
export function parseArgs(argv, flags = []) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      if (flags.includes(key) || i + 1 >= argv.length || argv[i + 1].startsWith("--")) out[key] = true;
      else out[key] = argv[++i];
    } else out._.push(a);
  }
  return out;
}

/** The model/agent identity: --holder, else the STUDIO_HOLDER environment variable. */
export const holderOf = (args) => (typeof args.holder === "string" ? args.holder : process.env.STUDIO_HOLDER || null);
