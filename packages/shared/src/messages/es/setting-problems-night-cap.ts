import { overlay } from "../../i18n-overlay.ts";
import type { SP_NIGHT_CAP } from "../setting-problems-night-cap.ts";

export default overlay<typeof SP_NIGHT_CAP>()({
  aWholeNumberOfTokensFrom: "un número entero de tokens de {fmtNumber} a {fmtNumber2}",
  theNighttimeTokenCapCannotBe:
    "el límite nocturno de tokens no puede estar vacío: indica {range}",
});
