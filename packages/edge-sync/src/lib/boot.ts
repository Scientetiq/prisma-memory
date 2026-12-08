// Common start of exporter, intake, reconciler: credentials directory → start settings file → edge anchors →
// the password of its own role. Any refusal: a log line with a code and exit 78 (EX_CONFIG: the unit does not loop).
// Dark start: the service comes up and waits until export is enabled in the panel (edge.export_enabled) and the bridge
// address is set (edge.bridge_url); until then it writes nothing but the heartbeat.
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { anchorPaths, loadInnerAnchors, type InnerAnchors } from "./anchors.ts";
import { Bridge, httpTransport, replyInvalidAlert, type ReplyInvalidWrite } from "./bridge-client.ts";
import { loadConfig, parseArgs, type SyncConfig } from "./config.ts";
import { CRED, CredentialMissing, credentialsDirectory, readCredBytes, readCredOptional, readCredText } from "./creds.ts";
import { makeLog, type Log, type LogSink } from "./log.ts";

/** EX_CONFIG (sysexits.h): the unit is not restarted in a loop. */
export const EX_CONFIG = 78;

export interface BootDeps {
  argv?: readonly string[];
  /** undefined: from the environment; null: no directory */
  credentialsDirectory?: string | null;
  log?: LogSink;
}

export interface Booted {
  proc: string;
  log: Log;
  config: SyncConfig;
  credsDir: string;
  anchors: InnerAnchors;
  password: string;
  rest: string[];
  /** The bridge at the settings address; https with mTLS from the credentials directory, fingerprints from anchors. */
  makeBridge(url: string): Bridge;
  /** Where to log the relay_edge_reply_invalid alarm (a service with the memory_audit right: intake, reconciler). */
  onReplyInvalid(write: ReplyInvalidWrite): void;
}

export type BootResult = { ok: true; boot: Booted } | { ok: false; exitCode: number };

export function boot(proc: string, role: string, deps: BootDeps = {}): BootResult {
  const log = makeLog(proc, deps.log);
  const credsDir = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : credentialsDirectory();
  if (!credsDir) {
    log("error", "credentials_missing");
    return { ok: false, exitCode: EX_CONFIG };
  }
  const args = parseArgs(deps.argv ?? process.argv.slice(2));
  const cfg = loadConfig(args.config);
  if (!cfg.ok) {
    log("error", "config_invalid", { process: proc, problem: cfg.problem });
    return { ok: false, exitCode: EX_CONFIG };
  }
  const a = loadInnerAnchors(anchorPaths(cfg.config.anchors, proc));
  if (!a.ok) {
    log("error", a.code, { kind: "edge" });
    return { ok: false, exitCode: EX_CONFIG };
  }
  log("info", "anchors_accepted", { kind: "edge", serial: a.anchors.serial, signers: a.signers });
  let password: string;
  try {
    password = readCredText(credsDir, CRED.pg(role));
  } catch (e) {
    log("error", "credentials_missing", { file: e instanceof CredentialMissing ? e.file : "pg" });
    return { ok: false, exitCode: EX_CONFIG };
  }
  if (cfg.config.bridgePlainHttp) log("warn", "bridge_plain_http");
  const config = cfg.config;
  const anchors = a.anchors;
  // 502 edge_reply_invalid: one alarm per process at most every 10 minutes, shared by all bridge clients of the process;
  // into the memory_audit log for the services that set a writer (onReplyInvalid)
  let journal: ReplyInvalidWrite | null = null;
  const replyAlert = replyInvalidAlert((level, code, fields) => log(level, code, fields), Date.now, () => journal);
  return {
    ok: true,
    boot: {
      proc, log, config, credsDir, anchors, password, rest: args.rest,
      makeBridge(url) {
        const secure = url.startsWith("https:");
        const tls = secure
          ? { cert: readCredBytes(credsDir, CRED.bridgeCert), key: readCredBytes(credsDir, CRED.bridgeKey), ca: readCredBytes(credsDir, CRED.bridgeCa), pins: anchors.relayPins }
          : undefined;
        return new Bridge(httpTransport({ baseUrl: url, plainHttp: config.bridgePlainHttp, ...(tls ? { tls } : {}) }), undefined, replyAlert);
      },
      onReplyInvalid(write) { journal = write; },
    },
  };
}

/** Read key of the open bucket: both files present give the pair, else null. */
export function s3ReadKey(credsDir: string): { accessKey: string; secretKey: string } | null {
  const accessKey = readCredOptional(credsDir, CRED.s3Access), secretKey = readCredOptional(credsDir, CRED.s3Secret);
  return accessKey && secretKey ? { accessKey, secretKey } : null;
}

export function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  // Node loads the main module by its real path (no links: /var → /private/var on macOS), so we compare the same way.
  try {
    return pathToFileURL(realpathSync(argv1)).href === metaUrl;
  } catch {
    return false;
  }
}

/** Stop on SIGTERM and SIGINT. */
export function stopSignal(): AbortSignal {
  const ac = new AbortController();
  for (const s of ["SIGTERM", "SIGINT"] as const) process.once(s, () => ac.abort());
  return ac.signal;
}
