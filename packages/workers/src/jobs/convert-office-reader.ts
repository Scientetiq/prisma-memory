// Stage `converted` for a CSV without an external converter: the table is read by the office reader of the converter
// package (`@memory/converter/office`), which runs each document in a short-lived child process of its own, and written as
// the stored text by the shared renderer (`@memory/shared/doc-render`). The slot, the claim and the waits are those of
// the PDF reader (convert-pdf-reader.ts); convert.ts joins the parts.
import { extractOffice } from "@memory/converter/office";
import type { OfficeOutcome } from "@memory/converter/office";
import { ConverterNoText, decodeText, legacyCharsetOf, legacyCharsetOrNull, type FastLaneResult } from "@memory/shared";
import { renderOffice } from "@memory/shared/doc-render";
import type { Ctx } from "../ctx.ts";

/** The reader's dependencies; a test may replace a member. */
export const officeReaderDeps = { extract: extractOffice };

/**
 * The reader's limits. `timeoutMs` and `maxPayload` go to `extract`; `maxInputBytes` and `storageMs` bound the read of the
 * original from storage. The limit of the stored text is the renderer's own. Tests may lower a member.
 */
export const OFFICE_READER = { timeoutMs: 120_000, maxInputBytes: 4_194_304, maxPayload: 8_388_608, storageMs: 20_000 };

/** What names the reader in a mark: they are the same at every end of a pass that read a document. */
export const OFFICE_IDENTITY_FIELDS = { result_path: "office_text", source_format: "csv", converter_release: "office-text-1" };

/**
 * The document as the child takes it, UTF-8 text: the stored bytes read with the code page recorded at upload, or with the
 * configured one when the record names none. A file in UTF-8 or UTF-16 is recognised by its bytes whatever is recorded.
 */
export function officeSource(bytes: Uint8Array, recorded: unknown, settings: Ctx["settings"]): Uint8Array {
  return Buffer.from(decodeText(bytes, legacyCharsetOrNull(recorded) ?? legacyCharsetOf(settings)), "utf8");
}

const OFFICE_IDENTITY = {
  run_id: "", source_format: OFFICE_IDENTITY_FIELDS.source_format, family: null, export_profile: "DRAFT_UNCERTIFIED", certified: false,
  converter_release: OFFICE_IDENTITY_FIELDS.converter_release, blocks_truncated: false,
} as const;

/** The failed result for a code: the identity of a reader result, no text, no warnings, no units. */
export function officeFailedResult(code: string): FastLaneResult {
  return { ...OFFICE_IDENTITY, status: "failed", error: code, markdown: null, warnings: [], units: [], images: [] };
}

/** The error of a table without text, with the size of the text the renderer gave. */
export type OfficeNoText = ConverterNoText & { textJsonBytes: number };

/**
 * The child's outcome as a result of the fast lane, with the size of the stored text (the UTF-8 bytes of its JSON form)
 * when a text was rendered. A refusal keeps its code; a success of a format this reader did not ask for is
 * `converter_output_invalid`; a text over the renderer's limit is `resource_limit`, with the size it would have. A table
 * without text throws ConverterNoText, and the size goes with the error as `textJsonBytes`.
 */
export function toOfficeResult(got: OfficeOutcome): { result: FastLaneResult; textJsonBytes: number | null } {
  if (!got.ok) return { result: officeFailedResult(got.code), textJsonBytes: null };
  if (got.format !== "csv") return { result: officeFailedResult("converter_output_invalid"), textJsonBytes: null };
  const rendered = renderOffice(got);
  const { textJsonBytes } = rendered;
  if (!rendered.ok) return { result: officeFailedResult("resource_limit"), textJsonBytes };
  if (rendered.text === "") throw Object.assign(new ConverterNoText("no text was found in the file: the table is empty"), { textJsonBytes });
  return {
    result: { ...OFFICE_IDENTITY, status: "ready", error: null, markdown: rendered.text, warnings: [], units: rendered.units, images: [] },
    textJsonBytes,
  };
}

/**
 * The fields of the log line of one reading: sizes, codes and counts, nothing of the document. `code` and `textJsonBytes`
 * say how the reading ended; the limit and the measure are those of a refusal of the child, the records and the time are
 * facts that only a success has.
 */
export function officeReadFields(recordId: string, bytes: number, got: OfficeOutcome, code: string | null, textJsonBytes: number | null): Record<string, unknown> {
  return {
    record_id: recordId, bytes, code, limit: got.ok ? null : got.limit ?? null, measured: got.ok ? null : got.measured ?? null,
    text_json_bytes: textJsonBytes, records: got.ok ? got.facts.records : null, read_ms: got.ok ? got.facts.ms : null,
  };
}
