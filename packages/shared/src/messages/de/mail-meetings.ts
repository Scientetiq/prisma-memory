// German texts of the mails about a request to delete a meeting (table ../mail-meetings.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-meetings.ts";

export default overlay<typeof M>()({
  untitled: "Besprechung",
  recordLine: "Eintrag: {id}. Eine Antwort auf diese E-Mail ist nicht nötig.",
  meetingPlace: "Die Besprechung steht am Arbeitsplatz, Abschnitt „Besprechungen mit mir“.",
  ownerSubject: "{product}: Antrag auf Löschung der Besprechung „{title}“",
  ownerAsks:
    "{who} ({login}), teilnehmende Person Ihrer Besprechung „{title}“ vom {date}, bittet Sie, sie zu löschen.",
  ownerWho: {
    one: "Die Besprechung kann von der Besprechungsleitung (Sie) oder von der Administration von {product} gelöscht werden: Die Besprechung kommt mit Zusammenfassung und Ereignissen für {count} Tag in den Papierkorb.",
    other:
      "Die Besprechung kann von der Besprechungsleitung (Sie) oder von der Administration von {product} gelöscht werden: Die Besprechung kommt mit Zusammenfassung und Ereignissen für {count} Tage in den Papierkorb.",
  },
  ownerOpen: "Besprechung öffnen: {url}",
  ownerNotThere:
    "War diese Person nicht bei der Besprechung, entfernen Sie sie aus den Teilnehmenden („{who} aus den Teilnehmenden entfernen“, an derselben Stelle): Die Besprechung bleibt erhalten.",
  ownerKeep:
    "Soll die Besprechung erhalten bleiben, wählen Sie an derselben Stelle „Besprechung behalten“: Die Administration entscheidet dann.",
  adminSubject: "{product}: Antrag auf Löschung einer Besprechung",
  adminAsks:
    "Eine teilnehmende Person ({login}) beantragt, die Besprechung vom {date} zu löschen, die von {owner} geleitet wurde.",
  adminWho: {
    one: "Die Besprechungsleitung oder die Administration löscht sie; sie kommt für {count} Tag in den Papierkorb.",
    other: "Die Besprechungsleitung oder die Administration löscht sie; sie kommt für {count} Tage in den Papierkorb.",
  },
  adminPanel: "Löschanträge in der Admin-Konsole: {url}",
  adminPanelPlace: "Die Löschanträge stehen in der Admin-Konsole, Abschnitt „Löschanträge“.",
  keptSubject: "{product}: Entscheidung zu Ihrem Antrag auf Löschung einer Besprechung",
  kept: "Die Administration von {product} hat Ihren Antrag auf Löschung der Besprechung geprüft und die Besprechung behalten.",
  keptDated:
    "Die Administration von {product} hat Ihren Antrag auf Löschung der Besprechung vom {date} geprüft und die Besprechung behalten.",
  keptLink: "Besprechung: {url}",
  keptQuestions:
    "Haben Sie noch Fragen, wenden Sie sich an die Administration von {product}. Sie können die Löschung dieser Besprechung nicht erneut beantragen.",
  participantSubject: "{product}: Sie sind Teilnehmende der Besprechung „{title}“",
  participantIntro:
    "Sie sind Teilnehmende der Besprechung „{title}“ vom {date} (Leitung: {who}). Transkript, Zusammenfassung und Beschlüsse der Besprechung stehen Ihnen und Ihren KI-Agenten jetzt im Gedächtnis zur Verfügung.",
  participantDelay:
    "Zusammenfassung und Beschlüsse erscheinen einige Minuten nach dem Senden. Ist das Modell tagsüber ausgelastet, erscheinen sie nach der nächtlichen Verarbeitung.",
  participantDelete: "Um die Löschung zu beantragen, wählen Sie auf der Seite der Besprechung „Löschung der Besprechung beantragen“.",
  participantRecord: "Eintrag: {id}. Eine Antwort auf diese E-Mail ist nicht nötig.",
  organizerUnknown: "Besprechungsleitung",
});
