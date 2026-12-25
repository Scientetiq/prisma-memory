// Re-encryption of second-factor secrets — run by the operator after a key rotation. It runs
// as role memory_authcheck with the service's credentials directory (role password, keys mfa-key-<v> and
// mfa-recovery-key-<v>). By default a dry run (--dry-run): counts only; writing is --apply.
//   tsx packages/authcheck/src/cli/rekey.ts [--dry-run | --apply] [--batch N]
// Output: one JSON line of numbers (rekey.ts, RekeyReport) to stdout; messages to stderr, no key values.
// Exit codes: 0 — done, no errors; 1 — some rows did not open or are newer than the current key; 64 — wrong
// arguments; 78 — no directory, role password or keys (fix the setup); 75 — DB unreachable.
// Writing (--apply) moves rows to the current key of the directory. The memory-authcheck service must by then be
// restarted with it: else code checks of re-encrypted people answer try later, and its
// log has factor_key_ahead. The program cannot learn which key the running service holds — it reminds of this.
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { pgTls, PgTlsConfigError, TOOL_POOLS } from "@memory/shared";
import { credentialsDir } from "@memory/shared/credentials";
import { readServiceEnv, type ServiceEnv } from "@memory/shared/service-env";
import { readCredentials } from "../credentials.ts";
import { FactorKeyMissing, keysSummary, loadMfaKeys, MFA_KEY_PREFIX, type MfaKeys } from "../factor/keys.ts";
import { rekeyFactors } from "../factor/rekey.ts";

export const EX_USAGE = 64, EX_TEMPFAIL = 75, EX_CONFIG = 78;
const NET_ERRORS = new Set(["ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "ETIMEDOUT", "EAI_AGAIN", "EHOSTUNREACH"]);

export interface RekeyArgs { apply: boolean; batch: number }

/** Parse arguments; wrong ones — null. */
export function parseRekeyArgs(argv: readonly string[]): RekeyArgs | null {
  const out: RekeyArgs = { apply: false, batch: 100 };
  let mode: "dry" | "apply" | null = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--dry-run" || a === "--apply") {
      const m = a === "--apply" ? "apply" : "dry";
      if (mode && mode !== m) return null;
      mode = m;
    } else if (a === "--batch" || a.startsWith("--batch=")) {
      const v = a === "--batch" ? argv[++i] : a.slice("--batch=".length);
      if (!v || !/^[0-9]{1,5}$/.test(v) || Number(v) < 1 || Number(v) > 10_000) return null;
      out.batch = Number(v);
    } else {
      return null;
    }
  }
  out.apply = mode === "apply";
  return out;
}

export interface RekeyMainDeps {
  /** optional ready pool; else role memory_authcheck at PG_HOST/PG_PORT, password from the credentials directory */
  pool?: Pick<pg.Pool, "query" | "end">;
  env?: ServiceEnv;
  keys?: MfaKeys;
  out?: (line: string) => void;
  err?: (line: string) => void;
}

export async function rekeyMain(argv: readonly string[], deps: RekeyMainDeps = {}): Promise<number> {
  const out = deps.out ?? ((l) => process.stdout.write(l + "\n"));
  const err = deps.err ?? ((l) => process.stderr.write(l + "\n"));
  const args = parseRekeyArgs(argv);
  if (!args) {
    err("rekey: options — [--dry-run | --apply] [--batch N], N from 1 to 10000");
    return EX_USAGE;
  }
  const keys = deps.keys ?? loadMfaKeys();
  if (keys.bad.length) {
    err(`rekey: key files not understood: ${keys.bad.join(", ")} (32 bytes needed: raw, base64 or hex)`);
    return EX_CONFIG;
  }
  if (keys.unversioned?.length) {
    err(`rekey: files without a version number are not read: ${keys.unversioned.join(", ")} — ${MFA_KEY_PREFIX}<v> is needed (for example, ${MFA_KEY_PREFIX}1)`);
  }
  if (keys.secret.current === null) {
    err(`rekey: no ${MFA_KEY_PREFIX}<v> key in the service credentials directory — put the new key next to the old one and run again`);
    return EX_CONFIG;
  }
  let pool = deps.pool;
  let own: pg.Pool | null = null;
  if (!pool) {
    const dir = credentialsDir();
    if (!dir) { err("rekey: no credentials directory (CREDENTIALS_DIRECTORY) — run it the same way as the memory-authcheck service"); return EX_CONFIG; }
    const password = readCredentials(dir).pgPassword;
    if (!password) { err("rekey: no password of the memory_authcheck role (pg-memory_authcheck) in the credentials directory"); return EX_CONFIG; }
    const env = deps.env ?? readServiceEnv();
    let ssl;
    try { ssl = pgTls(); }
    catch (e) {
      if (e instanceof PgTlsConfigError) { err(`rekey: ${e.message}`); return EX_CONFIG; }
      throw e;
    }
    own = new pg.Pool({ host: env.pgHost, port: env.pgPort, database: "memory_control", user: "memory_authcheck", password, max: TOOL_POOLS.authcheck_rekey,
      application_name: "memory-authcheck-rekey", ssl });
    own.on("error", () => undefined);
    pool = own;
  }
  try {
    err(`rekey: ${args.apply ? "write" : "dry run"}; keys: ${JSON.stringify(keysSummary(keys))}`);
    if (args.apply) {
      err(`rekey: rows move to ${MFA_KEY_PREFIX}${keys.secret.current}; the memory-authcheck service must already be restarted with this key`
        + " (docs/external-server.md, \"Rotation\"), otherwise"
        + " code checks answer \"try again later\" (factor_key_ahead in its log)");
    }
    const report = await rekeyFactors(pool, keys, { dryRun: !args.apply, batch: args.batch });
    out(JSON.stringify(report));
    return report.errors || report.ahead ? 1 : 0;
  } catch (e) {
    if (e instanceof FactorKeyMissing) { err(`rekey: ${e.message}`); return EX_CONFIG; }
    const code = String((e as { code?: unknown }).code ?? "");
    if (NET_ERRORS.has(code) || /^(08|53|57P)/.test(code)) {
      err(`rekey: database unavailable (${code})`);
      return EX_TEMPFAIL;
    }
    // the DB error text is not printed (it can hold values); only SQLSTATE
    err(`rekey: error${/^[0-9A-Z]{5}$/.test(code) ? ` database ${code}` : ""} — run interrupted, a new run continues from the same place`);
    return 1;
  } finally {
    await own?.end().catch(() => undefined);
  }
}

/** This module runs as a program (Node loads the main module by its real path — compared the same way). */
function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  try {
    return pathToFileURL(realpathSync(argv1)).href === metaUrl;
  } catch {
    return false;
  }
}

if (isMainModule(import.meta.url)) {
  rekeyMain(process.argv.slice(2)).then((code) => { process.exitCode = code; }, () => { process.exitCode = 1; });
}
