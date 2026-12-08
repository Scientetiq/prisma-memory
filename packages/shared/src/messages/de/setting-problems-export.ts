// German problems of the export settings (export/settings.ts) (table ../setting-problems-export.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_EXPORT } from "../setting-problems-export.ts";

export default overlay<typeof SP_EXPORT>()({
  trueOrFalse: "true oder false",
  oneOf: "einer der Werte: {exportSpaceRoles}",
  aWholeNumberFrom1To: "eine ganze Zahl von 1 bis {exportDailyMax}",
});
