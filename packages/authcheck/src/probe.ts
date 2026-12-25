// Directory probe — a command in the memory-authcheck container, read only:
//   docker compose exec authcheck node_modules/.bin/tsx packages/authcheck/src/probe.ts --json [--account <sAMAccountName>]
// Settings "Login and LDAP" and edge.* — the service's (DB memory_control under role memory_authcheck, the settings key
// and role password from the service credentials dir), the channel — by the mode rule. Output — JSON (--json) or a text
// summary; no passwords, keys or people's names in the output. Checks — ad/probe.ts. The service is not touched.
// Exit: 0 — the probe passed (part outcomes in the output); 78 — no credentials dir, role password or instance;
// 75 — database unavailable; 64 — bad arguments.
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { pgTls, PgTlsConfigError, logText, TOOL_POOLS } from "@memory/shared";
import { readServiceEnv, type ServiceEnv } from "@memory/shared/service-env";
import type { LdapTransport } from "@memory/shared/ldap";
import { runDirectoryProbe, type ProbeReport } from "./ad/probe.ts";
import { readCredentials } from "./credentials.ts";
import { EX_CONFIG, EX_TEMPFAIL, resolveInstance } from "./index.ts";
import { makeLogger, type LogSink } from "./log.ts";
import { AuthcheckSettings } from "./settings.ts";

export const EX_USAGE = 64;
const USAGE = "directory probe: probe.ts [--json] [--account <sAMAccountName>]";

export interface ProbeArgs { json: boolean; account: string | null }
export function parseProbeArgs(argv: readonly string[]): ProbeArgs | null {
  const out: ProbeArgs = { json: false, account: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--json") out.json = true;
    else if (a === "--account") {
      const v = argv[++i];
      if (!v || !/^[A-Za-z0-9._-]{1,64}$/.test(v)) return null;          // sAMAccountName, no domain; else refused
      out.account = v;
    } else return null;
  }
  return out;
}

export interface ProbeDeps {
  credentialsDirectory?: string | null;
  env?: ServiceEnv;
  database?: string;
  transport?: LdapTransport;
  plainPortOf?: (host: string) => number;
  /** where to write output and log (checks); default stdout and stderr */
  out?: (text: string) => void;
  log?: LogSink;
}

export async function probeMain(argv: readonly string[], deps: ProbeDeps = {}): Promise<number> {
  const out = deps.out ?? ((t: string) => { process.stdout.write(`${t}\n`); });
  const log = makeLogger(deps.log ?? ((l) => { process.stderr.write(`${l}\n`); }));
  const args = parseProbeArgs(argv);
  if (!args) { out(USAGE); return EX_USAGE; }
  const credsDir = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : process.env.CREDENTIALS_DIRECTORY ?? null;
  if (!credsDir || !credsDir.trim()) { log.error("credentials_missing"); return EX_CONFIG; }
  const creds = readCredentials(credsDir.trim());
  if (!creds.pgPassword) { log.error("credentials_missing", { what: "pg_password" }); return EX_CONFIG; }
  const env = deps.env ?? readServiceEnv();
  let ssl;
  try { ssl = pgTls(); }
  catch (e) {
    if (e instanceof PgTlsConfigError) { log.error("pg_tls_invalid", { reason: logText(e, "message") }); return EX_CONFIG; }
    throw e;
  }
  const pool = new pg.Pool({
    host: env.pgHost, port: env.pgPort, database: deps.database ?? "memory_control", user: "memory_authcheck", password: creds.pgPassword,
    max: TOOL_POOLS.authcheck_probe, application_name: "memory-authcheck-probe",
    ssl,
  });
  pool.on("error", () => undefined);
  try {
    const settings = await (async () => {
      const instanceId = await resolveInstance(pool, env.instanceId);
      if (!instanceId) return null;
      const s = new AuthcheckSettings(pool, instanceId, creds.settingsKeys, log);
      await s.load();
      return s;
    })().catch((e: unknown) => { log.error("db_unavailable", { sqlstate: (e as { code?: string }).code ?? null }); return undefined; });
    if (settings === undefined) return EX_TEMPFAIL;
    if (settings === null) { log.error("instance_unknown"); return EX_CONFIG; }
    const edge = settings.edge();
    const report: ProbeReport = await runDirectoryProbe(settings.ldap(), {
      adPdc: edge.ad_pdc, loginGroups: edge.login_groups, account: args.account, transport: deps.transport, plainPortOf: deps.plainPortOf,
    });
    out(args.json ? JSON.stringify(report, null, 2) : report.summary.join("\n"));
    return 0;
  } finally {
    await pool.end().catch(() => undefined);
  }
}

function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  try { return pathToFileURL(realpathSync(argv1)).href === metaUrl; } catch { return false; }
}

if (isMainModule(import.meta.url)) {
  probeMain(process.argv.slice(2)).then((code) => { process.exitCode = code; }, () => { process.exitCode = 1; });
}
