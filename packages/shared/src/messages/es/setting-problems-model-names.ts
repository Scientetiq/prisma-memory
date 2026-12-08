import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_NAMES } from "../setting-problems-model-names.ts";

export default overlay<typeof SP_MODEL_NAMES>()({
  removeTheSpacesAtTheStart:
    "quita los espacios del principio y del final del nombre del modelo",
  theModelNameMustBeOne:
    "el nombre del modelo debe estar en una sola línea y sin caracteres de control",
  theModelNameIsLongerThan: "el nombre del modelo tiene más de {modelMax} caracteres",
  theGeminiModelMustBeA:
    "el modelo Gemini debe ser un nombre sencillo de letras, dígitos, puntos, guiones bajos y guiones, sin segmentos de puntos",
});
