// The origin lines of a record: written by a call from outside (contracts/edge/calls.md 14), meant for a shared space the
// open-data check kept it out of (11). Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const RECORD_ORIGIN: Messages<typeof en.RECORD_ORIGIN> = {
    writtenFromOutside: (program: string | null): string => (program ? `Écrit depuis l’extérieur par ${program}.` : "Écrit depuis l’extérieur par un agent."),
    intendedSpace: (space: string): string => `Destiné à « ${space} ». La vérification des données ouvertes y a trouvé quelque chose : il a donc été enregistré ici, fermé ; ni les collègues ni les agents ne le voient.`,
};
