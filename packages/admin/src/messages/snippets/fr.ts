// The connection snippet placeholders in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  keyPlaceholder: "<clé personnelle mem_p_…>",
  beforeStartingCodex: "# avant de lancer codex :",
};
