import { overlay } from "../../i18n-overlay.ts";
import type { SP_AGENT_VIEW } from "../setting-problems-agent-view.ts";

export default overlay<typeof SP_AGENT_VIEW>()({
  oneOf: "uno de: {uploadDefaults}",
  trueOrFalse: "true o false",
  anObject: "un objeto {enabled, max_items}",
  unknownFields: "campos desconocidos: {extra}",
  enabledTrueOrFalse: "enabled: true o false",
  maxItemsAnIntegerFrom1: "max_items: un entero de 1 a {bulkOpenMax}",
});
