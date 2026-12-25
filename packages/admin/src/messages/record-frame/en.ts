// The fixed words of a meeting's summary that the panel reads, in English: its actions heading, the due label of an
// action line, and the form of a label with its value; and its first heading, which the tests set beside the actions
// heading. The server writes these words (packages/shared/src/messages/record-frame.ts); this is the panel's copy,
// held equal to it by a test of the shared package. `{label}` and `{value}` stay as written.
export const frameWords = {
  labelled: "{label}: {value}",
  outcome: "Outcome",
  actions: "Actions and agreements",
  dueInline: "due date",
};
