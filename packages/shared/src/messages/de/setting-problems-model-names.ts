// German problems of model names (models/names.ts) (table ../setting-problems-model-names.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_NAMES } from "../setting-problems-model-names.ts";

export default overlay<typeof SP_MODEL_NAMES>()({
  removeTheSpacesAtTheStart: "Leerzeichen am Anfang und am Ende des Modellnamens entfernen",
  theModelNameMustBeOne: "Der Modellname muss eine Zeile ohne Steuerzeichen sein",
  theModelNameIsLongerThan: "Der Modellname ist länger als {modelMax} Zeichen",
  theGeminiModelMustBeA: "Das Gemini-Modell muss ein einfacher Name aus Buchstaben, Ziffern, Punkten, Unterstrichen und Bindestrichen ohne Punkt-Segmente sein",
});
