// The meetings pages of the workspace in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const pageText: Messages<typeof en.pageText> = {
  meetingsWithMe: "Besprechungen mit mir",
  requestsToDeleteYourMeetings: "Anträge auf Löschung Ihrer Besprechungen",
  aParticipantAskedToDeleteA: "Eine teilnehmende Person hat beantragt, eine Besprechung zu löschen. War sie nicht dabei, entfernen Sie sie aus den Teilnehmenden, um die Besprechung zu behalten. Auf der Seite der Besprechung verschiebt „Eintrag löschen“ die Besprechung in den Papierkorb; „Besprechung behalten“ zeigt der teilnehmenden Person Ihre Antwort, die endgültige Entscheidung trifft dann die Administration.",
  untitled: "(ohne Titel)",
  requestedBy: (value0: string | number | null | undefined): string => `beantragt von ${value0}`,
  removeFromParticipants: (value0: string | number | null | undefined): string => `${value0} aus den Teilnehmenden entfernen`,
  yourDeletionRequests: "Ihre Löschanträge",
  theMeetingOrganiserOrMemoryAdministrator: "Die Besprechungsleitung oder die Administration kann eine Besprechung löschen. Gelöschte Besprechungen verschwinden aus dieser Liste.",
  organiser: (value0: string | number | null | undefined): string => `Besprechungsleitung: ${value0}`,
  theAdministratorKeptTheMeeting: "die Administration hat die Besprechung behalten",
  theOrganiserKeptItTheAdministrator: "Die Besprechungsleitung hat sie behalten – die Administration entscheidet",
  awaitingADecision: "wartet auf Entscheidung",
  meetingsForThisProject: "Besprechungen zu diesem Projekt",
  meetings: "Besprechungen",
  project: "Projekt: {value0}",
  projectNotFoundAmongYourSpaces: "Projekt unter Ihren Bereichen nicht gefunden",
  showAllMeetings: "Alle Besprechungen anzeigen",
  meetingsWhoseDecisionsWereHandedOver: "Besprechungen, deren Entscheidungen an dieses Projekt übergeben wurden, und Besprechungen, die die Besprechungsleitung diesem Projekt zugeordnet hat.",
  whichMeetingsToShow: "Welche Besprechungen angezeigt werden",
  meetingList: "Liste der Besprechungen",
  backToTheStartOfThe: "Zurück zum Anfang der Liste",
  searchMemory: "Im Gedächtnis suchen",
};
