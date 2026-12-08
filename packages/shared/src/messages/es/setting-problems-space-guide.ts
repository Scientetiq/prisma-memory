import { overlay } from "../../i18n-overlay.ts";
import type { SP_SPACE_GUIDE } from "../setting-problems-space-guide.ts";

export default overlay<typeof SP_SPACE_GUIDE>()({
  unexpectedFields: "campos no esperados: {extra}",
  maxTokensTokensForTheEntire:
    "max_tokens (tokens de toda la guía) debe ser un entero de {maxTokensRange} a {maxTokensRange2}",
  objectFields: "objeto {fields}",
});
