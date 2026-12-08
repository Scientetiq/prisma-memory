import { localized, derivedList } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const LANE_TITLES = localized({ en: en.LANE_TITLES, ru: ru.LANE_TITLES, de: de.LANE_TITLES, es: es.LANE_TITLES, fr: fr.LANE_TITLES }) as typeof en.LANE_TITLES;
const toggles = localized({ en: en.TOGGLES, ru: ru.TOGGLES, de: de.TOGGLES, es: es.TOGGLES, fr: fr.TOGGLES }) as typeof en.TOGGLES;
export const DESPITE_ON_CONFIRM = localized({ en: en.DESPITE_ON_CONFIRM, ru: ru.DESPITE_ON_CONFIRM, de: de.DESPITE_ON_CONFIRM, es: es.DESPITE_ON_CONFIRM, fr: fr.DESPITE_ON_CONFIRM }) as typeof en.DESPITE_ON_CONFIRM;
export const ALL_CONFIRM = localized({ en: en.ALL_CONFIRM, ru: ru.ALL_CONFIRM, de: de.ALL_CONFIRM, es: es.ALL_CONFIRM, fr: fr.ALL_CONFIRM }) as typeof en.ALL_CONFIRM;
export const RECHECK_REASON_TITLES = localized({ en: en.RECHECK_REASON_TITLES, ru: ru.RECHECK_REASON_TITLES, de: de.RECHECK_REASON_TITLES, es: es.RECHECK_REASON_TITLES, fr: fr.RECHECK_REASON_TITLES }) as typeof en.RECHECK_REASON_TITLES;
export const RECHECK_STATE_TITLES = localized({ en: en.RECHECK_STATE_TITLES, ru: ru.RECHECK_STATE_TITLES, de: de.RECHECK_STATE_TITLES, es: es.RECHECK_STATE_TITLES, fr: fr.RECHECK_STATE_TITLES }) as typeof en.RECHECK_STATE_TITLES;
export const RECHECK_WHY_TITLES = localized({ en: en.RECHECK_WHY_TITLES, ru: ru.RECHECK_WHY_TITLES, de: de.RECHECK_WHY_TITLES, es: es.RECHECK_WHY_TITLES, fr: fr.RECHECK_WHY_TITLES }) as typeof en.RECHECK_WHY_TITLES;
export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;

export const TOGGLES = derivedList(() => en.TOGGLES.map((value, i) => ({ ...value, title: toggles[i]!.title, hint: toggles[i]!.hint })));
