/**
 * The words of an upload refusal of the format check (sniffDocument gives the structural result: the refusal code, the
 * extension named, the kind the name claims). They live apart from document-formats.ts, as converterFormatsProblem
 * does: that file is outcome code of the document engine, whose fingerprint must not reach the language machinery.
 * The upload zone of the web app shows these words to the person; an agent that uploads a file reads them.
 */
import { tr } from "@memory/i18n/context";
import { CONVERTER_FORMAT_KIND, CONVERTER_FORMATS, type ConverterFormat, type ConverterFormatKind, type SniffResult } from "./document-formats.ts";
import { UPLOAD_REFUSAL } from "./messages/upload-refusals.ts";

const KIND_GROUPS: ReadonlyArray<[ConverterFormatKind, string]> = [["pdf", "PDF"], ["word", "Word"], ["powerpoint", "PowerPoint"], ["excel", "Excel"]];

/** The accepted formats by kind. CSV alone of the spreadsheets is named "CSV": beside "Excel" it would promise a workbook. */
export function acceptedFormatsLine(formats: readonly ConverterFormat[]): string {
  const parts: string[] = [];
  for (const [kind, title] of KIND_GROUPS) {
    const of = CONVERTER_FORMATS.filter((f) => formats.includes(f) && CONVERTER_FORMAT_KIND[f] === kind);
    if (!of.length) continue;
    parts.push(kind === "pdf" ? title : of.length === 1 && of[0] === "csv" ? "CSV" : `${title} (${of.map((f) => f.toUpperCase()).join(", ")})`);
  }
  const last = tr(UPLOAD_REFUSAL.formats_text);
  return parts.length ? tr(UPLOAD_REFUSAL.formats_list, { list: parts.join(", "), last }) : last;
}

const MISMATCH = {
  pdf: UPLOAD_REFUSAL.mismatch_pdf, word: UPLOAD_REFUSAL.mismatch_word, powerpoint: UPLOAD_REFUSAL.mismatch_powerpoint,
  excel: UPLOAD_REFUSAL.mismatch_excel, csv: UPLOAD_REFUSAL.mismatch_csv,
} as const;

/**
 * `format` — the recognised format of a file that is refused because the format is not accepted now: a workbook .xlsx where
 * CSV is accepted gets the advice to save the sheet as CSV.
 */
export function sniffRefusalText(r: Extract<SniffResult, { ok: false }> | { refusal: "unsupported"; format?: ConverterFormat },
                                 formats: readonly ConverterFormat[]): string {
  const accepted = (): string => tr(UPLOAD_REFUSAL.accepted_formats, { formats: acceptedFormatsLine(formats) });
  switch (r.refusal) {
    case "macros": {
      const office = (["docx", "pptx", "xlsx"] as const).filter((f) => formats.includes(f)).map((f) => `.${f}`);
      const example = office.length === 0 ? tr(UPLOAD_REFUSAL.macros_as_pdf)
        : office.length === 1 ? tr(UPLOAD_REFUSAL.macros_as_one, { format: office[0]! })
        : tr(UPLOAD_REFUSAL.macros_as_many, { list: office.slice(0, -1).join(", "), last: office.at(-1)! });
      return tr(UPLOAD_REFUSAL.macros, { example });
    }
    case "encrypted": return tr(UPLOAD_REFUSAL.encrypted);
    case "xls": return tr(UPLOAD_REFUSAL.xls, { format: formats.includes("xlsx") ? ".xlsx" : formats.includes("csv") ? ".csv" : "PDF" });
    case "mismatch": {
      const m = r as Extract<SniffResult, { ok: false }>;
      return m.ext && m.named ? tr(MISMATCH[m.named], { ext: m.ext }) : tr(UPLOAD_REFUSAL.mismatch, { accepted: accepted() });
    }
    case "zip_bomb": return tr(UPLOAD_REFUSAL.zip_bomb);
    case "damaged": return tr(UPLOAD_REFUSAL.damaged);
    default:
      if ("format" in r && r.format === "xlsx" && formats.includes("csv")) return tr(UPLOAD_REFUSAL.xlsx);
      return tr(UPLOAD_REFUSAL.unsupported, { accepted: accepted() });
  }
}
