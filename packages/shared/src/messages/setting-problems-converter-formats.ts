// Setting problems of document-formats.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_CONVERTER_FORMATS = defineMessages("shared.setting-problems-converter-formats", {
  useAListOfQuotedFormats: {
    en: "use a list of quoted formats such as [\"pdf\", \"docx\"]. Allowed formats: {allowed}",
    ru: "укажите список форматов в кавычках, например [\"pdf\", \"docx\"]. Допустимые форматы: {allowed}",
  },
  unrecognizedFormatsAllowedFormatsLowercaseMacros: {
    en: "unrecognized formats {value}. Allowed formats: {allowed} (lowercase; macros, .xls, HTML and EPUB are not accepted)",
    ru: "нераспознанные форматы {value}. Допустимые форматы: {allowed} (строчными буквами; макросы, .xls, HTML и EPUB не принимаются)",
  },
  formatsMustBeUnique: {
    en: "formats must be unique",
    ru: "форматы не должны повторяться",
  },
  pdfIsAlwaysAcceptedKeepPdf: {
    en: "PDF is always accepted. Keep \"pdf\" in the list",
    ru: "PDF принимается всегда. Оставьте \"pdf\" в списке",
  },
});
