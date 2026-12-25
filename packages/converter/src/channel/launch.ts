// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The parent's launch of one single-use child that answers through the result channel (internal; not
// exported from the package's entry). What a payload must be and what a decided name means to a reader are the caller's.
// It makes a job folder (mode 0700) in the system's temporary folder holding the document and a fresh channel file
// (`channel.bin`); the start of the folder's name and the name of the document file are given by the reader's adapter
// (`folderPrefix`, `documentName`) and read once, when the launch begins. Each must be a plain name of at most 64
// characters, and the document name is not `channel.bin` in any case form; any other name is a failure of the launch
// before any folder is made. It starts the command with a minimal environment, a fixed working directory and an explicit
// descriptor list (stdin ignored, stdout and stderr piped, the channel file as descriptor 3), ends the child on its time
// limit or on an abort of the caller's signal, and waits for it. It records the first reason for which it delivered a kill to a child that was still running (the time limit or the
// abort); a recorded reason never changes, and the later of the two does nothing. When the child has closed (or its start
// failed) the outcome is decided by the first row that applies:
//   1. the signal was already aborted when launch() was called: `aborted` (no folder is made, no child started);
//   2. the recorded reason is the time limit: `timeout`;
//   3. the signal is aborted at the moment of the decision: `aborted`;
//   4. the child exited with 84 (its own deadline): `timeout`, before the channel's size or bytes are looked at;
//   5. otherwise the channel file's size against its bound (a file above it is `channel_over_bound` and is not read); then
//      what decideRun() gives for the child's end, the channel and the caller's payload check.
// A start that failed, and a failure of the launch itself, is `crash` unless the signal is aborted.
// A child that had exited by itself before a kill is decided by these rows from its status and channel. Once the job
// folder exists, its removal is attempted on every path before the promise resolves; a failure to remove it is ignored.

import { spawn } from "node:child_process";
import { closeSync, fstatSync, mkdtempSync, openSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { decideRun, heapScanner } from "./decide.mjs";
import { EXIT, HASH_LENGTH, HEADER_LENGTH, SMALL_PAYLOAD_LIMIT } from "./frame.mjs";

const STDERR_TAIL = 4096;
/**
 * The longest prefix and the longest document name, in characters. The system adds six characters to the folder's name,
 * which stays far within the usual 255 bytes of a name.
 */
const NAME_LIMIT = 64;
/** A plain name of a file or folder: a letter or digit, then letters, digits, `.`, `_` or `-`; no separator. */
const PLAIN_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
/**
 * A string of at most NAME_LIMIT characters that is a plain name. The length is checked first, so that no longer string is
 * ever matched against an expression (a match would leave it in the legacy static RegExp.input).
 */
const plainName = (name: unknown): name is string => typeof name === "string" && name.length <= NAME_LIMIT && PLAIN_NAME.test(name);
/** The name of the channel file; a document name is compared with it without regard to case (a plain name is ASCII). */
const CHANNEL_NAME = "channel.bin";

/**
 * The caller's payload check, synchronous: it is called without `await` (a promise it returned would be taken as the
 * payload). It is called for exactly one frame of the result type or of the failure type, with the frame's type and
 * payload, once the rows of the time limit, status 84, the memory watcher and the processor limit did not apply, whatever
 * the child's end, so its answer can be dropped. It returns the checked payload; it refuses one by throwing ChannelError,
 * and any ChannelError, whatever its code, makes the channel count as one with no valid frame (see decide.mjs). Any other
 * error it throws leaves decideRun() and is a failure of the launch.
 */
export type CheckPayload = (type: number, payload: unknown) => unknown;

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
  /**
   * The decided name: one that decideRun() gives, or `aborted` or `channel_over_bound`, which only the launch gives; and
   * the payload as the caller's check returned it, on the three rows of decideRun() that keep it: status 81
   * (`resource_limit`), SIGABRT with a failure frame (`resource_limit`), status 0 with a result frame (`success`).
   */
  decided: { outcome: string; payload?: unknown };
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
  /** The rules of the payload (see CheckPayload). */
  checkPayload: CheckPayload;
  /** The start of the job folder's name in the system's temporary folder: a plain name of at most 64 characters, read once. */
  folderPrefix: string;
  /**
   * The name of the document file in the job folder: a plain name of at most 64 characters, not `channel.bin` in any case
   * form, read once.
   */
  documentName: string;
  /** The executable; the running Node.js unless given. */
  command?: string;
  /** The caller's cancellation: an abort ends a running child, and the outcome is `aborted` (see the rows above). */
  signal?: AbortSignal;
  /** Replacements of file operations, for tests. */
  io?: Partial<LaunchIo>;
}

/** The parent's bound of the channel file: one frame of the larger of the two payload limits. */
export function channelBound(maxPayload: number): number {
  return HEADER_LENGTH + HASH_LENGTH + Math.max(maxPayload, SMALL_PAYLOAD_LIMIT);
}

/** The reason for which the launch delivered a kill to a running child. */
type KillReason = "time" | "abort";

