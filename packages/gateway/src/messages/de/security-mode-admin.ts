// German texts of the refusals of the security-mode routes of the admin API (table ../security-mode-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { SM_ADMIN } from "../security-mode-admin.ts";

export default overlay<typeof SM_ADMIN>()({
  same: "Der Modus ist bereits {mode}",
  pending: "Eine Anfrage zur Rückkehr zu basic besteht bereits. Zeichnen Sie sie gegen oder brechen Sie sie ab",
  notReady:
    "Die Rückkehr kann noch nicht ausgeführt werden: Ein anderes Admin-Konto muss gegenzeichnen, und die Wartefrist muss abgelaufen sein",
  notFound: "Nicht gefunden",
  state: "Die Anfrage wurde bereits gegengezeichnet, abgebrochen oder ausgeführt",
  retireMissing:
    "Die zuletzt angewendeten internen Anker sind kein „Außerbetriebnahme-Dokument“. Wenden Sie ein Außerbetriebnahme-Dokument an, das zwei von drei Unterzeichnern signiert haben (die Anker werden neu geladen)",
  retireStale:
    "Das Außerbetriebnahme-Dokument wurde vor dieser Anfrage angewendet und ist daher nicht für diese Anfrage signiert. Verwenden Sie ein neues Außerbetriebnahme-Dokument mit einer höheren Seriennummer",
  retireUnverified:
    "Das Außerbetriebnahme-Dokument in der Datenbank weicht von dem ab, dessen Signaturen das Gateway geprüft hat. Laden Sie die Anker neu (memory-admin-cli anchors reload) und versuchen Sie es erneut",
  retireUnconfirmed:
    "Die Worker haben die Signaturen des Außerbetriebnahme-Dokuments noch nicht geprüft. Starten Sie die Worker neu, damit sie die Anker neu laden, und versuchen Sie es in einer Minute erneut",
  anchorsUnverified:
    "Die Datenbank enthält neuere interne Anker, als das Gateway geprüft hat. Laden Sie die Anker neu (memory-admin-cli anchors reload) und versuchen Sie es erneut",
  anchorsDisabled:
    "Die Marke „Anker ausgeschaltet“ hat die internen Anker entfernt. Das Gateway hat die Signaturen der Anker in der Datenbank nicht geprüft. Nehmen Sie die Anker mit einem Außerbetriebnahme-Dokument außer Betrieb, das zwei von drei Unterzeichnern signiert haben (memory-admin-cli anchors draft --retire), und versuchen Sie es erneut",
  rolesNotSplit:
    "Nicht möglich, Grund: {why}. Es wird nichts geschrieben: Der Modus bleibt basic, Systemschlüssel und Sitzungen werden nicht widerrufen",
  reasonLength: "Der Grund für die Rückkehr muss {min} bis 500 Zeichen lang sein",
  confirmationInvalid:
    "Bestätigung: kind aus der Liste, subjects mit 1 bis 50 Zeichenfolgen von je höchstens 300 Zeichen, note mit höchstens 300 Zeichen und digests, die jeden Schlüssel seinem Fingerabdruck zuordnen",
  fingerprintMissing:
    "Bestätigen Sie den angezeigten Wert. Für {keys} fehlt ein Fingerabdruck. Mit der Bestätigungsschaltfläche unter „Betriebsbereitschaft“ sehen und bestätigen Sie den Wert",
  valueChanged: "Der Wert hat sich geändert, seit Sie ihn gesehen haben: {keys}. Aktualisieren Sie die Seite und bestätigen Sie erneut",
  rolesNotSplitWhy:
    "advanced ist in dieser Version gesperrt (roles_not_split): Es lässt sich noch nicht prüfen, ob jeder Dienst ein eigenes Datenbankpasswort hat – das Gateway und die Worker leiten ihre Passwörter unter Umständen noch vom gemeinsamen PG_APP_PASSWORD ab, und dann können die Worker die Zeile der Anker nicht unabhängig vom Gateway bestätigen; eine signierte Untergrenze advanced würde advanced also ohne diese Trennung einschalten",
  rolesNotSplitWhyDb:
    "advanced ist in dieser Version gesperrt, bis die Rollentrennung übernommen ist – die Datenbank kann noch nicht prüfen, ob jeder Dienst ein eigenes Datenbankpasswort hat, deshalb könnten die Worker die Zeile der Anker nicht unabhängig vom Gateway bestätigen",
});
