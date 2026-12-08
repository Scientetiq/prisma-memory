// German texts of the refusals of the setup-mode routes of the admin API (table ../setup-mode.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { SETUP_MODE } from "../setup-mode.ts";

export default overlay<typeof SETUP_MODE>()({
  advanced: "Den Einrichtungsmodus gibt es nur im Sicherheitsmodus basic",
  hours: "hours ist eine ganze Zahl von 1 bis {max}",
  session:
    "Den Einrichtungsmodus öffnet nur ein Admin-Konto in einer persönlichen Sitzung über den Identitätsanbieter",
  extend:
    "Der Einrichtungsmodus ist geöffnet, und in diesem Zeitfenster haben der Systemschlüssel oder die Bereitstellung (provisioning) die Anmeldung der Administration oder Ihre Administrationsrolle festgelegt; deshalb wird er nicht verlängert. Schließen Sie zuerst den Einrichtungsmodus; danach kann er erneut geöffnet werden",
  extendUnread:
    "Der Einrichtungsmodus ist geöffnet, und was die Automatisierung in diesem Zeitfenster geändert hat, konnte nicht gelesen werden; deshalb wird er nicht verlängert. Versuchen Sie es erneut oder schließen Sie zuerst den Einrichtungsmodus",
  revoke: "revoke_system_keys ist true oder fehlt",
});
