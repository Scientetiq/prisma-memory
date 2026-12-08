// German texts of "Für Agenten freigeben" the workplace shows to the author as is: the stale and not-allowed answers and the never-open refusal (table ../despite-open.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { DESPITE_OPEN } from "../despite-open.ts";

export default overlay<typeof DESPITE_OPEN>()({
  stale_changed: "Der Eintrag wurde geändert, während diese Seite offen war. Prüfen Sie die Ergebnisse der Prüfung noch einmal",
  stale_more_found: "Die Prüfung hat im Eintrag etwas Neues gefunden. Prüfen Sie die Ergebnisse noch einmal",
  stale_audience: "Wer diesen Eintrag sehen kann, hat sich geändert. Prüfen Sie, wer ihn sehen wird",
  stale_expired: "Die Seite war zu lange offen. Das Gedächtnis hat den Eintrag erneut geprüft. Sehen Sie sich die Ergebnisse an",
  stale_hint: "Laden Sie die Seite des Eintrags neu, damit das Gedächtnis ihn erneut prüft und zeigt, was es findet",
  stale_page: "Diese Seite ist veraltet. Laden Sie sie neu und bestätigen Sie erneut",
  no_write_in_space: "Sie können im Bereich „{space}“ keine Einträge mehr bearbeiten, daher können Sie diesen Eintrag Agenten nicht zeigen.",
  no_write_here: "Sie können in diesem Bereich keine Einträge mehr bearbeiten, daher können Sie diesen Eintrag Agenten nicht zeigen.",
  anew: "als neue Notiz (oder laden Sie eine korrigierte Datei erneut hoch; eine Bearbeitung dieses Eintrags hilft nicht: Das Gedächtnis prüft auch seine früheren Versionen)",
  meeting: "Besprechungen und daraus abgeleitete Einträge können auf diesem Weg nicht gezeigt werden. Das gilt auch für Einträge, deren Quelle gelöscht wurde oder deren Quellverweis unvollständig ist: Das Gedächtnis kann nicht prüfen, ob sie aus einer Besprechung stammen.",
  org_space: "Einen Eintrag im „Unternehmenswissen“ können Sie mit diesem Fund Agenten nicht zeigen. Speichern Sie, was Sie brauchen, ohne den markierten Inhalt {anew}.",
  org_placement: "Dieser Eintrag liegt im „Unternehmenswissen“, daher kann er mit diesem Fund Agenten nicht gezeigt werden.",
  other_spaces: "Einige aus diesem Eintrag herausgezogene Einträge liegen in einem anderen Bereich, daher können nicht alle zusammen gezeigt werden.",
  disabled: "Die Administration hat „Für Agenten freigeben“ ausgeschaltet. Speichern Sie, was Sie brauchen, ohne den markierten Inhalt {anew}, oder fragen Sie die Administration.",
  projects_disabled: "Die Administration hat „Für Agenten freigeben“ für Teambereiche und Projekte ausgeschaltet. Speichern Sie, was Sie brauchen, ohne den markierten Inhalt {anew}, oder fragen Sie die Administration.",
  scans_disabled: "Die Administration hat das Anzeigen von Scans als Text ausgeschaltet. Nur Menschen können die Datei sehen.",
  never_refusal: "Sie können diesen Eintrag Agenten nicht zeigen, auch nicht mit Ihrer Einwilligung. Er scheint {reasons} zu enthalten",
  never_hint: "Wenn Agenten die Information brauchen, speichern Sie, was sie brauchen, ohne den markierten Inhalt {anew}",
});
