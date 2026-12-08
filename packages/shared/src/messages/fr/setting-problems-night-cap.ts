// French (fr) texts of ../setting-problems-night-cap.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_NIGHT_CAP } from "../setting-problems-night-cap.ts";

export default overlay<typeof SP_NIGHT_CAP>()({
  aWholeNumberOfTokensFrom: "un nombre entier de jetons de {fmtNumber} à {fmtNumber2}",
  theNighttimeTokenCapCannotBe: "la limite nocturne de jetons ne peut pas être vide : saisissez {range}",
});
