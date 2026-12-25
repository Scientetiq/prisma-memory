// Spanish texts of ../upload-refusals.ts. Format names (PDF, Word, DOCX, .xlsx ...) are names and stay as written; {formats}, {list}, {last}, {example}, {format}, {ext}, {accepted} are data.
import { overlay } from "../../i18n-overlay.ts";
import type { UPLOAD_REFUSAL } from "../upload-refusals.ts";

export default overlay<typeof UPLOAD_REFUSAL>()({
  accepted_formats: "Formatos admitidos: {formats}.",
  formats_text: "texto y markdown",
  formats_list: "{list} y {last}",
  macros: "No se admiten archivos con macros porque pueden contener código ejecutable. Guarda el documento sin macros ({example}) y vuelve a subirlo.",
  macros_as_one: "por ejemplo, como {format}",
  macros_as_many: "por ejemplo, como {list} o {last}",
  macros_as_pdf: "por ejemplo, como PDF",
  encrypted: "Parece que el archivo está protegido con contraseña. Quita la contraseña y vuelve a subirlo.",
  xls: "No se admiten las hojas de cálculo antiguas de Excel (.xls). Guarda la hoja de cálculo como {format} y vuelve a subirla.",
  xlsx: "No se admiten los libros de Excel (.xlsx). Guarda la hoja como CSV y vuelve a subirla.",
  mismatch_pdf: "El nombre del archivo termina en .{ext}, pero su contenido no es un PDF. Revisa el archivo y vuelve a subirlo.",
  mismatch_word: "El nombre del archivo termina en .{ext}, pero su contenido no es un documento de Word. Revisa el archivo y vuelve a subirlo.",
  mismatch_powerpoint: "El nombre del archivo termina en .{ext}, pero su contenido no es una presentación de PowerPoint. Revisa el archivo y vuelve a subirlo.",
  mismatch_excel: "El nombre del archivo termina en .{ext}, pero su contenido no es una hoja de cálculo de Excel. Revisa el archivo y vuelve a subirlo.",
  mismatch_csv: "El nombre del archivo termina en .{ext}, pero su contenido no es un archivo CSV. Revisa el archivo y vuelve a subirlo.",
  mismatch: "El contenido del archivo no coincide con su nombre. Revisa el archivo y vuelve a subirlo. {accepted}",
  zip_bomb: "El documento que contiene es demasiado grande. Divídelo en partes y vuelve a subirlas.",
  damaged: "El archivo está dañado. Guarda una copia nueva y vuelve a subirla.",
  unsupported: "No se admite este tipo de archivo. {accepted}",
});
