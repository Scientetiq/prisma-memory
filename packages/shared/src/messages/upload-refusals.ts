// The refusals of an upload that the format check gives (sniff-refusal-text.ts): the upload zone of the web app shows
// them to the person, an agent that uploads a file reads them. Rendered for the caller by the one rule of
// request-locale.ts. The format names (PDF, Word, DOCX, .xlsx …) are names, not words: they stay as they are.
import { defineMessages } from "./define.ts";

export const UPLOAD_REFUSAL = defineMessages("shared.upload-refusals", {
  /** {formats} — the accepted formats, as formats_list builds them. */
  accepted_formats: {
    en: "Accepted formats: {formats}.",
    ru: "Принимаются форматы: {formats}.",
  },
  /** The last item of the list of accepted formats: plain text files are always accepted. */
  formats_text: {
    en: "text and markdown",
    ru: "текст и markdown",
  },
  /** {list} — format groups joined by ", " (PDF, Word (DOCX, DOC)); {last} — the last item (formats_text). */
  formats_list: {
    en: "{list}, {last}",
    ru: "{list}, {last}",
  },
  /** {example} — macros_as_one, macros_as_many or macros_as_pdf. */
  macros: {
    en: "Files with macros are not accepted because they can contain executable code. Save the document without macros ({example}) and upload it again.",
    ru: "Файлы с макросами не принимаются, потому что могут содержать исполняемый код. Сохраните документ без макросов ({example}) и загрузите его снова.",
  },
  /** {format} — one extension, .docx */
  macros_as_one: {
    en: "for example, as {format}",
    ru: "например, как {format}",
  },
  /** {list} — extensions joined by ", " (.docx, .pptx); {last} — the last extension (.xlsx). */
  macros_as_many: {
    en: "for example, as {list} or {last}",
    ru: "например, как {list} или {last}",
  },
  macros_as_pdf: {
    en: "for example, as PDF",
    ru: "например, как PDF",
  },
  encrypted: {
    en: "The file appears to be password-protected. Remove the password and upload it again.",
    ru: "Похоже, файл защищён паролем. Снимите пароль и загрузите файл снова.",
  },
  /** {format} — .xlsx, .csv or PDF: the format that will be accepted now. */
  xls: {
    en: "Older Excel spreadsheets (.xls) are not accepted. Save the spreadsheet as {format} and upload it again.",
    ru: "Старые таблицы Excel (.xls) не принимаются. Сохраните таблицу как {format} и загрузите её снова.",
  },
  /** Shown only where a CSV is accepted and a workbook is not. */
  xlsx: {
    en: "Excel workbooks (.xlsx) are not accepted. Save the sheet as CSV and upload it again.",
    ru: "Книги Excel (.xlsx) не принимаются. Сохраните лист как CSV и загрузите его снова.",
  },
  /** {ext} — the extension the uploader named, without the dot. */
  mismatch_pdf: {
    en: "The filename ends in .{ext}, but its content is not a PDF. Check the file and upload it again.",
    ru: "Имя файла заканчивается на .{ext}, но его содержимое — не PDF. Проверьте файл и загрузите его снова.",
  },
  mismatch_word: {
    en: "The filename ends in .{ext}, but its content is not a Word document. Check the file and upload it again.",
    ru: "Имя файла заканчивается на .{ext}, но его содержимое — не документ Word. Проверьте файл и загрузите его снова.",
  },
  mismatch_powerpoint: {
    en: "The filename ends in .{ext}, but its content is not a PowerPoint presentation. Check the file and upload it again.",
    ru: "Имя файла заканчивается на .{ext}, но его содержимое — не презентация PowerPoint. Проверьте файл и загрузите его снова.",
  },
  mismatch_excel: {
    en: "The filename ends in .{ext}, but its content is not an Excel spreadsheet. Check the file and upload it again.",
    ru: "Имя файла заканчивается на .{ext}, но его содержимое — не таблица Excel. Проверьте файл и загрузите его снова.",
  },
  mismatch_csv: {
    en: "The filename ends in .{ext}, but its content is not a CSV file. Check the file and upload it again.",
    ru: "Имя файла заканчивается на .{ext}, но его содержимое — не файл CSV. Проверьте файл и загрузите его снова.",
  },
  /** {accepted} — accepted_formats. */
  mismatch: {
    en: "The file contents do not match the filename. Check the file and upload it again. {accepted}",
    ru: "Содержимое файла не соответствует его имени. Проверьте файл и загрузите его снова. {accepted}",
  },
  zip_bomb: {
    en: "The document inside is too large. Split it into parts and upload them again.",
    ru: "Документ внутри слишком большой. Разбейте его на части и загрузите снова.",
  },
  damaged: {
    en: "The file is damaged. Save a new copy and upload it again.",
    ru: "Файл повреждён. Сохраните новую копию и загрузите её снова.",
  },
  /** {accepted} — accepted_formats. */
  unsupported: {
    en: "This file type is not accepted. {accepted}",
    ru: "Файлы такого типа не принимаются. {accepted}",
  },
});
