// The origin lines of a record: written by a call from outside (contracts/edge/calls.md 14), meant for a shared space the
// open-data check kept it out of (11). Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const RECORD_ORIGIN: Messages<typeof en.RECORD_ORIGIN> = {
    writtenFromOutside: (program: string | null): string => (program ? `Записано извне агентом ${program}.` : "Записано извне агентом."),
    intendedSpace: (space: string): string => `Предназначалась для «${space}». Проверка открытого нашла в ней лишнее, поэтому запись сохранена здесь закрытой: коллеги и агенты её не видят.`,
};
