// Night processing limits in Spanish. Same constants and keys as en.ts.
import { formatNumber } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

export const nightCap: Messages<typeof en.nightCap> = {
  million: (n: string) => `${n} M`,
  thousand: (n: string) => `${n} mil`,
  unavailable: "No se pudo calcular el límite nocturno del modelo. Abre el informe más tarde.",
  worked: (used: string, cap: string) => `Durante la noche, el modelo usó ${used} de los ${cap} tokens disponibles.`,
  capped: (at: string, waiting: number) => `El procesamiento nocturno alcanzó su límite. Hora: ${at}${waiting ? `. ${formatCount(waiting)} ${pluralOf("es", waiting, { one: "etapa queda", other: "etapas quedan" })} en espera hasta la próxima noche` : ""}. Si ocurre a menudo, aumenta el valor de «Límite nocturno del modelo, tokens por noche» en la configuración de procesamiento.`,
  waiting: (n: number) => `En espera de procesamiento nocturno: ${formatCount(n)} ${pluralOf("es", n, { one: "etapa", other: "etapas" })}.`,
  tokenAmount: (n: number): string => {
    if (n >= 1_000_000) return nightCap.million(formatNumber(Math.floor(n / 100_000) / 10, { maximumFractionDigits: 1 }));
    if (n >= 10_000) return nightCap.thousand(formatCount(Math.floor(n / 1000)));
    return formatCount(Math.max(0, Math.floor(n)));
  },
  workedTokens: (used: number, cap: number): string => nightCap.worked(nightCap.tokenAmount(used), nightCap.tokenAmount(cap)),
};
