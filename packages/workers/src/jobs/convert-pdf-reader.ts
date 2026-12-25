// Stage `converted` for a PDF with a text layer, without an external converter: the text is read by the PDF reader of
// the converter package (`@memory/converter/pdf`), which runs each document in a short-lived child process of its own.
import { extract } from "@memory/converter/pdf";
import type { ExtractSuccess } from "@memory/converter/pdf";
import { CONVERSION_ROUTE_OFFICE, CONVERSION_ROUTE_READER, ConverterError, pipelineText, type FastLaneResult, type FastLaneUnit } from "@memory/shared";
import { recordsDb, type Ctx } from "../ctx.ts";
import { StageClaimLost, type StageJob } from "../stages.ts";
import { nf } from "@memory/shared";

/** The reader's dependencies; a test may replace a member. */
export const readerDeps = { extract };

/** The route of a `converted` pass: a built-in reader, the external converter, or none (the record's row is gone). */
export type ConvertRoute = { kind: "reader" } | { kind: "external" } | { kind: "none" };

/** A stored route of a built-in reader: `pdf_text`, the PDF reader; `office_text`, the office reader. */
export const isReaderRoute = (route: unknown): boolean => route === CONVERSION_ROUTE_READER || route === CONVERSION_ROUTE_OFFICE;

/**
 * The record's stored route, read with one query by its id alone: whether the record is deleted or still current is not
 * this query's matter, and no converter setting is read. A mark with the route of a built-in reader (isReaderRoute) belongs
 * to the readers, which convertDocument tells apart; a mark without `route` or with another value, or no mark, to the
 * external converter; no row — none. A failed query throws as any stage error does.
 */
export async function selectRoute(ctx: Ctx, job: StageJob): Promise<ConvertRoute> {
  const r = (await recordsDb(ctx, job.class).query("SELECT attrs -> 'conversion' AS conv FROM records WHERE id = $1", [job.record_id])).rows[0];
  if (!r) return { kind: "none" };
  const conv: unknown = r.conv;
  const route = conv && typeof conv === "object" && !Array.isArray(conv) ? (conv as Record<string, unknown>).route : null;
  return isReaderRoute(route) ? { kind: "reader" } : { kind: "external" };
}

/**
 * The reader's limits. `timeoutMs` and `maxPayload` go to `extract`; `maxInputBytes` and `storageMs` bound the read of the
 * original from storage; `maxPages` and `maxTextJsonBytes` are limits of acceptance applied to what `extract` returned;
 * `slotTouchMs` is the period of the claim renewal while a pass waits for the slot. Tests may lower a member.
 */
export const PDF_READER = {
  timeoutMs: 120_000,
  maxInputBytes: 33_554_432,
  maxPayload: 16_777_216,
  maxPages: 10_000,
  maxTextJsonBytes: 1_048_576,
  storageMs: 20_000,
  slotTouchMs: 60_000,
};

/** The release name of the reader in a result and a mark. */
export const READER_RELEASE = "pdf-text-1";
/** `result_path` of a reader result. */
export const READER_RESULT_PATH = "pdf_text";
/** At most this many page numbers are listed in `pages_not_read`. */
export const PAGES_NOT_READ_MAX = 100;

/** The error of a pass interrupted because the worker stopped: the same error an interrupted pause of the external path raises. */
export function readerAborted(): ConverterError {
  return new ConverterError("network", "the run was interrupted because the worker stopped", undefined, false, undefined, "aborted");
}

// ---------------------------------------------------------------- the slot

/** One waiter for the slot: `grant` hands it the slot when the holder releases it. */
interface SlotWaiter { grant(): void }

let slotBusy = false;
const slotQueue: SlotWaiter[] = [];

function releaseSlot(): void {
  const next = slotQueue.shift();
  if (next) next.grant();
  else slotBusy = false;
}

export interface ReaderSlotOptions {
  /** Cancellation: a waiter leaves with the `aborted` error; the signal is looked at again when the slot is granted. */
  signal?: AbortSignal | undefined;
  /** The step's claim renewal: resolves, or rejects with `StageClaimLost` when the claim is lost. */
  touch: () => Promise<void>;
}

