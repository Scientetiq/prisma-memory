// German texts of ../upload-refusals.ts. Placeholders ({formats}, {list}, {last}, {example}, {format}, {ext}, {accepted}) stay as in the table; the format names (PDF, Word, DOCX, .xlsx …) are names and stay as they are.
import { overlay } from "../../i18n-overlay.ts";
import type { UPLOAD_REFUSAL } from "../upload-refusals.ts";

export default overlay<typeof UPLOAD_REFUSAL>()({
  accepted_formats: "Zulässige Formate: {formats}.",
  formats_text: "Text und Markdown",
  formats_list: "{list} und {last}",
  macros: "Dateien mit Makros werden nicht angenommen, weil sie ausführbaren Code enthalten können. Speichern Sie das Dokument ohne Makros ({example}) und laden Sie es erneut hoch.",
  macros_as_one: "zum Beispiel als {format}",
  macros_as_many: "zum Beispiel als {list} oder {last}",
  macros_as_pdf: "zum Beispiel als PDF",
  encrypted: "Die Datei scheint passwortgeschützt zu sein. Entfernen Sie das Passwort und laden Sie die Datei erneut hoch.",
  xls: "Ältere Excel-Tabellen (.xls) werden nicht angenommen. Speichern Sie die Tabelle als {format} und laden Sie sie erneut hoch.",
  xlsx: "Excel-Arbeitsmappen (.xlsx) werden nicht angenommen. Speichern Sie das Blatt als CSV und laden Sie es erneut hoch.",
  mismatch_pdf: "Der Dateiname endet auf .{ext}, aber der Inhalt ist keine PDF-Datei. Prüfen Sie die Datei und laden Sie sie erneut hoch.",
  mismatch_word: "Der Dateiname endet auf .{ext}, aber der Inhalt ist kein Word-Dokument. Prüfen Sie die Datei und laden Sie sie erneut hoch.",
  mismatch_powerpoint: "Der Dateiname endet auf .{ext}, aber der Inhalt ist keine PowerPoint-Präsentation. Prüfen Sie die Datei und laden Sie sie erneut hoch.",
  mismatch_excel: "Der Dateiname endet auf .{ext}, aber der Inhalt ist keine Excel-Tabelle. Prüfen Sie die Datei und laden Sie sie erneut hoch.",
  mismatch_csv: "Der Dateiname endet auf .{ext}, aber der Inhalt ist keine CSV-Datei. Prüfen Sie die Datei und laden Sie sie erneut hoch.",
  mismatch: "Der Inhalt der Datei passt nicht zum Dateinamen. Prüfen Sie die Datei und laden Sie sie erneut hoch. {accepted}",
  zip_bomb: "Das enthaltene Dokument ist zu groß. Teilen Sie es in mehrere Teile auf und laden Sie diese erneut hoch.",
  damaged: "Die Datei ist beschädigt. Speichern Sie eine neue Kopie und laden Sie sie erneut hoch.",
  unsupported: "Dieser Dateityp wird nicht angenommen. {accepted}",
});
