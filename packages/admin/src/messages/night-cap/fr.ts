// The night processing limit texts in French. Same constants and keys as en.ts.
import { formatNumber } from "../../i18n/format";
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

export const nightCap: Messages<typeof en.nightCap> = {
  million: (n: string) => `${n} M`,
  thousand: (n: string) => `${n} k`,
  unavailable: "La limite nocturne du modèle n’a pas pu être calculée. Ouvrez le rapport plus tard.",
  worked: (used: string, cap: string) => `Le modèle a utilisé ${used} jetons cette nuit sur ${cap}.`,
  capped: (at: string, waiting: number) => `Le traitement nocturne a atteint sa limite à ${at}${waiting ? `, et ${formatCount(waiting)} ${pluralOf("fr", waiting, { one: "étape attend", other: "étapes attendent" })} la nuit suivante` : ""}. Si cela arrive souvent, augmentez la limite dans les paramètres de traitement (« Limite nocturne du modèle, en jetons par nuit »).`,
  waiting: (n: number) => `En attente du traitement nocturne : ${formatCount(n)} ${pluralOf("fr", n, { one: "étape", other: "étapes" })}.`,
  tokenAmount: (n: number): string => {
    if (n >= 1_000_000) return nightCap.million(formatNumber(Math.floor(n / 100_000) / 10, { maximumFractionDigits: 1 }));
    if (n >= 10_000) return nightCap.thousand(formatCount(Math.floor(n / 1000)));
    return formatCount(Math.max(0, Math.floor(n)));
  },
  workedTokens: (used: number, cap: number): string => nightCap.worked(nightCap.tokenAmount(used), nightCap.tokenAmount(cap)),
};
