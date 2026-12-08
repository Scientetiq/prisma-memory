// German problems of the night token cap setting (night-cap.ts) (table ../setting-problems-night-cap.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_NIGHT_CAP } from "../setting-problems-night-cap.ts";

export default overlay<typeof SP_NIGHT_CAP>()({
  aWholeNumberOfTokensFrom: "eine ganze Zahl von Tokens von {fmtNumber} bis {fmtNumber2}",
  theNighttimeTokenCapCannotBe: "Das Token-Limit für die Nacht darf nicht leer sein: Geben Sie {range} ein",
});
