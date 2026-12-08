// Night-limit texts in German. Same constants and keys as en.ts.
import { formatNumber } from "../../i18n/format";
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

export const nightCap: Messages<typeof en.nightCap> = {
  million: (n: string) => `${n} Mio.`,
  thousand: (n: string) => `${n} Tsd.`,
  unavailable: "Das Nachtlimit des Modells konnte nicht berechnet werden. Öffnen Sie den Bericht später erneut.",
  worked: (used: string, cap: string) => `Das Modell hat nachts ${used} von ${cap} Tokens verbraucht.`,
  capped: (at: string, waiting: number) => `Die Nachtverarbeitung hat um ${at} ihr Limit erreicht${waiting ? `; ${pluralOf("de", waiting, { one: `${formatCount(waiting)} Schritt wartet`, other: `${formatCount(waiting)} Schritte warten` })} auf die nächste Nacht` : ""}. Wenn das oft vorkommt, erhöhen Sie das Limit in den Verarbeitungseinstellungen („Nachtlimit des Modells, Token pro Nacht“).`,
  waiting: (n: number) => `Wartet auf die Nachtverarbeitung: ${pluralOf("de", n, { one: `${formatCount(n)} Schritt`, other: `${formatCount(n)} Schritte` })}.`,
  tokenAmount: (n: number): string => {
    if (n >= 1_000_000) return nightCap.million(formatNumber(Math.floor(n / 100_000) / 10, { maximumFractionDigits: 1 }));
    if (n >= 10_000) return nightCap.thousand(formatCount(Math.floor(n / 1000)));
    return formatCount(Math.max(0, Math.floor(n)));
  },
  workedTokens: (used: number, cap: number): string => nightCap.worked(nightCap.tokenAmount(used), nightCap.tokenAmount(cap)),
};
