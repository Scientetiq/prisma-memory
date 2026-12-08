// French (fr) texts of ../setting-problems-agent-view.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_AGENT_VIEW } from "../setting-problems-agent-view.ts";

export default overlay<typeof SP_AGENT_VIEW>()({
  oneOf: "l’une des valeurs : {uploadDefaults}",
  trueOrFalse: "true ou false",
  anObject: "un objet {enabled, max_items}",
  unknownFields: "champs inconnus : {extra}",
  enabledTrueOrFalse: "enabled : true ou false",
  maxItemsAnIntegerFrom1: "max_items : un entier de 1 à {bulkOpenMax}",
});
