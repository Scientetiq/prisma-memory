// German texts of the service mails to the administrator (table ../mail-ops.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-ops.ts";

export default overlay<typeof M>()({
  testSubject: "{product}: Testnachricht",
  testIntro:
    "Dies ist eine Testnachricht von {product}: Der Abschnitt „E-Mail (SMTP)“ ist eingerichtet, und E-Mails werden zugestellt.",
  testBy: "Gesendet von: {by}.",
  testWorkplace: "Arbeitsplatz: {url}",
  testNoWorkplace:
    "Die Adresse des Arbeitsplatzes ist nicht gesetzt (Einstellung access.workplace_url), deshalb enthalten E-Mails keine Links.",
  testNoReply: "Eine Antwort auf diese E-Mail ist nicht nötig.",
  recheckSubject: "Erneute Prüfung gegen die NDA-Liste",
  recheckSubjectNfd: "Erneute Freigabeprüfung: auf einem Mac gespeicherte Einträge",
  recheckIntro:
    "Erneute Prüfung offener Einträge gegen die Liste der Kunden unter strengem NDA: {checked} geprüft, {held} vor Agenten verborgen.",
  recheckIntroNfd:
    "Erneute Prüfung offener Einträge, die auf einem Mac gespeichert wurden (Buchstaben in zerlegter Form), gegen alle Regeln der Freigabeprüfung: {checked} geprüft, {held} vor Agenten verborgen.",
  recheckUnchecked: "Konnten in drei Versuchen nicht geprüft werden und wurden ebenfalls verborgen: {unchecked}.",
  recheckFailed:
    "Bei allen drei Versuchen ausgelastet und für Agenten weiterhin sichtbar: {failed}. Führen Sie später „Alles erneut prüfen“ aus.",
  recheckOnRestore:
    "Einträge im Papierkorb mit einem Treffer: {onRestore}. Beim Wiederherstellen kommen sie geschlossen zurück.",
  recheckNames:
    "Treffer in Namen oder Beschreibungen von Bereichen: {spaces}; in Namen von Entitäten: {entities}. Agenten sehen diese weiterhin: Benennen Sie sie von Hand um.",
  recheckLook:
    "Siehe die Liste in der Admin-Konsole, Abschnitt „Freigabeprüfung“: Die Einträge verborgen lassen oder den Listeneintrag präzisieren und die verborgenen Einträge erneut prüfen.",
  recheckLookNfd:
    "Siehe die Liste in der Admin-Konsole, Abschnitt „Freigabeprüfung“: Die Einträge bleiben verborgen, bis die verfassende Person sie korrigiert und mit der regulären Schaltfläche für Agenten freigibt.",
  recheckNoText: "Diese E-Mail enthält keine Kundennamen oder Eintragstitel.",
  recheckNoTextNfd: "Diese E-Mail enthält keine Eintragstexte oder -titel.",
  downgradeSubject: "{product}: Anfrage, den Sicherheitsmodus auf basic zurückzusetzen",
  downgradeAsked:
    "Das Admin-Konto {by} hat angefragt, den Sicherheitsmodus von advanced auf basic zurückzusetzen.",
  downgradeWhen:
    "Das kann frühestens {when} umgesetzt werden, und nur, nachdem ein anderes Admin-Konto es gegengezeichnet hat.",
  downgradeDelayEnd: "Ende der Verzögerung",
  downgradeCancel:
    "Wenn Sie diese Anfrage nicht kennen, brechen Sie sie in der Admin-Konsole (Abschnitt „Sicherheitsmodus“) oder mit dem Befehl security-mode cancel-downgrade ab.",
  setupOpenedSubject: "{product}: Der Einrichtungsmodus wurde geöffnet",
  setupOpenedWhen: "Das Admin-Konto {by} hat den Einrichtungsmodus bis {until} UTC geöffnet.",
  setupOpenedWhat:
    "Bis er endet, dürfen der Systemschlüssel und der Befehl zur Bereitstellung ändern, was sonst nur ein Admin-Konto in einer persönlichen Sitzung ändert: die Anmeldung der Administration, die Warnmeldungen per E-Mail und die Administrationsrollen.",
  setupOpenedCancel:
    "Wenn Sie davon nichts wissen, schließen Sie ihn in der Admin-Konsole (Abschnitt „Sicherheitsmodus“) oder mit dem Befehl setup-mode close und prüfen Sie das Audit-Protokoll.",
});
