// German descriptions of the onboarding.* settings (table ../settings-onboarding.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-onboarding.ts";

export default overlay<typeof M>()({
  readme_templates_enabled:
    "Bereichsbeschreibung aus einer Vorlage: Beim Anlegen eines Projekts und in dessen Einstellungen gibt es ein Feld „Über diesen Bereich“ mit vorbereiteten Abschnitten – was das Team oder Projekt ist, was hier festgehalten werden soll und was nicht, wo Aufgaben und Dokumente liegen. Eine leere Beschreibung wird für die verantwortliche Person hervorgehoben; die Beschreibung des „Unternehmenswissens“ pflegt die Kuration. Die Agenten der Mitglieder lesen diese Beschreibung zuerst, wenn sie mit dem Bereich arbeiten. Aus – das Feld ist nirgends vorhanden; Agenten sehen bereits geschriebene Beschreibungen weiterhin",
  space_overview_enabled:
    "Bereichsübersicht auf dem Tab „Übersicht“ eines Projekts oder Teams: die neuesten Entscheidungen, offene Fragen und Risiken, Fristen dieser Woche, Arbeitsfelder und Geschäfte mit der Anzahl ihrer Einträge und was diese Woche neu ist. Jede Person sieht die Übersicht im Rahmen ihrer eigenen Rechte: Zeilen und Zahlen umfassen nur Einträge, die sie lesen darf, und jede Zeile hat einen Link zum Eintrag und ein Datum. Die Übersicht zählt nicht als Suche. Aus – keine Übersicht",
  addable_enabled:
    "Kann hinzugefügt werden: Auf dem Tab „Übersicht“ eines Projekts oder Teams sieht eine Person ihre eigenen Besprechungen der letzten 90 Tage, bei denen mehr als die Hälfte der Teilnehmenden zu diesem Projekt oder Team gehört, markiert die benötigten und verschiebt sie. Vor dem Verschieben zeigt das Gedächtnis die genaue Liste, und genau diese Liste wird verschoben. Personen sehen nur ihre eigenen Besprechungen: die, die sie geleitet haben. Besprechungen, deren Leserkreis vom Besprechungsdienst eingeschränkt wurde, werden nicht angeboten. Die Teilnehmenden der Besprechung behalten ihren Zugriff, die Klasse der Besprechung ändert sich nicht. Die Liste zählt nicht als Suche. Aus – der Block ist nicht vorhanden",
});
