import { overlay } from "../../i18n-overlay.ts";
import type { SP_DERIVATION } from "../setting-problems-derivation.ts";

export default overlay<typeof SP_DERIVATION>()({
  trueOrFalse: "true o false",
  aNumberFrom01To: "un número de 0.1 a 1 (1 significa sin reducción de peso)",
});
