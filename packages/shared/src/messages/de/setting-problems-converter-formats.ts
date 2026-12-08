// German problems of the converter formats setting (document-formats.ts) (table ../setting-problems-converter-formats.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONVERTER_FORMATS } from "../setting-problems-converter-formats.ts";

export default overlay<typeof SP_CONVERTER_FORMATS>()({
  useAListOfQuotedFormats: "Verwenden Sie eine Liste von Formaten in Anführungszeichen, zum Beispiel [\"pdf\", \"docx\"]. Erlaubte Formate: {allowed}",
  unrecognizedFormatsAllowedFormatsLowercaseMacros: "nicht erkannte Formate {value}. Erlaubte Formate: {allowed} (Kleinbuchstaben; Makros, .xls, HTML und EPUB werden nicht akzeptiert)",
  formatsMustBeUnique: "Formate dürfen nur einmal vorkommen",
  pdfIsAlwaysAcceptedKeepPdf: "PDF wird immer akzeptiert. „pdf“ in der Liste lassen",
});
