// "Make it a meeting" in the workspace: the offer on the page of a document that reads like the record of a meeting, the
// form that saves it as a meeting, the state after it, the line on the meeting page and the mark in the lists.
// One name for one thing: "meeting", "the record of a meeting" (what the document looks like), "document".
export const AS_MEETING_TEXT = {
  /** The offer above the text of the document (only its owner sees it). */
  offer: "This looks like the record of a meeting. Save it as a meeting to get a summary and tasks.",
  make: "Make it a meeting",
  dismiss: "No, it is a document",
  dismissed: "Understood: this stays a document.",
  dismissFailed: (message: string): string => `The offer was not hidden: ${message}`,

  /** The form. */
  formTitle: "Make it a meeting",
  when: "Date and time of the meeting",
  whenUpload: "We do not know when the meeting was — this is the time of the upload. Set the real one.",
  whenDay: "The date is taken from the document. Set the time.",
  title: "Title",
  participants: "Participants",
  participantsHint: "Everyone you tick will see this meeting.",
  noSuggestions: "We did not recognise colleagues among the speakers. Add them below if needed.",
  fromSpeaker: "speaks in the record",
  fromDocument: "named in the document",
  addLabel: "Add a colleague",
  addHint: "Start typing a last name, first name or email. Everyone you add will see this meeting.",
  project: (name: string): string => `Mark with the project “${name}”`,
  projectHint: "The mark does not open the meeting to the members of the project.",
  consentNoText: "The people in this meeting agree that it is recorded and kept",
  whatHappens: "What happens",
  happensSeen: "The meeting is seen by you and the people you tick.",
  happensKept: "It is kept in your personal space.",
  happensDocument: "The document stays where it is. You can delete it later with its usual action.",
  happensUntimed: "The record has no time marks, so the meeting will have no links to moments of the recording.",
  submit: "Make it a meeting",
  saving: "Saving…",
  cancel: "Cancel",

  /** Refusals, shown next to the field they are about. */
  whenMissing: "Enter the date and time of the meeting.",
  titleTooLong: "The title is too long: up to 300 characters.",
  participantsWrong: "Check the list of participants and try again.",
  consentMissing: "Tick the box to confirm the consent.",
  consentChanged: "The consent text has changed. Read the current text and confirm it again.",
  projectGone: "This project is no longer available to you. Untick the mark and try again.",
  notCurrent: "A newer version of this document exists.",
  openCurrent: "Open the current version",
  textNotReady: "The document is still being processed. Try again when processing ends.",
  textEmpty: "The document has no text to make a meeting from.",
  tooLarge: "The document is too long to be a meeting.",
  notOwner: "Only the person who uploaded the document can make it a meeting.",
  busy: "Still working, try again in a minute.",
  failed: (message: string): string => `The meeting was not made: ${message}`,
  notSeen: "A meeting was made from this document, but you no longer see it.",

  /** The page of the document after the conversion. */
  made: "A meeting was made from this document.",
  openMeeting: "Open the meeting",
  notFinished: "The meeting is not created yet.",
  finish: "Finish",

  /** The page of a meeting made from a document. */
  fromDocumentLine: "Made from a document",

  /** The lists of “My records” and of fresh uploads. */
  offerMark: "Looks like a meeting record",
  offerMarkTitle: "Open the document to save it as a meeting",
};
