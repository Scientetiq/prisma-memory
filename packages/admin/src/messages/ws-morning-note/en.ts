// The morning note card on the workspace Overview: title, the counting lines, the e-mail switch and its states. The counting
// phrases (meetings, events.*, documents.*, waiting.*) are the e-mail's own words: keep them equal to the morning note
// e-mail. {n} is a number written in plain digits; {weekday}, {time}, {tz}, {days}, {list}, {message} are filled in as is.
// A plural text is { one, other } (and few, many where the language has them).
import { pluralOf } from "../../i18n/core";
export const cardText = {
  title: "Morning note",
  since: "Since {weekday} {time}",

  meetings: (n: number): string => pluralOf("en", n, { one: "{n} meeting summarised", other: "{n} meetings summarised" }),
  "events.decision": (n: number): string => pluralOf("en", n, { one: "{n} decision", other: "{n} decisions" }),
  "events.action": (n: number): string => pluralOf("en", n, { one: "{n} action item", other: "{n} action items" }),
  "events.question_risk": (n: number): string => pluralOf("en", n, { one: "{n} open question or risk", other: "{n} open questions and risks" }),
  "events.fact": (n: number): string => pluralOf("en", n, { one: "{n} fact", other: "{n} facts" }),
  "documents.processed": (n: number): string => pluralOf("en", n, { one: "{n} document processed", other: "{n} documents processed" }),
  "documents.failed": (n: number): string => pluralOf("en", n, { one: "{n} document could not be processed", other: "{n} documents could not be processed" }),
  waiting: "Waiting for you:",
  nothing_new: "Nothing new for you in this note.",
  "waiting.plans": (n: number): string => pluralOf("en", n, { one: "{n} bulk change to apply", other: "{n} bulk changes to apply" }),
  "waiting.deletion": (n: number): string => pluralOf("en", n, { one: "{n} request to delete your meeting", other: "{n} requests to delete your meetings" }),
  "waiting.held": (n: number): string => pluralOf("en", n, { one: "{n} record kept hidden by the secrets check", other: "{n} records kept hidden by the secrets check" }),
  "waiting.keys": (n: number): string => pluralOf("en", n, { one: "{n} agent key expiring soon", other: "{n} agent keys expiring soon" }),

  email_on: "This note is also e-mailed to you at {time} ({tz} time), {days}, when something is new.",
  email_off: "You turned off the e-mail of this note.",
  email_turn_on: "E-mail me this note",
  email_turn_off: "Don't e-mail me this note",
  email_saving: "Saving…",
  why_not_ready: "This installation cannot send the note by e-mail yet.",
  why_no_smtp: "This installation does not send e-mail, so the note is shown here only.",
  why_admin_off: "Your administrator has not turned on morning e-mails, so the note is shown here only.",
  why_no_days: "Your administrator has not chosen any days for the e-mail, so the note is shown here only.",
  why_no_address: "Your sign-in name is not an e-mail address, so the note is shown here only.",
  why_excluded: "Test and demo accounts do not get this e-mail, so the note is shown here only.",
  days_every: "every day",
  days_weekdays: "Monday to Friday",
  days_list: "on {list}",

  saved_on: "The e-mail of the morning note is on.",
  saved_on_line: "It comes on the mornings when something is new; nothing is sent when there is nothing to tell. If the e-mail cannot reach you now, the card says why.",
  saved_off: "The morning note will not be e-mailed to you.",
  saved_off_line: "The card on the Overview stays; you can turn the e-mail back on here.",
  switch_invalid: "Choose whether to e-mail you this note.",
  not_saved: "Not saved: {message}",
};

// The words of the days of the e-mail: weekdays in "on Monday, Wednesday and Friday", weekdaysSince in
// "Since Friday 08:00" (a language with cases may need another form there).
export const dayText = {
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  weekdaysSince: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  list: (head: string, last: string): string => `${head} and ${last}`,
};
