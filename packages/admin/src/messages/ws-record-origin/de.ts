// The origin lines of a record: written by a call from outside (contracts/edge/calls.md 14), meant for a shared space the
// open-data check kept it out of (11). Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const RECORD_ORIGIN: Messages<typeof en.RECORD_ORIGIN> = {
    writtenFromOutside: (program: string | null): string => (program ? `Von außen geschrieben von ${program}.` : "Von außen von einem Agenten geschrieben."),
    intendedSpace: (space: string): string => `Gedacht für „${space}“. Die Prüfung hat darin Inhalt gefunden, der nicht offen sein darf, deshalb wurde der Eintrag hier geschlossen gespeichert: Kolleginnen, Kollegen und Agenten sehen ihn nicht.`,
};
