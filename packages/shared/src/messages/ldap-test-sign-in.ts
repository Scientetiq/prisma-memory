// Texts of the directory test sign-in (“Test sign-in” in “Sign-in and LDAP”, ldap.ts loginFlow): the message of each step
// and the meaning of an Active Directory subcode, in the reader's language. The panel shows them as they come; the
// LdapFailure detail written to the log stays English. Only the test sign-in collects the steps.
import { defineMessages } from "./define.ts";

export const LDAP_TEST = defineMessages("shared.ldap-test-sign-in", {
  /** Step “Addresses” of the test sign-in: {list} — the addresses, comma-separated */
  addresses: {
    en: "reachable addresses: {list}",
    ru: "доступные адреса: {list}",
  },
  /** The same, no address answered */
  addresses_none: {
    en: "reachable addresses: no",
    ru: "доступные адреса: нет",
  },
  /** Step “Service account”: {server} — address:port */
  service_bind: {
    en: "service account accepted ({server})",
    ru: "служебная учётная запись принята ({server})",
  },
  /** Step “Search”: {count} — a number */
  user_search: {
    en: "filter matches: {count}",
    ru: "фильтру соответствует записей: {count}",
  },
  /** The same, more than one match */
  user_search_many: {
    en: "filter matches: {count} (exactly one match is required. Sign-in is rejected before checking the password)",
    ru: "фильтру соответствует записей: {count} (нужно ровно одно совпадение. Вход отклонён до проверки пароля)",
  },
  /** Step “Password”, not checked */
  user_bind_held: {
    en: "the password was not checked because this directory account had too many consecutive failed attempts",
    ru: "пароль не проверялся: у этой учётной записи в каталоге слишком много неудачных попыток подряд",
  },
  /** Step “Password”, rejected without a subcode */
  user_bind_rejected: {
    en: "the directory rejected the password",
    ru: "каталог отклонил пароль",
  },
  /** The same with the meaning of the directory's subcode, {why} */
  user_bind_rejected_why: {
    en: "the directory rejected the password: {why}",
    ru: "каталог отклонил пароль: {why}",
  },
  /** {why} of a subcode the product does not know */
  subcode_unknown: {
    en: "subcode {code}",
    ru: "подкод {code}",
  },
  /** Step “Password”, accepted */
  user_bind_ok: {
    en: "password accepted by the directory",
    ru: "каталог принял пароль",
  },
  /** Step “Groups”: {groups} — the matched groups, comma-separated */
  group_ok: {
    en: "access group: {groups}",
    ru: "группа доступа: {groups}",
  },
  /** Step “Groups”, none matched */
  group_none: {
    en: "the person belongs to no access group, so sign-in was rejected",
    ru: "человек не входит ни в одну группу доступа, поэтому вход отклонён",
  },
  /** Active Directory subcode 525 */
  ad_525: {
    en: "account not found",
    ru: "учётная запись не найдена",
  },
  /** Active Directory subcode 52e */
  ad_52e: {
    en: "incorrect password",
    ru: "неверный пароль",
  },
  /** Active Directory subcode 530 */
  ad_530: {
    en: "sign-in is blocked at this time",
    ru: "вход в это время заблокирован",
  },
  /** Active Directory subcode 531 */
  ad_531: {
    en: "sign-in from this machine is blocked",
    ru: "вход с этого компьютера заблокирован",
  },
  /** Active Directory subcode 532 */
  ad_532: {
    en: "password expired",
    ru: "срок действия пароля истёк",
  },
  /** Active Directory subcode 533 */
  ad_533: {
    en: "account disabled",
    ru: "учётная запись отключена",
  },
  /** Active Directory subcode 701 */
  ad_701: {
    en: "account expired",
    ru: "срок действия учётной записи истёк",
  },
  /** Active Directory subcode 773 */
  ad_773: {
    en: "password change required",
    ru: "нужно сменить пароль",
  },
  /** Active Directory subcode 775 */
  ad_775: {
    en: "account locked",
    ru: "учётная запись заблокирована",
  },
});
