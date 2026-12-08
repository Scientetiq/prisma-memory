import type { Messages } from "../../i18n/core";
import type * as en from "./en";
// The process-state labels in German. Same constants and keys as en.ts.
export const PROCESS_STATE: Messages<typeof en.PROCESS_STATE> = { busy: "Wird vorbereitet", done: "Fertig", failed: "Vorbereitung fehlgeschlagen" };
