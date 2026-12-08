// German texts of the weekly mail to the curators (table ../mail-digest.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-digest.ts";

export default overlay<typeof M>()({
  subject: "{product}: Zur Durchsicht im „Unternehmenswissen“ – {waiting}",
  waiting: "Zur Durchsicht im „Unternehmenswissen“: {waiting} (neu in dieser Woche: {newWeek}).",
  held:
    "Als „Falsch / Nicht für alle“ markiert und vor KI-Agenten verborgen, bis Sie entscheiden: {held}.",
  due: "Werden innerhalb der nächsten 7 Tage automatisch zurückgegeben, sofern sie nicht bestätigt werden: {dueWeek}.",
  oldest: "Der älteste wartet seit {day}.",
  list: "Die Liste ({limit} pro Seite; Schaltflächen „Bestätigen“, „Zurückgeben“, „Löschen“): {url}",
  listPlace: "Die Liste steht am Arbeitsplatz von {product}, Abschnitt „Durchsicht Unternehmenswissen“ ({limit} pro Seite).",
  note:
    "Jede Person der Kuration handelt für alle. Diese E-Mail enthält keine Eintragstitel oder -texte: Sie stehen am Arbeitsplatz. Eine Antwort ist nicht nötig.",
});