function acquireSlot(o: ReaderSlotOptions): Promise<void> {
  if (o.signal?.aborted) return Promise.reject(readerAborted());
  if (!slotBusy) { slotBusy = true; return Promise.resolve(); }
  return new Promise<void>((resolve, reject) => {
    let state: "waiting" | "granted" | "gone" = "waiting";
    let renewal: Promise<void> | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const leave = (): void => {
      if (timer) clearTimeout(timer);
      timer = null;
      o.signal?.removeEventListener("abort", onAbort);
      const i = slotQueue.indexOf(waiter);
      if (i >= 0) slotQueue.splice(i, 1);
    };
    // One renewal at a time: the next one is planned only after the previous one settled.
    const plan = (): void => {
      timer = setTimeout(() => {
        timer = null;
        const r = (async () => o.touch())();
        renewal = r;
        r.then(() => { renewal = null; if (state === "waiting") plan(); },
               (e: unknown) => { renewal = null; if (state === "waiting") { state = "gone"; leave(); reject(e); } });
      }, PDF_READER.slotTouchMs);
    };
    // A cancelled waiter can be admitted no more; a renewal under way is settled first, and a lost claim keeps its precedence.
    function onAbort(): void {
      if (state !== "waiting") return;
      state = "gone";
      leave();
      const r = renewal;
      if (!r) { reject(readerAborted()); return; }
      r.then(() => reject(readerAborted()), (e: unknown) => reject(e instanceof StageClaimLost ? e : readerAborted()));
    }
    // A renewal that began before the slot became free is settled before admission; when it rejects, the slot passes on.
    const waiter: SlotWaiter = {
      grant(): void {
        state = "granted";
        leave();
        const r = renewal;
        if (!r) { resolve(); return; }
        r.then(() => resolve(), (e: unknown) => { reject(e); releaseSlot(); });
      },
    };
    slotQueue.push(waiter);
    o.signal?.addEventListener("abort", onAbort, { once: true });
    plan();
  });
}

/**
 * Runs `fn` when this worker process's single reader slot is free: waiters are served in arrival order and one `fn` runs
 * at a time. While a waiter waits, `touch` renews its claim every `PDF_READER.slotTouchMs`, one call at a time; a renewal
 * that rejects removes the waiter with that rejection. A waiter whose signal aborts leaves with the `aborted` error, and
 * the signal is looked at again when the slot is granted, before `fn` starts. The slot is released when `fn` settles.
 */
export async function withReaderSlot<T>(fn: () => Promise<T>, o: ReaderSlotOptions): Promise<T> {
  await acquireSlot(o);
  try {
    if (o.signal?.aborted) throw readerAborted();
    return await fn();
  } finally {
    releaseSlot();
  }
}

// ---------------------------------------------------------------- the text

const { PY_WS_CLASS } = pipelineText.pytext;
/** Line separators: CR LF, CR, U+000B, U+000C, U+001C to U+001E, U+0085, U+2028, U+2029. */
const LINE_SEPARATORS = /\r\n|[\r\v\f\x1c-\x1e\x85\u{2028}\u{2029}]/gu;
/** White space: the union of the Python set of the pipeline and JavaScript `\s` (LF among them, which stays). */
const WHITE_SPACE = new RegExp(`[${PY_WS_CLASS}]|\\s`, "gu");

function codePoints(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) i++;
    }
    n++;
  }
  return n;
}

/**
 * The stored lines of one page. The page's text is normalised first: U+0000 removed, every line separator turned into LF,
 * every other white-space character into a space, the spaces at both ends of every line and the empty lines at both ends
 * of the page removed, then the form NFC. That is the page text; `chars` is its number of code points, and the page has
 * text when it is not empty. Then five changes keep every line of page text from meaning anything to the consumers of
 * stored text: every `<!--` becomes `<\!--`; a line that starts with `#`, with three backticks or with `|` gets a backslash
 * before it; every `](images/` becomes `]\(images/`. `text` holds the changed lines joined by LF.
 */
export function readerPageText(raw: string): { text: string; chars: number } {
  const lines = raw.replaceAll("\u{0}", "")
    .replace(LINE_SEPARATORS, "\n")
    .replace(WHITE_SPACE, (c) => (c === "\n" ? c : " "))
    .split("\n")
    .map((l) => l.trim());
  let from = 0, to = lines.length;
  while (from < to && lines[from] === "") from++;
  while (to > from && lines[to - 1] === "") to--;
  const page = nf(lines.slice(from, to).join("\n"), "NFC");
  if (page === "") return { text: "", chars: 0 };
  const text = page.split("\n").map((l) => {
    const line = l.replaceAll("<!--", "<\\!--").replaceAll("](images/", "]\\(images/");
    return line.startsWith("#") || line.startsWith("```") || line.startsWith("|") ? `\\${line}` : line;
  }).join("\n");
  return { text, chars: codePoints(page) };
}

