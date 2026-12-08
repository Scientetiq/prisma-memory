// Admin guard messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ADMIN_GUARD_TEXT: Messages<typeof en.ADMIN_GUARD_TEXT> = {
AUDITOR_DENIED: "Der Auditmodus ist schreibgeschützt. Wechseln Sie zurück in den Modus „Administration“, um Daten zu ändern.",
AUDITOR_ROLE_DENIED: "Sie sind mit der Rolle „Sicherheitsaudit“ angemeldet: Die Admin-Konsole ist schreibgeschützt."
};
