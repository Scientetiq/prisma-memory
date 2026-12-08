// Space guide messages in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const spaceGuide: Messages<typeof en.spaceGuide> = {
  quote: (name: string): string => `«${name}»`,
  tokenCount: (n: number): string => `En este momento, cerca de ${n} ${pluralOf("es", n, { one: "token", other: "tokens" })}.`,
  token: "token",
  tokens: "tokens",
};
