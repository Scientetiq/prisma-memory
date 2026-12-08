// Common texts of the panel in German: the product name and the date pack. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

const MONTHS = [
  "Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember",
] as const;

export const brand: Messages<typeof en.brand> = {
  product: "Prisma Memory",
};

export const dates: Messages<typeof en.dates> = {
  months: MONTHS,
  monthsGen: MONTHS,
  today: "heute",
  yesterday: "gestern",
  dayMonth: (d, m) => `${d}. ${MONTHS[m - 1]}`,
  dayMonthYear: (d, m, y) => `${d}. ${MONTHS[m - 1]} ${y}`,
  dateTime: (day, hh, mm, ss) => `${day}, ${hh}:${mm}${ss ? `:${ss}` : ""}`,
  dayRange: (d1, d2, m) => `${d1}.–${d2}. ${MONTHS[m - 1]}`,
  spanRange: (from, to) => `${from} – ${to}`,
};
