import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export type PanelFrameWords = typeof en.frameWords;

/**
 * The five tables by language, all at once and not the one of the person's language: a record keeps the words it
 * was written with, so a reader of record text has to know them all.
 */
export const frameWords = {
  en: en.frameWords, ru: ru.frameWords, de: de.frameWords, es: es.frameWords, fr: fr.frameWords,
};
