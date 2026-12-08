// Process states in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PROCESS_STATE: Messages<typeof en.PROCESS_STATE> = { busy: "En preparación", done: "Listo", failed: "No se pudo preparar" };
