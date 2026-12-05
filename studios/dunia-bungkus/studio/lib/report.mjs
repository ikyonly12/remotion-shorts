// One output format for every gate and command, so any model can parse it:
//   [GATE <name>] PASS | FAIL (<n> problems)
//     ✗ [<CODE>] <where>: <what is wrong>
//       FIX: <the exact thing to do>
export class Report {
  constructor(gate) {
    this.gate = gate;
    this.errors = [];
    this.warnings = [];
  }
  fail(code, where, what, fix) {
    this.errors.push({ code, where, what, fix });
    return this;
  }
  warn(code, where, what, fix) {
    this.warnings.push({ code, where, what, fix });
    return this;
  }
  get ok() {
    return this.errors.length === 0;
  }
  print() {
    const head = this.ok ? "PASS" : `FAIL (${this.errors.length} problem${this.errors.length === 1 ? "" : "s"})`;
    console.log(`[GATE ${this.gate}] ${head}`);
    for (const e of this.errors) {
      console.log(`  ✗ [${e.code}] ${e.where}: ${e.what}`);
      if (e.fix) console.log(`    FIX: ${e.fix}`);
    }
    for (const w of this.warnings) {
      console.log(`  ! [${w.code}] ${w.where}: ${w.what}`);
      if (w.fix) console.log(`    HINT: ${w.fix}`);
    }
    return this.ok;
  }
}

export const die = (code, what, fix) => {
  console.log(`✗ [${code}] ${what}`);
  if (fix) console.log(`  FIX: ${fix}`);
  process.exit(1);
};

export const step = (title, lines = []) => {
  console.log(`\n=== ${title} ===`);
  for (const l of lines) console.log(l);
};
