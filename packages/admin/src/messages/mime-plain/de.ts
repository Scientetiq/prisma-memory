// File type names in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const MIME_PLAIN: Messages<typeof en.MIME_PLAIN> = {
  "text/plain": "Text", "text/markdown": "Formatierter Text (Markdown)", "text/x-markdown": "Formatierter Text (Markdown)", "text/html": "Webseite",
  "text/csv": "Tabelle (CSV)", "text/vtt": "Untertitel", "application/x-subrip": "Untertitel", "application/json": "Daten (JSON)", "application/pdf": "PDF",
  "application/msword": "Word-Dokument", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word-Dokument",
  "application/rtf": "RTF-Dokument", "text/rtf": "RTF-Dokument", "application/vnd.oasis.opendocument.text": "OpenDocument-Dokument",
  "application/vnd.ms-excel": "Excel-Tabelle", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Excel-Tabelle",
  "application/vnd.ms-powerpoint": "PowerPoint-Präsentation", "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PowerPoint-Präsentation",
  "application/vnd.oasis.opendocument.presentation": "OpenDocument-Präsentation", "application/vnd.oasis.opendocument.spreadsheet": "OpenDocument-Tabelle",
  "message/rfc822": "E-Mail", "application/zip": "ZIP-Archiv",
};
export const kinds: Messages<typeof en.kinds> = {"file": "Datei", "image": "Bild", "audio": "Audioaufnahme", "video": "Videoaufnahme", "text": "Text"};
