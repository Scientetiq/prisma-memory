// French (fr) texts of ../setting-problems-model-names.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_NAMES } from "../setting-problems-model-names.ts";

export default overlay<typeof SP_MODEL_NAMES>()({
  removeTheSpacesAtTheStart: "retirez les espaces au début et à la fin du nom du modèle",
  theModelNameMustBeOne: "le nom du modèle doit tenir sur une ligne, sans caractère de contrôle",
  theModelNameIsLongerThan: "le nom du modèle dépasse {modelMax} caractères",
  theGeminiModelMustBeA: "le modèle Gemini doit être un nom simple composé de lettres, chiffres, points, traits de soulignement et tirets, sans segment de points",
});
