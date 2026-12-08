// German problems of the agent view settings (agent-view-settings.ts) (table ../setting-problems-agent-view.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_AGENT_VIEW } from "../setting-problems-agent-view.ts";

export default overlay<typeof SP_AGENT_VIEW>()({
  oneOf: "einer der Werte: {uploadDefaults}",
  trueOrFalse: "true oder false",
  anObject: "ein Objekt {enabled, max_items}",
  unknownFields: "unbekannte Felder: {extra}",
  enabledTrueOrFalse: "enabled — true oder false",
  maxItemsAnIntegerFrom1: "max_items — eine ganze Zahl von 1 bis {bulkOpenMax}",
});
