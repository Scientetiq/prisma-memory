// German texts of the refusal of a write into the open class: the lead, the reason and the hint (table ../open-check.ts).
// A refusal reads "{lead}: {why}"; hints follow the lead.
import { overlay } from "@memory/shared/i18n-overlay";
import type { OPEN_CHECK_REFUSAL } from "../open-check.ts";

export default overlay<typeof OPEN_CHECK_REFUSAL>()({
  lead_remember: "Der Eintrag wurde nicht in die offene Klasse aufgenommen",
  lead_upload: "Das Dokument wurde nicht in die offene Klasse aufgenommen",
  lead_promote: "Der Eintrag wurde nicht verschoben, weil er in der offenen Klasse liegt",
  lead_open: "Dieser Eintrag kann Agenten nicht gezeigt werden",
  lead_space: "Der Bereich wurde nicht gespeichert",
  lead_open_word: "Die Bestätigung einer Person kann diesen Eintrag nicht offen machen",
  lead_link: "Die Verknüpfung wurde nicht hinzugefügt. Das Zitat oder die Begründung hat die Freigabeprüfung nicht bestanden",
  lead_correct: "Die Korrektur wurde nicht in die offene Klasse aufgenommen",
  lead_handover: "Die Entscheidung wurde nicht an das Projekt übergeben",
  personalLead_remember: "Die Notiz wurde nicht gespeichert",
  personalLead_upload: "Das Dokument wurde nicht gespeichert",
  personalLead_correct: "Die Notiz wurde nicht ersetzt",
  refusal: "{lead}: {why}",
  neverWhy: "Regel „nie offen“: {reasons}",
  appearsToContain: "scheint {reasons} zu enthalten",
  hiddenFindings:
    "Der Eintrag enthält Informationen, die Agenten nicht sehen können. Die Person, die ihn verfasst hat, sieht die Einzelheiten",
  hiddenFindingsHint:
    "Der Eintrag ist dort geblieben, wo er war. Bitten Sie die Person, die ihn verfasst hat, die Informationen zu entfernen oder den Eintrag selbst zu verschieben",
  spaceHint:
    "Cloud-Agenten für Mitglieder des Bereichs sehen Titel, Beschreibung und Kürzel des Bereichs. Das Kürzel erscheint auch in Dateien im Repository (CLAUDE.md, AGENTS.md). Entfernen Sie diese Informationen aus den Feldern. Für Kunden von der strengen NDA-Liste verwenden Sie den Codenamen des Projekts",
  spaceReadmeHint:
    "Cloud-Agenten für Mitglieder können „Über diesen Bereich“ lesen. Entfernen Sie diese Informationen und speichern Sie erneut; für Kunden von der strengen NDA-Liste verwenden Sie den Codenamen des Projekts",
  spaceHintWithReadme:
    "Cloud-Agenten für Mitglieder sehen Titel, Beschreibung, „Über diesen Bereich“ und Kürzel des Bereichs, und das Kürzel erscheint auch in Dateien im Repository (CLAUDE.md, AGENTS.md). Entfernen Sie diese Informationen aus den Feldern; für Kunden von der strengen NDA-Liste verwenden Sie den Codenamen des Projekts",
  spaceTimeout: "Kürzen Sie die Beschreibung. {spaceHint}",
  nothingSaved: "der Eintrag wurde weder in der offenen noch in der geschlossenen Klasse gespeichert",
  personalBusy:
    "Der Prüfserver war ausgelastet oder hat das Zeitlimit überschritten. Versuchen Sie es in einer Minute mit demselben Text erneut: {nothingSaved}",
  personalFailed: "Die Prüfung ist fehlgeschlagen. Versuchen Sie es später mit demselben Text erneut: {nothingSaved}",
  humanOpenHint:
    "Der Eintrag bleibt geschlossen: Agenten sehen ihn nicht, Personen am Arbeitsplatz schon. Wenn Agenten ihn brauchen, wählen Sie auf der Seite des Eintrags „Für Agenten freigeben“. Das Gedächtnis zeigt, was es gefunden hat, und bittet um Ihre Bestätigung",
  humanOpenUncheckedHint:
    "Der Eintrag bleibt geschlossen: Agenten sehen ihn nicht, Personen am Arbeitsplatz schon. Legen Sie, was Agenten brauchen, in einer neuen Textnotiz ab",
  humanOpenScansHint:
    "Der Eintrag bleibt geschlossen: Agenten sehen ihn nicht, Personen am Arbeitsplatz schon. Wenn Agenten ihn brauchen, wählen Sie auf der Seite des Eintrags „Für Agenten freigeben“. Agenten erhalten dann nur den extrahierten Text, den das Gedächtnis geprüft hat. Die Datei und die gescannten Seiten bleiben nur für Menschen sichtbar",
  humanOpenOffHint:
    "Der Eintrag bleibt geschlossen: Agenten sehen ihn nicht, Personen am Arbeitsplatz schon. Legen Sie, was Agenten brauchen, in einer neuen Notiz ohne diese Informationen ab",
  humanUploadClosed: "dort ist der Inhalt nur für Menschen sichtbar",
  textLaterPdf: "einer PDF-Datei",
  textLaterWord: "einem Word-Dokument",
  textLaterPowerpoint: "einer PowerPoint-Präsentation",
  textLaterExcel: "einer Excel-Tabelle",
  textLaterCsv: "einer CSV-Tabelle",
  textLaterDocument: "einem Dokument",
  textLaterNameHint:
    "Der Text von {format} wird erst nach der Verarbeitung geprüft, deshalb kann eine Datei, die diese Informationen im Titel hat, hier nicht gespeichert werden. Entfernen Sie sie aus Titel und Dateinamen und laden Sie die Datei erneut hoch. Sie können sie auch in einen geschlossenen Teambereich hochladen: {closed}",
  treeTooLarge:
    "Legen Sie, was Agenten brauchen, in einer neuen Notiz ab. Die Prüfung kann den ganzen Eintrag nicht lesen, wenn der Verlauf seiner Änderungen so lang ist",
  conversionPending: "Warten Sie auf die Umwandlung (Schritt converted) und öffnen Sie den Eintrag dann erneut",
  promotePartial:
    "Agenten sehen nur den Text des Dokuments, und die Einwilligung galt für den bisherigen Kreis der Lesenden. Um es zu verschieben, verbergen Sie es zuerst vor Agenten ({how}). Verschieben Sie es und zeigen Sie es dann wieder. Das Gedächtnis fragt, wer es sehen darf",
  hideOnRecordPage: "„Vor Agenten verbergen“ auf der Seite des Eintrags",
  uploadPartial:
    "Agenten sehen den Text dieser Datei bereits nur in einem anderen Bereich, und die Einwilligung galt für diesen Kreis. Um sie hier abzulegen, kann die Person, die sie verfasst hat, sie vor Agenten verbergen, hier hochladen und wieder zeigen. Sie können sie auch in einen geschlossenen Teambereich hochladen: {closed}",
  tryMinute: "Versuchen Sie es in einer Minute erneut",
  tryMinutes: "Versuchen Sie es in einigen Minuten erneut",
  closedUnchecked:
    "Der Eintrag bleibt geschlossen. T0-Dienste und Personen am Arbeitsplatz können ihn lesen. Legen Sie, was Agenten brauchen, in einer neuen Textnotiz ab",
  openStaysClosed:
    "Der Eintrag bleibt geschlossen. T0-Dienste und Personen am Arbeitsplatz können ihn lesen. Legen Sie, was Agenten brauchen, in einer neuen Notiz ohne diese Informationen ab",
  promoteHint:
    "Der Eintrag bleibt an seinem jetzigen Ort offen. Um ihn zu verschieben, schließen Sie ihn zuerst (memory_close). Ein geschlossener Eintrag lässt sich ohne diese Prüfung verschieben. Sie können auch, was Sie brauchen, in einer neuen Notiz ohne diese Informationen ablegen",
  linkHint:
    "Entfernen Sie das aus der Begründung. Ein Zitat muss genau einem Ausschnitt des Eintrags entsprechen. Ist einer der beiden Einträge geschlossen, werden die Zitate der Verknüpfung in der geschlossenen Datenbank gespeichert",
  correctUnchecked: "Versuchen Sie es in einer Minute mit demselben Text erneut. Es wurde nichts gespeichert",
  correctFound:
    "Die Korrektur steht in der offenen Klasse neben dem korrigierten Eintrag. Schreiben Sie sie ohne personenbezogene Daten, Vertragsnummern oder Geheimnisse neu. Es wurde nichts gespeichert",
  handoverUnchecked: "Versuchen Sie es in einer Minute mit demselben Text erneut. Es wurde nichts an das Projekt gesendet",
  handoverFound:
    "Entfernen Sie das aus dem Text und senden Sie ihn erneut. Nur dieser Text geht an das Projekt, die Besprechung bleibt geschlossen",
  shortenFile: "Kürzen Sie die Datei",
  removeFromFile: "Entfernen Sie diese Angaben aus der Datei",
  uploadHuman: "{action} oder laden Sie die Datei in einen geschlossenen Teambereich hoch: {closed}",
  shortenOrSave: "Kürzen Sie den Text oder speichern Sie ihn",
  removeOrSave: "Entfernen Sie diese Angaben aus dem Text oder speichern Sie ihn",
  saveClosed:
    "{action} in einem geschlossenen Teambereich{spaces}. Agenten mit persönlichen Schlüsseln können geschlossene Einträge nicht lesen. T0-Dienste und Personen am Arbeitsplatz können sie lesen",
  closedSpaces: " (Bereich: {list})",
  tailCustomRules:
    ". Passiert das bei jedem Eintrag, bitten Sie die Administration, die eigenen Regeln unter „Freigabeprüfung“ in der Admin-Konsole zu prüfen",
  tailBusyUpload: ". Passiert das weiterhin, sagen Sie der Administration des Gedächtnisses Bescheid",
  tailBusy:
    ". Passiert das weiterhin, sagen Sie der Administration Bescheid. Der Zustand der Prüf-Worker steht in der Admin-Konsole auf der Seite „Übersicht“ (Freigabeprüfung für Einträge) und unter /api/v1/health",
  wordNever: "Dieser Eintrag kann auch mit Ihrer Bestätigung nicht offen werden: {why}",
  wordNeverHint:
    "Entfernen Sie das und speichern Sie den Eintrag erneut. Agenten können Geheimnisse, Kunden von der strengen NDA-Liste oder Informationen, die die eigenen Regeln der Administration ausschließen, nicht freigeben",
  wordMore: "Diese Bestätigung kann den Eintrag nicht offen machen. Die neue Prüfung hat mehr gefunden: {why}",
  wordMoreHint:
    "Die Person hat diesen Fund nicht gebilligt. Sie kann den Eintrag Agenten zeigen, indem sie am Arbeitsplatz „Für Agenten freigeben“ wählt: {where}. Öffnen Sie den Link nicht und wählen Sie die Schaltfläche nicht in ihrem Namen",
});
