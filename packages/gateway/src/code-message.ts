// The text of a code of contracts/edge/error-codes.json in the language of the current request (the reader's language;
// outside a request scope the installation's): the code catalogue with its texts per language under
// contracts/locales/<lang>/. One source for the refusals the gateway sends with such a code and for their tests.
import { currentLocale } from "@memory/i18n/context";
import { errorCodeText } from "@memory/shared";

export function codeMessage(code: string): string {
  const text = errorCodeText(currentLocale(), code);
  if (text === null) throw new Error(`contracts/edge/error-codes.json has no code ${code}`);
  return text;
}
