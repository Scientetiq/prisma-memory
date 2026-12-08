// Messages in the language of the current request, in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ADMIN_GUARD_TEXT: Messages<typeof en.ADMIN_GUARD_TEXT> = {
AUDITOR_DENIED: "Le mode auditeur est en lecture seule. Repassez en mode « Administrateur » pour modifier des données.",
AUDITOR_ROLE_DENIED: "Vous êtes connecté avec le rôle d’auditeur de sécurité : la console d’administration est en lecture seule."
};
