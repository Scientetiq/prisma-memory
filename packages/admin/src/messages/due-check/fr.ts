// The due-date check in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  checkTheDueDate: "vérifier l’échéance",
  thisDueDateIsEarlierThan: "Cette échéance est antérieure à la date de la réunion. Le modèle l’a peut-être mal lue. Sélectionnez « Corriger » sur la page de la décision pour la modifier.",
  theDueDateIsEarlierThan: (value0: string | number | null | undefined): string => `L’échéance « ${value0} » est antérieure à la date de la réunion. Le modèle l’a peut-être mal lue. Vérifiez-la et sélectionnez « Corriger » ci-dessous si nécessaire.`,
};
