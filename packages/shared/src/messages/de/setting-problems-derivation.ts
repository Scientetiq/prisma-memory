// German problems of the derivation settings (derivation.ts) (table ../setting-problems-derivation.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_DERIVATION } from "../setting-problems-derivation.ts";

export default overlay<typeof SP_DERIVATION>()({
  trueOrFalse: "true oder false",
  aNumberFrom01To: "eine Zahl von 0.1 bis 1 (1 bedeutet keine Abwertung)",
});
