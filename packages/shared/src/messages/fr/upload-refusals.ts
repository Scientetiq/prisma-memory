// French (fr) texts of ../upload-refusals.ts. Placeholders stay as in the table; format names (PDF, Word, DOCX, .xlsx …) are names, not words.
import { overlay } from "../../i18n-overlay.ts";
import type { UPLOAD_REFUSAL } from "../upload-refusals.ts";

export default overlay<typeof UPLOAD_REFUSAL>()({
  accepted_formats: "Formats acceptés : {formats}.",
  formats_text: "texte et markdown",
  formats_list: "{list} et {last}",
  macros: "Les fichiers avec macros ne sont pas acceptés, car ils peuvent contenir du code exécutable. Enregistrez le document sans macros ({example}), puis envoyez-le de nouveau.",
  macros_as_one: "par exemple au format {format}",
  macros_as_many: "par exemple aux formats {list} ou {last}",
  macros_as_pdf: "par exemple au format PDF",
  encrypted: "Le fichier semble protégé par un mot de passe. Retirez le mot de passe, puis envoyez-le de nouveau.",
  xls: "Les anciens classeurs Excel (.xls) ne sont pas acceptés. Enregistrez le classeur au format {format}, puis envoyez-le de nouveau.",
  xlsx: "Les classeurs Excel (.xlsx) ne sont pas acceptés. Enregistrez la feuille au format CSV, puis envoyez-la de nouveau.",
  mismatch_pdf: "Le nom du fichier se termine par .{ext}, mais son contenu n’est pas un PDF. Vérifiez le fichier, puis envoyez-le de nouveau.",
  mismatch_word: "Le nom du fichier se termine par .{ext}, mais son contenu n’est pas un document Word. Vérifiez le fichier, puis envoyez-le de nouveau.",
  mismatch_powerpoint: "Le nom du fichier se termine par .{ext}, mais son contenu n’est pas une présentation PowerPoint. Vérifiez le fichier, puis envoyez-le de nouveau.",
  mismatch_excel: "Le nom du fichier se termine par .{ext}, mais son contenu n’est pas un classeur Excel. Vérifiez le fichier, puis envoyez-le de nouveau.",
  mismatch_csv: "Le nom du fichier se termine par .{ext}, mais son contenu n’est pas un fichier CSV. Vérifiez le fichier, puis envoyez-le de nouveau.",
  mismatch: "Le contenu du fichier ne correspond pas à son nom. Vérifiez le fichier, puis envoyez-le de nouveau. {accepted}",
  zip_bomb: "Le document contenu dans le fichier est trop volumineux. Découpez-le en plusieurs parties, puis envoyez-les de nouveau.",
  damaged: "Le fichier est endommagé. Enregistrez-en une nouvelle copie, puis envoyez-la de nouveau.",
  unsupported: "Ce type de fichier n’est pas accepté. {accepted}",
});
