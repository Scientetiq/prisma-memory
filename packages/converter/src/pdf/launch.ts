// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The parent's launch of one PDF extraction child (internal; not exported from the package's entry):
// the adapter of the PDF reader over the neutral launch of ../channel/launch.ts. The job folder, the start of the child,
// its time limit, cancellation, the rows of the decision and the cleanup are the neutral launch's, whose header lists the
// rows. Here stand the limits of the PDF reader, the child's arguments, the rules of the payload given to the launch, the
// two names it gives the launch (job folders named `pm-pdf-*`, the document file `document.pdf`), and the shaping of the
// decided name into the reader's outcome: a failure code, or for a success a rejected document, zero pages, the pages.
// The parsed payload is not kept in the returned value.

import { realpathSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { launch as launchChild, type LaunchIo, type LaunchRun as ChildRun } from "../channel/launch.ts";
import { SMALL_PAYLOAD_LIMIT, validatePayload } from "./result-channel.mjs";

export { channelBound } from "../channel/launch.ts";
export type { LaunchIo };

export const DEFAULT_TIMEOUT_MS = 60_000;
/** The largest time limit: the largest delay a Node.js timer keeps (a larger one would fire after 1 ms). */
export const MAX_TIMEOUT_MS = 2_147_483_647;
/** The default result limit, in bytes of the canonical JSON payload of a result frame. */
export const DEFAULT_MAX_PAYLOAD = 32 * 1024 * 1024;
export const MIN_MAX_PAYLOAD = SMALL_PAYLOAD_LIMIT;
/** The largest result limit: the child accepts a decimal argument of at most fifteen digits. */
export const MAX_MAX_PAYLOAD = 999_999_999_999_999;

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
  /** The caller's cancellation: an abort ends a running child, and the outcome is `aborted` (see the neutral launch's rows). */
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
/** The members of a payload that validatePayload() has accepted which the outcome is made of. */
interface PayloadLike {
  document: { status: string; error: unknown };
  pages: PageLike[];
  counts: Record<string, number>;
  marks: { incomplete: boolean; degraded: boolean };
}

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

/** The reader's outcome of a decided name: a failure code; for a success a rejected document, zero pages, the pages. */
function outcomeOf(decided: ChildRun["decided"]): Outcome {
  if (decided.outcome === "aborted") return { ok: false, code: "aborted" };
  if (decided.outcome === "channel_over_bound") return { ok: false, code: "resource_limit" };
  if (decided.outcome !== "success") return { ok: false, code: DECIDED[decided.outcome] ?? "converter_crashed" };
  const payload = decided.payload as PayloadLike;
  if (payload.document.status === "rejected") return { ok: false, code: documentCode(payload.document.error) };
  const pages = payload.pages;
  if (pages.length === 0) return { ok: false, code: "no_pages" };
  return {
    ok: true,
    pages: pages.map((p) => ({ index: p.index, status: p.status, text: p.status === "ok" ? pageText(p.items) : "", error: p.error })),
    counts: { ...payload.counts },
    marks: { incomplete: payload.marks.incomplete, degraded: payload.marks.degraded },
  };
}

/** Starts one PDF child, waits for it and gives the reader's outcome. Never throws for a fault of the child. */
export async function launch(options: LaunchOptions): Promise<LaunchRun> {
  const { decided, ...ended } = await launchChild({ ...options, checkPayload: validatePayload, folderPrefix: "pm-pdf-", documentName: "document.pdf" });
  try {
    return { ...ended, outcome: outcomeOf(decided) };
  } catch {
    // A failure of the shaping: `aborted` when the signal is aborted, else a crash. The signal is looked at nowhere else.
    if (options.signal?.aborted === true) return { ...ended, aborted: true, outcome: { ok: false, code: "aborted" } };
    return { ...ended, outcome: { ok: false, code: "converter_crashed" } };
  }
}
