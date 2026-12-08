// Browser-side WebAuthn messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const BROWSER_TEXT: Messages<typeof en.BROWSER_TEXT> = {
  notBase64url: "kein base64url",
  theKeyDidNotConfirmTheRequestTimedOut: "Der Schlüssel hat nicht bestätigt: Die Zeit ist abgelaufen oder die Berührung wurde abgebrochen. Versuchen Sie es erneut",
  thisKeyIsAlreadyRegistered: "Dieser Schlüssel ist bereits registriert",
  theBrowserBlockedTheKeyAtThisAddressThe: "Der Browser hat den Schlüssel unter dieser Adresse blockiert: Der Hostname der Konsole stimmt nicht mit admin.webauthn_rp_id in den Einstellungen überein",
  thisBrowserOrKeyDoesNotSupportTheRequired: "Dieser Browser oder Schlüssel unterstützt das erforderliche Signaturverfahren nicht",
  couldNotCommunicateWithTheKeyCheckThatIt: "Die Kommunikation mit dem Schlüssel ist fehlgeschlagen. Prüfen Sie, ob er verbunden ist, und versuchen Sie es erneut",
};
