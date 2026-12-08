// Log of the inner sync services: one JSON line to stderr per code: the format and field filter are the same
// as for edge and bridge (logLine, LOG_FIELDS of @memory/wire/common): fields off the closed list, strings with spaces,
// @, token prefixes and long base64url runs are dropped. No record content, no canary markers, no
// addresses with credentials are in the log.
import { logLine, type LogLevel } from "@memory/wire/common";

export type LogSink = (line: string) => void;
export type Log = (level: LogLevel, code: string, fields?: Record<string, unknown>) => void;

export const stderrSink: LogSink = (l) => void process.stderr.write(l + "\n");

export function makeLog(proc: string, sink: LogSink = stderrSink): Log {
  return (level, code, fields = {}) => sink(logLine(proc, level, code, fields));
}

/** Error code for the log and the run result: only "code-like" text, no exception text (it may hold values). */
export function errorCode(e: unknown): string {
  const c = (e as { code?: unknown } | null)?.code;
  if (typeof c === "string" && /^[A-Za-z0-9_]{1,64}$/.test(c)) return c;
  return "error";
}
