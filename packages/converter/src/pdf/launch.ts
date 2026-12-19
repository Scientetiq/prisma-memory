// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The parent's launch of one extraction child (internal; not exported from the package's entry).
// It makes a job folder (mode 0700) holding the document and a fresh channel file, starts the command with a minimal
// environment, a fixed working directory and an explicit descriptor list (stdin ignored, stdout and stderr piped, the
// channel file as descriptor 3), ends the child on its time limit or on an abort of the caller's signal, and waits for
// it. It records the first reason for which it delivered a kill to a child that was still running (the time limit or the
// abort); a recorded reason never changes, and the later of the two does nothing. When the child has closed (or its start
// failed) the outcome is decided by the first row that applies:
//   1. the signal was already aborted when launch() was called: `aborted` (no folder is made, no child started);
//   2. the recorded reason is the time limit: `timeout`;
//   3. the signal is aborted at the moment of the decision: `aborted`;
//   4. the child exited with 84 (its own deadline): `timeout`, before the channel's size or bytes are looked at;
//   5. otherwise the channel file's size against its bound (a file above it is not read); decide(); a rejected document;
//      zero pages; the pages.
// A child that had exited by itself before a kill is decided by these rows from its status and channel. Once the job
// folder exists, its removal is attempted on every path before the promise resolves; a failure to remove it is ignored.

