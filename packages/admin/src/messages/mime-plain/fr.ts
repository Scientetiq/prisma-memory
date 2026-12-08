// Plain names of file types in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const MIME_PLAIN: Messages<typeof en.MIME_PLAIN> = {
  "text/plain": "Texte", "text/markdown": "Texte mis en forme (Markdown)", "text/x-markdown": "Texte mis en forme (Markdown)", "text/html": "Page web",
  "text/csv": "Tableur (CSV)", "text/vtt": "Sous-titres", "application/x-subrip": "Sous-titres", "application/json": "Données (JSON)", "application/pdf": "PDF",
  "application/msword": "Document Word", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Document Word",
  "application/rtf": "Document RTF", "text/rtf": "Document RTF", "application/vnd.oasis.opendocument.text": "Document OpenDocument",
  "application/vnd.ms-excel": "Classeur Excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Classeur Excel",
  "application/vnd.ms-powerpoint": "Présentation PowerPoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation": "Présentation PowerPoint",
  "application/vnd.oasis.opendocument.presentation": "Présentation OpenDocument", "application/vnd.oasis.opendocument.spreadsheet": "Classeur OpenDocument",
  "message/rfc822": "E-mail", "application/zip": "Archive ZIP",
};
export const kinds: Messages<typeof en.kinds> = {"file": "Fichier", "image": "Image", "audio": "Enregistrement audio", "video": "Enregistrement vidéo", "text": "Texte"};
