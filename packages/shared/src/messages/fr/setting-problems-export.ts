// French (fr) texts of ../setting-problems-export.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_EXPORT } from "../setting-problems-export.ts";

export default overlay<typeof SP_EXPORT>()({
  trueOrFalse: "true ou false",
  oneOf: "l’une des valeurs : {exportSpaceRoles}",
  aWholeNumberFrom1To: "un nombre entier de 1 à {exportDailyMax}",
});
