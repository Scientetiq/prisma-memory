// The origin lines of a record: written by a call from outside (contracts/edge/calls.md 14), meant for a shared space the
// open-data check kept it out of (11). Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const RECORD_ORIGIN: Messages<typeof en.RECORD_ORIGIN> = {
    writtenFromOutside: (program: string | null): string => (program ? `Escrito desde fuera por ${program}.` : "Escrito desde fuera por un agente."),
    intendedSpace: (space: string): string => `Destinado a «${space}». La comprobación de datos abiertos encontró algo en él, así que se guardó aquí como cerrado: ni los compañeros ni los agentes lo ven.`,
};
