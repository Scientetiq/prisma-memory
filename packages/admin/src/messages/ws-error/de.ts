// The error line of the workspace in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const errorText: Messages<typeof en.errorText> = {
  ifThisContinuesContactTheAdministrator: "<tag0>{value0}</tag0> Wenn das Problem bestehen bleibt, wenden Sie sich an die Administration. <tag1/>",
};
