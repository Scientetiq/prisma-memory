// The English of a text producer, whatever the reader's language: for texts that go to logs, to stored data or to a
// protocol answer (an OAuth error, a check step a program reads), where the message tables must not change the words.
import { withLocale } from "@memory/i18n/context";

/** Runs `fn` with the language set to English; what `tr` renders inside it is the English of the tables. */
export const inEnglish = <R>(fn: () => R): R => withLocale("en", fn);
