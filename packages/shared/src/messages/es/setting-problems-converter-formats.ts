import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONVERTER_FORMATS } from "../setting-problems-converter-formats.ts";

export default overlay<typeof SP_CONVERTER_FORMATS>()({
  useAListOfQuotedFormats:
    "usa una lista de formatos entre comillas, como [\"pdf\", \"docx\"]. Formatos admitidos: {allowed}",
  unrecognizedFormatsAllowedFormatsLowercaseMacros:
    "formatos no reconocidos {value}. Formatos admitidos: {allowed} (en minúsculas; no se aceptan macros, .xls, HTML ni EPUB)",
  formatsMustBeUnique: "los formatos deben ser únicos",
  pdfIsAlwaysAcceptedKeepPdf: "PDF se acepta siempre. Mantén \"pdf\" en la lista",
});
