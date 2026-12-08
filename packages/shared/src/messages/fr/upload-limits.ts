// French (fr) texts of ../upload-limits.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../upload-limits.ts";

export default overlay<typeof M>()({
  mib: "{n} Mio",
  gib: "{n} Gio",
  daily_refusal: "La limite quotidienne d’importation est atteinte : une personne peut importer jusqu’à {files} fichiers et {volume} par jour. Vous pourrez continuer demain, ou demander à l’équipe d’administration de la mémoire de relever la limite. La lecture et la recherche fonctionnent comme d’habitude",
});
