// German texts of the alert channel checks in the admin panel (table ../ops-alerts-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { OPSA } from "../ops-alerts-admin.ts";

export default overlay<typeof OPSA>()({
  signInFromOutsideIsOn:
    "Die Anmeldung von außen ist eingeschaltet, aber Warnmeldungen per E-Mail haben keine Empfänger: {off}. Legen Sie die Empfänger unter „Warnmeldungen“ fest",
  alertRecipients: "Empfänger der Warnmeldungen: {value}",
  levelPageHighOrMedium: "level: page, high oder medium",
  theTestAlertCodeWasNot: "Der Code der Testwarnung wurde in contracts/edge/audit-codes.json nicht gefunden",
  alertEMailsAreNotBeing: "Warnmeldungen per E-Mail werden nicht gesendet: {off}",
  theJobQueueIsUnavailableTry: "Die Auftragswarteschlange ist nicht verfügbar. Versuchen Sie es später erneut",
  cursorTheOpaqueStringFromThe: "cursor: die undurchsichtige Zeichenkette aus der vorherigen Antwort (next_cursor)",
  noProfile: "kein Profil",
});
