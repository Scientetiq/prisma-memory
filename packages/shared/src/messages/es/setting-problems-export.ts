import { overlay } from "../../i18n-overlay.ts";
import type { SP_EXPORT } from "../setting-problems-export.ts";

export default overlay<typeof SP_EXPORT>()({
  trueOrFalse: "true o false",
  oneOf: "uno de: {exportSpaceRoles}",
  aWholeNumberFrom1To: "un número entero de 1 a {exportDailyMax}",
});
