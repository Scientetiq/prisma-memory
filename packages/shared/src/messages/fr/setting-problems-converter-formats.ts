// French (fr) texts of ../setting-problems-converter-formats.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONVERTER_FORMATS } from "../setting-problems-converter-formats.ts";

export default overlay<typeof SP_CONVERTER_FORMATS>()({
  useAListOfQuotedFormats: "utilisez une liste de formats entre guillemets, par exemple [\"pdf\", \"docx\"]. Formats autorisés : {allowed}",
  unrecognizedFormatsAllowedFormatsLowercaseMacros: "formats non reconnus {value}. Formats autorisés : {allowed} (en minuscules ; les macros, .xls, HTML et EPUB ne sont pas acceptés)",
  formatsMustBeUnique: "les formats doivent être uniques",
  pdfIsAlwaysAcceptedKeepPdf: "PDF est toujours accepté. Conservez « pdf » dans la liste",
});
