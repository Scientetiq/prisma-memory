// All page catalogues by page name: the list a language registry walks to add or check a language.
import type { Catalog } from "../../pages/catalog.ts";
import { ACCOUNT_TEXT } from "./account.ts";
import { CODE_TEXT } from "./code.ts";
import { COMMON_TEXT } from "./common.ts";
import { CONSENT_TEXT } from "./consent.ts";
import { LOGIN_TEXT } from "./login.ts";
import { RETURN_LINK_TEXT } from "./return-link.ts";

export const PAGE_CATALOGS: Readonly<Record<string, Catalog<string>>> = {
  common: COMMON_TEXT,
  login: LOGIN_TEXT,
  code: CODE_TEXT,
  consent: CONSENT_TEXT,
  account: ACCOUNT_TEXT,
  return_link: RETURN_LINK_TEXT,
};
