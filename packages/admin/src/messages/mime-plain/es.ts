// File type labels in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const MIME_PLAIN: Messages<typeof en.MIME_PLAIN> = {
  "text/plain": "Texto", "text/markdown": "Texto con formato (Markdown)", "text/x-markdown": "Texto con formato (Markdown)", "text/html": "Página web",
  "text/csv": "Hoja de cálculo (CSV)", "text/vtt": "Subtítulos", "application/x-subrip": "Subtítulos", "application/json": "Datos (JSON)", "application/pdf": "PDF",
  "application/msword": "Documento de Word", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Documento de Word",
  "application/rtf": "Documento RTF", "text/rtf": "Documento RTF", "application/vnd.oasis.opendocument.text": "Documento OpenDocument",
  "application/vnd.ms-excel": "Hoja de cálculo de Excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Hoja de cálculo de Excel",
  "application/vnd.ms-powerpoint": "Presentación de PowerPoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation": "Presentación de PowerPoint",
  "application/vnd.oasis.opendocument.presentation": "Presentación OpenDocument", "application/vnd.oasis.opendocument.spreadsheet": "Hoja de cálculo OpenDocument",
  "message/rfc822": "Correo electrónico", "application/zip": "Archivo ZIP",
};
export const kinds: Messages<typeof en.kinds> = {"file": "Archivo", "image": "Imagen", "audio": "Grabación de audio", "video": "Grabación de video", "text": "Texto"};
