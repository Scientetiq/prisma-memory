// edge-logpump — an edge process: the edge OS log into edge-pg — the bridge pulls it (/v1/logs/pull) and memory intake
// stores it. Without valid anchors it does not start (code 78, dark launch).
// Egress attempts of the edge (egress.ts): egress rule messages from the kernel log add up per minute and are written
// as egress_attempt events to the edge log by edge_egress_record each FLUSH_EVERY_MS. The kernel log is read as a file,
// with no program run:
//   --source <path> — required: a named pipe (FIFO) with the journalctl -k -f -o json stream written by the edge host unit
//                     (host preparation; /dev/kmsg and CAP_SYSLOG in the edge container are not needed);
//   --state <folder> — where to keep the resume mark (default /var/lib/memory-edge, volume state_edge_logpump);
//   --sample <file>  — parse a sample file (stand, rule check) and print the rows that would go to the edge log;
//                     no database writes.
// Never goes blind silently:
//   - stream end (host restarted journalctl) or a read error — exit code 75 after writing what is collected: compose
//     (restart: on-failure) restarts the process, and it opens the pipe again;
//   - with the source open, a liveness mark egress_pump_alive goes to the edge log each ALIVE_EVERY_MS: none inside for
//     15+ minutes with the perimeter on — a silence alert (workers/src/jobs/ops-alerts.ts);
//   - resume mark: the time of the last written journald record (a file in --state): after a restart, records not newer
//     than it are skipped (the host re-sends the log tail — no repeat), records from while the process was down count;
//     no mark — from the start;
//   - a failed edge-pg write — rows wait for a retry (at most RETRY_MAX rows, the excess as a count in the log).
// Role edge_logpump in the edge-core pool (EDGE_DB_ROLES): a build whose edge-core lacks it logs process_not_implemented
// and exits with code 78 like the scaffold (the container does not loop).
import { createReadStream, readFileSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { EDGE_DB_ROLES, edgePool, EX_CONFIG, isMainModule, loadEdgeConfigFromArgs, logEvent, startupGuard, type EdgeDbRole, type GuardDeps, type LogSink } from "@memory/edge-core";
import { ALIVE_CODE, EgressAggregator, feedLines, insertEgress, sourceLines, type EgressDb, type EgressRow } from "./egress.ts";

export const PROCESS = "edge-logpump";
export const ROLE = "edge_logpump";
/** How often finished minutes go to the edge log. */
export const FLUSH_EVERY_MS = 10_000;
/** Liveness mark period while the source is open. */
export const ALIVE_EVERY_MS = 300_000;
/** At most this many rows wait for a rewrite. */
export const RETRY_MAX = 1000;
/** Source ended or failed: restart the process (EX_TEMPFAIL). */
export const EX_TEMPFAIL = 75;
/** Default folder of the resume mark (volume state_edge_logpump). */
export const STATE_DIR = "/var/lib/memory-edge";
export const MARK_FILE = "egress-mark.json";
/** Margin at a start with no mark. */
const START_MARGIN_US = 2_000_000;

/** Resume mark: the time of the last written journald record, µs; storage — a file by default, or a given store. */
export interface MarkStore { read(): Promise<number | null>; write(us: number): Promise<void> }

/** Mark in a file of the folder: written via a temp file and a rename (a break leaves no half). */
export function fileMarkStore(dir: string, log?: LogSink): MarkStore {
  const file = join(dir, MARK_FILE);
  let warned = false;
  return {
    async read() {
      try {
        const v = (JSON.parse(await readFile(file, "utf8")) as { realtime_us?: unknown }).realtime_us;
        return typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : null;
      } catch { return null; }
    },
    async write(us) {
      try {
        await mkdir(dir, { recursive: true });
        await writeFile(`${file}.tmp`, JSON.stringify({ realtime_us: us }));
        await rename(`${file}.tmp`, file);
      } catch (e) {
        if (!warned) { warned = true; logEvent(PROCESS, "warn", "egress_mark_unwritable", { error_code: String((e as { code?: unknown })?.code ?? "error").slice(0, 64) }, log); }
      }
    },
  };
}

export interface PumpDeps {
  /** kernel log lines (journald JSON or text); end — the source closed, an exception — a read failure */
  lines: AsyncIterable<string>;
  db: EgressDb;
  log?: LogSink;
  /** time, ms */
  now?: () => number;
  flushEveryMs?: number;
  aliveEveryMs?: number;
  /** resume mark (none: records since the start are not cut off) */
  mark?: MarkStore;
  /** no-mark cutoff (µs): records not newer — skipped */
  startUs?: number;
  /** source open (liveness mark written only then); missing — always */
  isOpen?: () => boolean;
  /** stopped by a signal: source end is no failure (code 0) */
  stopping?: () => boolean;
}

/**
 * Parse loop: lines → counter, every flushEveryMs finished minutes to the edge log, every aliveEveryMs the liveness
 * mark; source end or failure — the rest is written and code 75 (stop by signal — 0); a failed final write — code 1.
 */
export async function pump(d: PumpDeps): Promise<number> {
  const now = d.now ?? Date.now;
  const agg = new EgressAggregator();
  const stored = d.mark ? await d.mark.read() : null;
  const afterUs = stored ?? d.startUs ?? null;
  let written = 0, failedNow = false, broken = false;
  let retry: EgressRow[] = [];
  let retryMark: number | null = null;
  let writing: Promise<void> = Promise.resolve();
  const write = (rows: EgressRow[], markUs: number | null): Promise<void> => (writing = writing.then(async () => {
    const all = [...retry, ...rows];
    const mark = Math.max(retryMark ?? 0, markUs ?? 0) || null;
    if (!all.length) return;
    try {
      written += await insertEgress(d.db, all);
      retry = []; retryMark = null; failedNow = false;
      if (mark !== null && d.mark) await d.mark.write(mark);
    } catch (e) {
      failedNow = true;
      // no repeat of the liveness mark: the next comes on time
      const egress = all.filter((r) => r.code !== ALIVE_CODE);
      const keep = egress.slice(-RETRY_MAX);
      const lost = egress.length - keep.length;
      retry = keep; retryMark = mark;
      logEvent(PROCESS, "error", "egress_write_failed", { count: all.reduce((s, r) => s + ("count" in r ? r.count : 0), 0), ...(lost ? { rows: lost } : {}),
                                                         error_code: String((e as { code?: unknown })?.code ?? "error").slice(0, 64) }, d.log);
    }
  }));
  const flush = (all: boolean) => { const f = agg.flush(now() * 1000, all); return write(f.rows, f.markUs); };
  const alive = () => { if (!d.isOpen || d.isOpen()) void write([{ code: ALIVE_CODE }], null); };
  const timer = setInterval(() => void flush(false), d.flushEveryMs ?? FLUSH_EVERY_MS);
  const aliveTimer = setInterval(alive, d.aliveEveryMs ?? ALIVE_EVERY_MS);
  try {
    for await (const line of d.lines) if (feedLines(agg, [line], now() * 1000, afterUs)) logEvent(PROCESS, "warn", "egress_attempt_seen", {}, d.log);
  } catch (e) {
    broken = true;
    // pipe closed with an error, no file or rights — logged; write the rest and exit with code 75 (restart)
    logEvent(PROCESS, "error", "journal_unavailable", { error_code: String((e as { code?: unknown })?.code ?? "error").slice(0, 64) }, d.log);
  } finally {
    clearInterval(timer);
    clearInterval(aliveTimer);
    await flush(true);
    await writing;
  }
  if (d.stopping?.()) {
    logEvent(PROCESS, "info", "egress_pump_stopped", { rows: written }, d.log);
    return failedNow ? 1 : 0;
  }
  if (!broken) logEvent(PROCESS, "warn", "journal_ended", { rows: written }, d.log);   // host closed the stream: reopen
  return EX_TEMPFAIL;
}

/** --sample <file>: rows that would go to the edge log (JSON per line). */
export function sample(file: string, out: (line: string) => void, nowMs = Date.now()): number {
  const agg = new EgressAggregator();
  feedLines(agg, readFileSync(file, "utf8").split("\n"), nowMs * 1000);
  for (const r of agg.flush(nowMs * 1000, true).rows) out(JSON.stringify(r));
  return 0;
}

export interface MainDeps extends GuardDeps { argv?: readonly string[]; stdout?: (line: string) => void }

/** Argument value: with the flag — the next word (not a flag), else undefined; bare flag — "". */
function arg(argv: readonly string[], name: string): string | undefined {
  const i = argv.indexOf(name);
  if (i < 0) return undefined;
  const v = argv[i + 1];
  return v && !v.startsWith("--") ? v : "";
}

/** Exit code: no anchors or source — 78 at once (number); with anchors — the parse loop (promise). */
export function main(deps: MainDeps = {}): number | Promise<number> {
  const g = startupGuard(PROCESS, deps);
  if (!g.ok) return EX_CONFIG;
  const argv = deps.argv ?? process.argv.slice(2);
  const file = arg(argv, "--sample");
  if (file !== undefined) {
    if (!file) { logEvent(PROCESS, "error", "config_invalid", { process: PROCESS, problem: "sample_file" }, deps.log); return EX_CONFIG; }
    return sample(file, deps.stdout ?? ((l) => void process.stdout.write(l + "\n")));
  }
  const source = arg(argv, "--source");
  if (!source) { logEvent(PROCESS, "error", "config_invalid", { process: PROCESS, problem: "source" }, deps.log); return EX_CONFIG; }
  const stateDir = arg(argv, "--state");
  if (stateDir === "") { logEvent(PROCESS, "error", "config_invalid", { process: PROCESS, problem: "state" }, deps.log); return EX_CONFIG; }
  if (!EDGE_DB_ROLES.includes(ROLE as EdgeDbRole)) {
    logEvent(PROCESS, "warn", "process_not_implemented", { stage: "1d", problem: "edge_core_role" }, deps.log);
    return EX_CONFIG;
  }
  const config = loadEdgeConfigFromArgs(argv);   // --config is read from the arguments
  const db = edgePool(config.pg, ROLE as EdgeDbRole, PROCESS, process.env.CREDENTIALS_DIRECTORY);
  const input = createReadStream(source, { highWaterMark: 65_536 });
  let open = false, stopping = false;
  input.once("open", () => { open = true; });
  input.once("close", () => { open = false; });
  const stop = () => { stopping = true; input.destroy(); };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  const lines = (async function* () {
    try { yield* sourceLines(input); }
    catch (e) { if (!stopping) throw e; }   // stop by signal is not a source failure
  })();
  return pump({ lines, db, log: deps.log, mark: fileMarkStore(stateDir ?? STATE_DIR, deps.log), startUs: Date.now() * 1000 - START_MARGIN_US,
                isOpen: () => open, stopping: () => stopping })
    .finally(() => db.end().catch(() => undefined));
}

if (isMainModule(import.meta.url)) Promise.resolve(main()).then((code) => { process.exitCode = code; });
