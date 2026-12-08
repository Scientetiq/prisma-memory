// Sign-in return messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SESSION_PLAIN: Messages<typeof en.SESSION_PLAIN> = {
    ended: "Tu sesión ha terminado. Inicia sesión de nuevo. Se conservará tu texto",
    login: "Iniciar sesión (pestaña nueva)",
    expired: "Tu sesión ha caducado. Inicia sesión de nuevo.",
    back: "Al iniciar sesión, volverás a la página que abriste.",
} as const;
