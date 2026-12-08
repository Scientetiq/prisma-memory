import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;
