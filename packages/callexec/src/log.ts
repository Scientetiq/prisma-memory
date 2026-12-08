// Service log: one JSON line — time, level, process, code and fields. A field passes only if it is a number, a boolean,
// null or a string that looks like a code or an id (isSafeLogString of @memory/wire/common). Never a blob, a token, a
// tool argument or a body byte; dropped fields are counted.
import { isSafeLogString } from "@memory/wire/common";

export const PROCESS = "memory-callexec";

export type LogLevel = "error" | "warn" | "info";
export type LogSink = (line: string) => void;

export interface Logger {
  info(code: string, fields?: Record<string, unknown>): void;
  warn(code: string, fields?: Record<string, unknown>): void;
  error(code: string, fields?: Record<string, unknown>): void;
}

const CODE = /^[a-z][a-z0-9_]{0,63}$/;
const RESERVED = new Set(["t", "level", "process", "code", "dropped"]);

export function logLine(level: LogLevel, code: string, fields: Record<string, unknown> = {}, now: number = Date.now()): string {
  const line: Record<string, unknown> = { t: new Date(now).toISOString(), level, process: PROCESS, code: CODE.test(code) ? code : "log_bad_code" };
  let dropped = 0;
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined) continue;
    const ok = CODE.test(k) && !RESERVED.has(k) && (
      (typeof v === "number" && Number.isFinite(v)) || typeof v === "boolean" || v === null || (typeof v === "string" && isSafeLogString(v)));
    if (ok) line[k] = v;
    else dropped++;
  }
  if (dropped) line.dropped = dropped;
  return JSON.stringify(line);
}

const stdSink: LogSink = (l) => {
  (l.slice(0, 80).includes('"level":"info"') ? process.stdout : process.stderr).write(l + "\n");
};

export function makeLogger(sink: LogSink = stdSink, now: () => number = Date.now): Logger {
  const emit = (level: LogLevel) => (code: string, fields?: Record<string, unknown>) => sink(logLine(level, code, fields, now()));
  return { info: emit("info"), warn: emit("warn"), error: emit("error") };
}
