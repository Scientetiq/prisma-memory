// Project form messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const FORM_TEXT: Messages<typeof en.FORM_TEXT> = {
 openAckMissing: "Confirma que aceptas que los agentes de IA de quienes participan lean los registros del proyecto",
 openAckNote: "En el paso 2, marca «Entiendo que los agentes de IA de las personas integrantes pueden leer los registros del proyecto» o elige «Solo personas, sin agentes»",
};
