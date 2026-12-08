// German problems of the space guide settings (space-guide.ts) (table ../setting-problems-space-guide.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_SPACE_GUIDE } from "../setting-problems-space-guide.ts";

export default overlay<typeof SP_SPACE_GUIDE>()({
  unexpectedFields: "unerwartete Felder: {extra}",
  maxTokensTokensForTheEntire: "max_tokens (Tokens für den gesamten Leitfaden) muss eine ganze Zahl von {maxTokensRange} bis {maxTokensRange2} sein",
  objectFields: "Objekt {fields}",
});
