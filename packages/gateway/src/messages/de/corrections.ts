// German texts of the refusals of corrections.ts that a person reads in the web app (table ../corrections.ts). {reasons} stays as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { CORRECTIONS_TEXT } from "../corrections.ts";

export default overlay<typeof CORRECTIONS_TEXT>()({
  moved: "Der Eintrag wird gerade verschoben oder hat sich geändert. Versuchen Sie es in einer Minute erneut",
  moving_classes: "Der Eintrag wird gerade zwischen Klassen verschoben. Versuchen Sie es in einer Minute erneut",
  being_moved: "Der Eintrag wird gerade verschoben. Versuchen Sie es in einer Minute erneut",
  being_edited: "Der Eintrag wird gerade bearbeitet. Versuchen Sie es erneut",
  replaced_link_busy: "Die Verknüpfung „ersetzt“ konnte nicht gespeichert werden, weil der Eintrag gerade bearbeitet wird. Nichts wurde geändert. Versuchen Sie es in einer Minute erneut",
  link_busy: "Die Verknüpfung konnte nicht gespeichert werden. Versuchen Sie es in einer Minute erneut",
  shown_edit_refused: "Die Korrektur wurde nicht gespeichert, weil ihr Text {reasons} enthält und der Eintrag für Agenten sichtbar ist. Verbergen Sie den Eintrag vor Agenten, bearbeiten Sie ihn und zeigen Sie ihn Agenten wieder.",
  shown_mark_refused: "Die Markierung wurde nicht gespeichert, weil der Titel des Eintrags {reasons} enthält und Agenten den Eintrag und seine Markierungen sehen können. Die Markierung verwendet den Titel des Eintrags. Bitten Sie die verfassende Person, den Titel zu bearbeiten oder den Eintrag vor Agenten zu verbergen.",
  shown_refused_hint: "Es wurde nichts geschrieben. Die Korrektur wäre zusammen mit dem Eintrag in seiner offenen Klasse gespeichert worden",
  guide_correct_refusal: "Nur die verantwortliche Person des Bereichs kann den Leitfaden „So arbeiten wir“ am Arbeitsplatz ändern. Eine Korrektur kann ihn nicht aktualisieren. Sagen Sie der verantwortlichen Person des Bereichs, was zu ändern ist",
});
