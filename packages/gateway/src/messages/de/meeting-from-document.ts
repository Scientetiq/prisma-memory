// German texts of saving a document as a meeting in the workspace (table ../meeting-from-document.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { MEETING_FROM_DOCUMENT } from "../meeting-from-document.ts";

export default overlay<typeof MEETING_FROM_DOCUMENT>()({
  meeting_id_reserved: "meeting_id: Kennungen, die mit „document:“ beginnen, gehören zu Besprechungen, die am Arbeitsplatz aus einem Dokument erstellt wurden. Verwenden Sie eine andere Kennung",
  owner_only: "Nur wer das Dokument hochgeladen hat, kann es als Besprechung speichern",
  not_a_document: "Nur ein hochgeladenes Dokument kann als Besprechung gespeichert werden",
  not_current: "Dies ist nicht die aktuelle Version des Dokuments, oder seine neue Version wird noch verarbeitet. Öffnen Sie die aktuelle Version und versuchen Sie es erneut",
  text_not_ready: "Der Text des Dokuments ist noch nicht fertig. Versuchen Sie es erneut, wenn die Verarbeitung abgeschlossen ist",
  text_empty: "Das Dokument enthält keinen Text, aus dem eine Besprechung werden kann",
  not_meeting_like: "Das Dokument sieht nicht wie das Protokoll einer Besprechung aus. Bestätigen Sie im Formular, dass es eines ist, um es trotzdem als Besprechung zu speichern",
  started_at_invalid: "started_at: Datum und Uhrzeit des Beginns der Besprechung",
  title_invalid: "title: der Name der Besprechung, bis zu 300 Zeichen",
  participants_invalid: "participants: eine Liste von höchstens {max} Logins oder Namen der Teilnehmenden",
  body_not_object: "Der Anfragetext muss ein JSON-Objekt sein",
  unknown_fields: "Unbekannte Felder: {fields}",
  force_invalid: "force: true oder false",
});