import { spawn } from "node:child_process";
import { closeSync, fstatSync, mkdtempSync, openSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { EXIT, HASH_LENGTH, HEADER_LENGTH, SMALL_PAYLOAD_LIMIT, decide } from "./result-channel.mjs";

export const DEFAULT_TIMEOUT_MS = 60_000;
/** The largest time limit: the largest delay a Node.js timer keeps (a larger one would fire after 1 ms). */
export const MAX_TIMEOUT_MS = 2_147_483_647;
/** The default result limit, in bytes of the canonical JSON payload of a result frame. */
export const DEFAULT_MAX_PAYLOAD = 32 * 1024 * 1024;
export const MIN_MAX_PAYLOAD = SMALL_PAYLOAD_LIMIT;
/** The largest result limit: the child accepts a decimal argument of at most fifteen digits. */
export const MAX_MAX_PAYLOAD = 999_999_999_999_999;
const STDERR_TAIL = 4096;

/**
 * The child's own deadline for a parent time limit: the limit less a tenth of it, at most one second less, and at least
 * one millisecond.
 */
export function childDeadline(timeoutMs: number): number {
  return Math.max(1, timeoutMs - Math.min(1000, Math.floor(timeoutMs / 10)));
}

export type FailureCode =
  | "aborted"
  | "encrypted"
  | "malformed_pdf"
  | "conversion_failed"
  | "no_pages"
  | "resource_limit"
  | "timeout"
  | "memory_limit"
  | "converter_output_invalid"
  | "converter_crashed";

export interface PageText {
  index: number;
  status: "ok" | "rejected";
  /** The page's text: every text item's `str`, a line feed after an item whose `hasEOL` is true; empty when rejected. */
  text: string;
  /** The error name of a rejected page, else null. */
  error: string | null;
}

export interface Success {
  ok: true;
  pages: PageText[];
  counts: Record<string, number>;
  marks: { incomplete: boolean; degraded: boolean };
}

export interface Failure {
  ok: false;
  code: FailureCode;
}

export type Outcome = Success | Failure;

export interface LaunchRun {
  /** Process id of the child, or null when it did not start. */
  pid: number | null;
  /** Exit status of the child, or null when it ended by a signal or did not start. */
  status: number | null;
  signal: string | null;
  /** True when the outcome is a time-out: the parent ended the child for its time limit, or the child exited with 84. */
  timedOut: boolean;
  /** True when the outcome is `aborted`: the caller's signal was aborted when the launch began or when it decided. */
  aborted: boolean;
  /** Size of the channel file after the child ended, or null when the child did not start. */
  channelSize: number | null;
  /** The channel file's bytes, or null when it was not read. */
  channel: Buffer | null;
  outcome: Outcome;
}

/** File operations of the launch, replaceable through `LaunchOptions.io`; the product uses the defaults. */
export interface LaunchIo {
  /** The canonical path of the new job folder. */
  realpath: (p: string) => string;
  /** Removes the job folder (given its absolute path as it was made). */
  removeDir: (p: string) => void;
  /** Reads the channel file. */
  readChannel: (p: string) => Buffer;
}

const DEFAULT_IO: LaunchIo = {
  realpath: (p) => realpathSync(p),
  removeDir: (p) => rmSync(p, { recursive: true, force: true }),
  readChannel: (p) => readFileSync(p),
};

export interface LaunchOptions {
  /** The document's bytes, written to the job folder. */
  data: Uint8Array;
  /** The child's arguments after the executable, given the job folder, the document path and the working directory. */
  makeArgs: (jobDir: string, docPath: string, cwd: string) => string[];
  /** Working directory of the child, or a function resolving it (called inside the launch's error handling). */
  cwd: string | (() => string);
  timeoutMs: number;
  maxPayload: number;
  /** The executable; the running Node.js unless given. */
  command?: string;
  /** The caller's cancellation: an abort ends a running child, and the outcome is `aborted` (see the rows above). */
  signal?: AbortSignal;
  /** Replacements of file operations, for tests. */
  io?: Partial<LaunchIo>;
}

/** The workspace root of this file's package (the folder holding the package folder `packages/`). */
export function workspaceRootOf(moduleUrl: string): string {
  return realpathSync(path.resolve(path.dirname(fileURLToPath(moduleUrl)), "..", "..", "..", ".."));
}

/**
 * The child's exact argument list: the Node flags, the entry relative to the workspace root, the document, the result
 * limit and the child's deadline in milliseconds (see childDeadline).
 */
export function childArgs(workspaceRoot: string, jobDir: string, docPath: string, maxPayload: number, deadlineMs: number): string[] {
  const pkg = path.join(workspaceRoot, "packages", "converter");
  return [
    "--permission",
    `--allow-fs-read=${pkg}${path.sep}`,
    `--allow-fs-read=${path.join(workspaceRoot, "node_modules", "fflate")}${path.sep}`,
    `--allow-fs-read=${jobDir}${path.sep}`,
    "--disallow-code-generation-from-strings",
    "--max-old-space-size=384",
    "--max-semi-space-size=16",
    "--unhandled-rejections=strict",
    "packages/converter/src/pdf/child.mjs",
    docPath,
    String(maxPayload),
    String(deadlineMs),
  ];
}

/** The parent's bound of the channel file: one frame of the larger of the two payload limits. */
export function channelBound(maxPayload: number): number {
  return HEADER_LENGTH + HASH_LENGTH + Math.max(maxPayload, SMALL_PAYLOAD_LIMIT);
}

const DECIDED: Record<string, FailureCode> = {
  resource_limit: "resource_limit",
  timeout: "timeout",
  cpu_limit: "timeout",
  memory_limit: "memory_limit",
  protocol_error: "converter_output_invalid",
  crash: "converter_crashed",
  not_ready: "converter_crashed",
  late_activity: "converter_crashed",
  abandoned_rejection: "converter_crashed",
};

function documentCode(error: unknown): FailureCode {
  if (error === "PasswordException") return "encrypted";
  if (error === "InvalidPDFException" || error === "FormatError") return "malformed_pdf";
  return "conversion_failed";
}

interface ItemLike { str?: unknown; hasEOL?: unknown }
interface PageLike { index: number; status: "ok" | "rejected"; items: ItemLike[] | null; error: string | null }

/** A page's text: items in the order returned; `str` of a text item, a line feed where `hasEOL` is true; nothing else. */
export function pageText(items: ItemLike[] | null): string {
  if (!items) return "";
  let text = "";
  for (const item of items) {
    if (typeof item.str !== "string") continue;
    text += item.str;
    if (item.hasEOL === true) text += "\n";
  }
  return text;
}

const crashed = (): Failure => ({ ok: false, code: "converter_crashed" });

/** The reason for which the launch delivered a kill to a running child. */
type KillReason = "time" | "abort";

interface Ended {
  status: number | null;
  signal: string | null;
  /** The first reason for which a kill was delivered to the running child, or null. */
  killReason: KillReason | null;
  stderrTail: string;
  started: boolean;
}

/** Row 5: the channel file's size against its bound, decide(), a rejected document, zero pages, the pages. */
function channelOutcome(run: LaunchRun, ended: Ended, fd: number, channelPath: string, io: LaunchIo, maxPayload: number): Outcome {
  const size = fstatSync(fd).size;
  run.channelSize = size;
  if (size > channelBound(maxPayload)) return { ok: false, code: "resource_limit" };
  const file = io.readChannel(channelPath);
  run.channel = file;
  const d = decide({
    status: ended.status, signal: ended.signal, file, stderrTail: ended.stderrTail, timeout: false,
    memoryWatcher: false, cpuLimit: false, productChild: true,
  });
  if (d.outcome !== "success") return { ok: false, code: DECIDED[d.outcome] ?? "converter_crashed" };
  const payload = d.payload;
  if (payload.document.status === "rejected") return { ok: false, code: documentCode(payload.document.error) };
  const pages = payload.pages as PageLike[];
  if (pages.length === 0) return { ok: false, code: "no_pages" };
  return {
    ok: true,
    pages: pages.map((p) => ({ index: p.index, status: p.status, text: p.status === "ok" ? pageText(p.items) : "", error: p.error })),
    counts: { ...payload.counts },
    marks: { incomplete: payload.marks.incomplete, degraded: payload.marks.degraded },
  };
}

/** Starts one child, waits for it and decides by the rows above. Never throws for a fault of the child. */
export async function launch(options: LaunchOptions): Promise<LaunchRun> {
  const run: LaunchRun = {
    pid: null, status: null, signal: null, timedOut: false, aborted: false, channelSize: null, channel: null, outcome: crashed(),
  };
  const signal = options.signal;
  const abortedNow = () => signal?.aborted === true;
  const abortedRun = () => {
    run.aborted = true;
    run.outcome = { ok: false, code: "aborted" };
    return run;
  };
  // Row 1: no folder, no child.
  if (abortedNow()) return abortedRun();
  const io: LaunchIo = { ...DEFAULT_IO, ...options.io };
  let created: string | null = null;
  let fd: number | null = null;
  try {
    const cwd = typeof options.cwd === "function" ? options.cwd() : options.cwd;
    // Made absolute in the same turn in which the folder is made: a relative temporary folder is resolved against the
    // working directory it was made in, and a later change of the parent's working directory does not move the removal.
    created = path.resolve(mkdtempSync(path.join(tmpdir(), "pm-pdf-")));
    const jobDir = io.realpath(created);
    const docPath = path.join(jobDir, "document.pdf");
    writeFileSync(docPath, options.data, { mode: 0o600, flag: "wx" });
    const channelPath = path.join(jobDir, "channel.bin");
    fd = openSync(channelPath, "wx", 0o600);
    const args = options.makeArgs(jobDir, docPath, cwd);
    const ended = await new Promise<Ended>((resolve) => {
      let stderr = Buffer.alloc(0);
      let spawned = false;
      let killReason: KillReason | null = null;
      let settled = false;
      let child: ReturnType<typeof spawn> | null = null;
      let timer: ReturnType<typeof setTimeout> | null = null;
      // Only a child that was started (it has a process id) and is still running is ended - one that has exited, its pipes
      // perhaps still closing, is left to its status and channel - and only for the first reason: a recorded reason never
      // changes. A start that failed has no process to end; its error event is still to come.
      const killFor = (reason: KillReason) => {
        if (killReason !== null || child === null || child.pid === undefined) return;
        if (child.exitCode !== null || child.signalCode !== null) return;
        if (child.kill("SIGKILL")) killReason = reason;
      };
      const onAbort = () => killFor("abort");
      const settle = (value: Ended) => {
        if (settled) return;
        settled = true;
        if (timer !== null) clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
        resolve(value);
      };
      const failedStart = () => settle({ status: null, signal: null, killReason, stderrTail: "", started: false });
      // An abort before the start: nothing is started.
      if (abortedNow()) {
        failedStart();
        return;
      }
      try {
        child = spawn(options.command ?? process.execPath, args, {
          cwd,
          env: {},
          stdio: ["ignore", "pipe", "pipe", fd as number],
          windowsHide: true,
        });
      } catch {
        failedStart();
        return;
      }
      const started = child;
      run.pid = started.pid ?? null;
      started.once("spawn", () => { spawned = true; });
      timer = setTimeout(() => killFor("time"), options.timeoutMs);
      signal?.addEventListener("abort", onAbort, { once: true });
      // An abort during the start (while spawn() ran) has already been delivered: it is acted on here.
      if (abortedNow()) onAbort();
      started.stdout?.resume();
      started.stderr?.on("data", (chunk: Buffer) => {
        stderr = Buffer.concat([stderr, chunk]);
        if (stderr.length > STDERR_TAIL) stderr = stderr.subarray(stderr.length - STDERR_TAIL);
      });
      started.on("error", () => {
        // An error after a successful start (a failed kill, for one) is not a failed start: "close" still comes.
        if (spawned) return;
        failedStart();
      });
      started.on("close", (status, sig) => {
        settle({ status, signal: sig, killReason, stderrTail: stderr.toString("utf8"), started: true });
      });
    });
    // The decision, in one synchronous stretch.
    run.status = ended.status;
    run.signal = ended.signal;
    // Row 2.
    if (ended.killReason === "time") {
      run.timedOut = true;
      run.outcome = { ok: false, code: "timeout" };
      return run;
    }
    // Row 3.
    if (abortedNow()) return abortedRun();
    if (!ended.started) return run;
    // Row 4: the channel is not looked at.
    if (ended.status === EXIT.DEADLINE) {
      run.timedOut = true;
      run.outcome = { ok: false, code: "timeout" };
      return run;
    }
    // Row 5; row 3 still comes before it when the signal was aborted while the channel was read.
    const outcome = channelOutcome(run, ended, fd, channelPath, io, options.maxPayload);
    if (abortedNow()) return abortedRun();
    run.outcome = outcome;
    return run;
  } catch {
    // A failure of the launch itself, before or during the decision: row 3 when the signal is aborted, else a crash.
    if (abortedNow()) return abortedRun();
    run.outcome = crashed();
    return run;
  } finally {
    if (fd !== null) {
      try { closeSync(fd); } catch { /* already closed */ }
    }
    if (created !== null) {
      try { io.removeDir(created); } catch { /* the outcome stands; the folder is left to the system's temporary cleanup */ }
    }
  }
}
