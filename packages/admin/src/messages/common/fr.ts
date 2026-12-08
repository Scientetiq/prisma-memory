// Common texts of the panel in French: the product name and the date pack. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"] as const;
/** The first of the month is "1er" in French; other days are plain numbers. */
const dayNo = (d: number): string => (d === 1 ? "1er" : String(d));

export const brand: Messages<typeof en.brand> = {
  product: "Prisma Memory",
};

export const dates: Messages<typeof en.dates> = {
  months: MONTHS,
  monthsGen: MONTHS,
  today: "aujourd’hui",
  yesterday: "hier",
  dayMonth: (d, m) => `${dayNo(d)} ${MONTHS[m - 1]}`,
  dayMonthYear: (d, m, y) => `${dayNo(d)} ${MONTHS[m - 1]} ${y}`,
  dateTime: (day, hh, mm, ss) => `${day}, ${hh}:${mm}${ss ? `:${ss}` : ""}`,
  dayRange: (d1, d2, m) => `${dayNo(d1)}–${d2} ${MONTHS[m - 1]}`,
  spanRange: (from, to) => `${from} – ${to}`,
};
