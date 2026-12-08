import { localized, derivedList } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

const personas = localized({ en: en.PERSONAS, ru: ru.PERSONAS, de: de.PERSONAS, es: es.PERSONAS, fr: fr.PERSONAS }) as typeof en.PERSONAS;
export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;

export const PERSONAS = derivedList(() => en.PERSONAS.map((value, i) => ({ ...value, title: personas[i]!.title, open: personas[i]!.open, what: personas[i]!.what })));