interface Ended {
  status: number | null;
  signal: string | null;
  /** The first reason for which a kill was delivered to the running child, or null. */
  killReason: KillReason | null;
  stderrTail: string;
  /** Both expressions of an exhausted heap were seen in the child's stderr as it arrived. */
  heapSeen: boolean;
  started: boolean;
}

/** Row 5: the channel file's size against its bound, then decideRun() with the caller's payload check. */
function channelDecision(run: LaunchRun, ended: Ended, fd: number, channelPath: string, io: LaunchIo, options: LaunchOptions): LaunchRun["decided"] {
  const size = fstatSync(fd).size;
  run.channelSize = size;
  if (size > channelBound(options.maxPayload)) return { outcome: "channel_over_bound" };
  const file = io.readChannel(channelPath);
  run.channel = file;
  return decideRun({
    status: ended.status, signal: ended.signal, file, stderrTail: ended.stderrTail, heapSeen: ended.heapSeen, timeout: false,
    memoryWatcher: false, cpuLimit: false, productChild: true,
  }, options.checkPayload);
}

/** Starts one child, waits for it and decides by the rows above. Never throws for a fault of the child. */
export async function launch(options: LaunchOptions): Promise<LaunchRun> {
  const run: LaunchRun = {
    pid: null, status: null, signal: null, timedOut: false, aborted: false, channelSize: null, channel: null, decided: { outcome: "crash" },
  };
  const signal = options.signal;
  const abortedNow = () => signal?.aborted === true;
  const abortedRun = () => {
    run.aborted = true;
    run.decided = { outcome: "aborted" };
    return run;
  };
  // Row 1: no folder, no child.
  if (abortedNow()) return abortedRun();
  const io: LaunchIo = { ...DEFAULT_IO, ...options.io };
  let created: string | null = null;
  let fd: number | null = null;
  try {
    // The two names of the caller, read once and checked before any folder is made; only these values are used.
    const folderPrefix = options.folderPrefix;
    const documentName = options.documentName;
    if (!plainName(folderPrefix) || !plainName(documentName) || documentName.toLowerCase() === CHANNEL_NAME) {
      throw new Error(`the folder prefix and the document name must be plain names of at most ${NAME_LIMIT} characters, the document name not ${CHANNEL_NAME} in any case`);
    }
    const cwd = typeof options.cwd === "function" ? options.cwd() : options.cwd;
    // Made absolute in the same turn in which the folder is made: a relative temporary folder is resolved against the
    // working directory it was made in, and a later change of the parent's working directory does not move the removal.
    created = path.resolve(mkdtempSync(path.join(tmpdir(), folderPrefix)));
    const jobDir = io.realpath(created);
    const docPath = path.join(jobDir, documentName);
    writeFileSync(docPath, options.data, { mode: 0o600, flag: "wx" });
    const channelPath = path.join(jobDir, CHANNEL_NAME);
    fd = openSync(channelPath, "wx", 0o600);
    const args = options.makeArgs(jobDir, docPath, cwd);
    const ended = await new Promise<Ended>((resolve) => {
      let stderr = Buffer.alloc(0);
      const scanner = heapScanner();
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
      const failedStart = () => settle({ status: null, signal: null, killReason, stderrTail: "", heapSeen: false, started: false });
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
      // Every delivery is searched for the heap before the kept tail is cut.
      started.stderr?.on("data", (chunk: Buffer) => {
        scanner.push(chunk);
        stderr = Buffer.concat([stderr, chunk]);
        if (stderr.length > STDERR_TAIL) stderr = stderr.subarray(stderr.length - STDERR_TAIL);
      });
      started.on("error", () => {
        // An error after a successful start (a failed kill, for one) is not a failed start: "close" still comes.
        if (spawned) return;
        failedStart();
      });
      started.on("close", (status, sig) => {
        settle({ status, signal: sig, killReason, stderrTail: stderr.toString("utf8"), heapSeen: scanner.seen(), started: true });
      });
    });
    // The decision, in one synchronous stretch.
    run.status = ended.status;
    run.signal = ended.signal;
    // Row 2.
    if (ended.killReason === "time") {
      run.timedOut = true;
      run.decided = { outcome: "timeout" };
      return run;
    }
    // Row 3.
    if (abortedNow()) return abortedRun();
    if (!ended.started) return run;
    // Row 4: the channel is not looked at.
    if (ended.status === EXIT.DEADLINE) {
      run.timedOut = true;
      run.decided = { outcome: "timeout" };
      return run;
    }
    // Row 5; row 3 still comes before it when the signal was aborted while the channel was read.
    const decided = channelDecision(run, ended, fd, channelPath, io, options);
    if (abortedNow()) return abortedRun();
    run.decided = decided;
    return run;
  } catch {
    // A failure of the launch itself, before or during the decision: row 3 when the signal is aborted, else a crash.
    if (abortedNow()) return abortedRun();
    run.decided = { outcome: "crash" };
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
