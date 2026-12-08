// Session-ended texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SESSION_PLAIN: Messages<typeof en.SESSION_PLAIN> = {
    ended: "Ihre Sitzung ist beendet. Melden Sie sich erneut an, Ihr Text bleibt erhalten",
    login: "Anmelden (in neuem Tab)",
    expired: "Ihre Anmeldung ist abgelaufen. Melden Sie sich erneut an.",
    back: "Nach der Anmeldung kehren Sie zur geöffneten Seite zurück.",
} as const;
