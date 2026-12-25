// The language of the frame of a meeting's records: the headings of its summary and the labels of its cards. The
// model writes the content; the code writes the frame in one of the interface languages, which need not be the
// language of the content. A summary takes the language the model names for the meeting, else the language stored
// with the transcript. Cards take, in this order, the frame language of the meeting's current summary that is not
// deleted or hidden, as the stage finds it before it writes them, the language that summary records, and the
// language stored with the transcript. A value that is no interface language is passed over; with none
// left, the language due phrases are read in without a record language decides (dueLanguageOf), then English.
// The chosen code is stored with the record (attrs.frame_language); whatever re-renders a stored record later reads
// that value and nothing else: anything but the code of an interface language there, or nothing, gives English. A
// record keeps the frame it was written with: a summary and cards written at different moments (one stage run again,
// a record deleted and restored, a card a person corrected) can carry different languages.
import { DEFAULT_LOCALE, isLocale, t, type Locale, type Message } from "@memory/i18n";
import { dueLanguageCode, dueLanguageOf } from "./due-date.ts";
import { RECORD_FRAME } from "./messages/record-frame.ts";
import { ENGLISH_FRAME, type FrameTexts } from "./pipeline-text/frame.ts";

export { ENGLISH_FRAME, frameLabelled, frameSourceLine, type FrameTexts } from "./pipeline-text/frame.ts";

/** The attribute of a summary and of a card that holds the language of its frame (one of LOCALES). */
export const FRAME_LANGUAGE_ATTR = "frame_language";

interface SettingsLike { get<T>(path: string, fallback: T): T }

const FRAME_KEYS = Object.freeze(Object.keys(ENGLISH_FRAME)) as readonly (keyof FrameTexts)[];
const built = new Map<Locale, FrameTexts>();

/**
 * The frame words of one interface language, built from the message table on the first use of the language and kept.
 * The texts are taken without parameters, so `labelled` and `sourceLine` stay templates.
 */
export function frameTexts(locale: Locale): FrameTexts {
  const have = built.get(locale);
  if (have) return have;
  const texts: Record<string, string> = {};
  // A message with placeholders requires its parameters by type; the frame keeps its templates, so every message is
  // read as one without parameters.
  for (const key of FRAME_KEYS) texts[key] = t(locale, RECORD_FRAME[key] as Message<{}>);
  const frozen = Object.freeze(texts) as unknown as FrameTexts;
  built.set(locale, frozen);
  return frozen;
}

/**
 * The frame of a stored record by its `frame_language`: anything but one of LOCALES (absent, null, another value) is
 * English.
 */
export function frameTextsOf(value: unknown): FrameTexts {
  return isLocale(value) ? frameTexts(value) : ENGLISH_FRAME;
}

/**
 * The frame language of a new record: the first candidate that names an interface language ("de", "de-AT", "fr_CA");
 * with none, the first of processing.output_language and locale.language that names one (dueLanguageOf); then
 * English. Always one of LOCALES.
 */
export function frameLanguage(candidates: readonly unknown[], settings: SettingsLike): Locale {
  for (const candidate of candidates) {
    const code = dueLanguageCode(candidate);
    if (isLocale(code)) return code;
  }
  const fallback = dueLanguageOf(settings);
  return isLocale(fallback) ? fallback : DEFAULT_LOCALE;
}
