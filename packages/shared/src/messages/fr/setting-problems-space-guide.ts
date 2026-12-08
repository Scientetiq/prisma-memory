// French (fr) texts of ../setting-problems-space-guide.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_SPACE_GUIDE } from "../setting-problems-space-guide.ts";

export default overlay<typeof SP_SPACE_GUIDE>()({
  unexpectedFields: "champs inattendus : {extra}",
  maxTokensTokensForTheEntire: "max_tokens (jetons pour l’ensemble du guide) doit être un entier de {maxTokensRange} à {maxTokensRange2}",
  objectFields: "objet {fields}",
});
