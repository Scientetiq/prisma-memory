// The space guide texts in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const spaceGuide: Messages<typeof en.spaceGuide> = {
  quote: (name: string): string => `„${name}“`,
  tokenCount: (n: number): string => pluralOf("de", n, { one: `Derzeit etwa ${n} Token.`, other: `Derzeit etwa ${n} Token.` }),
  token: "Token",
  tokens: "Token",
};
