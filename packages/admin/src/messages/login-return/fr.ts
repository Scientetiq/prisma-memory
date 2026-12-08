// The session-ended texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SESSION_PLAIN: Messages<typeof en.SESSION_PLAIN> = {
    ended: "Votre session est fermée. Reconnectez-vous ; votre texte sera conservé",
    login: "Se connecter (dans un nouvel onglet)",
    expired: "Votre session a expiré. Reconnectez-vous.",
    back: "Après la connexion, vous reviendrez sur la page que vous aviez ouverte.",
} as const;
