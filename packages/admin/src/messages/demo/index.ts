import type { DemoSample } from "../../lib/demo";
// Messages in the language of the current request. One export per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const DEMO_UNIT = localized({ en: en.DEMO_UNIT, ru: ru.DEMO_UNIT, de: de.DEMO_UNIT, es: es.DEMO_UNIT, fr: fr.DEMO_UNIT });
export const DEMO_SPACE = localized({ en: en.DEMO_SPACE, ru: ru.DEMO_SPACE, de: de.DEMO_SPACE, es: es.DEMO_SPACE, fr: fr.DEMO_SPACE });
export const DEMO_PEOPLE = localized({ en: en.DEMO_PEOPLE, ru: ru.DEMO_PEOPLE, de: de.DEMO_PEOPLE, es: es.DEMO_PEOPLE, fr: fr.DEMO_PEOPLE });
export const DEMO_ROLE_TITLES = localized({ en: en.DEMO_ROLE_TITLES, ru: ru.DEMO_ROLE_TITLES, de: de.DEMO_ROLE_TITLES, es: es.DEMO_ROLE_TITLES, fr: fr.DEMO_ROLE_TITLES });
export const DEMO_SAMPLES = localized({ en: en.DEMO_SAMPLES, ru: ru.DEMO_SAMPLES, de: de.DEMO_SAMPLES, es: es.DEMO_SAMPLES, fr: fr.DEMO_SAMPLES }) as DemoSample[];