// ---------------------------------------------------------------- the result

const READER_IDENTITY = {
  run_id: "", source_format: "pdf", family: null, export_profile: "DRAFT_UNCERTIFIED", certified: false,
  converter_release: READER_RELEASE, blocks_truncated: false,
} as const;

/** The failed result for a code: the identity of a reader result, no text, no warnings, no units. */
export function readerFailedResult(code: string): FastLaneResult {
  return { ...READER_IDENTITY, status: "failed", error: code, markdown: null, warnings: [], units: [], images: [] };
}

/** The length of the JSON form of a text, in UTF-8 bytes: the measure of the text ceiling. */
export const textJsonBytes = (markdown: string): number => Buffer.byteLength(JSON.stringify(markdown));

/**
 * The package's value as a result of the fast lane. One unit per page (`kind: "page"`, its number from 1, no pictures): a
 * page with text is `pdf_text` with its count; a read page without text is `ocr_unavailable` with `ocr_not_configured`
 * when the document carries the flag `pdf_images`, else `pdf_text` with 0; a page that pdf.js did not read is
 * `ocr_unavailable` with `ocr_not_configured` and `content_not_read:page`. The stored text has, for page k, the line
 * `<!-- page: k -->`, an empty line and, when the page has text, its lines and an empty line; one line feed ends it. A text
 * whose JSON form is larger than `PDF_READER.maxTextJsonBytes` gives the failed result `resource_limit`. The result's
 * warnings hold `broken_text_layer` when the package marked the text incomplete.
 */
export function toReaderResult(extracted: ExtractSuccess, flags: readonly string[]): FastLaneResult {
  const pictures = flags.includes("pdf_images");
  const ceiling = PDF_READER.maxTextJsonBytes;
  const parts: string[] = [];
  const units: FastLaneUnit[] = [];
  // Every code unit is at least one byte of the JSON form: once the code units joined so far (with the two quotes, and
  // one line feed of a page's pair that the last page does not add) pass the ceiling, the text is over it. The exact
  // measure is taken at the end.
  let atLeast = 2;
  for (let i = 0; i < extracted.pages.length; i++) {
    const p = extracted.pages[i]!, k = i + 1;
    const anchor = `<!-- page: ${k} -->`;
    parts.push(anchor, "");
    atLeast += anchor.length + 2;
    if (p.status === "rejected") {
      units.push({ kind: "page", number: k, method: "ocr_unavailable", chars: 0, images: 0, warnings: ["ocr_not_configured", "content_not_read:page"] });
    } else {
      const { text, chars } = readerPageText(p.text);
      if (text) {
        parts.push(text, "");
        atLeast += text.length + 2;
        units.push({ kind: "page", number: k, method: "pdf_text", chars, images: 0, warnings: [] });
      } else if (pictures) {
        units.push({ kind: "page", number: k, method: "ocr_unavailable", chars: 0, images: 0, warnings: ["ocr_not_configured"] });
      } else {
        units.push({ kind: "page", number: k, method: "pdf_text", chars: 0, images: 0, warnings: [] });
      }
    }
    if (atLeast - 1 > ceiling) return readerFailedResult("resource_limit");
  }
  const markdown = parts.join("\n");
  if (textJsonBytes(markdown) > ceiling) return readerFailedResult("resource_limit");
  return { ...READER_IDENTITY, status: "ready", error: null, markdown, units, images: [],
           warnings: extracted.marks.incomplete ? ["broken_text_layer"] : [] };
}

/** The diagnostic fields of a done mark: the package's two marks, and the pages pdf.js did not read (1-based, ascending). */
export function readerDiagnostics(extracted: ExtractSuccess): {
  text_incomplete: boolean; text_degraded: boolean; pages_not_read: number[]; pages_not_read_count: number;
} {
  const notRead: number[] = [];
  extracted.pages.forEach((p, i) => { if (p.status === "rejected") notRead.push(i + 1); });
  return { text_incomplete: extracted.marks.incomplete === true, text_degraded: extracted.marks.degraded === true,
           pages_not_read: notRead.slice(0, PAGES_NOT_READ_MAX), pages_not_read_count: notRead.length };
}
