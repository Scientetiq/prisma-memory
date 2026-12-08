/**
 * The setting validator of `integrations.converter_formats`. It lives apart from document-formats.ts: that file is
 * outcome code of the document engine, whose fingerprint must not reach the language machinery.
 */
import { tr } from "@memory/i18n/context";
import { CONVERTER_FORMATS, type ConverterFormat } from "./document-formats.ts";
import { SP_CONVERTER_FORMATS } from "./messages/setting-problems-converter-formats.ts";

const isFormat = (v: unknown): v is ConverterFormat => typeof v === "string" && (CONVERTER_FORMATS as readonly string[]).includes(v);

export function converterFormatsProblem(v: unknown): string | null {
  const allowed = CONVERTER_FORMATS.join(", ");
  if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) return tr(SP_CONVERTER_FORMATS.useAListOfQuotedFormats, { allowed });
  const bad = v.filter((x) => !isFormat(x));
  if (bad.length) return tr(SP_CONVERTER_FORMATS.unrecognizedFormatsAllowedFormatsLowercaseMacros, { value: bad.map((x) => JSON.stringify(x)).join(", "), allowed });
  if (new Set(v).size !== v.length) return tr(SP_CONVERTER_FORMATS.formatsMustBeUnique);
  if (!v.includes("pdf")) return tr(SP_CONVERTER_FORMATS.pdfIsAlwaysAcceptedKeepPdf);
  return null;
}
