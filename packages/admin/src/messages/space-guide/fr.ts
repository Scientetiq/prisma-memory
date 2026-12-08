// The space guide helpers in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const spaceGuide: Messages<typeof en.spaceGuide> = {
  quote: (name: string): string => `« ${name} »`,
  tokenCount: (n: number): string => `Actuellement, environ ${n} ${pluralOf("fr", n, { one: "jeton", other: "jetons" })}.`,
  token: "jeton",
  tokens: "jetons",
};
