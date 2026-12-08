// Portal errors in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const errorText: Messages<typeof en.errorText> = {
  ifThisContinuesContactTheAdministrator: "<tag0>{value0}</tag0> Si el problema persiste, contacta con la administración. <tag1/>",
};
