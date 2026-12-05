// Encrypted credential vault. The caller injects encrypt/decrypt (Electron safeStorage = Windows DPAPI, tied to the
// current Windows user). If the vault file exists but cannot be decrypted we THROW and never overwrite it:
// silently starting empty would destroy the saved accounts the next time anything is saved.
import fs from "node:fs";
import path from "node:path";

const EMPTY = () => ({ v: 1, creds: {}, tokens: {} });

export class Vault {
  /** @param {{file:string, encrypt:(s:string)=>Buffer, decrypt:(b:Buffer)=>string}} o */
  constructor({ file, encrypt, decrypt }) {
    this.file = file;
    this.encrypt = encrypt;
    this.decrypt = decrypt;
    this.data = null;
    this.error = null;
  }

  load() {
    if (this.data) return this.data;
    if (!fs.existsSync(this.file)) { this.data = EMPTY(); return this.data; }
    try {
      const parsed = JSON.parse(this.decrypt(fs.readFileSync(this.file)));
      this.data = { ...EMPTY(), ...parsed, creds: { ...parsed.creds }, tokens: { ...parsed.tokens } };
      this.error = null;
      return this.data;
    } catch (e) {
      this.error = `[VAULT_UNREADABLE] ${this.file} cannot be decrypted (${e.message}). It was probably created by another Windows user or machine. Delete it to start over — saved credentials will be lost.`;
      throw new Error(this.error);
    }
  }

  status() {
    try { this.load(); return { ok: true, error: null }; } catch (e) { return { ok: false, error: e.message }; }
  }

  save() {
    const blob = this.encrypt(JSON.stringify(this.data));
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, blob);
    fs.renameSync(tmp, this.file);
  }

  has(key) { return Boolean(this.load().creds[key]); }
  get(key) { return this.load().creds[key]; }
  set(key, value) { this.load().creds[key] = value; this.save(); }
  delete(keys) { const c = this.load().creds; for (const k of [].concat(keys)) delete c[k]; this.save(); }
  /** Copy of all credentials as an env-style object (what the platform adapters read). */
  env() { return { ...this.load().creds }; }

  /** Small get/set store the TikTok adapter uses for rotating refresh tokens. */
  get tokenStore() {
    return {
      get: (k) => this.load().tokens[k],
      set: (k, v) => { this.load().tokens[k] = v; this.save(); },
    };
  }
}
