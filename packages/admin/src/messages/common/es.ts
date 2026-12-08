// Shared product and date texts in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
] as const;

export const brand: Messages<typeof en.brand> = {
  product: "Prisma Memory",
};

export const dates: Messages<typeof en.dates> = {
  months: MONTHS,
  monthsGen: MONTHS,
  today: "hoy",
  yesterday: "ayer",
  dayMonth: (d: number, m: number): string => `${d} de ${MONTHS[m - 1]}`,
  dayMonthYear: (d: number, m: number, y: number | string): string => `${d} de ${MONTHS[m - 1]} de ${y}`,
  dateTime: (day: string, hh: string, mm: string, ss?: string): string => `${day}, ${hh}:${mm}${ss ? `:${ss}` : ""}`,
  dayRange: (d1: number, d2: number, m: number): string => `del ${d1} al ${d2} de ${MONTHS[m - 1]}`,
  spanRange: (from: string, to: string): string => `del ${from} al ${to}`,
};
