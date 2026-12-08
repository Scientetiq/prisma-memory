import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const ACTION_TEXT = localized({ en: en.ACTION_TEXT, ru: ru.ACTION_TEXT, de: de.ACTION_TEXT, es: es.ACTION_TEXT, fr: fr.ACTION_TEXT }) as typeof en.ACTION_TEXT;
