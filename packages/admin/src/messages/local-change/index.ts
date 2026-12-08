import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const LOCAL_CHANGE = localized({ en: en.LOCAL_CHANGE, ru: ru.LOCAL_CHANGE, de: de.LOCAL_CHANGE, es: es.LOCAL_CHANGE, fr: fr.LOCAL_CHANGE }) as typeof en.LOCAL_CHANGE;
