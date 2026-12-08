// German texts of the edge pages in the admin panel (table ../edge-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { EDGEA } from "../edge-admin.ts";

export default overlay<typeof EDGEA>()({
  thisRequiresTheAdminPlaneWhich:
    "Dafür ist die Admin-Ebene nötig, die nicht eingerichtet ist. Die Rolle memory_admin_plane hat kein Passwort im Schlüsselverzeichnis des Gateways",
  signInFromOutsideIsEnabled:
    "die Anmeldung von außen ist eingeschaltet, aber der Dienst zur Prüfung der Anmeldung ist geschlossen: {closedReasonText}",
  signInFromOutsideWorksThe:
    "die Anmeldung von außen funktioniert; der letzte Abgleich mit dem Verzeichnis ist fehlgeschlagen, der Dienst versucht ihn automatisch erneut",
  signInFromOutsideWorksThe2: "die Anmeldung von außen funktioniert: Der Dienst zur Prüfung der Anmeldung antwortet",
  signInFromOutsideIsEnabled2:
    "die Anmeldung von außen ist eingeschaltet, aber der Prüfdienst antwortet nicht. Die Anmeldung von außen ist nicht verfügbar",
  sprayAlertOutOfReach:
    "die Warnmeldung bei Password Spraying kann nicht auslösen: Sie braucht mehr als {threshold} Konten mit Fehlversuchen in 10 Minuten, die Zugriffsgruppe hat aber {group} Personen. Senken Sie edge.spray_alert_accounts_10min unter die Größe der Gruppe",
  sprayPauseOutOfReach:
    "die automatische Pause bei Password Spraying kann nicht beginnen: Sie braucht mehr als {threshold} Konten mit Fehlversuchen in 10 Minuten, die Zugriffsgruppe hat aber {group} Personen. Senken Sie edge.spray_pause_accounts_10min unter die Größe der Gruppe",
  youCannotAllowYourOwnAccess:
    "Den eigenen Zugriff von außen können Sie nicht wieder erlauben; das muss eine andere Person der Administration tun",
  anInactiveCardCannotBeAllowed:
    "Die Karte der Person ist inaktiv: Der Zugriff von außen kann erst wieder erlaubt werden, wenn die Karte aktiv ist",
  stateOnOffOrAll: "state: on, off oder all",
  idRequestIdentifier: "id: Kennung der Anfrage",
  youCannotConfirmYourOwnRequest:
    "Sie können Ihre eigene Anfrage nicht bestätigen: Eine andere Person im Support prüft, wer Sie sind",
  minutesAnIntegerFromTo: "minutes: eine ganze Zahl von 1 bis 1440",
  companyLinkNeedsReissue:
    "Für Beschäftigte sichtbar wird ein Link nur beim Erstellen oder Neuausstellen: Seine Adresse wird nicht mehr aufbewahrt. Stellen Sie den Link neu aus und wählen Sie, dass Beschäftigte ihn nutzen",
  staffVisibleTrueOrFalse: "staff_visible: true oder false",
  defaultLinkCloudOther: "Anderer Cloud-Agent",
  defaultLinkLocalOther: "Anderer lokaler Agent",
  mfaNeededForRootLinks:
    "Claude und ChatGPT verbinden sich über Adressen, die an der Wurzel des Hostnamens antworten; sie werden nur mit einem verpflichtenden zweiten Faktor angeboten. Sperren oder entfernen Sie diese Adressen zuerst unter „Externer Zugriff“ → „Firmenlinks“: {names}.",
  mfaNeededAnchorsUnreadable:
    "Die Vertrauensanker des externen Teils sind gerade nicht lesbar, daher ist nicht bekannt, welche vom Produkt erstellten Adressen an der Wurzel des Hostnamens antworten; solche Adressen werden nur mit einem verpflichtenden zweiten Faktor angeboten. Sperren oder entfernen Sie diese Adressen zuerst unter „Externer Zugriff“ → „Firmenlinks“ oder speichern Sie erneut, sobald die Anker lesbar sind: {names}.",
});
